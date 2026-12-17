# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-12
# 文件：services/content.py  内容查询、搜索分页与互动业务
# ============================================================

from html import escape

from config import SEARCH_FIELDS, USER_PUBLIC_FIELDS
from models import repository
from services.errors import ServiceError


def sanitize_user(user):
    return {key: user.get(key) for key in USER_PUBLIC_FIELDS}


def filter_rows(rows, kw, fields):
    key = str(kw or '').strip().lower()
    if not key:
        return rows
    return [row for row in rows
            if any(key in str(row.get(field) or '').lower() for field in fields)]


def paginate(rows, page, size):
    try:
        page_size = max(1, int(size or 5))
        requested_page = max(1, int(page or 1))
    except (TypeError, ValueError):
        raise ServiceError(400, '分页参数格式不正确')
    total = len(rows)
    pages = max(1, -(-total // page_size))
    current = min(requested_page, pages)
    start = (current - 1) * page_size
    return {
        'total': total,
        'page': current,
        'size': page_size,
        'pages': pages,
        'list': rows[start:start + page_size],
    }


def list_resource(res, kw=None, page=None, size=None):
    rows = repository.list_resource(res)
    rows = filter_rows(rows, kw, SEARCH_FIELDS[res])
    result = paginate(rows, page, size)
    if res == 'users':
        result['list'] = [sanitize_user(row) for row in result['list']]
    return result


def get_resource(res, item_id):
    row = repository.get_resource(res, item_id)
    if not row:
        raise ServiceError(404, '数据不存在')
    return sanitize_user(row) if res == 'users' else row


def get_page(name):
    data = repository.get_page_payload(name)
    if data is None:
        raise ServiceError(404, '数据不存在')
    if name == 'feed':
        data = _with_latest_works(data)
    return data


def _with_latest_works(data):
    """首页信息流追加作品库中最新上线的作品。

    li_pages 里的 feed 只是运营位排版（少量精选卡片），后台新增的作品写入
    li_works，两者原本互不关联。这里把「在线」且首页尚未出现过的作品转成
    视频卡插到第一列最前，保证后台新增 / 编辑后刷新首页即可看到。
    """
    columns = data.get('columns') or []
    if not columns:
        return data

    covers = set()
    for column in columns:
        for item in column:
            covers.add(item.get('cover'))

    works = [row for row in repository.list_resource('works') if row.get('status') == '在线']
    works.sort(key=lambda row: (str(row.get('date') or ''), int(row.get('id') or 0)), reverse=True)

    cards = []
    for work in works:
        cover = work.get('cover') or ''
        if not cover or cover in covers:
            continue
        covers.add(cover)
        cards.append({
            'type': 'video',
            'id': str(work.get('id')),
            'cover': cover,
            'alt': '视频封面：' + str(work.get('title') or ''),
            'line1': escape(str(work.get('title') or '')),
            'line2': escape(' · '.join(part for part in (work.get('category'), work.get('author')) if part)),
            'name': escape(str(work.get('author') or '快手用户')),
            'avatar': 'img/avatar-1.png',
            'likes': work.get('likes') or 0,
        })

    if cards:
        data['columns'][0] = cards + list(columns[0])
    return data


def search(kw):
    works = filter_rows(repository.list_resource('works'), kw, SEARCH_FIELDS['works'])
    goods = filter_rows(repository.list_resource('goods'), kw, SEARCH_FIELDS['goods'])
    return {'kw': kw, 'works': works, 'goods': goods}


def _build_detail(work):
    wid = work['id']
    likes = int(work.get('likes') or 0)
    return {
        'id': 'v' + str(wid),
        'workId': wid,
        'cover': work.get('cover') or '',
        'title': work.get('title') or '',
        'category': work.get('category') or '生活随拍',
        'author': {
            'name': work.get('author') or '快手用户',
            'avatar': 'img/avatar-1.png',
            'fans': '1.4万粉丝',
        },
        'music': '原声 - ' + (work.get('author') or '快手用户'),
        'likes': likes,
        'comments': repository.count_comments(wid),
        'favorites': max(1, likes // 10),
        'shares': max(1, likes // 40),
        'following': False,
        'views': work.get('views') or '0',
    }


def _detail_from_content(item):
    return {
        'id': item['id'],
        'workId': item['id'],
        'cover': item.get('cover') or '',
        'title': item.get('title') or '',
        'category': item.get('category') or '生活随拍',
        'author': {
            'name': item.get('author') or '快手用户',
            'avatar': item.get('avatar') or 'img/avatar-1.png',
            'fans': '1.4万粉丝',
        },
        'music': item.get('music') or ('原声 - ' + str(item.get('author') or '快手用户')),
        'likes': int(item.get('likes') or 0),
        'comments': int(item.get('comments') or 0),
        'favorites': int(item.get('favorites') or 0),
        'shares': int(item.get('shares') or 0),
        'views': item.get('views') or '0',
        'following': False,
        'commentList': item.get('commentList') or [],
    }


def get_detail(target, uid=None):
    target = str(target)
    data = None
    contents_doc = repository.get_page_payload('contents') or {}
    for item in contents_doc.get('list', []):
        if str(item.get('id')) == target:
            data = _detail_from_content(item)
            break

    if data is None and target.startswith('v') and target[1:].isdigit():
        data = repository.get_page_payload('detail')
        if data:
            data['workId'] = 1

    if data is None and target.isdigit():
        work = repository.get_resource('works', int(target))
        if work:
            data = _build_detail(work)

    if data is None:
        raise ServiceError(404, '数据不存在')

    # 互动状态按真实登录用户叠加，未登录不再默认读取用户 1。
    if uid is not None:
        for kind, key in (('like', 'likes'), ('favorite', 'favorites')):
            record = repository.get_interaction(kind, target, uid)
            if record:
                if record['value']:
                    data[key] = int(data.get(key) or 0) + 1
                data['i' + kind[0].upper() + kind[1:]] = bool(record['value'])
        follow = repository.get_interaction('follow', target, uid)
        data['following'] = bool(follow['value']) if follow else False
    return data


def interaction_state(target, uid):
    state = {'like': False, 'favorite': False, 'follow': False, 'comments': []}
    for row in repository.list_interactions(target, uid):
        if row['kind'] == 'comment':
            state['comments'].append({'content': row['content'], 'time': row['time']})
        else:
            state[row['kind']] = bool(row['value'])
    return state


def write_interaction(user, body):
    kind = str(body.get('kind') or '')
    target = str(body.get('target') or '')
    if kind not in ('like', 'favorite', 'follow', 'comment'):
        raise ServiceError(400, '未知互动类型')
    if not target:
        raise ServiceError(400, '缺少目标 id')

    if kind == 'comment':
        content = str(body.get('content') or '').strip()
        if not content:
            raise ServiceError(400, '评论内容不能为空')
        repository.save_interaction_comment(target, user['id'], content)
        return {'kind': kind, 'target': target, 'content': content}

    value = 1 if body.get('value') else 0
    repository.save_interaction(kind, target, user['id'], value)
    return {'kind': kind, 'target': target, 'value': value}


def add_comment(user, body):
    try:
        work_id = int(body.get('work_id') or 1)
    except (TypeError, ValueError):
        raise ServiceError(400, '作品 id 格式不正确')
    text = str(body.get('text') or '').strip()
    if not text:
        raise ServiceError(400, '评论内容不能为空')
    if not repository.get_resource('works', work_id):
        raise ServiceError(404, '作品不存在')
    return repository.create_comment(work_id, user, text)
