/* The mini map (v448): a round map in the top-left corner that turns as you turn, the way games do - you are the arrow in the
   middle, always pointing up, and the school and the grounds swing round you; N on the rim shows where north is. Indoors it shows
   the storey you are on (the plan in its departments' colours, from js/map.js), outdoors the grounds, wider. On it: the infected
   areas in their colours, the malware near you, and where you are going - a gold marker, on the rim when it is further than the map
   reaches, with a dotted line to it - and under it, the directions in words (they used to be a pill of their own at the top). Your
   level is the small bubble on its rim, a ring of XP round it. Tap it for the full map. Settings > Interface can switch it off - the
   directions then go back to the top of the screen. */
(function (BC) {
  'use strict';
  var WH = null, TD = null, whH = '', tdH = '';
  var BOX = null, CV = null, LV = null, DIR = null, last = 0, dirT = 0, lvT = 0, lvH = '', dirH = '', ZOOM = 0;
  function css() {
    var st = document.createElement('style');
    st.textContent =
      ':root{--mm:168px;--mmL:12px;--mmT:max(10px,env(safe-area-inset-top))}' +
      '#gMiniBox{position:fixed;left:var(--mmL);top:var(--mmT);z-index:6;width:var(--mm);height:var(--mm);pointer-events:none;display:none}' +
      'body.game #gMiniBox{display:block}body.hud-no-mini #gMiniBox{display:none!important}' +
      '#gMini{position:absolute;inset:0;border-radius:50%;overflow:hidden;pointer-events:auto;cursor:var(--curp,pointer);background:#2f5f37;box-shadow:0 0 0 2px rgba(15,22,34,.9),0 0 0 3.5px rgba(255,255,255,.22),0 6px 18px rgba(0,0,0,.4)}' +
      '#gMini canvas{width:100%;height:100%;display:block}' +
      '#gMiniLv{position:absolute;right:-6px;top:-4px;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;pointer-events:none;background:conic-gradient(#3df5a6 calc(var(--xp,0)*1%),rgba(255,255,255,.16) 0);box-shadow:0 2px 6px rgba(0,0,0,.45)}' +
      '#gMiniLv span{width:28px;height:28px;border-radius:50%;background:#0f1622;display:grid;place-items:center;color:#fff;font:800 13px/1 system-ui,sans-serif;text-align:center}' +
      '#gMiniLv span small{display:block;font:700 7px/1 system-ui,sans-serif;color:#8fe8c0;letter-spacing:.06em;margin-bottom:1px}' +
      '#gMiniDir{position:absolute;left:4px;top:calc(var(--mm) - 12px);max-width:240px;display:none;align-items:center;gap:6px;padding:3px 10px 3px 3px;border-radius:99px;background:rgba(15,22,34,.9);border:1px solid rgba(255,255,255,.1);color:#e9eef5;font:500 12px/1.25 system-ui,sans-serif;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,.35)}' +
      '#gMiniDir.on{display:flex}#gMiniDir i{flex:none;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:#ffd166;color:#1b1b1b;font-style:normal;font-size:12px}' +
      '#gMiniDir span{overflow:hidden;text-overflow:ellipsis}#gMiniDir b{color:#fff}' +
      '#gMiniWhere{position:absolute;left:50%;bottom:17px;transform:translateX(-50%);display:none;padding:2px 8px;border-radius:99px;background:rgba(15,22,34,.78);color:#fff;font:700 10.5px/1.25 system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none;max-width:calc(var(--mm) + 20px)}#gMiniWhere.on{display:block}' +
      '#gMiniTodo{position:absolute;left:-6px;top:-4px;width:34px;height:34px;border-radius:50%;display:none;place-items:center;align-content:center;background:#ffd166;color:#1b1b1b;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,.45);pointer-events:auto;cursor:var(--curp,pointer)}#gMiniTodo.on{display:grid}#gMiniTodo.ok{background:#39d98a}' +
      '#gMiniTodo b{font:800 13px/1 system-ui,sans-serif}#gMiniTodo small{display:block;font:800 6.5px/1 system-ui,sans-serif;letter-spacing:.04em;margin-top:1px}' +
      'body.game:not(.hud-no-mini) #wfChip{display:none!important}' +
      // (v450) the online players chip, from the top bar - where the map now hides it - to a small green bubble on the map's rim
      '#gMiniBox > #onlineChip{position:absolute;right:-12px;top:calc(var(--mm) - 50px);margin:0!important;padding:3px 8px!important;font-size:11px!important;box-shadow:0 2px 6px rgba(0,0,0,.45);pointer-events:auto}#gMiniBox > #onlineChip[hidden]{display:none!important}#gMiniBox > #onlineChip .olw{display:none}' +
      // (what moves: the directions pill and the place chip at the top go - both are on the map now - the cards on the left sit under
      //  the map; the level is the bubble, the coins and the rest are in the phone's Inventory)
      'body.game:not(.hud-no-mini) #gArrow{display:none!important}' +
      'html body.game:not(.hud-no-mini) #gStat{display:none!important}' +
      'html body.game:not(.hud-no-mini) #gHud{top:calc(max(10px,env(safe-area-inset-top)) + var(--mm) + 22px)!important}' +
      'body:not(.hud-no-mini) #top #mapBtn{display:none!important}#top #view{display:none!important}' +
      '@media (hover:none){:root{--mm:104px;--mmL:var(--sl);--mmT:var(--st)}#gMiniLv{width:28px;height:28px;right:-7px;top:-5px}#gMiniLv span{width:23px;height:23px;font-size:11px}#gMiniLv span small{font-size:6px}' +
        '#gMiniDir{font-size:11px;max-width:min(230px,40vw);top:calc(var(--mm) - 11px)}#gMiniDir i{width:17px;height:17px;font-size:10px}' +
        '#gMiniWhere{font-size:9px;bottom:14px;padding:1px 6px;max-width:calc(var(--mm) + 26px)}#gMiniTodo{width:28px;height:28px;left:-7px;top:-5px}#gMiniTodo b{font-size:11px}#gMiniTodo small{font-size:5.5px}' +
        'html body.game:not(.hud-no-mini) #gHud{top:calc(var(--st) + var(--mm) + 18px)!important}html body.game:not(.hud-no-mini) #gClock{border-radius:10px!important;border-right:0!important}}' +
      '@media (hover:none) and (max-width:540px){:root{--mm:100px}}' +
      '@media (hover:none) and (min-width:541px) and (min-height:541px){:root{--mm:150px}#gMiniLv{width:36px;height:36px}#gMiniLv span{width:30px;height:30px;font-size:13px}#gMiniDir{font-size:13px;max-width:300px}}';
    document.head.appendChild(st);
  }
  function build() {
    if (BOX) return; css();
    BOX = document.createElement('div'); BOX.id = 'gMiniBox';
    BOX.innerHTML = '<div id="gMini" title="Map (M)"><canvas></canvas></div><div id="gMiniLv"><span></span></div><div id="gMiniDir"><i>⬆</i><span></span></div><div id="gMiniWhere"></div><div id="gMiniTodo" title="Left to do here - tap for the list"></div>';
    document.body.appendChild(BOX); CV = BOX.querySelector('canvas'); LV = BOX.querySelector('#gMiniLv'); DIR = BOX.querySelector('#gMiniDir');
    WH = BOX.querySelector('#gMiniWhere'); TD = BOX.querySelector('#gMiniTodo');
    TD.addEventListener('click', function (e) { e.stopPropagation(); if (BC.game && BC.game.openZones && !(BC.uiBusy && BC.uiBusy())) BC.game.openZones(); });
    BOX.querySelector('#gMini').addEventListener('click', function (e) { e.stopPropagation(); if (BC.map && BC.map.open && !(BC.uiBusy && BC.uiBusy())) BC.map.open(); });
  }
  // (v449) its size read when the window changes, not every frame - each read made the browser lay the page out again
  var SZ = 0; function size() { if (!SZ) SZ = CV.clientWidth; return SZ; } window.addEventListener('resize', function () { SZ = 0; }); window.addEventListener('orientationchange', function () { SZ = 0; });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hx(c) { return /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#ff3b5c'; }
  // ---- the picture: the grounds, the storey you are on, what is on them, turned so the way you face is up ----
  function draw() {
    var R = BC.replica, me = R && R.me, MM = BC.map && BC.map.mini; if (!me || !MM) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1), D = size(); if (!D) return; var px = Math.round(D * dpr);
    if (CV.width !== px) { CV.width = px; CV.height = px; }
    var g = CV.getContext('2d'), r = D / 2; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var est = MM.estate(), sto = MM.storey(me.y), inside = !!(sto && R.W && R.W.inFoot && R.W.inFoot(me.x, me.z));
    // (how far it reaches: about 20 m round you indoors, 55 m out in the grounds - eased between, so it doesn't jump at a door)
    var want = inside ? 20 : 55; ZOOM = ZOOM ? ZOOM + (want - ZOOM) * 0.08 : want; var k = r / ZOOM;
    g.fillStyle = '#3f7a46'; g.fillRect(0, 0, D, D);
    g.save(); g.translate(r, r); g.rotate(me.yaw);
    function P(x, z) { return [(x - me.x) * k, (z - me.z) * k]; }
    function img(B) { if (!B) return; var rm = ZOOM * 1.45, sx = (me.x - rm - B.x0) * B.k, sz = (me.z - rm - B.z0) * B.k, sw = rm * 2 * B.k;
      var x0 = Math.max(0, sx), z0 = Math.max(0, sz), x1 = Math.min(B.cv.width, sx + sw), z1 = Math.min(B.cv.height, sz + sw); if (x1 <= x0 || z1 <= z0) return;
      var a = P(B.x0 + x0 / B.k, B.z0 + z0 / B.k); g.drawImage(B.cv, x0, z0, x1 - x0, z1 - z0, a[0], a[1], (x1 - x0) / B.k * k, (z1 - z0) / B.k * k); }
    g.imageSmoothingEnabled = true; img(est);
    if (sto) { if (!inside) g.globalAlpha = 0.85; img(sto); g.globalAlpha = 1; }
    // the infected areas, in their colours
    var C = BC.Combat, Z = C && C.zones ? C.zones() : [], reach = ZOOM * 1.5;
    Z.forEach(function (z) { if (z.secured) return; var d = Math.hypot(z.cx - me.x, z.cz - me.z); if (d - z.r1 > reach) return; var c = P(z.cx, z.cz), col = hx(z.col);
      g.beginPath(); g.arc(c[0], c[1], z.r1 * k, 0, 6.283); g.fillStyle = col + '30'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = col; g.setLineDash([4, 3]); g.stroke(); g.setLineDash([]); });
    // the malware near you
    if (C && C.enemies) C.enemies().forEach(function (e) { if (!e.alive || e.hidden || (e.t && e.t.minion)) return; var d = Math.hypot(e.x - me.x, e.z - me.z); if (d > reach || Math.abs(e.y - me.y) > 8) return;
      var c = P(e.x, e.z), big = e.mini || (e.t && e.t.boss); g.beginPath(); g.arc(c[0], c[1], big ? 4.5 : 2.8, 0, 6.283); g.fillStyle = big ? '#ffd166' : '#ff4d6d'; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(10,14,20,.9)'; g.stroke(); });
    // (v482) the way there, as you can walk it (js/nav.js): a dotted gold line along the paths, through the doors and round the buildings
    var NP = BC.nav && BC.nav.path ? BC.nav.path() : null, NPon = !!(NP && NP.length > 1);
    if (NPon) { g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); NP.forEach(function (q, i) { var c = P(q[0], q[1]); if (i) g.lineTo(c[0], c[1]); else g.moveTo(c[0], c[1]); });
      g.lineWidth = 5; g.strokeStyle = 'rgba(20,16,4,.45)'; g.stroke(); g.setLineDash([3, 4]); g.lineWidth = 2.6; g.strokeStyle = 'rgba(255,209,102,.98)'; g.stroke(); g.restore(); }
    if (BC.Explore && BC.Explore.mini) BC.Explore.mini(g, P, reach, me.yaw);
    if (BC.Pastimes && BC.Pastimes.mini) BC.Pastimes.mini(g, P, reach, me.yaw);   // (v483: footballs, fishing, the detector, recycling points and litter)
    // (v485) a pulsing ! for everyone near with a quest (gold) or a teacher's job (blue) for you
    //  (the nearest six only - a teacher's job smaller, a quest bigger and pinging - so the map doesn't fill with them)
    var MK = (BC.game && BC.game.marks ? BC.game.marks() : []).filter(function (m) { return Math.hypot(m.x - me.x, m.z - me.z) < reach && Math.abs((m.gy || 0) - me.y) < 3; }), tq = (performance.now() / 1000);
    function rk(m) { return m.board ? 1 : m.job ? 2 : 0; }   // (a quest first, then a board with a job posted, then a teacher's job you've found)
    MK.sort(function (a, b) { return (rk(a) - rk(b)) || (Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z)); }); MK = MK.slice(0, 6);
    MK.forEach(function (m) { var c = P(m.x, m.z), pu = 1 + 0.16 * Math.sin(tq * 5 + (m.seed || 0)), rr = (m.job && !m.board ? 5.5 : m.board ? 6.5 : 7.5) * pu;
      g.save(); g.translate(c[0], c[1]); g.rotate(-me.yaw);
      if (!m.job) { g.beginPath(); g.arc(0, 0, rr + 3 + 4 * ((tq * 0.9) % 1), 0, 6.283); g.strokeStyle = 'rgba(255,204,31,' + (0.7 * (1 - (tq * 0.9) % 1)) + ')'; g.lineWidth = 2; g.stroke(); }
      g.beginPath(); if (m.board) { if (g.roundRect) g.roundRect(-rr, -rr, rr * 2, rr * 2, 3); else g.rect(-rr, -rr, rr * 2, rr * 2); } else g.arc(0, 0, rr, 0, 6.283);
      g.fillStyle = m.board ? '#ff8f26' : m.job ? '#52e0ff' : '#ffcc1f'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#0b1220'; g.stroke();
      g.fillStyle = '#0b1220'; g.font = '900 ' + Math.round((m.job && !m.board ? 8.5 : m.board ? 9.5 : 11) * pu) + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 0, 1); g.restore(); });   // (v478: things to do near you, a place still to find, the next orienteering control)
    g.restore();
    // where you are going: a gold marker, on the rim if it is further than the map reaches, and a dotted line out to it
    var tg = BC.game && BC.game.target ? BC.game.target() : null;
    if (tg) { var dx = tg[0] - me.x, dz = tg[2] - me.z, cs = Math.cos(me.yaw), sn = Math.sin(me.yaw), sxp = (dx * cs - dz * sn) * k, szp = (dx * sn + dz * cs) * k, dl = Math.hypot(sxp, szp), lim = r - 9, on = dl <= lim;
      var mx = r + (on ? sxp : sxp / dl * lim), my = r + (on ? szp : szp / dl * lim);
      if (dl > 6 && !NPon) { g.save(); g.setLineDash([2, 4]); g.lineCap = 'round'; g.lineWidth = 2; g.strokeStyle = 'rgba(255,209,102,.9)'; g.beginPath(); g.moveTo(r, r); g.lineTo(mx, my); g.stroke(); g.restore(); }
      g.save(); g.translate(mx, my); if (!on) { g.rotate(Math.atan2(szp, sxp) + Math.PI / 2); g.beginPath(); g.moveTo(0, -7); g.lineTo(6, 4); g.lineTo(-6, 4); g.closePath(); }
      else { g.beginPath(); g.moveTo(0, -6.5); g.lineTo(5.5, 0); g.lineTo(0, 6.5); g.lineTo(-5.5, 0); g.closePath(); }
      g.fillStyle = '#ffd166'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#1b1b1b'; g.stroke(); g.restore(); }
    // north on the rim
    var nx = r + Math.sin(me.yaw) * (r - 9), ny = r - Math.cos(me.yaw) * (r - 9);
    g.beginPath(); g.arc(nx, ny, 7, 0, 6.283); g.fillStyle = 'rgba(15,22,34,.85)'; g.fill(); g.fillStyle = '#ff6b6b'; g.font = '800 9px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', nx, ny + 0.5);
    // you: the arrow in the middle, pointing the way you face
    g.save(); g.translate(r, r); g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 6); g.lineTo(0, 3); g.lineTo(-6, 6); g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#1b1b1b'; g.stroke(); g.restore();
    // (a soft edge, so the picture sinks into the rim)
    var gr = g.createRadialGradient(r, r, r * 0.78, r, r, r); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = gr; g.fillRect(0, 0, D, D);
  }
  // ---- the level bubble and the directions under the map ----
  function side(now) {
    var G = BC.game && BC.game.state ? BC.game.state() : null;
    if (G && now - lvT > 400) { lvT = now; var xp = G.xp || 0, l = Math.floor(Math.sqrt(xp / 60)) + 1, x0 = (l - 1) * (l - 1) * 60, x1 = l * l * 60, pc = Math.max(0, Math.min(100, (xp - x0) / (x1 - x0) * 100));
      var h = '<small>LV</small>' + l; if (h !== lvH) { lvH = h; LV.firstChild.innerHTML = h; LV.title = 'Level ' + l + ' · ' + Math.round(pc) + '% of the way to level ' + (l + 1); } LV.style.setProperty('--xp', pc.toFixed(1)); }
    if (now - dirT > 250) { dirT = now; var d = BC.game && BC.game.dir ? BC.game.dir() : null, hh = '';
      if (d) hh = '<i>' + d.ic + '</i><span>' + d.html.replace(/^(🧭|🦠) [^·]*· /, '').replace(' · take the stairs ', ' · stairs ').replace(/ · go (<b>(?:up|down)<\/b>) a floor/, ' · $1 a floor') + '</span>';
      if (hh !== dirH) { dirH = hh; DIR.innerHTML = hh || '<i></i><span></span>'; DIR.classList.toggle('on', !!hh); }
      // (v450) where you are - the place's name along the foot of the map (an infected area's, with its suggested level, while you're in
      //  one) - and how much is left to do there, the yellow bubble on its rim: the chip that used to say this at the top is gone
      var w = BC.where, wh = w ? (w.inf || esc(w.emo + ' ' + w.name)) : '', td = w && w.todo != null ? (w.todo ? '<b>' + w.todo + '</b><small>TO DO</small>' : '<b>✓</b>') : '';
      if (wh !== whH) { whH = wh; WH.innerHTML = wh; WH.classList.toggle('on', !!wh); }
      if (td !== tdH) { tdH = td; TD.innerHTML = td; TD.classList.toggle('on', !!td); TD.classList.toggle('ok', !!(w && w.todo === 0)); } }
  }
  function loop(t) {
    requestAnimationFrame(loop);
    var off = document.body.classList.contains('hud-no-mini');
    // (v450) the online players chip lives on the map's rim while the map is on - in the top bar the map hid it - and goes back when it's off
    var oc = document.getElementById('onlineChip'), tb = document.getElementById('top');
    if (oc && BOX && !off && oc.parentNode !== BOX) BOX.appendChild(oc); else if (oc && off && oc.parentNode === BOX && tb) tb.insertBefore(oc, tb.children[1] || null);
    if (!BC.gameOn || document.hidden || off) return;
    if (!BOX) build(); if (t - last < 33) return; last = t;
    try { draw(); side(t); } catch (e) { if (!loop.err) { loop.err = 1; if (window.console) console.error('minimap', e); } }
  }
  requestAnimationFrame(loop);
  BC.minimap = { draw: function () { if (!BOX) build(); draw(); side(performance.now() + 1e4); } };
})(window.BC = window.BC || {});
