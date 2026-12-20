/* Byte City: The Glitch Protocol - service worker: the installed app works offline, and an update is picked up on the next load.
   Network first for the game's own files (the browser's cache answers quickly when nothing has changed), the stored copy when
   offline; the film is left to the network (a <video> asks for byte ranges a stored whole file cannot answer). A new version takes
   over at once - the next load runs it whole, never half old and half new. */
var VERSION = 'glitch-v429';
var CACHE = VERSION;
var CORE = ['./', 'index.html', 'manifest.webmanifest', 'js/gate.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'version.json']
  .map(function (p) { return new URL(p, self.location).toString(); });
// (v417) the whole game kept for offline play, not only what one visit happened to load: every file in files.json (made at each
//  publish by tools/mkfiles.py, with a hash of each) - and a file whose hash has not changed since the last version is copied across
//  from that version's store rather than downloaded again. The film stays on the network.
function abs(p) { return new URL(p, self.location).toString(); }
function fillAll(c) {
  return fetch(abs('files.json?t=' + Date.now()), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (nw) {
    return caches.keys().then(function (keys) { var old = keys.filter(function (k) { return k !== CACHE && /^glitch-v\d+$/.test(k); }).sort(function (a, b) { return +a.slice(8) - +b.slice(8); }).pop(); return old ? caches.open(old) : null; })
      .then(function (oc) { return (oc ? oc.match(abs('files.json')).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; }) : Promise.resolve(null)).then(function (of) {
        var oh = {}; if (of && of.files) of.files.forEach(function (f) { oh[f[0]] = f[2]; });
        var list = nw.files.filter(function (f) { return !/\.(mp4|webm)$/i.test(f[0]) && !/^install\//.test(f[0]); }), i = 0;
        function get(f) { return fetch(abs(f[0]) + '?v=' + f[2], { cache: 'no-cache' }).then(function (r) { if (r && r.ok) return c.put(abs(f[0]), r); }).catch(function () { }); }
        function one(f) { if (oc && oh[f[0]] === f[2]) return oc.match(abs(f[0])).then(function (r) { return r ? c.put(abs(f[0]), r) : get(f); }).catch(function () { return get(f); }); return get(f); }
        function worker() { if (i >= list.length) return Promise.resolve(); var f = list[i++]; return one(f).then(worker); }
        return Promise.all([worker(), worker(), worker(), worker()]); }); })
      .then(function () { return c.put(abs('files.json'), new Response(JSON.stringify(nw), { headers: { 'Content-Type': 'application/json' } })); });
  }).catch(function () { });
}
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE.map(function (u) { return new Request(u, { cache: 'reload' }); })).catch(function () { }).then(function () { return fillAll(c); }); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) { var d = e.data || {}; if (d.type === 'VERSION' && e.source) e.source.postMessage({ type: 'VERSION', version: VERSION }); });
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (req.headers.has('range') || /\.(mp4|webm)$/i.test(url.pathname)) return;
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(function (res) {
    if (res && res.status === 200 && res.type === 'basic') { var c = res.clone(); caches.open(CACHE).then(function (ch) { ch.put(req, c); }); }
    return res;
  }).catch(function () {
    return caches.open(CACHE).then(function (ch) { return ch.match(req).then(function (h0) { return h0 || ch.match(req, { ignoreSearch: true }); }).then(function (hit) {
      if (hit) return hit; if (req.mode === 'navigate') return ch.match(new URL('index.html', self.location).toString()); return Response.error(); }); });
  }));
});
