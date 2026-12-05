/* ============================================================
   作者：24001011030 李汶静
   文件：js/profile.js  我的（个人主页）—— 用户信息 + 作品九宫格
============================================================ */

async function liInitProfile() {
  const grid = document.getElementById('liWorkGrid');

  try {
    const result = await Promise.all([
      liFetchJSON('data/user.json'),
      liFetchJSON('data/works.json')
    ]);
    const user = result[0];
    const works = result[1];

    /* ---------- 渲染用户资料 ---------- */
    document.getElementById('liProfileAvatar').src = user.avatar;
    document.getElementById('liProfileName').textContent = user.name;
    document.getElementById('liProfileId').textContent = '快手号：' + user.kuaishouId;
    document.getElementById('liStatFollow').textContent = user.follow;
    document.getElementById('liStatFans').textContent = user.fans;
    document.getElementById('liStatLikes').textContent = user.likes;

    /* ---------- 渲染作品 ---------- */
    grid.innerHTML = works.list
      .map(function (item) {
        return (
          '<figure class="li_work">' +
            '<img src="' + item.cover + '" alt="作品封面">' +
            '<span class="li_work_views">▶ ' + item.views + '</span>' +
          '</figure>'
        );
      })
      .join('');
  } catch (err) {
    grid.innerHTML = liEmptyHTML('数据加载失败，请通过本地服务器访问');
  }
}

document.addEventListener('DOMContentLoaded', liInitProfile);
