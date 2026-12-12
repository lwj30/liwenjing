/* ============================================================
   作者：24001011030 李汶静
   文件：js/goods.js  商品详情 —— 按 URL 参数渲染商品 + 购买提示
============================================================ */

/** 解析查询参数 */
function liGetQuery(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

/** AI 提炼商品卖点（真实调用大模型，失败降级本地演示） */
async function liAiGoodsAnalyze(item) {
  const btn = document.getElementById('liAiGoodsBtn');
  const textEl = document.getElementById('liAiGoodsText');
  const tipEl = document.getElementById('liAiGoodsTip');
  if (!btn || !textEl || !tipEl) return;

  btn.disabled = true;
  btn.textContent = '提炼中…';
  textEl.textContent = '正在分析商品信息，请稍候';

  const result = await liAi.run('goodsSelling', {
    title: item.title,
    brand: item.brand,
    price: item.price,
    stock: item.stock || 0,
    spec: item.spec,
    services: item.services
  });

  textEl.textContent = result.text;
  tipEl.textContent = result.ok
    ? result.record.brand + ' · ' + result.record.model + ' · 耗时 ' + result.record.ms + 'ms' +
      (result.record.usage ? ' · tokens ' + result.record.usage.total_tokens : '')
    : result.error + '，已使用本地演示文案';
  btn.disabled = false;
  btn.textContent = '重新提炼';
}

/** 绑定商品页 AI 面板 */
function liInitAiGoods(item) {
  const btn = document.getElementById('liAiGoodsBtn');
  if (!btn) return;
  btn.addEventListener('click', function () {
    liAiGoodsAnalyze(item);
  });
  liAi.status().then(function () {
    const modeEl = document.getElementById('liAiGoodsMode');
    if (modeEl) modeEl.textContent = liAi.enabled() ? liAi.brandLine() : '本地演示';
  });
}

async function liInitGoods() {
  try {
    const data = await liFetchJSON('data/goods.json');
    const id = Number(liGetQuery('id')) || 1;
    const item = data.list.find(function (g) { return g.id === id; }) || data.list[0];

    document.title = item.title + ' - 快手 · 24001011030 李汶静';
    document.getElementById('liGoodsImg').src = item.image;
    document.getElementById('liGoodsImg').alt = item.title;
    document.getElementById('liGoodsDetailImg').src = item.image;
    document.getElementById('liGoodsTitle').textContent = item.title;
    document.getElementById('liGoodsBrand').textContent = '品牌 · ' + item.brand + ' · ' + item.shop;
    document.getElementById('liGoodsPrice').innerHTML = '<small>¥</small>' + item.price;
    document.getElementById('liGoodsOrigin').textContent = '¥' + item.origin;
    document.getElementById('liGoodsSold').textContent = item.sold;
    document.getElementById('liGoodsSpec').textContent = item.spec;
    document.getElementById('liGoodsServices').textContent = item.services;

    /* 购买 / 加入购物车提示（JS 效果） */
    document.getElementById('liBuyNow').addEventListener('click', function () {
      liToast('已提交订单：¥' + item.price);
    });

    document.getElementById('liAddCart').addEventListener('click', function () {
      liToast('已加入购物车');
    });

    /* AI 购买参考面板 */
    liInitAiGoods(item);
  } catch (err) {
    window.alert('数据加载失败，请通过本地服务器访问');
  }
}

document.addEventListener('DOMContentLoaded', liInitGoods);
