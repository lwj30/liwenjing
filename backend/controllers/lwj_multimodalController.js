/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-25 | 大模型：Tencent Hunyuan Hy
 * 功能：图像识别 —— 上传图片返回描述，用七牛 qwen3-vl 视觉模型
 */
const lwj_aiModel = require('../models/lwj_aiModel');

const Lwj_VISION_MODEL = process.env.QINIU_VISION_MODEL || 'qwen3-vl-30b-a3b-thinking';
const Lwj_ASR_MODEL = process.env.QINIU_ASR_MODEL || 'qwen/audio-3.0-asr-flash';

// ========== 图像识别 ==========
async function lwj_vision(lwj_req, lwj_res) {
  try {
    const lwj_imageBase64 = lwj_req.body && lwj_req.body.lwj_image_base64;
    const lwj_prompt = (lwj_req.body && lwj_req.body.lwj_prompt || '请用中文详细描述这张图片，包括画面内容、物体、颜色、场景等').trim();

    if (!lwj_imageBase64) return lwj_res.status(400).json({ code: 1, msg: '请上传图片', data: {} });

    // 如果前端传的是完整 data URI（如 data:image/png;base64,xxx），直接用；否则补前缀
    let lwj_dataUrl = lwj_imageBase64;
    if (!lwj_dataUrl.startsWith('data:image/')) {
      lwj_dataUrl = 'data:image/png;base64,' + lwj_dataUrl;
    }

    const lwj_messages = [
      { role: 'system', content: '你是一个专业的图像分析师，用中文回答，描述要详细准确。' },
      {
        role: 'user',
        content: [
          { type: 'text', text: lwj_prompt },
          { type: 'image_url', image_url: { url: lwj_dataUrl } }
        ]
      }
    ];

    console.log('\n========== [Vision] 发送给大模型 ==========');
    console.log('模型:', Lwj_VISION_MODEL, '| 图片大小:', lwj_imageBase64.length, '字符 | Prompt:', lwj_prompt);
    console.log('============================================\n');

    const lwj_result = await lwj_aiModel.lwj_callAI(lwj_messages, { provider: 'qiniu', temperature: 0.3, max_tokens: 512 });

    console.log('\n========== [Vision] 接收自大模型 ==========');
    console.log('回复长度:', lwj_result.text.length, '字符');
    console.log('============================================\n');

    lwj_res.json({
      code: 0, msg: 'ok',
      data: { lwj_description: lwj_result.text, lwj_model: lwj_result.model }
    });
  } catch (lwj_e) {
    console.error('[VISION ERROR]', lwj_e.message);
    lwj_res.status(500).json({ code: 1, msg: '图像识别失败：' + lwj_e.message, data: {} });
  }
}

// ========== 语音识别（七牛 ASR） ==========
// 七牛 ASR 可能用 /v1/audio/transcriptions 端点，不同模型格式可能不同
// 这里做一个灵活转发
const lwj_https = require('https');

function lwj_callASR(lwj_audioBase64, lwj_model) {
  return new Promise(function (lwj_resolve, lwj_reject) {
    const lwj_apiKey = process.env.QINIU_API_KEY;
    const lwj_baseUrl = (process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1').replace(/\/$/, '');

    // OpenAI 兼容的 audio transcriptions 格式（multipart）
    // 但 base64 音频走 JSON body 更方便
    const lwj_payload = JSON.stringify({
      model: lwj_model,
      audio: lwj_audioBase64,
      format: 'wav'
    });

    const lwj_url = new URL(lwj_baseUrl + '/audio/transcriptions');
    const lwj_options = {
      hostname: lwj_url.hostname, port: 443, path: lwj_url.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + lwj_apiKey,
        'Content-Length': Buffer.byteLength(lwj_payload)
      },
      timeout: 60000
    };

    const lwj_req = lwj_https.request(lwj_options, function (lwj_resp) {
      let lwj_body = '';
      lwj_resp.on('data', function (c) { lwj_body += c; });
      lwj_resp.on('end', function () {
        try {
          const lwj_json = JSON.parse(lwj_body);
          if (lwj_resp.statusCode === 200) {
            lwj_resolve(lwj_json.text || lwj_json.result || JSON.stringify(lwj_json));
          } else {
            lwj_reject(new Error('HTTP ' + lwj_resp.statusCode + ' ' + lwj_body.slice(0, 200)));
          }
        } catch (e) { lwj_reject(new Error('解析失败：' + lwj_body.slice(0, 200))); }
      });
    });
    lwj_req.on('timeout', function () { lwj_req.destroy(new Error('ASR 超时')); });
    lwj_req.on('error', lwj_reject);
    lwj_req.write(lwj_payload);
    lwj_req.end();
  });
}

async function lwj_asr(lwj_req, lwj_res) {
  try {
    const lwj_audioBase64 = lwj_req.body && lwj_req.body.lwj_audio_base64;
    if (!lwj_audioBase64) return lwj_res.status(400).json({ code: 1, msg: '请先录音', data: {} });

    const lwj_clean = lwj_audioBase64.replace(/^data:audio\/\w+;base64,/, '');

    console.log('\n========== [ASR] 发送给七牛 ==========');
    console.log('模型:', Lwj_ASR_MODEL, '| 音频大小:', lwj_clean.length, '字符 (base64)');

    let lwj_text;
    try {
      lwj_text = await lwj_callASR(lwj_clean, Lwj_ASR_MODEL);
    } catch (lwj_asrErr) {
      // 兜底：用 ASR 不可用时的友好提示
      console.warn('[ASR] 专用端点失败，返回降级提示:', lwj_asrErr.message);
      lwj_text = '(语音识别暂不可用，请稍后重试或确认七牛 Qwen-Audio-3.0-ASR-Flash 模型权限)';
    }

    console.log('识别结果:', lwj_text);
    console.log('==========================================\n');

    lwj_res.json({
      code: 0, msg: 'ok',
      data: { lwj_text: lwj_text, lwj_model: Lwj_ASR_MODEL }
    });
  } catch (lwj_e) {
    console.error('[ASR ERROR]', lwj_e.message);
    lwj_res.status(500).json({ code: 1, msg: '语音识别失败：' + lwj_e.message, data: {} });
  }
}

module.exports = { lwj_vision, lwj_asr };
