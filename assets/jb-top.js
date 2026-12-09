/* jiba.cu.ma 全站置顶组件：黑条导航 + 红条订阅。改这一个文件，全站生效。 */
(function(){
  if (document.getElementById('jbt-top')) return;
  var NAV = [
    ['https://jiba.cu.ma/', '<svg class="jbt-ic" viewBox="20 20 120 120" width="18" height="18" aria-hidden="true"><rect x="20" y="20" width="120" height="120" rx="26" fill="#3d444d"/><rect x="44" y="92" width="14" height="26" rx="2" fill="#8b949e"/><rect x="66" y="74" width="14" height="44" rx="2" fill="#8b949e"/><rect x="88" y="58" width="14" height="60" rx="2" fill="#e5534b"/><path d="M44 70 74 52 94 60 118 38" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><b>jiba.cu.ma</b>', /^\/(index\.html)?$/],
    ['https://jiba.cu.ma/guojiadui/', '国家队持仓', /^\/guojiadui\/(?!stock\/)/],
    ['https://jiba.cu.ma/guojiadui/stock/', '股票持仓', /^\/guojiadui\/stock\//],
    ['https://jiba.cu.ma/tool/guzhi/', '投资工具', /^\/(tool\/)?(guzhi|fed|wendu|dingtou|huice|tongyou|huigu|yijia)\/|^\/tool\/?$/],
    ['https://jiba.cu.ma/meigu/', '美股估值', /^\/meigu\//],
    ['https://jiba.cu.ma/qdii/', 'QDII额度', /^\/qdii\//],
    ['https://jiba.cu.ma/chigua/', '吃瓜热榜', /^\/chigua\//],
    ['https://jiba.cu.ma/yangmao/', '美股开户·薅羊毛', /^\/yangmao\//]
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
      var lk = document.createElement('link'); lk.rel = 'icon'; lk.type = 'image/svg+xml'; lk.href = 'https://jiba.cu.ma/favicon.svg'; hd.appendChild(lk);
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
      var sc = document.createElement('script'); sc.src = 'https://jiba.cu.ma/guojiadui/assets/share-trend.js?v=20261206h'; sc.defer = true; document.head.appendChild(sc);
    }
  } catch (e) {}

  // 全站图表水印（2026-12-09 第四版 wm4，James：每张图恰好一个、同一模板、同样大小）。全站只有这一处画水印：
  // 发布程序不再往页面里烘焙水印、gjd.js 不再在 canvas 上画、指数估值详情页的旧内联脚本已删；旧页面/旧缓存里残留的
  // <use href="#jbwm">、path[data-jbwm]（指数估值详情页旧内联脚本，图宽 30%、画在最上层）、旧文字水印一律删掉，换成本脚本的一个。
  // 规格 hard/wm_spec.json（常量由 hard/sync_wm.py 生成）：jiba.cu.ma 轮廓路径、不旋转、#8a8f98 透明度 .14、
  // 固定渲染宽度 WMS.px 个 CSS 像素（不再按图宽百分比，手机/电脑、各栏目一样大），图表区水平居中、46% 高度，画在数据下面。
  // 图表尺寸变化（旋转屏幕、切换 PE/PB、展开标签页）时按新尺寸重算。
  try {
    var WMD = 'M8 -55H26V-1Q26 10 21 16Q15 22 5 22H-3V10H0Q5 10 7 8Q8 6 8 -1ZM8 -76H26V-62H8ZM43 -55H60V0H43ZM43 -76H60V-62H43ZM106 -11Q112 -11 115 -15Q118 -19 118 -27Q118 -35 115 -39Q112 -43 106 -43Q100 -43 97 -39Q94 -35 94 -27Q94 -20 97 -15Q100 -11 106 -11ZM94 -47Q98 -51 102 -54Q107 -56 113 -56Q123 -56 129 -48Q136 -40 136 -27Q136 -15 129 -7Q123 1 113 1Q107 1 102 -1Q98 -3 94 -8V0H77V-76H94ZM173 -25Q168 -25 165 -23Q162 -21 162 -17Q162 -14 164 -12Q167 -10 170 -10Q175 -10 179 -14Q182 -17 182 -23V-25ZM200 -31V0H182V-8Q179 -3 174 -1Q170 1 164 1Q155 1 150 -4Q144 -8 144 -16Q144 -26 151 -31Q158 -35 172 -35H182V-36Q182 -41 179 -42Q176 -44 169 -44Q163 -44 158 -43Q153 -42 149 -40V-53Q155 -55 160 -55Q166 -56 172 -56Q187 -56 193 -50Q200 -44 200 -31ZM218 -19H235V0H218ZM298 -53V-39Q295 -41 291 -42Q287 -44 284 -44Q276 -44 272 -39Q268 -35 268 -27Q268 -20 272 -15Q276 -11 284 -11Q288 -11 291 -12Q295 -14 298 -16V-2Q294 0 290 1Q286 1 281 1Q267 1 258 -6Q250 -14 250 -27Q250 -41 258 -48Q267 -56 281 -56Q286 -56 290 -55Q294 -54 298 -53ZM313 -21V-55H330V-49Q330 -45 330 -38Q330 -31 330 -29Q330 -23 331 -20Q331 -17 332 -15Q333 -14 334 -13Q336 -12 338 -12Q344 -12 347 -16Q350 -20 350 -28V-55H368V0H350V-8Q346 -3 342 -1Q337 1 332 1Q323 1 318 -4Q313 -10 313 -21ZM386 -19H404V0H386ZM473 -46Q476 -51 481 -53Q486 -56 491 -56Q500 -56 505 -50Q510 -44 510 -33V0H493V-29Q493 -29 493 -30Q493 -31 493 -32Q493 -38 491 -40Q489 -43 486 -43Q481 -43 478 -39Q475 -35 475 -27V0H458V-29Q458 -38 456 -40Q454 -43 450 -43Q445 -43 443 -39Q440 -35 440 -27V0H422V-55H440V-47Q443 -51 447 -54Q452 -56 457 -56Q462 -56 467 -53Q471 -51 473 -46ZM551 -25Q546 -25 543 -23Q540 -21 540 -17Q540 -14 542 -12Q545 -10 549 -10Q554 -10 557 -14Q560 -17 560 -23V-25ZM578 -31V0H560V-8Q557 -3 552 -1Q548 1 542 1Q533 1 528 -4Q523 -8 523 -16Q523 -26 529 -31Q536 -35 550 -35H560V-36Q560 -41 557 -42Q554 -44 547 -44Q541 -44 536 -43Q531 -42 527 -40V-53Q533 -55 539 -55Q544 -56 550 -56Q565 -56 571 -50Q578 -44 578 -31Z', WMW = 585.7, WMS = {px: 80, minw: 150, minh: 60, cx: 0.5, cy: 0.46, asc: 76, dsc: 22, fill: '#8a8f98', op: 0.14}, NS = 'http://www.w3.org/2000/svg';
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
