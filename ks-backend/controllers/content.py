# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-12
# 文件：controllers/content.py  内容、用户与互动接口
# ============================================================

import os

from flask import Blueprint, g, request, send_from_directory

from config import DB_PATH, IMG_DIR, PRIVATE_PAGES
from controllers.responses import ok
from models import repository
from services import content as content_service
from services.auth import current_user, login_required, role_required
from services.errors import ServiceError

bp = Blueprint('content', __name__)


@bp.route('/api/health')
def health():
    return ok({'service': 'ks-backend', 'database': os.path.basename(DB_PATH)})


@bp.route('/api/works')
def works():
    return ok(content_service.list_resource(
        'works', request.args.get('kw'), request.args.get('page'), request.args.get('size')))


@bp.route('/api/works/<int:work_id>')
def work_detail(work_id):
    return ok(content_service.get_resource('works', work_id))


@bp.route('/api/goods')
def goods():
    return ok(content_service.list_resource(
        'goods', request.args.get('kw'), request.args.get('page'), request.args.get('size')))


@bp.route('/api/goods/<int:goods_id>')
def goods_detail(goods_id):
    return ok(content_service.get_resource('goods', goods_id))


@bp.route('/api/users')
@role_required('admin')
def users():
    return ok(content_service.list_resource(
        'users', request.args.get('kw'), request.args.get('page'), request.args.get('size')))


@bp.route('/api/users/<int:user_id>')
@login_required
def user_detail(user_id):
    current = g.li_user
    if current['role'] != 'admin' and int(current['id']) != user_id:
        raise ServiceError(403, '只能查看本人个人信息')
    return ok(content_service.get_resource('users', user_id))


@bp.route('/api/comments')
def comments():
    work_id = request.args.get('work_id') or 1
    rows = repository.list_comments(work_id)
    return ok({'total': len(rows), 'list': rows})


@bp.route('/api/comments', methods=['POST'])
@role_required('user')
def comment_create():
    return ok(content_service.add_comment(g.li_user, request.get_json(silent=True) or {}))


@bp.route('/api/page/<name>')
def page(name):
    if name in PRIVATE_PAGES:
        user = current_user()
        if not user:
            raise ServiceError(401, '请先登录')
        if user.get('role') != 'user':
            raise ServiceError(403, '当前账号无权访问')
    return ok(content_service.get_page(name))


@bp.route('/api/search')
def search():
    kw = request.args.get('kw', '')
    return ok(content_service.search(kw))


@bp.route('/api/detail/<target>')
def detail(target):
    user = current_user()
    uid = user['id'] if user and user.get('role') == 'user' else None
    return ok(content_service.get_detail(target, uid))


@bp.route('/api/interact', methods=['POST'])
@role_required('user')
def interact():
    return ok(content_service.write_interaction(g.li_user, request.get_json(silent=True) or {}))


@bp.route('/api/interactions/<target>')
@role_required('user')
def interactions(target):
    return ok(content_service.interaction_state(target, g.li_user['id']))


@bp.route('/api/img/<path:filename>')
def image(filename):
    return send_from_directory(IMG_DIR, filename)
