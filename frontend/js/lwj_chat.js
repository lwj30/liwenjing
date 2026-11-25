/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-25 | 大模型：Tencent Hunyuan Hy
 * 功能：AI 聊天前端逻辑 —— 维护消息历史、调用后端 /api/ai/chat、渲染对话气泡
 */
(function lwj_initChat() {
  const lwj_messagesEl = document.getElementById('lwj_chat_messages');
  const lwj_inputEl = document.getElementById('lwj_chat_input');
  const lwj_sendEl = document.getElementById('lwj_chat_send');
  const lwj_clearEl = document.getElementById('lwj_chat_clear');
  const lwj_modelEl = document.getElementById('lwj_chat_model');
  const lwj_providerEl = document.getElementById('lwj_chat_provider');

  // 消息历史：前端只记录 role + content，发送给后端由后端转发给 AI
  let lwj_history = [];
  let lwj_isSending = false;

  // ========== 初始化：读取模型信息 ==========
  window.lwj_fetchApi('/api/ai/info').then(function (lwj_info) {
    console.log('[lwj_chat] 模型信息', lwj_info);
    if (lwj_info.code === 0 && lwj_info.data) {
      lwj_modelEl.textContent = lwj_info.data.model || '默认模型';
      if (!lwj_info.data.apiKeyConfigured) {
        lwj_showSystem('⚠️ 后端未配置 API Key，对话将返回 mock 数据');
      }
    } else {
      lwj_modelEl.textContent = 'Mock 模式';
    }
  }).catch(function () {
    lwj_modelEl.textContent = 'Mock 模式';
  });

  // ========== 工具函数 ==========
  function lwj_scrollBottom() {
    lwj_messagesEl.scrollTop = lwj_messagesEl.scrollHeight;
  }

  function lwj_appendMessage(lwj_text, lwj_role) {
    const lwj_div = document.createElement('div');
    if (lwj_role === 'user') {
      lwj_div.className = 'lwj_msg lwj_msg--user';
    } else {
      lwj_div.className = 'lwj_msg lwj_msg--ai';
    }
    lwj_div.textContent = lwj_text;
    lwj_messagesEl.appendChild(lwj_div);
    lwj_scrollBottom();
    return lwj_div;
  }

  function lwj_appendTyping() {
    const lwj_div = document.createElement('div');
    lwj_div.className = 'lwj_msg--typing';
    lwj_div.innerHTML = '<span></span><span></span><span></span>';
    lwj_messagesEl.appendChild(lwj_div);
    lwj_scrollBottom();
    return lwj_div;
  }

  function lwj_showSystem(lwj_text) {
    // 移除之前的 system 气泡
    const lwj_old = lwj_messagesEl.querySelector('.lwj_msg--system');
    if (lwj_old) lwj_old.remove();
    const lwj_div = document.createElement('div');
    lwj_div.className = 'lwj_msg lwj_msg--system';
    lwj_div.textContent = lwj_text;
    lwj_messagesEl.appendChild(lwj_div);
    lwj_scrollBottom();
  }

  function lwj_autoResize() {
    lwj_inputEl.style.height = 'auto';
    lwj_inputEl.style.height = Math.min(lwj_inputEl.scrollHeight, 140) + 'px';
  }

  // ========== 发送消息 ==========
  async function lwj_send() {
    if (lwj_isSending) return;
    const lwj_text = lwj_inputEl.value.trim();
    if (!lwj_text) return;

    // 清空欢迎消息
    const lwj_welcome = document.getElementById('lwj_chat_welcome');
    if (lwj_welcome) lwj_welcome.remove();

    // 追加用户消息
    lwj_history.push({ role: 'user', content: lwj_text });
    lwj_appendMessage(lwj_text, 'user');
    lwj_inputEl.value = '';
    lwj_autoResize();

    // 打字中
    lwj_isSending = true;
    lwj_sendEl.disabled = true;
    const lwj_typing = lwj_appendTyping();

    try {
      const lwj_provider = lwj_providerEl ? lwj_providerEl.value : 'siliconflow';
      const lwj_result = await window.lwj_fetchApi('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lwj_messages: lwj_history, lwj_provider: lwj_provider })
      });

      console.log('[lwj_chat] AI 响应', lwj_result);
      lwj_typing.remove();

      if (lwj_result.code === 0 && lwj_result.data && lwj_result.data.lwj_reply) {
        const lwj_reply = lwj_result.data.lwj_reply;
        lwj_history.push({ role: 'assistant', content: lwj_reply });
        lwj_appendMessage(lwj_reply, 'ai');
        // 更新模型名
        if (lwj_result.data.lwj_model) {
          lwj_modelEl.textContent = lwj_result.data.lwj_model;
        }
      } else {
        lwj_appendMessage('⚠️ ' + (lwj_result.msg || 'AI 返回格式异常，请查看控制台'), 'ai');
      }
    } catch (lwj_err) {
      console.error('[lwj_chat] 请求异常', lwj_err);
      lwj_typing.remove();
      lwj_appendMessage('⚠️ 请求失败：' + (lwj_err && lwj_err.message || '网络异常'), 'ai');
    } finally {
      lwj_isSending = false;
      lwj_sendEl.disabled = false;
      lwj_inputEl.focus();
    }
  }

  // ========== 清空 ==========
  function lwj_clear() {
    if (lwj_isSending) return;
    lwj_history = [];
    lwj_messagesEl.innerHTML = '';
    const lwj_welcome = document.createElement('div');
    lwj_welcome.className = 'lwj_msg lwj_msg--system';
    lwj_welcome.id = 'lwj_chat_welcome';
    lwj_welcome.textContent = '对话已清空。有什么新问题？';
    lwj_messagesEl.appendChild(lwj_welcome);
    lwj_inputEl.focus();
  }

  // ========== 事件绑定 ==========
  lwj_sendEl.addEventListener('click', lwj_send);
  lwj_clearEl.addEventListener('click', lwj_clear);

  lwj_inputEl.addEventListener('input', lwj_autoResize);
  lwj_inputEl.addEventListener('keydown', function (lwj_e) {
    // Enter 发送，Shift+Enter 换行
    if (lwj_e.key === 'Enter' && !lwj_e.shiftKey && !lwj_e.isComposing) {
      lwj_e.preventDefault();
      lwj_send();
    }
  });
})();
