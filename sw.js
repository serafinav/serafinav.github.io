/* jiba.cu.ma 离线/慢网兜底。主机在美国，国内偶尔慢或打不开：
   页面先走网络，4 秒没回来或失败就用上次缓存的版本（顶部有提示），网络回来后自动更新。
   紧急关闭：把 KILL 改成 true 上传即可。 */
var KILL = false;
var VER = 'jb2';  // 2026-12-09 wm4: bumped → activate deletes every jb1-* cache (old pages/scripts can't come back)
var PAGES = VER + '-pages', ASSETS = VER + '-assets', DATA = VER + '-data';
var WAIT = 4000, MAX_PAGES = 40, MAX_DATA = 60, MAX_ASSETS = 80;
var SKIP = /(\.php($|\?))|\/_jbtools\/|\/_logs\/|[?&](nocache|nosw)=/;

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { if (KILL || k.indexOf(VER + '-') !== 0) return caches.delete(k); }));
  }).then(function () {
    if (KILL) return self.registration.unregister();
    return self.clients.claim();
  }));
});

function trim(name, max) {
  caches.open(name).then(function (c) { c.keys().then(function (ks) {
    for (var i = 0; i < ks.length - max; i++) c.delete(ks[i]);
  }); });
}
function stamp(res) {
  var h = new Headers(res.headers); h.set('x-jb-at', String(Date.now()));
  return res.blob().then(function (b) { return new Response(b, {status: res.status, statusText: res.statusText, headers: h}); });
}
function put(name, req, res, max) {
  if (!res || res.status !== 200 || res.type !== 'basic') return;
  stamp(res).then(function (r) { return caches.open(name).then(function (c) { return c.put(req, r); }); })
    .then(function () { trim(name, max); }).catch(function () {});
}
function fmt(t) {
  var d = new Date(+t), p = function (n) { return (n < 10 ? '0' : '') + n; };
  return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
function banner(res) {
  var at = res.headers.get('x-jb-at');
  return res.text().then(function (html) {
    var b = '<div id="jb-sw-note" style="position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#fff3cd;color:#664d03;font:13px/1.5 -apple-system,sans-serif;padding:8px 12px;text-align:center;box-shadow:0 -1px 4px rgba(0,0,0,.15)">网络较慢，先显示 ' + (at ? fmt(at) : '上次') + ' 保存的页面，数据可能不是最新 · <a href="" onclick="location.reload();return false" style="color:#664d03;font-weight:bold">刷新</a></div>';
    html = html.indexOf('</body>') > -1 ? html.replace('</body>', b + '</body>') : html + b;
    var h = new Headers(res.headers); h.delete('content-length'); h.set('content-type', 'text/html; charset=utf-8');
    return new Response(html, {status: 200, headers: h});
  });
}
// 网络优先，超时/失败用缓存
function netFirst(req, name, max, isPage) {
  return new Promise(function (resolve) {
    var done = false, cached = null;
    function finish(r) { if (!done && r) { done = true; resolve(r); } }
    var net = fetch(req).then(function (res) {
      if (res.status >= 500) return caches.match(req).then(function (c) {
        clearTimeout(t); finish(c ? (isPage ? banner(c) : c) : res); return res;
      });
      clearTimeout(t); put(name, req, res.clone(), max); finish(res); return res;
    });
    caches.match(req).then(function (c) { cached = c; });
    var t = setTimeout(function () {
      if (cached) finish(isPage ? banner(cached) : cached);
    }, WAIT);
    net.catch(function () {
      clearTimeout(t);
      caches.match(req).then(function (c) {
        if (c) finish(isPage ? banner(c) : c);
        else if (isPage) finish(new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>暂时打不开</title><body style="font:16px/1.6 sans-serif;padding:40px 20px;text-align:center">网络暂时连不上 jiba.cu.ma<br>请稍后 <a href="" onclick="location.reload();return false">刷新</a> 重试', {status: 503, headers: {'content-type': 'text/html; charset=utf-8'}}));
        else finish(Response.error());
      });
    });
  });
}
// 静态文件：缓存优先，后台更新
function staleWhile(req) {
  return caches.match(req).then(function (c) {
    var net = fetch(req).then(function (res) { put(ASSETS, req, res.clone(), MAX_ASSETS); return res; });
    if (c) { net.catch(function () {}); return c; }
    return net;
  });
}

self.addEventListener('fetch', function (e) {
  if (KILL) return;
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  if (u.origin !== self.location.origin || SKIP.test(u.pathname + u.search)) return;
  try {
    if (req.mode === 'navigate') return e.respondWith(netFirst(req, PAGES, MAX_PAGES, true));
    // 2026-12-09 wm4: scripts and styles network-first too (a cached old jb-top.js/gjd.js must never win over the server's)
    if (/\.(js|css)$/i.test(u.pathname)) return e.respondWith(netFirst(req, ASSETS, MAX_ASSETS, false));
    if (/\.(png|jpe?g|webp|svg|ico|gif|woff2?)$/i.test(u.pathname)) return e.respondWith(staleWhile(req));
    if (/\.(json|csv|txt)$/i.test(u.pathname)) return e.respondWith(netFirst(req, DATA, MAX_DATA, false));
  } catch (err) {}
});
