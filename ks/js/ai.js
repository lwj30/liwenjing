/* ============================================================
   项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
   作者：24001011030 李汶静
   时间：2026-12-06
   文件：js/ai.js  详情页 AI 智能摘要
   说明：
     1. 默认使用「本地演示模式」，基于详情与热评数据生成摘要，无需联网；
     2. 在 LI_AI_CONFIG 中填写兼容 OpenAI Chat Completions 的
        endpoint / apiKey / model 后，自动切换为在线大模型；
     3. 在线调用失败时自动回退本地演示，保证功能可用。
============================================================ */

/* 在线模型配置：留空即使用本地演示模式 */
const LI_AI_CONFIG = {
  endpoint: '',
  apiKey: '',
  model: ''
};

(function () {
  function liAiFormat(value) {
    return typeof liFmtNum === 'function' ? liFmtNum(value) : String(value);
  }

  /** 本地演示摘要：基于作品数据 + 热评拼接，不编造事实 */
  function liAiDemoSummary(detail, comments) {
    const title = String(detail.title || '').replace(/[「」]/g, '');
    const hot = comments && comments.list && comments.list[0];
    let text = '这条作品由 @' + detail.author.name + ' 发布，主题围绕「' + title + '」，' +
      '目前获得 ' + liAiFormat(detail.likes) + ' 次点赞、' + liAiFormat(detail.comments) + ' 条评论。';
    if (hot) {
      text += '评论区讨论度最高的是：“' + hot.text + '”。';
    }
    text += '整体属于生活分享类短视频，适合碎片时间观看。';
    return text;
  }

  /** 调用兼容 OpenAI 的在线模型 */
  async function liAiOnline(detail, comments) {
    const hot = comments && comments.list && comments.list[0];
    const controller = new AbortController();
    const timer = setTimeout(function () {
      controller.abort();
    }, 12000);

    try {
      const response = await fetch(LI_AI_CONFIG.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + LI_AI_CONFIG.apiKey
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: LI_AI_CONFIG.model,
          temperature: 0.6,
          messages: [
            {
              role: 'system',
              content: '你是短视频平台的摘要助手。请用 2-3 句中文概括作品内容，并点出互动亮点，不要编造事实。'
            },
            {
              role: 'user',
              content: '标题：' + detail.title +
                '\n作者：' + detail.author.name +
                '\n点赞：' + detail.likes +
                '\n评论：' + detail.comments +
                (hot ? '\n热评：' + hot.text : '')
            }
          ]
        })
      });

      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      const content = data && data.choices && data.choices[0] &&
        data.choices[0].message && data.choices[0].message.content;
      if (!content) throw new Error('返回内容为空');
      return String(content).trim();
    } finally {
      clearTimeout(timer);
    }
  }

  function liAiSetLoading(loading) {
    const card = document.getElementById('liAiCard');
    const btn = document.getElementById('liAiBtn');
    if (!card || !btn) return;
    card.classList.toggle('li_ai_card--loading', loading);
    btn.disabled = loading;
    btn.textContent = loading ? '生成中…' : '重新生成';
  }

  async function liAiGenerate() {
    const textEl = document.getElementById('liAiText');
    const modeEl = document.getElementById('liAiMode');
    const tipEl = document.getElementById('liAiTip');
    if (!textEl) return;

    liAiSetLoading(true);
    textEl.textContent = '正在阅读作品与评论，请稍候';

    let detail;
    let comments;
    try {
      const result = await Promise.all([
        liFetchJSON('data/detail.json'),
        liFetchJSON('data/comments.json')
      ]);
      detail = result[0];
      comments = result[1];
    } catch (err) {
      textEl.textContent = '作品数据加载失败，暂时无法生成摘要。';
      liAiSetLoading(false);
      return;
    }

    const useOnline = LI_AI_CONFIG.endpoint && LI_AI_CONFIG.apiKey && LI_AI_CONFIG.model;

    if (useOnline) {
      try {
        const summary = await liAiOnline(detail, comments);
        textEl.textContent = summary;
        modeEl.textContent = '在线模型';
        tipEl.textContent = '由大模型实时生成';
        liAiSetLoading(false);
        return;
      } catch (err) {
        tipEl.textContent = '在线模型调用失败，已切换本地演示';
      }
    } else {
      /* 本地演示保留短暂阅读动效，便于观察加载状态 */
      await new Promise(function (resolve) {
        setTimeout(resolve, 650);
      });
      tipEl.textContent = '未配置模型时使用本地演示模式';
    }

    textEl.textContent = liAiDemoSummary(detail, comments);
    modeEl.textContent = '本地演示';
    liAiSetLoading(false);
  }

  function liInitAi() {
    const btn = document.getElementById('liAiBtn');
    if (!btn) return;
    btn.addEventListener('click', liAiGenerate);
  }

  document.addEventListener('DOMContentLoaded', liInitAi);
})();
