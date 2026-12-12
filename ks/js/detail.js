/* ============================================================
   作者：24001011030 李汶静
   文件：js/detail.js  内容页（三级）—— 详情数据 + 评论区 + 点赞收藏关注（全栈写库）
   说明：
     1. 读取 URL 中的 ?id= 加载对应作品详情（/api/detail/<id>）；
     2. 评论按 work_id 从后端过滤加载（/api/comments?work_id=）；
     3. 点赞 / 收藏 / 关注写入后端 li_interactions 表，刷新后状态保留；
     4. 发表评论写入 li_comments 表，实时回显。
============================================================ */

let liDetailData = null;
let liDetailComments = [];

/**
 * 兜底详情合成：当线上后端未更新（/api/detail 404）时，
 * 用 /api/page/detail 与 /api/works 合成一份可用详情，保证页面不白屏。
 */
async function liFallbackDetail(id) {
  try {
    const [pageRes, worksRes] = await Promise.all([
      liFetchJSON('data/detail.json'),
      liFetchJSON('data/works.json')
    ]);
    const base = pageRes || {};
    /* 尝试用 id 从作品表匹配一张不同的封面与标题 */
    const m = /\/([^/]+)\.(jpg|jpeg|png|webp|svg)$/i.exec(String(id || ''));
    const key = m ? m[1] : '';
    const match = (worksRes.list || []).find(function (w) {
      return String(w.cover || '').indexOf(key) >= 0;
    });
    const detail = JSON.parse(JSON.stringify(base));
    if (match) {
      detail.cover = match.cover;
      detail.title = match.title;
      detail.author = detail.author || {};
      detail.author.name = match.author;
      detail.likes = match.likes || detail.likes;
      detail.id = key || detail.id;
      detail.workId = key || 1;
    }
    return detail;
  } catch (e) {
    return null;
  }
}

async function liInitDetail() {
  const id = liQuery('id', '1');
  const loginUser = liAuth.user();
  const interactionRequest = loginUser && loginUser.role === 'user'
    ? liApi.interactions(id).catch(function () { return { code: -1, data: null }; })
    : Promise.resolve({ code: 0, data: {} });

  try {
    /* ---------- 拉取详情（内含专属评论）+ 互动状态 ---------- */
    const [detailRes, interactRes] = await Promise.all([
      liApi.detailById(id).catch(function () { return { code: 404, data: null }; }),
      interactionRequest
    ]);

    let detail = (detailRes.code === 0 && detailRes.data) ? detailRes.data : null;
    /* 线上后端未更新时自动兜底，保证详情页始终有内容 */
    if (!detail) {
      detail = await liFallbackDetail(id);
    }
    if (!detail) {
      throw new Error(detailRes.message || '详情不存在');
    }
    liDetailData = detail;

    /* 评论优先用详情接口内置的专属评论；没有则回退到通用评论接口 */
    if (Array.isArray(detail.commentList) && detail.commentList.length) {
      liDetailComments = detail.commentList.slice();
    } else {
      try {
        const commentsRes = await liApiRequest(
          '/api/comments?work_id=' + encodeURIComponent(/^\d+$/.test(detail.workId || id) ? detail.workId || id : 1));
        liDetailComments = (commentsRes.data && commentsRes.data.list) || [];
      } catch (e) {
        liDetailComments = [];
      }
    }
    const state = (interactRes.data) || {};

    /* ---------- 渲染视频信息 ---------- */
    const coverEl = document.getElementById('liDetailCover');
    coverEl.src = detail.cover;
    coverEl.alt = detail.title;
    document.title = detail.title + ' - 快手 · 24001011030 李汶静';
    document.getElementById('liDetailText').textContent = detail.title;
    document.getElementById('liDetailAuthor').textContent = '@' + detail.author.name;
    document.getElementById('liDetailMusic').textContent = detail.music;
    document.getElementById('liRailAvatar').src = detail.author.avatar;
    document.getElementById('liLikeCount').textContent = liFmtNum(detail.likes);
    document.getElementById('liCommentCount').textContent = liFmtNum(detail.comments);
    document.getElementById('liFavCount').textContent = liFmtNum(detail.favorites);
    document.getElementById('liShareCount').textContent = liFmtNum(detail.shares);
    document.getElementById('liCommentTotal').textContent = detail.comments;

    /* ---------- 渲染评论区 ---------- */
    liRenderComments();

    /* ---------- 绑定互动按钮（写入后端） ---------- */
    let liked = !!state.like;
    let faved = !!state.favorite;
    let following = !!state.follow;
    let likeCount = detail.likes;
    let favCount = detail.favorites;

    const btnLike = document.getElementById('liBtnLike');
    const btnFav = document.getElementById('liBtnFav');
    const btnFollow = document.getElementById('liBtnFollow');

    function requireInteraction() {
      return liAuth.require('detail.html?id=' + encodeURIComponent(id), 'user');
    }

    async function saveInteraction(kind, value) {
      try {
        const result = await liApi.interact(kind, id, value);
        if (result.code !== 0) {
          liToast(result.message || '操作失败');
          return false;
        }
        return true;
      } catch (err) {
        liToast('操作失败，请检查网络');
        return false;
      }
    }

    btnLike.classList.toggle('li_rail_btn--active', liked);
    btnFav.classList.toggle('li_rail_btn--active', faved);
    btnFollow.textContent = following ? '✓' : '+';
    btnFollow.classList.toggle('li_rail_follow--on', following);

    btnLike.addEventListener('click', async function () {
      if (!requireInteraction()) return;
      const next = !liked;
      if (!await saveInteraction('like', next)) return;
      liked = next;
      likeCount += liked ? 1 : -1;
      btnLike.classList.toggle('li_rail_btn--active', liked);
      document.getElementById('liLikeCount').textContent = liFmtNum(likeCount);
      liToast(liked ? '已点赞' : '已取消点赞');
    });

    btnFav.addEventListener('click', async function () {
      if (!requireInteraction()) return;
      const next = !faved;
      if (!await saveInteraction('favorite', next)) return;
      faved = next;
      favCount += faved ? 1 : -1;
      btnFav.classList.toggle('li_rail_btn--active', faved);
      document.getElementById('liFavCount').textContent = liFmtNum(favCount);
      liToast(faved ? '已收藏到「我的收藏」' : '已取消收藏');
    });

    btnFollow.addEventListener('click', async function () {
      if (!requireInteraction()) return;
      const next = !following;
      if (!await saveInteraction('follow', next)) return;
      following = next;
      btnFollow.textContent = following ? '✓' : '+';
      btnFollow.classList.toggle('li_rail_follow--on', following);
      liToast(following ? '已关注 ' + detail.author.name : '已取消关注');
    });

    /* ---------- 评论点赞（本地状态 + 计数） ---------- */
    const listEl = document.getElementById('liCommentList');
    listEl.addEventListener('click', function (event) {
      const btn = event.target.closest('.li_comment_like');
      if (!btn) return;
      const index = Number(btn.dataset.index);
      const item = liDetailComments[index];
      item.liked = !item.liked;
      item.like += item.liked ? 1 : -1;
      btn.classList.toggle('li_rail_btn--active', item.liked);
      btn.querySelector('span').textContent = item.like;
    });

    /* ---------- 发表评论（写入后端 + 实时回显） ---------- */
    liInitCommentBar(detail);

    /* ---------- 返回按钮：优先返回来源页 ---------- */
    const back = document.querySelector('.li_detail_top a');
    if (back) {
      back.href = 'javascript:void(0)';
      back.addEventListener('click', function () {
        if (document.referrer && document.referrer.indexOf(location.origin) >= 0) {
          history.back();
        } else {
          location.href = 'index.html';
        }
      });
    }
  } catch (err) {
    window.alert('数据加载失败：' + err.message + '（请通过本地服务器访问）');
  }
}

/** 渲染评论列表 */
function liRenderComments() {
  const listEl = document.getElementById('liCommentList');
  if (!listEl) return;
  listEl.innerHTML = liDetailComments
    .map(function (c, index) {
      return (
        '<li class="li_comment">' +
          '<span class="li_comment_avatar"><img src="' + c.avatar + '" alt="' + c.name + '"></span>' +
          '<div class="li_comment_body">' +
            '<p class="li_comment_name">' + c.name + '</p>' +
            '<p class="li_comment_text">' + c.text + '</p>' +
            '<div class="li_comment_time">' +
              '<span>' + (c.time || '刚刚') + '</span>' +
              '<button class="li_comment_like' + (c.liked ? ' li_rail_btn--active' : '') +
                '" type="button" data-index="' + index + '">' +
                '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.6c0 5.3-8.8 11-8.8 11S3.2 13.9 3.2 8.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.8 1.6Z"/></svg>' +
                '<span>' + (c.like || 0) + '</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</li>'
      );
    })
    .join('');
}

/** 把底部静态评论栏改造成可输入、可提交 */
function liInitCommentBar(detail) {
  const bar = document.querySelector('.li_comment_bar');
  if (!bar) return;
  bar.innerHTML =
    '<input class="li_comment_input" id="liCommentInput" type="text" maxlength="200" placeholder="说点什么...">' +
    '<button class="li_comment_send" id="liCommentSend" type="button">发送</button>';

  const input = document.getElementById('liCommentInput');
  const send = document.getElementById('liCommentSend');
  const workId = /^\d+$/.test(String(detail.workId || '')) ? detail.workId : 1;

  async function submit() {
    if (!liAuth.require('detail.html?id=' + encodeURIComponent(liQuery('id', '1')), 'user')) return;
    const text = input.value.trim();
    if (!text) { liToast('请输入评论内容'); return; }
    send.disabled = true;
    try {
      const res = await liApi.addComment(workId, text, '我');
      if (res.code === 0 && res.data) {
        liDetailComments.unshift({
          avatar: res.data.avatar, name: res.data.name, text: res.data.text,
          time: '刚刚', like: 0, liked: false
        });
        liRenderComments();
        document.getElementById('liCommentTotal').textContent = liDetailComments.length + (detail.comments || 0);
        input.value = '';
        liToast('评论发布成功');
      } else {
        liToast(res.message || '评论失败');
      }
    } catch (e) {
      liToast('评论失败，请检查网络');
    } finally {
      send.disabled = false;
    }
  }

  send.addEventListener('click', submit);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); submit(); }
  });
}

document.addEventListener('DOMContentLoaded', liInitDetail);
