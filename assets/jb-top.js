/* gjdrb.com 全站置顶组件：黑条导航 + 红条订阅。改这一个文件，全站生效。 */
(function(){
  if (document.getElementById('jbt-top')) return;
  var NAV = [
    ['https://gjdrb.com/', '<svg class="jbt-ic" viewBox="0 0 64 64" width="18" height="18" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#b91c1c"/><rect x="13" y="38" width="8" height="14" rx="1.5" fill="#fff" opacity=".75"/><rect x="25" y="30" width="8" height="22" rx="1.5" fill="#fff" opacity=".85"/><rect x="37" y="22" width="8" height="30" rx="1.5" fill="#fff"/><path d="M50 9l2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6-4.5-4.2 6.1-.7z" fill="#facc15"/></svg><b>国家队日报</b><span style="color:#8b949e;margin-left:6px;font-size:12px">gjdrb.com</span>', /^\/(index\.html)?$/],
    ['https://gjdrb.com/guojiadui/', '国家队持仓', /^\/guojiadui\/(?!stock\/)/],
    ['https://gjdrb.com/guojiadui/stock/', '股票持仓', /^\/guojiadui\/stock\//],
    ['https://gjdrb.com/tool/guzhi/', '投资工具', /^\/(tool\/)?(guzhi|fed|wendu|dingtou|huice|tongyou|huigu|yijia)\/|^\/tool\/?$/],
    ['https://gjdrb.com/meigu/', '美股估值', /^\/meigu\//],
    ['https://gjdrb.com/qdii/', 'QDII额度', /^\/qdii\//],
    ['https://gjdrb.com/chigua/', '吃瓜热榜', /^\/chigua\//],
    ['https://gjdrb.com/yangmao/', '美股开户·薅羊毛', /^\/yangmao\//]
  ];
  var BAR_TEXT = '<span class="jbt-d"><span class="jbt-pre">📬 每个交易日早 7:30，<b>上一交易日收盘数据 + 隔夜美股估值</b>直达邮箱 · </span>标准版 ¥199/年 · 高级版 ¥999/年（2026-12-31 前；2027-01-01 起 ¥399 / ¥1999）</span><span class="jbt-m">标准版 ¥199/年 · 高级版 ¥999/年 ·</span>';
  var BAR_LINK = 'https://afdian.com/a/guojiadui';
  var BAR_CTA = '<span class="jbt-d">在</span>爱发电订阅 →';

  var css = ''
   + '.jb-gn,.jb-subbar{display:none!important}'
   + '#jbt-top{position:-webkit-sticky;position:sticky;top:0;z-index:1000;width:100%;margin:0;padding:0}'
   + '#jbt-top .jbt-nav{display:flex;align-items:center;height:32px;margin:0;padding:0 6px;box-sizing:border-box;width:100%;overflow-x:auto;overflow-y:hidden;white-space:nowrap;-webkit-overflow-scrolling:touch;scrollbar-width:none;background:#1f2328;font:13px/32px -apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif}'
   + '#jbt-top .jbt-nav::-webkit-scrollbar{display:none}'
   + '#jbt-top .jbt-nav a{flex:none;display:block;height:32px;line-height:32px;padding:0 11px;color:#c9d1d9;text-decoration:none;font-weight:400}'
   + '#jbt-top .jbt-nav a+a{box-shadow:inset 1px 0 0 #3d444d}'
   + '#jbt-top .jbt-nav a:hover{color:#fff}'
   + '#jbt-top .jbt-ic{vertical-align:-4px;margin-right:5px}#jbt-top .jbt-nav a b{color:#fff;font-weight:700;letter-spacing:.2px}'
   + '#jbt-top .jbt-nav a[aria-current=page]{color:#fff;font-weight:600;background:#2d333b;box-shadow:inset 0 -2px 0 #f0b429}'
   + '#jbt-top .jbt-bar{display:block;background:#b91c1c;color:#fff;text-align:center;font:14px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;padding:6px 10px;margin:0}'
   + '#jbt-top .jbt-bar b{font-weight:700}'
   + '#jbt-top .jbt-bar a{color:#fff;font-weight:700;text-decoration:underline;white-space:nowrap;margin-left:4px}'
   + '#jbt-top .jbt-m{display:none}@media (max-width:1100px){#jbt-top .jbt-pre{display:none}}'
   + '@media (max-width:640px){#jbt-top .jbt-nav{flex-wrap:wrap;height:auto;overflow:visible;white-space:normal;padding:2px 4px;line-height:28px}'
   + '#jbt-top .jbt-nav a{padding:0 8px;height:28px;line-height:28px;font-size:12.5px}#jbt-top .jbt-nav a+a{box-shadow:none}'
   + '#jbt-top .jbt-bar{font-size:12.5px;padding:5px 8px}#jbt-top .jbt-d{display:none}#jbt-top .jbt-m{display:inline}}';

  var path = location.pathname || '/';
  var onMa = /(^|\.)jiba\.cu\.ma$/.test(location.hostname);
  var links = '';
  for (var i = 0; i < NAV.length; i++) {
    var cur = onMa && NAV[i][2].test(path) ? ' aria-current="page"' : '';
    links += '<a href="' + NAV[i][0] + '"' + cur + '>' + NAV[i][1] + '</a>';
  }
  var html = '<style id="jbt-css">' + css + '</style>'
   + '<div id="jbt-top"><nav class="jbt-nav" aria-label="全站导航">' + links + '</nav>'
   + '<div class="jbt-bar">' + BAR_TEXT + ' <a href="' + BAR_LINK + '" target="_blank" rel="noopener">' + BAR_CTA + '</a></div></div>';

  var me = document.currentScript;
  if (me && me.parentNode && document.body && me.parentNode === document.body) {
    me.insertAdjacentHTML('afterend', html);
  } else if (document.body) {
    document.body.insertAdjacentHTML('afterbegin', html);
  } else {
    document.addEventListener('DOMContentLoaded', function(){ document.body.insertAdjacentHTML('afterbegin', html); });
  }

  // 网站图标（favicon）
  try {
    var hd = document.head || document.getElementsByTagName('head')[0];
    if (hd && !document.querySelector('link[href*="favicon.svg"]')) {
      var ol = document.querySelectorAll('link[rel~="icon"]');
      for (var k = 0; k < ol.length; k++) ol[k].parentNode.removeChild(ol[k]);
      var lk = document.createElement('link'); lk.rel = 'icon'; lk.type = 'image/svg+xml'; lk.href = 'https://gjdrb.com/favicon.svg'; hd.appendChild(lk);
    }
  } catch (e) {}

  // 自动补引用：每个浏览器会话最多触发一次，服务器端再限流为最多每 10 分钟跑一次
  try {
    if (!sessionStorage.getItem('jbt_auto')) {
      sessionStorage.setItem('jbt_auto', '1');
      if (navigator.sendBeacon) navigator.sendBeacon('https://jiba.cu.ma/_jbtools/auto.php');
    }
  } catch (e) {}

  // 国家队首页：加载「份额走势」图组件
  try {
    if (/^\/guojiadui\/(index\.html)?$/.test(location.pathname)) {
      var sc = document.createElement('script'); sc.src = 'https://gjdrb.com/guojiadui/assets/share-trend.js?v=20261206h'; sc.defer = true; document.head.appendChild(sc);
    }
  } catch (e) {}

  // 全站图表水印（2026-12-09 第四版 wm4，James：每张图恰好一个、同一模板、同样大小）。全站只有这一处画水印：
  // 发布程序不再往页面里烘焙水印、gjd.js 不再在 canvas 上画、指数估值详情页的旧内联脚本已删；旧页面/旧缓存里残留的
  // <use href="#jbwm">、path[data-jbwm]（指数估值详情页旧内联脚本，图宽 30%、画在最上层）、旧文字水印一律删掉，换成本脚本的一个。
  // 规格 hard/wm_spec.json（常量由 hard/sync_wm.py 生成）：gjdrb.com 轮廓路径、不旋转、#8a8f98 透明度 .14、
  // 固定渲染宽度 WMS.px 个 CSS 像素（不再按图宽百分比，手机/电脑、各栏目一样大），图表区水平居中、46% 高度，画在数据下面。
  // 图表尺寸变化（旋转屏幕、切换 PE/PB、展开标签页）时按新尺寸重算。
  try {
    var WMD = 'M46 -9Q42 -4 38 -2Q33 0 28 0Q18 0 11 -8Q4 -16 4 -28Q4 -40 11 -48Q18 -56 28 -56Q33 -56 38 -54Q42 -51 46 -47V-55H63V-6Q63 8 55 15Q47 22 31 22Q26 22 21 21Q16 20 11 18V5Q16 7 20 9Q25 10 29 10Q38 10 42 6Q46 2 46 -6ZM34 -43Q29 -43 26 -39Q23 -35 23 -28Q23 -20 26 -17Q28 -13 34 -13Q40 -13 43 -17Q46 -21 46 -28Q46 -35 43 -39Q40 -43 34 -43ZM80 -55H97V-1Q97 10 92 16Q87 22 77 22H68V10H71Q76 10 78 8Q80 6 80 -1ZM80 -76H97V-62H80ZM151 -47V-76H169V0H151V-8Q148 -3 144 -1Q139 1 133 1Q123 1 117 -7Q110 -15 110 -27Q110 -40 117 -48Q123 -56 133 -56Q139 -56 143 -54Q148 -51 151 -47ZM140 -11Q146 -11 149 -15Q151 -19 151 -27Q151 -35 149 -39Q146 -43 140 -43Q134 -43 131 -39Q128 -35 128 -27Q128 -19 131 -15Q134 -11 140 -11ZM226 -40Q224 -41 222 -41Q220 -42 217 -42Q211 -42 207 -38Q203 -33 203 -25V0H186V-55H203V-46Q207 -51 211 -54Q215 -56 222 -56Q222 -56 223 -56Q224 -56 226 -56ZM264 -11Q270 -11 273 -15Q276 -19 276 -27Q276 -35 273 -39Q270 -43 264 -43Q259 -43 256 -39Q253 -35 253 -27Q253 -20 256 -15Q259 -11 264 -11ZM253 -47Q256 -51 261 -54Q265 -56 271 -56Q281 -56 287 -48Q294 -40 294 -27Q294 -15 287 -7Q281 1 271 1Q265 1 261 -1Q256 -3 253 -8V0H235V-76H253ZM309 -19H326V0H309ZM389 -53V-39Q385 -41 382 -42Q378 -44 374 -44Q367 -44 363 -39Q359 -35 359 -27Q359 -20 363 -15Q367 -11 374 -11Q378 -11 382 -12Q386 -14 389 -16V-2Q385 0 381 1Q376 1 372 1Q357 1 349 -6Q341 -14 341 -27Q341 -41 349 -48Q357 -56 372 -56Q376 -56 381 -55Q385 -54 389 -53ZM430 -44Q424 -44 421 -39Q418 -35 418 -27Q418 -19 421 -15Q424 -11 430 -11Q436 -11 439 -15Q442 -19 442 -27Q442 -35 439 -39Q436 -44 430 -44ZM430 -56Q444 -56 452 -48Q460 -41 460 -27Q460 -14 452 -6Q444 1 430 1Q416 1 408 -6Q400 -14 400 -27Q400 -41 408 -48Q416 -56 430 -56ZM523 -46Q527 -51 531 -53Q536 -56 541 -56Q551 -56 556 -50Q561 -44 561 -33V0H543V-29Q543 -29 543 -30Q543 -31 543 -32Q543 -38 541 -40Q540 -43 536 -43Q531 -43 528 -39Q525 -35 525 -27V0H508V-29Q508 -38 506 -40Q505 -43 501 -43Q496 -43 493 -39Q490 -35 490 -27V0H473V-55H490V-47Q493 -51 498 -54Q502 -56 507 -56Q512 -56 517 -53Q521 -51 523 -46Z', WMW = 568.5, WMS = {px: 80, minw: 150, minh: 60, cx: 0.5, cy: 0.46, asc: 76, dsc: 22, fill: '#8a8f98', op: 0.14}, NS = 'http://www.w3.org/2000/svg';
    var WMSEL = 'use[href="#jbwm"],use[*|href="#jbwm"],path.jbwm-p,path[data-jbwm],text.jbwm-t';
    var num = function(e, k){ var v = e.getAttribute(k); if (v == null) return null; v = String(v).trim(); return /%$/.test(v) ? -parseFloat(v) : parseFloat(v); };
    // 用户坐标 → CSS 像素的缩放（x, y）
    var wmK = function(sv, vb, r){
      if (!vb) { var aw = sv.width && sv.width.baseVal ? sv.width.baseVal.value : 0, ah = sv.height && sv.height.baseVal ? sv.height.baseVal.value : 0;
        return [aw > 0 ? r.width / aw : 1, ah > 0 ? r.height / ah : 1]; }
      var kx = r.width / vb.width, ky = r.height / vb.height, par = (sv.getAttribute('preserveAspectRatio') || '').trim();
      if (/^none/.test(par)) return [kx, ky];
      var k = /slice/.test(par) ? Math.max(kx, ky) : Math.min(kx, ky); return [k, k];
    };
    var wmXf = function(x0, y0, w, h, kx, ky){
      var s = WMS.px / WMW, sx = s / kx, sy = s / ky;
      return 'translate(' + (x0 + w * WMS.cx - WMW * sx / 2).toFixed(2) + ' ' + (y0 + h * WMS.cy + (WMS.asc - WMS.dsc) / 2 * sy).toFixed(2) + ') scale(' + sx.toFixed(4) + ' ' + sy.toFixed(4) + ')';
    };
    var wmNew = function(){
      var e = document.createElementNS(NS, 'path');
      e.setAttribute('d', WMD); e.setAttribute('class', 'jbwm-p'); e.setAttribute('data-jbwm', '4');
      e.setAttribute('fill', WMS.fill); e.setAttribute('fill-opacity', String(WMS.op)); e.setAttribute('pointer-events', 'none'); e.setAttribute('aria-hidden', 'true');
      return e;
    };
    // 数据下面的位置：跳过开头的 title/desc/defs/style/metadata，再跳过整幅背景 <rect>
    var wmSlot = function(sv, w, h, mark){
      var c = sv.firstElementChild;
      while (c && (c === mark || /^(title|desc|defs|style|metadata)$/i.test(c.tagName))) c = c.nextElementSibling;
      if (c && c.tagName.toLowerCase() === 'rect') {
        var rw = num(c, 'width'), rh = num(c, 'height'), x = num(c, 'x') || 0, y = num(c, 'y') || 0;
        var full = function(v, t){ return v != null && (v <= -90 || (v > 0 && v >= 0.9 * t)); };
        if (full(rw, w) && full(rh, h) && Math.abs(x) <= 0.05 * w && Math.abs(y) <= 0.05 * h) { c = c.nextElementSibling; while (c === mark) c = c.nextElementSibling; }
      }
      return c;
    };
    var RO = window.ResizeObserver ? new ResizeObserver(function(){ wmLater(); }) : null, seen = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
    var watch = function(e){ if (RO && seen && !seen.has(e)) { seen.add(e); RO.observe(e); } };
    var wmMark = function(){
      [].forEach.call(document.querySelectorAll('div.jbwm.c'), function(e){ e.parentNode && e.parentNode.removeChild(e); });
      [].forEach.call(document.querySelectorAll('svg'), function(sv){
        if (sv.closest('#jbt-top') || sv.getAttribute('class') === 'jbwm' || (sv.parentElement && sv.parentElement.closest('svg'))) return;
        var ms = [].slice.call(sv.querySelectorAll(WMSEL)), mk = null, i;
        for (i = 0; i < ms.length; i++) if (!mk && ms[i].getAttribute('class') === 'jbwm-p' && ms[i].getAttribute('data-jbwm') === '4' && ms[i].parentNode === sv) mk = ms[i];
        for (i = 0; i < ms.length; i++) if (ms[i] !== mk && ms[i].parentNode) ms[i].parentNode.removeChild(ms[i]);
        var r = sv.getBoundingClientRect(), cls = sv.getAttribute('class') || '';
        var isChart = ms.length > 0 || /(^|\s)(svgc|s-svg)(\s|$)/.test(cls) ? (r.width >= WMS.minw && r.height >= WMS.minh) : (r.width >= 240 && r.height >= 120);
        if (!isChart) { if (mk && r.width > 0) mk.parentNode.removeChild(mk); if (r.width === 0 && ms.length) watch(sv); return; }
        watch(sv);
        var vb = sv.viewBox && sv.viewBox.baseVal && sv.viewBox.baseVal.width ? sv.viewBox.baseVal : null;
        var w = vb ? vb.width : (sv.width && sv.width.baseVal && sv.width.baseVal.value) || r.width, h = vb ? vb.height : (sv.height && sv.height.baseVal && sv.height.baseVal.value) || r.height;
        var k = wmK(sv, vb, r);
        if (!mk) mk = wmNew();
        var xf = wmXf(vb ? vb.x : 0, vb ? vb.y : 0, w, h, k[0], k[1]);
        if (mk.getAttribute('transform') !== xf) mk.setAttribute('transform', xf);
        var slot = wmSlot(sv, w, h, mk);
        if (mk.parentNode !== sv || (slot ? mk.nextElementSibling !== slot : sv.lastElementChild !== mk)) sv.insertBefore(mk, slot);
      });
      [].forEach.call(document.querySelectorAll('canvas'), function(cv){
        var p = cv.parentNode; if (!p) return;
        var ov = p.querySelectorAll(':scope > svg.jbwm'), i;
        if (cv.hasAttribute('data-jbwm')) { for (i = 0; i < ov.length; i++) p.removeChild(ov[i]); return; } // 旧缓存的 gjd.js 自己画了
        for (i = ov.length - 1; i >= 1; i--) p.removeChild(ov[i]);
        var w = cv.offsetWidth, h = cv.offsetHeight;
        if (w < WMS.minw || h < WMS.minh) { if (w > 0 && ov.length) p.removeChild(ov[0]); watch(cv); return; }
        watch(cv);
        var o = ov[0];
        if (!o) {
          // canvas 背景透明 → 水印放在 canvas 下面（数据盖住水印）；背景不透明才只能盖在上面
          var below = true;
          try { var g = cv.getContext && cv.getContext('2d'); if (g && cv.width && cv.height) { var d = g.getImageData(0, 0, cv.width, cv.height).data, n = 0, q = 0, st = Math.max(4, Math.floor(d.length / 4 / 400)) * 4;
            for (var j = 3; j < d.length; j += st) { n++; if (d[j] > 200) q++; } below = q < n * 0.8; } } catch (e) {}
          if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
          if (below && getComputedStyle(cv).position === 'static') { cv.style.position = 'relative'; cv.style.zIndex = '1'; }
          o = document.createElementNS(NS, 'svg'); o.setAttribute('class', 'jbwm'); o.setAttribute('aria-hidden', 'true'); o.setAttribute('data-below', below ? '1' : '0');
          o.appendChild(wmNew()); p.insertBefore(o, below ? cv : null);
        }
        var bl = o.getAttribute('data-below') !== '0';
        o.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        o.setAttribute('style', 'position:absolute;left:' + cv.offsetLeft + 'px;top:' + cv.offsetTop + 'px;width:' + w + 'px;height:' + h + 'px;pointer-events:none;z-index:' + (bl ? 0 : 2));
        var pa = o.querySelector('path'); if (pa) pa.setAttribute('transform', wmXf(0, 0, w, h, 1, 1));
      });
    };
    var wmT = null;
    var wmLater = function(){ clearTimeout(wmT); wmT = setTimeout(wmMark, 120); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wmLater); else wmLater();
    addEventListener('load', wmLater); addEventListener('resize', wmLater);
    if (window.MutationObserver) new MutationObserver(function(ms){
      for (var i = 0; i < ms.length; i++) { var a = ms[i].addedNodes; for (var j = 0; j < a.length; j++) { var n = a[j]; if (n.nodeType === 1 && n.getAttribute('class') !== 'jbwm' && (/^(svg|canvas|use|path|text)$/i.test(n.tagName) || (n.querySelector && n.querySelector('svg,canvas')))) { if (/^(path|use|text)$/i.test(n.tagName) && !(n.matches && n.matches(WMSEL)) ) continue; if (n.getAttribute('data-jbwm') === '4') continue; wmLater(); return; } } }
    }).observe(document.documentElement, {childList: true, subtree: true});
  } catch (e) {}
})();
/* 慢网兜底：注册 /sw.js（网络 4 秒没响应时先显示上次缓存的页面） */
(function(){try{if('serviceWorker' in navigator&&location.hostname==='jiba.cu.ma'&&location.protocol==='https:'){addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});}}catch(e){}})();
