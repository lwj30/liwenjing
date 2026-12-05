/* ============================================================
   作者：24001011030 李汶静
   文件：js/admin.js  后台管理 —— 统计看板 + 状态筛选 + 审核操作
============================================================ */

const LI_STATUS_TEXT = {
  pass: { text: '已发布', cls: 'li_admin_badge--pass' },
  wait: { text: '待审核', cls: 'li_admin_badge--wait' },
  down: { text: '已下架', cls: 'li_admin_badge--down' }
};

async function liInitAdmin() {
  const listBox = document.getElementById('liAdminList');

  try {
    const data = await liFetchJSON('data/admin.json');
    const stats = data.stats;
    const list = data.list;
    let current = 'all';

    /* ---------- 统计看板 ---------- */
    function renderStats() {
      const pending = list.filter(function (it) { return it.status === 'wait'; }).length;
      document.getElementById('liStatTotal').textContent = list.length + 120;
      document.getElementById('liStatPending').textContent = pending;
      document.getElementById('liStatPlays').textContent = stats.plays;
      document.getElementById('liStatFans').textContent = stats.fans;
    }

    /* ---------- 列表渲染 ---------- */
    function renderList() {
      const data2 = current === 'all'
        ? list
        : list.filter(function (it) { return it.status === current; });

      if (!data2.length) {
        listBox.innerHTML = liEmptyHTML('当前分类暂无内容');
        return;
      }

      listBox.innerHTML = data2
        .map(function (it) {
          const st = LI_STATUS_TEXT[it.status];
          return (
            '<article class="li_admin_item" data-id="' + it.id + '">' +
              '<span class="li_admin_thumb"><img src="' + it.cover + '" alt="' + it.title + '"></span>' +
              '<div class="li_admin_info">' +
                '<h3>' + it.title + '</h3>' +
                '<p class="li_admin_meta">' + it.author + ' · ' + it.time + '</p>' +
                '<span class="li_admin_badge ' + st.cls + '">' + st.text + '</span>' +
              '</div>' +
              '<div class="li_admin_ops">' +
                '<button class="li_admin_op--pass" type="button" data-act="pass">审核通过</button>' +
                '<button class="li_admin_op--down" type="button" data-act="down">下架</button>' +
              '</div>' +
            '</article>'
          );
        })
        .join('');
    }

    /* ---------- 状态筛选（JS 效果 8） ---------- */
    document.querySelectorAll('#liAdminFilter button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('#liAdminFilter button').forEach(function (b) {
          b.classList.remove('li_admin_filter--on');
        });
        btn.classList.add('li_admin_filter--on');
        current = btn.dataset.status;
        renderList();
      });
    });

    /* ---------- 审核 / 下架操作 ---------- */
    listBox.addEventListener('click', function (event) {
      const btn = event.target.closest('button[data-act]');
      if (!btn) return;

      const row = btn.closest('.li_admin_item');
      const id = Number(row.dataset.id);
      const item = list.find(function (it) { return it.id === id; });
      if (!item) return;

      if (btn.dataset.act === 'pass') {
        item.status = 'pass';
        liToast('已审核通过');
      } else {
        item.status = 'down';
        liToast('已下架该作品');
      }

      renderStats();
      renderList();
    });

    renderStats();
    renderList();
  } catch (err) {
    listBox.innerHTML = liEmptyHTML('数据加载失败，请通过本地服务器访问');
  }
}

document.addEventListener('DOMContentLoaded', liInitAdmin);
