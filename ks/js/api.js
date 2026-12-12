/* ============================================================
   项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
   作者：24001011030 李汶静
   时间：2026-12-07
   文件：js/api.js  统一数据接口层（调用独立部署的 Flask 后端）
   说明：
     1. 所有数据通过后端 HTTP 接口获取，后端统一返回 { code, message, data }，
        code=0 表示成功；数据库存于后端 SQLite，前端不再保存任何数据文件；
     2. 登录成功后由后端签发 token（Base64 JSON，7 天有效），保存在
        localStorage 的 li_token_v1，后台增删改接口自动携带该 token；
     3. 密码哈希（SHA-256）在后端完成，前端不参与密码加密。
============================================================ */

const LI_TOKEN_KEY = 'li_token_v1';

function liB64Encode(obj) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
}

function liB64Decode(str) {
  return JSON.parse(decodeURIComponent(escape(atob(str))));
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
      const payload = liB64Decode(token);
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

  /** 退出登录 */
  logout: function () {
    this.clear();
    location.replace('login.html');
  },

  /** 页面守卫：未登录跳转登录页，并记录回跳地址 */
  require: function (page) {
    if (this.user()) return true;
    const target = page || ((location.pathname.split('/').pop() || 'index.html') + location.search);
    location.replace('login.html?redirect=' + encodeURIComponent(target));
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
      location.replace('login.html?redirect=' + encodeURIComponent(page + location.search));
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

  /** POST 登录：成功后保存后端签发的 token */
  async login(phone, pwd) {
    const result = await liApiRequest('/api/login', {
      method: 'POST',
      auth: false,
      body: { phone: phone, pwd: pwd }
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

  /** 后台鉴权：未登录时跳转登录页 */
  adminAuth: function () {
    const user = liAuth.user();
    if (user) return user;
    const page = location.pathname.split('/').pop() || 'admin.html';
    location.replace('login.html?redirect=' + encodeURIComponent(page));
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
  }
};

window.liApi = liApi;
window.liAuth = liAuth;
window.liImgUrl = liImgUrl;
