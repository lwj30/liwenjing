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

    /* 保存当前会话头像，供后续追加消息复用，避免气泡头像裂图 */
    window.liChatAvatar = session.avatar || 'img/avatar-me.png';
    liChatMsgs = (session.chat || []).map(function (m) {
      return { from: m.from, text: m.text, time: m.time, avatar: session.avatar };
    });

    liRenderChat();
    liInitChatSend();
  } catch (err) {
    body.innerHTML = liEmptyHTML('数据加载失败，请通过本地服务器访问');
  }
}

/** 渲染聊天气泡（头像统一走后端绝对地址，避免相对路径裂图） */
function liChatAvatarUrl(value, fallback) {
  return liImgUrl(value || fallback || 'img/avatar-me.png');
}

function liRenderChat() {
  const body = document.getElementById('liChatBody');
  const otherAvatar = liChatAvatarUrl(window.liChatAvatar, 'img/avatar-3.png');
  const myAvatar = liChatAvatarUrl(
    (window.liAuth && liAuth.user() && liAuth.user().avatar) || 'img/avatar-me.png');
  body.innerHTML = liChatMsgs.map(function (m) {
    const mine = m.from === 'me';
    return (
      '<div class="li_chat_row' + (mine ? ' li_chat_row--me' : '') + '">' +
        (mine ? '' : '<span class="li_chat_avatar"><img src="' + otherAvatar + '" alt=""></span>') +
        '<div class="li_chat_bubble">' + m.text + '</div>' +
        (mine ? '<span class="li_chat_avatar"><img src="' + myAvatar + '" alt=""></span>' : '') +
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
    /* 模拟对方回复：从多条自然回复中随机，避免每次都一样 */
    const replies = [
      '好的，收到啦～', '哈哈好的呀', '嗯嗯，我知道啦', '收到！谢谢告知',
      '好嘞，回头聊～', '哈哈，你说得对', 'OK，没问题', '懂了懂了～'
    ];
    const reply = replies[Math.floor(Math.random() * replies.length)];
    setTimeout(function () {
      liChatMsgs.push({ from: 'other', text: reply, time: '刚刚', avatar: '' });
      liRenderChat();
    }, 700);
  });
}

document.addEventListener('DOMContentLoaded', liInitChat);
