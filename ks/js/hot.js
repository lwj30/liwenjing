/* ============================================================
   作者：24001011030 李汶静
   文件：js/hot.js  热榜页 —— 榜单渲染 + 标签/分类切换
============================================================ */

async function liInitHot() {
  const listBox = document.getElementById('liHotList');
  const tabBox = document.getElementById('liHotTabs');

  try {
    const data = await liFetchJSON('data/hot.json');

    /* 分类标签 */
    tabBox.innerHTML = data.tabs
      .map(function (name, index) {
        return '<button class="li_hot_tab' + (index === 0 ? ' li_hot_tab--active' : '') +
          '" type="button">' + name + '</button>';
      })
      .join('');

    tabBox.addEventListener('click', function (event) {
      const btn = event.target.closest('.li_hot_tab');
      if (!btn) return;
      tabBox.querySelectorAll('.li_hot_tab').forEach(function (b) {
        b.classList.remove('li_hot_tab--active');
      });
      btn.classList.add('li_hot_tab--active');
      liToast('已切换到「' + btn.textContent.trim() + '」榜');
    });

    /* 榜单 */
    listBox.innerHTML = data.list
      .map(function (item, index) {
        const tag = item.tag
          ? '<span class="li_hot_tag' + (item.tag === '新' ? ' li_hot_tag--new' : '') + '">' + item.tag + '</span>'
          : '';
        return (
          '<li class="li_hot_item">' +
            '<span class="li_hot_rank">' + (index + 1) + '</span>' +
            '<span class="li_hot_text">' + item.title + '</span>' +
            tag +
            '<span class="li_hot_heat">' + item.heat + '</span>' +
          '</li>'
        );
      })
      .join('');

    /* 榜单下方信息流（复用首页卡片渲染） */
    document.getElementById('liHotLeft').innerHTML = data.columns[0].map(liRenderCard).join('');
    document.getElementById('liHotRight').innerHTML = data.columns[1].map(liRenderCard).join('');
  } catch (err) {
    listBox.innerHTML = liEmptyHTML('数据加载失败，请通过本地服务器访问');
  }
}

document.addEventListener('DOMContentLoaded', liInitHot);
