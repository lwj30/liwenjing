/* ============================================================
   作者：24001011030 李汶静
   文件：js/chat.js  聊天页 —— 私信会话详情（按 ?id= 加载对应会话）
============================================================ */

let liChatMsgs = [];

async function liInitChat() {
  if (!liAuth.require('chat.html' + location.search, 'user')) return;
  const body = document.getElementById('liChatBody');
  const id = liQuery('id', 'm1');

  try {
    const data = await liFetchJSON('data/messages.json');
    const list = data.list || [];
    const session = list.find(function (s) {
      return String(s.id || '') === id;
    }) || list[0];

    document.getElementById('liChatName').textContent = session.name;
    document.title = session.name + ' - 聊天 - 快手 · 24001011030 李汶静';

    liChatMsgs = (session.chat || []).map(function (m) {
      return { from: m.from, text: m.text, time: m.time, avatar: session.avatar };
    });

    liRenderChat();
    liInitChatSend();
  } catch (err) {
    body.innerHTML = liEmptyHTML('数据加载失败，请通过本地服务器访问');
  }
}

/** 渲染聊天气泡 */
function liRenderChat() {
  const body = document.getElementById('liChatBody');
  body.innerHTML = liChatMsgs.map(function (m) {
    const mine = m.from === 'me';
    return (
      '<div class="li_chat_row' + (mine ? ' li_chat_row--me' : '') + '">' +
        (mine ? '' : '<span class="li_chat_avatar"><img src="' + m.avatar + '" alt=""></span>') +
        '<div class="li_chat_bubble">' + m.text + '</div>' +
        (mine ? '<span class="li_chat_avatar"><img src="' +
          (window.liAuth && liAuth.user() ? liImgUrl(liAuth.user().avatar) : LI_API_BASE + '/api/img/avatar-me.svg') +
          '" alt=""></span>' : '') +
      '</div>'
    );
  }).join('');
  body.scrollTop = body.scrollHeight;
}

/** 发送消息（本地追加气泡） */
function liInitChatSend() {
  const form = document.getElementById('liChatForm');
  const input = document.getElementById('liChatInput');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) { liToast('请输入消息'); return; }
    liChatMsgs.push({ from: 'me', text: text, time: '刚刚', avatar: '' });
    liRenderChat();
    input.value = '';
    /* 模拟对方回复 */
    setTimeout(function () {
      liChatMsgs.push({ from: 'other', text: '好的，收到啦～', time: '刚刚', avatar: '' });
      liRenderChat();
    }, 700);
  });
}

document.addEventListener('DOMContentLoaded', liInitChat);
