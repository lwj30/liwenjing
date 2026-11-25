/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-25 | 大模型：Tencent Hunyuan Hy
 * 功能：AI API 调用封装 —— 支持多 provider（硅基流动 / 七牛）
 *       用 Node.js 原生 https，无需新增依赖
 */
const lwj_https = require('https');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

// ========== Provider 配置 ==========
const lwj_PROVIDERS = {
  siliconflow: {
    apiKey: process.env.SILICONFLOW_API_KEY,
    baseUrl: (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/$/, ''),
    model: process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash'
  },
  qiniu: {
    apiKey: process.env.QINIU_API_KEY,
    baseUrl: (process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1').replace(/\/$/, ''),
    model: process.env.QINIU_MODEL || 'qiniu/conatus-free'
  }
};

const lwj_MAX_HISTORY = 8;

/**
 * 调用 AI chat completions 接口（OpenAI 兼容格式）
 * 自动降级：当请求的 provider 返回限流/500/超时，自动切到另一个 provider 重试一次
 * @param {Array<{role:string, content:string}>} lwj_messages 消息历史
 * @param {{ provider?: string, temperature?: number, max_tokens?: number }} lwj_opts
 * @returns {Promise<{text: string, model: string, provider: string, fallback?: string}>}
 */
async function lwj_callAI(lwj_messages, lwj_opts) {
  lwj_opts = lwj_opts || {};
  const lwj_preferred = lwj_opts.provider || 'siliconflow';
  const lwj_fallback = lwj_preferred === 'siliconflow' ? 'qiniu' : 'siliconflow';

  // 主尝试
  try {
    return await lwj_doCall(lwj_messages, lwj_preferred, lwj_opts);
  } catch (lwj_err1) {
    // 如果是限流 / 500 / 超时 → 自动降级
    const lwj_msg = lwj_err1.message || '';
    const lwj_shouldFallback =
      lwj_msg.indexOf('Too many requests') !== -1 ||
      lwj_msg.indexOf('timeout') !== -1 ||
      lwj_msg.indexOf('500') !== -1 ||
      lwj_msg.indexOf('502') !== -1 ||
      lwj_msg.indexOf('503') !== -1 ||
      lwj_msg.indexOf('ECONNREFUSED') !== -1 ||
      lwj_msg.indexOf('network') !== -1;

    if (lwj_shouldFallback && lwj_PROVIDERS[lwj_fallback] && lwj_PROVIDERS[lwj_fallback].apiKey) {
      console.warn('[lwj_callAI]', lwj_preferred, '失败（', lwj_msg.slice(0, 80), '）→ 降级到', lwj_fallback);
      const lwj_result = await lwj_doCall(lwj_messages, lwj_fallback, lwj_opts);
      lwj_result.fallback = '已从 ' + lwj_preferred + ' 降级到 ' + lwj_fallback;
      return lwj_result;
    }
    throw lwj_err1;
  }
}

// 单次实际调用
function lwj_doCall(lwj_messages, lwj_providerKey, lwj_opts) {
  const lwj_provider = lwj_PROVIDERS[lwj_providerKey];
  return new Promise(function lwj_executor(lwj_resolve, lwj_reject) {
    if (!lwj_provider || !lwj_provider.apiKey) {
      return lwj_reject(new Error('后端未配置 ' + lwj_providerKey + ' API Key'));
    }
    if (!Array.isArray(lwj_messages) || lwj_messages.length === 0) {
      return lwj_reject(new Error('消息列表不能为空'));
    }

    const lwj_trimmed = lwj_messages.slice(-lwj_MAX_HISTORY);
    const lwj_payload = JSON.stringify({
      model: lwj_provider.model,
      messages: lwj_trimmed,
      temperature: typeof lwj_opts.temperature === 'number' ? lwj_opts.temperature : 0.7,
      max_tokens: lwj_opts.max_tokens || 1024,
      stream: false
    });

    const lwj_url = new URL(lwj_provider.baseUrl + '/chat/completions');
    const lwj_options = {
      hostname: lwj_url.hostname,
      port: 443,
      path: lwj_url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + lwj_provider.apiKey,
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
              model: lwj_json.model || lwj_provider.model,
              provider: lwj_providerKey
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
      lwj_req.destroy(new Error('AI API 请求超时（60s）'));
    });
    lwj_req.on('error', function lwj_reqErr(lwj_e) { lwj_reject(lwj_e); });

    lwj_req.write(lwj_payload);
    lwj_req.end();
  });
}

function lwj_getAllModelInfo() {
  const lwj_result = {};
  Object.keys(lwj_PROVIDERS).forEach(function (lwj_k) {
    lwj_result[lwj_k] = {
      model: lwj_PROVIDERS[lwj_k].model,
      apiKeyConfigured: !!lwj_PROVIDERS[lwj_k].apiKey
    };
  });
  return lwj_result;
}

// 向后兼容
function lwj_getModelInfo() {
  return lwj_getAllModelInfo().siliconflow || { model: '', apiKeyConfigured: false };
}

module.exports = { lwj_callAI, lwj_getModelInfo, lwj_getAllModelInfo };
