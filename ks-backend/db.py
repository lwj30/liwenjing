# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-07
# 文件：db.py  SQLite 数据库连接与建表脚本
# 说明：
#   1. 数据库文件 ks.db 与本脚本同目录，由 seed.py 导入测试数据；
#   2. 共 6 张表：用户表、作品表、商品表、评论表、点赞关联表（多对多）、
#      页面数据表（信息流/同城/消息等展示型数据的文档表）；
#   3. 评论表通过 work_id / user_id 外键关联作品表与用户表，
#      点赞关联表通过复合主键实现用户与作品的多对多联系。
# ============================================================

import os
import sqlite3

# 数据库文件路径（与 db.py 同目录）
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ks.db')

# 建表语句：全部使用 CREATE TABLE IF NOT EXISTS，可重复执行
SCHEMA = """
CREATE TABLE IF NOT EXISTS li_users (
    "id"           INTEGER PRIMARY KEY,
    "phone"        TEXT UNIQUE NOT NULL,
    "name"         TEXT NOT NULL,
    "avatar"       TEXT DEFAULT 'img/avatar-me.svg',
    "role"         TEXT NOT NULL DEFAULT 'user',
    "joined"       TEXT NOT NULL,
    "status"       TEXT NOT NULL DEFAULT '正常',
    "passwordHash" TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS li_works (
    "id"       INTEGER PRIMARY KEY,
    "title"    TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT '生活随拍',
    "author"   TEXT NOT NULL,
    "cover"    TEXT,
    "views"    TEXT DEFAULT '0',
    "likes"    INTEGER DEFAULT 0,
    "status"   TEXT NOT NULL DEFAULT '在线',
    "date"     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS li_goods (
    "id"       INTEGER PRIMARY KEY,
    "image"    TEXT,
    "title"    TEXT NOT NULL,
    "brand"    TEXT,
    "shop"     TEXT,
    "price"    TEXT,
    "origin"   TEXT,
    "sold"     TEXT,
    "spec"     TEXT,
    "services" TEXT,
    "stock"    INTEGER DEFAULT 0,
    "status"   TEXT NOT NULL DEFAULT '上架',
    "date"     TEXT
);

CREATE TABLE IF NOT EXISTS li_comments (
    "id"      INTEGER PRIMARY KEY,
    "work_id" INTEGER NOT NULL DEFAULT 1,
    "user_id" INTEGER,
    "avatar"  TEXT,
    "name"    TEXT,
    "text"    TEXT,
    "time"    TEXT,
    "like"    INTEGER DEFAULT 0,
    "liked"   INTEGER DEFAULT 0,
    FOREIGN KEY ("work_id") REFERENCES li_works ("id"),
    FOREIGN KEY ("user_id") REFERENCES li_users ("id")
);

CREATE TABLE IF NOT EXISTS li_work_likes (
    "user_id" INTEGER NOT NULL,
    "work_id" INTEGER NOT NULL,
    PRIMARY KEY ("user_id", "work_id"),
    FOREIGN KEY ("user_id") REFERENCES li_users ("id"),
    FOREIGN KEY ("work_id") REFERENCES li_works ("id")
);

CREATE TABLE IF NOT EXISTS li_pages (
    "page"    TEXT PRIMARY KEY,
    "payload" TEXT NOT NULL
);
"""


def connect():
    """建立数据库连接，返回带字典行工厂的连接对象"""
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    con.execute('PRAGMA foreign_keys = ON')
    return con


def init_db():
    """创建全部数据表（幂等）"""
    con = sqlite3.connect(DB_PATH)
    try:
        con.executescript(SCHEMA)
        con.commit()
    finally:
        con.close()
