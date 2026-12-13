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
  //      two tennis courts beside the MUGA): five-a-side football on the MUGA, a rally on each tennis court, and - once the malware is
  //      cleared off it - a game of hockey on the pitch. Ball and players move on the ground; nobody leaves their surface
  var SP_TL = [49, -306], SP_U = [0.9597, 0.2813], SP_V = [-0.2813, 0.9597], GAMES = [], BALLM = null, STKM = null;
  function spW(s, t) { return [SP_TL[0] + SP_U[0] * s + SP_V[0] * t, SP_TL[1] + SP_U[1] * s + SP_V[1] * t]; }
  var SP_ANG = Math.atan2(SP_U[0], SP_U[1]);   // (the heading of +s)
  function heading(ds, dt2) { var wx = SP_U[0] * ds + SP_V[0] * dt2, wz = SP_U[1] * ds + SP_V[1] * dt2; return Math.atan2(wx, wz); }
  function player(sport, i, team) { var lk = gymLook(40 + i + (sport === 'hockey' ? 30 : sport === 'tennis' ? 60 : 0)); if (!lk) return null;
    if (sport !== 'tennis') lk.shirt = team ? '#f2f2ee' : '#c8202f'; var p = { sport: sport, team: team, look: lk, seed: rnd() * 20, walk: 0, ry: 0, x: 0, y: 0, z: 0, s: 0, t: 0 }; LIFE.push(p); return p; }
  function teamGame(sport, s0, s1, t0, t1, n) {   // football or hockey: two teams on a rectangle (s0..s1 across, t0..t1 along); goals at the t ends
    var G = { kind: sport, s0: s0, s1: s1, t0: t0, t1: t1, ball: { s: (s0 + s1) / 2, t: (t0 + t1) / 2, vs: 0, vt: 0, h: 0 }, P: [], on: true };
    for (var k = 0; k < n * 2; k++) { var team = k % 2, j = k >> 1, p = player(sport, k + (sport === 'hockey' ? 100 : 0), team); if (!p) continue;
      var ls = s0 + (s1 - s0) * ((j % 3) + 1) / 4, lt = team ? t0 + (t1 - t0) * (0.18 + 0.16 * Math.floor(j / 3) + (j === 0 ? -0.08 : 0.1)) : t1 - (t1 - t0) * (0.18 + 0.16 * Math.floor(j / 3) + (j === 0 ? -0.08 : 0.1));
      p.home = [ls, lt]; p.s = ls; p.t = lt; p.cd = 0; G.P.push(p); }
    GAMES.push(G); return G; }
  function tennis(cs, ct) { var G = { kind: 'tennis', cs: cs, ct: ct, P: [], k: 0, u: 0, from: 0, land: cs, on: true };
    [-1, 1].forEach(function (e, i) { var p = player('tennis', 80 + GAMES.length * 2 + i, i); if (!p) return; p.end = e; p.s = cs + (rnd() - 0.5) * 2; p.t = ct + e * 11.3; G.P.push(p); }); GAMES.push(G); }
  function sportsBuild() {
    teamGame('football', 4, 56.4, 107, 144, 5);                     // the MUGA (t 104..147)
    tennis(73.7, 102.7); tennis(73.7, 130.3);
    teamGame('hockey', 4, 56.4, 6, 98, 5).hockey = true; }
  function hockeyOn() { var Z = BC.Combat && BC.Combat.zones ? BC.Combat.zones() : []; var z = Z.filter(function (q) { return q.name === 'Eisenhower Fields'; })[0]; return !z || !!z.secured; }
  function games(dt, t) {
    if (!GAMES.length) return; var hk = (games._t > t - 1) ? games._hk : (games._hk = hockeyOn(), games._t = t, games._hk);
    GAMES.forEach(function (G) {
      if (G.kind === 'hockey' && G.on !== hk) { G.on = hk; G.P.forEach(function (p) { p.hide = !hk; }); if (hk && BC.game && BC.game.toast && !G.told) { G.told = 1; BC.game.toast('🏑 The hockey pitch is clear - a game is on!'); } }
      var far = G.P.length && Math.hypot(G.P[0].x - me.x, G.P[0].z - me.z) > 160;
      if (!G.on || far) { G.P.forEach(function (p) { var w = spW(p.s, p.t); p.x = w[0]; p.z = w[1]; p.y = W.groundAt(w[0], w[1]); }); return; }
      if (G.kind === 'tennis') {   // a rally: the ball flies baseline to baseline in an arc, a bounce, the other player moves across to meet it
        G.u += dt / 1.45; if (G.u >= 1) { G.u -= 1; G.from = 1 - G.from; G.land = G.cs + (rnd() - 0.5) * 7; }
        G.P.forEach(function (p, i) { var tgS = i === G.from ? p.s : G.land, ds = tgS - p.s, mv = Math.min(Math.abs(ds), 3.2 * dt); p.s += Math.sign(ds) * mv; p.walk = Math.min(1.3, Math.abs(ds) > 0.05 ? 1.2 : Math.max(0, p.walk - dt * 3)); p.ry = heading(0, -p.end); });
        var a = G.P[G.from], b = G.P[1 - G.from]; if (a && b) { var u = G.u; G.ball = { s: a.s + (G.land - a.s) * u, t: a.t + (b.t - a.t) * u, h: 1.0 + Math.sin(Math.PI * Math.min(1, u / 0.7)) * 1.6 * (u < 0.7 ? 1 : 0) + (u >= 0.7 ? Math.sin(Math.PI * (u - 0.7) / 0.3) * 0.8 : 0) }; }
      } else {   // football / hockey: the nearest of each side goes for the ball, the rest keep their places, shifted towards it; a pass or a shot when it's at your feet
        var B = G.ball; B.s += B.vs * dt; B.t += B.vt * dt; var dmp = Math.pow(G.kind === 'hockey' ? 0.55 : 0.4, dt); B.vs *= dmp; B.vt *= dmp;
        if (B.s < G.s0) { B.s = G.s0; B.vs = Math.abs(B.vs); } if (B.s > G.s1) { B.s = G.s1; B.vs = -Math.abs(B.vs); }
        if (B.t < G.t0 || B.t > G.t1) { var mid = (G.s0 + G.s1) / 2; if (Math.abs(B.s - mid) < 2.5) { B.s = mid; B.t = (G.t0 + G.t1) / 2; B.vs = B.vt = 0; } else { B.t = Math.max(G.t0, Math.min(G.t1, B.t)); B.vt = -B.vt; } }
        var chase = [null, null], cd = [1e9, 1e9]; G.P.forEach(function (p) { var d = Math.hypot(p.s - B.s, p.t - B.t); if (d < cd[p.team]) { cd[p.team] = d; chase[p.team] = p; } });
        var cs0 = (G.s0 + G.s1) / 2, ct0 = (G.t0 + G.t1) / 2;
        G.P.forEach(function (p) { p.cd = Math.max(0, p.cd - dt); var ts, tt;
          if (p === chase[p.team]) { ts = B.s; tt = B.t + (p.team ? -0.4 : 0.4); } else { ts = p.home[0] + (B.s - cs0) * 0.35; tt = p.home[1] + (B.t - ct0) * 0.45; }
          var ds = ts - p.s, dd = tt - p.t, d = Math.hypot(ds, dd), sp = p === chase[p.team] ? 4.2 : 2.6, mv = Math.min(d, sp * dt);
          if (d > 0.05) { p.s += ds / d * mv; p.t += dd / d * mv; p.ry = heading(ds, dd); p.walk = Math.min(1.35, p.walk + dt * 4); } else p.walk = Math.max(0, p.walk - dt * 4);
          if (Math.hypot(p.s - B.s, p.t - B.t) < 0.7 && p.cd <= 0 && Math.hypot(B.vs, B.vt) < 4) {   // (on the ball: pass forward to a team-mate, or shoot)
            var gT = p.team ? G.t1 + 1 : G.t0 - 1, mates = G.P.filter(function (o) { return o !== p && o.team === p.team && (p.team ? o.t > p.t : o.t < p.t); }), tg = mates.length && rnd() < 0.7 ? mates[Math.floor(rnd() * mates.length)] : null;
            var ax = tg ? tg.s - B.s : cs0 + (rnd() - 0.5) * 3 - B.s, at = tg ? tg.t - B.t : gT - B.t, al = Math.hypot(ax, at) || 1, kv = tg ? 7 + rnd() * 3 : 11;
            B.vs = ax / al * kv; B.vt = at / al * kv; p.cd = 1.2; } });
      }
      G.P.forEach(function (p) { var w = spW(p.s, p.t); p.x = w[0]; p.z = w[1]; p.y = W.groundAt(w[0], w[1]) + 0.08; });
    }); }
  function drawGames(e) {
    if (!GAMES.length) return; if (!BALLM) { BALLM = R.prim('lf_ball', BC.P.sphere(10)); STKM = R.prim('lf_stick', BC.P.cyl(6)); }
    GAMES.forEach(function (G) { if (!G.on || !G.ball) return; var w = spW(G.ball.s, G.ball.t); if (Math.hypot(w[0] - e[0], w[1] - e[2]) > 60) return;
      var gy = W.groundAt(w[0], w[1]) + 0.08, r = G.kind === 'football' ? 0.22 : G.kind === 'hockey' ? 0.075 : 0.07;
      R.draw(BALLM, M4.trs(w[0], gy + (G.ball.h || 0) + r / 2, w[1], 0, r, r, r), G.kind === 'football' ? [0.95, 0.95, 0.93, 1] : G.kind === 'hockey' ? [0.96, 0.96, 0.9, 1] : [0.85, 0.95, 0.2, 1], 0, 0);
      if (G.kind !== 'football') G.P.forEach(function (p) { if (Math.hypot(p.x - e[0], p.z - e[2]) > 40) return; var fx = Math.sin(p.ry), fz = Math.cos(p.ry), rx = Math.cos(p.ry), rz = -Math.sin(p.ry);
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
    routeInit();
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
  function update(m, dt, t) {
    T = t; if (!RP && BC.replica && BC.replica.W) { RP = BC.replica; W = RP.W; R = RP.R; me = RP.me; }
    if (!RP || !BC.Char) return; if (!built && BC.gameOn) build(); if (built && !lessonsDone) lessons(); if (!playing()) return; dt = Math.min(dt, 0.1);
    var rush = BC.lifeRush > t ? 2.3 : 1;   // (v234: the school bell - everyone hurries)
    if (!(update._nt > t - 0.5)) { update._nt = t; var NEAR = LIFE.filter(function (q) { return Math.hypot(q.x - me.x, q.z - me.z) < 70; });   // (v268: who is near whom, twice a second)
      NEAR.forEach(function (q) { q.near = q.sit || q.gym ? null : NEAR.filter(function (o) { return o !== q && Math.abs(o.x - q.x) < 3 && Math.abs(o.z - q.z) < 3; }); }); }
    games(dt, t);
    LIFE.forEach(function (p) {
      if (p.sport) return;   // (v269: the games move their own players)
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
  function held(p, pose) {
    var H = pose.handsW, ry = p.ry;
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
  function draw(R2, c, t, sh) {
    if (!built || !playing()) return; var e = R.camEye || [me.x, me.y, me.z];
    // (v240: the nearest few only - a class in every room seen down a glazed corridor cost thousands of draws a frame; the pupils in a
    //  lesson only from close by, and at most 18 people about the school at once, 8 in the shadows)
    var cand = [], small = Math.min(innerWidth, innerHeight) < 540, MAXN = sh ? 8 : Math.round((small ? 11 : 18) * Math.min(1, (BC.farMul || 1) * Math.min(1, BC.farDyn || 1)));   // (v253: fewer when the frame rate is pressed)
    for (var i = 0; i < LIFE.length; i++) { var q = LIFE[i]; if (q.hide) continue; var dq = Math.hypot(q.x - e[0], q.z - e[2]); if (dq > (sh ? 25 : 45 * (BC.farMul || 1) * Math.max(0.6, Math.min(1, BC.farDyn || 1))) || (q.lesson && (dq > 11 || sh)) || (sh && (q.gym || (W.inFoot && W.inFoot(q.x, q.z)))) || Math.abs(q.y - e[1]) > 6 || !R.inView(q.x, q.y + 1, q.z, 1.5)) continue; cand.push([dq, q]); }
    cand.sort(function (a, b) { return a[0] - b[0]; }); var shown = 0;
    cand.forEach(function (cq) { var p = cq[1]; if (shown >= MAXN || (BC.seeChar && !BC.seeChar(p, e))) return; shown++; if (!sh) p._drT = T;   // (v262: drawn just now - its name tag and its chatter go only with a pupil you can see)   // (v237: not through walls)
      var wv = p.hand && Math.sin(T * 0.23 + p.seed) > 0.8 ? 1 : 0, talk = p.chat > T || p.say > T || (!!p.talk && !p.conv && Math.sin(T * 0.7 + p.seed) > 0.3);
      var pose = { t: T + p.seed, walk: p.walk || 0, seed: p.seed, sit: !!p.sit, seat: p.sit ? 0.47 : undefined, wave: wv, talk: talk };
      if (p.gym) { var ex = BC.Char.exercise(p.gym, p.chat > T ? 0 : T + p.seed); pose = Object.assign({ t: T + p.seed, seed: p.seed, talk: p.chat > T || p.say > T }, ex);
        if (p.chat > T && p.gym === 'tread') pose.walk = 0;
        if (p.g.seat) pose.seat = p.g.seat; if (p.gym === 'bench') pose.lie = p.g.lie; }
      else if (p.sport === 'tennis' || p.sport === 'hockey') pose.arms = [[-0.6, 0.25, -0.55], [-0.35, 0.1, -0.25]];   // (racket or stick held out)
      else if (p.tray) pose.arms = [[-0.72, 0.06, -0.95], [-0.72, 0.06, -0.95]];   // (carrying a tray in both hands)
      else if (p.dine && !talk) { var ec = (T * 0.31 + p.seed) % 4; pose.arms = [[-0.78, 0.1, -0.75], ec < 0.9 ? [-0.95 - Math.sin(ec / 0.9 * Math.PI) * 0.35, 0.18, -0.75 - Math.sin(ec / 0.9 * Math.PI) * 1.45] : [-0.78, 0.1, -0.75]]; }   // (a forkful now and then)
      BC.Char.draw(R, p.look, pose, p.x, p.y, p.z, p.ry);
      if (!sh) held(p, pose); });
    if (!sh) drawGames(e);
    CARS.forEach(function (cr) { var q = pt(cr.s); if (Math.hypot(q[0] - e[0], q[1] - e[2]) > 220) return; var hd = cr.dir > 0 ? q[2] : q[2] + Math.PI, gy = W.groundAt(q[0], q[1]);
      if (!R.inView(q[0], gy + 1, q[1], 4)) return;
      // (v269) the car sits on the road as it lies: each wheel on the ground under it - the body pitched to the slope between its axles
      //  and rolled to the camber across them - and the wheels turn on their axles as it rolls
      var fz = Math.sin(hd), fx0 = Math.cos(hd), WP = cr.wpos || [], gAt = function (lx, lz) { return W.groundAt(q[0] + lx * fx0 + lz * fz, q[1] - lx * fz + lz * fx0); };
      var zF = 1.32, zR = -1.38, xS = 0.8; if (WP.length) { zF = Math.max.apply(null, WP.map(function (w) { return w.z; })); zR = Math.min.apply(null, WP.map(function (w) { return w.z; })); xS = Math.abs(WP[0].x); }
      var gF = (gAt(-xS, zF) + gAt(xS, zF)) / 2, gR = (gAt(-xS, zR) + gAt(xS, zR)) / 2, gL = (gAt(xS, zF) + gAt(xS, zR)) / 2, gRt = (gAt(-xS, zF) + gAt(-xS, zR)) / 2;
      var pitch = Math.atan2(gF - gR, zF - zR), rollA = Math.atan2(gL - gRt, 2 * xS), ymid = gR + (gF - gR) * (-zR / (zF - zR));
      var TC = M4.trs(q[0], ymid + 0.02, q[1], hd, 1, 1, 1, -pitch, rollA); R.draw(cr.mesh, TC, [1, 1, 1, 1], 0);
      if (cr.wheels && !sh) cr.wheels.forEach(function (wm, wi) { var wp = WP[wi]; R.draw(wm, M4.mul(TC, M4.trs(wp.x, wp.y, wp.z, 0, 1, 1, 1, cr.roll, 0)), [1, 1, 1, 1], 0); }); });
  }
  BC.hooks = BC.hooks || []; BC.hooks.push({ update: update, draw: function (R2, c, t) { draw(R2, c, t, false); }, shadow: function (R2, c, t) { draw(R2, c, t, true); } });
  BC.life = { list: function () { return LIFE; }, cars: function () { return CARS; }, now: function () { return T; }, okLine: function (x0, z0, x1, z1, y) { return !!RP && lineOK(x0, z0, x1, z1, y); }, okAt: function (x, z, y) { return !!RP && okAt(x, z, y); } };
})(window.BC = window.BC || {});
