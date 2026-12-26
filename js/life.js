/* Life about the school (v233): pupils on the move - walking the corridors, crossing the courtyard and the front of the school,
   sitting at the tables at lunch and queueing at the servery - and cars coming and going up the drive. They are scenery, not
   people you talk to (those are the named pupils, the teachers and the story's cast in js/play.js): no colliders, they step round
   you, and they are drawn only while the game is being played. */
(function (BC) {
  'use strict';
  var M4 = BC.M4, RP = null, W = null, R = null, me = null, T = 0, LIFE = [], CARS = [], built = false;
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  var rnd = rng(4242);
  function look(i) {   // a pupil in the ERGS uniform, a robot like every pupil in the game
    var O = BC.Char && BC.Char.OPTIONS; if (!O) return null; var r = rng(7001 + i * 37), fem = r() < 0.5;
    return { body: ['bot', 'bot', 'mech'][Math.floor(r() * 3)], eyes: O.eyes[Math.floor(r() * O.eyes.length)].id, hat: ['none', 'none', 'none', 'quiff', 'bun', 'spikes', 'headphones'][Math.floor(r() * 7)],
      back: r() < 0.6 ? 'pack' : 'none', pattern: 'uniform', skirt: fem, iris: O.irises[Math.floor(r() * O.irises.length)],
      c1: ['#9aa6b2', '#dfe6e9', '#54a0ff', '#1dd1a1', '#ff9f43', '#c8a2ff', '#ee5253', '#feca57'][Math.floor(r() * 8)], c2: '#ffffff', c3: '#2d3436', scale: (0.82 + r() * 0.12) * 0.69 }; }
  function gymLook(i) {   // (v249) a pupil in PE kit: the classic humanoid bot, games shirt and shorts, socks and trainers
    // (v250: all sorts - the school's red, white and navy games kit and their own gym gear in other colours, shorts or leggings,
    //  caps, headphones, buns; tall and short, broad and slim)
    var r = rng(1 + ((i + 3) * 2654435761) % 2147483646), b = look(700 + i * 7); r(); r(); r(); if (!b) return null; b.body = 'bot'; b.pattern = 'pe'; b.back = 'none'; b.skirt = false;
    function pk(a) { return a[Math.floor(r() * a.length)]; }
    b.shirt = pk(['#c8202f', '#f2f2ee', '#1b2142', '#c8202f', '#2f6fb3', '#2e9e5b', '#f2b830', '#2b2d31', '#8e5aa8', '#e67e22']);
    b.shortsCol = pk(['#1b2142', '#1b2142', '#16171a', '#2b2d31', '#c8202f', '#3a3f46']); b.long = r() < 0.3; b.sockCol = pk(['#f2f2ee', '#f2f2ee', '#1b2142', '#16171a']);
    b.hat = pk(['none', 'none', 'none', 'headphones', 'bun', 'cap', 'spikes', 'quiff']); b.slim = r() < 0.3;
    b.c1 = pk(['#9aa6b2', '#dfe6e9', '#54a0ff', '#1dd1a1', '#ff9f43', '#c8a2ff', '#ee5253', '#feca57', '#2d3436', '#ff6b81']);
    b.scale = (0.78 + r() * 0.2) * 0.69; return b; }
  // where a pupil can stand: a floor at this level, nothing solid from the knees to the head, not in the water
  function solid(x, z, y0, y1, pad) { var L = RP.nearAll(x, z, pad + 0.05);
    for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.kind === 3 || c.kind === 4 || c.kind === 5 || c.kind === 6 || c.off) continue; if (c.y1 <= y0 || c.y0 >= y1) continue;
      var l = W.cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw + pad && Math.abs(l[1]) <= c.hd + pad) return true; } return false; }
  function okAt(x, z, y) { var f = RP.floorUnder(x, z, y + 0.4, 0.15); if (Math.abs(f - y) > 0.3) return false; if (W.waterDist && W.waterDist(x, z) < 1.2 && y < W.groundAt(x, z) + 0.5) return false;
    return !solid(x, z, y + 0.15, y + 1.55, 0.26); }
  function lineOK(x0, z0, x1, z1, y) { var n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.4)); for (var i = 1; i <= n; i++) { var u = i / n; if (!okAt(x0 + (x1 - x0) * u, z0 + (z1 - z0) * u, y)) return false; } return true; }
  function spot(x0, z0, y, R0) { for (var k = 0; k < 60; k++) { var a = rnd() * 6.283, d = k === 0 ? 0 : rnd() * R0, x = x0 + Math.sin(a) * d, z = z0 + Math.cos(a) * d, f = RP.floorUnder(x, z, y + 0.6, 0.15);
      if (Math.abs(f - y) < 0.35 && okAt(x, z, f)) return [x, f, z]; } return null; }
  function walker(p, R0, i) { var lk = look(LIFE.length + 11 * i); if (!lk) return; LIFE.push({ x: p[0], y: p[1], z: p[2], ry: rnd() * 6.283, hx: p[0], hz: p[2], R: R0, sp: 0.95 + rnd() * 0.35, tgt: null, t: rnd() * 4, look: lk, seed: rnd() * 20, walk: 0 }); }
  // ---- (v269) games on the sports area (world.js's frame: the hockey pitch 60.4 x 104 m from its corner, the MUGA 43 m on below it, the
  //      two tennis courts beside the MUGA): football on the MUGA, a rally on each tennis court, and - once the malware is cleared off
  //      it - a game of hockey on the pitch. (v270) Real matches: two kits and the keepers in their own colours, a referee; the MUGA's
  //      game played end to end between its goals; a player on the ball dribbles at the defence, passes to the team-mate in space, shoots
  //      from range; the keeper sets himself and saves - or it's a goal, the scorer mobbed, and kick-off again from the centre spot.
  //      And on the rugby field by Castle Lane, two matches: forwards and backs, the ball carried and passed back down the line, tackles,
  //      rucks, scrums, tries and the kick-off after them.
  var SP_TL = [49, -306], SP_U = [0.9597, 0.2813], SP_V = [-0.2813, 0.9597], GAMES = [], BALLM = null, STKM = null;
  function spW(s, t) { return [SP_TL[0] + SP_U[0] * s + SP_V[0] * t, SP_TL[1] + SP_U[1] * s + SP_V[1] * t]; }
  var SP_ANG = Math.atan2(SP_U[0], SP_U[1]);   // (the heading of +s)
  function heading(ds, dt2) { var wx = SP_U[0] * ds + SP_V[0] * dt2, wz = SP_U[1] * ds + SP_V[1] * dt2; return Math.atan2(wx, wz); }
  function player(sport, i, team, kit) { var lk = gymLook(40 + i + (sport === 'hockey' ? 30 : sport === 'tennis' ? 60 : sport === 'rugby' ? 140 : 0)); if (!lk) return null;
    if (kit) { lk.shirt = kit[0]; lk.shortsCol = kit[1]; lk.sockCol = kit[2]; lk.long = false; if (lk.hat === 'headphones' || lk.hat === 'cap') lk.hat = 'none'; }
    else if (sport !== 'tennis') lk.shirt = team ? '#f2f2ee' : '#c8202f';
    var p = { sport: sport, team: team, look: lk, seed: rnd() * 20, walk: 0, ry: 0, x: 0, y: 0, z: 0, s: 0, t: 0, fx: 0, fy: 0, vx: 0, vy: 0, fa: 0, cd: 0 }; LIFE.push(p); return p; }
  // a field: x along its length (team 0 attacks +x), y across it; w(x, y) its world point
  function fieldSP(axis, cs, ct, HL, HW, gw, gh) { return { HL: HL, HW: HW, gw: gw, gh: gh, w: function (x, y) { return axis === 's' ? spW(cs + x, ct + y) : spW(cs + y, ct + x); } }; }
  function fieldPitch(S) { var c = Math.cos(S.a), sn = Math.sin(S.a); return { HL: S.Z, HW: S.X, IG: S.G, gw: 2.8, gh: 3, w: function (x, y) { return [S.x + y * c + x * sn, S.z - y * sn + x * c]; } }; }
  function dirOf(p) { return p.dir != null ? p.dir : (p.team ? -1 : 1); }   // (v270: the way he attacks - the teams change ends at half time)
  function turnTo(p, a, dt) { var d = ((a - p.fa + Math.PI * 3) % (Math.PI * 2)) - Math.PI; p.fa += Math.max(-9 * dt, Math.min(9 * dt, d)); }
  function near(L, x, y, pred) { var b = null, bd = 1e9; L.forEach(function (q) { if (pred && !pred(q)) return; var d = Math.hypot(q.fx - x, q.fy - y); if (d < bd) { bd = d; b = q; } }); return b; }
  function moveTo(p, tx, ty, sp, dt) { var dx = tx - p.fx, dy = ty - p.fy, d = Math.hypot(dx, dy), dvx = 0, dvy = 0;
    if (d > 0.08) { var v = Math.min(sp, d * 2.2); dvx = dx / d * v; dvy = dy / d * v; }
    var k = Math.min(1, dt * 5); p.vx += (dvx - p.vx) * k; p.vy += (dvy - p.vy) * k; p.fx += p.vx * dt; p.fy += p.vy * dt;
    var spd = Math.hypot(p.vx, p.vy); if (spd > 0.3) turnTo(p, Math.atan2(p.vy, p.vx), dt); p.walk = Math.min(1.6, spd / 2.6); p.gait = (p.gait || 0) + dt * (0.55 + spd * 0.13); return d; }
  function face(p, x, y) { p.fa = Math.atan2(y - p.fy, x - p.fx); }
  function toast(G, msg) { if (BC.game && BC.game.toast && G.P[0] && Math.hypot(G.P[0].x - me.x, G.P[0].z - me.z) < 75) BC.game.toast(msg, 3200); }
  // ---------------- football and hockey ----------------
  function teamMatch(kind, F, kits, names) {
    var G = { kind: kind, F: F, P: [], ball: { x: 0, y: 0, vx: 0, vy: 0, h: 0, vh: 0, own: null, roll: 0 }, phase: 'kick', pt: 3, score: [0, 0], kickTeam: 0, on: true, names: names };
    var FORM = kind === 'football' ? [['gk', -0.95, 0], ['def', -0.55, -0.38], ['def', -0.55, 0.38], ['mid', -0.15, -0.5], ['mid', -0.15, 0.5], ['fwd', 0.25, 0.05]]
      : [['gk', -0.97, 0], ['def', -0.62, -0.35], ['def', -0.62, 0.35], ['mid', -0.25, 0], ['mid', -0.05, -0.55], ['mid', -0.05, 0.55], ['fwd', 0.3, 0]];
    for (var tm = 0; tm < 2; tm++) FORM.forEach(function (f, j) { var p = player(kind, j + tm * 20 + (kind === 'hockey' ? 100 : 0), tm, f[0] === 'gk' ? kits[2 + tm] : kits[tm]); if (!p) return;
      p.role = f[0]; p.dir = tm ? -1 : 1; p.home0 = [f[1] * F.HL, f[2] * F.HW]; p.home = [p.home0[0] * p.dir, p.home0[1] * p.dir]; p.fx = p.home[0]; p.fy = p.home[1]; p.fa = tm ? Math.PI : 0; G.P.push(p); });
    if (kind === 'football') { var rf = player('ref', 77, 2, ['#16171a', '#16171a', '#16171a']); if (rf) { rf.role = 'ref'; rf.fx = 0; rf.fy = F.HW * 0.6; G.ref = rf; } }
    G.dir0 = 1; G.HALF = kind === 'football' ? 300 : 360; G.MINS = kind === 'football' ? 20 : 30; G.clock = 0; G.half = 1; G.firstKick = 0; G.kits = kits;
    GAMES.push(G); return G; }
  function teamStep(G, dt) {
    var F = G.F, B = G.ball, P = G.P, FB = G.kind === 'football'; G.pt -= dt;
    var gk = [P.filter(function (p) { return p.team === 0 && p.role === 'gk'; })[0], P.filter(function (p) { return p.team === 1 && p.role === 'gk'; })[0]];
    P.forEach(function (p) { p.cd = Math.max(0, p.cd - dt); p.stun = Math.max(0, (p.stun || 0) - dt); p.down = Math.max(0, (p.down || 0) - dt); });
    // the ball
    if (B.own) { var o = B.own; B.x = o.fx + Math.cos(o.fa) * (FB ? 0.45 : 0.65); B.y = o.fy + Math.sin(o.fa) * (FB ? 0.45 : 0.65); B.vx = o.vx; B.vy = o.vy; B.h = o.hold ? 1.0 : 0; B.vh = 0; B.roll += Math.hypot(o.vx, o.vy) * dt / 0.11; }
    else { B.x += B.vx * dt; B.y += B.vy * dt; B.roll = (B.roll || 0) + Math.hypot(B.vx, B.vy) * dt / 0.11;
      if (B.h > 0 || B.vh > 0) { B.vh -= 9.8 * dt; B.h += B.vh * dt; if (B.h < 0) { B.h = 0; B.vh = Math.abs(B.vh) * 0.4; if (B.vh < 0.7) B.vh = 0; } }
      var dmp = Math.pow(B.h > 0.05 ? 0.9 : (FB ? 0.55 : 0.62), dt); B.vx *= dmp; B.vy *= dmp;
      if (Math.abs(B.y) > F.HW - 0.3) { B.y = Math.sign(B.y) * (F.HW - 0.3); B.vy = -B.vy * 0.5; } }
    if (G.phase === 'play' && !B.own && Math.abs(B.x) > F.HL) {
      var sgn = Math.sign(B.x), sc = sgn === G.dir0 ? 0 : 1, defT = 1 - sc;
      if (Math.abs(B.y) < F.gw && B.h < F.gh) { G.score[sc]++; G.cheerT = T; whistle(G, 1); G.phase = 'goal'; G.pt = 4.5; G.scorer = B.last; G.kickTeam = 1 - sc; B.vx *= 0.1; B.vy *= 0.1; B.x = Math.sign(B.x) * (F.HL + 0.6);
        toast(G, (FB ? '⚽' : '🏑') + ' <b>GOAL!</b><small>' + G.names[0] + ' ' + G.score[0] + ' - ' + G.score[1] + ' ' + G.names[1] + '</small>'); }
      else if (B.last && B.last.team === defT && FB) { whistle(G, 1); G.phase = 'corner'; G.pt = 3; G.setT = sc; G.mark = [sgn * (F.HL - 0.4), (B.y >= 0 ? 1 : -1) * (F.HW - 0.5)]; B.vx = B.vy = 0; B.h = 0; B.x = G.mark[0]; B.y = G.mark[1]; }   // (v270: off a defender - a corner)
      else { var keeper = gk[defT]; B.x = sgn * (F.HL - 1.0); B.y = 0; B.vx = B.vy = 0; B.h = 0; if (keeper) { B.own = keeper; keeper.hold = 1.6; } } }
    var bOwnT = B.own ? B.own.team : -1;
    if (G.phase === 'goal') {
      P.forEach(function (p) { if (p.role === 'gk') { moveTo(p, -dirOf(p) * (F.HL - 0.8), 0, 2, dt); return; }
        if (G.scorer && p.team === G.scorer.team) { if (p === G.scorer) moveTo(p, Math.sign(B.x) * (F.HL - 6), F.HW * 0.6 * (p.fy > 0 ? 1 : -1), 4.5, dt); else moveTo(p, G.scorer.fx - dirOf(p) * 1.2, G.scorer.fy + ((p.seed * 7) % 3 - 1) * 1.1, 5, dt); p.cheer = true; }
        else { moveTo(p, p.home[0] * 0.5, p.home[1], 1.6, dt); p.cheer = false; } });
      if (G.pt <= 0) { G.phase = 'kick'; G.pt = 3.5; B.own = null; B.x = 0; B.y = 0; B.vx = B.vy = 0; B.h = 0; P.forEach(function (p) { p.cheer = false; }); } }
    else if (G.phase === 'corner' || G.phase === 'free') {   // (v270) a set piece: the taker to the ball, their forwards into the box, the defence marking, the keeper on his line
      var tk = near(P, G.mark[0], G.mark[1], function (q) { return q.team === G.setT && q.role !== 'gk'; }), gx0 = -dirOf(P.filter(function (q) { return q.team !== G.setT; })[0] || P[0]) * F.HL;
      P.forEach(function (p) { var d = dirOf(p);
        if (p === tk) { moveTo(p, G.mark[0] - Math.cos(Math.atan2(-G.mark[1], gx0 - G.mark[0])) * 0.6, G.mark[1] - Math.sin(Math.atan2(-G.mark[1], gx0 - G.mark[0])) * 0.6, 3.5, dt); face(p, gx0, 0); return; }
        if (p.role === 'gk') { moveTo(p, -d * (F.HL - 0.6), 0, 3, dt); face(p, G.mark[0], G.mark[1]); return; }
        var k = (p.home0[1] / F.HW), att = p.team === G.setT, near0 = Math.abs(G.mark[0] - gx0) < 20;
        var tx = near0 ? gx0 - Math.sign(gx0) * (att ? 4 + Math.abs(k) * 4 : 2.5 + Math.abs(k) * 3) : G.mark[0] - d * (att ? 3 : 0) + p.home[0] * 0.3, ty = near0 ? k * 5 : p.home[1] * 0.7;
        if (!att && G.phase === 'free' && near0 && Math.abs(k) < 0.45) { var ang = Math.atan2(-G.mark[1], gx0 - G.mark[0]); tx = G.mark[0] + Math.cos(ang) * 4.5; ty = G.mark[1] + Math.sin(ang) * 4.5 + k * 1.2; }   // (a wall)
        moveTo(p, Math.max(-F.HL + 0.5, Math.min(F.HL - 0.5, tx)), Math.max(-F.HW + 0.5, Math.min(F.HW - 0.5, ty)), 3.4, dt); face(p, G.mark[0], G.mark[1]); });
      B.own = null; B.x = G.mark[0]; B.y = G.mark[1]; B.vx = B.vy = 0; B.h = 0;
      if (G.pt <= 0 && tk) { var wasFree = G.phase === 'free', near1 = Math.abs(G.mark[0] - gx0) < 18; G.phase = 'play'; tk.kickT = T; B.last = tk; tk.cd = 0.8;
        var tg2 = P.filter(function (q) { return q.team === G.setT && q !== tk && q.role !== 'gk'; }).sort(function (a, b) { return Math.abs(a.fx - gx0) - Math.abs(b.fx - gx0); })[Math.floor(rnd() * 2)];
        if (wasFree && near1 && rnd() < 0.6) { var ay2 = (rnd() < 0.5 ? -1 : 1) * F.gw * (0.4 + rnd() * 0.5), dx7 = gx0 - B.x, dy7 = ay2 - B.y, d7 = Math.hypot(dx7, dy7); B.vx = dx7 / d7 * 17; B.vy = dy7 / d7 * 17; B.vh = 2.6; B.shot = tk.team; B.saved = rnd() < 0.5 ? 1 : 0; B.to = null; }   // (a free kick at goal, over the wall)
        else if (tg2) { var dx6 = tg2.fx - B.x, dy6 = tg2.fy - B.y, d6 = Math.hypot(dx6, dy6) || 1, sp6 = Math.min(15, 6 + d6 * 0.5); B.vx = dx6 / d6 * sp6; B.vy = dy6 / d6 * sp6; B.vh = near1 && !wasFree ? 5 + rnd() * 1.5 : (d6 > 14 ? 3 : 0); B.to = tg2; } } }
    else if (G.phase === 'kick') {
      var set = true; P.forEach(function (p) { var hx = p.home[0], hy = p.home[1]; if (p.role === 'fwd' && p.team === G.kickTeam) { hx = -dirOf(p) * 0.4; hy = 0; } else if (p.role !== 'gk') hx = Math.min(-1.5, Math.max(-F.HL, hx * dirOf(p))) * dirOf(p);
        if (moveTo(p, hx, hy, 3.2, dt) > 0.6) set = false; if (Math.hypot(p.vx, p.vy) < 0.3) face(p, 0, 0); });
      B.x = 0; B.y = 0; B.vx = B.vy = 0;
      if (G.pt <= 0 && (set || G.pt < -4)) { var kf = P.filter(function (p) { return p.team === G.kickTeam && p.role === 'fwd'; })[0], km = near(P, -dirOf(kf || P[0]) * 8, 0, function (q) { return q.team === G.kickTeam && q.role === 'mid'; });
        G.phase = 'play'; if (kf && km) { kf.kickT = T; B.last = kf; var dx = km.fx - B.x, dy = km.fy - B.y, dd = Math.hypot(dx, dy) || 1; B.vx = dx / dd * 8; B.vy = dy / dd * 8; B.to = km; } } }
    else {   // ---- open play ----
      var own = B.own, att = own ? own.team : -1;
      if (own && own.role === 'gk' && own.hold > 0) { own.hold -= dt; own.vx *= 0.8; own.vy *= 0.8; face(own, 0, own.fy);
        if (own.hold <= 0) { var tgt = near(P, own.fx + dirOf(own) * 12, own.fy, function (q) { return q.team === own.team && q.role === 'def'; }) || near(P, 0, 0, function (q) { return q.team === own.team && q.role !== 'gk'; });
          if (tgt) { own.kickT = T; B.own = null; B.last = own; var dx2 = tgt.fx - B.x, dy2 = tgt.fy - B.y, d2 = Math.hypot(dx2, dy2) || 1, sp2 = Math.min(14, 5 + d2 * 0.6); B.vx = dx2 / d2 * sp2; B.vy = dy2 / d2 * sp2; B.vh = FB && d2 > 15 ? 4 : 0; B.to = tgt; own.cd = 0.8; } } }
      else if (own) {   // on the ball: run at them, then pass or shoot
        var gx = dirOf(own) * F.HL, opp = near(P, own.fx, own.fy, function (q) { return q.team !== own.team && q.role !== 'gk'; }), od = opp ? Math.hypot(opp.fx - own.fx, opp.fy - own.fy) : 99;
        var tx = gx, ty = own.fy * 0.55; if (opp && od < 3 && dirOf(own) * (opp.fx - own.fx) > -0.5) { var side = (own.fy - opp.fy) >= 0 ? 1 : -1; ty = own.fy + side * 4; tx = own.fx + dirOf(own) * 2; }
        moveTo(own, tx, Math.max(-F.HW + 1.5, Math.min(F.HW - 1.5, ty)), FB ? 4.1 : 4.4, dt);
        own.dec = (own.dec || 0) - dt; var dG = Math.hypot(gx - own.fx, own.fy);
        if (own.dec <= 0) { own.dec = 0.45 + rnd() * 0.7;
          if (dG < (FB ? 13 : 14.6) && rnd() < 0.45) {   // a shot
            var ay = (rnd() < 0.5 ? -1 : 1) * F.gw * (0.35 + rnd() * 0.55), dx3 = gx + dirOf(own) * 1.5 - B.x, dy3 = ay - B.y, d3 = Math.hypot(dx3, dy3), sp3 = FB ? 15 + rnd() * 5 : 15 + rnd() * 4;
            B.own = null; B.vx = dx3 / d3 * sp3; B.vy = dy3 / d3 * sp3; B.vh = FB ? 1.5 + rnd() * 3 : (rnd() < 0.3 ? 2 : 0); B.shot = own.team; B.saved = rnd() < 0.66 ? 1 : 0; B.last = own; own.kickT = T; own.cd = 0.8; B.to = null; }
          else if ((od < 2.6 && rnd() < 0.75) || rnd() < 0.3) {   // a pass: to the team-mate furthest on and most free
            var best = null, bs = -1e9; P.forEach(function (m) { if (m === own || m.team !== own.team || m.role === 'gk') return; var d4 = Math.hypot(m.fx - own.fx, m.fy - own.fy); if (d4 < 4 || d4 > 28) return;
              var mk = near(P, m.fx, m.fy, function (q) { return q.team !== own.team; }), free = mk ? Math.hypot(mk.fx - m.fx, mk.fy - m.fy) : 9, sc2 = dirOf(own) * (m.fx - own.fx) * 0.6 + Math.min(free, 6) * 1.5 - d4 * 0.15 + rnd() * 2;
              if (sc2 > bs) { bs = sc2; best = m; } });
            if (best) { var lx = best.fx + best.vx * 0.5, ly = best.fy + best.vy * 0.5, dx5 = lx - B.x, dy5 = ly - B.y, d5 = Math.hypot(dx5, dy5) || 1, sp5 = Math.max(7, Math.min(15, 4 + d5 * 0.9));
              B.own = null; B.vx = dx5 / d5 * sp5; B.vy = dy5 / d5 * sp5; B.vh = FB && d5 > 16 ? 3.5 : 0; B.to = best; B.last = own; own.kickT = T; own.cd = 0.7; B.shot = -1; } } } }
      // nobody on it: each side's nearest goes for it (the keeper too, near his goal); first there takes it
      var chase = [null, null];
      if (!B.own) { [0, 1].forEach(function (tm) { var tgt = B.to && B.to.team === tm ? B.to : near(P, B.x + B.vx * 0.35, B.y + B.vy * 0.35, function (q) { return q.team === tm && q.role !== 'gk' && !q.stun; }); chase[tm] = tgt; }); }
      else { var pr = near(P, B.own.fx, B.own.fy, function (q) { return q.team !== B.own.team && q.role !== 'gk' && !q.stun; }); if (pr) chase[pr.team] = pr; }
      P.forEach(function (p) {
        if (p === B.own || p.down) return; var d = dirOf(p);
        if (p.role === 'gk') {   // the keeper: off his line a step, across with the ball; to the shot; out for a loose ball in his area
          var gl = -d * F.HL, inc = B.shot === 1 - p.team && !B.own && B.vx * d < -2, ty2 = inc ? Math.max(-F.gw - 0.6, Math.min(F.gw + 0.6, B.y + B.vy * ((gl - B.x) / (B.vx || 1e-3)))) : Math.max(-F.gw * 0.8, Math.min(F.gw * 0.8, B.y * 0.3));
          var mine = !B.own && Math.abs(B.x - gl) < 6 && Math.abs(B.y) < F.gw + 4 && Math.hypot(B.vx, B.vy) < 6;
          if (mine) moveTo(p, B.x, B.y, 5, dt); else moveTo(p, gl + d * 1.0, ty2, inc ? 6.5 : 2.5, dt); if (!mine && !inc) face(p, B.x, B.y);
          p.ready = Math.abs(B.x - gl) < F.HL * 0.6;
          if (inc && Math.abs(B.x - gl) < 1.3 && Math.abs(B.y - p.fy) < (FB ? 1.25 : 1.0) && B.h < 2.2) { if (B.saved) { B.own = p; p.hold = 1.4; B.shot = -1; B.to = null; p.dive = T; } else { p.dive = T; B.saved = 0; } }
          if (mine && Math.hypot(B.x - p.fx, B.y - p.fy) < 0.6) { B.own = p; p.hold = 1.0; B.shot = -1; B.to = null; }
          return; }
        if (p === chase[p.team]) { var lead = B.own ? 0 : 0.3; moveTo(p, B.x + B.vx * lead, B.y + B.vy * lead, 5.3, dt);
          if (!B.own && p.cd <= 0 && Math.hypot(B.x - p.fx, B.y - p.fy) < 0.6 && B.h < 1.4 && Math.hypot(B.vx, B.vy) < (B.to === p ? 16 : 10)) { B.own = p; p.dec = 0.3 + rnd() * 0.5; B.shot = -1; B.to = null; }
          else if (FB && !B.own && p.cd <= 0 && B.h > 1.3 && B.h < 2.5 && Math.hypot(B.x - p.fx, B.y - p.fy) < 0.8) {   // (v270: a header - at goal near it, else on to a team-mate)
            var hg = dirOf(p) * F.HL, dgh = Math.abs(hg - p.fx); p.head = T; p.cd = 0.8; B.last = p; B.to = null;
            if (dgh < 12) { var hy = (rnd() - 0.5) * F.gw * 1.8, hl = Math.hypot(hg - B.x, hy - B.y); B.vx = (hg - B.x) / hl * 11; B.vy = (hy - B.y) / hl * 11; B.vh = 0.5; B.shot = p.team; B.saved = rnd() < 0.5 ? 1 : 0; }
            else { var hm = near(P, p.fx + dirOf(p) * 6, p.fy, function (q) { return q.team === p.team && q !== p && q.role !== 'gk'; }); if (hm) { var hl2 = Math.hypot(hm.fx - B.x, hm.fy - B.y) || 1; B.vx = (hm.fx - B.x) / hl2 * 8; B.vy = (hm.fy - B.y) / hl2 * 8; B.vh = 2; B.to = hm; } } }
          else if (B.own && B.own.team !== p.team && Math.hypot(B.own.fx - p.fx, B.own.fy - p.fy) < 0.85 && rnd() < 1.3 * dt) {   // the tackle
            var lost = B.own; lost.stun = 0.8; lost.cd = 0.8; p.kickT = T;
            if (rnd() < 0.14) { lost.down = 1.2; whistle(G, 1); G.phase = 'free'; G.pt = 2.6; G.setT = lost.team; G.mark = [B.x, B.y]; B.own = null; B.vx = B.vy = 0; return; }   // (v270: a foul - a free kick)
            if (rnd() < 0.5) { B.own = p; p.dec = 0.4; } else { B.own = null; var aa = rnd() * 6.283; B.vx = Math.cos(aa) * 5; B.vy = Math.sin(aa) * 5; } }
          return; }
        // off the ball: hold the shape, shifted up the field with the play, across towards the ball; forwards make runs
        var att2 = bOwnT === p.team, hx = p.home[0], hy = p.home[1];
        var tx2 = att2 ? hx + B.x * 0.5 + d * F.HL * (p.role === 'fwd' ? 0.35 : 0.15) : hx * 0.8 + B.x * 0.45 - d * F.HL * 0.08, ty3 = hy * (att2 ? 1.0 : 0.75) + B.y * (att2 ? 0.2 : 0.35) + Math.sin(T * 0.4 + p.seed) * 1.2;
        moveTo(p, Math.max(-F.HL + 2, Math.min(F.HL - 2, tx2)), Math.max(-F.HW + 1, Math.min(F.HW - 1, ty3)), Math.hypot(tx2 - p.fx, ty3 - p.fy) > 4 ? 4.2 : 1.8, dt);
        if (Math.hypot(p.vx, p.vy) < 0.4) face(p, B.x, B.y); });
    }
    if (G.ref) { var rf = G.ref, rx = Math.max(-F.HL + 3, Math.min(F.HL - 3, B.x - 3 * Math.sign(B.x || 1))), ry2 = B.y > 0 ? B.y - 7 : B.y + 7; moveTo(rf, rx, Math.max(-F.HW + 1, Math.min(F.HW - 1, ry2)), 3.6, dt); if (Math.hypot(rf.vx, rf.vy) < 0.5) face(rf, B.x, B.y); }
    apart(P, 0.75);
  }
  function apart(P, r) {   // (v270: nobody runs through anybody - two players closer than r ease apart)
    for (var i = 0; i < P.length; i++) for (var j = i + 1; j < P.length; j++) { var a = P[i], b = P[j]; if (a.bind && b.bind) continue; var dx = b.fx - a.fx, dy = b.fy - a.fy, d = Math.hypot(dx, dy);
      if (d < r && d > 1e-4) { var k = (r - d) * 0.5; a.fx -= dx / d * k; a.fy -= dy / d * k; b.fx += dx / d * k; b.fy += dy / d * k; } } }
  // ---------------- rugby ----------------
  function rugbyMatch(S, names, kits) {
    var F = fieldPitch(S), G = { kind: 'rugby', site: S, F: F, P: [], ball: { x: 0, y: 0, vx: 0, vy: 0, h: 0, vh: 0, own: null }, phase: 'kick', pt: 3, score: [0, 0], kickTeam: 0, on: true, names: names };
    var FORM = [['prop', -0.06, -0.08], ['hook', -0.06, 0], ['prop', -0.06, 0.08], ['lock', -0.1, -0.04], ['lock', -0.1, 0.04], ['sh', -0.14, 0.12], ['fh', -0.2, 0.22], ['ctr', -0.24, 0.38], ['ctr', -0.28, 0.55], ['wing', -0.32, 0.8]];
    for (var tm = 0; tm < 2; tm++) FORM.forEach(function (f, j) { var p = player('rugby', j + tm * 20, tm, kits[tm]); if (!p) return; p.role = f[0]; p.slot = j;
      p.dir = tm ? -1 : 1; p.home0 = [f[1] * F.HL, f[2] * F.HW * (j % 2 ? 1 : -1)]; p.home = [p.home0[0] * p.dir, p.home0[1] * p.dir]; p.fx = p.home[0]; p.fy = p.home[1]; p.fa = tm ? Math.PI : 0; G.P.push(p); });
    var rf = player('ref', 78 + GAMES.length, 2, ['#16171a', '#16171a', '#16171a']); if (rf) { rf.role = 'ref'; G.ref = rf; }
    G.dir0 = 1; G.HALF = 360; G.MINS = 30; G.clock = 0; G.half = 1; G.firstKick = 0; G.kits = kits;
    GAMES.push(G); return G; }
  function rugbyStep(G, dt) {
    var F = G.F, B = G.ball, P = G.P; G.pt -= dt;
    P.forEach(function (p) { p.down = Math.max(0, (p.down || 0) - dt); p.cd = Math.max(0, p.cd - dt); p.bind = false; });
    var role = function (tm, r) { return P.filter(function (p) { return p.team === tm && p.role === r; })[0]; };
    var fwds = function (tm) { return P.filter(function (p) { return p.team === tm && p.slot < 5; }); };
    if (B.own) { var o = B.own, rx0 = Math.cos(o.fa + Math.PI / 2), ry0 = Math.sin(o.fa + Math.PI / 2); B.x = o.fx + Math.cos(o.fa) * 0.2 + rx0 * 0.18; B.y = o.fy + Math.sin(o.fa) * 0.2 + ry0 * 0.18; B.h = o.down ? 0.1 : 0.95; B.vx = B.vy = 0; }
    else if (B.fly) { B.fly.u += dt / B.fly.T; var u = Math.min(1, B.fly.u); B.x = B.fly.x0 + (B.fly.x1 - B.fly.x0) * u; B.y = B.fly.y0 + (B.fly.y1 - B.fly.y0) * u; B.h = B.fly.h0 + (B.fly.h1 - B.fly.h0) * u + Math.sin(Math.PI * u) * B.fly.arc;
      if (u >= 1 && G.phase === 'goalkick') { B.fly.u = 1; }
      else if (u >= 1) { var rcv = B.fly.to, nxt = B.fly.next; B.fly = null; if (rcv && Math.hypot(rcv.fx - B.x, rcv.fy - B.y) < 2.4 && rnd() > 0.035) { B.own = rcv; rcv.dec = 0.6 + rnd() * 1.2; if (nxt) { passTo(rcv, nxt, 0.55, 0.5); } } else if (G.phase === 'play') { G.phase = 'scrum'; G.pt = 6; G.mark = [B.x, Math.max(-F.HW + 6, Math.min(F.HW - 6, B.y))]; G.put = rcv ? 1 - rcv.team : 0; } } }
    if (G.training && G.phase === 'play') { G.stopT = G.stopT === undefined ? 45 + rnd() * 40 : G.stopT - dt;   // (v309) now and then the coach stops it to coach
      if (G.stopT <= 0 && !B.fly) { whistle(G, 2); G.phase = 'stop'; G.pt = 12; G.mark = [Math.max(-F.HL + 8, Math.min(F.HL - 8, B.x)), Math.max(-F.HW + 6, Math.min(F.HW - 6, B.y))]; B.own = null; G.stopT = 70 + rnd() * 50; } }
    function passTo(from, to, T0, arc) { B.own = null; B.fly = { x0: B.x, y0: B.y, h0: B.h, x1: to.fx + to.vx * T0, y1: to.fy + to.vy * T0, h1: 1.0, T: T0, u: 0, arc: arc, to: to }; from.kickT = T; from.cd = 0.6; }
    if (G.phase === 'kick') {   // both sides back in their own half, then the kick-off: high, into the other half
      var set = true; P.forEach(function (p) { var hx = p.home[0], hy = p.home[1]; if (p.team !== G.kickTeam) hx = -dirOf(p) * (12 + (p.slot % 5) * 4); else hx = -dirOf(p) * (1 + (p.slot % 5) * 1.5);
        if (moveTo(p, hx, hy, 3.4, dt) > 0.8) set = false; if (Math.hypot(p.vx, p.vy) < 0.3) face(p, 0, 0); });
      B.x = 0; B.y = 0; B.h = 0; B.own = null; B.fly = null;
      if (G.pt <= 0 && (set || G.pt < -5)) { var kk = role(G.kickTeam, 'fh'), rc = near(P, dirOf(kk || P[0]) * 18, 0, function (q) { return q.team !== G.kickTeam; });
        if (kk && rc) { kk.kickT = T; B.fly = { x0: 0, y0: 0, h0: 0.2, x1: rc.fx, y1: rc.fy, h1: 1.2, T: 2.4, u: 0, arc: 11, to: rc }; } G.phase = 'play'; } }
    else if (G.phase === 'ruck' || G.phase === 'scrum') {   // the bodies over the ball, bound on; then the scrum-half has it away to his fly-half
      var mk = G.mark, atk = G.put;
      if (G.phase === 'ruck') P.forEach(function (p, k) { if (p.down) return; var inR = (p.rk === G.rkId); if (inR) { var d0 = dirOf(p), sd = (p.rkI - 1) * 0.55; moveTo(p, mk[0] - d0 * (0.55 + (p.rkI > 2 ? 0.5 : 0)), mk[1] + sd, 4.5, dt); face(p, mk[0] + d0 * 2, mk[1]); p.bind = true; } });
      else fwds(0).concat(fwds(1)).forEach(function (p) { var d0 = dirOf(p), row = p.slot < 3 ? 0 : 1, sd = p.slot < 3 ? (p.slot - 1) * 0.6 : (p.slot === 3 ? -0.33 : 0.33); moveTo(p, mk[0] - d0 * (0.55 + row * 0.75), mk[1] + sd, 4.5, dt); face(p, mk[0] + d0 * 3, mk[1]); p.bind = true; });
      P.forEach(function (p) { if (p.bind || p.down) return; var d0 = dirOf(p), back = p.role === 'sh' ? 1.4 : 4 + (p.slot - 5) * 3, side = p.slot < 5 ? (p.slot - 2) * 2.5 : (p.slot - 5) * 5 + 3;
        var tx = p.team === atk ? mk[0] - d0 * back : mk[0] - d0 * (p.role === 'sh' ? 1.2 : 3.5); moveTo(p, tx, Math.max(-F.HW + 1, Math.min(F.HW - 1, mk[1] + (p.team === atk ? side : side * 0.9) * (mk[1] > 0 ? -1 : 1))), 4, dt); face(p, mk[0], mk[1]); });
      B.own = null; B.fly = null; B.x = mk[0]; B.y = mk[1]; B.h = 0.1;
      if (G.pt <= 0) { var sh = role(atk, 'sh'), fh = role(atk, 'fh'); if (sh && fh) { B.own = sh; sh.fx = mk[0] - dirOf(sh) * 0.6; sh.fy = mk[1]; passTo(sh, fh, 0.55, 0.6); } G.phase = 'play'; G.rkId = (G.rkId || 0) + 1; } }
    else if (G.phase === 'try') {
      P.forEach(function (p) { if (p === G.scorer) return; if (p.team === G.scorer.team) moveTo(p, G.scorer.fx - dirOf(p) * 1.5, G.scorer.fy + ((p.slot % 3) - 1) * 1.2, 4, dt), p.cheer = true; else moveTo(p, p.home[0] * 0.7, p.home[1], 1.5, dt); });
      if (G.pt <= 0) { var dS = dirOf(G.scorer); G.phase = 'conv'; G.pt = 4.5; G.setT = G.scorer.team; G.mark = [dS * (F.HL - 12), Math.max(-F.HW * 0.6, Math.min(F.HW * 0.6, G.scorer.fy))]; G.pts = 2; P.forEach(function (p) { p.cheer = false; }); } }
    else if (G.phase === 'conv' || G.phase === 'pen') {   // (v270) a kick at goal - the conversion after a try, or a penalty in range: the kicker over the ball,
      //  his side behind him, the other side behind their posts (a conversion) or back ten metres (a penalty); then the kick, high and on for the posts
      var kt = G.setT, kk2 = P.filter(function (q) { return q.team === kt && q.role === 'fh'; })[0], dk = kk2 ? dirOf(kk2) : 1;
      P.forEach(function (p, i) { if (p === kk2) { moveTo(p, G.mark[0] - dk * 1.6, G.mark[1] - 0.3, 2.5, dt); face(p, dk * F.HL, 0); return; }
        if (p.team === kt) moveTo(p, G.mark[0] - dk * (7 + (p.slot % 4) * 2), G.mark[1] + (p.slot - 5) * 2.2, 2, dt);
        else moveTo(p, G.phase === 'conv' ? dk * (F.HL + 1.2) : G.mark[0] + dk * 10, (p.slot - 4.5) * 2.4, 3, dt);
        if (Math.hypot(p.vx, p.vy) < 0.3) face(p, G.mark[0], G.mark[1]); });
      B.own = null; B.fly = null; B.x = G.mark[0]; B.y = G.mark[1]; B.h = 0.12;
      if (G.pt <= 0 && kk2) { kk2.kickT = T; var ok = rnd() < (G.phase === 'conv' ? 0.72 : 0.62), ty = ok ? (rnd() - 0.5) * 3.5 : (rnd() < 0.5 ? -1 : 1) * (3.5 + rnd() * 3);
        B.fly = { x0: B.x, y0: B.y, h0: 0.15, x1: dk * (F.HL + 6), y1: ty, h1: ok ? 4.5 : 2.5, T: 1.5, u: 0, arc: 5, to: null, goal: ok ? G.pts : 0, kt: kt }; G.phase = 'goalkick'; G.pt = 3.2; } }
    else if (G.phase === 'goalkick') {   // the ball in the air for the posts; then the restart
      P.forEach(function (p) { p.walk = Math.max(0, p.walk - dt * 3); if (B.fly) face(p, B.x, B.y); });
      if (B.fly && B.fly.u >= 0.98 && !B.fly.done) { B.fly.done = 1; if (B.fly.goal) { G.score[B.fly.kt] += B.fly.goal; G.cheerT = T; whistle(G, 1); toast(G, '🏉 <b>' + (B.fly.goal === 2 ? 'Conversion!' : 'Penalty goal!') + '</b><small>' + G.names[0] + ' ' + G.score[0] + ' - ' + G.score[1] + ' ' + G.names[1] + '</small>'); } }
      if (G.pt <= 0) { G.phase = 'kick'; G.pt = 4; G.kickTeam = 1 - G.setT; B.fly = null; } }
    else if (G.phase === 'stop') {   // (v309) everyone in round the coach where play stopped, listening; then a scrum to restart
      P.forEach(function (p, k) { p.down = 0; p.bind = false; p.cheer = false; var ra = k / P.length * 6.283, rr = k % 2 ? 3.4 : 2.6, tx = G.mark[0] + Math.cos(ra) * rr, ty = G.mark[1] + Math.sin(ra) * rr;
        moveTo(p, Math.max(-F.HL, Math.min(F.HL, tx)), Math.max(-F.HW + 0.5, Math.min(F.HW - 0.5, ty)), 2.6, dt); if (Math.hypot(p.vx, p.vy) < 0.3) face(p, G.mark[0], G.mark[1]); });
      B.own = null; B.fly = null; B.x = G.mark[0] + 0.5; B.y = G.mark[1]; B.h = 0.12;
      if (G.pt <= 0) { whistle(G, 1); G.phase = 'scrum'; G.pt = 3.5; G.put = rnd() < 0.5 ? 0 : 1; } }
    else if (G.phase === 'lineout') {   // (v270) the line-out: both packs in lines out from the touchline, the hooker throws, a lock is lifted to catch it
      var lm = G.mark, sg = Math.sign(lm[1]) || 1, thr = G.setT;
      P.forEach(function (p) { var d0 = dirOf(p);
        if (p.slot < 5) { if (p.team === thr && p.slot === 1) { moveTo(p, lm[0], sg * (F.HW + 0.6), 3, dt); face(p, lm[0], 0); return; }
          var k = p.slot === 1 ? 4 : p.slot > 1 ? p.slot - 1 : 0; moveTo(p, lm[0] - d0 * 0.55, sg * (F.HW - 5 - k * 1.1), 3.5, dt); face(p, lm[0] + d0 * 2, p.fy); return; }
        var tx = p.role === 'sh' ? lm[0] - d0 * 2 : lm[0] - d0 * (5 + (p.slot - 6) * 3), ty = sg * (F.HW - 8 - (p.slot - 5) * 5);
        moveTo(p, tx, Math.max(-F.HW + 1, Math.min(F.HW - 1, ty)), 3.5, dt); face(p, lm[0], lm[1]); });
      B.own = null; B.fly = null; B.x = lm[0]; B.y = sg * (F.HW + 0.4); B.h = 1.2;
      if (G.pt <= 1.2 && !G.thrown) { G.thrown = 1; var jm = P.filter(function (q) { return q.team === thr && q.slot === 3; })[0]; if (jm) jm.jumpT = T; }
      if (G.pt <= 0) { G.thrown = 0; var jm2 = P.filter(function (q) { return q.team === thr && q.slot === 3; })[0], sh2 = P.filter(function (q) { return q.team === thr && q.role === 'sh'; })[0], fh2 = P.filter(function (q) { return q.team === thr && q.role === 'fh'; })[0];
        G.phase = 'play'; if (jm2 && sh2 && fh2) { B.x = jm2.fx; B.y = jm2.fy; B.h = 1.6; passTo(jm2, sh2, 0.45, 0.3); B.fly.next = fh2; } } }
    else {   // ---- open play: the carrier runs at the line, his support behind him and wide; the defence comes up flat and tackles ----
      var c = B.own;
      if (c) { var d = dirOf(c), tryX = d * F.HL, def = near(P, c.fx, c.fy, function (q) { return q.team !== c.team && !q.down; }), dd = def ? Math.hypot(def.fx - c.fx, def.fy - c.fy) : 99;
        var tyc = c.fy + (def && dd < 4 ? ((c.fy - def.fy) >= 0 ? 1 : -1) * 3 : 0); moveTo(c, tryX + d * 3, Math.max(-F.HW + 1, Math.min(F.HW - 1, tyc)), c.slot < 5 ? 4.4 : 6.1, dt);
        if (Math.abs(c.fy) > F.HW - 0.2 && G.phase === 'play') { whistle(G, 1); G.phase = 'lineout'; G.pt = 4.5; G.mark = [Math.max(-F.HL + 6, Math.min(F.HL - 6, c.fx)), Math.sign(c.fy) * F.HW]; G.setT = 1 - c.team; B.own = null; return; }   // (v270: into touch)
        if (d * c.fx > F.HL + 0.5) { G.cheerT = T; G.phase = 'try'; G.pt = 5; G.scorer = c; c.down = 2.5; G.score[c.team] += 5; G.kickTeam = 1 - c.team; B.own = null; B.x = c.fx; B.y = c.fy; B.h = 0.1;
          toast(G, '🏉 <b>TRY!</b><small>' + G.names[0] + ' ' + G.score[0] + ' - ' + G.score[1] + ' ' + G.names[1] + '</small>'); }
        c.dec = (c.dec || 0) - dt;
        if (G.phase === 'play' && c.cd <= 0 && d * c.fx < F.HL - 7 && ((dd < 3.2 && rnd() < 2.2 * dt) || c.dec <= 0)) {   // (no passing with the line in reach: go for it) c.dec = 1.2 + rnd() * 1.8;   // a pass: backwards, to the nearest team-mate out wide
          var rcv = null, rb = 1e9; P.forEach(function (m) { if (m === c || m.team !== c.team || m.down || m.bind) return; var bk = d * (m.fx - c.fx); if (bk > -0.8) return; var lat = Math.abs(m.fy - c.fy); if (lat < 2 || lat > 16) return; var sc = lat - bk * 0.3; if (sc < rb) { rb = sc; rcv = m; } });
          if (rcv) passTo(c, rcv, 0.5 + rb * 0.03, 0.5); }
        if (G.phase === 'play' && B.own === c && def && dd < 0.9 && rnd() < 2 * dt && !(rnd() < 0.27 && (def.down = 1.0))) {   // (one in four a tackle is broken)   // tackled: down he goes, the ruck forms over the ball
          if (d * c.fx > F.HL - 1.6 && rnd() < 0.6) { c.fx = d * (F.HL + 0.9); return; }   // (tackled short - but over he stretches, and it's a try)
          if (rnd() < 0.09) { whistle(G, 1); c.down = 1.2; G.setT = c.team; G.mark = [c.fx, c.fy]; B.own = null;   // (v270: a penalty - a kick at goal in range, else to touch)
            if (Math.abs(d * F.HL - c.fx) < 30) { G.phase = 'pen'; G.pt = 4; G.pts = 3; } else { G.phase = 'lineout'; G.pt = 5; G.mark = [Math.max(-F.HL + 6, Math.min(F.HL - 6, c.fx + d * 22)), (c.fy >= 0 ? 1 : -1) * F.HW]; } return; }
          c.down = 2.2; def.down = 1.4; G.phase = 'ruck'; G.pt = 2.6; G.mark = [c.fx + d * 0.4, c.fy]; G.put = rnd() < 0.85 ? c.team : 1 - c.team; G.rkId = (G.rkId || 0) + 1; B.own = null;
          [0, 1].forEach(function (tm) { P.filter(function (q) { return q.team === tm && !q.down && q.slot < 5; }).sort(function (a, b) { return Math.hypot(a.fx - c.fx, a.fy - c.fy) - Math.hypot(b.fx - c.fx, b.fy - c.fy); }).slice(0, 3).forEach(function (q, i) { q.rk = G.rkId; q.rkI = i; }); }); } }
      var atk2 = c ? c.team : (B.fly && B.fly.to ? B.fly.to.team : -1), ref0 = c || (B.fly && B.fly.to) || { fx: B.x, fy: B.y };
      P.forEach(function (p) { if (p === c || p.down) return; var d1 = dirOf(p);
        if (B.fly && B.fly.to === p) { moveTo(p, B.fly.x1, B.fly.y1, 5.5, dt); return; }
        if (p.team === atk2) { var k2 = p.slot < 5 ? (p.slot - 2) : (p.slot - 4) * (p.slot % 2 ? 1 : -1) * 1.6, tx = ref0.fx - d1 * (2 + Math.abs(k2) * 1.4), ty = ref0.fy + k2 * 3.6;   // (support: a line behind the ball, wide both ways)
          moveTo(p, Math.max(-F.HL - 2, Math.min(F.HL + 2, tx)), Math.max(-F.HW + 1, Math.min(F.HW - 1, ty)), 5, dt); }
        else { var rush = c && near(P, c.fx, c.fy, function (q) { return q.team === p.team && !q.down; }) === p, k3 = p.slot < 5 ? (p.slot - 2) * 1.3 : (p.slot - 4) * (p.slot % 2 ? 1 : -1) * 2.4;   // (the defensive line, up flat; the nearest to the ball rushes him)
          if (rush) moveTo(p, c.fx, c.fy, 5.8, dt); else moveTo(p, Math.max(-F.HL, Math.min(F.HL, ref0.fx - d1 * 3.5)), Math.max(-F.HW + 1, Math.min(F.HW - 1, ref0.fy + k3 * 3.2)), 4.6, dt);
          if (Math.hypot(p.vx, p.vy) < 0.4) face(p, ref0.fx, ref0.fy); } });
      if (!c && !B.fly && G.phase === 'play') { var lz = near(P, B.x, B.y, function (q) { return !q.down; }); if (lz) { moveTo(lz, B.x, B.y, 5, dt); if (Math.hypot(lz.fx - B.x, lz.fy - B.y) < 0.7) { B.own = lz; lz.dec = 0.8; } } } }
    if (G.ref && G.phase === 'stop') { moveTo(G.ref, G.mark[0], G.mark[1], 3, dt); face(G.ref, G.mark[0] + Math.cos(T * 0.5) * 3, G.mark[1] + Math.sin(T * 0.5) * 3); G.ref.say = T + 0.6; }
    else if (G.ref) { var rf = G.ref, mx = (B.own || B.fly) ? B.x : (G.mark ? G.mark[0] : B.x); moveTo(rf, Math.max(-F.HL, Math.min(F.HL, mx - 6 * Math.sign(mx || 1))), B.y > 0 ? B.y - 9 : B.y + 9, 4.5, dt); if (Math.hypot(rf.vx, rf.vy) < 0.5) face(rf, B.x, B.y); }
  }
  function tennis(cs, ct) { var G = { kind: 'tennis', cs: cs, ct: ct, P: [], k: 0, u: 0, from: 0, land: cs, on: true };
    [-1, 1].forEach(function (e, i) { var p = player('tennis', 80 + GAMES.length * 2 + i, i); if (!p) return; p.end = e; p.s = cs + (rnd() - 0.5) * 2; p.t = ct + e * 11.3; G.P.push(p); }); GAMES.push(G); }
  function sportsBuild() {
    // the MUGA's football: its goals at the ends of its length (s 2.3 and 58.1, across t 125.5) - 3 m wide, 2 m high
    teamMatch('football', fieldSP('s', 30.2, 125.5, 27.9, 17.6, 1.5, 2.0), [['#c8202f', '#16171a', '#c8202f'], ['#f2f2ee', '#1b2142', '#f2f2ee'], ['#2e9e5b', '#16171a', '#2e9e5b'], ['#f2b830', '#16171a', '#f2b830']], ['Reds', 'Whites']);
    tennis(73.7, 102.7); tennis(73.7, 130.3);
    teamMatch('hockey', fieldSP('t', 30.2, 52.0, 45.7, 26.5, 1.83, 2.14), [['#1b2142', '#1b2142', '#c8202f'], ['#f2b830', '#16171a', '#16171a'], ['#8e5aa8', '#16171a', '#8e5aa8'], ['#2e9e5b', '#16171a', '#2e9e5b']], ['ERGS', 'Visitors']).hockey = true;
    var PS = (BC.ESTATE_SITES || {}).pitches;   // two rugby matches on the field by Castle Lane
    // (v309) the rugby is the squads training: a training match on each pitch - one side in the club's red training tops, the other with
    //  hi-vis bibs pulled on over theirs - the coach refereeing with his whistle and stopping play now and then to coach; the subs, the
    //  kit bags, the water and a line of cones along the touchline; a water break midway, the coach's huddle at the end
    var TK = [['#c8202f', '#13294b', '#13294b'], ['#c9ef2a', '#13294b', '#13294b']];
    [[2, '2nd XV'], [0, '1st XV'], [1, 'Medallion XV']].forEach(function (q) { if (!PS || !PS[q[0]]) return; var G9 = rugbyMatch(PS[q[0]], ['Reds', 'Bibs'], TK); G9.title = q[1] + ' training'; G9.training = true;
      if (G9.ref) { var cl = G9.ref.look; cl.shirt = '#13294b'; cl.shortsCol = '#13294b'; cl.sockCol = '#13294b'; cl.long = true; cl.hat = 'cap'; G9.ref.coach = true; } });
    GAMES.forEach(function (G, gi) { if (G.kind === 'football') crowd(G, 9, function (i, n) { return [-(G.F.HL + 3.6) - (i % 2) * 0.7, -11 + i * 22 / (n - 1)]; }, 0);   // (behind the west goal, outside the cage)
      else if (G.kind === 'rugby') { subs(G, gi); crowd(G, 3, function (i, n) { return [13 + i * 1.5, G.F.HW + 4.4 + (i % 2) * 0.5]; }, 20 + gi * 13); } }); }   // (v309: the subs by the kit, a few friends watching)
  // (v309) where along the touchline the squad's kit goes: by halfway unless the area's node, a relay or a pillar stands there - then up or
  //  down the line; the subs and the friends watching move with it
  function kitSpot(G) { var F = G.F, c = F.w(0, 0), ex = F.w(1, 0), ey = F.w(0, 1), ux = [ex[0] - c[0], ex[1] - c[1]], uy = [ey[0] - c[0], ey[1] - c[1]], P = [];
    try { BC.Combat.nodes().forEach(function (q) { P.push(q); }); } catch (er) { }
    try { (BC.game.relays || []).concat(BC.game.pillars ? BC.game.pillars() : []).forEach(function (q) { P.push(q); }); } catch (er) { }
    var L = P.filter(function (q) { return q && isFinite(q.x) && isFinite(q.z); }).map(function (q) { var dx = q.x - c[0], dz = q.z - c[1]; return [dx * ux[0] + dz * ux[1], dx * uy[0] + dz * uy[1]]; });
    G.kx = 0; [0, -16, 16, -26, 26].some(function (k) { if (L.some(function (l) { return l[0] > k - 12 && l[0] < k + 21 && l[1] > F.HW - 4 && l[1] < F.HW + 10; })) return false; G.kx = k; return true; });
    (G.SP || []).forEach(function (p) { if (p.fx0 === undefined) p.fx0 = p.fx; p.fx = p.fx0 + G.kx; }); }
  function subs(G, gi) { G.SP = G.SP || []; [[-6.4, 0], [-5.5, 1], [-4.5, 0], [-3.6, 1]].forEach(function (q, i) { var lk = gymLook(230 + gi * 7 + i); if (!lk) return; var kt = G.kits[q[1]];
      lk.shirt = kt[0]; lk.shortsCol = kt[1]; lk.sockCol = kt[2]; lk.long = false; if (lk.hat === 'headphones' || lk.hat === 'cap') lk.hat = 'none';
      var p = { sport: 'fan', fan: true, sub: true, G: G, look: lk, seed: rnd() * 20, walk: 0, fx: q[0], fy: G.F.HW + 2.3 + (i % 2) * 0.6, fa: 0, vx: 0, vy: 0, team: 2 }; LIFE.push(p); G.SP.push(p); }); }
  // ---------------- (v270) a full match: the clock, half time and full time, the whistle, the score on screen, the crowd ----------------
  function whistle(G, n) { var P0 = G.P[0]; if (!P0) return; var dd = Math.hypot(P0.x - me.x, P0.z - me.z); if (dd > 75) return;
    try { var A = whistle.ctx || (whistle.ctx = new (window.AudioContext || window.webkitAudioContext)()), t0 = A.currentTime + 0.02, vol = 0.05 * Math.max(0.15, 1 - dd / 75);
      for (var i = 0; i < n; i++) { var L = n === 3 && i === 2 ? 0.95 : 0.2, st = t0 + i * 0.3, o = A.createOscillator(), g = A.createGain(), lf = A.createOscillator(), lg = A.createGain();
        o.type = 'triangle'; o.frequency.setValueAtTime(2850, st); lf.frequency.value = 32; lg.gain.value = 140; lf.connect(lg); lg.connect(o.frequency);
        g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(vol, st + 0.02); g.gain.setValueAtTime(vol, st + L - 0.05); g.gain.linearRampToValueAtTime(0, st + L);
        o.connect(g); g.connect(A.destination); o.start(st); lf.start(st); o.stop(st + L + 0.03); lf.stop(st + L + 0.03); } } catch (e) {} }
  function clockTick(G, dt) {
    if (G.phase === 'half' || G.phase === 'full') return; G.clock += dt; var B = G.ball;
    var quiet = G.phase === 'play' && !B.fly && B.shot !== 0 && B.shot !== 1 && (!B.own || Math.abs(B.x) < G.F.HL * 0.6);
    if (G.clock >= G.HALF && (quiet || G.clock > G.HALF + 30)) {
      whistle(G, G.half === 1 ? 2 : 3); G.phase = G.half === 1 ? 'half' : 'full'; G.pt = G.half === 1 ? 22 : 26; B.own = null; B.fly = null; B.vx = B.vy = 0; B.shot = -1;
      toast(G, (G.kind === 'rugby' ? '🏉' : G.kind === 'hockey' ? '🏑' : '⚽') + ' <b>' + (G.training ? (G.half === 1 ? 'Water break' : 'That’s the session - the coach’s huddle') : G.half === 1 ? 'Half time' : 'Full time') + '</b><small>' + (G.training ? G.title + ' · ' : '') + G.names[0] + ' ' + G.score[0] + ' - ' + G.score[1] + ' ' + G.names[1] + '</small>'); } }
  function breakStep(G, dt) {   // half time: each side in a huddle on its own half by the touchline; full time: the handshakes down the line, then a new match
    if (G.phase !== 'half' && G.phase !== 'full') return false; var F = G.F; G.pt -= dt;
    [0, 1].forEach(function (tm) { var T2 = G.P.filter(function (q) { return q.team === tm; }), n = T2.length;
      T2.forEach(function (p, k) { var d = dirOf(p); p.cheer = false; p.bind = false; p.down = 0;
        if (G.training && G.phase === 'half') { var wx = (G.kx || 0) + (tm ? 6.5 : -1.5) + (k % 5) * 0.75, wy = F.HW + 0.9 + Math.floor(k / 5) * 0.8; moveTo(p, wx, wy, 2.4, dt); if (Math.hypot(p.vx, p.vy) < 0.3) face(p, wx + (k % 2 ? 1.5 : -1.5), wy + (k % 3 ? 1.5 : -0.5)); return; }   // (v309: a drink by the touchline)
        if (G.training) { var hi = tm * n + k, hr = hi % 2 ? 3.3 : 2.4, ha = hi / (2 * n) * 6.283, hx = Math.cos(ha) * hr, hy = F.HW * 0.3 + Math.sin(ha) * hr; moveTo(p, hx, hy, 2.0, dt); if (Math.hypot(p.vx, p.vy) < 0.3) face(p, 0, F.HW * 0.3); p.shake = false; return; }   // (v309: the coach's huddle)
        if (G.phase === 'half') { var hc = [-d * F.HL * 0.4, (tm ? -1 : 1) * (F.HW - 3.5)], a = k / n * 6.283; moveTo(p, hc[0] + Math.cos(a) * 1.5, hc[1] + Math.sin(a) * 1.5, 2.2, dt); if (Math.hypot(p.vx, p.vy) < 0.3) face(p, hc[0], hc[1]); }
        else { var lineUp = G.pt > 15, lx = tm ? 0.9 : -0.9, ly = (k - (n - 1) / 2) * 1.3 + (lineUp ? 0 : (tm ? -1 : 1) * (15 - G.pt) * 1.1);
          moveTo(p, lx, Math.max(-F.HW + 0.5, Math.min(F.HW - 0.5, ly)), lineUp ? 2.6 : 1.1, dt); if (!lineUp || Math.hypot(p.vx, p.vy) < 0.3) face(p, -lx * 4, p.fy); p.shake = !lineUp && G.pt > 3; } }); });
    if (G.ref) { if (G.training && G.phase === 'full') { moveTo(G.ref, 0, F.HW * 0.3, 2, dt); face(G.ref, Math.sin(T * 0.4) * 3, F.HW * 0.3 + Math.cos(T * 0.4) * 3); G.ref.say = T + 0.6; }
      else if (G.training) { moveTo(G.ref, 2.5 + (G.kx || 0), F.HW + 2.6, 2, dt); face(G.ref, 2.5 + (G.kx || 0), 0); } else { moveTo(G.ref, 0, F.HW * 0.85, 2, dt); face(G.ref, 0, 0); } }
    var B = G.ball; B.own = null; B.fly = null; B.vx *= 0.9; B.vy *= 0.9; B.x += B.vx * dt; B.y += B.vy * dt; if (G.kind === 'rugby') { B.x = 0; B.y = 0; B.h = 0.12; }
    if (G.pt <= 0) {
      if (G.phase === 'half') { G.P.forEach(function (p) { p.dir = -dirOf(p); if (p.home0) p.home = [p.home0[0] * p.dir, p.home0[1] * p.dir]; }); G.dir0 = -G.dir0; G.half = 2; G.kickTeam = 1 - G.firstKick; }
      else { G.P.forEach(function (p) { p.dir = p.team ? -1 : 1; if (p.home0) p.home = [p.home0[0] * p.dir, p.home0[1] * p.dir]; p.shake = false; }); G.dir0 = 1; G.half = 1; G.score = [0, 0]; G.firstKick = 1 - G.firstKick; G.kickTeam = G.firstKick; }
      G.clock = 0; G.phase = 'kick'; G.pt = 4; B.x = 0; B.y = 0; B.h = 0; B.shot = -1; }
    return true; }
  var BUG = null;
  function scoreBug(hide) {   // the score and the clock on screen, as on the telly, while you're by a match
    if (typeof document === 'undefined') return;
    if (!BUG) { BUG = document.createElement('div'); BUG.id = 'gScore'; BUG.style.cssText = 'z-index:12;pointer-events:none;color:#fff;background:rgba(12,16,26,.84);border:1px solid rgba(255,255,255,.12);border-radius:10px;padding:5px 11px;display:none;box-shadow:0 3px 10px rgba(0,0,0,.35);white-space:nowrap;letter-spacing:.02em'; document.body.appendChild(BUG); }
    var best = null, bd = 90; if (!hide) GAMES.forEach(function (G) { if (!G.F || !G.on || !G.names) return; var c = G.F.w(0, 0), d = Math.hypot(c[0] - me.x, c[1] - me.z) - G.F.HL * 0.5; if (d < bd) { bd = d; best = G; } });
    if (best && W.inFoot && W.inFoot(me.x, me.z)) best = null;   // (v475: not indoors - a match through the wall is not on)
    if (!best || (BC.uiBusy && BC.uiBusy())) { if (BUG.style.display !== 'none') BUG.style.display = 'none'; return; }
    var G = best, mm = Math.min(G.MINS, G.clock / G.HALF * G.MINS) + (G.half === 2 ? G.MINS : 0), mi = Math.floor(mm), se = Math.floor((mm - mi) * 60);
    var tm = G.phase === 'half' ? (G.training ? 'WATER BREAK' : 'HALF TIME') : G.phase === 'full' ? (G.training ? 'HUDDLE' : 'FULL TIME') : G.phase === 'stop' ? 'COACHING' : mi + ':' + (se < 10 ? '0' : '') + se;
    var ic = G.kind === 'rugby' ? '🏉' : G.kind === 'hockey' ? '🏑' : '⚽', ch = function (c) { return '<span style="display:inline-block;width:10px;height:10px;border-radius:3px;vertical-align:-1px;background:' + c + ';margin:0 5px;border:1px solid rgba(255,255,255,.4)"></span>'; };
    var html = ic + (G.title ? '<span class="ttl" style="opacity:.75;margin-right:6px">' + G.title.toUpperCase() + '</span>' : '') + ch(G.kits[0][0]) + '<span class="nm">' + G.names[0].toUpperCase() + '</span><b style="font-size:16px;margin:0 8px">' + G.score[0] + ' – ' + G.score[1] + '</b><span class="nm">' + G.names[1].toUpperCase() + '</span>' + ch(G.kits[1][0]) + '<span style="opacity:.7;margin-left:7px;font-variant-numeric:tabular-nums">' + tm + '</span>';
    if (BUG.__h !== html) { BUG.innerHTML = html; BUG.__h = html; } if (BUG.style.display !== 'block') BUG.style.display = 'block'; }
  function crowd(G, n, at, seed) {   // the onlookers: pupils in uniform along the side, following the play, up on their toes for a goal
    G.SP = G.SP || []; for (var i = 0; i < n; i++) { var lk = look(820 + seed + i); if (!lk) continue; var q = at(i, n), p = { sport: 'fan', fan: true, G: G, look: lk, seed: rnd() * 20, walk: 0, fx: q[0], fy: q[1], fa: 0, vx: 0, vy: 0, team: 2 }; LIFE.push(p); G.SP.push(p); } }
  function hockeyOn() { var Z = BC.Combat && BC.Combat.zones ? BC.Combat.zones() : []; var z = Z.filter(function (q) { return q.name === 'Eisenhower Fields'; })[0]; return !z || !!z.secured; }
  function place(G, p) { var w = G.F.w(p.fx, p.fy), fw = G.F.w(p.fx + Math.cos(p.fa), p.fy + Math.sin(p.fa)); p.x = w[0]; p.z = w[1]; p.y = W.groundAt(w[0], w[1]) + (G.kind === 'rugby' ? 0.03 : 0.08); p.ry = Math.atan2(fw[0] - w[0], fw[1] - w[1]); }
  // (v281) a game is played only when every malware zone within 60 m of its pitch has been cleared - no pupils playing on among the bots
  function clearAt(G, t) {
    if (G._clrT > t - 1) return G._clr; G._clrT = t;
    var c = G.F ? G.F.w(0, 0) : G.P.length ? [G.P[0].x, G.P[0].z] : null, Z = BC.Combat && BC.Combat.zones ? BC.Combat.zones() : [];
    if (G.kind === 'tennis' && G.cs != null) c = spW(G.cs, G.ct || 0);
    // (v308) the rugby pitches are the Rugby Pitches area's: their games come back when that area is cleared - not held up by the
    //  castle's area over the lane
    //  (v311: and the 1st XV pitch by the castle has its own area too)
    if (G.kind === 'rugby') G._clr = !Z.some(function (z) { return !z.secured && (z.name === 'Rugby Pitches' || (c && z.name !== 'Castle Shore' && Math.hypot(z.cx - c[0], z.cz - c[1]) < z.r1 + 20)); });
    else G._clr = !c || !Z.some(function (z) { return !z.secured && Math.hypot(z.cx - c[0], z.cz - c[1]) - (z.r1 || 0) < 60; });
    // (v305) nor while any malware is still about the pitch - a stray from a zone, one chasing you - within 75 m of its middle
    if (G._clr && c && BC.Combat && BC.Combat.enemies) { var RR = G.kind === 'tennis' ? 45 : 75, S9 = G.site;
      G._clr = !BC.Combat.enemies().some(function (e) { if (!e || !e.alive) return false;
        if (S9) { var dx = e.x - S9.x, dz = e.z - S9.z, ca = Math.cos(S9.a), sa = Math.sin(S9.a); return Math.abs(dx * ca - dz * sa) < S9.X + 10 && Math.abs(dx * sa + dz * ca) < S9.Z + S9.G + 10; }   // (a rugby pitch: on it or within 10 m of it)
        return Math.abs(e.x - c[0]) < RR && Math.abs(e.z - c[1]) < RR && Math.hypot(e.x - c[0], e.z - c[1]) < RR; }); }
    return G._clr; }
  function games(dt, t) {
    if (!GAMES.length) return; var hk = (games._t > t - 1) ? games._hk : (games._hk = hockeyOn(), games._t = t, games._hk);
    if (!(games._bt > t - 0.25)) { games._bt = t; scoreBug(); }
    GAMES.forEach(function (G) {
      var ALL = G.ref ? G.P.concat([G.ref]) : G.P;
      var dOn = !BC.day || BC.day.sportOn(), want = (G.kind === 'hockey' ? hk : true) && dOn && clearAt(G, t);   // (v272: the games are on from 9 till 6.30 - js/day.js; v281: and only once the malware near the pitch is cleared)
      if (want && G.training && G.kx === undefined) kitSpot(G);
      if (G.on !== want) { G.on = want; ALL.forEach(function (p) { p.hide = !want; }); (G.SP || []).forEach(function (p) { p.hide = !want; }); if (want && G.kind === 'hockey' && BC.game && BC.game.toast && !G.told) { G.told = 1; BC.game.toast('🏑 The hockey pitch is clear - a game is on!'); } }
      var far = G.P.length && Math.hypot(G.P[0].x - me.x, G.P[0].z - me.z) > 170;
      if (G.kind !== 'tennis' && G.F) { if (G.on && !far) { if (!breakStep(G, dt)) { (G.kind === 'rugby' ? rugbyStep : teamStep)(G, dt); clockTick(G, dt); } }
        ALL.forEach(function (p) { place(G, p); });
        (G.SP || []).forEach(function (p) { p.hide = !G.on; var B = G.ball; turnTo(p, Math.atan2(B.y - p.fy, B.x - p.fx), dt * 0.5); place(G, p); }); return; }
      if (!G.on || far) { G.P.forEach(function (p) { var w = spW(p.s, p.t); p.x = w[0]; p.z = w[1]; p.y = W.groundAt(w[0], w[1]); }); return; }
      // a rally: the ball flies baseline to baseline in an arc, a bounce, the other player moves across to meet it
      G.u += dt / 1.45; if (G.u >= 1) { G.u -= 1; G.from = 1 - G.from; G.land = G.cs + (rnd() - 0.5) * 7; }
      G.P.forEach(function (p, i) { var tgS = i === G.from ? p.s : G.land, ds = tgS - p.s, mv = Math.min(Math.abs(ds), 3.2 * dt); p.s += Math.sign(ds) * mv; p.walk = Math.min(1.3, Math.abs(ds) > 0.05 ? 1.2 : Math.max(0, p.walk - dt * 3)); p.ry = heading(0, -p.end); });
      var a = G.P[G.from], b = G.P[1 - G.from]; if (a && b) { var u = G.u; G.ball = { s: a.s + (G.land - a.s) * u, t: a.t + (b.t - a.t) * u, h: 1.0 + Math.sin(Math.PI * Math.min(1, u / 0.7)) * 1.6 * (u < 0.7 ? 1 : 0) + (u >= 0.7 ? Math.sin(Math.PI * (u - 0.7) / 0.3) * 0.8 : 0) }; }
      G.P.forEach(function (p) { var w = spW(p.s, p.t); p.x = w[0]; p.z = w[1]; p.y = W.groundAt(w[0], w[1]) + 0.08; });
    }); }
  // (v270) a player's pose in a match: the kick, the keeper set and diving, a cheer, the tackled man on the floor, bodies bound in the ruck
  function matchPose(p, pose) {
    if (p.fan) { var ch2 = p.G && T - (p.G.cheerT || -9) < 4.5; if (ch2) { pose.arms = [[-2.7, 0.4, -0.25], [-2.7, 0.4, -0.25]]; pose.air = Math.max(0, Math.sin(T * 8 + p.seed)) * 0.35; } else if (Math.sin(T * 0.3 + p.seed) > 0.75) pose.arms = [[-0.5, 0.15, -1.6], [-0.5, 0.15, -1.6]]; return; }
    if (p.gait != null && pose.walk > 0.05) pose.t = p.gait + p.seed;   // (strides that keep pace with how fast he's running)
    if (p.shake) pose.arms = [[-0.15, 0.1, -0.3], [-1.15, 0.05, -0.15]];
    if (p.coach && p.say > T) { var cg = Math.sin(T * 1.7 + p.seed); pose.arms = [[-1.1 - 0.35 * cg, 0.15, -0.2], [-0.4 - 0.2 * Math.max(0, -cg), 0.1, -0.45]]; pose.talk = true; return; }   // (v309: the coach explaining, pointing it out)
    if (T - (p.jumpT || -9) < 1.0) { pose.air = Math.sin(Math.min(1, (T - p.jumpT) / 1.0) * Math.PI) * 1.2; pose.arms = [[-2.9, 0.2, 0], [-2.9, 0.2, 0]]; }
    if (T - (p.head || -9) < 0.45) { pose.air = Math.sin((T - p.head) / 0.45 * Math.PI) * 0.8; pose.arms = [[-0.6, 0.7, -0.4], [-0.6, 0.7, -0.4]]; }
    var k = T - (p.kickT || -9); if (k < 0.35 && p.sport !== 'rugby') { var u = k / 0.35; pose.legs = [[-0.1, 0.25], [0.55 - 1.65 * Math.sin(u * Math.PI / 2), 0.15 + 0.4 * (1 - u)]]; }
    if (p.role === 'gk' && p.hold > 0) pose.arms = [[-1.35, 0.12, -0.7], [-1.35, 0.12, -0.7]];
    else if (p.role === 'gk' && T - (p.dive || -9) < 0.6) { pose.arms = [[-2.6, 0.5, 0], [-2.6, 0.5, 0]]; pose.air = 0.6; }
    else if (p.role === 'gk' && p.ready) { pose.arms = [[-0.35, 0.85, -0.4], [-0.35, 0.85, -0.4]]; pose.legs = pose.legs || [[-0.3, 0.55], [-0.3, 0.55]]; }
    if (p.cheer) { pose.arms = [[-2.7, 0.35, -0.2], [-2.7, 0.35, -0.2]]; pose.air = Math.max(0, Math.sin(T * 9 + p.seed)) * 0.5; }
    if (p.down && p.sport !== 'rugby') { pose.sit = true; pose.seat = 0.47; pose.walk = 0; pose.arms = [[-0.3, 0.5, -0.2], [-0.3, 0.5, -0.2]]; p.yOff = -0.3; return; } else if (p.sport !== 'rugby') p.yOff = 0;
    if (p.sport === 'rugby') {
      if (p.down) { pose.sit = true; pose.seat = 0.47; pose.walk = 0; pose.arms = [[-0.2, 0.4, -0.3], [-0.2, 0.4, -0.3]]; p.yOff = -0.3; return; }
      p.yOff = 0;
      if (p.bind) { pose.legs = [[-0.75, 1.1], [-0.75, 1.1]]; pose.arms = [[-1.5, 0.35, -0.2], [-1.5, 0.35, -0.2]]; p.yOff = -0.16; }
      else if (p.carry) pose.arms = [[-0.6, 0.05, -1.5], [-0.25, 0.1, -0.35]];
      if (k < 0.3) pose.arms = [[-1.1, 0.0, -0.3], [-1.1, 0.0, -0.3]]; } }
  // (v309) the training kit along the touchline: the cones down it, the kit bags, the water carriers with their bottles, a ball bag, the
  //  tackle shields stood together
  function drawKit(G, e) { var F = G.F, c0 = F.w(0, F.HW), HW = F.HW, KX = G.kx || 0; if (Math.hypot(c0[0] - e[0], c0[1] - e[2]) > 85) return;
    function at(x, y, nk) { var q = F.w(x + (nk ? 0 : KX), y); return [q[0], W.groundAt(q[0], q[1]), q[1]]; }
    var ang = Math.atan2(F.w(1, 0)[0] - F.w(0, 0)[0], F.w(1, 0)[1] - F.w(0, 0)[1]);
    for (var i = -4; i < 4; i++) { if (5 + i * 10 > KX - 3 && 5 + i * 10 < KX + 11) continue; var q = at(5 + i * 10, HW + 0.7, 1); dr('cone', q[0], q[1] + 0.13, q[2], 0, 0.22, 0.26, 0.22, i % 2 ? [1, 0.45, 0.08, 1] : [1, 0.85, 0.1, 1]); }
    [[-6.2, 3.9, [0.08, 0.16, 0.3, 1]], [-5.2, 4.1, [0.75, 0.12, 0.15, 1]], [-4.2, 3.85, [0.08, 0.16, 0.3, 1]]].forEach(function (b) { var q = at(b[0], HW + b[1]); dr('cyl', q[0], q[1] + 0.15, q[2], ang, 0.3, 0.7, 0.3, b[2], 0, Math.PI / 2); });   // (holdalls, lying along the line)
    [[0, 3.7], [8, 3.7]].forEach(function (w) { var q = at(w[0], HW + w[1]); dr('box', q[0], q[1] + 0.12, q[2], ang, 0.42, 0.24, 0.3, [0.85, 0.2, 0.2, 1]);
      for (var k = 0; k < 6; k++) { var b = at(w[0] - 0.14 + (k % 3) * 0.14, HW + w[1] - 0.07 + Math.floor(k / 3) * 0.14); dr('cyl', b[0], b[1] + 0.36, b[2], 0, 0.07, 0.24, 0.07, [0.92, 0.94, 0.96, 1]); } });
    var nb = at(3.6, HW + 3.9); dr('cyl', nb[0], nb[1] + 0.24, nb[2], 0, 0.6, 0.48, 0.6, [0.16, 0.2, 0.17, 1]);   // (the ball bag, the balls showing over its rim)
    for (var r2 = 0; r2 < 5; r2++) { var bb = at(3.45 + (r2 % 3) * 0.18, HW + 3.8 + Math.floor(r2 / 3) * 0.2); dr('sphere', bb[0], bb[1] + 0.5 + (r2 % 2) * 0.05, bb[2], r2 * 0.7, 0.29, 0.18, 0.18, r2 % 2 ? [0.95, 0.93, 0.86, 1] : [0.96, 0.82, 0.2, 1], 0, 0.3 * (r2 % 3 - 1)); }
    var tp = at(5.0, HW + 4.0); for (var t3 = 0; t3 < 4; t3++) dr('box', tp[0] + (t3 % 2) * 0.06, tp[1] + 0.07 + t3 * 0.14, tp[2] - (t3 % 2) * 0.05, ang + 0.18 * (t3 - 1.5), 0.5, 0.13, 0.92, t3 % 2 ? [0.08, 0.16, 0.3, 1] : [0.75, 0.12, 0.15, 1]); }   // (the tackle shields, piled)
  function drawGames(e) {
    if (!GAMES.length) return; GAMES.forEach(function (G) { if (G.on && G.training) drawKit(G, e); }); if (!BALLM) { BALLM = R.prim('lf_ball', BC.P.sphere(10)); STKM = R.prim('lf_stick', BC.P.cyl(6)); }
    GAMES.forEach(function (G) { if (!G.on || !G.ball) return; var bw = G.F ? G.F.w(G.ball.x, G.ball.y) : spW(G.ball.s, G.ball.t); if (Math.hypot(bw[0] - e[0], bw[1] - e[2]) > 70) return;
      var gy = W.groundAt(bw[0], bw[1]) + (G.kind === 'rugby' ? 0.03 : 0.08), r = G.kind === 'football' ? 0.22 : G.kind === 'hockey' ? 0.075 : G.kind === 'rugby' ? 0.17 : 0.07;
      if (G.training && !G.__kit) G.__kit = 1;
      if (G.kind === 'rugby') { var cr = G.ball.own, ya = cr ? cr.ry : (G.ball.fly ? Math.atan2(G.F.w(G.ball.fly.x1, G.ball.fly.y1)[0] - bw[0], G.F.w(G.ball.fly.x1, G.ball.fly.y1)[1] - bw[1]) : 0.4);
        R.draw(BALLM, M4.trs(bw[0], gy + (G.ball.h || 0) + 0.09, bw[1], ya + Math.PI / 2, 0.29, 0.18, 0.18), [0.93, 0.9, 0.82, 1], 0, 0); G.P.forEach(function (p) { p.carry = p === cr; }); }
      else if (G.kind === 'football') { var fb = [0.95, 0.95, 0.93, 1], b2 = G.F.w(G.ball.x + G.ball.vx, G.ball.y + G.ball.vy), bh = Math.atan2(-(b2[1] - bw[1]), b2[0] - bw[0]);
        R.draw(BALLM, M4.trs(bw[0], gy + (G.ball.h || 0) + r / 2, bw[1], 0, r, r, r), fb, 0, 0);
        R.draw(BALLM, M4.trs(bw[0], gy + (G.ball.h || 0) + r / 2, bw[1], bh + Math.PI / 2, r * 1.008, r * 1.008, r * 0.4, -(G.ball.roll || 0), 0), [0.12, 0.12, 0.14, 1], 0, 0); }   // (a dark band round it, turning over as it rolls)
      else R.draw(BALLM, M4.trs(bw[0], gy + (G.ball.h || 0) + r / 2, bw[1], 0, r, r, r), G.kind === 'hockey' ? [0.96, 0.96, 0.9, 1] : [0.85, 0.95, 0.2, 1], 0, 0);
      if (G.kind === 'hockey' || G.kind === 'tennis') G.P.forEach(function (p) { if (Math.hypot(p.x - e[0], p.z - e[2]) > 40) return; var fx = Math.sin(p.ry), fz = Math.cos(p.ry), rx = Math.cos(p.ry), rz = -Math.sin(p.ry);
        if (G.kind === 'hockey') R.draw(STKM, M4.trs(p.x + fx * 0.35 + rx * 0.2, p.y + 0.42, p.z + fz * 0.35 + rz * 0.2, p.ry, 0.025, 0.9, 0.025, 0.55, 0), [0.35, 0.22, 0.12, 1], 0, 0);
        else { R.draw(STKM, M4.trs(p.x + rx * 0.35 + fx * 0.15, p.y + 1.0, p.z + rz * 0.35 + fz * 0.15, p.ry, 0.02, 0.3, 0.02, 0, 0.6), [0.15, 0.15, 0.16, 1], 0, 0);
          R.draw(STKM, M4.trs(p.x + rx * 0.5 + fx * 0.15, p.y + 1.2, p.z + rz * 0.5 + fz * 0.15, p.ry, 0.13, 0.012, 0.16, Math.PI / 2, 0.6), [0.9, 0.25, 0.2, 1], 0, 0); } }); }); }
  function build() {
    if (built || !RP) return; built = true;
    // the corridors: a pupil or two by each of the plans' circulation labels, walking up and down
    var CL = (W.labels || []).filter(function (l) { return /^(Circulation|Corridor|Foyer|Concourse|Street|Atrium|Lobby)/i.test(l[4] || '') && l[2] > -5 && l[2] < 9; }), n = 0;
    CL.forEach(function (l, i) { if (n >= 18) return; var p = spot(l[0], l[1], l[2], 3); if (!p) return; if (LIFE.some(function (q) { return Math.abs(q.y - p[1]) < 1 && Math.hypot(q.x - p[0], q.z - p[2]) < 2.5; })) return; walker(p, 10, i); n++; if (i % 4 === 0 && n < 18) { var p2 = spot(l[0], l[1], l[2], 4); if (p2) { walker(p2, 10, i + 100); n++; } } });
    // outside: the upper courtyard, the front of the school by the visitor entrance, the path across the front lawn, the bus drop-off
    [[-11, -44, 0, 13, 6], [-34, 4, 0, 10, 3], [-12, 22, 0, 14, 3], [-45, -190, 0, 12, 3], [52, -40, 0, 14, 2]].forEach(function (o, j) {
      var gy = W.groundAt(o[0], o[1]); for (var k = 0; k < o[4]; k++) { var p = spot(o[0], o[1], RP.floorUnder(o[0], o[1], gy + 1.5, 0.2), o[3] * 0.6); if (p) walker(p, o[3], 300 + j * 10 + k); } });
    // lunch: pupils at the canteen's tables, and a queue at the servery
    var seats = (BC.SEATS || []).filter(function (s) { return s[0] > -63 && s[0] < -43 && s[1] > -93 && s[1] < -76; }), used = {};
    for (var k2 = 0; k2 < 10 && seats.length; k2++) { var si = Math.floor(rnd() * seats.length); if (used[si]) continue; used[si] = 1; var st = seats[si], lk = look(500 + k2); if (!lk) continue;
      LIFE.push({ x: st[0], y: st[2], z: st[1], ry: st[3], sit: true, look: lk, seed: rnd() * 20, walk: 0, talk: rnd() < 0.5, dine: 20 + k2 }); }
    for (var q = 0; q < 5; q++) { var lq = look(600 + q); if (!lq) continue; var qz = -91.2 + q * 0.85, qy = RP.floorUnder(-61.05, qz, 0.6, 0.15);
      LIFE.push({ x: -61.05, y: qy, z: qz, ry: 0, queue: q, qz: qz, look: lq, seed: rnd() * 20, walk: 0, tray: q < 3 ? 10 + q : 0 }); }
    // (v249) the fitness suite in use - by pupils in PE kit, each on a machine and working it: running on the treadmills, on the
    //  cross-trainer, pedalling the bike, pressing the bar on a bench, curling dumbbells, the multi-gym's chest press, the pulldown
    (BC.GYM || []).forEach(function (g, i) { if (!g.use || g.bot) return; var lg = gymLook(i); if (!lg) return; var sc = lg.scale, P0 = { gym: g.k, g: g, look: lg, seed: rnd() * 20, walk: 0, ry: g.a };
      if (g.k === 'bench') { P0.x = g.hx + Math.sin(g.a) * 1.8 * sc; P0.z = g.hz + Math.cos(g.a) * 1.8 * sc; P0.y = g.y; }   // (on its back, the eyes under the bar)
      else { P0.x = g.x; P0.z = g.z; P0.y = g.y + (g.foot || 0); }
      P0.sit = g.k !== 'tread' && g.k !== 'cross'; LIFE.push(P0); });
    // (v249) lunch: some carrying their trays across the dining hall to a table
    [[-55, -86.5], [-50, -83], [-57, -82.5], [-47.5, -81]].forEach(function (o, j) { var p = spot(o[0], o[1], 0, 1.2); if (!p) return; var n0 = LIFE.length; walker(p, 4.5, 700 + j); if (LIFE[n0]) { LIFE[n0].tray = 1 + j; LIFE[n0].sp = 0.75; } });
    // cars coming and going on the drive: up from Lough Shore Road to the front of Portora House, a pause, and back down again
    sportsBuild();   // (v269: games on the pitches)
    var COLS = ['#7e1418', '#dfe1e0', '#1d2f55', '#1c1e21', '#9ea3a8'];
    for (var c = 0; c < 2; c++) { var B = new BC.Builder(), kd = c ? 'saloon' : 'hatch', CP = BC.addCar(B, M4, BC.P, BC.MAT, BC.hex, 0, 0, 0, 0, BC.hex(COLS[(c * 2 + 1) % COLS.length]), kd, { noWheels: true });
      var WM = CP.wheels.map(function (wh, wi) { var BW = new BC.Builder(); BC.addWheel(BW, M4, BC.P, BC.MAT, BC.hex, kd, wi); return R.upload(BW); });   // (v269: the wheels apart, to turn as it rolls)
      CARS.push({ mesh: R.upload(B), wheels: WM, wpos: CP.wheels, WR: CP.WR, roll: 0, s: c * 160, dir: 1, wait: 0, sp: 6.5 }); }
    routeInit(); BC.__driveCars = CARS; BC.__driveCar = function (i) { var cr = CARS[i]; if (!cr) return null; var q = pt(cr.s); return [q[0], q[1], cr.dir > 0 ? q[2] : q[2] + Math.PI, !!cr.mc]; };   // (for the checks)
  }
  var ROUTE = [[-6.5, 261.4], [-11.0, 251.4], [-15.4, 241.3], [-19.3, 235.5], [-22.6, 226.0], [-23.3, 215.0], [-23.5, 209.8], [-24.3, 203.4], [-26.0, 198.8], [-27.6, 195.4], [-31.5, 191.5], [-36.5, 186.5],
    [-40.5, 180.5], [-45.5, 175.5], [-50.5, 171.5], [-56.5, 167.5], [-60.5, 162.5], [-64.5, 157.5], [-68.5, 151.5], [-71.5, 145.5], [-74.5, 139.5], [-78.5, 133.5], [-80.5, 127.5], [-81.5, 121.5],
    [-82.5, 115.5], [-82.5, 109.5], [-79.5, 103.5], [-76.5, 97.5], [-72.5, 91.5], [-70.8, 85.5], [-72.5, 79.5], [-73.5, 73.5], [-74.5, 67.5], [-74.5, 61.5], [-75.5, 55.5], [-75.5, 49.5],
    [-75.5, 43.5], [-76.5, 37.5], [-76.5, 31.5], [-77.2, 25.5], [-77.0, 19.5], [-76.0, 13.5], [-73.0, 9.5], [-67.5, 7.8], [-61.5, 7.5], [-55.5, 7.5], [-49.5, 7.5]];
  var RL = null, RLEN = 0;
  function routeInit() { RL = [0]; for (var i = 1; i < ROUTE.length; i++) RL.push(RL[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1])); RLEN = RL[RL.length - 1]; }
  function pt(s) { s = Math.max(0, Math.min(RLEN - 0.01, s)); var i = 1; while (i < RL.length - 1 && RL[i] < s) i++; var f = (s - RL[i - 1]) / (RL[i] - RL[i - 1]), a = ROUTE[i - 1], b = ROUTE[i];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[0] - a[0], b[1] - a[1])]; }
  // (v240) lessons: each teacher's room has a class in it - pupils at the desks facing the front (some with a hand up now and then);
  //  seats by a door are left free (a chair may have been cleared from a doorway). Done once the story has put the teachers in place
  var lessonsDone = false;
  function lessons() {
    if (lessonsDone || !BC.game || !BC.game.npcs) return; var staff = BC.game.npcs.filter(function (n) { return n.kind === 'staff' && n.room; }); if (!staff.length) return; lessonsDone = true;
    var CS = BC.CSEATS || [], DL = (W.doors && W.doors.list) || [], used = {};
    CS.forEach(function (s) { if (s[5] === undefined) s[5] = BC.roomAt ? BC.roomAt(s[0], s[2] + 0.1, s[1]) || '' : ''; });
    staff.forEach(function (n, si) { var rn = BC.roomAt ? BC.roomAt(n.x, n.y + 0.1, n.z) || n.room : n.room;
      var seats = CS.filter(function (s, k) { return !used[k] && (s[5] ? s[5] === rn : s[4] === n.room) && Math.abs(s[2] - n.y) < 0.6 && Math.hypot(s[0] - n.x, s[1] - n.z) < 13 && Math.hypot(s[0] - n.x, s[1] - n.z) > 1.6 &&
        !DL.some(function (d) { return Math.abs(d.y - s[2]) < 1 && Math.hypot(d.x - s[0], d.z - s[1]) < 1.6; }); });
      // (v268: a smaller class, sat apart - at least a desk between each, and clear of the teacher and of the pupils you can talk to -
      //  so each one can be picked out and a room never feels packed)
      var take = Math.min(4, Math.round(seats.length * 0.3)), mine = [], NP = (BC.game.npcs || []).filter(function (q) { return Math.abs(q.y - n.y) < 1.5; });
      for (var k = 0; k < seats.length && take > 0; k++) { if ((k * 7 + si) % 5 === 4) continue; var s = seats[k];
        if (mine.some(function (q) { return Math.hypot(q[0] - s[0], q[1] - s[1]) < 1.6; }) || NP.some(function (q) { return Math.hypot(q.x - s[0], q.z - s[1]) < 1.8; })) continue;
        var lk = look(900 + si * 23 + k); if (!lk) continue; used[CS.indexOf(s)] = 1; take--; mine.push(s);
        LIFE.push({ x: s[0], y: s[2], z: s[1], ry: s[3], sit: true, look: lk, seed: rnd() * 20, walk: 0, lesson: n.id, hand: rnd() < 0.25 }); } });
    BC.LESSON_SEATS_USED = used; }
  function playing() { return !!(BC.gameOn && me && !me.fly && !(BC.cine && BC.cine.on)); }
  // (v307) an area the malware still holds is deserted: nobody out in it - no pupils about the grounds there, no story characters -
  //  till it is cleared (within its ring and 12 m round it; never indoors). js/play.js asks the same of its characters
  BC.zoneHeld = function (x, z, m) { var Z = BC.Combat && BC.Combat.zones ? BC.Combat.zones() : []; if (!Z.length) return false;
    var W2 = BC.replica && BC.replica.W; if (W2 && W2.inFoot && W2.inFoot(x, z)) return false;
    for (var i = 0; i < Z.length; i++) { var q = Z[i]; if (q.secured) continue; var r = q.r1 + (m === undefined ? 12 : m); if (Math.abs(q.cx - x) < r && Math.abs(q.cz - z) < r && Math.hypot(q.cx - x, q.cz - z) < r) return true; }
    return false; };
  function update(m, dt, t) {
    T = t; if (!RP && BC.replica && BC.replica.W) { RP = BC.replica; W = RP.W; R = RP.R; me = RP.me; }
    if (!RP || !BC.Char) return; if (!built && BC.gameOn) build(); if (built && !lessonsDone) lessons(); if (!playing()) { if (BUG) scoreBug(true); return; } dt = Math.min(dt, 0.1);
    var rush = BC.lifeRush > t ? 2.3 : 1;   // (v234: the school bell - everyone hurries)
    if (!(update._nt > t - 0.5)) { update._nt = t; var NEAR = LIFE.filter(function (q) { return Math.hypot(q.x - me.x, q.z - me.z) < 70; });   // (v268: who is near whom, twice a second)
      NEAR.forEach(function (q) { q.near = q.sit || q.gym ? null : NEAR.filter(function (o) { return o !== q && Math.abs(o.x - q.x) < 3 && Math.abs(o.z - q.z) < 3; }); }); }
    games(dt, t);
    if (!(update._zt > t - 1)) { update._zt = t; LIFE.forEach(function (p) { if (!p.sport) p.zh = BC.zoneHeld(p.hx !== undefined ? p.hx : p.x, p.hz !== undefined ? p.hz : p.z) || BC.zoneHeld(p.x, p.z); }); }   // (v307)
    LIFE.forEach(function (p) {
      if (p.sport || p.hide || p.zh) return;   // (v269: the games move their own players) (v272: and nobody who is not about just now - js/day.js)
      if (p.chat > t && !p.sit) { var ty0 = Math.atan2(me.x - p.x, me.z - p.z); p.ry += (((ty0 - p.ry + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 6); p.walk = Math.max(0, p.walk - dt * 4); return; }   // (chatting to you: they stop and face you)
      if (p.conv && !p.sit && !p.gym && p.queue === undefined) { var cv = p.conv, fo = cv.a === p ? cv.b : cv.a;   // (v262: talking to a friend - js/lore.js: they stop and face each other)
        if (fo && cv.on) { var ty1 = Math.atan2(fo.x - p.x, fo.z - p.z); p.ry += (((ty1 - p.ry + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 5); p.walk = Math.max(0, p.walk - dt * 4); p.tgt = null; return; } }
      if (p.gym) { if (p.gym === 'tread') p.walk = Math.min(1.35, (p.walk || 0) + dt * 3); return; }   // (back to their run)
      if (p.sit) return;
      if (p.queue !== undefined) { var k = Math.sin(t * 0.5 + p.queue * 0.7); p.z = p.qz + Math.max(0, k) * 0.25; p.walk = k > 0.6 ? 0.6 : 0; return; }   // (shuffling up the queue)
      if (Math.hypot(p.x - me.x, p.z - me.z) > 120) return;
      if (p.tgt) { var dx = p.tgt[0] - p.x, dz = p.tgt[1] - p.z, d = Math.hypot(dx, dz);
        var ahead = Math.hypot(me.x - p.x, me.z - p.z) < 1.1 && Math.abs(me.y - p.y) < 1.5 && ((me.x - p.x) * dx + (me.z - p.z) * dz) > 0;   // (you're in the way: they wait)
        if (d < 0.15) { p.tgt = null; p.t = 1 + Math.random() * 4; p.walk = 0; }
        if (!ahead && p.near) ahead = p.near.some(function (o) { if (o === p || o.sit) return false; var ox = o.x - p.x, oz = o.z - p.z, od = Math.hypot(ox, oz); return od < 0.75 && (ox * dx + oz * dz) > 0 && Math.abs(o.y - p.y) < 1; });   // (v268: nor through each other - one waits)
        if (ahead && p.near) { p.blk = (p.blk || 0) + dt; if (p.blk > 2.5) { p.blk = 0; p.tgt = null; p.t = 0.2; } } else p.blk = 0;   // (and after a moment's wait picks somewhere else to go)
        if (!p.tgt) { }
        else if (!ahead) { var mv = Math.min(d, p.sp * rush * dt); p.x += dx / d * mv; p.z += dz / d * mv; var ty = Math.atan2(dx, dz); p.ry += (((ty - p.ry + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 8); p.walk = Math.min(1, p.walk + dt * 4); }
        else p.walk = Math.max(0, p.walk - dt * 4); }
      else { p.t -= dt * rush; p.walk = Math.max(0, p.walk - dt * 4);
        if (p.t <= 0) { p.t = 0.6; for (var k2 = 0; k2 < 4; k2++) { var a = Math.random() * 6.283, r = 2 + Math.random() * p.R, x = p.hx + Math.sin(a) * r, z = p.hz + Math.cos(a) * r;
            if (Math.hypot(x - p.hx, z - p.hz) > p.R) continue; if (okAt(x, z, p.y) && lineOK(p.x, p.z, x, z, p.y)) { p.tgt = [x, z]; break; } } } }
    });
    CARS.forEach(function (c) {
      if (c.wait > 0) { c.wait -= dt; if (c.wait <= 0) c.dir = -c.dir; return; }
      var q = pt(c.s), q2 = pt(c.s + c.dir * 6), fx = q2[0] - q[0], fz = q2[1] - q[1];
      var blocked = Math.hypot(me.x - q[0], me.z - q[1]) < 7 && ((me.x - q[0]) * fx + (me.z - q[1]) * fz) > 0;   // (you're in the road: it stops for you)
      if (!blocked) { c.s += c.dir * c.sp * dt; c.roll += c.sp * dt / (c.WR || 0.335); }   // (the wheels turn with the distance rolled)
      if (c.s >= RLEN - 0.5) { c.s = RLEN - 0.5; c.wait = 7; } else if (c.s <= 0) { c.s = 0; c.wait = 9; } });
  }
  // (v249) what a pupil holds or has in front of them: a tray of lunch, a barbell, dumbbells, the pulldown's bar on its cable
  var FOODS = [['#e8c45a', '#8a4a2a', '#5a9a3a'], ['#f3e7c4', '#c0612b', '#4f8a32'], ['#d9a441', '#9c3d22', '#e9e2cf'], ['#c8452c', '#f0d48a', '#3f7d2e']], TRAYC = ['#8c5a3c', '#2f6fb3', '#3c8a5a'];
  function dr(mesh, x, y, z, ry, sx, sy, sz, col, mat, rx, rz) { var m = R.meshCache[mesh]; if (!m) return; R.draw(m, M4.trs(x, y, z, ry, sx, sy, sz, rx || 0, rz || 0), col, 0, mat === undefined ? 0 : mat); }
  function hexc(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255, 1]; }
  function tray(x, y, z, ry, k) {   // a canteen tray: a plate of hot food (a main, a side, the veg), a carton of juice, a pudding, a fork
    var ca = Math.cos(ry), sa = Math.sin(ry), F = FOODS[k % 4]; function q(lx, lz) { return [x + lx * ca + lz * sa, z - lx * sa + lz * ca]; }
    dr('rbox', x, y + 0.01, z, ry, 0.4, 0.02, 0.3, hexc(TRAYC[k % 3]), 0);
    var pl = q(-0.05, 0.02); dr('disc', pl[0], y + 0.026, pl[1], 0, 0.24, 0.012, 0.24, [0.96, 0.96, 0.94, 1], 0);
    var a1 = q(-0.1, 0.05), a2 = q(0.0, 0.06), a3 = q(-0.05, -0.04);
    dr('sph', a1[0], y + 0.045, a1[1], ry, 0.1, 0.035, 0.07, hexc(F[0]), 0); dr('rbox', a2[0], y + 0.045, a2[1], ry + 0.3, 0.09, 0.03, 0.05, hexc(F[1]), 0); dr('sph', a3[0], y + 0.04, a3[1], ry, 0.09, 0.025, 0.06, hexc(F[2]), 0);
    var c1 = q(0.14, 0.08); dr('rbox', c1[0], y + 0.07, c1[1], ry, 0.06, 0.1, 0.04, hexc(['#f39c12', '#3498db', '#e74c3c'][k % 3]), 0);
    var c2 = q(0.13, -0.07); dr('disc', c2[0], y + 0.04, c2[1], 0, 0.09, 0.05, 0.09, [0.95, 0.93, 0.88, 1], 0); dr('disc', c2[0], y + 0.067, c2[1], 0, 0.075, 0.006, 0.075, hexc(['#e8d27a', '#c46b8a', '#7a4b2a'][k % 3]), 0);
    var c3 = q(0.07, 0.0); dr('rbox', c3[0], y + 0.024, c3[1], ry, 0.012, 0.006, 0.17, [0.75, 0.77, 0.8, 1], 25); }
  // (v387) in the rain, most pupils out walking about the grounds put an umbrella up: a canopy of eight panels on a shaft, held
  //  up in the right hand, its colour their own (black, navy, the school's maroon, red, green, a yellow one now and then)
  var UMB = null, UMBC = ['#17181b', '#1b2142', '#7a1428', '#b3202b', '#2f6b3a', '#17181b', '#d9a520', '#1b2142'], RAINK = 0;
  function umbMesh() { if (UMB) return UMB; var B = new BC.Builder(), N = 8, P = [[0, 0.27, 0]], RG = [[0.3, 0.2], [0.53, 0.0]];
    function tri(a, b, c, k) { var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      [[a, b, c, 1], [a, c, b, -1]].forEach(function (q) { var sg = q[3], up = ny * sg > 0, sh = up ? k : 0.5;   // (the top of the canopy lit; its underside in shade)
        [q[0], q[1], q[2]].forEach(function (v) { B.v(v[0], v[1], v[2], nx * sg, ny * sg, nz * sg, sh, sh, sh, 0, 0); }); }); }
    for (var i = 0; i < N; i++) { var a0 = i / N * 6.2832, a1 = (i + 1) / N * 6.2832, k = i % 2 ? 0.86 : 1;
      function at(r, y, a) { return [r * Math.cos(a), y, r * Math.sin(a)]; }
      var m0 = at(RG[0][0], RG[0][1], a0), m1 = at(RG[0][0], RG[0][1], a1), r0 = at(RG[1][0], RG[1][1], a0), r1 = at(RG[1][0], RG[1][1], a1);
      tri(P[0], m0, m1, k); tri(m0, r0, r1, k); tri(m0, r1, m1, k); }
    B._unf = true; UMB = R.upload(B); return UMB; }
  function umbrella(p, pose) {
    var H = pose.handsW && pose.handsW[1]; if (!H) return; var m = umbMesh(), c = hexc(UMBC[Math.floor(p.seed * 7.7) % UMBC.length]), top = H[1] + 0.9;
    dr('cyl', H[0], (H[1] - 0.06 + top) / 2, H[2], 0, 0.016, top - H[1] + 0.06, 0.016, [0.16, 0.16, 0.17, 1], 25);   // (the shaft)
    dr('cyl', H[0], H[1] - 0.02, H[2], 0, 0.034, 0.13, 0.034, [0.1, 0.08, 0.07, 1], 0);   // (the handle)
    R.draw(m, M4.trs(H[0], top, H[2], p.seed, 1, 1, 1, Math.sin(T * 1.7 + p.seed) * 0.03, Math.cos(T * 1.3 + p.seed) * 0.03), c, 0, 26);
    dr('cyl', H[0], top + 0.31, H[2], 0, 0.012, 0.08, 0.012, [0.16, 0.16, 0.17, 1], 25); }   // (the tip)
  function held(p, pose) {
    var H = pose.handsW, ry = p.ry;
    if (p._umb) umbrella(p, pose);
    if (p.tray && H) { var mx = (H[0][0] + H[1][0]) / 2, my = Math.max(H[0][1], H[1][1]), mz = (H[0][2] + H[1][2]) / 2; tray(mx + Math.sin(ry) * 0.06, my + 0.02, mz + Math.cos(ry) * 0.06, ry, p.tray); }
    if (p.dine) { var fx = p.x + Math.sin(ry) * 0.45, fz = p.z + Math.cos(ry) * 0.45; tray(fx, p.y + 0.74, fz, ry, p.dine); }
    if (!H || !p.gym) return;
    var CH = [0.8, 0.82, 0.85, 1], PL = [0.1, 0.1, 0.11, 1];
    if (p.gym === 'bench' || p.gym === 'pull' || p.gym === 'press') {   // a bar between the hands, across the body
      var bx = (H[0][0] + H[1][0]) / 2, by = (H[0][1] + H[1][1]) / 2, bz = (H[0][2] + H[1][2]) / 2, ax = Math.cos(ry), az = -Math.sin(ry);
      var len = p.gym === 'bench' ? 1.8 : p.gym === 'pull' ? 1.1 : 0.0;
      if (len) { dr('cyl', bx, by, bz, ry, 0.03, len, 0.03, CH, 25, 0, Math.PI / 2);
        if (p.gym === 'bench') [-1, 1].forEach(function (e) { [[0.6, 0.45, 0.05], [0.66, 0.34, 0.04]].forEach(function (w) { dr('disc', bx + ax * e * w[0], by, bz + az * e * w[0], ry, w[1], w[2], w[1], PL, 0, 0, Math.PI / 2); }); });
        if (p.gym === 'pull' && p.g.cable) { var cx = p.g.cable[0], cz = p.g.cable[1], top = p.g.y + 2.1, mid = (by + top) / 2; dr('cyl', (bx + cx) / 2, mid, (bz + cz) / 2, 0, 0.012, top - by, 0.012, [0.12, 0.12, 0.13, 1], 0); } }
      else H.forEach(function (h) { dr('cyl', h[0], h[1], h[2], ry, 0.035, 0.14, 0.035, [0.12, 0.12, 0.13, 1], 0, 0, Math.PI / 2); });   // (the press's grips)
    } else if (p.gym === 'curl') H.forEach(function (h) { var ax2 = Math.cos(ry), az2 = -Math.sin(ry);   // a dumbbell in each hand
      dr('cyl', h[0], h[1], h[2], ry, 0.025, 0.16, 0.025, CH, 25, 0, Math.PI / 2); [-1, 1].forEach(function (e) { dr('cyl', h[0] + ax2 * e * 0.1, h[1], h[2] + az2 * e * 0.1, ry, 0.1, 0.05, 0.1, PL, 0, 0, Math.PI / 2); }); });
  }
  BC.gymHeld = function (p, pose) { if (!R && BC.replica) R = BC.replica.R; held(p, pose); };   // (the gym's robots - js/play.js - hold their bars too)
  // (v272) lamp columns down the drive, every 30 m on alternate sides - their lanterns lit after dark (js/day.js)
  var LAMPS = null, LPM = null, LBM = null, LCM = null;
  var LAMPLIT = false;
  function lampsInit() { LAMPS = []; if (!RL) routeInit(); var sd = 1;
    for (var s = 14; s < RLEN - 8; s += 30) { var a = pt(s), b = pt(s + 2), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      var px = a[0] + dz * 5.4 * sd, pz = a[1] - dx * 5.4 * sd, ax = -dz * sd, az = dx * sd; sd = -sd;
      if (W.inFoot && W.inFoot(px, pz)) continue; LAMPS.push([px, W.groundAt(px, pz), pz, ax, az, Math.atan2(-az, ax)]); } BC.__lamps = LAMPS; }
  function drawLamps(e, sh) {
    if (!LAMPS) lampsInit(); if (!LAMPLIT && R.setLampLight) LAMPLIT = R.setLampLight(LAMPS.map(function (L) { return [L[0] + L[3], L[1] + 6.05, L[2] + L[4], 6.05]; }));   // (v353: their light pools on the ground at night)
    if (!LPM) { LPM = R.prim('lp_pole', BC.P.cyl(8)); LBM = R.prim('lp_box', BC.P.box());
      // (v428) the column as a modern LED street light: a tapered round column on its root collar, a swept arm, a slim flat lantern
      var MDl = BC.MODELS; if (MDl && MDl.Prim && MDl.lathe && MDl.tube && MDl.rbox) try { var LP = new MDl.Prim();
        MDl.lathe(LP, [[0, 0], [0.15, 0], [0.15, 0.06], [0.125, 0.1], [0.115, 0.62], [0.095, 0.68], [0.09, 0.7]], 16);
        MDl.lathe(LP, [[0.09, 0.7], [0.052, 5.98], [0.04, 6.02], [0, 6.03]], 16);
        var A0 = [0, 5.96, 0], A1 = [0.06, 6.28, 0], A2 = [0.92, 6.17, 0], prev = A0;
        for (var ai = 1; ai <= 8; ai++) { var t = ai / 8, it = 1 - t, q = [it * it * A0[0] + 2 * it * t * A1[0] + t * t * A2[0], it * it * A0[1] + 2 * it * t * A1[1] + t * t * A2[1], 0]; MDl.tube(LP, prev, q, 0.036 - 0.008 * t, 10, ai === 8); prev = q; }
        var HB = MDl.rbox(0.66, 0.075, 0.27, 0.03); for (var hi = 0; hi < HB.p.length; hi++) { var hp = HB.p[hi]; LP.p.push([hp[0] + 1.0, hp[1] + 6.08, hp[2]]); LP.n.push(HB.n[hi]); }
        LCM = R.prim('lp_column', LP); } catch (eL) { LCM = null; } }
    var nt = R.env.night || 0, on = nt > 0.25 || (BC.day && BC.day.dark && BC.day.dark());
    LAMPS.forEach(function (L) { if (Math.hypot(L[0] - e[0], L[2] - e[2]) > (sh ? 60 : 200) || !R.inView(L[0], L[1] + 3, L[2], 5)) return; var x = L[0], y = L[1], z = L[2];
      if (LCM) R.draw(LCM, M4.trs(x, y, z, L[5]), [0.24, 0.26, 0.28, 1], 0, 0);
      else { R.draw(LPM, M4.trs(x, y + 0.35, z, 0, 0.3, 0.7, 0.3), [0.17, 0.18, 0.2, 1], 0, 0);
      R.draw(LPM, M4.trs(x, y + 3.2, z, 0, 0.14, 6.1, 0.14), [0.22, 0.24, 0.26, 1], 0, 0);
      R.draw(LBM, M4.trs(x + L[3] * 0.5, y + 6.18, z + L[4] * 0.5, L[5], 1.0, 0.07, 0.08), [0.22, 0.24, 0.26, 1], 0, 0);
      R.draw(LBM, M4.trs(x + L[3] * 1.0, y + 6.12, z + L[4] * 1.0, L[5], 0.6, 0.12, 0.24), [0.25, 0.27, 0.3, 1], 0, 0); }
      if (!sh) R.draw(LBM, M4.trs(x + L[3] * 1.0, y + 6.05, z + L[4] * 1.0, L[5], 0.5, 0.03, 0.19), on ? [1.0, 0.86, 0.62, 1] : [0.78, 0.8, 0.82, 1], on ? 2.4 : 0, 0); });
  }
  function draw(R2, c, t, sh) {
    if (!built || !playing()) return; var e = R.camEye || [me.x, me.y, me.z];
    // (v240: the nearest few only - a class in every room seen down a glazed corridor cost thousands of draws a frame; the pupils in a
    //  lesson only from close by, and at most 18 people about the school at once, 8 in the shadows)
    var cand = [], small = Math.min(innerWidth, innerHeight) < 540, MAXN = sh ? 8 : Math.round((small ? 11 : 18) * Math.min(1, (BC.farMul || 1) * Math.min(1, BC.farDyn || 1)));   // (v253: fewer when the frame rate is pressed)
    for (var i = 0; i < LIFE.length; i++) { var q = LIFE[i]; if (q.hide || q.zh) continue; var dq = Math.hypot(q.x - e[0], q.z - e[2]); if (dq > (sh ? 25 : 45 * (BC.farMul || 1) * Math.max(0.6, Math.min(1, BC.farDyn || 1))) || (q.lesson && (dq > 11 || sh)) || (sh && (q.gym || (W.inFoot && W.inFoot(q.x, q.z)))) || Math.abs(q.y - e[1]) > 6 || !R.inView(q.x, q.y + 1, q.z, 1.5)) continue; cand.push([dq, q]); }
    cand.sort(function (a, b) { return a[0] - b[0]; }); var shown = 0; var wxn = BC.weather ? BC.weather.now() : null; RAINK = wxn ? wxn.rain : 0;
    cand.forEach(function (cq) { var p = cq[1]; if (shown >= MAXN || (BC.seeChar && !BC.seeChar(p, e))) return; shown++; if (!sh) p._drT = T;   // (v262: drawn just now - its name tag and its chatter go only with a pupil you can see)   // (v237: not through walls)
      var wv = p.hand ? Math.max(0, Math.min(1, (Math.sin(T * 0.23 + p.seed) - 0.8) / 0.07)) : 0,   /* (v375: the arm eased up and down over half a second) */ talk = p.chat > T || p.say > T || (!!p.talk && !p.conv && Math.sin(T * 0.7 + p.seed) > 0.3);
      var pose = { t: T + p.seed, walk: p.walk || 0, seed: p.seed, sit: !!p.sit, seat: p.sit ? 0.47 : undefined, wave: wv, talk: talk };
      if (p.gym) { var ex = BC.Char.exercise(p.gym, p.chat > T ? 0 : T + p.seed); pose = Object.assign({ t: T + p.seed, seed: p.seed, talk: p.chat > T || p.say > T }, ex);
        if (p.chat > T && p.gym === 'tread') pose.walk = 0;
        if (p.g.seat) pose.seat = p.g.seat; if (p.gym === 'bench') pose.lie = p.g.lie; }
      else if (p.sport === 'tennis' || p.sport === 'hockey') pose.arms = [[-0.6, 0.25, -0.55], [-0.35, 0.1, -0.25]];   // (racket or stick held out)
      if (p.sport && p.sport !== 'tennis') matchPose(p, pose);
      else if (p.tray) pose.arms = [[-0.72, 0.06, -0.95], [-0.72, 0.06, -0.95]];   // (carrying a tray in both hands)
      else if (p.dine && !talk) { var ec = (T * 0.31 + p.seed) % 4; pose.arms = [[-0.78, 0.1, -0.75], ec < 0.9 ? [-0.95 - Math.sin(ec / 0.9 * Math.PI) * 0.35, 0.18, -0.75 - Math.sin(ec / 0.9 * Math.PI) * 1.45] : [-0.78, 0.1, -0.75]]; }   // (a forkful now and then)
      p._umb = RAINK > 0.22 && !p.sport && !p.sit && !p.tray && !p.dine && !p.gym && p.queue === undefined && (p._dc === 4 || (p._dc === undefined && p.R && W && W.inFoot && !W.inFoot(p.hx, p.hz))) && ((p.seed * 13.37) % 1) < 0.75 && !pose.arms;
      if (p._umb) { pose.arms = [null, [-0.98, 0.1, -1.3]]; pose.wave = 0; }   // (the umbrella held up in the right hand)
      BC.Char.draw(R, p.look, pose, p.x, p.y + (p.yOff || 0), p.z, p.ry);
      if (!sh) held(p, pose); });
    if (!sh) drawGames(e);
    drawLamps(e, sh);
    CARS.forEach(function (cr, ci) { var q = pt(cr.s); if (Math.hypot(q[0] - e[0], q[1] - e[2]) > 220) return; var hd = cr.dir > 0 ? q[2] : q[2] + Math.PI, gy = W.groundAt(q[0], q[1]);
      // (v335) once the free car model has loaded (js/props.js): its body, in this car's colour, and its four wheels, each turning about its own
      //  axle. The model faces +x; the car here faces +z, so the model is turned a quarter round onto it
      if (!cr.mc && BC.PROPSYS) { var PSL = BC.PROPSYS, bk = 'car_hatchb_' + (ci ? 'silver' : 'red'), bm = PSL.mesh(bk), WK = ['fl', 'fr', 'rl', 'rr'], wm = WK.map(function (k) { return PSL.mesh('car_hatchw_' + k); });
        if (bm && wm.every(function (m) { return m; })) { var MC = M4.trs(0, 0, 0, -Math.PI / 2, 1, 1, 1);
          var wc = WK.map(function (k) { var P0 = BC.PROPMODELS['car_hatchw_' + k]; return [P0.lo[0] + P0.size[0] / 2, P0.lo[1] + P0.size[1] / 2, P0.lo[2] + P0.size[2] / 2]; });
          cr.mesh = bm; cr.wheels = wm; cr.mc = MC; cr.wc = wc; cr.WR = BC.PROPMODELS.car_hatchw_fl.size[1] / 2;
          cr.wpos = wc.map(function (c) { return { x: -c[2], y: c[1], z: c[0] }; }); } }   // (the wheel centres in the car's own frame: the model's x forward is its z, its z its -x)
      if (!R.inView(q[0], gy + 1, q[1], 4)) return;
      // (v269) the car sits on the road as it lies: each wheel on the ground under it - the body pitched to the slope between its axles
      //  and rolled to the camber across them - and the wheels turn on their axles as it rolls
      var fz = Math.sin(hd), fx0 = Math.cos(hd), WP = cr.wpos || [], gAt = function (lx, lz) { return W.groundAt(q[0] + lx * fx0 + lz * fz, q[1] - lx * fz + lz * fx0); };
      var zF = 1.32, zR = -1.38, xS = 0.8; if (WP.length) { zF = Math.max.apply(null, WP.map(function (w) { return w.z; })); zR = Math.min.apply(null, WP.map(function (w) { return w.z; })); xS = Math.abs(WP[0].x); }
      var gF = (gAt(-xS, zF) + gAt(xS, zF)) / 2, gR = (gAt(-xS, zR) + gAt(xS, zR)) / 2, gL = (gAt(xS, zF) + gAt(xS, zR)) / 2, gRt = (gAt(-xS, zF) + gAt(-xS, zR)) / 2;
      var pitch = Math.atan2(gF - gR, zF - zR), rollA = Math.atan2(gL - gRt, 2 * xS), ymid = gR + (gF - gR) * (-zR / (zF - zR));
      var TC = M4.trs(q[0], ymid + 0.02, q[1], hd, 1, 1, 1, -pitch, rollA);
      if (cr.mc) { R.draw(cr.mesh, M4.mul(TC, cr.mc), [1, 1, 1, 1], 0);
        if (!sh) cr.wheels.forEach(function (wm, wi) { var wp = WP[wi], c = cr.wc[wi]; R.draw(wm, M4.mul(TC, M4.mul(M4.trs(wp.x, wp.y, wp.z, 0, 1, 1, 1, cr.roll, 0), M4.mul(cr.mc, M4.trs(-c[0], -c[1], -c[2], 0, 1, 1, 1)))), [1, 1, 1, 1], 0); });
        return; }
      R.draw(cr.mesh, TC, [1, 1, 1, 1], 0);
      if (cr.wheels && !sh) cr.wheels.forEach(function (wm, wi) { var wp = WP[wi]; R.draw(wm, M4.mul(TC, M4.trs(wp.x, wp.y, wp.z, 0, 1, 1, 1, cr.roll, 0)), [1, 1, 1, 1], 0); }); });
  }
  BC.hooks = BC.hooks || []; BC.hooks.push({ update: update, draw: function (R2, c, t) { draw(R2, c, t, false); }, shadow: function (R2, c, t) { draw(R2, c, t, true); } });
  BC.life = { list: function () { return LIFE; }, games: function () { return GAMES; }, __t: { sportsBuild: function () { sportsBuild(); }, games: function (dt, t) { T = t; games(dt, t); }, init: function (rp) { RP = rp; W = rp.W; R = rp.R; me = rp.me; } }, cars: function () { return CARS; }, now: function () { return T; }, okLine: function (x0, z0, x1, z1, y) { return !!RP && lineOK(x0, z0, x1, z1, y); }, okAt: function (x, z, y) { return !!RP && okAt(x, z, y); } };
})(window.BC = window.BC || {});
