# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-12
# 文件：models/database.py  SQLite 连接、建表与请求级连接管理
# ============================================================

import sqlite3

from flask import g

from config import DB_PATH

SCHEMA = """
CREATE TABLE IF NOT EXISTS li_users (
    "id"           INTEGER PRIMARY KEY,
    "phone"        TEXT UNIQUE NOT NULL,
    "name"         TEXT NOT NULL,
    "avatar"       TEXT DEFAULT 'img/avatar-me.png',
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

CREATE TABLE IF NOT EXISTS li_interactions (
    "kind"     TEXT NOT NULL,
    "target"   TEXT NOT NULL,
    "user_id"  INTEGER NOT NULL DEFAULT 1,
    "value"    INTEGER NOT NULL DEFAULT 1,
    "content"  TEXT,
    "time"     TEXT,
    PRIMARY KEY ("kind", "target", "user_id")
);
"""


def connect():
    """建立带字典行工厂的 SQLite 连接。"""
    con = sqlite3.connect(DB_PATH)
    con.row_factory = sqlite3.Row
    con.execute('PRAGMA foreign_keys = ON')
    return con


def init_db():
    """幂等创建全部数据表，兼容本地启动与 WSGI 导入。"""
    con = sqlite3.connect(DB_PATH)
    try:
        con.executescript(SCHEMA)
        con.commit()
    finally:
        con.close()


def get_db():
    """每个 Flask 请求上下文复用一个连接。"""
    if 'db' not in g:
        g.db = connect()
    return g.db


def close_db(exception=None):
    db = g.pop('db', None)
    if db is not None:
        db.close()
