/* ============================================================
   项目：快手 APP 页面仿写（高级网页设计 I 期末题）
   作者：24001011030 李汶静
   文件：js/common.js  公共工具（fetch 封装 / 提示 / 数字格式化 / 回到顶部）
============================================================ */

/**
 * 请求本地 mock 数据（原生 fetch）
 * 说明：通过 http 服务器访问时使用 fetch；
 *       直接双击以 file:// 打开时浏览器会拦截 fetch，此时自动回退到 data/fallback.js 中的备份数据。
 * @param {string} url 数据文件路径
 * @returns {Promise<*>} JSON 数据
 */
async function liFetchJSON(url) {
  try {
    const resp = await fetch(url, { cache: 'no-store' });
    if (!resp.ok) {
      throw new Error('数据请求失败：' + url);
    }
    return await resp.json();
  } catch (err) {
    if (window.LI_MOCK && window.LI_MOCK[url]) {
      return JSON.parse(JSON.stringify(window.LI_MOCK[url]));
    }
    throw err;
  }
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

/** 列表为空时的占位内容 */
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
  const drawerAvatar = (loginUser && loginUser.avatar) || 'img/avatar-me.svg';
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

document.addEventListener('DOMContentLoaded', function () {
  liInitBackTop();
  liInitDrawer();
});
