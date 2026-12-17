/* ============================================================
   作者：24001011030 李汶静
   文件：js/home.js  首页（发现频道）—— 双列瀑布流数据渲染
============================================================ */

/** 图片地址归一：相对 img/ 路径转后端绝对地址（本文件自含，不依赖 api.js） */
function liHomeImg(value) {
  const s = String(value || '');
  if (!s) return s;
  if (s.indexOf('data:') === 0) return s;
  // 头像 svg（线上旧数据的卡通图）统一改用本地真人照片 png
  function localImg(name) {
    const svg = /^(avatar-(?:me|[1-9]\d*))\.svg$/i.exec(name);
    return 'img/' + (svg ? svg[1] + '.png' : name);
  }
  // 历史绝对地址 /api/img/xxx 归一为本地图片
  const m = /\/api\/img\/([^/?#]+)$/i.exec(s);
  if (m) return localImg(m[1]);
  if (s.indexOf('http') === 0) return s;
  if (s.indexOf('img/') === 0) return localImg(s.slice(4));
  if (/^[^/]+\.(png|jpe?g|webp|svg|gif)$/i.test(s)) return localImg(s);
  return s;
}

/**
 * 由封面路径提取内容库 id（文件名去扩展名）。
 * 内容库以封面标识为唯一 id，保证"点哪条显示哪条"，
 * 同一张图在首页/热榜/搜索/同城都跳到同一条专属内容。
 */
function liDetailId(item) {
  const raw = String(item.id || '');
  // 作品库（li_works）里的作品用数字 id 直达详情接口
  if (/^\d+$/.test(raw)) return raw;
  if (/^(cover-|u-|drama-)/.test(raw)) return raw;
  const m = /\/([^/]+)\.(jpg|jpeg|png|webp|svg)$/i.exec(String(item.cover || ''));
  return (m ? m[1] : '') || 'cover-ally';
}

/** 视频卡片：上图下文 + 左图右文（可点击进入详情） */
function liVideoCard(item) {
  const coverClass = item.tall ? 'li_cover li_cover--tall' : 'li_cover';
  const mid = item.line1
    ? '<figcaption class="li_subtitle li_subtitle--mid">' + item.line1 + '</figcaption>'
    : '';
  const low = item.line2
    ? '<p class="li_subtitle li_subtitle--low">' + item.line2 + '</p>'
    : '';
  const author = item.name
    ? '<div class="li_author">' +
        '<span class="li_author_avatar"><img src="' + liHomeImg(item.avatar) + '" alt="' + item.name + '"></span>' +
        '<span class="li_author_name">' + item.name + '</span>' +
        '<span class="li_author_ops">' +
          '<span class="li_author_op">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.6c0 5.3-8.8 11-8.8 11S3.2 13.9 3.2 8.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.8 1.6Z"/></svg>' +
            item.likes +
          '</span>' +
        '</span>' +
      '</div>'
    : '';

  return (
    '<article class="li_card" data-go="detail" data-id="' + liDetailId(item) + '">' +
      '<figure class="' + coverClass + '">' +
        '<img src="' + liHomeImg(item.cover) + '" alt="' + (item.alt || '视频封面') + '">' +
        mid +
        low +
      '</figure>' +
      author +
    '</article>'
  );
}

/** 绿色文字引用卡 */
function liQuoteCard(item) {
  return (
    '<article class="li_quote">' +
      '<span class="li_quote_mark">“</span>' +
      '<p class="li_quote_text">' + item.text + '</p>' +
      '<span class="li_quote_dash">—</span>' +
    '</article>'
  );
}

/** 纯文字预览卡 */
function liTextCard(item) {
  return (
    '<article class="li_card" data-go="detail" data-id="cover-ally">' +
      '<p class="li_textbody">' + item.text + '</p>' +
      '<div class="li_author">' +
        '<span class="li_author_avatar"><img src="' + liHomeImg(item.avatar) + '" alt="' + item.name + '"></span>' +
        '<span class="li_author_name">' + item.name + '</span>' +
        '<span class="li_author_ops">' +
          '<span class="li_author_op">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.6c0 5.3-8.8 11-8.8 11S3.2 13.9 3.2 8.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.8 1.6Z"/></svg>' +
          '</span>' +
          '<span class="li_author_op">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c-4.9 0-8.5 3.2-8.5 7.4 0 2.3 1.1 4.3 3 5.7l-.8 3.9 4.3-2.2c.6.1 1.3.2 2 .2 4.9 0 8.5-3.2 8.5-7.6S16.9 3.5 12 3.5Z"/></svg>' +
          '</span>' +
        '</span>' +
      '</div>' +
    '</article>'
  );
}

/** 按类型渲染卡片 */
function liRenderCard(item) {
  if (item.type === 'quote') return liQuoteCard(item);
  if (item.type === 'text') return liTextCard(item);
  return liVideoCard(item);
}

/** 初始化首页信息流 */
async function liInitHome() {
  const left = document.getElementById('liFeedLeft');
  const right = document.getElementById('liFeedRight');
  if (!left || !right) return;

  try {
    const data = await liFetchJSON('data/feed.json');
    left.innerHTML = data.columns[0].map(liRenderCard).join('');
    right.innerHTML = data.columns[1].map(liRenderCard).join('');
    liBindGo(document.querySelector('.li_feed'));
  } catch (err) {
    left.innerHTML = liEmptyHTML(liLoadErrMsg(err));
  }
}

/* 仅在首页初始化，避免关注页复用渲染函数时重复请求 */
document.addEventListener('DOMContentLoaded', function () {
  if (document.body.dataset.page === 'home') {
    liInitHome();
  }
});
