/* The living world (v332), apart from the people: rooks wheeling over the grounds in a loose flock, gulls gliding over the lough,
   swans with their grey cygnets and mallards on the water near the school, jackdaws pecking about the paths and lawns near you that
   take off when you come too close - and the clocks on the classroom walls keeping the game's time.
   Each kind is one mesh drawn many times in one call (Renderer.drawInst); where they are is worked out here each frame and handed to
   the GPU in one small buffer per kind. Wings beat and heads peck in the vertex shader (engine.js: fabric 31 with a fraction). */
(function (BC) {
  'use strict';
  var M4 = BC.M4, MAT = BC.MAT, hex = BC.hex, P = BC.P;
  var R = null, W = null, me = null, ready = false, T = 0, KINDS = {}, LOUGH = -26.65;
  function RNG(s) { s = (s >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var rnd = RNG(20261216);

  // ---- the animals' meshes (each faces +x, its wings along z; built at life size) ----
  var FAB = 31, FLUT = 31.14, WING = 31.25, GLIDE = 31.35, HEAD = 30.7;   // (the fraction: wings that beat, a gull's wings, a head that pecks - engine.js)
  // (the shapes are unit-sized - a box, a sphere's or a cylinder's diameter is 1 - so each size here is the part's full size)
  function B() { return new BC.Builder(); }
  // (a closed ball: the engine's sphere leaves its two poles open - fine where it is set into something, but a swan seen from above
  //  showed a hole in its back)
  var BALL = {}; function ball(seg) { if (BALL[seg]) return BALL[seg]; var p = [], n = [], rings = Math.max(6, seg >> 1);
    function v(i, j) { var th = i / rings * Math.PI, ph = j / seg * Math.PI * 2; return [Math.sin(th) * Math.cos(ph) * 0.5, Math.cos(th) * 0.5, Math.sin(th) * Math.sin(ph) * 0.5]; }
    function tri(a, b, c) { p.push(a, b, c); n.push([a[0] * 2, a[1] * 2, a[2] * 2], [b[0] * 2, b[1] * 2, b[2] * 2], [c[0] * 2, c[1] * 2, c[2] * 2]); }
    for (var i = 0; i < rings; i++) for (var j = 0; j < seg; j++) { var a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1); if (i < rings - 1) tri(a, c, b); if (i > 0) tri(a, d, c); }
    return (BALL[seg] = { p: p, n: n }); }
  function add(b, prim, x, y, z, sx, sy, sz, col, mat, ry, rx, rz) { b.add(prim, M4.trs(x, y, z, ry || 0, sx, sy, sz, rx || 0, rz || 0), hex(col), mat == null ? FAB : mat); }
  var DOWN = -Math.PI / 2;   // (a cone turned to point along +x)
  function corvid(c1, c2, folded) {   // a rook (45 cm, 90 cm across the wings) or a jackdaw (c2: its grey nape; folded: on the ground)
    var b = B(), S = ball(10), H = folded ? HEAD : FAB;
    add(b, S, 0, 0, 0, 0.36, 0.15, 0.15, c1); add(b, S, 0.17, 0.04, 0, 0.12, 0.11, 0.11, c2 || c1, H);
    add(b, P.cone(8), 0.255, 0.03, 0, 0.035, 0.08, 0.035, '#3a3a3c', H, 0, 0, DOWN);
    add(b, P.box(), -0.23, 0.005, 0, 0.15, 0.014, 0.09, c1);
    if (folded) { [-1, 1].forEach(function (s) { add(b, P.box(), -0.06, 0.03, s * 0.06, 0.28, 0.06, 0.025, c1); }); add(b, P.box(), 0.02, -0.11, 0, 0.014, 0.08, 0.05, '#2a2a2c'); }
    else [-1, 1].forEach(function (s) { add(b, P.box(), 0.0, 0.015, s * 0.16, 0.17, 0.014, 0.24, c1, WING); add(b, P.box(), -0.03, 0.015, s * 0.36, 0.12, 0.012, 0.16, c1, WING); });
    return b; }
  function gull() {   // a herring gull (60 cm, 1.4 m across): white, grey back, black tips
    var b = B(), S = ball(10);
    add(b, S, 0, 0, 0, 0.46, 0.16, 0.16, '#f4f5f6'); add(b, S, 0.2, 0.04, 0, 0.12, 0.11, 0.11, '#f4f5f6'); add(b, P.box(), 0.29, 0.03, 0, 0.07, 0.022, 0.022, '#e6c34a');
    add(b, P.box(), -0.26, 0.0, 0, 0.13, 0.014, 0.12, '#eceeef');
    [-1, 1].forEach(function (s) { add(b, P.box(), 0.0, 0.02, s * 0.2, 0.18, 0.014, 0.3, '#a7aeb5', GLIDE); add(b, P.box(), -0.02, 0.02, s * 0.475, 0.13, 0.012, 0.25, '#a7aeb5', GLIDE); add(b, P.box(), -0.03, 0.02, s * 0.65, 0.1, 0.01, 0.1, '#1d1e20', GLIDE); });
    return b; }
  function swan(young) {   // a mute swan sitting on the water (1.5 m from bill to tail) - or its grey-brown cygnet
    var b = B(), S = ball(12), W1 = young ? '#9b8e80' : '#f6f6f2', BEAK = young ? '#5a524b' : '#e0782c';
    add(b, S, 0, 0.1, 0, 1.1, 0.4, 0.55, W1); add(b, S, -0.1, 0.2, 0, 0.84, 0.26, 0.46, W1);   // (the body, and the wings folded high over the back)
    add(b, S, -0.47, 0.22, 0, 0.3, 0.12, 0.22, W1, FAB, 0, 0, 0.45);   // (the tail, cocked up)
    // (the neck: an S, thick at the breast and thinner up to the head - a run of short pieces with a ball at each joint so it bends smoothly)
    var NK = [[0.34, 0.18], [0.43, 0.28], [0.47, 0.39], [0.45, 0.5], [0.41, 0.6], [0.41, 0.69], [0.45, 0.75]];
    for (var i = 0; i + 1 < NK.length; i++) { var a = NK[i], c = NK[i + 1], dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy), d = 0.12 - i * 0.009;
      add(b, P.cyl(10, 1, 1, false), (a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 0, d, L, d, W1, FAB, 0, 0, Math.atan2(-dx, dy)); if (i) add(b, ball(10), a[0], a[1], 0, d, d, d, W1); }
    add(b, S, 0.49, 0.76, 0, 0.17, 0.1, 0.096, W1); add(b, P.box(), 0.6, 0.735, 0, 0.11, 0.035, 0.04, BEAK, FAB, 0, 0, -0.35);
    if (!young) add(b, S, 0.555, 0.775, 0, 0.05, 0.05, 0.045, '#1b1b1b');   // (the black knob at the bill's base)
    return b; }
  function mallard(drake) {   // a mallard on the water: the drake's green head, white collar and chestnut breast; the mottled brown duck
    var b = B(), S = ball(10), BODY = drake ? '#a39d93' : '#6e5840', BACK = drake ? '#5f5a52' : '#5a4632', HEADC = drake ? '#1d5b3a' : '#5e4a36';
    add(b, S, 0, 0.06, 0, 0.5, 0.2, 0.24, BODY); if (drake) add(b, S, 0.14, 0.08, 0, 0.22, 0.18, 0.2, '#6b3d2a');
    [-1, 1].forEach(function (s) { add(b, S, -0.05, 0.13, s * 0.055, 0.32, 0.08, 0.12, BACK); add(b, P.box(), -0.07, 0.135, s * 0.107, 0.07, 0.02, 0.006, '#2a4fa0'); });   // (the folded wings along the back, the blue speculum)
    add(b, S, -0.24, 0.11, 0, 0.14, 0.06, 0.1, drake ? '#1f1f22' : BACK, FAB, 0, 0, 0.4);   // (the tail, a little cocked)
    add(b, S, 0.2, 0.2, 0, 0.13, 0.12, 0.11, HEADC, HEAD); if (drake) add(b, P.cyl(10), 0.18, 0.14, 0, 0.1, 0.018, 0.1, '#f2f2ee', HEAD);
    add(b, P.box(), 0.29, 0.185, 0, 0.07, 0.018, 0.036, drake ? '#d8b43a' : '#b8772e', HEAD);
    return b; }
  function butterfly(c1, c2) {   // a small tortoiseshell or a peacock: four wings, a thin dark body
    var b = B();
    add(b, P.box(), 0, 0, 0, 0.022, 0.006, 0.005, '#2a2420');
    [-1, 1].forEach(function (s) { add(b, P.box(), 0.007, 0.002, s * 0.017, 0.022, 0.002, 0.03, c1, FLUT); add(b, P.box(), -0.008, 0.002, s * 0.014, 0.016, 0.002, 0.022, c2, FLUT); });
    return b; }
  function bat() {   // a pipistrelle: a mouse-sized brown body on wide dark wings (20 cm across)
    var b = B(), S = ball(8);
    add(b, S, 0, 0, 0, 0.06, 0.035, 0.035, '#3b2d24'); add(b, S, 0.035, 0.008, 0, 0.026, 0.024, 0.026, '#3b2d24');
    [-1, 1].forEach(function (s) { add(b, P.box(), 0.0, 0.004, s * 0.045, 0.05, 0.004, 0.07, '#211915', WING); add(b, P.box(), -0.01, 0.004, s * 0.095, 0.035, 0.004, 0.04, '#211915', WING); });
    return b; }
  function ring() { var b = B(); b.add(P.torus(28, 0.02), M4.trs(0, 0, 0, 0, 1, 0.05, 1), hex('#e8eef2'), MAT.paint); return b; }

  // ---- the models brought in from free libraries (data/wildlife.js, made by tools/models/glb2bc.py): unpacked into the same kind of mesh
  //  the shapes above make, its vertices tagged for the wings' beat and the head's peck. The file loads after the world is up; until it
  //  has (or if it is not there) the shapes above stand in ----
  var TAGM = [FAB, WING, GLIDE, HEAD, FLUT];
  function wild(key, recol) { var W0 = BC.WILD && BC.WILD[key]; if (!W0 || !W0.data) return null;
    var bs = atob(W0.data), u8 = new Uint8Array(bs.length); for (var i = 0; i < bs.length; i++) u8[i] = bs.charCodeAt(i);
    var dv = new DataView(u8.buffer), nv = dv.getUint32(4, true), ni = dv.getUint32(8, true), bb = [], o = 12; for (i = 0; i < 6; i++) { bb.push(dv.getFloat32(o, true)); o += 4; }
    var vo = o; o += nv * 13; o += (4 - o % 4) % 4; var big = nv >= 65536;
    var p = new Float32Array(ni * 3), n = new Float32Array(ni * 3), c = new Float32Array(ni * 4), m = new Float32Array(ni);
    for (var k = 0; k < ni; k++) { var v = big ? dv.getUint32(o + k * 4, true) : dv.getUint16(o + k * 2, true), b = vo + v * 13;
      for (var a = 0; a < 3; a++) { p[k * 3 + a] = bb[a] + dv.getUint16(b + a * 2, true) / 65535 * (bb[a + 3] - bb[a]); n[k * 3 + a] = dv.getInt8(b + 6 + a) / 127; }
      var rgb = [u8[b + 9] / 255, u8[b + 10] / 255, u8[b + 11] / 255]; if (recol) rgb = recol(rgb);
      c[k * 4] = rgb[0]; c[k * 4 + 1] = rgb[1]; c[k * 4 + 2] = rgb[2]; c[k * 4 + 3] = 0; m[k] = TAGM[u8[b + 12]] || FAB; }
    return { p: p, n: n, c: c, m: m, count: ni }; }
  function cygnet(rgb) { var l = 0.3 * rgb[0] + 0.55 * rgb[1] + 0.15 * rgb[2]; return l > 0.55 ? [0.5 * l + 0.02, 0.48 * l + 0.01, 0.46 * l] : rgb; }   // (a swan's white turned to a cygnet's grey-brown)
  // which of the kinds below a model can stand in for, and how
  var USE = { swan: ['swan'], cyg: ['swan', cygnet], drake: ['mallard'], hen: ['mallard_f'], rook: ['crow'], fly: ['crow'], jack: ['jackdaw'], gull: ['gull'], bat: ['bat'], bfA: ['butterfly'], bfB: ['butterfly2'] };
  function useWild() { for (var k in USE) { var b = wild(USE[k][0], USE[k][1]); if (b && KINDS[k]) { KINDS[k].mesh = R.upload(b); if (k === 'jack') KINDS[k].yo = -0.125 / 0.85; } } }   // (a model stands on its lowest point; the shape stood on its legs 12.5 cm down)

  // ---- a kind: its mesh and a buffer of where each one is ----
  function Kind(builder, max) { this.mesh = R.upload(builder); this.max = max; this.F = new Float32Array(max * 6); this.n = 0; var gl = R.gl; this.buf = gl.createBuffer(); this.I = { buf: this.buf, tiles: [{ s: 0, n: 0, x: 0, y: 0, z: 0, r: 1 }], n: 0 }; }
  Kind.prototype.begin = function () { this.n = 0; this.x0 = 1e9; this.x1 = -1e9; this.y0 = 1e9; this.y1 = -1e9; this.z0 = 1e9; this.z1 = -1e9; };
  Kind.prototype.put = function (x, y, z, s, ry, tint) { if (this.n >= this.max) return; var F = this.F, o = this.n * 6; if (this.yo) y += this.yo * s; F[o] = x; F[o + 1] = y; F[o + 2] = z; F[o + 3] = s; F[o + 4] = ry; F[o + 5] = tint || 1; this.n++;
    if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x; if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y; if (z < this.z0) this.z0 = z; if (z > this.z1) this.z1 = z; };
  Kind.prototype.flush = function () { var gl = R.gl, t = this.I.tiles[0]; this.I.n = t.n = this.n; if (!this.n) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, this.F.subarray(0, this.n * 6), gl.DYNAMIC_DRAW);
    t.x = (this.x0 + this.x1) / 2; t.y = (this.y0 + this.y1) / 2; t.z = (this.z0 + this.z1) / 2; t.r = Math.hypot(this.x1 - this.x0, this.y1 - this.y0, this.z1 - this.z0) / 2 + 2; };
  Kind.prototype.draw = function () { if (this.n) R.drawInst(this.mesh, this.I); };
  // (rotation: the instance turns by ry about y, so +x faces (cos ry, -sin ry))
  function ryOf(dx, dz) { return Math.atan2(-dz, dx); }

  // ---- the flocks, the water birds, the ground birds ----
  var SCH = [-12, -62];   // (the school's middle)
  var FL = [0, 0, 0], ROOKS = [], GULLS = [], SWANS = [], DUCKS = [], GROUND = [], FLUSH = [], groundT = 0;
  // (where the water is, in 1.5 m squares, worked out once a square: open water is negative; a jetty, a pontoon, a boat, a wall standing
  //  in it counts as land - a swan does not swim under the boat club's deck)
  var WM = new Map();
  function water(x, z) { var i = Math.round(x / 1.5), j = Math.round(z / 1.5), k = (i + 32768) * 65536 + j + 32768, v = WM.get(k); if (v !== undefined) return v;
    var cx = i * 1.5, cz = j * 1.5; v = W.waterDist ? W.waterDist(cx, cz) : (W.groundAt(cx, cz) < LOUGH - 0.5 ? -5 : 5);
    if (v < 0 && BC.replica && BC.replica.nearAll && W.cols && W.cols.local) { var L = BC.replica.nearAll(cx, cz, 1.6);
      for (var q = 0; q < L.length; q++) { var c = L[q]; if (c.kind === 6 || !(c.y1 > LOUGH - 0.3 && c.y0 < LOUGH + 1.2)) continue; var lc = W.cols.local(c, cx, cz); if (Math.abs(lc[0]) < c.hw + 1.2 && Math.abs(lc[1]) < c.hd + 1.2) { v = 2; break; } } }
    WM.set(k, v); return v; }
  function setup() {
    LOUGH = W.lough != null ? W.lough : LOUGH;
    var r = RNG(7);
    for (var i = 0; i < 32; i++) ROOKS.push({ ph: r() * 6.283, w: (0.35 + r() * 0.35) * (r() < 0.5 ? 1 : -1), rad: 3 + r() * 13, hy: r() * 7 - 3, wob: r() * 6.283, s: 0.9 + r() * 0.25, px: 0, pz: 0, py: 0 });
    // (the water near the school: points at least a few metres out from the bank, then three homes for the swans spread along it, and
    //  more near the banks for the ducks)
    var Wp = [], Np = [];
    for (var gx = -600; gx <= 600; gx += 14) for (var gz = -760; gz <= 500; gz += 14) { var x = SCH[0] + gx, z = SCH[1] + gz, d = Math.hypot(gx, gz); if (d > 640) continue; var wd = water(x, z);
      if (wd < -5) Wp.push([x, z, d]); else if (wd < -1.6 && wd > -6) Np.push([x, z, d]); }
    Wp.sort(function (a, b) { return a[2] - b[2]; }); Np.sort(function (a, b) { return a[2] - b[2]; });
    var homes = []; Wp.forEach(function (p) { if (homes.length < 4 && homes.every(function (h) { return Math.hypot(h[0] - p[0], h[1] - p[1]) > 110; })) homes.push(p); });
    homes.forEach(function (h, k) { var n = k === 0 ? 4 : k === 1 ? 2 : 3, fam = k === 0 || k === 2;
      for (var j = 0; j < n; j++) SWANS.push({ x: h[0] + (r() - 0.5) * 8, z: h[1] + (r() - 0.5) * 8, hx: h[0], hz: h[1], a: r() * 6.283, v: 0.18 + r() * 0.1, young: fam && j >= 2, t: r() * 50 }); });
    var dh = []; Np.forEach(function (p) { if (dh.length < 5 && dh.every(function (h) { return Math.hypot(h[0] - p[0], h[1] - p[1]) > 90; }) && homes.every(function (h) { return Math.hypot(h[0] - p[0], h[1] - p[1]) > 30; })) dh.push(p); });
    dh.forEach(function (h) { var n = 3 + Math.floor(r() * 4); for (var j = 0; j < n; j++) DUCKS.push({ x: h[0] + (r() - 0.5) * 6, z: h[1] + (r() - 0.5) * 6, hx: h[0], hz: h[1], a: r() * 6.283, v: 0.3 + r() * 0.15, drake: j % 2 === 0, t: r() * 50 }); });
    // (gulls: circles over the open water, or the lough's direction if none is near)
    var gc = Wp.length ? Wp[Math.min(Wp.length - 1, Math.floor(Wp.length * 0.3))] : [SCH[0] + 200, SCH[1]];
    for (i = 0; i < 7; i++) { var c = Wp.length ? Wp[Math.floor(r() * Math.min(Wp.length, 400))] : gc; GULLS.push({ cx: c[0], cz: c[1], rad: 25 + r() * 45, w: (6 + r() * 3) / (25 + r() * 45) * (r() < 0.5 ? 1 : -1), ph: r() * 6.283, h: 24 + r() * 16, s: 0.95 + r() * 0.2 }); }
    BC.__living = { rooks: ROOKS.length, gulls: GULLS.length, swans: SWANS.length, ducks: DUCKS.length, swanHomes: homes.map(function (h) { return [Math.round(h[0]), Math.round(h[1])]; }), duckHomes: dh.map(function (h) { return [Math.round(h[0]), Math.round(h[1])]; }) };
    Object.defineProperty(BC.__living, 'live', { value: { swans: SWANS, ducks: DUCKS, gulls: GULLS, ground: GROUND, flock: FL, bats: BATS, flies: FLIES, rip: RIP, kinds: KINDS, wild: wild } });   // (for the checks: where they all are now)
  }
  // a swimmer: drifts and turns, keeps to the water and near its home
  function swim(o, dt, roam, keep) {
    o.t -= dt; if (o.t < 0) { o.t = 4 + rnd() * 12; o.turn = (rnd() - 0.5) * 0.5; o.go = rnd() < 0.75; }
    var ax = Math.cos(o.a), az = -Math.sin(o.a), ahead = water(o.x + ax * 2.5, o.z + az * 2.5), hd = Math.hypot(o.x - o.hx, o.z - o.hz);
    if (ahead > -keep || hd > roam) { var toH = Math.atan2(-(o.hz - o.z), o.hx - o.x), da = Math.atan2(Math.sin(toH - o.a), Math.cos(toH - o.a)); o.a += Math.sign(da || 1) * Math.min(Math.abs(da), 0.9 * dt); }
    else o.a += (o.turn || 0) * dt;
    var v = o.go === false ? o.v * 0.15 : o.v; if (water(o.x + ax * v * dt * 4, o.z + az * v * dt * 4) < -keep * 0.6) { o.x += ax * v * dt; o.z += az * v * dt; } }

  // a ring spreading on the water: behind a swimmer, or where a fish has come up
  var RIP = [], fishT = 3, TOUCH = !!(window.matchMedia && window.matchMedia('(hover: none)').matches);
  function ripple(x, z, max, life, delay) { if (RIP.length >= (TOUCH ? 14 : 28)) return; RIP.push({ x: x, z: z, max: max, life: life, age: -(delay || 0) }); }
  // bats at night and butterflies by day: a few about you, each about a spot of its own that moves on when you have gone on
  var BATS = [], FLIES = [];
  function spot(ex, ez, r0, r1, grass) { for (var k = 0; k < 10; k++) { var a = rnd() * 6.2832, d = r0 + rnd() * (r1 - r0), x = ex + Math.cos(a) * d, z = ez + Math.sin(a) * d;
      if (W.inFoot && W.inFoot(x, z)) continue; if (water(x, z) < 2) continue; if (grass && BC.clsAt && BC.clsAt(x, z) !== 0) continue; return [x, z]; } return null; }
  function update(m, dt, t) {
    if (!ready) return; if (window.__lvT != null) { t = window.__lvT; dt = 0.0001; } me = m; T = t; dt = Math.min(0.1, dt || 0.016);   // (__lvT: the checks hold them still for a picture)
    // the clocks: the game's hour and minute, and a second hand on real seconds
    var mm = BC.day && BC.day.now ? BC.day.now().m : (Date.now() / 60000) % 1440, sec = Math.floor(Date.now() / 1000) % 60;
    R.clk = [((mm / 60) % 12) / 12 * 6.2832, (mm % 60) / 60 * 6.2832, sec / 60 * 6.2832];
    var ex = m.x, ez = m.z, K = KINDS, nt = (R.env && R.env.night) || 0, day = nt < 0.55;
    var outside = !(W.inFoot && W.inFoot(ex, ez)) && Math.abs(m.y - (W.groundAt(ex, ez) || 0)) < 3 && !m.fly;
    // rooks: a loose flock wheeling over the grounds, the flock's middle drifting on a slow figure; each bird on its own small circle in it
    //  (at night they are gone to roost)
    K.rook.begin(); var fx = SCH[0] + 120 * Math.sin(t * 0.021) + 40 * Math.sin(t * 0.05), fz = SCH[1] + 95 * Math.sin(t * 0.033 + 1.1), fy = (W.groundAt(fx, fz) || 0) + 42 + 10 * Math.sin(t * 0.06); FL[0] = fx; FL[1] = fy; FL[2] = fz;
    if (day) ROOKS.forEach(function (o) { var a = o.ph + t * o.w, x = fx + Math.cos(a) * o.rad, z = fz + Math.sin(a) * o.rad, y = fy + o.hy + 2.5 * Math.sin(a * 1.3 + o.wob);
      var dx = x - o.px, dz = z - o.pz; o.px = x; o.pz = z; if (Math.hypot(x - ex, z - ez) > 420) return; K.rook.put(x, y, z, o.s, ryOf(dx, dz), 1); });
    // gulls over the water
    K.gull.begin(); if (day) GULLS.forEach(function (o) { var a = o.ph + t * o.w, x = o.cx + Math.cos(a) * o.rad, z = o.cz + Math.sin(a) * o.rad, y = LOUGH + o.h + 3 * Math.sin(t * 0.2 + o.ph);
      o.X = x; o.Y = y; o.Z = z; if (Math.hypot(x - ex, z - ez) > 520) return; var tx = -Math.sin(a) * o.w, tz = Math.cos(a) * o.w; K.gull.put(x, y, z, o.s, ryOf(tx, tz), 1); });
    // swans and ducks, each leaving a ring behind it now and then as it goes
    function swimmer(o, kind, s, bob, roam, keep) { var d = Math.hypot(o.x - ex, o.z - ez); if (d > 300) return; var x0 = o.x, z0 = o.z; swim(o, dt, roam, keep);
      if (d < 70 && Math.hypot(o.x - x0, o.z - z0) > dt * 0.05) { o.wk = (o.wk || rnd()) - dt; if (o.wk < 0) { o.wk = 1.3 + rnd() * 0.6; ripple(o.x - Math.cos(o.a) * 0.3 * s, o.z + Math.sin(o.a) * 0.3 * s, 0.9 * s + 0.4, 2.6); } }
      kind.put(o.x, LOUGH - 0.02 + bob * Math.sin(t * 1.3 + o.hx), o.z, s, o.a, 1); }
    K.swan.begin(); K.cyg.begin(); SWANS.forEach(function (o) { swimmer(o, o.young ? K.cyg : K.swan, o.young ? 0.72 : 1, 0.015, 45, 2.5); });
    K.drake.begin(); K.hen.begin(); DUCKS.forEach(function (o) { swimmer(o, o.drake ? K.drake : K.hen, 1, 0.012, 22, 1.2); });
    // a fish rising: rings on the water near you
    fishT -= dt; if (fishT < 0) { fishT = 2.5 + rnd() * 5; if (W.waterDist && Math.abs(W.waterDist(ex, ez)) < 60) for (var k = 0; k < 6; k++) { var a = rnd() * 6.2832, d = 6 + rnd() * 30, x = ex + Math.cos(a) * d, z = ez + Math.sin(a) * d;
        if (water(x, z) < -1.5) { ripple(x, z, 1.4 + rnd() * 0.8, 3.2); ripple(x, z, 0.9 + rnd() * 0.4, 2.6, 0.45); break; } } }
    for (var i = RIP.length - 1; i >= 0; i--) { RIP[i].age += dt; if (RIP[i].age > RIP[i].life) RIP.splice(i, 1); }
    // jackdaws on the ground near you, outdoors in the day: a little group pecking about a lawn; too close (or running at them) and they
    //  are off, up and away - another group comes down somewhere else a while later
    groundT -= dt;
    if (!GROUND.length && groundT < 0 && outside && day) spawnGround(ex, ez);
    if (GROUND.length && (Math.hypot(GROUND[0].gx - ex, GROUND[0].gz - ez) > 90 || !day)) GROUND.length = 0;
    K.jack.begin(); var flush = false;
    GROUND.forEach(function (o) { var d = Math.hypot(o.x - ex, o.z - ez); if (d < 4.5 || (d < 9 && (m.speed || 0) > 3.5)) flush = true;
      o.t -= dt; if (o.t < 0) { o.t = 0.8 + rnd() * 2.5; o.hop = rnd() < 0.45 ? 0.35 : 0; o.a += (rnd() - 0.5) * 2; }
      if (o.hop > 0) { o.hop -= dt; var ax = Math.cos(o.a), az = -Math.sin(o.a); var nx = o.x + ax * dt * 1.1, nz = o.z + az * dt * 1.1; if (Math.hypot(nx - o.gx, nz - o.gz) < 4) { o.x = nx; o.z = nz; } }
      var gy = W.groundAt(o.x, o.z) || 0; K.jack.put(o.x, gy + 0.125 + (o.hop > 0 ? Math.abs(Math.sin(o.hop * 18)) * 0.05 : 0), o.z, 0.85, o.a, 1); });
    if (flush) { GROUND.forEach(function (o) { var aw = Math.atan2(o.z - ez, o.x - ex) + (rnd() - 0.5) * 0.8; FLUSH.push({ x: o.x, z: o.z, y: (W.groundAt(o.x, o.z) || 0) + 0.2, vx: Math.cos(aw) * (5 + rnd() * 3), vz: Math.sin(aw) * (5 + rnd() * 3), vy: 3 + rnd() * 2, life: 9 }); });
      GROUND.length = 0; groundT = 25 + rnd() * 30; if (BC.sfx && BC.sfx.flap) try { BC.sfx.flap(); } catch (e) { } }
    K.fly.begin(); for (i = FLUSH.length - 1; i >= 0; i--) { var f = FLUSH[i]; f.life -= dt; if (f.life < 0) { FLUSH.splice(i, 1); continue; }
      f.vy = Math.max(0.6, f.vy - dt * 0.5); f.x += f.vx * dt; f.z += f.vz * dt; f.y += f.vy * dt; K.fly.put(f.x, f.y, f.z, 0.85, ryOf(f.vx, f.vz), 1); }
    // bats: after dark, outdoors, a few hawking about you - quick and jinking, four to eight metres up
    K.bat.begin(); if (nt > 0.35 && outside) { while (BATS.length < (TOUCH ? 4 : 6)) BATS.push({ ph: rnd() * 6.283, f1: 0.7 + rnd() * 0.5, f2: 1.9 + rnd() * 1.4, f3: 0.5 + rnd() * 0.4, r: 6 + rnd() * 6, cx: null });
      BATS.forEach(function (o) { if (o.cx == null || Math.hypot(o.cx - ex, o.cz - ez) > 35) { var p = spot(ex, ez, 6, 20, false); if (!p) return; o.cx = p[0]; o.cz = p[1]; }
        var a = t * o.f1 + o.ph, x = o.cx + Math.cos(a) * o.r + 1.6 * Math.sin(t * o.f2 + o.ph), z = o.cz + Math.sin(a * 1.3) * o.r * 0.8 + 1.6 * Math.cos(t * o.f2 * 1.1 + o.ph), y = (W.groundAt(o.cx, o.cz) || 0) + 5.5 + 2 * Math.sin(t * o.f3 + o.ph) + 0.6 * Math.sin(t * o.f2 * 1.7);
        var dx = x - (o.px == null ? x - 1 : o.px), dz = z - (o.pz == null ? z : o.pz); o.px = x; o.pz = z; K.bat.put(x, y, z, 1, ryOf(dx, dz), 1); }); }
    // butterflies: by day, outdoors, a few over the grass about you - flitting, half a metre to a metre up
    K.bfA.begin(); K.bfB.begin(); if (nt < 0.25 && outside) { while (FLIES.length < (TOUCH ? 5 : 8)) FLIES.push({ ph: rnd() * 6.283, ph2: rnd() * 6.283, f: 0.5 + rnd() * 0.4, k: FLIES.length % 2, cx: null });
      FLIES.forEach(function (o) { if (o.cx == null || Math.hypot(o.cx - ex, o.cz - ez) > 30) { var p = spot(ex, ez, 4, 18, true); if (!p) return; o.cx = p[0]; o.cz = p[1]; }
        var x = o.cx + 1.6 * Math.sin(t * o.f + o.ph) + 0.35 * Math.sin(t * 3.1 + o.ph2), z = o.cz + 1.3 * Math.cos(t * o.f * 0.8 + o.ph2) + 0.35 * Math.cos(t * 2.7 + o.ph), y = (W.groundAt(x, z) || 0) + 0.75 + 0.3 * Math.sin(t * 1.9 + o.ph) + 0.12 * Math.sin(t * 5.3 + o.ph2);
        var dx = x - (o.px == null ? x - 1 : o.px), dz = z - (o.pz == null ? z : o.pz); o.px = x; o.pz = z; (o.k ? K.bfB : K.bfA).put(x, y, z, 1, ryOf(dx, dz), 1); }); }
    ['rook', 'gull', 'swan', 'cyg', 'drake', 'hen', 'jack', 'fly', 'bat', 'bfA', 'bfB'].forEach(function (k) { K[k].flush(); });
  }
  function spawnGround(ex, ez) {
    // (a clear spot 14-30 m off, ahead of you if possible: open ground - not in a building, not water, not on a road or a pitch, flat,
    //  nothing standing there)
    var yaw = me.yaw || 0, fwx = -Math.sin(yaw), fwz = -Math.cos(yaw), RP = BC.replica;
    for (var tries = 0; tries < 24; tries++) { var ang = (rnd() - 0.5) * 2.2, dist = 14 + rnd() * 16, c = Math.cos(ang), s = Math.sin(ang), dx = fwx * c - fwz * s, dz = fwx * s + fwz * c, x = ex + dx * dist, z = ez + dz * dist;
      if (W.inFoot && W.inFoot(x, z)) continue; if (water(x, z) < 3) continue; if (BC.clsAt && BC.clsAt(x, z) !== 0) continue; var g = W.groundAt(x, z); if (g == null || Math.abs(g - (W.groundAt(x + 2, z) || g)) > 0.25 || Math.abs(g - (W.groundAt(x, z + 2) || g)) > 0.25) continue;
      if (BC.PITCHES && BC.PITCHES.some(function (p) { return Math.hypot(x - p.x, z - p.z) < Math.max(p.X, p.Z) + 4; })) continue;
      if (RP && RP.nearAll && RP.nearAll(x, z, 3).some(function (q) { return q.kind !== 3 && q.kind !== 6 && q.y1 > g + 0.1 && q.y0 < g + 1.5; })) continue;
      var n = 3 + Math.floor(rnd() * 5); for (var k = 0; k < n; k++) GROUND.push({ gx: x, gz: z, x: x + (rnd() - 0.5) * 3, z: z + (rnd() - 0.5) * 3, a: rnd() * 6.283, t: rnd() * 2, hop: 0 });
      return; }
    groundT = 5; }

  function draw(Rr) { if (!ready) return; ['rook', 'gull', 'swan', 'cyg', 'drake', 'hen', 'jack', 'fly', 'bat', 'bfA', 'bfB'].forEach(function (k) { KINDS[k].draw(); }); }
  function alpha(Rr) { if (!ready || !RIP.length || !RING) return; var ex = me.x, ez = me.z;
    for (var i = 0; i < RIP.length; i++) { var o = RIP[i]; if (o.age < 0) continue; var u = o.age / o.life, r = 0.12 + (o.max - 0.12) * Math.sqrt(u); if (Math.abs(o.x - ex) > 70 || Math.abs(o.z - ez) > 70) continue;
      R.draw(RING, M4.trs(o.x, LOUGH + 0.03, o.z, 0, r * 2, 1, r * 2), [0.9, 0.94, 1, 0.3 * (1 - u) * Math.min(1, u * 8)]); } }
  var RING = null;
  BC.hooks = BC.hooks || [];
  BC.hooks.push({
    ready: function (rp) { try { R = rp.R; W = rp.W; me = rp.me; if (!R || !R.drawInst || !R.instX || !W || !W.groundAt) return;
      KINDS = { rook: new Kind(corvid('#18191c'), 40), gull: new Kind(gull(), 10), swan: new Kind(swan(false), 16), cyg: new Kind(swan(true), 8), drake: new Kind(mallard(true), 20), hen: new Kind(mallard(false), 20),
        jack: new Kind(corvid('#232428', '#6f747a', true), 10), fly: new Kind(corvid('#232428', '#6f747a'), 10), bat: new Kind(bat(), 8),
        bfA: new Kind(butterfly('#d9772a', '#c2552a'), 6), bfB: new Kind(butterfly('#f3f1e6', '#e9e7da'), 6) };
      RING = R.upload(ring());
      setup(); ready = true;
      if (BC.WILD) useWild(); else { var sc = document.createElement('script'); sc.src = 'data/wildlife.js'; sc.onload = function () { try { useWild(); } catch (e) { if (window.console) console.error('living', e); } }; sc.onerror = function () { }; document.head.appendChild(sc); }
    } catch (e) { if (window.console) console.error('living', e); } },
    update: function (m, dt, t) { try { update(m, dt, t); } catch (e) { if (window.console) console.error('living', e); ready = false; } },
    draw: function (Rr) { try { draw(Rr); } catch (e) { if (window.console) console.error('living', e); ready = false; } },
    alpha: function (Rr) { try { alpha(Rr); } catch (e) { if (window.console) console.error('living', e); ready = false; } } });
})(window.BC = window.BC || {});
