/* The way there (v482): a route you can actually walk, for the guide - the arrow at the top, the mini map's dotted line and the
   distance - instead of a straight line through the walls to wherever you are going.
   A search (A*, a little greedy) over a 0.5 m grid laid over the whole site, worked out lazily as it is needed from what you
   collide with when you walk: each square's floor is the one you would step onto from where you are (the ground, a floor, a
   ramp's strips, a stair's treads - up to the steps the walk climbs, never a drop of more than a metre and a quarter), with room to
   stand in it and nothing solid in the gap from the last square. So it keeps to doorways - open doors, not locked ones or the
   staff areas behind them - goes up and down the stairs and the ramps, round the planters and the parked cars, never through a
   wall, a fence or the lough. The search is spread over the frames (a few milliseconds each) and kept: as you walk, the way is
   followed; it is searched again when you wander off it or the place you are going moves. */
(function (BC) {
  'use strict';
  var CS = 0.5, RAD = 0.18, STEP = 0.42, STEP2 = 0.62, HEAD = 1.65, DROP = 1.25, WGT = 1.5, MAXN = 26000, BUDGET = 3.5;
  var RP = null, W = null, CACHE = new Map(), GOAL = null, SR = null, PATH = null, FAIL = null, LASTP = 0;
  var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  function now() { return (window.performance || Date).now(); }
  // what you would collide with here (the 4 m squares of the colliders' hash round the point)
  var LST = [];
  function near(x, z, r) { var C = W.cols, S4 = C.S, g = C.grid, gon = BC.gameOn; LST.length = 0;
    var ga = Math.floor((x - r) / S4), gb = Math.floor((x + r) / S4), ha = Math.floor((z - r) / S4), hb = Math.floor((z + r) / S4);
    for (var gx = ga; gx <= gb; gx++) for (var gz = ha; gz <= hb; gz++) { var L = g.get((gx + 32768) * 65536 + gz + 32768); if (!L) continue;
      for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.off || c.dead || (c.game && !gon)) continue; LST.push(c); } }
    return LST; }
  // the floor you would be standing on at (x, z), coming from a floor at height y - or NaN where you can't be
  function stand(x, z, y) {
    var g = W.groundAt(x, z), top = g, L = near(x, z, RAD), i, c, dx, dz, lx, lz;
    for (i = 0; i < L.length; i++) { c = L[i]; if (c.kind === 6 || c.kind === 7) continue; if (c.y1 > y + (c.kind === 5 ? STEP2 : STEP) || c.y1 <= top) continue;
      dx = x - c.cx; dz = z - c.cz; lx = dx * c.ca - dz * c.sa; lz = dx * c.sa + dz * c.ca; if (lx <= c.hw + 0.06 && lx >= -c.hw - 0.06 && lz <= c.hd + 0.06 && lz >= -c.hd - 0.06) top = c.y1; }
    if (top > y + STEP2 + 0.02 || top < y - DROP) return NaN;   // (a bank too steep to walk up; a drop off an edge)
    if (top <= g + 0.02 && W.waterDist && W.lough !== undefined) { var wd = W.waterDist(x, z); if (Math.max(W.lough - 0.15 - g, -0.4 - wd) > 0.3) return NaN; }   // (the lough)
    for (i = 0; i < L.length; i++) { c = L[i]; if (c.y1 <= top + (c.kind === 5 ? STEP2 : STEP) || c.y0 >= top + HEAD) continue;
      var rr = c.kind === 7 ? 0.08 : c.kind === 6 ? 0.12 : RAD; dx = x - c.cx; dz = z - c.cz; lx = dx * c.ca - dz * c.sa; lz = dx * c.sa + dz * c.ca;
      if (lx <= c.hw + rr && lx >= -c.hw - rr && lz <= c.hd + rr && lz >= -c.hd - rr) return NaN; }
    return top; }
  // (kept: a square - or the half-way point between two, on the doubled grid - from a height, quantised to 0.25 m)
  function at2(i2, j2, y) { var yq = Math.round(y * 4), k = ((i2 + 40000) * 80000 + (j2 + 40000)) * 2048 + yq + 1024, v = CACHE.get(k);
    if (v === undefined) { v = stand(i2 * CS / 2, j2 * CS / 2, yq / 4); CACHE.set(k, v); } return v; }
  function cellY(i, j, y) { return at2(2 * i + 1, 2 * j + 1, y); }
  function midOK(i, j, di, dj, y) { return !isNaN(at2(2 * i + 1 + di, 2 * j + 1 + dj, y)); }
  // ---- the search ----
  function Heap() { this.a = []; }
  Heap.prototype.push = function (n) { var a = this.a; a.push(n); var i = a.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (a[p].f <= n.f) break; a[i] = a[p]; i = p; } a[i] = n; };
  Heap.prototype.pop = function () { var a = this.a, top = a[0], last = a.pop(); if (a.length) { a[0] = last; var i = 0, n = a.length;
    while (true) { var l = 2 * i + 1, r = l + 1, m = i; if (l < n && a[l].f < a[m].f) m = l; if (r < n && a[r].f < a[m].f) m = r; if (m === i) break; var tq = a[i]; a[i] = a[m]; a[m] = tq; i = m; } } return top; };
  function key(i, j, y) { return ((i + 40000) * 80000 + (j + 40000)) * 2048 + Math.round(y * 4) + 1024; }
  function start(from, to) {
    var i = Math.floor(from[0] / CS), j = Math.floor(from[2] / CS), y = from[1];
    var s = { to: to, from: from, open: new Heap(), seen: new Map(), n: 0, best: null, bestH: 1e9, done: false, t0: now() };
    var n0 = { i: i, j: j, y: y, g: 0, f: 0, p: null, x: from[0], z: from[2] }; n0.f = WGT * h(n0, to); s.open.push(n0); s.seen.set(key(i, j, y), n0); s.best = n0; s.bestH = h(n0, to);
    return s; }
  function h(n, to) { var cx = (n.i + 0.5) * CS, cz = (n.j + 0.5) * CS; return Math.hypot(cx - to[0], cz - to[2]) + Math.abs(n.y - to[1]) * 0.6; }
  function arrived(n, to) { var cx = (n.i + 0.5) * CS, cz = (n.j + 0.5) * CS; return Math.hypot(cx - to[0], cz - to[2]) < 1.1 && Math.abs(n.y - to[1]) < 1.7; }
  function work(s, ms) { var t = now(), to = s.to;
    while (!s.done) {
      if ((s.n & 15) === 0 && now() - t > ms) return false;
      if (!s.open.a.length || s.n > MAXN) { s.done = true; s.hit = null; break; }
      var n = s.open.pop(); if (n.closed) continue; n.closed = true; s.n++;
      var hh = h(n, to); if (hh < s.bestH) { s.bestH = hh; s.best = n; }
      if (arrived(n, to)) { s.done = true; s.hit = n; break; }
      for (var d = 0; d < 8; d++) { var di = DIRS[d][0], dj = DIRS[d][1], ni = n.i + di, nj = n.j + dj;
        if (di && dj) { if (isNaN(cellY(n.i + di, n.j, n.y)) || isNaN(cellY(n.i, n.j + dj, n.y))) continue; }   // (no cutting a corner)
        var y2 = cellY(ni, nj, n.y); if (isNaN(y2) || !midOK(n.i, n.j, di, dj, n.y)) continue;
        var k = key(ni, nj, y2), o = s.seen.get(k), gc = n.g + (di && dj ? 0.7071 : 0.5) * CS * 2 + Math.abs(y2 - n.y) * 0.4;
        if (o && (o.closed || o.g <= gc)) continue;
        if (!o) { o = { i: ni, j: nj, y: y2, g: gc, f: 0, p: n }; s.seen.set(k, o); } else { o.g = gc; o.p = n; }
        o.f = gc + WGT * h(o, to); s.open.push(o); } }
    return true; }
  // ---- the way found: squares to corners, then straightened where a straight walk is clear ----
  function clear(a, b) { var d = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.ceil(d / 0.25)), y = a[1];
    for (var k = 1; k <= n; k++) { var u = k / n, y2 = stand(a[0] + (b[0] - a[0]) * u, a[2] + (b[2] - a[2]) * u, y); if (isNaN(y2)) return false; y = y2; }
    return Math.abs(y - b[1]) < 0.45; }
  function finish(s) {
    var end = s.hit || s.best; if (!end) return null; var L = [];
    for (var n = end; n; n = n.p) L.push([(n.i + 0.5) * CS, n.y, (n.j + 0.5) * CS]);
    L.reverse(); L[0] = [s.from[0], s.from[1], s.from[2]];
    // (only where the way turns, or climbs)
    var C = [L[0]]; for (var i = 1; i < L.length - 1; i++) { var a = L[i - 1], b = L[i], c = L[i + 1];
      if (Math.abs((b[0] - a[0]) * (c[2] - b[2]) - (b[2] - a[2]) * (c[0] - b[0])) > 1e-6 || Math.abs(c[1] - b[1]) > 0.05) C.push(b); }
    if (L.length > 1) C.push(L[L.length - 1]);
    // (cut the corners off where you could walk straight - a few tries each, the nearest stretch first)
    var out = [C[0]], tries = 0, ii = 0;
    while (ii < C.length - 1) { var nxt = ii + 1;
      if (tries < 140) for (var j = Math.min(C.length - 1, ii + 7); j > ii + 1; j--) { tries++; if (clear(C[ii], C[j])) { nxt = j; break; } }
      out.push(C[nxt]); ii = nxt; }
    if (s.hit) { var g = s.to, lp = out[out.length - 1]; if (Math.hypot(g[0] - lp[0], g[2] - lp[2]) > 0.3) out.push([g[0], lp[1], g[2]]); }
    var len = [0]; for (i = 1; i < out.length; i++) len.push(len[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][2] - out[i - 1][2]));
    return { pts: out, len: len, to: s.to.slice(), whole: !!s.hit, i: 0, t: now() }; }
  // where you are along it: the nearest point on the next few stretches
  function along(P, me) { var bi = P.i, bd = 1e9, bu = 0;
    for (var i = Math.max(0, P.i - 1); i < Math.min(P.pts.length - 1, P.i + 8); i++) { var a = P.pts[i], b = P.pts[i + 1], dx = b[0] - a[0], dz = b[2] - a[2], L2 = dx * dx + dz * dz,
      u = L2 ? Math.max(0, Math.min(1, ((me.x - a[0]) * dx + (me.z - a[2]) * dz) / L2)) : 0, px = a[0] + dx * u, pz = a[2] + dz * u, d = Math.hypot(me.x - px, me.z - pz) + Math.abs(me.y - (a[1] + (b[1] - a[1]) * u)) * 0.5;
      if (d < bd - 0.01) { bd = d; bi = i; bu = u; } }
    P.i = bi; return { i: bi, u: bu, d: bd }; }
  function pointAt(P, s) { var i = 0; while (i < P.len.length - 2 && P.len[i + 1] < s) i++; var a = P.pts[i], b = P.pts[Math.min(i + 1, P.pts.length - 1)], L = (P.len[i + 1] || P.len[i]) - P.len[i], u = L > 0 ? Math.max(0, Math.min(1, (s - P.len[i]) / L)) : 0;
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
  function moved(a, b, d) { return !a || !b || Math.hypot(a[0] - b[0], a[2] - b[2]) > d || Math.abs(a[1] - b[1]) > 1.5; }
  // ---- each frame: keep searching, or follow ----
  function update(me, dt) {
    if (!RP || !W || !W.cols) return;
    if (CACHE.size > 600000) CACHE = new Map();
    if (!GOAL || me.fly) { SR = null; return; }
    var t = now();
    if (PATH && !SR) { var A = along(PATH, me); if (A.d > 4 || moved(PATH.to, GOAL, 2.5) || (!PATH.whole && t - PATH.t > 6000)) PATH.stale = true; }
    if (!SR && (!PATH || PATH.stale) && t - LASTP > 400) {
      if (FAIL && !moved(FAIL.to, GOAL, 5) && t - FAIL.t < 15000 && Math.hypot(me.x - FAIL.from[0], me.z - FAIL.from[2]) < 6) return;
      var fy = RP.floorUnder ? RP.floorUnder(me.x, me.z, me.y + 0.05, 0.2) : me.y; LASTP = t;
      SR = start([me.x, me.y - fy < 1.5 ? fy : me.y, me.z], GOAL.slice()); }
    if (SR && work(SR, BUDGET)) { var P = finish(SR);   // (no whole way - the place is somewhere you can't walk to: the way to as near as you can get)
      if (P && P.pts.length > 1) PATH = P; else if (PATH) PATH.stale = false;
      FAIL = P && P.whole ? null : { to: SR.to, from: SR.from, t: t }; SR = null; }
  }
  // ---- for the HUD and the map ----
  BC.nav = {
    // where you are going (null: nowhere); back: the way, if one is found - the point to head for next, how far to walk
    want: function (to) {
      if (!to) { GOAL = null; SR = null; PATH = null; return null; }
      if (moved(GOAL, to, 0.6)) GOAL = to.slice();
      var me = RP && RP.me; if (!me || !PATH || moved(PATH.to, GOAL, 6)) return null;
      var A = along(PATH, me), s = PATH.len[A.i] + (PATH.len[A.i + 1] - PATH.len[A.i] || 0) * A.u, tot = PATH.len[PATH.len.length - 1];
      var ahead = Math.min(tot, s + 3.5), nx = pointAt(PATH, ahead);
      if (Math.hypot(nx[0] - me.x, nx[2] - me.z) < 1.2) nx = PATH.pts[Math.min(PATH.pts.length - 1, A.i + 1)];
      return { next: nx, len: Math.max(0, tot - s) + (PATH.whole ? 0 : Math.hypot(GOAL[0] - PATH.pts[PATH.pts.length - 1][0], GOAL[2] - PATH.pts[PATH.pts.length - 1][2])), whole: PATH.whole }; },
    // the way still to go, from where you are: [[x, z], ...]
    path: function () { var me = RP && RP.me; if (!me || !PATH || !GOAL || moved(PATH.to, GOAL, 6)) return null;
      var A = along(PATH, me), a = PATH.pts[A.i], b = PATH.pts[Math.min(A.i + 1, PATH.pts.length - 1)], L = [[a[0] + (b[0] - a[0]) * A.u, a[2] + (b[2] - a[2]) * A.u]];
      for (var i = A.i + 1; i < PATH.pts.length; i++) L.push([PATH.pts[i][0], PATH.pts[i][2]]); return L; },
    busy: function () { return !!SR; },
    stat: function () { return { cache: CACHE.size, busy: !!SR, n: SR ? SR.n : 0, path: PATH ? { pts: PATH.pts.length, len: PATH.len[PATH.len.length - 1], whole: PATH.whole } : null }; },
    // (for the checks: the whole search at once)
    solve: function (from, to) { var s = start(from, to); while (!work(s, 1e9)) { } var P = finish(s); if (P) P.n = s.n; return P; },
    _stand: function (x, z, y) { return stand(x, z, y); },
    _why: function (x, z, y) { var L = near(x, z, RAD).slice(), out = []; L.forEach(function (c) { var dx = x - c.cx, dz = z - c.cz, lx = dx * c.ca - dz * c.sa, lz = dx * c.sa + dz * c.ca;
      if (Math.abs(lx) <= c.hw + RAD && Math.abs(lz) <= c.hd + RAD) out.push([c.kind, +c.y0.toFixed(2), +c.y1.toFixed(2), +c.cx.toFixed(2), +c.cz.toFixed(2), +c.hw.toFixed(2), +c.hd.toFixed(2), c.src || '']); }); return out; }
  };
  BC.hooks = BC.hooks || []; BC.hooks.push({ ready: function (rp) { RP = rp; W = rp.W; }, update: update });
})(window.BC = window.BC || {});
