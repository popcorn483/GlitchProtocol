/* Byte City - the game's password gate, and the installable app.
   Every copy of the game (this page in a browser, or the installed app) asks for the game password before it opens. The teacher sets
   and changes it on the CTF site's Teacher tab (⋯ > Byte City game password); its hash lives in a public Firestore document
   (public/gamepass), so a change reaches every copy: the next time it opens, or within the hour if it is already open. "Remember on
   this device" keeps the password's hash here, so the game opens straight away until the password changes. Until a password has
   been set, the password is "bytecity". (A gate in the page keeps the game to those who know the password; it is not encryption.) */
(function () {
  'use strict';
  var BC = window.BC = window.BC || {};
  var KEY = 'bytecity-gate-v1', SKEY = 'bytecity-gate-s1', SALT = 'bytecity-pass|', DEFAULT = 'bytecity';
  var URL = 'https://firestore.googleapis.com/v1/projects/ergs-ctf/databases/(default)/documents/public/gamepass?key=AIzaSyBJsg2mmHPhc2-U8IPkxczOaTcgjRAHGOU';
  var CHECK_EVERY = 60 * 60 * 1000;

  // ---- the installable app: its own manifest and the site's service worker (which keeps the game for offline play) ----
  try {
    if (!document.querySelector('link[rel="manifest"]')) { var lm = document.createElement('link'); lm.rel = 'manifest'; lm.href = 'manifest.webmanifest'; document.head.appendChild(lm); }
    var la = document.createElement('link'); la.rel = 'apple-touch-icon'; la.href = 'icons/apple-touch-icon.png'; document.head.appendChild(la);
    var mt = document.createElement('meta'); mt.name = 'apple-mobile-web-app-capable'; mt.content = 'yes'; document.head.appendChild(mt);
    [['mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-status-bar-style', 'black-translucent'], ['apple-mobile-web-app-title', 'Byte City']].forEach(function (m) { var e2 = document.createElement('meta'); e2.name = m[0]; e2.content = m[1]; document.head.appendChild(e2); });
    // (v463) a first visit's store of the whole game (24 MB) waits until the school is built and you have been playing a little,
    //  so the start has the connection to itself; a returning player's game is already stored, and checked for an update as it loads
    if ('serviceWorker' in navigator && location.protocol === 'https:') window.addEventListener('load', function () { var t0 = Date.now(), reg = false;
      function go() { if (reg) return; reg = true; navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function () { }); }
      if (navigator.serviceWorker.controller) {
        // (v474) a newer version, stored in the background while this one loads, takes over at once: if that happens while the
        //  loading screen or the title is still up, load again into it - you start on the latest, not the one before (once a minute
        //  at most; once you are playing it waits for the next load as before)
        navigator.serviceWorker.addEventListener('controllerchange', function () {
          var ld = document.getElementById('load'), ti = document.getElementById('gTitle'), early = (ld && ld.style.display !== 'none') || (ti && !ti.hidden && !(window.BC && BC.gameOn));
          if (!early) return; try { var t1 = +sessionStorage.getItem('bc.swReload') || 0; if (Date.now() - t1 < 60000) return; sessionStorage.setItem('bc.swReload', String(Date.now())); } catch (e) { }
          location.reload(); });
        go(); return; }
      var iv = setInterval(function () { var B = window.BC_LOAD; if ((B && B.ready && Date.now() - B.ready > 15000) || Date.now() - t0 > 90000) { clearInterval(iv); go(); } }, 2000); });
  } catch (e) { }
  var installEv = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEv = e; var b = document.getElementById('gateInstall'); if (b) b.hidden = false; appButtons(); });
  window.addEventListener('appinstalled', function () { installEv = null; appButtons(); });
  BC.installApp = function () { if (!installEv) return false; installEv.prompt(); installEv = null; appButtons(); return true; };

  // ---- (v224) no browser bar: the installed app opens full screen (manifest: display fullscreen), and in a browser the game goes
  //      full screen at the first tap, click or key - on a phone or tablet again at the next tap if you leave it. ⛶ in the top bar puts
  //      it back on a computer; ⬇ installs the app (on an iPhone or iPad: how to add it to the Home Screen) ----
  var IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var TOUCH = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  function asApp() { if (BC.WIN) return true; try { return matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function fsCan() { var d = document.documentElement; return !asApp() && !!(d.requestFullscreen || d.webkitRequestFullscreen); }
  function goFull() {
    if (!fsCan() || fsEl()) return; var d = document.documentElement, p;
    try { p = d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : d.webkitRequestFullscreen(); } catch (e) { return; }
    if (p && p.then) p.then(function () { try { if (TOUCH && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () { }); } catch (e) { } }).catch(function () { });
  }
  BC.fullscreen = goFull;
  var fsFirst = true;
  function gesture(e) { if (navigator.webdriver) return; if (e.type === 'keydown' && (e.key === 'Escape' || e.key === 'F11')) return;
    if (fsFirst || TOUCH) { fsFirst = false; goFull(); } }
  ['click', 'touchend', 'keydown'].forEach(function (t) { window.addEventListener(t, gesture, true); });
  function appButtons() {
    var f = document.getElementById('fs'), i = document.getElementById('inst'); if (!f || !i) return;
    f.hidden = !fsCan() || !!fsEl() || TOUCH;
    i.hidden = asApp() || !(installEv || IOS);
  }
  function iosHelp() {
    var o = document.getElementById('iosHelp'); if (o) { o.remove(); return; }
    o = document.createElement('div'); o.id = 'iosHelp';
    o.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;max-width:320px;background:rgba(16,22,34,.96);color:#eef3f8;border-radius:14px;padding:16px 18px;font:14px/1.5 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5)';
    o.innerHTML = '<b style="font-size:15px">Install Byte City</b><br>Tap the Share button <span style="font-size:17px">⎋</span> in Safari, then <b>Add to Home Screen</b>. Open it from the Home Screen and it runs full screen, with no browser bar.<br><button style="margin-top:10px;pointer-events:auto">OK</button>';
    o.querySelector('button').addEventListener('click', function () { o.remove(); });
    document.body.appendChild(o);
  }
  document.addEventListener('fullscreenchange', appButtons); document.addEventListener('webkitfullscreenchange', appButtons);
  window.addEventListener('DOMContentLoaded', function () {
    var f = document.getElementById('fs'), i = document.getElementById('inst');
    if (f) f.addEventListener('click', function (e) { e.stopPropagation(); goFull(); });
    if (i) i.addEventListener('click', function (e) { e.stopPropagation(); if (!BC.installApp() && IOS) iosHelp(); });
    appButtons();
  });

  // (the automated checks run the game without the gate)
  if (navigator.webdriver) { BC.gateOpen = true; return; }

  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function sha(s) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(hex); }
  function get(k, st) { try { return (st || localStorage).getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v, st) { try { if (v) (st || localStorage).setItem(k, v); else (st || localStorage).removeItem(k); } catch (e) { } }
  // the current password's hash: the teacher's (public/gamepass), or the starting password's while none has been set; null offline
  function current() {
    var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 7000);
    return fetch(URL + '&t=' + Date.now(), { cache: 'no-store', credentials: 'omit', signal: ctl ? ctl.signal : undefined }).then(function (r) {
      clearTimeout(t);
      if (r.status === 404) return sha(SALT + DEFAULT);
      if (!r.ok) return null;
      return r.json().then(function (j) { var h = j && j.fields && j.fields.h && j.fields.h.stringValue; return h || sha(SALT + DEFAULT); });
    }).catch(function () { clearTimeout(t); return null; });
  }

  var CSS = '#gate[hidden]{display:none!important}#gate{position:fixed;inset:0;z-index:100000;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 30%,#22345a 0%,#16213a 55%,#0d1424 100%);color:#eef3f8;font:16px system-ui,-apple-system,Segoe UI,Roboto,sans-serif;-webkit-user-select:auto;user-select:auto;touch-action:auto}' +
    '#gate .gbox{width:min(400px,88vw);background:rgba(13,20,36,.86);border:1px solid rgba(57,255,158,.35);border-radius:16px;padding:26px 24px 20px;box-shadow:0 20px 60px rgba(0,0,0,.45);text-align:center}' +
    '#gate img{width:72px;height:72px;border-radius:16px}#gate h1{font-size:1.35rem;margin:10px 0 2px;letter-spacing:.02em}#gate .sub{color:#9fb0c8;font-size:.9rem;margin:0 0 16px}' +
    '#gate form{display:flex;flex-direction:column;gap:10px}#gate input[type=password],#gate input[type=text]{font:600 1.05rem ui-monospace,Menlo,Consolas,monospace;padding:12px 14px;border-radius:10px;border:1px solid #33507a;background:#0b1220;color:#fff;text-align:center;outline:none}' +
    '#gate input:focus{border-color:#39ff9e}#gate label{display:flex;gap:8px;align-items:center;justify-content:center;color:#c8d4e6;font-size:.88rem}' +
    '#gate button{font:700 1rem system-ui,sans-serif;padding:12px;border-radius:10px;border:0;background:#39ff9e;color:#0b1220;cursor:pointer}#gate button.alt{background:transparent;color:#7fd8ff;border:1px solid #33507a;font-weight:600;font-size:.88rem;padding:9px}' +
    '#gate .msg{min-height:1.2em;color:#ff7a96;font-size:.88rem}#gate .small{color:#7f90a8;font-size:.78rem;margin-top:12px}#gate .small a{color:#7fd8ff}';
  var root = null, curH = null, locked = false, lastCheck = 0;
  function build(state) {
    if (!root) {
      var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      root = document.createElement('div'); root.id = 'gate'; document.body.appendChild(root);
      ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointermove', 'pointerup', 'wheel', 'touchstart', 'touchmove'].forEach(function (ev) { root.addEventListener(ev, function (e) { e.stopPropagation(); }, false); });
    }
    root.hidden = false;
    if (state === 'check') { root.innerHTML = '<div class="gbox"><img src="icons/icon-192.png" alt=""><h1>Byte City</h1><p class="sub">The Glitch Protocol</p><p class="sub">Checking…</p></div>'; return; }
    root.innerHTML = '<div class="gbox"><img src="icons/icon-192.png" alt=""><h1>Byte City</h1><p class="sub">The Glitch Protocol · enter the game password</p>' +
      '<form id="gateForm" autocomplete="off"><input id="gatePw" type="password" placeholder="Game password" aria-label="Game password" autocomplete="current-password" spellcheck="false">' +
      '<label><input id="gateRem" type="checkbox" checked> Remember on this device</label><div class="msg" id="gateMsg">' + (state === 'changed' ? 'The game password has changed - ask your teacher for the new one.' : state === 'offline' ? 'You’re offline: connect to the internet once so the password can be checked.' : '') + '</div>' +
      '<button type="submit">Play ▶</button><button type="button" class="alt" id="gateInstall" hidden>⬇ Install Byte City as an app</button></form>' +
      (/Windows/.test(navigator.userAgent) && !BC.WIN && !TOUCH ? '<p class="small"><a href="install/index.html" target="_blank" rel="noopener">⊞ Get the Windows edition</a> - its own window, works offline, saves on N: so they follow you to any school computer</p>' : '') +
      '<p class="small">Teachers set the password on the CTF site’s <a href="https://popcorn483.github.io/MrButlersCTF/index.html#teacher">Teacher tab</a> (⋯ › Byte City game password).</p></div>';
    var pw = document.getElementById('gatePw'), msg = document.getElementById('gateMsg'), ib = document.getElementById('gateInstall');
    if (installEv) ib.hidden = false; ib.addEventListener('click', function () { BC.installApp(); ib.hidden = true; });
    setTimeout(function () { try { pw.focus(); } catch (e) { } }, 50);
    document.getElementById('gateForm').addEventListener('submit', function (e) {
      e.preventDefault(); var v = pw.value.trim(); if (!v) { msg.textContent = 'Type the game password.'; return; }
      msg.textContent = 'Checking…';
      (curH ? Promise.resolve(curH) : current().then(function (h) { curH = h; return h; })).then(function (h) {
        if (!h) { msg.textContent = 'You’re offline: connect to the internet once so the password can be checked.'; return; }
        return sha(SALT + v).then(function (mine) {
          if (mine !== h) { msg.textContent = 'That’s not the game password.'; pw.select(); return; }
          put(SKEY, mine, sessionStorage); put(KEY, document.getElementById('gateRem').checked ? mine : '');
          open();
        });
      });
    });
  }
  function lock(state) { locked = true; BC.gateOpen = false; BC.__noRender = true; build(state); }
  function open() { locked = false; BC.gateOpen = true; BC.__noRender = false; if (root) { root.hidden = true; root.innerHTML = ''; } }
  function decide(h, first) {
    lastCheck = Date.now();
    var saved = get(KEY), sess = get(SKEY, sessionStorage);
    if (h) { curH = h; if (saved === h || sess === h) { if (locked || first) open(); return; } lock(saved || sess ? 'changed' : 'ask'); put(KEY, ''); put(SKEY, '', sessionStorage); return; }
    // offline: a device that has the password saved plays on; one that has not must check it online once
    if (saved || sess) { if (first) open(); return; }
    lock('offline');
  }
  function start() {
    lock('check');
    current().then(function (h) { decide(h, true); });
    // (the password is checked again every hour, and whenever the game comes back to the front after a while)
    setInterval(function () { if (!locked) current().then(function (h) { if (h) decide(h, false); }); }, CHECK_EVERY);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && !locked && Date.now() - lastCheck > 10 * 60 * 1000) current().then(function (h) { if (h) decide(h, false); }); });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
