/* ============================================================
   作者：24001011030 李汶静
   文件：js/notice.js  互动通知页 —— 赞 / 评论 / 粉丝 / 系统
   说明：按 ?type= 展示不同分类通知，点击标签实时切换内容
============================================================ */

/* 四类通知的演示数据（贴近快手互动通知样式） */
const LI_NOTICE_DATA = {
  like: [
    { avatar: 'img/avatar-2.png', name: '蓝花楹心有所问', action: '赞了你的作品', target: '猫猫今天又把我的键盘当床了', time: '2分钟前', cover: 'img/u-11.jpg' },
    { avatar: 'img/avatar-3.png', name: '半包薯条娱乐站', action: '赞了你的作品', target: '大连的日落', time: '15分钟前', cover: 'img/u-01.jpg' },
    { avatar: 'img/avatar-4.png', name: '小鹿同学', action: '赞了你的评论', target: '这条我反复看了好几遍', time: '1小时前', cover: '' },
    { avatar: 'img/avatar-1.png', name: 'Ally(分享版)', action: '赞了你的作品', target: '手工木雕的制作过程', time: '3小时前', cover: 'img/u-15.jpg' },
    { avatar: 'img/avatar-me.png', name: '阿汶', action: '赞了你的作品', target: '镜头下的一瞬间', time: '昨天', cover: 'img/cover-ally.jpg' }
  ],
  comment: [
    { avatar: 'img/avatar-2.png', name: '蓝花楹心有所问', action: '评论了你的作品', target: '太治愈了，看完心情都变好了', time: '5分钟前', cover: 'img/u-11.jpg' },
    { avatar: 'img/avatar-3.png', name: '半包薯条娱乐站', action: '回复了你的评论', target: '哈哈哈姐妹你太可爱了', time: '28分钟前', cover: '' },
    { avatar: 'img/avatar-4.png', name: '小鹿同学', action: '评论了你的作品', target: '第三期在哪里看呀，求指路', time: '2小时前', cover: 'img/u-15.jpg' },
    { avatar: 'img/avatar-1.png', name: 'Ally(分享版)', action: '评论了你的作品', target: '已关注，期待下一条作品', time: '昨天', cover: 'img/u-01.jpg' }
  ],
  fans: [
    { avatar: 'img/avatar-4.png', name: '小鹿同学', action: '关注了你', target: '', time: '刚刚', cover: '' },
    { avatar: 'img/avatar-2.png', name: '蓝花楹心有所问', action: '关注了你', target: '', time: '1小时前', cover: '' },
    { avatar: 'img/avatar-3.png', name: '半包薯条娱乐站', action: '关注了你', target: '', time: '昨天', cover: '' }
  ],
  system: [
    { avatar: 'img/avatar-me.png', name: '快手小助手', action: '作品审核通知', target: '你的作品《大连的日落》已通过审核', time: '今天 09:30', cover: '' },
    { avatar: 'img/avatar-me.png', name: '快手小助手', action: '活动提醒', target: '你关注的话题「猫咪日常」有新内容更新', time: '昨天', cover: '' },
    { avatar: 'img/avatar-me.png', name: '快手团队', action: '账号安全提醒', target: '你的账号近期登录正常，请注意保护个人信息', time: '3天前', cover: '' }
  ]
};

const LI_NOTICE_TITLES = { like: '赞', comment: '评论', fans: '粉丝', system: '系统通知' };

/** 图片相对路径转后端绝对地址 */
function liNoticeImg(path) {
  return path ? liImgUrl(path) : '';
}

/** 渲染指定分类的通知列表 */
function liRenderNotice(type) {
  const listBox = document.getElementById('liNoticeList');
  const title = document.getElementById('liNoticeTitle');
  const data = LI_NOTICE_DATA[type] || [];
  title.textContent = LI_NOTICE_TITLES[type] || '互动通知';

  document.querySelectorAll('.li_notice_tab').forEach(function (tab) {
    tab.classList.toggle('li_notice_tab--active', tab.dataset.type === type);
  });

  if (!data.length) {
    listBox.innerHTML = liEmptyHTML('暂无' + (LI_NOTICE_TITLES[type] || '') + '消息');
    return;
  }

  listBox.innerHTML = data.map(function (item, index) {
    const thumb = item.cover
      ? '<span class="li_notice_thumb"><img src="' + liNoticeImg(item.cover) + '" alt=""></span>'
      : '';
    const target = item.target
      ? '<p class="li_notice_target">' + item.target + '</p>'
      : '';
    const arrow = item.cover ? '<span class="li_notice_arrow">›</span>' : '';
    return (
      '<div class="li_notice_item" data-go="' + (item.cover ? 'detail' : 'profile') + '" ' +
        'data-id="' + (item.cover ? (item.cover.match(/([a-z0-9-]+)\.(png|jpg)$/i) || [])[1] : '') + '">' +
        '<span class="li_notice_avatar"><img src="' + liNoticeImg(item.avatar) + '" alt="' + item.name + '"></span>' +
        '<div class="li_notice_body">' +
          '<p class="li_notice_line"><strong>' + item.name + '</strong> ' + item.action + '</p>' +
          target +
          '<p class="li_notice_time">' + item.time + '</p>' +
        '</div>' +
        thumb + arrow +
      '</div>'
    );
  }).join('');

  /* 让动态渲染项显示手型光标；点击委托在 document 上（common.js 全局） */
  listBox.querySelectorAll('.li_notice_item').forEach(function (el) {
    el.style.cursor = 'pointer';
  });
}

document.addEventListener('DOMContentLoaded', function () {
  if (window.liAuth && !liAuth.require('notice.html' + location.search, 'user')) return;

  const type = liQuery('type', 'like');

  /* 标签点击切换 */
  document.getElementById('liNoticeTabs').addEventListener('click', function (event) {
    const tab = event.target.closest('.li_notice_tab');
    if (!tab) return;
    const next = tab.dataset.type;
    history.replaceState(null, '', 'notice.html?type=' + next);
    liRenderNotice(next);
  });

  liRenderNotice(type);
  liBindGo(document);
});
