/* ============================================================
   项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
   作者：24001011030 李汶静
   时间：2026-12-06
   文件：js/api.js  统一数据接口层（RESTful 风格 + 统一响应格式）
   说明：
     1. 接口统一返回 { code, message, data }，code=0 表示成功；
     2. 数据源为本地 JSON（路径 C），首次读取后写入 localStorage，
        后台的增删改会持久化到浏览器本地，可随时 resetDemo() 还原；
     3. 登录成功后签发 token（含有效期），后台接口校验 token，
        未登录或过期返回 code=401。
============================================================ */

const LI_TOKEN_KEY = 'li_token_v1';
const LI_STORE_PREFIX = 'li_store_v1_';

/* ==========================================================
   一、登录态（token 的签发、解析、校验、清除）
=========================================================== */
function liB64Encode(obj) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
}

function liB64Decode(str) {
  return JSON.parse(decodeURIComponent(escape(atob(str))));
}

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

  /** 登录成功后保存 token（7 天有效） */
  save: function (user) {
    const payload = {
      uid: user.id,
      name: user.name,
      phone: user.phone,
      role: user.role,
      exp: Date.now() + 7 * 24 * 3600 * 1000
    };
    localStorage.setItem(LI_TOKEN_KEY, liB64Encode(payload));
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

/* ==========================================================
   二、密码哈希（优先 Web Crypto SHA-256，file:// 下回退 FNV-1a）
=========================================================== */
async function liHashPwd(pwd) {
  const text = String(pwd);
  if (window.crypto && window.crypto.subtle && window.TextEncoder) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.prototype.map
        .call(new Uint8Array(buf), function (byte) {
          return byte.toString(16).padStart(2, '0');
        })
        .join('');
    } catch (err) {
      /* 非安全上下文时走下方回退 */
    }
  }
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return 'fnv:' + hash.toString(16);
}

/* ==========================================================
   三、数据源与本地存储
=========================================================== */
const LI_API_RES = {
  works: { url: 'data/works.json', label: '作品' },
  goods: { url: 'data/goods.json', label: '商品' },
  users: { url: 'data/users.json', label: '用户' }
};

function liApiKey(res) {
  return LI_STORE_PREFIX + res;
}

/** 读取实体列表：优先本地存储，其次 JSON 文件 */
async function liApiRead(res) {
  const cfg = LI_API_RES[res];
  if (!cfg) throw new Error('未知数据源：' + res);

  const cached = localStorage.getItem(liApiKey(res));
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (err) {
      localStorage.removeItem(liApiKey(res));
    }
  }

  const json = await liFetchJSON(cfg.url);
  let list = Array.isArray(json) ? json : json.list || [];

  /* 演示账号首次载入时补写密码哈希（明文不落库） */
  if (res === 'users') {
    const demoHash = await liHashPwd('admin123');
    list = list.map(function (item) {
      return item.passwordHash ? item : Object.assign({}, item, { passwordHash: demoHash });
    });
  }

  localStorage.setItem(liApiKey(res), JSON.stringify(list));
  return list;
}

/** 写回实体列表 */
function liApiWrite(res, list) {
  localStorage.setItem(liApiKey(res), JSON.stringify(list));
  return list;
}

/** 关键词过滤（标题/名称/作者/分类/手机号等字段） */
function liApiFilter(list, kw) {
  const key = String(kw || '').trim().toLowerCase();
  if (!key) return list;
  const fields = ['title', 'name', 'author', 'category', 'phone', 'shop', 'brand', 'status'];
  return list.filter(function (item) {
    return fields.some(function (field) {
      return String(item[field] || '').toLowerCase().indexOf(key) > -1;
    });
  });
}

/** 分页计算 */
function liApiPage(list, page, size) {
  const total = list.length;
  const pageSize = Math.max(1, parseInt(size, 10) || 5);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  let current = Math.max(1, parseInt(page, 10) || 1);
  if (current > pages) current = pages;
  const start = (current - 1) * pageSize;
  return {
    total: total,
    page: current,
    size: pageSize,
    pages: pages,
    list: list.slice(start, start + pageSize)
  };
}

/* ==========================================================
   四、接口方法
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

  /** GET 列表（支持分页与关键词） */
  async list(res, options) {
    const opts = options || {};
    const list = await liApiRead(res);
    return this.ok(liApiPage(liApiFilter(list, opts.kw), opts.page, opts.size));
  },

  /** GET 详情（按 id） */
  async detail(res, id) {
    const list = await liApiRead(res);
    const item = list.find(function (row) {
      return String(row.id) === String(id);
    });
    if (!item) return this.fail(404, '数据不存在');
    return this.ok(item);
  },

  /** GET 搜索（关键词 + 分页） */
  async search(res, kw, options) {
    return this.list(res, Object.assign({}, options, { kw: kw }));
  },

  /** POST 登录 */
  async login(phone, pwd) {
    const users = await liApiRead('users');
    const account = String(phone || '').trim();
    const user = users.find(function (row) {
      return row.phone === account;
    });
    if (!user) return this.fail(1001, '手机号未注册');
    if (user.status === '禁用') return this.fail(1002, '账号已被禁用');
    if (user.passwordHash !== (await liHashPwd(pwd))) {
      return this.fail(1003, '密码错误');
    }
    liAuth.save(user);
    return this.ok({
      token: liAuth.token(),
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar
      }
    });
  },

  /** POST 注册 */
  async register(payload) {
    const phone = String(payload.phone || '').trim();
    const name = String(payload.name || '').trim();
    const users = await liApiRead('users');
    if (users.some(function (row) { return row.phone === phone; })) {
      return this.fail(1004, '该手机号已注册');
    }
    const maxId = users.reduce(function (max, row) {
      return Math.max(max, Number(row.id) || 0);
    }, 0);
    const user = {
      id: maxId + 1,
      phone: phone,
      name: name,
      avatar: 'img/avatar-me.svg',
      role: 'user',
      joined: new Date().toISOString().slice(0, 10),
      status: '正常',
      passwordHash: await liHashPwd(payload.pwd)
    };
    users.push(user);
    liApiWrite('users', users);
    return this.ok({ id: user.id, name: user.name, phone: user.phone });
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
    if (!this.adminAuth()) return this.fail(401, '未登录');
    return this.list(res, options);
  },

  /** 后台新增 / 编辑（需登录） */
  async adminSave(res, item) {
    if (!this.adminAuth()) return this.fail(401, '未登录');
    const list = await liApiRead(res);
    const data = Object.assign({}, item);
    delete data.pwd;

    const exists = list.some(function (row) {
      return String(row.id) === String(data.id);
    });

    if (exists) {
      const index = list.findIndex(function (row) {
        return String(row.id) === String(data.id);
      });
      data.id = list[index].id;
      if (res === 'users' && !data.passwordHash) {
        data.passwordHash = list[index].passwordHash;
      }
      list[index] = Object.assign({}, list[index], data);
      liApiWrite(res, list);
      return this.ok(list[index]);
    }

    const maxId = list.reduce(function (max, row) {
      return Math.max(max, Number(row.id) || 0);
    }, 0);
    data.id = maxId + 1;
    if (res === 'users') {
      data.passwordHash = await liHashPwd(item.pwd || '123456');
      data.joined = data.joined || new Date().toISOString().slice(0, 10);
      data.status = data.status || '正常';
      data.role = data.role || 'user';
    }
    list.unshift(data);
    liApiWrite(res, list);
    return this.ok(data);
  },

  /** 后台删除（需登录） */
  async adminDelete(res, id) {
    if (!this.adminAuth()) return this.fail(401, '未登录');
    const list = await liApiRead(res);
    const next = list.filter(function (row) {
      return String(row.id) !== String(id);
    });
    if (next.length === list.length) return this.fail(404, '数据不存在');
    liApiWrite(res, next);
    return this.ok({ id: id });
  },

  /** GET 仪表盘统计（需登录，数据由实体实时计算） */
  async adminStats() {
    if (!this.adminAuth()) return this.fail(401, '未登录');
    const works = await liApiRead('works');
    const goods = await liApiRead('goods');
    const users = await liApiRead('users');

    const catMap = {};
    works.forEach(function (row) {
      const key = row.category || '未分类';
      catMap[key] = (catMap[key] || 0) + 1;
    });
    const worksByCat = Object.keys(catMap)
      .map(function (key) {
        return { name: key, value: catMap[key] };
      })
      .sort(function (a, b) {
        return b.value - a.value;
      });

    const statusMap = {};
    works.forEach(function (row) {
      const key = row.status || '未知';
      statusMap[key] = (statusMap[key] || 0) + 1;
    });
    const statusDist = Object.keys(statusMap).map(function (key) {
      return { name: key, value: statusMap[key] };
    });

    const trend = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const key =
        day.getFullYear() + '-' +
        String(day.getMonth() + 1).padStart(2, '0') + '-' +
        String(day.getDate()).padStart(2, '0');
      const value =
        works.filter(function (row) { return row.date === key; }).length +
        goods.filter(function (row) { return row.date === key; }).length;
      trend.push({ date: day.getMonth() + 1 + '-' + day.getDate(), value: value });
    }

    return this.ok({
      totals: {
        works: works.length,
        goods: goods.length,
        users: users.length,
        online: works.filter(function (row) { return row.status === '在线'; }).length
      },
      worksByCat: worksByCat,
      statusDist: statusDist,
      trend: trend
    });
  },

  /** 还原演示数据（清除本地增删改） */
  async resetDemo() {
    Object.keys(LI_API_RES).forEach(function (res) {
      localStorage.removeItem(liApiKey(res));
    });
    return this.ok({ reset: true });
  }
};

window.liApi = liApi;
window.liAuth = liAuth;
window.liHashPwd = liHashPwd;
