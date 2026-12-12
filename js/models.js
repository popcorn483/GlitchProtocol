/* The Glitch Protocol (replica) — v267: furniture modelled as the real thing, not as boxes. Each model is built once, in metres,
   and placed with a plain turn: a moulded polypropylene school chair (waterfall front, dished seat, curved back wrapping round,
   tubular steel legs splayed out with glides), a lab stool (round seat, splayed legs, foot ring), a desk (25 mm laminate top with
   softened edges, square-tube frame and rails), a slim 24-inch monitor on a stand with its keyboard and mouse, and fitted cabinets
   (carcass on a recessed plinth, door fronts with shadow gaps and bar handles). Shared by js/furnish.js.
   A model's frame: x forward (the way a chair faces, a desk's front), y up from the floor, z to its side. */
(function (BC) {
  'use strict';
  var cache = {};
  function Prim() { this.p = []; this.n = []; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  // a triangle wound to face the way its normals say (the renderer culls back faces)
  Prim.prototype.tri = function (a, b, c, na, nb, nc) { nb = nb || na; nc = nc || na;
    var g = cross(sub(b, a), sub(c, a)), m = [na[0] + nb[0] + nc[0], na[1] + nb[1] + nc[1], na[2] + nb[2] + nc[2]];
    if (dot(g, m) < 0) { this.p.push(a, c, b); this.n.push(na, nc, nb); } else { this.p.push(a, b, c); this.n.push(na, nb, nc); } };
  Prim.prototype.quad = function (a, b, c, d, na, nb, nc, nd) { nb = nb || na; nc = nc || na; nd = nd || na; this.tri(a, b, c, na, nb, nc); this.tri(a, c, d, na, nc, nd); };
  // a tube from A to B, radius r, seg sides, closed at both ends
  function tube(P, A, B, r, seg, caps) { var ax = norm(sub(B, A)), up = Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], u = norm(cross(ax, up)), v = cross(ax, u);
    for (var i = 0; i < seg; i++) { var a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2;
      var d0 = [u[0] * Math.cos(a0) + v[0] * Math.sin(a0), u[1] * Math.cos(a0) + v[1] * Math.sin(a0), u[2] * Math.cos(a0) + v[2] * Math.sin(a0)];
      var d1 = [u[0] * Math.cos(a1) + v[0] * Math.sin(a1), u[1] * Math.cos(a1) + v[1] * Math.sin(a1), u[2] * Math.cos(a1) + v[2] * Math.sin(a1)];
      var p0 = [A[0] + d0[0] * r, A[1] + d0[1] * r, A[2] + d0[2] * r], p1 = [A[0] + d1[0] * r, A[1] + d1[1] * r, A[2] + d1[2] * r];
      var q0 = [B[0] + d0[0] * r, B[1] + d0[1] * r, B[2] + d0[2] * r], q1 = [B[0] + d1[0] * r, B[1] + d1[1] * r, B[2] + d1[2] * r];
      P.quad(p0, p1, q1, q0, d0, d1, d1, d0);
      if (caps) { var na = [-ax[0], -ax[1], -ax[2]]; P.tri(A, p1, p0, na); P.tri(B, q0, q1, ax); } } }
  function cube(P, x0, y0, z0, x1, y1, z1) {   // a plain box between two corners (for the thin bars of a frame)
    var c = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
    P.quad(c[1], c[2], c[6], c[5], [1, 0, 0]); P.quad(c[0], c[4], c[7], c[3], [-1, 0, 0]); P.quad(c[3], c[7], c[6], c[2], [0, 1, 0]);
    P.quad(c[0], c[1], c[5], c[4], [0, -1, 0]); P.quad(c[4], c[5], c[6], c[7], [0, 0, 1]); P.quad(c[0], c[3], c[2], c[1], [0, 0, -1]); }
  // a box w x h x d (centred on x, z; standing on y = 0) with its edges rounded to radius r - real sizes, so the rounding stays round
  function rbox(w, h, d, r, n) { n = n || 2; r = Math.max(0.0005, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
    var k = ['rb', w, h, d, r, n].map(function (v) { return typeof v === 'number' ? v.toFixed(4) : v; }).join('_'); if (cache[k]) return cache[k];
    var P = new Prim(), hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r, cy = h / 2, E = [hx, hy, hz];
    var F = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]]];
    function ax(v) { return v[0] ? 0 : v[1] ? 1 : 2; }
    function grid(e) { var g = []; for (var q = 0; q <= n; q++) g.push(-e - r * Math.cos(q / n * Math.PI / 2)); return g.concat(g.slice().reverse().map(function (v) { return -v; })); }
    function pt(G, s, t) { var q = [0, 0, 0], i0 = ax(G[0]); q[i0] = G[0][i0] * (E[i0] + r); q[ax(G[1])] = s; q[ax(G[2])] = t;
      var c = [Math.max(-hx, Math.min(hx, q[0])), Math.max(-hy, Math.min(hy, q[1])), Math.max(-hz, Math.min(hz, q[2]))], dv = sub(q, c), L = Math.hypot(dv[0], dv[1], dv[2]);
      var nn = L > 1e-7 ? [dv[0] / L, dv[1] / L, dv[2] / L] : G[0]; return [[c[0] + nn[0] * r, c[1] + nn[1] * r + cy, c[2] + nn[2] * r], nn]; }
    for (var f = 0; f < 6; f++) { var G = F[f], u = grid(E[ax(G[1])]), v = grid(E[ax(G[2])]);
      for (var i = 0; i < u.length - 1; i++) for (var j = 0; j < v.length - 1; j++) {
        if (Math.abs(u[i + 1] - u[i]) < 1e-7 || Math.abs(v[j + 1] - v[j]) < 1e-7) continue;
        var A = pt(G, u[i], v[j]), B = pt(G, u[i + 1], v[j]), C = pt(G, u[i + 1], v[j + 1]), D = pt(G, u[i], v[j + 1]);
        P.quad(A[0], B[0], C[0], D[0], A[1], B[1], C[1], D[1]); } }
    return (cache[k] = P);
  }
  // ---- the school chair: a one-piece polypropylene shell (size 6, seat 460 mm high) on a four-leg tubular steel frame ----
  var PROF = [[0.212, 0.425], [0.206, 0.453], [0.172, 0.466], [0.06, 0.465], [-0.06, 0.458], [-0.15, 0.459], [-0.198, 0.48], [-0.217, 0.53], [-0.228, 0.62], [-0.243, 0.71], [-0.257, 0.785], [-0.265, 0.84]];
  var HW = [0.199, 0.204, 0.205, 0.204, 0.2, 0.196, 0.186, 0.174, 0.173, 0.182, 0.19, 0.188];
  var DISH = [0.004, 0.008, 0.012, 0.012, 0.012, 0.012, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0];     // (the seat's sides rise round you)
  var WRAP = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.008, 0.02, 0.03, 0.034, 0.032, 0.028];          // (the back's sides come forward)
  function chairShell() { if (cache.shell) return cache.shell;
    var P = new Prim(), TS = [-1, -0.55, 0, 0.55, 1], NS = PROF.length, TH = 0.008, G = [], NG = [];
    function at(i, t) { return [PROF[i][0] + WRAP[i] * t * t, PROF[i][1] + DISH[i] * t * t, t * HW[i]]; }
    for (var i = 0; i < NS; i++) { G.push([]); NG.push([]); for (var j = 0; j < TS.length; j++) G[i].push(at(i, TS[j])); }
    for (i = 0; i < NS; i++) for (j = 0; j < TS.length; j++) {
      var dS = sub(G[Math.min(NS - 1, i + 1)][j], G[Math.max(0, i - 1)][j]), dT = sub(G[i][Math.min(TS.length - 1, j + 1)], G[i][Math.max(0, j - 1)]);
      NG[i][j] = norm(cross(dS, dT)); }
    function off(p, n, k) { return [p[0] - n[0] * k, p[1] - n[1] * k, p[2] - n[2] * k]; }
    function neg(n) { return [-n[0], -n[1], -n[2]]; }
    for (i = 0; i < NS - 1; i++) for (j = 0; j < TS.length - 1; j++) {
      var a = G[i][j], b = G[i + 1][j], c = G[i + 1][j + 1], d = G[i][j + 1], na = NG[i][j], nb = NG[i + 1][j], nc = NG[i + 1][j + 1], nd = NG[i][j + 1];
      P.quad(a, b, c, d, na, nb, nc, nd);                                                                    // (the side you sit on)
      P.quad(off(a, na, TH), off(d, nd, TH), off(c, nc, TH), off(b, nb, TH), neg(na), neg(nd), neg(nc), neg(nb)); }   // (its underside)
    function edge(p, q, np, nq, out) { P.quad(p, q, off(q, nq, TH), off(p, np, TH), out); }
    for (j = 0; j < TS.length - 1; j++) {   // the front lip and the top of the back
      var f0 = G[0][j], f1 = G[0][j + 1]; edge(f0, f1, NG[0][j], NG[0][j + 1], norm(sub(G[0][j], G[1][j])));
      var t0 = G[NS - 1][j], t1 = G[NS - 1][j + 1]; edge(t0, t1, NG[NS - 1][j], NG[NS - 1][j + 1], norm(sub(G[NS - 1][j], G[NS - 2][j]))); }
    for (i = 0; i < NS - 1; i++) [0, TS.length - 1].forEach(function (j2) { var s = j2 ? 1 : -1;   // the two sides
      edge(G[i][j2], G[i + 1][j2], NG[i][j2], NG[i + 1][j2], [0, 0, s]); });
    return (cache.shell = P); }
  function chairFrame() { if (cache.cframe) return cache.cframe; var P = new Prim(), r = 0.0105, s = 6;
    [-1, 1].forEach(function (e) {
      tube(P, [0.172, 0.452, e * 0.178], [0.19, 0.012, e * 0.2], r, s, false);      // front leg, splayed
      tube(P, [-0.15, 0.452, e * 0.17], [-0.192, 0.012, e * 0.197], r, s, false);    // back leg
      tube(P, [0.172, 0.448, e * 0.176], [-0.15, 0.448, e * 0.168], r * 0.9, s, false);   // the rail under the seat
      [[0.19, e * 0.2], [-0.192, e * 0.197]].forEach(function (g) { tube(P, [g[0], 0.0, g[1]], [g[0], 0.014, g[1]], r * 1.25, s, true); }); });   // (glides)
    return (cache.cframe = P); }
  // ---- a lab stool: round seat on four splayed legs and a foot ring ----
  function stoolFrame(h) { var k = 'sf' + h.toFixed(2); if (cache[k]) return cache[k]; var P = new Prim(), r = 0.011, ry = h * 0.4;
    var L = [0, 1, 2, 3].map(function (q) { var a = Math.PI / 4 + q * Math.PI / 2; return [Math.cos(a), Math.sin(a)]; });
    L.forEach(function (c) { tube(P, [c[0] * 0.1, h - 0.035, c[1] * 0.1], [c[0] * 0.17, 0.012, c[1] * 0.17], r, 6, false); tube(P, [c[0] * 0.17, 0, c[1] * 0.17], [c[0] * 0.17, 0.014, c[1] * 0.17], r * 1.3, 6, true); });
    var R2 = 0.1 + (0.17 - 0.1) * (1 - (ry - 0.012) / (h - 0.047)), ring = []; for (var q = 0; q <= 12; q++) { var a = q / 12 * Math.PI * 2; ring.push([Math.cos(a) * R2, ry, Math.sin(a) * R2]); }
    for (q = 0; q < 12; q++) tube(P, ring[q], ring[q + 1], 0.009, 5, false);
    return (cache[k] = P); }
  // ---- the desk: a laminate top with softened edges on a square-tube frame (rails along its long sides), glides under the legs ----
  function deskFrame(w, d, h) { var k = ['df', w, d, h].map(function (v) { return typeof v === 'number' ? v.toFixed(2) : v; }).join('_'); if (cache[k]) return cache[k];
    var P = new Prim(), t = 0.015, lx = d / 2 - 0.05, lz = w / 2 - 0.05, top = h - 0.025;
    function bar(x0, y0, z0, x1, y1, z1) { cube(P, x0, y0, z0, x1, y1, z1); }
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { var x = e[0] * lx, z = e[1] * lz; bar(x - t, 0.012, z - t, x + t, top, z + t); bar(x - t * 0.8, 0, z - t * 0.8, x + t * 0.8, 0.012, z + t * 0.8); });
    [-1, 1].forEach(function (e) { bar(-lx, top - 0.06, e * lz - 0.01, lx, top, e * lz + 0.01); bar(e * lx - 0.01, top - 0.06, -lz, e * lx + 0.01, top, lz); });
    return (cache[k] = P); }
  // ---- a 24-inch monitor (thin bezel, its screen a dark glass face), on a neck and oval foot; the keyboard and the mouse ----
  function monitorBody() { if (cache.mon) return cache.mon; var P = new Prim();
    function add(Q, dx, dy, dz) { Q.p.forEach(function (p, i) { P.p.push([p[0] + dx, p[1] + dy, p[2] + dz]); P.n.push(Q.n[i]); }); }
    add(rbox(0.022, 0.33, 0.54, 0.004, 1), 0, 0.12, 0);              // the panel (x: its depth - the screen faces +x)
    add(rbox(0.035, 0.2, 0.05, 0.006, 1), -0.03, 0.03, 0);           // the neck
    add(rbox(0.16, 0.012, 0.23, 0.02, 1), -0.02, 0, 0);              // the foot
    return (cache.mon = P); }
  function monitorFace() { if (cache.monf) return cache.monf; var P = new Prim(), x = 0.0115, a = [x, 0.135, -0.257], b = [x, 0.135, 0.257], c = [x, 0.437, 0.257], d = [x, 0.437, -0.257]; P.quad(a, b, c, d, [1, 0, 0]); return (cache.monf = P); }
  function keyboard() { if (cache.kb) return cache.kb; var P = new Prim();
    function add(Q, dx, dy, dz) { Q.p.forEach(function (p, i) { P.p.push([p[0] + dx, p[1] + dy, p[2] + dz]); P.n.push(Q.n[i]); }); }
    add(rbox(0.13, 0.016, 0.43, 0.004, 1), 0, 0, 0);
    return (cache.kb = P); }
  function keys() { if (cache.keys) return cache.keys; var P = new Prim();   // (the keys: five rows, a lighter grey, standing proud of the board)
    for (var rI = 0; rI < 5; rI++) { var x = 0.045 - rI * 0.022, n = rI === 4 ? 1 : 1; for (var g = 0; g < 4; g++) { var z0 = -0.195 + g * 0.098, z1 = z0 + 0.092; if (rI === 4 && (g === 0 || g === 3)) continue;
      var y = 0.019; P.quad([x + 0.009, y, z0], [x + 0.009, y, z1], [x - 0.009, y, z1], [x - 0.009, y, z0], [0, 1, 0]); } }
    var y2 = 0.019; P.quad([-0.043, y2, -0.1], [-0.043, y2, 0.1], [-0.061, y2, 0.1], [-0.061, y2, -0.1], [0, 1, 0]);   // (the space bar)
    return (cache.keys = P); }
  function mouse() { if (cache.mouse) return cache.mouse; return (cache.mouse = rbox(0.11, 0.032, 0.062, 0.015, 1)); }
  // ---- a task chair: padded seat and back on a gas lift, a five-star base on castors (faces +x) ----
  function officeSeat() { if (cache.oseat) return cache.oseat; var P = new Prim();
    function add(Q, dx, dy, dz) { Q.p.forEach(function (p, i) { P.p.push([p[0] + dx, p[1] + dy, p[2] + dz]); P.n.push(Q.n[i]); }); }
    add(rbox(0.47, 0.075, 0.48, 0.03, 2), 0.01, 0.43, 0);       // the seat cushion
    add(rbox(0.07, 0.5, 0.45, 0.03, 2), -0.25, 0.6, 0);         // the back
    return (cache.oseat = P); }
  function officeFrame() { if (cache.oframe) return cache.oframe; var P = new Prim();
    tube(P, [0, 0.1, 0], [0, 0.43, 0], 0.026, 8, true);                                   // the gas lift
    cube(P, -0.27, 0.45, -0.025, -0.21, 0.66, 0.025);                                     // the back's upright
    for (var k = 0; k < 5; k++) { var a = k / 5 * Math.PI * 2 + 0.3, x = Math.cos(a) * 0.31, z = Math.sin(a) * 0.31;
      tube(P, [0, 0.1, 0], [x, 0.065, z], 0.018, 6, false);                               // a spoke of the base
      tube(P, [x, 0.03, z - 0.025], [x, 0.03, z + 0.025], 0.03, 8, true); }               // its castor
    [-1, 1].forEach(function (e) { tube(P, [-0.05, 0.47, e * 0.25], [-0.05, 0.64, e * 0.25], 0.012, 6, false); cube(P, -0.17, 0.635, e * 0.25 - 0.03, 0.12, 0.66, e * 0.25 + 0.03); });   // the arms
    return (cache.oframe = P); }
  BC.MODELS = { Prim: Prim, tube: tube, rbox: rbox, cube: cube, officeSeat: officeSeat, officeFrame: officeFrame, chairShell: chairShell, chairFrame: chairFrame, stoolFrame: stoolFrame, deskFrame: deskFrame,
    monitorBody: monitorBody, monitorFace: monitorFace, keyboard: keyboard, keys: keys, mouse: mouse };
})(window.BC = window.BC || {});
