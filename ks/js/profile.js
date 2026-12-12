/* ============================================================
   作者：24001011030 李汶静
   文件：js/profile.js  我的（个人主页）—— 用户信息 + 作品九宫格
============================================================ */

async function liInitProfile() {
  if (!liAuth.require('profile.html', 'user')) return;
  const grid = document.getElementById('liWorkGrid');
  const loginUser = liAuth.user();

  try {
    const result = await Promise.all([
      liFetchJSON('data/user.json'),
      liFetchJSON('data/works.json'),
      liApi.detail('users', loginUser.uid)
    ]);
    const user = result[0];
    const works = result[1];
    if (result[2].code !== 0) throw new Error(result[2].message);
    const account = result[2].data;

    /* ---------- 个人资料来自鉴权接口，页面文档只提供展示统计 ---------- */
    document.getElementById('liProfileAvatar').src = liImgUrl(account.avatar || user.avatar);
    document.getElementById('liProfileName').textContent = account.name || loginUser.name;
    document.getElementById('liProfileId').textContent = '快手号：' + user.kuaishouId;
    document.getElementById('liStatFollow').textContent = user.follow;
    document.getElementById('liStatFans').textContent = user.fans;
    document.getElementById('liStatLikes').textContent = user.likes;

    /* ---------- 渲染作品 ---------- */
    grid.innerHTML = works.list
      .map(function (item) {
        /* 用封面标识作为内容 id，保证详情页显示对应作品 */
        const m = /\/([^/]+)\.(jpg|jpeg|png|webp|svg)$/i.exec(String(item.cover || ''));
        const cid = (m ? m[1] : '') || String(item.id);
        return (
          '<figure class="li_work" data-go="detail" data-id="' + cid + '">' +
            '<img src="' + item.cover + '" alt="作品封面">' +
            '<span class="li_work_views">▶ ' + item.views + '</span>' +
          '</figure>'
        );
      })
      .join('');

    /* 作品九宫格可点击进入详情 */
    liBindGo(grid);
  } catch (err) {
    grid.innerHTML = liEmptyHTML('数据加载失败，请通过本地服务器访问');
  }
}

document.addEventListener('DOMContentLoaded', liInitProfile);
