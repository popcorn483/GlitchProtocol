/* Byte City: The Glitch Protocol - service worker: the whole game is kept on the device and played from there, and an update is
   picked up on the next load.
   (v434) Stored copy first: every file of this version is put in the device's store when the version installs (files.json lists
   them, each with its hash), so a load reads nothing over the network but the version check - the game starts as fast offline as
   on. The browser's own copy of a file the page has just downloaded is used for the store when its hash says it is this version's,
   so a first visit does not fetch the game twice. A file not in the store (a new one, an odd request) comes from the network and
   is kept. The film is left to the network (a <video> asks for byte ranges a stored whole file cannot answer); version.json,
   files.json and this file always come from the network, so a new version is seen at once. A new version is stored whole in the
   background, then takes over: the next load runs it whole, never half old and half new. */
var VERSION = 'glitch-v466';
var CACHE = VERSION;
var CORE = ['./', 'index.html', 'manifest.webmanifest', 'js/gate.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'version.json']
  .map(function (p) { return new URL(p, self.location).toString(); });
// (v417) the whole game kept for offline play, not only what one visit happened to load: every file in files.json (made at each
//  publish by tools/mkfiles.py, with a hash of each) - and a file whose hash has not changed since the last version is copied across
//  from that version's store rather than downloaded again. The film stays on the network.
function abs(p) { return new URL(p, self.location).toString(); }
function hex(buf) { var a = new Uint8Array(buf), o = ''; for (var i = 0; i < a.length; i++) o += (a[i] < 16 ? '0' : '') + a[i].toString(16); return o; }
function fillAll(c) {
  return fetch(abs('files.json?t=' + Date.now()), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (nw) {
    return caches.keys().then(function (keys) { var old = keys.filter(function (k) { return k !== CACHE && /^glitch-v\d+$/.test(k); }).sort(function (a, b) { return +a.slice(8) - +b.slice(8); }).pop(); return old ? caches.open(old) : null; })
      .then(function (oc) { return (oc ? oc.match(abs('files.json')).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; }) : Promise.resolve(null)).then(function (of) {
        var oh = {}; if (of && of.files) of.files.forEach(function (f) { oh[f[0]] = f[2]; });
        var list = nw.files.filter(function (f) { return !/\.(mp4|webm)$/i.test(f[0]) && !/^install\//.test(f[0]); }), i = 0;
        function get(f) {   // (the browser's cached copy when its hash is this version's - else the network's)
          function take(mode) { return fetch(abs(f[0]), { cache: mode }).then(function (r) { if (!r || !r.ok) throw new Error('fetch');
            return r.arrayBuffer().then(function (b) { return crypto.subtle.digest('SHA-1', b).then(function (h) { if (hex(h).slice(0, 16) !== f[2]) throw new Error('stale');
              return c.put(abs(f[0]), new Response(b, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream' } })); }); }); }); }
          return take('default').catch(function () { return take('reload'); }).catch(function () { }); }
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
var BINB = null;
function binBlob() { if (BINB) return BINB; BINB = caches.open(CACHE).then(function (ch) { return ch.match(abs('data/props.bin')); }).then(function (r) { if (!r) { BINB = null; return null; } return r.blob(); }).catch(function () { BINB = null; return null; }); return BINB; }
var LIVE = /\/(version\.json|files\.json|sw\.js)$/;
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // (v463) the 3D models' data is asked for a model at a time (byte ranges, as you come near one): answered from the stored copy when
  //  there is one, a slice of it - so a stored game reads only what it draws, and plays offline
  if (req.headers.has('range') && /\/data\/props\.bin$/.test(url.pathname)) { var m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || '');
    if (m) { e.respondWith(binBlob().then(function (b) { if (!b) return fetch(req); var a = +m[1], z = m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1; if (a > z) return fetch(req);
      return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': 'application/octet-stream', 'Content-Range': 'bytes ' + a + '-' + z + '/' + b.size, 'Content-Length': String(z - a + 1) } }); }).catch(function () { return fetch(req); })); return; } }
  if (req.headers.has('range') || /\.(mp4|webm)$/i.test(url.pathname) || LIVE.test(url.pathname)) return;   // (the network's own)
  e.respondWith(caches.open(CACHE).then(function (ch) {
    return ch.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      if (req.mode === 'navigate') return ch.match(abs('index.html')).then(function (h2) { return h2 || fetch(req); });
      return fetch(req).then(function (res) { if (res && res.status === 200 && res.type === 'basic') ch.put(req, res.clone()); return res; });
    });
  }).catch(function () { return fetch(req); }));
});
