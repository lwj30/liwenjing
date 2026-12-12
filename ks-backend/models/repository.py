# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-12
# 文件：models/repository.py  数据持久化操作（集中管理 SQL）
# ============================================================

import json
import time

from config import RES_TABLES
from models.database import get_db


def rows_dict(cursor):
    return [dict(row) for row in cursor.fetchall()]


def list_resource(res):
    table = RES_TABLES[res]
    return rows_dict(get_db().execute('SELECT * FROM %s ORDER BY "id"' % table))


def get_resource(res, item_id):
    table = RES_TABLES[res]
    row = get_db().execute('SELECT * FROM %s WHERE "id"=?' % table, (item_id,)).fetchone()
    return dict(row) if row else None


def get_user_by_phone(phone):
    row = get_db().execute('SELECT * FROM li_users WHERE "phone"=?', (phone,)).fetchone()
    return dict(row) if row else None


def insert_resource(res, data):
    table = RES_TABLES[res]
    db = get_db()
    new_id = db.execute('SELECT COALESCE(MAX("id"), 0) + 1 AS nid FROM %s' % table).fetchone()['nid']
    columns = ['id'] + list(data.keys())
    cols_sql = ', '.join('"%s"' % column for column in columns)
    marks = ', '.join('?' for _ in columns)
    db.execute('INSERT INTO %s (%s) VALUES (%s)' % (table, cols_sql, marks),
               [new_id] + [data[column] for column in data.keys()])
    db.commit()
    return get_resource(res, new_id)


def update_resource(res, item_id, data):
    table = RES_TABLES[res]
    sets = ', '.join('"%s"=?' % column for column in data)
    cur = get_db().execute('UPDATE %s SET %s WHERE "id"=?' % (table, sets),
                           list(data.values()) + [item_id])
    if cur.rowcount == 0:
        return False
    get_db().commit()
    return True


def delete_resource(res, item_id):
    table = RES_TABLES[res]
    cur = get_db().execute('DELETE FROM %s WHERE "id"=?' % table, (item_id,))
    get_db().commit()
    return cur.rowcount > 0


def get_page_payload(name):
    row = get_db().execute('SELECT "payload" FROM li_pages WHERE "page"=?', (name,)).fetchone()
    return json.loads(row['payload']) if row else None


def list_comments(work_id):
    return rows_dict(get_db().execute(
        'SELECT * FROM li_comments WHERE "work_id"=? ORDER BY "id"', (work_id,)))


def count_comments(work_id):
    return get_db().execute(
        'SELECT COUNT(*) AS c FROM li_comments WHERE "work_id"=?', (work_id,)).fetchone()['c']


def get_interaction(kind, target, uid):
    row = get_db().execute(
        'SELECT "value" FROM li_interactions WHERE "kind"=? AND "target"=? AND "user_id"=?',
        (kind, target, uid)).fetchone()
    return dict(row) if row else None


def list_interactions(target, uid):
    return rows_dict(get_db().execute(
        'SELECT "kind","value","content","time" FROM li_interactions '
        'WHERE "target"=? AND "user_id"=?', (target, uid)))


def save_interaction(kind, target, uid, value):
    db = get_db()
    db.execute(
        'INSERT INTO li_interactions ("kind","target","user_id","value") VALUES (?,?,?,?) '
        'ON CONFLICT("kind","target","user_id") DO UPDATE SET "value"=excluded."value"',
        (kind, target, uid, value))
    db.commit()


def save_interaction_comment(target, uid, content):
    stamp = str(time.time_ns())
    now = time.strftime('%Y-%m-%d %H:%M:%S')
    db = get_db()
    db.execute(
        'INSERT INTO li_interactions ("kind","target","user_id","value","content","time") '
        'VALUES (?,?,?,?,?,?)',
        ('comment', target + '_' + stamp, uid, 1, content, now))
    db.commit()


def create_comment(work_id, user, text):
    db = get_db()
    new_id = db.execute('SELECT COALESCE(MAX("id"), 0) + 1 AS nid FROM li_comments').fetchone()['nid']
    db.execute(
        'INSERT INTO li_comments ("id","work_id","user_id","avatar","name","text","time","like","liked") '
        'VALUES (?,?,?,?,?,?,?,?,?)',
        (new_id, work_id, user['id'], user.get('avatar') or 'img/avatar-me.svg',
         user['name'], text, '刚刚', 0, 0))
    db.commit()
    row = db.execute('SELECT * FROM li_comments WHERE "id"=?', (new_id,)).fetchone()
    return dict(row)


def count_users():
    return get_db().execute('SELECT COUNT(*) AS c FROM li_users').fetchone()['c']
