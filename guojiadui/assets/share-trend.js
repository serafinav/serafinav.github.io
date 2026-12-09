/* 国家队首页「份额与资金走势」：一张图，可选口径（46只合计 / 6只核心 / 10个分组 / 单只ETF）、指标、对标指数、区间。
   数据 /guojiadui/data/series.json（发布程序每日更新）+ /guojiadui/data/etf/<代码>.json。
   由 /assets/jb-top.js 在国家队首页自动加载，发布程序覆盖 index.html 也不会丢。2026-12-06 合并原两张图。 */
(function(){
  var old = document.getElementById('jb-share');
  if (old && document.getElementById('js-k')) return;
  if (old) old.parentNode.removeChild(old); // 旧版缓存脚本留下的6只图
  window.__jbShareV = 'h';
  var BASE = '/guojiadui/';
  // 数据优先走 jsDelivr（GitHub 镜像仓库，省本站流量）；超时、出错或数据比页面旧时回落本站，并顺手刷新 CDN 缓存
  // 2026-12-06 speed: cdn → fastly.jsdelivr.net（国内成功率更高）；等待 4s → 2.5s；本站回落去掉 ?t= 改走 ETag/304；CDN 也 no-cache（jsDelivr 给 7 天 max-age，否则浏览器一直拿旧副本再回落本站）
  var CDN = 'https://fastly.jsdelivr.net/gh/serafinav/serafinav.github.io@main/guojiadui/';
  var PD = (function(){ var m = (document.documentElement.innerHTML.match(/"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})"/) || [])[1]; return m || ''; })();
  function own(path){ return fetch(BASE + path, {cache: 'no-cache'}).then(function(r){ if (!r.ok) throw 0; return r.json(); }); }
  function getJ(path, fresh){
    var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function(){ if (ctl) ctl.abort(); }, 2500);
    return fetch(CDN + path, ctl ? {signal: ctl.signal, cache: 'no-cache'} : {cache: 'no-cache'}).then(function(r){ clearTimeout(tm); if (!r.ok) throw 0; return r.json(); })
      .then(function(d){ if (fresh && !fresh(d)) { try { fetch('https://purge.jsdelivr.net/gh/serafinav/serafinav.github.io@main/guojiadui/' + path, {mode:'no-cors'}); } catch (e) {} throw 0; } return d; })
      .catch(function(){ clearTimeout(tm); return own(path); });
  }
  var CORE = ['510050','510300','510500','512100','159915','588000'];
  var M = [['s','份额（亿份）'],['c','净申购累计（亿元）'],['p','涨跌幅（%）']];
  var R = [['3m','3月',63],['6m','6月',126],['1y','1年',250],['all','全部',0]];
  var st = {k:'all', m:'s', i:'auto', r:'1y'}, S = null, E = {}, K0 = null;
  var css = '#jb-share .pl{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}#jb-share .pl b{font-weight:500;color:#888;font-size:13px;margin-right:4px;min-width:3em}'
   + '#jb-share button{border:1px solid #ddd;background:#fff;border-radius:999px;padding:3px 11px;font-size:13px;cursor:pointer;color:#333}'
   + '#jb-share button.on{border:2px solid #111;font-weight:600}#jb-share .ix button{border-style:dashed}#jb-share .ix button.on{border-color:#6a5acd;color:#6a5acd}'
   + '#jb-share select{font-size:14px;padding:4px 8px;border:1px solid #ccc;border-radius:999px;background:#fff;max-width:100%}#jb-share select.on{border:2px solid #111;font-weight:600}'
   + '#jb-share .cap{margin:10px 0 2px;font-size:14px;font-weight:600}'
   + '#jb-share .lg{font-size:12px;color:#888;margin:4px 0 2px}#jb-share .lg i{display:inline-block;width:18px;border-top:2px solid #111;vertical-align:middle;margin:0 4px 0 10px}#jb-share .lg i.d{border-top:2px dashed #6a5acd}#jb-share .lg i.b{border-top:6px solid #c93a2e;width:8px}'
   + '#jb-share svg text{font-size:11px;fill:#999}#jb-share .tip{font-size:12px;color:#555;min-height:18px}#jb-share .warn{font-size:12px;color:#a87b0a;margin:2px 0}'
   + '#jb-core6 .s-note{margin:4px 0}';
  function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstChild}
  function q(s){return document.querySelector(s)}

  function hideOld(){
    try {
      var t = document.getElementById('c_total'); if (t) { var sec = t.closest('section'); if (sec) sec.style.display = 'none'; }
      var g = document.getElementById('c_group');
      if (g) { g.style.display = 'none';
        ['rg[data-for="c_group"]'].forEach(function(s){var x=q('.'+s);if(x)x.style.display='none'});
        var n = g.nextElementSibling; if (n && n.classList.contains('s-note')) n.style.display = 'none';
        ['grpSel','grpOne'].forEach(function(id){var x=document.getElementById(id);if(x&&x.parentNode.tagName==='LABEL')x.parentNode.style.display='none'}); }
      var gh = q('#groups h2'); if (gh) gh.textContent = '按跟踪指数分组（46只，分10组）';
      var oh = q('#overview h2'); if (oh) oh.textContent = '国家队持仓ETF明细（46只）';
      var ft = document.getElementById('c_fut'); if (ft) ft.insertAdjacentHTML('beforebegin', '<p style="margin:8px 0 2px;font-size:14px;font-weight:600">图：中信期货席位 IH/IF/IC/IM 四品种合计净空头（手）</p>');
    } catch (e) {}
  }

  function mount(){
    var anchor = document.getElementById('kpi') || document.querySelector('main section');
    if (!anchor) return;
    var st0 = document.createElement('style'); st0.textContent = css; document.head.appendChild(st0);
    hideOld();
    var box = el('<section class="s-card" id="jb-share"><h2>份额与资金走势</h2>'
      + '<p class="s-note" style="margin-top:-4px">可选口径：46只合计（45只国家队持仓ETF + 科创50ETF华夏参照）、6只核心宽基、10个分组或任意单只ETF，并叠加对标指数。</p>'
      + '<div class="pl" id="js-kp"><b>口径</b><button data-k="all" class="on">46只合计</button><button data-k="core">6只核心宽基</button><select id="js-k" aria-label="按分组或单只ETF查看"><option value="">更多：分组 / 单只ETF…</option></select></div>'
      + '<div class="pl" id="js-m"><b>指标</b></div><div class="pl ix" id="js-i"><b>指数</b></div><div class="pl" id="js-r"><b>区间</b></div>'
      + '<p class="cap" id="js-cap"></p><div class="lg" id="js-lg"></div><div id="js-c" style="width:100%"><p style="color:#999;text-align:center;padding:60px 0;margin:0">走势图加载中…</p></div><div class="tip" id="js-t"></div><p class="warn" id="js-w"></p>'
      + '<p class="s-note">份额来自上交所、深交所每日披露；估算净申购 = 当日份额变化 × 当日成交均价（亿元），为估算值。柱为单日估算净申购（红=流入，绿=流出）。</p></section>');
    anchor.parentNode.insertBefore(box, anchor);
    var kp = document.getElementById('kpi'), vw = document.getElementById('views');
    if (kp && vw) { vw.parentNode.insertBefore(kp, vw); }
    if (kp) { K0 = kp.innerHTML; kp.insertAdjacentHTML('afterbegin', '<p class="s-note" id="js-kn" style="margin:0 0 6px">口径：46只合计（随上方走势图的口径切换）</p>'); K0 = kp.innerHTML; }
    var core = el('<section class="s-card" id="jb-core6"><h2>6只核心宽基ETF</h2>'
      + '<p class="s-note">6只 = 上证50ETF华夏（510050）、沪深300ETF华泰柏瑞（510300）、中证500ETF南方（510500）、中证1000ETF南方（512100）、创业板ETF易方达（159915）、科创50ETF华夏（588000），各指数规模最大的一只；588000 年报前十名中没有国家队，作同指数参照。</p>'
      + '<p class="s-note"><a href="#jb-share" data-jk="core">在走势图中查看6只合计 ↑</a> · <a href="/guojiadui/etf.html#core6">6只估算成本与浮盈亏 →</a></p></section>');
    var grp = document.getElementById('groups'); if (grp) grp.parentNode.insertBefore(core, grp.nextSibling);
    var toc = q('nav.toc a[href="#groups"]'); if (toc) toc.insertAdjacentHTML('afterend', '<a href="#jb-core6">6只核心宽基</a>');
    var tf = q('nav.toc a[href="#trend"]'); if (tf) tf.setAttribute('href', '#jb-share');
    function pills(id, arr, key){var w=document.getElementById(id);arr.forEach(function(a){var b=document.createElement('button');b.textContent=a[1];b.dataset.v=a[0];w.appendChild(b)});
      w.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;st[key]=b.dataset.v;draw()})}
    pills('js-m', M, 'm'); pills('js-r', R, 'r');
    document.getElementById('js-k').addEventListener('change', function(){ if (!this.value) return; st.k = this.value; st.i = 'auto'; load(); });
    document.getElementById('js-kp').addEventListener('click', function(e){ var b = e.target.closest('button'); if (!b) return; st.k = b.dataset.k; st.i = 'auto'; kpill(); load(); });
    document.addEventListener('click', function(e){ var a = e.target.closest && e.target.closest('[data-jk]'); if (a) { st.k = a.dataset.jk; st.i = 'auto'; kpill(); load(); } });
    getJ('data/series.json', function(d){ return !PD || (d.updated || '') >= PD; }).then(function(d){ S = d;
      var o = '<option value="">更多：分组 / 单只ETF…</option><optgroup label="按跟踪指数分组">';
      Object.keys(S.groups).forEach(function(g){ o += '<option value="g:'+g+'">'+g+'组（'+S.groups[g].codes.length+'只）</option>' });
      o += '</optgroup>';
      Object.keys(S.groups).forEach(function(g){ o += '<optgroup label="单只 · '+g+'">'; S.groups[g].codes.forEach(function(c){ o += '<option value="e:'+c+'">'+(S.names[c]||c)+'（'+c+'）</option>' }); o += '</optgroup>' });
      document.getElementById('js-k').innerHTML = o;
      pills('js-i', [['none','不叠加']].concat(Object.keys(S.idx_names).map(function(k){return [k,S.idx_names[k]]})), 'i');
      // 分组区：每组一个按钮，点了在上方走势图中切换到该组
      var gh2 = document.querySelector('#groups h2');
      if (gh2) gh2.insertAdjacentHTML('afterend', '<p class="s-note">在走势图中查看：' + Object.keys(S.groups).map(function(g){ return '<a href="#jb-share" data-jk="g:' + g + '">' + g + '（' + S.groups[g].codes.length + '只）</a>'; }).join(' · ') + '</p>');
      draw(); kpi(); addEventListener('resize', draw);
    }).catch(function(){document.getElementById('js-c').innerHTML='<p style="color:#888">数据加载失败，请刷新重试</p>'});
  }

  function kpill(){
    [].forEach.call(document.querySelectorAll('#js-kp button'), function(b){ b.classList.toggle('on', b.dataset.k === st.k); });
    var sk = document.getElementById('js-k'); if (sk) { sk.value = /^[ge]:/.test(st.k) ? st.k : ''; sk.classList.toggle('on', /^[ge]:/.test(st.k)); }
  }
  function cur(){
    var k = st.k;
    if (k === 'all') return {name:'46只合计', n:46, s:S.shares, f:S.flow, ix:'000300'};
    if (k === 'core') return {name:'6只核心宽基合计', n:6, s:S.core_shares, f:S.core_flow, ix:'000300'};
    if (k.indexOf('g:') === 0) { var g = S.groups[k.slice(2)]; return {name:k.slice(2)+'组', n:g.codes.length, s:g.shares, f:g.flow, ix:g.index}; }
    var c = k.slice(2), D = E[c]; if (!D) return null;
    return {name:(S.names[c]||c), n:1, s:D.shares, f:D.flow, ix:D.index, code:c};
  }
  function codes(){
    var k = st.k;
    if (k === 'core') return CORE.slice();
    if (k.indexOf('g:') === 0) return S.groups[k.slice(2)].codes.slice();
    if (k.indexOf('e:') === 0) return [k.slice(2)];
    return [];
  }
  function load(){
    var need = codes().filter(function(c){ return !E[c]; });
    if (need.length) {
      Promise.all(need.map(function(c){ return getJ('data/etf/' + c + '.json', function(D){ return !S || !D.dates || D.dates[D.dates.length-1] >= S.dates[S.dates.length-1]; }).then(function(D){ E[c] = D; }).catch(function(){}); }))
        .then(function(){ draw(); kpi(); });
    } else { draw(); kpi(); }
    var b = document.getElementById('jb-share'); if (b && b.getBoundingClientRect().top < 0) b.scrollIntoView({behavior:'smooth'});
  }
  function pct(arr, v){ var x = arr.filter(function(a){return a!=null}); if (!x.length || v == null) return null; var n = 0; x.forEach(function(a){ if (a <= v) n++; }); return Math.round(n / x.length * 100); }
  function roll(f, w){ var o = []; for (var i = 0; i < f.length; i++) { if (i < w-1) { o.push(null); continue; } var t = 0, ok = true; for (var j = i-w+1; j <= i; j++) { if (f[j] == null) { ok = false; break; } t += f[j]; } o.push(ok ? t : null); } return o; }
  function kpi(){
    var kp = document.getElementById('kpi'); if (!kp || K0 == null || !S) return;
    if (st.k === 'all') { kp.innerHTML = K0; return; }
    var C = cur(); if (!C) return;
    var cs = codes(), st0 = cs.map(function(c){ return E[c] && E[c].stats; }).filter(Boolean);
    var f = C.f, d = S.dates, n = d.length, i24 = 0; while (i24 < n && d[i24] < '2024-01-01') i24++;
    var r5 = roll(f, 5), r20 = roll(f, 20), last = n - 1;
    var ytd = 0; d.forEach(function(x, i){ if (x > '2025-12-31' && f[i] != null) ytd += f[i]; });
    var sh = null; for (var j = last; j >= 0; j--) if (C.s[j] != null) { sh = C.s[j]; break; }
    var up = 0, dn = 0, fl = 0; st0.forEach(function(t){ if (t.d1 > 0) up++; else if (t.d1 < 0) dn++; else fl++; });
    var nt = 0, ntn = 0; st0.forEach(function(t){ if (t.nt_shares > 0) { nt += t.nt_shares; ntn++; } });
    var single = C.n === 1 && st0[0];
    var p1 = single ? Math.round(st0[0].f1_pct) : pct(f.slice(i24), f[last]);
    var p5 = single ? Math.round(st0[0].f5_pct) : pct(r5.slice(i24), r5[last]);
    var p20 = single ? Math.round(st0[0].f20_pct) : pct(r20.slice(i24), r20[last]);
    function nb(v){ if (v == null) return '—'; var a = Math.abs(v); return (v > 0 ? '+' : '') + (a >= 100 ? Math.round(v).toLocaleString() : v.toFixed(1)); }
    function cl(v){ return v > 0 ? 's-up' : (v < 0 ? 's-down' : ''); }
    function card(t, b, sm, c){ return '<div class="kc"><span>' + t + '</span><b class="' + (c||'') + '">' + b + '</b><small>' + sm + '</small></div>'; }
    var tot = up + dn + fl || 1;
    var h = '<p class="s-note" id="js-kn" style="margin:0 0 6px">口径：' + C.name + '（' + C.n + '只ETF）· <a href="#jb-share" data-jk="all">切回46只合计</a></p><div class="kgrid">'
      + card('总份额', sh == null ? '—' : Math.round(sh).toLocaleString(), '亿份 · ' + C.n + '只')
      + card('今日估算净申购', nb(f[last]), '亿元' + (p1 != null ? ' · 分位 ' + p1 + '%' : ''), cl(f[last]))
      + card('近5日估算净申购', nb(r5[last]), '亿元' + (p5 != null ? ' · 分位 ' + p5 + '%' : ''), cl(r5[last]))
      + (single ? card('今日份额变化', nb(st0[0].d1), '亿份', cl(st0[0].d1))
         : '<div class="kc"><span>份额变动分布</span><b><span class="s-up">↑' + up + '</span> <span class="s-down">↓' + dn + '</span> →' + fl + '</b><div class="dist"><i style="width:' + Math.round(up/tot*100) + '%;background:var(--up)"></i><i style="width:' + Math.round(dn/tot*100) + '%;background:var(--down)"></i><i style="flex:1;background:var(--border)"></i></div></div>')
      + card('近20日估算净申购', nb(r20[last]), '亿元' + (p20 != null ? ' · 分位 ' + p20 + '%' : ''), cl(r20[last]))
      + card('2026年以来', nb(ytd), '亿元（相对2025-12-31）', cl(ytd))
      + card('年报国家队持有', ntn ? Math.round(nt).toLocaleString() : '—', ntn ? '亿份 · ' + ntn + '只ETF（2025-12-31）' : '年报前十名中没有国家队')
      + (K0.match(/<div class="kc"><span>中信期货净空头[\s\S]*?<\/div>/) || [''])[0].replace('</small>', ' · 全市场</small>')
      + '</div>';
    kp.innerHTML = h;
  }
  function draw(){
    if (!S) return; var C = cur(); if (!C) return;
    var ixk = st.i === 'auto' ? (C.ix && S.idx[C.ix] ? C.ix : 'none') : st.i;
    [['js-m','m'],['js-r','r']].forEach(function(p){[].forEach.call(document.querySelectorAll('#'+p[0]+' button'),function(b){b.classList.toggle('on',b.dataset.v===st[p[1]])})});
    [].forEach.call(document.querySelectorAll('#js-i button'),function(b){b.classList.toggle('on',b.dataset.v===ixk)});
    kpill();
    var n = S.dates.length, rr = R.filter(function(r){return r[0]===st.r})[0], a = rr[2] ? Math.max(0, n - rr[2]) : 0;
    var ds = S.dates.slice(a), sh = C.s.slice(a), fl = C.f.slice(a).map(function(v){return v==null?null:v});
    var ys, unit;
    if (st.m === 's') { ys = sh; unit = '亿份'; }
    else if (st.m === 'c') { var t = 0, on = false; ys = fl.map(function(v){ if (v == null) return on ? t : null; on = true; t += v; return Math.round(t*100)/100; }); unit = '亿元'; }
    else { var b0 = null; ys = sh.map(function(v){ if (v == null) return null; if (b0 === null) b0 = v; return b0 ? Math.round((v/b0-1)*10000)/100 : null; }); unit = '%'; }
    var ix = ixk !== 'none' && S.idx[ixk] ? S.idx[ixk].slice(a) : null;
    if (ix && st.m === 'p') { var i0 = null; ix = ix.map(function(v){ if (v == null) return null; if (i0 === null) i0 = v; return Math.round((v/i0-1)*10000)/100; }); }
    var ixn = ix ? S.idx_names[ixk] : '';
    var lineName = st.m === 's' ? '份额' : (st.m === 'c' ? '区间累计估算净申购' : '份额较区间起点涨跌幅');
    document.getElementById('js-cap').textContent = '图：' + C.name + (C.n > 1 ? '（' + C.n + '只ETF）' : '（单只ETF）') + ' · ' + lineName + '（' + unit + '，线）与单日估算净申购（亿元，柱）' + (ix ? ' · 虚线为' + ixn + (st.m === 'p' ? '涨跌幅' : '') : '');
    var w = '';
    if (st.k === 'all' && st.m !== 'c') { var jumps = []; for (var j = Math.max(1,a); j < n; j++) if (S.cov[j] !== S.cov[j-1] && S.cov[j-1] > 0) jumps.push(S.dates[j]); if (jumps.length) w = '注：' + jumps.join('、') + ' 有份额数据的ETF只数发生变化（新ETF纳入或个别数据缺失），合计份额在这些日期的跳动不是申购赎回。'; }
    document.getElementById('js-w').textContent = w;

    var box = document.getElementById('js-c'), W = box.clientWidth || 600, H = W < 500 ? 300 : 340, L = 46, Rp = ix && st.m !== 'p' ? 46 : 10, T = 10, B = 22, bh = 54, ch0 = H - B - bh;
    function rng(v){v=v.filter(function(x){return x!=null});if(!v.length)return[0,1];var mn=Math.min.apply(0,v),mx=Math.max.apply(0,v),p=(mx-mn)*.06||1;return [mn-p,mx+p]}
    var y1 = rng(st.m === 'p' && ix ? ys.concat(ix) : ys), X = function(i){return L + (W-L-Rp) * i / Math.max(1, ds.length-1)}, Y = function(v,r){return T + (ch0-T-8) * (1-(v-r[0])/(r[1]-r[0]))};
    var fmt = function(v){var x=Math.abs(v);return x>=1000?Math.round(v).toLocaleString():(x>=10?v.toFixed(0):v.toFixed(1))};
    var s = '<svg width="'+W+'" height="'+H+'" role="img" aria-label="'+document.getElementById('js-cap').textContent+'">';
    for (var k=0;k<=3;k++){var v=y1[0]+(y1[1]-y1[0])*k/3,y=Y(v,y1);s+='<line x1="'+L+'" x2="'+(W-Rp)+'" y1="'+y+'" y2="'+y+'" stroke="#eee" stroke-dasharray="3 3"/><text x="'+(L-4)+'" y="'+(y+4)+'" text-anchor="end">'+fmt(v)+'</text>';}
    var path = function(arr,r){var d='',m=false;arr.forEach(function(v,i){if(v==null){m=false;return}d+=(m?'L':'M')+X(i).toFixed(1)+' '+Y(v,r).toFixed(1);m=true});return d};
    var pd = path(ys,y1); s += '<path d="'+pd+'" fill="none" stroke="#111" stroke-width="2"/>';
    if (ix){var y2 = st.m === 'p' ? y1 : rng(ix);s+='<path d="'+path(ix,y2)+'" fill="none" stroke="#6a5acd" stroke-width="1.5" stroke-dasharray="5 3"/>';
      if (st.m !== 'p') for(k=0;k<=3;k++){v=y2[0]+(y2[1]-y2[0])*k/3;s+='<text x="'+(W-Rp+4)+'" y="'+(Y(v,y2)+4)+'">'+Math.round(v)+'</text>'}}
    var cm = Math.max.apply(0, fl.map(function(v){return Math.abs(v||0)})) || 1, z = ch0 + bh/2, bw = Math.max(1, (W-L-Rp)/ds.length*0.7);
    s += '<line x1="'+L+'" x2="'+(W-Rp)+'" y1="'+z+'" y2="'+z+'" stroke="#eee"/>';
    fl.forEach(function(v,i){if(!v)return;var h=Math.abs(v)/cm*(bh/2-2);s+='<rect x="'+(X(i)-bw/2).toFixed(1)+'" y="'+(v>0?z-h:z).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+h.toFixed(1)+'" fill="'+(v>0?'#c93a2e':'#159a6c')+'"/>'});
    s += '<text x="'+L+'" y="'+(H-6)+'">'+ds[0]+'</text><text x="'+(W-Rp)+'" y="'+(H-6)+'" text-anchor="end">'+ds[ds.length-1]+'</text>';
    s += '<line id="js-x" x1="0" x2="0" y1="'+T+'" y2="'+(H-B)+'" stroke="#bbb" style="display:none"/><rect id="js-hit" x="'+L+'" y="0" width="'+(W-L-Rp)+'" height="'+(H-B)+'" fill="transparent"/></svg>';
    box.innerHTML = s;
    document.getElementById('js-lg').innerHTML = '<i></i>'+C.name+' '+lineName+'（'+unit+(ix&&st.m!=='p'?'，左轴':'')+'）' + (ix?'<i class="d"></i>'+ixn+(st.m==='p'?'（%）':'（右轴）'):'') + '<i class="b"></i>单日估算净申购（亿元）';
    var tip = document.getElementById('js-t'), xl = document.getElementById('js-x'), hit = document.getElementById('js-hit');
    function show(i){i=Math.max(0,Math.min(ds.length-1,i));xl.setAttribute('x1',X(i));xl.setAttribute('x2',X(i));xl.style.display='';
      var c=fl[i];tip.textContent=ds[i]+' · '+C.name+' '+(ys[i]!=null?ys[i].toFixed(st.m==='s'?1:2):'—')+' '+unit+' · 当日净申购 '+(c==null?'—':(c>0?'+':'')+c.toFixed(1)+' 亿元')+(ix?' · '+ixn+' '+(ix[i]!=null?ix[i].toFixed(2)+(st.m==='p'?'%':''):'—'):'')}
    function mv(e){var r=hit.getBoundingClientRect(),cx=(e.touches?e.touches[0].clientX:e.clientX)-r.left;show(Math.round(cx/r.width*(ds.length-1)))}
    hit.addEventListener('mousemove',mv);hit.addEventListener('touchmove',mv,{passive:true});hit.addEventListener('touchstart',mv,{passive:true});
    show(ds.length-1);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();

/* ===== 今日国家队ETF异动（放量 / 尾盘）2026-12-06 =====
   行情在访客浏览器里直接取自东方财富（push2his kline / trends2，带 jiba.cu.ma CORS；失败走 JSONP），再失败用腾讯行情接口（CORS *）。本站不存行情。
   检测逻辑在 /guojiadui/assets/vol-core.js（纯函数，Node 可直接复用做盘中提醒）。 */
(function(){
  if (window.__jbVol) return; window.__jbVol = 'g';
  var VER = '20261206g';
  var CORE = ['510050','510300','510500','512100','159915','588000'];
  var WATCH = CORE.concat(['159919','510310','510330','510180','588080','159845']);
  var V = null, S = {res: {}, daily: {}, hist: {}, day: {}, src: {}, t: 0, busy: false};
  var css = '#jb-vol .vl{list-style:none;margin:0;padding:0}#jb-vol .vl li{padding:8px 0;border-bottom:1px solid var(--border,#eee);font-size:14px;line-height:1.5}#jb-vol .vl li:last-child{border-bottom:0}'
    + '#jb-vol .r1{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}#jb-vol .r1 a{font-weight:600}#jb-vol .r1 .x{margin-left:auto;font-size:18px;font-weight:700;font-variant-numeric:tabular-nums}'
    + '#jb-vol .r2{font-size:12px;color:var(--dim,#888);font-variant-numeric:tabular-nums}#jb-vol .fg{display:inline-block;font-size:11px;line-height:16px;padding:0 6px;border-radius:999px;border:1px solid var(--up,#c93a2e);color:var(--up,#c93a2e);white-space:nowrap}'
    + '#jb-vol .fg.m{border-color:var(--gold,#a87b0a);color:var(--gold,#a87b0a)}#jb-vol .muted{color:var(--dim,#888);font-size:12px}#jb-vol .rd{border-left:3px solid var(--up,#c93a2e);padding-left:10px;font-size:15px;margin:4px 0 10px}'
    + '#jb-vol .more{border:1px solid var(--border,#ddd);background:none;color:var(--link,#2457a6);border-radius:999px;padding:3px 12px;font-size:13px;margin-top:6px;cursor:pointer}'
    + '#jb-vol svg text{font-size:10px;fill:#999}#jb-vol .cap{margin:14px 0 2px;font-size:14px;font-weight:600}#jb-vol .tip{font-size:12px;color:var(--dim,#666);min-height:18px}'
    + '#jb-vol .x.hi{color:var(--up,#c93a2e)}#jb-vol .x.md{color:var(--gold,#a87b0a)}#jb-vol .st{font-size:12px;color:var(--dim,#888);margin:-6px 0 8px}';

  function yi(v, d){ return v == null || !isFinite(v) ? '—' : (v / 1e8).toFixed(d == null ? (v >= 1e10 ? 0 : 1) : d); }
  function pc(v){ return v == null || !isFinite(v) ? '—' : Math.round(v * 100) + '%'; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  // 网络：fetch（6秒超时）→ 东财接口再试 JSONP
  function jsonp(url){ return new Promise(function(ok, no){ var cb = 'jbv' + Date.now().toString(36) + Math.floor(Math.random() * 1e6), s = document.createElement('script'), t = setTimeout(function(){ done(); no(new Error('jsonp超时')); }, 8000);
    function done(){ clearTimeout(t); try { delete window[cb]; } catch (e) { window[cb] = undefined; } if (s.parentNode) s.parentNode.removeChild(s); }
    window[cb] = function(j){ done(); ok(j); }; s.onerror = function(){ done(); no(new Error('jsonp失败')); }; s.src = url + '&cb=' + cb; document.head.appendChild(s); }); }
  function get(url, o){
    var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function(){ if (ctl) ctl.abort(); }, 6000);
    var p = window.fetch ? fetch(url, ctl ? {signal: ctl.signal} : {}).then(function(r){ clearTimeout(tm); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }) : Promise.reject(new Error('nofetch'));
    return p.catch(function(e){ clearTimeout(tm); if (o && o.jsonp) return jsonp(url); throw e; });
  }
  // 并发限制
  function pool(list, n, fn){ var i = 0, out = new Array(list.length); return new Promise(function(ok){ var run = 0, fin = 0; if (!list.length) ok(out);
    function next(){ while (run < n && i < list.length) { (function(k){ run++; fn(list[k]).then(function(v){ out[k] = v; }, function(e){ out[k] = {err: e && e.message}; }).then(function(){ run--; fin++; if (fin === list.length) ok(out); else next(); }); })(i++); } } next(); }); }

  // 本地缓存：日线与历史分时每个“半天”取一次（收盘 15:05 后失效一次）
  function bucket(){ var b = V.bjNow(); return b.date + (b.hm >= '15:05' ? 'b' : 'a'); }
  function cget(k){ try { var c = JSON.parse(localStorage.getItem('gjdvol1:' + k) || 'null'); if (c && c.b === bucket()) return c.v; } catch (e) {} return null; }
  function cset(k, v){ try { localStorage.setItem('gjdvol1:' + k, JSON.stringify({b: bucket(), v: v})); } catch (e) {} }

  // 页面自带数据：名称、当日份额变化（#ov 明细表）、数据日期
  function pageData(){
    var m = {}, pd = (document.documentElement.innerHTML.match(/"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})"/) || [])[1] || '';
    [].forEach.call(document.querySelectorAll('#ov tbody tr, #ov2 tbody tr'), function(tr){
      var a = tr.querySelector('td a'), sm = tr.querySelector('td small'), tds = tr.querySelectorAll('td'); if (!a || !sm) return;
      var code = (sm.textContent.match(/\d{6}/) || [])[0]; if (!code) return;
      var sc = tds[2] && tds[2].getAttribute('data-v');
      m[code] = {name: a.textContent.trim(), shareChg: sc == null || sc === '' ? null : +sc};
    });
    return {etf: m, date: pd};
  }

  function loadAll(){
    var P = S.page;
    return pool(WATCH, 4, function(c){
      var dk = c + ':d', hk = c + ':h', d0 = cget(dk), h0 = cget(hk);
      var pd = d0 ? Promise.resolve(d0) : V.loadDaily(c, get).then(function(d){ cset(dk, d); return d; });
      var ph = h0 ? Promise.resolve(h0) : V.loadHist(c, get).then(function(h){ cset(hk, h); return h; });
      return Promise.all([pd.catch(function(){ return {daily: [], src: '-'}; }), ph.catch(function(){ return {days: [], src: '-'}; })]).then(function(a){
        S.daily[c] = a[0]; S.hist[c] = a[1];
        if (!S.day[c] && a[1].days.length) S.day[c] = a[1].days[a[1].days.length - 1];
        if (a[1].name && !(P.etf[c] && P.etf[c].name)) (P.etf[c] = P.etf[c] || {}).name = a[1].name;
      });
    });
  }
  function refreshToday(){
    return pool(WATCH, 4, function(c){ return V.loadMinutes(c, get, 1).then(function(o){ var D = o.days[o.days.length - 1]; if (D) S.day[c] = D; S.src.min = o.src; }); });
  }

  function compute(){
    var items = WATCH.map(function(c){
      var D = S.day[c], H = (S.hist[c] && S.hist[c].days) || [], pe = S.page.etf[c] || {};
      return {code: c, name: pe.name || c, daily: (S.daily[c] && S.daily[c].daily) || [], day: D,
        hist: H.filter(function(x){ return !D || x.date < D.date; }),
        shareChg: D && S.page.date === D.date ? pe.shareChg : null};
    }).filter(function(x){ return x.day; });
    return V.run(items, {}, CORE);
  }

  function render(){
    var box = document.getElementById('jb-vol'); if (!box) return;
    var R = compute(), its = R.items.filter(function(r){ return !r.err; });
    if (!its.length) { box.querySelector('.bd').innerHTML = '<p class="muted">行情接口暂时取不到数据，稍后自动重试。</p>'; return; }
    var d0 = its[0], closed = d0.closed, live = V.inSession();
    var st = (closed ? (d0.date === V.bjNow().date ? '今日收盘' : '上一交易日') + ' ' + d0.date : '盘中 ' + d0.date + ' 截至 ' + d0.lastSlot + (live ? ' · 每60秒自动更新' : ''))
      + ' · 对比前20个交易日' + (closed ? '' : '同一时刻');
    var h = '<p class="st">' + esc(st) + '</p><p class="rd">' + esc(R.reading) + '</p><ul class="vl">';
    its.forEach(function(r, i){
      var x = r.ratio, cls = x >= R.opt.volRatio ? 'hi' : (x >= R.opt.volRatioMild ? 'md' : '');
      var fl = r.flags.map(function(f){ return '<span class="fg' + (f.k === 'vol15' ? ' m' : '') + '">' + esc(f.t) + '</span>'; }).join(' ');
      var l2 = closed
        ? '成交额 ' + yi(r.amt) + ' 亿 · 20日均 ' + yi(r.avg20) + ' 亿 · 尾盘30分 ' + pc(r.tail30Share) + (r.tail30Norm ? '（常态 ' + pc(r.tail30Norm) + '）' : '') + ' · 末5分 ' + pc(r.tail5Share)
        : '已成交 ' + yi(r.amt) + ' 亿 · 同时刻常态 ' + yi(r.expectNow) + ' 亿' + (r.lateRatio != null ? ' · 14:30后 ' + r.lateRatio.toFixed(1) + '倍' : '') + (r.projected ? ' · 推算全天 ' + yi(r.projected) + ' 亿' : '');
      if (r.shareChg != null) l2 += ' · 当日份额 ' + (r.shareChg > 0 ? '+' : '') + r.shareChg.toFixed(2) + ' 亿份';
      h += '<li' + (i >= 6 ? ' class="ex" style="display:none"' : '') + '><div class="r1"><a href="/guojiadui/etf/' + r.code + '.html">' + esc(r.name) + '</a><span class="muted">' + r.code + (CORE.indexOf(r.code) >= 0 ? ' · 核心' : '') + '</span> ' + fl
        + '<span class="x ' + cls + '">' + (x == null ? '—' : x.toFixed(2) + '倍') + '</span></div><div class="r2">' + l2 + '</div></li>';
    });
    h += '</ul>' + (its.length > 6 ? '<button class="more" type="button">展开全部 ' + its.length + ' 只</button>' : '');
    h += '<p class="cap">6只核心宽基ETF：近20个交易日合计成交额（亿元）</p><div id="jv-c" style="width:100%"></div><div class="tip" id="jv-t"></div>';
    var srcD = S.daily[CORE[0]] && S.daily[CORE[0]].src, srcH = S.hist[CORE[0]] && S.hist[CORE[0]].src, pdays = d0.profileDays;
    h += '<p class="s-note">倍数：收盘后 = 当日成交额 ÷ 前20个交易日平均成交额；盘中 = 截至此刻累计成交额 ÷（20日均额 × 近' + pdays + '个交易日同一时刻累计占比的中位数）。尾盘30分 = 14:30–15:00 成交额占全天比例，“常态”为该ETF近' + pdays + '日中位数。标记阈值：放量≥' + R.opt.volRatio + '倍；尾盘30分≥' + pc(R.opt.tail30Share) + '且≥常态' + R.opt.tail30VsOwn + '倍；末5分钟≥' + pc(R.opt.tail5Share) + '且≥常态' + R.opt.tail5VsOwn + '倍。</p>'
      + '<p class="s-note"><b>放量 ≠ 一定是国家队买入。</b>成交额放大可能来自申赎套利、大宗交易、调仓或其他机构；是否净申购以收盘后交易所披露的份额变化为准。解读只描述历史上常见的情形，不构成投资建议。</p>'
      + '<p class="s-note">行情：东方财富' + (srcD === 'tx~' || srcH === 'tx~' ? '、腾讯（部分历史成交额由成交量×均价估算）' : '') + '，在您的浏览器中实时读取。</p>';
    box.querySelector('.bd').innerHTML = h;
    var mb = box.querySelector('.more'); if (mb) mb.onclick = function(){ [].forEach.call(box.querySelectorAll('li.ex'), function(li){ li.style.display = ''; }); mb.parentNode.removeChild(mb); };
    chart(d0);
  }

  function chart(d0){
    var el = document.getElementById('jv-c'); if (!el) return;
    var lastClosed = d0.closed ? d0.date : null;
    var ser = CORE.map(function(c){ var a = (S.daily[c] && S.daily[c].daily) || []; return a.filter(function(x){ return lastClosed ? x.d <= lastClosed : x.d < d0.date; }); });
    var all = V.sumDaily(ser, 20), arr = all.slice(-20); if (!arr.length) { el.innerHTML = '<p class="muted">历史成交额暂缺。</p>'; return; }
    if (!d0.closed) { var tot = 0, n = 0; CORE.forEach(function(c){ var D = S.day[c]; if (D && D.date === d0.date) { tot += D.total; n++; } }); if (n === CORE.length) arr = arr.slice(-19).concat([{d: d0.date, amt: tot, ratio: null, live: true}]); }
    var W = el.clientWidth || 340, H = 150, L = 34, Rp = 6, T = 8, B = 18, mx = Math.max.apply(0, arr.map(function(x){ return x.amt; })) || 1;
    var bw = (W - L - Rp) / arr.length, s = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="6只核心宽基ETF近20个交易日合计成交额">';
    for (var k = 0; k <= 2; k++) { var v = mx * k / 2, y = H - B - (H - B - T) * k / 2; s += '<line x1="' + L + '" x2="' + (W - Rp) + '" y1="' + y + '" y2="' + y + '" stroke="#eee" stroke-dasharray="3 3"/><text x="' + (L - 4) + '" y="' + (y + 3) + '" text-anchor="end">' + Math.round(v / 1e8) + '</text>'; }
    arr.forEach(function(x, i){
      var hh = x.amt / mx * (H - B - T), X = L + i * bw + bw * 0.15, col = x.live ? '#bbb' : (x.ratio >= 2 ? 'var(--up,#c93a2e)' : (x.ratio >= 1.5 ? 'var(--gold,#a87b0a)' : '#9aa0a6'));
      s += '<rect x="' + X.toFixed(1) + '" y="' + (H - B - hh).toFixed(1) + '" width="' + (bw * 0.7).toFixed(1) + '" height="' + hh.toFixed(1) + '" fill="' + col + '"' + (x.live ? ' fill-opacity=".6"' : '') + '/>';
      if (x.ratio >= 1.5) s += '<text x="' + (X + bw * 0.35).toFixed(1) + '" y="' + (H - B - hh - 3).toFixed(1) + '" text-anchor="middle" style="fill:' + col + '">' + x.ratio.toFixed(1) + '</text>';
    });
    s += '<text x="' + L + '" y="' + (H - 4) + '">' + arr[0].d.slice(5) + '</text><text x="' + (W - Rp) + '" y="' + (H - 4) + '" text-anchor="end">' + arr[arr.length - 1].d.slice(5) + (arr[arr.length - 1].live ? ' 盘中' : '') + '</text>';
    s += '<rect id="jv-hit" x="' + L + '" y="0" width="' + (W - L - Rp) + '" height="' + (H - B) + '" fill="transparent"/></svg>';
    el.innerHTML = s;
    var tip = document.getElementById('jv-t'), hit = document.getElementById('jv-hit');
    function show(i){ i = Math.max(0, Math.min(arr.length - 1, i)); var x = arr[i]; tip.textContent = x.d + ' · 合计 ' + yi(x.amt, 0) + ' 亿元' + (x.live ? '（盘中累计）' : (x.ratio != null ? ' · 前20日均值的 ' + x.ratio.toFixed(2) + ' 倍' : '')); }
    function mv(e){ var r = hit.getBoundingClientRect(), cx = (e.touches ? e.touches[0].clientX : e.clientX) - r.left; show(Math.floor(cx / r.width * arr.length)); }
    hit.addEventListener('mousemove', mv); hit.addEventListener('touchstart', mv, {passive: true}); hit.addEventListener('touchmove', mv, {passive: true});
    show(arr.length - 1);
    var leg = '<span style="color:var(--up,#c93a2e)">■</span> ≥2倍放量　<span style="color:var(--gold,#a87b0a)">■</span> ≥1.5倍　<span style="color:#9aa0a6">■</span> 其他（倍数 = 当日 ÷ 前20日均值）';
    el.insertAdjacentHTML('beforeend', '<div class="muted" style="font-size:11px">' + leg + '</div>');
  }

  function near(){ var b = document.getElementById('jb-vol'); if (!b || !b.getBoundingClientRect) return true; var r = b.getBoundingClientRect(), h = window.innerHeight || 800; return r.bottom > -h && r.top < 2 * h; }
  function tick(){
    if (S.busy || document.hidden || !V.inSession() || !near()) return;
    S.busy = true; refreshToday().then(render, function(){}).then(function(){ S.busy = false; });
  }

  function start(){
    V = window.GJDVOL; if (!V) return;
    S.page = pageData();
    var kpi = document.getElementById('kpi'); if (!kpi || document.getElementById('jb-vol')) return;
    var st0 = document.createElement('style'); st0.textContent = css; document.head.appendChild(st0);
    kpi.insertAdjacentHTML('afterend', '<section class="s-card" id="jb-vol"><h2>今日国家队ETF异动</h2><div class="bd"><p class="muted" style="text-align:center;padding:24px 0;margin:0">正在读取 ' + WATCH.length + ' 只宽基ETF的成交额…</p></div></section>');
    var toc = document.querySelector('nav.toc a[href="#kpi"]'); if (toc) toc.insertAdjacentHTML('afterend', '<a href="#jb-vol">放量</a>');
    loadAll().then(function(){ return V.inSession() ? refreshToday() : null; }).then(render, render);
    setInterval(tick, 60000);
    document.addEventListener('visibilitychange', function(){ if (!document.hidden) tick(); });
  }
  function boot(){
    if (window.GJDVOL) return start();
    var sc = document.createElement('script'); sc.src = '/guojiadui/assets/vol-core.js?v=' + VER; sc.onload = start; document.head.appendChild(sc);
  }
  if (!/^\/guojiadui\/(index\.html)?$/.test(location.pathname)) return;
  function later(){ var ric = window.requestIdleCallback; if (ric) ric(boot, {timeout: 1500}); else setTimeout(boot, 300); }
  if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
})();
