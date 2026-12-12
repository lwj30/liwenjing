/* ============================================================
   作者：24001011030 李汶静
   文件：js/category.js  同城页（二级栏目）—— 子分类切换 + 网格渲染
============================================================ */

async function liInitCategory() {
  const grid = document.getElementById('liCatGrid');
  const tabs = document.querySelectorAll('.li_subtab');
  let items = [];

  /** 渲染网格（按子分类做简单过滤演示） */
  function render(keyword) {
    const list = keyword && keyword !== '推荐'
      ? items.filter(function (it) {
          return it.tag.indexOf(keyword) >= 0 || keyword.indexOf(it.tag) >= 0;
        })
      : items;

    const data = list.length ? list : items;

    grid.innerHTML = data
      .map(function (it) {
        const m = /\/([^/]+)\.(jpg|jpeg|png|webp|svg)$/i.exec(String(it.cover || ''));
        const cid = (m ? m[1] : '') || 'u-01';
        return (
          '<article class="li_grid_item" data-go="detail" data-id="' + cid + '">' +
            '<img src="' + it.cover + '" alt="' + it.name + '">' +
            '<span class="li_grid_meta">' + it.tag + '</span>' +
          '</article>'
        );
      })
      .join('');

    /* 同城网格可点击进入详情 */
    liBindGo(grid);
  }

  try {
    const data = await liFetchJSON('data/category.json');
    items = data.items;

    document.getElementById('liCityName').textContent = data.city;

    const sub = document.getElementById('liSubTabs');
    if (sub) {
      sub.innerHTML = data.subTabs
        .map(function (name, index) {
          return '<button class="li_subtab' + (index === 0 ? ' li_subtab--active' : '') +
            '" type="button">' + name + '</button>';
        })
        .join('');
    }

    render('推荐');

    // 子分类切换（JS 效果：筛选内容）
    document.querySelectorAll('.li_subtab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.li_subtab').forEach(function (b) {
          b.classList.remove('li_subtab--active');
        });
        btn.classList.add('li_subtab--active');
        render(btn.textContent.trim());
      });
    });
  } catch (err) {
    grid.innerHTML = liEmptyHTML('数据加载失败，请通过本地服务器访问');
  }
}

document.addEventListener('DOMContentLoaded', liInitCategory);
