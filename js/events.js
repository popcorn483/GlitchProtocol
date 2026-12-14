/* Random events about the school (v242): every few minutes of play something happens nearby - and it shows as a column of light
   where it is, with a card at the top of the screen (what, how long is left, how far and which way):
     🦠 Malware outbreak (in the grounds)   - a pack of malware breaks out near you: clear it before it spreads
     📦 Data drop (in the grounds)          - a data packet falls from the sky, a couple of malware guarding it: get there first
     🏉 Ball over the hedge (by the pitches) - the squads have kicked a ball into the long grass: find it
     🔔 Fire drill (in the school)           - the bell: get out to the assembly point on the front lawn in time (everyone hurries)
     🎧 Lost property (in the school)        - a pupil has lost something somewhere in a department: find it for them
   Only one at a time, never in a conversation, the film or the boss fight; an event left alone simply runs out. */
(function (BC) {
  'use strict';
  var M4 = BC.M4, RP = null, W = null, R = null, me = null, T = 0, EV = null, nextAt = 150, playT = 0, MESH = null, UI = null, done = 0;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function game() { return BC.game && BC.game.state && BC.game.state(); }
  function toast(h, ms) { if (BC.game && BC.game.toast) BC.game.toast(h, ms); }
  function reward(xp, bits) { if (BC.game && BC.game.reward) BC.game.reward(xp, bits); }
  function inside(x, z) { return !!(W.inFoot && W.inFoot(x, z)); }
  // an open spot in the grounds: off the buildings, out of the water and the roads, on gentle ground, away from people
  // (v311) where malware may break out: open ground (js/combat.js's own test - clear of the houses, the sheds, the pavilion, the roads
  //  and the trees), never in an area already cleared - a cleared area stays clean - and not in the middle of the pupils. With
  //  every area cleared there are no outbreaks at all, and a data drop comes down unguarded
  function malOK(x, z) { var C = BC.Combat; if (C && C.openAt && !C.openAt(x, z)) return false;
    if (C && C.zones && C.zones().some(function (q) { return q.secured && Math.hypot(q.cx - x, q.cz - z) < q.r1 + 30; })) return false;
    //  (and only where it can have come from: spilling out of an area malware still holds - within 40 m of its ring)
    if (C && C.zones && !C.zones().some(function (q) { return !q.secured && Math.hypot(q.cx - x, q.cz - z) < q.r1 + 40; })) return false;
    var L = BC.life && BC.life.list ? BC.life.list() : []; for (var i = 0; i < L.length; i++) { var p = L[i]; if (!p.hide && !p.zh && Math.abs(p.x - x) < 30 && Math.abs(p.z - z) < 30) return false; }
    return true; }
  function openSpot(x0, z0, r0, r1, mal) {
    for (var k = 0; k < 60; k++) { var a = Math.random() * 6.283, d = rnd(r0, r1), x = x0 + Math.sin(a) * d, z = z0 + Math.cos(a) * d;
      if (inside(x, z) || (W.waterDist && W.waterDist(x, z) < 4) || (W.roadNear && (function () { var rn = W.roadNear(x, z); return rn && rn[0] < rn[2].hw + 1.5; })())) continue;
      var g = W.groundAt(x, z), s = Math.max(Math.abs(W.groundAt(x + 2, z) - g), Math.abs(W.groundAt(x, z + 2) - g)); if (s > 1.0) continue;
      if (Math.abs(RP.floorUnder(x, z, g + 1.5, 0.3) - g) > 0.4) continue;   // (nothing standing there: a wall, a hut)
      var ppl = (BC.game && BC.game.npcs) || []; if (ppl.some(function (n) { return Math.hypot(n.x - x, n.z - z) < 16; })) continue;
      if (mal && !malOK(x, z)) continue;
      return [x, g, z]; }
    return null; }
  // ---------------- the events ----------------
  var KINDS = {
    outbreak: { out: true, title: '🦠 Malware outbreak', len: 150,
      can: function () { var g = game(); return g && g.malware !== 'off' && BC.Combat && BC.Combat.spawn; },
      start: function (E) { var p = openSpot(me.x, me.z, 40, 80, 1); if (!p) return false; E.p = p; var lv = BC.game.lvl ? BC.game.lvl() : 1, n = 4 + Math.min(4, Math.floor(lv / 3)), L = [];
        var types = lv < 4 ? ['virus', 'worm', 'adware'] : lv < 9 ? ['virus', 'worm', 'trojan', 'spyware', 'adware'] : ['trojan', 'spyware', 'rootkit', 'ransomware', 'worm'];
        for (var i = 0; i < n; i++) { var a = i / n * 6.283, x = p[0] + Math.sin(a) * rnd(2, 6), z = p[2] + Math.cos(a) * rnd(2, 6); if (inside(x, z)) { x = p[0]; z = p[2]; } if (BC.Combat.openAt && !BC.Combat.openAt(x, z, 0.5)) { x = p[0]; z = p[2]; } var e = BC.Combat.spawn(pick(types), Math.max(1, lv + Math.floor(rnd(-1, 2))), x, z); if (e) L.push(e); }
        E.foes = L; E.sub = n + ' malware broke out of a hacked smart sprinkler controller. Clear them before they spread!'; return L.length > 0; },
      tick: function (E) { var left = E.foes.filter(function (e) { return e.alive; }).length; E.info = left + ' left'; if (!left) return 'win'; },
      win: function () { reward(40, 25); return 'Outbreak contained! +40 XP +25 bits'; } },
    drop: { out: true, title: '📦 Data drop', len: 90,
      can: function () { return true; },
      start: function (E) { var g = game(), mw = g && g.malware !== 'off' && BC.Combat && BC.Combat.spawn, p = mw ? openSpot(me.x, me.z, 45, 90, 1) : null; if (!p) { mw = false; p = openSpot(me.x, me.z, 45, 90); } if (!p) return false; E.p = p; E.fall = 0; E.foes = [];
        if (mw) for (var i = 0; i < 2; i++) E.foes.push(BC.Combat.spawn(pick(['virus', 'adware', 'worm']), Math.max(1, BC.game.lvl ? BC.game.lvl() : 1), p[0] + rnd(-4, 4), p[2] + rnd(-4, 4)));
        E.sub = 'A data packet from the school server is coming down. Get to it before it corrupts!'; return true; },
      tick: function (E) { if (Math.hypot(me.x - E.p[0], me.z - E.p[2]) < 2.2 && Math.abs(me.y - E.p[1]) < 2.5) return 'win'; },
      win: function () { reward(25, 40); return 'Data packet recovered! +25 XP +40 bits'; } },
    ball: { out: true, title: '🏉 Ball over the hedge', len: 150,
      can: function () { var P = (BC.ESTATE_SITES || {}).pitches; return P && P[2] && Math.hypot(me.x - P[2].x, me.z - P[2].z) < 220; },
      start: function (E) { var P = BC.ESTATE_SITES.pitches[2], p = openSpot(P.x, P.z, 45, 75); if (!p) return false; E.p = p;
        E.sub = 'The Medallions have hoofed a ball into the long grass by the pitches. Find it for them!'; return true; },
      tick: function (E) { if (Math.hypot(me.x - E.p[0], me.z - E.p[2]) < 2.0) return 'win'; },
      win: function () { reward(20, 10); return 'Ball found - “Cheers!” shouts the coach. +20 XP +10 bits'; } },
    drill: { out: false, title: '🔔 Fire drill', len: 100,
      can: function () { return inside(me.x, me.z); },
      start: function (E) { E.p = [-12, W.groundAt(-12, 22), 22]; BC.lifeRush = T + 100; try { if (BC.Audio && BC.Audio.play) BC.Audio.play('ach'); } catch (e) {}
        E.sub = 'The fire alarm! Walk - don’t run - out to the assembly point on the front lawn.'; return true; },
      tick: function (E) { if (!inside(me.x, me.z) && Math.hypot(me.x - E.p[0], me.z - E.p[2]) < 12) return 'win'; },
      win: function () { reward(20, 5); return 'Out in good time - everyone accounted for. +20 XP'; } },
    lost: { out: false, title: '🎧 Lost property', len: 180,
      can: function () { return inside(me.x, me.z) && BC.life && BC.life.list().some(function (p) { return p.R && inside(p.hx, p.hz); }); },
      start: function (E) { var L = BC.life.list().filter(function (p) { return p.R && !p.sit && !p.hide && !p.zh && inside(p.hx, p.hz) && Math.hypot(p.hx - me.x, p.hz - me.z) > 14 && Math.hypot(p.hx - me.x, p.hz - me.z) < 70; }); if (!L.length) return false;
        var h = pick(L), a = Math.random() * 6.283, x = h.hx + Math.sin(a) * rnd(1, 4), z = h.hz + Math.cos(a) * rnd(1, 4), y = RP.floorUnder(x, z, h.y + 0.6, 0.15); if (Math.abs(y - h.y) > 0.4) { x = h.hx; z = h.hz; y = h.y; }
        var owner = BC.lifeName ? BC.lifeName(h, BC.life.list().indexOf(h)) : 'A pupil', thing = pick(['AirPods', 'calculator', 'lunch card', 'USB stick', 'PE bag', 'pencil case', 'phone', 'library book']);
        var zn = BC.zoneAt ? BC.zoneAt(x, y + 0.1, z) : null, where = zn && zn.dept ? 'near ' + zn.dept.name : 'in one of the corridors';
        E.p = [x, y, z]; E.thing = thing; E.owner = owner; E.sub = owner + ' has lost their ' + thing + ' ' + where + '. Can you find it?'; return true; },
      tick: function (E) { if (Math.hypot(me.x - E.p[0], me.z - E.p[2]) < 1.6 && Math.abs(me.y - E.p[1]) < 1.5) return 'win'; },
      win: function (E) { reward(25, 10); return 'Found the ' + E.thing + ' - ' + E.owner + ' says thanks! +25 XP +10 bits'; } }
  };
  // ---------------- the director ----------------
  function startOne() {
    var out = !inside(me.x, me.z), D = BC.day, sch = !D || D.school(), nt = D && D.night(), list = Object.keys(KINDS).filter(function (k) { var K = KINDS[k];
      if ((k === 'drill' || k === 'lost') && !sch) return false; if (k === 'ball' && D && !D.sportOn()) return false; return K.out === out && K.can(); });   // (v272: the school's own events in school hours)
    if (nt && list.indexOf('outbreak') >= 0 && Math.random() < 0.7) list = ['outbreak'];   // (NullSec's malware is busiest at night)
    if (!list.length) return; var k = pick(list), K = KINDS[k], E = { k: k, K: K, t0: T, info: '' };
    if (!K.start(E)) return; EV = E; done++;
    toast('<b>' + K.title + '</b><small>' + E.sub + '</small>', 6000); try { if (BC.Audio && BC.Audio.play) BC.Audio.play('good'); } catch (e) {} }
  function finish(ok) { var E = EV; EV = null;
    // (v311) an outbreak missed burns itself out: whatever malware is left of an event goes with it, never left loose for good
    if (E && E.foes && BC.Combat && BC.Combat.remove) E.foes.forEach(function (e) { if (e && e.alive) BC.Combat.remove(e); }); nextAt = playT + rnd(200, 330) * (BC.day && BC.day.night() ? 0.55 : 1);
    if (ok) { toast('✅ <b>' + E.K.title.replace(/^\S+\s/, '') + '</b><small>' + E.K.win(E) + '</small>', 4200); try { if (BC.Audio && BC.Audio.play) BC.Audio.play('win'); } catch (e) {} }
    else toast('⌛ <b>' + E.K.title.replace(/^\S+\s/, '') + '</b><small>' + (E.k === 'outbreak' ? 'The malware slipped back into the network - missed this time.' : 'Missed this time - there will be another.') + '</small>', 2600); }
  function update(m, dt, t) {
    T = t; if (!RP && BC.replica && BC.replica.W) { RP = BC.replica; W = RP.W; R = RP.R; me = RP.me; } if (!RP || !BC.gameOn || !game()) { card(); return; }
    var calm = (BC.cine && BC.cine.on) || me.fly || (BC.game.busyNow && BC.game.busyNow());
    if (!calm) playT += dt;
    if (EV) { var r = EV.K.tick(EV); if (r === 'win') finish(true); else if (T - EV.t0 > EV.K.len) finish(false); }
    else if (!calm && playT > nextAt) { nextAt = playT + 30; startOne(); }   // (if nothing could start here, try again in a little while)
    card(); }
  // the card at the top: what, the time left, how far and which way
  function card() {
    if (!UI) { UI = document.createElement('div'); UI.id = 'evCard'; UI.hidden = true; document.body.appendChild(UI);
      var st = document.createElement('style'); st.textContent = '#evCard{position:fixed;top:58px;left:50%;transform:translateX(-50%);z-index:5;pointer-events:none;background:rgba(14,20,34,.82);border:1px solid #ffd23f;color:#fff;font:600 13px system-ui;padding:6px 12px;border-radius:12px;white-space:nowrap}#evCard small{color:#ffe9a8;font-weight:500;margin-left:8px}#evCard .ar{display:inline-block;margin-left:6px;transition:transform .2s}'; document.head.appendChild(st); }
    if (!EV || !BC.gameOn) { if (!UI.hidden) UI.hidden = true; return; }
    var left = Math.max(0, EV.K.len - (T - EV.t0)), d = Math.hypot(EV.p[0] - me.x, EV.p[2] - me.z), c = RP.cam, ang = 0;
    if (c) { var fx = c.target[0] - c.eye[0], fz = c.target[2] - c.eye[2], tx = EV.p[0] - c.eye[0], tz = EV.p[2] - c.eye[2]; ang = Math.atan2(fx * tz - fz * tx, fx * tx + fz * tz) * 180 / Math.PI; }
    var html = EV.K.title + '<small>' + Math.floor(left / 60) + ':' + ('0' + Math.floor(left % 60)).slice(-2) + (EV.info ? ' · ' + EV.info : '') + ' · ' + Math.round(d) + ' m</small><span class="ar" style="transform:rotate(' + Math.round(ang) + 'deg)">⬆</span>';
    if (UI._h !== html) { UI.innerHTML = html; UI._h = html; } UI.hidden = false; }
  // the column of light where it is (and the packet coming down, the ball, the lost thing)
  function prims() { if (MESH) return; MESH = { cyl: R.prim('ev_cyl', BC.P.cyl(18)), oct: R.prim('ev_oct', BC.P.octa()), sph: R.prim('ev_sph', BC.P.sphere(14)), box: R.prim('ev_box', BC.P.box()) }; }
  function draw() { if (!EV || !BC.gameOn || me.fly) return; prims(); var p = EV.p, k = EV.k, s = 0.5 + 0.5 * Math.sin(T * 3);
    if (k === 'drop') { var age = T - EV.t0, h = Math.max(0, 40 - age * 3); R.draw(MESH.box, M4.trs(p[0], p[1] + 0.5 + h + 0.1 * s, p[2], T, 0.7, 0.7, 0.7), [0.2, 0.9, 1], 1.6); }
    else if (k === 'ball') R.draw(MESH.sph, M4.trs(p[0], p[1] + 0.12, p[2], 0.4, 0.3, 0.19, 0.19), [0.96, 0.94, 0.88], 0.2);
    else if (k === 'lost') R.draw(MESH.box, M4.trs(p[0], p[1] + 0.06, p[2], 0.7, 0.22, 0.08, 0.14), EV.thing === 'library book' ? [0.6, 0.15, 0.15] : [0.92, 0.92, 0.95], 0.4);
    R.draw(MESH.oct, M4.trs(p[0], p[1] + (k === 'drill' ? 3.2 : 2.2) + 0.15 * s, p[2], T * 2, 0.35, 0.55, 0.35), k === 'outbreak' ? [1, 0.3, 0.35, 1] : [1, 0.82, 0.25, 1], 1.8); }
  function alpha() { if (!EV || !BC.gameOn || me.fly || !MESH) return; var p = EV.p, d = Math.hypot(p[0] - me.x, p[2] - me.z); if (d < 3) return;
    var col = EV.k === 'outbreak' ? [1, 0.25, 0.3] : EV.k === 'drill' ? [1, 0.45, 0.2] : [1, 0.85, 0.3], a = Math.min(0.32, 0.08 + d / 200);
    R.draw(MESH.cyl, M4.trs(p[0], p[1] + 25, p[2], 0, 1.1, 50, 1.1), [col[0], col[1], col[2], a], 1); }
  BC.hooks = BC.hooks || []; BC.hooks.push({ update: update, draw: function () { draw(); }, alpha: function () { alpha(); } });
  BC.Events = { now: function () { return EV ? { k: EV.k, p: EV.p, left: EV.K.len - (T - EV.t0) } : null; }, start: function (k) { if (EV) return false; var K = KINDS[k]; if (!K || !K.can()) return false; var E = { k: k, K: K, t0: T, info: '' }; if (!K.start(E)) return false; EV = E; toast('<b>' + K.title + '</b><small>' + E.sub + '</small>', 6000); return true; }, count: function () { return done; }, end: function (ok) { if (EV) finish(!!ok); } };
})(window.BC = window.BC || {});
