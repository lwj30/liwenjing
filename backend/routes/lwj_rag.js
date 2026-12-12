/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-25 | 大模型：Tencent Hunyuan Hy
 */
const lwj_router = require('express').Router();
const lwj_rag = require('../controllers/lwj_ragController');
const lwj_mm = require('../controllers/lwj_multimodalController');

// 知识库
lwj_router.post('/kb/upload', lwj_rag.lwj_uploadFile);
lwj_router.get('/kb/list', lwj_rag.lwj_listKB);
lwj_router.delete('/kb/:id', lwj_rag.lwj_deleteKB);
lwj_router.post('/kb/qa', lwj_rag.lwj_qa);

// 多模态
lwj_router.post('/vision', lwj_mm.lwj_vision);
lwj_router.post('/asr', lwj_mm.lwj_asr);

module.exports = lwj_router;
