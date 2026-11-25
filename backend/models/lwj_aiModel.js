/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-25 | 大模型：Tencent Hunyuan Hy
 * 功能：硅基流动（SiliconFlow）API 调用封装
 *       用 Node.js 原生 https 模块，无需新增 npm 依赖
 *       API key 从 backend/.env 读取（SILICONFLOW_API_KEY）
 */
const lwj_https = require('https');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const lwj_API_KEY = process.env.SILICONFLOW_API_KEY;
const lwj_BASE_URL = (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/$/, '');
const lwj_API_URL = lwj_BASE_URL + '/chat/completions';
// 可选模型列表：https://docs.siliconflow.cn/docs/模型列表
const lwj_DEFAULT_MODEL = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';
const lwj_MAX_HISTORY = 6; // 只保留最近 6 轮对话，省 token

/**
 * 调用硅基流动 chat completions 接口
 * @param {Array<{role:string, content:string}>} lwj_messages 消息历史
 * @returns {Promise<{text: string, model: string}>} AI 回复
 */
function lwj_callAI(lwj_messages) {
  return new Promise(function lwj_executor(lwj_resolve, lwj_reject) {
    if (!lwj_API_KEY) {
      return lwj_reject(new Error('后端未配置 SILICONFLOW_API_KEY 环境变量'));
    }
    if (!Array.isArray(lwj_messages) || lwj_messages.length === 0) {
      return lwj_reject(new Error('消息列表不能为空'));
    }

    // 保留最近 N 轮，避免 token 爆
    const lwj_trimmed = lwj_messages.slice(-lwj_MAX_HISTORY);

    const lwj_payload = JSON.stringify({
      model: lwj_DEFAULT_MODEL,
      messages: lwj_trimmed,
      temperature: 0.7,
      max_tokens: 1024,
      stream: false
    });

    const lwj_url = new URL(lwj_API_URL);
    const lwj_options = {
      hostname: lwj_url.hostname,
      port: 443,
      path: lwj_url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + lwj_API_KEY,
        'Content-Length': Buffer.byteLength(lwj_payload)
      },
      timeout: 60000
    };

    const lwj_req = lwj_https.request(lwj_options, function lwj_onRes(lwj_res) {
      let lwj_body = '';
      lwj_res.on('data', function lwj_chunk(lwj_c) { lwj_body += lwj_c; });
      lwj_res.on('end', function lwj_done() {
        try {
          const lwj_json = JSON.parse(lwj_body);
          if (lwj_res.statusCode === 200 && lwj_json.choices && lwj_json.choices[0]) {
            lwj_resolve({
              text: lwj_json.choices[0].message.content || '',
              model: lwj_json.model || lwj_DEFAULT_MODEL
            });
          } else {
            const lwj_errMsg = lwj_json && lwj_json.error
              ? (lwj_json.error.message || JSON.stringify(lwj_json.error))
              : ('HTTP ' + lwj_res.statusCode + ' ' + lwj_body.slice(0, 200));
            lwj_reject(new Error(lwj_errMsg));
          }
        } catch (lwj_parseErr) {
          lwj_reject(new Error('API 响应解析失败：' + lwj_parseErr.message + ' — ' + lwj_body.slice(0, 200)));
        }
      });
    });

    lwj_req.on('timeout', function lwj_timeout() {
      lwj_req.destroy(new Error('硅基流动 API 请求超时（60s）'));
    });
    lwj_req.on('error', function lwj_reqErr(lwj_e) { lwj_reject(lwj_e); });

    lwj_req.write(lwj_payload);
    lwj_req.end();
  });
}

/**
 * 获取可用模型列表（简单返回默认模型信息）
 */
function lwj_getModelInfo() {
  return {
    model: lwj_DEFAULT_MODEL,
    apiKeyConfigured: !!lwj_API_KEY
  };
}

module.exports = { lwj_callAI, lwj_getModelInfo };
