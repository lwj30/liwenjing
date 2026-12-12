# -*- coding: utf-8 -*-
# 项目：快手 APP 移动端网站 | 作者：24001011030 李汶静 | 时间：2026-12-12
# 文件：services/errors.py  业务异常


class ServiceError(Exception):
    """由 app 统一转换为 {code, message, data} 响应。"""

    def __init__(self, code, message):
        super().__init__(message)
        self.code = code
        self.message = message
