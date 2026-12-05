/* ============================================================
   作者：24001011030 李汶静
   文件：js/detail.js  内容页（三级）—— 详情数据 + 评论区 + 点赞收藏关注
============================================================ */

async function liInitDetail() {
  try {
    const result = await Promise.all([
      liFetchJSON('data/detail.json'),
      liFetchJSON('data/comments.json')
    ]);
    const detail = result[0];
    const comments = result[1];

    /* ---------- 渲染视频信息 ---------- */
    document.getElementById('liDetailCover').src = detail.cover;
    document.getElementById('liDetailCover').alt = detail.title;
    document.getElementById('liDetailText').textContent = detail.title;
    document.getElementById('liDetailAuthor').textContent = '@' + detail.author.name;
    document.getElementById('liDetailMusic').textContent = detail.music;
    document.getElementById('liRailAvatar').src = detail.author.avatar;
    document.getElementById('liLikeCount').textContent = liFmtNum(detail.likes);
    document.getElementById('liCommentCount').textContent = liFmtNum(detail.comments);
    document.getElementById('liFavCount').textContent = liFmtNum(detail.favorites);
    document.getElementById('liShareCount').textContent = liFmtNum(detail.shares);
    document.getElementById('liCommentTotal').textContent = detail.comments;

    /* ---------- 评论区渲染 ---------- */
    const listEl = document.getElementById('liCommentList');
    listEl.innerHTML = comments.list
      .map(function (c, index) {
        return (
          '<li class="li_comment">' +
            '<span class="li_comment_avatar"><img src="' + c.avatar + '" alt="' + c.name + '"></span>' +
            '<div class="li_comment_body">' +
              '<p class="li_comment_name">' + c.name + '</p>' +
              '<p class="li_comment_text">' + c.text + '</p>' +
              '<div class="li_comment_time">' +
                '<span>' + c.time + '</span>' +
                '<button class="li_comment_like' + (c.liked ? ' li_rail_btn--active' : '') +
                  '" type="button" data-index="' + index + '">' +
                  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.6c0 5.3-8.8 11-8.8 11S3.2 13.9 3.2 8.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.8 1.6Z"/></svg>' +
                  '<span>' + c.like + '</span>' +
                '</button>' +
              '</div>' +
            '</div>' +
          '</li>'
        );
      })
      .join('');

    /* ---------- 点赞（JS 效果 1） ---------- */
    const liBtnLike = document.getElementById('liBtnLike');
    let liked = false;
    let liLikeCount = detail.likes;

    liBtnLike.addEventListener('click', function () {
      liked = !liked;
      liLikeCount += liked ? 1 : -1;
      liBtnLike.classList.toggle('li_rail_btn--active', liked);
      document.getElementById('liLikeCount').textContent = liFmtNum(liLikeCount);
      liToast(liked ? '已点赞' : '已取消点赞');
    });

    /* ---------- 收藏（JS 效果 2） ---------- */
    const liBtnFav = document.getElementById('liBtnFav');
    let faved = false;
    let liFavCount = detail.favorites;

    liBtnFav.addEventListener('click', function () {
      faved = !faved;
      liFavCount += faved ? 1 : -1;
      liBtnFav.classList.toggle('li_rail_btn--active', faved);
      document.getElementById('liFavCount').textContent = liFmtNum(liFavCount);
      liToast(faved ? '已收藏到「我的收藏」' : '已取消收藏');
    });

    /* ---------- 关注作者（JS 效果 3） ---------- */
    const liBtnFollow = document.getElementById('liBtnFollow');
    let following = detail.following;

    liBtnFollow.addEventListener('click', function () {
      following = !following;
      liBtnFollow.textContent = following ? '✓' : '+';
      liBtnFollow.classList.toggle('li_rail_follow--on', following);
      liToast(following ? '已关注 ' + detail.author.name : '已取消关注');
    });

    /* ---------- 评论点赞（JS 效果 4） ---------- */
    listEl.addEventListener('click', function (event) {
      const btn = event.target.closest('.li_comment_like');
      if (!btn) return;

      const index = Number(btn.dataset.index);
      const item = comments.list[index];
      item.liked = !item.liked;
      item.like += item.liked ? 1 : -1;

      btn.classList.toggle('li_rail_btn--active', item.liked);
      btn.querySelector('span').textContent = item.like;
    });
  } catch (err) {
    window.alert('数据加载失败，请通过本地服务器访问');
  }
}

document.addEventListener('DOMContentLoaded', liInitDetail);
