/* ============================================================
   作者：24001011030 李汶静
   文件：js/setting.js  设置页 —— 开关状态切换 / 清理缓存 / 退出登录
============================================================ */

function liInitSetting() {
  if (!liAuth.require('setting.html', 'user')) return;
  /* ---------- 开关切换（JS 效果 6） ---------- */
  document.querySelectorAll('.li_switch input').forEach(function (input) {
    input.addEventListener('change', function () {
      const name = input.dataset.name || '设置';
      liToast(name + (input.checked ? '已开启' : '已关闭'));
    });
  });

  /* ---------- 通用行点击提示 ---------- */
  document.querySelectorAll('.li_row[data-toast]').forEach(function (row) {
    row.addEventListener('click', function () {
      liToast(row.dataset.toast);
    });
  });

  /* ---------- 清除缓存 ---------- */
  const clearBtn = document.getElementById('liRowClearCache');
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      const value = clearBtn.querySelector('.li_row_value');
      if (value) value.textContent = '0.0 MB';
      liToast('缓存已清除');
    });
  }

  /* ---------- 退出当前普通用户登录态 ---------- */
  const logout = document.getElementById('liBtnLogout');
  if (logout) {
    const user = liAuth.user();
    logout.textContent = '退出登录（' + user.name + '）';
    logout.addEventListener('click', function () {
      if (!window.confirm('确定退出登录吗？')) return;
      liToast('已退出登录');
      setTimeout(function () {
        liAuth.logout();
      }, 400);
    });
  }
}

document.addEventListener('DOMContentLoaded', liInitSetting);
