# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-07
# 文件：seed.py  建库 + 导入测试数据
# 说明：
#   1. 读取前端原 data/*.json 的测试数据，导入 SQLite 各表；
#   2. 用户表自动补写密码哈希（演示密码 admin123，SHA-256）；
#   3. 评论表补写自增 id 与 work_id（关联作品 1），"阿汶"关联当前用户；
#   4. 点赞关联表写入用户与作品的多对多测试数据；
#   5. 信息流/同城/消息等展示型页面数据存入 li_pages 文档表；
#   6. 运行：python seed.py（重复运行会重建 ks.db）
# ============================================================

import hashlib
import json
import os

from models.database import DB_PATH, connect, init_db

# 后端自有测试数据目录（与 seed.py 同目录，前端不存放任何数据文件）
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, 'data')

# 各表的列清单（与 models/database.py 中建表语句一致）
TABLE_COLUMNS = {
    'li_users': ['id', 'phone', 'name', 'avatar', 'role', 'joined', 'status', 'passwordHash'],
    'li_works': ['id', 'title', 'category', 'author', 'cover', 'views', 'likes', 'status', 'date'],
    'li_goods': ['id', 'image', 'title', 'brand', 'shop', 'price', 'origin', 'sold', 'spec',
                 'services', 'stock', 'status', 'date'],
    'li_comments': ['id', 'work_id', 'user_id', 'avatar', 'name', 'text', 'time', 'like', 'liked'],
    'li_work_likes': ['user_id', 'work_id'],
    'li_pages': ['page', 'payload'],
    'li_interactions': ['kind', 'target', 'user_id', 'value', 'content', 'time'],
}

# 展示型页面数据：整份 JSON 作为文档存入 li_pages
PAGE_FILES = ['feed', 'feed-follow', 'category', 'detail', 'messages',
              'search', 'shop', 'hot', 'drama', 'user']

# 统一内容库：以封面标识为 id，供详情页精确匹配（每条内容都有专属详情）
CONTENT_FILE = 'contents'


def sha256_hex(text):
    """SHA-256 摘要（与前端 liHashPwd 的 Web Crypto 结果一致）"""
    return hashlib.sha256(str(text).encode('utf-8')).hexdigest()


def load_json(name):
    """读取前端项目的 JSON 数据文件"""
    with open(os.path.join(DATA_DIR, name + '.json'), encoding='utf-8') as fp:
        return json.load(fp)


def insert_rows(con, table, rows):
    """按列清单批量插入行，JSON 里没有的列写 NULL"""
    columns = TABLE_COLUMNS[table]
    cols_sql = ', '.join('"%s"' % c for c in columns)
    marks = ', '.join('?' for _ in columns)
    for row in rows:
        values = [row.get(c) for c in columns]
        con.execute('INSERT INTO %s (%s) VALUES (%s)' % (table, cols_sql, marks), values)


# 清空顺序：先子表后主表，避免外键约束冲突
TABLES_ORDER = ['li_work_likes', 'li_comments', 'li_pages', 'li_interactions', 'li_goods', 'li_works', 'li_users']


def clear_tables(con):
    """清空全部数据表（不删除数据库文件，服务运行中也可安全调用）"""
    con.execute('PRAGMA foreign_keys = OFF')
    for table in TABLES_ORDER:
        con.execute('DELETE FROM %s' % table)
    con.execute('PRAGMA foreign_keys = ON')
    con.commit()


def populate(con):
    """向已建好的空表插入全部测试数据"""
    demo_hash = sha256_hex('admin123')

    # 1. 用户表：补写密码哈希
    users = load_json('users')['list']
    for user in users:
        user.setdefault('passwordHash', demo_hash)
    insert_rows(con, 'li_users', users)

    # 2. 作品表
    insert_rows(con, 'li_works', load_json('works')['list'])

    # 3. 商品表
    insert_rows(con, 'li_goods', load_json('goods')['list'])

    # 4. 评论表：补自增 id 与外键（默认挂在作品 1 上，"阿汶"关联用户 1）
    comments = load_json('comments')['list']
    for index, comment in enumerate(comments):
        comment['id'] = index + 1
        comment['work_id'] = 1
        comment['user_id'] = 1 if comment.get('name') == '阿汶' else None
        comment['liked'] = 1 if comment.get('liked') else 0
    insert_rows(con, 'li_comments', comments)

    # 5. 点赞关联表（用户 × 作品 多对多测试数据）
    likes = [
        {'user_id': 1, 'work_id': 1},
        {'user_id': 1, 'work_id': 2},
        {'user_id': 1, 'work_id': 3},
        {'user_id': 2, 'work_id': 1},
        {'user_id': 2, 'work_id': 3},
    ]
    insert_rows(con, 'li_work_likes', likes)

    # 6. 页面数据表（信息流/同城/消息等展示型数据）
    for page in PAGE_FILES:
        payload = json.dumps(load_json(page), ensure_ascii=False)
        con.execute('INSERT INTO li_pages ("page", "payload") VALUES (?, ?)', (page, payload))

    # 7. 统一内容库（详情页按 id 精确匹配，保证"点哪条显示哪条"）
    payload = json.dumps(load_json(CONTENT_FILE), ensure_ascii=False)
    con.execute('INSERT INTO li_pages ("page", "payload") VALUES (?, ?)', (CONTENT_FILE, payload))

    # 8. 互动状态表（点赞 / 收藏 / 关注演示数据，保证表内有真实测试数据）
    interactions = [
        {'kind': 'like', 'target': '1', 'user_id': 1, 'value': 1, 'time': '2026-12-06 10:12'},
        {'kind': 'like', 'target': '2', 'user_id': 1, 'value': 1, 'time': '2026-12-06 10:15'},
        {'kind': 'favorite', 'target': '1', 'user_id': 1, 'value': 1, 'time': '2026-12-06 10:18'},
        {'kind': 'follow', 'target': '1', 'user_id': 1, 'value': 1, 'time': '2026-12-06 10:20'},
        {'kind': 'like', 'target': '3', 'user_id': 2, 'value': 1, 'time': '2026-12-06 11:02'},
        {'kind': 'favorite', 'target': 'g1', 'user_id': 2, 'value': 1, 'time': '2026-12-06 11:10'},
    ]
    insert_rows(con, 'li_interactions', interactions)

    con.commit()


def seed():
    """完整重置：确保表存在 -> 清空 -> 重新导入测试数据"""
    init_db()
    con = connect()
    clear_tables(con)
    populate(con)

    # 打印各表行数，便于核对导入结果
    print('ks.db 导入完成：')
    for table in TABLE_COLUMNS:
        count = con.execute('SELECT COUNT(*) AS c FROM %s' % table).fetchone()['c']
        print('  %-14s %d 行' % (table, count))
    con.close()


if __name__ == '__main__':
    seed()
