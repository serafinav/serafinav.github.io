/* 国家队持仓 — tiny vanilla JS: sortable tables, filters, tabs, canvas charts. No dependencies. */
(function () {
  'use strict';
  var BASE = '/guojiadui/';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var css = getComputedStyle(document.documentElement);
  var C = { up: css.getPropertyValue('--up').trim() || '#c93a2e', down: css.getPropertyValue('--down').trim() || '#159a6c', text: css.getPropertyValue('--text').trim() || '#222', dim: css.getPropertyValue('--dim').trim() || '#888', grid: css.getPropertyValue('--border').trim() || '#ddd', link: css.getPropertyValue('--link').trim() || '#2457a6', gold: css.getPropertyValue('--gold').trim() || '#a87b0a' };

  /* ---------- sortable tables ---------- */
  $$('table.sortable').forEach(function (t) {
    $$('th[data-k]', t).forEach(function (th) {
      th.addEventListener('click', function () {
        var k = +th.getAttribute('data-k'), dir = th.getAttribute('data-d') === 'd' ? 1 : -1;
        $$('th[data-k]', t).forEach(function (x) { x.removeAttribute('data-d'); });
        th.setAttribute('data-d', dir === -1 ? 'd' : 'a');
        var tb = t.tBodies[0], t2 = t.id === 'ov' ? $('#ov2') : null, rows = $$('tr', tb).concat(t2 ? $$('tr', t2.tBodies[0]) : []);
        rows.sort(function (a, b) {
          var x = a.cells[k], y = b.cells[k];
          if (th.getAttribute('data-t') === 's') return dir * (x.textContent > y.textContent ? 1 : -1);
          return dir * ((+x.getAttribute('data-v') || 0) - (+y.getAttribute('data-v') || 0));
        });
        rows.forEach(function (r, i) { (t2 && i >= 15 ? t2.tBodies[0] : tb).appendChild(r); });
      });
    });
  });
  /* ---------- group filter + code/name search (q46) ---------- */
  var flt = $('#ovFilter'), q46 = $('#q46');
  function applyF() {
    var g = flt ? flt.value : '', q = q46 ? q46.value.trim().toLowerCase() : '', more = $('#ovmore'), hitMore = false;
    $$('#ovfull tbody tr, #ov tbody tr, #ov2 tbody tr').forEach(function (r) {
      var ok = (!g || r.getAttribute('data-g') === g) && (!q || r.cells[0].textContent.toLowerCase().indexOf(q) >= 0);
      r.hidden = !ok; if (ok && q && r.parentNode.parentNode.id === 'ov2') hitMore = true;
    });
    if (more && q && hitMore) more.open = true;
  }
  if (flt) flt.addEventListener('change', applyF);
  if (q46) q46.addEventListener('input', applyF);
  /* ---------- CSV download: server file data/etf46.csv when it is there, else built from the table in the page ---------- */
  $$('a[data-csv]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      var href = a.getAttribute('href');
      function local() {
        var t = document.getElementById(a.getAttribute('data-csv')); if (!t) return;
        var hd = $$('thead th', t).map(function (th) { return th.textContent.replace(/[↕\s]+$/, '').trim(); });
        hd.splice(1, 0, '代码', '跟踪指数');
        var rows = $$('tbody tr', t).concat(t.id === 'ov' && $('#ov2') ? $$('#ov2 tbody tr') : []);
        var q = function (v) { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
        var out = [hd.map(q).join(',')];
        rows.forEach(function (r) {
          var c0 = r.cells[0], nm = (c0.querySelector('a') || c0).textContent.trim(), sm = c0.querySelector('small'), ci = sm ? sm.textContent.split('·') : ['', ''];
          var v = [nm, (ci[0] || '').trim(), (ci[1] || '').trim()];
          for (var k = 1; k < r.cells.length; k++) v.push(r.cells[k].textContent.replace(/[,+%]/g, '').trim());
          out.push(v.map(q).join(','));
        });
        var b = new Blob(['\ufeff' + out.join('\n')], { type: 'text/csv;charset=utf-8' }), u = URL.createObjectURL(b), x = document.createElement('a');
        x.href = u; x.download = 'guojiadui-etf46.csv'; document.body.appendChild(x); x.click(); setTimeout(function () { URL.revokeObjectURL(u); x.remove(); }, 500);
      }
      fetch(href, { method: 'HEAD', cache: 'no-cache' }).then(function (r) { if (r.ok && /csv/.test(r.headers.get('content-type') || '')) location.href = href; else local(); }).catch(local);
    });
  });
  function badge(p) {
    if (p === 'None' || p === null || p === '') return '<span class="muted">—</span>';
    p = +p; return '<span class="pb' + (p >= 95 ? ' hi' : (p <= 5 ? ' lo' : '')) + '">' + Math.round(p) + '%</span>';
  }
  var ps = $('#pctSample');
  if (ps) ps.addEventListener('change', function () {
    var a = ps.value === '1y' ? 'data-y' : 'data-a';
    $$('#ovfull td[data-a]').forEach(function (td) { td.innerHTML = badge(td.getAttribute(a)); td.setAttribute('data-v', td.getAttribute(a) === 'None' ? 0 : td.getAttribute(a)); });
  });
  /* ---------- tabs ---------- */
  $$('.tabs').forEach(function (tb) {
    $$('button', tb).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('button', tb).forEach(function (x) { x.setAttribute('aria-selected', 'false'); var p = document.getElementById(x.getAttribute('data-tab')); if (p) p.hidden = true; });
        b.setAttribute('aria-selected', 'true'); document.getElementById(b.getAttribute('data-tab')).hidden = false;
      });
    });
  });

  /* ---------- chart ---------- */
  function fmt(v, d) { if (v === null || v === undefined || isNaN(v)) return '—'; var a = Math.abs(v); d = d === undefined ? (a >= 100 ? 0 : (a >= 10 ? 1 : 2)) : d; return v.toLocaleString('zh-CN', { maximumFractionDigits: d, minimumFractionDigits: d }); }
  function ext(a) { var lo = Infinity, hi = -Infinity; a.forEach(function (v) { if (v !== null && v !== undefined && !isNaN(v)) { if (v < lo) lo = v; if (v > hi) hi = v; } }); if (lo === Infinity) return [0, 1]; if (lo === hi) { lo -= 1; hi += 1; } return [lo, hi]; }
  /* 2026-12-09 wm4: no watermark code here any more — /assets/jb-top.js draws the one site watermark (fixed size, behind the canvas) */
  // spec: {dates, bars:{data,label}, line:{data,label,color}, line2:{data,label,dashed}}
  function draw(el, spec) {
    var cv = $('canvas', el), tip = $('.tip', el), dpr = window.devicePixelRatio || 1;
    var W = el.clientWidth, H = el.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
    var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    var pl = 44, pr = 44, pt = 10, pb = 22, iw = W - pl - pr, ih = H - pt - pb, n = spec.dates.length;
    if (n < 2) return;
    g.font = '11px -apple-system,PingFang SC,Microsoft YaHei,sans-serif'; g.fillStyle = C.dim; g.strokeStyle = C.grid; g.lineWidth = 1;
    var X = function (i) { return pl + (n === 1 ? iw / 2 : i * iw / (n - 1)); };
    var axes = {};
    function scale(a, zero) { var e = ext(a); if (zero) { e[0] = Math.min(0, e[0]); e[1] = Math.max(0, e[1]); } var pad = (e[1] - e[0]) * 0.06; e[0] -= pad; e[1] += pad; return function (v) { return pt + ih - (v - e[0]) / (e[1] - e[0]) * ih; }; }
    function ticks(a, zero, side, sc) { var e = ext(a); if (zero) { e[0] = Math.min(0, e[0]); e[1] = Math.max(0, e[1]); } for (var k = 0; k <= 3; k++) { var v = e[0] + (e[1] - e[0]) * k / 3, y = sc(v); if (side === 'l') { g.strokeStyle = C.grid; g.beginPath(); g.moveTo(pl, y); g.lineTo(W - pr, y); g.stroke(); g.textAlign = 'right'; g.fillText(short(v), pl - 4, y + 4); } else { g.textAlign = 'left'; g.fillText(short(v), W - pr + 4, y + 4); } } }
    function short(v) { var a = Math.abs(v); if (a >= 1e4) return (v / 1e4).toFixed(1) + '万'; if (a >= 1000) return (v / 1000).toFixed(1) + 'k'; return a >= 10 ? v.toFixed(0) : v.toFixed(1); }
    if (spec.bars) { axes.b = scale(spec.bars.data, true); ticks(spec.bars.data, true, 'l', axes.b); }
    if (spec.line) { var ld = spec.same && spec.line2 ? spec.line.data.concat(spec.line2.data) : spec.line.data; axes.l = scale(ld, !!spec.line.zero); ticks(ld, !!spec.line.zero, spec.bars ? 'r' : 'l', axes.l); }
    if (spec.line2) { axes.l2 = spec.same ? axes.l : scale(spec.line2.data, false); if (!spec.line) ticks(spec.line2.data, false, 'r', axes.l2); }
    // x labels
    g.textAlign = 'center'; g.fillStyle = C.dim;
    var step = Math.max(1, Math.round(n / 5));
    for (var i = 0; i < n; i += step) g.fillText(spec.dates[i].slice(2, 7).replace('-', '/'), X(i), H - 6);
    if (spec.bars) {
      var bw = Math.max(1, iw / n * 0.7), y0 = axes.b(0);
      spec.bars.data.forEach(function (v, i) { if (v === null) return; var y = axes.b(v); g.fillStyle = v >= 0 ? C.up : C.down; g.fillRect(X(i) - bw / 2, Math.min(y, y0), bw, Math.max(1, Math.abs(y0 - y))); });
    }
    function line(s, sc, color, dash) {
      g.strokeStyle = color; g.lineWidth = 1.6; g.setLineDash(dash ? [4, 3] : []); g.beginPath(); var st = false;
      s.data.forEach(function (v, i) { if (v === null || v === undefined) { st = false; return; } var x = X(i), y = sc(v); if (!st) { g.moveTo(x, y); st = true; } else g.lineTo(x, y); });
      g.stroke(); g.setLineDash([]);
    }
    if (spec.line) line(spec.line, axes.l, spec.line.color || C.link, false);
    if (spec.line2) line(spec.line2, axes.l2, spec.line2.color || C.gold, true);
    el.onpointermove = function (ev) {
      var r = cv.getBoundingClientRect(), x = ev.clientX - r.left, i = Math.round((x - pl) / iw * (n - 1));
      if (i < 0 || i >= n) { tip.style.display = 'none'; return; }
      var h = '<b>' + spec.dates[i] + '</b>';
      if (spec.bars) h += '<br>' + spec.bars.label + '：' + fmt(spec.bars.data[i]);
      if (spec.line) h += '<br>' + spec.line.label + '：' + fmt(spec.line.data[i]);
      if (spec.line2) h += '<br>' + spec.line2.label + '：' + fmt(spec.line2.data[i]);
      tip.innerHTML = h; tip.style.display = 'block';
      tip.style.left = Math.min(W - tip.offsetWidth - 4, Math.max(0, x + 10)) + 'px'; tip.style.top = '4px';
    };
    el.onpointerleave = function () { tip.style.display = 'none'; };
  }
  function slice(o, r) { var n = o.dates.length, s = r ? Math.max(0, n - r) : 0, out = {}; for (var k in o) out[k] = Array.isArray(o[k]) && o[k].length === n ? o[k].slice(s) : o[k]; return out; }
  function cum(a) { var s = 0, f = false; return a.map(function (v) { if (v === null) return f ? s : null; f = true; s += v; return Math.round(s * 100) / 100; }); }
  /* bind(id, build, load): a chart box that carries a server-rendered <svg> stays SVG until the user touches its range
     buttons / toggles / selects (wake); only then is data loaded (load) and the canvas drawn. Boxes without svg draw at once. */
  function bind(id, build, load) {
    var el = document.getElementById(id); if (!el) return;
    var bar = $('.rg[data-for="' + id + '"]'), pr = bar && $('button[aria-pressed="true"]', bar), r = pr ? +pr.getAttribute('data-r') : 66;
    var svg = $('svg', el), live = !svg;
    load = load || function (f) { f(); };
    function go() { if (live) load(function () { draw(el, build(r)); }); }
    function wake() { if (!live) { live = true; if (svg && svg.parentNode) svg.parentNode.removeChild(svg); el.classList.remove('has-svg'); } go(); }
    if (bar) $$('button', bar).forEach(function (b) { b.addEventListener('click', function () { $$('button', bar).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); r = +b.getAttribute('data-r'); wake(); }); });
    go(); var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(go, 120); });
    return wake;
  }
  function get(u, cb) { function f(x) { return fetch(x, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }); } f(u).catch(function () { return f('https://jiba.cu.ma' + u); }).then(cb).catch(function () {}); }

  var S = null, wait = [];
  function needS(f) { if (S) return f(); wait.push(f); if (wait.length === 1) get(BASE + 'data/series.json', function (d) { S = d; wait.splice(0).forEach(function (g) { g(); }); }); }
  if ($('#c_total') || $('#c_group') || $('#c_fut')) (function () {
    var opt = { bars: true, idx: true, pct: false };
    function pctOf(a) { var b = null; return a.map(function (v) { if (v === null || v === undefined) return null; if (b === null) b = v; return b ? Math.round((v / b - 1) * 10000) / 100 : null; }); }
    var tGo = bind('c_total', function (r) {
      var o = slice({ dates: S.dates, f: S.flow, s: S.shares, h: S.idx['000300'] }, r);
      if (opt.pct) return { dates: o.dates, same: true, line: { data: pctOf(o.s), label: '总份额较起点(%)', zero: true }, line2: opt.idx ? { data: pctOf(o.h), label: '沪深300较起点(%)' } : null };
      return { dates: o.dates, bars: opt.bars ? { data: o.f, label: '单日(亿元)' } : null, line: { data: cum(o.f), label: '区间累计(亿元)', zero: true }, line2: opt.idx ? { data: o.h, label: '沪深300' } : null };
    }, needS);
    $$('.tg[data-for="c_total"] button').forEach(function (b) {
      b.addEventListener('click', function () { var k = b.getAttribute('data-o'); opt[k] = !opt[k]; b.setAttribute('aria-pressed', opt[k] ? 'true' : 'false'); if (tGo) tGo(); });
    });
    var sel = $('#grpSel'), one = $('#grpOne');
    function fillOne() { if (!one || !S) return; var G = S.groups[sel.value]; one.innerHTML = '<option value="">分组合计</option>' + G.codes.map(function (c) { return '<option value="' + c + '">' + (S.names[c] || c) + '</option>'; }).join(''); }
    var cache = {};
    var gGo = bind('c_group', function (r) {
      var gname = sel ? sel.value : Object.keys(S.groups)[0], G = S.groups[gname], ix = G.index ? S.idx[G.index] : null, code = one && one.value;
      var f = G.flow, sh = G.shares;
      if (code && cache[code]) { f = cache[code].flow; sh = cache[code].shares; }
      var o = slice({ dates: S.dates, f: f, s: sh, h: ix || S.dates.map(function () { return null; }) }, r);
      return { dates: o.dates, bars: { data: o.f, label: '单日(亿元)' }, line: { data: o.s, label: '总份额(亿份)' }, line2: ix ? { data: o.h, label: S.idx_names[G.index] } : null };
    }, function (f) { needS(function () { if (one && one.options.length < 2) fillOne(); f(); }); });
    if (one) { one.addEventListener('focus', function () { needS(function () { if (one.options.length < 2) fillOne(); }); }); one.addEventListener('change', function () { var c = one.value; if (!c || cache[c]) { gGo(); return; } get(BASE + 'data/etf/' + c + '.json', function (D) { cache[c] = D; gGo(); }); }); }
    if (sel) sel.addEventListener('change', function () { needS(function () { fillOne(); gGo(); }); });
    bind('c_fut', function (r) { var o = slice({ dates: S.fut.dates, t: S.fut.total }, r); return { dates: o.dates, line: { data: o.t, label: '合计净空头(手)', color: C.down } }; }, needS);
  })();
  /* yearly pages: static spec embedded in <script type="application/json" id="..."> referenced by data-spec */
  $$('.ch[data-spec]').forEach(function (el) {
    var src = document.getElementById(el.getAttribute('data-spec')), spec;
    try { spec = JSON.parse(src.textContent); } catch (e) { return; }
    if (el.id) bind(el.id, function () { return spec; });
  });
  var m = document.querySelector('meta[name="gjd-code"]');
  if (m && $('#c_etf')) get(BASE + 'data/etf/' + m.content + '.json', function (D) {
    bind('c_etf', function (r) { var o = slice({ dates: D.dates, f: D.flow, s: D.shares, c: D.close }, r); return { dates: o.dates, bars: { data: o.f, label: '估算资金(亿元)' }, line: { data: o.s, label: '总份额(亿份)' }, line2: { data: o.c, label: '收盘价(元)' } }; });
  });
})();
