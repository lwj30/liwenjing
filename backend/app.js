/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-19 | 大模型：Tencent Hunyuan Hy
 */
const lwj_path = require('path');
const lwj_express = require('express');
const lwj_cors = require('cors');
require('dotenv').config({ path: lwj_path.join(__dirname, '.env') });

const lwj_app = lwj_express();
const lwj_PORT = process.env.PORT || 8030;

// Render 云端从 process.env.PORT 读取；本地 fallback 到 8030
const lwj_corsOrigin = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map(s => s.trim())
  : '*';
lwj_app.use(lwj_cors({ origin: lwj_corsOrigin }));
lwj_app.use(lwj_express.json({ limit: '20mb' }));
// 静态资源：同时支持根路径（作品集首页）和 /frontend/ 前缀
lwj_app.use(lwj_express.static(lwj_path.join(__dirname, '..')));
lwj_app.use('/frontend', lwj_express.static(lwj_path.join(__dirname, '..', 'frontend')));

lwj_app.use('/api', require('./routes/lwj_health'));
lwj_app.use('/api/database', require('./routes/lwj_database'));
lwj_app.use('/api/news', require('./routes/lwj_news'));
lwj_app.use('/api/gallery', require('./routes/lwj_gallery'));
lwj_app.use('/api/ai', require('./routes/lwj_ai'));
lwj_app.use('/api', require('./routes/lwj_rag'));
lwj_app.use('/api/browser', require('./routes/lwj_dbBrowser'));

lwj_app.use((lwj_err, lwj_req, lwj_res, lwj_next) => {
  console.error('[lwj_server_error]', lwj_err);
  lwj_res.status(500).json({ code: 1, msg: '服务器内部错误', data: {} });
});

lwj_app.listen(lwj_PORT, () => {
  console.log(`Server running at http://localhost:${lwj_PORT}`);
});
