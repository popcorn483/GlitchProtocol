/* Cars (v181): one continuous body lofted through slices along its length - not boxes stacked on boxes (those left gaps at the
   rounded edges and read as toys). Each slice is a cross-section: the body's side from the sill to the beltline, curving in at the
   shoulder, then the glasshouse leaning in (tumblehome) to the roof; along the length the top line runs down the bonnet, up the
   raked windscreen, along the roof and down the rear glass to the tailgate (a hatchback) or the boot (a saloon); the plan rounds in
   at the corners; over each wheel the body's lower edge rises in an arch so the wheel sits in it. The windows are the glasshouse's
   glass; the bumpers, lamps, number plates (white front, yellow rear), mirrors and wheels with alloys are parts added to it.
   BC.carParts(kind) gives the prims once (in the car's own frame: +z forward, the ground at y 0) for js/dressing.js's car parks and
   js/cine.js's car in the film. */
(function (BC) {
  'use strict';
  var CACHE = {}, CARPR = null;
  BC.carParts = function (kind) {
    if (CACHE[kind]) return CACHE[kind];
    var hatch = kind !== 'saloon', L = hatch ? 4.15 : 4.55, Z0 = -L / 2, Z1 = L / 2, W = 0.89, YB = 0.27;
    // the top line along the car (y at z)
    var R0 = hatch ? -1.62 : -1.2, RW = hatch ? -2.0 : -1.62, FW = 0.24, BN = 1.08, ROOF = 1.43, BELT = 0.96;
    function top(z) {
      if (z >= BN) { var t = (z - BN) / (Z1 - BN); return BELT - 0.03 - 0.17 * t - 0.12 * Math.pow(t, 6); }   // the bonnet, rounding over the nose
      if (z >= FW) { var t2 = (z - FW) / (BN - FW); return ROOF - (ROOF - BELT + 0.03) * t2 * (0.8 + 0.2 * t2); }   // the windscreen
      if (z >= R0) return ROOF + 0.02 * Math.sin((z - R0) / (FW - R0) * Math.PI);                                 // the roof
      if (z >= RW) { var t3 = (R0 - z) / (R0 - RW); return ROOF - (ROOF - BELT - 0.04) * Math.pow(t3, hatch ? 0.8 : 1.2); }   // the rear glass
      var t4 = (RW - z) / (RW - Z0); return BELT + 0.02 - (hatch ? 0.06 : 0.04) * t4 - 0.1 * Math.pow(t4, 6);            // the tailgate / the boot
    }
    function cabin(z) { return z < BN - 0.02 && z > (hatch ? Z0 + 0.06 : RW) && top(z) > BELT + 0.02; }
    function glassTop(z) { return z > FW + 0.02 ? 'screen' : z < R0 - 0.02 ? 'rear' : 'roof'; }
    var WH = [1.32, -1.38], WR = 0.335, WHEELS = [];   // (wheel centres along z; tyre radius)
    var BP = (FW + R0) / 2 + 0.12;   // (the B pillar, between the front and rear doors)
    function bottom(z) { var y = YB; WH.forEach(function (wz) { var d = Math.abs(z - (hatch ? wz : wz * 1.06)); if (d < WR + 0.09) y = Math.max(y, 0.33 + Math.sqrt(Math.pow(WR + 0.09, 2) - d * d)); });
      var e = Math.max(0, Math.abs(z) - (L / 2 - 0.22)) / 0.22; return y + 0.12 * e * e; }
    function halfW(z) { var e = Math.max(0, Math.abs(z) - (L / 2 - 0.42)) / 0.42; return W - 0.16 * e * e; }
    // the slices: a loop of points across (right side up, over the top, left side down); which parts are glass
    var Z = []; for (var z = Z0; z < Z1 - 1e-6; z += 0.07) Z.push(z); Z.push(Z1);
    function loop(z) {
      var w = halfW(z), yb = bottom(z), tp = top(z), cab = cabin(z), wt = w - 0.17, yl = Math.min(BELT, tp - 0.01);
      var R = [[w - 0.06, yb], [w, yb + 0.1], [w + 0.01, (yb + yl) / 2], [w, yl - 0.06], [w - 0.04, yl]];
      if (cab) R.push([w - 0.09, yl + 0.01], [wt, tp - 0.05], [wt - 0.07, tp]);
      else R.push([w - 0.09, yl + 0.005], [w - 0.13, (yl + tp) / 2 + 0.005], [w - 0.18, tp]);
      var Lf = R.slice().reverse().map(function (q) { return [-q[0], q[1]]; });
      return R.concat([[0, tp + (cab ? 0.012 : 0.02)]]).concat(Lf);   // 8 + 1 + 8 points
    }
    var body = { p: [], n: [] }, glass = { p: [], n: [] };
    function tri(o, a, b, c) { var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-9) return; n = [n[0] / l, n[1] / l, n[2] / l];
      // (every face turned outward - from the car's middle line - since the back faces are not drawn)
      var cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3, cz = (a[2] + b[2] + c[2]) / 3, oz = cz - Math.max(Z0 + 0.6, Math.min(Z1 - 0.6, cz));
      if (n[0] * cx + n[1] * (cy - 0.75) + n[2] * oz < 0) { var t = b; b = c; c = t; n = [-n[0], -n[1], -n[2]]; }
      o.p.push(a, b, c); o.n.push(n, n, n); }
    function quad(o, a, b, c, d) { tri(o, a, b, c); tri(o, a, c, d); }
    var prev = null;
    Z.forEach(function (z, si) { var Lp = loop(z).map(function (q) { return [q[0], q[1], z]; });
      if (prev) { var zm = (z + prev.z) / 2, cab = cabin(zm), gt = glassTop(zm);
        for (var k = 0; k < Lp.length - 1; k++) {
          // (segments 5-6 and 10-11 are the side glass; 7-8 and 8-9 the top - glass at the windscreen and the rear window)
          // (v265: the side glass broken by the pillars - the A pillar behind the windscreen, the B pillar between the doors, the C
          //  pillar ahead of the rear glass - painted like the body)
          var pil = zm > FW - 0.1 || Math.abs(zm - BP) < 0.06 || (zm < R0 + (hatch ? 0.26 : 0.1) && zm > RW - 0.3);
          var isSide = cab && (k === 5 || k === 10) && !pil, isTop = cab && (k === 7 || k === 8) && gt !== 'roof';
          quad(isSide || isTop ? glass : body, prev.L[k], prev.L[k + 1], Lp[k + 1], Lp[k]); } }
      prev = { z: z, L: Lp }; });
    // the two ends closed (a fan from the middle of each end's loop)
    [Z0, Z1].forEach(function (z) { var Lp = loop(z).map(function (q) { return [q[0], q[1], z]; }), c = [0, (bottom(z) + top(z)) / 2, z];
      for (var k = 0; k < Lp.length - 1; k++) { if (z > 0) tri(body, c, Lp[k], Lp[k + 1]); else tri(body, c, Lp[k + 1], Lp[k]); }
      if (z > 0) tri(body, c, Lp[Lp.length - 1], Lp[0]); else tri(body, c, Lp[0], Lp[Lp.length - 1]); });
    // the parts: [prim name, x, y, z, sx, sy, sz, colour key, rz]
    var parts = [];
    [-1, 1].forEach(function (e) { var ze = e > 0 ? Z1 : Z0, w = halfW(ze);
      parts.push(['rbox', 0, 0.42, ze + e * 0.02, 2 * w + 0.02, 0.24, 0.2, 'bumper']);                               // bumper
      parts.push(['box', 0, 0.45, ze + e * 0.125, 0.52, 0.11, 0.012, e > 0 ? 'plateF' : 'plateR']);                // number plate
      [-1, 1].forEach(function (k) { parts.push(['box', k * (w - 0.26), e > 0 ? 0.7 : 0.78, ze + e * 0.005, 0.36, 0.11, 0.06, e > 0 ? 'head' : 'tail']); }); });
    [-1, 1].forEach(function (k) { parts.push(['box', k * (W + 0.07), BELT + 0.07, BN - 0.12, 0.14, 0.1, 0.2, 'body']); parts.push(['box', k * (W + 0.02), BELT + 0.05, BN - 0.12, 0.05, 0.05, 0.08, 'trim']);   // mirrors
      // (v265) the wheels: a tyre with its rounded shoulder, the rim's dark well, five alloy spokes, the hub; the arch's black liner
      WH.forEach(function (wz) { var zz = hatch ? wz : wz * 1.06, xo = k * (W - 0.12), w0 = parts.length, wid = WHEELS.length;
        WHEELS.push({ x: xo, y: WR, z: zz, k: k });   // (v269: each wheel's parts kept apart, so a moving car can turn them)
        parts.push(['cyl', xo, WR, zz, 2 * WR, 0.21, 2 * WR, 'tyre', Math.PI / 2]); parts.push(['cyl', k * (W - 0.03), WR, zz, 2 * WR - 0.05, 0.03, 2 * WR - 0.05, 'tyre', Math.PI / 2]);
        parts.push(['cylL', k * (W - 0.008), WR, zz, 0.43, 0.008, 0.43, 'well', Math.PI / 2]);
        for (var sp = 0; sp < 5; sp++) { var a5 = sp / 5 * Math.PI * 2; parts.push(['box', k * (W + 0.0), WR + Math.cos(a5) * 0.11, zz + Math.sin(a5) * 0.11, 0.022, 0.2, 0.045, 'alloy', 0, a5]); }
        parts.push(['cylL', k * (W + 0.004), WR, zz, 0.11, 0.02, 0.11, 'alloy', Math.PI / 2]); parts.push(['cylL', k * (W + 0.012), WR, zz, 0.05, 0.006, 0.05, 'badge', Math.PI / 2]);
        for (var wi = w0; wi < parts.length; wi++) parts[wi].wheel = wid;
        parts.push(['tube', k * (W - 0.15), WR + 0.04, zz, 2 * WR + 0.14, 0.18, 2 * WR + 0.14, 'liner', Math.PI / 2]); });
      // the doors' shut lines and handles; the window seal along the beltline; the sill
      [FW - 0.04, BP, hatch ? R0 + 0.32 : R0 + 0.12].forEach(function (zd) { var yb2 = bottom(zd) + 0.07, yt = BELT - 0.03; parts.push(['box', k * (halfW(zd) + 0.012), (yb2 + yt) / 2, zd, 0.006, yt - yb2, 0.008, 'seam']); });
      [BP - 0.34, hatch ? R0 + 0.06 : R0 - 0.12].forEach(function (zh) { parts.push(['box', k * (halfW(zh) + 0.018), BELT - 0.1, zh, 0.02, 0.03, 0.16, 'trim']); });
      parts.push(['box', k * (W - 0.035), BELT + 0.012, (FW + R0) / 2 - 0.05, 0.02, 0.025, FW - R0 + 0.3, 'trim']);
      parts.push(['box', k * (W - 0.03), YB + 0.03, 0, 0.04, 0.06, L - 1.9, 'trim']); });
    // (v265) the grille and the lower intake at the front, a dark diffuser at the back, and the shade under the car
    parts.push(['box', 0, 0.66, Z1 - 0.02, 0.62, 0.13, 0.04, 'grille'], ['box', 0, 0.36, Z1 + 0.11, 0.9, 0.09, 0.03, 'grille'], ['box', 0, 0.33, Z0 - 0.11, 1.1, 0.07, 0.03, 'grille']);
    parts.push(['box', 0, 0.012, 0, 2 * W - 0.18, 0.012, L - 0.35, 'under']);
    return (CACHE[kind] = { body: body, glass: glass, parts: parts, L: L, W: 2 * W, H: ROOF, wheels: WHEELS, WR: WR });
  };
  // draw a car into a Builder: at (x, y, z) facing ry (+z forward), in colour col
  BC.addCar = function (B, M4, P, MT, hex, x, y, z, ry, col, kind, opts) {   // (opts.noWheels: the body alone - its wheels drawn turning, BC.addWheel)
    var C = BC.carParts(kind), T = M4.trs(x, y, z, ry, 1, 1, 1), COL = { body: col, bumper: hex('#26292d'), trim: hex('#16181b'), plateF: hex('#f4f4f0'), plateR: hex('#f2c21a'), head: hex('#e9eef2'), tail: hex('#a8141a'), tyre: hex('#141517'), alloy: hex('#b9bec4'),
      well: hex('#2a2d31'), badge: hex('#8e959c'), liner: hex('#0d0e10'), seam: hex('#0b0c0e'), grille: hex('#111214'), under: hex('#0a0a0b') };
    if (!(opts && opts.wheel !== undefined)) { B.add(C.body, T, col, MT.gloss); B.add(C.glass, T, hex('#1b2229'), MT.glass); }
    var PR = CARPR || (CARPR = { box: P.box(), rbox: P.rbox(0.35), cyl: P.cyl(16), cylL: P.cyl(10), tube: P.cyl(10, 1, 1, false) });   // (the small and hidden round parts with fewer sides: a car park is hundreds of cars)
    C.parts.forEach(function (q) { if (opts && opts.noWheels && q.wheel !== undefined) return; if (opts && opts.wheel !== undefined) { if (q.wheel !== opts.wheel) return; } B.add(PR[q[0]], M4.mul(T, M4.trs(q[1], q[2], q[3], 0, q[4], q[5], q[6], q[9] || 0, q[8] || 0)), COL[q[7]], q[7] === 'body' ? MT.gloss : (q[7] === 'alloy' || q[7] === 'badge') ? (MT.chrome || MT.metal) : q[7] === 'head' ? MT.glass : MT.paint); });
    return C;
  };
  // one wheel of a car, built about its own centre (so it can be turned on its axle): tyre, rim, spokes, hub
  BC.addWheel = function (B, M4, P, MT, hex, kind, w) { var C = BC.carParts(kind), c = C.wheels[w]; return BC.addCar(B, M4, P, MT, hex, -c.x, -c.y, -c.z, 0, hex('#888888'), kind, { wheel: w }); };
})(window.BC = window.BC || {});
