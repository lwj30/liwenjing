# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-07
# 文件：app.py  Flask 后端服务（独立部署）
# 说明：
#   1. 所有接口统一返回 { code, message, data }，code=0 表示成功；
#   2. 数据存于 SQLite（ks.db），图片由后端 /api/img/<文件名> 接口返回，
#      响应中的 img/ 路径统一改写为后端图片接口的绝对地址；
#   3. 登录签发 Base64 JSON token（与前端 liAuth 格式一致，7 天有效），
#      后台增删改接口需携带请求头 Authorization: Bearer <token>；
#   4. 已开启 CORS 跨域支持，允许前端（GitHub Pages / 本地 8030）直接调用；
#   5. 启动：python app.py（监听 127.0.0.1:8040，前端基地址 http://127.0.0.1:8040）
# ============================================================

import base64
import hashlib
import json
import os
import time
from datetime import date, timedelta

from flask import Flask, g, jsonify, request, send_from_directory

from db import DB_PATH, connect, init_db

app = Flask(__name__)
# 模块级初始化数据库（幂等，建表 IF NOT EXISTS）——兼容 WSGI 部署（PythonAnywhere/gunicorn）
init_db()

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
IMG_DIR = os.path.join(BASE_DIR, 'img')

# 后台可管理的数据实体与对应表名
RES_TABLES = {'works': 'li_works', 'goods': 'li_goods', 'users': 'li_users'}

# 各实体允许写入的列（白名单，防止任意列注入；users 的 passwordHash 由 pwd 计算）
RES_COLUMNS = {
    'works': ['title', 'category', 'author', 'cover', 'views', 'likes', 'status', 'date'],
    'goods': ['image', 'title', 'brand', 'shop', 'price', 'origin', 'sold',
              'spec', 'services', 'stock', 'status', 'date'],
    'users': ['phone', 'name', 'avatar', 'role', 'joined', 'status'],
}

# 搜索接口允许匹配的字段
SEARCH_FIELDS = {
    'works': ['title', 'author', 'category', 'status'],
    'goods': ['title', 'brand', 'shop', 'status'],
    'users': ['phone', 'name', 'role', 'status'],
}


# ============================================================
# 一、通用工具：统一响应、密码哈希、图片地址改写
# ============================================================
def ok(data=None):
    """统一成功响应（数据中的图片路径统一改写为后端绝对地址）"""
    return jsonify({'code': 0, 'message': 'ok', 'data': rewrite_images(data)})


def fail(code, message):
    """统一失败响应"""
    return jsonify({'code': code, 'message': message, 'data': None})


def sha256_hex(text):
    """SHA-256 摘要，与前端 liHashPwd 的 Web Crypto 结果一致"""
    return hashlib.sha256(str(text).encode('utf-8')).hexdigest()


def to_backend_url(value):
    """把数据中的 img/xx 路径改写为后端图片接口的绝对地址"""
    if isinstance(value, str) and value.startswith('img/'):
        return request.url_root.rstrip('/') + '/api/' + value
    return value


def rewrite_images(obj):
    """递归遍历响应数据，把所有图片路径改为后端绝对地址"""
    if isinstance(obj, dict):
        return {key: rewrite_images(val) for key, val in obj.items()}
    if isinstance(obj, list):
        return [rewrite_images(item) for item in obj]
    return to_backend_url(obj)


def rows_dict(cur):
    """sqlite3 游标结果转字典列表"""
    return [dict(row) for row in cur.fetchall()]


def filter_rows(rows, kw, fields):
    """关键词过滤（大小写不敏感，与前端 liApiFilter 语义一致）"""
    key = str(kw or '').strip().lower()
    if not key:
        return rows
    return [row for row in rows
            if any(key in str(row.get(field) or '').lower() for field in fields)]


def paginate(rows, page, size):
    """内存分页，与前端 liApiPage 语义一致"""
    total = len(rows)
    size = max(1, int(size or 5))
    pages = max(1, -(-total // size))
    current = min(max(1, int(page or 1)), pages)
    start = (current - 1) * size
    return {
        'total': total,
        'page': current,
        'size': size,
        'pages': pages,
        'list': rows[start:start + size],
    }


# ============================================================
# 二、数据库连接管理（每个请求上下文一个连接）
# ============================================================
def get_db():
    if 'db' not in g:
        g.db = connect()
    return g.db


@app.teardown_appcontext
def close_db(exception):
    db = g.pop('db', None)
    if db is not None:
        db.close()


# ============================================================
# 三、登录态：token 签发与校验（与前端 liAuth 格式一致）
# ============================================================
def make_token(user):
    payload = {
        'uid': user['id'],
        'name': user['name'],
        'phone': user['phone'],
        'role': user['role'],
        'avatar': user['avatar'],
        'exp': int(time.time() * 1000) + 7 * 24 * 3600 * 1000,
    }
    raw = json.dumps(payload, ensure_ascii=False).encode('utf-8')
    return base64.b64encode(raw).decode('ascii')


def current_user():
    """解析请求头 Authorization: Bearer <token>，无效或过期返回 None"""
    auth = request.headers.get('Authorization', '')
    if not auth.startswith('Bearer '):
        return None
    try:
        payload = json.loads(base64.b64decode(auth[7:]).decode('utf-8'))
    except Exception:
        return None
    if not payload.get('exp') or payload['exp'] < time.time() * 1000:
        return None
    return payload


# ============================================================
# 四、内容接口（公开）
# ============================================================
@app.route('/api/health')
def api_health():
    return ok({'service': 'ks-backend', 'database': os.path.basename(DB_PATH)})


@app.route('/api/works')
def api_works():
    """GET 作品列表：支持 page/size 分页与 kw 关键词搜索"""
    rows = rows_dict(get_db().execute('SELECT * FROM li_works ORDER BY "id"'))
    rows = filter_rows(rows, request.args.get('kw'), SEARCH_FIELDS['works'])
    return ok(paginate(rows, request.args.get('page'), request.args.get('size')))


@app.route('/api/works/<int:work_id>')
def api_work_detail(work_id):
    """GET 作品详情"""
    row = get_db().execute('SELECT * FROM li_works WHERE "id"=?', (work_id,)).fetchone()
    if not row:
        return fail(404, '数据不存在')
    return ok(dict(row))


@app.route('/api/goods')
def api_goods():
    """GET 商品列表：支持 page/size 分页与 kw 关键词搜索"""
    rows = rows_dict(get_db().execute('SELECT * FROM li_goods ORDER BY "id"'))
    rows = filter_rows(rows, request.args.get('kw'), SEARCH_FIELDS['goods'])
    return ok(paginate(rows, request.args.get('page'), request.args.get('size')))


@app.route('/api/goods/<int:goods_id>')
def api_goods_detail(goods_id):
    """GET 商品详情"""
    row = get_db().execute('SELECT * FROM li_goods WHERE "id"=?', (goods_id,)).fetchone()
    if not row:
        return fail(404, '数据不存在')
    return ok(dict(row))


@app.route('/api/users')
def api_users():
    """GET 用户列表：支持 page/size 分页与 kw 关键词搜索"""
    rows = rows_dict(get_db().execute('SELECT * FROM li_users ORDER BY "id"'))
    rows = filter_rows(rows, request.args.get('kw'), SEARCH_FIELDS['users'])
    return ok(paginate(rows, request.args.get('page'), request.args.get('size')))


@app.route('/api/users/<int:user_id>')
def api_user_detail(user_id):
    """GET 用户详情"""
    row = get_db().execute('SELECT * FROM li_users WHERE "id"=?', (user_id,)).fetchone()
    if not row:
        return fail(404, '数据不存在')
    return ok(dict(row))


@app.route('/api/comments')
def api_comments():
    """GET 评论列表：?work_id=1，按作品过滤"""
    work_id = request.args.get('work_id') or 1
    rows = rows_dict(get_db().execute(
        'SELECT * FROM li_comments WHERE "work_id"=? ORDER BY "id"', (work_id,)))
    return ok({'total': len(rows), 'list': rows})


@app.route('/api/page/<name>')
def api_page(name):
    """GET 页面展示数据：feed/feed-follow/category/detail/messages/search/shop/hot/drama/user"""
    row = get_db().execute('SELECT "payload" FROM li_pages WHERE "page"=?', (name,)).fetchone()
    if not row:
        return fail(404, '数据不存在')
    return ok(json.loads(row['payload']))


@app.route('/api/search')
def api_search():
    """GET 全局搜索：?kw=猫，同时检索作品与商品"""
    kw = request.args.get('kw', '')
    db = get_db()
    works = filter_rows(rows_dict(db.execute('SELECT * FROM li_works')), kw, SEARCH_FIELDS['works'])
    goods = filter_rows(rows_dict(db.execute('SELECT * FROM li_goods')), kw, SEARCH_FIELDS['goods'])
    return ok({'kw': kw, 'works': works, 'goods': goods})


@app.route('/api/img/<path:filename>')
def api_img(filename):
    """GET 图片接口：前端所有图片统一从后端获取"""
    return send_from_directory(IMG_DIR, filename)


# ============================================================
# 五、登录与注册
# ============================================================
@app.route('/api/login', methods=['POST'])
def api_login():
    """POST 登录：{phone, pwd}，成功返回 token 与用户信息"""
    body = request.get_json(silent=True) or {}
    phone = str(body.get('phone') or '').strip()
    pwd = str(body.get('pwd') or body.get('password') or '')
    if not phone or not pwd:
        return fail(400, '手机号和密码不能为空')

    row = get_db().execute('SELECT * FROM li_users WHERE "phone"=?', (phone,)).fetchone()
    if not row:
        return fail(1001, '手机号未注册')
    user = dict(row)
    if user['status'] == '禁用':
        return fail(1002, '账号已被禁用')
    if user['passwordHash'] != sha256_hex(pwd):
        return fail(1003, '密码错误')

    return ok({
        'token': make_token(user),
        'user': {key: user[key] for key in ('id', 'name', 'phone', 'role', 'avatar')},
    })


@app.route('/api/register', methods=['POST'])
def api_register():
    """POST 注册：{phone, name, pwd}，手机号重复返回 1004"""
    body = request.get_json(silent=True) or {}
    phone = str(body.get('phone') or '').strip()
    name = str(body.get('name') or '').strip()
    pwd = str(body.get('pwd') or body.get('password') or '')
    if not phone or not name or not pwd:
        return fail(400, '手机号、昵称和密码不能为空')

    db = get_db()
    exists = db.execute('SELECT "id" FROM li_users WHERE "phone"=?', (phone,)).fetchone()
    if exists:
        return fail(1004, '该手机号已注册')

    new_id = db.execute('SELECT COALESCE(MAX("id"), 0) + 1 AS nid FROM li_users').fetchone()['nid']
    db.execute(
        'INSERT INTO li_users ("id", "phone", "name", "avatar", "role", "joined", "status", "passwordHash") '
        'VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        (new_id, phone, name, 'img/avatar-me.svg', 'user', date.today().isoformat(), '正常', sha256_hex(pwd)))
    db.commit()
    return ok({'id': new_id, 'name': name, 'phone': phone})


# ============================================================
# 六、后台管理接口（需登录，Authorization: Bearer <token>）
# ============================================================
@app.route('/api/admin/<res>', methods=['POST'])
def api_admin_create(res):
    """POST 新增实体记录：works / goods / users"""
    if res not in RES_TABLES:
        return fail(404, '未知数据实体')
    user = current_user()
    if not user:
        return fail(401, '未登录')

    table = RES_TABLES[res]
    body = request.get_json(silent=True) or {}
    data = {col: body[col] for col in RES_COLUMNS[res] if col in body}
    if res == 'users':
        data.setdefault('role', 'user')
        data.setdefault('status', '正常')
        data.setdefault('joined', date.today().isoformat())
        data['passwordHash'] = sha256_hex(str(body.get('pwd') or '123456'))
    if not data:
        return fail(400, '缺少可写入字段')

    db = get_db()
    new_id = db.execute('SELECT COALESCE(MAX("id"), 0) + 1 AS nid FROM %s' % table).fetchone()['nid']
    columns = ['id'] + list(data.keys())
    cols_sql = ', '.join('"%s"' % c for c in columns)
    marks = ', '.join('?' for _ in columns)
    db.execute('INSERT INTO %s (%s) VALUES (%s)' % (table, cols_sql, marks),
               [new_id] + [data[c] for c in data.keys()])
    db.commit()

    row = db.execute('SELECT * FROM %s WHERE "id"=?' % table, (new_id,)).fetchone()
    return ok(dict(row))


@app.route('/api/admin/<res>/<int:item_id>', methods=['PUT'])
def api_admin_update(res, item_id):
    """PUT 编辑实体记录：按传入字段更新"""
    if res not in RES_TABLES:
        return fail(404, '未知数据实体')
    user = current_user()
    if not user:
        return fail(401, '未登录')

    table = RES_TABLES[res]
    body = request.get_json(silent=True) or {}
    data = {col: body[col] for col in RES_COLUMNS[res] if col in body}
    if res == 'users' and body.get('pwd'):
        data['passwordHash'] = sha256_hex(str(body['pwd']))
    if not data:
        return fail(400, '没有可更新的字段')

    db = get_db()
    sets = ', '.join('"%s"=?' % col for col in data)
    cur = db.execute('UPDATE %s SET %s WHERE "id"=?' % (table, sets),
                     list(data.values()) + [item_id])
    if cur.rowcount == 0:
        return fail(404, '数据不存在')
    db.commit()

    row = db.execute('SELECT * FROM %s WHERE "id"=?' % table, (item_id,)).fetchone()
    return ok(dict(row))


@app.route('/api/admin/<res>/<int:item_id>', methods=['DELETE'])
def api_admin_delete(res, item_id):
    """DELETE 删除实体记录；用户表禁止删除当前登录账号"""
    if res not in RES_TABLES:
        return fail(404, '未知数据实体')
    user = current_user()
    if not user:
        return fail(401, '未登录')
    if res == 'users' and user.get('uid') == item_id:
        return fail(1005, '不能删除当前登录账号')

    table = RES_TABLES[res]
    db = get_db()
    cur = db.execute('DELETE FROM %s WHERE "id"=?' % table, (item_id,))
    if cur.rowcount == 0:
        return fail(404, '数据不存在')
    db.commit()
    return ok({'id': item_id})


@app.route('/api/admin/reset', methods=['POST'])
def api_admin_reset():
    """POST 还原演示数据：清空并重新导入初始测试数据（需登录）"""
    user = current_user()
    if not user:
        return fail(401, '未登录')

    import seed
    db = get_db()
    seed.clear_tables(db)
    seed.populate(db)
    db.commit()
    return ok({'reset': True})


@app.route('/api/admin/stats')
def api_admin_stats():
    """GET 仪表盘统计：分类分布 / 状态分布 / 近 7 天趋势，全部实时计算"""
    user = current_user()
    if not user:
        return fail(401, '未登录')

    db = get_db()
    works = rows_dict(db.execute('SELECT * FROM li_works'))
    goods = rows_dict(db.execute('SELECT * FROM li_goods'))
    users_total = db.execute('SELECT COUNT(*) AS c FROM li_users').fetchone()['c']

    category_map = {}
    for work in works:
        key = work.get('category') or '未分类'
        category_map[key] = category_map.get(key, 0) + 1
    works_by_cat = sorted(({'name': k, 'value': v} for k, v in category_map.items()),
                          key=lambda item: -item['value'])

    status_map = {}
    for work in works:
        key = work.get('status') or '未知'
        status_map[key] = status_map.get(key, 0) + 1
    status_dist = [{'name': k, 'value': v} for k, v in status_map.items()]

    trend = []
    today = date.today()
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        key = day.isoformat()
        value = (sum(1 for w in works if w.get('date') == key) +
                 sum(1 for g in goods if g.get('date') == key))
        trend.append({'date': '%d-%d' % (day.month, day.day), 'value': value})

    return ok({
        'totals': {
            'works': len(works),
            'goods': len(goods),
            'users': users_total,
            'online': sum(1 for w in works if w.get('status') == '在线'),
        },
        'worksByCat': works_by_cat,
        'statusDist': status_dist,
        'trend': trend,
    })


# ============================================================
# 七、CORS 跨域支持与统一错误处理
# ============================================================
@app.after_request
def add_cors_headers(response):
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
    return response


@app.errorhandler(404)
def handle_not_found(error):
    return fail(404, '接口不存在')


@app.errorhandler(500)
def handle_server_error(error):
    return fail(500, '服务器内部错误')


if __name__ == '__main__':
    # 本地运行默认 127.0.0.1:8040；部署到 PaaS 平台时读取 PORT 环境变量并监听 0.0.0.0
    port = int(os.environ.get('PORT', 8040))
    host = os.environ.get('HOST', '127.0.0.1')
    app.run(host=host, port=port, debug=False)
