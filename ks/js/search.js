/* ============================================================
   作者：24001011030 李汶静
   文件：js/search.js  搜索页 —— 关键词实时过滤（防抖）
============================================================ */

let liSearchAll = [];

/** 转义正则特殊字符 */
function liEscapeReg(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** 关键词高亮 */
function liHighlight(text, keyword) {
  if (!keyword) return text;
  const reg = new RegExp('(' + liEscapeReg(keyword) + ')', 'gi');
  return text.replace(reg, '<em>$1</em>');
}

/** 渲染搜索结果 */
function liRenderSearch(keyword) {
  const results = document.getElementById('liSearchResults');
  const empty = document.getElementById('liSearchEmpty');
  const def = document.getElementById('liSearchDefault');

  const kw = keyword.trim();
  if (!kw) {
    def.hidden = false;
    results.hidden = true;
    empty.hidden = true;
    results.innerHTML = '';
    return;
  }

  const list = liSearchAll.filter(function (item) {
    return item.title.indexOf(kw) >= 0 || item.author.indexOf(kw) >= 0;
  });

  def.hidden = true;

  if (!list.length) {
    results.hidden = true;
    empty.hidden = false;
    return;
  }

  empty.hidden = true;
  results.hidden = false;
  results.innerHTML = list
    .map(function (item) {
      const m = /\/([^/]+)\.(jpg|jpeg|png|webp|svg)$/i.exec(String(item.cover || ''));
      const cid = (m ? m[1] : '') || String(item.id || 'cover-ally');
      return (
        '<li class="li_result" data-go="detail" data-id="' + cid + '">' +
          '<span class="li_result_thumb"><img src="' + item.cover + '" alt="' + item.title + '"></span>' +
          '<div class="li_result_body">' +
            '<p class="li_result_title">' + liHighlight(item.title, kw) + '</p>' +
            '<p class="li_result_meta">' + item.author + ' · ' + item.type + '</p>' +
          '</div>' +
        '</li>'
      );
    })
    .join('');
}

async function liInitSearch() {
  const input = document.getElementById('liSearchInput');
  const hotBox = document.getElementById('liHotChips');
  const historyBox = document.getElementById('liHistoryChips');

  try {
    const data = await liFetchJSON('data/search.json');
    liSearchAll = data.list;

    /* 热门搜索 / 搜索历史 */
    hotBox.innerHTML = data.hot
      .map(function (word) {
        return '<button class="li_chip" type="button" data-word="' + word + '">' + word + '</button>';
      })
      .join('');

    historyBox.innerHTML = data.history
      .map(function (word) {
        return '<button class="li_chip" type="button" data-word="' + word + '">' + word + '</button>';
      })
      .join('');

    /* 点击标签直接搜索 */
    document.querySelectorAll('.li_chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        input.value = chip.dataset.word;
        liRenderSearch(input.value);
      });
    });

    /* 输入实时过滤 + 防抖（JS 效果 7） */
    let timer = null;
    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        liRenderSearch(input.value);
      }, 200);
    });

    /* 搜索结果可点击进入详情（委托到结果容器，覆盖动态渲染） */
    liBindGo(document.getElementById('liSearchResults'));

    /* ---------- AI 智能联想（真实调用大模型） ---------- */
    async function liAiSuggestRun() {
      const box = document.getElementById('liAiChips');
      const btn = document.getElementById('liAiSearchBtn');
      const tip = document.getElementById('liAiSearchTip');
      if (!box || !btn || !tip) return;
      const kw = (input.value || '').trim() || '猫咪吃饭';

      btn.disabled = true;
      btn.textContent = '联想中…';
      box.innerHTML = '<span class="li_ai_tip">正在生成关键词，请稍候</span>';

      const result = await liAi.run('searchIntent', { kw: kw });
      const words = result.text
        .split(/[、,，\n]/)
        .map(function (word) {
          return word.replace(/^[\s\d.．、-]+/, '').trim();
        })
        .filter(function (word) {
          return word && word.length <= 12;
        })
        .slice(0, 5);

      box.innerHTML = words
        .map(function (word) {
          return '<button class="li_chip" type="button" data-word="' + word + '">' + word + '</button>';
        })
        .join('');

      box.querySelectorAll('.li_chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          input.value = chip.dataset.word;
          liRenderSearch(input.value);
        });
      });

      tip.textContent = result.ok
        ? result.record.brand + ' · ' + result.record.model + ' · 耗时 ' + result.record.ms + 'ms'
        : result.error + '，已使用本地演示关键词';
      btn.disabled = false;
      btn.textContent = '重新联想';
    }

    const aiBtn = document.getElementById('liAiSearchBtn');
    if (aiBtn) aiBtn.addEventListener('click', liAiSuggestRun);
    liAi.status().then(function () {
      const modeEl = document.getElementById('liAiSearchMode');
      if (modeEl) modeEl.textContent = liAi.enabled() ? liAi.brandLine() : '本地演示';
    });
  } catch (err) {
    document.getElementById('liSearchEmpty').hidden = false;
    document.getElementById('liSearchEmpty').textContent = '数据加载失败，请通过本地服务器访问';
  }
}

document.addEventListener('DOMContentLoaded', liInitSearch);
