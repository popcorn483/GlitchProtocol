/* Trees as the architects' walkthrough renders them: broadleaf trees with a real trunk dividing into limbs, branches and twigs,
   and a dense crown of thousands of small leaves, each lit with the crown (dark inside and underneath, bright and yellower on top,
   the sun glowing through at the edges). A few shared tree meshes (several species shapes, three levels of detail) are drawn at
   every tree's place: full leaves close by, bigger leaf sprays further off, a light version on the horizon. */
(function (BC) {
  'use strict';
  var M4 = BC.M4;
  function rng(seed) { var s = (seed * 2654435761) >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function len(a) { return Math.hypot(a[0], a[1], a[2]); }
  function nrm(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function sstep(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function hx(h) { var v = parseInt(h.slice(1), 16); return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; }
  var LEAF = 13, BARK = 14;

  function Mesh() { this.p = []; this.n = []; this.c = []; this.m = []; this.count = 0; }
  Mesh.prototype.v = function (p, n, c, m, a) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.c.push(c[0], c[1], c[2], a || 0); this.m.push(m); this.count++; };

  // a tapered limb from a (radius ra) to b (radius rb)
  function limb(M, a, b, ra, rb, col, sides) {
    var ax = nrm(sub(b, a)), up = Math.abs(ax[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = nrm(cross(ax, up)), w = cross(ax, u), ring = [];
    for (var i = 0; i <= sides; i++) { var t = i / sides * Math.PI * 2, d = add(mul(u, Math.cos(t)), mul(w, Math.sin(t))); ring.push(d); }
    for (i = 0; i < sides; i++) {
      var d0 = ring[i], d1 = ring[i + 1];
      var p00 = add(a, mul(d0, ra)), p01 = add(a, mul(d1, ra)), p10 = add(b, mul(d0, rb)), p11 = add(b, mul(d1, rb));
      M.v(p00, d0, col, BARK); M.v(p10, d0, col, BARK); M.v(p11, d1, col, BARK);
      M.v(p00, d0, col, BARK); M.v(p11, d1, col, BARK); M.v(p01, d1, col, BARK);
    }
  }
  // (v369) the foot of a trunk: it flares out into the ground, with a few roots spreading just under the turf
  function roots(M, rT, bark, R, sides) {
    var dk = mix(bark, [0.16, 0.13, 0.1], 0.3);
    limb(M, [0, -0.3, 0], [0, 0.55, 0], rT * 1.65, rT * 1.1, dk, sides);
    for (var i = 0, n = 4 + Math.floor(R() * 2), a0 = R() * 6.283; i < n; i++) { var a = a0 + i / n * 6.283 + (R() - 0.5) * 0.6, L = rT * (1.8 + R() * 1.4);
      limb(M, [Math.cos(a) * rT * 0.7, 0.1, Math.sin(a) * rT * 0.7], [Math.cos(a) * (rT * 0.7 + L), -0.22, Math.sin(a) * (rT * 0.7 + L)], rT * 0.62, rT * 0.3, dk, 5); }
  }
  // a lumpy ball of dark inner foliage (stops the eye seeing sky through the middle of the crown)
  function blob(M, c, r, col, seg, rows) {
    seg = seg || 6; rows = rows || 4;
    function P(i, j) { var th = j / rows * Math.PI, ph = i / seg * Math.PI * 2, d = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; return [add(c, [d[0] * r, d[1] * r * 0.85, d[2] * r]), d]; }
    for (var j = 0; j < rows; j++) for (var i = 0; i < seg; i++) {
      var a = P(i, j), b = P(i + 1, j), d = P(i + 1, j + 1), e = P(i, j + 1);
      M.v(a[0], a[1], col, LEAF); M.v(d[0], d[1], col, LEAF); M.v(b[0], b[1], col, LEAF);
      M.v(a[0], a[1], col, LEAF); M.v(e[0], e[1], col, LEAF); M.v(d[0], d[1], col, LEAF);
    }
  }

  // ---- one tree's structure: trunk, limbs, branches, twigs; the leaf clusters at the twigs ----
  function skeleton(sp, seed) {
    var R = rng(seed), H = sp.H, CY = H * sp.cy, CRX = H * sp.rx, CRY = H * sp.ry, segs = [], clusters = [], inner = [];
    var C = [0, CY, 0];
    function inEnv(p) { var q = [(p[0]) / CRX, (p[1] - CY) / CRY, (p[2]) / CRX]; return len(q); }
    function toEnv(p, k) { var d = sub(p, C), q = inEnv(p) || 1e-3; return add(C, mul(d, k / q)); }
    // trunk and leader, gently leaning and curving
    var lean = [(R() - 0.5) * 0.06 * H, 0, (R() - 0.5) * 0.06 * H], base = [0, -0.4, 0], fork = [lean[0] * 0.5, H * sp.fork, lean[2] * 0.5];
    var rT = sp.rT * H;
    segs.push([base, [lean[0] * 0.15, H * sp.fork * 0.5, lean[2] * 0.15], rT * 1.18, rT * 0.98, 0], [[lean[0] * 0.15, H * sp.fork * 0.5, lean[2] * 0.15], fork, rT * 0.98, rT * 0.85, 0]);
    var top = [lean[0], CY + CRY * 0.72, lean[2]];
    if (sp.leader) segs.push([fork, mix(fork, top, 0.5), rT * 0.8, rT * 0.55, 1], [mix(fork, top, 0.5), top, rT * 0.55, rT * 0.2, 1]);
    clusters.push([top, 0.95, 0]);
    var NL = sp.limbs + Math.floor(R() * 2), a0 = R() * 6.283;
    for (var i = 0; i < NL; i++) {
      var az = a0 + i / NL * 6.283 + (R() - 0.5) * 0.7, el = sp.el + (R() - 0.5) * 0.5;
      var at = sp.leader ? mix(fork, top, R() * 0.55) : add(fork, [(R() - 0.5) * 0.3, R() * 0.4, (R() - 0.5) * 0.3]);
      var dir = nrm([Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)]);
      var end = toEnv(add(at, mul(dir, H)), 0.62 + R() * 0.3), mid = add(mix(at, end, 0.5), [0, (R() - 0.2) * 0.08 * H, 0]);   // (v265: limbs of uneven reach - a real crown's outline is ragged)
      var r0 = rT * (sp.leader ? 0.5 : 0.68) * (0.8 + R() * 0.3);
      segs.push([at, mid, r0, r0 * 0.68, 1], [mid, end, r0 * 0.68, r0 * 0.4, 1]);
      inner.push([mix(at, end, 0.75), 0.55]);
      clusters.push([end, 0.9 + R() * 0.25, 1], [mix(at, end, 0.55 + R() * 0.15), 0.85 + R() * 0.2, 1], [mix(mid, end, 0.5), 0.8, 1]);
      var NB = sp.br + Math.floor(R() * 2);
      for (var j = 0; j < NB; j++) {
        var t = 0.35 + 0.6 * (j + R() * 0.6) / NB, from = t < 0.5 ? mix(at, mid, t * 2) : mix(mid, end, (t - 0.5) * 2);
        var bd = nrm(add(add(dir, mul(nrm([R() - 0.5, R() * 0.9 - 0.15, R() - 0.5]), 1.1)), mul(nrm(sub(from, C)), 0.6)));
        var bend = toEnv(add(from, mul(bd, H)), 0.74 + R() * 0.34), bmid = add(mix(from, bend, 0.55), [0, (R() - 0.4) * 0.05 * H, 0]);
        var rb = r0 * 0.4 * (1 - t * 0.4);
        segs.push([from, bmid, rb, rb * 0.65, 2], [bmid, bend, rb * 0.65, rb * 0.3, 2]);
        clusters.push([bend, 0.8 + R() * 0.3, 2], [mix(bmid, bend, 0.3 + R() * 0.3), 0.6 + R() * 0.25, 2]);
        var NT = 2 + Math.floor(R() * 2);
        for (var k = 0; k < NT; k++) {   // twigs filling out the shell
          var f2 = mix(from, bend, 0.35 + R() * 0.6), td = nrm(add(nrm(sub(f2, C)), mul(nrm([R() - 0.5, R() - 0.3, R() - 0.5]), 0.8)));
          var tend = toEnv(add(f2, mul(td, H)), 0.82 + R() * 0.3);
          if (len(sub(tend, f2)) > H * 0.25) tend = add(f2, mul(nrm(sub(tend, f2)), H * 0.25));
          segs.push([f2, tend, rb * 0.35, 0.012 * H / 10, 3]);
          clusters.push([tend, 0.55 + R() * 0.3, 3]);
        }
      }
    }
    return { segs: segs, clusters: clusters, inner: inner, C: C, CRX: CRX, CRY: CRY, H: H, inEnv: inEnv };
  }

  // ---- leaves on the skeleton, at a level of detail ----
  var GREENS = ['#4f6d33', '#46622f', '#5a7838', '#3f5b2b', '#5f7d3c', '#4b6830'].map(hx);   // (v181: deeper, richer greens - the aerial photograph's woods are far less yellow than the old olive set)
  function build(sp, seed, lod) {
    var S = skeleton(sp, seed), R = rng(seed * 7 + lod), M = new Mesh(), H = S.H;
    var bark = hx(sp.bark), sides = [7, 5, 4][lod];
    S.segs.forEach(function (s) {
      if (lod === 1 && s[4] >= 3) return; if (lod === 2 && s[4] >= 2) return;
      limb(M, s[0], s[1], s[2], Math.max(s[3], 0.006 * H), mix(bark, [0.18, 0.15, 0.12], s[4] * 0.12), sides);
    });
    if (H > 3 && lod < 2) roots(M, sp.rT * H, bark, rng(seed * 3 + 1), sides);
    // (v265, realistic) the crown as clumps of leaves where the twigs end - not solid puffs: each clump a loose spray of leaf cards
    //  through its whole volume, turned every way (most facing out and up, to the light), with a small dark core of shaded leaves
    //  deep inside so the middle of the crown is not see-through; the clumps vary in green - some yellower in the sun, some bluer
    //  in the shade - and gaps between them show branches and sky
    var CS = [sp.card * (sp.H > 3 ? 0.82 : 1), sp.card * 1.7, sp.card * 3.2][lod], LC = [sp.H > 3 ? 1.45 : 1.3, 1 / 2.9, 1 / 10.24][lod], lev = lod;   // (the bushes - thousands of them - keep their leaf count)
    var ND = !!sp.needle, sunTop = hx(ND ? '#6f8a5a' : '#8a9e55'), g0 = ND ? NGREENS[(seed * 7) % NGREENS.length] : sp.pale ? hx('#6a8a3e') : GREENS[(seed * 7) % GREENS.length], gBlue = hx(ND ? '#2b4636' : '#3d5a3a'), gYel = hx(ND ? '#4f6a3e' : '#6f8a3c');
    var BUSH = sp.H <= 3;   // (a bush keeps its dense leafy shell over a dark core - its leaves all on the outside)
    if (BUSH && lod === 2) blob(M, S.C, S.CRX * 0.8, mul(g0, 0.78), 5, 3);
    if (BUSH && lod < 2) for (var bi = 0, bn = lod === 0 ? 44 : 16; bi < bn; bi++) {   // (v265: up close the bush is leaves right through - shaded leaves filling its middle, not a smooth green ball)
      var bd = nrm([R() * 2 - 1, R() * 2 - 1, R() * 2 - 1]), br2 = Math.pow(R(), 0.5) * 0.78, bp = add(S.C, [bd[0] * S.CRX * br2, bd[1] * S.CRY * br2, bd[2] * S.CRX * br2]);
      var bn2 = nrm([R() - 0.5, R() * 0.8, R() - 0.5]), bt = nrm(cross(bn2, Math.abs(bn2[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), bb = cross(bn2, bt), bh = sp.card * (lod === 0 ? 0.55 : 0.9) * (0.8 + R() * 0.4);
      var bcol = mul(g0, 0.48 + 0.32 * br2), B0 = add(add(bp, mul(bt, -bh)), mul(bb, -bh)), B1 = add(add(bp, mul(bt, bh)), mul(bb, -bh)), B2 = add(add(bp, mul(bt, bh)), mul(bb, bh)), B3 = add(add(bp, mul(bt, -bh)), mul(bb, bh));
      V(B0, 0, 0, bd, bcol); V(B1, 1, 0, bd, bcol); V(B2, 1, 1, bd, bcol); V(B0, 0, 0, bd, bcol); V(B2, 1, 1, bd, bcol); V(B3, 0, 1, bd, bcol); }
    S.clusters.forEach(function (cl) {
      if (lod > 0 && cl[2] >= 3) return;
      if (lod === 0 && cl[2] >= 3 && R() < 0.18) return;   // (a few twigs bare: gaps in the crown)
      var c = cl[0], rc = cl[1] * H * sp.clr * (0.75 + R() * 0.55) * (lod > 0 && cl[2] === 2 ? 1.2 : 1);
      var cOut = nrm(sub(c, S.C)), qq = S.inEnv(c), yv = (c[1] - S.C[1]) / S.CRY;
      var tone = (0.6 + 0.4 * sstep(0.25, 1.0, qq)) * (0.74 + 0.26 * sstep(-0.9, 0.6, yv));
      var hue = R(), gc = hue < 0.3 ? mix(g0, gBlue, 0.35 * (0.3 - hue) / 0.3) : hue > 0.75 ? mix(g0, gYel, 0.3 * (hue - 0.75) / 0.25) : g0;
      var pc = mul(mix(gc, sunTop, 0.16 * sstep(0.2, 1.0, yv) * sstep(0.7, 1.05, qq)), tone * (0.94 + R() * 0.12));
      if (sp.H > 3 && cl[2] <= (lod === 0 ? 1 : 1)) blob(M, c, rc * (lod === 2 ? 0.6 : 0.4), mul(pc, lod === 2 ? 0.78 : 0.58), lod === 0 ? 6 : 5, lod === 0 ? 4 : 3);
      var n = Math.max(1, Math.round(sp.dens * rc * rc * LC * 0.72 * (0.9 + R() * 0.2)));
      for (var i = 0; i < n; i++) {
        var d = nrm(add(nrm([R() * 2 - 1, R() * 2 - 1, R() * 2 - 1]), mul(cOut, 0.35))), dep = lod === 2 ? 0.62 + 0.34 * R() : BUSH ? 0.55 + 0.5 * R() : 0.3 + 0.7 * Math.pow(R(), 0.6);
        var p = add(c, mul(d, rc * dep));
        var q = S.inEnv(p); if (q > 1.25) p = add(S.C, mul(sub(p, S.C), 1.25 / q));
        var pn = BUSH ? nrm(add(d, mul(nrm([R() - 0.5, R() - 0.5, R() - 0.5]), 0.5))) : nrm(add(mul(d, 0.55), add(mul(nrm([R() - 0.5, R() - 0.5, R() - 0.5]), 0.9), [0, 0.25, 0])));   // (a tree's turned every way, leaning to the light)
        var tq = nrm(cross(pn, Math.abs(pn[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), rot = R() * 6.283;
        tq = nrm(add(mul(tq, Math.cos(rot)), mul(cross(pn, tq), Math.sin(rot)))); var b = cross(pn, tq);
        var h = CS * (0.75 + R() * 0.45) * 0.5, inner = 1 - dep;
        var col = mul(pc, (0.88 + 0.14 * sstep(-0.7, 0.7, d[1])) * (BUSH ? 1 : 1 - 0.32 * inner * inner) * (0.95 + R() * 0.1));   // (the leaves deep in a clump in its shade)
        var nn = nrm(add(mul(d, 0.65), mul(nrm(sub(p, S.C)), 0.35)));
        var P0 = add(add(p, mul(tq, -h)), mul(b, -h)), P1 = add(add(p, mul(tq, h)), mul(b, -h)), P2 = add(add(p, mul(tq, h)), mul(b, h)), P3 = add(add(p, mul(tq, -h)), mul(b, h));
        V(P0, 0, 0, nn, col); V(P1, 1, 0, nn, col); V(P2, 1, 1, nn, col); V(P0, 0, 0, nn, col); V(P2, 1, 1, nn, col); V(P3, 0, 1, nn, col);
      }
    });
    function V(P, u, v, nn, col) { M.v(P, nn, col, (ND ? 12.55 : 13.05) + 0.4 * u, lev * 0.25 + v * 0.24); }
    return M;
  }

  // (v364) a conifer - a Norway spruce: one straight stem to the very top, whorls of branches all the way up, long at the bottom and
  //  short near the top, drooping a little and turning up at the tips, each clothed in flat sprays of needles (the needle cards,
  //  12.55-12.95: the shader draws them as fronds of fine needles, not leaves); a dark cone inside so the middle is not see-through
  var NGREENS = ['#2f4a34', '#34503a', '#2b4530', '#36533b'].map(hx);
  function buildCon(sp, seed, lod) {
    var S0 = rng(seed), R = rng(seed * 7 + lod), M = new Mesh(), H = sp.H, cb = H * sp.cb, rB = H * sp.rx, rT = sp.rT * H, bark = hx(sp.bark), sides = [7, 5, 4][lod];
    var lean = [(S0() - 0.5) * 0.03 * H, 0, (S0() - 0.5) * 0.03 * H];
    function stem(y) { var f = Math.max(0, y / H); return [lean[0] * f, y, lean[2] * f]; }
    function coneR(y) { return rB * Math.max(0, (H - y) / (H - cb)); }
    limb(M, [0, -0.4, 0], stem(cb), rT * 1.2, rT, bark, sides);
    if (lod < 2) roots(M, rT, bark, rng(seed * 3 + 1), sides);
    limb(M, stem(cb), stem(H * 0.62), rT, rT * 0.55, bark, sides);
    limb(M, stem(H * 0.62), stem(H), rT * 0.55, rT * 0.06, bark, Math.max(3, sides - 2));
    var g0 = NGREENS[seed % NGREENS.length], gTop = hx('#4d6b47'), gIn = hx('#22352a'), CS = [sp.card, sp.card * 1.7, sp.card * 3.0][lod], keep = [0.78, 0.34, 0.2][lod];
    {   // (a dark cone of shade inside, so the sky does not show through the middle)
      var NS = 7, yb = cb + 0.3, yt = H * 0.9, rc = coneR(yb) * (lod ? 0.62 : 0.45);
      for (var i = 0; i < NS; i++) { var a0 = i / NS * 6.2832, a1 = (i + 1) / NS * 6.2832, d0 = [Math.cos(a0), 0.4, Math.sin(a0)], d1 = [Math.cos(a1), 0.4, Math.sin(a1)];
        var P0 = add(stem(yb), [d0[0] * rc, 0, d0[2] * rc]), P1 = add(stem(yb), [d1[0] * rc, 0, d1[2] * rc]), P2 = stem(yt);
        M.v(P0, nrm(d0), gIn, LEAF); M.v(P2, [0, 1, 0], gIn, LEAF); M.v(P1, nrm(d1), gIn, LEAF); } }
    var y = cb, gap = H * 0.05;
    while (y < H - gap * 0.7) {
      var f = (y - cb) / (H - cb), cr = coneR(y), nb = 5 + Math.floor(S0() * 3), az0 = S0() * 6.2832;
      for (var b = 0; b < nb; b++) {
        var az = az0 + b / nb * 6.2832 + (S0() - 0.5) * 0.6, L = cr * (0.78 + S0() * 0.38), sl = -0.22 + 0.34 * f + (S0() - 0.5) * 0.12, rs = S0(), rs2 = S0();
        var dir = nrm([Math.cos(az), sl, Math.sin(az)]), at = stem(y), end = add(add(at, mul(dir, L)), [0, L * 0.07, 0]), mid = add(add(at, mul(dir, L * 0.5)), [0, -L * 0.07 * (1 - f), 0]);
        var rb = rT * 0.32 * (1 - f * 0.65);
        if (lod < 2 || f < 0.5) { limb(M, at, mid, rb, rb * 0.6, mix(bark, [0.2, 0.17, 0.14], 0.25), Math.max(3, sides - 2)); limb(M, mid, end, rb * 0.6, rb * 0.15, mix(bark, [0.2, 0.17, 0.14], 0.35), 3); }
        var out = nrm([Math.cos(az), 0, Math.sin(az)]), nc = Math.max(2, Math.round(L / (CS * 0.2) * (0.8 + 0.4 * rs) * keep));
        for (var c = 0; c < nc; c++) {
          var t = 0.22 + 0.8 * (c + 0.5) / nc, p = t < 0.5 ? mix(at, mid, t * 2) : mix(mid, end, Math.min(1, (t - 0.5) * 2));
          var hang = (c + b) % 4 === 3, nn0 = hang ? nrm(add(out, [0, 1.1, 0])) : nrm([dir[0] * 0.3 + (R() - 0.5) * 0.35, 1, dir[2] * 0.3 + (R() - 0.5) * 0.35]);
          var tq = nrm(sub([dir[0], dir[1], dir[2]], mul(nn0, dir[0] * nn0[0] + dir[1] * nn0[1] + dir[2] * nn0[2]))), bb = cross(nn0, tq);
          var hl = CS * 0.55 * (0.85 + R() * 0.3) * (1.05 - t * 0.3), hw = hl * (hang ? 0.6 : 0.85);
          p = add(add(p, mul(bb, (R() - 0.5) * hw * 0.6)), [0, hang ? -hw * 0.3 : (R() - 0.5) * hw * 0.3, 0]);
          var depth = 1 - t, light = (0.62 + 0.38 * sstep(-0.2, 1.0, t)) * (0.85 + 0.22 * f) * (0.94 + R() * 0.12);
          var col = mul(mix(mix(g0, gTop, 0.25 * f + 0.15 * (1 - depth)), gIn, 0.35 * depth * depth), light);
          var nn = nrm(add(add(mul(out, 0.55), [0, 0.55, 0]), mul(nn0, 0.35)));
          var Q0 = add(add(p, mul(tq, -hl)), mul(bb, -hw)), Q1 = add(add(p, mul(tq, hl)), mul(bb, -hw)), Q2 = add(add(p, mul(tq, hl)), mul(bb, hw)), Q3 = add(add(p, mul(tq, -hl)), mul(bb, hw));
          W(Q0, 0, 0, nn, col); W(Q1, 1, 0, nn, col); W(Q2, 1, 1, nn, col); W(Q0, 0, 0, nn, col); W(Q2, 1, 1, nn, col); W(Q3, 0, 1, nn, col);
        }
      }
      y += gap * (0.8 + S0() * 0.4) * (1 - f * 0.35);
    }
    var tp = stem(H - gap * 0.4), th = CS * 0.4;   // (the leader's own tuft at the top)
    for (var k = 0; k < 3; k++) { var ka = k * 1.047, ux = [Math.cos(ka) * th, 0, Math.sin(ka) * th], col2 = mul(gTop, 0.95);
      W(add(tp, mul(ux, -1)), 0, 0, [0, 1, 0], col2); W(add(tp, ux), 1, 0, [0, 1, 0], col2); W(add(tp, [0, gap * 1.4, 0]), 0.5, 1, [0, 1, 0], col2); }
    function W(P, u, v, nn, col) { M.v(P, nn, col, 12.55 + 0.4 * u, lod * 0.25 + v * 0.24); }
    return M;
  }

  // species shapes (H: height at scale 1; cy, rx, ry: the crown's centre and radii as fractions of the height)
  var SPECIES = {
    broad: { H: 12, cy: 0.57, rx: 0.46, ry: 0.38, fork: 0.28, rT: 0.026, limbs: 5, el: 0.55, br: 3, leader: false, card: 0.95, clr: 0.13, dens: 30, bark: '#5d5048' },
    oval:  { H: 13, cy: 0.6, rx: 0.33, ry: 0.39, fork: 0.22, rT: 0.022, limbs: 6, el: 0.75, br: 3, leader: true, card: 0.95, clr: 0.12, dens: 32, bark: '#625750' },
    shrub: { H: 1.1, cy: 0.5, rx: 0.62, ry: 0.42, fork: 0.05, rT: 0.03, limbs: 3, el: 0.4, br: 1, leader: false, card: 0.42, clr: 0.45, dens: 9, bark: '#4a3f36' },
    young: { H: 6.4, cy: 0.56, rx: 0.36, ry: 0.42, fork: 0.2, rT: 0.024, limbs: 5, el: 0.65, br: 3, leader: true, card: 0.72, clr: 0.15, dens: 55, bark: '#5a4e46' },
    // (v364) the evergreens: a spruce (a cone of whorled branches - built by buildCon) and a Scots pine (a tall bare stem, its crown of
    //  needle sprays high up, flat-topped)
    spruce: { H: 16, con: true, needle: true, cb: 0.12, cy: 0.54, rx: 0.27, ry: 0.46, rT: 0.02, card: 1.25, bark: '#4f4038' },
    // (v365) and two more broadleaves: a beech (a broad, spreading dome on heavy low limbs) and a birch (slender, white-barked, its
    //  crown light and narrow, a paler green)
    beech: { H: 14, cy: 0.56, rx: 0.52, ry: 0.33, fork: 0.24, rT: 0.03, limbs: 7, el: 0.38, br: 3, leader: false, card: 1.0, clr: 0.13, dens: 30, bark: '#7d7a72' },
    birch: { H: 12, cy: 0.6, rx: 0.19, ry: 0.38, fork: 0.24, rT: 0.017, limbs: 6, el: 0.85, br: 3, leader: true, card: 0.8, clr: 0.11, dens: 26, bark: '#d9d5cc', pale: true },
    pine:  { H: 15, needle: true, cy: 0.8, rx: 0.27, ry: 0.15, fork: 0.66, rT: 0.024, limbs: 5, el: 0.35, br: 3, leader: false, card: 0.8, clr: 0.13, dens: 30, bark: '#7a5a44' }
  };
  var KINDS = [['broad', 11], ['broad', 23], ['oval', 5], ['oval', 19], ['young', 3], ['young', 29], ['spruce', 37], ['spruce', 52], ['pine', 43], ['beech', 61], ['birch', 67]];

  // ---- the forest: meshes uploaded once, every tree drawn where it stands ----
  // (v428) how much tree each level of detail draws: Low and Medium devices (js/app.js, BC.device) - or the picture quality chosen in
  //  Settings - bring the full-leaf trees in closer (on Low there are none: the leaf-spray version is the nearest, and its mesh is
  //  never built, so the trees load in about half the time), hand over to the light version and to the distant patches sooner, cast
  //  shadows from fewer trees and draw the bushes' leaves less far; High is as it was, Ultra a little further
  var TREEQ = { low: { l0: 0, l1: 0.42, near: 0.6, shr: 20, far: 1150, lod0: false, sh: 0.5 }, medium: { l0: 0.6, l1: 0.72, near: 0.8, shr: 38, far: 1450, lod0: true, sh: 0.72 },
    high: { l0: 1, l1: 1, near: 1, shr: 0, far: 1730, lod0: true, sh: 1 }, ultra: { l0: 1.2, l1: 1.2, near: 1.15, shr: 0, far: 1730, lod0: true, sh: 1.15 } };
  function TQ() { var q = BC.perf && BC.perf.quality && BC.perf.quality !== 'auto' ? BC.perf.quality : (BC.device && BC.device.tier) || 'high'; return TREEQ[q] || TREEQ.high; }
  BC.treeQ = TQ;
  BC.Trees = function (R) {
    var full = TQ().lod0;
    this.R = R; this.meshes = KINDS.map(function (k) { var sp = SPECIES[k[0]], L = [];
      [2, 1, 0].forEach(function (l) { L[l] = (l === 0 && !full) ? L[1] : R.upload(sp.con ? buildCon(sp, k[1], l) : build(sp, k[1], l)); }); return L; });
    this.lean = !full; this.list = [];
  };
  // kind: 'broad'/'oval' (mature) or 'young'; s: scale on the species height
  // planting beds: shrubs baked into one mesh (a few hundred bushes of leaf cards, varied in size, turn and green)
  BC.Trees.prototype.shrubs = function (pts) {
    var self = this, R = this.R;
    if (R.instX && R.uploadInst) {   // (v187: drawn instanced - one bush mesh of each kind, drawn at each bush's place. Baked into one mesh
      //  the 5,000-odd hedgerow, woodland and bed bushes came to 14 million vertices, over 600 MB on the graphics card)
      var lists = [[], []]; pts.forEach(function (q, k) { var s = q[3] || 1; lists[k % 2].push([q[0], q[1], q[2], s, (k * 2.399) % 6.283, 0.85 + ((k * 0.618) % 1) * 0.3, 1.6 * s]); });
      this.shrubInst = [[0, 0, 45], [2, 45, 170]].map(function (L) { return [41, 77].map(function (seed, h) { if (!lists[h].length) return null;
        var I = R.uploadInst(lists[h], 24); I.band = [L[1], L[2]]; return { tpl: R.upload(build(SPECIES.shrub, seed, L[0])), I: I }; }); });
      return;
    }
    this.shrubMeshes = [[0, 0, 45], [2, 45, 170]].map(function (L) {   // (full leaves within 45 m; the light version to 170 m)
      var M = bake([build(SPECIES.shrub, 41, L[0]), build(SPECIES.shrub, 77, L[0])]); if (!M.count) return null;
      var me = self.R.uploadTiles(M, 24); me.band = [L[1], L[2]]; return me; });
    this.shrubMesh = this.shrubMeshes[0];
    function bake(tmpl) {   // (v181: into arrays sized once - pushing vertex by vertex into growing arrays took seconds at load)
      var N = 0; pts.forEach(function (q, k) { N += tmpl[k % 2].count; });
      var M = { p: new Float32Array(N * 3), n: new Float32Array(N * 3), c: new Float32Array(N * 4), m: new Float32Array(N), count: N }, w = 0;
      pts.forEach(function (q, k) {
        var T = tmpl[k % 2], s = q[3] || 1, a = (k * 2.399) % 6.283, ca = Math.cos(a), sa = Math.sin(a), tint = 0.85 + ((k * 0.618) % 1) * 0.3, Tp = T.p, Tn = T.n, Tc = T.c, Tm = T.m;
        for (var i = 0; i < T.count; i++, w++) {
          var x = Tp[i * 3], y = Tp[i * 3 + 1], z = Tp[i * 3 + 2], nx = Tn[i * 3], nz = Tn[i * 3 + 2];
          M.p[w * 3] = q[0] + (x * ca + z * sa) * s; M.p[w * 3 + 1] = q[1] + y * s; M.p[w * 3 + 2] = q[2] + (-x * sa + z * ca) * s;
          M.n[w * 3] = nx * ca + nz * sa; M.n[w * 3 + 1] = Tn[i * 3 + 1]; M.n[w * 3 + 2] = -nx * sa + nz * ca;
          M.c[w * 4] = Tc[i * 4] * tint; M.c[w * 4 + 1] = Tc[i * 4 + 1] * tint; M.c[w * 4 + 2] = Tc[i * 4 + 2] * tint; M.c[w * 4 + 3] = Tc[i * 4 + 3]; M.m[w] = Tm[i];
        }
      });
      return M; }
  };
  function rec(x, y, z, kind, s, k) {
    var ids = [], i, ev = kind === 'mature' && ((k >>> 0) * 0.7548776662 + 0.31) % 1 < 0.2;   // (v364: about one mature tree in five an evergreen)
    for (i = 0; i < KINDS.length; i++) { var kn = KINDS[i][0]; if (kn === kind || (kind === 'mature' && kn !== 'young' && !!SPECIES[kn].needle === ev)) ids.push(i); }
    var v = ids[(k >>> 0) % ids.length], sp = SPECIES[KINDS[v][0]], yaw = ((k * 2.399) % 6.283);
    var r = rng(k * 13 + 7), tint = [0.9 + r() * 0.16, 0.94 + r() * 0.1, 0.88 + r() * 0.16, 1];   // tree-to-tree variety
    var m = M4.trs(x, y, z, yaw, s, s, s); m._n3 = M4.normal3(m);
    return { x: x, y: y, z: z, v: v, s: s, yaw: yaw, r: sp.H * s * 0.5, cy: y + sp.H * sp.cy * s, m: m, tint: tint };
  }
  BC.Trees.prototype.add = function (x, y, z, kind, s, k) { this.list.push(rec(x, y, z, kind, s, k)); };
  // ---- the country round about: thousands of trees in 48 m patches. A far patch is one merged mesh of simple trees - a trunk and
  //  a crown of four crossed cards, each card a lumpy silhouette of foliage cut out in the shader ("impostors"); as you come within
  //  130 m of a patch its trees are drawn one by one, in full, like the estate's own ----
  function impostor(M, t) {
    var sp = SPECIES[KINDS[t.v][0]], H = sp.H * t.s, cy = t.cy, rx = H * sp.rx * 1.08, ry = H * sp.ry * 1.12, rT = sp.rT * H;
    var R = rng(t.x * 7.1 + t.z * 3.3), GG = sp.needle ? NGREENS : GREENS, g = GG[Math.floor(R() * GG.length)], tn = t.tint, bark = hx(sp.bark);
    limb(M, [t.x, t.y - 0.4, t.z], [t.x, cy - ry * 0.35, t.z], rT * 1.1, rT * 0.8, bark, 4);
    var top = mix(g, hx('#8fa35a'), 0.22), low = mul(g, 0.55);
    function card(o, ax, ay, ux, uy, nz, horiz) {   // centre o; half-extent vectors ax (u) and ay (v); facing nz
      var P = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
      P.forEach(function (q) {
        var p = add(add(o, mul(ax, q[0])), mul(ay, q[1])), u = (q[0] + 1) / 2, v = (q[1] + 1) / 2;
        var n = horiz ? nrm([q[0] * 0.35 * ux[0], 1, q[0] * 0.35 * ux[2]]) : nrm(add(add(mul(ux, q[0] * 0.7), mul(uy, (q[1] + 0.4) * 0.55)), mul(nz, 0.5)));
        var c = horiz ? top : mix(low, top, v * 0.85 + 0.1);
        M.v(p, n, [c[0] * tn[0], c[1] * tn[1], c[2] * tn[2]], 13.05 + 0.4 * u, 0.75 + v * 0.24);
      });
    }
    var o = [t.x, cy, t.z];
    if (sp.con) {   // (v364: a spruce far off - three crossed triangles, the shader cutting their edges into tiers of drooping branches)
      var dk = mul(g, 0.62), tp = mix(dk, top, 0.35);
      for (var ci = 0; ci < 3; ci++) { var ca = t.yaw + ci * 1.0472, cu = [Math.cos(ca), 0, Math.sin(ca)], cn = [-Math.sin(ca), 0, Math.cos(ca)];
        [[-1, -1, 0, 0], [1, -1, 1, 0], [0, 1, 0.5, 1]].forEach(function (q) { var pp = add(add(o, mul(cu, rx * q[0])), [0, ry * q[1], 0]), nq = nrm(add(add(mul(cu, q[0] * 0.6), [0, 0.45, 0]), mul(cn, 0.5))), cc = mix(dk, tp, q[3]);
          M.v(pp, nq, [cc[0] * tn[0], cc[1] * tn[1], cc[2] * tn[2]], 12.55 + 0.4 * q[2], 0.75 + q[3] * 0.24); }); }
      return; }
    for (var i = 0; i < 3; i++) { var a = t.yaw + i * 1.0472, ux = [Math.cos(a), 0, Math.sin(a)], nz = [-Math.sin(a), 0, Math.cos(a)];
      card(o, mul(ux, rx), [0, ry, 0], ux, [0, 1, 0], nz, false); }
    card(add(o, [0, ry * 0.3, 0]), [rx * 0.95, 0, 0], [0, 0, rx * 0.95], [1, 0, 0], [0, 0, 1], [0, 1, 0], true);
  }
  BC.Trees.prototype.addFar = function (pts) {   // [[x, y, z, s, k], ...]
    var F = this.farRecs = this.farRecs || [];
    pts.forEach(function (q, i) { F.push(rec(q[0], q[1], q[2], 'mature', q[3], q[4] == null ? i : q[4])); });
    this.nFar = F.length; this.far = null;
  };
  // every tree - the estate's and the country's - in 48 m patches: a patch further off than NEAR is one merged mesh of impostors;
  //  nearer, its trees are drawn one by one in full (made once, when first drawn)
  BC.Trees.prototype.prep = function () {
    if (this.far) return; var CS = 48, cells = {}, self = this;
    this.list.concat(this.farRecs || []).forEach(function (t) {
      var key = Math.floor(t.x / CS) + ',' + Math.floor(t.z / CS);
      var c = cells[key] || (cells[key] = { t: [], x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, y0: 1e9, y1: -1e9 });
      c.t.push(t);
      c.x0 = Math.min(c.x0, t.x - t.r); c.x1 = Math.max(c.x1, t.x + t.r); c.z0 = Math.min(c.z0, t.z - t.r); c.z1 = Math.max(c.z1, t.z + t.r); c.y0 = Math.min(c.y0, t.y); c.y1 = Math.max(c.y1, t.y + t.r * 2);
    });
    // (v325: all the patches' impostors in one set of buffers, laid out in blocks of 4 x 4 patches, each patch a tile of it: the
    //  distant patches in view are drawn as runs - a few dozen calls - not one call each; looking out over the country from the
    //  pitches that had been five hundred draws a frame)
    var BS = 4, ALL = new Mesh(), keys = Object.keys(cells).map(function (k) { var kk = k.split(','); return [k, +kk[0], +kk[1]]; });
    keys.sort(function (a, b) { return (Math.floor(a[2] / BS) - Math.floor(b[2] / BS)) || (Math.floor(a[1] / BS) - Math.floor(b[1] / BS)) || (a[2] - b[2]) || (a[1] - b[1]); });
    this.far = keys.map(function (q) { var c = cells[q[0]]; c.s = ALL.count; c.t.forEach(function (t) { impostor(ALL, t); }); c.n = ALL.count - c.s;
      c.gx = (q[1] + 0.5) * CS; c.gz = (q[2] + 0.5) * CS;
      c.x = (c.x0 + c.x1) / 2; c.z = (c.z0 + c.z1) / 2; c.y = (c.y0 + c.y1) / 2; c.rad = Math.hypot(c.x1 - c.x0, c.z1 - c.z0, c.y1 - c.y0) / 2; return c; });
    this.farAll = this.R.upload(ALL); ALL = null;
    this.farAll.tiles = this.far.map(function (c) { return { s: c.s, n: c.n, x: c.x, y: c.y, z: c.z, r: c.rad + 0.01, gx: c.gx, gz: c.gz }; });
  };
  var ID = M4.ident(); ID._n3 = M4.normal3(ID);
  // near: full leaves; to 160 m bigger leaf sprays; beyond, the light version
  // (v234: the draw distance - js/app.js - stretches the shrubs' leafy and light bands and the trees' finer versions)
  BC.Trees.prototype.setFar = function (m) { this.farM = m; var k = TQ().sh, B = TOUCHT ? [[0, 26 * m * k], [26 * m * k, Math.max(120, 120 * m * 1.3) * Math.max(0.7, k)]] : [[0, 45 * m * k], [45 * m * k, Math.max(170, 170 * m * 1.3) * Math.max(0.7, k)]];
    if (this.shrubInst) this.shrubInst.forEach(function (pair, i) { pair.forEach(function (o) { if (o) o.I.band = B[i]; }); });
    if (this.shrubMeshes) this.shrubMeshes.forEach(function (me, i) { if (me) me.band = B[i]; }); };
  // (v318) the trees near you drawn in batches: each frame every tree in reach is sorted into its species shape and level of detail,
  //  and each of those (eighteen at most) goes to the graphics card as one instanced draw - the shape once, drawn at every place in the
  //  batch - instead of one draw per tree (in the woods along the towpath that was four or five hundred a frame). On a phone or tablet
  //  the full-leaf and leaf-spray versions also give way to the lighter ones a little sooner, and the patches of distant impostors start
  //  a little nearer. Each tree keeps its own turn, size and shade
  var TOUCHT = !!(window.matchMedia && window.matchMedia('(hover: none)').matches);
  BC.Trees.prototype.batch = function (v, l, u, list) { var B = this._B[v * 3 + l]; if (!B) B = this._B[v * 3 + l] = { F: new Float32Array(64 * 6), n: 0, t: [], buf: null };
    if ((B.n + 1) * 6 > B.F.length) { var G = new Float32Array(B.F.length * 2); G.set(B.F); B.F = G; }
    var o = B.n * 6, tn = u.tint; B.F[o] = u.x; B.F[o + 1] = u.y; B.F[o + 2] = u.z; B.F[o + 3] = u.s; B.F[o + 4] = u.yaw; B.F[o + 5] = tn ? (tn[0] + tn[1] + tn[2]) / 3 : 1; B.t[B.n] = u; B.n++; };
  BC.Trees.prototype.flush = function (eye) { var R = this.R, gl = R.gl, M = this.meshes;
    for (var k = 0; k < this._B.length; k++) { var B = this._B[k]; if (!B || !B.n) continue; var v = Math.floor(k / 3), l = k - v * 3;
      if (!this.noInst) { if (!B.buf) B.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B.buf); gl.bufferData(gl.ARRAY_BUFFER, B.F.subarray(0, B.n * 6), gl.DYNAMIC_DRAW);
        if (R.drawInst(M[v][l], { buf: B.buf, tiles: [{ s: 0, n: B.n, x: eye[0], y: eye[1], z: eye[2], r: 1e7, gx: eye[0], gz: eye[2] }] })) { B.n = 0; continue; }
        this.noInst = true; }
      for (var j = 0; j < B.n; j++) { var u = B.t[j]; R.draw(M[v][l], u.m, u.tint); } B.n = 0; } };
  BC.Trees.prototype.draw = function (eye, shadow, shadowR) {
    // (v319: on a phone or tablet - the woods along the towpath were too much for one - full leaves only close by, the leaf sprays to 46 m,
    //  the light version to the impostors at about 96 m, and trees' shadows only within 30 m: about half the work there was)
    var fm = this.farM || 1, TQq = TQ(); this.prep(); var R = this.R, gl = R.gl, M = this.meshes, NEAR = (TOUCHT ? 96 * Math.max(0.85, Math.min(1.3, fm)) : 135 * Math.max(1, fm * 0.8)) * TQq.near; gl.disable(gl.CULL_FACE);
    var inst = !this.noInst && R.instX && R.drawInst, L0 = (TOUCHT ? 14 : 26) * fm * TQq.l0, L1 = (TOUCHT ? 46 : 80) * fm * TQq.l1, SHR = TOUCHT ? Math.min(shadowR || 0, 30) : shadowR; if (TQq.shr) SHR = Math.min(SHR || 0, TQq.shr); if (inst && !this._B) this._B = [];
    if (TQq !== this._tq) { this._tq = TQq; if (this.farM) this.setFar(this.farM); }   // (the bushes' bands follow a change of detail)
    if (this.shrubInst) { for (var si = 0; si < 2; si++) if (!(shadow && si)) this.shrubInst[si].forEach(function (o) { if (o) R.drawInst(o.tpl, o.I); }); }
    else if (this.shrubMeshes) for (var sm = 0; sm < 2; sm++) if (this.shrubMeshes[sm] && !(shadow && sm)) R.draw(this.shrubMeshes[sm], ID);
    for (var c = 0; c < this.far.length; c++) {
      var C = this.far[c], cx = C.gx - eye[0], cz = C.gz - eye[2], cd = Math.sqrt(cx * cx + cz * cz), j, u, lod;
      if (shadow) { var bx = C.x - eye[0], bz = C.z - eye[2]; if (Math.sqrt(bx * bx + bz * bz) > SHR + C.rad) continue;   // (shadows: the lighter versions - their outline is all a shadow shows)
        for (j = 0; j < C.t.length; j++) { u = C.t[j]; var sd = Math.hypot(u.x - eye[0], u.z - eye[2]); if (sd < SHR + u.r) { lod = sd < 30 ? 1 : 2; if (inst) this.batch(u.v, lod, u); else R.draw(M[u.v][lod], u.m); } } continue; }
      if (cd >= NEAR) continue;   // (further off: in the one draw of the patches' impostors, below)
      if (!R.inView(C.x, C.y, C.z, C.rad)) continue;
      { for (j = 0; j < C.t.length; j++) { u = C.t[j]; var ux = u.x - eye[0], uz = u.z - eye[2], uy = u.cy - eye[1], ud = Math.sqrt(ux * ux + uz * uz + uy * uy);
          if (!R.inView(u.x, u.cy, u.z, u.r * 1.2)) continue; lod = ud < L0 ? 0 : ud < L1 ? 1 : 2; if (inst) this.batch(u.v, lod, u); else R.draw(M[u.v][lod], u.m, u.tint); } }
    }
    if (!shadow && this.farAll) { this.farAll.band = [NEAR, TQq.far]; R.draw(this.farAll, ID); }
    if (inst) this.flush(eye);
    gl.enable(gl.CULL_FACE); if (shadow) gl.cullFace(gl.FRONT);
  };
})(window.BC = window.BC || {});
