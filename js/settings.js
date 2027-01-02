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
  var HUD = [['top', 'Buttons along the top (view, map, full screen, and Land while you fly the drone)', TOUCH],   // (on a computer the keys do these - hidden; on a phone or tablet they stay. v487: the journal and menu buttons are phone apps now)
    ['dir', 'Directions to where you’re going', true], ['mini', 'The mini map', true],
    ['loc', 'Where you are, and what’s left to do there', true], ['stat', 'Your level, XP and bits', true], ['quest', 'The job you’re on', true], ['cbt', 'Health and the hotbar', true],
    ['tags', 'Name tags over people', true], ['subs', 'Subtitles when people talk', true]];
  var CSS = { top: '#top > button,#top #mapBtn', side: '#gJBtn,#gMenu', dir: '#gArrow,#gMark,#gMiniDir,#gMiniWay', mini: '#gMini', loc: '#wfChip,#gMiniWhere,#gMiniTodo', stat: '#gStat,#gMiniLv', quest: '#gQuest', cbt: '#gCbt', tags: '#gLabels', subs: '#gSubs' };
  var S = load(); function load() { var o = null; try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { o = null; } o = o || {}; o.hud = o.hud || {};
    HUD.forEach(function (h) { if (o.hud[h[0]] === undefined) o.hud[h[0]] = h[2] ? 1 : 0; }); if (o.cap === undefined) o.cap = 0; if (!o.q) o.q = 'auto'; return o; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  // (v393) sound effects - footsteps, the rain, the wind and the birds, the bell, every bleep - On, Quiet or Off: everything the game
  //  plays goes through one gain per audio context on its way out, all but the music (which has its own switch, and M)
  if (!S.sfx) S.sfx = 'on';
  BC.sfxVol = function () { return S.sfx === 'off' ? 0 : S.sfx === 'quiet' ? 0.4 : 1; };
  var BUSES = [];
  function busFor(c) { for (var i = 0; i < BUSES.length; i++) if (BUSES[i].context === c) return BUSES[i]; if (typeof OfflineAudioContext !== 'undefined' && c instanceof OfflineAudioContext) return null;
    var g = c.createGain(); g.gain.value = BC.sfxVol(); g.__music = true; g.connect(c.destination); BUSES.push(g); return g; }
  function setSfx(v) { S.sfx = v; save(); BUSES.forEach(function (g) { try { g.gain.setTargetAtTime(BC.sfxVol(), g.context.currentTime, 0.05); } catch (e) { g.gain.value = BC.sfxVol(); } }); }
  try { if (window.AudioNode && window.AudioDestinationNode && !AudioNode.prototype.__sfxBus) { var ocn = AudioNode.prototype.connect; AudioNode.prototype.__sfxBus = true;
    AudioNode.prototype.connect = function (dst) { if (dst instanceof AudioDestinationNode && !this.__music) { var bus = busFor(dst.context); if (bus) { var a = [].slice.call(arguments); a[0] = bus; return ocn.apply(this, a); } } return ocn.apply(this, arguments); }; } } catch (e) { }
  // ---- the HUD: hidden parts by a class on the page ----
  var st = document.createElement('style');
  st.textContent = HUD.map(function (h) { return 'body.hud-no-' + h[0] + ' ' + CSS[h[0]].split(',').join(',body.hud-no-' + h[0] + ' ') + '{display:none!important}'; }).join('') +
    '#gSetBtn{font-size:15px}' +
    // (v316) the panel: a clean sheet - sections down the side (along the top on a phone), each setting a row with its name and one
    //  line on what it does on the left, its control on the right: segmented choices and switches; Reset and Done at the foot
    '#gSet{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:rgba(4,8,14,.6);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}#gSet[hidden]{display:none}' +
    '#gSet .sp{width:min(800px,94vw);height:min(580px,88vh);display:grid;grid-template-rows:auto minmax(0,1fr) auto;background:#0f1622;color:#e9eef5;border:1px solid rgba(255,255,255,.08);border-radius:18px;box-shadow:0 30px 80px rgba(0,0,0,.55);overflow:hidden;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-user-select:none;user-select:none}' +
    '#gSet header{display:flex;align-items:center;justify-content:space-between;padding:14px 18px 14px 22px;border-bottom:1px solid rgba(255,255,255,.07)}#gSet header .tt{font:650 18px/1.2 system-ui,sans-serif;letter-spacing:.01em}' +
    '#gSet header .hdr-r{display:flex;align-items:center;gap:8px}#gSet header .hr{display:none}' +
    '#gSet header .x{width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.06);color:#c7d2de;font:500 16px system-ui;cursor:pointer;display:grid;place-items:center;padding:0}#gSet header .x:hover{background:rgba(255,255,255,.12);color:#fff}' +
    '#gSet .bd{display:grid;grid-template-columns:186px minmax(0,1fr);min-height:0}' +
    '#gSet nav{display:flex;flex-direction:column;gap:2px;padding:12px 10px;border-right:1px solid rgba(255,255,255,.07);background:rgba(255,255,255,.015)}' +
    '#gSet nav button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:9px 12px;border:0;border-radius:10px;background:transparent;color:#97a8bb;font:500 14px system-ui,sans-serif;cursor:pointer}' +
    '#gSet nav button svg{width:18px;height:18px;flex:none;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '#gSet nav button:hover{background:rgba(255,255,255,.04);color:#dfe7ef}#gSet nav button.on{background:rgba(61,245,166,.09);color:#f2fff9;box-shadow:inset 3px 0 0 #3df5a6}' +
    '#gSet .pane{overflow:auto;padding:4px 24px 18px;-webkit-overflow-scrolling:touch}#gSet .pane h4{margin:18px 0 2px;font:600 11px system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#6e8297}' +
    '#gSet .it{display:flex;align-items:center;justify-content:space-between;gap:10px 22px;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.06);flex-wrap:wrap}#gSet .it:last-child{border-bottom:0}' +
    '#gSet .lb{flex:1 1 220px;min-width:0}#gSet .lb b{display:block;font:550 14.5px/1.3 system-ui,sans-serif;color:#eef3f8}#gSet .lb small{display:block;margin-top:2px;font-size:12.5px;line-height:1.35;color:#8495a9}' +
    '#gSet .seg{display:inline-flex;flex:none;padding:3px;gap:2px;background:#0a1019;border:1px solid rgba(255,255,255,.08);border-radius:10px}' +
    '#gSet .seg button{border:0;background:transparent;color:#a7b4c4;padding:6px 11px;border-radius:7px;font:500 13px system-ui,sans-serif;cursor:pointer;white-space:nowrap}#gSet .seg button:hover{color:#fff}' +
    '#gSet .seg button.on{background:#1f2b3c;color:#fff;box-shadow:inset 0 0 0 1px rgba(61,245,166,.6),0 1px 2px rgba(0,0,0,.4)}' +
    '#gSet label.it{cursor:pointer}#gSet .sw{position:relative;flex:none;width:44px;height:26px}#gSet .sw input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;z-index:1}' +
    '#gSet .sw i{position:absolute;inset:0;border-radius:99px;background:#2a3546;transition:background .18s}#gSet .sw i::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.4);transition:transform .18s}' +
    '#gSet .sw input:checked+i{background:#2bbf7e}#gSet .sw input:checked+i::after{transform:translateX(18px)}#gSet .sw input:focus-visible+i{outline:2px solid #3df5a6;outline-offset:2px}' +
    '#gSet .cred{display:grid;gap:6px;margin:6px 0 10px}#gSet .cred div{padding:7px 10px;border-radius:8px;background:rgba(255,255,255,.05);font-size:13px;line-height:1.35}#gSet .cred a{color:inherit;text-decoration:underline;text-decoration-color:rgba(255,255,255,.35)}#gSet p.hint{opacity:.7;font-size:12px;margin:4px 0}' +
    '#gSet .keys{display:grid;grid-template-columns:1fr 1fr;gap:0 28px;margin-top:4px}#gSet .keys div{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06);color:#c6d1dd;font-size:13.5px}' +
    '#gSet kbd{display:inline-block;min-width:14px;text-align:center;background:#1b2533;border:1px solid rgba(255,255,255,.13);border-bottom-width:2px;border-radius:6px;padding:1px 7px;font:600 12px system-ui,-apple-system,sans-serif;color:#e9eef5;margin-left:3px}' +
    '#gSet .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
    '#gSet .btn{border:1px solid rgba(255,255,255,.12);background:transparent;color:#c3cfdc;padding:8px 14px;border-radius:10px;font:500 13.5px system-ui,sans-serif;cursor:pointer}#gSet .btn:hover{background:rgba(255,255,255,.05);color:#fff}' +
    '#gSet footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px 12px 22px;border-top:1px solid rgba(255,255,255,.07)}#gSet footer .hint{color:#6e8297;font-size:12px}' +
    '#gSet footer .pri{border:0;background:#2bbf7e;color:#04140b;padding:9px 22px;border-radius:10px;font:650 14px system-ui,sans-serif;cursor:pointer}#gSet footer .pri:hover{background:#34d48b}' +
    // (a phone, or any small screen: the whole screen; the sections along the top; a control under its name where it will not fit beside)
    '@media (max-width:700px),(max-height:520px){#gSet .sp{width:100vw;height:100%;border-radius:0;border:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}' +
      '#gSet header{padding:10px 12px 10px 18px}#gSet .bd{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}' +
      '#gSet nav{flex-direction:row;overflow-x:auto;border-right:0;border-bottom:1px solid rgba(255,255,255,.07);padding:6px 10px;gap:4px;scrollbar-width:none}#gSet nav::-webkit-scrollbar{display:none}' +
      '#gSet nav button{width:auto;flex:none;padding:8px 12px;white-space:nowrap}#gSet nav button.on{box-shadow:inset 0 -2px 0 #3df5a6}#gSet .pane{padding:2px 18px 14px}' +
      '#gSet .keys{grid-template-columns:1fr}#gSet footer{display:none}#gSet .sp{grid-template-rows:auto minmax(0,1fr)}#gSet header .hr{display:inline-block;padding:6px 12px;font-size:13px}}' +
    '@media (hover:none){#gSet footer .hint{display:none}}' +
    '#gFps{position:fixed;left:max(10px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));z-index:6;background:rgba(10,14,20,.7);color:#9dffb0;font:600 12px ui-monospace,Menlo,monospace;padding:4px 8px;border-radius:8px;pointer-events:none}#gFps[hidden]{display:none}';
  document.head.appendChild(st);
  function applyHud() { HUD.forEach(function (h) { document.body.classList.toggle('hud-no-' + h[0], !S.hud[h[0]]); }); }
  applyHud();
  // ---- the button ----
  function addBtn() { var col = document.getElementById('gBtns'); if (!col || document.getElementById('gSetBtn')) return !!col; var b = document.createElement('button'); b.id = 'gSetBtn'; b.textContent = '⚙️ Settings'; b.title = 'Settings (O)';
    b.onclick = function () { open(); }; col.insertBefore(b, col.firstChild); return true; }
  if (!addBtn()) document.addEventListener('DOMContentLoaded', addBtn);
  // ---- the frame-rate counter ----
  var FP = document.createElement('div'); FP.id = 'gFps'; FP.hidden = !S.fps; document.body.appendChild(FP); document.body.classList.toggle('fps-on', !FP.hidden);
  setInterval(function () { if (FP.hidden || !BC.perf) return; var px = BC.perf.px(); FP.textContent = Math.round(BC.perf.fps()) + ' fps' + (BC.perf.cap ? ' / ' + BC.perf.cap : '') + ' · ' + px[0] + '×' + px[1]; }, 330);
  // ---- applied once the game is running ----
  function applyPerf() { if (BC.setCap) BC.setCap(S.cap); if (BC.setQuality) BC.setQuality(S.q); }
  BC.settingsQ = function (q) { S.q = q; save(); if (BC.setQuality) BC.setQuality(q); try { if (EL && !EL.hidden) render(); } catch (e) { } };   // (v460: the frame-rate guard in js/app.js steps a chosen quality down - remembered as if picked here)
  BC.hooks = BC.hooks || []; BC.hooks.push({ ready: function () { applyPerf(); addBtn(); } });
  // ---- the panel (v316): sections, and in each a row per setting ----
  var EL = null, TAB = 'gfx';
  try { TAB = localStorage.getItem('mbctf-set-tab') || 'gfx'; } catch (e) { } if (TAB === 'snd') TAB = 'ctl';
  var ICON = { gfx: '<path d="M3 5h18v12H3z"/><path d="M8 21h8M12 17v4"/>', disp: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    hud: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 14h5"/>', snd: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    ctl: '<rect x="2" y="7" width="20" height="10" rx="5"/><path d="M7 10v4M5 12h4"/><circle cx="16" cy="11" r=".6"/><circle cx="18" cy="13" r=".6"/>',
    cred: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5a3.5 3.5 0 1 0 0 5"/>' };
  var TABS = [['gfx', 'Graphics'], ['disp', 'Display'], ['hud', 'Interface'], ['ctl', 'Controls'], ['cred', 'Credits']];   // (v381: the Audio tab - its voices - is gone)
  var HUDN = { top: ['Top buttons', 'Land, while you fly the drone. Running and the drone are apps in the 📱 phone.'], side: ['Journal and menu buttons', 'The buttons down the right-hand side.'],
    dir: ['Directions', 'The way to where you’re going - on the mini map, and the marker over it.'], mini: ['Mini map', 'The map in the top corner that turns as you turn. Tap it for the full map. Off: the directions go back to the top of the screen.'], loc: ['Location', 'Where you are, along the foot of the mini map, and the yellow bubble of what’s left to do there - tap it for the list. (With the mini map off, a chip at the top of the screen.)'], stat: ['Level', 'Your level and progress to the next, beside the mini map.'],
    quest: ['Current job', 'The task you’re working on.'], cbt: ['Health', 'Your health and the weapon in your hand. Your weapons are in the 📱 phone’s Inventory app.'], tags: ['Name tags', 'Names over people and places.'], subs: ['Speech bubbles', 'What people say, in a bubble over their heads.'] };
  function seg(name, sub, opts, cur, fn) { return '<div class="it"><div class="lb"><b>' + name + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div><div class="seg" data-seg="' + fn + '">' +
    opts.map(function (o) { return '<button data-v="' + o[0] + '" class="' + (String(o[0]) === String(cur) ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</div></div>'; }
  function sw(name, sub, attr, on) { return '<label class="it"><div class="lb"><b>' + name + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div><span class="sw"><input type="checkbox" ' + attr + (on ? ' checked' : '') + '><i></i></span></label>'; }
  function pane() {
    var R = BC.replica && BC.replica.R, look = R ? R.style : 9, far = BC.farKey ? BC.farKey() : 'auto';
    if (TAB === 'gfx') return '<h4>Performance</h4>' +
      seg('Picture quality', 'Auto is set for this device' + (BC.device && BC.device.tier ? ' (' + BC.device.tier[0].toUpperCase() + BC.device.tier.slice(1) + ')' : '') + ' and eases off a little when the frame rate drops. Ultra adds soft contact shadow in corners and under things, and the sun\'s glare.', [['auto', 'Auto'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['ultra', 'Ultra']], S.q, 'q') +
      seg('Frame-rate limit', 'A limit keeps motion steady and the device cooler.', [[30, '30'], [45, '45'], [60, '60'], [0, 'Off']], S.cap, 'cap') +
      seg('Draw distance', 'How far away grass, furniture and fine detail appear.', [['auto', 'Auto'], ['near', 'Near'], ['standard', 'Standard'], ['far', 'Far'], ['max', 'Max']], far, 'far') +
      sw('Frame-rate counter', 'Shown in the bottom-left corner.', 'data-fps', S.fps);
    if (TAB === 'disp') return '<h4>Look</h4>' +
      seg('Visual style', 'How the school is drawn.', [[9, 'Realistic'], [8, 'Natural'], [2, 'Animated'], [7, 'Painterly']], look, 'look') +
      seg('Time of day', 'Follow the school day and night, or keep it daytime.', [['live', 'School day'], ['day', 'Always day']], BC.day ? BC.day.mode() : 'live', 'tod') +
      seg('Weather', 'Changing: sun, cloud and passing showers - and in winter frosty or foggy mornings and the odd snow shower. Live: the real weather in Enniskillen now. Fine: always dry.', [['changing', 'Changing'], ['live', 'Live'], ['clear', 'Always fine']], BC.weather ? BC.weather.mode() : 'changing', 'wx') +
      '<h4>Sound</h4>' + seg('Sound effects', 'Footsteps, the rain and the wind, the birds, the bell and the game\'s bleeps.', [['on', 'On'], ['quiet', 'Quiet'], ['off', 'Off']], S.sfx || 'on', 'sfx') +
      seg('Music', TOUCH ? '' : 'Or press M.', [['on', 'On'], ['off', 'Off']], BC.Music && !BC.Music.on ? 'off' : 'on', 'mus') +
      (BC.online && BC.online.mode ? '<h4>Online</h4>' +   // (v443)
        seg('Playing online', 'See the other players in the school, and be seen by them. Names are made up by the game and there is no chat. Tap the "online" chip at the top for emotes.', [['on', 'On'], ['off', 'Off']], BC.online.mode(), 'onl') +
        seg('Names over players', 'The made-up name over each other player\'s head.', [['on', 'On'], ['off', 'Off']], BC.online.names(), 'onn') : '');
    if (TAB === 'hud') return '<h4>Show on screen</h4>' + HUD.map(function (h) { var n = HUDN[h[0]] || [h[1], '']; return sw(n[0], n[1], 'data-hud="' + h[0] + '"', S.hud[h[0]]); }).join('');
    if (TAB === 'cred') {   // (v333) the free 3D models in the game and who made them - Creative Commons Attribution asks for each to be credited
      var seen = {}, rows = [];
      [BC.PROPMODELS || {}, BC.WILD || {}].forEach(function (D) { Object.keys(D).forEach(function (k) { var m = D[k]; if (!m || !m.credit || seen[m.url || m.credit]) return; seen[m.url || m.credit] = 1; rows.push(m); }); });
      rows.sort(function (a, b) { return a.credit < b.credit ? -1 : 1; });
      function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
      return '<h4>3D models</h4><p class="hint">Furniture, fittings, equipment, plants and wildlife from free model libraries (Sketchfab, Poly Haven). Thank you to the creators.</p><div class="cred">' +
        (rows.length ? rows.map(function (m) { return '<div>' + (m.url ? '<a href="' + esc(m.url) + '" target="_blank" rel="noopener">' + esc(m.credit) + '</a>' : esc(m.credit)) + '</div>'; }).join('') : '<div>Loading…</div>') + '</div>' +
        (BC.PHOTOS ? '<h4>Surfaces</h4><p class="hint">Brick, stone, roofs, paving, tarmac, lawns, walls, floors - vinyl, porcelain, carpet tiles, timber - and upholstery from photo-scanned textures by ambientCG (CC0).</p><div class="cred">' + Object.keys(BC.PHOTOS.sets).map(function (k) { return '<div>' + esc(BC.PHOTOS.sets[k].src) + '</div>'; }).join('') + '</div>' : '') +
        '<p class="hint">CC BY 4.0: creativecommons.org/licenses/by/4.0 · CC0: no rights reserved.</p>'; }
    var acts = [['mapBtn', 'Open map'], ['gJBtn', 'Journal'], ['fs', 'Full screen'], ['gMenu', 'Main menu']].filter(function (a) { var e = document.getElementById(a[0]); return e && !(a[0] === 'fs' && e.hasAttribute('hidden')); });
    var keys = TOUCH ? [['Move', 'Left stick'], ['Look', 'Drag the right side'], ['Attack · talk · use', 'A'], ['Jump', 'B'], ['Run on / off', '📱 Run'], ['Drone', '📱 Drone, then ▲ ▼']]
      : [['Move', 'W A S D'], ['Walk (hold)', 'Shift'], ['Jump', 'Space'], ['Talk · use', 'E'], ['Attack', 'K Q'], ['Weapons', '1–6 Tab'], ['Armoury', 'B'], ['Drone', 'F'], ['First person', 'V'], ['Map', 'M'], ['Journal', 'J'], ['Phone', 'N'], ['Infected areas', 'I'], ['Settings', 'O'], ['Key hints', 'H']];
    var vw = '<h4>Camera</h4>' + seg('View', 'Third person: see your character from behind. First person: look through their eyes.' + (TOUCH ? '' : ' Or press V.'), [['third', '3rd person'], ['first', '1st person']], BC.replica && BC.replica.view && BC.replica.view() ? 'third' : 'first', 'view');   // (v448: moved here from the top of the screen)
    return vw + (TOUCH ? '' : '<h4>Mouse</h4>' + seg('Pointer', 'Free: the pointer stays on screen - drag to look round, click to attack, and click any button or menu. Captured: it disappears and the mouse looks round (Alt or Esc brings it back; every menu frees it).',
        [['free', 'Free pointer'], ['capture', 'Captured']], BC.mouseMode ? BC.mouseMode() : 'free', 'mouse')) +
      '<h4>' + (TOUCH ? 'Touch controls' : 'Keyboard') + '</h4><div class="keys">' + keys.map(function (k) { return '<div><span>' + k[0] + '</span><span>' + (TOUCH ? '<kbd>' + k[1] + '</kbd>' : k[1].split(' ').map(function (q) { return '<kbd>' + q + '</kbd>'; }).join('')) + '</span></div>'; }).join('') + '</div>' +
      (TOUCH ? '' : '<h4>Game controller</h4><p class="hint">Any Xbox, PlayStation or standard USB / Bluetooth pad: press a button to start using it.</p><div class="keys">' + [['Walk · run', 'Left stick · L3'], ['Look · 1st / 3rd person', 'Right stick · R3'], ['Jump', 'A'], ['Talk · use', 'X'], ['Attack', 'RT'], ['Map', 'LT'], ['Weapons', 'LB · RB'], ['Phone', 'Y'], ['Journal', 'View'], ['Settings', 'Menu'], ['Back · close', 'B'], ['Lift · armoury · infected', 'D-pad']].map(function (k) { return '<div><span>' + k[0] + '</span><span>' + k[1].split(' · ').map(function (q) { return '<kbd>' + q + '</kbd>'; }).join(' ') + '</span></div>'; }).join('') + '</div>') +
      (acts.length ? '<h4>Shortcuts</h4><div class="acts">' + acts.map(function (a) { return '<button class="btn" data-act="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div>' : '');
  }
  function render() {
    EL.innerHTML = '<div class="sp" role="dialog" aria-label="Settings"><header><div class="tt">Settings</div><div class="hdr-r"><button class="btn hr" data-reset>Reset</button><button class="x" data-x aria-label="Close">✕</button></div></header>' +
      '<div class="bd"><nav>' + TABS.map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (t[0] === TAB ? 'on' : '') + '"><svg viewBox="0 0 24 24">' + ICON[t[0]] + '</svg>' + t[1] + '</button>'; }).join('') + '</nav>' +
      '<div class="pane">' + pane() + '</div></div>' +
      '<footer><button class="btn" data-reset>Reset to defaults</button><span class="hint">Press <kbd>O</kbd> to open or close</span><button class="pri" data-x>Done</button></footer></div>';
    EL.querySelectorAll('[data-x]').forEach(function (b) { b.onclick = close; });
    EL.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { TAB = b.getAttribute('data-tab'); try { localStorage.setItem('mbctf-set-tab', TAB); } catch (e) { } render(); }; });
    EL.querySelectorAll('[data-reset]').forEach(function (b) { b.onclick = reset; });
    EL.querySelectorAll('.seg').forEach(function (g) { var fn = g.getAttribute('data-seg'); g.querySelectorAll('button').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-v'), R = BC.replica && BC.replica.R;
      if (fn === 'cap') { S.cap = +v; if (BC.setCap) BC.setCap(S.cap); } else if (fn === 'q') { S.q = v; if (BC.setQuality) BC.setQuality(v); } else if (fn === 'far') { if (BC.setFar) BC.setFar(v); }
      else if (fn === 'tod') { if (BC.day) BC.day.setMode(v); }
      else if (fn === 'mouse') { if (BC.setMouse) BC.setMouse(v); }
      else if (fn === 'wx') { if (BC.weather) BC.weather.setMode(v); }
      else if (fn === 'sfx') { setSfx(v); }
      else if (fn === 'mus') { if (BC.Music) BC.Music.on = v === 'on'; }
      else if (fn === 'onl') { if (BC.online) BC.online.set(v === 'on'); }
      else if (fn === 'view') { if (BC.replica && BC.replica.setView) BC.replica.setView(v === 'third'); }
      else if (fn === 'onn') { if (BC.online) BC.online.setNames(v === 'on'); }
      else if (fn === 'look') { if (R && R.setStyle) R.setStyle(+v); try { localStorage.setItem('mbctf-look', v); } catch (e) { } }
      save(); g.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; }); });
    var fp = EL.querySelector('[data-fps]'); if (fp) fp.onchange = function (e) { S.fps = e.target.checked ? 1 : 0; FP.hidden = !S.fps; document.body.classList.toggle('fps-on', !FP.hidden); save(); };
    EL.querySelectorAll('[data-hud]').forEach(function (c) { c.onchange = function () { S.hud[c.getAttribute('data-hud')] = c.checked ? 1 : 0; applyHud(); save(); }; });
    EL.querySelectorAll('[data-act]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-act'), e = document.getElementById(id); close(); if (e) setTimeout(function () { e.click(); }, 30); }; });
  }
  // (everything back as it came: no frame-rate limit, Auto quality and distance, the counter off, the usual screen, the realistic look,
  //  the school day, the chatter)
  function reset() { var R = BC.replica && BC.replica.R;
    S.cap = 0; S.q = 'auto'; S.fps = 0; setSfx('on'); HUD.forEach(function (h) { S.hud[h[0]] = h[2] ? 1 : 0; }); save(); applyHud(); applyPerf(); FP.hidden = true; document.body.classList.remove('fps-on');
    if (BC.setFar) BC.setFar('auto'); if (R && R.setStyle) R.setStyle(9); try { localStorage.setItem('mbctf-look', '9'); } catch (e) { }
    if (BC.day && BC.day.setMode) BC.day.setMode('live'); if (BC.setMouse) BC.setMouse('free'); render(); }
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
