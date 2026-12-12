/* ============================================================
   项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
   作者：24001011030 李汶静
   时间：2026-12-12
   文件：js/ai.js  大模型调用客户端 + 详情页 AI 摘要
   说明：
     1. 前端不保存 API Key，全部通过后端代理 /api/ai/chat 调用智谱 GLM；
     2. liAi.chat(task, vars) 按 js/ai-prompts.js 的任务发送请求，
        返回模型回复、真实模型名、耗时与 token 用量；
     3. 每次调用写入 localStorage（li_ai_trace_v1），页面可展示调用记录，
        便于截图证明「调用成功 + 品牌 + 模型 + 耗时」；
     4. 服务端未配置密钥或调用失败时，自动降级为同任务的本地演示文案。
============================================================ */

const LI_AI_TRACE_KEY = 'li_ai_trace_v1';
const LI_AI_TRACE_MAX = 20;

const liAi = {
  /** 读取服务端 AI 状态（是否接入、品牌、模型），结果缓存一次 */
  status: async function () {
    if (this._status) return this._status;
    const fallback = { enabled: false, brand: LI_AI_CONFIG.brand, model: LI_AI_CONFIG.model };
    try {
      const result = await liApiRequest(LI_AI_CONFIG.statusPath, { auth: false });
      this._status = (result.code === 0 && result.data) ? result.data : fallback;
    } catch (err) {
      this._status = fallback;
    }
    return this._status;
  },

  /** 是否已由服务端接入真实模型 */
  enabled: function () {
    return this._status ? Boolean(this._status.enabled) : false;
  },

  /** 品牌 + 模型，用于界面标识与截图证据 */
  brandLine: function () {
    const status = this._status || {};
    return (status.brand || LI_AI_CONFIG.brand) + ' · ' + (status.model || LI_AI_CONFIG.model);
  },

  /** 读取历史调用记录（最新的在前） */
  traces: function () {
    try {
      const list = JSON.parse(localStorage.getItem(LI_AI_TRACE_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (err) {
      return [];
    }
  },

  /** 保存一条调用记录，最多保留 20 条 */
  saveTrace: function (record) {
    const list = this.traces();
    list.unshift(record);
    localStorage.setItem(LI_AI_TRACE_KEY, JSON.stringify(list.slice(0, LI_AI_TRACE_MAX)));
  },

  /** 清空调用记录 */
  clearTrace: function () {
    localStorage.removeItem(LI_AI_TRACE_KEY);
  },

  /**
   * 调用大模型
   * @param {string} task LI_AI_PROMPTS 中的任务键
   * @param {object} vars 业务数据，供提示词模板使用
   * @returns {Promise<{ok:boolean, text:string, record:object}>}
   */
  chat: async function (task, vars) {
    const preset = LI_AI_PROMPTS[task];
    if (!preset) throw new Error('未定义的 AI 任务：' + task);

    const prompt = preset.user(vars);
    const started = Date.now();
    const result = await liApiRequest(LI_AI_CONFIG.chatPath, {
      method: 'POST',
      auth: false,
      body: {
        task: task,
        temperature: LI_AI_CONFIG.temperature,
        messages: [
          { role: 'system', content: preset.system },
          { role: 'user', content: prompt }
        ]
      }
    });

    if (result.code !== 0 || !result.data || !result.data.text) {
      throw new Error(result.message || '大模型调用失败');
    }

    const data = result.data;
    const record = {
      task: task,
      name: preset.name,
      brand: data.brand || LI_AI_CONFIG.brand,
      model: data.model || LI_AI_CONFIG.model,
      requestId: data.requestId || '',
      ms: data.ms || (Date.now() - started),
      usage: data.usage || null,
      prompt: prompt,
      reply: data.text,
      time: new Date().toLocaleString('zh-CN')
    };
    this.saveTrace(record);
    return { ok: true, text: data.text, record: record };
  },

  /**
   * 带降级的调用：服务端已接入就真实调用，否则/失败时用本地演示
   * @returns {Promise<{ok:boolean, text:string, record:object|null, error:string}>}
   */
  run: async function (task, vars) {
    const preset = LI_AI_PROMPTS[task];
    const status = await this.status();
    if (status.enabled) {
      try {
        const result = await this.chat(task, vars);
        return { ok: true, text: result.text, record: result.record, error: '' };
      } catch (err) {
        return {
          ok: false,
          text: preset.demo(vars),
          record: null,
          error: err && err.message ? err.message : '调用失败'
        };
      }
    }
    return { ok: false, text: preset.demo(vars), record: null, error: '服务端未配置大模型密钥' };
  }
};

window.liAi = liAi;

/* ==========================================================
   详情页「AI 智能摘要」交互
=========================================================== */
(function () {
  /** 取当前详情页真实数据：优先用 detail.js 已渲染的数据，其次回退接口 */
  async function liAiReadDetail() {
    if (typeof liDetailData !== 'undefined' && liDetailData) {
      const comments = (typeof liDetailComments !== 'undefined' && liDetailComments) || [];
      return {
        title: liDetailData.title || '',
        author: (liDetailData.author && liDetailData.author.name) || '快手用户',
        category: liDetailData.category || '生活随拍',
        likes: liDetailData.likes || 0,
        comments: liDetailData.comments || 0,
        hotComment: comments.length ? comments[0].text : ''
      };
    }

    const data = await liFetchJSON('data/detail.json');
    const commentData = await liFetchJSON('data/comments.json');
    const first = commentData && commentData.list && commentData.list[0];
    return {
      title: data.title || '',
      author: (data.author && data.author.name) || '快手用户',
      category: data.category || '生活随拍',
      likes: data.likes || 0,
      comments: data.comments || 0,
      hotComment: first ? first.text : ''
    };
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

    let vars;
    try {
      vars = await liAiReadDetail();
    } catch (err) {
      textEl.textContent = '作品数据加载失败，暂时无法生成摘要。';
      liAiSetLoading(false);
      return;
    }

    const result = await liAi.run('summary', vars);
    textEl.textContent = result.text;

    if (result.ok) {
      modeEl.textContent = '在线模型';
      tipEl.textContent = result.record.model + ' · 耗时 ' + result.record.ms + 'ms' +
        (result.record.usage ? ' · tokens ' + result.record.usage.total_tokens : '');
    } else {
      modeEl.textContent = '本地演示';
      tipEl.textContent = result.error + '，已使用本地演示文案';
    }
    liAiSetLoading(false);
  }

  /** 读取评论区文本（最多 8 条），用于观点提炼 */
  async function liAiReadComments() {
    if (typeof liDetailComments !== 'undefined' && liDetailComments && liDetailComments.length) {
      return liDetailComments.slice(0, 8).map(function (item) {
        return item.text;
      });
    }
    const data = await liFetchJSON('data/comments.json');
    return ((data && data.list) || []).slice(0, 8).map(function (item) {
      return item.text;
    });
  }

  /** 评论观点提炼：真实调用大模型，失败降级本地演示 */
  async function liAiInsightGenerate() {
    const outEl = document.getElementById('liAiInsight');
    const btn = document.getElementById('liAiInsightBtn');
    if (!outEl || !btn) return;

    btn.disabled = true;
    btn.textContent = '分析中…';
    outEl.textContent = '正在归纳评论区观点，请稍候';

    let vars;
    try {
      const detail = await liAiReadDetail();
      vars = { title: detail.title, comments: await liAiReadComments() };
    } catch (err) {
      outEl.textContent = '评论数据加载失败，暂时无法分析。';
      btn.disabled = false;
      btn.textContent = '评论观点';
      return;
    }

    if (!vars.comments.length) {
      outEl.textContent = '这条作品暂无评论，换一条再试试。';
      btn.disabled = false;
      btn.textContent = '评论观点';
      return;
    }

    const result = await liAi.run('commentInsight', vars);
    outEl.textContent = result.text;
    btn.disabled = false;
    btn.textContent = '重新分析';
  }

  function liInitAi() {
    const btn = document.getElementById('liAiBtn');
    if (!btn) return;
    const insightBtn = document.getElementById('liAiInsightBtn');
    const modeEl = document.getElementById('liAiMode');
    const tipEl = document.getElementById('liAiTip');

    /* 先绑定事件，再异步确认服务端是否已接入模型 */
    btn.addEventListener('click', liAiGenerate);
    if (insightBtn) insightBtn.addEventListener('click', liAiInsightGenerate);

    liAi.status().then(function () {
      const ready = liAi.enabled();
      if (modeEl) modeEl.textContent = ready ? liAi.brandLine() : '本地演示';
      if (tipEl) {
        tipEl.textContent = ready
          ? '已接入 ' + liAi.brandLine() + '，点击按钮实时生成'
          : '服务端未配置模型时使用本地演示模式';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', liInitAi);
})();
