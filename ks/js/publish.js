/* ============================================================
   作者：24001011030 李汶静
   文件：js/publish.js  发布页 —— 摄像头权限 + 拍照存草稿
   流程：请求授权 → getUserMedia 预览 → canvas 拍照 →
         localStorage 草稿箱（dataURL）→ 草稿预览 / 删除
============================================================ */

const LI_DRAFT_KEY = 'li_photo_drafts';
let liStream = null;
let liFacingMode = 'environment';
let liLastShot = null;   // 最近一次拍照的 dataURL

const video = document.getElementById('liVideo');
const canvas = document.getElementById('liCanvas');
const permissionBox = document.getElementById('liPermission');
const deniedBox = document.getElementById('liDenied');
const actionsBox = document.getElementById('liPubActions');
const draftsPanel = document.getElementById('liDrafts');

/** 读取草稿箱 */
function liLoadDrafts() {
  try {
    return JSON.parse(localStorage.getItem(LI_DRAFT_KEY) || '[]');
  } catch (e) {
    return [];
  }
}

/** 保存草稿箱 */
function liSaveDrafts(list) {
  localStorage.setItem(LI_DRAFT_KEY, JSON.stringify(list));
  liUpdateDraftCount();
}

/** 更新草稿数量角标 */
function liUpdateDraftCount() {
  const n = liLoadDrafts().length;
  const el = document.getElementById('liDraftCount');
  if (el) el.textContent = n;
}

/** 开启摄像头 */
async function liOpenCamera() {
  try {
    if (liStream) {
      liStream.getTracks().forEach(function (t) { t.stop(); });
    }
    liStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: liFacingMode },
      audio: false
    });
    video.srcObject = liStream;
    await video.play();
    permissionBox.hidden = true;
    deniedBox.hidden = true;
    actionsBox.hidden = false;
  } catch (err) {
    permissionBox.hidden = true;
    deniedBox.hidden = false;
    actionsBox.hidden = true;
  }
}

/** 关闭摄像头（离开页面时） */
function liStopCamera() {
  if (liStream) {
    liStream.getTracks().forEach(function (t) { t.stop(); });
    liStream = null;
  }
}

/** 拍照：把当前视频帧画到 canvas 并导出 dataURL */
function liTakePhoto() {
  if (!video.videoWidth) {
    liToast('摄像头尚未就绪');
    return null;
  }
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
  liLastShot = dataUrl;

  /* 拍完短暂闪一下，模拟快门反馈 */
  const stage = document.getElementById('liPubStage');
  stage.classList.add('li_pub_flash');
  setTimeout(function () { stage.classList.remove('li_pub_flash'); }, 180);
  liToast('拍照成功，点「存草稿」保存');
  return dataUrl;
}

/** 存草稿 */
function liAddDraft() {
  const dataUrl = liLastShot || liTakePhoto();
  if (!dataUrl) return;
  const list = liLoadDrafts();
  list.unshift({
    id: Date.now(),
    data: dataUrl,
    time: new Date().toLocaleString('zh-CN', { hour12: false })
  });
  /* 最多保留 12 张，避免 localStorage 超限 */
  if (list.length > 12) list.length = 12;
  try {
    liSaveDrafts(list);
    liToast('已存入草稿箱');
  } catch (e) {
    liToast('草稿空间不足，请删除部分草稿');
  }
}

/** 渲染草稿网格 */
function liRenderDrafts() {
  const grid = document.getElementById('liDraftsGrid');
  const list = liLoadDrafts();
  if (!list.length) {
    grid.innerHTML = '<p class="li_drafts_empty">还没有草稿，去拍一张吧</p>';
    return;
  }
  grid.innerHTML = list.map(function (d) {
    return (
      '<div class="li_draft_card">' +
        '<img src="' + d.data + '" alt="草稿">' +
        '<button type="button" class="li_draft_del" data-id="' + d.id + '" aria-label="删除">×</button>' +
        '<span class="li_draft_time">' + d.time + '</span>' +
      '</div>'
    );
  }).join('');

  grid.querySelectorAll('.li_draft_del').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const id = Number(btn.dataset.id);
      liSaveDrafts(liLoadDrafts().filter(function (d) { return d.id !== id; }));
      liRenderDrafts();
      liToast('草稿已删除');
    });
  });
}

document.addEventListener('DOMContentLoaded', function () {
  liUpdateDraftCount();

  /* 首次进入显示权限弹窗；检测是否支持摄像头 */
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    permissionBox.hidden = true;
    deniedBox.hidden = false;
  }

  document.getElementById('liAllowBtn').addEventListener('click', liOpenCamera);
  document.getElementById('liDenyBtn').addEventListener('click', function () {
    permissionBox.hidden = true;
    deniedBox.hidden = false;
  });
  document.getElementById('liShutter').addEventListener('click', liTakePhoto);
  document.getElementById('liSwitchCam').addEventListener('click', function () {
    liFacingMode = liFacingMode === 'environment' ? 'user' : 'environment';
    liOpenCamera();
  });
  document.getElementById('liSaveDraft').addEventListener('click', liAddDraft);

  /* 草稿箱切换 */
  document.getElementById('liDraftTab').addEventListener('click', function () {
    liStopCamera();
    permissionBox.hidden = true;
    deniedBox.hidden = true;
    actionsBox.hidden = true;
    draftsPanel.hidden = false;
    liRenderDrafts();
  });
  document.getElementById('liDraftClose').addEventListener('click', function () {
    draftsPanel.hidden = true;
    liOpenCamera();
  });

  window.addEventListener('beforeunload', liStopCamera);
});
