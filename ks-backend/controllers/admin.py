# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-12
# 文件：controllers/admin.py  后台管理接口（仅管理员）
# ============================================================

from flask import Blueprint, g, request

from controllers.responses import ok
from services import admin as admin_service
from services.auth import role_required

bp = Blueprint('admin', __name__)


@bp.route('/api/admin/<res>', methods=['POST'])
@role_required('admin')
def create(res):
    return ok(admin_service.create_entity(res, request.get_json(silent=True) or {}))


@bp.route('/api/admin/<res>/<int:item_id>', methods=['PUT'])
@role_required('admin')
def update(res, item_id):
    return ok(admin_service.update_entity(res, item_id, request.get_json(silent=True) or {}))


@bp.route('/api/admin/<res>/<int:item_id>', methods=['DELETE'])
@role_required('admin')
def delete(res, item_id):
    return ok(admin_service.delete_entity(res, item_id, g.li_user))


@bp.route('/api/admin/reset', methods=['POST'])
@role_required('admin')
def reset():
    return ok(admin_service.reset_demo())


@bp.route('/api/admin/stats')
@role_required('admin')
def stats():
    return ok(admin_service.stats())
