/* 国家队日报 jiba.cu.ma · 国家队股票持仓 v2 前端（无第三方库、无外部 CDN） */
(function (W) {
  'use strict';
  var D = W.document;
  var SB = W.SB || {};
  var NA = '—';
  var BASE = '/guojiadui/stock/';
  function isNum(x) { return typeof x === 'number' && isFinite(x); }
  function grp(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  SB.BASE = BASE;
  SB.NA = NA;
  SB.num = function (x, d) { if (!isNum(x)) return NA; var s = Math.abs(x).toFixed(d == null ? 0 : d); var p = s.split('.'); p[0] = grp(p[0]); return (x < 0 ? '-' : '') + p.join('.'); };
  SB.yi = function (x, d) { return isNum(x) ? SB.num(x / 1e8, d == null ? 2 : d) : NA; };
  SB.wan = function (x, d) { return isNum(x) ? SB.num(x / 1e4, d == null ? 0 : d) : NA; };
  SB.pct = function (x, d) { return isNum(x) ? x.toFixed(d == null ? 2 : d) + '%' : NA; };
  SB.pp = function (x, d) { return isNum(x) ? (x > 0 ? '+' : '') + x.toFixed(d == null ? 2 : d) : NA; };
  SB.rp = function (x, d) { return isNum(x) ? (x > 0 ? '+' : '') + (x * 100).toFixed(d == null ? 1 : d) + '%' : NA; };
  SB.signWan = function (x) { return isNum(x) ? (x > 0 ? '+' : '') + SB.num(x / 1e4, 0) : NA; };
  SB.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  SB.ST = { 'new': ['新进', 'up'], 'up': ['增持', 'up'], 'down': ['减持', 'down'], 'same': ['不变', 'dim'], 'exit': ['退出前十', 'down'] };
  SB.st = function (s) { var t = SB.ST[s]; return t ? '<span class="tag ' + t[1] + '">' + t[0] + '</span>' : '<span class="dim">' + NA + '</span>'; };
  SB.chg = function (c) {
    if (c === 'N') return '<span class="up">新进</span>';
    if (c === 0) return '<span class="dim">不变</span>';
    if (!isNum(c)) return NA;
    return '<span class="' + (c > 0 ? 'up' : 'down') + '">' + SB.signWan(c) + '</span>';
  };
  SB.qs = function (k) { var m = new RegExp('[?&]' + k + '=([^&#]*)').exec(location.search); return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : null; };
  SB.$ = function (s, el) { return (el || D).querySelector(s); };
  SB.$$ = function (s, el) { return Array.prototype.slice.call((el || D).querySelectorAll(s)); };
  SB.qcn = function (q) { var p = q.split('Q'); return p[0] + '年' + { 1: '一季报', 2: '中报', 3: '三季报', 4: '年报' }[p[1]]; };
  SB.slink = function (c, n, isStatic) { return '<a href="' + BASE + (isStatic ? 's/' + c + '.html' : 'detail.html?code=' + c) + '">' + SB.esc(n) + '</a><small class="dim"> ' + c + '</small>'; };
  SB.alink = function (code, name) { return '<a href="' + BASE + 'zhuti/' + code + '.html">' + SB.esc(name) + '</a>'; };
  SB.etag = function (g, name) { return '<span class="et et-' + g + '">' + SB.esc(name || g) + '</span>'; };
  // 网址状态（筛选写进网址，可分享）
  SB.setQS = function (o) {
    var u = new URL(location.href);
    Object.keys(o).forEach(function (k) { var v = o[k]; if (v === '' || v == null || v === false) u.searchParams.delete(k); else u.searchParams.set(k, v === true ? '1' : v); });
    history.replaceState(null, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : '') + u.hash);
  };
  // 数据（经 d/ 门卫取的分片；由 assets/jbd.js 提供 SB.get）
  SB.get = SB.get || function () { return Promise.reject(new Error('nodata')); };
  SB.fail = function (box, e) { if (box) box.innerHTML = '<p class="dim">历史数据暂时无法加载（' + SB.esc(e && e.message || e) + '）。表格里的最新一期数据不受影响；请稍后刷新。</p>'; };
  // ---------- SVG charts ----------
  var NS = 'http://www.w3.org/2000/svg';
  function css(n) { return getComputedStyle(D.documentElement).getPropertyValue(n).trim() || '#888'; }
  function el(t, a, p) { var e = D.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function nice(max) { if (max <= 0) return 1; var e = Math.pow(10, Math.floor(Math.log10(max))), f = max / e, st = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; for (var i = 0; i < st.length; i++) if (f <= st[i] + 1e-9) return st[i] * e; return 10 * e; }
  function col(c) { return c && c.charAt(0) === '-' ? css(c) : c; }
  function legend(box, series) {
    if (series.length < 2) return;
    var lg = D.createElement('div'); lg.className = 'ch-lg';
    lg.innerHTML = series.map(function (s) { return '<span><i style="background:' + col(s.color) + '"></i>' + SB.esc(s.name) + '</span>'; }).join('');
    box.appendChild(lg);
  }
  function info(box) { var d = D.createElement('div'); d.className = 'ch-info'; d.innerHTML = '&nbsp;'; box.appendChild(d); return d; }
  // opt: {labels:[], series:[{name,color,vals}], stacked:bool, fmt:fn, h:int, line:bool, every:int, minW:int, neg:bool}
  SB.chart = function (box, opt) {
    if (typeof box === 'string') box = SB.$(box);
    if (!box) return;
    box.innerHTML = '';
    var L = opt.labels, S = opt.series, n = L.length, fmt = opt.fmt || function (v) { return SB.num(v); };
    var bw = opt.bw || 14, padL = 44, padR = 8, padT = 10, padB = 22, H = opt.h || 190;
    var W0 = Math.max(opt.minW || 320, box.clientWidth || 320);
    var minStep = opt.line ? 4 : (opt.stacked ? 5 : 4 * S.length + 2);
    var W = Math.max(W0, padL + padR + n * minStep);
    var max = 0, min = 0;
    for (var i = 0; i < n; i++) {
      if (opt.stacked) { var pos = 0, ng = 0; S.forEach(function (s) { var v = s.vals[i] || 0; if (v > 0) pos += v; else ng += v; }); max = Math.max(max, pos); min = Math.min(min, ng); }
      else S.forEach(function (s) { var v = s.vals[i]; if (v != null) { max = Math.max(max, v); min = Math.min(min, v); } });
    }
    var top = nice(max), bot = min < 0 ? -nice(-min) : 0;
    var ih = H - padT - padB, iw = W - padL - padR;
    function y(v) { return padT + ih * (top - v) / ((top - bot) || 1); }
    var sc = D.createElement('div'); sc.className = 'ch-sc';
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img', 'aria-label': opt.title || '' }, sc);
    var grid = css('--border'), dim = css('--dim');
    [bot, (bot + top) / 2, top].concat(bot < 0 ? [0] : []).forEach(function (v) {
      if (opt.int && v !== Math.round(v)) return;
      el('line', { x1: padL, x2: W - padR, y1: y(v), y2: y(v), stroke: grid, 'stroke-width': 1 }, svg);
      var t = el('text', { x: padL - 4, y: y(v) + 4, 'text-anchor': 'end', 'font-size': 10, fill: dim }, svg); t.textContent = (opt.axisFmt || fmt)(v);
    });
    var step = iw / n, every = opt.every || Math.max(1, Math.ceil(n / Math.floor(iw / 48)));
    var ticks = [];
    for (var j = 0; j < n; j++) if (j % every === 0) ticks.push(j);
    if (ticks[ticks.length - 1] !== n - 1) { if ((n - 1 - ticks[ticks.length - 1]) * step < 48) ticks.pop(); ticks.push(n - 1); }
    ticks.forEach(function (j) {
      var cx = padL + step * (j + 0.5), anc = 'middle';
      if (cx + 24 > W) { cx = W - 2; anc = 'end'; } else if (cx - 24 < 0) { cx = 2; anc = 'start'; }
      var tx = el('text', { x: cx, y: H - 6, 'text-anchor': anc, 'font-size': 10, fill: dim }, svg); tx.textContent = L[j];
    });
    var inf = null;
    function show(j) {
      if (!inf) return;
      inf.innerHTML = '<b>' + SB.esc(L[j]) + '</b> ' + S.map(function (s) { return '<span><i style="background:' + col(s.color) + '"></i>' + SB.esc(s.name) + ' ' + fmt(s.vals[j]) + '</span>'; }).join(' ');
    }
    if (opt.line) {
      S.forEach(function (s) {
        var d = '', pen = false;
        for (var j = 0; j < n; j++) { var v = s.vals[j]; if (v == null) { pen = false; continue; } d += (pen ? 'L' : 'M') + (padL + step * (j + 0.5)).toFixed(1) + ' ' + y(v).toFixed(1); pen = true; }
        el('path', { d: d, fill: 'none', stroke: col(s.color), 'stroke-width': 2, 'stroke-linejoin': 'round' }, svg);
      });
    } else {
      for (var j2 = 0; j2 < n; j2++) {
        var x0 = padL + step * j2, w = opt.stacked ? Math.min(bw, step * 0.75) : Math.min(bw, step * 0.8 / S.length);
        var accP = 0, accN = 0;
        S.forEach(function (s, k) {
          var v = s.vals[j2]; if (v == null) return;
          var a, b;
          if (opt.stacked) { if (v >= 0) { a = accP; b = accP + v; accP = b; } else { a = accN + v; b = accN; accN = a; } }
          else { a = Math.min(0, v); b = Math.max(0, v); }
          var bx = opt.stacked ? x0 + (step - w) / 2 : x0 + (step - w * S.length) / 2 + k * w;
          el('rect', { x: bx.toFixed(1), y: y(b).toFixed(1), width: Math.max(1, w - 1).toFixed(1), height: Math.max(0.5, y(a) - y(b)).toFixed(1), fill: col(s.color), rx: 1 }, svg);
        });
      }
    }
    // hit areas
    for (var h = 0; h < n; h++) {
      var r = el('rect', { x: padL + step * h, y: padT, width: step, height: ih, fill: 'transparent' }, svg);
      (function (j) { r.addEventListener('mouseenter', function () { show(j); }); r.addEventListener('click', function () { show(j); }); })(h);
    }
    box.appendChild(sc);
    legend(box, S);
    inf = info(box);
    show(n - 1);
    sc.scrollLeft = sc.scrollWidth;
  };
  // horizontal bars: items [[label, value, sub]]
  SB.hbar = function (box, items, fmt, color) {
    if (typeof box === 'string') box = SB.$(box);
    if (!box) return;
    var max = Math.max.apply(null, items.map(function (x) { return Math.abs(x[1] || 0); })) || 1;
    box.innerHTML = '<div class="hb">' + items.map(function (x) {
      var w = Math.abs(x[1] || 0) / max * 100;
      return '<div class="hb-r"><span class="hb-l">' + SB.esc(x[0]) + '</span><span class="hb-t"><i style="width:' + w.toFixed(1) + '%;background:' + col(color || '--gold') + '"></i></span><span class="hb-v">' + (fmt ? fmt(x[1]) : SB.num(x[1])) + (x[2] ? '<small> ' + SB.esc(x[2]) + '</small>' : '') + '</span></div>';
    }).join('') + '</div>';
  };
  // heatmap as table: rows names, cols labels, m[col][row] values in 0..1 share
  SB.heat = function (box, rows, cols, m, fmt) {
    if (typeof box === 'string') box = SB.$(box);
    if (!box) return;
    var mx = 0; m.forEach(function (c) { c.forEach(function (v) { if (v > mx) mx = v; }); });
    var h = '<div class="s-scroll ht-w"><table class="ht"><thead><tr><th></th>' + cols.map(function (c) { return '<th>' + SB.esc(c).replace('Q', '<br>Q') + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r, i) {
      h += '<tr><th>' + SB.esc(r) + '</th>' + cols.map(function (c, j) { var v = m[j][i]; var a = mx ? v / mx : 0; return '<td title="' + SB.esc(r + ' ' + c + ' ' + fmt(v)) + '" style="background:rgba(201,58,46,' + (0.06 + a * 0.84).toFixed(2) + ')' + (a > 0.55 ? ';color:#fff' : '') + '">' + fmt(v) + '</td>'; }).join('') + '</tr>';
    });
    box.innerHTML = h + '</tbody></table></div>';
    var w = box.querySelector('.ht-w'); if (w) w.scrollLeft = w.scrollWidth;
  };
  // sortable tables: <table class="s-tbl" data-sort> with <th data-k="n|s">
  SB.sortable = function (tbl) {
    if (!tbl) return;
    tbl.querySelectorAll('th[data-k]').forEach(function (th, idx) {
      th.addEventListener('click', function () {
        var ci = Array.prototype.indexOf.call(th.parentNode.children, th), tb = tbl.tBodies[0];
        var asc = th.getAttribute('data-o') !== 'asc'; th.setAttribute('data-o', asc ? 'asc' : 'desc');
        var rows = Array.prototype.slice.call(tb.rows);
        rows.sort(function (a, b) {
          var x = a.cells[ci].getAttribute('data-v'), y = b.cells[ci].getAttribute('data-v');
          if (th.getAttribute('data-k') === 'n') { x = x === '' || x == null ? -Infinity : +x; y = y === '' || y == null ? -Infinity : +y; return asc ? x - y : y - x; }
          return asc ? String(x).localeCompare(String(y), 'zh') : String(y).localeCompare(String(x), 'zh');
        });
        rows.forEach(function (r) { tb.appendChild(r); });
      });
    });
  };
  // ================= 页面模块 =================
  SB.pages = {};
  function gname(X, g) { for (var i = 0; i < X.g.length; i++) if (X.g[i][0] === g) return X.g[i][1]; return g; }
  function sIndex(X) { if (X._si) return X._si; var m = {}; X.s.forEach(function (r) { m[r[0]] = r; }); X._si = m; return m; }
  // 视图 → 账户是否属于：all=默认合计（含理事会、含汇金投资）；all_ext=再加养老金、大基金；其它=单个主体
  function inView(X, a, v) { if (v === 'all') return X.tot.indexOf(a[3]) >= 0; if (v === 'all_ext') return true; return a[3] === v; }
  function badge(n) { return ' <small class="cnt">' + n + '</small>'; }

  // ---------- 概览：口径开关 + 关注列表 ----------
  SB.pages.index = function () {
    var box = SB.$('#kj'); if (!box) return;
    var inputs = SB.$$('input[data-kj]', box), K = null;
    function on(id) { var el = box.querySelector('input[data-kj="' + id + '"]'); return el ? el.checked : false; }
    function calc() {
      if (!K) return;
      var en = {}; K.base.forEach(function (c) { en[c] = 1; });
      ['sb_lsh', 'hj_state', 'yl', 'djj'].forEach(function (c) { if (on(c)) en[c] = 1; });
      var n = 0, mv = 0, cnt = { 'new': 0, up: 0, down: 0, same: 0, exit: 0 };
      K.rows.forEach(function (r) {
        var L = 0, P = 0, M = 0, inL = 0, inP = 0;
        r[1].forEach(function (x) { var c = K.comps[x[0]]; if (!en[c]) return; if (x[1] != null) { L += x[1]; inL = 1; M += x[3] || 0; } if (x[2] != null) { P += x[2]; inP = 1; } });
        if (inL) { n++; mv += M; cnt[!inP ? 'new' : (L > P ? 'up' : (L < P ? 'down' : 'same'))]++; } else if (inP) cnt.exit++;
      });
      var set = function (id, v) { var el = D.getElementById(id); if (el) el.textContent = v; };
      set('kj-n', SB.num(n)); set('kj-mv', SB.yi(mv, 0)); ['new', 'up', 'down', 'same', 'exit'].forEach(function (k) { set('kj-' + k, SB.num(cnt[k])); });
      var lab = []; if (!on('sb_lsh')) lab.push('不含理事会直接持股'); if (!on('hj_state')) lab.push('剔除中央汇金投资长期股权'); if (on('yl')) lab.push('含养老金'); if (on('djj')) lab.push('含大基金');
      set('kj-label', lab.length ? '当前口径：' + lab.join('、') : '当前口径：本站默认（含理事会直接持股；不含养老金、大基金）');
      SB.setQS({ lsh: on('sb_lsh') ? '' : '0', hjs: on('hj_state') ? '' : '0', yl: on('yl') ? '1' : '', djj: on('djj') ? '1' : '' });
    }
    if (SB.qs('lsh') === '0') box.querySelector('input[data-kj="sb_lsh"]').checked = false;
    if (SB.qs('hjs') === '0') box.querySelector('input[data-kj="hj_state"]').checked = false;
    if (SB.qs('yl') === '1') box.querySelector('input[data-kj="yl"]').checked = true;
    if (SB.qs('djj') === '1') box.querySelector('input[data-kj="djj"]').checked = true;
    inputs.forEach(function (i) { i.disabled = true; i.addEventListener('change', calc); });
    SB.get('kj').then(function (k) { K = k; inputs.forEach(function (i) { i.disabled = false; }); calc(); })['catch'](function (e) { var n = SB.$('#kj-label'); if (n) n.textContent = '口径开关暂时不可用（' + e.message + '），下表为默认口径。'; });
    // 关注列表
    var wl = SB.watch.get(), wb = SB.$('#watch');
    if (wb && wl.length) {
      wb.hidden = false;
      Promise.all([SB.get('idx')]).then(function (r) {
        var X = r[0], si = sIndex(X), last = X.q[X.q.length - 1], h = '';
        wl.forEach(function (w) {
          var k = w[0];
          if (k.charAt(0) === 'a') { var code = k.slice(2), a = X.a.filter(function (x) { return x[0] === code; })[0]; h += '<li>' + (a ? SB.alink(code, a[2]) + ' <small class="dim">' + (a[5] === last ? last + ' 持有 ' + a[6] + ' 只' : '最近一期 ' + a[5]) + '</small>' : SB.esc(w[1])) + '</li>'; }
          else { var c = k.slice(2), s = si[c]; h += '<li>' + (s ? SB.slink(c, s[1], s[9]) + ' <small class="dim">' + (s[7] === last ? last + ' 在册：' + s[8].split(',').filter(Boolean).map(function (g) { return gname(X, g); }).join('、') : '最近一期 ' + s[7]) + '</small>' : SB.esc(w[1])) + '</li>'; }
        });
        wb.querySelector('ul').innerHTML = h;
      })['catch'](function () { });
    }
  };

  // ---------- 持股查询：股票 + 账户统一搜索 + 筛选（写进网址） ----------
  SB.pages.chaxun = function () {
    var f = SB.$('#cx'), out = SB.$('#cx-out'); if (!f) return;
    var X = null, inp = f.querySelector('input[name=q]');
    ['q', 'g', 'b', 'xst', 'i', 'cur'].forEach(function (k) { var v = SB.qs(k), el = f.elements[k]; if (v != null && el) { if (el.type === 'checkbox') el.checked = v === '1'; else el.value = v; } });
    function run() {
      if (!X) return;
      var q = inp.value.trim(), g = f.elements.g.value, b = f.elements.b.value, xst = f.elements.xst.checked, ind = f.elements.i.value, cur = f.elements.cur.checked;
      SB.setQS({ q: q, g: g, b: b, xst: xst, i: ind, cur: cur });
      var last = X.q[X.q.length - 1], ql = q.toLowerCase();
      var match = function (s) { return !q || s[0].indexOf(q) === 0 || s[1].toLowerCase().indexOf(ql) >= 0; };
      var base = X.s.filter(function (s) {
        if (!match(s)) return false;
        if (b && s[3] !== b) return false; if (xst && s[4]) return false; if (ind && s[2] !== ind) return false;
        return true;
      });
      // 主体按钮上的数量
      SB.$$('#cx-g button').forEach(function (bt) { var gv = bt.getAttribute('data-g'); var n = base.filter(function (s) { var set = cur ? s[8] : s[11]; return !gv || (',' + set + ',').indexOf(',' + gv + ',') >= 0; }).length; bt.querySelector('.cnt').textContent = n; bt.setAttribute('aria-pressed', gv === g ? 'true' : 'false'); });
      var res = base.filter(function (s) { var set = cur ? s[8] : s[11]; if (cur && s[7] !== last) return false; return !g || (',' + set + ',').indexOf(',' + g + ',') >= 0; });
      res.sort(function (a, c) { return (c[10] || 0) - (a[10] || 0) || c[5] - a[5]; });
      var accs = q ? X.a.filter(function (a) { return (a[2] + a[1]).toLowerCase().indexOf(ql) >= 0 || a[0].indexOf(q) === 0; }).filter(function (a) { return !g || a[3] === g; }) : [];
      var h = '';
      if (accs.length) h += '<h3>账户（' + accs.length + '）</h3><ul class="ul">' + accs.slice(0, 50).map(function (a) { return '<li>' + SB.etag(a[3], gname(X, a[3])) + SB.alink(a[0], a[2]) + ' <small class="dim">' + (a[5] === last ? last + ' 持有 ' + a[6] + ' 只' : '最近一期 ' + a[5]) + '</small></li>'; }).join('') + '</ul>';
      h += '<h3>股票（' + res.length + '）</h3>';
      if (!res.length) h += '<p class="dim">没有符合条件的股票。</p>';
      else {
        h += '<div class="scroll"><table class="tbl" id="cx-t"><thead><tr><th class="l">股票</th><th class="l">行业</th><th class="l">' + last + ' 在册主体</th><th>合计市值(亿)</th><th>出现季度</th><th class="l">首次/最近</th></tr></thead><tbody>';
        res.slice(0, 300).forEach(function (s) {
          h += '<tr><td class="l">' + SB.slink(s[0], s[1], s[9]) + '</td><td class="l">' + SB.esc(s[2] || NA) + '</td><td class="l">' + (s[7] === last ? s[8].split(',').filter(Boolean).map(function (gg) { return SB.etag(gg, gname(X, gg)); }).join('') : '<span class="dim">已不在前十</span>') + '</td><td>' + (s[7] === last ? SB.yi(s[10], 1) : NA) + '</td><td>' + s[5] + '</td><td class="l">' + s[6] + ' / ' + s[7] + '</td></tr>';
        });
        h += '</tbody></table></div>' + (res.length > 300 ? '<p class="note">只显示前 300 条，请加筛选条件。</p>' : '') + '<p class="note"><button type="button" class="btn" data-csv="cx-t" data-fn="chaxun">导出当前结果 CSV</button></p>';
      }
      out.innerHTML = h; SB.bindCsv(out);
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    f.addEventListener('change', run);
    inp.addEventListener('input', function () { clearTimeout(f._t); f._t = setTimeout(run, 200); });
    SB.$$('#cx-g button').forEach(function (bt) { bt.addEventListener('click', function () { f.elements.g.value = bt.getAttribute('data-g'); run(); }); });
    out.innerHTML = '<p class="dim">加载中…</p>';
    SB.get('idx').then(function (x) { X = x; var sel = f.elements.i; Object.keys(X.hy).sort(function (a, b) { return a.localeCompare(b, 'zh'); }).forEach(function (k) { var o = D.createElement('option'); o.value = k; o.textContent = k; sel.appendChild(o); }); var iv = SB.qs('i'); if (iv) sel.value = iv; run(); })['catch'](function (e) { SB.fail(out, e); });
  };

  // ---------- 季度变动：季度 × 主体 × 状态 × 板块/ST/行业/阈值（写进网址） ----------
  SB.pages.biandong = function () {
    var f = SB.$('#bd'), out = SB.$('#bd-out'); if (!f) return;
    var X = null, QD = {}, first = true;
    ['q', 'v', 's', 'b', 'xst', 'i', 'pmin', 'cmin', 'o'].forEach(function (k) { var v = SB.qs(k), el = f.elements[k]; if (v != null && el) { if (el.type === 'checkbox') el.checked = v === '1'; else el.value = v; } });
    function rowsFor(d, v) {
      var out = [];
      d.s.forEach(function (s) {
        var rs = s[2].filter(function (r) { return inView(X, X.a[r[0]], v); });
        if (!rs.length) return;
        var st = s[3][v] || [null, null, null], S = 0, P = 0, M = 0, anyP = 0, anyM = 0;
        rs.forEach(function (r) { S += r[1] || 0; if (r[2] != null) { P += r[2]; anyP = 1; } if (r[3] != null) { M += r[3]; anyM = 1; } });
        out.push({ c: s[0], n: s[1], rs: rs, st: st[0], dS: st[1], dP: st[2], S: S, P: anyP ? P : null, M: anyM ? M : null, k: rs.length });
      });
      (d.ex[v] || []).forEach(function (e) { out.push({ c: e[0], n: e[1], rs: [], st: 'exit', dS: -e[2], dP: e[3] == null ? null : -e[3], S: e[2], P: e[3], M: e[4], k: e[5], ex: 1 }); });
      return out;
    }
    function render() {
      var q = f.elements.q.value, v = f.elements.v.value, s = f.elements.s.value, b = f.elements.b.value, xst = f.elements.xst.checked, ind = f.elements.i.value,
        pmin = parseFloat(f.elements.pmin.value) || 0, cmin = parseFloat(f.elements.cmin.value) || 0, o = f.elements.o.value;
      if (!first) SB.setQS({ q: q === X.q[X.q.length - 1] ? '' : q, v: v === 'all' ? '' : v, s: s === 'new' ? '' : s, b: b, xst: xst, i: ind, pmin: pmin || '', cmin: cmin || '', o: o === 'mv' ? '' : o });
      first = false;
      out.innerHTML = '<p class="dim">加载中…</p>';
      (QD[q] ? Promise.resolve(QD[q]) : SB.get('q/' + q).then(function (d) { QD[q] = d; return d; })).then(function (d) {
        var si = sIndex(X);
        var all = rowsFor(d, v).filter(function (r) {
          var m = si[r.c] || [];
          if (b && m[3] !== b) return false; if (xst && m[4]) return false; if (ind && m[2] !== ind) return false;
          if (pmin && !(r.P >= pmin)) return false;
          if (cmin) { var prev = r.st === 'new' ? 0 : (r.ex ? r.S : r.S - (r.dS || 0)); var cp = prev > 0 ? Math.abs(r.dS || 0) / prev * 100 : (r.st === 'new' ? Infinity : 0); if (!(cp >= cmin)) return false; }
          return true;
        });
        var cnt = { all: 0, 'new': 0, up: 0, down: 0, same: 0, exit: 0 };
        all.forEach(function (r) { if (r.st) cnt[r.st]++; if (r.st !== 'exit') cnt.all++; });
        SB.$$('#bd-s button').forEach(function (bt) { var k = bt.getAttribute('data-s'); bt.querySelector('.cnt').textContent = cnt[k]; bt.setAttribute('aria-pressed', k === s ? 'true' : 'false'); });
        var rows = all.filter(function (r) { return s === 'all' ? r.st !== 'exit' : r.st === s; });
        var key = { mv: function (r) { return r.M || 0; }, abs: function (r) { return Math.abs(r.dS || 0) * (r.M && r.S ? r.M / r.S : 0); }, pct: function (r) { return r.P || 0; }, n: function (r) { return r.k; }, dp: function (r) { return Math.abs(r.dP || 0); } }[o] || function (r) { return r.M || 0; };
        rows.sort(function (a, c) { return key(c) - key(a); });
        var lim = out._all ? rows.length : 200;
        var h = '<p class="note">' + SB.qcn(q) + ' · ' + SB.esc(f.elements.v.options[f.elements.v.selectedIndex].text) + ' · ' + rows.length + ' 只</p><div class="scroll"><table class="tbl" id="bd-t" data-sort><thead><tr><th class="l" data-k="s">股票</th><th class="l">状态</th><th data-k="n">账户数</th><th data-k="n">合计持股(万股)</th><th data-k="n">变动(万股)</th><th data-k="n">占流通股</th><th data-k="n">占比变动</th><th data-k="n">市值(亿元)</th><th class="l">账户</th></tr></thead><tbody>';
        rows.slice(0, lim).forEach(function (r) {
          var m = si[r.c] || [r.c, r.n];
          h += '<tr><td class="l" data-v="' + r.c + '">' + SB.slink(r.c, m[1] || r.n, m[9]) + '</td><td class="l">' + SB.st(r.st) + '</td><td data-v="' + r.k + '">' + r.k + '</td><td data-v="' + r.S + '">' + SB.wan(r.S) + '</td><td data-v="' + (r.dS || 0) + '">' + (r.st === 'new' ? '<span class="up">新进</span>' : SB.signWan(r.dS)) + '</td><td data-v="' + (r.P || 0) + '">' + SB.pct(r.P) + '</td><td data-v="' + (r.dP || 0) + '">' + SB.pp(r.dP) + '</td><td data-v="' + (r.M || 0) + '">' + SB.yi(r.M) + '</td><td class="l"><small>' + r.rs.map(function (x) { var a = X.a[x[0]]; return SB.esc(a[1]); }).join('、') + '</small></td></tr>';
        });
        h += '</tbody></table></div>' + (rows.length > lim ? '<p class="note"><button type="button" class="btn" id="bd-more">显示全部 ' + rows.length + ' 条</button></p>' : '') + '<p class="note"><button type="button" class="btn" data-csv="bd-t" data-fn="biandong-' + q + '-' + v + '-' + s + '">导出当前页 CSV</button> 退出前十：上一季在前十大流通股东、本季不在，不等于清仓。</p>';
        out.innerHTML = h; SB.sortable(SB.$('#bd-t')); SB.bindCsv(out);
        var mb = SB.$('#bd-more'); if (mb) mb.addEventListener('click', function () { out._all = 1; render(); });
      })['catch'](function (e) { SB.fail(out, e); });
    }
    f.addEventListener('change', function () { out._all = 0; render(); });
    f.addEventListener('submit', function (e) { e.preventDefault(); render(); });
    SB.$$('#bd-s button').forEach(function (bt) { bt.addEventListener('click', function () { f.elements.s.value = bt.getAttribute('data-s'); out._all = 0; render(); }); });
    SB.get('idx').then(function (x) {
      X = x; var sel = f.elements.i; Object.keys(X.hy).sort(function (a, b) { return a.localeCompare(b, 'zh'); }).forEach(function (k) { var o = D.createElement('option'); o.value = k; o.textContent = k; sel.appendChild(o); });
      var iv = SB.qs('i'); if (iv) sel.value = iv;
      var qsel = f.elements.q, qv = SB.qs('q');
      if (qsel.options.length < 2) { qsel.innerHTML = ''; X.q.slice().reverse().slice(0, X.q.length - 1).forEach(function (q) { var o = D.createElement('option'); o.value = q; o.textContent = SB.qcn(q); qsel.appendChild(o); }); }
      if (qv) qsel.value = qv;
      if (location.search) render(); else { first = false; SB.$$('#bd-s button').forEach(function (bt) { bt.setAttribute('aria-pressed', bt.getAttribute('data-s') === 'new' ? 'true' : 'false'); }); }
    })['catch'](function (e) { SB.fail(out, e); });
  };

  // ---------- 个股动态页：有静态页的直接跳转 ----------
  SB.pages.detail = function () {
    var code = (SB.qs('code') || '').replace(/\D/g, '').slice(0, 6), out = SB.$('#dt-out'), h1 = SB.$('h1');
    if (!code) { out.innerHTML = '<p>请在<a href="' + BASE + 'chaxun.html">持股查询</a>里输入股票代码或名称。</p>'; return; }
    SB.get('idx').then(function (X) {
      var s = sIndex(X)[code];
      if (s && s[9]) { location.replace(BASE + 's/' + code + '.html'); return; }
      if (!s) { out.innerHTML = '<p>' + code + ' 在 2015 年以来的季报中没有出现本站统计的国家队账户。</p>'; return; }
      h1.textContent = s[1] + '（' + code + '）国家队持股历史';
      document.title = s[1] + '（' + code + '）国家队持股历史 - 国家队日报';
      SB.get('s/' + code.slice(0, 4)).then(function (d) {
        out.innerHTML = '<p>' + SB.esc(s[1]) + '（' + code + '，' + SB.esc(s[2] || '行业未分类') + '）在 ' + s[5] + ' 个季度出现过国家队账户，首次 ' + s[6] + '，最近一次 ' + s[7] + '。</p><div id="dt-h"></div>';
        SB.renderStockHist(SB.$('#dt-h'), code, d[code], X);
      });
    })['catch'](function (e) { SB.fail(out, e); });
  };

  // ---------- 账户目录：旧版 ?id= 网址跳到静态账户页 ----------
  SB.pages.zhuti = function () {
    var id = SB.qs('id'), m = SB.$('#legacy-map');
    if (id != null && m) { try { var map = JSON.parse(m.textContent); if (map[id]) location.replace(BASE + 'zhuti/' + map[id] + '.html'); } catch (e) { } }
  };
  SB.redraw = [];
  var rt; W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { SB.redraw.forEach(function (f) { f(); }); }, 250); });

  // ---------- 内联小图：<div class="ch" data-spec='{"labels":[],"series":[{"name","color","vals"}],"fmt":"yi|num|pct","stacked":1,"line":1}'> ----------
  var FMT = { yi: function (v) { return SB.yi(v, 0); }, yi2: function (v) { return SB.yi(v, 2); }, num: function (v) { return SB.num(v); }, pct: function (v) { return SB.pct(v, 1); }, rp: function (v) { return SB.rp(v, 1); } };
  SB.drawSpecs = function (root) {
    SB.$$('.ch[data-spec]', root).forEach(function (box) {
      var sp; try { sp = JSON.parse(box.getAttribute('data-spec')); } catch (e) { return; }
      var f = function () { box.style.minHeight = ''; SB.chart(box, { labels: sp.labels, series: sp.series, stacked: !!sp.stacked, line: !!sp.line, int: !!sp.int, h: sp.h, fmt: FMT[sp.fmt] || FMT.num, axisFmt: FMT[sp.afmt || sp.fmt] || FMT.num, title: sp.title }); };
      f(); SB.redraw.push(f);
    });
  };

  // ---------- CSV 导出：只导出当前页表格（含来源水印行） ----------
  SB.csv = function (tbl, fname) {
    var rows = [['来源：国家队日报 jiba.cu.ma ' + location.href.split('#')[0]], ['导出时间：' + new Date().toLocaleString('zh-CN') + '；数据整理自上市公司定期报告“前十名流通股东”（东方财富数据中心汇总）；引用请注明“国家队日报 jiba.cu.ma”；禁止批量转载与再分发']];
    var head = SB.$$('thead th', tbl).map(function (th) { return th.textContent.replace(/\s*↕$/, ''); });
    rows.push(head);
    SB.$$('tbody tr', tbl).forEach(function (tr) { if (tr.hidden || tr.style.display === 'none') return; rows.push(SB.$$('td,th', tr).map(function (td) { return td.textContent.trim(); })); });
    var txt = '\ufeff' + rows.map(function (r) { return r.map(function (c) { c = String(c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n');
    var a = D.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv;charset=utf-8' })); a.download = (fname || 'guojiadui') + '.csv';
    D.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  function bindCsv(root) {
    SB.$$('[data-csv]', root).forEach(function (b) {
      if (b._b) return; b._b = 1;
      b.addEventListener('click', function () { var t = D.getElementById(b.getAttribute('data-csv')); if (t) SB.csv(t.tagName === 'TABLE' ? t : t.querySelector('table'), b.getAttribute('data-fn')); });
    });
  }
  SB.bindCsv = bindCsv;

  // ---------- 关注列表（localStorage，不需要登录） ----------
  var WK = 'jb_watch_v1';
  SB.watch = { get: function () { try { return JSON.parse(localStorage.getItem(WK) || '[]'); } catch (e) { return []; } },
    set: function (a) { try { localStorage.setItem(WK, JSON.stringify(a.slice(0, 200))); } catch (e) { } },
    has: function (k) { return SB.watch.get().some(function (x) { return x[0] === k; }); },
    toggle: function (k, n) { var a = SB.watch.get(), i = -1; a.forEach(function (x, j) { if (x[0] === k) i = j; }); if (i >= 0) a.splice(i, 1); else a.unshift([k, n]); SB.watch.set(a); return i < 0; } };
  function bindWatch(root) {
    SB.$$('[data-watch]', root).forEach(function (b) {
      var k = b.getAttribute('data-watch'), n = b.getAttribute('data-name');
      var paint = function () { var on = SB.watch.has(k); b.textContent = on ? '★ 已关注' : '☆ 关注'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); };
      paint(); b.addEventListener('click', function () { SB.watch.toggle(k, n); paint(); });
    });
  }

  // ---------- 字号 ----------
  function bindFont() {
    var k = 'jb_fs', v; try { v = localStorage.getItem(k); } catch (e) { }
    if (v) D.documentElement.style.fontSize = v;
    SB.$$('[data-fs]').forEach(function (b) { b.addEventListener('click', function () { var s = b.getAttribute('data-fs'); D.documentElement.style.fontSize = s; try { localStorage.setItem(k, s); } catch (e) { } }); });
  }

  // ---------- 统一搜索框（股票 + 账户） ----------
  function bindSearch() {
    SB.$$('form[data-search]').forEach(function (f) {
      f.addEventListener('submit', function (e) { e.preventDefault(); var v = f.querySelector('input').value.trim(); if (v) location.href = BASE + 'chaxun.html?q=' + encodeURIComponent(v); });
    });
  }

  // ---------- 静态页“加载全部历史” ----------
  function histStock(box) {
    var code = box.getAttribute('data-code');
    box.innerHTML = '<p class="dim">加载中…</p>';
    Promise.all([SB.get('s/' + code.slice(0, 4)), SB.get('idx')]).then(function (r) {
      var s = r[0][code], X = r[1];
      if (!s) { box.innerHTML = '<p class="dim">没有更多历史。</p>'; return; }
      SB.renderStockHist(box, code, s, X);
    })['catch'](function (e) { SB.fail(box, e); });
  }
  SB.renderStockHist = function (box, code, s, X) {
    var Q = X.q, A = X.a, G = X.g, h = s.h;
    var ent = {}; h.forEach(function (x) { x[2].forEach(function (r) { ent[A[r[0]][3]] = 1; }); });
    var gl = G.filter(function (g) { return ent[g[0]]; });
    var labels = h.map(function (x) { return Q[x[0]]; });
    var series = gl.map(function (g) { return { name: g[1], color: g[2], vals: h.map(function (x) { var t = 0, any = 0; x[2].forEach(function (r) { if (A[r[0]][3] === g[0] && r[2] != null) { t += r[2]; any = 1; } }); return any ? Math.round(t * 100) / 100 : null; }) }; });
    var html = '<h3>各主体合计占流通股比例（%）</h3><div class="ch hc"></div><h3>全部季度明细（' + h.length + ' 个季度）</h3><div class="scroll"><table class="tbl" id="hist-' + code + '"><thead><tr><th class="l">报告期</th><th class="l">账户</th><th>持股(万股)</th><th>变动(万股)</th><th>占流通股</th><th>市值(亿元)</th><th>名次</th></tr></thead><tbody>';
    h.slice().reverse().forEach(function (x) {
      x[2].forEach(function (r, j) {
        var a = A[r[0]];
        html += '<tr' + (j ? ' class="sub"' : '') + '><td class="l">' + (j ? '' : Q[x[0]] + (x[1] ? '<small class="dim"> 公告' + x[1] + '</small>' : '')) + '</td><td class="l">' + SB.etag(a[3], (G.filter(function (g) { return g[0] === a[3]; })[0] || [0, a[3]])[1]) + SB.alink(a[0], a[2]) + '</td><td>' + SB.wan(r[1]) + '</td><td>' + SB.chg(r[4]) + '</td><td>' + SB.pct(r[2]) + '</td><td>' + SB.yi(r[3]) + '</td><td>' + (r[5] || NA) + '</td></tr>';
      });
    });
    html += '</tbody></table></div><p class="note"><button type="button" class="btn" data-csv="hist-' + code + '" data-fn="' + code + '-history">导出本表 CSV</button></p>';
    box.innerHTML = html;
    var f = function () { SB.chart(box.querySelector('.hc'), { labels: labels, series: series, stacked: true, fmt: function (v) { return SB.pct(v, 2); } }); };
    f(); SB.redraw.push(f); bindCsv(box);
  };
  function histAccount(box) {
    var code = box.getAttribute('data-code');
    box.innerHTML = '<p class="dim">加载中…</p>';
    Promise.all([SB.get('a/' + code), SB.get('idx')]).then(function (r) {
      var p = r[0], X = r[1], Q = X.q, S = X.s, html = '';
      var stat = {}; S.forEach(function (x) { stat[x[0]] = x; });
      p.h.slice().reverse().forEach(function (x, k) {
        html += '<details' + (k < 1 ? ' open' : '') + '><summary>' + Q[x[0]] + ' · ' + x[1].length + ' 只</summary><div class="scroll"><table class="tbl"><thead><tr><th class="l">股票</th><th>持股(万股)</th><th>变动(万股)</th><th>占流通股</th><th>市值(亿元)</th><th>名次</th></tr></thead><tbody>';
        x[1].forEach(function (r) { var s = stat[r[0]] || [r[0], r[0]]; html += '<tr><td class="l">' + SB.slink(r[0], s[1], s[9]) + '</td><td>' + SB.wan(r[1]) + '</td><td>' + SB.chg(r[4]) + '</td><td>' + SB.pct(r[2]) + '</td><td>' + SB.yi(r[3]) + '</td><td>' + (r[5] || NA) + '</td></tr>'; });
        html += '</tbody></table></div></details>';
      });
      box.innerHTML = html || '<p class="dim">没有更多历史。</p>';
    })['catch'](function (e) { SB.fail(box, e); });
  }
  function bindHist() {
    SB.$$('[data-hist]').forEach(function (b) {
      b.addEventListener('click', function () { var box = D.getElementById(b.getAttribute('data-hist')); b.remove(); (box.getAttribute('data-kind') === 'a' ? histAccount : histStock)(box); });
    });
  }

  SB.init = function () {
    SB.drawSpecs(D);
    SB.$$('table[data-sort]').forEach(SB.sortable);
    bindCsv(D); bindWatch(D); bindFont(); bindSearch(); bindHist();
    var p = D.body.getAttribute('data-p');
    if (p && SB.pages && SB.pages[p]) SB.pages[p]();
  };
  W.SB = SB;
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(SB.init, 0); }); else setTimeout(SB.init, 0);
})(window);
