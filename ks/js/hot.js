/* ============================================================
   作者：24001011030 李汶静
   文件：js/hot.js  热榜页 —— 榜单渲染 + 标签/分类切换
============================================================ */

/* 热搜话题 -> 内容库 id 映射：让每条热搜点击进入对应的专属内容 */
const LI_HOT_IDS = [
  'cover-ally', 'cover-costume', 'u-01', 'u-03', 'u-04',
  'u-15', 'u-11', 'u-13'
];

/* 各榜单对应的下方信息流视频（含 AI 生成的短视频封面），切换 tab 时真实更换 */
const LI_HOT_FEEDS = {
  '热门': [
    { cover: 'img/cover-ally.jpg', line1: '镜头下的一瞬间，光刚刚好', name: '蓝花楹心有所问', avatar: 'img/avatar-2.png', likes: '8.2万', tall: true },
    { cover: 'img/u-11.jpg', line1: '十只猫里九只都爱纸箱', name: '一只猫', avatar: 'img/avatar-3.png', likes: '9430' }
  ],
  '直播': [
    { cover: 'img/cover-food.png', line1: '深夜火锅探店，太香了', name: '吃货小林', avatar: 'img/avatar-4.png', likes: '3.6万', tall: true },
    { cover: 'img/cover-costume.jpg', line1: '直播间的穿搭分享', name: '小鹿同学', avatar: 'img/avatar-4.png', likes: '2.1万' }
  ],
  '放映厅': [
    { cover: 'img/cover-dance.png', line1: '霓虹街头的即兴舞蹈', name: '舞动青春', avatar: 'img/avatar-1.png', likes: '5.8万', tall: true },
    { cover: 'img/u-15.jpg', line1: '手工木雕的制作过程', name: '手艺人阿木', avatar: 'img/avatar-2.png', likes: '1.9万' }
  ],
  '生活': [
    { cover: 'img/cover-travel.png', line1: '海边日落的治愈瞬间', name: '旅行的意义', avatar: 'img/avatar-me.png', likes: '4.7万', tall: true },
    { cover: 'img/u-01.jpg', line1: '大连的日落', name: 'Ally(分享版)', avatar: 'img/avatar-1.png', likes: '2.3万' }
  ],
  '团购': [
    { cover: 'img/cover-cat.png', line1: '橘猫的治愈日常', name: '一只猫', avatar: 'img/avatar-3.png', likes: '6.4万', tall: true },
    { cover: 'img/goods-snack.png', line1: '零食礼包开箱', name: '好物分享', avatar: 'img/avatar-4.png', likes: '1.2万' }
  ]
};

/** 渲染指定榜单的下方信息流（左列/右列各一条） */
function liRenderHotFeed(tabName) {
  const feeds = LI_HOT_FEEDS[tabName] || LI_HOT_FEEDS['热门'];
  const left = document.getElementById('liHotLeft');
  const right = document.getElementById('liHotRight');
  if (!left || !right) return;
  left.innerHTML = feeds[0] ? liRenderCard(feeds[0]) : '';
  right.innerHTML = feeds[1] ? liRenderCard(feeds[1]) : '';
  /* 新渲染的卡片设置手型光标（点击委托在 .li_main 上已绑定） */
  [left, right].forEach(function (col) {
    col.querySelectorAll('[data-go]').forEach(function (el) { el.style.cursor = 'pointer'; });
  });
}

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
      liRenderHotFeed(tabName);
      liToast('已切换到「' + tabName + '」榜');
    });

    /* 默认榜单的下方信息流（切换 tab 时由 liRenderHotFeed 更换） */
    liRenderHotFeed('热门');

    /* 榜单条目与信息流卡片可点击进入详情 */
    liBindGo(document.querySelector('.li_main') || document);
  } catch (err) {
    listBox.innerHTML = liEmptyHTML('数据加载失败，请通过本地服务器访问');
  }
}

document.addEventListener('DOMContentLoaded', liInitHot);
