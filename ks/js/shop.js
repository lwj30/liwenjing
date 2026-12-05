/* ============================================================
   作者：24001011030 李汶静
   文件：js/shop.js  商城首页 —— 分类与商品列表渲染
============================================================ */

async function liInitShop() {
  const grid = document.getElementById('liGoodsGrid');
  const catBox = document.getElementById('liShopCats');

  try {
    const data = await liFetchJSON('data/shop.json');

    /* 分类栏 */
    catBox.innerHTML = data.categories
      .map(function (name, index) {
        return '<button class="li_shop_cat' + (index === 0 ? ' li_shop_cat--active' : '') +
          '" type="button">' + name + '</button>';
      })
      .join('');

    catBox.addEventListener('click', function (event) {
      const btn = event.target.closest('.li_shop_cat');
      if (!btn) return;
      catBox.querySelectorAll('.li_shop_cat').forEach(function (b) {
        b.classList.remove('li_shop_cat--active');
      });
      btn.classList.add('li_shop_cat--active');
      liToast('已切换到「' + btn.textContent.trim() + '」');
    });

    /* 商品卡片 */
    grid.innerHTML = data.list
      .map(function (item) {
        return (
          '<a class="li_goods_card" href="goods.html?id=' + item.id + '">' +
            '<span class="li_goods_img"><img src="' + item.image + '" alt="商品图片"></span>' +
            '<div class="li_goods_body">' +
              '<p class="li_goods_brand"><i>品牌</i>' + item.brand + '</p>' +
              '<p class="li_goods_benefit">' + item.benefit + '<em>' + item.cut + '</em></p>' +
              '<p class="li_goods_price"><span>¥</span><strong>' + item.price + '</strong>' +
                '<del>¥' + item.origin + '</del><b>抢</b></p>' +
              '<p class="li_goods_sales">已售 ' + item.sold + ' 件</p>' +
            '</div>' +
          '</a>'
        );
      })
      .join('');
  } catch (err) {
    grid.innerHTML = liEmptyHTML('数据加载失败，请通过本地服务器访问');
  }
}

document.addEventListener('DOMContentLoaded', liInitShop);
