/* ============================================================
   作者：24001011030 李汶静
   文件：js/drama.js  短剧播放页 —— 剧集数据、选集切换、评论列表
============================================================ */

async function liInitDrama() {
  try {
    const data = await liFetchJSON('data/drama.json');

    /* 播放区信息 */
    document.getElementById('liDramaCover').src = data.cover;
    document.getElementById('liDramaCover').alt = data.title;
    document.getElementById('liDramaCaption').textContent = data.subtitle;
    document.getElementById('liDramaAuthor').textContent = '@' + data.author + ' · ' + data.time;
    document.getElementById('liDramaDesc').textContent = data.desc;
    document.getElementById('liDramaLike').textContent = data.likes;
    document.getElementById('liDramaComment').textContent = data.comments;
    document.getElementById('liDramaFav').textContent = data.favorites;
    document.getElementById('liDramaShare').textContent = data.shares;
    document.getElementById('liRailAvatar').src = data.avatar;

    /* 选集（JS 效果：点击切换高亮） */
    const epBox = document.getElementById('liEpisodes');
    let episodes = '';
    for (let i = 1; i <= data.episodes; i++) {
      episodes += '<button class="li_episode' + (i === 1 ? ' li_episode--active' : '') +
        '" type="button">第' + i + '集</button>';
    }
    epBox.innerHTML = episodes;

    epBox.addEventListener('click', function (event) {
      const btn = event.target.closest('.li_episode');
      if (!btn) return;
      epBox.querySelectorAll('.li_episode').forEach(function (b) {
        b.classList.remove('li_episode--active');
      });
      btn.classList.add('li_episode--active');
      liToast('正在播放 ' + btn.textContent);
    });

    /* 评论 */
    document.getElementById('liDramaComments').innerHTML = data.episodeComments
      .map(function (c) {
        return (
          '<li class="li_comment">' +
            '<span class="li_comment_avatar"><img src="' + c.avatar + '" alt="' + c.name + '"></span>' +
            '<div class="li_comment_body">' +
              '<p class="li_comment_name">' + c.name + '</p>' +
              '<p class="li_comment_text">' + c.text + '</p>' +
              '<div class="li_comment_time"><span>' + c.time + '</span>' +
                '<span class="li_comment_like">♥ ' + c.like + '</span>' +
              '</div>' +
            '</div>' +
          '</li>'
        );
      })
      .join('');
  } catch (err) {
    window.alert('数据加载失败，请通过本地服务器访问');
  }
}

document.addEventListener('DOMContentLoaded', liInitDrama);
