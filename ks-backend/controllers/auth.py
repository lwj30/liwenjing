# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-12
# 文件：controllers/auth.py  验证码、登录与注册接口
# ============================================================

from flask import Blueprint, request

from controllers.responses import ok
from services import auth as auth_service

bp = Blueprint('auth', __name__)


@bp.route('/api/captcha')
def captcha():
    return ok(auth_service.create_captcha())


@bp.route('/api/login', methods=['POST'])
def login():
    return ok(auth_service.login(request.get_json(silent=True) or {}))


@bp.route('/api/register', methods=['POST'])
def register():
    return ok(auth_service.register(request.get_json(silent=True) or {}))
