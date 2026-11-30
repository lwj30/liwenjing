/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-25 | 大模型：Tencent Hunyuan Hy
 * 功能：AI 聊天控制器 —— 通用聊天 + 在线客服
 */
const lwj_aiModel = require('../models/lwj_aiModel');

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

module.exports = { lwj_chat, lwj_kefu, lwj_food, lwj_kuaishou, lwj_getInfo };
