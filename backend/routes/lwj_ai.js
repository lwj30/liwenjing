/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-25 | 大模型：Tencent Hunyuan Hy
 */
const lwj_router = require('express').Router();
const lwj_aiController = require('../controllers/lwj_aiController');

lwj_router.post('/chat', lwj_aiController.lwj_chat);
lwj_router.post('/kefu', lwj_aiController.lwj_kefu);
lwj_router.post('/food', lwj_aiController.lwj_food);
lwj_router.post('/kuaishou', lwj_aiController.lwj_kuaishou);
lwj_router.post('/kuaishou-video', lwj_aiController.lwj_kuaishouVideo);
lwj_router.post('/image-gen', lwj_aiController.lwj_imageGen);
lwj_router.post('/video-submit', lwj_aiController.lwj_videoSubmit);
lwj_router.post('/video-status', lwj_aiController.lwj_videoStatus);
lwj_router.get('/info', lwj_aiController.lwj_getInfo);

module.exports = lwj_router;
