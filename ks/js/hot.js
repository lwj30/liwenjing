/* ============================================================
   作者：24001011030 李汶静
   文件：js/hot.js  热榜页 —— 榜单渲染 + 标签/分类切换
============================================================ */

/* 热搜话题 -> 内容库 id 映射：让每条热搜点击进入对应的专属内容 */
const LI_HOT_IDS = [
  'cover-ally', 'cover-costume', 'u-01', 'u-03', 'u-04',
  'u-15', 'u-11', 'u-13'
];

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

    /* 榜单渲染（按 tab 切换不同数据，实现"点后有新内容"） */
    function renderRank(tabName) {
      // 不同榜单取不同的数据切片与排序，保证每条 tab 内容不同
      let list = data.list.slice();
      if (tabName === '直播') list = list.slice(2).concat(list.slice(0, 2));
      else if (tabName === '放映厅') list = list.slice().reverse();
      else if (tabName === '生活') list = list.slice(3).concat(list.slice(0, 3));
      else if (tabName === '团购') list = list.slice(5).concat(list.slice(0, 5));

      listBox.innerHTML = list
        .map(function (item, index) {
          const tag = item.tag
            ? '<span class="li_hot_tag' + (item.tag === '新' ? ' li_hot_tag--new' : '') + '">' + item.tag + '</span>'
            : '';
          return (
            '<li class="li_hot_item" data-go="detail" data-id="' + LI_HOT_IDS[index % LI_HOT_IDS.length] + '">' +
              '<span class="li_hot_rank">' + (index + 1) + '</span>' +
              '<span class="li_hot_text">' + item.title + '</span>' +
              tag +
              '<span class="li_hot_heat">' + item.heat + '</span>' +
            '</li>'
          );
        })
        .join('');
      /* 动态渲染的榜单项设置手型光标（点击委托已在 .li_main 上） */
      listBox.querySelectorAll('.li_hot_item').forEach(function (el) {
        el.style.cursor = 'pointer';
      });
    }

    renderRank('热门');

    tabBox.addEventListener('click', function (event) {
      const btn = event.target.closest('.li_hot_tab');
      if (!btn) return;
      tabBox.querySelectorAll('.li_hot_tab').forEach(function (b) {
        b.classList.remove('li_hot_tab--active');
      });
      btn.classList.add('li_hot_tab--active');
      const tabName = btn.textContent.trim();
      renderRank(tabName);
      liToast('已切换到「' + tabName + '」榜');
    });

    /* 榜单下方信息流（复用首页卡片渲染） */
    document.getElementById('liHotLeft').innerHTML = data.columns[0].map(liRenderCard).join('');
    document.getElementById('liHotRight').innerHTML = data.columns[1].map(liRenderCard).join('');

    /* 榜单条目与信息流卡片可点击进入详情 */
    liBindGo(document.querySelector('.li_main') || document);
  } catch (err) {
    listBox.innerHTML = liEmptyHTML('数据加载失败，请通过本地服务器访问');
  }
}

document.addEventListener('DOMContentLoaded', liInitHot);
