/* ============================================================
   作者：24001011030 李汶静
   文件：js/profile.js  我的（个人主页）—— 用户信息 + 作品九宫格
============================================================ */

async function liInitProfile() {
  const grid = document.getElementById('liWorkGrid');
  const loginUser = window.liAuth ? liAuth.user() : null;

  try {
    const result = await Promise.all([
      liFetchJSON('data/user.json'),
      liFetchJSON('data/works.json')
    ]);
    const user = result[0];
    const works = result[1];

    /* ---------- 渲染用户资料（已登录时优先显示登录账号） ---------- */
    document.getElementById('liProfileAvatar').src = liImgUrl((loginUser && loginUser.avatar) || user.avatar);
    document.getElementById('liProfileName').textContent = (loginUser && loginUser.name) || user.name;
    document.getElementById('liProfileId').textContent = '快手号：' + user.kuaishouId;
    document.getElementById('liStatFollow').textContent = user.follow;
    document.getElementById('liStatFans').textContent = user.fans;
    document.getElementById('liStatLikes').textContent = user.likes;

    /* ---------- 未登录时提供登录入口 ---------- */
    if (!loginUser) {
      const editBtn = document.querySelector('.li_profile_actions .li_btn--primary');
      if (editBtn) {
        editBtn.textContent = '登录 / 注册';
        editBtn.href = 'login.html?redirect=profile.html';
      }
    }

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
