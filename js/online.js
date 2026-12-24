/* Byte City online (v440): everyone playing at the same time is in the same school. Each copy of the game puts where its player is
   (and what their robot looks like) in one shared list - a Firebase Realtime Database, through its plain web API, no library - a
   couple of times a second while they move, and every few seconds while they stand still; every copy listens to that list and draws
   the others as robots walking about, each with a name over their head.
   - Open: no class code - anyone past the game's password is in the one school.
   - No chat and no names typed in: the name over a player's head is made here from their random id ("Swift Otter 27"), never read
     from the list, so nothing anyone writes can put words on screen; and a look is only shown if every part of it is one the game has.
   - Someone who closes the game is taken off the list at once; anyone not heard from for 15 seconds is not drawn, and after 90 seconds
     the next copy to notice takes them off.
   - If the database cannot be reached (not set up, offline, a blocked network), the game plays on alone and tries again later.
   ?online=0 keeps a copy offline altogether; ?online=<database url> points it at another database.
   (v443) Settings → Look → Online turns it off and on (kept as localStorage 'bytecity-online' = 'off'), and the names over the other
   players' heads too. Tap the "online" chip for emotes - a wave, a thumbs up, a cheer, a dance - shown to everyone near for a few
   seconds. An emote travels in the record's flags (f): bit 0 flying, bits 1-4 the emote, the rest a count that ticks on with each one -
   so nothing new is written to the database and its rules are unchanged. */
(function (BC) {
  'use strict';
  var DEF = 'https://ergs-ctf-default-rtdb.europe-west1.firebasedatabase.app', NODE = '/glitch/players';
  var DB = DEF; (function () { var m = location.search.match(/[?&]online=([^&]*)/); if (m) DB = decodeURIComponent(m[1]); })();
  var ON = true, NAMES = true; try { ON = localStorage.getItem('bytecity-online') !== 'off'; NAMES = localStorage.getItem('bytecity-online-names') !== 'off'; } catch (e) { }
  if (!DB || DB === '0' || BC.tourOnly || typeof EventSource === 'undefined' || !window.fetch) return;
  DB = DB.replace(/\/+$/, '');

  // ---- who I am: a random id for this tab (two tabs are two players), and the name made from it ----
  var ID = null; try { ID = sessionStorage.getItem('bytecity-online-id'); } catch (e) { }
  if (!ID || !/^[a-z0-9]{16}$/.test(ID)) { ID = ''; var A = 'abcdefghijklmnopqrstuvwxyz0123456789', rnd = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(rnd);
    for (var i = 0; i < 16; i++) ID += A[rnd[i] % 36]; try { sessionStorage.setItem('bytecity-online-id', ID); } catch (e) { } }
  var ADJ = ['Swift', 'Bright', 'Clever', 'Brave', 'Lucky', 'Quiet', 'Rapid', 'Silver', 'Golden', 'Cosmic', 'Pixel', 'Turbo', 'Neon', 'Sunny', 'Misty', 'Frosty',
    'Jolly', 'Nimble', 'Steady', 'Sparky', 'Shiny', 'Mighty', 'Calm', 'Bold', 'Zippy', 'Witty', 'Gentle', 'Hidden', 'Super', 'Mega', 'Hyper', 'Ultra'];
  var NOUN = ['Fox', 'Otter', 'Falcon', 'Badger', 'Hare', 'Heron', 'Swan', 'Robin', 'Puffin', 'Stag', 'Wolf', 'Lynx', 'Owl', 'Seal', 'Kestrel', 'Pike',
    'Raven', 'Panda', 'Koala', 'Tiger', 'Comet', 'Rocket', 'Byte', 'Pixel', 'Circuit', 'Laser', 'Robot', 'Drone', 'Gecko', 'Dolphin', 'Eagle', 'Hawk'];
  function nameOf(id) { var h = 2166136261; for (var k = 0; k < id.length; k++) { h ^= id.charCodeAt(k); h = Math.imul(h, 16777619) >>> 0; }
    return ADJ[h % 32] + ' ' + NOUN[(h >>> 5) % 32] + ' ' + (10 + (h >>> 10) % 90); }
  var MYNAME = nameOf(ID);
  var EMO = [['👋', 'Wave'], ['👍', 'Thumbs up'], ['🎉', 'Cheer'], ['💃', 'Dance']], EM = null, emSeq = Math.floor(Math.random() * 1000), emDirty = false;
  BC.online = { id: ID, name: MYNAME, count: function () { return nOn; }, others: function () { return OTH; },
    mode: function () { return ON ? 'on' : 'off'; }, names: function () { return NAMES ? 'on' : 'off'; },
    set: function (on) { on = !!on; if (on === ON) return; ON = on; try { if (on) localStorage.removeItem('bytecity-online'); else localStorage.setItem('bytecity-online', 'off'); } catch (e) { }
      if (on) { gone = false; lastSend = -1e9; wait = 5000; connect(); } else { bye(); if (ES) { try { ES.close(); } catch (e) { } ES = null; } live = false; OTH = {}; nOn = 0; menu(false); } },
    setNames: function (on) { NAMES = !!on; try { if (on) localStorage.removeItem('bytecity-online-names'); else localStorage.setItem('bytecity-online-names', 'off'); } catch (e) { } },
    emote: function (i) { if (!ON || !live || !EMO[i - 1]) return; emSeq = (emSeq + 1) % 30000; EM = { id: i, seq: emSeq, until: performance.now() + 3500 }; emDirty = true; } };

  // ---- a look sent as one short string, and only ever shown if every part of it is one of the game's own ----
  var KEYS = ['body', 'eyes', 'pattern', 'hat', 'back', 'trail'], COLS = ['c1', 'c2', 'c3', 'iris'];
  function packLook(L) { if (!L) return ''; return KEYS.map(function (k) { return L[k] || ''; }).concat(COLS.map(function (k) { return L[k] || ''; })).join('|'); }
  function unpackLook(s) {
    var O = BC.Char && BC.Char.OPTIONS, D = (BC.Char && BC.Char.defaultLook) ? BC.Char.defaultLook() : null, L = { scale: 0.69 }, p = String(s || '').split('|');
    KEYS.forEach(function (k, i) { var ok = O && O[k] && O[k].some(function (o) { return o.id === p[i]; }); L[k] = ok ? p[i] : (D && D[k]) || (k === 'body' ? 'bot' : 'none'); });
    COLS.forEach(function (k, i) { var v = p[KEYS.length + i]; L[k] = /^#[0-9a-f]{6}$/i.test(v || '') ? v : (D && D[k]) || '#8395a7'; });
    return L; }

  // ---- the list: one stream from the database (Server-Sent Events), the others kept here ----
  var OTH = {}, ES = null, live = false, wait = 5000, skew = 0, nOn = 0, R = null;
  function fresh(o) { return o && typeof o.t === 'number' && (Date.now() + skew) - o.t < 15000; }
  function take(id, d) {   // a player's record arrives (or goes: d null)
    if (id === ID) { if (d && typeof d.t === 'number') skew = d.t - Date.now(); return; }
    if (!/^[a-z0-9]{16}$/.test(id)) return;
    if (!d || typeof d !== 'object') { delete OTH[id]; return; }
    if (!ON) return;
    var o = OTH[id] || (OTH[id] = { id: id, name: nameOf(id), rx: null }), n = function (v, a, b) { return typeof v === 'number' && isFinite(v) && v > a && v < b; };
    if (n(d.x, -3000, 3000)) o.x = d.x; if (n(d.y, -60, 400)) o.y = d.y; if (n(d.z, -3000, 3000)) o.z = d.z; if (n(d.r, -100, 100)) o.r = d.r;
    o.w = n(d.w, -1, 3) ? d.w : 0; if (typeof d.t === 'number') o.t = d.t; o.heard = performance.now();
    var fv = d.f; if (n(fv, -1, 1e6)) { fv = Math.floor(fv); o.f = !!(fv & 1); var em = (fv >> 1) & 15, sq = fv >> 5;   // (the flags: flying, and an emote)
      if (em >= 1 && em <= EMO.length) { if (sq !== o.esq) { o.esq = sq; o.em = { id: em, until: performance.now() + 3500 }; } } else o.esq = -1; } else o.f = !!fv;
    if (typeof d.l === 'string' && d.l !== o.ls) { o.ls = d.l; o.look = unpackLook(d.l); } if (!o.look) o.look = unpackLook('');
    if (o.x == null || o.y == null || o.z == null) delete OTH[id]; }
  function onPut(ev) { var m; try { m = JSON.parse(ev.data); } catch (e) { return; } if (!m) return; var p = String(m.path || '/').split('/').filter(Boolean);
    if (!p.length) { OTH = {}; if (m.data) Object.keys(m.data).forEach(function (id) { take(id, m.data[id]); }); return; }
    if (p.length === 1) { take(p[0], m.data); return; }
    var cur = p[0] === ID ? null : OTH[p[0]]; if (!cur) return; var d = { x: cur.x, y: cur.y, z: cur.z, r: cur.r, w: cur.w, f: cur.f, t: cur.t, l: cur.ls }; d[p[1]] = m.data; take(p[0], d); }
  function onPatch(ev) { var m; try { m = JSON.parse(ev.data); } catch (e) { return; } if (!m || !m.data) return; var p = String(m.path || '/').split('/').filter(Boolean);
    if (!p.length) { Object.keys(m.data).forEach(function (id) { var c = OTH[id], d = c ? { x: c.x, y: c.y, z: c.z, r: c.r, w: c.w, f: c.f, t: c.t, l: c.ls } : {}; var nd = m.data[id]; if (nd === null) { take(id, null); return; } Object.keys(nd || {}).forEach(function (k) { d[k] = nd[k]; }); take(id, d); }); return; }
    if (p.length === 1) { var c2 = OTH[p[0]], d2 = c2 ? { x: c2.x, y: c2.y, z: c2.z, r: c2.r, w: c2.w, f: c2.f, t: c2.t, l: c2.ls } : {}; Object.keys(m.data).forEach(function (k) { d2[k] = m.data[k]; }); take(p[0], d2); } }
  function connect() { if (!ON) return;
    if (ES) try { ES.close(); } catch (e) { }
    try { ES = new EventSource(DB + NODE + '.json'); } catch (e) { later(); return; }
    ES.addEventListener('put', function (ev) { live = true; wait = 5000; onPut(ev); });
    ES.addEventListener('patch', function (ev) { live = true; onPatch(ev); });
    ES.addEventListener('keep-alive', function () { live = true; });
    ES.addEventListener('cancel', function () { live = false; later(); });   // (the database refused the read: not set up, or its rules)
    ES.onerror = function () { live = false; later(); }; }
  var retryT = null;
  function later() { if (ES) { try { ES.close(); } catch (e) { } ES = null; } if (retryT) return; retryT = setTimeout(function () { retryT = null; if (!document.hidden) connect(); }, wait); wait = Math.min(wait * 2, 300000); }

  // ---- telling the others where I am: twice a second while moving, every 5 seconds while still ----
  var lastSend = -1e9, lastPos = null, busy = false, myLook = '', gone = false;
  function url(id) { return DB + NODE + '/' + id + '.json'; }
  function send(me, now) {
    if (busy || gone) return; var v = me.view || [me.x, me.y, me.z], ry = typeof me.ry === 'number' ? me.ry : me.yaw + Math.PI;
    var rec = { x: Math.round(v[0] * 100) / 100, y: Math.round(v[1] * 100) / 100, z: Math.round(v[2] * 100) / 100, r: Math.round(ry * 100) / 100,
      w: Math.round(Math.min(1.3, (me.speed || 0) / 2.6) * 100) / 100, f: (me.fly ? 1 : 0) + (EM && performance.now() < EM.until ? EM.id * 2 + EM.seq * 32 : 0), l: myLook, t: { '.sv': 'timestamp' } };
    emDirty = false; if (EM && performance.now() >= EM.until) EM = null;
    busy = true; lastSend = now; lastPos = [v[0], v[1], v[2], ry];
    fetch(url(ID), { method: 'PUT', body: JSON.stringify(rec), credentials: 'omit', cache: 'no-store' })
      .then(function (r) { busy = false; if (!r.ok) live = false; }).catch(function () { busy = false; }); }
  function bye() { if (gone) return; gone = true; try { fetch(url(ID), { method: 'DELETE', keepalive: true, credentials: 'omit' }); } catch (e) { } }
  window.addEventListener('pagehide', bye);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { bye(); if (ES) { try { ES.close(); } catch (e) { } ES = null; } live = false; }
    else { gone = false; lastSend = -1e9; wait = 5000; connect(); } });
  // (now and then: anyone not heard from for 90 seconds - a crashed tab, a lost phone signal - taken off the list)
  var sweepAt = 30 + Math.random() * 30;
  function sweep() { var now = Date.now() + skew;
    Object.keys(OTH).forEach(function (id) { var o = OTH[id]; if (o.t && now - o.t > 90000) { delete OTH[id]; fetch(url(id), { method: 'DELETE', credentials: 'omit' }).catch(function () { }); } }); }

  // ---- drawing them: eased towards where they last were, facing the way they face, walking while they walk ----
  var tags = [], box = null, chip = null;
  function chipEl() { if (chip) return chip; var top = document.getElementById('top'); if (!top) return null;
    chip = document.createElement('button'); chip.id = 'onlineChip'; chip.hidden = true; chip.type = 'button';
    chip.style.cssText = 'display:inline-flex;align-items:center;gap:4px;margin:0 4px;padding:3px 9px;border:0;border-radius:999px;background:rgba(16,172,132,.85);color:#fff;font:600 12px system-ui,sans-serif;cursor:pointer;white-space:nowrap';
    chip.addEventListener('click', function (e) { e.stopPropagation(); menu(!(MN && !MN.hidden)); });
    top.insertBefore(chip, top.children[1] || null); return chip; }
  // (v443) the chip's menu: who you are, the emotes, and a way to go offline
  var MN = null;
  function menu(open) { if (!open) { if (MN) MN.hidden = true; return; } if (!chip) return;
    if (!MN) { MN = document.createElement('div'); MN.id = 'onlineMenu'; MN.hidden = true;
      MN.style.cssText = 'position:fixed;z-index:40;min-width:220px;max-width:280px;padding:12px;border-radius:14px;background:rgba(12,18,28,.94);color:#e8f1f8;font:500 13px system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.45);border:1px solid rgba(16,172,132,.6)';
      document.body.appendChild(MN); MN.addEventListener('click', function (e) { e.stopPropagation(); });
      document.addEventListener('click', function () { menu(false); }); }
    var n = nOn; MN.innerHTML = '<div style="font-weight:700">You are ' + MYNAME + '</div><div style="opacity:.7;font-size:12px;margin:2px 0 10px">' + (n ? n + (n === 1 ? ' other player' : ' other players') + ' in the school now' : 'No one else is here yet') + '</div>' +
      '<div style="display:flex;gap:6px;margin-bottom:10px">' + EMO.map(function (e, i) { return '<button type="button" data-em="' + (i + 1) + '" title="' + e[1] + '" aria-label="' + e[1] + '" style="flex:1;font-size:22px;padding:6px 0;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);cursor:pointer">' + e[0] + '</button>'; }).join('') + '</div>' +
      '<button type="button" data-off style="width:100%;padding:7px;border-radius:9px;border:1px solid rgba(255,255,255,.18);background:transparent;color:#cfe;font:600 12px system-ui,sans-serif;cursor:pointer">Go offline (turn it back on in Settings → Look)</button>';
    MN.querySelectorAll('[data-em]').forEach(function (b) { b.onclick = function () { BC.online.emote(+b.getAttribute('data-em')); menu(false); }; });
    MN.querySelector('[data-off]').onclick = function () { BC.online.set(false); };
    var r = chip.getBoundingClientRect(); MN.style.left = Math.max(8, Math.min(innerWidth - 288, r.left)) + 'px'; MN.style.top = (r.bottom + 6) + 'px'; MN.hidden = false; }
  // (my own emote, over my own head for a moment - what the others are seeing)
  var ME = null;
  function meEmote(me) { var on = EM && performance.now() < EM.until && R && R.project; if (!on) { if (ME) ME.style.display = 'none'; return; }
    if (!ME) { ME = document.createElement('div'); ME.style.cssText = 'position:fixed;z-index:5;pointer-events:none;transform:translate(-50%,-100%);font-size:30px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))'; document.body.appendChild(ME); }
    var v = me.view || [me.x, me.y, me.z], p = R.project(v[0], v[1] + 2.0, v[2]); if (!p) { ME.style.display = 'none'; return; }
    ME.textContent = EMO[EM.id - 1][0]; ME.style.display = ''; ME.style.left = p[0] + 'px'; ME.style.top = p[1] + 'px'; }
  function tagEl(i) { if (!box) { box = document.createElement('div'); box.id = 'onlineTags'; box.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;overflow:hidden'; document.body.appendChild(box); }
    if (!tags[i]) { var d = document.createElement('div'); d.style.cssText = 'position:absolute;transform:translate(-50%,-100%);text-align:center;color:#fff;font:600 12px system-ui,sans-serif;white-space:nowrap'; box.appendChild(d); tags[i] = d; }
    return tags[i]; }
  function shown(o) { return fresh(o) && o.rx != null; }
  // (an emote's movement: a cheer jumps, a dance turns on the spot, stepping; a wave and a thumbs up are their bubble)
  function anim(o, T) { var e = o.em && performance.now() < o.em.until ? o.em.id : 0;
    return { walk: e === 4 ? 1 : o.walkNow || 0, dy: e === 3 ? Math.abs(Math.sin(T * 8)) * 0.35 : 0, dr: e === 4 ? T * 5 : 0 }; }
  function seen(ax, ay, az, bx, by, bz) {   // (a name only shows when nothing solid - a wall, a floor - stands between you and them; glass is seen through)
    var RP = BC.replica; if (!RP || !RP.nearAll || !RP.W || !RP.W.cols) return true; var C = RP.W.cols, L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.ceil(L / 0.4);
    for (var i = 1; i < n; i++) { var f = i / n, x = ax + (bx - ax) * f, y = ay + (by - ay) * f, z = az + (bz - az) * f, cs = RP.nearAll(x, z, 0.02);
      for (var j = 0; j < cs.length; j++) { var c = cs[j]; if (c.kind !== 1 && c.kind !== 3 && c.kind !== 4) continue; if (y < c.y0 || y > c.y1) continue;
        var l = C.local(c, x, z); if (Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd) return false; } }
    return true; }
  BC.hooks = BC.hooks || [];
  BC.hooks.push({
    ready: function (rp) { R = rp && rp.R; connect(); },
    update: function (me, dt, T) {
      try { myLook = packLook(BC.avatarLook); } catch (e) { }
      var now = performance.now() / 1000;
      if (live && !document.hidden) {
        var v = me.view || [me.x, me.y, me.z], ry = typeof me.ry === 'number' ? me.ry : me.yaw + Math.PI;
        var moved = !lastPos || Math.hypot(v[0] - lastPos[0], v[1] - lastPos[1], v[2] - lastPos[2]) > 0.05 || Math.abs(Math.atan2(Math.sin(ry - lastPos[3]), Math.cos(ry - lastPos[3]))) > 0.08;
        if (EM && performance.now() >= EM.until) { EM = null; emDirty = true; }   // (an emote over: the flags sent again without it)
        if (now - lastSend > (moved ? 0.45 : 5) || emDirty) send(me, now); }
      meEmote(me);
      if (now > sweepAt) { sweepAt = now + 45 + Math.random() * 30; if (live) sweep(); }
      var k = 1 - Math.exp(-dt / 0.15), n = 0;
      Object.keys(OTH).forEach(function (id) { var o = OTH[id]; if (!fresh(o)) return; n++;
        if (o.rx == null || Math.hypot(o.x - o.rx, o.z - o.rz) > 8 || Math.abs(o.y - o.ry2) > 4) { o.rx = o.x; o.ry2 = o.y; o.rz = o.z; o.rr = o.r || 0; }
        else { o.rx += (o.x - o.rx) * k; o.ry2 += (o.y - o.ry2) * k; o.rz += (o.z - o.rz) * k; var dr = Math.atan2(Math.sin((o.r || 0) - o.rr), Math.cos((o.r || 0) - o.rr)); o.rr += dr * k; }
        o.walkNow = performance.now() - o.heard > 1500 ? 0 : o.w; });
      nOn = n; var c = chipEl();
      if (c) { var on = live && ON; c.hidden = !on; if (!on) menu(false); if (on) { var tx = '<span class="ic">👥</span><span class="tx"> <b>' + (n + 1) + '</b><span class="olw"> online</span></span>'; if (c._tx !== tx || !c.querySelector('.olw')) { c._tx = tx; c.innerHTML = tx; } /* (v450: the word in its own span - on the mini map's rim the chip shows just the count) */ c.title = 'You are ' + MYNAME + (n ? ' · ' + n + (n === 1 ? ' other player' : ' other players') + ' in the school now' : ' · no one else is here yet'); } } },
    shadow: function (R2) { if (!BC.Char || !ON) return; Object.keys(OTH).forEach(function (id) { var o = OTH[id]; if (!shown(o)) return; var a = anim(o, performance.now() / 1000);
      try { BC.Char.draw(R2, o.look, { t: 0, walk: a.walk, seed: 7, air: o.f ? 1 : 0 }, o.rx, o.ry2 + a.dy, o.rz, o.rr + a.dr); } catch (e) { } }); },
    draw: function (R2, cam, T) {
      if (!BC.Char || !R2.meshCache || !R2.meshCache.sph) return; var shownN = 0, small = Math.min(innerWidth, innerHeight) < 540;
      var list = Object.keys(OTH).map(function (id) { return OTH[id]; }).filter(shown);
      if (!ON) list = [];
      list.forEach(function (o) { var seed = 0; for (var q = 0; q < 4; q++) seed += o.id.charCodeAt(q); var a = anim(o, T);
        try { BC.Char.draw(R2, o.look, { t: T, walk: a.walk, seed: seed, air: o.f ? 1 : 0 }, o.rx, o.ry2 + a.dy, o.rz, o.rr + a.dr); } catch (e) { o.look = unpackLook(''); } });
      // (their names: nearest first, out to 30 m on the same floor or near it - six at most, three on a phone)
      var ex = R2.camEye ? R2.camEye[0] : 0, ey = R2.camEye ? R2.camEye[1] : 0, ez = R2.camEye ? R2.camEye[2] : 0;
      list.map(function (o) { return [Math.hypot(o.rx - ex, o.rz - ez), o]; }).filter(function (q) { return q[0] < 30 && Math.abs(q[1].ry2 + 1 - ey) < 4.5; })
        .sort(function (a, b) { return a[0] - b[0]; }).slice(0, small ? 3 : 6).forEach(function (q) { var o = q[1];
          if (!(o.svT > T - 0.3 && o.svT <= T)) { o.svT = T; o.sv = seen(ex, ey, ez, o.rx, o.ry2 + 1.2, o.rz); } if (!o.sv) return;
          var p = R2.project ? R2.project(o.rx, o.ry2 + 1.75, o.rz) : null;
          if (!p || p[0] < -60 || p[0] > innerWidth + 60 || p[1] < 0 || p[1] > innerHeight) return; var d = tagEl(shownN++);
          var emo = o.em && performance.now() < o.em.until ? EMO[o.em.id - 1][0] : '', key = (NAMES ? o.name : '') + '|' + emo;
          if (!NAMES && !emo) return;
          if (d._k !== key) { d._k = key; d.innerHTML = (emo ? '<span style="display:block;text-align:center;font-size:26px;line-height:1.1;margin-bottom:2px">' + emo + '</span>' : '') + (NAMES ? '<span style="display:inline-block;padding:2px 8px;border-radius:9px;background:rgba(16,172,132,.82)">' + o.name + '</span>' : ''); }
          d.style.display = ''; d.style.left = p[0] + 'px'; d.style.top = p[1] + 'px'; });
      for (var j = shownN; j < tags.length; j++) tags[j].style.display = 'none'; }
  });
})(window.BC = window.BC || {});
