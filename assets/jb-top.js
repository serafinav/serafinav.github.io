/* jiba.cu.ma 全站置顶组件：黑条导航 + 红条订阅。改这一个文件，全站生效。 */
(function(){
  if (document.getElementById('jbt-top')) return;
  var NAV = [
    ['https://jiba.cu.ma/', '<svg class="jbt-ic" viewBox="20 20 120 120" width="18" height="18" aria-hidden="true"><rect x="20" y="20" width="120" height="120" rx="26" fill="#3d444d"/><rect x="44" y="92" width="14" height="26" rx="2" fill="#8b949e"/><rect x="66" y="74" width="14" height="44" rx="2" fill="#8b949e"/><rect x="88" y="58" width="14" height="60" rx="2" fill="#e5534b"/><path d="M44 70 74 52 94 60 118 38" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><b>jiba.cu.ma</b>', /^\/(index\.html)?$/],
    ['https://jiba.cu.ma/guojiadui/', '国家队持仓', /^\/guojiadui\//],
    ['https://jiba.cu.ma/tool/guzhi/', '投资工具', /^\/(tool\/)?(guzhi|fed|wendu|dingtou|huice|tongyou|huigu|yijia)\/|^\/tool\/?$/],
    ['https://jiba.cu.ma/meigu/', '美股估值', /^\/meigu\//],
    ['https://jiba.cu.ma/qdii/', 'QDII额度', /^\/qdii\//],
    ['https://jiba.cu.ma/chigua/', '吃瓜热榜', /^\/chigua\//],
    ['https://jiba.cu.ma/yangmao/', '美股开户·薅羊毛', /^\/yangmao\//]
  ];
  var BAR_TEXT = '📬 每个交易日早 7:30，<b>上一交易日收盘数据 + 隔夜美股估值</b>直达邮箱 · 2026 年内免费';
  var BAR_LINK = 'https://jiba.cu.ma/meigu/subscribe.html';
  var BAR_CTA = '订阅 →';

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
   + '@media (max-width:640px){#jbt-top .jbt-nav{flex-wrap:wrap;height:auto;overflow:visible;white-space:normal;padding:2px 4px;line-height:28px}'
   + '#jbt-top .jbt-nav a{padding:0 8px;height:28px;line-height:28px;font-size:12.5px}#jbt-top .jbt-nav a+a{box-shadow:none}'
   + '#jbt-top .jbt-bar{font-size:12.5px;padding:5px 8px}}';

  var path = location.pathname || '/';
  var onMa = /(^|\.)jiba\.cu\.ma$/.test(location.hostname);
  var links = '';
  for (var i = 0; i < NAV.length; i++) {
    var cur = onMa && NAV[i][2].test(path) ? ' aria-current="page"' : '';
    links += '<a href="' + NAV[i][0] + '"' + cur + '>' + NAV[i][1] + '</a>';
  }
  var html = '<style id="jbt-css">' + css + '</style>'
   + '<div id="jbt-top"><nav class="jbt-nav" aria-label="全站导航">' + links + '</nav>'
   + '<div class="jbt-bar">' + BAR_TEXT + ' <a href="' + BAR_LINK + '">' + BAR_CTA + '</a></div></div>';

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

  // 全站图表水印 jiba.cu.ma：SVG 图表直接写入文字（复制/另存也带着），canvas 图表叠一层水印
  try {
    var WM = 'jiba.cu.ma';
    var wmCss = '.jbwm-host{position:relative}.jbwm{position:absolute;right:8px;bottom:26px;font:600 13px/1 -apple-system,BlinkMacSystemFont,Arial,sans-serif;color:rgba(0,0,0,.16);pointer-events:none;user-select:none;letter-spacing:.5px;z-index:2}'
      + '.jbwm.c{right:50%;bottom:50%;transform:translate(50%,50%) rotate(-10deg);font-size:clamp(24px,8vw,52px);font-weight:700;letter-spacing:2px;color:rgba(0,0,0,.11);white-space:nowrap;z-index:3}';
    var wmDone = false;
    function wmMark(){
      if (!wmDone) { var st = document.createElement('style'); st.textContent = wmCss; document.head.appendChild(st); wmDone = true; }
      [].forEach.call(document.querySelectorAll('svg'), function(sv){
        if (sv.closest('#jbt-top') || sv.querySelector('text.jbwm-t')) return;
        var w = sv.width && sv.width.baseVal ? sv.width.baseVal.value : 0, h = sv.height && sv.height.baseVal ? sv.height.baseVal.value : 0;
        if (!w || !h) { var r = sv.getBoundingClientRect(); w = r.width; h = r.height; }
        if (w < 240 || h < 120) return;
        var vb = sv.viewBox && sv.viewBox.baseVal && sv.viewBox.baseVal.width ? sv.viewBox.baseVal : null;
        var cx = vb ? vb.x + vb.width / 2 : w / 2, cy = vb ? vb.y + vb.height / 2 : h / 2, VW = vb ? vb.width : w, VH = vb ? vb.height : h;
        var fs = Math.round(Math.min(VW * 0.085, VH * 0.2));
        var ns = 'http://www.w3.org/2000/svg', t = document.createElementNS(ns, 'text');
        t.setAttribute('class', 'jbwm-t'); t.setAttribute('x', cx); t.setAttribute('y', cy);
        t.setAttribute('text-anchor', 'middle'); t.setAttribute('dominant-baseline', 'middle');
        t.setAttribute('transform', 'rotate(-10 ' + cx + ' ' + cy + ')');
        t.setAttribute('style', 'font:700 ' + fs + 'px Arial,sans-serif;fill:#000;fill-opacity:.11;pointer-events:none;letter-spacing:2px');
        t.textContent = WM; sv.appendChild(t);
      });
      [].forEach.call(document.querySelectorAll('canvas'), function(cv){
        var p = cv.parentNode; if (!p || p.querySelector(':scope > .jbwm')) return;
        var r = cv.getBoundingClientRect(); if (r.width < 240 || r.height < 120) return;
        if (getComputedStyle(p).position === 'static') p.classList.add('jbwm-host');
        var d = document.createElement('div'); d.className = 'jbwm c'; d.textContent = WM; p.appendChild(d);
      });
    }
    var wmT = null;
    function wmLater(){ clearTimeout(wmT); wmT = setTimeout(wmMark, 300); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wmLater); else wmLater();
    addEventListener('load', wmLater);
    if (window.MutationObserver) new MutationObserver(function(ms){
      for (var i = 0; i < ms.length; i++) { var a = ms[i].addedNodes; for (var j = 0; j < a.length; j++) { var n = a[j]; if (n.nodeType === 1 && (n.tagName === 'svg' || n.tagName === 'CANVAS' || (n.querySelector && n.querySelector('svg,canvas')))) { wmLater(); return; } } }
    }).observe(document.documentElement, {childList: true, subtree: true});
  } catch (e) {}
})();
/* 慢网兜底：注册 /sw.js（网络 4 秒没响应时先显示上次缓存的页面） */
(function(){try{if('serviceWorker' in navigator&&location.hostname==='jiba.cu.ma'&&location.protocol==='https:'){addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});}}catch(e){}})();
