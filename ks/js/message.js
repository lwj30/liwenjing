/* ============================================================
   作者：24001011030 李汶静
   文件：js/message.js  消息页 —— 消息分类 + 点击已读
============================================================ */

/* 四类消息图标（内联 SVG 路径） */
const LI_MSG_ICONS = {
  like: '<path d="M20.8 8.6c0 5.3-8.8 11-8.8 11S3.2 13.9 3.2 8.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.8 1.6Z"/>',
  comment: '<path d="M12 4c-4.7 0-8.5 3.1-8.5 7s3.8 7 8.5 7c.8 0 1.6-.1 2.3-.3L18 20l-.7-3.4c1.9-1.3 3.2-3.3 3.2-5.6 0-3.9-3.8-7-8.5-7Z"/>',
  fans: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6"/>',
  system: '<path d="M18 16H6l1.5-2.2V10a4.5 4.5 0 0 1 9 0v3.8L18 16Z"/><path d="M10 19a2 2 0 0 0 4 0"/>'
};

async function liInitMessage() {
  if (!liAuth.require('message.html', 'user')) return;
  const typeBox = document.getElementById('liMsgTypes');
  const listBox = document.getElementById('liMsgList');

  try {
    const data = await liFetchJSON('data/messages.json');

    /* ---------- 消息分类（点击进入对应互动通知页） ---------- */
    typeBox.innerHTML = data.types
      .map(function (type) {
        return (
          '<div class="li_msgtype" role="link" tabindex="0" data-go="notice" data-id="' + type.key + '">' +
            '<span class="li_msgtype_icon li_msgtype_icon--' + type.key + '">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true">' +
                LI_MSG_ICONS[type.key] +
              '</svg>' +
              (type.badge ? '<span class="li_msgtype_badge">' + type.badge + '</span>' : '') +
            '</span>' +
            '<span class="li_msgtype_name">' + type.name + '</span>' +
          '</div>'
        );
      })
      .join('');

    /* 分类点击/回车进入 notice.html?type=xxx（与会话列表相互独立） */
    typeBox.addEventListener('click', function (event) {
      const item = event.target.closest('.li_msgtype');
      if (!item) return;
      location.href = 'notice.html?type=' + encodeURIComponent(item.dataset.id);
    });
    typeBox.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const item = event.target.closest('.li_msgtype');
      if (!item) return;
      event.preventDefault();
      location.href = 'notice.html?type=' + encodeURIComponent(item.dataset.id);
    });

    /* ---------- 会话列表 ---------- */
    listBox.innerHTML = data.list
      .map(function (item, index) {
        return (
          '<li class="li_msgitem" data-index="' + index + '" data-go="chat" data-id="' + (item.id || ('m' + (index + 1))) + '">' +
            '<span class="li_msgitem_avatar">' +
              '<img src="' + item.avatar + '" alt="' + item.name + '">' +
              (item.unread ? '<i class="li_msgitem_dot"></i>' : '') +
            '</span>' +
            '<div class="li_msgitem_body">' +
              '<div class="li_msgitem_top">' +
                '<span class="li_msgitem_name">' + item.name + '</span>' +
                '<span class="li_msgitem_time">' + item.time + '</span>' +
              '</div>' +
              '<p class="li_msgitem_text">' + item.text + '</p>' +
            '</div>' +
          '</li>'
        );
      })
      .join('');

    /* ---------- 点击标记已读（JS 效果 5） ---------- */
    listBox.addEventListener('click', function (event) {
      const row = event.target.closest('.li_msgitem');
      if (!row) return;

      const item = data.list[Number(row.dataset.index)];
      if (!item.unread) return;

      item.unread = false;
      const dot = row.querySelector('.li_msgitem_dot');
      if (dot) dot.remove();

      const badge = document.querySelector('.li_msgtype_icon--comment .li_msgtype_badge');
      if (badge) {
        const left = Math.max(0, Number(badge.textContent) - 1);
        if (left === 0) {
          badge.remove();
        } else {
          badge.textContent = left;
        }
      }

      liToast('已读');
    });

    /* 会话可点击进入聊天页（点击委托） */
    liBindGo(listBox);
  } catch (err) {
    listBox.innerHTML = liEmptyHTML('数据加载失败，请通过本地服务器访问');
  }
}

document.addEventListener('DOMContentLoaded', liInitMessage);
