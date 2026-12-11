/* Byte City: The Glitch Protocol - service worker: the installed app works offline, and an update is picked up on the next load.
   Network first for the game's own files (the browser's cache answers quickly when nothing has changed), the stored copy when
   offline; the film is left to the network (a <video> asks for byte ranges a stored whole file cannot answer). A new version takes
   over at once - the next load runs it whole, never half old and half new. */
var VERSION = 'glitch-v257';
var CACHE = VERSION;
var CORE = ['./', 'index.html', 'manifest.webmanifest', 'js/gate.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-192.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'version.json']
  .map(function (p) { return new URL(p, self.location).toString(); });
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE.map(function (u) { return new Request(u, { cache: 'reload' }); })).catch(function () { }); }).then(function () { return self.skipWaiting(); }));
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
    return caches.open(CACHE).then(function (ch) { return ch.match(req).then(function (hit) {
      if (hit) return hit; if (req.mode === 'navigate') return ch.match(new URL('index.html', self.location).toString()); return Response.error(); }); });
  }));
});
