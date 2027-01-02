/* School replica: walk round the new Enniskillen Royal Grammar School as drawn, or fly over it as a drone. */
(function (BC) {
  'use strict';
  var canvas = document.getElementById('c'), R = new BC.Renderer(canvas), W, T = 0, last = performance.now();
  var hud = document.getElementById('where'), modeBtn = document.getElementById('mode');
  var me = { x: -7, y: 1.95, z: 12, vy: 0, yaw: 0, pitch: 0.04, fly: false, onGround: false };
  var RAD = 0.28, HEIGHT = 1.75, STEP = 0.42, STEP2 = 0.62, EYE = 1.62;
  var HOOKS = BC.hooks = BC.hooks || [];   // the game layer (js/play.js): update / shadow / draw / alpha / fly
  function hook(n, a1, a2, a3) { for (var i = 0; i < HOOKS.length; i++) if (HOOKS[i][n]) HOOKS[i][n](a1, a2, a3); }
  var keys = {}, stick = { x: 0, y: 0, id: null, ox: 0, oy: 0 }, look = { id: null, x: 0, y: 0 }, vert = 0;

  function q() { var s = location.search; return function (k) { var m = s.match(new RegExp('[?&]' + k + '=([^&]*)')); return m ? decodeURIComponent(m[1]) : null; }; }
  var Q = q();
  if (Q('at')) { var a = Q('at').split(',').map(Number); me.x = a[0]; me.y = a[1]; me.z = a[2]; if (a.length > 3) me.yaw = a[3]; if (a.length > 4) me.pitch = a[4]; }
  if (Q('fly')) me.fly = true;
  BC.tourOnly = !!(Q('fly') || Q('at') || Q('tour'));   // (straight into the tour: no title, no game)

  // ---------- collision ----------
  var stamp = 0;
  function nearAll(x, z, r) {
    var C = W.cols, out = [], s = ++stamp;
    var ga = Math.floor((x - r) / C.S), gb = Math.floor((z - r) / C.S);
    if (ga === Math.floor((x + r) / C.S) && gb === Math.floor((z + r) / C.S) && C.grid.get) {   // (v434: one cell - nothing to count twice, no marks)
      var a1 = C.grid.get((ga + 32768) * 65536 + gb + 32768); if (!a1) return out; var gon = BC.gameOn;
      for (var i1 = 0; i1 < a1.length; i1++) { var c1 = a1[i1]; if ((c1.game && !gon) || c1.off) continue; out.push(c1); }
      return out; }
    for (var gx = Math.floor((x - r) / C.S); gx <= Math.floor((x + r) / C.S); gx++)
      for (var gz = Math.floor((z - r) / C.S); gz <= Math.floor((z + r) / C.S); gz++) {
        var a = C.grid.get ? C.grid.get((gx + 32768) * 65536 + gz + 32768) : C.grid[gx + ',' + gz]; if (!a) continue;   // (a Map since v215; a cached older world.js keeps its string keys)
        for (var i = 0; i < a.length; i++) if (a[i]._s !== s) { a[i]._s = s; if ((a[i].game && !BC.gameOn) || a[i].off) continue; out.push(a[i]); }
      }
    return out;
  }
  function floorUnder(x, z, y, r) {   // the highest walkable top at or below y + STEP under the player's feet
    var g = W.groundAt(x, z), L = nearAll(x, z, r), C = W.cols;
    for (var i = 0; i < L.length; i++) {
      var c = L[i]; if (c.y1 > y + (c.kind === 5 ? STEP2 : STEP) || c.y1 <= g) continue;   // (a stair's tread: up to STEP2 - the steeper flights' treads are shorter than you are wide, so two can be under you at once)
      var l = C.local(c, x, z); if (Math.abs(l[0]) <= c.hw + r * 0.35 && Math.abs(l[1]) <= c.hd + r * 0.35) g = c.y1;
    }
    return g;
  }
  function wetDepth(x, z) { var gw = W.groundAt(x, z), wd = W.waterDist ? W.waterDist(x, z) : 99, d = Math.max(W.lough - 0.15 - gw, -0.4 - wd); return d > 0 ? d : 0; }
  function wetStep(ox, oz) { var d = wetDepth(me.x, me.z); if (!(d > 0)) return false;
    if (floorUnder(me.x, me.z, me.y, RAD) > W.groundAt(me.x, me.z) + 0.02) return false;   // (on a jetty, a deck, a lock wall)
    return d > wetDepth(ox, oz) - 1e-4; }
  function pushOut(p) {
    var C = W.cols;
    for (var it = 0; it < 3; it++) {
      var L = nearAll(p.x, p.z, RAD + 0.1), moved = false;
      for (var i = 0; i < L.length; i++) {
        var c = L[i]; if (c.y1 <= p.y + (c.kind === 5 ? STEP2 : STEP) || c.y0 >= p.y + HEIGHT) continue;
        var l = C.local(c, p.x, p.z), qx = Math.max(-c.hw, Math.min(c.hw, l[0])), qz = Math.max(-c.hd, Math.min(c.hd, l[1]));
        var dx = l[0] - qx, dz = l[1] - qz, d = Math.hypot(dx, dz);
        var rr = c.kind === 7 ? 0.2 : RAD; if (d >= rr) continue;   // (furniture: you can squeeze past a desk or table)
        var nx, nz, pen;
        if (d > 1e-6) { nx = dx / d; nz = dz / d; pen = rr - d; }
        else {   // centre inside the box: out through the nearest face
          var ex = c.hw - Math.abs(l[0]), ez = c.hd - Math.abs(l[1]);
          if (ex < ez) { nx = l[0] < 0 ? -1 : 1; nz = 0; pen = ex + rr; } else { nx = 0; nz = l[1] < 0 ? -1 : 1; pen = ez + rr; }
        }
        // back to world: local x axis = (ca, -sa), z axis = (sa, ca)
        p.x += (nx * c.ca + nz * c.sa) * pen; p.z += (-nx * c.sa + nz * c.ca) * pen; moved = true;
      }
      if (!moved) break;
    }
  }

  // ---------- input ----------
  addEventListener('keydown', function (e) { if (BC.uiBusy && BC.uiBusy()) return; keys[e.code] = true; if (e.code === 'KeyF') setFly(!me.fly); if (e.code === 'KeyV') setView(!TP); hook('key', e); });
  addEventListener('keyup', function (e) { keys[e.code] = false; if (e.key === 'Meta' || e.key === 'Control' || e.key === 'Alt') releaseAll(); });
  // (a key held down when the page loses focus - a click outside the window, another tab, a dialog, a right-click menu - never gets
  //  its key-up: everything held is let go then, or you walked on by yourself and could not stop)
  function releaseAll() { for (var k in keys) keys[k] = false; drag = null; vert = 0;
    if (typeof stick !== 'undefined' && stick) { stick.id = null; stick.x = stick.y = 0; var kn = document.getElementById('knob'); if (kn) kn.style.transform = ''; } }
  addEventListener('blur', releaseAll); addEventListener('pagehide', releaseAll); addEventListener('contextmenu', releaseAll);
  document.addEventListener('visibilitychange', function () { if (document.hidden) releaseAll(); });
  document.addEventListener('mouseleave', releaseAll);
  document.addEventListener('focusin', function (e) { if (e.target && /INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)) releaseAll(); });
  var drag = null;
  // (in the game, with a mouse: a click captures the pointer - it disappears, the mouse looks round freely, a crosshair marks the
  //  middle of the screen and clicks attack. It is let go for every panel, dialogue and menu, and by Esc. Elsewhere: drag to look)
  function plOn() { return document.pointerLockElement === canvas; }
  var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches, plTold = false;
  // (v381) the pointer: free by default - it stays on screen, so every button and menu can be clicked; drag to look round, click to
  //  attack. Captured (Settings > Controls) is the old way - and then Alt frees it at once, and so does any menu or panel that opens
  var MOUSE = 'free'; try { MOUSE = localStorage.getItem('mbctf-mouse') === 'capture' ? 'capture' : 'free'; } catch (e) { }
  BC.mouseMode = function () { return MOUSE; };
  BC.setMouse = function (v) { MOUSE = v === 'capture' ? 'capture' : 'free'; try { localStorage.setItem('mbctf-mouse', MOUSE); } catch (e) { } if (MOUSE === 'free' && plOn() && document.exitPointerLock) document.exitPointerLock(); };
  addEventListener('keydown', function (e) { if ((e.key === 'Alt' || e.code === 'AltLeft' || e.code === 'AltRight') && plOn() && document.exitPointerLock) { document.exitPointerLock(); e.preventDefault(); } });
  setInterval(function () { if (plOn() && BC.uiBusy && BC.uiBusy() && document.exitPointerLock) document.exitPointerLock(); }, 150);
  canvas.addEventListener('mousedown', function (e) {
    if (MOUSE === 'capture' && BC.gameOn && e.button === 0 && !coarse && !plOn() && !(BC.uiBusy && BC.uiBusy()) && canvas.requestPointerLock) {
      try { var pr = canvas.requestPointerLock(); if (pr && pr.catch) pr.catch(function () {}); } catch (x) {} BC.plJust = true;
      if (!plTold && BC.game && BC.game.toast) { plTold = true; BC.game.toast('🖱️ Mouse captured: move it to look round, click to attack. The keys are in the card bottom left (<b>H</b> hides it) - <b>V</b> 1st/3rd person, <b>F</b> drone, <b>M</b> map. <b>Alt</b> or <b>Esc</b> frees the pointer.', 6000); } return; }
    else if (MOUSE === 'free' && BC.gameOn && e.button === 0 && !coarse && !plTold && BC.game && BC.game.toast) { plTold = true; BC.game.toast('🖱️ Drag to look round, click to attack - the pointer stays on screen for the buttons and menus. (Settings › Controls can capture it instead.)', 5000); }
    drag = { x: e.clientX, y: e.clientY }; });
  addEventListener('mouseup', function () { drag = null; });
  addEventListener('mousemove', function (e) {
    if (plOn()) { me.yaw -= (e.movementX || 0) * 0.0024; me.pitch = Math.max(-1.45, Math.min(1.45, me.pitch + (e.movementY || 0) * 0.0024)); return; }
    if (!drag) return; me.yaw -= (e.clientX - drag.x) * 0.005; me.pitch = Math.max(-1.45, Math.min(1.45, me.pitch + (e.clientY - drag.y) * 0.005)); drag = { x: e.clientX, y: e.clientY }; });
  document.addEventListener('pointerlockchange', function () { document.body.classList.toggle('plock', plOn()); if (!plOn()) releaseAll(); });
  (function () { var ch = document.createElement('div'); ch.id = 'xhair'; ch.style.cssText = 'position:fixed;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;z-index:5;pointer-events:none;display:none;background:radial-gradient(circle,#fff 0 2px,transparent 2.5px),linear-gradient(#fff,#fff) 50% 0/2px 7px no-repeat,linear-gradient(#fff,#fff) 50% 100%/2px 7px no-repeat,linear-gradient(#fff,#fff) 0 50%/7px 2px no-repeat,linear-gradient(#fff,#fff) 100% 50%/7px 2px no-repeat;filter:drop-shadow(0 0 2px rgba(0,0,0,.9))';
    document.body.appendChild(ch); var st = document.createElement('style'); st.textContent = 'body.plock #xhair{display:block!important} body.game canvas{cursor:var(--curx)}'; document.head.appendChild(st); })();
  BC.freePointer = function () { if (plOn() && document.exitPointerLock) document.exitPointerLock(); };
  // (with the pointer captured the buttons can't be clicked: each says its key, and a card of the keys shows while it's captured -
  //  H hides or shows the card)
  (function () {
    var KB = [['run', 'Shift'], ['view', 'V'], ['mode', 'F']];   // (v488: Run is on - Shift walks)
    KB.forEach(function (k) { var b = document.getElementById(k[0]); if (b) { b.setAttribute('data-k', k[1]); b.title = (b.title ? b.title + ' ' : '') + '(' + k[1] + ')'; } });
    var st = document.createElement('style');
    st.textContent = '#top button[data-k]::after{content:attr(data-k);margin-left:6px;font:600 10px/1 system-ui,sans-serif;padding:2px 4px;border:1px solid currentColor;border-radius:4px;opacity:.7;vertical-align:1px}' +
      '#keys{position:fixed;left:12px;bottom:12px;z-index:6;pointer-events:none;display:none;background:rgba(10,16,24,.72);color:#e8eef5;border-radius:10px;padding:8px 10px;font:12px/1.55 system-ui,sans-serif;max-width:300px;box-shadow:0 2px 10px rgba(0,0,0,.35)}' +
      '#keys b{display:block;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#7fd6ff;margin-bottom:2px}#keys kbd{display:inline-block;min-width:16px;text-align:center;font:600 11px/1 system-ui,sans-serif;padding:2px 4px;margin-right:3px;border:1px solid #9fb3c8;border-bottom-width:2px;border-radius:4px;background:#1c2733;color:#fff}' +
      '#keys .r{display:flex;gap:10px}#keys .r span{flex:1;white-space:nowrap}#keys i{font-style:normal;color:#9fb3c8;font-size:11px}' +
      'body.plock #keys{display:block} body.plock.nokeys #keys{display:none} body.in-cine #keys{display:none!important} @media (pointer: coarse){#keys{display:none!important}}';
    document.head.appendChild(st);
    var el = document.createElement('div'); el.id = 'keys';
    function r(a, b) { return '<div class="r"><span>' + a + '</span><span>' + (b || '') + '</span></div>'; }
    el.innerHTML = '<b>Keys</b>' +
      r('<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move', '<kbd>Shift</kbd> run') +
      r('<kbd>Space</kbd> jump', '🖱️ look · click attack') +
      r('<kbd>E</kbd> talk / use', '<kbd>Q</kbd> / <kbd>K</kbd> attack') +
      r('<kbd>1</kbd>–<kbd>6</kbd> weapon', '<kbd>Tab</kbd> next weapon') +
      r('<kbd>B</kbd> armoury', '<kbd>J</kbd> journal') +
      r('<kbd>M</kbd> map', '<kbd>C</kbd> coordinates') +
      r('<kbd>V</kbd> 1st / 3rd person', '<kbd>F</kbd> drone') +
      r('<kbd>PgUp</kbd> <kbd>PgDn</kbd> lift', '') +
      r('<kbd>Esc</kbd> free the mouse', '<kbd>H</kbd> hide this') +
      '<i>In the drone: Space or E up, Q down, F to land</i>';
    document.body.appendChild(el);
    try { if (localStorage.getItem('replica.keys') === 'off') document.body.classList.add('nokeys'); } catch (x) {}
    window.addEventListener('keydown', function (e) { if (e.code !== 'KeyH' || e.repeat || /input|textarea|select/i.test((e.target && e.target.tagName) || '')) return;
      var off = document.body.classList.toggle('nokeys'); try { localStorage.setItem('replica.keys', off ? 'off' : 'on'); } catch (x) {} });
  })();
  var stickEl = document.getElementById('stick'), knob = document.getElementById('knob');
  function touchStart(e) {
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      if (t.target.closest && t.target.closest('button')) continue;
      if (t.clientX < innerWidth * 0.45 && stick.id === null) { stick.id = t.identifier; stick.ox = t.clientX; stick.oy = t.clientY; stickEl.style.left = (t.clientX - 60) + 'px'; stickEl.style.top = (t.clientY - 60) + 'px'; stickEl.style.opacity = 1; }
      else if (look.id === null) { look.id = t.identifier; look.x = t.clientX; look.y = t.clientY; }
    }
    e.preventDefault();
  }
  function touchMove(e) {
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      if (t.identifier === stick.id) { var dx = t.clientX - stick.ox, dy = t.clientY - stick.oy, l = Math.hypot(dx, dy), m = Math.min(l, 55) / (l || 1); stick.x = dx * m / 55; stick.y = dy * m / 55; knob.style.transform = 'translate(' + dx * m + 'px,' + dy * m + 'px)'; }
      else if (t.identifier === look.id) { me.yaw -= (t.clientX - look.x) * 0.006; me.pitch = Math.max(-1.45, Math.min(1.45, me.pitch + (t.clientY - look.y) * 0.006)); look.x = t.clientX; look.y = t.clientY; }
    }
    e.preventDefault();
  }
  function touchEnd(e) {
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      if (t.identifier === stick.id) { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; stickEl.style.opacity = 0.35; }
      if (t.identifier === look.id) look.id = null;
    }
  }
  canvas.addEventListener('touchstart', touchStart, { passive: false }); canvas.addEventListener('touchmove', touchMove, { passive: false });
  canvas.addEventListener('touchend', touchEnd); canvas.addEventListener('touchcancel', touchEnd);
  document.addEventListener('touchend', touchEnd); document.addEventListener('touchcancel', touchEnd);   // (a finger lifted off the canvas, over a button)
  function hold(id, v) { var b = document.getElementById(id); function on(e) { vert = v; e.preventDefault(); } function off() { vert = 0; }
    b.addEventListener('touchstart', on, { passive: false }); b.addEventListener('touchend', off); b.addEventListener('mousedown', on); b.addEventListener('mouseup', off); b.addEventListener('mouseleave', off); }
  hold('up', 1); hold('down', -1);
  // ---------- third person: you see yourself - a robot pupil with a school bag - from behind; V (or the 👁 button) for first person.
  //            The camera never passes through a wall: it closes in, and right up close it is your own eyes. The drone is always
  //            a quadcopter, seen from behind (V: its own camera) ----------
  var TP = true; try { TP = localStorage.getItem('replica.view') !== 'first'; } catch (e) {}
  // ---- coordinates on screen, for finding things (C shows or hides it; click it to copy) ----
  //  (v224: off unless asked for - C turns it on, and the choice is remembered on this device)
  var CO = { on: false, el: null, t: 0, txt: '' };
  try { CO.on = localStorage.getItem('replica.coords2') === 'on' || /[?&]coords=1/.test(location.search); } catch (e) {}
  function coordsEl() {
    if (CO.el) return CO.el;
    var d = document.createElement('div'); d.id = 'coords'; d.title = 'Your position (metres; x east, y up, z south). Click to copy. C hides it.';
    d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:max(6px,env(safe-area-inset-top));z-index:6;background:rgba(10,16,26,.72);color:#e8f0f7;font:600 12px ui-monospace,Menlo,Consolas,monospace;padding:4px 9px;border-radius:8px;cursor:copy;white-space:nowrap;pointer-events:auto';
    d.addEventListener('click', function () { try { navigator.clipboard.writeText(CO.txt); d.style.background = 'rgba(30,110,60,.85)'; setTimeout(function () { d.style.background = 'rgba(10,16,26,.72)'; }, 500); } catch (e) {} });
    document.body.appendChild(d); CO.el = d; return d;
  }
  window.addEventListener('keydown', function (e) {
    if (e.code !== 'KeyC' || e.repeat || /input|textarea|select/i.test((e.target && e.target.tagName) || '')) return;
    CO.on = !CO.on; try { localStorage.setItem('replica.coords2', CO.on ? 'on' : 'off'); } catch (x) {}
    if (CO.el) CO.el.style.display = CO.on ? '' : 'none';
  });
  function coordsTick(T) {
    if (!CO.on || T - CO.t < 0.12) return; CO.t = T;
    var el = coordsEl(); el.style.display = '';
    var deg = ((-me.yaw * 180 / Math.PI) % 360 + 360) % 360, dir = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(deg / 45) % 8];
    var lv = me.y < -1.5 ? 'B1' : me.y < 2.4 ? 'L00' : me.y < 8 ? 'L01' : 'roof';
    var rm = BC.roomAt ? BC.roomAt(me.x, me.y, me.z) : null;
    CO.txt = 'x ' + me.x.toFixed(2) + '  y ' + me.y.toFixed(2) + '  z ' + me.z.toFixed(2);
    el.textContent = CO.txt + '   ' + dir + ' ' + Math.round(deg) + '°   ' + lv + (rm && rm.name ? ' · ' + rm.name : '') + (me.fly ? ' · drone' : '');
  }
  var camD = 3.2, camSide = 0, camClear = 0, avShow = true, vw = null, avRy = me.yaw + Math.PI, AV = { body: 'bot', eyes: 'two', pattern: 'uniform', hat: 'none', back: 'pack', trail: 'none', c1: '#1f3a73', c2: '#f5f6fa', c3: '#8e1b2f', iris: '#2e86de', scale: 0.69 };   // (about three quarters of a door's height, like everyone else)
  BC.avatarLook = AV; BC.avatarDefault = JSON.parse(JSON.stringify(AV));   // (v480: the look you start with - js/play.js tells a look you chose from it)
  function setView(tp) { TP = tp; try { localStorage.setItem('replica.view', tp ? 'third' : 'first'); } catch (e) {} var b = document.getElementById('view'); if (b) b.textContent = tp ? '👁 1st person' : '👁 3rd person'; }
  function blocked(x, y, z) {   // is this point inside anything solid (or under the ground)?
    if (y < W.groundAt(x, z) + 0.15) return true;
    var L = nearAll(x, z, 0.25);
    for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.kind === 6 || y < c.y0 - 0.12 || y > c.y1 + 0.12) continue;
      var l = W.cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw + 0.16 && Math.abs(l[1]) <= c.hd + 0.16) return true; }
    return false; }
  var CAMOFF = [[0, 0], [0.22, 0], [-0.22, 0], [0, 0.16], [0, -0.16]];
  // how far back from your head the camera has room to sit (up to 3.2 m). (v449) The solid things along the camera's arm are gathered
  //  once, and the arm is met with each exactly where it would enter it - the same test as blocked(), worked out along the line - with
  //  only the ground still sampled. It used to be up to 200 point tests a frame, each gathering the colliders round it afresh: at the
  //  visitor entrance, where the porch's ramp and floors are dozens of thin strips, that was much of the frame - the lag there.
  var CAMIV = [0, 0];
  function camClip(p0, v, lo, hi) { if (Math.abs(v) < 1e-9) return p0 >= lo && p0 <= hi; var a = (lo - p0) / v, b = (hi - p0) / v; if (a > b) { var t = a; a = b; b = t; }
    if (a > CAMIV[0]) CAMIV[0] = a; if (b < CAMIV[1]) CAMIV[1] = b; return CAMIV[0] <= CAMIV[1]; }
  function camRoom(head, dir) {
    var room = 3.2, sx = -dir[2], sz = dir[0], sl = Math.hypot(sx, sz) || 1; sx /= sl; sz /= sl;
    var reach = 3.6, L = nearAll(head[0] - dir[0] * reach / 2, head[2] - dir[2] * reach / 2, reach / 2 + 0.7), ya = head[1] - Math.max(0, dir[1]) * reach - 0.3, yb = head[1] - Math.min(0, dir[1]) * reach + 0.3, K = [];
    for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.kind === 6 || c.y1 + 0.12 < ya || c.y0 - 0.12 > yb) continue; K.push(c); }
    for (var o = 0; o < CAMOFF.length; o++) { var ax = head[0] + sx * CAMOFF[o][0], ay = head[1] + CAMOFF[o][1], az = head[2] + sz * CAMOFF[o][0];
      for (var k = 0; k < K.length; k++) { var q = K[k], dx = ax - q.cx, dz = az - q.cz; CAMIV[0] = 0.25; CAMIV[1] = room + 0.3;
        if (!camClip(ay, -dir[1], q.y0 - 0.12, q.y1 + 0.12)) continue;
        if (!camClip(dx * q.ca - dz * q.sa, -dir[0] * q.ca + dir[2] * q.sa, -q.hw - 0.16, q.hw + 0.16)) continue;
        if (!camClip(dx * q.sa + dz * q.ca, -dir[0] * q.sa - dir[2] * q.ca, -q.hd - 0.16, q.hd + 0.16)) continue;
        if (CAMIV[0] < room + 0.3) room = Math.min(room, Math.max(0, CAMIV[0] - 0.3)); }
      for (var sd = 0.25; sd < room + 0.3; sd += 0.08) { var px = ax - dir[0] * sd, pz = az - dir[2] * sd; if (ay - dir[1] * sd < W.groundAt(px, pz) + 0.15) { room = Math.min(room, Math.max(0, sd - 0.3)); break; } } }
    return room; }
  BC.camRoom = camRoom;   // (for the checks)
  function camStep(room, dt) {   // in quickly; back out gently, and only once there has been room for a moment
    if (room < camD) { camD += (room - camD) * (1 - Math.exp(-dt / 0.035)); camClear = 0; }
    else { camClear += dt; if (camClear > 0.35) camD += (room - camD) * (1 - Math.exp(-dt / 0.45)); }
    return camD; }
  function setFly(f) { if (f && !me.fly && W) me.y += 1.1;   // (the quadcopter takes off from your hand, a metre up)
    me.fly = f; document.body.classList.toggle('fly', f); modeBtn.textContent = f ? '🚶 Walk' : '🚁 Drone'; if (!f) me.vy = 0; hook('fly', f); }
  BC.setFly = function (f) { setFly(!!f); };   // (v380: the phone's teleport lands you on your feet)
  // ---------- the drone: a quadcopter you fly. It has a body (it bumps into walls and slides along them, and comes in through an open
  //            door), it tilts the way it is going, its rotors spin, and the camera follows it from behind - V for its own camera ----------
  var DR = { tf: 0, tr: 0, vx: 0, vz: 0, spin: 0 };
  function droneHit(x, y, z) {
    if (y < W.groundAt(x, z) + 0.18) return true;
    var L = nearAll(x, z, 0.45), C = W.cols;
    for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.kind === 6 || c.y1 <= y - 0.1 || c.y0 >= y + 0.16) continue;
      var l = C.local(c, x, z), qx = Math.max(-c.hw, Math.min(c.hw, l[0])), qz = Math.max(-c.hd, Math.min(c.hd, l[1]));
      if (Math.hypot(l[0] - qx, l[1] - qz) < 0.3) return true; }
    if (BC.doorsBlock && BC.doorsBlock(x, y, z, 0.3)) return true;
    return false; }
  function droneMove(dx, dy, dz) {
    if (droneHit(me.x, me.y, me.z)) { me.x += dx; me.y += dy; me.z += dz; return; }   // (stuck inside something - free it to fly out)
    var n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.12));
    for (var k = 0; k < n; k++) { var sx = dx / n, sz = dz / n;
      if (!droneHit(me.x + sx, me.y, me.z + sz)) { me.x += sx; me.z += sz; }
      else if (!droneHit(me.x + sx, me.y, me.z)) me.x += sx;   // (sliding along the wall)
      else if (!droneHit(me.x, me.y, me.z + sz)) me.z += sz; }
    if (dy && !droneHit(me.x, me.y + dy, me.z)) me.y += dy; }
  function drawDrone(R, x, y, z, yaw) {
    var MC = R.meshCache; if (!MC.box || !MC.cyl || !MC.sph) return;
    var Wm = BC.M4.trs(x, y, z, yaw, 1, 1, 1, DR.tf, DR.tr), M4 = BC.M4;
    function part(mesh, m, col, em) { R.draw(MC[mesh] || MC.box, M4.mul(Wm, m), col, em || 0, em ? 0 : 9); }
    var DARK = [0.13, 0.15, 0.18], SHELL = [0.9, 0.92, 0.94], ACC = [0.15, 0.85, 0.55];
    part('rbox', M4.trs(0, 0, 0, 0, 0.3, 0.09, 0.38), DARK);
    part('rbox', M4.trs(0, 0.055, 0.01, 0, 0.22, 0.04, 0.28), SHELL);
    part('box', M4.trs(0, 0.077, -0.06, 0, 0.12, 0.006, 0.05), ACC, 0.6);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (e, i) {
      var ax = e[0] * 0.27, az = e[1] * 0.27;
      part('box', M4.trs(ax / 2, 0, az / 2, Math.atan2(ax, az), 0.035, 0.025, 0.4), DARK);
      part('cyl', M4.trs(ax, 0.03, az, 0, 0.055, 0.06, 0.055), [0.3, 0.32, 0.36]);
      var sp = DR.spin * (i % 2 ? 1 : -1) + i;
      part('box', M4.trs(ax, 0.068, az, sp, 0.34, 0.006, 0.028), [0.08, 0.08, 0.09]);
      part('box', M4.trs(ax, 0.068, az, sp + Math.PI / 2, 0.34, 0.006, 0.028), [0.08, 0.08, 0.09]);
      part('cyl', M4.trs(ax, 0.07, az, 0, 0.17, 0.002, 0.17), [0.55, 0.6, 0.66]);   // (the spinning disc of the blades)
      part('box', M4.trs(ax, -0.07, az, 0, 0.02, 0.1, 0.02), DARK);   // legs
    });
    part('sph', M4.trs(0, -0.065, -0.17, 0, 0.07, 0.07, 0.07), [0.05, 0.05, 0.06]);   // the camera gimbal
    part('sph', M4.trs(-0.09, 0.0, -0.195, 0, 0.022, 0.022, 0.022), [0.2, 1, 0.45], 1);   // front lights green
    part('sph', M4.trs(0.09, 0.0, -0.195, 0, 0.022, 0.022, 0.022), [0.2, 1, 0.45], 1);
    part('sph', M4.trs(-0.09, 0.0, 0.195, 0, 0.022, 0.022, 0.022), [1, 0.2, 0.2], 1);    // back lights red
    part('sph', M4.trs(0.09, 0.0, 0.195, 0, 0.022, 0.022, 0.022), [1, 0.2, 0.2], 1);
  }
  modeBtn.addEventListener('click', function () { setFly(!me.fly); });
  // (v488) running is on from the start (and remembered); it is switched in the 📱 phone's Run app - hold Shift to walk instead
  var RUNB = document.getElementById('run'), runSaved = null; try { runSaved = localStorage.getItem('bc.run'); } catch (e) { } RUNB.classList.toggle('on', runSaved !== '0');
  BC.setRun = function (v) { RUNB.classList.toggle('on', !!v); try { localStorage.setItem('bc.run', v ? '1' : '0'); } catch (e) { } };
  BC.running = function () { return RUNB.classList.contains('on'); }; BC.flying = function () { return !!me.fly; };
  RUNB.addEventListener('click', function () { BC.setRun(!BC.running()); });

  // ---------- where am I ----------
  function storeyName(y) { if (y < -2) return 'Level B1'; if (y < 1.9) return 'Level 00'; if (y < 6.2) return 'Level 01'; if (y < 11) return 'Level 02'; return 'Level 03'; }
  function where() {
    // (the room you are in, as js/rooms.js works it out from the drawings' room schedules)
    hud.textContent = (me.fly ? 'Drone · ' + Math.round(me.y + 71.2) + ' m above sea level' : storeyName(me.y)) + (BC.roomNow && !me.fly ? ' · ' + BC.roomNow : '');
  }

  // ---------- loop ----------
  // (v429) a frame that throws an error no longer stops the game dead: the next frame is still asked for, and the error is noted
  var FERR = 0;
  function frame(now) { try { frame0(now); } catch (e) { if (FERR++ < 3 && window.console) console.error('frame', e); if (!BC.__stepping && !BC.stepMode) requestAnimationFrame(frame); } }
  function frame0(now) {
    if (BC.stepMode && !BC.__stepping) return;   // (the film renderer steps the frames itself, one at a time: tools/film/render.py)
    SEE_T = 0;
    if (BC.__noRender) { requestAnimationFrame(frame); return; }   // (the checks switch the world's drawing off while they test the panels)
    // (v266) the frame-rate limit chosen in Settings (js/settings.js): a frame is skipped until its time has come - a steadier picture, a
    //  cooler laptop and a longer battery; none set, every frame the screen asks for is drawn
    var cap = BC.perf.cap; if (cap && !BC.__stepping && !BC.stepMode) { if (now - capT < 1000 / cap - 2.5) { requestAnimationFrame(frame); return; } capT = now - Math.max(0, Math.min(1000 / cap, now - capT - 1000 / cap)); }
    var dt = BC.__stepping ? BC.fixedDt : Math.min(0.05, (now - last) / 1000); last = now; T += dt;
    var frozen = BC.uiBusy && BC.uiBusy(); if (frozen) { keys = {}; stick.x = stick.y = 0; }
    if (plOn() && (frozen || !BC.gameOn)) BC.freePointer();
    var PD = !frozen && BC.pad && BC.pad.on ? BC.pad : null;   // (v418: a game controller's left stick - js/gamepad.js)
    var fx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x + (PD ? PD.mx : 0);
    var fz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - stick.y + (PD ? PD.my : 0);
    var runOn = RUNB.classList.contains('on'), run = ((keys.ShiftLeft || keys.ShiftRight) ? !runOn : runOn) || !!(PD && PD.run);
    BC.moveIn = Math.abs(fx) + Math.abs(fz);   // (v234: js/interact.js - moving gets you up off a seat)
    var sp = me.fly ? (run ? 30 : 12) : (run ? 5.2 : 2.6) * (BC.speedMul || 1) * (BC.speedBoost || 1) * (BC.gameOn ? BC.speedDrag || 1 : 1), sy = Math.sin(me.yaw), cy = Math.cos(me.yaw);
    // forward is -z rotated by yaw
    var mx = (-sy * fz + cy * fx) * sp * dt, mz = (-cy * fz - sy * fx) * sp * dt;
    if (me.fly) {
      var dyv = ((keys.KeyE || keys.Space ? 1 : 0) - (keys.KeyQ ? 1 : 0) + vert) * sp * 0.7 * dt;
      droneMove(mx, Math.min(160 - me.y, dyv), mz);
      // (the tilt: nose down going forward, a bank into a sideways move; the rotors' spin)
      var kv = 1 - Math.exp(-dt / 0.12); DR.vx += (mx / Math.max(dt, 1e-3) - DR.vx) * kv; DR.vz += (mz / Math.max(dt, 1e-3) - DR.vz) * kv;
      var fwd = -DR.vx * Math.sin(me.yaw) - DR.vz * Math.cos(me.yaw), rgt = DR.vx * Math.cos(me.yaw) - DR.vz * Math.sin(me.yaw), lim = 0.38;
      DR.tf += (Math.max(-lim, Math.min(lim, -fwd * 0.045)) - DR.tf) * Math.min(1, dt * 6); DR.tr += (Math.max(-lim, Math.min(lim, -rgt * 0.045)) - DR.tr) * Math.min(1, dt * 6);
      DR.spin += dt * 55;
    } else {
      var nsub = BC.sitLock ? 0 : Math.max(1, Math.ceil(Math.hypot(mx, mz) / 0.1));   // (seated: held where you sit)
      for (var s = 0; s < nsub; s++) { var ox = me.x, oz = me.z; me.x += mx / nsub; me.z += mz / nsub; pushOut(me);
        // (no wading into the river or the lough: a step that would take you deeper into the water, off any jetty, deck or wall, is
        //  not taken - slide along the bank instead)
        if (wetStep(ox, oz)) { var tx = me.x, tz = me.z; me.x = ox + (tx - ox); me.z = oz; if (wetStep(ox, oz)) { me.x = ox; me.z = oz + (tz - oz); if (wetStep(ox, oz)) { me.x = ox; me.z = oz; } } }
        var g = floorUnder(me.x, me.z, me.y, RAD); if (g > me.y && g <= me.y + STEP2) me.y = g; }
      var gnd = floorUnder(me.x, me.z, me.y, RAD);
      // (v260) walking down off a seam or along a ramp, the feet keep to the floor: a drop of up to 8 cm while standing is taken at once,
      //  not fallen from a standstill - each little fall had jolted the view as you walked down a slope (the view still eases it)
      if (me.onGround && me.vy <= 0 && me.y > gnd && me.y - gnd <= 0.08) me.y = gnd;
      if ((keys.Space || BC.jumpReq) && me.onGround) { me.vy = BC.jumpV || 4.2; me.onGround = false; } BC.jumpReq = false;
      me.vy -= 9.8 * dt; me.y += me.vy * dt;
      if (me.y <= gnd) { me.y = gnd; me.vy = 0; me.onGround = true; } else me.onGround = me.y - gnd < 0.05;
      if (me.y < -40) { me.x = -7; me.y = 1.95; me.z = 12; me.vy = 0; }
      me.speed = Math.hypot(mx, mz) / Math.max(dt, 1e-3);
    }
    // what you see follows where you are a touch smoothly: the little sideways knocks of sliding along a wall (the plans' wall faces
    // step by a few centimetres) and the lift of each stair tread are eased out over a few hundredths of a second, so walls and
    // floors glide past instead of juddering. (A jump of more than 2 m - a teleport - is taken at once.)
    if (!vw || me.fly || Math.hypot(me.x - vw[0], me.y - vw[1], me.z - vw[2]) > 2) vw = [me.x, me.y, me.z];
    else { var kh = 1 - Math.exp(-dt / 0.045), kv = 1 - Math.exp(-dt / (me.y > vw[1] ? 0.085 : 0.03));
      vw[0] += (me.x - vw[0]) * kh; vw[2] += (me.z - vw[2]) * kh; vw[1] += (me.y - vw[1]) * kv; }
    me.view = vw;
    var eye = [vw[0], vw[1] + (me.fly ? 0 : EYE - (BC.sitDrop || 0)), vw[2]], cp = Math.cos(me.pitch);
    var dir = [-Math.sin(me.yaw) * cp, -Math.sin(me.pitch), -Math.cos(me.yaw) * cp];
    var third = TP && !me.fly, droneSeen = false;
    if (me.fly && TP) {   // (the drone from behind and a little above, the camera closing in where a wall is in the way)
      var dh = [vw[0], vw[1] + 0.35, vw[2]], droom = camRoom(dh, dir); camStep(Math.min(droom, 3.2), dt);
      eye = [dh[0] - dir[0] * camD, dh[1] - dir[1] * camD, dh[2] - dir[2] * camD]; droneSeen = camD > 0.7;
    }
    if (third) {
      // the avatar turns to face the way you are going
      // (v481: attacking, you turn to face the aim - quickly - and keep facing it while you fire, walking or not)
      var AY = BC.Combat && BC.Combat.aimYaw ? BC.Combat.aimYaw() : null;
      if (AY !== null) { var dr0 = Math.atan2(Math.sin(AY - avRy), Math.cos(AY - avRy)); avRy += dr0 * Math.min(1, dt * 22); }
      else if (me.speed > 0.2) { var want = Math.atan2(mx, mz), dr = Math.atan2(Math.sin(want - avRy), Math.cos(want - avRy)); avRy += dr * Math.min(1, dt * 10); }
      // how far back the camera can sit: a little bundle of sight lines (centre, left, right, up, down) back from your head, so
      // that grazing a door frame or a corner does not flick it in and out; it comes in quickly (a few hundredths of a second)
      // and only goes back out once there has been room for a moment, gently
      var head = [vw[0], vw[1] + 1.45, vw[2]], room = camRoom(head, dir);
      camStep(room, dt);
      // right up close the view slides smoothly into your own eyes (no jump between the two), and the avatar is left out
      var kb = Math.max(0, Math.min(1, (camD - 0.35) / 0.65)); kb = kb * kb * (3 - 2 * kb);
      // (v481) with a weapon out, the camera moves over your right shoulder - the weapon in view, the middle of the screen clear to aim at
      var armed = BC.gameOn && BC.Combat && BC.Combat.showing && BC.Combat.showing() && !(BC.Combat.away && BC.Combat.away()); camSide += ((armed ? 0.36 : 0) - camSide) * Math.min(1, dt * 4);
      var csk = camSide * Math.min(1, camD / 1.6), tp3 = [head[0] - dir[0] * camD + Math.cos(me.yaw) * csk, head[1] - dir[1] * camD, head[2] - dir[2] * camD - Math.sin(me.yaw) * csk];
      eye = [eye[0] + (tp3[0] - eye[0]) * kb, eye[1] + (tp3[1] - eye[1]) * kb, eye[2] + (tp3[2] - eye[2]) * kb];
      avShow = avShow ? camD > 0.55 : camD > 0.75;
      third = avShow;
    }
    // (v480) at the Wardrobe Mirror the camera is the mirror's view of you - in front, looking back - and you face it (js/play.js)
    var MC = BC.mirrorCam ? BC.mirrorCam(vw, dt) : null;
    if (MC) { eye = MC.eye; third = true; avRy = MC.ry; }
    me.third = third;
    var tgt = MC ? MC.target : [eye[0] + dir[0], eye[1] + dir[1], eye[2] + dir[2]];
    // (v326: a screen held upright - a tablet or phone in portrait - keeps the view nearly as wide as it is in landscape, taller instead:
    //  at the same height of view the sides were cut to a slot, and in third person the robot filled the screen)
    var fv0 = window.__fov || 1.15, cva = R.canvas && R.canvas.height ? R.canvas.width / R.canvas.height : 1.6;
    var cam = { eye: eye, target: tgt, fov: MC && MC.fov ? MC.fov : cva >= 1 ? fv0 : Math.min(1.65, Math.max(fv0, 2 * Math.atan(Math.tan(fv0 / 2) * 0.92 / cva))) };
    if (BC.replica) BC.replica.cam = cam;
    coordsTick(T);
    hook('update', me, dt, T);
    if (BC.__physOnly && BC.__stepping) return;   // (the checks' walk tests: movement and collisions only, nothing drawn)
    farTick(dt);
    // the shadow map is redrawn only when you have moved a few metres from where it was last drawn, or four times a second (for
    // anything moving about): the sun stands still, so the rest of the time last frame's map is as good
    // (now drawn every frame: it costs little since only what lies inside the light's box is drawn, and every frame costing the same
    //  is what keeps movement smooth - a heavy frame four times a second was a judder, and moving things' shadows stepped behind them)
    shAge += dt;
    if (R.shadowsOn) {
      var shR = me.fly ? 90 : (TOUCHA ? 34 : 45) * Math.min(1.5, BC.farMul || 1);   // (v234: shadows reach further with the draw distance; v325: on a phone or tablet, 34 m - the shadow map's draw was a fifth of the frame)
      R.shLow = TOUCHA ? [me.x, me.z, shR + 14] : null; if (W.props) W.props.lowCast = true; if (W.propsFine) W.propsFine.lowCast = true;   // (v325: on a phone or tablet the grounds' dressing casts into the shadow map only from round about you)
      if (R.beginShadow(me.x, me.y, me.z, shR, T)) { R.draw(W.mesh, IDM); R.draw(W.meshFine, IDM); R.draw(W.props, IDM); R.draw(W.propsFine, IDM); W.forest.draw(eye, true, shR); hook('shadow', R); R.endShadow(); }
      shAt = [me.x, me.y, me.z, me.fly]; shAge = 0; }
    // (indoors - under a ceiling - the cool outdoor shade of the painted look is eased off, so rooms stay warm and their colours true)
    if (R.styleCool == null) R.styleCool = R.env.cool || 0;
    var inDoors = W.inFoot && W.inFoot(me.x, me.z) && me.y < 8.2 && R.styleCool > 0;
    R.env.cool += ((inDoors ? R.styleCool * 0.2 : R.styleCool) - R.env.cool) * Math.min(1, dt * 3);
    R.begin(cam, T);
    // (nearest-covering things first - the buildings and their fittings - so the ground and the trees behind them are mostly
    //  turned away by the depth test before any of their shading is worked out)
    // (v235: what is fixed onto the building - furniture, signs and panels, then their lettering and the small details - drawn with a
    //  slight depth bias, a step nearer than the surface it is fixed to: a sign a few millimetres off a wall, its letters a few
    //  millimetres off the sign, no longer flicker with the wall behind them when seen from down a corridor)
    // (v375) object culling: out in the open, the rooms' furniture and fittings beyond a short way are hidden by the walls; indoors, the
    //  other storeys' are hidden by the floors (js/engine.js occHid) - not drawn at all
    var inB = W.inFoot && W.inFoot(me.x, me.z) && !(me.fly && eye[1] > me.y + 3 && eye[1] > 14);
    R.occ = /[?&]occ=0/.test(location.search) ? null : { out: !inB, fy: me.y, rOut: TOUCHA ? 28 : 36, rFl: 9 }; R.occN = 0;
    var gl0 = R.gl; R.draw(W.mesh, IDM); R.draw(W.meshFine, IDM);
    gl0.enable(gl0.POLYGON_OFFSET_FILL); gl0.polygonOffset(-0.6, -2); R.draw(W.props, IDM); gl0.polygonOffset(-1, -4); R.draw(W.propsFine, IDM);
    if (!me.fly || me.y < 30 || window.__allD) { gl0.polygonOffset(-0.6, -2); R.draw(W.furn, IDM); gl0.polygonOffset(-1, -4); R.draw(W.furnFine, IDM); }
    gl0.polygonOffset(0, 0); gl0.disable(gl0.POLYGON_OFFSET_FILL);
    R.draw(W.ground, IDM); R.draw(W.far, IDM);
    // blades of grass round you on the lawns and meadows (not up in the air, not indoors), the heights under them re-laid every 14 m
    if (FSON && R.farShadows && W.grassMask) R.farShadows([me.x, me.y, me.z], W);   // (v363: the far shadows on the ground, redrawn now and then)
    if (GF !== false && W.grassMask && R.setupGrass) { var gy0 = W.groundAt(me.x, me.z);
      if (me.y - gy0 < 18 && !(W.inFoot && W.inFoot(me.x, me.z) && me.y < gy0 + 6)) { grassTick(me.x, me.z);
        if (GF) R.drawGrass([me.x, gy0, me.z], grassR(), 1, GNEAR ? (GTOUCH ? 3.5 : 6) : 0, GTOUCH ? 0.55 : 1, grassR() * (GNEAR ? (GTOUCH ? 1.5 : 2.2) : 1)); } } if (GF && GP && !GP.done && !GJ && gridWork(GP, 3)) GP.done = true; W.forest.draw(eye, false); if (BC.drawDoors) BC.drawDoors(R, W.doors, me, dt, third ? eye : null); if (BC.drawScreen) BC.drawScreen(R, T);
    if (droneSeen) drawDrone(R, vw[0], vw[1], vw[2], me.yaw);
    // (in the game the right arm holds the current weapon - posed by js/combat.js - and the weapon is drawn in that hand, in its frame)
    AV.scale = 0.69; me.handW = null; me.handMW = null; me.ry = avRy;
    if (third && BC.Char && R.meshCache.sph) { var avP = { t: T, walk: Math.min(1.3, (me.speed || 0) / 2.6), seed: 1, air: me.onGround ? 0 : 1 };
      if (BC.gameOn && !me.fly && BC.Combat && BC.Combat.holdPose && BC.Combat.showing && BC.Combat.showing()) { avP.hold = BC.Combat.holdPose(); var oa = BC.Combat.offArm ? BC.Combat.offArm() : null; if (oa) avP.arms = [null, oa]; }   // (v481: a big gun in both hands)
      else if (BC.gameOn && !me.fly && BC.Pastimes && BC.Pastimes.holdPose) { var php = BC.Pastimes.holdPose(); if (php) avP.hold = php; }   // (v483: a fishing rod, the metal detector, a piece of litter - js/pastimes.js)
      if (BC.sitLock) { avP.sit = true; avP.seat = 0.46; avP.walk = 0; avP.air = 0; }   // (v249: sat down - on the chair, not sunk into it)
      BC.Char.draw(R, AV, avP, vw[0], vw[1], vw[2], avRy); if (avP.hold) { me.handW = avP.handW; me.handMW = avP.handMW; } }
    hook('draw', R, cam, T);
    // (v257: the glass a hair nearer than it is - glass laid flush on a wall's face, or in a stairwell's screen on a wall, had flickered with it)
    R.alpha(true); gl0.enable(gl0.POLYGON_OFFSET_FILL); gl0.polygonOffset(-0.5, -1); R.draw(W.glass, IDM, [1, 1, 1, 0.32]); gl0.polygonOffset(0, 0); gl0.disable(gl0.POLYGON_OFFSET_FILL); hook('alpha', R, cam, T);
    if (third && R.meshCache.disc) R.draw(R.meshCache.disc, BC.M4.trs(vw[0], floorUnder(vw[0], vw[2], me.y + 0.1, 0.1) + 0.03, vw[2], 0, 0.75, 0.01, 0.75), [0, 0, 0, 0.3]);   // (a soft shadow under you)
    R.alpha(false);
    R.finish();
    // keep it smooth: when frames run slow for a second the picture drops to fewer pixels (and smaller shadows), and comes back
    // up when there is time to spare. (dt is capped at 50 ms, so the raw clock is used here)
    var raw = (now - pnow) / 1000; pnow = now; if (raw > 0 && raw < 1.5) { ftA += (raw - ftA) * 0.05; deviceCheck(raw); fpsGuard(raw); }   // (v253: up to 1.5 s - a machine managing two frames a second is slow, not paused; a hidden tab pauses for longer)
    perfT += dt;
    // (it settles: it steps down after two slow checks running, and back up only after five quick ones - and after stepping down
    // twice it stays put - so the picture does not keep changing sharpness, which reads as a judder)
    if (perfT > 1.2 && !BC.stepMode) { perfT = 0;
      var tS = BC.perf.cap ? Math.max(1 / 40, 1.22 / BC.perf.cap) : 1 / 40, tF = BC.perf.cap ? Math.max(1 / 57, 1.08 / BC.perf.cap) : 1 / 57;   // (with a limit, slow is judged against the limit)
      if (ftA > tS) { slowN++; fastN = 0; } else if (ftA < tF) { fastN++; slowN = 0; } else { slowN = fastN = 0; }
      if (BC.perf.quality !== 'auto') slowN = fastN = 0;   // (a picture quality chosen in Settings stays as chosen)
      if (slowN >= 2 && DK > 0.52) { slowN = 0; }   // (v253: first the draw distance comes in - farTick, frame by frame - and only once it is all the way in does the picture give)
      else if (slowN >= 2 && R.pcf !== 0) { slowN = 0; R.pcf = 0; }   // (then the shadows' softening drops to four taps - unseen at a glance)
      else if (slowN >= 2 && R.shadowSize > 1024) { slowN = 0; R.setShadowSize(1024); }   // (v267: the shadow map goes before the picture's sharpness)
      else if (slowN >= 2 && R.maxPix > Math.max(0.6e6, PIX0 * 0.55)) { slowN = 0; downs++; R.maxPix = Math.max(0.6e6, PIX0 * 0.55, R.maxPix * 0.8); }   // (and it never drops below about three quarters of the screen's sharpness: lower read as blocky)
      else if (fastN >= 5 && downs < 2 && R.maxPix < PIX0) { fastN = 0; R.maxPix = Math.min(PIX0, R.maxPix * 1.15); } }
    if ((T * 4 | 0) !== ((T - dt) * 4 | 0) && !BC.gameOn) where();
    window.__state = { x: me.x, y: me.y, z: me.z, yaw: me.yaw, fly: me.fly, t: T, cd: camD, eye: eye, third: third };
    if (!BC.__stepping) requestAnimationFrame(frame);
  }
  // (one frame, now, dt seconds on from the last - for the film renderer; BC.stepMode stops the browser's own frames meanwhile)
  BC.step = function (dt) { BC.__stepping = true; BC.fixedDt = dt; try { frame(last + dt * 1000); } finally { BC.__stepping = false; } };
  BC.stepOff = function () { BC.stepMode = false; requestAnimationFrame(frame); };
  var GF = null;   // (the grass field: null until first laid, false where it cannot be drawn)
  // (v234) the draw distance: how far the grass, the furniture and fittings, the small details, the shrubs' leaves and the trees'
  //  finer versions reach. Near / Standard / Far / Max from the game's menu (kept); unchosen, Far on a capable screen and Standard on
  //  a small one - and if the frame rate can't keep up, it steps itself down before the picture does.
  // (v237: the v234 distances were far too much for a school laptop - furniture drawn 200 m off through every wall, the grass out
  //  to 48 m, and Far chosen by itself on any full-HD screen: everything judders. Now each setting has its own measured distances,
  //  close to v233's for the furniture and fine detail (which is almost all indoors, behind walls), with the grass - which was the
  //  point of v234 - still reaching well beyond the old 14 m. Standard unless you choose; when frames run slow it steps down to Near
  //  before the picture loses sharpness)
  var FARS = { near: 0.8, standard: 1, far: 1.25, max: 1.6 }, AUTOFAR = null;
  var FARD = { near: { ff: 28, f: 55, mf: 90, pf: 70, p: 200, g: 16 }, standard: { ff: 35, f: 75, mf: 120, pf: 90, p: 260, g: 24 },
    far: { ff: 45, f: 100, mf: 160, pf: 120, p: 340, g: 34 }, max: { ff: 60, f: 130, mf: 200, pf: 150, p: 440, g: 46 } };
  function farChosen() { try { var k = localStorage.getItem('bc.far'); return FARS[k] ? k : null; } catch (e) { return null; } }
  // (v253) and dynamic: the details' distances (furniture, fittings, signs, the fine detail, the grass, the shrubs' and trees'
  //  finer versions, how far people are drawn) breathe with the frame rate, every frame, instead of one step down to Near for good.
  //  Frames running slow (over 1/44 s, smoothed) draw them in quickly, 40% a second; time to spare (under 1/56 s) lets them back
  //  out gently, 6% a second, after 4 s of calm - so a busy view does not see-saw. On Auto they range from half of Standard up
  //  to 1.3 times it (between Far and Max) on a machine with time to spare; a chosen setting is their ceiling, and the floor is
  //  half of it. Only once they are all the way in does the picture lose shadow softness, then sharpness. Zoomed in (a narrower
  //  view) they reach further, since what is far looks bigger; moving fast (driving, flying low) the finest of them come in a
  //  little. And they dissolve over their last stretch (js/engine.js), so the moving edge is never seen to pop
  // (v317) the first seconds after the school is built - shaders compiling, everything uploading for the first time - are slow for
  //  reasons that pass: they no longer pull the detail in (the trees used to come up in their coarse versions and take the best part
  //  of a minute to fill back out). And below the usual distance it comes back out briskly - 25% a second after a second and a half of
  //  calm - and only above it at the gentle 6%
  var DK = 1, DKH = 0, KSP = 1, DKT = 0, FT0 = 0, TOUCHA = !!(window.matchMedia && window.matchMedia('(hover: none)').matches);
  function farTick(dt) {
    var D = BC.farD; if (!W || !D) return; if (!FT0) FT0 = performance.now();
    var film = BC.stepMode || BC.cineQ, kMax = farChosen() ? 1 : 1.3, kMin = 0.5, warm = performance.now() - FT0 < 9000 || (BC.uiBusy && BC.uiBusy() && performance.now() - FT0 < 30000);
    if (film) DK = 1;
    else if (!warm && ftA > (BC.perf.cap ? Math.max(1 / 44, 1.15 / BC.perf.cap) : 1 / 44)) { DK = Math.max(kMin, DK * (1 - 0.4 * dt)); DKH = DK < 1 ? 1.5 : 4; }
    else if (ftA < (BC.perf.cap ? Math.max(1 / 56, 1.06 / BC.perf.cap) : 1 / 56) || (DK < 1 && ftA < (BC.perf.cap ? Math.max(1 / 48, 1.1 / BC.perf.cap) : 1 / 48))) { if (DKH > 0) DKH -= dt; else DK = Math.min(kMax, DK * (1 + (DK < 1 ? 0.25 : 0.06) * dt)); }
    if (DK > kMax) DK = kMax;
    var sp = me.speed || 0, ks = film || sp < 5 ? 1 : Math.max(0.7, 1 - (sp - 5) * 0.025); KSP += (ks - KSP) * Math.min(1, dt * 1.5);
    var kz = Math.max(0.8, Math.min(2.5, 1.15 / (window.__fov || 1.15))), K = DK * kz, KF = K * KSP;
    // (v325: on a phone or tablet out in the grounds the rooms' furniture is only ever seen through a window close by: it is drawn to
    //  30 m there, not 75 - outside Portora House it had been three and a half million corners a frame, all behind walls)
    var KO = TOUCHA && !(W.inFoot && W.inFoot(me.x, me.z) && me.y < 12) ? Math.min(1, 30 / Math.max(1, D.f * K)) : 1;
    if (W.furnFine) W.furnFine.maxD = D.ff * KF * Math.max(KO, 0.7); if (W.furn) W.furn.maxD = D.f * K * KO; BC.__furnD = D.f * K * KO;   /* (v333: the models' furniture goes as far - js/props.js) */ if (W.propsFine) W.propsFine.maxD = D.pf * KF;
    if (W.meshFine) W.meshFine.maxD = D.mf * KF; if (W.props) W.props.maxD = D.p * K;
    BC.farDyn = DK; BC.farK = K;
    var tm = (BC.farMul || 1) * (TOUCHA ? Math.max(0.6, K) : Math.max(0.8, K)); if (W.forest && W.forest.setFar && Math.abs(tm - DKT) > 0.04 * DKT) { DKT = tm; W.forest.setFar(tm); } }
  function farKey() { return farChosen() || AUTOFAR || 'standard'; }
  function applyFar() { var k = farKey(), m = FARS[k], D = FARD[k]; BC.farMul = m; BC.farD = D; if (!W) return;
    if (W.furnFine) W.furnFine.maxD = D.ff; if (W.furn) W.furn.maxD = D.f; if (W.propsFine) W.propsFine.maxD = D.pf; if (W.meshFine) W.meshFine.maxD = D.mf; if (W.props) W.props.maxD = D.p;
    if (W.forest && W.forest.setFar) W.forest.setFar(m); }
  BC.farKey = function () { return farChosen() || 'auto'; };   // (the menu's choice: Auto unless one is set)
  BC.setFar = function (k) { if (k === 'auto') { try { localStorage.removeItem('bc.far'); } catch (e) { } }
    else { if (!FARS[k]) return; try { localStorage.setItem('bc.far', k); } catch (e) { } }
    AUTOFAR = BC.perf.quality === 'auto' && BC.device && TIERP[BC.device.tier] ? TIERP[BC.device.tier][4] : null; applyFar(); DK = Math.min(DK, farChosen() ? 1 : 1.3); DKT = 0; };   // (v424: Auto's draw distance is the device's)
  // (v237) can the camera see this person? The people - pupils, staff, bots - were most of a frame's draws: every one within 60 m
  //  drawn, behind however many walls, each in thirty pieces. Now a line from the eye to their chest is checked against the walls
  //  (and the floors between storeys), a few people a frame, the answer kept for a third of a second: people out of sight are
  //  not drawn. Near by (5 m) everyone is drawn, so nobody pops in at a doorway.
  var SEE_T = 0;
  BC.seeChar = function (o, e) {
    if (!W || !W.cols || !e) return true; var dx = o.x - e[0], dz = o.z - e[2], d = Math.hypot(dx, dz); if (d < 5) return true;
    var now = T; if (o.__seeT !== undefined && now - o.__seeT < 0.33 + (o.seed || 0) % 0.1) return o.__see;
    if (SEE_T > 14) return o.__see !== undefined ? o.__see : true;   // (no more than fourteen new looks a frame)
    SEE_T++; o.__seeT = now;
    var ty = o.y + 1.2, ey = e[1], n = Math.ceil(d / 0.35), C = W.cols, see = true;
    for (var i = 1; i < n && see; i++) { var u = i / n, x = e[0] + dx * u, z = e[2] + dz * u, y = ey + (ty - ey) * u, L = C.near(x, z);
      for (var k = 0; k < L.length; k++) { var c = L[k]; if (c.dead || c.off) continue;
        if (c.kind === 1) { if (c.y0 > y || c.y1 < y) continue; }
        else if (c.kind === 3 || c.kind === 4) { if (!((ey < c.y0 && y > c.y1) || (ey > c.y1 && y < c.y0) || (y > c.y0 && y < c.y1))) continue; }
        else continue;
        var lx = (x - c.cx) * c.ca - (z - c.cz) * c.sa, lz = (x - c.cx) * c.sa + (z - c.cz) * c.ca; if (Math.abs(lx) <= c.hw && Math.abs(lz) <= c.hd) { see = false; break; } } }
    o.__see = see; return see; };
  var GTOUCH = !!(window.matchMedia && window.matchMedia('(hover: none)').matches); var FSON = !/[?&]fs=0/.test(location.search); var GNEAR = !/[?&]gn=0/.test(location.search);   // (v336: the grass's near layer smaller and thinner on a phone)
  function grassR() { var D = BC.farD || FARD.standard, g = D.g * Math.max(0.6, Math.min(1.15, DK)); return BC.cineQ ? 30 : (R.maxPix < 0.6e6 ? Math.min(g, 18) : g); }   // (v253: the grass's reach breathes with the rest)
  var GC = 0.6;   // (v234: the heights under the blades every 0.6 m - a field 154 m across, so the grass can reach 50 m and more)
  function grassLay(x, z) { var N = 256, cell = GC, x0 = Math.round((x - N * cell / 2) / 3) * 3, z0 = Math.round((z - N * cell / 2) / 3) * 3, d = new Uint8Array(N * N * 4);
    for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) { var h = W.groundAt(x0 + i * cell, z0 + j * cell), v = Math.max(0, Math.min(65535, Math.round((h + 64) / 128 * 65535))), k = (j * N + i) * 4; d[k] = v >> 8; d[k + 1] = v & 255; d[k + 3] = 255; }
    if (!GF) { if (!R.setupGrass(d, W.grassMask.data, W.grassMask.res, W.grassMask.box)) { GF = false; return; } GF = {}; }
    R.grassHeights(d, x0, z0, cell); GF.cx = x0 + N * cell / 2; GF.cz = z0 + N * cell / 2; GF.d = d; GF.x0 = x0; GF.z0 = z0; }
  // (the next field of heights is worked out a few rows a frame, ahead of you, while the last one is still drawn: it is 77 m across
  //  and the blades reach 14 m round you, so it serves until you are 24 m from its middle. Out on the roads beyond the survey a whole
  //  field at once took up to a fifth of a second - a hitch every 14 m, every second and a half at driving speed in the film)
  var GJ = null, GP = null, GN = 256;
  function gridJob(cx, cz) { var x0 = Math.round((cx - GN * GC / 2) / 3) * 3, z0 = Math.round((cz - GN * GC / 2) / 3) * 3;
    return { x0: x0, z0: z0, cx: x0 + GN * GC / 2, cz: z0 + GN * GC / 2, d: new Uint8Array(GN * GN * 4), j: 0, src: GF && GF.d ? { d: GF.d, x0: GF.x0, z0: GF.z0 } : null }; }
  function gridWork(J, ms) {   // (rows until the time is up; where the last field already has the height - its cells fall on the same 0.3 m lattice - it is copied)
    var t0 = performance.now(), S = J.src, oi = S ? Math.round((J.x0 - S.x0) / GC) : 0, oj = S ? Math.round((J.z0 - S.z0) / GC) : 0;
    while (J.j < GN) { var j = J.j++, sj = j + oj, rowOK = S && sj >= 0 && sj < GN;
      for (var i = 0; i < GN; i++) { var k = (j * GN + i) * 4, si = i + oi;
        if (rowOK && si >= 0 && si < GN) { var q = (sj * GN + si) * 4; J.d[k] = S.d[q]; J.d[k + 1] = S.d[q + 1]; J.d[k + 3] = 255; continue; }
        var h = W.groundAt(J.x0 + i * GC, J.z0 + j * GC), v = Math.max(0, Math.min(65535, Math.round((h + 64) / 128 * 65535))); J.d[k] = v >> 8; J.d[k + 1] = v & 255; J.d[k + 3] = 255; }
      if (performance.now() - t0 > ms) break; }
    return J.j >= GN; }
  function gridUse(J) { R.grassHeights(J.d, J.x0, J.z0, GC); GF.cx = J.cx; GF.cz = J.cz; GF.d = J.d; GF.x0 = J.x0; GF.z0 = J.z0; }
  function grassTick(x, z) {
    var dd = GF ? Math.hypot(x - GF.cx, z - GF.cz) : 1e9;
    var lim = Math.max(22, GN * GC / 2 - grassR() - 6);   // (v237: the field is 154 m across - it serves until the blades' reach nears its edge)
    if (!GF || dd > lim) { GJ = null;
      if (GF && GP && GP.done && Math.hypot(x - GP.cx, z - GP.cz) < 12) { gridUse(GP); GP = null; return; }   // (one made ready beforehand - the film's next shot)
      grassLay(x, z); return; }
    if (!GJ && dd > 12) GJ = gridJob(x + (x - GF.cx) * 1.6, z + (z - GF.cz) * 1.6);   // (centred ahead, the way you are going)
    if (GJ && gridWork(GJ, BC.stepMode ? 1000 : dd > lim * 0.7 ? 6 : 2)) { gridUse(GJ); GJ = null; }
  }
  // (a field made ready, a few rows a frame, for somewhere you are about to be - the film's next shot: js/cine.js)
  BC.grassAhead = function (x, z) { if (GF === false) return; if (GP && Math.hypot(GP.cx - x, GP.cz - z) < 6) return; if (GF && Math.hypot(GF.cx - x, GF.cz - z) < 10) { GP = null; return; } GP = gridJob(x, z); };
  var IDM = BC.M4.ident(); IDM._n3 = BC.M4.normal3(IDM);   // (one identity for every static mesh: no new matrices each frame)
  var shAt = null, shAge = 0, pnow = performance.now(), ftA = 1 / 60, perfT = 0, PIX0 = 2100000, slowN = 0, fastN = 0, downs = 0, capT = 0;
  // (v266) Settings (js/settings.js): a frame-rate limit (0: none) and a picture quality - Auto (the picture breathes with the frame
  //  rate, as before) or a fixed Low / Medium / High / Ultra: pixels drawn, shadow map and shadow softness
  BC.perf = { cap: 0, quality: 'auto', fps: function () { return 1 / Math.max(1e-3, ftA); }, px: function () { return R ? [R.canvas.width, R.canvas.height] : [0, 0]; } };
  BC.setCap = function (n) { BC.perf.cap = n > 0 ? n : 0; capT = 0; };
  // (v267: budgets in the screen's own pixels - on a phone the CSS size is a third of them, and the picture had been drawn at that
  //  and stretched: blocky. Low/Medium/High/Ultra: [most pixels, shadow map, soft shadows, pixel density at most])
  function devPix(dm) { var d = Math.min(devicePixelRatio || 1, dm); return (screen.width || 1920) * (screen.height || 1080) * d * d; }
  // (v424) the level of detail for the device the game is opened on. What the browser tells of its graphics chip (its name, where the
  //  browser gives it), its memory, its processor's cores, its screen and whether it is a phone or a tablet picks Low, Medium, High or
  //  Ultra for 'Auto': the most pixels drawn, the shadows and the draw distance (the picture still breathes with the frame rate within
  //  it). Then the first half minute's frame rate checks the guess: a device that can't keep up goes one step down (and one that has
  //  plenty to spare, on a computer, one step up) - once a visit, remembered for this device (localStorage 'bc.dev')
  var TIERS = ['low', 'medium', 'high', 'ultra'], TIERP = { low: [0.7e6, 1024, 0, 1.25, 'near'], medium: [1.3e6, 2048, 1, 1.5, 'standard'], high: [2.1e6, 2048, 1, 2, 'standard'], ultra: [3.4e6, 4096, 1, 2, 'far'] };
  BC.device = { tier: 'medium', gpu: '', why: [] };
  function deviceTier() {
    var gl = R.gl, gpu = '', why = []; try { var ex = gl.getExtension('WEBGL_debug_renderer_info'); gpu = String((ex && gl.getParameter(ex.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || ''); } catch (e) { }
    var g = gpu.toLowerCase(), mem = navigator.deviceMemory || 0, cores = navigator.hardwareConcurrency || 0, mt = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048, sc = 2, m;
    if (/swiftshader|llvmpipe|softpipe|software|microsoft basic render/.test(g)) { sc = 0; why.push('no graphics chip in use'); }
    else if (/rtx|radeon rx [67]\d{3}|apple m\d (pro|max|ultra)/.test(g)) { sc = 4; why.push('a powerful graphics card'); }
    else if (/geforce|quadro|radeon rx|radeon pro|radeon r9|apple m\d/.test(g)) { sc = 3; why.push('a graphics card'); }
    else if (/iris\(r\) xe|iris xe|arc\(tm\)|intel\(r\) arc/.test(g)) { sc = 3; why.push('newer Intel graphics'); }
    else if (/intel.*hd graphics [2-5]\d{2,3}\b|intel.*hd graphics( family)?$/.test(g)) { sc = 1; why.push('older Intel graphics'); }
    else if ((m = /adreno[^0-9]*(\d{3})/.exec(g))) { var an = +m[1]; sc = an >= 730 ? 3 : an >= 640 ? 2 : 1; why.push('a phone graphics chip'); }
    else if (/mali-g(7\d|6[1-9]|7\d\d)|immortalis/.test(g)) { sc = 2; why.push('a phone graphics chip'); }
    else if (/mali|powervr|videocore|tegra [2-4]/.test(g)) { sc = 1; why.push('an older phone graphics chip'); }
    else if (/apple gpu/.test(g)) { sc = TOUCHA ? 2 : 3; why.push('Apple graphics'); }
    if (mem && mem <= 2) { sc = Math.min(sc, 1); why.push(mem + ' GB of memory'); } else if (mem && mem <= 4 && sc > 2) { sc = 2; why.push(mem + ' GB of memory'); }
    if (cores && cores <= 2) { sc = Math.min(sc, 1); why.push(cores + ' processor cores'); }
    if (mt < 4096) { sc = Math.min(sc, 1); why.push('small textures only'); }
    if (TOUCHA) { sc = Math.min(sc, 2); why.push('a phone or tablet'); }
    var t = TIERS[Math.max(0, sc - 1)], key = gpu + '|' + (screen.width || 0) + 'x' + (screen.height || 0), saved = null;
    try { saved = JSON.parse(localStorage.getItem('bc.dev') || 'null'); } catch (e) { saved = null; }
    var first = !saved || saved.key !== key; if (!first && TIERP[saved.tier]) t = TIERS.indexOf(saved.tier) > TIERS.indexOf(t) ? t : saved.tier;   // (v429: a step it climbed before isn't kept - only ever the guess or below)
    var qt = /[?&]tier=(low|medium|high|ultra)\b/.exec(location.search); if (qt) { t = qt[1]; first = false; why.push('set in the address'); }   // (for testing: ?tier=high)
    var top = !first && saved && saved.max >= 0 && saved.max <= 3 ? saved.max : 3;   // (the highest it has kept up at: once it has had to come down a step, it never climbs back past it)
    BC.device = { tier: t, guess: TIERS[Math.max(0, sc - 1)], gpu: gpu, mem: mem, cores: cores, why: why, key: key, first: first, max: top, checked: !first && !!(saved && saved.checked) };
    devSave();
    return t; }
  function devSave() { try { localStorage.setItem('bc.dev', JSON.stringify({ key: BC.device.key, tier: BC.device.tier, max: BC.device.max, checked: !!BC.device.checked })); } catch (e) { } }
  var AOQ = /[?&]ao=([01])\b/.exec(location.search);   // (v426: ?ao=0 or ?ao=1 to test)
  function aoSet(on, n) { R.ssao = AOQ ? AOQ[1] === '1' : on; R.ssaoN = n || 8; }
  function tierApply(t) { var P = TIERP[t] || TIERP.medium, mt = R.gl.getParameter(R.gl.MAX_TEXTURE_SIZE) || 2048;
    aoSet(t === 'ultra', 8);   // (v426: the ambient occlusion; v429: on Ultra only - on High it cost too much frame rate)
    R.dprMax = P[3]; PIX0 = Math.min(P[0], devPix(P[3])); R.maxPix = PIX0; R.pcf = P[2]; R.setShadowSize(Math.min(P[1], mt)); slowN = fastN = 0; downs = 0;
    R.shadowsOn = t !== 'low' && R.shadowsOK !== false;   // (v462: Low draws no shadows at all - the shadow pass is a second drawing of everything round you)
    if (!farChosen() && AUTOFAR !== P[4]) { AUTOFAR = P[4]; applyFar(); } }
  BC.deviceTier = function () { return BC.device.tier; };
  // (the check: from 8 s into play to 38 s, the frame rate's average while nothing else - the film, a menu - is on)
  var DCK = { t: 0, n: 0, sum: 0, done: false };
  function deviceCheck(raw) {
    if (DCK.done || BC.perf.quality !== 'auto' || BC.stepMode || BC.cineQ || (BC.uiBusy && BC.uiBusy()) || !BC.gameOn) return;
    DCK.t += raw; if (DCK.t < 8) return; DCK.n++; DCK.sum += raw; if (DCK.t < 38) return;
    DCK.done = true; var fps = DCK.n / Math.max(0.01, DCK.sum), i = TIERS.indexOf(BC.device.tier), j = i;
    if (fps < 30 && i > 0) { j = i - 1; BC.device.max = j; }   // (v429: it only ever steps down now - climbing a step on a good first half-minute could land a machine on more than it could hold)
    BC.device.fps = Math.round(fps); BC.device.checked = true;
    if (j !== i) { BC.device.tier = TIERS[j]; tierApply(TIERS[j]); if (BC.game && BC.game.toast) BC.game.toast('🖥️ <b>Detail set to ' + TIERS[j][0].toUpperCase() + TIERS[j].slice(1) + '</b><small>' + (j < i ? 'Your device was working hard, so the detail has come down a step.' : 'Your device has power to spare, so the detail has gone up a step.') + ' Change it in ⚙️ Settings.</small>', 5200); }
    devSave(); }
  // (v460) the frame-rate guard: whatever the quality - chosen in Settings or Auto's - if the game runs under 18 frames a second for
  //  eight seconds of play (no film, no menu open), the detail steps down one level and says so; and again eight seconds later if it
  //  still can't keep up, down to Low. It never steps back up by itself. (A phone set to Ultra had been drawing 2.4 million pixels at
  //  5 frames a second - it stayed as chosen however slow it got.)
  var FG = { t: 0, n: 0, sum: 0, off: /[?&]fg=0\b/.test(location.search) };   // (?fg=0: off, for the checks' renders)
  function fpsGuard(raw) {
    if (FG.off || BC.stepMode || BC.cineQ || (BC.uiBusy && BC.uiBusy()) || !BC.gameOn || document.hidden || raw > 0.7) { FG.t = FG.n = FG.sum = 0; return; }
    FG.t += raw; FG.n++; FG.sum += raw; if (FG.t < 8) return;
    var fps = FG.n / Math.max(0.01, FG.sum); FG.t = FG.n = FG.sum = 0; if (fps >= 18) return;
    var q = BC.perf.quality, nq = null;
    if (q === 'auto') { var i = TIERS.indexOf(BC.device.tier); if (i <= 0) return; BC.device.tier = TIERS[i - 1]; BC.device.max = Math.min(BC.device.max, i - 1); devSave(); tierApply(BC.device.tier); nq = BC.device.tier; }
    else { var k = TIERS.indexOf(q); if (k <= 0) return; nq = TIERS[k - 1]; if (BC.settingsQ) BC.settingsQ(nq); else BC.setQuality(nq); }
    if (BC.game && BC.game.toast) BC.game.toast('🖥️ <b>Detail lowered to ' + nq[0].toUpperCase() + nq.slice(1) + '</b><small>The game was running at ' + Math.round(fps) + ' frames a second, so the detail has come down to speed it up. You can change it in Settings.</small>', 6000); }
  BC.setQuality = function (q) { if (!R) { BC.perf.quality = q; return; }
    var QP = { low: [0.6e6, 1024, 0, 1.5], medium: [1.2e6, 2048, 1, 2], high: [2.4e6, 2048, 1, 2], ultra: [6.0e6, 4096, 1, 3] }, mt = R.gl.getParameter(R.gl.MAX_TEXTURE_SIZE) || 2048;
    if (!QP[q]) q = 'auto'; BC.perf.quality = q; slowN = fastN = 0; downs = 0;
    if (q === 'auto') { tierApply(BC.device.tier); }
    else { if (AUTOFAR && !farChosen()) { AUTOFAR = null; applyFar(); } aoSet(q === 'ultra', 8); var P = QP[q]; R.dprMax = P[3]; PIX0 = Math.min(P[0], devPix(P[3])); R.maxPix = PIX0; R.pcf = P[2]; R.setShadowSize(Math.min(P[1], mt)); R.shadowsOn = q !== 'low' && R.shadowsOK !== false; }
    R._sz = null; };
  function start() {
    R.scale = Math.min(1, 2 / Math.min(devicePixelRatio || 1, 2)); R.setShadowSize(Math.min(2048, R.gl.getParameter(R.gl.MAX_TEXTURE_SIZE) || 2048));
    R.dprMax = 2; R.maxPix = PIX0 = Math.min(2100000, devPix(2));
    try { tierApply(deviceTier()); } catch (e) { if (window.console) console.error('device', e); }   // (v424: the detail for this device)
    if (!BC.device) BC.device = { tier: 'medium', guess: 'medium', gpu: '', why: [], key: '', first: false, max: 3, checked: true };   // (v429: never left without one)
    if (BC.device.first) setTimeout(function () { var t = BC.device.tier; if (BC.game && BC.game.toast && BC.perf.quality === 'auto') BC.game.toast('🖥️ <b>Detail set to ' + t[0].toUpperCase() + t.slice(1) + ' for this device</b><small>Checked from its graphics, memory and screen - it will fine-tune itself as you play. Change it any time in ⚙️ Settings.</small>', 5600); }, 9000);
    R.env.fogR = R.styleFog ? R.styleFog.slice() : [420, 2300];   // (a clear day: the lough and the hills beyond in view; the art style may set a bluer haze)
    var tb0 = performance.now(); W = BC.buildSchool(R); BC.loadTimes = { build: Math.round(performance.now() - tb0), at: Math.round(performance.now()) };
    var tb1 = tb0;   // (v441: the whole build, fit-out included, timed for the loading bar next time)   // (v215: how long the school took to build, for checking load speed)
    if (!Q('at')) { me.y = Math.max(me.y, W.groundAt(me.x, me.z)); }
    setFly(me.fly);
    if (!window.BC_LOAD) document.getElementById('load').style.display = 'none';   // (v441: otherwise the loading screen fades out once the first picture is ready)
    applyFar();
    BC.replica = { drone: DR, me: me, W: W, R: R, floorUnder: floorUnder, pushOut: pushOut, setFly: setFly, setView: setView, view: function () { return TP; }, nearAll: nearAll, keys: function () { return keys; }, camRoom: camRoom, camStep: function (r, dt) { return camStep(r, dt); }, camReset: function (d) { camD = d; camClear = 0; } };
    hook('ready', BC.replica);
    if (BC.Char && !R.meshCache.sph) BC.Char.init(R);
    var vb = document.getElementById('view'); if (vb) vb.addEventListener('click', function () { setView(!TP); }); setView(TP);
    requestAnimationFrame(frame);
    if (window.BC_LOAD && BC_LOAD.finish) BC_LOAD.finish(performance.now() - tb1);
  }
  if (window.BC_LOAD) BC_LOAD.build();   // (v314: the loading screen's last step, shown before the build holds everything up)
  // (v429) if anything goes wrong while the school is built, say so on the loading screen - with a way back in at lower detail -
  //  rather than leaving it sitting there as if frozen
  // (v441) the build starts once the loading bar's run has reached the screen - two frames - or after 400 ms at most (a hidden tab
  //  draws none): a browser only keeps an animation going through a long piece of work if it was already showing before it began
  var started = false; function go() { if (started) return; started = true; try { start(); } catch (e) {
    if (window.console) console.error('start', e);
    var L = document.getElementById('load'); if (L) { var d = document.createElement('div'); d.style.cssText = 'position:absolute;left:50%;bottom:12%;transform:translateX(-50%);max-width:86%;padding:12px 16px;border-radius:10px;background:rgba(20,24,32,.92);color:#fff;font:14px/1.45 system-ui,sans-serif;text-align:center;z-index:99';
      d.innerHTML = 'Sorry - the game hit a problem while loading.<br><small style="opacity:.75">' + String(e && e.message || e).replace(/[<>&]/g, '') + '</small><br><a href="?tier=low" style="color:#9fd3ff">Try again at Low detail</a>'; L.appendChild(d); } }  }
  requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(go, 0); }); }); setTimeout(go, 400);
})(window.BC = window.BC || {});
