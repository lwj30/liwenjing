/* ============================================================
   项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
   作者：24001011030 李汶静
   时间：2026-12-06
   文件：js/fx.js  登录/注册页背景 canvas 粒子动画
   说明：原生 Canvas 2D，无第三方库；系统开启「减少动态效果」时自动关闭
============================================================ */

(function () {
  function liInitCanvasFx() {
    const canvas = document.querySelector('.li_fx_canvas');
    if (!canvas || !canvas.getContext) return;

    /* 尊重系统「减少动态效果」设置 */
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let dots = [];
    let frameId = 0;

    function createDots() {
      const count = Math.max(14, Math.round(width / 16));
      dots = [];
      for (let i = 0; i < count; i++) {
        dots.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.8 + Math.random() * 1.8,
          vy: 0.15 + Math.random() * 0.5,
          alpha: 0.18 + Math.random() * 0.5,
          red: Math.random() > 0.72
        });
      }
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width || canvas.clientWidth || 480;
      height = rect.height || canvas.clientHeight || 130;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createDots();
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      dots.forEach(function (dot) {
        dot.y -= dot.vy;
        if (dot.y < -4) {
          dot.y = height + 4;
          dot.x = Math.random() * width;
        }
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
        ctx.fillStyle = dot.red
          ? 'rgba(255, 92, 112, ' + dot.alpha + ')'
          : 'rgba(255, 255, 255, ' + dot.alpha * 0.8 + ')';
        ctx.fill();
      });
      frameId = window.requestAnimationFrame(draw);
    }

    function start() {
      if (!frameId) frameId = window.requestAnimationFrame(draw);
    }

    function stop() {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
    }

    resize();
    start();

    window.addEventListener('resize', function () {
      resize();
    });

    /* 页面进入后台时暂停，节省性能 */
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', liInitCanvasFx);
})();
