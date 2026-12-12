# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-12
# 文件：test_api.py  后端接口与鉴权回归测试
# 说明：
#   1. 覆盖公开内容、图片、验证码、登录注册、角色隔离、个人数据与后台 CRUD；
#   2. 每条用例输出 PASS/FAIL 和返回内容，可作为课程接口测试截图证据；
#   3. 运行：先启动后端（python app.py），再执行 python test_api.py。
# ============================================================

import base64
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request

BASE = 'http://127.0.0.1:8040'
results = []


def call(method, path, body=None, token=None):
    """发起 HTTP 请求，返回 (HTTP状态码, 响应体, 响应头)。"""
    req = urllib.request.Request(BASE + path, method=method)
    req.add_header('Content-Type', 'application/json')
    if token:
        req.add_header('Authorization', 'Bearer ' + token)
    data = json.dumps(body).encode('utf-8') if body is not None else None
    try:
        with urllib.request.urlopen(req, data, timeout=10) as resp:
            return resp.status, parse_body(resp), resp.headers
    except urllib.error.HTTPError as err:
        return err.code, parse_body(err), err.headers


def parse_body(resp):
    raw = resp.read()
    if 'json' in resp.headers.get('Content-Type', ''):
        return json.loads(raw.decode('utf-8'))
    return raw


def check(name, condition, extra=''):
    mark = 'PASS' if condition else 'FAIL'
    results.append(mark)
    print('%s  %-44s %s' % (mark, name, extra))


def wait_server(retries=10):
    for _ in range(retries):
        try:
            status, body, _ = call('GET', '/api/health')
            if status == 200 and body.get('code') == 0:
                return True
        except Exception:
            time.sleep(1)
    return False


def captcha_fields():
    """测试脚本读取 SVG 可见字符，模拟用户识别并填写验证码。"""
    _, body, _ = call('GET', '/api/captcha')
    data = body.get('data') or {}
    match = re.search(r'<text[^>]*>([A-Z0-9]{4})</text>', data.get('svg', ''))
    if not match:
        raise AssertionError('验证码 SVG 中未找到 4 位字符')
    return {'captchaId': data['captchaId'], 'captcha': match.group(1)}


def login_body(phone, pwd, source):
    body = {'phone': phone, 'pwd': pwd, 'source': source}
    body.update(captcha_fields())
    return body


def register_body(phone, name='测试用户', pwd='abc123456'):
    body = {'phone': phone, 'name': name, 'pwd': pwd}
    body.update(captcha_fields())
    return body


def forged_admin_token(user_token):
    """保留原签名但篡改 payload，服务端必须拒绝。"""
    encoded, signature = user_token.split('.')
    padded = encoded + '=' * (-len(encoded) % 4)
    payload = json.loads(base64.urlsafe_b64decode(padded).decode('utf-8'))
    payload['role'] = 'admin'
    raw = json.dumps(payload, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    changed = base64.urlsafe_b64encode(raw).decode('ascii').rstrip('=')
    return changed + '.' + signature


def main():
    if not wait_server():
        print('后端未启动，请先运行：python app.py')
        return 1

    print('=' * 76)
    print('一、公开内容接口')
    print('=' * 76)

    status, body, _ = call('GET', '/api/health')
    check('GET /api/health 健康检查', status == 200 and body['code'] == 0)

    _, body, _ = call('GET', '/api/works?page=1&size=5')
    data = body.get('data') or {}
    check('GET /api/works 作品分页',
          body['code'] == 0 and data.get('total', 0) > 0 and len(data.get('list', [])) == 5,
          'total=%s pages=%s' % (data.get('total'), data.get('pages')))

    _, body, _ = call('GET', '/api/works?kw=' + urllib.parse.quote('猫'))
    data = body.get('data') or {}
    check('GET /api/works?kw=猫 作品搜索',
          body['code'] == 0 and all('猫' in str(row.get('title', '')) for row in data.get('list', [])),
          '命中 %s 条' % data.get('total'))

    _, body, _ = call('GET', '/api/works/1')
    check('GET /api/works/1 作品详情', body['code'] == 0 and body['data'].get('id') == 1)

    _, body, _ = call('GET', '/api/works/9999')
    check('GET /api/works/9999 不存在返回404', body['code'] == 404)

    _, body, _ = call('GET', '/api/goods')
    check('GET /api/goods 商品列表', body['code'] == 0 and body['data'].get('total', 0) >= 6)

    _, body, _ = call('GET', '/api/goods/1')
    check('GET /api/goods/1 商品详情', body['code'] == 0 and body['data'].get('id') == 1)

    _, body, _ = call('GET', '/api/comments?work_id=1')
    check('GET /api/comments 公开评论列表', body['code'] == 0 and body['data'].get('total', 0) > 0)

    _, body, _ = call('GET', '/api/page/feed')
    check('GET /api/page/feed 首页数据公开', body['code'] == 0 and 'columns' in (body.get('data') or {}))

    _, body, _ = call('GET', '/api/page/hot')
    check('GET /api/page/hot 热榜数据', body['code'] == 0)

    _, body, _ = call('GET', '/api/search?kw=' + urllib.parse.quote('猫'))
    data = body.get('data') or {}
    check('GET /api/search 全局搜索', body['code'] == 0 and (data.get('works') or data.get('goods')))

    _, body, _ = call('GET', '/api/detail/1')
    check('GET /api/detail/1 统一内容详情', body['code'] == 0 and body['data'].get('workId') == 1)

    print()
    print('=' * 76)
    print('二、图片接口')
    print('=' * 76)

    status, _, headers = call('GET', '/api/img/u-01.jpg')
    check('GET /api/img/u-01.jpg 封面图',
          status == 200 and 'image/jpeg' in headers.get('Content-Type', ''),
          headers.get('Content-Type', ''))

    status, _, headers = call('GET', '/api/img/avatar-me.svg')
    check('GET /api/img/avatar-me.svg 头像SVG',
          status == 200 and 'svg' in headers.get('Content-Type', ''))

    _, body, _ = call('GET', '/api/works/1')
    cover = str((body.get('data') or {}).get('cover', ''))
    check('图片地址改写为后端绝对地址', cover.startswith('http') and '/api/img/' in cover, cover)

    print()
    print('=' * 76)
    print('三、未登录鉴权拦截')
    print('=' * 76)

    for path in ('/api/users', '/api/users/2', '/api/page/user',
                 '/api/page/messages', '/api/page/feed-follow', '/api/interactions/1'):
        _, body, _ = call('GET', path)
        check('GET %s 未登录返回401' % path, body['code'] == 401)

    _, body, _ = call('POST', '/api/interact', {'kind': 'like', 'target': '1', 'value': True})
    check('POST /api/interact 未登录返回401', body['code'] == 401)

    _, body, _ = call('POST', '/api/comments', {'work_id': 1, 'text': '未登录评论'})
    check('POST /api/comments 未登录返回401', body['code'] == 401)

    _, body, _ = call('GET', '/api/admin/stats')
    check('GET /api/admin/stats 未登录返回401', body['code'] == 401)

    print()
    print('=' * 76)
    print('四、图形验证码、登录与注册')
    print('=' * 76)

    _, body, _ = call('GET', '/api/captcha')
    captcha_data = body.get('data') or {}
    check('GET /api/captcha 返回SVG与captchaId',
          body['code'] == 0 and '<svg' in captcha_data.get('svg', '') and captcha_data.get('captchaId'))

    bad_captcha = captcha_fields()
    bad_captcha['captcha'] = '0000'
    bad_captcha.update({'phone': '13800000000', 'pwd': 'admin123', 'source': 'user'})
    _, body, _ = call('POST', '/api/login', bad_captcha)
    check('POST /api/login 错误验证码返回1007', body['code'] == 1007)

    _, body, _ = call('POST', '/api/login', {'phone': '13800000000', 'pwd': 'admin123'})
    check('POST /api/login 缺少验证码返回1007', body['code'] == 1007)

    _, body, _ = call('POST', '/api/login', login_body('13800000000', 'wrong', 'user'))
    check('POST /api/login 密码错误返回1003', body['code'] == 1003)

    _, body, _ = call('POST', '/api/login', login_body('13700000000', 'admin123', 'user'))
    check('POST /api/login 禁用账号返回1002', body['code'] == 1002)

    _, body, _ = call('POST', '/api/login', login_body('19999999999', 'admin123', 'user'))
    check('POST /api/login 未注册返回1001', body['code'] == 1001)

    _, body, _ = call('POST', '/api/login', login_body('13900000000', 'admin123', 'user'))
    check('管理员禁止登录前台返回1006', body['code'] == 1006)

    _, body, _ = call('POST', '/api/login', login_body('13800000000', 'admin123', 'admin'))
    check('普通用户禁止登录后台返回1006', body['code'] == 1006)

    admin_login = login_body('13900000000', 'admin123', 'admin')
    _, body, _ = call('POST', '/api/login', admin_login)
    admin_token = (body.get('data') or {}).get('token', '')
    check('管理员从后台入口登录成功',
          body['code'] == 0 and len(admin_token.split('.')) == 2,
          str((body.get('data') or {}).get('user', {}).get('name', '')))

    user_login = login_body('13800000000', 'admin123', 'user')
    _, body, _ = call('POST', '/api/login', user_login)
    user_token = (body.get('data') or {}).get('token', '')
    check('普通用户从前台入口登录成功',
          body['code'] == 0 and (body.get('data') or {}).get('user', {}).get('role') == 'user')

    _, body, _ = call('POST', '/api/login', user_login)
    check('验证码不可重复使用', body['code'] == 1007)

    new_phone = '136' + str(int(time.time()))[-8:]
    _, body, _ = call('POST', '/api/register', {'phone': new_phone, 'name': '测试用户', 'pwd': 'abc123456'})
    check('POST /api/register 缺少验证码返回1007', body['code'] == 1007)

    _, body, _ = call('POST', '/api/register', register_body(new_phone))
    new_uid = (body.get('data') or {}).get('id')
    check('POST /api/register 验证码注册成功', body['code'] == 0, '新用户id=%s' % new_uid)

    _, body, _ = call('POST', '/api/register', register_body(new_phone, '重复用户'))
    check('POST /api/register 重复手机号返回1004', body['code'] == 1004)

    print()
    print('=' * 76)
    print('五、角色隔离、个人信息与签名 token')
    print('=' * 76)

    _, body, _ = call('GET', '/api/users', token=user_token)
    check('普通用户访问用户列表返回403', body['code'] == 403)

    _, body, _ = call('GET', '/api/users', token=admin_token)
    users = (body.get('data') or {}).get('list', [])
    check('管理员访问用户列表成功', body['code'] == 0 and len(users) >= 3)
    check('用户列表不返回passwordHash', all('passwordHash' not in row for row in users))

    _, body, _ = call('GET', '/api/users/2', token=user_token)
    check('普通用户读取本人信息成功',
          body['code'] == 0 and body['data'].get('phone') == '13800000000')
    check('个人详情不返回passwordHash', 'passwordHash' not in (body.get('data') or {}))

    _, body, _ = call('GET', '/api/users/1', token=user_token)
    check('普通用户读取他人信息返回403', body['code'] == 403)

    _, body, _ = call('GET', '/api/page/messages', token=user_token)
    check('普通用户读取消息数据成功', body['code'] == 0 and 'list' in (body.get('data') or {}))

    _, body, _ = call('GET', '/api/page/user', token=user_token)
    check('普通用户读取个人页数据成功', body['code'] == 0)

    _, body, _ = call('GET', '/api/page/messages', token=admin_token)
    check('管理员访问前台私人数据返回403', body['code'] == 403)

    _, body, _ = call('GET', '/api/admin/stats', token=user_token)
    check('普通用户访问后台统计返回403', body['code'] == 403)

    _, body, _ = call('POST', '/api/admin/works', {'title': '越权测试'}, user_token)
    check('普通用户新增后台作品返回403', body['code'] == 403)

    forged = forged_admin_token(user_token)
    _, body, _ = call('GET', '/api/users', token=forged)
    check('篡改角色的签名token返回401', body['code'] == 401)

    print()
    print('=' * 76)
    print('六、登录用户互动接口')
    print('=' * 76)

    _, body, _ = call('POST', '/api/interact',
                      {'kind': 'like', 'target': 'li-auth-test', 'value': True}, user_token)
    check('普通用户点赞写入成功', body['code'] == 0 and body['data'].get('value') == 1)

    _, body, _ = call('GET', '/api/interactions/li-auth-test', token=user_token)
    check('互动状态属于当前登录用户', body['code'] == 0 and body['data'].get('like') is True)

    _, body, _ = call('GET', '/api/interactions/li-auth-test', token=admin_token)
    check('管理员写入前台互动身份被拒绝', body['code'] == 403)

    comment_text = '鉴权测试评论-' + str(int(time.time()))
    _, body, _ = call('POST', '/api/comments',
                      {'work_id': 1, 'text': comment_text, 'name': '伪造昵称'}, user_token)
    check('登录用户发表评论成功', body['code'] == 0 and body['data'].get('text') == comment_text)
    check('评论身份由token决定而非请求体',
          body['data'].get('name') == 'ally' and body['data'].get('user_id') == 2)

    print()
    print('=' * 76)
    print('七、管理员后台增删改查与统计')
    print('=' * 76)

    _, body, _ = call('POST', '/api/admin/works', {'title': '未鉴权测试'})
    check('POST /api/admin/works 未登录返回401', body['code'] == 401)

    _, body, _ = call('POST', '/api/admin/works',
                      {'title': '接口测试作品', 'category': '生活随拍', 'author': '李汶静',
                       'cover': 'img/u-01.jpg', 'views': '100', 'likes': 1,
                       'status': '在线', 'date': '2026-12-12'}, admin_token)
    work_id = (body.get('data') or {}).get('id')
    check('POST /api/admin/works 新增作品', body['code'] == 0, 'id=%s' % work_id)

    _, body, _ = call('PUT', '/api/admin/works/%s' % work_id,
                      {'title': '接口测试作品（已编辑）', 'status': '审核中'}, admin_token)
    check('PUT /api/admin/works/<id> 编辑作品',
          body['code'] == 0 and body['data']['status'] == '审核中')

    _, body, _ = call('DELETE', '/api/admin/works/%s' % work_id, None, admin_token)
    check('DELETE /api/admin/works/<id> 删除作品', body['code'] == 0)

    _, body, _ = call('POST', '/api/admin/goods',
                      {'image': 'img/goods-01.jpg', 'title': '接口测试商品', 'brand': '测试',
                       'shop': '长林壹号', 'price': '9.9', 'stock': 10,
                       'status': '上架', 'date': '2026-12-12'}, admin_token)
    goods_id = (body.get('data') or {}).get('id')
    check('POST /api/admin/goods 新增商品', body['code'] == 0, 'id=%s' % goods_id)

    _, body, _ = call('PUT', '/api/admin/goods/%s' % goods_id, {'price': '19.9'}, admin_token)
    check('PUT /api/admin/goods/<id> 编辑商品',
          body['code'] == 0 and body['data']['price'] == '19.9')

    _, body, _ = call('DELETE', '/api/admin/goods/%s' % goods_id, None, admin_token)
    check('DELETE /api/admin/goods/<id> 删除商品', body['code'] == 0)

    _, body, _ = call('DELETE', '/api/admin/users/1', None, admin_token)
    check('DELETE /api/admin/users/1 删除自己返回1005', body['code'] == 1005)

    _, body, _ = call('PUT', '/api/admin/users/%s' % new_uid, {'status': '禁用'}, admin_token)
    check('PUT /api/admin/users/<id> 禁用新用户',
          body['code'] == 0 and body['data']['status'] == '禁用')
    check('后台编辑用户不返回passwordHash', 'passwordHash' not in (body.get('data') or {}))

    _, body, _ = call('DELETE', '/api/admin/users/%s' % new_uid, None, admin_token)
    check('DELETE /api/admin/users/<id> 删除新用户', body['code'] == 0)

    _, body, _ = call('GET', '/api/admin/stats', token=admin_token)
    totals = (body.get('data') or {}).get('totals') or {}
    check('GET /api/admin/stats 真实统计',
          body['code'] == 0 and totals.get('works', 0) > 0 and len(body['data'].get('trend', [])) == 7,
          '作品=%s 商品=%s 用户=%s' % (totals.get('works'), totals.get('goods'), totals.get('users')))

    _, body, _ = call('POST', '/api/admin/reset', {}, admin_token)
    check('POST /api/admin/reset 还原测试数据', body['code'] == 0)

    _, body, _ = call('GET', '/api/comments?work_id=1')
    remaining = (body.get('data') or {}).get('list', [])
    check('测试评论已随数据还原清理', all(row.get('text') != comment_text for row in remaining))

    print()
    print('=' * 76)
    passed = results.count('PASS')
    failed = results.count('FAIL')
    print('测试完成：共 %d 项，PASS %d 项，FAIL %d 项' % (len(results), passed, failed))
    print('=' * 76)
    return 1 if failed else 0


if __name__ == '__main__':
    raise SystemExit(main())
