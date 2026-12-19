/* Byte City - the Windows edition (install/Setup.cmd and install/launcher.ps1): the launcher serves the game from the computer's own
   copy and opens it in a window of its own, at index.html?app=win. Here, before anything reads them, the game's saves and settings are
   put back from the file the launcher keeps beside the game (saves\store.json - on the network drive N: at school, so a pupil's game
   follows them from computer to computer), and every change is written back to it within a couple of seconds, and as the window
   closes. Anywhere else this does nothing. */
(function () {
  'use strict';
  if (!/[?&]app=win\b/.test(location.search)) return;
  var BC = window.BC = window.BC || {}; BC.WIN = true;
  var LS; try { LS = window.localStorage; } catch (e) { return; }
  function snapshot() { var o = {}; for (var i = 0; i < LS.length; i++) { var k = LS.key(i); o[k] = LS.getItem(k); } return o; }
  // (put back: the file is the whole of the game's storage as it last was - it replaces what this computer has)
  try {
    var x = new XMLHttpRequest(); x.open('GET', '__store?t=' + Date.now(), false); x.send();
    if (x.status === 200) { var d = JSON.parse(x.responseText || '{}');
      if (d && d.items && typeof d.items === 'object') { var keep = d.items, mine = snapshot();
        Object.keys(mine).forEach(function (k) { if (!(k in keep)) LS.removeItem(k); });
        Object.keys(keep).forEach(function (k) { if (mine[k] !== keep[k]) try { LS.setItem(k, keep[k]); } catch (e) { } }); } }
  } catch (e) { }
  // (written back: only when something has changed; as plain ASCII, so its length in bytes is its length in characters)
  var last = JSON.stringify(snapshot()), timer = 0;
  function body(items) { return ('{"v":1,"at":' + Date.now() + ',"items":' + items + '}').replace(/[\u007f-\uffff]/g, function (c) { return '\\u' + ('000' + c.charCodeAt(0).toString(16)).slice(-4); }); }
  function push(closing) {
    var items = JSON.stringify(snapshot()); if (items === last) return; last = items; var b = body(items);
    try { if (closing && navigator.sendBeacon) { navigator.sendBeacon('__store', new Blob([b], { type: 'text/plain' })); return; }
      var x2 = new XMLHttpRequest(); x2.open('POST', '__store', true); x2.setRequestHeader('Content-Type', 'text/plain'); x2.send(b); } catch (e) { } }
  function soon() { if (!timer) timer = setTimeout(function () { timer = 0; push(false); }, 1500); }
  try { var SP = Storage.prototype, set0 = SP.setItem, rem0 = SP.removeItem, clr0 = SP.clear;
    SP.setItem = function (k, v) { var r = set0.call(this, k, v); if (this === LS) soon(); return r; };
    SP.removeItem = function (k) { var r = rem0.call(this, k); if (this === LS) soon(); return r; };
    SP.clear = function () { var r = clr0.call(this); if (this === LS) soon(); return r; }; } catch (e) { }
  setInterval(function () { push(false); }, 15000);
  window.addEventListener('pagehide', function () { push(true); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') push(true); });
})();
