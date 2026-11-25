/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-25 | 大模型：Tencent Hunyuan Hy
 * 功能：数据库浏览控制器 —— 列出所有表、查看表数据（教学演示用）
 */
const lwj_pool = require('../config/lwj_db');

async function lwj_listTables(lwj_req, lwj_res) {
  try {
    const [lwj_rows] = await lwj_pool.query('SHOW TABLES');
    const lwj_colName = Object.keys(lwj_rows[0] || {})[0];
    const lwj_tables = lwj_rows.map(function (r) { return r[lwj_colName]; });

    // 查每张表的行数和字段
    const lwj_detail = [];
    for (const lwj_t of lwj_tables) {
      const [lwj_cols] = await lwj_pool.query('DESCRIBE `' + lwj_t + '`');
      const [lwj_cnt] = await lwj_pool.query('SELECT COUNT(*) AS c FROM `' + lwj_t + '`');
      lwj_detail.push({
        name: lwj_t,
        rows: lwj_cnt[0].c,
        columns: lwj_cols.map(function (c) { return { name: c.Field, type: c.Type, key: c.Key }; })
      });
    }
    lwj_res.json({ code: 0, msg: 'ok', data: lwj_detail });
  } catch (lwj_e) {
    lwj_res.status(500).json({ code: 1, msg: '查询失败：' + lwj_e.message, data: {} });
  }
}

async function lwj_getTableData(lwj_req, lwj_res) {
  try {
    const lwj_table = lwj_req.params.table;
    // 安全校验：只允许字母数字下划线
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(lwj_table)) {
      return lwj_res.status(400).json({ code: 1, msg: '非法表名', data: {} });
    }
    const lwj_limit = Math.min(parseInt(lwj_req.query.limit) || 20, 50);
    const [lwj_rows] = await lwj_pool.query('SELECT * FROM `' + lwj_table + '` LIMIT ' + lwj_limit);
    const [lwj_cols] = await lwj_pool.query('DESCRIBE `' + lwj_table + '`');
    lwj_res.json({
      code: 0, msg: 'ok',
      data: {
        table: lwj_table,
        columns: lwj_cols.map(function (c) { return { name: c.Field, type: c.Type }; }),
        rows: lwj_rows,
        total: lwj_rows.length
      }
    });
  } catch (lwj_e) {
    lwj_res.status(500).json({ code: 1, msg: '查询失败：' + lwj_e.message, data: {} });
  }
}

module.exports = { lwj_listTables, lwj_getTableData };
