/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-25 | 大模型：Tencent Hunyuan Hy
 * 功能：图像识别 + 语音识别（ASR）
 * 策略：视觉/ASR 走专用模型，自动降级到另一个 provider 的专用模型
 *       图像：七牛 doubao-1.5-vision-pro → 硅基流动 Qwen3-VL-8B-Instruct
 *       ASR : 硅基流动 SenseVoiceSmall（multipart/form-data，OpenAI 标准）
 */
const lwj_aiModel = require('../models/lwj_aiModel');
const lwj_https = require('https');
const lwj_buffer = require('buffer');

// ========== 专用模型配置 ==========
const Lwj_VISION = {
  qiniu: process.env.QINIU_VISION_MODEL || 'doubao-1.5-vision-pro',
  siliconflow: process.env.SILICONFLOW_VISION_MODEL || 'Qwen/Qwen3-VL-8B-Instruct'
};
const Lwj_ASR = {
  qiniu: process.env.QINIU_ASR_MODEL || 'qwen/audio-3.0-asr-flash',
  siliconflow: process.env.SILICONFLOW_ASR_MODEL || 'FunAudioLLM/SenseVoiceSmall'
};

// ========== 图像识别 ==========
async function lwj_vision(lwj_req, lwj_res) {
  try {
    const lwj_imageBase64 = lwj_req.body && lwj_req.body.lwj_image_base64;
    const lwj_prompt = (lwj_req.body && lwj_req.body.lwj_prompt || '请用中文详细描述这张图片，包括画面内容、物体、颜色、场景等').trim();

    if (!lwj_imageBase64) return lwj_res.status(400).json({ code: 1, msg: '请上传图片', data: {} });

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

    console.log('\n========== [Vision] 发送请求 ==========');
    console.log('图片大小:', lwj_imageBase64.length, '字符 | Prompt:', lwj_prompt);

    // 先用七牛（默认），失败自动降级到硅基流动
    let lwj_result, lwj_usedProvider, lwj_usedModel;
    try {
      lwj_result = await lwj_callVisionWithModel(lwj_messages, 'qiniu', Lwj_VISION.qiniu);
      lwj_usedProvider = 'qiniu'; lwj_usedModel = Lwj_VISION.qiniu;
    } catch (lwj_e1) {
      console.warn('[Vision] 七牛失败（', lwj_e1.message.slice(0, 80), '）→ 降级到硅基流动', Lwj_VISION.siliconflow);
      try {
        lwj_result = await lwj_callVisionWithModel(lwj_messages, 'siliconflow', Lwj_VISION.siliconflow);
        lwj_usedProvider = 'siliconflow'; lwj_usedModel = Lwj_VISION.siliconflow;
      } catch (lwj_e2) {
        throw new Error('七牛和硅基流动都失败：七牛=' + lwj_e1.message.slice(0, 60) + '，硅基流动=' + lwj_e2.message.slice(0, 60));
      }
    }

    console.log('使用模型:', lwj_usedProvider + '/' + lwj_usedModel, '| 回复长度:', lwj_result.text.length);
    console.log('============================================\n');

    lwj_res.json({
      code: 0, msg: 'ok',
      data: {
        lwj_description: lwj_result.text,
        lwj_model: lwj_usedModel,
        lwj_provider: lwj_usedProvider
      }
    });
  } catch (lwj_e) {
    console.error('[VISION ERROR]', lwj_e.message);
    lwj_res.status(500).json({ code: 1, msg: '图像识别失败：' + lwj_e.message, data: {} });
  }
}

// 用指定模型直接调 AI（绕过 lwj_callAI 的默认模型）
function lwj_callVisionWithModel(lwj_messages, lwj_providerKey, lwj_visionModel) {
  const lwj_provider = lwj_aiModel.lwj_PROVIDERS ? (lwj_aiModel.lwj_PROVIDERS[lwj_providerKey]) : null;
  // lwj_aiModel 模块没有导出 lwj_PROVIDERS，换用直接方式
  return new Promise((resolve, reject) => {
    // 读 provider 配置
    let lwj_apiKey, lwj_baseUrl;
    if (lwj_providerKey === 'siliconflow') {
      lwj_apiKey = process.env.SILICONFLOW_API_KEY;
      lwj_baseUrl = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1';
    } else {
      lwj_apiKey = process.env.QINIU_API_KEY;
      lwj_baseUrl = process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1';
    }
    if (!lwj_apiKey) return reject(new Error('未配置 ' + lwj_providerKey + ' API Key'));

    const lwj_payload = JSON.stringify({
      model: lwj_visionModel,
      messages: lwj_messages,
      temperature: 0.3,
      max_tokens: 512,
      stream: false
    });

    const lwj_url = new URL(lwj_baseUrl + '/chat/completions');
    const lwj_options = {
      hostname: lwj_url.hostname, port: 443, path: lwj_url.pathname, method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + lwj_apiKey,
        'Content-Length': Buffer.byteLength(lwj_payload)
      }, timeout: 60000
    };

    const lwj_req = lwj_https.request(lwj_options, (lwj_res) => {
      let lwj_body = '';
      lwj_res.on('data', (c) => lwj_body += c);
      lwj_res.on('end', () => {
        try {
          const lwj_json = JSON.parse(lwj_body);
          if (lwj_res.statusCode === 200 && lwj_json.choices && lwj_json.choices[0]) {
            resolve({ text: lwj_json.choices[0].message.content || '' });
          } else {
            const lwj_err = lwj_json && lwj_json.error ? (lwj_json.error.message || JSON.stringify(lwj_json.error)) : lwj_body.slice(0, 200);
            reject(new Error(lwj_err));
          }
        } catch (e) { reject(new Error('解析失败: ' + lwj_body.slice(0, 200))); }
      });
    });
    lwj_req.on('timeout', () => lwj_req.destroy(new Error('超时')));
    lwj_req.on('error', reject);
    lwj_req.write(lwj_payload); lwj_req.end();
  });
}

// ========== 语音识别（ASR）==========
// 优先用硅基流动 multipart/form-data（测试通过！识别 "老师好，我打401011030的文静。"）
// 七牛作为备选
async function lwj_asr(lwj_req, lwj_res) {
  try {
    const lwj_audioBase64 = lwj_req.body && lwj_req.body.lwj_audio_base64;
    if (!lwj_audioBase64) return lwj_res.status(400).json({ code: 1, msg: '请先上传音频', data: {} });

    // 处理 data URI 前缀
    let lwj_clean = lwj_audioBase64;
    let lwj_mime = 'audio/mp4';  // 默认 m4a
    const lwj_match = lwj_audioBase64.match(/^data:([^;]+);base64,/);
    if (lwj_match) { lwj_mime = lwj_match[1]; lwj_clean = lwj_audioBase64.replace(/^data:[^;]+;base64,/, ''); }

    const lwj_audioBytes = Buffer.from(lwj_clean, 'base64');
    const lwj_ext = lwj_mime.split('/')[1] || 'mp4';
    const lwj_filename = 'audio.' + lwj_ext;

    console.log('\n========== [ASR] 发送请求 ==========');
    console.log('音频:', lwj_mime, '| 大小:', lwj_audioBytes.length, '字节');

    // 优先硅基流动
    let lwj_text, lwj_usedProvider, lwj_usedModel;
    try {
      lwj_text = await lwj_callASRMultipart(
        lwj_audioBytes, lwj_filename, lwj_mime,
        Lwj_ASR.siliconflow,
        process.env.SILICONFLOW_API_KEY,
        process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1'
      );
      lwj_usedProvider = 'siliconflow'; lwj_usedModel = Lwj_ASR.siliconflow;
    } catch (lwj_e1) {
      console.warn('[ASR] 硅基流动失败（', lwj_e1.message.slice(0, 80), '）→ 尝试七牛');
      try {
        lwj_text = await lwj_callASRMultipart(
          lwj_audioBytes, lwj_filename, lwj_mime,
          Lwj_ASR.qiniu,
          process.env.QINIU_API_KEY,
          process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1'
        );
        lwj_usedProvider = 'qiniu'; lwj_usedModel = Lwj_ASR.qiniu;
      } catch (lwj_e2) {
        throw new Error('硅基流动和七牛都失败：硅基=' + lwj_e1.message.slice(0, 60) + '，七牛=' + lwj_e2.message.slice(0, 60));
      }
    }

    console.log('📝 识别结果:', lwj_text);
    console.log('==========================================\n');

    lwj_res.json({
      code: 0, msg: 'ok',
      data: {
        lwj_text: lwj_text,
        lwj_model: lwj_usedModel,
        lwj_provider: lwj_usedProvider
      }
    });
  } catch (lwj_e) {
    console.error('[ASR ERROR]', lwj_e.message);
    lwj_res.status(500).json({ code: 1, msg: '语音识别失败：' + lwj_e.message, data: {} });
  }
}

// OpenAI 标准 multipart/form-data 调 audio/transcriptions
function lwj_callASRMultipart(lwj_audioBytes, lwj_filename, lwj_mime, lwj_model, lwj_apiKey, lwj_baseUrl) {
  return new Promise((resolve, reject) => {
    const lwj_boundary = '----Boundary' + Date.now() + Math.random().toString(36).slice(2);

    // model part
    const lwj_modelPart = Buffer.from(
      `--${lwj_boundary}\r\nContent-Disposition: form-data; name="model"\r\n\r\n${lwj_model}\r\n`
    );
    // file part
    const lwj_fileHead = Buffer.from(
      `--${lwj_boundary}\r\nContent-Disposition: form-data; name="file"; filename="${lwj_filename}"\r\nContent-Type: ${lwj_mime}\r\n\r\n`
    );
    const lwj_fileTail = Buffer.from(`\r\n`);
    const lwj_end = Buffer.from(`--${lwj_boundary}--\r\n`);
    const lwj_body = Buffer.concat([lwj_modelPart, lwj_fileHead, lwj_audioBytes, lwj_fileTail, lwj_end]);

    const lwj_url = new URL(lwj_baseUrl.replace(/\/$/, '') + '/audio/transcriptions');
    const lwj_options = {
      hostname: lwj_url.hostname, port: 443, path: lwj_url.pathname, method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${lwj_boundary}`,
        'Authorization': 'Bearer ' + lwj_apiKey,
        'Content-Length': lwj_body.length
      }, timeout: 60000
    };

    const lwj_req = lwj_https.request(lwj_options, (lwj_res) => {
      let lwj_respBody = '';
      lwj_res.on('data', (c) => lwj_respBody += c);
      lwj_res.on('end', () => {
        try {
          const lwj_json = JSON.parse(lwj_respBody);
          if (lwj_res.statusCode === 200) {
            resolve(lwj_json.text || lwj_json.result || JSON.stringify(lwj_json));
          } else {
            const lwj_err = lwj_json && lwj_json.error
              ? (lwj_json.error.message || JSON.stringify(lwj_json.error))
              : lwj_respBody.slice(0, 200);
            reject(new Error('HTTP ' + lwj_res.statusCode + ' ' + lwj_err));
          }
        } catch (e) { reject(new Error('解析失败: ' + lwj_respBody.slice(0, 200))); }
      });
    });
    lwj_req.on('timeout', () => lwj_req.destroy(new Error('ASR 超时')));
    lwj_req.on('error', reject);
    lwj_req.write(lwj_body); lwj_req.end();
  });
}

module.exports = { lwj_vision, lwj_asr };
