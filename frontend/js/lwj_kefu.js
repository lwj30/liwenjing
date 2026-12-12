/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-25 | 大模型：Tencent Hunyuan Hy
 * 功能：在线客服前端 —— 调 /api/ai/kefu，客服风格气泡 + FAQ 快捷按钮
 */
(function lwj_initKefu() {
  const lwj_messagesEl = document.getElementById('lwj_kefu_messages');
  const lwj_inputEl = document.getElementById('lwj_kefu_input');
  const lwj_sendEl = document.getElementById('lwj_kefu_send');
  const lwj_faqEl = document.getElementById('lwj_kefu_faq');

  // 只记录 role + content，让后端固定注入客服 system prompt
  let lwj_history = [];
  let lwj_isSending = false;

  // ========== 工具函数 ==========
  function lwj_scrollBottom() {
    lwj_messagesEl.scrollTop = lwj_messagesEl.scrollHeight;
  }

  function lwj_appendKefu(lwj_text) {
    const lwj_div = document.createElement('div');
    lwj_div.className = 'lwj_kefu_msg lwj_kefu_msg--kefu';
    lwj_div.innerHTML = '<div class="lwj_kefu_msg-avatar">汶</div><div class="lwj_kefu_msg-bubble"></div>';
    lwj_div.querySelector('.lwj_kefu_msg-bubble').textContent = lwj_text;
    lwj_messagesEl.appendChild(lwj_div);
    lwj_scrollBottom();
    return lwj_div;
  }

  function lwj_appendUser(lwj_text) {
    const lwj_div = document.createElement('div');
    lwj_div.className = 'lwj_kefu_msg lwj_kefu_msg--user';
    lwj_div.innerHTML = '<div class="lwj_kefu_msg-avatar">我</div><div class="lwj_kefu_msg-bubble"></div>';
    lwj_div.querySelector('.lwj_kefu_msg-bubble').textContent = lwj_text;
    lwj_messagesEl.appendChild(lwj_div);
    lwj_scrollBottom();
  }

  function lwj_appendTyping() {
    const lwj_div = document.createElement('div');
    lwj_div.className = 'lwj_kefu_msg lwj_kefu_msg--kefu lwj_kefu_typing';
    lwj_div.innerHTML = '<div class="lwj_kefu_msg-avatar">汶</div><div class="lwj_kefu_msg-bubble"><span></span><span></span><span></span></div>';
    lwj_messagesEl.appendChild(lwj_div);
    lwj_scrollBottom();
    return lwj_div;
  }

  function lwj_autoResize() {
    lwj_inputEl.style.height = 'auto';
    lwj_inputEl.style.height = Math.min(lwj_inputEl.scrollHeight, 120) + 'px';
  }

  // ========== 发送 ==========
  async function lwj_send(lwj_text) {
    if (lwj_isSending) return;
    const lwj_content = (lwj_text || lwj_inputEl.value).trim();
    if (!lwj_content) return;

    // 移除欢迎消息
    const lwj_welcome = document.getElementById('lwj_kefu_welcome');
    if (lwj_welcome) lwj_welcome.remove();

    // 隐藏 FAQ（发过一次消息后）
    if (lwj_faqEl) lwj_faqEl.style.display = 'none';

    // 用户消息
    lwj_history.push({ role: 'user', content: lwj_content });
    lwj_appendUser(lwj_content);
    lwj_inputEl.value = '';
    lwj_autoResize();

    // 打字中
    lwj_isSending = true;
    lwj_sendEl.disabled = true;
    const lwj_typing = lwj_appendTyping();

    try {
      const lwj_result = await window.lwj_fetchApi('/api/ai/kefu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lwj_messages: lwj_history })
      });

      console.log('[lwj_kefu] 响应', lwj_result);
      lwj_typing.remove();

      if (lwj_result.code === 0 && lwj_result.data && lwj_result.data.lwj_reply) {
        const lwj_reply = lwj_result.data.lwj_reply;
        lwj_history.push({ role: 'assistant', content: lwj_reply });
        lwj_appendKefu(lwj_reply);
      } else {
        lwj_appendKefu('抱歉，小汶暂时没听清 🥲 你再说一遍？');
      }
    } catch (lwj_err) {
      console.error('[lwj_kefu] 异常', lwj_err);
      lwj_typing.remove();
      lwj_appendKefu('网络好像不太好 📶 你可以稍后再试，或者联系作者获取 GitHub 地址。');
    } finally {
      lwj_isSending = false;
      lwj_sendEl.disabled = false;
      lwj_inputEl.focus();
    }
  }

  // ========== 事件绑定 ==========
  lwj_sendEl.addEventListener('click', function () { lwj_send(); });
  lwj_inputEl.addEventListener('input', lwj_autoResize);
  lwj_inputEl.addEventListener('keydown', function (lwj_e) {
    if (lwj_e.key === 'Enter' && !lwj_e.shiftKey && !lwj_e.isComposing) {
      lwj_e.preventDefault();
      lwj_send();
    }
  });

  // FAQ 快捷按钮
  if (lwj_faqEl) {
    lwj_faqEl.addEventListener('click', function (lwj_e) {
      const lwj_btn = lwj_e.target.closest('.lwj_kefu_faq-btn');
      if (!lwj_btn) return;
      lwj_send(lwj_btn.dataset.q);
    });
  }
})();
