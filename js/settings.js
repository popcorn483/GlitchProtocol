/* Settings (v266): one ⚙️ button and one panel for how the game runs and what is on the screen.
   - Performance: a frame-rate limit (30 / 45 / 60 / none), the picture quality (Auto - it breathes with the frame rate - or a fixed
     Low / Medium / High / Ultra), the draw distance (Auto / Near / Standard / Far / Max) and a frame-rate counter.
   - Look: Realistic, Natural daylight, Animated film, Painterly.
   - On screen: each part of the HUD shown or hidden - the buttons along the top, the directions, where you are, your stats, the job
     you're on, health and the hotbar, name tags, subtitles, the side buttons. The buttons it hides are all in the panel as actions.
   Everything is remembered (localStorage 'mbctf-set'; the draw distance and look keep their own keys). O opens it, Esc closes it. */
(function (BC) {
  'use strict';
  var KEY = 'mbctf-set', TOUCH = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var HUD = [['top', 'Buttons along the top (run, view, drone, map, full screen)', TOUCH], ['side', 'Journal and menu buttons on the right', TOUCH],   // (on a computer the keys do these - hidden; on a phone or tablet they stay)
    ['dir', 'Directions to where you’re going', true],
    ['loc', 'Where you are (department and floor)', true], ['stat', 'Your level, XP and bits', true], ['quest', 'The job you’re on', true], ['cbt', 'Health and the hotbar', true],
    ['tags', 'Name tags over people', true], ['subs', 'Subtitles when people talk', true]];
  var CSS = { top: '#top > button,#top #mapBtn', side: '#gJBtn,#gMenu', dir: '#gArrow,#gMark', loc: '#wfChip', stat: '#gStat', quest: '#gQuest', cbt: '#gCbt', tags: '#gLabels', subs: '#gSubs' };
  var S = load(); function load() { var o = null; try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { o = null; } o = o || {}; o.hud = o.hud || {};
    HUD.forEach(function (h) { if (o.hud[h[0]] === undefined) o.hud[h[0]] = h[2] ? 1 : 0; }); if (o.cap === undefined) o.cap = 0; if (!o.q) o.q = 'auto'; return o; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  // ---- the HUD: hidden parts by a class on the page ----
  var st = document.createElement('style');
  st.textContent = HUD.map(function (h) { return 'body.hud-no-' + h[0] + ' ' + CSS[h[0]].split(',').join(',body.hud-no-' + h[0] + ' ') + '{display:none!important}'; }).join('') +
    '#gSetBtn{font-size:15px}#gSet{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:rgba(6,10,16,.55)}#gSet[hidden]{display:none}' +
    '#gSet .sp{width:min(560px,94vw);max-height:88vh;overflow:auto;background:rgba(17,24,34,.97);color:#eef3f8;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:16px 18px;font:14px system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.5)}' +
    '#gSet h2{margin:0 0 4px;font-size:19px;display:flex;justify-content:space-between;align-items:center}#gSet h2 button{background:#25344a;border:0;color:#fff;border-radius:9px;padding:6px 11px;cursor:pointer}' +
    '#gSet h3{margin:14px 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8fb2d6}#gSet .row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}#gSet .row>span{min-width:128px;font-weight:600}' +
    '#gSet .seg button,#gSet .act button{background:#25344a;border:0;color:#eef3f8;border-radius:9px;padding:7px 11px;font-size:13px;cursor:pointer}#gSet .seg button.on{background:#2e7d5b}' +
    '#gSet small{display:block;color:#9fb3c8;font-size:11.5px;margin:2px 0 0}#gSet label{display:flex;align-items:center;gap:9px;padding:5px 2px;cursor:pointer}#gSet label input{width:18px;height:18px;accent-color:#2e7d5b}' +
    '#gFps{position:fixed;left:max(10px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));z-index:6;background:rgba(10,14,20,.7);color:#9dffb0;font:600 12px ui-monospace,Menlo,monospace;padding:4px 8px;border-radius:8px;pointer-events:none}#gFps[hidden]{display:none}';
  document.head.appendChild(st);
  function applyHud() { HUD.forEach(function (h) { document.body.classList.toggle('hud-no-' + h[0], !S.hud[h[0]]); }); }
  applyHud();
  // ---- the button ----
  function addBtn() { var col = document.getElementById('gBtns'); if (!col || document.getElementById('gSetBtn')) return !!col; var b = document.createElement('button'); b.id = 'gSetBtn'; b.textContent = '⚙️ Settings'; b.title = 'Settings (O)';
    b.onclick = function () { open(); }; col.insertBefore(b, col.firstChild); return true; }
  if (!addBtn()) document.addEventListener('DOMContentLoaded', addBtn);
  // ---- the frame-rate counter ----
  var FP = document.createElement('div'); FP.id = 'gFps'; FP.hidden = !S.fps; document.body.appendChild(FP);
  setInterval(function () { if (FP.hidden || !BC.perf) return; var px = BC.perf.px(); FP.textContent = Math.round(BC.perf.fps()) + ' fps' + (BC.perf.cap ? ' / ' + BC.perf.cap : '') + ' · ' + px[0] + '×' + px[1]; }, 330);
  // ---- applied once the game is running ----
  function applyPerf() { if (BC.setCap) BC.setCap(S.cap); if (BC.setQuality) BC.setQuality(S.q); }
  BC.hooks = BC.hooks || []; BC.hooks.push({ ready: function () { applyPerf(); addBtn(); } });
  // ---- the panel ----
  var EL = null;
  function seg(name, opts, cur, fn) { return '<div class="row"><span>' + name + '</span><span class="seg" data-seg="' + fn + '">' + opts.map(function (o) { return '<button data-v="' + o[0] + '" class="' + (String(o[0]) === String(cur) ? 'on' : '') + '">' + o[1] + '</button>'; }).join(' ') + '</span></div>'; }
  function render() {
    var R = BC.replica && BC.replica.R, look = R ? R.style : 9, far = BC.farKey ? BC.farKey() : 'auto';
    EL.innerHTML = '<div class="sp"><h2>⚙️ Settings <button data-x>Done</button></h2>' +
      '<h3>Performance</h3>' +
      seg('Frame-rate limit', [[30, '30'], [45, '45'], [60, '60'], [0, 'No limit']], S.cap, 'cap') + '<small>A limit gives a steadier picture and a cooler, quieter machine. No limit draws every frame your screen can show.</small>' +
      seg('Picture quality', [['auto', 'Auto'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['ultra', 'Ultra']], S.q, 'q') + '<small>Auto eases the shadows and sharpness a little when frames run slow and brings them back when they don’t. The others stay fixed: Low for older laptops and phones; High draws at up to twice the page’s pixels; Ultra at your screen’s full sharpness (crispest edges - and the hardest work).</small>' +
      seg('Draw distance', [['auto', 'Auto'], ['near', 'Near'], ['standard', 'Standard'], ['far', 'Far'], ['max', 'Max']], far, 'far') + '<small>How far away grass, furniture, signs, trees’ full leaves and fine detail appear.</small>' +
      '<label><input type="checkbox" data-fps ' + (S.fps ? 'checked' : '') + '> Show the frame rate (bottom left)</label>' +
      '<h3>Look</h3>' + seg('Style', [[9, '📸 Realistic'], [8, 'Natural daylight'], [2, 'Animated film'], [7, 'Painterly']], look, 'look') +
        seg('Time of day', [['live', '🕘 School day & night'], ['day', '☀️ Always daytime']], BC.day ? BC.day.mode() : 'live', 'tod') +
      '<h3>Sound</h3>' + seg('Voices', [['real', '🗣 Real voices'], ['cartoon', '🐹 Cartoon chatter'], ['off', '🔇 Off']], BC.Babble && BC.Babble.style ? BC.Babble.style() : 'real', 'voices') +
        '<small>' + (BC.Babble && BC.Babble.count ? (BC.Babble.count() ? 'People speak their lines in this device’s ' + BC.Babble.count() + ' English voice' + (BC.Babble.count() > 1 ? 's' : '') + ', each with a pitch and pace of their own.' : 'This device has no English speech voices, so people chatter instead.') : '') + '</small>' +
      '<h3>On screen</h3>' + HUD.map(function (h) { return '<label><input type="checkbox" data-hud="' + h[0] + '" ' + (S.hud[h[0]] ? 'checked' : '') + '> ' + h[1] + '</label>'; }).join('') +
      '<h3>Quick actions</h3><div class="row act">' + [['run', '🏃 Run on/off (Shift)'], ['view', '👁 First / third person (V)'], ['mode', '🚁 Drone (F)'], ['mapBtn', '🗺 Map (M)'], ['gJBtn', '📜 Journal (J)'], ['fs', '⛶ Full screen'], ['gMenu', '🎮 Main menu']].filter(function (a) { var e = document.getElementById(a[0]); return e && !(a[0] === 'fs' && e.hasAttribute('hidden')); }).map(function (a) { return '<button data-act="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div>' +
      '<small style="margin-top:10px">Open this panel any time with O.</small></div>';
    EL.querySelector('[data-x]').onclick = close;
    EL.querySelectorAll('.seg').forEach(function (g) { var fn = g.getAttribute('data-seg'); g.querySelectorAll('button').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-v');
      if (fn === 'cap') { S.cap = +v; if (BC.setCap) BC.setCap(S.cap); } else if (fn === 'q') { S.q = v; if (BC.setQuality) BC.setQuality(v); } else if (fn === 'far') { if (BC.setFar) BC.setFar(v); }
      else if (fn === 'tod') { if (BC.day) BC.day.setMode(v); }
      else if (fn === 'voices') { if (BC.Babble) { BC.Babble.set(v); if (v !== 'off') BC.Babble.speak(v === 'real' ? 'Hello! This is how people sound now.' : 'Hello! This is how people sound now.', { id: 'sample', name: 'Mrs Sample', role: 'Teacher' }); } }
      else if (fn === 'look') { if (R && R.setStyle) R.setStyle(+v); try { localStorage.setItem('mbctf-look', v); } catch (e) { } }
      save(); g.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; }); });
    EL.querySelector('[data-fps]').onchange = function (e) { S.fps = e.target.checked ? 1 : 0; FP.hidden = !S.fps; save(); };
    EL.querySelectorAll('[data-hud]').forEach(function (c) { c.onchange = function () { S.hud[c.getAttribute('data-hud')] = c.checked ? 1 : 0; applyHud(); save(); }; });
    EL.querySelectorAll('[data-act]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-act'), e = document.getElementById(id); close(); if (e) setTimeout(function () { e.click(); }, 30); }; });
  }
  var busyOn = false;
  function open() { if (!EL) { EL = document.createElement('div'); EL.id = 'gSet'; EL.hidden = true; document.body.appendChild(EL); EL.addEventListener('click', function (e) { if (e.target === EL) close(); }); }
    render(); EL.hidden = false; if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock();
    if (!busyOn && BC.game && BC.game.busy) { BC.game.busy(1); busyOn = true; } }
  function close() { if (EL) EL.hidden = true; if (busyOn && BC.game && BC.game.busy) { BC.game.busy(-1); busyOn = false; } }
  window.addEventListener('keydown', function (e) { var tg = e.target && e.target.tagName; if (/INPUT|TEXTAREA|SELECT/.test(tg || '') && !(EL && !EL.hidden)) return;
    if (e.code === 'KeyO' && !e.repeat) { if (EL && !EL.hidden) close(); else open(); e.preventDefault(); }
    else if (e.code === 'Escape' && EL && !EL.hidden) { close(); e.preventDefault(); e.stopPropagation(); } }, true);
  BC.settings = { open: open, close: close, get: function () { return S; } };
})(window.BC = window.BC || {});
