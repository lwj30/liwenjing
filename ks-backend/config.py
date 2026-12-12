# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-12
# 文件：config.py  后端集中配置
# ============================================================

import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, 'ks.db')
IMG_DIR = os.path.join(BASE_DIR, 'img')

# 部署时通过环境变量覆盖签名密钥；默认值仅用于课程项目本地演示。
TOKEN_SECRET = os.environ.get('LI_TOKEN_SECRET', 'liwenjing-24001011030-kuaishou')
TOKEN_TTL_MS = 7 * 24 * 3600 * 1000
CAPTCHA_TTL_SECONDS = 5 * 60
CAPTCHA_LENGTH = 4
CAPTCHA_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'

# 个人数据页面必须登录后访问，其余内容页保持公开。
PRIVATE_PAGES = {'feed-follow', 'messages', 'user'}
USER_PUBLIC_FIELDS = ('id', 'phone', 'name', 'avatar', 'role', 'joined', 'status')

RES_TABLES = {'works': 'li_works', 'goods': 'li_goods', 'users': 'li_users'}
RES_COLUMNS = {
    'works': ['title', 'category', 'author', 'cover', 'views', 'likes', 'status', 'date'],
    'goods': ['image', 'title', 'brand', 'shop', 'price', 'origin', 'sold',
              'spec', 'services', 'stock', 'status', 'date'],
    'users': ['phone', 'name', 'avatar', 'role', 'joined', 'status'],
}
SEARCH_FIELDS = {
    'works': ['title', 'author', 'category', 'status'],
    'goods': ['title', 'brand', 'shop', 'status'],
    'users': ['phone', 'name', 'role', 'status'],
}

# ------------------------------------------------------------
# 大模型配置（智谱 AI · GLM-4-Flash）
# 密钥只从服务器环境变量读取，禁止写入代码或提交到 Git；
# 前端通过 /api/ai/chat 代理调用，永远拿不到密钥。
# ------------------------------------------------------------
AI_BRAND = os.environ.get('LI_AI_BRAND', '智谱 AI')
AI_MODEL = os.environ.get('LI_AI_MODEL', 'glm-4-flash')
AI_ENDPOINT = os.environ.get(
    'LI_AI_ENDPOINT', 'https://open.bigmodel.cn/api/paas/v4/chat/completions')
AI_API_KEY = os.environ.get('LI_AI_API_KEY', '').strip()
AI_TIMEOUT = int(os.environ.get('LI_AI_TIMEOUT', '30'))
# 每个 IP 每小时允许的调用次数，防止公开站点被刷额度
AI_RATE_LIMIT = int(os.environ.get('LI_AI_RATE_LIMIT', '40'))
