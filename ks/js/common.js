/* ============================================================
   项目：快手 APP 页面仿写（高级网页设计 I 期末题）
   作者：24001011030 李汶静
   文件：js/common.js  公共工具（后端请求封装 / 提示 / 数字格式化 / 回到顶部）
============================================================ */

/* ============================================================
   后端服务基地址（本地全栈优先）
   - 默认使用本地 Flask 后端 http://127.0.0.1:8040
   - 若本地后端未启动，自动降级到线上备份地址，保证页面始终可演示
   - 如需强制使用线上，把 LI_FORCE_REMOTE 改为 true
   ============================================================ */
const LI_LOCAL_API = 'http://127.0.0.1:8040';
const LI_REMOTE_API = 'https://li2567123.pythonanywhere.com';
const LI_FORCE_REMOTE = false;

/* 运行主机：GitHub Pages / 线上域名直接用线上后端；本地开发优先本地后端 */
const LI_IS_LOCAL_HOST = /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/i.test(location.hostname);
let LI_API_BASE = (LI_FORCE_REMOTE || !LI_IS_LOCAL_HOST) ? LI_REMOTE_API : LI_LOCAL_API;

/* 仅本地开发时探测本地后端，不可用时切换到线上备份（只探测一次） */
if (!LI_FORCE_REMOTE && LI_IS_LOCAL_HOST) {
  fetch(LI_LOCAL_API + '/api/health', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (!j || j.code !== 0) LI_API_BASE = LI_REMOTE_API; })
    .catch(function () { LI_API_BASE = LI_REMOTE_API; });
}

/* 本地数据文件名 -> 后端接口路径映射（页面展示数据走 /api/page/<名称>） */
const LI_PAGE_DATA = ['feed', 'feed-follow', 'category', 'detail', 'messages',
  'search', 'shop', 'hot', 'drama', 'user'];

function liMapDataUrl(url) {
  const match = /^data\/([a-z-]+)\.json$/.exec(String(url));
  if (!match) return url;
  const name = match[1];
  if (LI_PAGE_DATA.indexOf(name) > -1) return '/api/page/' + name;
  if (name === 'works' || name === 'goods' || name === 'users') {
    return '/api/' + name + '?size=1000';
  }
  if (name === 'comments') return '/api/comments?work_id=1';
  return url;
}

/**
 * 图片地址归一：统一指向前端本地 img/ 目录（随 GitHub 上传即生效）。
 * 兼容三种来源：
 *   1. img/xxx                      -> img/xxx
 *   2. http(s)://域名/api/img/xxx   -> img/xxx（线上旧后端返回的绝对地址）
 *   3. /api/img/xxx                 -> img/xxx
 * 其他 http 外链与 data: 图片保持原样。
 */
function liNormalizeImg(value) {
  const s = String(value == null ? '' : value);
  if (!s) return s;
  if (s.indexOf('data:') === 0) return s;
  // 头像 svg（线上旧数据的卡通图）统一改用本地真人照片 png
  function localImg(name) {
    const svg = /^(avatar-(?:me|[1-9]\d*))\.svg$/i.exec(name);
    return 'img/' + (svg ? svg[1] + '.png' : name);
  }
  const m = /\/api\/img\/([^/?#]+)$/i.exec(s);
  if (m) return localImg(m[1]);
  if (s.indexOf('img/') === 0) return localImg(s.slice(4));
  if (s.indexOf('http') === 0) return s;
  if (/^[^/]+\.(png|jpe?g|webp|svg|gif)$/i.test(s)) return localImg(s);
  return s;
}

/* 递归归一化数据对象中的图片字段（覆盖线上旧后端的绝对地址） */
const LI_IMG_KEYS = ['avatar', 'cover', 'image', 'thumb', 'img', 'photo', 'portrait'];
function liNormalizeData(obj) {
  if (Array.isArray(obj)) return obj.map(liNormalizeData);
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const k in obj) {
      if (!Object.prototype.hasOwnProperty.call(obj, k)) continue;
      if (LI_IMG_KEYS.indexOf(k) > -1 && typeof obj[k] === 'string') {
        out[k] = liNormalizeImg(obj[k]);
      } else {
        out[k] = liNormalizeData(obj[k]);
      }
    }
    return out;
  }
  return obj;
}

/* liImgUrl 兜底实现：api.js 加载后会覆盖为同逻辑版本（部分页面未引入 api.js） */
if (typeof window !== 'undefined' && typeof window.liImgUrl !== 'function') {
  window.liImgUrl = liNormalizeImg;
}

/**
 * 后端接口请求封装（原生 fetch + 统一响应 { code, message, data }）
 * 默认自动携带登录 token；opts.auth 为 false 时不携带（登录/注册接口）
 * @param {string} path 接口路径（以 / 开头）
 * @param {{method?:string, body?:object, auth?:boolean}} [opts] 请求选项
 * @returns {Promise<{code:number, message:string, data:*}>}
 */
async function liApiRequest(path, opts) {
  const options = opts || {};
  const headers = { 'Accept': 'application/json' };
  if (options.body != null) headers['Content-Type'] = 'application/json';
  const token = localStorage.getItem('li_token_v1') || '';
  if (token && options.auth !== false) {
    headers['Authorization'] = 'Bearer ' + token;
  }

  const fetchOpts = {
    method: options.method || 'GET',
    headers: headers,
    cache: 'no-store',
    body: options.body != null ? JSON.stringify(options.body) : undefined
  };

  let response;
  try {
    response = await fetch(LI_API_BASE + path, fetchOpts);
  } catch (err) {
    /* 本地后端未启动时，自动切换到线上备份重试一次 */
    if (!LI_FORCE_REMOTE && LI_API_BASE === LI_LOCAL_API) {
      LI_API_BASE = LI_REMOTE_API;
      response = await fetch(LI_API_BASE + path, fetchOpts);
    } else {
      throw err;
    }
  }
  const json = await response.json().catch(function () { return null; });
  if (!json || typeof json.code !== 'number') {
    throw new Error('后端接口响应异常：' + path);
  }
  /* 统一归一化返回数据中的图片路径，兼容线上旧后端的绝对地址 */
  if (json.data != null) json.data = liNormalizeData(json.data);
  return json;
}

/**
 * 页面数据请求（页面脚本统一入口）
 * @param {string} url 数据地址（data/*.json 形式，自动映射为后端接口）
 * @returns {Promise<*>} 响应中的 data 字段
 */
async function liFetchJSON(url) {
  const json = await liApiRequest(liMapDataUrl(url));
  if (json.code === 401 && window.liApi) {
    liApi.handle401(json);
  }
  if (json.code !== 0) {
    throw new Error(json.message || ('接口返回错误 code=' + json.code));
  }
  return liNormalizeData(json.data);
}

/** 轻提示 */
let liToastTimer = null;

function liToast(message) {
  let el = document.querySelector('.li_toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'li_toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('li_toast--show');
  clearTimeout(liToastTimer);
  liToastTimer = setTimeout(function () {
    el.classList.remove('li_toast--show');
  }, 1600);
}

/** 数字格式化：12000 -> 1.2万 */
function liFmtNum(num) {
  const n = Number(num) || 0;
  if (n >= 10000) {
    return (n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
  }
  return String(n);
}

/**
 * 从 URL 读取查询参数（用于 ?id= 详情页跳转传参）
 * @param {string} key 参数名
 * @param {string} [def] 默认值
 */
function liQuery(key, def) {
  const params = new URLSearchParams(window.location.search);
  return params.get(key) != null ? params.get(key) : (def || '');
}

/**
 * 内容卡片点击事件委托：让 [data-go] 元素可点击进入对应详情页
 * 支持 data-go="detail|goods|drama" 与 data-id="<作品/商品 id>"
 * 用法：liBindGo(container) —— 对容器内（含动态渲染）的所有卡片生效
 */
function liBindGo(container) {
  const root = container || document;
  /* 幂等：同一容器只绑定一次委托，避免 tab 切换重复绑定 */
  if (root.dataset.goBound === '1') return;
  root.dataset.goBound = '1';
  root.addEventListener('click', function (event) {
    const el = event.target.closest('[data-go]');
    if (!el) return;
    const go = el.dataset.go;
    const id = el.dataset.id || '';
    let page = 'detail.html';
    if (go === 'goods') page = 'goods.html';
    else if (go === 'drama') page = 'drama.html';
    else if (go === 'profile') page = 'profile.html';
    else if (go === 'chat') page = 'chat.html';
    else if (go === 'notice') page = 'notice.html?type=' + encodeURIComponent(id);
    location.href = (go === 'notice'
      ? page
      : page + (id ? '?id=' + encodeURIComponent(id) : ''));
  });
  /* 可点击卡片显示手型光标（动态渲染的元素在调用处即时设置） */
  root.querySelectorAll('[data-go]').forEach(function (el) {
    el.style.cursor = 'pointer';
  });
}

/** 列表为空时的占位内容 */
/**
 * 加载失败提示：把接口错误翻译成用户能看懂的具体原因
 * （登录过期 / 账号无权 / 网络异常 / 后端返回的原始信息）
 */
function liLoadErrMsg(err) {
  const msg = err && err.message ? String(err.message) : '';
  if (/请先登录/.test(msg)) return '登录已过期或未登录，请重新登录';
  if (/无权访问|权限/.test(msg)) return '当前账号无权访问该内容，请使用普通用户账号登录';
  if (/Failed to fetch|NetworkError|网络/i.test(msg)) return '网络异常：后端服务未响应，请检查后端是否启动';
  return '数据加载失败：' + (msg || '未知错误');
}

function liEmptyHTML(text) {
  return (
    '<div class="li_empty">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<rect x="3" y="5" width="18" height="14" rx="2"/>' +
    '<path d="M3 9h18M8 13h8"/>' +
    '</svg>' +
    '<p>' + text + '</p>' +
    '</div>'
  );
}

/** 回到顶部按钮（滚动超过一屏时出现） */
function liInitBackTop() {
  const app = document.querySelector('.li_app') || document.body;
  const btn = document.createElement('button');
  btn.className = 'li_fab';
  btn.type = 'button';
  btn.setAttribute('aria-label', '回到顶部');
  btn.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M12 19V6M6 12l6-6 6 6"/>' +
    '</svg>';
  app.appendChild(btn);

  window.addEventListener('scroll', function () {
    if (window.scrollY > 400) {
      btn.classList.add('li_fab--show');
    } else {
      btn.classList.remove('li_fab--show');
    }
  });

  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/**
 * 侧边栏抽屉：点击左上角三条横线打开
 * 自动注入抽屉结构与遮罩，支持点击遮罩、关闭按钮、Esc 关闭
 */
function liInitDrawer() {
  const triggers = document.querySelectorAll('.li_menu');
  if (!triggers.length) return;

  const icons = {
    index: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>',
    follow: '<path d="M20.8 8.6c0 5.3-8.8 11-8.8 11S3.2 13.9 3.2 8.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.8 1.6Z"/>',
    category: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    shop: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
    hot: '<path d="M12 3c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1.5-1-2.5-1-2.5S17 11 17 14a5 5 0 0 1-10 0c0-5 5-7 5-11Z"/>',
    drama: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="m10 10 4 2-4 2Z"/>',
    message: '<path d="M12 4c-4.7 0-8.5 3.1-8.5 7s3.8 7 8.5 7c.8 0 1.6-.1 2.3-.3L18 20l-.7-3.4c1.9-1.3 3.2-3.3 3.2-5.6 0-3.9-3.8-7-8.5-7Z"/>',
    profile: '<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/>',
    setting: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.2 3H9.8l-.4 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12"/>',
    admin: '<rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/>'
  };

  const nav = [
    ['index.html', '发现', 'index'],
    ['follow.html', '关注', 'follow'],
    ['category.html', '同城', 'category'],
    ['shop.html', '商城', 'shop'],
    ['hot.html', '热门', 'hot'],
    ['drama.html', '短剧', 'drama'],
    ['message.html', '消息', 'message'],
    ['profile.html', '我的', 'profile'],
    ['setting.html', '设置', 'setting'],
    ['admin.html', '后台管理', 'admin']
  ];

  const current = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

  /* 已登录时侧边栏显示当前账号 */
  const loginUser = window.liAuth && window.liAuth.user ? window.liAuth.user() : null;
  const drawerName = loginUser ? loginUser.name : '李汶静';
  // 图片统一走前端本地 img/ 目录（随 GitHub 上传即生效）
  const drawerAvatar = (window.liImgUrl
    ? liImgUrl((loginUser && loginUser.avatar) || 'img/avatar-me.png')
    : 'img/avatar-me.png');
  const drawerSub = loginUser ? '手机号：' + loginUser.phone : '快手号：liwenjing_11030';

  const mask = document.createElement('div');
  mask.className = 'li_drawer_mask';

  const drawer = document.createElement('aside');
  drawer.className = 'li_drawer';
  drawer.setAttribute('aria-label', '侧边栏菜单');
  drawer.innerHTML =
    '<div class="li_drawer_user">' +
      '<img src="' + drawerAvatar + '" alt="' + drawerName + '">' +
      '<div>' +
        '<p class="li_drawer_name">' + drawerName + '</p>' +
        '<p class="li_drawer_id">' + drawerSub + '</p>' +
      '</div>' +
      '<button class="li_drawer_close" type="button" aria-label="关闭侧边栏">×</button>' +
    '</div>' +
    '<nav class="li_drawer_nav">' +
      nav.map(function (item) {
        const active = item[0].toLowerCase() === current ? ' li_drawer_item--active' : '';
        return '<a class="li_drawer_item' + active + '" href="' + item[0] + '">' +
          '<span class="li_drawer_ico"><svg viewBox="0 0 24 24" aria-hidden="true">' + icons[item[2]] + '</svg></span>' +
          item[1] +
        '</a>';
      }).join('') +
    '</nav>' +
    '<p class="li_drawer_footer">快手仿写项目 v1.0.0 · 24001011030 李汶静</p>';

  document.body.appendChild(mask);
  document.body.appendChild(drawer);

  function openDrawer() {
    mask.classList.add('li_drawer_mask--open');
    drawer.classList.add('li_drawer--open');
    document.body.classList.add('li_lock');
  }

  function closeDrawer() {
    mask.classList.remove('li_drawer_mask--open');
    drawer.classList.remove('li_drawer--open');
    document.body.classList.remove('li_lock');
  }

  triggers.forEach(function (trigger) {
    trigger.addEventListener('click', function (event) {
      event.preventDefault();
      openDrawer();
    });
  });

  mask.addEventListener('click', closeDrawer);
  drawer.querySelector('.li_drawer_close').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeDrawer();
  });
}

/**
 * 详情页返回按钮智能返回：
 * 有来源页则 history.back()，否则回首页。
 * 作用于 [data-back] 或 .li_detail_top a / .li_goods_top a / .li_goods_back 等返回按钮。
 */
function liInitBackButtons() {
  const selectors = '.li_detail_top a[aria-label="返回"], [data-back], .li_goods_back, .li_drama_top a';
  document.querySelectorAll(selectors).forEach(function (el) {
    /* 已在 detail.js 自定义返回的跳过 */
    if (el.dataset.backBound === '1') return;
    el.dataset.backBound = '1';
    el.addEventListener('click', function (e) {
      e.preventDefault();
      if (document.referrer && document.referrer.indexOf(location.origin) >= 0
          && document.referrer.indexOf(location.pathname) < 0) {
        history.back();
      } else {
        location.href = 'index.html';
      }
    });
  });
}

/**
 * 底部加号按钮：全站统一跳转发布页（摄像头 + 拍照存草稿）
 */
function liInitPublishButton() {
  document.querySelectorAll('.li_publish_btn').forEach(function (btn) {
    if (btn.dataset.pubBound === '1') return;
    btn.dataset.pubBound = '1';
    btn.style.cursor = 'pointer';
    btn.addEventListener('click', function () {
      location.href = 'publish.html';
    });
  });
}

/**
 * 底部导航 SVG 图标：按文字（首页/精选/消息/我）注入内联图标，图标在上文字在下。
 * 7 个带底栏的页面统一由 common.js 注入，避免重复维护；图标用 currentColor，
 * 选中项变红时图标同步变红，符合快手客户端风格。
 */
function liInitTabbarIcons() {
  const paths = {
    '首页': '<path d="M3 10.6 12 3l9 7.6"/><path d="M5.4 9.4V20h13.2V9.4"/><path d="M9.6 20v-6.2h4.8V20"/>',
    '精选': '<path d="M12 3.2l2.6 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17l-5.3 3 1.1-6.1-4.5-4.3 6.1-.8Z"/>',
    '消息': '<path d="M12 4c-4.7 0-8.5 3.1-8.5 7s3.8 7 8.5 7c.8 0 1.6-.1 2.3-.3L18 20l-.7-3.4c1.9-1.3 3.2-3.3 3.2-5.6 0-3.9-3.8-7-8.5-7Z"/>',
    '我': '<circle cx="12" cy="8" r="3.8"/><path d="M4.6 20c0-4 3.4-6.8 7.4-6.8s7.4 2.8 7.4 6.8"/>'
  };
  document.querySelectorAll('.li_tabbar_item').forEach(function (item) {
    if (item.dataset.icoBound === '1') return;
    const text = (item.textContent || '').trim();
    const path = paths[text];
    if (!path) return;
    item.dataset.icoBound = '1';
    item.innerHTML = '<svg class="li_tabbar_ico" viewBox="0 0 24 24" aria-hidden="true">' +
      path + '</svg><span>' + text + '</span>';
  });
}

document.addEventListener('DOMContentLoaded', function () {
  liInitBackTop();
  liInitDrawer();
  liInitBackButtons();
  liInitPublishButton();
  liInitTabbarIcons();
});
