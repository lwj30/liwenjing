# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-12
# 文件：services/admin.py  后台增删改查与真实统计业务
# ============================================================

from datetime import date, timedelta

from config import RES_COLUMNS, RES_TABLES
from models import repository
from models.database import get_db
from services.auth import sha256_hex
from services.content import sanitize_user
from services.errors import ServiceError


def check_resource(res):
    if res not in RES_TABLES:
        raise ServiceError(404, '未知数据实体')


def create_entity(res, body):
    check_resource(res)
    data = {column: body[column] for column in RES_COLUMNS[res] if column in body}
    if res == 'users':
        data.setdefault('role', 'user')
        data.setdefault('status', '正常')
        data.setdefault('joined', date.today().isoformat())
        data['passwordHash'] = sha256_hex(str(body.get('pwd') or '123456'))
    if not data:
        raise ServiceError(400, '缺少可写入字段')
    row = repository.insert_resource(res, data)
    return sanitize_user(row) if res == 'users' else row


def update_entity(res, item_id, body):
    check_resource(res)
    data = {column: body[column] for column in RES_COLUMNS[res] if column in body}
    if res == 'users' and body.get('pwd'):
        data['passwordHash'] = sha256_hex(str(body['pwd']))
    if not data:
        raise ServiceError(400, '没有可更新的字段')
    if not repository.update_resource(res, item_id, data):
        raise ServiceError(404, '数据不存在')
    row = repository.get_resource(res, item_id)
    return sanitize_user(row) if res == 'users' else row


def delete_entity(res, item_id, current):
    check_resource(res)
    if res == 'users' and int(current['id']) == item_id:
        raise ServiceError(1005, '不能删除当前登录账号')
    if not repository.delete_resource(res, item_id):
        raise ServiceError(404, '数据不存在')
    return {'id': item_id}


def reset_demo():
    import seed
    db = get_db()
    seed.clear_tables(db)
    seed.populate(db)
    db.commit()
    return {'reset': True}


def stats():
    works = repository.list_resource('works')
    goods = repository.list_resource('goods')

    category_map = {}
    for work in works:
        key = work.get('category') or '未分类'
        category_map[key] = category_map.get(key, 0) + 1
    works_by_cat = sorted(({'name': key, 'value': value} for key, value in category_map.items()),
                          key=lambda item: -item['value'])

    status_map = {}
    for work in works:
        key = work.get('status') or '未知'
        status_map[key] = status_map.get(key, 0) + 1
    status_dist = [{'name': key, 'value': value} for key, value in status_map.items()]

    trend = []
    today = date.today()
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        key = day.isoformat()
        value = (sum(1 for work in works if work.get('date') == key) +
                 sum(1 for item in goods if item.get('date') == key))
        trend.append({'date': '%d-%d' % (day.month, day.day), 'value': value})

    return {
        'totals': {
            'works': len(works),
            'goods': len(goods),
            'users': repository.count_users(),
            'online': sum(1 for work in works if work.get('status') == '在线'),
        },
        'worksByCat': works_by_cat,
        'statusDist': status_dist,
        'trend': trend,
    }
