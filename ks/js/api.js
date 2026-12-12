/* ============================================================
   项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
   作者：24001011030 李汶静
   时间：2026-12-12
   文件：js/api.js  统一数据接口层（调用独立部署的 Flask 后端）
   说明：
     1. 所有数据通过后端 HTTP 接口获取，后端统一返回 { code, message, data }，
        code=0 表示成功；数据库存于后端 SQLite，前端不再保存任何数据文件；
     2. 登录成功后由后端签发 HMAC 签名 token（7 天有效），保存在
        localStorage 的 li_token_v1，受保护接口自动携带该 token；
     3. 密码哈希（SHA-256）在后端完成，登录注册均需一次性图形验证码。
============================================================ */

const LI_TOKEN_KEY = 'li_token_v1';

function liB64Decode(str) {
  const normalized = String(str).replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
  return JSON.parse(decodeURIComponent(escape(atob(padded))));
}

/* ==========================================================
   一、登录态（后端签发 token 的保存、解析、校验、清除）
=========================================================== */
const liAuth = {
  /** 读取 token 字符串 */
  token: function () {
    return localStorage.getItem(LI_TOKEN_KEY) || '';
  },

  /** 解析当前登录用户，过期则自动清除 */
  user: function () {
    const token = this.token();
    if (!token) return null;
    try {
      const parts = token.split('.');
      if (parts.length !== 2) {
        this.clear();
        return null;
      }
      const payload = liB64Decode(parts[0]);
      if (!payload.exp || payload.exp < Date.now()) {
        this.clear();
        return null;
      }
      return payload;
    } catch (err) {
      this.clear();
      return null;
    }
  },

  /** 登录成功后保存后端签发的 token（7 天有效） */
  save: function (token) {
    localStorage.setItem(LI_TOKEN_KEY, String(token || ''));
  },

  /** 清除登录态 */
  clear: function () {
    localStorage.removeItem(LI_TOKEN_KEY);
  },

  /** 退出登录：管理员回后台入口，普通用户回前台登录页 */
  logout: function () {
    const user = this.user();
    const isAdmin = user && user.role === 'admin';
    this.clear();
    location.replace(isAdmin ? 'login.html?redirect=admin.html&source=admin' : 'login.html');
  },

  /** 页面守卫：校验有效期与角色，并记录登录后的回跳地址 */
  require: function (page, role) {
    const expectedRole = role || 'user';
    const user = this.user();
    if (user && user.role === expectedRole) return true;
    if (user) this.clear();
    const target = page || ((location.pathname.split('/').pop() || 'index.html') + location.search);
    const source = expectedRole === 'admin' ? '&source=admin' : '';
    location.replace('login.html?redirect=' + encodeURIComponent(target) + source);
    return false;
  }
};

/**
 * 图片地址转换：数据库中的 img/xx 相对路径转为后端图片接口地址
 * （后端接口返回的列表数据已带绝对地址，此处用于 token 载荷等场景）
 */
function liImgUrl(value) {
  const str = String(value || '');
  if (!str) return '';
  if (str.indexOf('http') === 0) return str;
  if (str.indexOf('img/') === 0) return LI_API_BASE + '/api/' + str;
  return str;
}

/* ==========================================================
   二、接口方法（路径与后端 app.py 一一对应）
=========================================================== */
const liApi = {
  /** 统一成功响应 */
  ok: function (data) {
    return { code: 0, message: 'ok', data: data };
  },

  /** 统一失败响应 */
  fail: function (code, message) {
    return { code: code, message: message, data: null };
  },

  /** 登录失效统一处理：清除 token 并跳转登录页 */
  handle401: function (result) {
    if (result && result.code === 401) {
      liAuth.clear();
      const page = location.pathname.split('/').pop() || 'index.html';
      const source = page === 'admin.html' ? '&source=admin' : '';
      location.replace('login.html?redirect=' + encodeURIComponent(page + location.search) + source);
      return true;
    }
    return false;
  },

  /** GET 列表（后端分页与关键词搜索） */
  async list(res, options) {
    const opts = options || {};
    const params = [];
    if (opts.page) params.push('page=' + encodeURIComponent(opts.page));
    if (opts.size) params.push('size=' + encodeURIComponent(opts.size));
    if (opts.kw) params.push('kw=' + encodeURIComponent(opts.kw));
    const result = await liApiRequest('/api/' + res + (params.length ? '?' + params.join('&') : ''));
    this.handle401(result);
    return result;
  },

  /** GET 详情（按 id） */
  async detail(res, id) {
    const result = await liApiRequest('/api/' + res + '/' + id);
    this.handle401(result);
    return result;
  },

  /** GET 搜索（关键词） */
  async search(res, kw, options) {
    return this.list(res, Object.assign({}, options, { kw: kw }));
  },

  /** GET 一次性图形验证码 */
  async captcha() {
    return liApiRequest('/api/captcha', { auth: false });
  },

  /** POST 登录：区分前台用户入口与后台管理员入口 */
  async login(phone, pwd, options) {
    const opts = options || {};
    const result = await liApiRequest('/api/login', {
      method: 'POST',
      auth: false,
      body: {
        phone: phone,
        pwd: pwd,
        source: opts.source || 'user',
        captchaId: opts.captchaId || '',
        captcha: opts.captcha || ''
      }
    });
    if (result.code === 0 && result.data && result.data.token) {
      liAuth.save(result.data.token);
    }
    return result;
  },

  /** POST 注册 */
  async register(payload) {
    return liApiRequest('/api/register', {
      method: 'POST',
      auth: false,
      body: payload
    });
  },

  /** 后台鉴权：仅管理员角色可进入 */
  adminAuth: function () {
    const user = liAuth.user();
    if (user && user.role === 'admin') return user;
    if (user) liAuth.clear();
    location.replace('login.html?redirect=admin.html&source=admin');
    return null;
  },

  /** 后台列表（需登录） */
  async adminList(res, options) {
    return this.list(res, options);
  },

  /** 后台新增 / 编辑（需登录）：有 id 走 PUT，无 id 走 POST */
  async adminSave(res, item) {
    const data = Object.assign({}, item);
    const editing = data.id != null && data.id !== '';
    const path = editing ? '/api/admin/' + res + '/' + data.id : '/api/admin/' + res;
    const result = await liApiRequest(path, {
      method: editing ? 'PUT' : 'POST',
      body: data
    });
    this.handle401(result);
    return result;
  },

  /** 后台删除（需登录） */
  async adminDelete(res, id) {
    const result = await liApiRequest('/api/admin/' + res + '/' + id, { method: 'DELETE' });
    this.handle401(result);
    return result;
  },

  /** GET 仪表盘统计（需登录，后端实时计算） */
  async adminStats() {
    const result = await liApiRequest('/api/admin/stats');
    this.handle401(result);
    return result;
  },

  /** 还原演示数据（后端重建数据库并导入初始测试数据） */
  async resetDemo() {
    const result = await liApiRequest('/api/admin/reset', { method: 'POST' });
    this.handle401(result);
    return result;
  },

  /* ==========================================================
     全栈互动接口（点赞 / 收藏 / 关注 / 评论）
  ============================================================ */

  /** 统一内容详情：数字 id 从作品表合成，v1001 用页面详情 */
  async detailById(target) {
    const result = await liApiRequest('/api/detail/' + encodeURIComponent(target));
    return result;
  },

  /** 写入互动状态：kind=like/favorite/follow，value=true/false */
  async interact(kind, target, value) {
    const result = await liApiRequest('/api/interact', {
      method: 'POST',
      body: { kind: kind, target: String(target), value: !!value }
    });
    this.handle401(result);
    return result;
  },

  /** 读取当前登录用户对某目标的互动状态 */
  async interactions(target) {
    const result = await liApiRequest('/api/interactions/' + encodeURIComponent(target));
    this.handle401(result);
    return result;
  },

  /** 发表评论（用户身份由后端 token 确定） */
  async addComment(workId, text, name) {
    const result = await liApiRequest('/api/comments', {
      method: 'POST',
      body: { work_id: workId, text: text, name: name || '我' }
    });
    this.handle401(result);
    return result;
  }
};

window.liApi = liApi;
window.liAuth = liAuth;
window.liImgUrl = liImgUrl;
