/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-25 | 大模型：Tencent Hunyuan Hy
 * 功能：AI 聊天控制器 —— 接收前端消息，调用硅基流动 API，返回回复
 */
const lwj_aiModel = require('../models/lwj_aiModel');

async function lwj_chat(lwj_req, lwj_res) {
  try {
    const lwj_messages = lwj_req.body && lwj_req.body.lwj_messages;
    const lwj_userInput = lwj_req.body && lwj_req.body.lwj_user_input;

    // 允许两种请求体：完整消息历史 or 单条用户输入
    let lwj_payload;
    if (Array.isArray(lwj_messages) && lwj_messages.length > 0) {
      lwj_payload = lwj_messages;
    } else if (typeof lwj_userInput === 'string' && lwj_userInput.trim()) {
      lwj_payload = [
        { role: 'system', content: '你是一个友好的中文 AI 助手，回答简洁准确。' },
        { role: 'user', content: lwj_userInput.trim() }
      ];
    } else {
      return lwj_res.status(400).json({
        code: 1, msg: '请求参数无效，需要 lwj_messages 数组或 lwj_user_input 字符串', data: {}
      });
    }

    const lwj_result = await lwj_aiModel.lwj_callAI(lwj_payload);
    lwj_res.json({
      code: 0,
      msg: 'ok',
      data: {
        lwj_reply: lwj_result.text,
        lwj_model: lwj_result.model
      }
    });
  } catch (lwj_error) {
    console.error('[lwj_ai_chat_error]', lwj_error.message);
    lwj_res.status(500).json({
      code: 1,
      msg: 'AI 服务暂不可用：' + (lwj_error.message || '未知错误'),
      data: {}
    });
  }
}

function lwj_getInfo(lwj_req, lwj_res) {
  const lwj_info = lwj_aiModel.lwj_getModelInfo();
  lwj_res.json({ code: 0, msg: 'ok', data: lwj_info });
}

module.exports = { lwj_chat, lwj_getInfo };
