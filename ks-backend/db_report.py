# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 文件：数据库概览脚本（用于报告截图取证）
# 说明：打印全部数据表的表名、字段名、行数与样例数据
# ============================================================

import os
import sqlite3

# 数据库路径：优先取命令行参数，否则用项目默认位置
DB = os.sys.argv[1] if len(os.sys.argv) > 1 else \
    r'D:\作业\24001011030-李汶静-三级项目\backend\ks.db'

con = sqlite3.connect(DB)
con.row_factory = sqlite3.Row

tables = [row[0] for row in con.execute(
    "SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'li_%' ORDER BY name")]

print('=' * 78)
print('数据库文件：ks.db    数据表总数：%d 张' % len(tables))
print('=' * 78)

for name in tables:
    columns = [col[1] for col in con.execute('PRAGMA table_info("%s")' % name)]
    total = con.execute('SELECT COUNT(*) FROM "%s"' % name).fetchone()[0]
    print()
    print('【%s】  共 %d 行' % (name, total))
    print('字段：' + ', '.join(columns))
    print('-' * 78)
    rows = con.execute('SELECT * FROM "%s" LIMIT 3' % name).fetchall()
    for row in rows:
        parts = []
        for key in row.keys():
            text = str(row[key])
            if len(text) > 26:
                text = text[:26] + '…'
            parts.append('%s=%s' % (key, text))
        print('  ' + ' | '.join(parts))
    if total > 3:
        print('  …… 其余 %d 行' % (total - 3))

print()
print('=' * 78)
print('统计完成')
con.close()
