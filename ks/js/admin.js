/* ============================================================
   项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
   作者：24001011030 李汶静
   时间：2026-12-06
   文件：js/admin.js  后台管理（登录鉴权 / 三实体增删改查 / 分页搜索 / 统计图表）
============================================================ */

(function () {
  /* ---------- 登录鉴权：未登录直接跳转登录页 ---------- */
  const me = liApi.adminAuth();
  if (!me) return;

  /* ---------- 实体字段配置 ---------- */
  const LI_FIELDS = {
    works: [
      { key: 'title', label: '标题', type: 'text', required: true, maxlength: 60 },
      { key: 'category', label: '分类', type: 'select', options: ['生活随拍', '美食', '摄影', '时尚', '萌宠', '手工'] },
      { key: 'author', label: '作者', type: 'text', required: true, maxlength: 20 },
      { key: 'cover', label: '封面图路径', type: 'text', value: 'img/u-01.jpg' },
      { key: 'views', label: '播放量（展示值）', type: 'text', value: '0' },
      { key: 'likes', label: '点赞数', type: 'number', min: 0, value: 0 },
      { key: 'status', label: '状态', type: 'select', options: ['在线', '审核中', '下架'] },
      { key: 'date', label: '发布日期', type: 'date' }
    ],
    goods: [
      { key: 'title', label: '商品标题', type: 'text', required: true, maxlength: 60 },
      { key: 'brand', label: '品牌', type: 'text', maxlength: 20 },
      { key: 'shop', label: '店铺', type: 'text', maxlength: 20, value: '长林壹号' },
      { key: 'price', label: '价格（元）', type: 'number', min: 0, step: '0.01', required: true },
      { key: 'stock', label: '库存', type: 'number', min: 0, value: 0 },
      { key: 'status', label: '状态', type: 'select', options: ['上架', '下架'] },
      { key: 'image', label: '主图路径', type: 'text', value: 'img/goods-01.jpg' },
      { key: 'date', label: '上架日期', type: 'date' }
    ],
    users: [
      { key: 'phone', label: '手机号', type: 'tel', required: true, maxlength: 11 },
      { key: 'name', label: '昵称', type: 'text', required: true, maxlength: 12 },
      { key: 'role', label: '角色', type: 'select', options: ['user', 'admin'] },
      { key: 'status', label: '状态', type: 'select', options: ['正常', '禁用'] },
      { key: 'joined', label: '注册日期', type: 'date' },
      { key: 'pwd', label: '密码（新增时填写，留空默认 123456）', type: 'password', onlyCreate: true }
    ]
  };

  const LI_BADGE = {
    在线: 'li_admin_badge--pass',
    审核中: 'li_admin_badge--wait',
    下架: 'li_admin_badge--down',
    上架: 'li_admin_badge--on',
    正常: 'li_admin_badge--on',
    禁用: 'li_admin_badge--off'
  };

  const state = { res: 'works', page: 1, size: 5, kw: '' };
  let editingId = null;

  const listEl = document.getElementById('liAdminList');
  const pagerEl = document.getElementById('liAdminPager');
  const searchEl = document.getElementById('liAdminSearch');
  const tabsEl = document.getElementById('liAdminTabs');
  const modalEl = document.getElementById('liAdminModal');
  const modalTitle = document.getElementById('liModalTitle');
  const formEl = document.getElementById('liAdminForm');
  const addBtn = document.getElementById('liAdminAdd');
  const logoutBtn = document.getElementById('liAdminLogout');
  const resetBtn = document.getElementById('liResetDemo');

  /* ---------- 顶部用户信息 ---------- */
  document.getElementById('liAdminName').textContent = me.name || '管理员';
  if (me.avatar) document.getElementById('liAdminAvatar').src = liImgUrl(me.avatar);

  /* ---------- 工具栏 ---------- */
  function liToday() {
    return new Date().toISOString().slice(0, 10);
  }

  function liEsc(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------- 列表渲染 ---------- */
  function liItemHTML(res, item, index) {
    let thumb;
    if (res === 'users') {
      thumb = '<div class="li_admin_thumb li_admin_thumb--user">' +
        liEsc(String(item.name || '?').slice(0, 1)) + '</div>';
    } else {
      const img = res === 'goods' ? item.image : item.cover;
      thumb = '<div class="li_admin_thumb"><img src="' + liEsc(img || '') +
        '" alt="' + liEsc(item.title) + '" loading="lazy"></div>';
    }

    let meta;
    if (res === 'works') {
      meta = liEsc(item.category) + ' · ' + liEsc(item.author) + ' · ' + liEsc(item.date);
    } else if (res === 'goods') {
      meta = liEsc(item.brand) + ' · ￥' + liEsc(item.price) + ' · 库存 ' + liEsc(item.stock);
    } else {
      meta = liEsc(item.phone) + ' · ' + (item.role === 'admin' ? '管理员' : '普通用户') +
        ' · ' + liEsc(item.joined);
    }

    const badge = LI_BADGE[item.status] || 'li_admin_badge--down';

    return '<article class="li_admin_item" style="animation-delay:' + (index * 40) + 'ms">' +
      thumb +
      '<div class="li_admin_info">' +
        '<h3>' + liEsc(item.title || item.name) + '</h3>' +
        '<p class="li_admin_meta">' + meta + '</p>' +
        '<span class="li_admin_badge ' + badge + '">' + liEsc(item.status) + '</span>' +
      '</div>' +
      '<div class="li_admin_ops">' +
        '<button class="li_admin_op--pass" type="button" data-act="edit" data-id="' + liEsc(item.id) + '">编辑</button>' +
        '<button class="li_admin_op--down" type="button" data-act="del" data-id="' + liEsc(item.id) + '">删除</button>' +
      '</div>' +
    '</article>';
  }

  function liRenderPager(data) {
    pagerEl.innerHTML =
      '<button type="button" data-page="' + (data.page - 1) + '"' + (data.page <= 1 ? ' disabled' : '') + '>上一页</button>' +
      '<span>第 ' + data.page + ' / ' + data.pages + ' 页 · 共 ' + data.total + ' 条</span>' +
      '<button type="button" data-page="' + (data.page + 1) + '"' + (data.page >= data.pages ? ' disabled' : '') + '>下一页</button>';
  }

  async function liLoadList() {
    const result = await liApi.adminList(state.res, {
      page: state.page,
      size: state.size,
      kw: state.kw
    });
    if (result.code !== 0) return;

    const data = result.data;
    state.page = data.page;
    listEl.innerHTML = data.list.length
      ? data.list.map(function (item, index) {
          return liItemHTML(state.res, item, index);
        }).join('')
      : '<p class="li_admin_empty">暂无匹配数据</p>';
    liRenderPager(data);
  }

  /* ---------- 统计与图表 ---------- */
  function liRenderBars(worksByCat) {
    const box = document.getElementById('liChartBars');
    const max = worksByCat.reduce(function (m, row) {
      return Math.max(m, row.value);
    }, 1);

    box.innerHTML = worksByCat.map(function (row) {
      const height = Math.max(8, Math.round((row.value / max) * 84));
      return '<div class="li_chart_bar">' +
        '<em>' + row.value + '</em>' +
        '<i data-h="' + height + '" style="height:0"></i>' +
        '<span>' + liEsc(row.name) + '</span>' +
      '</div>';
    }).join('');

    /* 下一帧赋高度，触发 CSS 过渡动画 */
    window.requestAnimationFrame(function () {
      box.querySelectorAll('.li_chart_bar i').forEach(function (bar) {
        bar.style.height = bar.getAttribute('data-h') + 'px';
      });
    });
  }

  function liRenderLine(trend) {
    const svg = document.getElementById('liChartLine');
    const axis = document.getElementById('liChartAxis');
    if (!trend.length) {
      svg.innerHTML = '';
      axis.innerHTML = '';
      return;
    }

    const width = 300;
    const top = 12;
    const bottom = 94;
    const max = trend.reduce(function (m, row) {
      return Math.max(m, row.value);
    }, 1);

    const points = trend.map(function (row, index) {
      const x = 12 + (index * (width - 24)) / Math.max(1, trend.length - 1);
      const y = bottom - (row.value / max) * (bottom - top);
      return { x: x, y: y, value: row.value };
    });

    const line = points.map(function (p) {
      return p.x.toFixed(1) + ',' + p.y.toFixed(1);
    }).join(' ');
    const area = points[0].x.toFixed(1) + ',' + bottom + ' ' + line + ' ' +
      points[points.length - 1].x.toFixed(1) + ',' + bottom;

    svg.innerHTML =
      '<polygon points="' + area + '"></polygon>' +
      '<polyline points="' + line + '"></polyline>' +
      points.map(function (p) {
        return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="2.4"></circle>';
      }).join('');

    axis.innerHTML = trend.map(function (row) {
      return '<span>' + liEsc(row.date) + '</span>';
    }).join('');
  }

  /* ---------- AI 运营解读（真实调用大模型，数据取自统计接口） ---------- */
  let liOpsStats = null;

  async function liAiOpsAnalyze() {
    const btn = document.getElementById('liAiOpsBtn');
    const textEl = document.getElementById('liAiOpsText');
    const tipEl = document.getElementById('liAiOpsTip');
    if (!btn || !textEl || !liOpsStats) return;

    const data = liOpsStats;
    btn.disabled = true;
    btn.textContent = '分析中…';
    textEl.textContent = '正在结合真实统计数据生成运营建议，请稍候';

    const result = await liAi.run('opsInsight', {
      works: data.totals.works,
      goods: data.totals.goods,
      users: data.totals.users,
      online: data.totals.online,
      categoryText: data.worksByCat.map(function (item) {
        return item.name + item.value;
      }).join('、'),
      statusText: data.statusDist.map(function (item) {
        return item.name + item.value;
      }).join('、'),
      trendText: data.trend.map(function (item) {
        return item.date + ' ' + item.value + '条';
      }).join('，')
    });

    textEl.textContent = result.text;
    tipEl.textContent = result.ok
      ? result.record.brand + ' · ' + result.record.model + ' · 耗时 ' + result.record.ms + 'ms' +
        (result.record.usage ? ' · tokens ' + result.record.usage.total_tokens : '')
      : result.error + '，已使用本地演示文案';
    btn.disabled = false;
    btn.textContent = '重新分析';
  }

  function liInitAiOps() {
    const btn = document.getElementById('liAiOpsBtn');
    if (!btn || btn.dataset.aiBound === '1') return;
    btn.dataset.aiBound = '1';
    btn.addEventListener('click', liAiOpsAnalyze);
    liAi.status().then(function () {
      const modeEl = document.getElementById('liAiOpsMode');
      if (modeEl) modeEl.textContent = liAi.enabled() ? liAi.brandLine() : '本地演示';
    });
  }

  async function liLoadStats() {
    const result = await liApi.adminStats();
    if (result.code !== 0) return;
    const data = result.data;

    document.getElementById('liStatWorks').textContent = data.totals.works;
    document.getElementById('liStatGoods').textContent = data.totals.goods;
    document.getElementById('liStatUsers').textContent = data.totals.users;
    document.getElementById('liStatOnline').textContent = data.totals.online;

    liRenderBars(data.worksByCat);
    liRenderLine(data.trend);

    /* 保存真实统计，供 AI 运营解读使用 */
    liOpsStats = data;
    liInitAiOps();
  }

  /* ---------- 弹窗表单 ---------- */
  function liFieldHTML(field, item) {
    const value = item && item[field.key] != null
      ? item[field.key]
      : (field.key === 'date' || field.key === 'joined') && !item
        ? liToday()
        : field.value != null ? field.value : '';

    let control;
    if (field.type === 'select') {
      control = '<select name="' + field.key + '">' +
        field.options.map(function (option) {
          return '<option value="' + option + '"' +
            (String(value) === option ? ' selected' : '') + '>' + option + '</option>';
        }).join('') +
      '</select>';
    } else {
      const attrs = [
        'name="' + field.key + '"',
        'type="' + field.type + '"',
        'value="' + liEsc(value) + '"'
      ];
      if (field.maxlength) attrs.push('maxlength="' + field.maxlength + '"');
      if (field.min != null) attrs.push('min="' + field.min + '"');
      if (field.step) attrs.push('step="' + field.step + '"');
      if (field.type === 'tel') attrs.push('inputmode="numeric"');
      control = '<input ' + attrs.join(' ') + '>';
    }

    return '<div class="li_admin_form_row">' +
      '<label>' + field.label + '</label>' +
      control +
    '</div>';
  }

  function liOpenModal(item) {
    editingId = item ? item.id : null;
    const fields = LI_FIELDS[state.res].filter(function (field) {
      return !field.onlyCreate || !item;
    });

    modalTitle.textContent = (item ? '编辑' : '新增') +
      (state.res === 'works' ? '作品' : state.res === 'goods' ? '商品' : '用户');

    formEl.innerHTML = fields.map(function (field) {
      return liFieldHTML(field, item);
    }).join('') +
      '<p class="li_admin_form_err" id="liFormErr"></p>' +
      '<div class="li_admin_modal_ops">' +
        '<button class="li_admin_cancel" type="button" data-act="cancel">取消</button>' +
        '<button class="li_admin_submit" type="submit">保存</button>' +
      '</div>';

    modalEl.classList.add('li_admin_modal--open');
  }

  function liCloseModal() {
    modalEl.classList.remove('li_admin_modal--open');
    editingId = null;
  }

  function liReadForm() {
    const data = {};
    LI_FIELDS[state.res].forEach(function (field) {
      const el = formEl.elements[field.key];
      if (!el) return;
      const raw = el.value;
      data[field.key] = field.type === 'number' ? Number(raw) : raw.trim();
    });
    return data;
  }

  function liValidateForm(data) {
    const res = state.res;
    if (data.title !== undefined && !data.title) return '标题不能为空';
    if (data.author !== undefined && !data.author) return '作者不能为空';
    if (res === 'goods') {
      const priceEl = formEl.elements['price'];
      if (!priceEl.value.trim() || isNaN(Number(priceEl.value)) || Number(priceEl.value) < 0) {
        return '请输入正确的价格';
      }
    }
    if (res === 'users') {
      if (!/^1[3-9]\d{9}$/.test(data.phone)) return '手机号格式不正确';
      if (!data.name) return '昵称不能为空';
      if (!editingId && data.pwd && !/^[A-Za-z0-9_]{6,20}$/.test(data.pwd)) {
        return '密码需为 6-20 位字母、数字或下划线';
      }
    }
    return '';
  }

  /* ---------- 事件绑定 ---------- */
  tabsEl.addEventListener('click', function (event) {
    const btn = event.target.closest('button[data-res]');
    if (!btn || btn.dataset.res === state.res) return;
    state.res = btn.dataset.res;
    state.page = 1;
    state.kw = '';
    searchEl.value = '';
    tabsEl.querySelectorAll('button').forEach(function (tab) {
      tab.classList.toggle('li_admin_tabs--on', tab === btn);
    });
    liLoadList();
  });

  let searchTimer = null;
  searchEl.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      state.kw = searchEl.value.trim();
      state.page = 1;
      liLoadList();
    }, 250);
  });

  listEl.addEventListener('click', async function (event) {
    const btn = event.target.closest('button[data-act]');
    if (!btn) return;
    const id = btn.dataset.id;
    const result = await liApi.detail(state.res, id);
    if (result.code !== 0) {
      liToast('数据不存在');
      return;
    }
    if (btn.dataset.act === 'edit') {
      liOpenModal(result.data);
      return;
    }

    /* 删除 */
    if (state.res === 'users' && String(id) === String(me.uid)) {
      liToast('不能删除当前登录账号');
      return;
    }
    if (!window.confirm('确定删除这条数据吗？')) return;
    const removed = await liApi.adminDelete(state.res, id);
    if (removed.code === 0) {
      liToast('已删除');
      liLoadList();
      liLoadStats();
    } else {
      liToast(removed.message);
    }
  });

  pagerEl.addEventListener('click', function (event) {
    const btn = event.target.closest('button[data-page]');
    if (!btn || btn.disabled) return;
    state.page = Number(btn.dataset.page);
    liLoadList();
  });

  addBtn.addEventListener('click', function () {
    liOpenModal(null);
  });

  modalEl.addEventListener('click', function (event) {
    if (event.target === modalEl || event.target.closest('button[data-act="cancel"]')) {
      liCloseModal();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') liCloseModal();
  });

  formEl.addEventListener('submit', async function (event) {
    event.preventDefault();
    const data = liReadForm();
    const error = liValidateForm(data);
    const errEl = document.getElementById('liFormErr');
    if (error) {
      errEl.textContent = error;
      return;
    }
    errEl.textContent = '';

    if (editingId != null) data.id = editingId;
    const wasEditing = editingId != null;
    const result = await liApi.adminSave(state.res, data);
    if (result.code === 0) {
      liCloseModal();
      liToast(wasEditing ? '保存成功' : '新增成功');
      liLoadList();
      liLoadStats();
    } else {
      errEl.textContent = result.message;
    }
  });

  logoutBtn.addEventListener('click', function () {
    if (!window.confirm('确定退出登录吗？')) return;
    liAuth.logout();
  });

  resetBtn.addEventListener('click', async function () {
    if (!window.confirm('将清除本地新增/修改的数据，恢复初始演示数据？')) return;
    await liApi.resetDemo();
    liToast('已还原演示数据');
    setTimeout(function () {
      location.reload();
    }, 500);
  });

  /* ---------- 初始化 ---------- */
  liLoadList();
  liLoadStats();
})();
