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

module.exports = { lwj_chat, lwj_kefu, lwj_getInfo };
