# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-12
# 文件：app.py  Flask 应用入口（控制器 / 服务 / 模型分层）
# 说明：
#   1. controllers 集中注册接口，services 处理业务，models 管理 SQLite；
#   2. 所有接口统一返回 { code, message, data }，code=0 表示成功；
#   3. token 使用 HMAC-SHA256 签名，个人接口需登录，后台仅管理员可用；
#   4. 启动：python app.py（默认 127.0.0.1:8040）。
# ============================================================

import os

from flask import Flask

from controllers import admin as admin_controller
from controllers import ai as ai_controller
from controllers import auth as auth_controller
from controllers import content as content_controller
from controllers.responses import fail
from models.database import close_db, init_db
from services.errors import ServiceError


def create_app():
    app = Flask(__name__)
    init_db()

    app.register_blueprint(content_controller.bp)
    app.register_blueprint(auth_controller.bp)
    app.register_blueprint(admin_controller.bp)
    app.register_blueprint(ai_controller.bp)
    app.teardown_appcontext(close_db)

    @app.after_request
    def add_cors_headers(response):
        response.headers['Access-Control-Allow-Origin'] = '*'
        response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
        response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
        return response

    @app.errorhandler(ServiceError)
    def handle_service_error(error):
        return fail(error.code, error.message)

    @app.errorhandler(404)
    def handle_not_found(error):
        return fail(404, '接口不存在')

    @app.errorhandler(500)
    def handle_server_error(error):
        return fail(500, '服务器内部错误')

    return app


# PythonAnywhere 仍使用 from app import app as application，无需修改 WSGI。
app = create_app()


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8040))
    host = os.environ.get('HOST', '127.0.0.1')
    app.run(host=host, port=port, debug=False)
