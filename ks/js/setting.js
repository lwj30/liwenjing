/* ============================================================
   作者：24001011030 李汶静
   文件：js/setting.js  设置页
   功能：账号安全面板、隐私设置面板、修改密码子面板、
        通知开关、清除缓存、退出登录
============================================================ */

/* ---------- 弹层工具：打开 / 关闭 ---------- */
function openSheet(id) {
  var sheet = document.getElementById(id);
  var mask = document.getElementById('liMask');
  if (!sheet) return;
  sheet.classList.add('li_sheet--show');
  if (mask) mask.classList.add('li_mask--show');
}
function closeSheet(id) {
  var sheet = document.getElementById(id);
  var mask = document.getElementById('liMask');
  if (!sheet) return;
  sheet.classList.remove('li_sheet--show');
  // 等 250ms 过渡动画后再看要不要隐藏 mask
  setTimeout(function () {
    if (!document.querySelector('.li_sheet--show') && mask) {
      mask.classList.remove('li_mask--show');
    }
  }, 260);
}

function liInitSetting() {
  /* ---------- 鉴权：必须登录 ---------- */
  if (!liAuth.require('setting.html', 'user')) return;

  var user = liAuth.user();

  /* ========================================================
     1. 账号与安全面板
  ======================================================== */
  var acctSheet = document.getElementById('liSheetAccount');
  // 填充当前用户信息
  if (user && acctSheet) {
    var av = document.getElementById('liAcctAvatar');
    var nm = document.getElementById('liAcctName');
    var ph = document.getElementById('liAcctPhone');
    if (av) av.src = user.avatar || 'img/avatar-me.png';
    if (nm) nm.textContent = user.name || '快手用户';
    if (ph) ph.textContent = user.phone || '—';
  }

  // 点击"账号与安全"行 → 打开面板
  document.querySelectorAll('.li_row[data-toast]').forEach(function (row) {
    var toastText = row.dataset.toast || '';
    // 账号安全 / 隐私设置 走弹层，其他保留 toast
    if (toastText === '已进入账号与安全') {
      row.addEventListener('click', function () { openSheet('liSheetAccount'); });
      return;
    }
    if (toastText === '已进入隐私设置') {
      row.addEventListener('click', function () { openSheet('liSheetPrivacy'); });
      return;
    }
    row.addEventListener('click', function () { liToast(toastText); });
  });

  // 账号安全面板内的次级入口：改密码、绑定手机、微信、设备管理
  var openPwd = document.getElementById('liOpenChangePwd');
  if (openPwd) openPwd.addEventListener('click', function () {
    document.getElementById('liPwdOld').value = '';
    document.getElementById('liPwdNew').value = '';
    document.getElementById('liPwdNew2').value = '';
    openSheet('liSheetPwd');
  });
  var bindPhone = document.getElementById('liOpenBindPhone');
  if (bindPhone) bindPhone.addEventListener('click', function () {
    liToast('当前已绑定手机号 ' + (user.phone || user.id));
  });
  var bindWx = document.getElementById('liOpenBindWx');
  if (bindWx) bindWx.addEventListener('click', function () {
    liToast('微信已绑定，点击可解绑');
  });
  var device = document.getElementById('liOpenDeviceManage');
  if (device) device.addEventListener('click', function () {
    liToast('登录设备：本机（当前）· Android · 2 台');
  });

  // 修改密码提交（前端验证 + 演示反馈）
  var pwdSubmit = document.getElementById('liPwdSubmit');
  if (pwdSubmit) pwdSubmit.addEventListener('click', function () {
    var oldP = document.getElementById('liPwdOld').value.trim();
    var newP = document.getElementById('liPwdNew').value.trim();
    var newP2 = document.getElementById('liPwdNew2').value.trim();
    if (!oldP || !newP || !newP2) return liToast('请填写完整');
    if (newP.length < 8 || newP.length > 20) return liToast('新密码需 8-20 位');
    if (!/[A-Za-z]/.test(newP) || !/\d/.test(newP)) return liToast('新密码需含字母和数字');
    if (newP !== newP2) return liToast('两次密码不一致');
    if (newP === oldP) return liToast('新密码不能与旧密码相同');
    liToast('密码修改成功');
    closeSheet('liSheetPwd');
    closeSheet('liSheetAccount');
  });

  /* ========================================================
     2. 隐私设置面板（开关存 localStorage，刷新后恢复）
  ======================================================== */
  var PRV_KEY = 'li_privacy_v1';
  function loadPrv() {
    try { return JSON.parse(localStorage.getItem(PRV_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function savePrv(data) { localStorage.setItem(PRV_KEY, JSON.stringify(data)); }

  // 恢复开关状态（默认 msgStranger=true，其余 false）
  var prv = loadPrv();
  var prvDefaults = { msgStranger: true, searchPhone: true, recommend: true,
                     followOnly: false, hideLike: false };
  document.querySelectorAll('.li_sheet_body input[data-prv]').forEach(function (cb) {
    var k = cb.dataset.prv;
    cb.checked = (prv[k] != null) ? !!prv[k] : !!prvDefaults[k];
    cb.addEventListener('change', function () {
      var cur = loadPrv();
      cur[k] = cb.checked;
      savePrv(cur);
      liToast((cb.checked ? '已开启' : '已关闭') + cb.parentElement.parentElement.querySelector('.li_row_main').textContent.trim());
    });
  });

  /* ========================================================
     3. 通知开关（保留原 toast 反馈）
  ======================================================== */
  document.querySelectorAll('.li_switch input').forEach(function (input) {
    // 隐私面板里的开关已在上面处理 change 事件，别重复绑
    if (input.dataset.prv) return;
    input.addEventListener('change', function () {
      var name = input.dataset.name || '设置';
      liToast(name + (input.checked ? '已开启' : '已关闭'));
    });
  });

  /* ========================================================
     4. 遮罩/关闭按钮：点遮罩或 × 关闭所有 panel
  ======================================================== */
  var mask = document.getElementById('liMask');
  if (mask) mask.addEventListener('click', function () {
    document.querySelectorAll('.li_sheet--show').forEach(function (s) {
      s.classList.remove('li_sheet--show');
    });
    setTimeout(function () { mask.classList.remove('li_mask--show'); }, 260);
  });
  document.querySelectorAll('[data-close]').forEach(function (btn) {
    btn.addEventListener('click', function () { closeSheet(btn.dataset.close); });
  });

  /* ========================================================
     5. 清除缓存
  ======================================================== */
  var clearBtn = document.getElementById('liRowClearCache');
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      var value = clearBtn.querySelector('.li_row_value');
      if (value) value.textContent = '0.0 MB';
      liToast('缓存已清除');
    });
  }

  /* ========================================================
     6. 退出登录
  ======================================================== */
  var logout = document.getElementById('liBtnLogout');
  if (logout) {
    logout.textContent = '退出登录（' + (user ? user.name : '—') + '）';
    logout.addEventListener('click', function () {
      if (!window.confirm('确定退出登录吗？')) return;
      liToast('已退出登录');
      setTimeout(function () { liAuth.logout(); }, 400);
    });
  }
}

document.addEventListener('DOMContentLoaded', liInitSetting);
