# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-12
# 文件：controllers/responses.py  统一接口响应与图片地址改写
# ============================================================

from flask import jsonify, request


def to_backend_url(value):
    if isinstance(value, str) and value.startswith('img/'):
        return request.url_root.rstrip('/') + '/api/' + value
    return value


def rewrite_images(obj):
    if isinstance(obj, dict):
        return {key: rewrite_images(value) for key, value in obj.items()}
    if isinstance(obj, list):
        return [rewrite_images(item) for item in obj]
    return to_backend_url(obj)


def ok(data=None):
    return jsonify({'code': 0, 'message': 'ok', 'data': rewrite_images(data)})


def fail(code, message):
    return jsonify({'code': code, 'message': message, 'data': None})
