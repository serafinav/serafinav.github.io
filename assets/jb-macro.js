/* jiba.cu.ma 宏观小工具公共库：行情在访客浏览器里直接取自东方财富公开K线接口，本站不存数据。手写 SVG 图表，无第三方库。 */
(function(W){
var JBM = {};
var KURL = 'https://push2his.eastmoney.com/api/qt/stock/kline/get?fields1=f1,f2,f3&fields2=f51,f53&fqt=0&end=20500101&lmt=100000';
function parse(j){ var d = j && j.data; if (!d || !d.klines || !d.klines.length) throw new Error('无数据');
  var out = []; for (var i = 0; i < d.klines.length; i++) { var a = d.klines[i].split(','), v = +a[1]; if (a[0] && isFinite(v) && v > 0) out.push([a[0], v]); }
  return {name: d.name, rows: out}; }
function jsonp(url){ return new Promise(function(ok, no){ var cb = 'jbm' + Date.now().toString(36) + Math.floor(Math.random() * 1e6), s = document.createElement('script'), t = setTimeout(function(){ clean(); no(new Error('超时')); }, 15000);
  function clean(){ clearTimeout(t); try { delete W[cb]; } catch (e) { W[cb] = undefined; } if (s.parentNode) s.parentNode.removeChild(s); }
  W[cb] = function(j){ clean(); ok(j); }; s.onerror = function(){ clean(); no(new Error('网络错误')); }; s.src = url + '&cb=' + cb; document.head.appendChild(s); }); }
// 取日K线（klt=101）或周K线（klt=102）收盘价；浏览器本地缓存 6 小时
JBM.kline = function(secid, beg, klt){
  klt = klt || 101; beg = beg || '0';
  var key = 'jbm1:' + secid + ':' + beg + ':' + klt;
  try { var c = JSON.parse(localStorage.getItem(key) || 'null'); if (c && Date.now() - c.t < 6 * 3600e3 && c.r && c.r.length) return Promise.resolve({name: c.n, rows: c.r}); } catch (e) {}
  var url = KURL + '&secid=' + encodeURIComponent(secid) + '&klt=' + klt + '&beg=' + beg;
  var p = (W.fetch ? fetch(url).then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }) : Promise.reject()).then(parse)
    .catch(function(){ return jsonp(url).then(parse); });
  return p.then(function(o){ try { localStorage.setItem(key, JSON.stringify({t: Date.now(), n: o.name, r: o.rows})); } catch (e) { try { localStorage.clear(); } catch (e2) {} } return o; });
};
// 按日期取“当天或之前最近一个”值
JBM.asof = function(rows){ var k = rows.map(function(r){ return r[0]; });
  return function(d){ var lo = 0, hi = k.length - 1, r = -1; while (lo <= hi) { var m = (lo + hi) >> 1; if (k[m] <= d) { r = m; lo = m + 1; } else hi = m - 1; } return r < 0 ? null : rows[r][1]; }; };
JBM.pctl = function(arr, v){ var n = 0, c = 0; for (var i = 0; i < arr.length; i++) { if (arr[i] == null) continue; n++; if (arr[i] <= v) c++; } return n ? c / n : null; };
JBM.corr = function(a, b){ var n = 0, sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0; for (var i = 0; i < a.length; i++) { var x = a[i], y = b[i]; if (x == null || y == null) continue; n++; sa += x; sb += y; saa += x * x; sbb += y * y; sab += x * y; }
  if (n < 10) return null; var cv = sab / n - sa / n * sb / n, va = saa / n - (sa / n) * (sa / n), vb = sbb / n - (sb / n) * (sb / n); return va > 0 && vb > 0 ? cv / Math.sqrt(va * vb) : null; };
// 往后数 n 个工作日（周一至周五，不扣节假日，仅用于画“未来”部分的大致位置）
JBM.addWeekdays = function(d, n){ var t = new Date(d + 'T00:00:00Z'), out = []; while (out.length < n) { t.setUTCDate(t.getUTCDate() + 1); var w = t.getUTCDay(); if (w && w < 6) out.push(t.toISOString().slice(0, 10)); } return out; };
JBM.yearsAgo = function(d, y){ var t = new Date(d + 'T00:00:00Z'); t.setUTCFullYear(t.getUTCFullYear() - y); return t.toISOString().slice(0, 10); };
JBM.fmt = function(v, n){ return v == null || !isFinite(v) ? '—' : v.toFixed(n == null ? 2 : n); };
JBM.pct = function(v, n){ return v == null || !isFinite(v) ? '—' : (v >= 0 ? '+' : '') + (v * 100).toFixed(n == null ? 1 : n) + '%'; };
// 双轴折线图。o = {dates:[], a:{v:[],color,name,rev,dig}, b:{v:[],color,name,dig}, todayIdx, h}
JBM.chart = function(el, o){
  var Wd = el.clientWidth || 340, H = o.h || 280, L = 46, R = 46, T = 12, B = 24, n = o.dates.length; if (n < 2) { el.innerHTML = '<p class="note">数据不足</p>'; return; }
  function ext(v){ var mn = Infinity, mx = -Infinity; for (var i = 0; i < v.length; i++) if (v[i] != null) { if (v[i] < mn) mn = v[i]; if (v[i] > mx) mx = v[i]; } var p = (mx - mn) * .06 || Math.abs(mx) * .01 || 1; return [mn - p, mx + p]; }
  var ea = ext(o.a.v), eb = o.b ? ext(o.b.v) : null;
  var X = function(i){ return L + (Wd - L - R) * i / (n - 1); };
  var YA = function(v){ var f = (v - ea[0]) / (ea[1] - ea[0]); return T + (H - T - B) * (o.a.rev ? f : 1 - f); };
  var YB = function(v){ return T + (H - T - B) * (1 - (v - eb[0]) / (eb[1] - eb[0])); };
  function path(v, Y){ var s = '', pen = false; for (var i = 0; i < n; i++) { if (v[i] == null) { pen = false; continue; } s += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v[i]).toFixed(1); pen = true; } return s; }
  var g = '<svg width="' + Wd + '" height="' + H + '" style="display:block;touch-action:pan-y">';
  if (o.todayIdx != null && o.todayIdx < n - 1) g += '<rect x="' + X(o.todayIdx) + '" y="' + T + '" width="' + (X(n - 1) - X(o.todayIdx)) + '" height="' + (H - T - B) + '" fill="rgba(179,138,46,.08)"/><text x="' + (X(o.todayIdx) + 3) + '" y="' + (T + 11) + '">未来</text>';
  for (var k = 0; k < 4; k++) { var fa = ea[0] + (ea[1] - ea[0]) * (k + .5) / 4; g += '<line x1="' + L + '" x2="' + (Wd - R) + '" y1="' + YA(fa) + '" y2="' + YA(fa) + '" stroke="#eee"/><text x="2" y="' + (YA(fa) + 4) + '" style="fill:' + o.a.color + '">' + fa.toFixed(o.a.dig == null ? 2 : o.a.dig) + '</text>';
    if (eb) { var fb = eb[0] + (eb[1] - eb[0]) * (k + .5) / 4; g += '<text x="' + (Wd - 2) + '" y="' + (YB(fb) + 4) + '" text-anchor="end" style="fill:' + o.b.color + '">' + fb.toFixed(o.b.dig == null ? 0 : o.b.dig) + '</text>'; } }
  if (eb) g += '<path d="' + path(o.b.v, YB) + '" fill="none" stroke="' + o.b.color + '" stroke-width="1.4"/>';
  g += '<path d="' + path(o.a.v, YA) + '" fill="none" stroke="' + o.a.color + '" stroke-width="1.6"/>';
  g += '<text x="' + L + '" y="' + (H - 6) + '">' + o.dates[0] + '</text><text x="' + (Wd - R) + '" y="' + (H - 6) + '" text-anchor="end">' + o.dates[n - 1] + '</text>';
  g += '<line id="jbmx" x1="0" x2="0" y1="' + T + '" y2="' + (H - B) + '" stroke="#999" stroke-dasharray="3 3" style="display:none"/></svg><div class="jbm-tip" style="display:none"></div>';
  el.style.position = 'relative'; el.innerHTML = g;
  var sv = el.firstChild, ln = sv.querySelector('#jbmx'), tip = el.querySelector('.jbm-tip');
  function mv(ev){ var r = sv.getBoundingClientRect(), cx = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left, i = Math.round((cx - L) / (Wd - L - R) * (n - 1)); if (i < 0 || i >= n) return;
    ln.setAttribute('x1', X(i)); ln.setAttribute('x2', X(i)); ln.style.display = '';
    var h = '<b>' + o.dates[i] + '</b>';
    if (o.a.v[i] != null) h += '<br><i style="background:' + o.a.color + '"></i>' + o.a.name + ' ' + o.a.v[i].toFixed(o.a.dig == null ? 2 : o.a.dig + 1);
    if (eb && o.b.v[i] != null) h += '<br><i style="background:' + o.b.color + '"></i>' + o.b.name + ' ' + o.b.v[i].toFixed(2);
    tip.innerHTML = h; tip.style.display = ''; tip.style.left = Math.min(Math.max(X(i) - 70, 0), Wd - 150) + 'px'; }
  sv.addEventListener('mousemove', mv); sv.addEventListener('touchstart', mv, {passive: true}); sv.addEventListener('touchmove', mv, {passive: true});
  sv.addEventListener('mouseleave', function(){ ln.style.display = 'none'; tip.style.display = 'none'; });
};
// 按钮组：点哪个高亮哪个
JBM.tabs = function(id, key, cb){ var el = document.getElementById(id); el.onclick = function(ev){ var b = ev.target.closest('button'); if (!b) return; [].forEach.call(el.children, function(x){ x.classList.remove('on'); }); b.classList.add('on'); cb(b.dataset[key]); }; };
W.JBM = JBM;
})(window);
