/* ============================================================
   作者：24001011030 李汶静
   文件：js/shop.js  商城首页 —— 分类与商品列表渲染（切换真实换内容）
============================================================ */

/*
 * 每个分类对应不同商品集合。推荐 / 直播精选用后端数据；
 * 其余分类用专属数据（含 AI 生成的分类商品图），保证点击后有可见变化。
 */
const LI_SHOP_CATEGORY_GOODS = {
  '女装': [
    { image: 'img/goods-women.png', brand: '韩版气质风衣', benefit: '秋季新品', cut: '满199减50', price: '89', origin: '199', sold: '3.2万' },
    { image: 'img/goods-03.jpg', brand: '望旧乡针织衫', benefit: '柔软亲肤', cut: '第二件半价', price: '45', origin: '99', sold: '1.8万' },
    { image: 'img/goods-05.jpg', brand: '百搭休闲套装', benefit: '直播专享', cut: '直降40元', price: '59', origin: '129', sold: '2.6万' }
  ],
  '百货': [
    { image: 'img/goods-daily.png', brand: '收纳整理套装', benefit: '居家必备', cut: '买2送1', price: '19.9', origin: '49', sold: '4.1万' },
    { image: 'img/goods-04.jpg', brand: '优+家居', benefit: '品质好物', cut: '限时5折', price: '29', origin: '58', sold: '1.2万' },
    { image: 'img/goods-06.jpg', brand: '多用清洁套装', benefit: '官方授权', cut: '直降20元', price: '16.8', origin: '39', sold: '9800' }
  ],
  '食品': [
    { image: 'img/goods-snack.png', brand: '每日坚果礼盒', benefit: '休闲零食', cut: '第2盒0元', price: '29.9', origin: '69', sold: '5.6万' },
    { image: 'img/goods-02.jpg', brand: '心相印茶语丝享', benefit: '官方授权', cut: '到手共2包', price: '0.01', origin: '3.0', sold: '2.4万' },
    { image: 'img/goods-01.jpg', brand: '全净大师洗衣凝珠', benefit: '超级爆品', cut: '直降6.1元', price: '0.01', origin: '6.2', sold: '1.9万' }
  ],
  '生鲜': [
    { image: 'img/goods-fresh.png', brand: '新鲜草莓葡萄', benefit: '产地直发', cut: '限时秒杀', price: '39.9', origin: '79', sold: '3.8万' },
    { image: 'img/goods-06.jpg', brand: '当日鲜果', benefit: '坏果包赔', cut: '满50减10', price: '25', origin: '45', sold: '1.5万' }
  ]
};

/** 生成商品卡片 HTML（统一走后端图片绝对地址） */
function liGoodsCardHTML(item, index) {
  const img = liImgUrl(item.image || item.cover);
  const id = item.id || ('cat' + index);
  return (
    '<a class="li_goods_card" href="goods.html?id=' + encodeURIComponent(id) + '">' +
      '<span class="li_goods_img"><img src="' + img + '" alt="商品图片"></span>' +
      '<div class="li_goods_body">' +
        '<p class="li_goods_brand"><i>品牌</i>' + item.brand + '</p>' +
        '<p class="li_goods_benefit">' + item.benefit + '<em>' + item.cut + '</em></p>' +
        '<p class="li_goods_price"><span>¥</span><strong>' + item.price + '</strong>' +
          '<del>¥' + item.origin + '</del><b>抢</b></p>' +
        '<p class="li_goods_sales">已售 ' + item.sold + ' 件</p>' +
      '</div>' +
    '</a>'
  );
}

async function liInitShop() {
  const grid = document.getElementById('liGoodsGrid');
  const catBox = document.getElementById('liShopCats');

  try {
    const data = await liFetchJSON('data/shop.json');
    const categories = data.categories || [];
    const recommend = data.list || [];

    /* 分类栏 */
    catBox.innerHTML = categories
      .map(function (name, index) {
        return '<button class="li_shop_cat' + (index === 0 ? ' li_shop_cat--active' : '') +
          '" type="button">' + name + '</button>';
      })
      .join('');

    /** 按分类渲染：推荐=全部，直播精选=倒序，其余取专属数据 */
    function renderCategory(name) {
      let list;
      if (name === '推荐') {
        list = recommend;
      } else if (name === '直播精选') {
        list = recommend.slice().reverse();
      } else {
        list = LI_SHOP_CATEGORY_GOODS[name] || recommend;
      }
      grid.innerHTML = list.map(liGoodsCardHTML).join('');
    }

    renderCategory(categories[0] || '推荐');

    catBox.addEventListener('click', function (event) {
      const btn = event.target.closest('.li_shop_cat');
      if (!btn) return;
      catBox.querySelectorAll('.li_shop_cat').forEach(function (b) {
        b.classList.remove('li_shop_cat--active');
      });
      btn.classList.add('li_shop_cat--active');
      const name = btn.textContent.trim();
      renderCategory(name);
      liToast('已切换到「' + name + '」');
    });
  } catch (err) {
    grid.innerHTML = liEmptyHTML('数据加载失败，请通过本地服务器访问');
  }
}

document.addEventListener('DOMContentLoaded', liInitShop);
