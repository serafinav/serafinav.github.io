/* 国家队ETF 放量 / 尾盘异动 检测（纯函数，无网络、无 DOM）。
   浏览器：window.GJDVOL；Node：require('./vol-core.js')。同一份代码可直接放到服务器上做盘中提醒。
   输入：每只ETF 近若干交易日日成交额 + 历史/当日 5 分钟成交额（48 根，09:35…11:30、13:05…15:00，标签=该 5 分钟结束时刻）。
   输出：放量倍数、盘中同时刻累计倍数、尾盘占比及与自身常态的倍数、标记 flags。jiba.cu.ma 2026-12-06 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GJDVOL = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var V = { version: '20261206g' };

  // 48 个 5 分钟柱的结束时刻
  var SLOTS = [];
  (function () {
    function add(h0, m0, h1, m1) { var t = h0 * 60 + m0 + 5, e = h1 * 60 + m1; for (; t <= e; t += 5) SLOTS.push(pad(Math.floor(t / 60)) + ':' + pad(t % 60)); }
    add(9, 30, 11, 30); add(13, 0, 15, 0);
  })();
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  V.SLOTS = SLOTS;
  V.IDX = {}; SLOTS.forEach(function (s, i) { V.IDX[s] = i; });

  V.DEFAULTS = {
    baseDays: 20,          // 日均额基准：前 20 个交易日（不含当日）
    baseStat: 'mean',      // 'mean'=20日均额（默认）；'median'=20日中位额（不受个别巨量日影响）
    minBaseDays: 10,       // 少于这么多天不给倍数
    volRatio: 2,           // 放量≥2倍
    volRatioMild: 1.5,     // 温和放量
    cumRatio: 2,           // 盘中：截至此刻累计成交额 ≥ 同时刻常态 2 倍
    tailFrom: '14:30',     // 尾盘窗口起点（不含），即 14:30–15:00
    tail30Share: 0.25,     // 尾盘30分钟占全天 ≥25%
    tail30VsOwn: 1.8,      // 且 ≥ 自身常态占比的 1.8 倍
    tail5Share: 0.10,      // 最后5分钟（14:55–15:00）占全天 ≥10%
    tail5VsOwn: 2.5,
    lateRatio: 2.5,        // 盘中提醒：14:30 至此刻成交额 ≥ 同窗口常态 2.5 倍
    profileDays: 20        // 用最近多少个完整交易日估计“日内成交节奏”
  };

  // ---------- 解析（把各数据源统一成 {date:'YYYY-MM-DD', bars:[48个成交额(元)]} ）----------
  // 1 分钟（时刻, 当分钟成交额）→ 5 分钟。09:30 集合竞价那一分钟并入 09:35 柱。
  V.minutesTo5 = function (rows) { // rows: [['YYYY-MM-DD HH:MM', amt], ...]
    var days = {}, order = [];
    rows.forEach(function (r) {
      var d = r[0].slice(0, 10), hm = r[0].slice(11, 16), a = +r[1] || 0;
      var h = +hm.slice(0, 2), m = +hm.slice(3, 5), t = h * 60 + m;
      if (t > 15 * 60 || t < 9 * 60 + 30) return;          // 盘后定价等丢弃
      if (t > 11 * 60 + 30 && t <= 13 * 60) return;
      var e = t <= 9 * 60 + 30 ? 9 * 60 + 35 : Math.ceil(t / 5) * 5;
      var k = V.IDX[pad(Math.floor(e / 60)) + ':' + pad(e % 60)];
      if (k == null) return;
      if (!days[d]) { days[d] = { date: d, bars: new Array(48).fill(null), last: -1 }; order.push(d); }
      var D = days[d]; D.bars[k] = (D.bars[k] || 0) + a; if (k > D.last) D.last = k;
    });
    return order.map(function (d) { return fin(days[d]); });
  };
  // 5 分钟柱（标签=结束时刻）
  V.bars5 = function (rows) { // rows: [['YYYY-MM-DD HH:MM', amt], ...]
    var days = {}, order = [];
    rows.forEach(function (r) {
      var d = r[0].slice(0, 10), k = V.IDX[r[0].slice(11, 16)]; if (k == null) return;
      if (!days[d]) { days[d] = { date: d, bars: new Array(48).fill(null), last: -1 }; order.push(d); }
      days[d].bars[k] = +r[1] || 0; if (k > days[d].last) days[d].last = k;
    });
    return order.map(function (d) { return fin(days[d]); });
  };
  function fin(D) { for (var i = 0; i <= D.last; i++) D.bars[i] = Math.round(D.bars[i] || 0); D.total = sum(D.bars); D.complete = D.last === 47; return D; }
  // 东方财富 kline/trends2 行："2026-12-04 14:55,4.093,...,amount,..."；col = 成交额所在列
  V.parseEM = function (lines, col) { return (lines || []).map(function (s) { var a = s.split(','); return [a[0], +a[col]]; }); };
  // 腾讯 分时（当分钟累计成交额）："0931 4.323 28936 12524756.90" → 每分钟增量
  V.parseTxMinute = function (date, lines) {
    var out = [], prev = 0, d = date.slice(0, 4) + '-' + date.slice(4, 6) + '-' + date.slice(6, 8);
    (lines || []).forEach(function (s) { var a = s.split(' '), cum = +a[3]; if (!isFinite(cum)) return; out.push([d + ' ' + a[0].slice(0, 2) + ':' + a[0].slice(2, 4), Math.max(0, cum - prev)]); prev = cum; });
    return out;
  };
  // 腾讯 m5/m30：[时间YYYYMMDDHHMM, 开, 收, 高, 低, 成交量(手), ...] → 成交额≈量×100×(开+收+高+低)/4（近似）
  V.parseTxK = function (rows) {
    return (rows || []).map(function (r) { var t = r[0], px = (+r[1] + +r[2] + +r[3] + +r[4]) / 4; return [t.slice(0, 4) + '-' + t.slice(4, 6) + '-' + t.slice(6, 8) + ' ' + t.slice(8, 10) + ':' + t.slice(10, 12), (+r[5]) * 100 * px]; });
  };
  // 分钟柱按日汇总成日成交额
  V.dailyFromIntraday = function (rows) { var m = {}, o = []; rows.forEach(function (r) { var d = r[0].slice(0, 10); if (!(d in m)) { m[d] = 0; o.push(d); } m[d] += +r[1] || 0; }); return o.map(function (d) { return { d: d, amt: m[d] }; }); };

  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i] || 0; return s; }
  function mean(a) { return a.length ? sum(a) / a.length : null; }

  // 日内节奏：最近 N 个完整交易日，第 k 根柱为止的累计占全天比例。逐时刻取中位数（个别大单日不会把“常态”拉偏）
  V.profile = function (histDays, n) {
    var ds = histDays.filter(function (D) { return D.complete && D.total > 0; }).slice(-n);
    if (!ds.length) return null;
    var per = ds.map(function (D) { var c = 0; return D.bars.map(function (b) { c += b; return c / D.total; }); });
    var cum = []; for (var k = 0; k < 48; k++) cum.push(median(per.map(function (p) { return p[k]; })));
    cum[47] = 1;
    return { days: ds.length, from: ds[0].date, to: ds[ds.length - 1].date, cum: cum };
  };
  function median(a) { a = a.filter(function (x) { return x != null && isFinite(x); }).sort(function (x, y) { return x - y; }); if (!a.length) return null; var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  V.median = median;
  function cumAt(P, k) { return k < 0 ? 0 : P.cum[k]; }

  /* 单只ETF。
     inp = { code, name,
             daily: [{d, amt}]           日成交额（元），按日期升序，可含当日（当日会被排除出基准）
             day:   {date, bars, last}   要评估的交易日（当日盘中或上一交易日），来自 minutesTo5/bars5
             hist:  [{date, bars, ...}]  更早的完整交易日 5 分钟数据（用于日内节奏与尾盘常态）
             shareChg }                  可选：当日份额变化（亿份）
     now 可选：'HH:MM'（北京时间），只用于标注；是否收盘以 day.last===47 判断 */
  V.analyze = function (inp, opt) {
    opt = Object.assign({}, V.DEFAULTS, opt || {});
    var D = inp.day, r = { code: inp.code, name: inp.name, date: D && D.date, flags: [], shareChg: inp.shareChg == null ? null : inp.shareChg };
    if (!D || D.last < 0) { r.err = '无当日分时'; return r; }
    var base = (inp.daily || []).filter(function (x) { return x.d < D.date && x.amt > 0; }).slice(-opt.baseDays);
    r.baseDays = base.length; var ba = base.map(function (x) { return x.amt; });
    r.avg20 = base.length >= opt.minBaseDays ? mean(ba) : null; r.med20 = base.length >= opt.minBaseDays ? median(ba) : null;
    var B = opt.baseStat === 'median' ? r.med20 : r.avg20; r.base = B;
    r.closed = D.last === 47; r.lastSlot = SLOTS[D.last];
    var bars = D.bars, k = D.last;
    r.amt = sum(bars.slice(0, k + 1));
    var hist = (inp.hist || []).filter(function (x) { return x.date < D.date; });
    var P = V.profile(hist, opt.profileDays); r.profileDays = P ? P.days : 0;
    var t0 = V.IDX[opt.tailFrom];               // 14:30 柱下标（窗口从其后一根开始）
    if (r.closed) {
      r.ratio = B ? r.amt / B : null; r.ratioMed = r.med20 ? r.amt / r.med20 : null;
      r.tail5 = bars[47]; r.tail5Share = r.amt ? r.tail5 / r.amt : null;
      r.tail30 = sum(bars.slice(t0 + 1)); r.tail30Share = r.amt ? r.tail30 / r.amt : null;
      if (P) { r.tail30Norm = 1 - cumAt(P, t0); r.tail5Norm = 1 - cumAt(P, 46); }
      r.tail30VsOwn = r.tail30Norm ? r.tail30Share / r.tail30Norm : null;
      r.tail5VsOwn = r.tail5Norm ? r.tail5Share / r.tail5Norm : null;
    } else {
      // 盘中：截至此刻累计 vs 近20日均额 × 同时刻常态累计占比
      r.expectNow = B && P ? B * cumAt(P, k) : null;
      r.cumRatio = r.expectNow ? r.amt / r.expectNow : null;
      r.ratio = r.cumRatio; // 盘中排序用同时刻倍数
      r.projected = P && cumAt(P, k) > 0 ? r.amt / cumAt(P, k) : null; // 按常态节奏推算全天
      if (k > t0) { // 14:30 之后：尾盘窗口至此刻
        r.lateAmt = sum(bars.slice(t0 + 1, k + 1));
        r.lateExpect = B && P ? B * (cumAt(P, k) - cumAt(P, t0)) : null;
        r.lateRatio = r.lateExpect ? r.lateAmt / r.lateExpect : null;
      }
    }
    // 标记
    if (r.closed && r.ratio != null) {
      if (r.ratio >= opt.volRatio) r.flags.push({ k: 'vol2', t: '放量≥' + opt.volRatio + '倍' });
      else if (r.ratio >= opt.volRatioMild) r.flags.push({ k: 'vol15', t: '温和放量' });
    }
    if (!r.closed && r.cumRatio != null && r.cumRatio >= opt.cumRatio) r.flags.push({ k: 'cum2', t: '盘中累计≥' + opt.cumRatio + '倍' });
    if (r.closed && r.tail30Share != null && r.tail30Share >= opt.tail30Share && (r.tail30VsOwn == null || r.tail30VsOwn >= opt.tail30VsOwn))
      r.flags.push({ k: 'tail30', t: '尾盘30分占' + Math.round(r.tail30Share * 100) + '%' });
    if (r.closed && r.tail5Share != null && r.tail5Share >= opt.tail5Share && (r.tail5VsOwn == null || r.tail5VsOwn >= opt.tail5VsOwn))
      r.flags.push({ k: 'tail5', t: '末5分钟占' + Math.round(r.tail5Share * 100) + '%' });
    if (!r.closed && r.lateRatio != null && r.lateRatio >= opt.lateRatio) r.flags.push({ k: 'late', t: '14:30后放量' + r.lateRatio.toFixed(1) + '倍' });
    r.score = (r.ratio || 0) + (r.flags.some(function (f) { return /tail|late/.test(f.k); }) ? 1 : 0);
    return r;
  };

  /* 一组ETF：items 为 analyze 的输入数组；core 为核心代码列表（用于解读与合计）。 */
  V.run = function (items, opt, core) {
    var rs = items.map(function (x) { return V.analyze(x, opt); });
    rs.sort(function (a, b) { return (b.ratio || 0) - (a.ratio || 0); });
    return { items: rs, reading: V.reading(rs, core || []), opt: Object.assign({}, V.DEFAULTS, opt || {}) };
  };

  // 一句大白话（措辞保守：只描述“常见于”，不下结论）
  V.reading = function (rs, core) {
    var ok = rs.filter(function (r) { return r.ratio != null; });
    if (!ok.length) return '数据不足，暂时无法判断。';
    var isCore = function (r) { return core.indexOf(r.code) >= 0; };
    var closed = ok[0].closed;
    var has = function (r, re) { return r.flags.some(function (f) { return re.test(f.k); }); };
    var vol = ok.filter(function (r) { return has(r, /vol2|cum2/); }), tail = ok.filter(function (r) { return has(r, /tail|late/); });
    var cv = vol.filter(isCore).length, ct = tail.filter(isCore).length;
    var names = function (a) { return a.slice(0, 3).map(function (r) { return r.name.replace(/ETF.*/, '') + 'ETF(' + r.code + ')'; }).join('、'); };
    var when = closed ? '' : '截至目前，';
    var tailTxt = tail.length >= 2 ? '其中' + names(tail) + (tail.length > 3 ? '等' + tail.length + '只' : '') + '的成交明显集中在尾盘，这种尾盘集中成交历史上较常见于指数走弱、有大资金承接的交易日，但单看成交额无法确认是谁在买。' : '';
    if (ct >= 3 || tail.length >= 4) return when + '多只核心宽基ETF尾盘集中放量。历史上这种情形较常出现在指数走弱、有大资金尾盘承接的交易日，但单看成交额无法确认是谁在买。';
    if (cv >= 3 || vol.length >= 4) return when + '多只宽基ETF成交额明显高于近20日均值（' + names(vol) + (vol.length > 3 ? '等' + vol.length + '只' : '') + '），属于较普遍的放量；' + (tailTxt || '是净申购还是赎回、是谁的资金，要看收盘后的份额披露。');
    if (vol.length || tail.length) return when + '部分ETF有异动（' + names(vol.concat(tail.filter(function (r) { return vol.indexOf(r) < 0; }))) + '），其余成交接近常态。' + tailTxt;
    var avg = mean(ok.map(function (r) { return r.ratio; }));
    return when + '宽基ETF成交' + (avg < 0.8 ? '偏清淡（约为近20日均值的' + Math.round(avg * 100) + '%）' : '接近近20日均值') + '，没有明显放量或尾盘异动。';
  };

  // 多只ETF日成交额合计（同日期对齐），返回 [{d, amt, n, ratio}]，ratio=当日/前20日均值
  V.sumDaily = function (series, baseDays) {
    baseDays = baseDays || 20; var m = {};
    series.forEach(function (s) { (s || []).forEach(function (x) { (m[x.d] = m[x.d] || { d: x.d, amt: 0, n: 0 }); m[x.d].amt += x.amt; m[x.d].n++; }); });
    var arr = Object.keys(m).sort().map(function (d) { return m[d]; }), full = series.filter(function (s) { return s && s.length; }).length;
    arr = arr.filter(function (x) { return x.n === full; });
    arr.forEach(function (x, i) { var b = arr.slice(Math.max(0, i - baseDays), i); x.ratio = b.length >= baseDays ? x.amt / mean(b.map(function (y) { return y.amt; })) : null; });
    return arr;
  };

  // ---------- 取数（网络函数由调用方注入：get(url, {jsonp}) → Promise<JSON>，浏览器/Node 通用）----------
  V.secid = function (c) { return (/^(5|6|9)/.test(c) ? '1.' : '0.') + c; };
  V.tx = function (c) { return (/^(5|6|9)/.test(c) ? 'sh' : 'sz') + c; };
  var EMK = 'https://push2his.eastmoney.com/api/qt/stock/kline/get?fields1=f1,f2,f3&fields2=f51,f57&fqt=0&end=20500101';
  V.url = {
    emDaily: function (c) { return EMK + '&klt=101&lmt=45&secid=' + V.secid(c); },
    em5: function (c) { return EMK + '&klt=5&lmt=1500&secid=' + V.secid(c); },
    emTrends: function (c, n) { return 'https://push2his.eastmoney.com/api/qt/stock/trends2/get?fields1=f1,f2,f3,f4,f5,f6,f7,f8&fields2=f51,f57&iscr=0&ndays=' + (n || 1) + '&secid=' + V.secid(c); },
    txM30: function (c) { return 'https://ifzq.gtimg.cn/appstock/app/kline/mkline?param=' + V.tx(c) + ',m30,,320'; },
    txM5: function (c) { return 'https://ifzq.gtimg.cn/appstock/app/kline/mkline?param=' + V.tx(c) + ',m5,,800'; },
    txMin: function (c) { return 'https://web.ifzq.gtimg.cn/appstock/app/minute/query?code=' + V.tx(c); },
    txDays: function (c) { return 'https://web.ifzq.gtimg.cn/appstock/app/day/query?code=' + V.tx(c); }
  };
  function emRows(j) { var d = j && j.data, a = d && (d.klines || d.trends); if (!a || !a.length) throw new Error('em空'); return { name: d.name, rows: V.parseEM(a, 1) }; }
  function txK(j, c, k) { var d = j && j.data && j.data[V.tx(c)], a = d && d[k]; if (!a || !a.length) throw new Error('tx空'); return V.parseTxK(a); }
  function first(fns) { var i = 0, errs = []; return new Promise(function (ok, no) { (function next() { if (i >= fns.length) return no(new Error(errs.join(';'))); fns[i++]().then(ok, function (e) { errs.push(e && e.message); next(); }); })(); }); }

  // 日成交额：东财日K（精确）→ 腾讯30分钟K汇总（近似，约40个交易日）
  V.loadDaily = function (c, get) {
    return first([
      function () { return get(V.url.emDaily(c), { jsonp: true }).then(function (j) { var o = emRows(j); return { src: 'em', name: o.name, daily: o.rows.map(function (r) { return { d: r[0], amt: r[1] }; }) }; }); },
      function () { return get(V.url.txM30(c)).then(function (j) { return { src: 'tx~', daily: V.dailyFromIntraday(txK(j, c, 'm30')) }; }); }
    ]);
  };
  // 历史 5 分钟：东财5分钟K（精确）→ 腾讯5分钟K（近似，约16个交易日）；再用最近5日1分钟分时（精确）覆盖
  V.loadHist = function (c, get) {
    var k5 = first([
      function () { return get(V.url.em5(c), { jsonp: true }).then(function (j) { return { src: 'em', days: V.bars5(emRows(j).rows) }; }); },
      function () { return get(V.url.txM5(c)).then(function (j) { return { src: 'tx~', days: V.bars5(txK(j, c, 'm5')) }; }); }
    ]).catch(function () { return { src: '-', days: [] }; });
    var t5 = V.loadMinutes(c, get, 5).catch(function () { return { days: [] }; });
    return Promise.all([k5, t5]).then(function (a) {
      var m = {}; a[0].days.forEach(function (D) { m[D.date] = D; }); a[1].days.forEach(function (D) { m[D.date] = D; D.exact = true; });
      return { src: a[0].src, minuteSrc: a[1].src, name: a[1].name, preClose: a[1].preClose, days: Object.keys(m).sort().map(function (d) { return m[d]; }) };
    });
  };
  // 1 分钟分时：东财 trends2（精确，最多5日）→ 腾讯分时（精确，累计值差分）
  V.loadMinutes = function (c, get, n) {
    n = n || 1;
    return first([
      function () { return get(V.url.emTrends(c, n), { jsonp: true }).then(function (j) { var o = emRows(j); return { src: 'em', name: o.name, preClose: j.data.preClose, days: V.minutesTo5(o.rows) }; }); },
      function () { return get(n > 1 ? V.url.txDays(c) : V.url.txMin(c)).then(function (j) {
        var d = j.data[V.tx(c)], rows = [];
        if (n > 1) d.data.slice().reverse().forEach(function (x) { rows = rows.concat(V.parseTxMinute(x.date, x.data)); });
        else rows = V.parseTxMinute(d.data.date, d.data.data);
        var q = d.qt && d.qt[V.tx(c)];
        return { src: 'tx', name: q && q[1], preClose: q && +q[4], days: V.minutesTo5(rows) }; }); }
    ]);
  };

  // 北京时间工具
  V.bjNow = function (ms) { var d = new Date((ms == null ? Date.now() : ms) + 8 * 3600e3); return { date: d.toISOString().slice(0, 10), hm: d.toISOString().slice(11, 16), dow: d.getUTCDay() }; };
  V.inSession = function (ms) { var b = V.bjNow(ms); if (b.dow === 0 || b.dow === 6) return false; return (b.hm >= '09:30' && b.hm <= '11:31') || (b.hm >= '13:00' && b.hm <= '15:01'); };
  return V;
});
