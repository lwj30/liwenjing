/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-25 | 大模型：Tencent Hunyuan Hy
 */
const lwj_router = require('express').Router();
const lwj_ctrl = require('../controllers/lwj_dbBrowserController');

lwj_router.get('/tables', lwj_ctrl.lwj_listTables);
lwj_router.get('/tables/:table', lwj_ctrl.lwj_getTableData);

module.exports = lwj_router;
