/* Flower beds (v482): the entrance court's raised planter, between the path up to the visitor entrance and the Steele Hall - its lawn
   and three trees as the architects drew it, with a planted border along each long side (a strip of bark mulch behind a slim steel
   edge, planted in drifts: low daisies and asters at the kerb, tulips in the school's maroon and in red, yellow, pink and white
   behind them, lavender and salvia spikes at the back) and a ring of low flowers round each tree's foot.
   Small, cheap meshes built once; every plant goes into the world's static mesh (its fine detail, drawn near by). */
(function (BC) {
  'use strict';
  var M4 = BC.M4, MS = null;
  function tri(m, a, b, c) { var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]],
    n = BC.norm([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]); m.p.push(a, b, c); m.n.push(n, n, n); }
  function tri2(m, a, b, c) { tri(m, a, b, c); tri(m, a, c, b); }   // (both faces: a petal or a leaf, seen from above or below)
  function smooth(m, a, b, c, na, nb, nc) { m.p.push(a, b, c); m.n.push(na, nb, nc); }
  // a closed body of revolution: profile [[r, y], ...] from the bottom to the top, k sides (smooth normals round it)
  function lathe(prof, k, lobes) { var m = { p: [], n: [] }, R = [];
    prof.forEach(function (q, i) { var row = []; for (var s = 0; s < k; s++) { var a = s / k * Math.PI * 2, r = q[0] * (lobes && i === prof.length - 2 ? (s % 2 ? 0.7 : 1.08) : 1),
      y = q[1] + (lobes && i === prof.length - 2 && s % 2 === 0 ? 0.006 : 0); row.push([Math.cos(a) * r, y, Math.sin(a) * r]); } R.push(row); });
    function nrm(i, s) { var q0 = prof[Math.max(0, i - 1)], q1 = prof[Math.min(prof.length - 1, i + 1)], dr = q1[0] - q0[0], dy = q1[1] - q0[1], a = s / k * Math.PI * 2;
      return BC.norm([Math.cos(a) * dy, -dr, Math.sin(a) * dy]); }
    for (var i = 0; i + 1 < R.length; i++) for (var s = 0; s < k; s++) { var s2 = (s + 1) % k, a = R[i][s], b = R[i][s2], c = R[i + 1][s2], d = R[i + 1][s];
      if (prof[i][0] > 1e-4) smooth(m, a, c, b, nrm(i, s), nrm(i + 1, s2), nrm(i, s2));
      if (prof[i + 1][0] > 1e-4) smooth(m, a, d, c, nrm(i, s), nrm(i + 1, s), nrm(i + 1, s2)); }
    return m; }
  function build() {
    if (MS) return MS; MS = {};
    // a stem: a slender three-sided rod, 1 m (scaled to the plant)
    var st = { p: [], n: [] }, r0 = 0.0055; for (var s = 0; s < 3; s++) { var a0 = s / 3 * Math.PI * 2, a1 = (s + 1) / 3 * Math.PI * 2, p0 = [Math.cos(a0) * r0, 0, Math.sin(a0) * r0], p1 = [Math.cos(a1) * r0, 0, Math.sin(a1) * r0];
      tri(st, p0, [p0[0] * 0.6, 1, p0[2] * 0.6], [p1[0] * 0.6, 1, p1[2] * 0.6]); tri(st, p0, [p1[0] * 0.6, 1, p1[2] * 0.6], p1); }
    MS.stem = st;
    // a strap leaf (a tulip's): broad at its foot, arching out and coming to a point, 1 m long (scaled)
    var lf = { p: [], n: [] }, W = [0.11, 0.13, 0.1, 0.05, 0], N = W.length, P = [];
    for (var i = 0; i < N; i++) { var t = i / (N - 1), y = Math.sin(t * 1.25) * 0.82, z = t * t * 0.45; P.push([[-W[i] / 2, y, z], [W[i] / 2, y, z]]); }
    for (i = 0; i + 1 < N; i++) { if (W[i + 1] > 0) { tri2(lf, P[i][0], P[i + 1][0], P[i + 1][1]); tri2(lf, P[i][0], P[i + 1][1], P[i][1]); } else tri2(lf, P[i][0], P[i + 1][0], P[i][1]); }
    MS.leaf = lf;
    // a tulip's bloom: a closed cup, its rim in three petal points (0.06 m high)
    MS.tulip = lathe([[0, 0], [0.026, 0.02], [0.023, 0.05], [0, 0.057]], 6, true);
    // a daisy's (or an aster's) flower head: a ring of ten narrow petals round a domed eye, facing up
    var pe = { p: [], n: [] }; for (i = 0; i < 9; i++) { var a = i / 9 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), w = 0.011, L = 0.036;
      tri2(pe, [c * 0.006 - sn * w, 0.005, sn * 0.006 + c * w], [c * L, 0.0, sn * L], [c * 0.006 + sn * w, 0.005, sn * 0.006 - c * w]); }
    MS.petals = pe; MS.eye = lathe([[0.011, 0.003], [0, 0.011]], 5);
    // a spike of lavender or salvia: a slim tapering spire of florets (1 m, scaled)
    MS.spike = lathe([[0, 0], [0.15, 0.22], [0.09, 0.78], [0, 1]], 4);
    // a rosette of leaves round a plant's foot: seven blades arching out from the middle, each creased along its spine (1 m across)
    var ro = { p: [], n: [] }; for (i = 0; i < 5; i++) { var ra = i / 5 * Math.PI * 2 + (i % 2) * 0.25, cs = Math.cos(ra), sa = Math.sin(ra), wd = 0.16, L1 = i % 2 ? 0.82 : 1;
      var b0 = [cs * 0.02, 0.05, sa * 0.02], mid = [cs * 0.45 * L1, 0.66 + (i % 3) * 0.12, sa * 0.45 * L1], tipq = [cs * L1, 0.1, sa * L1];
      var ml = [mid[0] - sa * wd, mid[1] - 0.14, mid[2] + cs * wd], mr = [mid[0] + sa * wd, mid[1] - 0.14, mid[2] - cs * wd];
      tri2(ro, b0, ml, mid); tri2(ro, b0, mid, mr); tri2(ro, ml, tipq, mr); }
    MS.mound = ro;
    return MS; }
  // the planting: a border along the planter's long sides and a ring round each tree. o: { B, MT, hex, slope:[x0,z0,x1,z1,ax,ya,yb],
  //  trees:[[x,z,...]], kerbs: [[xIn, dir]] - the kerb's inner face and which way the border runs from it (+1 east, -1 west) }
  BC.plantBed = function (o) {
    var B = o.B, MT = o.MT, hex = o.hex, sl = o.slope, M = build(), x0 = sl[0], z0 = sl[1], x1 = sl[2], z1 = sl[3], ya = sl[5], yb = sl[6];
    function hy(x, z) { var t = sl[4] === 'x' ? (x - x0) / (x1 - x0) : (z - z0) / (z1 - z0); return ya + (yb - ya) * Math.max(0, Math.min(1, t)); }
    var seed = 9127; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    var C = function (h) { return hex(h); };
    var MUL = C('#33261c'), EDGE = C('#2e3135'), GREENS = [C('#3b7a31'), C('#477f36'), C('#2f6a2b'), C('#55913f')], LAVL = C('#7f8f6c');
    var TUL = { maroon: C('#7c1730'), red: C('#d3263b'), yellow: C('#f4c21a'), pink: C('#f17fb2'), white: C('#f6f3e8'), orange: C('#f0803a') };
    var DAI = { white: [C('#f8f7f0'), C('#f2b705')], aster: [C('#9a6fd8'), C('#f0c419')], yellow: [C('#f7d23e'), C('#b5651d')] };
    var SPI = { lav: C('#7d6bd0'), sal: C('#5649c8'), pinkS: C('#d86cb3') };
    var DY = 0.04;   // (the mulch's top over the lawn's: clear of it in the depth buffer even from across the court)
    // the mulch strips and their steel edges: sloped slabs following the lawn
    function slab(ax0, az0, ax1, az1, dy, col, mat) { var m = { p: [], n: [] }, q = [[ax0, az0], [ax0, az1], [ax1, az1], [ax1, az0]].map(function (p) { return [p[0], hy(p[0], p[1]) + dy, p[1]]; });
      tri(m, q[0], q[1], q[2]); tri(m, q[0], q[2], q[3]); B.add(m, M4.ident(), col, mat); }
    function lip(xe, az0, az1, face) {   // (a steel edge along the lawn's side of a border: 5 cm of it standing, the face towards the lawn)
      var m = { p: [], n: [] }, a = [xe, hy(xe, az0) - 0.02, az0], b = [xe, hy(xe, az1) - 0.02, az1], c = [xe, hy(xe, az1) + DY + 0.018, az1], d = [xe, hy(xe, az0) + DY + 0.018, az0];
      if (face > 0) { tri(m, a, c, b); tri(m, a, d, c); } else { tri(m, a, b, c); tri(m, a, c, d); }
      var t = [[xe - 0.008, az0], [xe - 0.008, az1], [xe + 0.008, az1], [xe + 0.008, az0]].map(function (p) { return [p[0], hy(p[0], p[1]) + DY + 0.018, p[1]]; });
      tri(m, t[0], t[1], t[2]); tri(m, t[0], t[2], t[3]); B.add(m, M4.ident(), EDGE, MT.metal); }
    // a plant: k its kind, at (x, z) on the bed, its colours, its size
    function plant(k, x, z, col, s) { var y = hy(x, z) + DY - 0.005, ry = rnd() * 6.283, lean = (rnd() - 0.5) * 0.16, lean2 = (rnd() - 0.5) * 0.16, g = GREENS[Math.floor(rnd() * GREENS.length)];
      if (k === 'tulip') { var h = (0.3 + rnd() * 0.12) * s;
        B.add(M.mound, M4.trs(x, y, z, ry, 0.1 * s, 0.13 * s, 0.1 * s), g, MT.paint);
        B.add(M.leaf, M4.trs(x, y, z, ry, 0.42 * s, 0.3 * s, 0.32 * s), g, MT.paint);
        B.add(M.stem, M4.trs(x, y, z, 0, 1, h, 1, lean, lean2), C('#4f8a3a'), MT.paint);
        var top = [x - Math.sin(lean2) * h, y + h * Math.cos(lean) * Math.cos(lean2), z + Math.sin(lean) * h];
        B.add(M.tulip, M4.trs(top[0], top[1] - 0.004, top[2], ry, 1.05 * s, 1.15 * s, 1.05 * s, lean, lean2), col, MT.paint); return; }
      if (k === 'daisy') { var hd = (0.14 + rnd() * 0.09) * s;
        B.add(M.mound, M4.trs(x, y, z, ry, 0.085 * s, 0.07 * s, 0.085 * s), g, MT.paint);
        for (var f = 0; f < 2; f++) { var fa = ry + f * 3.1, fr = 0.035 * s, fx = x + Math.cos(fa) * fr, fz = z + Math.sin(fa) * fr, fh = hd * (0.8 + 0.35 * rnd()), tl = (rnd() - 0.5) * 0.5;
          B.add(M.stem, M4.trs(fx, y, fz, 0, 0.8, fh, 0.8), C('#4f8a3a'), MT.paint);
          B.add(M.petals, M4.trs(fx, y + fh, fz, fa, s * (0.9 + 0.2 * rnd()), s, s * (0.9 + 0.2 * rnd()), tl * 0.6, tl), col[0], MT.paint);
          B.add(M.eye, M4.trs(fx, y + fh, fz, fa, s, s, s, tl * 0.6, tl), col[1], MT.paint); } return; }
      if (k === 'spike') { var hs = (0.34 + rnd() * 0.14) * s;
        B.add(M.mound, M4.trs(x, y, z, ry, 0.09 * s, 0.16 * s, 0.09 * s), col === SPI.lav ? LAVL : g, MT.paint);
        for (var q = 0; q < 3; q++) { var qa = ry + q * 2.09 + rnd() * 0.5, qr = 0.03 * s, qx = x + Math.cos(qa) * qr, qz = z + Math.sin(qa) * qr, qh = hs * (0.8 + 0.3 * rnd()), ql = Math.cos(qa) * 0.2, qm = Math.sin(qa) * 0.2;
          B.add(M.stem, M4.trs(qx, y, qz, 0, 0.7, qh * 0.5, 0.7, qm, -ql), col === SPI.lav ? LAVL : C('#4a7a3a'), MT.paint);
          var sx = qx + Math.sin(ql) * qh * 0.5, sz = qz + Math.sin(qm) * qh * 0.5;
          B.add(M.spike, M4.trs(sx, y + qh * 0.46, sz, 0, 0.12, qh * 0.54, 0.12, qm, -ql), col, MT.paint); } return; }
      // (a leafy mound, to fill between)
      B.add(M.mound, M4.trs(x, y, z, ry, (0.12 + rnd() * 0.05) * s, (0.12 + rnd() * 0.07) * s, (0.12 + rnd() * 0.05) * s), g, MT.paint); }
    // the drifts along a border, from the south end: [front row (at the kerb), middle, back (by the lawn)]
    var DRIFT = [[['daisy', DAI.white], ['tulip', TUL.maroon], ['spike', SPI.lav]], [['daisy', DAI.aster], ['tulip', TUL.yellow], ['spike', SPI.sal]],
      [['daisy', DAI.white], ['tulip', TUL.red], ['spike', SPI.lav]], [['daisy', DAI.yellow], ['tulip', TUL.pink], ['spike', SPI.pinkS]],
      [['daisy', DAI.aster], ['tulip', TUL.white], ['spike', SPI.lav]], [['daisy', DAI.white], ['tulip', TUL.orange], ['spike', SPI.sal]]];
    var n = 0, zA = Math.min(z0, z1) + 0.12, zB = Math.max(z0, z1) - 0.12;
    (o.kerbs || []).forEach(function (kb, bi) { var xin = kb[0], dir = kb[1], WD = 0.95, xe = xin + dir * WD;
      slab(Math.min(xin, xe), zA - 0.08, Math.max(xin, xe), zB + 0.08, DY, MUL, MT.sand); lip(xe, zA - 0.08, zB + 0.08, dir);
      var ROWS = [0.18, 0.44, 0.7], STEP = [0.25, 0.28, 0.3];
      ROWS.forEach(function (off, ri) { for (var z = zA + (ri % 2) * 0.1; z < zB; z += STEP[ri] * (0.85 + rnd() * 0.3)) {
        var di = Math.floor((z - zA + (bi ? 1.7 : 0) + Math.sin(z * 0.9 + ri) * 0.35 + 1) / 2.1), D = DRIFT[(((di + bi * 3) % DRIFT.length) + DRIFT.length) % DRIFT.length][ri];
        var x = xin + dir * (off + (rnd() - 0.5) * 0.09);
        if (rnd() < 0.12) plant('mound', x, z, null, 1); else plant(D[0], x, z, D[1], 0.95 + rnd() * 0.15); n++;
        if (ri < 2 && rnd() < 0.3) { plant('mound', xin + dir * (off + 0.12 + rnd() * 0.06), z + (rnd() - 0.5) * 0.1, null, 0.8 + rnd() * 0.3); n++; } } }); });
    // a ring of low flowers round each tree, in its own circle of mulch
    (o.trees || []).forEach(function (t, k) { var tx = t[0], tz = t[1], RR = 0.85, m = { p: [], n: [] }, K = 16;
      for (var s = 0; s < K; s++) { var a0 = s / K * 6.283, a1 = (s + 1) / K * 6.283, p0 = [tx + Math.cos(a0) * RR, 0, tz + Math.sin(a0) * RR], p1 = [tx + Math.cos(a1) * RR, 0, tz + Math.sin(a1) * RR], c0 = [tx, hy(tx, tz) + DY, tz];
        p0[1] = hy(p0[0], p0[2]) + DY; p1[1] = hy(p1[0], p1[2]) + DY; tri(m, c0, p1, p0); }
      B.add(m, M4.ident(), MUL, MT.sand);
      var dc = [DAI.white, DAI.aster, DAI.yellow][k % 3];
      for (var i = 0; i < 12; i++) { var a = i / 12 * 6.283 + rnd() * 0.2, r = 0.45 + rnd() * 0.3; plant(i % 3 === 2 ? 'mound' : 'daisy', tx + Math.cos(a) * r, tz + Math.sin(a) * r, dc, 0.9 + rnd() * 0.2); n++; } });
    return n; };
})(window.BC = window.BC || {});
