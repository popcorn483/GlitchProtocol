/* The Glitch Protocol (replica) — v269: more of the school modelled as the real thing. House plants grown leaf by leaf (a snake plant,
   a rubber plant, a palm) in glazed pots; boulders with real fracture faces; the teaching kitchen's ceramic hobs and oven doors; the
   workshop's benches and vices, pillar drill, bandsaw, centre lathe, disc sander and laser cutter; filing cabinets, bookcases with
   their books, a high-backed office chair; boltless steel shelving with archive boxes and crates; WC pans, basins and taps.
   Each model is a set of parts - a shape, a colour and a material - built once, in metres, and set down with a plain turn
   (js/furnish.js, js/fitout.js, js/world.js: BC.MODELS.put). A model's frame, as in js/models.js: x forward, y up, z to its side. */
(function (BC) {
  'use strict';
  var MD = BC.MODELS, Prim = MD.Prim, tube = MD.tube, rbox = MD.rbox, cube = MD.cube, cache = {};
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function rnd(seed) { var s = (Math.abs(Math.round(seed * 9973)) + 12345) >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  // a shape Q copied into P: scaled, turned ry about y (M4.trs's sense), moved to (dx, dy, dz)
  function put(P, Q, dx, dy, dz, ry, sx, sy, sz) { ry = ry || 0; sx = sx || 1; sy = sy || sx; sz = sz || sx; var c = Math.cos(ry), s = Math.sin(ry);
    for (var i = 0; i < Q.p.length; i++) { var p = Q.p[i], n = Q.n[i], x = p[0] * sx, y = p[1] * sy, z = p[2] * sz;
      P.p.push([dx + x * c + z * s, dy + y, dz - x * s + z * c]);
      var nx = n[0] / sx, ny = n[1] / sy, nz = n[2] / sz, l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      P.n.push([nx * c + nz * s, ny, -nx * s + nz * c]); }
    return P; }
  function bx(P, x, y, z, w, h, d, r, ry) { return put(P, rbox(w, h, d, r || 0.002, 1), x, y, z, ry || 0); }   // (a softened box: w along x, standing on y)
  // a surface of revolution about y: prof [[r, y], ...]; smooth round, and along the profile where it bends gently, creased where it turns sharply
  function lathe(P, prof, seg, a0, a1) { seg = seg || 16; a0 = a0 || 0; a1 = a1 === undefined ? Math.PI * 2 : a1;
    var N = prof.length, sn = [], i, k;
    for (i = 0; i < N - 1; i++) { var dr = prof[i + 1][0] - prof[i][0], dy = prof[i + 1][1] - prof[i][1], l = Math.hypot(dr, dy) || 1; sn.push([dy / l, -dr / l]); }
    function vn(pt, sg) { var a = sn[sg], o = pt === sg ? sn[sg - 1] : sn[sg + 1]; if (!o || a[0] * o[0] + a[1] * o[1] < 0.8) return a; var x = a[0] + o[0], y = a[1] + o[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }
    for (i = 0; i < N - 1; i++) { if (prof[i][0] < 1e-6 && prof[i + 1][0] < 1e-6) continue; var nA = vn(i, i), nB = vn(i + 1, i);
      for (k = 0; k < seg; k++) { var t0 = a0 + (a1 - a0) * k / seg, t1 = a0 + (a1 - a0) * (k + 1) / seg, c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
        var r0 = prof[i][0], y0 = prof[i][1], r1 = prof[i + 1][0], y1 = prof[i + 1][1];
        var p00 = [r0 * c0, y0, r0 * s0], p01 = [r0 * c1, y0, r0 * s1], p10 = [r1 * c0, y1, r1 * s0], p11 = [r1 * c1, y1, r1 * s1];
        var n00 = [nA[0] * c0, nA[1], nA[0] * s0], n01 = [nA[0] * c1, nA[1], nA[0] * s1], n10 = [nB[0] * c0, nB[1], nB[0] * s0], n11 = [nB[0] * c1, nB[1], nB[0] * s1];
        if (r0 < 1e-6) P.tri(p00, p11, p10, n00, n11, n10); else if (r1 < 1e-6) P.tri(p00, p01, p10, n00, n01, n10); else P.quad(p00, p01, p11, p10, n00, n01, n11, n10); } }
    return P; }
  function L(prof, seg) { return lathe(new Prim(), prof, seg); }
  // a shape with its axes swapped or turned by f (applied to points and normals alike), its triangles wound afresh to face out
  function remap(Q, f) { var P = new Prim(); for (var i = 0; i < Q.p.length; i += 3) P.tri(f(Q.p[i]), f(Q.p[i + 1]), f(Q.p[i + 2]), f(Q.n[i]), f(Q.n[i + 1]), f(Q.n[i + 2])); return P; }
  function alongX(Q) { return remap(Q, function (v) { return [v[1], v[0], v[2]]; }); }   // (a turned part's axis along x)
  function alongZ(Q) { return remap(Q, function (v) { return [v[0], v[2], v[1]]; }); }   // (... along z)
  // a turn: local x forward pitched up by pitch, rolled about itself, then turned by yaw (M4.trs's sense)
  function rot(yaw, pitch, roll) { var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll || 0), sr = Math.sin(roll || 0);
    return function (v) { var x = v[0], y = v[1], z = v[2], y1 = y * cr - z * sr, z1 = y * sr + z * cr, x2 = x * cp - y1 * sp, y2 = x * sp + y1 * cp; return [x2 * cy + z1 * sy, y2, -x2 * sy + z1 * cy]; }; }
  // a leaf blade from base B: L long, W half-wide at its widest (shape(t) along it), drooping by bend, folded up along its midrib; both sides
  function blade(P, B, yaw, pitch, roll, Ln, W, shape, bend, fold, nS) { var R = rot(yaw, pitch, roll), rows = [], nr = [], i, h;
    for (i = 0; i <= nS; i++) { var t = i / nS, x = t * Ln, y = -bend * t * t * Ln, w = W * shape(t), sl = -2 * bend * t;
      rows.push([[x, y, -w], [x, y + fold * w * 0.5, 0], [x, y, w]].map(function (q) { var v = R(q); return [B[0] + v[0], B[1] + v[1], B[2] + v[2]]; }));
      nr.push([norm(R([-sl, 1, -fold * 0.5])), norm(R([-sl, 1, 0])), norm(R([-sl, 1, fold * 0.5]))]); }
    for (i = 0; i < nS; i++) for (h = 0; h < 2; h++) { var a = rows[i][h], b = rows[i][h + 1], c = rows[i + 1][h + 1], d = rows[i + 1][h];
      var na = nr[i][h], nb = nr[i][h + 1], nc = nr[i + 1][h + 1], nd = nr[i + 1][h];
      P.quad(a, b, c, d, na, nb, nc, nd); P.quad(a, d, c, b, [-na[0], -na[1], -na[2]], [-nd[0], -nd[1], -nd[2]], [-nc[0], -nc[1], -nc[2]], [-nb[0], -nb[1], -nb[2]]); }
    return P; }
  function M(parts) { return { parts: parts }; }   // parts: [shape, colour, material name, role]
  // ---- house plants in their pots ----
  function pot(style) { var k = 'pot' + style; if (cache[k]) return cache[k];
    var prof = style === 'taper' ? [[0, 0], [0.14, 0], [0.15, 0.012], [0.19, 0.34], [0.205, 0.345], [0.21, 0.38], [0.19, 0.385], [0.18, 0.36], [0.17, 0.33]]
      : style === 'bowl' ? [[0, 0], [0.12, 0], [0.13, 0.01], [0.2, 0.12], [0.225, 0.24], [0.225, 0.27], [0.205, 0.27], [0.2, 0.24]]
      : [[0, 0], [0.17, 0], [0.18, 0.01], [0.185, 0.03], [0.185, 0.4], [0.18, 0.41], [0.165, 0.41], [0.16, 0.39]];   // (a modern cylinder planter)
    return (cache[k] = L(prof, 20)); }
  function soil(style) { var k = 'soil' + style; if (cache[k]) return cache[k]; var r = style === 'taper' ? 0.175 : style === 'bowl' ? 0.2 : 0.16, y = style === 'taper' ? 0.33 : style === 'bowl' ? 0.235 : 0.385;
    return (cache[k] = L([[0, y + 0.004], [r * 0.5, y + 0.006], [r, y]], 14)); }
  function plant(type, seed, style) { var k = 'pl_' + type + '_' + seed + '_' + style; if (cache[k]) return cache[k];
    var rn = rnd(seed + type.length * 31), LF = new Prim(), LF2 = new Prim(), ST = new Prim(), top = style === 'taper' ? 0.33 : style === 'bowl' ? 0.235 : 0.385;
    if (type === 'snake') {   // a snake plant: stiff sword leaves straight up from the soil, a little twist and lean in each
      var n = 11 + Math.floor(rn() * 4);
      for (var i = 0; i < n; i++) { var ya = rn() * Math.PI * 2, rr = rn() * 0.09, Bp = [Math.cos(ya) * rr, top - 0.01, Math.sin(ya) * rr];
        blade(i % 3 ? LF : LF2, Bp, ya + (rn() - 0.5) * 0.8, Math.PI / 2 - 0.05 - rr * 1.6 - rn() * 0.12, (rn() - 0.5) * 1.2, 0.5 + rn() * 0.42, 0.032 + rn() * 0.012,
          function (t) { return Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)), 0.55); }, 0.02, 0.6, 5); }
    } else if (type === 'rubber') {   // a rubber plant (ficus): a woody stem, broad glossy oval leaves spiralling up it and its branches
      var stems = [[0, top, 0, 0.02, 1.35, 0.03]], b0 = 0.55 + rn() * 0.2;
      [0, 1].forEach(function (q) { var a = rn() * 6.28; stems.push([Math.cos(a) * 0.01, top + b0 + q * 0.2, Math.sin(a) * 0.01, a, 0.45 + rn() * 0.2, 0.55 + rn() * 0.2]); });
      stems.forEach(function (st, si) { var a = st[3], lean = si ? st[5] : 0.03, len = st[4], A = [st[0], st[1], st[2]], Bq = [A[0] + Math.cos(a) * Math.sin(lean) * len, A[1] + Math.cos(lean) * len, A[2] + Math.sin(a) * Math.sin(lean) * len];
        tube(ST, A, Bq, si ? 0.009 : 0.014, 6, true);
        var nL = si ? 8 : 14, t0 = si ? 0.2 : 0.35;
        for (var j = 0; j < nL; j++) { var t = t0 + (1 - t0) * j / (nL - 1), P0 = [A[0] + (Bq[0] - A[0]) * t, A[1] + (Bq[1] - A[1]) * t, A[2] + (Bq[2] - A[2]) * t], ly = j * 2.4 + si;
          var sc = 0.75 + 0.35 * Math.sin(Math.PI * t) + rn() * 0.15;
          blade(j % 4 ? LF : LF2, P0, ly, 0.25 + rn() * 0.45 - (1 - t) * 0.3, (rn() - 0.5) * 0.5, 0.22 * sc, 0.07 * sc,
            function (u) { return Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.04)), 0.7) * (1 - 0.25 * u); }, 0.28, 0.35, 4); } });
    } else {   // a palm (kentia): arching fronds from the soil, pairs of narrow leaflets down each, drooping at their tips
      var nF = 5 + Math.floor(rn() * 3);
      for (var f = 0; f < nF; f++) { var fy = f / nF * Math.PI * 2 + rn() * 0.5, th = 1.35 - rn() * 0.3, Lf = 0.95 + rn() * 0.4, pts = [[Math.cos(fy) * 0.03, top, Math.sin(fy) * 0.03]], ang = [];
        for (var s2 = 1; s2 <= 8; s2++) { var t2 = s2 / 8, el = th - 1.7 * t2 * t2, q = pts[s2 - 1], dl = Lf / 8; ang.push(el);
          pts.push([q[0] + Math.cos(fy) * Math.cos(el) * dl, q[1] + Math.sin(el) * dl, q[2] + Math.sin(fy) * Math.cos(el) * dl]); }
        for (s2 = 0; s2 < 8; s2++) tube(ST, pts[s2], pts[s2 + 1], 0.007 - s2 * 0.0006, 4, false);
        for (var lp = 0; lp < 11; lp++) { var tt = 0.22 + 0.76 * lp / 10, si2 = Math.min(7, Math.floor(tt * 8)), fr = tt * 8 - si2, Q0 = pts[si2], Q1 = pts[si2 + 1];
          var Pb = [Q0[0] + (Q1[0] - Q0[0]) * fr, Q0[1] + (Q1[1] - Q0[1]) * fr, Q0[2] + (Q1[2] - Q0[2]) * fr], lL = 0.3 * (1 - 0.55 * Math.abs(tt - 0.5) * 2) + 0.06;
          [-1, 1].forEach(function (e) { blade((lp + f) % 3 ? LF : LF2, Pb, fy + e * 1.15, ang[si2] - 0.35, e * 0.3, lL, 0.014, function (u) { return Math.sin(Math.PI * Math.min(1, 0.08 + u)); }, 0.35, 0.2, 2); }); } }
    }
    var LC = type === 'snake' ? ['#33572c', '#6b7f3a'] : type === 'rubber' ? ['#1f3d22', '#2a4d2a'] : ['#3d6b30', '#4f7d38'];
    return (cache[k] = M([[pot(style), '#e8e4dc', 'ceramic', 'pot'], [soil(style), '#2b2118', 'paint'], [ST, type === 'rubber' ? '#5a4632' : '#4d6b2e', type === 'rubber' ? 'bark' : 'leaf'], [LF, LC[0], 'leaf'], [LF2, LC[1], 'leaf']])); }
  // ---- a boulder: a rounded lump with fracture faces cut across it, its foot sunk flat ----
  function icosa(lv) { var t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(norm);
    var F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (var l = 0; l < lv; l++) { var mid = {}, F2 = []; function m(a, b) { var key = a < b ? a + '_' + b : b + '_' + a; if (mid[key] === undefined) { V.push(norm([(V[a][0] + V[b][0]) / 2, (V[a][1] + V[b][1]) / 2, (V[a][2] + V[b][2]) / 2])); mid[key] = V.length - 1; } return mid[key]; }
      F.forEach(function (f) { var a = m(f[0], f[1]), b = m(f[1], f[2]), c = m(f[2], f[0]); F2.push([f[0], a, c], [f[1], b, a], [f[2], c, b], [a, b, c]); }); F = F2; }
    return { V: V, F: F }; }
  function hash3(x, y, z) { var h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return h - Math.floor(h); }
  function vnoise(x, y, z) { var ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
    function l(a, b, t) { return a + (b - a) * t; }
    return l(l(l(hash3(ix, iy, iz), hash3(ix + 1, iy, iz), fx), l(hash3(ix, iy + 1, iz), hash3(ix + 1, iy + 1, iz), fx), fy), l(l(hash3(ix, iy, iz + 1), hash3(ix + 1, iy, iz + 1), fx), l(hash3(ix, iy + 1, iz + 1), hash3(ix + 1, iy + 1, iz + 1), fx), fy), fz); }
  function rock(seed) { var k = 'rock' + seed; if (cache[k]) return cache[k];
    var rn = rnd(seed * 3.7 + 1), G = icosa(3), off = [rn() * 50, rn() * 50, rn() * 50], PL = [];
    for (var q = 0; q < 6; q++) { var a = rn() * 6.28, e = (rn() - 0.3) * 1.2; PL.push([norm([Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)]), 0.62 + rn() * 0.22]); }
    var V = G.V.map(function (v) { var r = 1 + 0.22 * (vnoise(v[0] * 1.6 + off[0], v[1] * 1.6 + off[1], v[2] * 1.6 + off[2]) - 0.5) + 0.09 * (vnoise(v[0] * 4 + off[1], v[1] * 4 + off[2], v[2] * 4 + off[0]) - 0.5) + 0.035 * (vnoise(v[0] * 9, v[1] * 9, v[2] * 9) - 0.5);
      var p = [v[0] * r, v[1] * r, v[2] * r];
      PL.forEach(function (pl) { var d = p[0] * pl[0][0] + p[1] * pl[0][1] + p[2] * pl[0][2] - pl[1]; if (d > 0) { p = [p[0] - pl[0][0] * d * 0.92, p[1] - pl[0][1] * d * 0.92, p[2] - pl[0][2] * d * 0.92]; } });
      if (p[1] < -0.35) p[1] = -0.35 + (p[1] + 0.35) * 0.15; return p; });
    var FN = G.F.map(function (f) { return norm(cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]]))); }), VN = V.map(function () { return [0, 0, 0]; });
    G.F.forEach(function (f, i) { f.forEach(function (vi) { VN[vi][0] += FN[i][0]; VN[vi][1] += FN[i][1]; VN[vi][2] += FN[i][2]; }); }); VN = VN.map(norm);
    var P = new Prim(); G.F.forEach(function (f, i) { var fn = FN[i], ns = f.map(function (vi) { var vn = VN[vi]; return vn[0] * fn[0] + vn[1] * fn[1] + vn[2] * fn[2] > 0.82 ? vn : fn; });   // (creased where a fracture face meets the rounded stone)
      var c = [(V[f[0]][0] + V[f[1]][0] + V[f[2]][0]) / 3, (V[f[0]][1] + V[f[1]][1] + V[f[2]][1]) / 3, (V[f[0]][2] + V[f[1]][2] + V[f[2]][2]) / 3];
      if (fn[0] * c[0] + fn[1] * c[1] + fn[2] * c[2] < 0) { fn = [-fn[0], -fn[1], -fn[2]]; ns = ns.map(function (n) { return [-n[0], -n[1], -n[2]]; }); }
      P.tri(V[f[0]], V[f[1]], V[f[2]], ns[0], ns[1], ns[2]); });
    P.p = P.p.map(function (p) { return [p[0], p[1] + 0.35, p[2]]; });   // (standing on its flattened foot at y = 0)
    return (cache[k] = P); }
  // ---- the teaching kitchen: a ceramic hob let into the worktop, a built-in oven's door and its controls (front faces +x) ----
  function hobTop(w) { var k = 'hob' + w.toFixed(2); if (cache[k]) return cache[k]; var G = new Prim(), RG = new Prim(), TC = new Prim(), s = w * 0.92;
    bx(G, 0, 0, 0, s * 0.88, 0.006, s, 0.003);
    [[-1, -1, 0.09], [1, -1, 0.075], [1, 1, 0.09], [-1, 1, 0.075]].forEach(function (e) { var r = e[2]; put(RG, L([[r - 0.006, 0.0063], [r, 0.0063]], 28), e[0] * s * 0.22, 0, e[1] * s * 0.23); put(RG, L([[r * 0.55 - 0.004, 0.0063], [r * 0.55, 0.0063]], 20), e[0] * s * 0.22, 0, e[1] * s * 0.23); });
    for (var t = 0; t < 5; t++) put(TC, L([[0.009, 0.0064], [0.011, 0.0064]], 10), s * 0.38, 0, (t - 2) * 0.05);   // (the touch controls along its front)
    return (cache[k] = M([[G, '#0e0f11', 'glass'], [RG, '#4d5257', 'paint'], [TC, '#c8ccd0', 'paint']])); }
  function ovenFront(w) { var k = 'oven' + w.toFixed(2); if (cache[k]) return cache[k]; var D = new Prim(), W = new Prim(), H = new Prim(), F = new Prim(), K = new Prim(), DS = new Prim(), iw = w * 0.9;
    bx(D, 0.012, 0.12, 0, 0.024, 0.56, iw, 0.006);                                  // the door: black glass in a frame
    bx(W, 0.0245, 0.22, 0, 0.002, 0.3, iw * 0.68, 0.001);                            // its window on the oven
    bx(F, 0.012, 0.69, 0, 0.024, 0.09, iw, 0.004);                                   // the control fascia
    tube(H, [0.065, 0.61, -iw * 0.38], [0.065, 0.61, iw * 0.38], 0.009, 8, true);   // the bar handle on its two stand-offs
    [-1, 1].forEach(function (e) { tube(H, [0.024, 0.61, e * iw * 0.36], [0.065, 0.61, e * iw * 0.36], 0.007, 6, false); });
    [-0.2, -0.12, 0.12, 0.2].forEach(function (z) { var kn = L([[0, 0], [0.017, 0], [0.018, 0.004], [0.016, 0.022], [0.012, 0.026], [0, 0.026]], 14); put(K, alongX(kn), 0.024, 0.735, z * iw / 0.6); });   // (round knobs, standing out of the fascia)
    bx(DS, 0.0245, 0.718, 0, 0.002, 0.034, 0.09, 0.001);                             // the clock's display
    return (cache[k] = M([[D, '#16181b', 'glass'], [W, '#2a2b2c', 'paint'], [F, '#b9bdc1', 'steel'], [H, '#d3d6d9', 'steel'], [K, '#1d1f22', 'plastic'], [DS, '#4dff9a', 'paint', 'glow']])); }
  // ---- the workshop ----
  function workbench(w, d, h) { var k = ['wb', w, d, h].join('_'); if (cache[k]) return cache[k]; var T = new Prim(), F = new Prim(), S = new Prim(), V = new Prim(), VS = new Prim();
    bx(T, 0, h - 0.06, 0, d, 0.06, w, 0.005);                                                                        // a 60 mm laminated beech top
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { var x = e[0] * (d / 2 - 0.08), z = e[1] * (w / 2 - 0.08); cube(F, x - 0.025, 0, z - 0.025, x + 0.025, h - 0.06, z + 0.025); cube(F, x - 0.035, 0, z - 0.035, x + 0.035, 0.01, z + 0.035); });
    [-1, 1].forEach(function (e) { cube(F, -d / 2 + 0.08, 0.16, e * (w / 2 - 0.08) - 0.015, d / 2 - 0.08, 0.2, e * (w / 2 - 0.08) + 0.015); cube(F, e * (d / 2 - 0.08) - 0.015, 0.16, -w / 2 + 0.08, e * (d / 2 - 0.08) + 0.015, 0.2, w / 2 - 0.08);
      cube(F, -d / 2 + 0.06, h - 0.14, e * (w / 2 - 0.08) - 0.02, d / 2 - 0.06, h - 0.06, e * (w / 2 - 0.08) + 0.02); });
    bx(S, 0, 0.2, 0, d - 0.12, 0.018, w - 0.12, 0.002);                                                              // the shelf underneath
    [[-1, -1], [1, 1]].forEach(function (e) { var x = e[0] * (d / 2 - 0.02), z = e[1] * (w / 2 - 0.22);                // an engineer's vice at two corners, its jaws out over the edge
      bx(V, x - e[0] * 0.07, h, z, 0.16, 0.025, 0.14, 0.006); put(V, L([[0.055, 0], [0.06, 0.006], [0.055, 0.02], [0, 0.02]], 14), x - e[0] * 0.07, h + 0.02, z);
      bx(V, x - e[0] * 0.1, h + 0.035, z, 0.2, 0.085, 0.09, 0.01); bx(V, x + e[0] * 0.04, h + 0.035, z, 0.06, 0.1, 0.11, 0.008);
      bx(VS, x - e[0] * 0.012, h + 0.1, z, 0.008, 0.035, 0.11, 0.001); bx(VS, x + e[0] * 0.011, h + 0.1, z, 0.008, 0.035, 0.11, 0.001);
      tube(VS, [x + e[0] * 0.07, h + 0.075, z], [x + e[0] * 0.16, h + 0.075, z], 0.009, 8, true); tube(VS, [x + e[0] * 0.16, h + 0.075, z - 0.11], [x + e[0] * 0.16, h + 0.075, z + 0.11], 0.006, 6, false);
      [-1, 1].forEach(function (s) { put(VS, L([[0, -0.012], [0.012, -0.006], [0.013, 0], [0.012, 0.006], [0, 0.012]], 8), x + e[0] * 0.16, h + 0.075, z + s * 0.115); }); });
    var mo = (cache[k] = M([[T, '#cfae7e', 'veneer'], [F, '#46596a', 'paint'], [S, '#b49a72', 'veneer'], [V, '#2d4f73', 'paint'], [VS, '#b8bcc0', 'steel']])); mo.open = 1; return mo; }
  function pillarDrill() { if (cache.drill) return cache.drill; var B = new Prim(), C = new Prim(), H = new Prim(), S = new Prim(), K = new Prim();
    bx(B, 0.05, 0, 0, 0.5, 0.07, 0.36, 0.01);                                                                        // the base plate
    tube(C, [-0.09, 0.07, 0], [-0.09, 1.62, 0], 0.042, 14, true);                                                   // the column
    bx(H, -0.04, 0.68, 0, 0.18, 0.08, 0.12, 0.012); put(H, L([[0, 0], [0.16, 0], [0.165, 0.01], [0.16, 0.03], [0, 0.03]], 20), 0.1, 0.72, 0);   // the table on its arm
    bx(H, 0.02, 1.33, 0, 0.36, 0.24, 0.24, 0.035);                                                                   // the head
    bx(H, 0.0, 1.57, 0, 0.46, 0.11, 0.26, 0.04);                                                                     // its belt guard
    tube(H, [-0.21, 1.38, 0], [-0.21, 1.6, 0], 0.07, 14, true);                                                     // the motor behind
    put(S, L([[0, -0.13], [0.009, -0.12], [0.012, -0.1], [0.024, -0.07], [0.026, -0.02], [0.022, 0], [0, 0]], 14), 0.1, 1.33, 0);   // quill and chuck
    tube(S, [0.1, 1.15, 0], [0.1, 1.2, 0], 0.003, 6, false);
    [0, 2.09, 4.19].forEach(function (a) { var e = [0.02 + Math.cos(a) * 0.0, 1.42 + Math.sin(a) * 0.16, 0.12 + Math.cos(a) * 0.16]; tube(S, [0.02, 1.42, 0.12], e, 0.007, 6, false);   // the feed handles
      put(K, L([[0, -0.018], [0.014, -0.01], [0.018, 0], [0.014, 0.01], [0, 0.018]], 10), e[0], e[1], e[2]); });
    bx(K, 0.2, 1.36, 0.06, 0.01, 0.05, 0.04, 0.003);                                                                 // the stop button
    return (cache.drill = M([[B, '#3c4a42', 'paint'], [C, '#c3c7cb', 'steel'], [H, '#3d6b4f', 'paint'], [S, '#b9bdc1', 'steel'], [K, '#c0262d', 'plastic']])); }
  function bandsaw() { if (cache.bsaw) return cache.bsaw; var St = new Prim(), Bd = new Prim(), T = new Prim(), Bl = new Prim(), K = new Prim();
    bx(St, 0, 0, 0, 0.42, 0.78, 0.48, 0.01);                                                                         // the stand
    bx(Bd, -0.02, 0.78, 0.0, 0.34, 0.3, 0.56, 0.06);                                                                 // lower wheel housing
    bx(Bd, -0.02, 1.36, 0.0, 0.34, 0.42, 0.56, 0.08);                                                                // upper wheel housing
    bx(Bd, -0.04, 1.0, 0.2, 0.2, 0.46, 0.14, 0.03);                                                                  // the spine between them
    bx(T, 0.0, 1.08, -0.08, 0.4, 0.018, 0.42, 0.003);                                                                // the table
    cube(Bl, 0.0, 1.08, -0.08 - 0.0006, 0.004, 1.36, -0.08 + 0.0006);                                               // the blade
    bx(K, 0.0, 1.22, -0.08, 0.035, 0.14, 0.045, 0.004); cube(K, -0.005, 1.3, -0.085, 0.005, 1.38, -0.075);          // its guard and post
    bx(K, 0.17, 0.95, 0.15, 0.012, 0.07, 0.06, 0.004);                                                               // the switch box
    return (cache.bsaw = M([[St, '#2f3337', 'paint'], [Bd, '#2f5e8c', 'paint'], [T, '#c3c7cb', 'steel'], [Bl, '#dfe2e5', 'steel'], [K, '#1f2226', 'plastic']])); }
  function lathe3() { if (cache.lathe) return cache.lathe; var Cb = new Prim(), Bd = new Prim(), Hd = new Prim(), S = new Prim(), K = new Prim();
    [-0.55, 0.55].forEach(function (z) { bx(Cb, 0, 0, z, 0.42, 0.78, 0.36, 0.01); });                                 // the two cabinet legs
    bx(Cb, 0, 0.78, 0, 0.5, 0.04, 1.5, 0.006);                                                                       // the chip tray
    bx(Bd, -0.04, 0.82, 0.08, 0.24, 0.12, 1.25, 0.008);                                                              // the bed
    bx(Hd, -0.04, 0.94, -0.5, 0.3, 0.26, 0.34, 0.02);                                                                // the headstock
    bx(Hd, -0.04, 0.94, 0.58, 0.18, 0.16, 0.18, 0.015);                                                              // the tailstock
    bx(Hd, 0.02, 0.94, 0.05, 0.24, 0.07, 0.2, 0.008); bx(Hd, 0.0, 1.01, 0.05, 0.12, 0.05, 0.14, 0.006);               // carriage, cross slide
    bx(S, 0.0, 1.06, 0.05, 0.06, 0.06, 0.06, 0.003);                                                                 // the tool post
    put(S, alongZ(L([[0, 0], [0.085, 0], [0.09, 0.01], [0.09, 0.07], [0.085, 0.08], [0, 0.08]], 20)), -0.04, 1.08, -0.33);   // the chuck, on its side
    tube(S, [-0.04, 1.08, -0.25], [-0.04, 1.08, 0.48], 0.012, 8, true);                                             // work held in it, the tailstock's centre
    tube(S, [0.09, 0.86, -0.6], [0.09, 0.86, 0.62], 0.008, 6, false);                                               // the leadscrew
    [[0.16, 0.95, 0.05, 0.05], [0.12, 0.94, 0.68, 0.04]].forEach(function (w2) { put(K, alongX(L([[w2[3] - 0.008, -0.008], [w2[3], 0], [w2[3] - 0.008, 0.008], [w2[3] - 0.016, 0]], 16)), w2[0], w2[1], w2[2]);   // handwheels
      tube(K, [w2[0], w2[1], w2[2]], [w2[0] - 0.05, w2[1], w2[2]], 0.008, 6, false); });
    bx(K, 0.12, 1.02, -0.5, 0.012, 0.12, 0.2, 0.004);                                                                // the control panel
    return (cache.lathe = M([[Cb, '#3a4046', 'paint'], [Bd, '#6c7a73', 'paint'], [Hd, '#5d7a6a', 'paint'], [S, '#c3c7cb', 'steel'], [K, '#26292d', 'plastic']])); }
  function sander() { if (cache.sander) return cache.sander; var St = new Prim(), Bd = new Prim(), D = new Prim(), T = new Prim();
    bx(St, 0, 0, 0, 0.36, 0.82, 0.36, 0.01); tube(Bd, [0, 1.0, -0.17], [0, 1.0, 0.12], 0.09, 16, true); bx(Bd, 0, 0.82, 0, 0.3, 0.1, 0.3, 0.02);
    put(D, alongZ(L([[0, 0], [0.15, 0], [0.152, 0.01], [0.15, 0.02], [0, 0.02]], 24)), 0, 1.0, -0.19);
    bx(T, 0.1, 0.9, -0.22, 0.2, 0.014, 0.12, 0.002);
    return (cache.sander = M([[St, '#2f3337', 'paint'], [Bd, '#3d6b4f', 'paint'], [D, '#b09160', 'paint'], [T, '#c3c7cb', 'steel']])); }
  function laser() { if (cache.laser) return cache.laser; var Bd = new Prim(), Ld = new Prim(), K = new Prim(), G = new Prim();
    bx(Bd, 0, 0.0, 0, 0.92, 0.82, 1.3, 0.02);                                                                        // the cabinet on its stand
    bx(Ld, -0.05, 0.82, 0, 0.8, 0.14, 1.28, 0.03);                                                                   // the lid
    bx(G, 0.08, 0.955, 0, 0.42, 0.006, 0.9, 0.002);                                                                  // its tinted window
    bx(K, 0.47, 0.6, 0.45, 0.012, 0.14, 0.24, 0.006); bx(K, 0.4, 0.83, 0.45, 0.14, 0.11, 0.2, 0.01);                  // control panel and the extract box
    tube(K, [-0.46, 0.7, 0.4], [-0.6, 0.7, 0.4], 0.06, 12, false);                                                  // the extraction duct
    return (cache.laser = M([[Bd, '#eceeef', 'paint'], [Ld, '#2a2d31', 'plastic'], [G, '#c2671f', 'glass'], [K, '#1f2226', 'plastic']])); }
  // ---- the office ----
  function filing(n) { var k = 'fil' + n; if (cache[k]) return cache[k]; var B = new Prim(), Fr = new Prim(), H = new Prim(), h = 0.33 * n + 0.04;
    bx(B, 0, 0, 0, 0.62, h, 0.47, 0.006);
    for (var i = 0; i < n; i++) { var y0 = 0.035 + i * 0.33; bx(Fr, 0.312, y0, 0, 0.008, 0.316, 0.44, 0.003);
      tube(H, [0.335, y0 + 0.24, -0.09], [0.335, y0 + 0.24, 0.09], 0.007, 8, true); [-1, 1].forEach(function (e) { tube(H, [0.316, y0 + 0.24, e * 0.085], [0.335, y0 + 0.24, e * 0.085], 0.005, 6, false); });
      bx(H, 0.318, y0 + 0.275, 0, 0.004, 0.025, 0.08, 0.001); }
    return (cache[k] = M([[B, '#c8ccd0', 'paint'], [Fr, '#d3d6d9', 'paint'], [H, '#a9adb2', 'steel']])); }
  var BOOKC = ['#7b2d26', '#2d4a7b', '#3c6b3a', '#b0892f', '#5b3c6e', '#d9d2c3', '#1f2a36', '#a2462d'];
  function bookcase(w, h, d, seed) { var k = ['bc', w, h, d, seed].join('_'); if (cache[k]) return cache[k]; var C = new Prim(), Bk = BOOKC.map(function () { return new Prim(); }), rn = rnd(seed + 5), t = 0.018, ns = Math.max(2, Math.round((h - 0.1) / 0.36));
    [-1, 1].forEach(function (e) { bx(C, 0, 0, e * (w / 2 - t / 2), d, h, t, 0.002); }); bx(C, 0, h - t, 0, d, t, w, 0.002); bx(C, 0, 0, 0, d - 0.02, 0.07, w - 2 * t, 0.001);   // sides, top, plinth
    bx(C, -d / 2 + 0.004, 0.07, 0, 0.008, h - 0.09, w - 2 * t, 0.001);                                                                          // back
    var sp = (h - 0.07 - t) / ns;
    for (var s = 0; s < ns; s++) { var y0 = 0.07 + s * sp; if (s) bx(C, 0.004, y0 - t, 0, d - 0.01, t, w - 2 * t, 0.002);
      var z = -w / 2 + t + 0.005; if (rn() < 0.15) continue;
      while (z < w / 2 - t - 0.06) { var bw = 0.018 + rn() * 0.035, bh = Math.min(sp - 0.04, 0.17 + rn() * 0.12), bd = d * (0.6 + rn() * 0.3), lean = (rn() < 0.06);
        if (rn() < 0.07) { z += 0.06 + rn() * 0.08; continue; }
        var bxx = d / 2 - bd - 0.005; cube(Bk[Math.floor(rn() * BOOKC.length)], bxx, y0, z, bxx + bd, y0 + bh, z + bw); z += bw + 0.002; } }
    var parts = [[C, '#c9a77c', 'veneer', 'body']]; Bk.forEach(function (P, i) { if (P.p.length) parts.push([P, BOOKC[i], 'paint']); });
    return (cache[k] = M(parts)); }
  function execSeat() { if (cache.exs) return cache.exs; var P = new Prim();
    bx(P, 0.01, 0.42, 0, 0.5, 0.09, 0.52, 0.035);                 // the seat cushion
    bx(P, -0.26, 0.56, 0, 0.09, 0.66, 0.5, 0.04);                  // the high back
    bx(P, -0.27, 1.2, 0, 0.08, 0.14, 0.32, 0.035);                 // the head rest
    [-1, 1].forEach(function (e) { bx(P, -0.04, 0.63, e * 0.27, 0.3, 0.05, 0.07, 0.02); });   // arm pads
    return (cache.exs = P); }
  // ---- storage: boltless steel shelving, its shelves loaded with archive boxes, crates and files ----
  function shelving(w, h, d, n, seed, fill) { var k = ['sh', w, h, d, n, seed, fill].join('_'); if (cache[k]) return cache[k]; var Fm = new Prim(), Bd = new Prim(), Bx = new Prim(), Cr = new Prim(), Fl = new Prim(), Bt = new Prim(), Bc = new Prim(), rn = rnd(seed + 11);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { var x = e[0] * (d / 2 - 0.02), z = e[1] * (w / 2 - 0.02); cube(Fm, x - 0.02, 0, z - 0.002, x + 0.02, h, z + 0.002); cube(Fm, x - 0.002, 0, z - 0.02, x + 0.002, h, z + 0.02); });
    for (var s = 0; s < n; s++) { var y = 0.08 + s * (h - 0.12) / (n - 1); bx(Bd, 0, y - 0.018, 0, d - 0.01, 0.018, w - 0.01, 0.002); [-1, 1].forEach(function (e) { cube(Fm, -d / 2, y - 0.045, e * (w / 2 - 0.012) - 0.01, d / 2, y - 0.018, e * (w / 2 - 0.012) + 0.01); cube(Fm, e * (d / 2 - 0.012) - 0.01, y - 0.045, -w / 2, e * (d / 2 - 0.012) + 0.01, y - 0.018, w / 2); });
      if (s === n - 1 && h > 1.9) continue; var gap = (h - 0.12) / (n - 1) - 0.06, z = -w / 2 + 0.04;
      while (z < w / 2 - 0.2 && fill !== 'none') { var r = rn();
        if (r < 0.5 && fill !== 'crates' && fill !== 'bottles') { var bw = 0.32 + rn() * 0.06, bh = Math.min(gap, 0.26); if (z + bw > w / 2 - 0.03) break; bx(Bx, 0, y, z + bw / 2, d * 0.85, bh, bw, 0.004); z += bw + 0.02; }
        else if (r < 0.8 && fill !== 'bottles') { var cw = 0.4, ch = Math.min(gap, 0.24); if (z + cw > w / 2 - 0.03) break; bx(Cr, 0, y, z + cw / 2, d * 0.85, ch, cw, 0.012); z += cw + 0.02; }
        else if (r < 0.92) { for (var f = 0; f < 6 && z < w / 2 - 0.08; f++) { cube(Fl, -d * 0.4, y, z, d * 0.35, y + Math.min(gap, 0.3), z + 0.058); z += 0.062; } }
        else if (fill === 'bottles') { for (var f2 = 0; f2 < 5 && z < w / 2 - 0.08; f2++) { put(f2 % 2 ? Bt : Bc, L([[0, 0], [0.04, 0], [0.042, 0.14], [0.02, 0.18], [0.016, 0.2], [0, 0.2]], 8), (rn() - 0.5) * d * 0.4, y, z + 0.05); z += 0.1; } }
        else z += 0.12 + rn() * 0.2; } }
    return (cache[k] = M([[Fm, '#8c9399', 'paint'], [Bd, '#c7bda8', 'veneer'], [Bx, '#b48c5c', 'paint'], [Cr, '#2f6fb3', 'plastic'], [Fl, '#3a4f8a', 'plastic'], [Bt, '#5a3214', 'ceramic'], [Bc, '#d6e7ec', 'ceramic']])); }
  // ---- the toilets ----
  function wcPan() { if (cache.pan) return cache.pan; var P = new Prim(), S = new Prim();
    put(P, L([[0.1, 0], [0.11, 0.01], [0.1, 0.12], [0.12, 0.22], [0.17, 0.33], [0.185, 0.385], [0.18, 0.395], [0.15, 0.39], [0.08, 0.3], [0.05, 0.26], [0, 0.25]], 18), 0.06, 0, 0, 0, 1.18, 1, 1);
    bx(P, -0.17, 0.0, 0, 0.12, 0.395, 0.34, 0.03);                                             // its back, to the wall
    put(S, L([[0.13, 0.4], [0.18, 0.4], [0.19, 0.41], [0.18, 0.42], [0.13, 0.42], [0.125, 0.41]], 22), 0.06, 0, 0, 0, 1.18, 1, 1);   // the seat
    return (cache.pan = M([[P, '#f4f4f1', 'ceramic'], [S, '#1f2226', 'plastic']])); }
  function basin() { if (cache.basin) return cache.basin; var P = new Prim(), T = new Prim();
    put(P, L([[0, 0.02], [0.08, 0.025], [0.15, 0.06], [0.19, 0.11], [0.2, 0.125], [0.215, 0.13], [0.22, 0.12], [0.2, 0.06], [0.14, 0.0], [0, -0.01]], 20), 0.04, 0, 0, 0, 1.05, 1, 1.25);
    tube(T, [-0.18, 0.13, 0], [-0.18, 0.3, 0], 0.016, 10, true); tube(T, [-0.18, 0.29, 0], [-0.04, 0.29, 0], 0.011, 8, true); tube(T, [-0.04, 0.29, 0], [-0.03, 0.24, 0], 0.011, 8, true);   // a swan-neck mixer tap
    tube(T, [-0.18, 0.27, 0.02], [-0.18, 0.27, 0.08], 0.006, 6, true);
    return (cache.basin = M([[P, '#f4f4f1', 'ceramic'], [T, '#d3d6d9', 'steel']])); }
  function kitchenSink() { if (cache.ksink) return cache.ksink; var S = new Prim(), I = new Prim(), T = new Prim(), hs = 0.2, rw = 0.235, dp = 0.17;
    [[0, rw - (rw - hs) / 2, 2 * rw, rw - hs], [0, -rw + (rw - hs) / 2, 2 * rw, rw - hs], [rw - (rw - hs) / 2, 0, rw - hs, 2 * hs], [-rw + (rw - hs) / 2, 0, rw - hs, 2 * hs]].forEach(function (q) { bx(S, q[0], 0, q[1], q[2], 0.004, q[3], 0.0015); });   // the rim round the bowl
    var a = -hs, b = hs, y0 = -dp;   // the bowl, open at the top: its walls and floor seen from inside
    I.quad([a, y0, a], [b, y0, a], [b, y0, b], [a, y0, b], [0, 1, 0]);
    I.quad([a, y0, a], [a, 0, a], [a, 0, b], [a, y0, b], [1, 0, 0]); I.quad([b, y0, a], [b, y0, b], [b, 0, b], [b, 0, a], [-1, 0, 0]);
    I.quad([a, y0, a], [b, y0, a], [b, 0, a], [a, 0, a], [0, 0, 1]); I.quad([a, y0, b], [a, 0, b], [b, 0, b], [b, y0, b], [0, 0, -1]);
    put(T, L([[0, 0.0], [0.026, 0.0], [0.028, 0.002], [0, 0.002]], 14), 0, y0, 0);                // the waste
    tube(T, [-0.27, 0.0, 0], [-0.27, 0.27, 0], 0.017, 10, true);                                 // the swan-neck mixer behind it
    var arc = []; for (var q = 0; q <= 6; q++) { var t = q / 6 * Math.PI; arc.push([-0.27 + (1 - Math.cos(t)) * 0.1, 0.27 + Math.sin(t) * 0.08, 0]); }
    for (q = 0; q < 6; q++) tube(T, arc[q], arc[q + 1], 0.011, 8, false);
    tube(T, [-0.27, 0.23, -0.02], [-0.27, 0.26, 0.07], 0.007, 6, true);                          // its lever
    return (cache.ksink = M([[S, '#c9cdd1', 'steel'], [I, '#aeb3b8', 'steel'], [T, '#d6d9dc', 'steel']])); }
  function toolBoard(w) { var k = 'tb' + w.toFixed(2); if (cache[k]) return cache[k]; var B = new Prim(), H = new Prim(), S = new Prim(), O = new Prim(), rn = rnd(w * 10);
    bx(B, 0, 0, 0, 0.018, 1.0, w, 0.003);                                                          // the pegboard (its face +x)
    for (var z = -w / 2 + 0.2; z < w / 2 - 0.15; z += 0.16 + rn() * 0.06) { var t = Math.floor(rn() * 4), y = 0.25 + rn() * 0.55, x = 0.012;
      if (t === 0) { cube(H, x, y - 0.17, z - 0.012, x + 0.024, y + 0.1, z + 0.012); cube(S, x, y + 0.1, z - 0.05, x + 0.03, y + 0.135, z + 0.05); }   // a hammer: handle, head
      else if (t === 1) { cube(S, x, y - 0.12, z - 0.012, x + 0.008, y + 0.12, z + 0.012); cube(S, x, y + 0.1, z - 0.025, x + 0.008, y + 0.15, z + 0.025); }   // a spanner
      else if (t === 2) { cube(H, x, y + 0.05, z - 0.016, x + 0.028, y + 0.16, z + 0.016); cube(S, x + 0.01, y - 0.14, z - 0.004, x + 0.018, y + 0.05, z + 0.004); }   // a screwdriver
      else { cube(O, x, y - 0.03, z - 0.13, x + 0.03, y + 0.06, z - 0.03); cube(S, x + 0.01, y - 0.02, z - 0.03, x + 0.014, y + 0.06, z + 0.22); } }   // a saw: handle and blade
    return (cache[k] = M([[B, '#c9b28a', 'veneer'], [H, '#b8742a', 'paint'], [S, '#b9bdc1', 'steel'], [O, '#c0262d', 'plastic']])); }
  function copier() { if (cache.copier) return cache.copier; var B = new Prim(), T = new Prim(), K = new Prim(), D = new Prim();   // a floor-standing photocopier (front +x)
    bx(B, 0, 0.06, 0, 0.62, 0.86, 0.6, 0.02); bx(T, -0.02, 0.92, 0, 0.56, 0.09, 0.58, 0.02); bx(T, 0.02, 1.01, 0, 0.5, 0.05, 0.56, 0.015);   // body, scanner, lid
    [0.2, 0.42, 0.64].forEach(function (y) { bx(D, 0.312, y - 0.11, 0, 0.006, 0.2, 0.56, 0.003); bx(K, 0.32, y + 0.03, 0, 0.012, 0.025, 0.16, 0.006); });   // paper trays
    bx(K, 0.26, 0.98, -0.18, 0.12, 0.03, 0.2, 0.006); bx(D, 0.29, 1.0, -0.18, 0.06, 0.006, 0.12, 0.002);   // the panel and its screen
    bx(T, -0.02, 0.88, 0.36, 0.4, 0.012, 0.16, 0.004);                                                     // the output tray
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { put(K, L([[0, 0], [0.03, 0], [0.03, 0.06], [0, 0.06]], 8), e[0] * 0.25, 0, e[1] * 0.25); });
    return (cache.copier = M([[B, '#e4e5e3', 'plastic'], [T, '#d0d2d1', 'plastic'], [K, '#2a2d31', 'plastic'], [D, '#5e6670', 'plastic']])); }
  // ---- (v269) what fills the stores, the PE stores, the plant rooms, the kitchen and the hall ----
  function frustum(P, y0, bw, bd, tw, td, h, cx, cz) { cx = cx || 0; cz = cz || 0;   // a tapered box: bw x bd at its foot, tw x td at its top (w along z, d along x)
    var B = [[-bd / 2, y0, -bw / 2], [bd / 2, y0, -bw / 2], [bd / 2, y0, bw / 2], [-bd / 2, y0, bw / 2]], T = [[-td / 2, y0 + h, -tw / 2], [td / 2, y0 + h, -tw / 2], [td / 2, y0 + h, tw / 2], [-td / 2, y0 + h, tw / 2]];
    B = B.map(function (p) { return [p[0] + cx, p[1], p[2] + cz]; }); T = T.map(function (p) { return [p[0] + cx, p[1], p[2] + cz]; });
    var C = [cx, y0 + h / 2, cz];
    function face(a, b, c, d) { var n = norm(cross(sub(b, a), sub(d, a))), m = [(a[0] + c[0]) / 2 - C[0], (a[1] + c[1]) / 2 - C[1], (a[2] + c[2]) / 2 - C[2]]; if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) n = [-n[0], -n[1], -n[2]]; P.quad(a, b, c, d, n); }
    for (var i = 0; i < 4; i++) face(B[i], B[(i + 1) % 4], T[(i + 1) % 4], T[i]);
    face(T[0], T[1], T[2], T[3]); face(B[0], B[3], B[2], B[1]); return P; }
  function ball(P, r, x, y, z, seg) { var pr = []; for (var i = 0; i <= (seg || 6); i++) { var a = -Math.PI / 2 + Math.PI * i / (seg || 6); pr.push([Math.cos(a) * r, Math.sin(a) * r]); } pr[0][0] = 0; pr[pr.length - 1][0] = 0; return put(P, L(pr, (seg || 6) * 2), x, y, z); }
  function gymBench(Ln) { var k = 'gb' + Ln.toFixed(1); if (cache[k]) return cache[k]; var T = new Prim(), F = new Prim(), R = new Prim();
    bx(T, 0, 0.29, 0, 0.24, 0.04, Ln, 0.01); bx(F, 0, 0.2, 0, 0.07, 0.07, Ln - 0.3, 0.006);   // the plank, the beam under it
    [-1, 1].forEach(function (e) { var z = e * (Ln / 2 - 0.3); bx(F, 0, 0.02, z, 0.34, 0.27, 0.05, 0.006); bx(R, 0, 0, z, 0.36, 0.02, 0.07, 0.006); });   // the legs, rubber feet
    var mo = (cache[k] = M([[T, '#d7b98d', 'veneer'], [F, '#b28b5c', 'veneer'], [R, '#222426', 'plastic']])); mo.open = 1; return mo; }
  function vaultBox() { if (cache.vault) return cache.vault; var W = new Prim(), G = new Prim(), Pd = new Prim(), y = 0, bw = 0.62, bd = 1.5;
    for (var k = 0; k < 5; k++) { var h = k ? 0.17 : 0.24, tw = bw - 0.035, td = bd - 0.05; frustum(W, y + 0.004, bw, bd, tw, td, h - 0.008); frustum(G, y, bw - 0.006, bd - 0.01, bw - 0.006, bd - 0.01, 0.006); y += h; bw = tw; bd = td; }
    bx(Pd, 0, y, 0, bd + 0.02, 0.07, bw + 0.02, 0.03);   // the padded top
    return (cache.vault = M([[W, '#c59a62', 'veneer'], [G, '#3b2a1a', 'paint'], [Pd, '#8a2a24', 'fabric']])); }
  function ballCage() { if (cache.bcage) return cache.bcage; var F = new Prim(), B1 = new Prim(), B2 = new Prim(), W = new Prim(), rn = rnd(7);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { tube(F, [e[0] * 0.3, 0.08, e[1] * 0.42], [e[0] * 0.3, 0.95, e[1] * 0.42], 0.012, 6, true); put(W, L([[0, -0.035], [0.035, 0], [0, 0.035]], 8), e[0] * 0.3, 0.035, e[1] * 0.42); });
    [0.1, 0.5, 0.95].forEach(function (y) { [-1, 1].forEach(function (e) { tube(F, [-0.3, y, e * 0.42], [0.3, y, e * 0.42], 0.009, 6, false); tube(F, [e * 0.3, y, -0.42], [e * 0.3, y, 0.42], 0.009, 6, false); }); });
    for (var z = -0.36; z <= 0.37; z += 0.12) [-1, 1].forEach(function (e) { tube(F, [e * 0.3, 0.1, z], [e * 0.3, 0.95, z], 0.004, 4, false); });
    for (var i = 0; i < 13; i++) ball(i % 3 ? B1 : B2, 0.12, (rn() - 0.5) * 0.36, 0.22 + Math.floor(i / 5) * 0.2 + rn() * 0.05, (rn() - 0.5) * 0.6, 6);
    return (cache.bcage = M([[F, '#9aa0a6', 'steel'], [B1, '#d2662a', 'plastic'], [B2, '#f0f0ec', 'plastic'], [W, '#1d1f22', 'plastic']])); }
  function cleanTrolley() { if (cache.ctrol) return cache.ctrol; var F = new Prim(), B = new Prim(), Bg = new Prim(), Bk = new Prim(), Y = new Prim();
    bx(F, 0, 0.06, 0, 0.5, 0.04, 0.9, 0.02); bx(F, -0.2, 0.1, 0.0, 0.08, 0.85, 0.5, 0.02); bx(F, 0, 0.9, 0.0, 0.42, 0.03, 0.5, 0.012);   // base, spine, top shelf
    put(F, L([[0.2, 0.0], [0.215, 0.01], [0.2, 0.02], [0.185, 0.01]], 18), 0, 0.85, 0.35);   // the bag hoop
    put(Bg, L([[0, 0.12], [0.17, 0.14], [0.19, 0.3], [0.2, 0.84], [0.185, 0.85], [0.18, 0.8]], 14), 0, 0, 0.35);   // the bin bag in it
    [[0.12, -0.25, '#2f6fb3'], [0.12, 0.0, '#c0262d']].forEach(function (q) { put(q[2] === '#2f6fb3' ? Bk : Y, L([[0, 0.1], [0.11, 0.1], [0.13, 0.32], [0.125, 0.33], [0.115, 0.3]], 14), q[0], 0, q[1]); });
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { put(F, L([[0, -0.03], [0.03, 0], [0, 0.03]], 8), e[0] * 0.2, 0.03, e[1] * 0.4); });
    tube(F, [-0.23, 0.95, -0.45], [-0.23, 0.95, 0.45], 0.015, 8, true);   // the push handle
    return (cache.ctrol = M([[F, '#e3c11c', 'plastic'], [Bg, '#151617', 'plastic'], [Bk, '#2f6fb3', 'plastic'], [Y, '#c0262d', 'plastic']])); }
  function mopBucket() { if (cache.mop) return cache.mop; var B = new Prim(), H = new Prim();
    put(B, L([[0, 0.06], [0.16, 0.06], [0.19, 0.3], [0.2, 0.32], [0.185, 0.32], [0.17, 0.28]], 16), 0, 0, 0, 0, 1.25, 1, 1);   // an oval bucket on castors
    bx(B, -0.12, 0.3, 0, 0.16, 0.2, 0.26, 0.02);   // its wringer
    tube(H, [-0.1, 0.32, 0.05], [-0.25, 1.4, 0.12], 0.013, 6, true); put(H, L([[0, 0], [0.1, 0.0], [0.06, 0.12], [0, 0.12]], 10), 0.02, 0.12, 0);   // the mop
    return (cache.mop = M([[B, '#e3c11c', 'plastic'], [H, '#8f969c', 'steel']])); }
  function kiln() { if (cache.kiln) return cache.kiln; var B = new Prim(), S = new Prim(), K = new Prim();
    put(B, L([[0, 0.25], [0.45, 0.25], [0.45, 1.12], [0, 1.12]], 8), 0, 0, 0, Math.PI / 8);   // the octagonal drum
    [0.3, 0.68, 1.06].forEach(function (y) { put(S, L([[0.452, y], [0.46, y], [0.46, y + 0.025], [0.452, y + 0.025]], 8), 0, 0, 0, Math.PI / 8); });   // its steel bands
    put(S, L([[0, 1.12], [0.44, 1.12], [0.42, 1.16], [0, 1.17]], 8), 0, 0, 0, Math.PI / 8);   // the lid
    for (var q = 0; q < 4; q++) { var a = q * Math.PI / 2 + Math.PI / 4; tube(S, [Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34], [Math.cos(a) * 0.34, 0.26, Math.sin(a) * 0.34], 0.02, 6, true); }
    tube(S, [0.2, 1.2, 0], [0.38, 1.2, 0], 0.012, 6, true);   // the lid's handle
    bx(K, 0.47, 0.75, 0, 0.1, 0.24, 0.2, 0.01); bx(B, 0.52, 0.84, 0, 0.006, 0.06, 0.1, 0.002);   // the controller and its display
    return (cache.kiln = M([[B, '#a7adb2', 'steel'], [S, '#6f767c', 'steel'], [K, '#2a2d31', 'plastic']])); }
  function enlarger() { if (cache.enl) return cache.enl; var B = new Prim(), C = new Prim(), H = new Prim(), T = new Prim();
    bx(B, 0, 0, 0, 0.45, 0.03, 0.4, 0.004); tube(C, [-0.18, 0.03, 0], [-0.18, 0.9, 0], 0.02, 8, true);
    bx(H, -0.06, 0.62, 0, 0.2, 0.14, 0.18, 0.015); bx(H, -0.06, 0.52, 0, 0.12, 0.1, 0.12, 0.004); put(H, L([[0, 0], [0.03, 0], [0.03, 0.05], [0, 0.05]], 10), -0.06, 0.47, 0);
    [[0.0, -0.55], [0.0, 0.55]].forEach(function (q) { bx(T, q[0], 0.0, q[1], 0.34, 0.05, 0.28, 0.008); });   // the developing trays beside it
    return (cache.enl = M([[B, '#e9e7e2', 'paint'], [C, '#9aa0a6', 'steel'], [H, '#202225', 'plastic'], [T, '#d8d6d0', 'plastic']])); }
  function rack() { if (cache.rack) return cache.rack; var B = new Prim(), E = new Prim(), G = new Prim(), Lg = new Prim(), La = new Prim();
    bx(B, 0, 0, 0, 1.0, 2.0, 0.6, 0.008);                                      // the cabinet
    for (var u = 0; u < 14; u++) { var y = 0.15 + u * 0.12; cube(E, 0.496, y, -0.24, 0.5, y + 0.1, 0.24);   // the switches and servers in it, their lights winking
      for (var l = 0; l < 8; l++) cube((u + l) % 5 ? Lg : La, 0.501, y + 0.056, -0.204 + l * 0.05, 0.504, y + 0.064, -0.196 + l * 0.05); }
    bx(G, 0.515, 0.08, 0, 0.012, 1.84, 0.54, 0.004);                           // the glass door
    return (cache.rack = M([[B, '#1d1f22', 'plastic'], [E, '#2d3035', 'plastic'], [G, '#0c0d0e', 'glass'], [Lg, '#39ff6a', 'paint', 'glow'], [La, '#ffb13b', 'paint', 'glow']])); }
  function euroBin(col) { var k = 'ebin'; if (cache[k]) return cache[k]; var B = new Prim(), Ld = new Prim(), W = new Prim();
    frustum(B, 0.16, 1.24, 0.98, 1.24, 1.08, 1.0); bx(B, 0, 1.13, 0, 1.12, 0.06, 1.28, 0.02);   // the body, its rim
    bx(Ld, 0.0, 1.19, 0, 1.12, 0.07, 1.26, 0.03);                                                // the lid
    [-1, 1].forEach(function (e) { tube(W, [-0.4, 1.0, e * 0.66], [0.4, 1.0, e * 0.66], 0.02, 6, true); });
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { put(W, alongZ(L([[0, -0.04], [0.08, -0.04], [0.08, 0.04], [0, 0.04]], 10)), e[0] * 0.38, 0.08, e[1] * 0.5); });
    return (cache[k] = M([[B, '#2f6b3a', 'plastic', 'body'], [Ld, '#2a5c33', 'plastic', 'lid'], [W, '#1b1c1e', 'plastic']])); }
  function shower() { if (cache.shw) return cache.shw; var S = new Prim();
    put(S, alongX(L([[0, 0], [0.07, 0], [0.07, 0.01], [0, 0.012]], 16)), 0, 1.1, 0); put(S, alongX(L([[0, 0], [0.025, 0], [0.025, 0.04], [0, 0.04]], 10)), 0.01, 1.1, 0);   // the valve
    tube(S, [0.02, 1.15, 0], [0.02, 2.0, 0], 0.012, 8, false); tube(S, [0.02, 2.0, 0], [0.22, 2.08, 0], 0.012, 8, true);   // riser, arm
    put(S, L([[0, 0], [0.09, 0.0], [0.1, 0.01], [0.05, 0.03], [0, 0.03]], 18), 0.24, 2.04, 0);   // the head
    return (cache.shw = M([[S, '#d3d6d9', 'steel']])); }
  function mixingDesk() { if (cache.mix) return cache.mix; var D = new Prim(), F = new Prim(), K = new Prim(), Sc = new Prim();
    var x0 = 0.25, x1 = -0.25, h0 = 0.05, h1 = 0.16, w = 0.9, n = norm([h1 - h0, x0 - x1, 0]);   // a console sloping up away from you
    D.quad([x0, h0, -w / 2], [x0, h0, w / 2], [x1, h1, w / 2], [x1, h1, -w / 2], n); D.quad([x0, 0, -w / 2], [x0, 0, w / 2], [x0, h0, w / 2], [x0, h0, -w / 2], [1, 0, 0]);
    D.quad([x1, 0, -w / 2], [x1, h1, -w / 2], [x1, h1, w / 2], [x1, 0, w / 2], [-1, 0, 0]); [-1, 1].forEach(function (e) { D.tri([x0, 0, e * w / 2], [x0, h0, e * w / 2], [x1, h1, e * w / 2], [0, 0, e]); D.tri([x0, 0, e * w / 2], [x1, h1, e * w / 2], [x1, 0, e * w / 2], [0, 0, e]); });
    for (var c = 0; c < 12; c++) { var z = -0.4 + c * 0.072; for (var r = 0; r < 4; r++) { var t = 0.15 + r * 0.17, x = x0 + (x1 - x0) * t, y = h0 + (h1 - h0) * t; put(K, L([[0, 0], [0.008, 0], [0.008, 0.014], [0, 0.014]], 8), x, y, z); }
      var tf = 0.85, xf = x0 + (x1 - x0) * 0.06, yf = h0 + (h1 - h0) * 0.06; cube(F, xf - 0.006, yf, z - 0.004, xf + 0.006, yf + 0.018, z + 0.004); }
    var xs = x0 + (x1 - x0) * 0.92, ys = h0 + (h1 - h0) * 0.92; cube(Sc, xs - 0.02, ys, -0.12, xs + 0.02, ys + 0.004, 0.12);
    return (cache.mix = M([[D, '#2b2e33', 'plastic'], [F, '#d8dadc', 'plastic'], [K, '#c0262d', 'plastic'], [Sc, '#4dbfff', 'paint', 'glow']])); }
  function speaker() { if (cache.spk) return cache.spk; var B = new Prim(), C = new Prim();
    bx(B, 0, 0, 0, 0.28, 0.4, 0.22, 0.012); put(C, alongX(L([[0, -0.01], [0.075, 0.0], [0.08, 0.008], [0.07, 0.012], [0.02, -0.01]], 16)), 0.14, 0.14, 0); put(C, alongX(L([[0, 0], [0.022, 0], [0.018, 0.01], [0, 0.012]], 12)), 0.14, 0.31, 0);
    return (cache.spk = M([[B, '#1c1d20', 'plastic'], [C, '#3a3d42', 'plastic']])); }
  function micStand() { if (cache.mic) return cache.mic; var S = new Prim(), Mc = new Prim();
    for (var q = 0; q < 3; q++) { var a = q * 2.094; tube(S, [0, 0.12, 0], [Math.cos(a) * 0.3, 0.0, Math.sin(a) * 0.3], 0.008, 6, true); }
    tube(S, [0, 0.1, 0], [0, 1.4, 0], 0.011, 8, true); tube(S, [0, 1.4, 0], [0.3, 1.55, 0], 0.008, 6, true);
    put(Mc, alongX(L([[0, -0.08], [0.02, -0.07], [0.022, 0.0], [0.03, 0.01], [0.03, 0.06], [0, 0.07]], 10)), 0.33, 1.56, 0);
    put(S, alongX(L([[0.06, 0.0], [0.07, 0.0], [0.07, 0.006], [0.06, 0.006]], 16)), 0.42, 1.56, 0);   // the pop filter's hoop
    return (cache.mic = M([[S, '#26292d', 'steel'], [Mc, '#1a1b1d', 'steel']])); }
  function piano() { if (cache.piano) return cache.piano; var B = new Prim(), Wk = new Prim(), Bk = new Prim(), G = new Prim();
    bx(B, -0.12, 0, 0, 0.36, 1.28, 1.48, 0.01);                                   // the case
    bx(B, 0.1, 0.62, 0, 0.3, 0.1, 1.48, 0.01);                                     // the key bed
    [-1, 1].forEach(function (e) { bx(B, 0.18, 0.0, e * 0.68, 0.06, 0.66, 0.06, 0.008); });   // the legs
    bx(Wk, 0.13, 0.72, 0, 0.15, 0.02, 1.22, 0.002);
    for (var k = 0; k < 52; k++) { var o = k % 7; if (o === 2 || o === 6) continue; var z = -0.6 + k * (1.2 / 52) + 0.012; cube(Bk, 0.12, 0.74, z - 0.006, 0.2, 0.755, z + 0.006); }
    bx(B, -0.05, 0.9, 0, 0.04, 0.22, 1.0, 0.004);                                   // the music desk
    [-0.06, 0, 0.06].forEach(function (z) { cube(G, 0.08, 0.04, z - 0.012, 0.16, 0.055, z + 0.012); });   // the pedals
    return (cache.piano = M([[B, '#121315', 'gloss'], [Wk, '#f4f2ec', 'plastic'], [Bk, '#111214', 'gloss'], [G, '#c9a442', 'steel']])); }
  function plinth(kind) { var k = 'pl' + kind; if (cache[k]) return cache[k]; var B = new Prim(), O = new Prim(), O2 = new Prim();
    bx(B, 0, 0, 0, 0.5, 1.0, 0.5, 0.004);
    if (kind === 0) put(O, L([[0, 0], [0.07, 0], [0.11, 0.08], [0.1, 0.18], [0.05, 0.26], [0.055, 0.3], [0.045, 0.3], [0.04, 0.27], [0, 0.07]], 18), 0, 1.0, 0);   // a thrown pot
    else if (kind === 1) { put(O, rbox(0.22, 0.14, 0.16, 0.01, 1), 0, 1.0, 0); put(O2, rbox(0.23, 0.02, 0.17, 0.006, 1), 0, 1.14, 0); }   // a jewellery box from the workshop
    else { ball(O, 0.09, 0, 1.09, 0, 8); ball(O2, 0.05, 0.06, 1.22, 0.03, 6); tube(O2, [0, 1.0, 0], [0, 1.05, 0], 0.03, 8, true); }   // a sculpture
    return (cache[k] = M([[B, '#f2f1ee', 'paint'], [O, ['#b8613c', '#b58b5a', '#3f6f9a'][kind], kind === 1 ? 'veneer' : 'ceramic'], [O2, ['#b8613c', '#7a5634', '#e0a526'][kind], kind === 1 ? 'veneer' : 'ceramic']])); }
  function range() { if (cache.range) return cache.range; var B = new Prim(), S = new Prim(), G = new Prim(), K = new Prim(), C = new Prim(), F = new Prim();
    bx(B, 0, 0.1, 0, 0.8, 0.8, 0.9, 0.01); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { tube(S, [e[0] * 0.35, 0, e[1] * 0.4], [e[0] * 0.35, 0.1, e[1] * 0.4], 0.02, 6, true); });
    bx(S, 0.405, 0.18, 0, 0.012, 0.5, 0.8, 0.004); tube(S, [0.44, 0.62, -0.3], [0.44, 0.62, 0.3], 0.012, 8, true); [-1, 1].forEach(function (e) { tube(S, [0.41, 0.62, e * 0.28], [0.44, 0.62, e * 0.28], 0.008, 6, false); });   // the oven door, its handle
    for (var q = 0; q < 6; q++) { var x = (q % 2 ? -0.17 : 0.17), z = (Math.floor(q / 2) - 1) * 0.28; put(C, L([[0, 0.0], [0.05, 0.0], [0.045, 0.02], [0, 0.025]], 12), x, 0.9, z);   // the burners
      for (var g = 0; g < 4; g++) { var a = g * Math.PI / 2 + Math.PI / 4; cube(G, x + Math.cos(a) * 0.03 - 0.006, 0.915, z + Math.sin(a) * 0.03 - 0.006, x + Math.cos(a) * 0.12 + 0.006, 0.93, z + Math.sin(a) * 0.12 + 0.006); } }
    for (q = 0; q < 6; q++) put(K, alongX(L([[0, 0], [0.02, 0], [0.018, 0.025], [0, 0.03]], 10)), 0.405, 0.8, -0.34 + q * 0.136);   // the knobs
    bx(F, -0.1, 2.0, 0, 1.15, 0.45, 0.94, 0.006);                                      // the extraction canopy over it
    bx(K, -0.1, 1.995, 0, 1.0, 0.006, 0.84, 0.002);                                    // its grease filters
    return (cache.range = M([[B, '#c3c7cb', 'steel'], [S, '#d3d6d9', 'steel'], [G, '#1b1c1e', 'metal'], [K, '#1d1f22', 'plastic'], [C, '#2a2b2d', 'metal'], [F, '#b9bdc1', 'steel']])); }
  function steelTable(w, d) { var k = ['st', w, d].join('_'); if (cache[k]) return cache[k]; var T = new Prim(), F = new Prim();
    bx(T, 0, 0.86, 0, d, 0.04, w, 0.006); bx(T, 0, 0.2, 0, d - 0.08, 0.02, w - 0.08, 0.004);   // top, undershelf
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { tube(F, [e[0] * (d / 2 - 0.05), 0, e[1] * (w / 2 - 0.05)], [e[0] * (d / 2 - 0.05), 0.86, e[1] * (w / 2 - 0.05)], 0.02, 8, true); });
    var mo = (cache[k] = M([[T, '#c9cdd1', 'steel'], [F, '#b3b8bc', 'steel']])); mo.open = 1; return mo; }
  function fridge() { if (cache.fridge) return cache.fridge; var B = new Prim(), H = new Prim(), D = new Prim();
    bx(B, 0, 0.08, 0, 0.8, 1.95, 0.7, 0.01); bx(B, 0.401, 1.75, 0, 0.004, 0.003, 0.66, 0.001);
    tube(H, [0.44, 0.9, 0.26], [0.44, 1.6, 0.26], 0.012, 8, true); [0.95, 1.55].forEach(function (y) { tube(H, [0.4, y, 0.26], [0.44, y, 0.26], 0.008, 6, false); });
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { tube(H, [e[0] * 0.33, 0, e[1] * 0.28], [e[0] * 0.33, 0.08, e[1] * 0.28], 0.02, 6, true); });
    bx(D, 0.402, 1.86, -0.15, 0.004, 0.04, 0.1, 0.002);
    return (cache.fridge = M([[B, '#c3c7cb', 'steel'], [H, '#d6d9dc', 'steel'], [D, '#4dbfff', 'paint', 'glow']])); }
  function chairDolly() { if (cache.dolly) return cache.dolly; var F = new Prim(); bx(F, 0, 0.06, 0, 0.5, 0.03, 0.5, 0.006);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { put(F, L([[0, -0.03], [0.03, 0], [0, 0.03]], 8), e[0] * 0.21, 0.03, e[1] * 0.21); }); return (cache.dolly = M([[F, '#2a2d31', 'metal']])); }
  function wallBars(n) { var k = 'wbar' + n; if (cache[k]) return cache[k]; var U = new Prim(), R = new Prim(), w = 0.9;
    for (var i = 0; i <= n; i++) bx(U, 0.04, 0, -n * w / 2 + i * w, 0.08, 2.6, 0.05, 0.01);
    for (i = 0; i < n; i++) for (var y = 0.15; y < 2.55; y += 0.15) tube(R, [0.04, y, -n * w / 2 + i * w + 0.025], [0.04, y, -n * w / 2 + (i + 1) * w - 0.025], 0.017, 6, false);
    return (cache[k] = M([[U, '#b58b5a', 'veneer'], [R, '#d7b98d', 'veneer']])); }
  function imac() { if (cache.imac) return cache.imac; var B = new Prim(), Ch = new Prim(), Sc = new Prim(), St = new Prim();   // a 24-inch all-in-one: the screen faces +x
    bx(B, 0, 0.2, 0, 0.012, 0.36, 0.547, 0.003); bx(Ch, 0, 0.1, 0, 0.0121, 0.105, 0.547, 0.003);   // the display, its coloured chin
    Sc.quad([0.0062, 0.215, -0.262], [0.0062, 0.215, 0.262], [0.0062, 0.545, 0.262], [0.0062, 0.545, -0.262], [1, 0, 0]);
    bx(St, -0.01, 0, 0, 0.15, 0.006, 0.13, 0.003);   // the foot, and the bent stand rising back to the display
    var sl = remap(rbox(0.007, 0.27, 0.12, 0.002, 1), function (v) { var c = Math.cos(-0.18), s = Math.sin(-0.18); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; }); put(St, sl, -0.04, 0.006, 0);
    return (cache.imac = M([[B, '#d6d9dd', 'plastic'], [Ch, '#9fb8cc', 'plastic', 'chin'], [Sc, '#1a2433', 'paint', 'screen'], [St, '#c9ccd0', 'steel']])); }
  function gasTap() { if (cache.gas) return cache.gas; var S = new Prim(), Y = new Prim();   // a bench gas tap: its turret, the nozzle, a yellow lever
    put(S, L([[0, 0], [0.03, 0], [0.03, 0.006], [0.014, 0.012], [0.012, 0.11], [0.016, 0.12], [0, 0.125]], 12), 0, 0, 0);
    tube(S, [0, 0.09, 0], [0.07, 0.09, 0], 0.008, 8, true); put(S, alongX(L([[0, 0], [0.007, 0], [0.006, 0.03], [0, 0.03]], 8)), 0.07, 0.09, 0);
    bx(Y, 0, 0.12, 0, 0.012, 0.012, 0.07, 0.004);
    return (cache.gas = M([[S, '#c9ccd0', 'steel'], [Y, '#e3b51c', 'plastic']])); }
  function changingBench(Ln) { var k = 'cb' + Ln.toFixed(2); if (cache[k]) return cache[k]; var Sl = new Prim(), F = new Prim(), Bd = new Prim(), H = new Prim(), n = Math.max(2, Math.round(Ln / 0.9));
    for (var q = 0; q < 4; q++) bx(Sl, 0.13 - q * 0.085, 0.43, 0, 0.07, 0.025, Ln, 0.006);                     // the seat's timber slats
    for (q = 0; q <= n; q++) { var z = -Ln / 2 + 0.08 + q * (Ln - 0.16) / n;                                    // steel frames, wall-fixed
      cube(F, -0.21, 0.0, z - 0.02, -0.17, 1.75, z + 0.02); cube(F, -0.19, 0.4, z - 0.015, 0.16, 0.43, z + 0.015); cube(F, 0.13, 0.0, z - 0.015, 0.16, 0.43, z + 0.015); }
    bx(Bd, -0.205, 1.2, 0, 0.018, 0.14, Ln, 0.004);                                                              // the hook rail
    for (var hz = -Ln / 2 + 0.15; hz < Ln / 2 - 0.1; hz += 0.3) { tube(H, [-0.195, 1.27, hz], [-0.12, 1.3, hz], 0.007, 6, false); put(H, L([[0, -0.012], [0.012, 0], [0, 0.012]], 6), -0.12, 1.3, hz); }   // coat hooks
    bx(Bd, -0.1, 1.72, 0, 0.24, 0.018, Ln, 0.004);                                                               // the shelf over them
    var mo = (cache[k] = M([[Sl, '#c99a5b', 'veneer'], [F, '#8c9399', 'paint'], [Bd, '#c99a5b', 'veneer'], [H, '#c9ccd0', 'steel']])); mo.open = 1; return mo; }
  function digiPiano() { if (cache.dpiano) return cache.dpiano; var B = new Prim(), Wk = new Prim(), Bk = new Prim(), D = new Prim();   // a digital piano on its own stand (you sit on +x)
    [-1, 1].forEach(function (e) { bx(B, -0.02, 0, e * 0.66, 0.34, 0.72, 0.04, 0.008); });                 // the side panels
    bx(B, -0.15, 0.2, 0, 0.02, 0.5, 1.28, 0.004); bx(B, 0.0, 0.07, 0, 0.26, 0.04, 1.28, 0.004);              // the back panel, the pedal board
    bx(B, -0.01, 0.72, 0, 0.36, 0.1, 1.36, 0.012);                                                            // the key bed
    bx(Wk, 0.09, 0.8, 0, 0.15, 0.022, 1.24, 0.002);
    for (var k = 0; k < 52; k++) { var o = k % 7; if (o === 2 || o === 6) continue; var z = -0.61 + k * (1.22 / 52) + 0.012; cube(Bk, 0.06, 0.822, z - 0.0055, 0.15, 0.836, z + 0.0055); }
    bx(B, -0.1, 0.82, 0, 0.14, 0.03, 1.36, 0.008); bx(D, -0.05, 0.851, -0.3, 0.04, 0.002, 0.12, 0.001);      // the control strip and its little screen
    [-0.05, 0, 0.05].forEach(function (z) { cube(Bk, 0.06, 0.11, z - 0.012, 0.14, 0.125, z + 0.012); });   // three pedals
    return (cache.dpiano = M([[B, '#20160f', 'veneer'], [Wk, '#f4f2ec', 'plastic'], [Bk, '#111214', 'gloss'], [D, '#4dbfff', 'paint', 'glow']])); }
  function musicStand() { if (cache.mstand) return cache.mstand; var S = new Prim();
    for (var q = 0; q < 3; q++) { var a = q * 2.094 + 0.5; tube(S, [0, 0.14, 0], [Math.cos(a) * 0.26, 0.0, Math.sin(a) * 0.26], 0.006, 5, true); }
    tube(S, [0, 0.1, 0], [0, 1.08, 0], 0.009, 6, true);
    var desk = remap(rbox(0.012, 0.3, 0.5, 0.003, 1), function (v) { var c = Math.cos(0.35), s2 = Math.sin(0.35); return [v[0] * c - v[1] * s2, v[0] * s2 + v[1] * c, v[2]]; }); put(S, desk, 0.03, 1.02, 0);
    bx(S, 0.07, 1.04, 0, 0.05, 0.012, 0.5, 0.003);   // its lip
    return (cache.mstand = M([[S, '#1d1f22', 'metal']])); }
  function amp() { if (cache.amp) return cache.amp; var B = new Prim(), G = new Prim(), K = new Prim();
    bx(B, 0, 0, 0, 0.26, 0.45, 0.48, 0.02); bx(G, 0.13, 0.05, 0, 0.004, 0.3, 0.42, 0.002);
    for (var k = 0; k < 6; k++) put(K, alongX(L([[0, 0], [0.012, 0], [0.012, 0.012], [0, 0.014]], 8)), 0.13, 0.4, -0.15 + k * 0.06);
    return (cache.amp = M([[B, '#1b1b1c', 'fabric'], [G, '#3a3a3a', 'fabric'], [K, '#c9a442', 'steel']])); }
  function guitarM() { if (cache.gtr) return cache.gtr; var Bd = new Prim(), N = new Prim(), St = new Prim(), H = new Prim();   // an electric guitar on its stand (its face +x)
    put(Bd, alongX(L([[0, -0.022], [0.16, -0.022], [0.168, 0], [0.16, 0.022], [0, 0.022]], 20)), 0, 0.33, 0.0);
    put(Bd, alongX(L([[0, -0.022], [0.12, -0.022], [0.128, 0], [0.12, 0.022], [0, 0.022]], 18)), 0, 0.52, 0.02);
    bx(N, 0, 0.58, 0, 0.026, 0.52, 0.052, 0.006); bx(N, 0, 1.1, 0, 0.018, 0.17, 0.085, 0.008);            // the neck, the headstock
    bx(H, 0.024, 0.28, 0, 0.004, 0.06, 0.07, 0.001); bx(H, 0.024, 0.44, 0, 0.004, 0.025, 0.08, 0.001);    // the bridge and a pickup
    for (var k = 0; k < 6; k++) cube(H, 0.016, 0.3, -0.012 + k * 0.005 - 0.0006, 0.0175, 1.1, -0.012 + k * 0.005 + 0.0006);   // the strings
    tube(St, [-0.12, 0, -0.18], [-0.02, 0.6, 0], 0.008, 5, true); tube(St, [-0.12, 0, 0.18], [-0.02, 0.6, 0], 0.008, 5, true); tube(St, [0.12, 0, 0], [0.02, 0.2, 0], 0.008, 5, true);
    tube(St, [0.03, 0.16, -0.12], [0.03, 0.16, 0.12], 0.012, 6, true);   // the stand's cradle
    return (cache.gtr = M([[Bd, '#b4232a', 'gloss', 'body'], [N, '#5b3a22', 'veneer'], [H, '#c9ccd0', 'steel'], [St, '#1d1f22', 'metal']])); }
  function fumeCupboard() { if (cache.fume) return cache.fume; var B = new Prim(), I = new Prim(), G = new Prim(), D = new Prim(), K = new Prim();   // a laboratory fume cupboard (its open front +x)
    bx(B, 0, 0, 0, 0.8, 0.88, 1.24, 0.008);                                                          // the base cabinet
    bx(I, 0.0, 0.88, 0, 0.78, 0.04, 1.2, 0.004);                                                     // its dark work surface
    [-1, 1].forEach(function (e) { bx(B, 0, 0.92, e * 0.6, 0.8, 1.4, 0.04, 0.006); });               // the side panels
    bx(B, -0.38, 0.92, 0, 0.04, 1.4, 1.2, 0.004); bx(B, 0, 2.32, 0, 0.8, 0.18, 1.24, 0.01);           // the back baffle, the top box
    bx(G, 0.37, 1.28, 0, 0.012, 0.62, 1.12, 0.004); bx(B, 0.37, 1.86, 0, 0.03, 0.05, 1.16, 0.008);    // the raised glass sash and its handle rail
    bx(B, 0.38, 0.92, 0, 0.05, 0.03, 1.12, 0.01);                                                    // the aerofoil sill
    bx(K, 0.405, 2.36, -0.4, 0.004, 0.08, 0.2, 0.002); bx(D, 0.406, 2.38, -0.42, 0.002, 0.03, 0.08, 0.001);   // the airflow monitor
    tube(B, [-0.15, 2.5, 0], [-0.15, 3.6, 0], 0.11, 14, false);                                     // the extract duct
    return (cache.fume = M([[B, '#e8e8e4', 'paint'], [I, '#2f3337', 'tile'], [G, '#203040', 'glass'], [K, '#1d1f22', 'plastic'], [D, '#39ff6a', 'paint', 'glow']])); }
  function labware(seed) { var k = 'lw' + seed; if (cache[k]) return cache[k]; var Gl = new Prim(), Br = new Prim(), W = new Prim(), rn = rnd(seed + 3);
    for (var q = 0; q < 6; q++) { var x = (rn() - 0.5) * 0.3, z = (rn() - 0.5) * 0.9, t = Math.floor(rn() * 4);
      if (t === 0) put(Gl, L([[0, 0], [0.04, 0], [0.04, 0.1], [0.045, 0.105], [0.04, 0.11], [0.036, 0.1], [0.036, 0.004]], 12), x, 0, z);   // a beaker
      else if (t === 1) put(Gl, L([[0, 0], [0.06, 0], [0.062, 0.01], [0.02, 0.12], [0.018, 0.18], [0.02, 0.185], [0.015, 0.185]], 12), x, 0, z);   // a conical flask
      else if (t === 2) put(Br, L([[0, 0], [0.035, 0], [0.036, 0.12], [0.02, 0.15], [0.014, 0.16], [0.014, 0.18], [0, 0.18]], 10), x, 0, z);   // a reagent bottle
      else { bx(W, x, 0, z, 0.12, 0.015, 0.2, 0.003); for (var tt = 0; tt < 4; tt++) put(Gl, L([[0, 0], [0.008, 0], [0.008, 0.14], [0, 0.14]], 6), x, 0.012, z - 0.06 + tt * 0.04); }   // a rack of test tubes
    }
    return (cache[k] = M([[Gl, '#d6e7ec', 'ceramic'], [Br, '#6b3a16', 'ceramic'], [W, '#e8e8e4', 'plastic']])); }
  function labSink() { if (cache.lsink) return cache.lsink; var S = new Prim(), I = new Prim(), T = new Prim(), hs = 0.14, dp = 0.13;   // a bench sink: its bowl let into the top, a tall swan-neck tap (the bench's middle is +x)
    [[0, hs + 0.01, 2 * hs + 0.04, 0.02], [0, -hs - 0.01, 2 * hs + 0.04, 0.02], [hs + 0.01, 0, 0.02, 2 * hs], [-hs - 0.01, 0, 0.02, 2 * hs]].forEach(function (q) { bx(S, q[0], -0.001, q[1], q[2], 0.004, q[3], 0.001); });
    var a = -hs, b = hs, y0 = -dp;
    I.quad([a, y0, a], [b, y0, a], [b, y0, b], [a, y0, b], [0, 1, 0]); I.quad([a, y0, a], [a, 0, a], [a, 0, b], [a, y0, b], [1, 0, 0]); I.quad([b, y0, a], [b, y0, b], [b, 0, b], [b, 0, a], [-1, 0, 0]);
    I.quad([a, y0, a], [b, y0, a], [b, 0, a], [a, 0, a], [0, 0, 1]); I.quad([a, y0, b], [a, 0, b], [b, 0, b], [b, y0, b], [0, 0, -1]);
    put(T, L([[0, 0], [0.02, 0], [0.022, 0.002], [0, 0.002]], 10), 0, y0, 0);
    tube(T, [0.2, 0, 0], [0.2, 0.32, 0], 0.014, 8, true);   // the tap's pillar, then its swan neck over the bowl
    var arc = []; for (var q = 0; q <= 6; q++) { var t = q / 6 * Math.PI; arc.push([0.2 - (1 - Math.cos(t)) * 0.1, 0.32 + Math.sin(t) * 0.07, 0]); }
    for (q = 0; q < 6; q++) tube(T, arc[q], arc[q + 1], 0.009, 6, false);
    [-1, 1].forEach(function (e) { tube(T, [0.2, 0.26, 0], [0.2, 0.26, e * 0.07], 0.006, 6, true); bx(T, 0.2, 0.25, e * 0.08, 0.03, 0.02, 0.012, 0.004); });   // the lever handles
    return (cache.lsink = M([[S, '#1f2326', 'tile'], [I, '#26292c', 'tile'], [T, '#d6d9dc', 'steel']])); }
  // ---- (v269) the small things of a working school, reused everywhere: paperwork, bins ----
  function deskClutter(seed, sm) { var k = 'dc' + seed + (sm ? 's' : ''); if (cache[k]) return cache[k]; var Pp = new Prim(), Tr = new Prim(), B1 = new Prim(), B2 = new Prim(), Mg = new Prim(), Pn = new Prim(), rn = rnd(seed + 17);   // (v303 sm: a smaller lot - one pile of papers, the mug, the pens - for a desk with little room)
    var nSt = sm ? 1 : 1 + Math.floor(rn() * 3);   // stacks of A4, each sheet a little askew; a two-tier letter tray; ring binders; a mug; a pot of pens
    for (var q = 0; q < nSt; q++) { var h = 0.01 + rn() * 0.04, x = -0.05 + rn() * 0.12, z = sm ? -0.04 : -0.18 + q * 0.24; if (sm) x = Math.min(x, 0.0); put(Pp, rbox(0.21, h, 0.297, 0.001, 1), x, 0, z, (rn() - 0.5) * 0.4);
      if (rn() < 0.6) put(Pp, rbox(0.21, 0.002, 0.297, 0.0005, 1), x + 0.02, h, z + 0.01, (rn() - 0.5) * 0.9); }
    if (rn() < 0.7 && !sm) { bx(Tr, -0.1, 0, 0.28, 0.33, 0.012, 0.25, 0.004); bx(Tr, -0.1, 0.07, 0.28, 0.33, 0.012, 0.25, 0.004); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { cube(Tr, -0.1 + e[0] * 0.155 - 0.004, 0, 0.28 + e[1] * 0.115 - 0.004, -0.1 + e[0] * 0.155 + 0.004, 0.08, 0.28 + e[1] * 0.115 + 0.004); });
      put(Pp, rbox(0.21, 0.015, 0.297, 0.001, 1), -0.1, 0.012, 0.28, Math.PI / 2); }
    var nb = sm ? 0 : Math.floor(rn() * 4); for (q = 0; q < nb; q++) cube(q % 2 ? B1 : B2, -0.2, 0, -0.42 + q * 0.055, 0.08, 0.31, -0.37 + q * 0.055);   // binders standing on end
    var mz = sm ? 0.19 : 0.33, pz0 = sm ? -0.24 : -0.32;
    put(Mg, L([[0, 0], [0.04, 0], [0.042, 0.095], [0.038, 0.095], [0.036, 0.008], [0, 0.008]], 14), 0.12, 0, mz);   // a mug and its handle
    var hdl = []; for (q = 0; q <= 6; q++) { var tt = -Math.PI / 2 + q / 6 * Math.PI; hdl.push([0.12 + 0.042 + Math.cos(tt) * 0.026, 0.05 + Math.sin(tt) * 0.026, mz]); }
    for (q = 0; q < 6; q++) tube(Mg, hdl[q], hdl[q + 1], 0.005, 5, false);
    put(Tr, L([[0, 0], [0.035, 0], [0.035, 0.1], [0.031, 0.1], [0.031, 0.006], [0, 0.006]], 12), 0.13, 0, pz0);   // the pen pot
    [[0.01, 0.0, '#c0262d'], [-0.008, 0.01, '#2f6fb3'], [0.0, -0.012, '#1d1f22']].forEach(function (pq, i) { tube(Pn, [0.13 + pq[0], 0.02, pz0 + pq[1]], [0.13 + pq[0] * 2.5, 0.16, pz0 + pq[1] * 2.5], 0.004, 5, true); });
    var cs = ['#2f6fb3', '#c0262d', '#2f7a3d', '#d9a441'], ci2 = Math.floor(rn() * 4);
    return (cache[k] = M([[Pp, '#f4f3ef', 'paint'], [Tr, '#2a2d31', 'plastic'], [B1, cs[ci2], 'plastic'], [B2, cs[(ci2 + 2) % 4], 'plastic'], [Mg, ['#f2efe6', '#c0262d', '#2f5d9a'][seed % 3], 'ceramic'], [Pn, '#3a4f8a', 'plastic']])); }
  function wasteBin() { if (cache.wbin) return cache.wbin; var B = new Prim();
    put(B, L([[0, 0], [0.12, 0], [0.122, 0.006], [0.145, 0.33], [0.14, 0.335], [0.137, 0.33], [0.115, 0.012], [0, 0.012]], 18), 0, 0, 0);
    return (cache.wbin = M([[B, '#2a2d31', 'plastic']])); }
  function recycleBins() { if (cache.rbins) return cache.rbins; var Bk = new Prim(), Bl = new Prim(), Yl = new Prim(), Ld = new Prim(), Sl = new Prim();   // a recycling point: general waste, paper, cans and plastic (front +x)
    [[-0.34, Bk], [0, Bl], [0.34, Yl]].forEach(function (q) { bx(q[1], 0, 0, q[0], 0.4, 0.78, 0.32, 0.025); bx(Ld, 0, 0.78, q[0], 0.42, 0.05, 0.34, 0.02); bx(Sl, 0.21, 0.66, q[0], 0.004, 0.05, 0.18, 0.002); });
    return (cache.rbins = M([[Bk, '#2a2d31', 'plastic'], [Bl, '#2f6fb3', 'plastic'], [Yl, '#e3b51c', 'plastic'], [Ld, '#3a3d42', 'plastic'], [Sl, '#0d0e0f', 'plastic']])); }
  function execDesk(w, d) { var k = ['xd', w, d].join('_'); if (cache[k]) return cache[k]; var T = new Prim(), Pn = new Prim(), Ped = new Prim(), H = new Prim(), G = new Prim(), h = 0.74;   // an executive desk: the visitor's side +x, the sitter's -x
    bx(T, 0, h - 0.04, 0, d, 0.04, w, 0.006);                                                        // a 40 mm walnut top
    [-1, 1].forEach(function (e) { bx(Pn, -0.01, 0, e * (w / 2 - 0.025), d - 0.06, h - 0.04, 0.05, 0.004); });   // panel ends
    bx(Pn, d / 2 - 0.12, 0.12, 0, 0.025, h - 0.16, w - 0.1, 0.003);                                   // the modesty panel on the visitor's side
    bx(Ped, -0.05, 0.02, w / 2 - 0.27, d - 0.2, h - 0.06, 0.42, 0.004);                              // the drawer pedestal, opening to the sitter
    [0.2, 0.42].forEach(function (y) { cube(G, -d / 2 + 0.049, y, w / 2 - 0.47, -d / 2 + 0.051, y + 0.004, w / 2 - 0.07); });   // its drawer lines
    [0.13, 0.33, 0.56].forEach(function (y) { tube(H, [-d / 2 + 0.03, y, w / 2 - 0.33], [-d / 2 + 0.03, y, w / 2 - 0.21], 0.006, 6, true); });   // the handles
    put(G, L([[0, h + 0.0005], [0.03, h + 0.0005], [0.03, h + 0.001], [0, h + 0.001]], 12), -0.25, 0, -w / 2 + 0.2);   // the cable grommet
    var mo = (cache[k] = M([[T, '#5a3b26', 'veneer'], [Pn, '#4d321f', 'veneer'], [Ped, '#4d321f', 'veneer'], [H, '#c9ccd0', 'steel'], [G, '#1d1f22', 'plastic']])); mo.open = 1; return mo; }
  function deskPhone() { if (cache.phone) return cache.phone; var B = new Prim(), K = new Prim(), S = new Prim();   // a desk phone (its keypad toward +x... the user on -x)
    var base = remap(rbox(0.19, 0.05, 0.21, 0.01, 1), function (v) { var c = Math.cos(0.2), s2 = Math.sin(0.2); return [v[0] * c - v[1] * s2, v[0] * s2 + v[1] * c, v[2]]; }); put(B, base, 0, 0.01, 0);
    bx(B, 0.02, 0.06, 0.06, 0.05, 0.03, 0.2, 0.012); for (var r = 0; r < 4; r++) for (var c2 = 0; c2 < 3; c2++) cube(K, -0.06 + r * 0.025, 0.05 + r * 0.004, -0.06 + c2 * 0.025, -0.045 + r * 0.025, 0.056 + r * 0.004, -0.045 + c2 * 0.025);
    bx(S, -0.03, 0.052, 0.04, 0.05, 0.004, 0.07, 0.002);
    return (cache.phone = M([[B, '#1d1f22', 'plastic'], [K, '#6a6f75', 'plastic'], [S, '#4dbfff', 'paint', 'glow']])); }
  // ---- (v270) the technicians' rooms: computers in pieces, waiting their turn ----
  function pcTower(open, k) { k = k || 0; var key = 'pct' + (open ? 1 : 0) + '_' + (k % 3); if (cache[key]) return cache[key];   // a desktop tower: its front +x, its open side +z
    var B = new Prim(), G = new Prim(), R = new Prim(), Cf = new Prim(), Gp = new Prim(), Ps = new Prim(), Ld = new Prim(), Cb = new Prim(), Fn = new Prim();
    var D = 0.44, H = 0.43, W = 0.2;
    bx(B, 0, 0, -W / 2 + 0.005, D, H, 0.01, 0.003); bx(B, 0, H - 0.01, 0, D, 0.01, W, 0.003); bx(B, 0, 0, 0, D, 0.012, W, 0.003);
    bx(B, -D / 2 + 0.005, 0.01, 0, 0.01, H - 0.02, W - 0.01, 0.002); bx(B, D / 2 - 0.008, 0, 0, 0.016, H, W, 0.004);   // the back, the front bezel
    [-0.06, 0.06].forEach(function (z) { bx(B, -0.06, -0.004, z, 0.05, 0.006, 0.025, 0.002); bx(B, 0.16, -0.004, z, 0.05, 0.006, 0.025, 0.002); });   // the feet
    for (var i = 0; i < 3; i++) cube(Cb, D / 2 + 0.0005, 0.3 + i * 0.03, -0.08, D / 2 + 0.002, 0.302 + i * 0.03, 0.08);   // the bezel's vent lines
    cube(Ld, D / 2 + 0.0005, 0.37, 0.05, D / 2 + 0.002, 0.38, 0.06);
    if (!open) bx(B, 0, 0, W / 2 - 0.005, D, H, 0.01, 0.003);
    else {
      bx(G, -0.02, 0.1, -W / 2 + 0.014, 0.3, 0.29, 0.004, 0.001);                                                   // the motherboard on the far side
      for (var r = 0; r < 4; r++) bx(R, 0.06 + r * 0.013, 0.25, -W / 2 + 0.03, 0.004, 0.12, 0.03, 0.001);         // memory sticks
      bx(Cf, -0.04, 0.26, -W / 2 + 0.05, 0.09, 0.09, 0.06, 0.006); for (var f = 0; f < 5; f++) cube(Fn, -0.084, 0.27 + f * 0.016, -W / 2 + 0.081, 0.004, 0.276 + f * 0.016, -W / 2 + 0.083);   // the cooler, its fins
      if (k % 3 !== 2) bx(Gp, -0.02, 0.15, -W / 2 + 0.05, 0.27, 0.035, 0.07, 0.003);                               // a graphics card (missing from one)
      bx(Ps, -0.13, 0.012, 0, 0.15, 0.09, W - 0.03, 0.003);                                                        // the power supply
      tube(Cb, [-0.06, 0.1, 0.0], [0.02, 0.2, -0.04], 0.006, 6, true); tube(Cb, [-0.08, 0.1, 0.03], [0.1, 0.17, -0.05], 0.005, 6, true);   // cables
      if (k % 3 === 1) bx(B, -0.02, 0, W / 2 + 0.12, D, 0.008, H, 0.003);                                          // its side panel off, lying beside it
    }
    return (cache[key] = M([[B, ['#1f2226', '#d9dadc', '#2a2d33'][k % 3], 'plastic'], [G, '#1d5e36', 'paint'], [R, '#24262a', 'plastic'], [Cf, '#aab0b6', 'steel'], [Fn, '#7d848b', 'steel'], [Gp, '#3a3d42', 'plastic'], [Ps, '#55595e', 'steel'], [Cb, '#30343a', 'plastic'], [Ld, open ? '#ff4040' : '#3cff7a', 'paint', 'glow']])); }
  function laptop(state) { var key = 'lap' + state; if (cache[key]) return cache[key];   // a laptop: its hinge on -x, the user on +x; state 0 working, 1 cracked, 2 closed
    var B = new Prim(), K = new Prim(), Ld = new Prim(), Sc = new Prim(), Cr = new Prim();
    bx(B, 0, 0, 0, 0.24, 0.018, 0.33, 0.006); cube(K, -0.1, 0.0185, -0.14, 0.02, 0.019, 0.14); cube(K, 0.04, 0.0185, -0.04, 0.1, 0.019, 0.04);
    if (state === 2) bx(B, 0, 0.018, 0, 0.24, 0.006, 0.33, 0.004);
    else { var tilt = 0.32, lid = remap(rbox(0.008, 0.22, 0.33, 0.003, 1), function (v) { var c = Math.cos(tilt), s2 = Math.sin(tilt); return [v[0] * c - v[1] * s2 - 0.12, v[0] * s2 + v[1] * c + 0.018, v[2]]; }); put(Ld, lid, 0, 0, 0);
      var sc = remap(rbox(0.002, 0.18, 0.29, 0.001, 1), function (v) { var c = Math.cos(tilt), s2 = Math.sin(tilt), x = v[0] + 0.006, y = v[1] + 0.02; return [x * c - y * s2 - 0.12, x * s2 + y * c + 0.018, v[2]]; }); put(Sc, sc, 0, 0, 0);
      if (state === 1) [[0.06, 0.03, 0.2, -0.1], [0.1, -0.04, 0.05, 0.12], [0.13, 0.0, 0.17, 0.08], [0.08, -0.02, 0.03, -0.13]].forEach(function (q) {   // the cracks across a broken screen
        var len = Math.hypot(q[2] - q[0], q[3] - q[1]), a = Math.atan2(q[3] - q[1], q[2] - q[0]), mx = (q[0] + q[2]) / 2, mz = (q[1] + q[3]) / 2;
        var crk = remap(rbox(0.003, len, 0.003, 0.0005, 1), function (v) { var ca = Math.cos(a), sa = Math.sin(a), y = v[1] - len / 2, z = v[2]; var yy = y * ca - z * sa + mx, zz = y * sa + z * ca + mz;
          var c = Math.cos(tilt), s2 = Math.sin(tilt), x = v[0] + 0.0085; return [x * c - yy * s2 - 0.12, x * s2 + yy * c + 0.018, zz]; }); put(Cr, crk, 0, 0, 0); }); }
    return (cache[key] = M([[B, '#9aa1a8', 'steel'], [K, '#1e2124', 'plastic'], [Ld, '#8e959c', 'steel'], [Sc, state === 0 ? '#2f7fd8' : '#101215', 'gloss', state === 0 ? 'glow' : undefined], [Cr, '#cfd6dc', 'gloss']])); }
  function flatMon(broken) { var key = 'fmon' + (broken ? 1 : 0); if (cache[key]) return cache[key];   // a flat monitor on its stand: its screen faces +x
    var B = new Prim(), Sc = new Prim(), Cr = new Prim();
    bx(B, 0, 0, 0, 0.18, 0.012, 0.22, 0.004); bx(B, -0.04, 0.01, 0, 0.03, 0.2, 0.05, 0.005); bx(B, -0.02, 0.12, 0, 0.035, 0.33, 0.54, 0.008);
    cube(Sc, -0.0015, 0.135, -0.255, 0.0, 0.435, 0.255);
    if (broken) [[0.18, -0.1, 0.43, 0.2], [0.3, 0.05, 0.16, 0.22], [0.25, -0.2, 0.4, -0.05]].forEach(function (q) { var y0 = q[0], z0 = q[1], y1 = q[2], z1 = q[3], len = Math.hypot(y1 - y0, z1 - z0), a = Math.atan2(z1 - z0, y1 - y0);
      put(Cr, remap(rbox(0.002, len, 0.003, 0.0005, 1), function (v) { var y = v[1] - len / 2, ca = Math.cos(a), sa = Math.sin(a); return [v[0] + 0.0005, y * ca - v[2] * sa + (y0 + y1) / 2, y * sa + v[2] * ca + (z0 + z1) / 2]; }), 0, 0, 0); });
    return (cache[key] = M([[B, '#1d1f22', 'plastic'], [Sc, '#0d0f12', 'gloss'], [Cr, '#c9d1d8', 'gloss']])); }
  function partsBox(k) { var key = 'pbox' + (k % 3); if (cache[key]) return cache[key];   // an open box of parts: cables, memory, a drive or two
    var B = new Prim(), Cb = [new Prim(), new Prim(), new Prim()], P = new Prim(), G = new Prim(), w = 0.42, d = 0.3, h = 0.2;
    bx(B, 0, 0, 0, w, 0.006, d, 0.001); bx(B, 0, 0, d / 2 - 0.003, w, h, 0.006, 0.001); bx(B, 0, 0, -d / 2 + 0.003, w, h, 0.006, 0.001); bx(B, w / 2 - 0.003, 0, 0, 0.006, h, d, 0.001); bx(B, -w / 2 + 0.003, 0, 0, 0.006, h, d, 0.001);
    put(B, remap(rbox(w, 0.004, 0.14, 0.001, 1), function (v) { var a = 1.1, y = v[1], z = v[2] + 0.07; return [v[0], y * Math.cos(a) + z * Math.sin(a) + h, -y * Math.sin(a) + z * Math.cos(a) + d / 2]; }), 0, 0, 0);   // a flap open
    for (var i = 0; i < 6; i++) { var a0 = i * 1.1 + k, r0 = 0.05 + (i % 3) * 0.02; tube(Cb[i % 3], [Math.cos(a0) * r0, 0.08 + i * 0.012, Math.sin(a0) * r0 * 0.7], [Math.cos(a0 + 2) * r0 * 1.3, 0.21 + (i % 2) * 0.03, Math.sin(a0 + 2) * r0], 0.006, 6, true); }
    bx(P, -0.1, 0.1, -0.05, 0.1, 0.025, 0.07, 0.003); bx(P, 0.11, 0.12, 0.06, 0.1, 0.025, 0.07, 0.003);              // drives
    for (var j = 0; j < 3; j++) bx(G, 0.05 + j * 0.03, 0.15, -0.06, 0.004, 0.03, 0.13, 0.001);                        // memory sticks
    return (cache[key] = M([[B, '#b48a58', 'paint'], [Cb[0], '#1c1e21', 'plastic'], [Cb[1], '#2d6fd6', 'plastic'], [Cb[2], '#e8e8e8', 'plastic'], [P, '#8c9399', 'steel'], [G, '#1d5e36', 'paint']])); }
  function antiStatic() { if (cache.esd) return cache.esd; var B = new Prim(), S = new Prim();   // an anti-static mat on the bench, its wrist strap
    bx(B, 0, 0, 0, 0.6, 0.004, 0.9, 0.003); tube(S, [0.25, 0.005, -0.4], [0.18, 0.006, -0.2], 0.004, 6, true); bx(S, 0.17, 0.003, -0.18, 0.05, 0.012, 0.03, 0.004);
    return (cache.esd = M([[B, '#2f7fa6', 'plastic'], [S, '#24272b', 'plastic']])); }
  function screwKit() { if (cache.skit) return cache.skit; var H = new Prim(), S = new Prim(), C = new Prim();   // screwdrivers by the work, a small parts tray
    [[0, 0, 0.3], [0.04, 0.05, -0.2], [-0.03, 0.09, 0.6]].forEach(function (q) { var a = q[2], c = Math.cos(a), s2 = Math.sin(a);
      tube(H, [q[0], 0.012, q[1]], [q[0] + c * 0.09, 0.012, q[1] + s2 * 0.09], 0.011, 8, true); tube(S, [q[0] + c * 0.09, 0.012, q[1] + s2 * 0.09], [q[0] + c * 0.2, 0.012, q[1] + s2 * 0.2], 0.003, 6, true); });
    bx(C, -0.15, 0, 0.05, 0.12, 0.02, 0.08, 0.004);
    return (cache.skit = M([[H, '#d1342f', 'plastic'], [S, '#c3c7cb', 'steel'], [C, '#2b2e33', 'plastic']])); }
  function vending() { if (cache.vend) return cache.vend; var Bd = new Prim(), In = new Prim(), Sh = new Prim(), Lt = new Prim(), Pn = new Prim(), Kp = new Prim(), Ds = new Prim(), Hd = new Prim(), Hp = new Prim(), Gl = new Prim();
    var CANC = ['#e11d48', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#f97316'], CN = CANC.map(function () { return new Prim(); });   // a glass-front drinks machine (its front +x)
    var can = L([[0, 0], [0.027, 0], [0.032, 0.008], [0.032, 0.112], [0.026, 0.12], [0.026, 0.122], [0, 0.122]], 10), btl = L([[0, 0], [0.03, 0], [0.032, 0.01], [0.032, 0.13], [0.018, 0.17], [0.013, 0.2], [0.014, 0.215], [0, 0.215]], 10);
    bx(Bd, 0, 0, -0.46, 0.8, 1.86, 0.04, 0.008); bx(Bd, 0, 0, 0.34, 0.8, 1.86, 0.28, 0.012);              // the left side, the control column
    bx(Bd, 0, 1.55, -0.12, 0.8, 0.31, 0.64, 0.01); bx(Bd, 0, 0, -0.12, 0.8, 0.42, 0.64, 0.006);         // the head, the base
    bx(In, -0.27, 0.42, -0.12, 0.02, 1.13, 0.64, 0.002); [-0.44, 0.2].forEach(function (z) { bx(In, -0.02, 0.42, z + (z < 0 ? 0.004 : -0.004), 0.5, 1.13, 0.008, 0.001); });   // the cabinet's dark inside
    for (var r = 0; r < 5; r++) { var y = 0.46 + r * 0.22; cube(Sh, -0.26, y - 0.012, -0.435, 0.33, y, 0.195);   // the shelves - drinks two deep, the front row at the glass
      for (var k = 0; k < 5; k++) [0.24, 0.1].forEach(function (x, dd) { var z = -0.39 + k * 0.12, ci = (r * 2 + k) % 6; put(CN[ci], r === 4 ? btl : can, x, y, z); }); }
    cube(Lt, -0.25, 1.5, -0.43, 0.3, 1.52, 0.19);                                                       // the light along the top of the display
    cube(Gl, 0.395, 0.42, -0.44, 0.4, 0.44, 0.2); cube(Gl, 0.395, 1.53, -0.44, 0.4, 1.55, 0.2);           // the glass's frame
    cube(Gl, 0.395, 0.44, 0.175, 0.4, 1.53, 0.2); cube(Gl, 0.395, 0.44, -0.44, 0.4, 1.53, -0.415);
    bx(Hd, 0.401, 1.6, -0.03, 0.004, 0.2, 0.86, 0.004);                                                  // the lit header
    bx(Pn, 0.402, 0.62, 0.34, 0.004, 0.86, 0.22, 0.004);                                                 // the control panel
    bx(Ds, 0.405, 1.36, 0.34, 0.004, 0.08, 0.16, 0.002);                                                 // its display
    for (var kr = 0; kr < 4; kr++) for (var kc = 0; kc < 3; kc++) cube(Kp, 0.404, 1.06 + kr * 0.06, 0.29 + kc * 0.05, 0.412, 1.1 + kr * 0.06, 0.33 + kc * 0.05);   // the keypad
    bx(Kp, 0.405, 0.86, 0.34, 0.03, 0.1, 0.12, 0.008); cube(Ds, 0.42, 0.94, 0.37, 0.422, 0.95, 0.38);   // the card reader and its light
    cube(Kp, 0.403, 0.78, 0.32, 0.408, 0.8, 0.36);                                                       // the coin slot
    bx(Hp, 0.402, 0.1, -0.12, 0.004, 0.24, 0.56, 0.006); var flap = remap(rbox(0.01, 0.2, 0.52, 0.004, 1), function (v) { var c = Math.cos(-0.35), s2 = Math.sin(-0.35); return [v[0] * c - v[1] * s2, v[0] * s2 + v[1] * c, v[2]]; }); put(Hp, flap, 0.41, 0.11, -0.12);   // the delivery hopper and its flap
    bx(Pn, 0.395, 0, -0.03, 0.02, 0.07, 0.9, 0.004);                                                     // the kick plate
    var parts = [[Bd, '#c8102e', 'gloss', 'body'], [In, '#15181c', 'paint'], [Sh, '#9aa0a6', 'steel'], [Lt, '#eef6ff', 'paint', 'glow'], [Gl, '#c9ccd0', 'steel'], [Hd, '#ffffff', 'paint', 'head'],
      [Pn, '#1f2329', 'plastic'], [Kp, '#c9ccd0', 'steel'], [Ds, '#22d3ee', 'paint', 'glow'], [Hp, '#0b0d10', 'plastic']];
    CN.forEach(function (P, i) { parts.push([P, CANC[i], 'gloss']); });
    return (cache.vend = M(parts)); }
  // (v427) a racing shell, as rowing clubs have them: a long, slim hull whose plan narrows in a fine curve to a point at the bow and
  //  stern and whose sections are a full U, the deck flat over it with the cockpit run down its middle (the slides and the seats
  //  dark), the keel line and the fin under the stern; up: stored keel-up, as they sit on the racks. x along the boat, y up
  function shellPrims(len, beam, depth, up) { var N = 34, Mn = 12, H = new Prim(), Dk = new Prim(), Ck = new Prim(), Kl = new Prim();
    function T(v) { return up ? [v[0], -v[1], -v[2]] : v; }
    function wAt(t) { return beam / 2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.3)), 0.78); }
    function dAt(t) { return depth * (0.42 + 0.58 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.6)), 0.55)); }
    var R = [];
    for (var i = 0; i <= N; i++) { var t = -1 + 2 * i / N, x = t * len / 2, w = Math.max(0.003, wAt(t)), d = dAt(t), row = [];
      for (var j = 0; j <= Mn; j++) { var th = Math.PI * j / Mn, c = Math.cos(th), sn = Math.pow(Math.sin(th), 0.8), nz = c / w, ny = -Math.sin(th) / d, nl = Math.hypot(nz, ny) || 1;
        row.push({ p: [x, -d * sn, w * c], n: [0, ny / nl, nz / nl] }); }
      R.push({ x: x, w: w, d: d, row: row }); }
    for (i = 0; i < N; i++) for (var j2 = 0; j2 < Mn; j2++) { var a = R[i].row[j2], b = R[i].row[j2 + 1], c2 = R[i + 1].row[j2 + 1], dd = R[i + 1].row[j2];
      H.quad(T(a.p), T(b.p), T(c2.p), T(dd.p), T(a.n), T(b.n), T(c2.n), T(dd.n)); }
    var UP = T([0, 1, 0]);
    for (i = 0; i < N; i++) { var A = R[i], B2 = R[i + 1], y0 = 0.004;
      Dk.quad(T([A.x, y0, A.w]), T([B2.x, y0, B2.w]), T([B2.x, y0, -B2.w]), T([A.x, y0, -A.w]), UP);
      var tm = (A.x + B2.x) / len; if (Math.abs(tm) < 0.3) { var cw = Math.min(A.w, B2.w) * 0.62, y1 = 0.012;
        Ck.quad(T([A.x, y1, cw]), T([B2.x, y1, cw]), T([B2.x, y1, -cw]), T([A.x, y1, -cw]), UP); } }
    var DN = T([0, -1, 0]);
    for (i = 1; i < N - 1; i++) { var kA = R[i], kB = R[i + 1]; Kl.quad(T([kA.x, -kA.d - 0.004, 0.012]), T([kA.x, -kA.d - 0.004, -0.012]), T([kB.x, -kB.d - 0.004, -0.012]), T([kB.x, -kB.d - 0.004, 0.012]), DN); }
    var fx = -len * 0.36, fd = dAt(-0.72), FS = T([0, 0, 1]), FS2 = T([0, 0, -1]);   // (the fin, a small blade under the stern)
    Kl.quad(T([fx - 0.06, -fd, 0.002]), T([fx + 0.06, -fd, 0.002]), T([fx + 0.03, -fd - 0.12, 0.002]), T([fx - 0.04, -fd - 0.12, 0.002]), FS2);
    Kl.quad(T([fx - 0.04, -fd - 0.12, -0.002]), T([fx + 0.03, -fd - 0.12, -0.002]), T([fx + 0.06, -fd, -0.002]), T([fx - 0.06, -fd, -0.002]), FS);
    return { hull: H, deck: Dk, cockpit: Ck, keel: Kl }; }
  function rowShell(len, beam, depth, up) { var k = 'shell' + len.toFixed(1) + '_' + beam.toFixed(2) + '_' + depth.toFixed(2) + (up ? 'u' : ''); if (cache[k]) return cache[k];
    var S = shellPrims(len, beam, depth, up);
    return (cache[k] = M([[S.hull, '#f0efe9', 'paint', 'hull'], [S.deck, '#e6e1d4', 'paint', 'deck'], [S.cockpit, '#2c2d30', 'plastic'], [S.keel, '#2b2b2b', 'plastic']])); }
  // set a model down: each part in its colour (a role's colour from opts), with its material
  function place(FB, hex, MT, m, x, y, z, a, opts, s) { opts = opts || {}; s = s || 1;
    m.parts.forEach(function (pt) { if (!pt[0].p.length) return; var col = (pt[3] && opts[pt[3]]) || pt[1] || '#888888';
      FB.add(pt[0], BC.M4.trs(x, y, z, a || 0, s, s, s), typeof col === 'string' ? hex(col, pt[3] === 'glow' ? 0.9 : pt[3] === 'head' ? 0.55 : undefined) : col, MT[pt[2]] !== undefined ? MT[pt[2]] : MT.paint); }); }
  MD.rowShell = rowShell; MD.shellPrims = shellPrims;
  MD.put = put; MD.lathe = lathe; MD.blade = blade; MD.rot = rot; MD.place = place; MD.bx = bx;
  MD.plant = plant; MD.pot = pot; MD.rock = rock; MD.hobTop = hobTop; MD.ovenFront = ovenFront; MD.workbench = workbench; MD.pillarDrill = pillarDrill; MD.bandsaw = bandsaw;
  MD.pcTower = pcTower; MD.laptop = laptop; MD.flatMon = flatMon; MD.partsBox = partsBox; MD.antiStatic = antiStatic; MD.screwKit = screwKit;
  MD.centreLathe = lathe3; MD.sander = sander; MD.kitchenSink = kitchenSink; MD.toolBoard = toolBoard; MD.copier = copier; MD.frustum = frustum; MD.gymBench = gymBench; MD.vaultBox = vaultBox; MD.ballCage = ballCage; MD.cleanTrolley = cleanTrolley; MD.mopBucket = mopBucket; MD.kiln = kiln; MD.enlarger = enlarger; MD.rack = rack; MD.euroBin = euroBin; MD.shower = shower; MD.mixingDesk = mixingDesk; MD.speaker = speaker; MD.micStand = micStand; MD.piano = piano; MD.plinth = plinth; MD.range = range; MD.steelTable = steelTable; MD.fridge = fridge; MD.chairDolly = chairDolly; MD.wallBars = wallBars; MD.imac = imac; MD.gasTap = gasTap; MD.changingBench = changingBench; MD.digiPiano = digiPiano; MD.musicStand = musicStand; MD.amp = amp; MD.guitar = guitarM; MD.fumeCupboard = fumeCupboard; MD.labware = labware; MD.labSink = labSink; MD.deskClutter = deskClutter; MD.wasteBin = wasteBin; MD.recycleBins = recycleBins; MD.execDesk = execDesk; MD.deskPhone = deskPhone; MD.vending = vending; MD.laser = laser; MD.filing = filing; MD.bookcase = bookcase; MD.execSeat = execSeat; MD.shelving = shelving; MD.wcPan = wcPan; MD.basin = basin;
})(window.BC = window.BC || {});
