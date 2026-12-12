# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-12
# 文件：controllers/ai.py  大模型代理接口
# 说明：
#   1. GET  /api/ai/status 返回是否已接入与品牌模型名（不含密钥）；
#   2. POST /api/ai/chat   代理转发到智谱开放平台；
#   3. 接口公开可用，但按 IP 限流，防止密钥额度被刷。
# ============================================================

from flask import Blueprint, request

from controllers.responses import ok
from services import ai as ai_service

bp = Blueprint('ai', __name__)


@bp.route('/api/ai/status')
def ai_status():
    return ok(ai_service.status())


@bp.route('/api/ai/chat', methods=['POST'])
def ai_chat():
    ip = request.headers.get('X-Forwarded-For', request.remote_addr or 'unknown')
    return ok(ai_service.chat(request.get_json(silent=True) or {}, ip.split(',')[0].strip()))
