const liIcons = {
  menu: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg>',
  home: '<svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>',
  grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M20.8 8.6c0 5.3-8.8 11-8.8 11S3.2 13.9 3.2 8.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.8 1.6Z"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24"><path d="M6 4h12v17l-6-4-6 4z"/></svg>',
  comment: '<svg viewBox="0 0 24 24"><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8 8 0 0 1-3.5-.8L4 20l1.2-3.8A7.2 7.2 0 0 1 4 11.5 7.5 7.5 0 0 1 12 4a7.5 7.5 0 0 1 8 7.5Z"/></svg>'
};

const liData = {};
const liToast = (message) => {
  let node = document.querySelector('.li-toast');
  if (!node) {
    node = document.createElement('div');
    node.className = 'li-toast';
    document.body.append(node);
  }
  node.textContent = message;
  node.classList.add('li-show');
  clearTimeout(liToast.timer);
  liToast.timer = setTimeout(() => node.classList.remove('li-show'), 1900);
};

async function liFetch(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`请求失败：${path}`);
  return response.json();
}

function liNav() {
  const active = document.body.dataset.page;
  const navItems = [['index.html','首页','home','home'],['category.html','发现','grid','category'],['message.html','消息','comment','message'],['setting.html','我的','user','setting']];
  return `<nav class="li-bottomnav">${navItems.map(([href,label,icon,page]) => `<a class="${active===page?'li-active':''}" href="${href}">${liIcons[icon]}<span>${label}</span></a>`).join('')}</nav>
  <aside class="li-drawer" aria-hidden="true"><div class="li-drawer-head"><strong>快手 · 发现更多</strong><button class="li-plain-btn" data-drawer-close aria-label="关闭菜单">×</button></div><a href="index.html">首页推荐</a><a href="category.html">分类栏目</a><a href="profile.html">创作者主页</a><a href="setting.html">个人设置</a><a href="message.html">消息中心</a><a href="admin.html">内容管理</a></aside>
  <div class="li-overlay" data-overlay><section class="li-modal" role="dialog" aria-modal="true"><div class="li-modal-head"><h2 data-modal-title>提示</h2><button class="li-plain-btn" data-modal-close aria-label="关闭">×</button></div><p data-modal-copy></p><div class="li-form-actions"><button class="li-button li-button-secondary" data-modal-close>知道了</button><button class="li-button" data-modal-confirm>确认</button></div></section></div>`;
}

function liCard(work) {
  return `<article class="li-work" data-work="${work.id}"><a class="li-cover" href="detail.html?id=${work.id}" style="background:${work.tone}"><img src="${work.cover}" alt="${work.title}"><span class="li-cover-copy">${work.title}</span><span class="li-duration">${work.time}</span></a><div class="li-work-body"><div class="li-author"><img src="${work.avatar}" alt=""><div class="li-author-text"><div class="li-author-name">${work.author}</div><div class="li-author-handle">${work.handle}</div></div><button class="li-follow" data-follow>关注</button></div><div class="li-work-title">${work.title}</div><div class="li-work-meta"><span>${work.location}</span><div class="li-work-actions"><button class="li-action" data-like aria-label="点赞">${liIcons.heart}<span>${liFormat(work.likes)}</span></button><button class="li-action" data-save aria-label="收藏">${liIcons.bookmark}</button><a class="li-action" href="detail.html?id=${work.id}" aria-label="评论">${liIcons.comment}<span>${work.comments}</span></a></div></div></div></article>`;
}

function liFormat(value) {
  return value >= 10000 ? `${(value / 10000).toFixed(value >= 100000 ? 0 : 1)}万` : value.toLocaleString('zh-CN');
}

function liRenderWorks(list, target = '[data-works]') {
  const container = document.querySelector(target);
  if (container) container.innerHTML = list.map(liCard).join('');
}

function liHeading(kicker, title, subtitle, action = '') {
  return `<div class="li-heading"><div><div class="li-eyebrow">${kicker}</div><h1>${title}</h1><p>${subtitle}</p></div>${action}</div>`;
}

async function liInitHome() {
  liData.works = await liFetch('data/works.json');
  liRenderWorks(liData.works.slice(0, 3));
  const button = document.querySelector('[data-load-more]');
  button?.addEventListener('click', () => {
    const container = document.querySelector('[data-works]');
    const current = container.querySelectorAll('.li-work').length;
    const next = liData.works.slice(current, current + 3);
    if (!next.length) {
      button.textContent = '已经看到最后啦';
      button.disabled = true;
      return;
    }
    container.insertAdjacentHTML('beforeend', next.map(liCard).join(''));
  });
}

async function liInitCategory() {
  const [works, categories] = await Promise.all([liFetch('data/works.json'), liFetch('data/categories.json')]);
  liData.works = works;
  const tabs = document.querySelector('[data-tabs]');
  const names = ['全部', ...Object.keys(categories)];
  tabs.innerHTML = names.map((name, index) => `<button class="li-tab ${index===0?'li-selected':''}" data-category="${name}">${name}</button>`).join('');
  liRenderWorks(works);
  tabs.addEventListener('click', event => {
    const button = event.target.closest('[data-category]');
    if (!button) return;
    tabs.querySelectorAll('.li-tab').forEach(tab => tab.classList.toggle('li-selected', tab === button));
    const filtered = button.dataset.category === '全部' ? works : works.filter(work => work.category === button.dataset.category);
    liRenderWorks(filtered);
  });
}

async function liInitDetail() {
  const works = await liFetch('data/works.json');
  const details = await liFetch('data/details.json');
  const comments = await liFetch('data/comments.json');
  const work = works.find(item => item.id === new URLSearchParams(location.search).get('id')) || works[0];
  document.querySelector('[data-detail]').innerHTML = `<div class="li-detail-layout"><div><div class="li-video-stage"><img src="${work.cover}" alt="${work.title}"><button class="li-play" aria-label="播放">▶</button></div><div class="li-detail-copy"><div class="li-eyebrow">${work.category} · ${work.location}</div><h1>${work.title}</h1><p>${details[work.id]?.description || '记录生活中的真实瞬间。'}</p><div class="li-author"><img src="${work.avatar}" alt=""><div class="li-author-text"><div class="li-author-name">${work.author}</div><div class="li-author-handle">${work.handle}</div></div><button class="li-follow" data-follow>关注</button></div><div class="li-work-actions" style="margin-top:16px"><button class="li-action" data-like>${liIcons.heart}<span>${liFormat(work.likes)}</span></button><button class="li-action" data-save>${liIcons.bookmark}<span>收藏</span></button><span class="li-pill">${work.comments} 条评论</span></div></div></div><aside class="li-detail-side"><h3>大家在聊 <span class="li-eyebrow">${comments.length} 条精选</span></h3>${comments.map(comment => `<div class="li-comment"><img src="${comment.avatar}" alt=""><div><p><strong>${comment.name}</strong> ${comment.text}</p><small>${comment.time}</small></div></div>`).join('')}<button class="li-button" data-open-modal style="width:100%;margin-top:12px">写条评论</button></aside></div>`;
  document.querySelector('.li-play')?.addEventListener('click', event => {
    event.currentTarget.textContent = event.currentTarget.textContent === '▶' ? 'Ⅱ' : '▶';
    liToast('演示播放状态已切换');
  });
}

async function liInitProfile() {
  const user = await liFetch('data/user.json');
  document.querySelector('[data-profile]').innerHTML = `<div class="li-profile-cover"><img src="images/profile-landscape.svg" alt="山林与远处的湖"></div><div class="li-profile-panel"><img class="li-avatar" src="${user.avatar}" alt="${user.name}"><div class="li-profile-info"><h1>${user.name}</h1><p>${user.handle} · ${user.city}</p><p>${user.bio.replace('\n',' ')}</p></div><div class="li-stats"><div class="li-stat"><strong>${user.following}</strong><span>关注</span></div><div class="li-stat"><strong>${liFormat(user.followers)}</strong><span>粉丝</span></div><div class="li-stat"><strong>${liFormat(user.likes)}</strong><span>获赞</span></div></div><button class="li-button" data-open-modal>＋ 关注</button></div>`;
  const works = await liFetch('data/works.json');
  liRenderWorks(works.slice(0, 3));
}

async function liInitSearch() {
  const works = await liFetch('data/works.json');
  const form = document.querySelector('[data-search-form]');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const query = form.querySelector('input').value.trim().toLowerCase();
    const results = works.filter(work => `${work.title}${work.author}${work.category}`.toLowerCase().includes(query));
    liRenderWorks(results);
    document.querySelector('[data-result-count]').textContent = query ? `找到 ${results.length} 条相关作品` : '为你推荐';
  });
  liRenderWorks(works.slice(0, 3));
}

async function liInitSettings() {
  const user = await liFetch('data/user.json');
  const form = document.querySelector('[data-settings-form]');
  form.elements.displayName.value = user.name;
  form.elements.phone.value = user.phone;
  form.elements.bio.value = user.bio;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const name = form.elements.displayName.value.trim();
    const phone = form.elements.phone.value.trim();
    const bio = form.elements.bio.value.trim();
    const error = document.querySelector('[data-form-error]');
    if (!name) error.textContent = '请填写昵称。';
    else if (!/^1\d{10}$/.test(phone) && !/^1\d{2}\*{4}\d{4}$/.test(phone)) error.textContent = '请输入有效的 11 位手机号。';
    else if (bio.length > 60) error.textContent = '个人简介不能超过 60 个字。';
    else {
      error.textContent = '';
      liToast('资料已保存到本次页面会话');
    }
  });
}

function liInitMessages() {
  const messages = [{name:'山野食记',text:'回复了你的评论：下次来杭州一起去江边走走！',time:'今天 14:28',avatar:'images/avatar-wild.svg'},{name:'快手小助手',text:'你关注的创作者发布了新作品。',time:'今天 11:06',avatar:'images/avatar-amu.svg'},{name:'小满去旅行',text:'赞了你的作品《雨后的街道》。',time:'昨天 20:15',avatar:'images/avatar-travel.svg'},{name:'豆包同学',text:'给你发来一条私信：这只小狗也太可爱了。',time:'昨天 18:42',avatar:'images/avatar-pet.svg'}];
  document.querySelector('[data-messages]').innerHTML = messages.map(message => `<article class="li-message"><img src="${message.avatar}" alt=""><div><h3>${message.name}</h3><p>${message.text}</p></div><time>${message.time}</time></article>`).join('');
}

async function liInitAdmin() {
  const works = await liFetch('data/works.json');
  const host = document.querySelector('[data-admin-works]');
  host.innerHTML = works.map(work => `<div class="li-admin-row" data-admin-row><strong>${work.title}</strong><span>${work.author}</span><span>${work.category} · ${liFormat(work.likes)} 赞</span><button data-delete>下架</button></div>`).join('');
  host.addEventListener('click', event => {
    if (!event.target.matches('[data-delete]')) return;
    const row = event.target.closest('[data-admin-row]');
    document.querySelector('[data-modal-title]').textContent = '确认下架作品？';
    document.querySelector('[data-modal-copy]').textContent = `将从当前管理列表移除「${row.querySelector('strong').textContent}」。`;
    document.querySelector('[data-overlay]').classList.add('li-open');
    const confirm = document.querySelector('[data-modal-confirm]');
    confirm.onclick = () => { row.remove(); document.querySelector('[data-overlay]').classList.remove('li-open'); liToast('作品已从列表下架'); };
  });
}

function liInitInteractions() {
  document.body.addEventListener('click', event => {
    const like = event.target.closest('[data-like]');
    const save = event.target.closest('[data-save]');
    const follow = event.target.closest('[data-follow]');
    if (like) {
      like.classList.toggle('li-liked');
      const count = like.querySelector('span');
      if (count) {
        if (!like.dataset.count) like.dataset.count = count.textContent;
        count.textContent = like.classList.contains('li-liked') ? '已赞' : like.dataset.count;
      }
    }
    if (save) {
      save.classList.toggle('li-saved');
      liToast(save.classList.contains('li-saved') ? '已收藏' : '已取消收藏');
    }
    if (follow) {
      follow.classList.toggle('li-selected');
      follow.textContent = follow.classList.contains('li-selected') ? '已关注' : '关注';
      liToast(follow.textContent === '已关注' ? '关注成功' : '已取消关注');
    }
    if (event.target.closest('[data-open-modal]')) {
      document.querySelector('[data-modal-title]').textContent = '发送一条友善的评论';
      document.querySelector('[data-modal-copy]').innerHTML = '<textarea class="li-textarea" placeholder="写下你的想法..." maxlength="120"></textarea>';
      document.querySelector('[data-modal-confirm]').onclick = () => {
        const text = document.querySelector('[data-modal-copy] textarea').value.trim();
        if (!text) return liToast('评论内容不能为空');
        document.querySelector('[data-overlay]').classList.remove('li-open');
        liToast('评论已提交');
      };
      document.querySelector('[data-overlay]').classList.add('li-open');
    }
  });
  document.querySelectorAll('[data-modal-close]').forEach(button => button.addEventListener('click', () => document.querySelector('[data-overlay]').classList.remove('li-open')));
  document.querySelector('[data-overlay]')?.addEventListener('click', event => { if (event.target.matches('[data-overlay]')) event.currentTarget.classList.remove('li-open'); });
  const drawer = document.querySelector('.li-drawer');
  document.querySelector('[data-drawer-open]')?.addEventListener('click', () => { drawer.classList.add('li-open'); drawer.setAttribute('aria-hidden','false'); });
  document.querySelector('[data-drawer-close]')?.addEventListener('click', () => { drawer.classList.remove('li-open'); drawer.setAttribute('aria-hidden','true'); });
}

async function liStart() {
  const root = document.querySelector('[data-app]');
  root.insertAdjacentHTML('beforeend', liNav());
  const init = {
    home: liInitHome,
    category: liInitCategory,
    detail: liInitDetail,
    profile: liInitProfile,
    setting: liInitSettings,
    search: liInitSearch,
    message: liInitMessages,
    admin: liInitAdmin
  }[document.body.dataset.page];
  try {
    await init?.();
  } catch (error) {
    console.error(error);
    const container = document.querySelector('[data-works], [data-detail], [data-profile], [data-messages], [data-admin-works]');
    if (container) container.innerHTML = '<div class="li-empty">本地数据读取失败，请通过本地 HTTP 服务打开项目。</div>';
  }
  liInitInteractions();
}

document.addEventListener('DOMContentLoaded', liStart);