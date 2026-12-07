# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-07
# 文件：test_api.py  后端接口自测脚本
# 说明：
#   1. 覆盖全部接口：内容查询、图片接口、登录注册、后台增删改查与统计；
#   2. 每条用例输出 PASS/FAIL 与返回 code，可作为接口测试证据截图；
#   3. 运行：先启动后端（python app.py），再执行 python test_api.py
# ============================================================

import json
import time
import urllib.error
import urllib.parse
import urllib.request

BASE = 'http://127.0.0.1:8040'

results = []


def call(method, path, body=None, token=None):
    """发起 HTTP 请求，返回 (HTTP状态码, 响应体, 响应头)；JSON 自动解析，二进制原样返回"""
    request = urllib.request.Request(BASE + path, method=method)
    request.add_header('Content-Type', 'application/json')
    if token:
        request.add_header('Authorization', 'Bearer ' + token)
    data = json.dumps(body).encode('utf-8') if body is not None else None
    try:
        with urllib.request.urlopen(request, data, timeout=10) as resp:
            return resp.status, parse_body(resp), resp.headers
    except urllib.error.HTTPError as err:
        return err.code, parse_body(err), err.headers


def parse_body(resp):
    """JSON 响应解析为对象，其余（图片等二进制）返回原始字节"""
    raw = resp.read()
    if 'json' in resp.headers.get('Content-Type', ''):
        return json.loads(raw.decode('utf-8'))
    return raw


def check(name, condition, extra=''):
    mark = 'PASS' if condition else 'FAIL'
    results.append(mark)
    print('%s  %-38s %s' % (mark, name, extra))


def wait_server(retries=10):
    """等待后端启动完成"""
    for _ in range(retries):
        try:
            call('GET', '/api/health')
            return True
        except Exception:
            time.sleep(1)
    return False


def main():
    if not wait_server():
        print('后端未启动，请先运行：python app.py')
        return

    print('=' * 70)
    print('一、内容接口（公开，浏览器可直接访问）')
    print('=' * 70)

    status, body, _ = call('GET', '/api/health')
    check('GET /api/health 健康检查', status == 200 and body['code'] == 0)

    status, body, _ = call('GET', '/api/works?page=1&size=5')
    data = body.get('data') or {}
    check('GET /api/works 作品列表分页',
          body['code'] == 0 and data.get('total', 0) > 0 and len(data.get('list', [])) == 5,
          'total=%s pages=%s' % (data.get('total'), data.get('pages')))

    status, body, _ = call('GET', '/api/works?kw=' + urllib.parse.quote('猫'))
    data = body.get('data') or {}
    check('GET /api/works?kw=猫 作品搜索',
          body['code'] == 0 and all('猫' in str(row.get('title', '')) for row in data.get('list', [])),
          '命中 %s 条' % data.get('total'))

    status, body, _ = call('GET', '/api/works/1')
    check('GET /api/works/1 作品详情',
          body['code'] == 0 and body['data'].get('id') == 1,
          str(body['data'].get('title', ''))[:20])

    status, body, _ = call('GET', '/api/works/9999')
    check('GET /api/works/9999 详情不存在返回404', body['code'] == 404)

    status, body, _ = call('GET', '/api/goods')
    data = body.get('data') or {}
    check('GET /api/goods 商品列表', body['code'] == 0 and data.get('total', 0) >= 6,
          'total=%s' % data.get('total'))

    status, body, _ = call('GET', '/api/goods/1')
    check('GET /api/goods/1 商品详情',
          body['code'] == 0 and body['data'].get('id') == 1)

    status, body, _ = call('GET', '/api/users')
    data = body.get('data') or {}
    check('GET /api/users 用户列表', body['code'] == 0 and data.get('total', 0) >= 3,
          'total=%s' % data.get('total'))

    status, body, _ = call('GET', '/api/comments?work_id=1')
    data = body.get('data') or {}
    check('GET /api/comments?work_id=1 评论列表',
          body['code'] == 0 and len(data.get('list', [])) > 0,
          '%s 条' % data.get('total'))

    status, body, _ = call('GET', '/api/page/feed')
    check('GET /api/page/feed 首页信息流数据',
          body['code'] == 0 and 'columns' in (body.get('data') or {}))

    status, body, _ = call('GET', '/api/page/hot')
    check('GET /api/page/hot 热榜数据', body['code'] == 0)

    status, body, _ = call('GET', '/api/search?kw=' + urllib.parse.quote('猫'))
    data = body.get('data') or {}
    check('GET /api/search?kw=猫 全局搜索',
          body['code'] == 0 and (data.get('works') or data.get('goods')))

    print()
    print('=' * 70)
    print('二、图片接口（图片全部由后端返回，响应含绝对地址）')
    print('=' * 70)

    status, _, headers = call('GET', '/api/img/u-01.jpg')
    check('GET /api/img/u-01.jpg 封面图',
          status == 200 and 'image/jpeg' in headers.get('Content-Type', ''),
          headers.get('Content-Type', ''))

    status, _, headers = call('GET', '/api/img/avatar-me.svg')
    check('GET /api/img/avatar-me.svg 头像SVG',
          status == 200 and 'svg' in headers.get('Content-Type', ''),
          headers.get('Content-Type', ''))

    status, body, _ = call('GET', '/api/works/1')
    cover = str((body.get('data') or {}).get('cover', ''))
    check('响应图片地址已改写为后端绝对地址', cover.startswith('http') and '/api/img/' in cover, cover)

    print()
    print('=' * 70)
    print('三、登录注册')
    print('=' * 70)

    status, body, _ = call('POST', '/api/login', {'phone': '13900000000', 'pwd': 'wrong'})
    check('POST /api/login 密码错误返回1003', body['code'] == 1003)

    status, body, _ = call('POST', '/api/login', {'phone': '13700000000', 'pwd': 'admin123'})
    check('POST /api/login 禁用账号返回1002', body['code'] == 1002)

    status, body, _ = call('POST', '/api/login', {'phone': '19999999999', 'pwd': 'x'})
    check('POST /api/login 未注册返回1001', body['code'] == 1001)

    status, body, _ = call('POST', '/api/login', {'phone': '13900000000', 'pwd': 'admin123'})
    token = (body.get('data') or {}).get('token', '')
    check('POST /api/login 管理员登录成功',
          body['code'] == 0 and len(token) > 10,
          str((body.get('data') or {}).get('user', {}).get('name', '')))

    status, body, _ = call('POST', '/api/register', {'phone': '13611112222', 'name': '测试用户', 'pwd': 'abc123456'})
    new_uid = (body.get('data') or {}).get('id')
    check('POST /api/register 注册新用户', body['code'] == 0, '新用户id=%s' % new_uid)

    status, body, _ = call('POST', '/api/register', {'phone': '13611112222', 'name': '重复', 'pwd': 'x'})
    check('POST /api/register 重复手机号返回1004', body['code'] == 1004)

    print()
    print('=' * 70)
    print('四、后台管理接口（携带 token）')
    print('=' * 70)

    status, body, _ = call('POST', '/api/admin/works', {'title': '未鉴权测试'})
    check('POST /api/admin/works 未登录返回401', body['code'] == 401)

    status, body, _ = call('POST', '/api/admin/works',
                           {'title': '接口测试作品', 'category': '生活随拍', 'author': '李汶静',
                            'cover': 'img/u-01.jpg', 'views': '100', 'likes': 1,
                            'status': '在线', 'date': '2026-12-07'}, token)
    work_id = (body.get('data') or {}).get('id')
    check('POST /api/admin/works 新增作品', body['code'] == 0, 'id=%s' % work_id)

    status, body, _ = call('PUT', '/api/admin/works/%s' % work_id,
                           {'title': '接口测试作品（已编辑）', 'status': '审核中'}, token)
    check('PUT /api/admin/works/<id> 编辑作品',
          body['code'] == 0 and body['data']['status'] == '审核中')

    status, body, _ = call('DELETE', '/api/admin/works/%s' % work_id, None, token)
    check('DELETE /api/admin/works/<id> 删除作品', body['code'] == 0)

    status, body, _ = call('POST', '/api/admin/goods',
                           {'image': 'img/goods-01.jpg', 'title': '接口测试商品', 'brand': '测试',
                            'shop': '长林壹号', 'price': '9.9', 'stock': 10,
                            'status': '上架', 'date': '2026-12-07'}, token)
    goods_id = (body.get('data') or {}).get('id')
    check('POST /api/admin/goods 新增商品', body['code'] == 0, 'id=%s' % goods_id)

    status, body, _ = call('PUT', '/api/admin/goods/%s' % goods_id, {'price': '19.9'}, token)
    check('PUT /api/admin/goods/<id> 编辑商品',
          body['code'] == 0 and body['data']['price'] == '19.9')

    status, body, _ = call('DELETE', '/api/admin/goods/%s' % goods_id, None, token)
    check('DELETE /api/admin/goods/<id> 删除商品', body['code'] == 0)

    status, body, _ = call('DELETE', '/api/admin/users/1', None, token)
    check('DELETE /api/admin/users/1 删除自己返回1005', body['code'] == 1005)

    status, body, _ = call('PUT', '/api/admin/users/%s' % new_uid, {'status': '禁用'}, token)
    check('PUT /api/admin/users/<id> 禁用新用户',
          body['code'] == 0 and body['data']['status'] == '禁用')

    status, body, _ = call('DELETE', '/api/admin/users/%s' % new_uid, None, token)
    check('DELETE /api/admin/users/<id> 删除新用户', body['code'] == 0)

    status, body, _ = call('GET', '/api/admin/stats', None, token)
    totals = (body.get('data') or {}).get('totals') or {}
    check('GET /api/admin/stats 仪表盘统计',
          body['code'] == 0 and totals.get('works', 0) > 0 and 'trend' in body['data'],
          '作品=%s 商品=%s 用户=%s' % (totals.get('works'), totals.get('goods'), totals.get('users')))

    print()
    print('=' * 70)
    passed = results.count('PASS')
    print('测试完成：共 %d 项，PASS %d 项，FAIL %d 项' % (len(results), passed, results.count('FAIL')))
    print('=' * 70)


if __name__ == '__main__':
    main()
