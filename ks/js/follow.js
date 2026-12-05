/* ============================================================
   作者：24001011030 李汶静
   文件：js/follow.js  关注页（二级）—— 常看的人 + 关注流渲染
============================================================ */

async function liInitFollow() {
  const liWatchList = document.getElementById('liWatchList');
  const left = document.getElementById('liFeedLeft');
  const right = document.getElementById('liFeedRight');

  try {
    const data = await liFetchJSON('data/feed-follow.json');

    // 常看的人：头像 + 更新红点
    liWatchList.innerHTML = data.watchers
      .map(function (w) {
        return (
          '<div class="li_watch_item">' +
            '<span class="li_watch_avatar">' +
              '<img src="' + w.avatar + '" alt="' + w.name + '">' +
              (w.dot ? '<i class="li_watch_dot"></i>' : '') +
            '</span>' +
            '<span class="li_watch_name">' + w.name + '</span>' +
          '</div>'
        );
      })
      .join('');

    left.innerHTML = data.columns[0].map(liRenderCard).join('');
    right.innerHTML = data.columns[1].map(liRenderCard).join('');
  } catch (err) {
    left.innerHTML = liEmptyHTML('数据加载失败，请通过本地服务器访问');
  }
}

document.addEventListener('DOMContentLoaded', liInitFollow);
