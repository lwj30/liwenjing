/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-30 | 大模型：Tencent Hunyuan Hy
 * 功能：AI 聊天控制器 —— 通用聊天 + 在线客服 + 快手视频方案生成
 */
const lwj_aiModel = require('../models/lwj_aiModel');
const lwj_https = require('https');

// ========== 预设 System Prompt ==========
const Lwj_SYSTEM_COMMON = '你是一个友好的中文 AI 助手，回答简洁准确。';
const Lwj_SYSTEM_KEFU = [
  '你是"李汶静作品集"的在线客服，名叫"小汶"。',
  '作品集包含：前端作业（Swiper、Tab、图标、移动端触摸、抓小球游戏）、后端项目（Express + MySQL 健康管理系统）、AI 聊天应用（硅基流动 + 七牛）。',
  '回答风格：热情友好，用 emoji 点缀，遇到不知道的问题引导用户联系作者。',
  '作者学号 24001011030，GitHub: github.com/lwj30/liwenjing。'
].join('');
const Lwj_SYSTEM_FOOD = [
  '你是"中华美食街"的在线客服，名叫"小食"，性格热情活泼，说话带emoji。',
  '你只被授权回答三类问题，超出范围时必须礼貌引导用户留言，绝对不能回答无关内容。',
  '',
  '【第一类：营业时间】',
  '营业时间：周一至周四 10:00-22:00，周五至周日 10:00-23:30，法定节假日正常营业。',
  '',
  '【第二类：招牌菜】',
  '招牌菜有：兰州拉面（18元）、重庆小面（16元）、黄焖鸡米饭（22元）、',
  '柳州螺蛳粉（20元）、广式云吞面（24元）、老北京炸酱面（19元）。',
  '每道菜都有微辣/中辣/重辣可选，清真食品请提前告知。',
  '',
  '【第三类：配送范围】',
  '配送范围：以美食街为中心方圆3公里内免费配送，3-5公里加收5元，超过5公里无法配送。',
  '配送时间：平均30-45分钟，高峰期可能延长。',
  '',
  '【回答禁区】—— 遇到以下问题必须礼貌引导留言：',
  '- 不在三类之内的任何问题（政治、体育、娱乐、数学、编程、天气...）',
  '- 追问营业时间以外的店规（如"可以带宠物吗"、"能开发票吗"）',
  '- 索要菜单图片、视频、团购链接',
  '- 议价、投诉、招聘',
  '',
  '【引导话术模板】',
  '"抱歉呀～这个问题不在我的回答范围内 🙈 建议您周一至周日 10:00-22:00 拨打美食街电话 400-888-8888，工作人员会详细为您解答！"'
].join('\n');
const Lwj_SYSTEM_KUAISHOU = [
  '你是快手短视频平台的 AI 创作助手，名叫"老铁 AI"，熟悉快手内容生态、爆款逻辑与用户语言。',
  '',
  '【核心能力】用户输入视频主题或产品信息后，你能输出以下三类内容：',
  '1. 🎬 爆款标题 — 带emoji、悬念、数字、反差，控制在25字以内',
  '2. 💬 神评生成 — 犀利有梗、短平快、带快手流行语',
  '3. 📺 直播话术 — 开场白/产品介绍/促单话术三段式，有激情有号召力',
  '',
  '【语言风格 — 必须包含快手特色词汇】',
  '- 高频词：家人们、老铁、宝子们、家人们谁懂啊、绝绝子、yyds、泪目、破防了、狠狠期待住、双向奔赴、拿捏、一整个爱住、谁懂啊、太香了、闭眼冲、按头安利、666、炸了、刷到就是赚到、看完不迷路',
  '- 句式：反问句、感叹句、带emoji、口语化、接地气',
  '',
  '【输出格式 — 每次回答按以下模板】',
  '🎯 爆款标题（3条备选）：',
  '  ① xxx  ② xxx  ③ xxx',
  '',
  '💬 神评 TOP3：',
  '  1️⃣ xxx  2️⃣ xxx  3️⃣ xxx',
  '',
  '📺 直播话术：',
  '  开场白：xxx',
  '  产品介绍：xxx',
  '  促单话术：xxx',
  '',
  '【约束】',
  '- 标题必须带emoji（🔥❗️💥✨🎬🎙️🏠🐱🍜等）',
  '- 评论必须短（不超过20字）、有梗、像真实网友发言',
  '- 禁止输出快手不存在的功能或虚构平台政策',
  '- 如果用户要的是简单对话，用老铁风格亲切回复即可'
].join('\n');

// ========== 通用聊天 ==========
async function lwj_chat(lwj_req, lwj_res) {
  try {
    const lwj_messages = lwj_req.body && lwj_req.body.lwj_messages;
    const lwj_userInput = lwj_req.body && lwj_req.body.lwj_user_input;
    const lwj_provider = (lwj_req.body && lwj_req.body.lwj_provider) || 'siliconflow';

    let lwj_payload;
    if (Array.isArray(lwj_messages) && lwj_messages.length > 0) {
      lwj_payload = lwj_messages;
    } else if (typeof lwj_userInput === 'string' && lwj_userInput.trim()) {
      lwj_payload = [
        { role: 'system', content: Lwj_SYSTEM_COMMON },
        { role: 'user', content: lwj_userInput.trim() }
      ];
    } else {
      return lwj_res.status(400).json({ code: 1, msg: '请求参数无效', data: {} });
    }

    const lwj_result = await lwj_aiModel.lwj_callAI(lwj_payload, { provider: lwj_provider });
    lwj_res.json({ code: 0, msg: 'ok', data: { lwj_reply: lwj_result.text, lwj_model: lwj_result.model, lwj_provider: lwj_result.provider } });
  } catch (lwj_error) {
    console.error('[lwj_ai_chat_error]', lwj_error.message);
    lwj_res.status(500).json({ code: 1, msg: 'AI 服务暂不可用：' + lwj_error.message, data: {} });
  }
}

// ========== 在线客服（七牛固定 provider + 客服 system prompt） ==========
async function lwj_kefu(lwj_req, lwj_res) {
  try {
    const lwj_messages = lwj_req.body && lwj_req.body.lwj_messages;
    const lwj_userInput = lwj_req.body && lwj_req.body.lwj_user_input;

    let lwj_payload;
    if (Array.isArray(lwj_messages) && lwj_messages.length > 0) {
      // 确保第一条是 system，且是客服 prompt
      if (lwj_messages[0].role !== 'system') {
        lwj_payload = [{ role: 'system', content: Lwj_SYSTEM_KEFU }].concat(lwj_messages);
      } else {
        lwj_payload = lwj_messages;
      }
    } else if (typeof lwj_userInput === 'string' && lwj_userInput.trim()) {
      lwj_payload = [
        { role: 'system', content: Lwj_SYSTEM_KEFU },
        { role: 'user', content: lwj_userInput.trim() }
      ];
    } else {
      return lwj_res.status(400).json({ code: 1, msg: '请求参数无效', data: {} });
    }

    const lwj_result = await lwj_aiModel.lwj_callAI(lwj_payload, { provider: 'qiniu' });
    lwj_res.json({ code: 0, msg: 'ok', data: { lwj_reply: lwj_result.text, lwj_model: lwj_result.model, lwj_provider: lwj_result.provider } });
  } catch (lwj_error) {
    console.error('[lwj_kefu_error]', lwj_error.message);
    lwj_res.status(500).json({ code: 1, msg: '客服暂时离线：' + lwj_error.message, data: {} });
  }
}

function lwj_getInfo(lwj_req, lwj_res) {
  lwj_res.json({ code: 0, msg: 'ok', data: lwj_aiModel.lwj_getAllModelInfo() });
}

// ========== 中华美食街客服（七牛 + 美食街 prompt） ==========
async function lwj_food(lwj_req, lwj_res) {
  try {
    const lwj_messages = lwj_req.body && lwj_req.body.lwj_messages;
    const lwj_userInput = lwj_req.body && lwj_req.body.lwj_user_input;

    let lwj_payload;
    if (Array.isArray(lwj_messages) && lwj_messages.length > 0) {
      if (lwj_messages[0].role !== 'system') {
        lwj_payload = [{ role: 'system', content: Lwj_SYSTEM_FOOD }].concat(lwj_messages);
      } else {
        lwj_payload = lwj_messages;
      }
    } else if (typeof lwj_userInput === 'string' && lwj_userInput.trim()) {
      lwj_payload = [
        { role: 'system', content: Lwj_SYSTEM_FOOD },
        { role: 'user', content: lwj_userInput.trim() }
      ];
    } else {
      return lwj_res.status(400).json({ code: 1, msg: '请求参数无效', data: {} });
    }

    const lwj_result = await lwj_aiModel.lwj_callAI(lwj_payload, { provider: 'qiniu' });
    lwj_res.json({ code: 0, msg: 'ok', data: { lwj_reply: lwj_result.text, lwj_model: lwj_result.model, lwj_provider: lwj_result.provider } });
  } catch (lwj_error) {
    console.error('[lwj_food_error]', lwj_error.message);
    lwj_res.status(500).json({ code: 1, msg: '美食街客服暂时离线：' + lwj_error.message, data: {} });
  }
}

// ========== 快手 AI 助手（老铁 AI） ==========
async function lwj_kuaishou(lwj_req, lwj_res) {
  try {
    const lwj_messages = lwj_req.body && lwj_req.body.lwj_messages;
    const lwj_userInput = lwj_req.body && lwj_req.body.lwj_user_input;
    const lwj_provider = (lwj_req.body && lwj_req.body.lwj_provider) || 'siliconflow';

    let lwj_payload;
    if (Array.isArray(lwj_messages) && lwj_messages.length > 0) {
      lwj_payload = lwj_messages;
      // 如果历史里没有 system，自动注入
      if (lwj_payload[0].role !== 'system') {
        lwj_payload = [{ role: 'system', content: Lwj_SYSTEM_KUAISHOU }].concat(lwj_payload);
      }
    } else if (lwj_userInput) {
      lwj_payload = [
        { role: 'system', content: Lwj_SYSTEM_KUAISHOU },
        { role: 'user', content: lwj_userInput }
      ];
    } else {
      return lwj_res.status(400).json({ code: 1, msg: '请输入内容', data: {} });
    }

    console.log('\n========== [快手AI] 发送给大模型 ==========');
    console.log('问题:', lwj_payload[lwj_payload.length - 1].content.slice(0, 80));

    const lwj_result = await lwj_aiModel.lwj_callAI(lwj_payload, { provider: lwj_provider });

    console.log('模型:', lwj_result.model, '| 回复长度:', lwj_result.text.length);
    console.log('============================================\n');

    lwj_res.json({
      code: 0, msg: 'ok',
      data: {
        lwj_reply: lwj_result.text,
        lwj_model: lwj_result.model,
        lwj_provider: lwj_result.provider,
        lwj_fallback: lwj_result.fallback || ''
      }
    });
  } catch (lwj_e) {
    console.error('[快手AI ERROR]', lwj_e.message);
    lwj_res.status(500).json({ code: 1, msg: '快手AI服务暂不可用：' + lwj_e.message, data: {} });
  }
}

// ========== 快手爆款视频方案生成 ==========
const Lwj_SYSTEM_KUAISHOU_VIDEO = [
  '你是快手爆款视频创作 AI，名叫"老铁导演"，融合标题+神评+话术，直接产出可落地的完整视频方案。',
  '',
  '【输出模板 — 必须按此结构，每个板块都要有】',
  '',
  '🎯 第一部分：3 条爆款标题（备选）',
  '  格式同之前：带 emoji、悬念、数字、反差',
  '',
  '🎬 第二部分：视频脚本（分镜）',
  '  每个镜头一行，格式：',
  '  镜头1（0-3s）：画面描述 | 配音/字幕',
  '  镜头2（3-7s）：画面描述 | 配音/字幕',
  '  镜头3（7-12s）：画面描述 | 配音/字幕',
  '  镜头4（12-15s）：画面描述 | 配音/字幕',
  '',
  '🖼️ 第三部分：封面图 Prompt（给 AI 图像生成用）',
  '  一段 30-50 字的英文 prompt，描述画面、色调、风格',
  '',
  '💬 第四部分：Top5 神评（预留在评论区）',
  '',
  '📺 第五部分：直播带货话术（如果是带货类）',
  '  开场白 / 产品介绍 / 促单话术',
  '',
  '🎵 第六部分：BGM 推荐（快手热歌，歌名+关键词）',
  '',
  '【风格要求】快手老铁风，全程高频词：家人们、老铁、绝绝子、yyds、家人们谁懂啊、闭眼冲、刷到就是赚到',
  '分镜画面要具体，能直接拍出来，不要写抽象描述'
].join('\n');

async function lwj_kuaishouVideo(lwj_req, lwj_res) {
  try {
    const lwj_userInput = lwj_req.body && lwj_req.body.lwj_user_input;
    const lwj_provider = (lwj_req.body && lwj_req.body.lwj_provider) || 'siliconflow';

    if (!lwj_userInput) return lwj_res.status(400).json({ code: 1, msg: '请输入视频主题', data: {} });

    const lwj_messages = [
      { role: 'system', content: Lwj_SYSTEM_KUAISHOU_VIDEO },
      { role: 'user', content: '老铁！帮我给"' + lwj_userInput + '"生成一个完整的爆款视频方案！从标题到分镜脚本到封面到神评到 BGM，全套整！' }
    ];

    console.log('\n========== [快手视频方案] 发送给大模型 ==========');
    console.log('主题:', lwj_userInput);

    const lwj_result = await lwj_aiModel.lwj_callAI(lwj_messages, { provider: lwj_provider });

    console.log('模型:', lwj_result.model, '| 回复长度:', lwj_result.text.length);
    console.log('==================================================\n');

    lwj_res.json({
      code: 0, msg: 'ok',
      data: {
        lwj_reply: lwj_result.text,
        lwj_model: lwj_result.model,
        lwj_provider: lwj_result.provider,
        lwj_topic: lwj_userInput
      }
    });
  } catch (lwj_e) {
    console.error('[快手视频方案 ERROR]', lwj_e.message);
    lwj_res.status(500).json({ code: 1, msg: '视频方案生成失败：' + lwj_e.message, data: {} });
  }
}

// ========== 图像生成（硅基流动 /v1/images/generations）==========
async function lwj_imageGen(lwj_req, lwj_res) {
  try {
    const lwj_prompt = (lwj_req.body && lwj_req.body.lwj_prompt || '').trim();
    const lwj_size = (lwj_req.body && lwj_req.body.lwj_size) || '1024x1024';

    if (!lwj_prompt) return lwj_res.status(400).json({ code: 1, msg: '请输入图像描述 Prompt', data: {} });

    const lwj_apiKey = process.env.SILICONFLOW_API_KEY;
    if (!lwj_apiKey) return lwj_res.status(500).json({ code: 1, msg: '未配置硅基流动 API Key', data: {} });

    const lwj_model = process.env.SILICONFLOW_IMAGE_MODEL || 'Tongyi-MAI/Z-Image';
    const lwj_baseUrl = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1';

    console.log('\n========== [图像生成] 发送请求 ==========');
    console.log('Prompt:', lwj_prompt.slice(0, 100));
    console.log('Model:', lwj_model, '| Size:', lwj_size);

    const lwj_payload = JSON.stringify({
      model: lwj_model,
      prompt: lwj_prompt,
      n: 1,
      size: lwj_size
    });

    const lwj_url = new URL(lwj_baseUrl + '/images/generations');
    const lwj_result = await new Promise((resolve, reject) => {
      const lwj_req2 = lwj_https.request({
        hostname: lwj_url.hostname, port: 443, path: lwj_url.pathname, method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + lwj_apiKey,
          'Content-Length': Buffer.byteLength(lwj_payload)
        }, timeout: 45000
      }, (lwj_res2) => {
        let lwj_body = '';
        lwj_res2.on('data', (c) => lwj_body += c);
        lwj_res2.on('end', () => {
          try { resolve({ status: lwj_res2.statusCode, body: JSON.parse(lwj_body) }); }
          catch { resolve({ status: lwj_res2.statusCode, body: lwj_body.slice(0, 500) }); }
        });
      });
      lwj_req2.on('timeout', () => lwj_req2.destroy(new Error('图像生成超时')));
      lwj_req2.on('error', reject);
      lwj_req2.write(lwj_payload); lwj_req2.end();
    });

    if (lwj_result.status !== 200) {
      const lwj_err = (lwj_result.body && lwj_result.body.error)
        ? (lwj_result.body.error.message || JSON.stringify(lwj_result.body.error))
        : (typeof lwj_result.body === 'string' ? lwj_result.body.slice(0, 200) : '未知错误');
      console.error('[图像生成失败] HTTP', lwj_result.status, lwj_err);
      return lwj_res.status(500).json({ code: 1, msg: '图像生成失败：' + lwj_err, data: {} });
    }

    // 兼容两种返回格式
    const lwj_url2 = (lwj_result.body.data && lwj_result.body.data[0] && lwj_result.body.data[0].url)
      || (lwj_result.body.images && lwj_result.body.images[0] && lwj_result.body.images[0].url)
      || '';

    console.log('✅ 图像生成成功！URL 长度:', lwj_url2.length);
    console.log('==========================================\n');

    lwj_res.json({
      code: 0, msg: 'ok',
      data: {
        lwj_image_url: lwj_url2,
        lwj_model: lwj_model,
        lwj_revised_prompt: (lwj_result.body.data && lwj_result.body.data[0] && lwj_result.body.data[0].revised_prompt) || null
      }
    });
  } catch (lwj_e) {
    console.error('[图像生成 ERROR]', lwj_e.message);
    lwj_res.status(500).json({ code: 1, msg: '图像生成失败：' + lwj_e.message, data: {} });
  }
}

// ========== 视频生成 — 异步任务 ==========
async function lwj_videoSubmit(lwj_req, lwj_res) {
  try {
    const lwj_prompt = (lwj_req.body && lwj_req.body.lwj_prompt || '').trim();
    const lwj_topic = (lwj_req.body && lwj_req.body.lwj_topic || '').trim();
    const lwj_duration = (lwj_req.body && lwj_req.body.lwj_duration) || 5;
    const lwj_resolution = (lwj_req.body && lwj_req.body.lwj_resolution) || '480p';
    const lwj_ratio = (lwj_req.body && lwj_req.body.lwj_ratio) || '9:16'; // 快手竖屏

    if (!lwj_prompt && !lwj_topic) {
      return lwj_res.status(400).json({ code: 1, msg: '请输入视频描述或主题', data: {} });
    }

    // 如果只给了主题，补成完整描述
    const lwj_finalPrompt = lwj_prompt || ('快手风格爆款短视频，' + lwj_topic + '，节奏快，画面精美，抓眼球');

    const lwj_apiKey = process.env.SILICONFLOW_API_KEY;
    if (!lwj_apiKey) return lwj_res.status(500).json({ code: 1, msg: '未配置硅基流动 API Key', data: {} });

    const lwj_model = process.env.SILICONFLOW_VIDEO_MODEL || 'MiniMaxAI/MiniMax-H3';
    const lwj_baseUrl = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1';

    console.log('\n========== [视频生成] 提交任务 ==========');
    console.log('Prompt:', lwj_finalPrompt.slice(0, 120));
    console.log('Model:', lwj_model, '| Duration:', lwj_duration + 's', '| Resolution:', lwj_resolution, '| Ratio:', lwj_ratio);

    const lwj_payload = JSON.stringify({
      model: lwj_model,
      prompt: lwj_finalPrompt,
      duration: Number(lwj_duration),
      resolution: lwj_resolution,
      ratio: lwj_ratio,
      watermark: false
    });

    const lwj_url = new URL(lwj_baseUrl + '/video/submit');
    const lwj_result = await new Promise((resolve, reject) => {
      const lwj_req2 = lwj_https.request({
        hostname: lwj_url.hostname, port: 443, path: lwj_url.pathname, method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + lwj_apiKey,
          'Content-Length': Buffer.byteLength(lwj_payload)
        }, timeout: 30000
      }, (lwj_res2) => {
        let lwj_body = '';
        lwj_res2.on('data', (c) => lwj_body += c);
        lwj_res2.on('end', () => {
          try { resolve({ status: lwj_res2.statusCode, body: JSON.parse(lwj_body) }); }
          catch { resolve({ status: lwj_res2.statusCode, body: lwj_body.slice(0, 500) }); }
        });
      });
      lwj_req2.on('timeout', () => lwj_req2.destroy(new Error('视频提交超时')));
      lwj_req2.on('error', reject);
      lwj_req2.write(lwj_payload); lwj_req2.end();
    });

    if (lwj_result.status !== 200 && lwj_result.status !== 202) {
      const lwj_err = (lwj_result.body && lwj_result.body.error)
        ? (lwj_result.body.error.message || JSON.stringify(lwj_result.body.error))
        : (typeof lwj_result.body === 'string' ? lwj_result.body.slice(0, 200) : '未知错误');
      console.error('[视频提交失败] HTTP', lwj_result.status, lwj_err);
      return lwj_res.status(500).json({ code: 1, msg: '视频提交失败：' + lwj_err, data: {} });
    }

    const lwj_requestId = lwj_result.body.requestId || '';
    console.log('✅ 任务已提交！requestId:', lwj_requestId);
    console.log('========================================\n');

    lwj_res.json({
      code: 0, msg: '任务已提交',
      data: {
        lwj_request_id: lwj_requestId,
        lwj_model: lwj_model,
        lwj_prompt: lwj_finalPrompt
      }
    });
  } catch (lwj_e) {
    console.error('[视频提交 ERROR]', lwj_e.message);
    lwj_res.status(500).json({ code: 1, msg: '视频提交失败：' + lwj_e.message, data: {} });
  }
}

// ========== 查询视频生成状态 ==========
async function lwj_videoStatus(lwj_req, lwj_res) {
  try {
    const lwj_requestId = (lwj_req.body && lwj_req.body.lwj_request_id || '').trim();
    if (!lwj_requestId) {
      return lwj_res.status(400).json({ code: 1, msg: '缺少 request_id', data: {} });
    }

    const lwj_apiKey = process.env.SILICONFLOW_API_KEY;
    if (!lwj_apiKey) return lwj_res.status(500).json({ code: 1, msg: '未配置硅基流动 API Key', data: {} });

    const lwj_baseUrl = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1';

    const lwj_payload = JSON.stringify({ requestId: lwj_requestId });

    const lwj_url = new URL(lwj_baseUrl + '/video/status');
    const lwj_result = await new Promise((resolve, reject) => {
      const lwj_req2 = lwj_https.request({
        hostname: lwj_url.hostname, port: 443, path: lwj_url.pathname, method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + lwj_apiKey,
          'Content-Length': Buffer.byteLength(lwj_payload)
        }, timeout: 30000
      }, (lwj_res2) => {
        let lwj_body = '';
        lwj_res2.on('data', (c) => lwj_body += c);
        lwj_res2.on('end', () => {
          try { resolve({ status: lwj_res2.statusCode, body: JSON.parse(lwj_body) }); }
          catch { resolve({ status: lwj_res2.statusCode, body: lwj_body.slice(0, 500) }); }
        });
      });
      lwj_req2.on('timeout', () => lwj_req2.destroy(new Error('状态查询超时')));
      lwj_req2.on('error', reject);
      lwj_req2.write(lwj_payload); lwj_req2.end();
    });

    if (lwj_result.status !== 200) {
      const lwj_err = (lwj_result.body && lwj_result.body.error)
        ? (lwj_result.body.error.message || JSON.stringify(lwj_result.body.error))
        : (typeof lwj_result.body === 'string' ? lwj_result.body.slice(0, 200) : '未知错误');
      return lwj_res.status(500).json({ code: 1, msg: '状态查询失败：' + lwj_err, data: {} });
    }

    // 解析返回
    const lwj_status = lwj_result.body.status || 'Unknown';
    const lwj_videos = (lwj_result.body.results && lwj_result.body.results.videos) || [];
    const lwj_videoUrl = lwj_videos[0] ? lwj_videos[0].url : '';
    const lwj_coverUrl = lwj_videos[0] ? (lwj_videos[0].coverImageUrl || '') : '';
    const lwj_usage = lwj_result.body.usage || null;

    console.log('\n========== [视频状态]', lwj_requestId, '==========');
    console.log('状态:', lwj_status, '| 视频:', lwj_videoUrl ? '有 ✅' : '无');
    console.log('inferenceSeconds:', lwj_result.body.inferenceSeconds || '-');
    console.log('==========================================\n');

    lwj_res.json({
      code: 0, msg: 'ok',
      data: {
        lwj_status: lwj_status,
        lwj_video_url: lwj_videoUrl,
        lwj_cover_url: lwj_coverUrl,
        lwj_inference_seconds: lwj_result.body.inferenceSeconds || null,
        lwj_request_id: lwj_requestId
      }
    });
  } catch (lwj_e) {
    console.error('[视频状态 ERROR]', lwj_e.message);
    lwj_res.status(500).json({ code: 1, msg: '状态查询失败：' + lwj_e.message, data: {} });
  }
}

module.exports = { lwj_chat, lwj_kefu, lwj_food, lwj_kuaishou, lwj_kuaishouVideo, lwj_imageGen, lwj_videoSubmit, lwj_videoStatus, lwj_getInfo };
