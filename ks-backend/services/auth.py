# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-12
# 文件：services/auth.py  签名 token、图形验证码与角色鉴权
# ============================================================

import base64
import binascii
import hashlib
import hmac
import json
import random
import re
import secrets
import threading
import time
from datetime import date
from functools import wraps

from flask import g, request

from config import (CAPTCHA_CHARS, CAPTCHA_LENGTH, CAPTCHA_TTL_SECONDS,
                    TOKEN_SECRET, TOKEN_TTL_MS)
from models import repository
from services.errors import ServiceError

_captcha_store = {}
_captcha_lock = threading.Lock()


def sha256_hex(text):
    return hashlib.sha256(str(text).encode('utf-8')).hexdigest()


def _sign(payload):
    return hmac.new(TOKEN_SECRET.encode('utf-8'), payload.encode('ascii'),
                    hashlib.sha256).digest()


def _b64encode(raw):
    return base64.urlsafe_b64encode(raw).decode('ascii').rstrip('=')


def make_token(user):
    """签发 payload.signature 双段 token，签名防止篡改角色与账号。"""
    payload = {
        'uid': user['id'],
        'name': user['name'],
        'phone': user['phone'],
        'role': user['role'],
        'avatar': user['avatar'],
        'exp': int(time.time() * 1000) + TOKEN_TTL_MS,
    }
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True,
                     separators=(',', ':')).encode('utf-8')
    encoded = _b64encode(raw)
    return encoded + '.' + _b64encode(_sign(encoded))


def _decode_token(token):
    try:
        encoded, signature = token.split('.')
        expected = _b64encode(_sign(encoded))
        if not hmac.compare_digest(signature, expected):
            return None
        padded = encoded + '=' * (-len(encoded) % 4)
        payload = json.loads(base64.urlsafe_b64decode(padded).decode('utf-8'))
        if not payload.get('exp') or payload['exp'] < time.time() * 1000:
            return None
        return payload
    except (ValueError, TypeError, AttributeError, UnicodeError, binascii.Error):
        return None


def current_user():
    """校验签名和有效期，并读取数据库中的最新角色与账号状态。"""
    if 'li_current_user' in g:
        return g.li_current_user
    auth = request.headers.get('Authorization', '')
    user = None
    if auth.startswith('Bearer '):
        payload = _decode_token(auth[7:])
        if payload:
            try:
                user = repository.get_resource('users', int(payload.get('uid')))
            except (TypeError, ValueError):
                user = None
            if user and user.get('status') == '禁用':
                user = None
    g.li_current_user = user
    return user


def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        user = current_user()
        if not user:
            raise ServiceError(401, '请先登录')
        g.li_user = user
        return view(*args, **kwargs)
    return wrapped


def role_required(role):
    def decorator(view):
        @wraps(view)
        def wrapped(*args, **kwargs):
            user = current_user()
            if not user:
                raise ServiceError(401, '请先登录')
            if user.get('role') != role:
                raise ServiceError(403, '当前账号无权访问')
            g.li_user = user
            return view(*args, **kwargs)
        return wrapped
    return decorator


def create_captcha():
    """生成一次性 4 位字符 SVG 验证码，5 分钟内有效。"""
    code = ''.join(secrets.choice(CAPTCHA_CHARS) for _ in range(CAPTCHA_LENGTH))
    captcha_id = secrets.token_urlsafe(18)
    now = time.time()
    with _captcha_lock:
        expired = [key for key, item in _captcha_store.items() if item['expires'] < now]
        for key in expired:
            _captcha_store.pop(key, None)
        while len(_captcha_store) >= 1000:
            _captcha_store.pop(next(iter(_captcha_store)))
        _captcha_store[captcha_id] = {
            'code': code,
            'expires': now + CAPTCHA_TTL_SECONDS,
        }

    lines = []
    for _ in range(5):
        lines.append(
            '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#d7dae0" stroke-width="1"/>'
            % (random.randint(0, 30), random.randint(4, 36),
               random.randint(90, 120), random.randint(4, 36)))
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 40" '
        'role="img" aria-label="图形验证码">'
        '<rect width="120" height="40" rx="6" fill="#f5f6f8"/>'
        + ''.join(lines) +
        '<text x="60" y="28" text-anchor="middle" font-family="Arial,sans-serif" '
        'font-size="24" font-weight="700" letter-spacing="5" fill="#292d35" '
        'transform="rotate(-3 60 20)">' + code + '</text></svg>'
    )
    return {'captchaId': captcha_id, 'svg': svg, 'expiresIn': CAPTCHA_TTL_SECONDS}


def verify_captcha(captcha_id, answer):
    """验证码一次性核销，无论答案是否正确都不能重复使用。"""
    key = str(captcha_id or '')
    with _captcha_lock:
        record = _captcha_store.pop(key, None)
    if not record or record['expires'] < time.time():
        return False
    return hmac.compare_digest(str(answer or '').upper(), record['code'])


def check_captcha(body):
    if not verify_captcha(body.get('captchaId'), body.get('captcha')):
        raise ServiceError(1007, '图形验证码错误或已过期')


def login(body):
    check_captcha(body)
    phone = str(body.get('phone') or '').strip()
    pwd = str(body.get('pwd') or body.get('password') or '')
    source = str(body.get('source') or 'user')
    if source not in ('user', 'admin'):
        raise ServiceError(400, '未知登录入口')
    if not phone or not pwd:
        raise ServiceError(400, '手机号和密码不能为空')

    user = repository.get_user_by_phone(phone)
    if not user:
        raise ServiceError(1001, '手机号未注册')
    if user['status'] == '禁用':
        raise ServiceError(1002, '账号已被禁用')
    if user['passwordHash'] != sha256_hex(pwd):
        raise ServiceError(1003, '密码错误')
    if (source == 'admin' and user['role'] != 'admin') or (
            source == 'user' and user['role'] != 'user'):
        raise ServiceError(1006, '当前账号不能登录该端')

    return {
        'token': make_token(user),
        'user': {key: user[key] for key in ('id', 'name', 'phone', 'role', 'avatar')},
    }


def register(body):
    check_captcha(body)
    phone = str(body.get('phone') or '').strip()
    name = str(body.get('name') or '').strip()
    pwd = str(body.get('pwd') or body.get('password') or '')
    if not phone or not name or not pwd:
        raise ServiceError(400, '手机号、昵称和密码不能为空')
    if not re.fullmatch(r'1[3-9]\d{9}', phone):
        raise ServiceError(400, '手机号格式不正确')
    if not 2 <= len(name) <= 12:
        raise ServiceError(400, '昵称需为 2-12 个字')
    if not re.fullmatch(r'[A-Za-z0-9_]{6,20}', pwd):
        raise ServiceError(400, '密码格式不正确')
    if repository.get_user_by_phone(phone):
        raise ServiceError(1004, '该手机号已注册')

    user = repository.insert_resource('users', {
        'phone': phone,
        'name': name,
        'avatar': 'img/avatar-me.png',
        'role': 'user',
        'joined': date.today().isoformat(),
        'status': '正常',
        'passwordHash': sha256_hex(pwd),
    })
    return {'id': user['id'], 'name': user['name'], 'phone': user['phone']}
