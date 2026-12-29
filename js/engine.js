/* School replica — tiny WebGL engine (no libraries, so it runs on C2k with nothing to download).
   Matrices, primitive meshes, a mesh builder that merges static scenery into one buffer,
   and a renderer with sun + sky lighting, fog and emissive glow. */
(function () {
  'use strict';
  var BC = window.BC = window.BC || {};

  // ---------- maths ----------
  var M4 = {
    ident: function () { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    mul: function (a, b) {
      var o = new Array(16);
      for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
      return o;
    },
    persp: function (fov, asp, n, f) {
      var t = 1 / Math.tan(fov / 2), nf = 1 / (n - f);
      return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0];
    },
    lookAt: function (e, c, u) {
      var zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
      var xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx; l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
      var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
        -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1];
    },
    // translate * rotY * rotX * rotZ * scale
    trs: function (x, y, z, ry, sx, sy, sz, rx, rz) {
      rx = rx || 0; rz = rz || 0; ry = ry || 0;
      if (sx === undefined) sx = 1; if (sy === undefined) sy = sx; if (sz === undefined) sz = sx;
      var cy = Math.cos(ry), sY = Math.sin(ry), cx = Math.cos(rx), sX = Math.sin(rx), cz = Math.cos(rz), sZ = Math.sin(rz);
      // R = Ry * Rx * Rz
      var r00 = cy * cz + sY * sX * sZ, r01 = -cy * sZ + sY * sX * cz, r02 = sY * cx;
      var r10 = cx * sZ, r11 = cx * cz, r12 = -sX;
      var r20 = -sY * cz + cy * sX * sZ, r21 = sY * sZ + cy * sX * cz, r22 = cy * cx;
      return [r00 * sx, r10 * sx, r20 * sx, 0, r01 * sy, r11 * sy, r21 * sy, 0, r02 * sz, r12 * sz, r22 * sz, 0, x, y, z, 1];
    },
    normal3: function (m) {   // inverse-transpose of upper 3x3, returned column-major
      var A = [[m[0], m[4], m[8]], [m[1], m[5], m[9]], [m[2], m[6], m[10]]];
      var C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
        var r1 = (r + 1) % 3, r2 = (r + 2) % 3, c1 = (c + 1) % 3, c2 = (c + 2) % 3;
        C[r][c] = A[r1][c1] * A[r2][c2] - A[r1][c2] * A[r2][c1];
      }
      var det = A[0][0] * C[0][0] + A[0][1] * C[0][1] + A[0][2] * C[0][2]; var inv = 1 / (det || 1);
      return [C[0][0] * inv, C[1][0] * inv, C[2][0] * inv, C[0][1] * inv, C[1][1] * inv, C[2][1] * inv, C[0][2] * inv, C[1][2] * inv, C[2][2] * inv];
    },
    ortho: function (l, r, b, t, n, f) { return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]; },
    inv: function (m) {
      var a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3], a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7], a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11], a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
      var b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12;
      var b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
      var det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; if (!det) return M4.ident(); det = 1 / det;
      return [(a11 * b11 - a12 * b10 + a13 * b09) * det, (a02 * b10 - a01 * b11 - a03 * b09) * det, (a31 * b05 - a32 * b04 + a33 * b03) * det, (a22 * b04 - a21 * b05 - a23 * b03) * det,
        (a12 * b08 - a10 * b11 - a13 * b07) * det, (a00 * b11 - a02 * b08 + a03 * b07) * det, (a32 * b02 - a30 * b05 - a33 * b01) * det, (a20 * b05 - a22 * b02 + a23 * b01) * det,
        (a10 * b10 - a11 * b08 + a13 * b06) * det, (a01 * b08 - a00 * b10 - a03 * b06) * det, (a30 * b04 - a31 * b02 + a33 * b00) * det, (a21 * b02 - a20 * b04 - a23 * b00) * det,
        (a11 * b07 - a10 * b09 - a12 * b06) * det, (a00 * b09 - a01 * b07 + a02 * b06) * det, (a31 * b01 - a30 * b03 - a32 * b00) * det, (a20 * b03 - a21 * b01 + a22 * b00) * det];
    },
    xform: function (m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; }
  };

  // ---------- primitives (non-indexed triangles: arrays of [x,y,z], [nx,ny,nz]) ----------
  function Prim() { this.p = []; this.n = []; }
  Prim.prototype.tri = function (a, b, c, na, nb, nc) { this.p.push(a, b, c); this.n.push(na, nb || na, nc || na); };
  Prim.prototype.quad = function (a, b, c, d, n) { this.tri(a, b, c, n); this.tri(a, c, d, n); };

  var cache = {};
  function box() {
    if (cache.box) return cache.box;
    var P = new Prim(), h = 0.5;
    var f = [
      [[h, -h, -h], [h, h, -h], [h, h, h], [h, -h, h], [1, 0, 0]],
      [[-h, -h, h], [-h, h, h], [-h, h, -h], [-h, -h, -h], [-1, 0, 0]],
      [[-h, h, -h], [-h, h, h], [h, h, h], [h, h, -h], [0, 1, 0]],
      [[-h, -h, h], [-h, -h, -h], [h, -h, -h], [h, -h, h], [0, -1, 0]],
      [[-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h], [0, 0, 1]],
      [[h, -h, -h], [-h, -h, -h], [-h, h, -h], [h, h, -h], [0, 0, -1]]
    ];
    f.forEach(function (q) { P.quad(q[0], q[1], q[2], q[3], q[4]); });
    return (cache.box = P);
  }
  function sphere(seg) {
    seg = seg || 14; var k = 'sph' + seg; if (cache[k]) return cache[k];
    var P = new Prim(), rings = Math.max(6, seg >> 1 | 0);
    function v(i, j) { var th = i / rings * Math.PI, ph = j / seg * Math.PI * 2; return [Math.sin(th) * Math.cos(ph) * 0.5, Math.cos(th) * 0.5, Math.sin(th) * Math.sin(ph) * 0.5]; }
    function nn(a) { return [a[0] * 2, a[1] * 2, a[2] * 2]; }
    for (var i = 0; i < rings; i++) for (var j = 0; j < seg; j++) {
      var a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1);
      if (i > 0) P.tri(a, c, b, nn(a), nn(c), nn(b));
      if (i < rings - 1) P.tri(a, d, c, nn(a), nn(d), nn(c));
    }
    return (cache[k] = P);
  }
  // cylinder from y=-0.5..0.5, radius top/bottom as fractions of 0.5
  function cyl(seg, rt, rb, caps) {
    seg = seg || 14; if (rt === undefined) rt = 1; if (rb === undefined) rb = 1; if (caps === undefined) caps = true;
    var k = 'cyl' + seg + '_' + rt + '_' + rb + caps; if (cache[k]) return cache[k];
    var P = new Prim(), R = 0.5, slope = (rb - rt) * R;
    for (var j = 0; j < seg; j++) {
      var a0 = j / seg * Math.PI * 2, a1 = (j + 1) / seg * Math.PI * 2;
      var c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      var b0 = [c0 * R * rb, -0.5, s0 * R * rb], b1 = [c1 * R * rb, -0.5, s1 * R * rb], t0 = [c0 * R * rt, 0.5, s0 * R * rt], t1 = [c1 * R * rt, 0.5, s1 * R * rt];
      var ny = slope, n0 = norm([c0, ny, s0]), n1 = norm([c1, ny, s1]);
      P.tri(b0, t1, b1, n0, n1, n1); P.tri(b0, t0, t1, n0, n0, n1);
      if (caps) {
        if (rt > 0) P.tri([0, 0.5, 0], t1, t0, [0, 1, 0]);
        if (rb > 0) P.tri([0, -0.5, 0], b0, b1, [0, -1, 0]);
      }
    }
    return (cache[k] = P);
  }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cone(seg) { return cyl(seg || 12, 0, 1, true); }
  function torus(seg, tube) {
    seg = seg || 18; tube = tube || 0.15; var k = 'tor' + seg + tube; if (cache[k]) return cache[k];
    var P = new Prim(), ts = 8, R = 0.5 - tube;
    function v(i, j) { var u = i / seg * Math.PI * 2, w = j / ts * Math.PI * 2; var cx = Math.cos(u), sx = Math.sin(u); return [[(R + tube * Math.cos(w)) * cx, tube * Math.sin(w), (R + tube * Math.cos(w)) * sx], [Math.cos(w) * cx, Math.sin(w), Math.cos(w) * sx]]; }
    for (var i = 0; i < seg; i++) for (var j = 0; j < ts; j++) {
      var a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1);
      P.tri(a[0], c[0], b[0], a[1], c[1], b[1]); P.tri(a[0], d[0], c[0], a[1], d[1], c[1]);
    }
    return (cache[k] = P);
  }
  function octa() {
    if (cache.oct) return cache.oct; var P = new Prim(), t = [0, .5, 0], b = [0, -.5, 0], r = [[.5, 0, 0], [0, 0, .5], [-.5, 0, 0], [0, 0, -.5]];
    for (var i = 0; i < 4; i++) { var a = r[i], c = r[(i + 1) % 4]; var n1 = norm(cross(sub(c, a), sub(t, a))); P.tri(a, t, c, [-n1[0], -n1[1], -n1[2]]); var n2 = norm(cross(sub(b, a), sub(c, a))); P.tri(a, c, b, [-n2[0], -n2[1], -n2[2]]); }
    return (cache.oct = P);
  }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  // ---------- mesh builder ----------
  // Materials (procedural textures in the shader):
  // 0 painted/plastic 1 grass 2 asphalt 3 paving 4 brick 5 plaster 6 wood 7 sand 8 water 9 metal
  // 10 glass 11 roof tiles 12 rock 13 foliage 14 bark 15 dark glossy tiles 16 concrete
  var MAT = { porcelain: 41, safety: 42, carpetT: 43, cladding: 44, toy: 28, toyMetal: 29, stone: 27, chrome: 25, gloss: 26, land: 24, blade: 17, paint: 0, grass: 1, asphalt: 2, paving: 3, brick: 4, plaster: 5, wood: 6, sand: 7, water: 8, metal: 9, glass: 10, roof: 11, rock: 12, leaf: 13, bark: 14, tile: 15, concrete: 16, ashlar: 18, render: 19, slate: 20, carpet: 21, ceiling: 22, ceilPlain: 23 , veneer: 30, fabric: 31, steel: 32, plastic: 33, ceramic: 34, mirror: 35, print: 36, laminate: 37, screen: 38, model: 39, mesh: 40, botPaint: 45, botMetal: 46, rubber: 47, wool: 48, cotton: 49, leather: 50, visor: 51 };   // (v479: 45-51 the characters' materials - js/sculpt.js, game/js/char.js)   // (v330: 36-38 read a picture from an atlas - js/classroom.js)
  // (v215: a builder's vertices kept in growable Float32Arrays, not plain arrays pushed one number at a time - the school's ten million
  //  corners went in four times faster, in half the memory, and go to the graphics card as they are. GA.push still takes any
  //  number of values, for the few places that add their own triangles)
  function GA(k) { this.a = new Float32Array(k || 768); this.n = 0; }
  GA.prototype.need = function (k) { var a = this.a; if (this.n + k > a.length) { var b = new Float32Array(Math.max(a.length * 2, this.n + k)); b.set(a.subarray(0, this.n)); this.a = b; } return this.a; };
  GA.prototype.push = function () { var k = arguments.length, a = this.need(k), n = this.n; for (var i = 0; i < k; i++) a[n + i] = arguments[i]; this.n = n + k; return this.n; };
  GA.prototype.data = function () { return this.a.subarray(0, this.n); };
  Object.defineProperty(GA.prototype, 'length', { get: function () { return this.n; } });
  function gaData(x) { return x && x.a instanceof Float32Array ? x.a.subarray(0, x.n) : x; }
  var ROTM = { 3: 1, 4: 1, 5: 1, 6: 1, 11: 1, 15: 1, 16: 1, 18: 1, 19: 1, 20: 1, 21: 1, 22: 1, 23: 1, 30: 1, 31: 1, 32: 1, 41: 1, 42: 1, 43: 1, 44: 1 };   // (the materials whose pattern follows a turned piece)
  function Builder() { this.p = new GA(); this.n = new GA(); this.c = new GA(1024); this.m = new GA(256); this.count = 0; this.mat = 0; }
  // one vertex: position, normal, colour (r, g, b, emissive), material
  Builder.prototype.v = function (x, y, z, nx, ny, nz, r, g, b, e, m) {
    var P = this.p, N = this.n, C = this.c, M = this.m, pa = P.need(3), pn = P.n, na = N.need(3), nn = N.n, ca = C.need(4), cn = C.n, ma = M.need(1);
    pa[pn] = x; pa[pn + 1] = y; pa[pn + 2] = z; P.n = pn + 3; na[nn] = nx; na[nn + 1] = ny; na[nn + 2] = nz; N.n = nn + 3;
    ca[cn] = r; ca[cn + 1] = g; ca[cn + 2] = b; ca[cn + 3] = e; C.n = cn + 4; ma[M.n++] = m; this.count++; };
  // (a builder can set its fine detail aside - anything no thicker than 12 cm across its second-largest side and under 3 m long:
  //  glazing bars, rails, pipes, trims, handles - into a second builder, drawn only near by: from further off it is under a pixel)
  BC.GA = GA;
  // (v330) a piece that shows part of a picture atlas (js/classroom.js): its corners carry their place in the picture in the colour's
  //  red and green (u, v) and one more number in blue; the material says which atlas and how it is shown (print, laminate, screen)
  Builder.prototype.addUV = function (prim, m, uv, extra, mat) {
    var f = this.fine, f0 = f ? f.c.n : 0; this.add(prim, m, [0, 0, extra || 0, 0], mat);
    var tg = f && f.c.n > f0 ? f : this, C = tg.c.a, K = prim.p.length, ic = tg.c.n - K * 4;
    for (var i = 0; i < K; i++) { C[ic + i * 4] = uv[i][0]; C[ic + i * 4 + 1] = uv[i][1]; }
    return this; };
  Builder.prototype.splitDetail = function (thick) { this.fine = new Builder(); this.fine._parent = this; this.fineT = thick || 0.12; return this; };
  function primExt(prim) { if (prim._ext) return prim._ext; var p = prim.p, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (var i = 0; i < p.length; i++) for (var k = 0; k < 3; k++) { if (p[i][k] < a[k]) a[k] = p[i][k]; if (p[i][k] > b[k]) b[k] = p[i][k]; }
    var e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; try { prim._ext = e; } catch (er) { } return e; }
  Builder.prototype.add = function (prim, m, col, mat) {
    if (this.fine && prim.p.length) { var ex = primExt(prim), d = [ex[0] * Math.hypot(m[0], m[1], m[2]), ex[1] * Math.hypot(m[4], m[5], m[6]), ex[2] * Math.hypot(m[8], m[9], m[10])].sort(function (u, v) { return v - u; });
      if (d[1] < this.fineT && d[0] < 3) { this.fine.mat = this.mat; this.fine.add(prim, m, col, mat); return this; } }
    var nm = m._n3 || M4.normal3(m), p = prim.p, n = prim.n;
    var r = col[0], g = col[1], b = col[2], e = col[3] || 0, mt = mat === undefined ? this.mat : mat;
    // (v267: a piece turned off the world's axes - the south-west wing stands 18 degrees round - carries its turn with its material,
    //  so its tiles, boards, ceiling grid, carpet, bricks and lights' grid run square to its own walls, not to the world's: 64 x the
    //  turn in 2-degree steps (mod 180) plus the material; square to the world, nothing added)
    if (ROTM[mt] && mt < 64 && (m[0] !== 1 || m[2] !== 0)) { var yw = Math.atan2(-m[2], m[0]), aa = ((yw % Math.PI) + Math.PI) % Math.PI, bq = Math.round(aa / 0.034906585);
      if (bq % 45 !== 0 && Math.abs(aa - bq * 0.034906585) < 0.006) mt += 64 * (bq + 1); }
    // (v215: the matrix and its normal matrix held in locals, and a square root for the length - Math.hypot is several times slower,
    //  and this runs for every corner of the whole school as it is built)
    var m0 = m[0], m1 = m[1], m2 = m[2], m4 = m[4], m5 = m[5], m6 = m[6], m8 = m[8], m9 = m[9], m10 = m[10], m12 = m[12], m13 = m[13], m14 = m[14];
    var a0 = nm[0], a1 = nm[1], a2 = nm[2], a3 = nm[3], a4 = nm[4], a5 = nm[5], a6 = nm[6], a7 = nm[7], a8 = nm[8], K = p.length;
    var OP = this.p.need(K * 3), ON = this.n.need(K * 3), OC = this.c.need(K * 4), OM = this.m.need(K), ip = this.p.n, iq = this.n.n, ic = this.c.n, im = this.m.n;
    for (var i = 0; i < K; i++, ip += 3, iq += 3, ic += 4, im++) {
      var v = p[i], w = n[i], vx = v[0], vy = v[1], vz = v[2], wx = w[0], wy = w[1], wz = w[2];
      OP[ip] = m0 * vx + m4 * vy + m8 * vz + m12; OP[ip + 1] = m1 * vx + m5 * vy + m9 * vz + m13; OP[ip + 2] = m2 * vx + m6 * vy + m10 * vz + m14;
      var nx = a0 * wx + a3 * wy + a6 * wz, ny = a1 * wx + a4 * wy + a7 * wz, nz = a2 * wx + a5 * wy + a8 * wz;
      var l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      ON[iq] = nx / l; ON[iq + 1] = ny / l; ON[iq + 2] = nz / l;
      OC[ic] = r; OC[ic + 1] = g; OC[ic + 2] = b; OC[ic + 3] = e;
      OM[im] = mt;
    }
    if (this.rec) {   // (v237: a record of each piece - where it went and how big - for the doorways' clearing: js/fitout.js)
      var ip0 = ip - K * 3, x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
      for (var q = ip0; q < ip; q += 3) { var qx = OP[q], qy = OP[q + 1], qz = OP[q + 2]; if (qx < x0) x0 = qx; if (qx > x1) x1 = qx; if (qy < y0) y0 = qy; if (qy > y1) y1 = qy; if (qz < z0) z0 = qz; if (qz > z1) z1 = qz; }
      var pe = primExt(prim), idm = m0 === 1 && m5 === 1 && m10 === 1 && m12 === 0 && m13 === 0 && m14 === 0;
      this.rec.push({ b: this, s: this.count, k: K, bb: [x0, y0, z0, x1, y1, z1], yaw: idm ? 0 : Math.atan2(-m2, m0), id: idm,
        hx: idm ? (x1 - x0) / 2 : pe[0] * Math.sqrt(m0 * m0 + m2 * m2) / 2, hz: idm ? (z1 - z0) / 2 : pe[2] * Math.sqrt(m8 * m8 + m10 * m10) / 2 }); }
    this.p.n = ip; this.n.n = iq; this.c.n = ic; this.m.n = im;
    if (K >= 6 && K <= 36) (this.trk || (this.trk = [])).push(this.count, K);   // (v257: a box-like piece, for unfight below)
    this.count += K;
    return this;
  };
  // (v257) coplanar faces: pieces built face to face in one plane - a sign on a panel, one wall piece over another, a strip of trim
  //  on a skirting - sit at exactly the same depth, and the screen shows now one, now the other, shimmering as the view moves
  //  (z-fighting). Before a builder goes to the graphics card its noted pieces' faces are read back from their corners; where two
  //  faces of different colour or material lie within 4 mm, facing the same way and overlapping, the smaller - the thing laid on the
  //  other - is lifted to stand 4.5 mm in front of it (stacked overlays a step each). A builder's fine detail is taken with it
  Builder.prototype.unfight = function () { return unfightAll([this]); };
  BC.unfightAll = function (list, opt) { return unfightAll(list, opt); };   // (several builders drawn together - the walls, the props, the furniture - taken as one)
  function unfightAll(list, opt) {   // (opt.dry: nothing moved - a count of the faces that still meet, within opt.tol, and where, for testing)
    opt = opt || {}; var dry = !!opt.dry, TOL = opt.tol || 0.0035, EX = dry ? [] : null, DEDUP = !!opt.dedupe;   // (opt.dedupe: a face lying wholly on one just like it is a double - taken out: two panes of glass in one place showed twice as dark)
    var t0 = (window.performance || Date).now(), BL = []; list.forEach(function (b) { if (!b) return; [b, b.fine].forEach(function (q) { if (q && (dry || !q._unf) && BL.indexOf(q) < 0) { if (!dry) q._unf = true; BL.push(q); } }); });
    if (!dry && window.__ufc0) window.__ufc0(BL);   // (a test's hook: what was there before)
    // (each face of a box is six corners in a row - two triangles a b c, a c d - all with one normal: read straight from the arrays)
    var cap = 0; BL.forEach(function (b) { var T = b.trk; if (T) for (var t = 1; t < T.length; t += 2) cap += (T[t] / 6) | 0; });
    if (cap < 2) return 0;
    var D = new Float32Array(cap * 16), FB = new Int8Array(cap), FV = new Int32Array(cap), FK = new Float64Array(cap), LV = new Int8Array(cap), nF = 0;
    BL.forEach(function (b, bi) { var T = b.trk; if (!T) return; var P = b.p.a, N = b.n.a, C = b.c.a, M = b.m.a;
      for (var t = 0; t < T.length; t += 2) { var s0 = T[t], K = T[t + 1]; if (K % 6) continue;
        for (var v = s0; v < s0 + K; v += 6) { var i3 = v * 3, nx = N[i3], ny = N[i3 + 1], nz = N[i3 + 2], ok = true;
          for (var q = 3; q < 18; q += 3) if (Math.abs(N[i3 + q] - nx) + Math.abs(N[i3 + q + 1] - ny) + Math.abs(N[i3 + q + 2] - nz) > 1e-4) { ok = false; break; }
          if (!ok) continue;
          var ax = P[i3], ay = P[i3 + 1], az = P[i3 + 2], cx = P[i3 + 6], cy = P[i3 + 7], cz = P[i3 + 8];
          if (Math.abs(P[i3 + 9] - ax) + Math.abs(P[i3 + 10] - ay) + Math.abs(P[i3 + 11] - az) > 1e-5 || Math.abs(P[i3 + 12] - cx) + Math.abs(P[i3 + 13] - cy) + Math.abs(P[i3 + 14] - cz) > 1e-5) continue;
          var ux = P[i3 + 3] - ax, uy = P[i3 + 4] - ay, uz = P[i3 + 5] - az, wx = P[i3 + 15] - ax, wy = P[i3 + 16] - ay, wz = P[i3 + 17] - az;
          var l1 = Math.sqrt(ux * ux + uy * uy + uz * uz), l2 = Math.sqrt(wx * wx + wy * wy + wz * wz);
          if (l1 < 0.06 || l2 < 0.06 || l1 * l2 < 0.012) continue;   // (a face under 11 cm square: its shimmer is a pixel or two)
          ux /= l1; uy /= l1; uz /= l1; wx /= l2; wy /= l2; wz /= l2; if (Math.abs(ux * wx + uy * wy + uz * wz) > 0.02) continue;   // (rectangles only)
          var o = nF * 16, mx = (ax + cx) / 2, my = (ay + cy) / 2, mz = (az + cz) / 2;
          D[o] = nx; D[o + 1] = ny; D[o + 2] = nz; D[o + 3] = mx; D[o + 4] = my; D[o + 5] = mz; D[o + 6] = ux; D[o + 7] = uy; D[o + 8] = uz; D[o + 9] = l1 / 2;
          D[o + 10] = wx; D[o + 11] = wy; D[o + 12] = wz; D[o + 13] = l2 / 2; D[o + 14] = l1 * l2; D[o + 15] = nx * mx + ny * my + nz * mz;
          var c4 = v * 4; FK[nF] = ((((M[v] * 512 + Math.round(C[c4 + 3] * 100)) * 256 + Math.round(C[c4 + 2] * 255)) * 256 + Math.round(C[c4 + 1] * 255)) * 256 + Math.round(C[c4] * 255));
          FB[nF] = bi; FV[nF] = v; nF++; } } });
    if (nF < 2) return 0;
    function hk(o, q) { return ((Math.round(D[o] * 50) + 50) * 10201 + (Math.round(D[o + 1] * 50) + 50) * 101 + (Math.round(D[o + 2] * 50) + 50)) * 1e6 + q + 500000; }
    function over(f, g) {   // (the area two faces in one plane share: exactly when their sides run the same ways, else by sampling)
      var dx = D[g + 3] - D[f + 3], dy = D[g + 4] - D[f + 4], dz = D[g + 5] - D[f + 5], gu = Math.abs(D[g + 6] * D[f + 6] + D[g + 7] * D[f + 7] + D[g + 8] * D[f + 8]), gv = Math.abs(D[g + 6] * D[f + 10] + D[g + 7] * D[f + 11] + D[g + 8] * D[f + 12]);
      if (gu > 0.999 || gv > 0.999) { var a = dx * D[f + 6] + dy * D[f + 7] + dz * D[f + 8], b2 = dx * D[f + 10] + dy * D[f + 11] + dz * D[f + 12], hu = gu > 0.999 ? D[g + 9] : D[g + 13], hv = gu > 0.999 ? D[g + 13] : D[g + 9];
        return Math.max(0, Math.min(D[f + 9], a + hu) - Math.max(-D[f + 9], a - hu)) * Math.max(0, Math.min(D[f + 13], b2 + hv) - Math.max(-D[f + 13], b2 - hv)); }
      var hit = 0; for (var p = 0; p < 6; p++) for (var q = 0; q < 6; q++) { var su = ((p + 0.5) / 3 - 1) * D[f + 9], sv = ((q + 0.5) / 3 - 1) * D[f + 13];
        var x = D[f + 3] + D[f + 6] * su + D[f + 10] * sv - D[g + 3], y = D[f + 4] + D[f + 7] * su + D[f + 11] * sv - D[g + 4], z = D[f + 5] + D[f + 8] * su + D[f + 12] * sv - D[g + 5];
        if (Math.abs(x * D[g + 6] + y * D[g + 7] + z * D[g + 8]) < D[g + 9] && Math.abs(x * D[g + 10] + y * D[g + 11] + z * D[g + 12]) < D[g + 13]) hit++; }
      return hit / 36 * D[f + 14]; }
    // (largest first: a face that lies within 6.5 mm (v325; was 4) of one already placed - and overlaps it - is lifted to stand 8 mm in front of it (v325: 4.5 mm was a single step of the depth buffer 100 m off - the far side of the pitches shimmered),
    //  and again if that brings it onto another: the overlay in front of what it is laid on. A face is filed by the plane it ends in.
    //  Within a plane, faces are filed by 4 m squares of ground: a whole storey's floor is one plane, and its thousands of pieces need
    //  not all meet; a face over 48 squares - a whole floor, a field, a long strip - goes on its plane's list of large ones instead,
    //  which every face looks through, and itself looks through the whole plane)
    var order = new Array(nF); for (var i = 0; i < nF; i++) order[i] = i; order.sort(function (a, b) { return D[b * 16 + 14] - D[a * 16 + 14] || a - b; });
    var n = 0, A = new Float64Array(nF), seen = new Int32Array(nF).fill(-1), GS = 4, H = new Map(), CT = dry ? TOL : 0.0065, STEP = 0.008, stamp = 0;
    function range(f) { var ex = Math.abs(D[f + 6]) * D[f + 9] + Math.abs(D[f + 10]) * D[f + 13] + 0.06, ez = Math.abs(D[f + 8]) * D[f + 9] + Math.abs(D[f + 12]) * D[f + 13] + 0.06;   // (v325: 6 cm over - a face on a wall standing on a square's edge, x = 8 say, lifted off it crossed into the next square and missed what it was lifted onto)
      var r = [Math.floor((D[f + 3] - ex) / GS), Math.floor((D[f + 3] + ex) / GS), Math.floor((D[f + 5] - ez) / GS), Math.floor((D[f + 5] + ez) / GS)];
      return (r[1] - r[0] + 1) * (r[3] - r[2] + 1) > 48 ? null : r; }
    var dups = 0;
    for (var oi = 0; oi < nF; oi++) { var fi = order[oi], f = fi * 16, rg = range(f), cur = D[f + 15], hit, dup = false;
      var test = function (L) { if (!L) return; for (var j = 0; j < L.length; j++) { var gi = L[j], g = gi * 16; if (seen[gi] === stamp) continue; seen[gi] = stamp;
          if (Math.abs(A[gi] - cur) >= CT || D[f] * D[g] + D[f + 1] * D[g + 1] + D[f + 2] * D[g + 2] < 0.9995) continue;
          if (FK[gi] === FK[fi]) { if (DEDUP && !dup && Math.abs(A[gi] - cur) < 0.002 && over(f, g) >= 0.9 * D[f + 14]) dup = true; continue; }
          if (A[gi] > hit && over(f, g) > 0.0025) { hit = A[gi]; if (EX && EX.length < (opt.max || 400)) EX.push([D[f + 3], D[f + 4], D[f + 5], D[f], D[f + 1], D[f + 2], FK[fi], FK[gi], Math.sqrt(D[f + 14]), A[gi] - cur]); } } };
      for (var it = 0; it < 10; it++) { hit = -1e9; stamp++; var qb = Math.round(cur / 0.005);
        for (var oq = qb - 1; oq <= qb + 1; oq++) { var HP = H.get(hk(f, oq)); if (!HP) continue;
          test(HP.get(-1));
          if (!rg) HP.forEach(function (L, ck) { if (ck !== -1) test(L); });
          else for (var cx = rg[0]; cx <= rg[1]; cx++) for (var cz = rg[2]; cz <= rg[3]; cz++) test(HP.get((cx + 2048) * 4096 + cz + 2048)); }
        if (dup && !dry) break;
        if (hit < -1e8) break;
        if (dry) { n++; break; }
        cur = hit + STEP; }
      if (dup && !dry) { var Pd = BL[FB[fi]].p.a, vd = FV[fi] * 3; for (var kd = 3; kd < 18; kd += 3) { Pd[vd + kd] = Pd[vd]; Pd[vd + kd + 1] = Pd[vd + 1]; Pd[vd + kd + 2] = Pd[vd + 2]; } dups++; continue; }
      A[fi] = cur; var lift = cur - D[f + 15];
      if (!dry && lift > 1e-6) { var P = BL[FB[fi]].p.a, v0 = FV[fi] * 3;
        for (var k = 0; k < 18; k += 3) { P[v0 + k] += D[f] * lift; P[v0 + k + 1] += D[f + 1] * lift; P[v0 + k + 2] += D[f + 2] * lift; }
        n++; }
      var hkey = hk(f, Math.round(cur / 0.005)), HP2 = H.get(hkey); if (!HP2) H.set(hkey, HP2 = new Map());
      var put = function (ck) { var L2 = HP2.get(ck); if (!L2) HP2.set(ck, L2 = []); L2.push(fi); };
      if (!rg) put(-1); else for (var cx2 = rg[0]; cx2 <= rg[1]; cx2++) for (var cz2 = rg[2]; cz2 <= rg[3]; cz2++) put((cx2 + 2048) * 4096 + cz2 + 2048); }
    if (dry) return { n: n, faces: nF, ex: EX };
    (BC.__unfight || (BC.__unfight = [])).push([n, nF, Math.round((window.performance || Date).now() - t0), dups]);
    if (window.__ufc) window.__ufc(BL);   // (a test's hook: tools look at what is left)
    return n; }
  // (v237) a recorded piece taken out again: its corners all moved onto its first, so its triangles have no area and draw nothing
  Builder.prototype.collapse = function (r) { var a = this.p.a, i0 = r.s * 3, i1 = (r.s + r.k) * 3, x = a[i0], y = a[i0 + 1], z = a[i0 + 2];
    for (var i = i0; i < i1; i += 3) { a[i] = x; a[i + 1] = y; a[i + 2] = z; } r.gone = true; };

  // ---------- shaders ----------
  var HP = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  var WIND = 'uniform float uGust; vec3 wind(vec3 w, float m){ if (m > 16.5 && m < 17.5) { float g = clamp(w.y, 0.0, 1.0) * 0.32 * (1.0 + 0.7 * uGust); float ph = uTime*2.1 + w.x*0.45 + w.z*0.31; w.x += (sin(ph) + 0.4*sin(ph*2.7)) * g; w.z += cos(ph*0.8 + w.x*0.2) * g * 0.6; return w; } if (m > 12.5 && m < 13.5) { float k = clamp(w.y - 1.5, 0.0, 4.0) * 0.035 * (1.0 + 1.3 * uGust * (0.65 + 0.35 * sin(uTime * 0.37 + w.x * 0.013))); w.x += sin(uTime*1.1 + w.x*0.09 + w.z*0.06) * k; w.z += cos(uTime*0.9 + w.z*0.08) * k * 0.7; } return w; }\n';
  // leaf cards: each foliage card carries a spray of leaves, cut out per pixel (u in the material's fraction, v and the spray's
  // density in the colour's alpha); leaves smaller than a pixel give way to the card's ragged outline so nothing shimmers
  var LEAFFN = [
    'float hL(vec2 p){ p = fract(p*vec2(233.34, 851.73)); p += dot(p, p+23.45); return fract(p.x*p.y); }',
    'float LV = 0.0, LT = 0.5;',
    'float leafField(vec2 q, float px, out float sh){ vec2 id = floor(q); float hit = 0.0; sh = 0.5;',   // (v358: leaves packed edge to edge over a clipped hedge's face - the leaf cards' shapes without the card)
    '  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 c = id + vec2(float(i), float(j)); float h = hL(c), h2 = hL(c + 17.31);',
    '    vec2 d = q - (c + 0.5 + (vec2(h, h2) - 0.5) * 0.8); float a = h * 6.2832; vec2 r = vec2(cos(a)*d.x + sin(a)*d.y, -sin(a)*d.x + cos(a)*d.y);',
    '    float L = 0.62 + 0.32*h2, t = clamp(r.x / L * 0.5 + 0.5, 0.0, 1.0), w = L * (0.4 + px*0.3) * sin(3.1416 * pow(t, 0.75)) + px*0.15;',
    '    if (abs(r.x) < L + px*0.2 && abs(r.y) < w) { hit = 1.0; sh = h2; } }',
    '  return hit; }',   // (v340: the leaf just hit - its veins, and how far out across it, for the colour pass)
    'float leafCard(vec2 uv, float cells, float px, out float sh){',
    '  vec2 q = uv * cells; vec2 id = floor(q); float hit = 0.0; sh = 0.5; LV = 0.0; LT = 0.5;',
    '  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {',
    '    vec2 c = id + vec2(float(i), float(j)); float h = hL(c), h2 = hL(c + 17.31);',
    '    vec2 d = q - (c + 0.5 + (vec2(h, h2) - 0.5) * 0.8);',
    '    float a = h * 6.2832; vec2 r = vec2(cos(a)*d.x + sin(a)*d.y, -sin(a)*d.x + cos(a)*d.y);',
    '    float L = 0.62 + 0.32*h2; float t = clamp(r.x / L * 0.5 + 0.5, 0.0, 1.0);',
    '    float w = L * (0.4 + px*0.3) * sin(3.1416 * pow(t, 0.75)) * (1.0 - 0.1 * (1.0 - min(px, 1.0)) * step(0.3, sin(t * 46.0 + h * 9.0))) + px*0.15;',   // (v340: a toothed edge, close to)
    '    if (abs(r.x) < L + px*0.2 && abs(r.y) < w) { hit = 1.0; sh = h2; float ay = abs(r.y);',
    '      LV = max(1.0 - smoothstep(0.0, 0.035 + px * 0.2, ay), (1.0 - smoothstep(0.0, 0.1, abs(fract(r.x * 3.2 - ay * 2.4) - 0.5))) * 0.45 * (1.0 - min(px, 1.0)) * step(0.06, ay));',   // (the midrib and side veins)
    '      LT = ay / max(w, 1e-3); }',
    '  }',
    '  float rr = length(uv - 0.5) * 2.0, edge = 0.8 + 0.2 * hL(floor(uv * 3.0) + 5.1);',
    '  return max(hit, step(1.2, px)) * step(rr, edge);',
    '}',
    // (v364) a conifer's needle spray: in each cell a frond lying along the branch (the card's u), a fine twig down its middle and the
    //  needles combed out either side, swept forward; far off (needles under a pixel) the fronds' soft outline only
    'float needleCard(vec2 uv, float cells, float px, out float sh){',
    '  vec2 q = uv * vec2(cells * 0.8, cells); vec2 id = floor(q); float hit = 0.0; sh = 0.5; LV = 0.0; LT = 0.5;',
    '  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {',
    '    vec2 c = id + vec2(float(i), float(j)); float h = hL(c + 3.7), h2 = hL(c + 21.9);',
    '    vec2 d = q - (c + 0.5 + (vec2(h, h2) - 0.5) * 0.7);',
    '    float a = (h - 0.5) * 0.9; vec2 r = vec2(cos(a)*d.x + sin(a)*d.y, -sin(a)*d.x + cos(a)*d.y);',
    '    float L = 0.85 + 0.3*h2, t = clamp(r.x / L, -1.0, 1.0);',
    '    float w = 0.44 * L * sqrt(max(0.0, 1.0 - t*t)) * (0.75 + 0.25 * (1.0 - t)) + px * 0.12, ay = abs(r.y);',
    '    float comb = step(fract((r.x - ay * 0.75) * 13.0 + h * 7.0), 0.55 + px * 0.9) * (1.0 - step(0.9 * w, ay) * step(0.5, fract(r.x * 29.0 + h)));',
    '    if (abs(r.x) < L && ay < w && (comb > 0.5 || ay < 0.035 + px * 0.2)) { hit = 1.0; sh = h2; LT = ay / max(w, 1e-3); LV = 1.0 - smoothstep(0.0, 0.03 + px * 0.2, ay); }',
    '  }',
    '  float rr = length((uv - 0.5) * vec2(1.7, 2.0)), edge = 0.85 + 0.15 * hL(floor(uv * 3.0) + 9.3);',
    '  return max(hit, step(1.2, px)) * step(rr, edge);',
    '}'].join('\n');
  var VS = HP + [
    'attribute vec3 aP; attribute vec3 aN; attribute vec4 aC; attribute float aM; attribute vec4 aI; attribute vec2 aJ;',   // (aI, aJ: an instance's place and scale, turn and tint - Renderer.drawInst)
    'uniform mat4 uPV; uniform mat4 uM; uniform mat3 uNM; uniform mat4 uLPV; uniform float uTime; uniform float uMatO; uniform float uNOff; uniform float uInst;',
    'varying vec3 vN; varying vec4 vC; varying vec3 vW; varying vec4 vL; varying float vM; varying vec3 vO;',   // (v479: vO - the point in the part's own frame, in metres: the characters' weave, flake and brushing stay on them as they move)
    'uniform vec3 uSunVS; uniform float uCloudVS; uniform float uRealVS; uniform float uCTv; varying float vCS;',   // (v359: the cloud shadows, worked out once a corner rather than once a pixel)
    'float vh(vec2 p){ p = fract(p*vec2(233.34, 851.73)); p += dot(p, p+23.45); return fract(p.x*p.y); }',
    'float vn2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(vh(i), vh(i+vec2(1.0,0.0)), f.x), mix(vh(i+vec2(0.0,1.0)), vh(i+vec2(1.0,1.0)), f.x), f.y); }',
    WIND,
    'void main(){ vec4 w; vec3 nn; vC = aC;',
    '  if (uInst > 0.5) { float ic = cos(aJ.x), is = sin(aJ.x); vec3 p = aP * aI.w;',
    // (v332) the animals' own motion (js/living.js), in the material's fraction on fabric (31): wings beat (31.14 a butterfly's, 31.25 steadily, 31.35 a gull's
    //  glide broken by a few beats) - more the further out along the wing - and a head dips to peck or dabble (30.7 - the fraction stays inside half a unit, so the material is still fabric)
    '    float fm = aM - floor(aM + 0.5);',
    '    if (fm > 0.1 && fm < 0.18) p.y += sin(uTime * 24.0 + aI.x * 3.1 + aI.z * 1.7) * abs(aP.z) * aI.w * 1.3;',
    '    if (fm > 0.2 && fm < 0.42) { bool gli = fm > 0.28; float fl = gli ? smoothstep(0.55, 0.9, sin(uTime * 0.45 + aI.x * 0.37 + aI.z * 0.21)) : 1.0; p.y += sin(uTime * (gli ? 6.0 : 13.0) + aI.x * 1.7 + aI.z * 2.3) * max(abs(aP.z) - 0.04, 0.0) * aI.w * 0.8 * fl; }',
    '    if (fm < -0.2 && fm > -0.4) { float pk = max(0.0, sin(uTime * 2.6 + aI.x * 2.1 + aI.z * 1.3)); pk = pk * pk * pk; p.y -= pk * 0.08 * aI.w; p.x += pk * 0.035 * aI.w; }',
    '    w = vec4(aI.xyz + vec3(p.x*ic + p.z*is, p.y, -p.x*is + p.z*ic), 1.0); nn = vec3(aN.x*ic + aN.z*is, aN.y, -aN.x*is + aN.z*ic); vC.rgb *= aJ.y; }',
    '  else { w = uM * vec4(aP,1.0); nn = uNM * aN; }',
    '  vO = uInst > 0.5 ? aP * aI.w : aP * vec3(length(uM[0].xyz), length(uM[1].xyz), length(uM[2].xyz));',
    '  vM = uMatO >= 0.0 ? uMatO : aM; w.xyz = wind(w.xyz, vM); vW = w.xyz; vN = normalize(nn); vL = uLPV * vec4(w.xyz + vN * uNOff, 1.0); gl_Position = uPV * w;',
    '  if (vM > 44.5 && vM < 51.5) vL.z -= 0.8 * length(vec3(uLPV[0][2], uLPV[1][2], uLPV[2][2]));',   // (v479: the characters' own materials look up the shadow from 0.8 m nearer the sun: the shade of a wall, a tree, a roof still falls on them, but a robot no longer shades itself in streaks from a shadow map far coarser than its plates and folds)
    '  vCS = 1.0; if (uRealVS > 0.0 && uSunVS.y > 0.05) { vec2 cq = (w.xz + uSunVS.xz * (1200.0 - w.y) / uSunVS.y) / 1200.0 * 1.6 + vec2(uCTv*0.012, uCTv*0.004);',
    '    float ccr = (vn2(cq * 1.7) * 0.55 + vn2(cq * 3.9 + 4.0) * 0.3 + vn2(cq * 9.1 + 9.0) * 0.15) * 1.18; vCS = 1.0 - 0.72 * smoothstep(0.5 - uCloudVS * 0.25, 0.85, ccr) * uRealVS; } }'
  ].join('\n');
  var NOISE = [
    'float h21(vec2 p){ p = fract(p*vec2(233.34, 851.73)); p += dot(p, p+23.45); return fract(p.x*p.y); }',
    'float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x), mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x), f.y); }',
    'float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<4;i++){ s+=a*n2(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return s; }',
    // (v387) raindrops landing on water: in each 0.4 m cell a ring spreads and fades, two layers of cells so they overlap; gives a
    //  tilt for the surface's normal
    'vec2 rip(vec2 q, float t){ vec2 s = vec2(0.0); for (int k = 0; k < 2; k++) { vec2 g = q * 2.4 + float(k) * 17.3; vec2 ci = floor(g); vec2 cf = fract(g) - 0.5;',
    '  float hh = h21(ci + float(k) * 31.0); vec2 d = cf - (vec2(hh, fract(hh * 37.1)) - 0.5) * 0.5; float r = length(d);',
    '  float ph = fract(t * 1.3 + hh * 9.0), w = (r - ph * 0.42) * 13.0, a = exp(-w * w) * (1.0 - ph) * (1.0 - ph); s += d / max(r, 0.001) * a * sin(w * 1.6); } return s; }',
    // random rubble: the stones a jittered grid's nearest points (scaled long - stones bedded flat), the mortar the gap between
    //  a stone and its neighbour; returns (gap, stone id, the stone's own edge rounding)
    'vec3 rubbleV(vec2 q){ q += vec2(n2(q*0.61), n2(q*0.61 + 5.3))*0.55 - 0.27; vec2 ci = floor(q), cf = fract(q); float d1 = 8.0, d2 = 8.0; vec2 id1 = ci;',   // (warped, so no straight courses)
    '  for (int j = -1; j <= 1; j++) { for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)); vec2 c = ci + g; vec2 o = vec2(h21(c), h21(c + 17.3)); float w = h21(c + 3.1); vec2 rr = (g + 0.08 + 0.84*o - cf) * vec2(1.0, 1.3); float d = dot(rr, rr) - 0.42*w*w*w; if (d < d1) { d2 = d1; d1 = d; id1 = c; } else if (d < d2) { d2 = d; } } }',   // (each stone weighted: a few big blocks swallow their neighbours, the rest stay small)
    '  return vec3(d2 - d1, h21(id1), d1); }',
    'vec3 rubbleAt(vec2 u){ return rubbleV(u / vec2(0.42, 0.26)); }',   // (one scale: the weights already give big blocks among small - kept light, as the one shader is compiled for everything)
    'vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }',
    'vec3 toLin(vec3 c){ return c*c; }'
  ].join('\n');
  // per-pixel footprint for anti-aliased procedural detail (OES_standard_derivatives where available)
  var DD_ON = '#extension GL_OES_standard_derivatives : enable\n';
  var FWU_DD = '#define FWU(u) length(fwidth(u))\n#define FWO(u) length(fwidth(u))\n#define DDB 1\n', FWU_NO = '#define FWU(u) (length(uCam - vW) * 0.0016)\n#define FWO(u) (length(uCam - vW) * 0.0016)\n';
  var FSMAIN = [
    'varying vec3 vN; varying vec4 vC; varying vec3 vW; varying vec4 vL; varying float vM; varying vec3 vO;',
    'varying float vCS;',
    'uniform vec4 uTint; uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uZenith; uniform float uCloud; uniform float uWet; uniform float uRain; uniform float uGustF; uniform float uSnow; uniform float uFrost; uniform float uCTf; uniform vec4 uPit[3]; uniform vec4 uPitX; uniform vec4 uPitY; uniform sampler2D uAtA; uniform sampler2D uAtB; uniform float uAtOn; uniform vec3 uClk; uniform vec3 uClkC; uniform sampler2D uAtC; uniform float uAtCOn;',
    'uniform vec3 uFog; uniform vec2 uFogR; uniform vec3 uCam; uniform float uGlow; uniform float uTime; uniform float uClip; uniform vec2 uFade; uniform float uMist; uniform float uNearF;',
    'uniform float uReal; uniform sampler2D uMk; uniform sampler2D uMk2; uniform sampler2D uMk3; uniform vec4 uMkR; uniform vec4 uMkR3; uniform float uMkOn;',
    'uniform sampler2D uDet1; uniform sampler2D uDet2; uniform sampler2D uDet3; uniform float uDetN;',
    '#ifdef GMASK',   // (v346) the grass map (lawn or long grass, how thick) - the same one the blades grow from
    'uniform sampler2D uGM; uniform vec3 uGMB;',
    '#endif',
    '#ifdef PHOTO',   // (v337) the photo-scanned surfaces (data/photos.js): colour and relief / roughness / occlusion atlases, each surface's cell and size
    'uniform sampler2D uPhA; uniform sampler2D uPhD; uniform float uPhOn;',
    '#endif',   // (v263: the photo-real look's maps - js/realism.js)
    'uniform sampler2D uShadow; uniform sampler2D uLand; uniform vec4 uLandR; uniform float uLandOn; uniform float uShadowOn; uniform float uPCF; uniform float uShadowTexel; uniform float uNight; uniform float uSK; uniform float uToon; uniform float uFlat; uniform float uRim; uniform float uWall; uniform float uCool; uniform float uPaint;',
    NOISE, LEAFFN,
    'float hgt(float m, vec2 u){',
    '  if (m == 4.0) { vec2 b = u / vec2(0.225, 0.075); b.x += 0.5*mod(floor(b.y),2.0); vec2 f = fract(b); return smoothstep(0.0,0.08,f.x)*smoothstep(1.0,0.92,f.x)*smoothstep(0.0,0.16,f.y)*smoothstep(1.0,0.84,f.y)*0.85 + 0.15*n2(u*11.0); }',
    '  if (m == 18.0) { vec2 b = u / vec2(1.15, 0.46); b.x += 0.37*mod(floor(b.y),3.0); vec2 f = fract(b); return smoothstep(0.0,0.03,f.x)*smoothstep(1.0,0.97,f.x)*smoothstep(0.0,0.07,f.y)*smoothstep(1.0,0.93,f.y)*0.8 + 0.2*n2(u*6.0+n2(u*2.0)); }',
    '  if (m == 3.0 || m == 15.0) { float ts = m == 3.0 ? 1.1 : 1.6; vec2 b = u/ts; if (m == 3.0) b.x += 0.5*mod(floor(b.y),2.0); vec2 f = fract(b); return smoothstep(0.0,0.04,f.x)*smoothstep(1.0,0.96,f.x)*smoothstep(0.0,0.04,f.y)*smoothstep(1.0,0.96,f.y)*0.9 + 0.1*n2(u*8.0); }',
    // (v258: each course's step down rounded over its last tenth - a hard step bent the light right round in one pixel's width, and
    //  a roof seen across the playground glittered with a white dot at every tile, flickering as you moved)
    '  if (m == 20.0) { vec2 r = u / vec2(0.32, 0.24); r.x += 0.5*mod(floor(r.y),2.0); vec2 f = fract(r); return f.y*0.7*smoothstep(1.0,0.9,f.y) + 0.3*smoothstep(0.0,0.06,f.x)*smoothstep(1.0,0.94,f.x); }',
    '  if (m == 11.0) { vec2 r = u / vec2(0.45, 0.35); r.x += 0.5*mod(floor(r.y),2.0); vec2 f = fract(r); return f.y*0.8*smoothstep(1.0,0.9,f.y) + 0.2*smoothstep(0.0,0.08,f.x)*smoothstep(1.0,0.95,f.x); }',
    '  if (m == 6.0) { float pl = fract(u.y*3.0); return smoothstep(0.0,0.08,pl)*smoothstep(1.0,0.92,pl)*0.8 + 0.2*n2(vec2(u.x*0.8, u.y*60.0)); }',
    '  if (m == 2.0) return n2(u*22.0)*0.6 + n2(u*60.0)*0.4;',
    '  if (m == 5.0 || m == 16.0 || m == 19.0) return n2(u*13.0)*0.6 + n2(u*41.0)*0.4;',
    '  return 1.0; }',
    'float unpack(vec4 c){ return dot(c, vec4(1.0, 1.0/255.0, 1.0/65025.0, 1.0/16581375.0)); }',
    'float shadow(vec3 n){',
    '  if (uShadowOn < 0.5) return 1.0;',
    '  vec3 p = vL.xyz / vL.w * 0.5 + 0.5;',
    '  if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0 || p.z > 1.0) return 1.0;',
    '  float ndl = max(dot(n, uSun), 0.0), bias = (0.06 + 0.28 * (1.0 - ndl) * (1.0 - ndl)) * uSK;',
    '  float s = 0.0; vec2 tc = p.xy / uShadowTexel - 0.5, fr = fract(tc), b0 = (floor(tc) + 0.5) * uShadowTexel;',   // (a smooth 3x3 tent: 4x4 taps weighted bilinearly - soft, even edges, no stair-steps)
    '  if (uPCF < 0.5) {',   // (on a slow device: four taps, blended bilinearly - still smooth-edged, a quarter of the work)
    '    float a0 = (p.z - bias > unpack(texture2D(uShadow, b0))) ? 0.0 : 1.0, a1 = (p.z - bias > unpack(texture2D(uShadow, b0 + vec2(uShadowTexel, 0.0)))) ? 0.0 : 1.0;',
    '    float a2 = (p.z - bias > unpack(texture2D(uShadow, b0 + vec2(0.0, uShadowTexel)))) ? 0.0 : 1.0, a3 = (p.z - bias > unpack(texture2D(uShadow, b0 + vec2(uShadowTexel)))) ? 0.0 : 1.0;',
    '    float sb = mix(mix(a0, a1, fr.x), mix(a2, a3, fr.x), fr.y); vec2 e2 = smoothstep(0.0, 0.08, p.xy) * smoothstep(1.0, 0.92, p.xy); return mix(1.0, sb, e2.x * e2.y); }',
    '  for (int x = -1; x <= 2; x++) for (int y = -1; y <= 2; y++) {',
    '    float d = unpack(texture2D(uShadow, b0 + vec2(float(x), float(y)) * uShadowTexel));',
    '    float wx = x == -1 ? 1.0 - fr.x : (x == 2 ? fr.x : 1.0), wy = y == -1 ? 1.0 - fr.y : (y == 2 ? fr.y : 1.0);',
    '    s += ((p.z - bias > d) ? 0.0 : 1.0) * wx * wy;',
    '  }',
    '  s /= 9.0;',
    '  vec2 e = smoothstep(0.0, 0.08, p.xy) * smoothstep(1.0, 0.92, p.xy);',
    '  return mix(1.0, s, e.x * e.y);',
    '}',
    'vec3 skyCol(vec3 d){ float t = clamp(d.y, 0.0, 1.0); return mix(uFog, uZenith, pow(t, 0.55)); }',
    // (v263) the light from the LED panels in the suspended ceiling, yc metres up: the nine nearest panels (600 x 1200 mm, one every
    //  2.4 m by 1.8 m - the same grid the ceiling draws them in), each a soft downlight: the light falls off with distance, lands square
    //  on what faces it and leaves what faces away (a wall's other side) unlit
    'float gCr = 1.0; float gSr = 0.0; vec2 rotQ(vec2 v){ return vec2(v.x*gCr - v.y*gSr, v.x*gSr + v.y*gCr); }',
    // (v426) after dark, which rooms' lights are on: the odd one the cleaners are in (a 9 m cell, by its hash) - and, as the school's
    //  movement sensors do, every room on your floor round you (the cells whose middles are within 16 m, dimming off by 24 m)
    'float rmOn(vec2 q, float py){ vec2 c = floor(q / 9.0); float st = floor(py / 4.15); float on = step(0.72, h21(c + st * 7.3));',
    '  float nr = step(abs(floor((uCam.y + 0.1) / 4.15) - st), 0.5) * (1.0 - smoothstep(16.0, 24.0, length((c + 0.5) * 9.0 - rotQ(uCam.xz)))); return max(on, nr); }',
    'float ledAt(vec3 p, vec3 n, float yc){ float s = 0.0; vec2 c0 = floor((p.xz - vec2(0.3, 0.6)) / vec2(2.4, 1.8) + 0.5);',
    '  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 c = (c0 + vec2(float(i), float(j))) * vec2(2.4, 1.8) + vec2(0.3, 0.6);',
    '    vec3 L = vec3(c.x - p.x, yc - p.y, c.y - p.z); float d2 = dot(L, L) + 0.0001; vec3 Ln = L * inversesqrt(d2);',
    '    s += max(dot(n, Ln), 0.0) * max(Ln.y, 0.0) / (d2 + 0.7); }',
    '  return s; }',
    // (v266) the HD detail for a material: (value, how much it shades the colour, how much it bends the light), from the detail maps at
    //  life size; mid grey changes nothing. Not on what moves (the robots) or what has its own fine pattern (leaves, bark, water, glass)
    'vec3 detailAt(float m, vec2 uv, vec3 p, vec3 n){',
    '  vec2 ue = abs(n.y) > 0.6 ? p.xz : uv;',
    '  if (m == 5.0 || m == 19.0) return vec3(texture2D(uDet1, uv / 1.3).r, 0.42, 0.5);',
    '  if (m == 16.0) return vec3(texture2D(uDet1, uv / 2.2).g, 0.6, 0.9);',
    '  if (m == 6.0) return vec3(texture2D(uDet1, ue / vec2(1.1, 1.1)).b, 0.55, 0.45);',
    '  if (m == 2.0) return vec3(texture2D(uDet1, uv / 1.7).a, 0.75, 1.4);',
    '  if (uDetN < 1.5) return vec3(0.5, 0.0, 0.0);',
    '  if (m == 3.0 || m == 18.0 || m == 27.0 || m == 12.0 || m == 7.0 || m == 20.0 || m == 11.0) return vec3(texture2D(uDet2, uv / (m == 20.0 || m == 11.0 ? 0.9 : 1.5)).r, 0.6, 1.0);',
    '  if (m == 1.0) return vec3(texture2D(uDet2, uv / 1.1).g, 0.72, 0.9);',
    '  if (m == 21.0) return vec3(texture2D(uDet2, uv / 0.8).b, 0.5, 0.8);',
    '  if (m == 9.0) return vec3(texture2D(uDet2, uv / 0.7).a, 0.45, 0.5);',
    '  if (uDetN < 2.5) return vec3(0.5, 0.0, 0.0);',
    '  if (m == 4.0) return vec3(texture2D(uDet3, uv / 0.8).r, 0.55, 1.1);',
    '  if (m == 15.0) return vec3(texture2D(uDet3, uv / 1.6).g, 0.5, 0.3);',
    '  if (m == 22.0) return vec3(texture2D(uDet3, p.xz / 1.2).b, 0.7, 0.9);',
    '  return vec3(0.5, 0.0, 0.0); }',
    // (a surface-gradient bump: the detail's change across the pixel bends the normal - no extra lookups)
    '#ifdef DDB',
    'vec3 bumpN(vec3 n, float h, float k){ vec3 dpx = dFdx(vW), dpy = dFdy(vW); float dhx = dFdx(h), dhy = dFdy(h); vec3 r1 = cross(dpy, n), r2 = cross(n, dpx); float det = dot(dpx, r1);',
    '  if (abs(det) < 1e-9) return n; vec3 g = sign(det) * (dhx * r1 + dhy * r2); return normalize(abs(det) * n - k * g); }',
    '#endif',
    '#ifdef PHOTO',
    '//PHSEL',
    '#endif',
    'void main(){ if (vW.y > uClip) discard; if (uNearF > 0.0 && length(vW - uCam) < uNearF) discard; if (uFade.y > 0.0) { float fq = (length(vW - uCam) - uFade.x) / (uFade.y - uFade.x); if (fq > 0.0 && fq > fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard; } if (uClip < 1e4 && !gl_FrontFacing) { gl_FragColor = vec4(0.09, 0.09, 0.11, 1.0); return; }',
    '  vec3 n = normalize(vN);',
    '  vec3 base = toLin(vC.rgb * uTint.rgb);',
    '  float vq = floor(vM + 0.5), rq = floor(vq / 64.0 + 0.001), m = vq - rq * 64.0;',
    '  float mPh = m; if (m > 40.5 && m < 42.5) m = 15.0; else if (m > 42.5 && m < 43.5) m = 21.0; else if (m > 43.5 && m < 44.5) m = 9.0;',   // (v418: the floor finishes - large porcelain tiles and safety vinyl are vinyl, carpet tiles carpet, each with its own photograph)
    '  if (rq > 0.5) { float ra = (rq - 1.0) * 0.034906585; gCr = cos(ra); gSr = sin(ra); }',   // (v267: a turned piece's pattern turned with it)
    '  vec3 p = vW;',
    '  vec2 qPr = rotQ(p.xz), qNr = rotQ(n.xz);',
    '  vec2 uvH = qPr;',
    '  vec2 uvW = abs(qNr.x) > abs(qNr.y) ? vec2(qPr.y, p.y) : vec2(qPr.x, p.y);',
    '  vec2 uv = abs(n.y) > 0.6 ? uvH : uvW;',
    '  float fwv = FWU(uv);',   // world units covered by one pixel: fine patterns fade out before they can shimmer
    '  float lodF = smoothstep(0.035, 0.12, fwv), lodM = smoothstep(0.09, 0.3, fwv);',
    '  vec3 flat0 = toLin(vC.rgb * uTint.rgb);',
    '  float wcov = 1.0;',   // (v356: how much of a wire mesh fence's panel is wire, here)
    '  float spec = 0.12; float shin = 24.0; float refl = 0.0; float ao = 1.0; float wrap = 0.0; vec3 emis = vec3(0.0); float tl = 0.0; float inF = 0.0; float eM = 0.0;',
    '  if (m == 24.0) { vec3 lc = uLandOn > 0.5 ? texture2D(uLand, (p.xz - uLandR.xy) * uLandR.zw).rgb : vC.rgb;',   // the country round about: its ground's colour from the aerial photograph (data/land.jpg)
    '    float gq = smoothstep(-0.02, 0.035, lc.g - max(lc.r, lc.b)); base = toLin(lc * uTint.rgb) * vec3(1.06, 1.04, 1.06); flat0 = base; m = gq > 0.45 ? 1.0 : 2.0; }',
    // (v337) photo-scanned surfaces: brick, slate and tiled roofs, paving, tarmac, concrete and carpet take their grain, joints and
    //  variation from real photographs (ambientCG, CC0) - each keeps its own colour, the photograph's divided by its average - with the
    //  photograph's relief bending the light and its roughness setting the shine; read with explicit gradients so the repeat has no
    //  seam, and easing to the plain colour where a tile shrinks to a few pixels
    '  float phK = -1.0; vec4 phC = vec4(0.0), phP = vec4(0.0), phR = vec4(0.0); vec3 phM = vec3(1.0);',
    '#ifdef PHOTO',
    '  if (uPhOn > 0.5) phK = phSel(mPh, n, dot(base, vec3(0.3, 0.59, 0.11)), phC, phP, phR, phM);',
    '  if (phK >= 0.0) {',
    '    vec2 tu = (m == 14.0 ? vec2(atan(n.z, n.x) * 0.3183 * phC.z, p.y) : (m == 30.0 && abs(n.y) < 0.6) ? uvW.yx : uv) / phC.zw, gx = dFdx(tu), gy = dFdy(tu);',   // (bark wraps round the trunk, twice; a door's veneer grain runs up it)
    '    if (m == 14.0) { vec2 tw = vec2(atan(-n.z, -n.x) * 0.3183, 0.0), wx = dFdx(tw), wy = dFdy(tw); if (abs(wx.x) < abs(gx.x)) gx.x = wx.x; if (abs(wy.x) < abs(gy.x)) gy.x = wy.x; }',   // (no seam where the angle wraps)
    '    float gA = sqrt(max(dot(gx, gx), dot(gy, gy))), gB = sqrt(max(min(dot(gx, gx), dot(gy, gy)), 1e-12)), gE = gA / min(gA / gB, 8.0);',   // (v347: the level the 8x anisotropic filter really reads at - a road ahead keeps its grain far longer)
    '    float lod = log2(max(gE * PHS.x, 1e-4)), sc = exp2(min(0.0, PHS.y - lod));',
    '    float pw = 1.0 - smoothstep(PHS.y - 0.6, PHS.y + 0.9, lod);',
    '    vec2 at = phC.xy + fract(tu) * PHS.zw; gx *= sc * PHS.zw; gy *= sc * PHS.zw;',
    '    vec3 pal = texture2DGradEXT(uPhA, at, gx, gy).rgb, pdq = texture2DGradEXT(uPhD, at, gx, gy).rgb;',
    '    vec3 prt = toLin(pal) / max(phM, vec3(0.002)); prt = mix(vec3(dot(prt, vec3(0.3, 0.59, 0.11))), prt, phR.y);',   // (the photograph's light and dark, its hues only in part: a buff brick stays buff)
    '    base *= mix(vec3(1.0), prt, pw * phR.x);',
    '    base *= 1.0 + (fbm(uv * 0.07) - 0.5) * 0.14 * phR.x;',   // (big soft patches: no two tiles of a wall or a car park quite alike)
    '    n = bumpN(n, (pdq.r - 0.5) * phP.x * pw, 1.0);',
    '    float prg = mix(phP.y, phP.z, pdq.g); spec = mix(0.45, 0.015, prg); shin = mix(60.0, 5.0, prg); ao *= mix(1.0, pdq.b, phP.w * pw);',
    '    if (m == 6.0) { refl = mix(0.06, 0.0, prg); }',   // (a polished floor shows a soft sheen of the room)
    '    if (m == 15.0) { refl = mix(0.22, 0.04, prg); spec = max(spec, 0.4); shin = max(shin, 50.0); }',   // (sealed vinyl: the corridor lights in it)
    '    if ((m == 4.0 || m == 18.0 || m == 19.0) && abs(n.y) < 0.6) { base *= 1.0 - (m == 19.0 ? 0.14 : 0.18)*smoothstep(0.45, 0.85, fbm(vec2(uvW.x*0.5, uvW.y*0.05))) * smoothstep(3.0, 0.0, fract(p.y/5.4)*5.4 - 0.2); }',   // rain run-off below the sills (v362: on render and sandstone too)
    '    if (m == 21.0) { vec2 ct = floor(uv / 0.5); base *= 1.0 + (mod(ct.x + ct.y, 2.0) - 0.5) * 0.07 * (1.0 - lodM); }',   // carpet tiles laid with their pile turned each to each
    '    if (m == 3.0 || m == 2.0) { spec *= 1.4; }',
    '    if (m == 14.0 && vC.r > 0.72) { base = mix(base, toLin(vC.rgb) * uTint.rgb * (0.9 + 0.1 * pdq.r), 0.72); n = normalize(mix(n, vN, 0.6)); }',   // (v365: a birch - its smooth white bark, little of the furrowed photograph)
    '    if (m == 14.0) {',
    '    if (vC.r > 0.72) { float bA = atan(n.z, n.x), le = step(0.74, n2(vec2(bA * 3.0, p.y * 26.0))) * step(0.45, n2(vec2(bA * 11.0, p.y * 2.5))), dp = smoothstep(0.62, 0.74, fbm(vec2(bA * 1.6, p.y * 0.9) + 3.1));',   // (v365) a birch's bark: dark lenticels in short level dashes, black rough patches here and there
    '      base *= (1.0 - 0.7 * le * (1.0 - lodF)) * (1.0 - 0.82 * dp); spec = 0.08; }',
    '    }',
    '    if (m == 27.0 || m == 12.0) { float mo = smoothstep(0.35, 0.9, n.y) * smoothstep(0.45, 0.75, fbm(p.xz * 1.7 + p.y)); base = mix(base, base * vec3(0.55, 0.72, 0.42), mo * 0.7); }',   // (moss and lichen on the stones' tops)
    '  } else',
    '#endif',
    '  if (m == 1.0) {', // grass: mixed sward, dry and lush patches, clover, blade grain, mowing stripes on the school lawns
    '    float big = fbm(uv*0.03), mid = fbm(uv*0.22), patchy = n2(uv*0.9);',
    '    vec3 lush = base*vec3(0.9,1.02,0.86), dry = base*vec3(1.38,1.14,0.6), dark = base*vec3(0.55,0.72,0.62);',
    '    vec3 g = mix(lush, dry, smoothstep(0.42,0.8,big)*0.95);',
    '    g = mix(g, dark, smoothstep(0.48,0.85,mid)*0.72);',
    '    g *= 0.74 + 0.4*patchy; g *= 0.84 + 0.3*fbm(uv*0.08 + 5.0);',   // (a real lawn's mottle: drier and lusher patches, darker hollows, at several scales)   // (a real lawn's mottle: drier and lusher patches, darker hollows, at several scales)
    '    float grain = n2(vec2(uv.x*38.0 + n2(uv*3.0)*4.0, uv.y*9.0)) * 0.6 + h21(floor(uv*26.0)) * 0.4;',   // blades
    '    g *= 1.0 + (grain - 0.5) * 0.34 * (1.0 - lodF) * (1.0 - 0.75 * uReal * step(0.5, uDetN));',   // (v336: the detail map's blades do this in the photo-real look)
    '    float clover = smoothstep(0.72, 0.8, n2(uv*2.3 + 11.0)) * (1.0 - lodM);',
    '    g = mix(g, base*vec3(0.7,0.95,0.62), clover*0.5);',
    '    g = mix(vec3(dot(g, vec3(0.3,0.59,0.11))), g, 0.82 - 0.06*uReal) * (0.74 - 0.08*uReal) * mix(vec3(1.0), vec3(0.97, 1.0, 1.06), uReal);',   // natural turf rather than toy green (v339: in the photo-real look a deep living green, not lime)   // natural turf rather than toy green (v327: in the photo-real look a living green, not the washed-out one it had been)
    '    float mown = smoothstep(-2.5, -0.5, p.y) * smoothstep(-1.5, -0.6, -p.y);',   // the level school lawns
    '#ifdef GMASK',   // (v346) every mown lawn striped, by the grass map - not the long grass, not the pitches (their own stripes below); the long grass from afar olive and tufted
    '    if (uReal > 0.5) { vec4 gmk = texture2D(uGM, (p.xz - uGMB.xy) / uGMB.z); float lwn = (1.0 - smoothstep(0.25, 0.6, gmk.a)) * smoothstep(0.4, 0.7, gmk.b), lng = smoothstep(0.5, 0.9, gmk.a) * smoothstep(0.2, 0.5, gmk.b);',
    '      mown = max(mown, lwn * step(1.0, abs(p.y + 25.1)));',
    '      g = mix(g, g * vec3(0.95, 0.9, 0.62) * (0.82 + 0.36 * n2(uv * 1.7)) * (0.9 + 0.2 * fbm(uv * 0.21)), lng * 0.75); }',
    '#endif',
    // (v336) mowing stripes as a real lawn shows them: the mower lays each strip's blades one way and the next strip's the other, so
    //  a strip looks light from one end and dark from the other - strongest looking along the strips, low over the grass
    '    vec3 vdG = normalize(p - uCam); float grz = 1.0 - abs(vdG.y);',
    '    g *= 1.0 + mown * (step(0.5, fract(uv.x/5.0)) * 2.0 - 1.0) * (0.035 + 0.13 * uReal * vdG.z * grz);',
    // (v327) the rugby pitches mown in broad stripes across the field, try line to try line, as a groundsman leaves them: each pitch's own frame
    '    if (abs(p.y + 25.1) < 1.0) { for (int i = 0; i < 3; i++) { vec2 dd = p.xz - uPit[i].xy; float ly = dd.x*uPit[i].z - dd.y*uPit[i].w, lx = dd.x*uPit[i].w + dd.y*uPit[i].z;',
    '      float hx = i == 0 ? uPitX.x : i == 1 ? uPitX.y : uPitX.z, hy = i == 0 ? uPitY.x : i == 1 ? uPitY.y : uPitY.z;',
    '      if (abs(lx) < hx && abs(ly) < hy) { float sb = fract(ly / 8.4 + 0.5), se = smoothstep(0.0, 0.03, sb) * smoothstep(1.0, 0.97, sb);',
    '        g *= 1.0 + (step(0.5, sb) * 2.0 - 1.0) * mix(1.0, se, 0.4) * (0.08 + 0.2 * uReal * dot(vdG.xz, vec2(uPit[i].w, uPit[i].z)) * grz); } } }',
    '    base = g; spec = 0.04; shin = 6.0; wrap = 0.15;',
    '  } else if (m == 17.0) {', // grass blades: dark roots, sunlit tips
    '    float tip = clamp(p.y / 0.7, 0.0, 1.0), bfd = smoothstep(5.0, 16.0, length(p - uCam));',   // (v464: further off, a blade is a pixel or two - its dark root no longer shown, or a lawn is speckled black)
    '    base *= mix(mix(0.35, 1.15, tip), 0.92, bfd) * (0.8 + 0.4*n2(p.xz*0.25));',
    '    base = mix(base, base*vec3(1.25,1.1,0.55), smoothstep(0.55,0.8,fbm(p.xz*0.02+3.0))*0.6);',
    '    spec = 0.05; ao = mix(mix(0.55, 1.0, tip), 0.95, bfd);',
    '  } else if (m == 2.0) {', // asphalt
    '    float g = n2(uv*3.0)*0.5 + mix(n2(uv*34.0)*0.6 + n2(uv*90.0)*0.4, 0.5, lodF)*0.5;',
    '    base *= 0.8 + 0.3*g; base += smoothstep(0.82, 0.9, n2(uv*70.0))*0.05*(1.0-lodF);',   // fine aggregate with the odd pale stone
    '    base *= 0.92 + 0.16*fbm(uv*0.08);',   // patches of newer and older surfacing
    '    base *= 1.0 - smoothstep(0.62,0.7,fbm(uv*0.7))*0.25;',
    '    spec = 0.18; shin = 12.0;',
    '  } else if (m == 3.0 || m == 15.0) {', // paving / glossy tiles
    '    float ts = m == 3.0 ? 1.1 : 1.6; vec2 g = fract(uv/ts); vec2 id = floor(uv/ts);',
    '    if (m == 3.0) { g.x = fract(uv.x/ts + 0.5*mod(id.y,2.0)); id.x = floor(uv.x/ts + 0.5*mod(id.y,2.0)); }',
    '    float gr = smoothstep(0.0,0.05,g.x)*smoothstep(1.0,0.95,g.x)*smoothstep(0.0,0.05,g.y)*smoothstep(1.0,0.95,g.y);',
    '    float vin = (m == 15.0 && n.y > 0.9 && mod(p.y + 0.2, 4.15) < 1.2) ? uReal : 0.0;',   // (v263 photo-real: an indoor vinyl floor - its sheets' seams fine lines, not a tiled grid)
    '    base *= mix(mix(0.7 + 0.22*h21(id), 0.81, lodF), 0.92 + 0.05*h21(id), vin) * (0.88 + 0.18*mix(n2(uv*4.0), 0.5, lodF)) * (0.9 + 0.2*fbm(uv*0.15)); base *= mix(mix(0.5, 1.0, mix(gr, 0.9, lodF)), mix(0.86, 1.0, mix(gr, 0.95, lodF)), vin);',
    '    spec = m == 15.0 ? 0.55 : 0.12; shin = m == 15.0 ? 60.0 : 16.0; refl = m == 15.0 ? 0.25 : 0.0;',
    '    if (m == 15.0 && n.y > 0.9 && mod(p.y + 0.2, 4.15) < 1.2) { inF = 1.0; refl = 0.3; }',   // (v232: the new build's vinyl floors and worktops, indoors: they mirror the ceiling and its lights, not the sky)
    '  } else if (m == 4.0) {', // brick
    '    vec2 b = uvW / vec2(0.225, 0.075); float row = floor(b.y); b.x += 0.5*mod(row,2.0);',   // (a real brick: 225 x 75 mm, stretcher bond)
    '    vec2 f = fract(b); vec2 id = floor(b); float lb = smoothstep(0.008, 0.03, fwv); lodF = max(lodF, lb);',
    '    float chip = (n2(uvW*60.0) - 0.5) * 0.04;',   // worn, uneven arrises
    '    float mort = smoothstep(0.0,0.045+chip,f.x)*smoothstep(1.0,0.955-chip,f.x)*smoothstep(0.0,0.13+chip,f.y)*smoothstep(1.0,0.87-chip,f.y);',
    '    float r1 = h21(id), r2 = h21(id + 17.3);',
    '    vec3 bc = base * (0.78 + 0.34*r1);',   // brick-to-brick firing variation
    '    bc = mix(bc, bc*vec3(1.08, 0.9, 0.8), step(0.82, r2)*0.8);',   // the odd warmer brick
    '    bc = mix(bc, bc*vec3(0.78, 0.8, 0.84), step(0.9, fract(r2*7.0))*0.7);',   // and a few dark-fired ones
    '    bc *= 0.9 + 0.18*mix(n2(uvW*vec2(20.0, 50.0)), 0.5, lodF);',   // surface texture of each brick
    '    vec3 mc = vec3(0.62, 0.6, 0.56) * (0.85 + 0.2*n2(uvW*30.0));',   // lime mortar
    '    base = mix(mix(mc*mc, bc, mort), base*0.92, lodF*0.7);',
    '    base *= 1.0 - 0.18*smoothstep(0.45, 0.85, fbm(vec2(uvW.x*0.5, uvW.y*0.05))) * smoothstep(3.0, 0.0, fract(p.y/5.4)*5.4 - 0.2);',   // rain run-off below the sills
    '    base *= 0.82 + 0.18*smoothstep(0.0, 1.2, p.y - floor(p.y/5.4)*0.0);',   // splash-back near the ground
    '    if (abs(n.y) > 0.6) base = toLin(vC.rgb*uTint.rgb)*(0.85+0.2*n2(uv*3.0));',
    '  } else if (m == 5.0 || m == 16.0) {', // plaster / concrete
    '    float pan = m == 16.0 ? 2.0 : 3.0; vec2 f = fract(uvW/pan);',
    '    float seam = smoothstep(0.0,0.012,f.x)*smoothstep(0.0,0.012,f.y);',
    '    base *= (0.95 + 0.07*fbm(uv*0.6)) * mix(m == 16.0 ? 0.82 : 0.94, 1.0, mix(seam, 0.95, lodF)) * (0.985 + 0.03*mix(n2(uv*7.0), 0.5, lodF));',   // (painted plaster: even; concrete: its panel joints)
    '    base *= 1.0 - 0.25*smoothstep(1.6, 0.0, p.y)*(0.5+0.5*n2(uv*2.0));',
    '    spec = 0.08;',
    '  } else if (m == 6.0) {', // wood planks
    '    vec2 w = abs(n.y) > 0.6 ? uvH : uvW; float pl = fract(w.y*3.0); float pid = floor(w.y*3.0);',
    '    base *= (0.75 + 0.3*h21(vec2(pid,1.0))) * (0.85 + 0.25*n2(vec2(w.x*0.6, w.y*40.0)));',
    '    base *= mix(0.5, 1.0, smoothstep(0.0,0.06,pl)*smoothstep(1.0,0.94,pl));',
    '    spec = 0.06;',
    '  } else if (m == 7.0) {', // sand
    '    base *= 0.85 + 0.15*n2(uv*8.0) + 0.08*sin(uv.x*1.3 + fbm(uv*0.4)*6.0);',
    '    spec = 0.04;',
    '  } else if (m == 8.0) {', // water: dark peaty river water, long smooth swells crossing, the sky mirrored in it
    '    vec2 q = p.xz; float t = uTime;',
    '    vec2 d1 = vec2(0.82, 0.57), d2 = vec2(-0.45, 0.89), d3 = vec2(0.17, -0.98), d4 = vec2(-0.93, -0.36);',
    '    float k1 = dot(q, d1)*0.42 + t*1.1, k2 = dot(q, d2)*0.63 - t*1.4, k3 = dot(q, d3)*1.3 + t*2.1, k4 = dot(q, d4)*2.2 - t*2.7;',
    '    vec2 sl = d1*cos(k1)*0.42*0.055 + d2*cos(k2)*0.63*0.04 + d3*cos(k3)*1.3*0.022 + d4*cos(k4)*2.2*0.012;',   // (v366: gentler swells - a lough on a still day, not a sea)
    '    float ff = 1.0 - smoothstep(30.0, 160.0, length(uCam - vW));',   // (the small ripples fade into the distance: no shimmer)
    '    n = normalize(vec3(-sl.x * (0.5 + 0.5*ff) * (1.0 + 0.9*uGustF), 1.0, -sl.y * (0.5 + 0.5*ff) * (1.0 + 0.9*uGustF)));',   // (v396: rougher in a wind)
    '    if (uRain > 0.02) { float fr = (1.0 - smoothstep(4.0, 22.0, length(uCam - vW))) * (1.0 - smoothstep(0.012, 0.03, FWU(q))); if (fr > 0.0) { vec2 rr = rip(q, t) * 0.22 * uRain * fr; n = normalize(n + vec3(rr.x, 0.0, rr.y)); } }',   // (v387: rain rings on the lough)
    '    base = toLin(vec3(0.05, 0.11, 0.12)) * (0.9 + 0.2*n2(q*0.05));',
    '    spec = 1.6; shin = 260.0 - 160.0 * uRain; refl = 1.0;',    '  } else if (m == 25.0) {', // polished metal (the robots' joints, rams and bolts): bright, tight highlights, a little of the room in it
    '    base *= 0.9 + 0.1*n2(uv*40.0); spec = 1.2; shin = 80.0; refl = 0.32;',
    '  } else if (m == 26.0 || m == 28.0) {', // gloss paint (the robots' shells): a clear-coat sheen
    '    spec = m == 28.0 ? 0.9 : 0.75; shin = m == 28.0 ? 70.0 : 56.0; refl = 0.14; wrap = m == 28.0 ? 0.35 : 0.0;',
    '    if (m == 26.0) { spec = mix(spec, 1.0, uReal); shin = mix(shin, 90.0, uReal); refl = mix(refl, 0.26, uReal); }',   // (v265: a real clear coat - tighter highlights, more of the room in it)
    '  } else if (m == 29.0) {', // the characters' polished joints and trims
    '    base *= 0.9 + 0.1*n2(uv*40.0); spec = 1.2; shin = 80.0; refl = 0.3; wrap = 0.2;',
    '  } else if (m > 44.5 && m < 51.5) {',   // (v479) the characters' own materials: lit below, by their own model
    '    spec = 0.0; refl = 0.0; wrap = (m == 48.0 || m == 49.0) ? 0.22 : 0.0;',
    '  } else if (m == 9.0) {', // corrugated metal
    '    float c = sin((abs(n.x) > abs(n.z) ? p.z : p.x)*14.0);',
    '    base *= 0.82 + 0.12*c + 0.08*n2(uv*2.0); base *= 1.0 - smoothstep(0.6,0.8,fbm(uv*1.5))*0.3;',
    '    spec = 0.45; shin = 40.0;',
    '  } else if (m == 10.0) {', // glass: tinted pane over a dim interior; reflections are added below
    '    base = vec3(0.025, 0.035, 0.045); spec = 1.4; shin = 120.0; refl = 0.85 * (1.0 - uNight*0.7); wrap = 0.0;',
    '    float lit = step(0.45, h21(vec2(floor(p.y/5.4), floor((p.x + p.z)/3.3))));',   // one value per window, so panes never flicker
    '    vec3 rmE = vec3(1.0);',
    // (v344) behind glass with no real room modelled (the houses round the school, the far buildings): a room drawn in the pane by
    //  following the eye's ray into a box - its side walls, floor, ceiling and back wall - so each window has depth that shifts as you
    //  walk past; rooms differ in their wall colour and floor, some with blinds half down; dim by day, lit warm by night
    '    if (uTint.a > 0.99 && abs(n.y) < 0.3) { vec3 vd = normalize(p - uCam); vec3 nn = normalize(vec3(n.x, 0.0, n.z)); if (dot(vd, nn) > 0.0) nn = -nn; vec3 tg = vec3(-nn.z, 0.0, nn.x);',
    '      float RW = 3.4, RH = 2.8, RD = 3.6, la = dot(p.xz, tg.xz), ra = mod(la, RW), ry = mod(p.y - 0.25, RH);',
    '      vec2 rid = vec2(floor(la / RW), floor((p.y - 0.25) / RH) + floor(dot(p.xz, nn.xz) * 0.37)); float h1 = h21(rid), h2 = h21(rid + 3.1), h3 = h21(rid + 9.7);',
    '      vec3 rd = vec3(dot(vd, tg), vd.y, max(-dot(vd, nn), 0.05));',
    '      float tx = rd.x > 0.0 ? (RW - ra) / max(rd.x, 1e-4) : ra / max(-rd.x, 1e-4), ty = rd.y > 0.0 ? (RH - ry) / max(rd.y, 1e-4) : ry / max(-rd.y, 1e-4), tz = RD / rd.z, tt = min(min(tx, ty), tz);',
    '      vec3 hp = vec3(ra, ry, 0.0) + rd * tt;',
    '      vec3 wallC = mix(vec3(0.62, 0.58, 0.5), vec3(0.5, 0.56, 0.58), h1) * (0.85 + 0.3 * h2), floorC = mix(vec3(0.28, 0.2, 0.14), vec3(0.3, 0.3, 0.32), step(0.5, h3)), ceilC = vec3(0.78, 0.77, 0.74);',
    '      vec3 rc2 = tt == tz ? wallC * (0.9 + 0.1 * step(0.5, fract(hp.x * 0.9 + h2))) * mix(1.0, 0.55, step(abs(hp.x - RW * 0.5), 0.5) * step(hp.y, 1.0) * step(0.4, h1)) : tt == tx ? wallC * 0.82 : rd.y > 0.0 ? ceilC : floorC;',   // (the back wall: a cupboard or sofa against some)
    '      float dk = 1.0 - smoothstep(0.0, RD, hp.z) * 0.45;',   // (deeper into the room, darker)
    '      float bl = step(ry, RH - (0.35 + 0.9 * h2 * step(0.45, h3)) ) ;',   // (a blind let down part way in some rooms)
    '      vec3 room = mix(vec3(0.72, 0.7, 0.66), rc2 * dk, bl);',
    '      base = mix(base, room * 0.07, 0.85); rmE = mix(vec3(0.9, 0.85, 0.75), room * (rd.y > 0.0 && tt == ty ? 1.6 : 1.0) * dk, bl) * 1.4; }',
    '    emis += uNight * lit * vec3(1.0, 0.82, 0.55) * 0.9 * rmE;',
    // (v394) rain on the glass, seen from close by: drops beaded on the pane - and while it rains, now and then one running down it,
    //  a thin wet trail behind - each bending the light it reflects; they stay a while after the rain, drying with the ground
    '    if (uWet > 0.05 && abs(n.y) < 0.4) { vec3 gn = normalize(vec3(n.x, 0.0, n.z)); vec3 gt = vec3(-gn.z, 0.0, gn.x); vec2 gq = vec2(dot(p.xz, gt.xz), p.y) * 28.0;',
    '      float gf = (1.0 - smoothstep(0.3, 0.8, FWU(vec2(dot(p.xz, gt.xz), p.y)) * 28.0)) * uWet; if (gf > 0.01) {',
    '        vec2 gc = floor(gq), gu = fract(gq) - 0.5; float gh = h21(gc + 0.37), gr = 0.12 + 0.22 * gh; vec2 gd = gu - (vec2(gh, h21(gc + 5.1)) - 0.5) * 0.5; float gl = length(gd);',
    '        float gm = (1.0 - smoothstep(gr * 0.7, gr, gl)) * step(0.55, h21(gc + 2.3)); vec2 gdir = gd / max(gr, 1e-3);',
    '        float rk = step(0.82, h21(vec2(gc.x, 11.0))) * smoothstep(0.05, 0.3, uRain), gs = fract(gq.y / 24.0 + uTime * (0.08 + 0.1 * h21(vec2(gc.x, 3.0))) + h21(vec2(gc.x, 7.0)));',
    '        float gx = gu.x - (h21(vec2(gc.x, 5.0)) - 0.5) * 0.3, hd = (1.0 - smoothstep(0.1, 0.2, abs(gx))) * (1.0 - smoothstep(0.0, 0.045, gs)), tr = (1.0 - smoothstep(0.03, 0.07, abs(gx))) * step(0.045, gs) * (1.0 - smoothstep(0.05, 0.4, gs)) * 0.6;',
    '        float gw = max(gm, rk * max(hd, tr)) * gf; vec2 gb = gm > 0.0 ? gdir : vec2(gx * 6.0, 0.4);',
    '        n = normalize(n + (gt * gb.x + vec3(0.0, gb.y, 0.0)) * 0.4 * gw); base = mix(base, base * 1.6 + 0.012, gw); spec = mix(spec, 2.2, gw); } }',
    '  } else if (m == 40.0) {', // (v356) a weldmesh fence panel: upright wires every 50 mm, paired cross wires every 200 mm - see-through between them;
    //  each wire's share of the pixel worked out, so far off the panel fades to an even green haze rather than shimmering
    '    vec2 wq = vec2(uvW.x, p.y); vec2 cc = vec2(0.05, 0.2), rr = vec2(0.0025, 0.0045); vec2 aa = max(vec2(FWU(wq.x), FWU(wq.y)), vec2(1e-5));',
    '    vec2 dd = abs(fract(wq / cc + 0.5) - 0.5) * cc, cv = 1.0 - smoothstep(rr - aa, rr + aa, dd), av = min(vec2(0.9), rr * 2.0 / cc / max(abs(dot(normalize(uCam - p), n)), 0.22));',
    '    cv = mix(cv, av, smoothstep(0.12, 0.35, aa / cc)); wcov = 1.0 - (1.0 - cv.x) * (1.0 - cv.y);',
    '    spec = 0.35; shin = 30.0; refl = 0.0; wrap = 0.2;',
    '  } else if (m == 11.0 && n.y > 0.985) {', // (v258) a flat roof: a grey single-ply membrane, its laps every 1.5 m, faint weathering - not tiles
    '    float lw = smoothstep(0.012, 0.035, fwv), lp = fract(p.x / 1.5);',
    '    base *= (0.93 + 0.07*mix(n2(uv*0.6), 0.5, lw)) * (1.0 - 0.07*smoothstep(0.6, 0.85, fbm(uv*0.12))) * mix(mix(0.9, 1.0, smoothstep(0.0, 0.015, lp)*smoothstep(1.0, 0.985, lp)), 0.98, lw);',
    '    spec = 0.2; shin = 20.0;',
    '  } else if (m == 11.0) {', // roof tiles
    '    vec2 r = uv / vec2(0.45, 0.35); float row = floor(r.y); r.x += 0.5*mod(row,2.0);',
    '    vec2 f = fract(r); base *= mix((0.8 + 0.25*h21(floor(r))) * mix(0.6, 1.0, smoothstep(0.0,0.15,f.y)) * mix(0.75,1.0,smoothstep(0.0,0.06,f.x)), 0.85, lodF);',
    '  } else if (m == 18.0) {', // ashlar: coursed sandstone blocks, weathered (Portora House)
    '    vec2 b = uvW / vec2(1.15, 0.46); float row = floor(b.y); b.x += 0.37*mod(row,3.0);',
    '    vec2 f = fract(b), id = floor(b);',
    '    float jx = smoothstep(0.0,0.025,f.x)*smoothstep(1.0,0.975,f.x), jy = smoothstep(0.0,0.05,f.y)*smoothstep(1.0,0.95,f.y);',
    '    float joint = mix(jx*jy, 1.0, lodM);',
    '    float tint = 0.86 + 0.2*h21(id) + 0.1*(n2(uvW*1.7)-0.5);',
    '    float streak = 0.9 + 0.12*n2(vec2(uvW.x*2.2, uvW.y*0.12)) - 0.12*smoothstep(0.55,0.85,fbm(vec2(uvW.x*0.6, uvW.y*0.1)));',
    '    base *= mix(tint, 0.95, lodM) * streak * mix(0.72, 1.0, joint);',
    '    if (abs(n.y) > 0.6) base = flat0*(0.85+0.2*n2(uv*3.0));',
    '    spec = 0.07; shin = 10.0;',
    '  } else if (m == 19.0) {', // smooth render / painted masonry (Steele Hall, gables)
    '    base *= 0.94 + 0.08*fbm(uvW*0.5) + 0.03*mix(n2(uvW*9.0), 0.5, lodF);',
    '    base *= 1.0 - 0.1*smoothstep(0.5,0.9,fbm(vec2(uvW.x*0.4, uvW.y*0.06)))*smoothstep(4.0,0.0,fract(p.y/5.4)*5.4);',   // rain streaks under each sill line
    '    spec = 0.06; shin = 8.0;',
    '  } else if (m == 20.0) {', // natural slate: small overlapping courses, slight colour variation, wet sheen
    '    vec2 r = uv / vec2(0.32, 0.24); float row = floor(r.y); r.x += 0.5*mod(row,2.0);',
    '    vec2 f = fract(r), id = floor(r);',
    '    float edge = mix(smoothstep(0.0,0.18,f.y)*mix(0.82,1.0,smoothstep(0.0,0.05,f.x)*smoothstep(1.0,0.95,f.x)), 0.92, lodF);',
    '    base *= mix(0.8 + 0.3*h21(id), 0.95, lodF) * mix(0.55, 1.0, edge) * (0.9 + 0.15*fbm(uv*0.2));',
    '    spec = 0.35; shin = 30.0;',
    '  } else if (m == 22.0) {', // suspended ceiling: 600 mm tiles in a white T-bar grid, an LED panel every few tiles (lit day and night)
    '    vec2 t = qPr / 0.6; vec2 f = fract(t); vec2 tid = floor(t);',
    '    float bar = 1.0 - (1.0 - smoothstep(0.0, 0.035, f.x) * smoothstep(1.0, 0.965, f.x)) * (1.0 - lodF) * 0.55;',
    '    bar *= 1.0 - (1.0 - smoothstep(0.0, 0.035, f.y) * smoothstep(1.0, 0.965, f.y)) * (1.0 - lodF) * 0.55;',
    '    base *= (0.94 + 0.05*n2(p.xz*14.0)*(1.0-lodF)) * mix(0.86, 1.0, bar);',
    '    vec2 pm = mod(tid, vec2(4.0, 3.0)); float led = (pm.x < 0.5 && pm.y < 1.5) ? 1.0 : 0.0;',
    '    led *= smoothstep(0.03, 0.07, f.x) * smoothstep(0.97, 0.93, f.x) * smoothstep(0.03, 0.07, f.y) * smoothstep(0.97, 0.93, f.y);',
    '    float rOn = mix(1.0, max(rmOn(qPr, p.y - 0.5), 0.03), uNight);',   // (v362: after dark only the odd room still lit - the cleaners - the rest dark; v426: and the rooms round you, as sensors light them)
    '    emis += led * vec3(0.95, 0.97, 1.0) * 0.85 * rOn; spec = 0.02; shin = 6.0;',
    '  } else if (m == 21.0) {', // carpet tiles: fibre texture, tile-to-tile pile direction, no shine
    '    vec2 t = uv / 0.8; vec2 tid = floor(t); float dir = mod(tid.x + tid.y, 2.0);',
    '    float fib = mix(n2(uv * (dir > 0.5 ? vec2(60.0, 14.0) : vec2(14.0, 60.0))), 0.5, lodF);',
    '    base *= (0.92 + 0.06*h21(tid)*(1.0-lodM)) * (0.9 + 0.2*fib) * (0.95 + 0.08*n2(uv*1.5));',
    '    spec = 0.01; shin = 4.0;',
    '  } else if (m == 12.0) {', // rock: random rubble masonry (the castle) - grey limestone of every size, roughly bedded, lime mortar between
    '    vec2 wA = vec2(p.z, p.y), wB = vec2(p.x, p.y); float wxz = smoothstep(0.35, 0.65, abs(n.x) / (abs(n.x) + abs(n.z) + 1e-4));',   // (on a curved drum the two projections blended, so the stones do not tear where the wall turns)
    '    vec3 rb = mix(rubbleAt(wB), rubbleAt(wA), wxz); float mort = mix(smoothstep(0.02, 0.12 + 0.08*n2(p.xy*3.0 + p.zy*3.0), rb.x), 1.0, lodF*0.75), sid = rb.y;',
    '    vec3 stone = mix(vec3(0.6, 0.59, 0.56), vec3(0.95, 0.93, 0.88), sid) * mix(vec3(1.0), vec3(1.1, 0.98, 0.84), step(0.82, sid)*0.7) * mix(vec3(1.0), vec3(0.82, 0.84, 0.86), step(sid, 0.12));',   // (a few warm sandstones, a few dark)
    '    stone *= (0.8 + 0.3*n2(p.xy*7.0 + p.zy*5.0 + sid*13.0)) * (1.0 - 0.16*smoothstep(0.05, 0.2, 0.2 - rb.x)*(1.0-lodF));',   // (its face pitted; its edges rounded off, a little darker)
    '    if (abs(n.y) > 0.6) stone = vec3(0.86 + 0.28*n2(uvH*3.0));',
    '    base *= mix(vec3(0.9, 0.88, 0.82)*(0.85 + 0.3*n2(p.xy*19.0 + p.zy*17.0)), stone, abs(n.y) > 0.6 ? 1.0 : mort) * (0.9 + 0.18*fbm(p.xz*0.35 + p.y*0.2)); ao *= abs(n.y) > 0.6 ? 1.0 : 0.8 + 0.2*mort;',
    '    base = mix(base, base*vec3(0.72, 0.82, 0.66), smoothstep(0.58, 0.9, fbm(mix(wB, wA, wxz)*0.5))*0.45); spec = 0.06;',   // (green and dark weathering in streaks)
    '  } else if (m == 13.0) {', // foliage: each leaf's colour carries the crown's light and shade; a fine speckle; the sun shines through
    '    float l = n2(p.xz*9.0 + p.y*7.0); base *= 0.96 + 0.08*l; spec = 0.12; shin = 18.0; wrap = 0.45 - 0.2*uReal; tl = 1.0;',
    '    base = mix(base, mix(vec3(dot(base, vec3(0.3, 0.59, 0.11))), base, 0.72) * vec3(0.78, 0.84, 0.66) * (0.84 + 0.3*n2(p.xz*0.13 + p.y*0.2)), uReal);',
    '    flat0 = mix(flat0, mix(vec3(dot(flat0, vec3(0.3, 0.59, 0.11))), flat0, 0.72) * vec3(0.78, 0.84, 0.66), uReal);',   // (and far off, where the trees are drawn in their plain colour)   // (v263 photo-real: deeper, less candy-bright leaves, tree to tree a little different)
    '    float lf = vM - 13.0;',
    '    if (lf > 0.02 || lf < -0.02) { bool nd = lf < 0.0; float lv = vC.a * 4.0, lev = floor(lv); vec2 lu = vec2((lf - (nd ? -0.45 : 0.05)) / 0.4, fract(lv) / 0.96);',   // (v364: below 13 the conifers' needle sprays)
    '      float cells = lev < 0.5 ? 6.0 : lev < 1.5 ? 10.0 : 16.0, lsh, px = FWU(lu * cells);',
    '      if (lev > 2.5) { vec2 cc = lu * 2.0 - 1.0; float an = atan(cc.y, cc.x), rr = length(cc), cl = n2(lu * 6.0 + vec2(lf * 3.0, p.x * 0.37 + p.z * 0.23));',   // (a far tree's crown card: a lumpy silhouette of foliage, clumps light and dark)
    '        if (nd) { float tier = fract(lu.y * 8.0 + 0.3 * cl); if (abs(cc.x) > (1.0 - lu.y) * (1.0 - 0.38 * tier) * (0.9 + 0.2 * cl) || lu.y > 0.985) discard; lsh = mix(0.25, cl, 0.6 + 0.4 * tier); }',   // (a spruce far off: tiers of drooping branches, each darker under its own skirt)
    '        else if (rr > 0.8 + 0.09 * sin(an * 5.0 + p.x) + 0.06 * sin(an * 9.0 + p.z) + (cl - 0.5) * 0.3) discard; else lsh = cl; px = 0.5; }',
    '      else if ((nd ? needleCard(lu, cells, px, lsh) : leafCard(lu, cells, px, lsh)) < 0.5) discard;',
    '      float lk = 1.0 - smoothstep(0.3, 1.0, px);',
    '      base *= 1.0 + (lsh - 0.5) * 0.3 * lk; n = normalize(n + vec3(lsh - 0.5, 0.15, fract(lsh*7.31) - 0.5) * 0.36 * lk);',
    '      base = mix(base, base * vec3(1.12, 1.06, 0.72), step(0.82, fract(lsh * 13.7)) * 0.45 * lk * uReal * (nd ? 0.0 : 1.0));',   // (v340: here and there an older, yellower leaf)
    '      base *= (1.0 + LV * 0.14 * lk) * (1.0 - 0.14 * LT * LT * lk); spec *= 1.0 + 0.8 * lk * (1.0 - LT); }',   // (pale veins, the edges a touch darker, the waxy middle catching the light)   // (each leaf only a touch lighter or darker than its neighbours: the puffs stay clean)
    // (v358) a clipped hedge (a box of foliage, no cards): small leaves packed over its faces, the dark of the hedge's inside showing
    //  between them, each leaf turned its own way to the light; far off, the even mid-green the leaves and gaps add up to
    '    else if (uReal > 0.0) { vec2 hq = (abs(n.y) > 0.6 ? p.xz : vec2(abs(n.x) > abs(n.z) ? p.z : p.x, p.y)) * 17.0; float hpx = FWU(hq);',
    '      float hs1, hs2, h1 = leafField(hq, hpx, hs1), h2 = leafField(hq * 0.93 + 7.3, hpx, hs2), hit = max(h1, h2), hsh = h1 > 0.5 ? hs1 : hs2, far = smoothstep(0.45, 1.3, hpx);',
    '      base *= mix(mix(0.3, 1.0 + (hsh - 0.5) * 0.42, hit), 0.8, far); base = mix(base, base * vec3(1.1, 1.05, 0.78), step(0.85, fract(hsh * 13.7)) * 0.4 * hit * (1.0 - far));',
    '      n = normalize(n + vec3(hsh - 0.5, 0.25, fract(hsh * 7.31) - 0.5) * 0.55 * hit * (1.0 - far)); ao *= mix(mix(0.5, 1.0, hit), 0.82, far); }',
    '  } else if (m == 27.0) {', // natural stone (boulders): weathered sandstone - its grain and bedding, pits, grey-green lichen, moss on the tops
    '    vec2 su = abs(n.y) > 0.6 ? p.xz : (abs(n.x) > abs(n.z) ? p.zy : p.xy);',
    '    float g1 = fbm(su*1.1), g2 = n2(su*6.0), g3 = n2(su*23.0), bed = sin(p.y*7.0 + g1*5.0)*0.5 + 0.5;',
    '    vec3 c = base * (0.72 + 0.42*g1) * (0.9 + 0.16*mix(g2, 0.5, lodF)) * (0.92 + 0.12*bed);',
    '    c *= 1.0 - 0.3*smoothstep(0.58, 0.74, g3)*(1.0 - lodF);',
    '    float lich = smoothstep(0.6, 0.7, n2(su*1.9 + 7.0)) * (0.6 + 0.4*g2);',
    '    c = mix(c, vec3(0.24, 0.26, 0.19), lich*0.55);',
    '    float moss = smoothstep(0.45, 0.85, n.y) * smoothstep(0.42, 0.62, fbm(su*0.7 + 3.0));',
    '    c = mix(c, vec3(0.035, 0.07, 0.018), moss*0.6);',
    '    base = c; flat0 = c; spec = 0.07; shin = 9.0;',
    '  } else if (m == 14.0) {', // bark
    '    float ba = atan(n.z, n.x); float fur = n2(vec2(ba*7.0, p.y*1.1))*0.6 + n2(vec2(ba*26.0, p.y*5.0))*0.4;',   // (bark: deep vertical furrows and plates, greener on the shaded side)
    '    base *= vC.r > 0.72 ? 0.9 + 0.15*fur : 0.45 + 0.75*fur; base = mix(base, base*vec3(0.75, 0.95, 0.6), smoothstep(0.2, -0.6, n.x*uSun.x + n.z*uSun.z)*0.45); flat0 = base; spec = 0.04;',
    '    if (vC.r > 0.72) { float bA = atan(n.z, n.x), le = step(0.74, n2(vec2(bA * 3.0, p.y * 26.0))) * step(0.45, n2(vec2(bA * 11.0, p.y * 2.5))), dp = smoothstep(0.62, 0.74, fbm(vec2(bA * 1.6, p.y * 0.9) + 3.1));',   // (v365) a birch's bark: dark lenticels in short level dashes, black rough patches here and there
    '      base *= (1.0 - 0.7 * le * (1.0 - lodF)) * (1.0 - 0.82 * dp); spec = 0.08; }',
    // (v269) the furniture's own materials
    '  } else if (m == 30.0) {', // veneer and laminate (desk, table and cabinet tops): one long sheet - a fine straight grain with a gentle figure, under a satin lacquer
    '    vec2 w = abs(n.y) > 0.6 ? uvH : uvW.yx; float fig = fbm(vec2(w.x*0.45, w.y*3.0));',   // (on an upright face - a door, a cabinet side - the grain runs up it)
    '    float gr = n2(vec2(w.x*1.6, w.y*110.0 + fig*9.0))*0.6 + n2(vec2(w.x*0.7, w.y*31.0 + fig*4.0))*0.4;',
    '    base *= (0.9 + 0.14*fig) * (0.92 + 0.12*mix(gr, 0.5, lodF)); spec = 0.3; shin = 40.0;',
    '  } else if (m == 31.0) {', // upholstery: a fine woven fabric, soft and matt, the light wrapping round its folds
    '    vec2 w = abs(n.y) > 0.6 ? uvH : uvW; float wv = mix(n2(w*vec2(170.0, 45.0))*0.5 + n2(w*vec2(45.0, 170.0))*0.5, 0.5, lodF);',
    '    base *= (0.86 + 0.2*wv) * (0.95 + 0.08*n2(w*3.0)); spec = 0.03; shin = 6.0; wrap = 0.3;',
    '  } else if (m == 32.0) {', // brushed stainless steel: fine straight brushing, bright, a soft sheen
    '    vec2 w = abs(n.y) > 0.6 ? uvH : uvW; float br = mix(n2(vec2(w.x*2.0, w.y*380.0))*0.6 + n2(vec2(w.x*0.5, w.y*90.0))*0.4, 0.5, lodF);',
    '    base *= 0.84 + 0.24*br; spec = 1.0; shin = 54.0; refl = 0.12;',
    '  } else if (m == 33.0) {', // satin plastic (monitors, chair shells, cases): a faint orange-peel texture, a soft broad sheen
    '    base *= 0.97 + 0.05*mix(n2(p.xz*90.0 + p.y*70.0), 0.5, lodF); spec = 0.32; shin = 30.0; wrap = 0.08;',
    '  } else if (m == 34.0) {', // glazed ceramic (pans, basins, plant pots): smooth and glossy, a crisp highlight, a little reflection
    '    spec = 1.0; shin = 110.0; refl = 0.18; wrap = 0.05;',
    // (v330) printed paper and card, a laminated print, a touch screen: their colour from a picture atlas (js/classroom.js). The corner's
    //  colour carries its place in the picture (red, green) and one number (blue): for print, a strip repeated along its length
    //  (a display board's scalloped border); for the screen, which lesson and when - the slides change, ink is drawn on, a timer runs down
    '  } else if (m > 35.5 && m < 38.5) {',
    '    if (m < 37.5) { vec2 au = vC.rg; if (vC.b > 0.5 && vC.b < 40.0) au = vec2(fract(vC.r) * 0.125, (1536.0 + (vC.b - 1.0) * 32.0 + vC.g * 31.0) / 2048.0);',
    '      vec4 tx = uAtOn > 0.5 ? texture2D(uAtB, au) : vec4(0.85, 0.85, 0.82, 1.0); if (tx.a < 0.5) discard;',
    '      base = toLin(tx.rgb); flat0 = base; ao *= 1.0;',
    // (v332) a wall clock's face: its hands drawn here, at the game's own time - hour and minute - and a red second hand ticking
    '      if (vC.b > 49.5) { vec2 q = (au - uClkC.xy) / uClkC.z; q.y = -q.y;',
    '        for (int i = 0; i < 3; i++) { float A = i == 0 ? uClk.x : i == 1 ? uClk.y : uClk.z, L = i == 0 ? 0.5 : i == 1 ? 0.78 : 0.86, Wd = i == 0 ? 0.05 : i == 1 ? 0.034 : 0.013; vec2 d = vec2(sin(A), cos(A));',
    '          float t = clamp(dot(q, d), i == 2 ? -0.22 : -0.1, L); if (length(q - d * t) < Wd) base = i == 2 ? toLin(vec3(0.8, 0.1, 0.1)) : toLin(vec3(0.07)); }',
    '        if (length(q) < 0.06) base = toLin(vec3(0.07)); flat0 = base; }',
    '      if (m == 36.0) { base *= 0.97 + 0.05*mix(n2(p.xz*160.0 + p.y*140.0), 0.5, lodF); spec = 0.08; shin = 12.0; wrap = 0.1; }',   // (paper and card: matt, a faint tooth)
    '      else { spec = 0.9; shin = 90.0; refl = 0.08; wrap = 0.05; } }',   // (laminated: a glossy sheen over the print)
    '    else { float q = floor(vC.b * 512.0 + 0.5), sj = floor(q / 16.0), sd = q - sj * 16.0, tt = mod(uTime + sd * 7.3 + sj * 2.1, 42.0);',
    '      float seg = tt < 6.0 ? 0.0 : tt < 18.0 ? 1.0 : tt < 28.0 ? 2.0 : tt < 36.0 ? 3.0 : 4.0, s0 = seg == 0.0 ? 0.0 : seg == 1.0 ? 6.0 : seg == 2.0 ? 18.0 : seg == 3.0 ? 28.0 : 36.0, lt = tt - s0;',
    '      float cell = seg == 0.0 ? 0.0 : seg == 1.0 ? 5.0 + sj : seg == 2.0 ? 1.0 : seg == 3.0 ? 2.0 : 3.0;',
    '      vec2 su = clamp(vC.rg, 0.002, 0.998), cxy = vec2(mod(cell, 4.0), floor(cell / 4.0));',
    '      vec3 sc = uAtOn > 0.5 ? texture2D(uAtA, (cxy * vec2(512.0, 288.0) + su * vec2(512.0, 288.0)) / 2048.0).rgb : vec3(0.2, 0.3, 0.45);',
    '      if (seg == 0.0) { sc *= 1.0 + 0.06 * sin(su.x * 6.0 - uTime * 0.7 + su.y * 3.0); }',   // (the home screen's wallpaper, slowly shimmering)
    '      if (seg == 1.0) { vec2 dq = (su - vec2(0.205, 0.335)) / vec2(0.165, 0.07); float an = atan(dq.y, dq.x) / 6.2832 + 0.5, rv = clamp((lt - 2.0) / 1.4, 0.0, 1.0);',   // (the teacher rings a word in red ink, then underlines another)
    '        float ring = abs(length(dq) - 1.0) * 0.07; if (ring < 0.0045 && an < rv) sc = vec3(0.86, 0.1, 0.1);',
    '        float ux = clamp((lt - 5.0) / 1.0, 0.0, 1.0) * 0.36; if (su.x > 0.06 && su.x < 0.06 + ux && abs(su.y - 0.638 - 0.005 * sin(su.x * 60.0)) < 0.004) sc = vec3(0.86, 0.1, 0.1);',
    '        float tk = clamp((lt - 8.0) / 0.6, 0.0, 1.0); vec2 tq = su - vec2(0.46, 0.73); if (tk > 0.0 && ((tq.x > 0.0 && tq.x < 0.025 * min(tk * 2.0, 1.0) && abs(tq.y + tq.x * 0.9) < 0.006) || (tk > 0.5 && tq.x > 0.02 && tq.x < 0.02 + 0.05 * (tk - 0.5) * 2.0 && abs(tq.y + 0.018 - (tq.x - 0.02) * 1.6) < 0.006))) sc = vec3(0.1, 0.62, 0.2); }',
    '      if (seg == 2.0) { float k = clamp(1.0 - lt / 10.0, 0.0, 1.0); if (su.y > 0.87 && su.y < 0.92 && su.x > 0.06 && su.x < 0.94) sc = su.x < 0.06 + 0.88 * k ? mix(vec3(0.9, 0.2, 0.15), vec3(0.2, 0.75, 0.3), smoothstep(0.15, 0.6, k)) : vec3(0.82, 0.84, 0.87); }',   // (the Do Now timer running down)
    '      if (seg == 3.0) { float ok = floor(lt / 1.6); for (int i = 0; i < 4; i++) { float fi = float(i), y0 = 0.36 + fi * 0.135; if (su.y > y0 && su.y < y0 + 0.11 && su.x > 0.08 && su.x < 0.92) { if (lt > 6.4 && i == 2) sc = mix(sc, vec3(0.2, 0.75, 0.35), 0.45); else if (lt <= 6.4 && ok == fi) sc = mix(sc, vec3(0.25, 0.55, 0.95), 0.35); } } }',   // (a quiz: each answer lit in turn, then the right one green)
    '      if (seg == 4.0 && su.y > 0.9 && su.y < 0.92 && su.x > 0.05 && su.x < 0.95) sc = su.x < 0.05 + 0.9 * (lt / 6.0) ? vec3(0.9, 0.15, 0.15) : vec3(0.5);',   // (a clip playing: its progress bar)
    '      float fe = min(1.0, min(lt, (seg == 0.0 ? 6.0 : seg == 1.0 ? 12.0 : seg == 2.0 ? 10.0 : seg == 3.0 ? 8.0 : 6.0) - lt) / 0.35); sc *= 0.15 + 0.85 * fe;',   // (slides fade through dark)
    '      base = toLin(sc) * 0.74; flat0 = base; eM = 0.86; spec = 1.4; shin = 180.0; refl = 0.05; wrap = 0.0; }',   // (lit from within, under glass)
    '  } else if (m == 39.0) {', // (v333) a model from a free library (js/props.js): its own texture, from the models' atlas; how it shines in blue (0 matt .. 1 glossy, over 0.5 metal)
    '    vec4 tx = uAtCOn > 0.5 ? texture2D(uAtC, vC.rg) : vec4(0.6, 0.6, 0.6, 1.0); if (tx.a < 0.45) discard; base = toLin(tx.rgb); flat0 = base;',
    '    float g = clamp(vC.b, 0.0, 1.0); spec = mix(0.05, 1.0, g); shin = mix(8.0, 80.0, g); refl = g > 0.5 ? 0.14 * (g - 0.5) * 2.0 : 0.0; wrap = mix(0.25, 0.05, g);',
    // (v464) a car (js/props.js marks its parts in blue over 1.5): 2 its paint - a real clear coat, the sky, the clouds and the skyline
    //  sliding over it, a tight bright highlight; 3 its glass, lamps and brightwork above the waist - glossier still; 4 below the waist:
    //  tyres, grille, sills - a dull satin; 5 the ground in under it, in the car's own shade
    '    if (vC.b > 1.5) { float ck = floor(vC.b + 0.5); if (ck < 2.5) { spec = 1.15; shin = 160.0; refl = 0.36; wrap = 0.02; } else if (ck < 3.5) { spec = 1.3; shin = 220.0; refl = 0.55; wrap = 0.0; base *= 0.85; }',
    '      else if (ck < 4.5) { spec = 0.16; shin = 12.0; refl = 0.0; wrap = 0.1; } else { base = vec3(0.012, 0.012, 0.013); flat0 = base; spec = 0.0; refl = 0.0; wrap = 0.0; ao = 0.25; } }',
    '  } else if (m == 35.0) {', // a mirror: silvered glass - a crisp highlight and the room in it
    '    base = toLin(vec3(0.3, 0.32, 0.33)); flat0 = base; spec = 1.5; shin = 260.0; refl = 1.0; wrap = 0.0;',
    '  } else {',
    '    spec = mix(0.55, 0.26, uReal); shin = mix(48.0, 34.0, uReal); wrap = mix(0.45, 0.16, uReal);',  // painted: glossy plastic with soft wrap light like a toy in the stylised looks; in the photo-real look a satin paint
    '  }',
    // (v266, realistic) the HD detail on the surface, fading with its mipmaps into the distance; a grime of big soft blotches on the walls
    //  and paths outside; and the wet: on tarmac and paving outdoors, dark damp patches and puddles that mirror the sky
    '  if (uReal > 0.0 && uDetN > 0.5) { vec3 dq = detailAt(m, uv, vec3(qPr.x, p.y, qPr.y), n);',
    '    if (dq.y > 0.0 && phK < 0.0) { float dv = dq.x - 0.5; base *= 1.0 + dv * dq.y * uReal * 1.6; flat0 *= 1.0 + dv * dq.y * uReal * 0.6;',
    '#ifdef DDB',
    '      n = bumpN(n, dq.x * 0.012 * dq.z * uReal, 1.0);',
    '#endif',
    '    }',
    '    if (uDetN > 2.5 && (m == 4.0 || m == 18.0 || m == 19.0 || m == 16.0 || m == 2.0 || m == 3.0) && !(m == 3.0 && mod(p.y + 0.2, 4.15) < 1.2 && n.y > 0.9 && uMkOn > 0.5 && texture2D(uMk, (p.xz - uMkR.xy) * uMkR.zw).a > 0.5)) {',
    '      float gr = texture2D(uDet3, (abs(n.y) > 0.6 ? p.xz : uv) / 9.0).a; base *= 1.0 - 0.22 * smoothstep(0.45, 0.85, gr) * uReal; }',
    '    if ((m == 2.0 || m == 3.0) && n.y > 0.9) { float inD = uMkOn > 0.5 ? texture2D(uMk, (p.xz - uMkR.xy) * uMkR.zw).a : 0.0;',
    '      if (inD < 0.5) { float wq = fbm(p.xz * 0.09 + vec2(3.7, 1.3)) + 0.18 * (n2(p.xz * 0.7) - 0.5), pd = smoothstep(0.64, 0.68, wq) * uReal * smoothstep(0.15, 0.6, uWet), dmp = smoothstep(0.55, 0.64, wq) * uReal * (0.3 + 0.7 * uWet);',   // (v416: standing water only when it has rained - js/weather.js - a faint damp tone otherwise)
    '        base *= (1.0 - 0.3 * dmp) * (1.0 - 0.35 * pd); spec = mix(spec, 1.5, pd); shin = mix(shin, 320.0, pd); refl = max(refl, 0.72 * pd); n = normalize(mix(n, vec3(0.0, 1.0, 0.0), pd)); } }',
    '  }',
    // contact darkening near the ground on vertical walls
    // HD relief: mortar joints, stone courses, slate edges, paving and tarmac grain catch the light (fades out before it can shimmer)
    '  float bk = (m == 4.0 || m == 18.0) ? 0.035 : (m == 3.0 || m == 15.0) ? 0.03 : (m == 20.0 || m == 11.0) ? 0.05 : m == 6.0 ? 0.02 : m == 2.0 ? 0.004 : (m == 5.0 || m == 16.0 || m == 19.0) ? 0.003 : 0.0;',
    '  bk *= (1.0 - lodM) * (1.0 - 0.65*uFlat) * (m == 4.0 ? 1.0 - smoothstep(0.006, 0.02, fwv) : m == 11.0 ? (n.y > 0.985 ? 0.0 : 1.0 - smoothstep(0.012, 0.035, fwv)) : m == 20.0 ? 1.0 - smoothstep(0.009, 0.025, fwv) : m == 18.0 ? 1.0 - smoothstep(0.01, 0.03, fwv) : (m == 3.0 || m == 15.0) ? 1.0 - smoothstep(0.015, 0.045, fwv) : m == 6.0 ? 1.0 - smoothstep(0.008, 0.025, fwv) : 1.0);',   // (v258: tile, slate, stone, paving and board relief gone before its joints are a few pixels apart - thin joints bent the light into glittering dots that flickered as you moved; none on a membrane)
    '  if (phK >= 0.0) bk = 0.0;',
    '  if (bk > 0.0) {',
    '    bool vert = abs(n.y) <= 0.6; vec2 ub = vert ? uvW : uvH; float ee = 0.015;',
    '    float h0 = hgt(m, ub), hu = hgt(m, ub + vec2(ee, 0.0)), hv = hgt(m, ub + vec2(0.0, ee));',
    '    vec2 g = vec2(hu - h0, hv - h0) / ee;',
    '    vec3 T = vert ? (abs(n.x) > abs(n.z) ? vec3(0.0,0.0,1.0) : vec3(1.0,0.0,0.0)) : vec3(1.0,0.0,0.0);',
    '    vec3 Bt = vert ? vec3(0.0,1.0,0.0) : vec3(0.0,0.0,1.0);',
    '    n = normalize(n - bk * (g.x * T + g.y * Bt));',
    '    float gk = (m == 5.0 || m == 16.0 || m == 19.0) ? 0.05 : 0.25; ao *= mix(1.0 - gk + gk * h0, 1.0, 0.85 * uFlat);',   // grime in the joints (smooth plaster and render: barely - else a painted wall looks clouded)
    '  }',
    '  if (uFlat > 0.0 && m != 8.0 && m != 10.0 && m != 22.0) base = mix(base, mix(flat0, base, m == 13.0 ? 0.55 : (m == 12.0 || m == 18.0 || m == 4.0) ? 0.75 : (m == 5.0 || m == 16.0 || m == 19.0 || m == 22.0) ? 0.12 : 0.3), uFlat);',   // (cartoon: clean colours, the patterns only hinted)
    '  if (uPaint > 0.0 && m != 8.0 && m != 10.0 && m != 22.0) { float pk = (m == 5.0 || m == 23.0 || m == 21.0) ? 0.25 : 1.0, pd = n2(vW.xz*0.06 + vW.y*0.05)*0.65 + n2(uv*0.9)*0.35; base *= 1.0 + uPaint*pk*((pd - 0.5)*0.2); base = mix(base, base*vec3(1.04, 1.02, 0.94), uPaint*pk*smoothstep(0.55, 0.8, pd)*0.6); }',   // (indoors - plaster, ceilings, carpet - barely: brushed patches there read as stains)   // (painted: soft patches of warmer and cooler colour, as if brushed)
    '  if (uWall > 0.0 && m == 5.0 && abs(n.y) < 0.5 && !(p.x > -38.0 && p.x < 21.0 && p.z > -32.6 && p.z < -4.0) && !(p.x > -61.0 && p.x < -49.9 && p.z > -35.7 && p.z < -8.6)) {',   // (v322: nor the Steele Hall - an old house's plain plaster, not a band in mid-air up its double-height walls)   // (the corridors' plastered walls: warm white, a pale grey lower wall, a slim band in each floor's colour)
    '    float hs = mod(p.y + 0.2, 4.15) - 0.2, st = floor((p.y + 0.2) / 4.15);',
    '    vec3 lo = st < -0.5 ? vec3(0.56, 0.66, 0.58) : st < 0.5 ? vec3(0.5, 0.6, 0.7) : vec3(0.74, 0.6, 0.53);',   // (a quiet wayfinding colour for each floor: sage, steel blue, terracotta)
    '    vec3 pc = hs < 0.1 ? vec3(0.42, 0.43, 0.45) : hs < 1.0 ? vec3(0.87, 0.86, 0.83) : hs < 1.06 ? lo : vec3(0.96, 0.95, 0.93);',   // (a grey skirting, a hard-wearing pale grey lower wall, one slim band of the floor's colour, warm white above)
    '    base = mix(base, toLin(pc), uWall); }',
    // (v232) the light indoors gathers less in a room's edges: darker down at the skirting and up under the ceiling, as a real room is
    '  if (m == 5.0 && abs(n.y) < 0.5) { bool ph0 = p.x > -45.0 && p.x < 25.0 && p.z > -36.0 && p.z < 0.0; bool shH = p.x > -60.6 && p.x < -50.0 && p.z > -27.6 && p.z < -8.6; bool phc = p.x > -20.9 && p.x < 4.3 && p.z > -20.3 && p.z < -5.8; float pg = (p.x < -17.25 || (p.x < -12.8 && p.z > -20.35)) ? 2.55 : 3.43; float hw = shH ? p.y : ph0 ? (p.y < pg ? p.y : p.y < 7.58 ? p.y - pg : (phc && p.y > 11.0) ? p.y - 11.0 : p.y - 7.58) : mod(p.y + 0.2, 4.15) - 0.2; float chh = shH ? 8.0 : ph0 ? (p.y < pg ? pg : p.y < 7.58 ? 7.58 - pg : phc ? (p.y > 11.0 ? 2.5 : 3.42) : 4.6) : 3.9;',   // (v322: the Steele Hall one room - v469: 8.0 m to its vault's springing; v468: Portora House's second floor at 11.0 over its centre)
    '    ao *= mix(0.66, 1.0, smoothstep(0.0, 0.55, hw)) * mix(0.8, 1.0, smoothstep(chh, chh - 0.7, hw)); }',
    '  if (m != 8.0 && m != 10.0 && m != 1.0 && m != 17.0) { float df = smoothstep(140.0, 320.0, length(uCam - vW)); base = mix(base, flat0 * 0.85, df); }',
    '  if (abs(n.y) < 0.5 && m != 8.0) ao *= mix(0.62, 1.0, smoothstep(0.0, 1.4, p.y + 0.02));',
    '  vec3 v = normalize(uCam - vW);',
    '  float sh = m == 10.0 ? mix(shadow(n), 1.0, 0.65) : shadow(n);',
    '  sh = mix(sh, smoothstep(0.42, 0.62, sh), uToon * (m == 10.0 ? 0.0 : 1.0));',
    // (v350) the clouds' shadows: big soft patches sweeping over the grounds with the wind - the cloud layer taken 1.2 km up, the sun's
    //  ray from each point followed up to it; three octaves of plain noise are enough for shapes this broad
    '#ifdef GMASK',   // (v363) past the shadow map, the far shadows drawn flat into the grass map (trees and buildings), on the ground and low surfaces
    '  if (uReal > 0.0 && n.y > 0.3) { vec3 lq = vL.xyz / vL.w * 0.5 + 0.5; vec2 e3 = smoothstep(0.0, 0.1, lq.xy) * smoothstep(1.0, 0.9, lq.xy);',
    '    float nw = (lq.x > 0.0 && lq.x < 1.0 && lq.y > 0.0 && lq.y < 1.0 && uShadowOn > 0.5) ? e3.x * e3.y : 0.0; float fsh = texture2D(uGM, (p.xz - uGMB.xy) / uGMB.z).g;',
    '    sh = mix(min(sh, 1.0 - fsh * 0.88), sh, nw); }',
    '#endif',
    '#ifndef NOCS',
    '  sh *= vCS;',
    '#endif',   // (cartoon: shadows clean-edged, no speckled light leaking indoors)   // thin glass panes: no self-shadow stripes
    '  float d = max((dot(n, uSun) + wrap) / (1.0 + wrap), 0.0);',
    '  float hemi = n.y*0.5+0.5;',
    '  vec3 amb = mix(uGround, uSky, hemi) * ao;',
    '  if (abs(n.y) < 0.6 && m != 10.0 && m != 8.0 && (m < 27.5 || m > 29.5)) { vec2 sd = normalize(uSun.xz + vec2(0.0001, 0.0)); amb *= 0.86 + 0.28 * (dot(normalize(n.xz + vec2(0.0001, 0.0)), sd) * 0.5 + 0.5); }',
    '  if (m == 5.0 || m == 21.0 || m == 22.0 || inF > 0.5) amb = mix(amb, vec3(dot(amb, vec3(0.333))) * vec3(1.05, 1.0, 0.92), 0.55);',   // (indoors the light is the LED panels\' neutral white, not the blue of the sky)   // (v232: walls facing the light's side brighter than the ones turned away - the room reads in 3D, not as one flat white)
    '  amb = mix(amb, vec3(dot(amb, vec3(0.333))) * vec3(1.06, 1.0, 0.9), 0.55 * uToon * (1.0 - uCool));',
    '  amb = mix(amb, amb * vec3(0.86, 0.93, 1.12), uCool * (m == 2.0 ? 0.35 : 1.0));',
    '  if (m == 2.0 && n.y > 0.7) amb = mix(amb, vec3(dot(amb, vec3(0.333))) * vec3(1.03, 1.0, 0.95), 0.4 * uReal);',   // (v464: tarmac grey under the sky, as it is - not blue)   // (tarmac in shade stays grey, not blue)   // (painted adventure look: shade is cool blue-violet, sunlight warm)   // (cartoon: warm, neutral shade - no cold blue cast indoors)
    '  if (m == 22.0 || m == 23.0) amb = mix(uSky, vec3(dot(uSky, vec3(0.33))), 0.6) * 1.25 * ao;',
    '  if (n.y < -0.2) amb += vec3(0.3, 0.29, 0.25) * uSunCol * max(uSun.y, 0.0) * (-n.y) * 0.24 * ao * (1.0 - uNight);',   // (v464: the light thrown up off the sunlit ground into soffits, eaves and the undersides of things - they had been near black on a bright day)
    // (v263, photo-real: indoors the rooms' own light - a warm-neutral bounce off floor, walls and ceiling, the LED panels overhead -
    //  and the corners and edges of every room a little darker, the ground darker at the foot of the walls outside: js/realism.js)
    '  float inR = 0.0, inA = 0.0, cAO = 1.0, ledL = 0.0;',
    '  if (uReal > 0.0 && uMkOn > 0.5) { vec2 mq = (p.xz + n.xz * (abs(n.y) < 0.5 ? 0.4 : 0.12) - uMkR.xy) * uMkR.zw;',   // (v362: a wall looked up 0.4 m in front of it - an outside face, a pier on the facade, no longer lit by the rooms' ceiling panels)
    '    if (mq.x > 0.002 && mq.x < 0.998 && mq.y > 0.002 && mq.y < 0.998) { vec4 mA = texture2D(uMk, mq);',
    '      float st = floor((p.y + (n.y < -0.6 ? -0.5 : 0.25)) / 4.15); inA = mA.a * step(p.y, 12.0);',
    '      if (st > -1.5 && st < 1.5) { inR = st < -0.5 ? mA.r : st < 0.5 ? mA.g : mA.b; vec4 mC = texture2D(uMk3, (p.xz - uMkR3.xy) * uMkR3.zw); float chh = 2.0 + 8.5 * (st < -0.5 ? mC.r : st < 0.5 ? mC.g : mC.b);',   // (the floor under the LED grid, and its ceiling's height)
    '        vec4 mB = texture2D(uMk2, abs(n.y) > 0.6 ? mq : (p.xz + n.xz * 0.3 - uMkR.xy) * uMkR.zw); float pr = st < -0.5 ? mB.r : st < 0.5 ? mB.g : mB.b;',
    '        cAO = abs(n.y) > 0.6 ? 1.0 - 0.48 * smoothstep(0.03, 0.5, pr) : 1.0 - 0.42 * smoothstep(0.24, 0.55, pr);',
    '        if (inR > 0.004) ledL = ledAt(vec3(qPr.x, p.y, qPr.y), vec3(qNr.x, n.y, qNr.y), st * 4.15 + chh) * pow(chh / 3.9, 1.3); }',   // (a hall's high ceiling: brighter fittings, further off)
    '      if (inA < 0.5 && n.y > 0.6 && (m == 1.0 || m == 2.0 || m == 3.0 || m == 7.0 || m == 24.0)) cAO *= 1.0 - 0.36 * smoothstep(0.02, 0.5, texture2D(uMk2, mq).a); }',
    '    cAO = mix(1.0, cAO, uReal); inA *= uReal; inR *= uReal;',
    '    vec3 inAmb = vec3(0.2, 0.198, 0.19) * (0.6 + 0.4 * (n.y * 0.5 + 0.5)) * (1.0 + 0.6 * smoothstep(-0.5, -0.95, n.y)) * ao;',
    '    inAmb *= mix(1.0, max(rmOn(qPr, p.y + (n.y < -0.6 ? -0.5 : 0.25)), 0.12), uNight);',   // (v362: after dark, rooms whose lights are off are dark too)   // (v342: a ceiling takes the light thrown back off the floor, desks and walls - pale, not dark grey)
    '    amb = mix(amb, inAmb, inA * (m == 10.0 ? 0.0 : 1.0)) * cAO;',
    '    if (inA > 0.01 && m != 10.0) { vec2 wq = (p.xz + n.xz * 0.2 - uMkR3.xy) * uMkR3.zw; float wdl = texture2D(uMk3, wq).a;',
    '      vec2 gw = vec2(texture2D(uMk3, wq + vec2(uMkR3.z, 0.0)).a - texture2D(uMk3, wq - vec2(uMkR3.z, 0.0)).a, texture2D(uMk3, wq + vec2(0.0, uMkR3.w)).a - texture2D(uMk3, wq - vec2(0.0, uMkR3.w)).a);',
    '      float fw = length(gw) > 0.004 ? dot(n.xz, normalize(gw)) : 0.0;',   // (a face turned towards the windows takes their light; one turned away, little)
    '      amb += vec3(0.2, 0.225, 0.26) * wdl * (0.42 * max(n.y, 0.0) + 0.45 * max(fw, 0.0) + 0.16) * inA * cAO * ao * (1.0 - uNight); } }',   // (v328: daylight from the windows, brightest along them and falling away across the room - js/realism.js)   // (v328: daylight from the windows, brightest along them and falling away across the room - js/realism.js)   // (a ceiling indoors is lit by the room: the light off the floor and walls, not the grass outside)
    // (v386) rain (js/weather.js): out of doors, the ground's upper faces wet - darker, glossy, the sky in them; puddles lying in the dips
    //  of the tarmac and the paving, the grass and the soil only darkened
    '  if (uWet > 0.0 && inA < 0.5 && n.y > 0.55 && (m == 1.0 || m == 2.0 || m == 3.0 || m == 4.0 || m == 7.0 || m == 11.0 || m == 12.0 || m == 16.0 || m == 24.0)) {',
    '    bool sft = m == 1.0 || m == 24.0 || m == 7.0; float pd = (m == 2.0 || m == 3.0 || m == 16.0) ? smoothstep(0.6 + 0.1 * (1.0 - uWet), 0.74 + 0.1 * (1.0 - uWet), fbm(p.xz * 0.28 + 3.7)) : 0.0, wk = uWet * (1.0 - 2.0 * inA);',
    '    base *= mix(1.0, sft ? 0.8 : 0.56 - 0.1 * pd, wk); spec = mix(spec, sft ? 0.22 : 0.85 + 0.9 * pd, wk); shin = mix(shin, sft ? 20.0 : 70.0 + 140.0 * pd, wk);',
    '    if (!sft) refl = max(refl, wk * (0.16 + 0.6 * pd));',
    '    if (uRain > 0.02 && pd > 0.05) { float fd = (1.0 - smoothstep(4.0, 20.0, length(uCam - vW))) * (1.0 - smoothstep(0.012, 0.03, FWU(p.xz))); vec2 rr = rip(p.xz, uTime) * 0.2 * uRain * pd * fd; n = normalize(n + vec3(rr.x, 0.0, rr.y)); } }',   // (and in the puddles)
    // (v409) and the walls out of doors darkened by the rain - brick, stone and render a shade deeper, in uneven runs down the face
    '  if (uWet > 0.0 && inA < 0.5 && abs(n.y) < 0.35 && (m == 4.0 || m == 18.0 || m == 19.0 || m == 27.0 || m == 5.0)) { vec2 wq = vec2(dot(p.xz, normalize(vec2(-n.z, n.x) + 1e-4)), p.y);',
    '    float wr = uWet * (1.0 - 2.0 * inA) * (0.5 + 0.5 * n2(vec2(wq.x * 0.9, wq.y * 0.08)));',
    '    base *= 1.0 - 0.22 * wr; spec = mix(spec, max(spec, 0.35), wr); shin = mix(shin, max(shin, 30.0), wr); }',
    // (v397) snow lying: out of doors, on whatever faces the sky - the grass, the soil, roofs, rock, the tops of walls and steps, the paving
    //  and tarmac (thinner there, and patchy) - white, in drifts thicker in some places than others; the steeper, the less
    '  if (uSnow > 0.01 && inA < 0.5 && n.y > 0.4 && (m == 1.0 || m == 2.0 || m == 3.0 || m == 7.0 || m == 11.0 || m == 12.0 || m == 16.0 || m == 18.0 || m == 20.0 || m == 24.0 || m == 27.0 || m == 13.0 || m == 39.0 || m == 6.0 || m == 9.0 || (m == 0.0 && uGlow < 0.01 && uTint.a > 0.99))) {',   // (v401: and the tops of benches, bins, cars and sheds; v413: the courts - not the game\'s own glowing markers)
    '    float hard = (m == 2.0 || m == 3.0 || m == 16.0) ? 1.0 : 0.0, dr = n2(p.xz * 0.9) * 0.6 + n2(p.xz * 4.3) * 0.4;',
    '    float sc = uSnow * smoothstep(0.4, 0.85, n.y) * smoothstep(0.25 + 0.35 * hard, 0.55 + 0.3 * hard, dr + uSnow * 0.35) * (1.0 - 2.0 * inA) * (m == 13.0 ? 0.55 : 1.0);',
    '    base = mix(base, vec3(0.78, 0.8, 0.86) * (0.92 + 0.08 * n2(p.xz * 22.0)), sc); spec = mix(spec, 0.25, sc); shin = mix(shin, 14.0, sc); refl = mix(refl, 0.0, sc); }',
    // (v402) a winter's frost: on a clear morning the grass, the roofs, car tops and benches whitened and glittering, gone by mid-morning
    '  if (uFrost > 0.01 && inA < 0.5 && n.y > 0.3 && (m == 1.0 || m == 24.0 || m == 11.0 || m == 20.0 || m == 39.0 || m == 6.0 || m == 13.0 || m == 12.0 || m == 27.0 || m == 16.0 || m == 3.0 || m == 9.0)) {',
    '    float fr = uFrost * smoothstep(0.3, 0.8, n.y) * ((m == 3.0 || m == 16.0) ? 0.45 : 1.0) * (0.7 + 0.3 * n2(p.xz * 3.1)) * (1.0 - 2.0 * inA) * (m == 13.0 ? 0.35 : 1.0);',
    '    base = mix(base, vec3(0.56, 0.6, 0.64), fr * ((m == 11.0 || m == 20.0 || m == 39.0) ? 0.6 : 0.4)); spec = mix(spec, 0.9, fr); shin = mix(shin, 60.0, fr);',
    '    emis += vec3(0.9, 0.95, 1.0) * step(0.986, h21(floor(p.xz * 55.0) + floor(p.y * 9.0))) * fr * 0.7 * sh * (1.0 - smoothstep(0.004, 0.012, FWU(p.xz))) * (1.0 - uNight * 0.7); }',
    '  vec3 hv = normalize(uSun + v);',
    '  float sp = pow(max(dot(n,hv),0.0), shin) * spec * sh;',
    '  float fres = pow(1.0 - max(dot(n,v),0.0), 5.0);',
    '  float ct = (m == 28.0 || m == 29.0) ? 1.0 - 0.85*uReal : 0.0;',   // (v263: in the photo-real look the robots are lit like everything else - painted metal and plastic, not cartoons)   // (v181: the characters and the malware - toy figures, cartoon-lit in any style)
    '  float lit = d*sh; float tb = (smoothstep(0.03, 0.26, d)*0.7 + smoothstep(0.45, 0.72, d)*0.3) * sh; lit = mix(lit, tb, max(uToon, 0.6*ct));',
    '  amb *= 1.0 + 0.35*ct;',   // (cartoon: soft-edged light and shade bands)
    '  vec3 col = base*(amb*(1.0 + 0.55*uToon) + uSunCol*lit) + uSunCol*sp*(1.0 - 0.45*uToon);',
    // (v479) the characters' materials, lit physically: a GGX highlight (its spread from the surface's roughness, its strength
    //  from the Fresnel term, energy kept), the sky - or the room, indoors - in every surface at its own sharpness, and per material:
    //  45 the robots' paint - a satin base coat under a clear coat; 46 bare metal, brushed, that
    //  colours its own reflections; 47 rubber; 48 wool (the blazer, trousers, skirt) - no shine, a soft sheen at the edges, a fine
    //  twill; 49 cotton (the shirt, socks) - softer, a little light through it; 50 polished leather (the shoes); 51 the visors' dark
    //  coated glass. Patterns follow the part (vO), not the world, so they stay put as the characters move
    '  if (m > 44.5 && m < 51.5) {',
    '    float rgh = 0.5, mtl = 0.0, ccA = 0.0, ccR = 0.08, shn = 0.0; vec3 f0 = vec3(0.04); vec3 nB = n; float ow = FWO(vO) + 1e-5;',
    '    if (m == 45.0) { rgh = 0.38; mtl = 0.2; ccA = 1.0; ccR = 0.05; }',
    '    else if (m == 46.0) { rgh = 0.3; mtl = 1.0; float br = mix(0.5, n2(vec2(vO.x * 900.0 + vO.z * 900.0, vO.y * 6.0)), 1.0 - smoothstep(0.0008, 0.003, ow)); rgh = mix(0.22, 0.4, br); base *= 0.92 + 0.12 * br; }',
    '    else if (m == 47.0) { rgh = 0.82; shn = 0.25; }',
    '    else if (m == 48.0) { rgh = 0.92; shn = 1.0; float tw = abs(fract((vO.x + vO.y * 1.15 + vO.z) * 190.0) - 0.5) * 2.0, tk = 1.0 - smoothstep(0.0015, 0.005, ow); base *= 1.0 + (tw - 0.5) * 0.16 * tk; base *= 0.94 + 0.1 * n2(vO.xy * 60.0 + vO.z * 31.0); }',
    '    else if (m == 49.0) { rgh = 0.78; shn = 0.55; float wv = (sin(vO.x * 2600.0) * sin(vO.y * 2600.0 + vO.z * 2600.0)) * 0.5 + 0.5, wk = 1.0 - smoothstep(0.0006, 0.002, ow); base *= 1.0 + (wv - 0.5) * 0.08 * wk; }',
    '    else if (m == 50.0) { rgh = 0.34; ccA = 0.7; ccR = 0.12; base *= 0.95 + 0.08 * mix(0.5, n2(vO.xz * 120.0 + vO.y * 40.0), 1.0 - smoothstep(0.003, 0.01, ow)); }',
    '    else { rgh = 0.05; f0 = vec3(0.2); }',
    '    vec3 Lc = uSun; vec3 H = normalize(Lc + v); float NoV = max(dot(nB, v), 0.02), NoL = max(dot(nB, Lc), 0.0), NoLw = max((dot(n, Lc) + wrap) / (1.0 + wrap), 0.0), NoH = max(dot(nB, H), 0.0), VoH = max(dot(v, H), 0.0);',
    '    float a = rgh * rgh, a2 = a * a, dd = NoH * NoH * (a2 - 1.0) + 1.0, Dg = a2 / (3.14159 * dd * dd + 1e-5), kk = (rgh + 1.0) * (rgh + 1.0) / 8.0, Gg = (NoV / (NoV * (1.0 - kk) + kk)) * (NoL / (NoL * (1.0 - kk) + kk));',
    '    vec3 F0 = mix(f0, base, mtl), Fs = F0 + (1.0 - F0) * pow(1.0 - VoH, 5.0);',
    '    vec3 spD = min(Dg * Gg * Fs * 3.14159 / (4.0 * NoV + 1e-3), vec3(40.0));',
    '    vec3 kd = (1.0 - Fs) * (1.0 - mtl);',
    '    vec3 rr = reflect(-v, nB); vec3 sk = skyCol(vec3(rr.x, abs(rr.y), rr.z)); float skl = smoothstep(0.02, 0.24, rr.y);',
    '    sk = mix(mix(uGround * 0.4, vec3(0.06, 0.075, 0.06), smoothstep(-0.05, 0.05, rr.y)), sk, skl);',   // (the skyline of trees and buildings low in it, the ground below)
    '    vec3 inE = mix(vec3(0.15, 0.145, 0.14), vec3(1.05, 1.03, 0.98), smoothstep(0.1, 0.75, rr.y)) * mix(1.0, 0.35, uNight * 0.6);',   // (indoors: the floor dark, the walls, the bright ceiling panels)
    '    vec3 envS = mix(sk * (1.0 - 0.75 * uNight), inE, inA); vec3 envD = mix(uGround, uSky, rr.y * 0.5 + 0.5) * 0.9; envD = mix(envD, amb, inA);',
    '    vec3 env = mix(envS, envD, smoothstep(0.1, 0.85, rgh));',
    '    vec3 Fr = F0 + (max(vec3(1.0 - rgh), F0) - F0) * pow(1.0 - NoV, 5.0);',
    '    vec3 c2 = kd * base * (amb + uSunCol * NoLw * sh) + uSunCol * spD * NoL * sh + env * Fr * ao * mix(1.0, 0.55, rgh);',
    '    if (shn > 0.0) { float sf = pow(1.0 - NoV, 4.0), sb = pow(max(dot(-v, Lc), 0.0), 2.0); c2 += (base * 0.6 + 0.08) * shn * (sf * (amb * 0.9 + uSunCol * 0.35 * sh * NoLw) + sb * uSunCol * 0.12 * sh * (1.0 - NoV)); }',   // (the cloth's sheen: bright along its edges, and lit through from behind the sun)
    '    if (m == 49.0) c2 += base * uSunCol * sh * max(dot(-n, Lc), 0.0) * 0.18;',   // (a little sun through the cotton)
    '    if (ccA > 0.0) { float ca = ccR * ccR, ca2 = ca * ca, cd = max(dot(n, H), 0.0); cd = cd * cd * (ca2 - 1.0) + 1.0; float cD = ca2 / (3.14159 * cd * cd + 1e-5), cF = 0.04 + 0.96 * pow(1.0 - max(dot(n, v), 0.02), 5.0);',
    '      vec3 rc2 = reflect(-v, n); vec3 sc2 = mix(mix(uGround * 0.4, vec3(0.06, 0.075, 0.06), smoothstep(-0.05, 0.05, rc2.y)), skyCol(vec3(rc2.x, abs(rc2.y), rc2.z)), smoothstep(0.02, 0.24, rc2.y)) * (1.0 - 0.75 * uNight);',
    '      sc2 = mix(sc2, inE, inA); cF = max(cF, 0.06); c2 = c2 * (1.0 - cF * ccA) + ccA * (uSunCol * min(cD, 60.0) * 0.06 * max(dot(n, Lc), 0.0) * sh + sc2 * cF * 1.3 * ao); }',
    '    col = c2; fres = 0.0; }',
    '  col = mix(col, vec3(dot(col, vec3(0.3, 0.59, 0.11))) * vec3(0.78, 0.88, 1.18), uNight * 0.7 * uReal * (1.0 - inA));',   // (v368) night outdoors: moonlight and starlight leave the eye little colour - greys and blues; the rooms' own lights, lamps and windows keep theirs (added below)
    '  if (inR > 0.0 && m != 10.0) col += base * vec3(1.0, 0.975, 0.93) * ledL * 1.85 * inR * cAO * ao * mix(1.0, max(rmOn(qPr, p.y + (n.y < -0.6 ? -0.5 : 0.25)), 0.03), uNight);',
    '  if (inA > inR && m != 10.0) col += base * vec3(1.0, 0.965, 0.9) * (inA - inR) * (0.26 + 0.3 * max(n.y, 0.0)) * cAO * ao;',   // (Portora House and the rooms off the LED grid: their own lights, an even overhead light)
    '  col += tl * base * uSunCol * (pow(max(dot(-v, uSun), 0.0), 3.0) * 0.7 + 0.12) * (0.35 + 0.65*sh);',
    '  if (refl > 0.0) { vec3 r = reflect(-v, inF > 0.5 ? vec3(0.0, 1.0, 0.0) : n);',
    '    if (m == 10.0) { vec2 pid = vec2(floor(p.y / 1.35), floor((p.x + p.z) / 1.1)); r = normalize(r + vec3(h21(pid) - 0.5, 0.0, h21(pid + 7.7) - 0.5) * 0.05); }',   // (v341: no two panes quite flat or quite in line - the reflections step from pane to pane)
    '    vec3 rc = skyCol(vec3(r.x, abs(r.y), r.z));',
    '    if ((m == 8.0 || m == 10.0 || m == 25.0 || m == 35.0 && inF < 0.5 || ((m == 2.0 || m == 3.0) && refl > 0.3) || (m == 39.0 && vC.b > 2.5 && vC.b < 3.5)) && r.y > 0.0) { vec2 cq = r.xz / (r.y + 0.08) * 1.6 + vec2(uCTf*0.012, uCTf*0.004); float cr = fbm(cq)*1.1 + fbm(cq*2.3 + 4.0)*0.35;',   // (v327: the clouds mirrored too - the water had shown a clear blue sky under a cloudy one)
    '      float cc = smoothstep(0.55 - uCloud*0.25, 0.95, cr) * smoothstep(0.0, 0.18, r.y), th = smoothstep(0.85, 1.35, cr); rc = mix(rc, mix(vec3(0.97, 0.97, 1.0), uFog*0.85, 0.3) * (1.0 - 0.32*th) * (1.0 - 0.6*uNight), cc*0.85); }',
    '    float az = atan(r.z, r.x);',
    '    float sky = smoothstep(0.02 + 0.16*n2(vec2(az*9.0, 1.0)) * (0.6 + 0.4*n2(vec2(az*31.0, 3.0))), 0.25, r.y);',   // a skyline of trees and buildings
    '    rc = mix(mix(uGround*0.35, vec3(0.05,0.07,0.05), smoothstep(-0.05, 0.05, r.y)), rc, sky);',
    '    if (m == 8.0) { vec3 rw = reflect(-v, normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.82))); float aw = atan(rw.z, rw.x);',   // (v366) the lough mirrors its wooded banks: a band of dark trees along the water's far edge,
    '      float th2 = 0.045 + 0.07 * n2(vec2(aw * 5.0, 2.0)) + 0.035 * n2(vec2(aw * 19.0, 5.0)) + 0.014 * n2(vec2(aw * 61.0, 9.0));',   //  its top ragged with crowns, streaked up and down by the ripples
    '      float tb = 1.0 - smoothstep(th2 - 0.008, th2 + 0.014, rw.y + (r.y - rw.y) * 0.2);',
    '      vec3 tcol = mix(vec3(0.03, 0.045, 0.026), vec3(0.075, 0.115, 0.05) * (0.75 + 0.5 * n2(vec2(aw * 40.0, rw.y * 30.0))), smoothstep(th2 * 0.2, th2 * 0.9, rw.y)) * (1.0 - 0.8 * uNight);',
    '      rc = mix(rc, tcol, tb * 0.92); }',
    '    if (inF > 0.5 && r.y > 0.04) { float hsF = mod(p.y + 0.2, 4.15) - 0.2, tc = (3.9 - hsF) / r.y; vec2 tt = rotQ(p.xz + r.xz * tc) / 0.6, ff = fract(tt), pm2 = mod(floor(tt), vec2(4.0, 3.0));',
    '      float bl = clamp(0.12 + tc * 0.025, 0.12, 0.45), ld = (pm2.x < 0.5 && pm2.y < 1.5) ? smoothstep(0.0, bl, ff.x) * smoothstep(1.0, 1.0 - bl, ff.x) * smoothstep(0.0, bl, ff.y) * smoothstep(1.0, 1.0 - bl, ff.y) : 0.0;',
    '      rc = mix(vec3(0.4, 0.4, 0.41), vec3(1.55, 1.52, 1.46), ld) * mix(1.0, 0.6, smoothstep(6.0, 30.0, tc)); }',   // (the ceiling tiles grey, its LED panels bright; softer and dimmer the further the reflection travels)
    '    if (m == 35.0) { float yy = r.y * 0.5 + 0.5, pn = step(0.5, fract(dot(p.xz, vec2(0.7, 0.7)) * 0.8 + r.x * 3.0));',   // (a mirror shows the room: pale walls, the bright ceiling over them, the darker floor under)
    '      rc = mix(mix(vec3(0.16, 0.15, 0.14), vec3(0.62, 0.61, 0.58) * (0.92 + 0.1 * pn), smoothstep(0.25, 0.4, yy)), vec3(1.1, 1.08, 1.04), smoothstep(0.72, 0.8, yy)); fres = 0.0; }',
    '    col = mix(col, rc, refl*(0.08 + 0.92*fres) + refl*0.25*(1.0-fres)*(m == 10.0 ? 1.0 : 0.0) + (m == 35.0 ? 0.72 : 0.0)); }',
    '#ifdef GMASK',   // (v353) the street lamps' warm pools of light on the drive, the paths and the grass at night
    '  if (uNight > 0.01 && inA < 0.5) { float lmp = texture2D(uGM, (p.xz - uGMB.xy) / uGMB.z).r; col += base * vec3(1.0, 0.72, 0.42) * lmp * uNight * 2.2 * (0.25 + 0.75 * max(n.y, 0.0)) * ao * step(0.5, 1.0 - step(0.9, -n.y)); }',
    '#endif',
    // (v464) rough ground - tarmac, concrete, gravel - takes little of the sky's sheen at a glance, and that grey: a car park had looked navy blue
    '  float rgh = (m == 2.0 || m == 16.0 || m == 7.0) && n.y > 0.7 ? 1.0 : 0.0;',
    '  col += fres * mix(uSky, vec3(dot(uSky, vec3(0.333))), rgh * 0.6) * (1.0 - 0.6 * rgh) * (0.12 + wrap*0.5*(1.0 - tl)) * ao * (1.0 - 0.6*tl) + emis;',
    '  col = mix(col, col * vec3(0.9, 0.95, 1.08), uCool * (1.0 - lit) * ((m == 2.0 || m == 3.0 || m == 16.0) ? 0.2 : 0.45));',
    '  col += uRim * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.16 * ao * (1.0 - abs(n.y)) * (vec3(0.9) + uSky);',
    '  col += ct * pow(1.0 - max(dot(n, v), 0.0), 2.4) * 0.38 * ao * (vec3(0.85, 0.9, 1.0) + uSky*0.6) * (0.55 + 0.45*sh);',   // (their rim of light)   // (a soft rim light on the edges of things)
    '  float e = max(max(m == 13.0 ? 0.0 : vC.a, uGlow), eM);',
    '  col = mix(col, base*2.2 + base*0.3, clamp(e,0.0,1.0));',
    '  float dist = length(uCam - vW);',
    '  float f = clamp((dist-uFogR.x)/(uFogR.y-uFogR.x),0.0,1.0);',
    '  vec3 fogc = skyCol(normalize(vec3(vW.x-uCam.x, 0.02, vW.z-uCam.z)));',
    '  col = mix(col, fogc, f*f*(3.0-2.0*f));',
    '  if (uMist > 0.001 && vW.y < -12.0) { float hL = max(vW.y + 26.65, 0.0), hc = max(uCam.y + 26.65, 0.0);',   // (v370) mist lying on the lough and the low meadows at dawn and through the night, thickest at the water,
    '    float md = uMist * (1.0 - exp(-dist / 120.0)) * exp(-hL / 2.6) * mix(1.0, 0.7, smoothstep(4.0, 30.0, hc)) * (0.65 + 0.7 * n2(vW.xz * 0.018 + vec2(uTime * 0.012, uTime * 0.005)));',   //  drifting in slow banks
    '    col = mix(col, mix(fogc, vec3(dot(fogc, vec3(0.33))), 0.5) * 1.1 + uSunCol * 0.025, clamp(md, 0.0, 0.88)); }',
    '  vec3 rh = col * (1.0 + col / 4.0) / (1.0 + col); rh = mix(rh, vec3(dot(rh, vec3(0.333))), smoothstep(0.75, 1.0, dot(rh, vec3(0.333))) * 0.35);',   // (the toon curve, its brightest highlights eased towards white rather than clipping)
    '  col = mix(aces(col * 0.92), rh * 1.02, uToon * 0.8);',
    '  float oa = m == 40.0 ? wcov : m == 10.0 && uTint.a < 0.99 ? clamp(uTint.a + 0.22 + 0.5*fres, 0.0, 0.92) : uTint.a;',   // (glazing: the sky more and more opaque in it towards a glancing angle)
    '  gl_FragColor = vec4(sqrt(col), oa);',
    '}'
  ].join('\n');
  // grass field: a patch of blades tiled round the camera; terrain height and a grass mask come from textures
  var VSG = HP + [NOISE,
    'attribute vec4 aG; attribute vec3 aR;',
    'uniform vec4 uHB; uniform mat4 uPV; uniform mat4 uLPV; uniform vec2 uOrg; uniform sampler2D uHT; uniform sampler2D uMT; uniform vec4 uMB; uniform vec3 uCam; uniform vec3 uFoc; uniform float uTime; uniform float uRad; uniform float uDen; uniform float uWide; uniform float uReal; uniform float uGustV; uniform float uCTg;',
    'uniform float uSc; uniform float uPx; uniform float uNear; uniform float uRadT; uniform vec4 uPA[3]; uniform vec4 uPB[3];',   // (v345: the rugby pitches - centre, turn; half width, half length, in-goal depth)
    'float dash(float t, float L){ float nn = floor(L / 3.0); return step(fract(t * nn), 0.5); }',
    'float lineAt(vec2 r){ float w = 0.0;',   // (v345: is this blade on a painted line? the same lines as js/estate.js paints - touchlines, the lines across, the dashed ones)
    '  for (int i = 0; i < 3; i++) { vec4 A = uPA[i], B = uPB[i]; if (B.x <= 0.0) continue; vec2 d = r - A.xy; float lx = d.x*A.z - d.y*A.w, lz = d.x*A.w + d.y*A.z, X = B.x, Z = B.y, G = B.z, hw = 0.065;',
    '    if (abs(lx) > X + 0.3 || abs(lz) > Z + G + 0.3) continue;',
    '    w = max(w, step(abs(abs(lx) - X), hw));',
    '    w = max(w, step(abs(abs(lz) - Z - G), hw)); w = max(w, step(abs(abs(lz) - Z), hw)); w = max(w, step(abs(abs(lz) - 0.56 * Z), hw)); w = max(w, step(abs(lz), hw));',
    '    w = max(w, step(abs(abs(lz) - 10.0), hw) * dash((lx + X) / (2.0 * X), 2.0 * X));',
    '    float ax = abs(lx); if (abs(lz) < Z - 5.0) w = max(w, (step(abs(ax - X + 5.0), hw) + step(abs(ax - X + 15.0), hw)) * dash((lz + Z - 5.0) / (2.0 * Z - 10.0), 2.0 * Z - 10.0)); }',
    '  return min(w, 1.0); }',   // (v336: the patch's scale - the near layer is the same patch shrunk, its blades five times as thick on the ground - one pixel's width at 1 m, near layer or not)
    'varying vec3 vCol; varying vec3 vN; varying vec3 vW; varying vec4 vLP; varying float vT; varying float vF; varying float vCS; varying float vLm; varying float vSh; uniform float uCloud; uniform vec3 uSunV;',
    'float hv(vec2 g){ vec4 c = texture2D(uHT, (g + 0.5) / 256.0); return (c.r*65280.0 + c.g*255.0) / 65535.0 * 128.0 - 64.0; }',
    'float hAt(vec2 p){ vec2 q = clamp((p - uHB.xy) / uHB.z, vec2(0.0), vec2(254.0)); vec2 g = floor(q); vec2 f = q - g;',   // (a 256-square of the ground's heights round you, re-laid as you go)
    '  float h0 = hv(g), h1 = hv(g + vec2(0.0,1.0)), h2 = hv(g + vec2(1.0,1.0)), h3 = hv(g + vec2(1.0,0.0));',
    '  return f.y >= f.x ? h0 + f.x*(h2-h1) + f.y*(h1-h0) : h0 + f.x*(h3-h0) + f.y*(h2-h3); }',
    'void main(){',
    '  vec2 root = uOrg + aG.xy * uSc;',
    '  vec2 mu = (root - uMB.xy) / uMB.z;',
    '  vec4 mk = texture2D(uMT, mu);',
    '  float dens = mk.b * step(0.0, mu.x) * step(0.0, mu.y) * step(mu.x, 1.0) * step(mu.y, 1.0);',
    '  float d = length(root - uFoc.xz);',
    '  float RR = mix(uRad, max(uRad, uRadT), step(0.5, mk.a));',   // (v336: the long grass reaches further than the lawns' - a meadow does not end in a flat green floor 20 m off)
    '  float fade = uNear > 0.5 ? 1.0 : 1.0 - smoothstep(RR*0.6, RR, d);',   // (the field's blades shrink away at its edge...)
    '  float thin = uNear > 0.5 ? 1.0 - smoothstep(uRad*0.5, uRad, d) : 1.0;',   // (...the near layer's thin out instead, into the field)
    '  float on = step(aR.z, dens * uDen * thin);',
    '  float r1 = fract(aR.x*13.7), r2 = fract(aR.x*7.13), r3 = fract(aR.x*31.7 + aR.y*3.1), tall = mk.a;',
    // heights: in the stylised looks as they were; photo-real (v336), a mown lawn's 3-9 cm and the long grass 20-80 cm
    '  float H = mix((0.16 + 0.42*aR.y) * mix(0.42, 1.0, tall), mix(0.03 + 0.065*aR.y, 0.2 + 0.52*aR.y*aR.y + 0.08*r2, tall), uReal) * fade * on;',
    '  H *= 1.0 - smoothstep(9.0, 14.0, length(root - uCam.xz)) * (1.0 - tall) * uReal;',   // (v464: a mown lawn\'s blades, a few centimetres tall, go out by 14 m in the photo-real look - past there each was a stray dark pixel; the lawn\'s own picture carries it)
    '  float a = aR.x * 6.2832; vec2 sd = vec2(cos(a), sin(a)); vec2 lean = vec2(-sd.y, sd.x) * (0.2 + 0.35*r1);',
    '  float t = aG.z, tip = max(step(1.001, abs(aG.w)), step(0.9, t));',   // (the blade's top triangle: its corners marked)
    '  float dc = length(root - uCam.xz) + 0.3;',
    // width: photo-real blades a few millimetres across (the stylised looks' broad ones as before), never thinner than about half a
    //  pixel so far ones do not shimmer; the field's thinned far patches widen each blade to make up
    '  float w0 = mix(0.034 * (0.7 + aR.y*0.6), mix(0.0023, 0.0042, tall) * (0.75 + 0.5*aR.y), uReal);',
    '  float w = max(w0, dc * uPx * 0.55) * uWide * (1.0 - t*0.9) * step(0.001, H);',
    // wind: gusts roll across the field as waves (bigger, slower ones and small fast ripples), every blade flutters a little in them
    '  vec2 WD = normalize(vec2(0.82, 0.46)), WP = vec2(-WD.y, WD.x);',
    '  float along = dot(root, WD), across = dot(root, WP);',
    '  float gust = n2(vec2(along*0.045 - uTime*0.55, across*0.03)) * 0.65 + n2(vec2(along*0.16 - uTime*1.9, across*0.12 + 4.0)) * 0.35;',
    '  gust = smoothstep(0.25, 0.85, gust);',
    '  float sway = sin(uTime*2.1 + along*0.4 + aR.x*6.0) * 0.12;',   // the steady back-and-forth
    '  float flutter = sin(uTime*9.0 + aR.x*60.0 + along) * 0.06 * gust;',
    '  float push = (0.18 + 0.9*gust*(1.0 + 0.8*uGustV) + sway*(1.0 + 0.5*uGustV)) * (0.6 + 0.4*aR.y);',   // (v407: harder in a wind)
    '  vec2 bend = (lean + WD * push + WP * flutter) * t * t * H;',
    '  float droop = 1.0 - 0.3 * min(1.0, push*push) * t;',   // a bent blade gets lower, its length stays about the same
    '  float gy = hAt(root) - 0.02;',
    '  vec3 p = vec3(root.x + sd.x*w*aG.w + bend.x, gy + H*t*droop, root.y + sd.y*w*aG.w + bend.y);',
    '  vN = normalize(vec3(-sd.y, 0.0, sd.x)); vT = t; vF = 0.0;',
    // the lawn's own greens, in the same drier and lusher patches and darker hollows as the ground under them
    '  float patchN = sin(root.x*0.061 + 1.3) * sin(root.y*0.047 + 0.4) * 0.5 + 0.5;',
    '  vec3 g = mix(vec3(0.27,0.4,0.16), vec3(0.37,0.5,0.22), clamp(aR.y*0.55 + patchN*0.45, 0.0, 1.0));',
    '  float big = fbm(root*0.03), mid = fbm(root*0.22);',
    '  g *= mix(vec3(1.0), vec3(1.17,1.07,0.77), smoothstep(0.42,0.8,big)*0.95*uReal); g *= mix(1.0, 0.82, smoothstep(0.48,0.85,mid)*0.72*uReal);',
    '  g = mix(g, vec3(0.5,0.49,0.32), step(0.96, fract(aR.x*7.13)) * 0.55);',   // the odd dry blade
    '  g = mix(g, vec3(0.62,0.57,0.37), tall * step(0.55, r2) * smoothstep(0.72, 0.97, t) * uReal * 0.85);',   // (v336) the long grass's seed heads, straw-pale
    '  g *= 1.0 + 0.22 * gust * t;',   // bent blades show their paler undersides: the travelling bright bands of a windy field
    '  g = mix(g, vec3(0.97, 0.97, 0.93) * (0.9 + 0.1 * aR.y), lineAt(root));',   // (v345: the line markers' white paint is on the blades, not under them)
    // (v336) flowers: daisies in patches on the lawns (a dandelion here and there), buttercups and clover in the long grass - a stalk
    //  and a little flat head facing the sky
    '  float flw = step(r3, mix(0.03, 0.022, tall) * smoothstep(0.56, 0.8, n2(root*0.33 + 7.0))) * uReal * step(0.001, H);',
    '  if (flw > 0.5) { float Hf = mix(0.05 + 0.05*aR.y, H * 0.92 + 0.04, tall), ts = min(t / 0.55, 1.0); vec2 bf = (lean * 0.3 + WD * push * 0.5) * ts * ts * Hf;',
    '    if (tip > 0.5) { float ang = a + (t > 0.9 ? 4.18879 : aG.w > 0.0 ? 2.0944 : 0.0), hr = mix(0.011, 0.009, tall) + dc * uPx * 0.5;',
    '      p = vec3(root.x + bf.x + cos(ang)*hr, gy + Hf + (t > 0.9 ? 0.003 : 0.0), root.y + bf.y + sin(ang)*hr); vN = vec3(0.0, 1.0, 0.0); vF = 1.0;',
    '      g = (tall > 0.5 ? r1 < 0.3 : r1 >= 0.22) ? vec3(0.95, 0.94, 0.9) : vec3(0.97, 0.8, 0.12); }',
    '    else { float ws = max(0.0011, dc * uPx * 0.35); p = vec3(root.x + sd.x*ws*aG.w + bf.x, gy + Hf*ts, root.y + sd.y*ws*aG.w + bf.y); } }',
    '  vW = p; vSh = (1.0 - tall) * uReal;',   // (v464: a mown lawn\'s short blades, photo-real: lit as the lawn under them is)
    '  g *= mix(vec3(1.0), vec3(0.84, 0.85, 0.87), uReal); vCol = g*g;',
    '  vLP = uLPV * vec4(p + vec3(0.0, 0.1, 0.0), 1.0); vLm = mk.r;',
    '  vCS = 1.0; if (uReal > 0.0 && uSunV.y > 0.05) { vec2 cq = (p.xz + uSunV.xz * (1200.0 - p.y) / uSunV.y) / 1200.0 * 1.6 + vec2(uCTg*0.012, uCTg*0.004);',   // (v350: the cloud shadows, as on the ground)
    '    float ccr = (n2(cq * 1.7) * 0.55 + n2(cq * 3.9 + 4.0) * 0.3 + 0.075) * 1.18; vCS = 1.0 - 0.72 * smoothstep(0.5 - uCloud * 0.25, 0.85, ccr) * uReal; }',   // (the finest octave left out for the blades - 100,000 of them)
    '  gl_Position = H > 0.001 ? uPV * vec4(p, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);',
    '}'].join('\n');
  var FSG = HP + ['uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform vec2 uFogR; uniform vec3 uCam; uniform sampler2D uShadow; uniform float uShadowOn; uniform float uShadowTexel;',
    'varying vec3 vCol; varying vec3 vN; varying vec3 vW; varying vec4 vLP; varying float vT; varying float vF; varying float vCS; varying float vLm; varying float vSh; uniform float uNightG; uniform float uMist; uniform float uFrostG;',
    'vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }',
    'float unpack(vec4 c){ return dot(c, vec4(1.0, 1.0/255.0, 1.0/65025.0, 1.0/16581375.0)); }',
    'void main(){',
    '  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; n = normalize(mix(n * 0.6 + vec3(0.0, 0.8, 0.0), vec3(0.0, 1.0, 0.0), vSh * 0.75));',
    '  float sh = 1.0;',
    '  if (uShadowOn > 0.5) { vec3 s = vLP.xyz / vLP.w * 0.5 + 0.5; if (s.x > 0.0 && s.x < 1.0 && s.y > 0.0 && s.y < 1.0 && s.z < 1.0) { sh = 0.0;',
    '    for (int x = -1; x <= 1; x += 2) for (int y = -1; y <= 1; y += 2) sh += (s.z - 0.002 > unpack(texture2D(uShadow, s.xy + vec2(float(x), float(y)) * uShadowTexel * 0.7))) ? 0.0 : 0.25; } }',
    '  vec3 v = normalize(uCam - vW);',
    '  sh *= vCS;',
    '  float dif = max(dot(n, uSun), 0.0);',
    '  float trans = pow(max(dot(-v, uSun), 0.0), 4.0) * 0.5 * vT * (1.0 - vF);',   // sunlight through the blades
    '  float ao = mix(mix(mix(0.5, 1.0, vT), 1.0, vF), 0.92, max(smoothstep(5.0, 15.0, length(uCam - vW)), vSh * 0.75));',   // (v464: further off a blade is a pixel or two - its dark root no longer shown, or a lawn is speckled black)
    '  vec3 amb = mix(uGround, uSky, 0.75) * ao;',
    '  vec3 col = vCol * (amb + uSunCol * (dif * 0.85 + trans) * sh * ao); col = mix(col, vec3(dot(col, vec3(0.3, 0.59, 0.11))) * vec3(0.78, 0.88, 1.18), uNightG * 0.7);',   // (v368: by moonlight the eye sees little colour - the lawn a grey-blue, not green)
    '  col += vCol * vec3(1.0, 0.72, 0.42) * vLm * uNightG * 2.2 * ao;',
    '  if (uFrostG > 0.0) col = mix(col, vec3(0.66, 0.7, 0.77) * (amb + uSunCol * dif * 0.85 * sh), uFrostG * (0.15 + 0.35 * vT));',   // (v402: frosted blades - and in snow, a little white on them)
    '  float dist = length(uCam - vW); float f = clamp((dist-uFogR.x)/(uFogR.y-uFogR.x),0.0,1.0);',
    '  col = mix(col, uFog, f*f*(3.0-2.0*f));',
    '  if (uMist > 0.001 && vW.y < -12.0) { float md = uMist * (1.0 - exp(-dist / 120.0)) * exp(-max(vW.y + 26.65, 0.0) / 2.6); col = mix(col, mix(uFog, vec3(dot(uFog, vec3(0.33))), 0.5) * 1.1 + uSunCol * 0.025, clamp(md, 0.0, 0.88)); }',
    '  col = aces(col * 0.95);',
    '  gl_FragColor = vec4(sqrt(col), 1.0);',
    '}'].join('\n');
  // depth pass (shadow map), depth packed into RGBA so it works on every WebGL 1 device
  var VSD = HP + ['attribute vec3 aP; attribute float aM; attribute vec4 aC; attribute vec4 aI; attribute vec2 aJ; uniform mat4 uLPV; uniform mat4 uM; uniform float uTime; uniform float uMatO; uniform float uInst; varying float vM; varying float vA;', WIND,
    'void main(){ vec4 w; if (uInst > 0.5) { float ic = cos(aJ.x), is = sin(aJ.x); vec3 p = aP * aI.w; w = vec4(aI.xyz + vec3(p.x*ic + p.z*is, p.y, -p.x*is + p.z*ic), 1.0); } else w = uM * vec4(aP,1.0); vM = uMatO >= 0.0 ? uMatO : aM; vA = aC.a; w.xyz = wind(w.xyz, vM); gl_Position = uLPV * w; }'].join('\n');
  var FSD = HP + ['varying float vM; varying float vA;', LEAFFN,
    'vec4 pack(float d){ vec4 e = fract(vec4(1.0,255.0,65025.0,16581375.0)*d); e -= e.yzww*vec4(1.0/255.0,1.0/255.0,1.0/255.0,0.0); return e; }',
    'void main(){ float lf = vM - 13.0;',
    '  if ((lf > 0.02 && lf < 0.49) || lf < -0.02) { bool nd = lf < 0.0; float lv = vA * 4.0, lev = floor(lv), lsh; vec2 lu = vec2((lf - (nd ? -0.45 : 0.05)) / 0.4, fract(lv) / 0.96);',
    '    if (lev > 2.5) { if (nd && abs(lu.x * 2.0 - 1.0) > 1.0 - lu.y) discard; }',
    '    else if ((nd ? needleCard(lu, lev < 0.5 ? 5.0 : lev < 1.5 ? 9.0 : 16.0, 0.0, lsh) : leafCard(lu, lev < 0.5 ? 5.0 : lev < 1.5 ? 9.0 : 16.0, 0.0, lsh)) < 0.5) discard; }',
    '  gl_FragColor = pack(gl_FragCoord.z); }'].join('\n');
  // sky: full-screen triangle
  var VSS = 'attribute vec2 aQ; varying vec2 vQ; void main(){ vQ = aQ; gl_Position = vec4(aQ, 0.9999, 1.0); }';
  var FSS = HP + ['varying vec2 vQ; uniform mat4 uInv; uniform vec3 uCam; uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uFog; uniform vec3 uZenith; uniform float uTime; uniform float uCloud; uniform float uNight; uniform float uBow; uniform float uCT;', NOISE,
    'void main(){',
    '  vec4 w = uInv * vec4(vQ, 1.0, 1.0); vec3 d = normalize(w.xyz/w.w - uCam);',
    '  float t = clamp(d.y, 0.0, 1.0);',
    '  vec3 col = mix(uFog, uZenith, pow(t, 0.55));',
    '  float s = max(dot(d, uSun), 0.0);',
    '  float ovk = 1.0 - smoothstep(0.95, 1.45, uCloud);',   // (v394: behind a sky full of rain cloud, no sun's disc - nor moon, nor stars)
    '  col += uSunCol * (pow(s, 900.0)*6.0*(1.0+uNight*2.0)*ovk + pow(s, 12.0)*0.18*(0.4 + 0.6*ovk) + pow(s, 3.0)*0.06*(1.0-uNight));',
    '  if (uNight > 0.0 && d.y > 0.0) { vec2 sp = d.xz / (d.y + 0.35) * 160.0; float st = step(0.9965, h21(floor(sp))) * smoothstep(0.0, 0.25, d.y); float tw = 0.6 + 0.4*sin(uTime*3.0 + h21(floor(sp))*40.0); col += vec3(0.9,0.95,1.0) * st * tw * uNight * 1.4 * ovk; }',
    '  if (d.y > 0.0) {',
    '    vec2 cp = d.xz / (d.y + 0.08) * 1.6 + vec2(uCT*0.012, uCT*0.004);',
    '    vec2 cw = cp + (vec2(n2(cp * 0.8 + 1.3), n2(cp * 0.8 + 7.1)) - 0.5) * 0.7;',   // (v352: the cloud field folded on itself - billows and rolls rather than round blots)
    '    float cr = fbm(cw) * 1.1 + fbm(cw*2.3 + 4.0)*0.35 + fbm(cw*6.1 + 9.0)*0.12;',
    '    float c = smoothstep(0.55 - uCloud*0.25, 0.95, cr) * smoothstep(0.0, 0.18, d.y);',
    '    float th = smoothstep(0.85, 1.35, cr);',   // (thick cloud: a grey, shaded underside; thin edges bright, silvered towards the sun)
    // (v327) each cloud lit from the sun's side: the cloud a step towards the sun thinner than here is this side's sunlit face, thicker
    //  is its shadowed side - the clouds take on shape, bright tops and grey-blue undersides, instead of flat white smudges
    '    vec2 sd = normalize(uSun.xz + vec2(1e-4)); float cr2 = fbm(cp + sd*0.32) * 1.1 + fbm((cp + sd*0.32)*2.3 + 4.0)*0.35;',
    '    float lk = clamp((cr - cr2) * 2.2 + 0.5, 0.0, 1.0) * (1.0 - uNight);',
    '    vec3 cc = mix(mix(vec3(0.97,0.97,1.0), uFog*0.85, 0.3) * (1.0 - 0.32*th) * mix(vec3(0.76, 0.8, 0.88), vec3(1.1, 1.08, 1.05), lk), uFog*1.6 + 0.02, uNight) + uSunCol*(0.12*pow(s,4.0) + 0.25*pow(s,24.0)*(1.0 - th));',
    '    vec2 ci = d.xz / (d.y + 0.03) * 0.5 + vec2(uTime*0.004, uTime*0.0015);',   // (v352: a veil of high cirrus above, drawn out in streaks by the wind aloft)
    '    float cir = smoothstep(0.55, 0.9, fbm(vec2(ci.x * 0.55 + ci.y * 0.25, ci.y * 3.2 - ci.x * 0.4) + 2.0)) * smoothstep(0.0, 0.35, d.y) * (1.0 - c) * (1.0 - uNight);',
    '    col = mix(col, vec3(0.96, 0.97, 1.0) + uSunCol * 0.06 * pow(s, 6.0), cir * 0.35);',
    '    col = mix(col, cc, c*0.85);',
    '  }',
    // (v391) after a shower, with the sun low behind you: a rainbow - violet inside at 40 degrees from the point opposite the sun, red
    //  outside at 42, the sky a little brighter within it; and fainter, its colours the other way round, the second bow at 51
    '  if (uBow > 0.0 && d.y > -0.02) { float ba = acos(clamp(dot(d, -uSun), -1.0, 1.0));',
    '    float bt = (ba - 0.698) / 0.04, bt2 = (0.925 - ba) / 0.05;',
    '    vec3 bw = vec3(smoothstep(0.42, 0.85, bt), exp(-pow((bt - 0.52) * 3.2, 2.0)), 1.0 - smoothstep(0.08, 0.45, bt)) * smoothstep(-0.2, 0.08, bt) * (1.0 - smoothstep(0.92, 1.2, bt));',
    '    vec3 bw2 = vec3(smoothstep(0.42, 0.85, bt2), exp(-pow((bt2 - 0.52) * 3.2, 2.0)), 1.0 - smoothstep(0.08, 0.45, bt2)) * smoothstep(-0.2, 0.08, bt2) * (1.0 - smoothstep(0.92, 1.2, bt2));',
    '    float bf = uBow * (1.0 - uNight) * smoothstep(-0.02, 0.06, d.y) * (0.75 + 0.25 * smoothstep(0.0, 0.3, d.y));',
    '    float bm = max(max(bw.r, bw.g), bw.b), bm2 = max(max(bw2.r, bw2.g), bw2.b), dk = smoothstep(0.75, 0.8, ba) * (1.0 - smoothstep(0.86, 0.9, ba));',   // (between the two bows, Alexander\'s band, a little darker)
    '    col = col * (1.0 - bf * (0.2 * bm + 0.08 * bm2 + 0.07 * dk)) + (bw * 0.46 + bw2 * 0.15 + vec3(0.03) * (1.0 - smoothstep(0.6, 0.7, ba))) * bf * (0.6 + 0.4 * length(uSunCol) / 2.0); }',
    '  col = mix(col, uFog * 1.04 + uSunCol * 0.03 * pow(s, 2.0), exp(-max(d.y, 0.0) * 14.0) * 0.35);',   // (a pale band of haze along the horizon, warmer towards the sun)
    '  col = aces(col*1.05); gl_FragColor = vec4(sqrt(col), 1.0);',
    '}'].join('\n');

  // ---- post-processing ----
  var VSQ = 'attribute vec2 aQ; varying vec2 vU; void main(){ vU = aQ*0.5+0.5; gl_Position = vec4(aQ, 0.0, 1.0); }';
  // (v266) HD surface detail: twelve tileable detail maps, drawn once on the graphics card into three 512 x 512 textures (four greyscale
  //  maps in each, one per channel), repeating, mipmapped. Each is a surface's fine texture at life size - paint's orange peel, concrete's
  //  pores, wood grain, tarmac's stones, paving and sandstone grain, soil and grass, carpet loops, brushed metal, a brick's sandy face,
  //  vinyl flecks, a ceiling tile's fissures - and the last a large blotchy grime for weathering. Mid grey is "no change".
  var FSDET = HP + ['varying vec2 vU; uniform float uWhich;',
    'float hp(vec2 c, vec2 per){ c = mod(c, per); c = fract(c * vec2(0.1031, 0.1030)); c += dot(c, c.yx + 33.33); return fract((c.x + c.y) * c.x); }',
    'float vn(vec2 u, vec2 per){ vec2 q = u * per, i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hp(i, per), hp(i + vec2(1.0, 0.0), per), f.x), mix(hp(i + vec2(0.0, 1.0), per), hp(i + vec2(1.0, 1.0), per), f.x), f.y); }',
    'float fb(vec2 u, float per){ float s = 0.0, a = 0.5; vec2 P = vec2(per); for (int i = 0; i < 5; i++) { s += a * vn(u + float(i) * 0.37, P); P *= 2.0; a *= 0.5; } return s / 0.96875; }',
    'vec2 cell(vec2 u, float per){ vec2 q = u * per, i = floor(q), f = fract(q); float d = 9.0, id = 0.0;',
    '  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), c = i + g; vec2 o = vec2(hp(c, vec2(per)), hp(c + 17.0, vec2(per)));',
    '    float dd = length(g + o - f); if (dd < d) { d = dd; id = hp(c + 41.0, vec2(per)); } } return vec2(d, id); }',
    'float bl(vec2 u, float per, float sd, float W){ vec2 q = u * per, i = floor(q), f = fract(q), P = vec2(per); float v = 0.0;',   // (v336: a layer of blade strokes, tiling)
    '  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), c = i + g + sd;',
    '    vec2 r = vec2(hp(c, P), hp(c + 17.0, P)); float a = hp(c + 31.0, P) * 6.2832, ln = 0.45 + 0.5 * hp(c + 47.0, P), br = 0.5 + 0.5 * hp(c + 59.0, P);',
    '    vec2 dr = vec2(cos(a), sin(a)), pa = f - g - r; float t = clamp(dot(pa, dr) / ln, 0.0, 1.0), dd = length(pa - dr * ln * t), wd = W * (1.0 - 0.7 * t);',
    '    v = max(v, smoothstep(wd, wd * 0.35, dd) * br * (0.5 + 0.5 * t)); } return v; }',
    'void main(){ vec2 u = vU; vec4 o;',
    '  if (uWhich < 0.5) {',
    '    o.r = 0.5 + 0.16 * (vn(u, vec2(150.0)) - 0.5) + 0.1 * (vn(u, vec2(40.0)) - 0.5) + 0.1 * (fb(u, 3.0) - 0.5);',   // painted plaster: orange peel and the faintest blotches
    '    vec2 pc = cell(u, 70.0); float por = smoothstep(0.12, 0.02, pc.x) * step(0.55, pc.y);',
    '    o.g = 0.5 + 0.24 * (fb(u, 5.0) - 0.5) + 0.1 * (vn(u, vec2(220.0)) - 0.5) - 0.32 * por;',   // concrete: mottled, pores
    '    float rg = sin((u.y * 24.0 + 2.6 * vn(u, vec2(3.0, 6.0)) + 0.8 * vn(u, vec2(8.0, 40.0))) * 6.2832);',
    '    o.b = 0.5 + 0.14 * rg + 0.16 * (vn(u, vec2(6.0, 220.0)) - 0.5) + 0.08 * (vn(u, vec2(30.0)) - 0.5);',   // wood: rings and fibre along the board
    '    vec2 ac = cell(u, 110.0); float stone = smoothstep(0.42, 0.2, ac.x);',
    '    o.a = 0.5 + stone * 0.34 * (ac.y - 0.45) - 0.16 * smoothstep(0.38, 0.6, ac.x) + 0.1 * (vn(u, vec2(260.0)) - 0.5) + 0.14 * (fb(u, 4.0) - 0.5); }',   // tarmac: stones in the binder
    '  else if (uWhich < 1.5) {',
    '    vec2 sc = cell(u, 90.0);',
    '    o.r = 0.5 + 0.2 * (fb(u, 6.0) - 0.5) + 0.14 * (vn(u, vec2(170.0)) - 0.5) - 0.16 * smoothstep(0.1, 0.0, sc.x) * step(0.7, sc.y);',   // stone and paving: grain, mottle, pits
    // (v336) turf: blades seen from above - four layers of short tapering strokes lying every which way, brighter towards their
    //  tips, dark gaps of shade and soil between them, thicker in clumps
    '    float cl = vn(u, vec2(6.0)) * 0.6 + vn(u, vec2(13.0)) * 0.4;',
    '    float tv = max(max(bl(u, 40.0, 0.0, 0.22), bl(u, 64.0, 5.0, 0.22) * 0.9), max(bl(u, 96.0, 11.0, 0.24) * 0.8, bl(u, 26.0, 23.0, 0.15) * (0.7 + 0.3 * cl)));',
    '    o.g = clamp(0.5 + 0.95 * (tv * (0.75 + 0.5 * cl) - 0.227), 0.0, 1.0);',
    '    o.b = 0.5 + 0.22 * (vn(u, vec2(230.0)) - 0.5) + 0.12 * (vn(u, vec2(60.0, 240.0)) - 0.5) + 0.08 * (fb(u, 4.0) - 0.5);',   // carpet: loops of fibre
    '    float scr = smoothstep(0.996, 1.0, vn(u, vec2(3.0, 90.0))) + smoothstep(0.994, 1.0, vn(u.yx, vec2(5.0, 70.0)));',
    '    o.a = 0.5 + 0.18 * (vn(u, vec2(2.0, 300.0)) - 0.5) + 0.08 * (vn(u, vec2(20.0)) - 0.5) + 0.25 * scr; }',   // brushed metal: streaks and scratches
    '  else {',
    '    vec2 bc = cell(u, 140.0);',
    '    o.r = 0.5 + 0.2 * (vn(u, vec2(190.0)) - 0.5) + 0.14 * (fb(u, 8.0) - 0.5) - 0.2 * smoothstep(0.12, 0.0, bc.x) * step(0.75, bc.y);',   // brick face: sand, pits
    '    vec2 vc = cell(u, 130.0); float fl = smoothstep(0.24, 0.12, vc.x) * step(0.35, vc.y);',
    '    o.g = 0.5 + fl * 0.34 * (fract(vc.y * 7.13) - 0.5) + 0.09 * (fb(u, 5.0) - 0.5) + 0.04 * (vn(u, vec2(240.0)) - 0.5);',   // vinyl: fine scattered flecks
    '    float fs = abs(vn(u, vec2(22.0)) - 0.5) + abs(vn(u + 0.3, vec2(37.0)) - 0.5) * 0.7;',
    '    o.b = 0.5 + 0.06 * (vn(u, vec2(200.0)) - 0.5) - 0.3 * smoothstep(0.035, 0.0, fs) - 0.18 * smoothstep(0.08, 0.0, cell(u, 120.0).x);',   // ceiling tile: fissures and pinholes
    '    o.a = fb(u, 3.0); }',   // grime: big soft blotches
    '  gl_FragColor = clamp(o, 0.0, 1.0); }'].join('\n');
  var FSB = HP + ['varying vec2 vU; uniform sampler2D uT; uniform vec2 uPx; uniform float uTh;',
    'vec3 s(vec2 o){ vec3 c = texture2D(uT, vU + o*uPx).rgb; float l = max(c.r, max(c.g, c.b)); return c * smoothstep(uTh, uTh + 0.25, l); }',
    'void main(){ vec3 c = s(vec2(-1.0,-1.0)) + s(vec2(1.0,-1.0)) + s(vec2(-1.0,1.0)) + s(vec2(1.0,1.0)); gl_FragColor = vec4(c*0.25, 1.0); }'].join('\n');
  var FSBL = HP + ['varying vec2 vU; uniform sampler2D uT; uniform vec2 uDir;',
    'void main(){ vec3 c = texture2D(uT, vU).rgb*0.227;',
    ' c += (texture2D(uT, vU + uDir*1.384).rgb + texture2D(uT, vU - uDir*1.384).rgb)*0.316;',
    ' c += (texture2D(uT, vU + uDir*3.230).rgb + texture2D(uT, vU - uDir*3.230).rgb)*0.070;',
    ' gl_FragColor = vec4(c, 1.0); }'].join('\n');
  // (v426) screen-space ambient occlusion, as games have it: from the scene's depth, at half size - how much of the hemisphere over
  //  each point the things round it hide (12 points at most, in a hemisphere 0.5 m across, turned at random pixel to pixel), then a
  //  blur that keeps to one surface (it stops where the depth jumps); the composite darkens the picture by it. The corners of rooms,
  //  under desks and cars, round a chair's legs, where a wall meets the ground: the soft shade that sets things down where they stand
  var AOFN = ['float lz(vec2 uv){ float z = texture2D(uD, uv).r * 2.0 - 1.0; return 2.0 * uPr.z * uPr.w / (uPr.w + uPr.z - z * (uPr.w - uPr.z)); }',
    'vec3 vp(vec2 uv, float z){ vec2 nd = uv * 2.0 - 1.0; return vec3(nd.x * z / uPr.x, nd.y * z / uPr.y, -z); }'].join('\n');
  var FSAO = HP + ['varying vec2 vU; uniform sampler2D uD; uniform vec2 uPx; uniform vec4 uPr; uniform vec3 uK[12]; uniform float uRad; uniform float uStr;', AOFN,
    'void main(){',
    '  if (texture2D(uD, vU).r >= 0.99999) { gl_FragColor = vec4(1.0); return; }',
    '  float z = lz(vU); vec3 p = vp(vU, z);',
    '  vec2 dx = vec2(uPx.x, 0.0), dy = vec2(0.0, uPx.y);',
    '  vec3 pr = vp(vU + dx, lz(vU + dx)), pl = vp(vU - dx, lz(vU - dx)), pu = vp(vU + dy, lz(vU + dy)), pd = vp(vU - dy, lz(vU - dy));',
    '  vec3 ex = abs(pr.z - p.z) < abs(p.z - pl.z) ? pr - p : p - pl, ey = abs(pu.z - p.z) < abs(p.z - pd.z) ? pu - p : p - pd;',
    '  vec3 n = normalize(cross(ex, ey)); if (dot(n, p) > 0.0) n = -n;',
    '  float a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832;',
    '  vec3 rv = vec3(cos(a), sin(a), 0.37); vec3 t = normalize(rv - n * dot(rv, n)), b = cross(n, t);',
    '  float R = uRad * (1.0 + z * 0.012), occ = 0.0;',   // (a little wider far off, where a pixel covers more)
    '  for (int i = 0; i < AON; i++) {',   // (v429: a fixed count - no early way out of the loop, which some Windows drivers took an age to compile)
    '    vec3 k = uK[i]; vec3 sp = p + (t * k.x + b * k.y + n * k.z) * R;',
    '    vec2 su = vec2(sp.x * uPr.x / -sp.z, sp.y * uPr.y / -sp.z) * 0.5 + 0.5;',
    '    float sz = lz(su), dz = -sp.z - sz;',
    '    float rc = smoothstep(0.0, 1.0, R / max(abs(z - sz), 0.001)); occ += step(0.03 + z * 0.004, dz) * rc * rc; }',   // (squared: no dark halo on a wall behind a pillar or a door frame)
    '  float ao = 1.0 - uStr * occ / float(AON) * smoothstep(0.08, 0.3, abs(dot(n, normalize(-p))));',   // (not on a surface seen edge-on, where the depth steps)
    '  ao = mix(ao, 1.0, smoothstep(45.0, 110.0, z));',   // (fading out into the distance)
    '  gl_FragColor = vec4(vec3(clamp(ao, 0.0, 1.0)), 1.0); }'].join('\n');
  var FSAOB = HP + ['varying vec2 vU; uniform sampler2D uT; uniform sampler2D uD; uniform vec2 uDir; uniform vec4 uPr;', AOFN,
    'void main(){ float c = lz(vU), sw = 0.0, s = 0.0;',
    '  for (int i = -3; i <= 3; i++) { vec2 uv = vU + uDir * float(i); float w = (1.0 - abs(float(i)) * 0.18) * (1.0 - smoothstep(0.0, 0.04 * c + 0.06, abs(lz(uv) - c)));',
    '    s += texture2D(uT, uv).r * w; sw += w; }',
    '  float v = sw > 0.001 ? s / sw : texture2D(uT, vU).r; gl_FragColor = vec4(vec3(v), 1.0); }'].join('\n');
  // (v426) light shafts, as games draw them: the open sky round the sun (where the depth says nothing stands in front - so the
  //  trees, the roofs and the castle cut it into beams), smeared out from the sun across the picture, fading with each step
  var FSSHM = HP + ['varying vec2 vU; uniform sampler2D uT; uniform sampler2D uD; uniform vec2 uSP; uniform float uAsp;',
    'void main(){ float sky = step(0.99999, texture2D(uD, vU).r); vec3 c = texture2D(uT, vU).rgb; vec2 q = (vU - uSP) * vec2(uAsp, 1.0);',
    '  float k = exp(-dot(q, q) * 45.0); gl_FragColor = vec4(c * sky * k * smoothstep(0.7, 0.98, max(c.r, max(c.g, c.b))), 1.0); }'].join('\n');
  var FSSHB = HP + ['varying vec2 vU; uniform sampler2D uT; uniform vec2 uSP; uniform float uLen;',
    'void main(){ vec2 d = (vU - uSP) * uLen / 28.0; vec2 uv = vU; vec3 a = vec3(0.0); float w = 1.0, sw = 0.0;',
    '  for (int i = 0; i < 28; i++) { a += texture2D(uT, uv).rgb * w; sw += w; w *= 0.94; uv -= d; }',
    '  gl_FragColor = vec4(a / sw, 1.0); }'].join('\n');
  var FSC = HP + ['varying vec2 vU; uniform sampler2D uT; uniform sampler2D uB; uniform vec2 uPx; uniform float uBloom; uniform float uVig; uniform float uSat; uniform float uTime; uniform float uInk; uniform float uCine; uniform float uReal; uniform sampler2D uAO; uniform float uAOOn; uniform sampler2D uSh; uniform vec3 uShC;',
    'const vec3 LU = vec3(0.299, 0.587, 0.114);',
    'vec3 fxaa(vec2 uv){',
    '  vec3 nw = texture2D(uT, uv + vec2(-1.0,-1.0)*uPx).rgb, ne = texture2D(uT, uv + vec2(1.0,-1.0)*uPx).rgb;',
    '  vec3 sw = texture2D(uT, uv + vec2(-1.0,1.0)*uPx).rgb, se = texture2D(uT, uv + vec2(1.0,1.0)*uPx).rgb, m = texture2D(uT, uv).rgb;',
    '  float lnw = dot(nw,LU), lne = dot(ne,LU), lsw = dot(sw,LU), lse = dot(se,LU), lm = dot(m,LU);',
    '  float mn = min(lm, min(min(lnw,lne), min(lsw,lse))), mx = max(lm, max(max(lnw,lne), max(lsw,lse)));',
    '  vec2 dir = vec2(-((lnw+lne)-(lsw+lse)), (lnw+lsw)-(lne+lse));',
    '  float red = max((lnw+lne+lsw+lse)*0.03125, 0.0078125);',
    '  float rcp = 1.0/(min(abs(dir.x), abs(dir.y)) + red);',
    '  dir = clamp(dir*rcp, -8.0, 8.0) * uPx;',
    '  vec3 a = 0.5*(texture2D(uT, uv + dir*(-0.1667)).rgb + texture2D(uT, uv + dir*0.1667).rgb);',
    '  vec3 b = a*0.5 + 0.25*(texture2D(uT, uv - dir*0.5).rgb + texture2D(uT, uv + dir*0.5).rgb);',
    '  float lb = dot(b, LU); return (lb < mn || lb > mx) ? a : b;',
    '}',
    'void main(){',
    '  vec3 c = fxaa(vU);',
    '  vec3 b4 = 0.25*(texture2D(uT, vU + vec2(uPx.x, 0.0)).rgb + texture2D(uT, vU - vec2(uPx.x, 0.0)).rgb + texture2D(uT, vU + vec2(0.0, uPx.y)).rgb + texture2D(uT, vU - vec2(0.0, uPx.y)).rgb);',
    '  c = max(c + (c - b4) * (0.3 - 0.25*uReal), 0.0);',
    '  if (uAOOn > 1.5) c = vec3(texture2D(uAO, vU).r); else if (uAOOn > 0.0) { float ao = texture2D(uAO, vU).r; float lc = dot(c, LU); c *= mix(1.0, ao, uAOOn * (1.0 - 0.45 * smoothstep(0.75, 1.0, lc))); }',   // (2: the occlusion alone, for checking)   // (v426: the ambient occlusion - a touch less on the brightest, lit parts)   // (v267: barely any in the Realistic look - sharpening brought the stair-steps on edges back)   // (v192) a light sharpen: the picture is drawn below screen size on most machines and was soft
    '  if (uInk > 0.0) {',   // cartoon ink: a soft dark line where the picture changes sharply (object edges, not texture)
    '    float a0 = dot(texture2D(uT, vU + vec2(-1.0,-1.0)*uPx).rgb, LU), a1 = dot(texture2D(uT, vU + vec2(0.0,-1.0)*uPx).rgb, LU), a2 = dot(texture2D(uT, vU + vec2(1.0,-1.0)*uPx).rgb, LU);',
    '    float b0 = dot(texture2D(uT, vU + vec2(-1.0,0.0)*uPx).rgb, LU), b2 = dot(texture2D(uT, vU + vec2(1.0,0.0)*uPx).rgb, LU);',
    '    float c0 = dot(texture2D(uT, vU + vec2(-1.0,1.0)*uPx).rgb, LU), c1 = dot(texture2D(uT, vU + vec2(0.0,1.0)*uPx).rgb, LU), c2 = dot(texture2D(uT, vU + vec2(1.0,1.0)*uPx).rgb, LU);',
    '    float gx = (a2 + 2.0*b2 + c2) - (a0 + 2.0*b0 + c0), gy = (c0 + 2.0*c1 + c2) - (a0 + 2.0*a1 + a2);',
    '    c *= 1.0 - uInk * smoothstep(0.3, 0.65, sqrt(gx*gx + gy*gy)); }',
    '  vec3 bl = texture2D(uB, vU).rgb;',
    '  if (uShC.r + uShC.g + uShC.b > 0.0) c += texture2D(uSh, vU).rgb * uShC;',   // (v426: the light shafts)
    '  c += bl * uBloom;',
    '  vec3 tm = (c*(2.51*c + 0.03))/(c*(2.43*c + 0.59) + 0.14); c = mix(c, tm, 0.28 + 0.12*uReal);',   // (v192) a filmic shoulder: bright walls and sky roll off instead of clipping flat
    '  float l = dot(c, LU); c = mix(vec3(l), c, uSat);',   // saturation
    '  c = c*c*(3.0-2.0*c)*(0.35 - 0.04*uReal) + c*(0.65 + 0.04*uReal);',                  // gentle S-curve contrast (v327: a little more in the photo-real look - it had looked washed out, as through haze)
    '  vec2 q = vU - 0.5; c *= 1.0 - dot(q, q) * uVig;',      // vignette
    '  if (uCine > 0.0) {',   // the films: a filmic shoulder on the highlights, a touch less saturation, warmer, fine moving grain, a deeper vignette
    '    vec3 fc = (c*(2.51*c + 0.03))/(c*(2.43*c + 0.59) + 0.14); c = mix(c, fc, 0.45*uCine);',
    '    float lg = dot(c, LU); c = mix(vec3(lg), c, 1.0 - 0.07*uCine) * mix(vec3(1.0), vec3(1.025, 1.0, 0.965), uCine);',
    '    c += (fract(sin(dot(vU*vec2(91.7, 37.3) + fract(uTime*7.13), vec2(12.9898,78.233))) * 43758.5453) - 0.5) * 0.03 * uCine;',
    '    vec2 q2 = vU - 0.5; c *= 1.0 - dot(q2, q2) * 0.3 * uCine; }',
    '  c += (fract(sin(dot(vU*vec2(12.9898,78.233), vec2(1.0))) * 43758.5453) - 0.5) * 0.008;',   // fine dither (stops banding; fixed, so nothing crawls)
    '  gl_FragColor = vec4(c, 1.0);',
    '}'].join('\n');
  function makeTarget(gl, w, h, depth, dtex) {
    var t = { w: w, h: h, tex: gl.createTexture(), fb: gl.createFramebuffer() };
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
    // depth for the scene: 24-bit (as the depth-stencil format gives) - with 16 bits, faces a centimetre or two apart (a wall and
    // its lining, a sill and its wall) fought over every pixel a few metres off and the walls shimmered as you moved
    if (depth && dtex) {   // (v426: depth as a texture, for the ambient occlusion to read - the depth-and-stencil kind, 24 bits)
      t.dtex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t.dtex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_STENCIL, w, h, 0, gl.DEPTH_STENCIL, dtex.UNSIGNED_INT_24_8_WEBGL, null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.TEXTURE_2D, t.dtex, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.TEXTURE_2D, null, 0); gl.deleteTexture(t.dtex); t.dtex = null; } }
    if (depth && !t.dtex) { t.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, t.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_STENCIL, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, t.rb);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, null);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, t.rb); } }
    t.ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return t;
  }
  function freeTarget(gl, t) { if (!t) return; gl.deleteTexture(t.tex); if (t.dtex) gl.deleteTexture(t.dtex); if (t.fb) gl.deleteFramebuffer(t.fb); if (t.rb) gl.deleteRenderbuffer(t.rb); }
  // (the anti-aliased picture: the scene is drawn straight into the canvas's own buffer - multisampled, so every edge is smoothed,
  //  which a texture to draw into cannot be in WebGL 1 - and then copied (the copy resolves the samples) into this texture for the
  //  glow and the grade; RGB, as the canvas has no alpha)
  function makeCopy(gl, w, h) { var t = { w: w, h: h, tex: gl.createTexture(), copy: true, ok: true }; gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, w, h, 0, gl.RGB, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }

  // (v434) lazy: the shaders are handed to the graphics driver and the program is linked, but nothing asks whether it worked - asking
  //  makes the page wait for the compile - until the program is first wanted (Renderer.settle, at the first frame). The driver
  //  compiles the big shaders while the school is being built, instead of before it; on Windows that was seconds of a blank page
  function compile(gl, vs, fs, attrs, unis, lazy) {
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
    var v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs), pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f);
    gl.bindAttribLocation(pr, 0, attrs[0]);
    gl.linkProgram(pr);
    var o = { pr: pr };
    function fin() {
      if (o.ready) return o;
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
        var msg = !gl.getShaderParameter(v, gl.COMPILE_STATUS) ? gl.getShaderInfoLog(v) : !gl.getShaderParameter(f, gl.COMPILE_STATUS) ? gl.getShaderInfoLog(f) : gl.getProgramInfoLog(pr);
        throw new Error(msg || 'shader program failed'); }
      var a = {}, u = {}; attrs.forEach(function (k) { a[k] = gl.getAttribLocation(pr, k); }); unis.forEach(function (k) { u[k] = gl.getUniformLocation(pr, k); });
      Object.defineProperty(o, 'a', { value: a, writable: true, configurable: true, enumerable: true });
      Object.defineProperty(o, 'u', { value: u, writable: true, configurable: true, enumerable: true });
      o.ready = true; return o; }
    if (!lazy) return fin();
    o.fin = fin;
    Object.defineProperty(o, 'a', { get: function () { return fin().a; }, configurable: true, enumerable: true });
    Object.defineProperty(o, 'u', { get: function () { return fin().u; }, configurable: true, enumerable: true });
    return o;
  }

  function Renderer(canvas) {
    var gl = canvas.getContext('webgl', { antialias: true, alpha: false, stencil: true, depth: true, powerPreference: 'high-performance' }) || canvas.getContext('experimental-webgl');   // (v235: with a stencil the drawing buffer's depth comes as 24 bits on every device - some gave 16 without, and coplanar-near faces fought a few metres off)
    if (!gl) throw new Error('WebGL not available');
    this.gl = gl; this.canvas = canvas;
    var ca = gl.getContextAttributes ? gl.getContextAttributes() : null; this.msaa = !!(ca && ca.antialias && gl.getParameter(gl.SAMPLES) > 1) && !/[?&]msaa=0/.test(location.search);
    var dd = gl.getExtension('OES_standard_derivatives'), tl = gl.getExtension('EXT_shader_texture_lod'); this.phOK = !!(dd && tl && (gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) || 8) >= 15 && !/[?&]photo=0/.test(location.search));
    if (this.phOK && !(BC.PHOTOS && BC.PHOTOS.sets)) this.phOK = false;
    this.gmOK = (gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) || 8) >= 16 && !/[?&]gm=0/.test(location.search);
    var FS = (dd ? DD_ON : '') + (this.phOK ? '#extension GL_EXT_shader_texture_lod : enable\n#define PHOTO 1\n' : '') + (this.gmOK ? '#define GMASK 1\n' : '') + (/[?&]cs=0/.test(location.search) ? '#define NOCS 1\n' : '') + HP + (dd ? FWU_DD : FWU_NO) + FSMAIN.replace("//PHSEL", this.phOK ? photoSel(BC.PHOTOS) : '');   // (v337: the photo surfaces need gradient lookups and two more texture units)
    var MAINU = ['uMist', 'uPCF', 'uLand', 'uLandR', 'uLandOn', 'uToon', 'uFlat', 'uRim', 'uWall', 'uCool', 'uPaint', 'uClip', 'uNOff', 'uPV', 'uM', 'uNM', 'uLPV', 'uMatO', 'uTint', 'uSun', 'uSunCol', 'uSky', 'uGround', 'uZenith', 'uFog', 'uFogR', 'uCam', 'uGlow', 'uTime', 'uShadow', 'uShadowOn', 'uShadowTexel', 'uNight', 'uSK'];
    MAINU.push('uClk', 'uClkC', 'uAtC', 'uAtCOn', 'uAtA', 'uAtB', 'uAtOn', 'uCloud', 'uWet', 'uRain', 'uGust', 'uGustF', 'uSnow', 'uFrost', 'uCTv', 'uCTf', 'uPit', 'uPitX', 'uPitY', 'uInst', 'uFade', 'uNearF', 'uReal', 'uMk', 'uMk2', 'uMk3', 'uMkR', 'uMkR3', 'uMkOn', 'uDet1', 'uDet2', 'uDet3', 'uPhA', 'uPhD', 'uPhOn', 'uGM', 'uGMB', 'uSunVS', 'uCloudVS', 'uRealVS', 'uDetN'); var MA = ['aP', 'aN', 'aC', 'aM', 'aI', 'aJ'];
    this.psc = gl.getExtension('KHR_parallel_shader_compile');   // (where the driver offers it, the programs compile side by side)
    this.main = compile(gl, VS, FS, MA, MAINU, true); this.mainPlain = function () { return compile(gl, VS, HP + FWU_NO + FSMAIN, MA, MAINU); };
    this.depth = compile(gl, VSD, FSD, ['aP', 'aM', 'aC', 'aI', 'aJ'], ['uLPV', 'uM', 'uTime', 'uMatO', 'uInst', 'uGust'], true);
    // (one mesh drawn many times over - the hedgerows' and the woods' thousands of bushes: Renderer.drawInst)
    this.instX = /[?&]inst=0/.test(location.search) ? null : gl.getExtension('ANGLE_instanced_arrays');
    this.skyP = compile(gl, VSS, FSS, ['aQ'], ['uInv', 'uCam', 'uSun', 'uSunCol', 'uFog', 'uZenith', 'uTime', 'uCloud', 'uNight', 'uBow', 'uCT'], true);
    try {
      this.pBright = compile(gl, VSQ, FSB, ['aQ'], ['uT', 'uPx', 'uTh'], true);
      this.pBlur = compile(gl, VSQ, FSBL, ['aQ'], ['uT', 'uDir'], true);
      try { this.pDet = compile(gl, VSQ, FSDET, ['aQ'], ['uWhich'], true); } catch (eD) { this.pDet = null; }   // (v266: the HD detail maps' painter)
      this.pComp = compile(gl, VSQ, FSC, ['aQ'], ['uT', 'uB', 'uPx', 'uBloom', 'uVig', 'uSat', 'uTime', 'uInk', 'uCine', 'uReal', 'uAO', 'uAOOn', 'uSh', 'uShC'], true);
      try {   // (v426: the ambient occlusion - only where the browser gives depth as a texture)
        this.dtX = gl.getExtension('WEBGL_depth_texture') || gl.getExtension('WEBKIT_WEBGL_depth_texture') || gl.getExtension('MOZ_WEBGL_depth_texture');
        // (v429: the ambient occlusion's programs are made only when it is first switched on - see aoPrep - not at start-up for everyone)
      } catch (eA) { this.pAO = this.pAOB = null; if (window.console) console.warn('ambient occlusion off', eA); }
      this.postOn = true;
    } catch (e) { this.postOn = false; }
    try {   // grass blades need texture reads in the vertex shader (almost every device has them)
      if (gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) >= 2) this.grassP = compile(gl, VSG, FSG, ['aG', 'aR'], ['uHB', 'uPV', 'uLPV', 'uOrg', 'uHT', 'uMT', 'uMB', 'uCam', 'uFoc', 'uTime', 'uRad', 'uDen', 'uWide', 'uReal', 'uSc', 'uPx', 'uNear', 'uRadT', 'uPA', 'uPB', 'uCloud', 'uSunV', 'uNightG', 'uFrostG', 'uGustV', 'uCTg', 'uSun', 'uSunCol', 'uSky', 'uGround', 'uFog', 'uFogR', 'uShadow', 'uShadowOn', 'uShadowTexel', 'uMist'], true);
    } catch (e) { this.grassP = null; if (window.console) console.warn('grass field off', e); }
    this.skyBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.skyBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this.meshCache = {};
    this.scale = 1; this.shadowSize = 2048; this.shadowsOn = true; this.pass = 'main'; this.LPV = M4.ident();
    this.env = { sun: norm([0.45, 0.62, 0.36]), sunCol: [1.55, 1.48, 1.32], sky: [0.44, 0.58, 0.82], ground: [0.29, 0.31, 0.22], fog: [0.8, 0.88, 0.98], zenith: [0.2, 0.5, 0.96], fogR: [90, 260], cloud: 0.5, night: 0, bloom: 0.4, sat: 1.2, vig: 0.4, toon: 1, ink: 0.4 };   // (the cartoon look: bright, clean, soft bands of light and shade, a soft ink line)
    this.cur = null;
    var sn = 1; try { var q = /[?&]style=(\d)/.exec(location.search), lk = localStorage.getItem('mbctf-look'); sn = q ? +q[1] : lk ? +lk : BC.STYLE_DEFAULT; } catch (er) { sn = BC.STYLE_DEFAULT; }   // (v263: the look chosen in the menu - js/play.js)
    this.setStyle(sn);
  }
  // ---- the art styles: six looks from realistic to stylised (the lighting model is the same; these dials shape it) ----
  //  toon: soft light-and-shade bands, clean shadow edges, a gentler tone curve; flat: simpler, cleaner textures; rim: a soft light on
  //  the edges of things; ink: an outline where the picture changes sharply; wall: the painted, colour-coded walls indoors
  BC.STYLES = [
    { id: 1, name: 'Storybook realism', d: 'Real light and materials, gently simplified; a whisper of outline', toon: 0.25, flat: 0.35, rim: 0.06, ink: 0.12, sat: 1.07, bloom: 0.5, vig: 0.6, sky: [0.4, 0.52, 0.72], sunCol: [1.6, 1.47, 1.28] },
    { id: 2, name: 'Animated film', d: 'Soft, warm, rounded light like an animated feature; no outlines', toon: 0.4, flat: 0.55, rim: 0.16, ink: 0, sat: 1.14, bloom: 0.62, vig: 0.55, sky: [0.44, 0.55, 0.78], sunCol: [1.65, 1.5, 1.25] },
    { id: 3, name: 'Graphic novel', d: 'Crisp light and shade with clear ink outlines; real textures kept', toon: 0.65, flat: 0.3, rim: 0.05, ink: 0.42, sat: 1.02, bloom: 0.35, vig: 0.8, sky: [0.38, 0.48, 0.68], sunCol: [1.6, 1.48, 1.3] },
    { id: 4, name: 'Clay model', d: 'Clean, soft, slightly matte surfaces, bright and friendly; no outlines', toon: 0.15, flat: 0.8, rim: 0.1, ink: 0, sat: 1.12, bloom: 0.45, vig: 0.45, sky: [0.46, 0.56, 0.74], sunCol: [1.5, 1.45, 1.36] },
    { id: 5, name: 'Realistic + outline', d: 'Close to the photo-real look, with a fine ink line to pick things out', toon: 0.05, flat: 0.12, rim: 0.03, ink: 0.22, sat: 1.04, bloom: 0.55, vig: 0.85, sky: [0.38, 0.48, 0.66], sunCol: [1.6, 1.46, 1.26] },
    { id: 6, name: 'Painterly', d: 'Soft painted light, rich colour and a glow, a light pencil line', toon: 0.35, flat: 0.6, rim: 0.12, ink: 0.15, sat: 1.18, bloom: 0.75, vig: 0.65, sky: [0.48, 0.56, 0.74], sunCol: [1.7, 1.5, 1.22] },
    // the chosen look (Dec 2026): an open-world adventure painted look - soft two-tone cel light, warm sun and cool blue-violet shade,
    //  hand-painted colour patches instead of fine texture, a bright rim on every edge, lush saturated greens, strong blue aerial haze
    //  over the distance, a bloom on the light; no ink lines
    { id: 7, name: 'Adventure painterly', d: 'Painted open-world look: soft cel light, cool shade, bright rims, blue haze in the distance', toon: 0.55, flat: 0.6, rim: 0.3, ink: 0, sat: 1.14, bloom: 0.5, vig: 0.38, cool: 1, paint: 1,
      sky: [0.42, 0.56, 0.82], sunCol: [1.6, 1.48, 1.26], zenith: [0.16, 0.42, 0.92], fog: [0.72, 0.84, 0.98], haze: [140, 1250] }];
  // the default from v147 (Dec 2026): real light and real materials - the textures of grass, stone, bark and brick kept, deep shade
  //  and clear contrast, a natural (not toy) colour range and a soft haze into the distance
  BC.STYLES.push({ id: 8, name: 'Natural daylight', d: 'Real light and materials: textured grass, stone and bark, deeper shade, natural colour, a soft haze', toon: 0.03, flat: 0.05, rim: 0.05, ink: 0, sat: 1.16, bloom: 0.36, vig: 0.42, cool: 0.35, paint: 0,
    sky: [0.29, 0.38, 0.55], sunCol: [1.92, 1.74, 1.5], zenith: [0.2, 0.41, 0.78], fog: [0.7, 0.78, 0.88], haze: [230, 1900] });
  // (v263) the default now: photo-real - the natural daylight look with the rooms lit by their own LED ceilings, a soft darkening into
  //  every corner and edge and at the foot of the walls outside (js/realism.js's maps), a neutral filmic tone curve, less glow
  BC.STYLES.push({ id: 9, name: 'Photo-real', d: 'As close to real as it gets: rooms lit by their ceiling lights, soft shading in corners, natural colour and tone', toon: 0, flat: 0, rim: 0.02, ink: 0, sat: 1.05, bloom: 0.26, vig: 0.3, cool: 0.18, paint: 0, real: 1,   /* (v464: a touch less saturation - photographic, not a postcard) */
    sky: [0.29, 0.38, 0.55], sunCol: [1.95, 1.78, 1.55], zenith: [0.22, 0.43, 0.8], fog: [0.72, 0.79, 0.88], haze: [260, 2100] });
  BC.STYLE_DEFAULT = 9;
  Renderer.prototype.setStyle = function (n) { var st = BC.STYLES.filter(function (q) { return q.id === n; })[0] || BC.STYLES[0], e = this.env;
    ['toon', 'flat', 'rim', 'ink', 'sat', 'bloom', 'vig'].forEach(function (k) { e[k] = st[k]; }); e.cool = st.cool || 0; this.styleCool = e.cool; e.paint = st.paint || 0; e.real = st.real || 0; e.sky = st.sky.slice(); e.sunCol = st.sunCol.slice(); this.style = st.id;
    if (st.zenith) e.zenith = st.zenith.slice(); if (st.fog) e.fog = st.fog.slice(); this.styleFog = st.haze ? st.haze.slice() : null; if (this.styleFog) e.fogR = this.styleFog.slice();
    try { localStorage.setItem('mbctf-style', String(st.id)); } catch (er) { } return st; };
  // (v434) the programs compiled lazily (compile, above) checked once, before the first frame draws: a main shader the device cannot
  //  take falls back to the plain one, in place; a post-processing, detail or grass program that fails turns that feature off
  Renderer.prototype.settle = function () {
    if (this.settled) return; this.settled = true; var self = this;
    try { this.main.fin(); } catch (e) { this.mainFallback = String(e && e.message || e).slice(0, 400); if (window.console) console.warn('main shader: plain version', this.mainFallback);
      var pl = this.mainPlain(); this.main.pr = pl.pr; Object.defineProperty(this.main, 'a', { value: pl.a, writable: true, configurable: true }); Object.defineProperty(this.main, 'u', { value: pl.u, writable: true, configurable: true }); this.main.ready = true; }
    this.depth.fin(); this.skyP.fin();
    if (this.postOn) try { this.pBright.fin(); this.pBlur.fin(); this.pComp.fin(); } catch (eP) { this.postOn = false; if (window.console) console.warn('post-processing off', eP); }
    if (this.pDet) try { this.pDet.fin(); } catch (eD) { this.pDet = null; }
    if (this.grassP && this.grassP.fin) try { this.grassP.fin(); } catch (eG) { self.grassP = null; if (window.console) console.warn('grass field off', eG); }
  };
  Renderer.prototype.use = function (P) { if (!this.settled) this.settle(); if (this.cur !== P) { var gl = this.gl; for (var i = 0; i < 6; i++) gl.disableVertexAttribArray(i); gl.useProgram(P.pr); this.cur = P; this.lastMesh = null; } };
  Renderer.prototype.upload = function (b) {
    if (b && b.unfight && !b._unf) b.unfight();
    var gl = this.gl, m = { n: b.count, bufs: [] };
    [[b.p, 3, 'aP'], [b.n, 3, 'aN'], [b.c, 4, 'aC'], [b.m, 1, 'aM']].forEach(function (x) {
      var d = gaData(x[0]), buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, d instanceof Float32Array ? d : new Float32Array(d), gl.STATIC_DRAW);
      m.bufs.push([buf, x[1], x[2]]);
    });
    return m;
  };
  // a big static mesh (all in world co-ordinates) split into square tiles of the map: its triangles regrouped tile by tile in the one
  //  set of buffers, each tile with a bounding sphere, so a frame draws only the tiles in view (and, for things too small to see from
  //  afar, within maxD metres), and neighbouring visible tiles in a single call
  // (v375) cls - optional, (x, y, z) => 0..7 - sorts each triangle by where it stands as well: 0 out in the open, 1-7 indoors on a
  //  storey; the tiles of things indoors can then be left out when walls and floors hide them (Renderer.occ: drawTiles)
  Renderer.prototype.uploadTiles = function (b, cell, maxD, cls) {
    if (b && b._parent && !b._parent._unf) b._parent.unfight(); if (b && b.unfight && !b._unf) b.unfight();   // (v257: z-fighting faces parted first)
    // (v181: a counting sort into typed arrays - the object of string keys and an array per tile took a couple of seconds at load)
    var gl = this.gl, n = b.count, nt = (n / 3) | 0, P = gaData(b.p), BN = gaData(b.n), BCc = gaData(b.c), BM = gaData(b.m), tb = new Int32Array(nt), idx = new Map(), keys = [], cnt = [];
    for (var t = 0; t < nt; t++) { var o = t * 9, cx = (P[o] + P[o + 3] + P[o + 6]) / 3, cz = (P[o + 2] + P[o + 5] + P[o + 8]) / 3;
      var k = (Math.floor(cz / cell) + 100000) * 200000 + (Math.floor(cx / cell) + 100000); if (cls) k = k * 8 + (cls(cx, (P[o + 1] + P[o + 4] + P[o + 7]) / 3, cz) & 7); var bi = idx.get(k);
      if (bi === undefined) { bi = keys.length; idx.set(k, bi); keys.push(k); cnt.push(0); } tb[t] = bi; cnt[bi]++; }
    var order = keys.map(function (k, i) { return i; }).sort(function (u, v) { return keys[u] - keys[v]; }), start = new Int32Array(keys.length), acc = 0;
    order.forEach(function (bi) { start[bi] = acc; acc += cnt[bi]; });
    var fill = start.slice(), list = new Int32Array(nt); for (t = 0; t < nt; t++) list[fill[tb[t]]++] = t;
    var p = new Float32Array(nt * 9), nn = new Float32Array(nt * 9), c = new Float32Array(nt * 12), m = new Float32Array(nt * 3), w = 0, tiles = [];
    order.forEach(function (bi) { var s = w, x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9, K = cls ? Math.floor(keys[bi] / 8) : keys[bi], cl = cls ? keys[bi] % 8 : 0, kz = Math.floor(K / 200000), kx = K - kz * 200000, e = start[bi] + cnt[bi];
      for (var q = start[bi]; q < e; q++) { var t3 = list[q] * 3;
        for (var v = 0; v < 3; v++) { var i = t3 + v, X = P[i * 3], Y = P[i * 3 + 1], Z = P[i * 3 + 2]; p[w * 3] = X; p[w * 3 + 1] = Y; p[w * 3 + 2] = Z;
          if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; if (Z < z0) z0 = Z; if (Z > z1) z1 = Z;
          nn[w * 3] = BN[i * 3]; nn[w * 3 + 1] = BN[i * 3 + 1]; nn[w * 3 + 2] = BN[i * 3 + 2];
          c[w * 4] = BCc[i * 4]; c[w * 4 + 1] = BCc[i * 4 + 1]; c[w * 4 + 2] = BCc[i * 4 + 2]; c[w * 4 + 3] = BCc[i * 4 + 3]; m[w] = BM[i]; w++; } }
      tiles.push({ s: s, n: w - s, x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2, r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + 0.01, gx: (kx - 100000 + 0.5) * cell, gz: (kz - 100000 + 0.5) * cell, cl: cl, y0: y0, y1: y1 }); });
    var mesh = { n: w, bufs: [], tiles: tiles, maxD: maxD || 0, cell: cell, occ: !!cls };
    [[p, 3, 'aP'], [nn, 3, 'aN'], [c, 4, 'aC'], [m, 1, 'aM']].forEach(function (x) {
      var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, x[0], gl.STATIC_DRAW); mesh.bufs.push([buf, x[1], x[2]]); });
    return mesh;
  };
  // the six planes of a view's frustum (from its projection x view matrix), normalised, for sphere tests
  function planes(m) {
    var r = [[m[3] + m[0], m[7] + m[4], m[11] + m[8], m[15] + m[12]], [m[3] - m[0], m[7] - m[4], m[11] - m[8], m[15] - m[12]],
      [m[3] + m[1], m[7] + m[5], m[11] + m[9], m[15] + m[13]], [m[3] - m[1], m[7] - m[5], m[11] - m[9], m[15] - m[13]],
      [m[3] + m[2], m[7] + m[6], m[11] + m[10], m[15] + m[14]], [m[3] - m[2], m[7] - m[6], m[11] - m[10], m[15] - m[14]]], o = new Float32Array(24);
    for (var i = 0; i < 6; i++) { var L = Math.hypot(r[i][0], r[i][1], r[i][2]) || 1; for (var j = 0; j < 4; j++) o[i * 4 + j] = r[i][j] / L; }
    return o;
  }
  // instances: [x, y, z, scale, turn, tint, radius] each, sorted into cell-square tiles for culling (as uploadTiles' are), uploaded as
  //  six floats apiece; a template mesh is then drawn once per instance, a tile at a time (Renderer.drawInst)
  Renderer.prototype.uploadInst = function (list, cell, lvl) {   // (lvl: optional, o => 0..7, a storey - as uploadTiles' cls)
    var gl = this.gl, map = new Map(), keys = [];
    list.forEach(function (o) { var k = (Math.floor(o[2] / cell) + 100000) * 200000 + (Math.floor(o[0] / cell) + 100000); if (lvl) k = k * 8 + (lvl(o) & 7); var L = map.get(k); if (!L) { L = []; map.set(k, L); keys.push(k); } L.push(o); });
    keys.sort(function (a, b) { return a - b; });
    var F = new Float32Array(list.length * 6), tiles = [], w = 0;
    keys.forEach(function (k) { var L = map.get(k), s = w, cx = 0, cy = 0, cz = 0, r = 0, k0 = lvl ? Math.floor(k / 8) : k, kz = Math.floor(k0 / 200000), kx = k0 - kz * 200000, ya = 1e9, yb = -1e9;
      L.forEach(function (o) { F[w * 6] = o[0]; F[w * 6 + 1] = o[1]; F[w * 6 + 2] = o[2]; F[w * 6 + 3] = o[3]; F[w * 6 + 4] = o[4]; F[w * 6 + 5] = o[5]; w++; cx += o[0]; cy += o[1]; cz += o[2]; });
      cx /= L.length; cy /= L.length; cz /= L.length; L.forEach(function (o) { r = Math.max(r, Math.hypot(o[0] - cx, o[1] - cy, o[2] - cz) + (o[6] || 2)); ya = Math.min(ya, o[1]); yb = Math.max(yb, o[1] + (o[6] || 2)); });
      tiles.push({ s: s, n: L.length, x: cx, y: cy, z: cz, r: r, gx: (kx - 100000 + 0.5) * cell, gz: (kz - 100000 + 0.5) * cell, cl: 1, y0: ya, y1: yb }); });
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, F, gl.STATIC_DRAW);
    return { buf: buf, tiles: tiles, n: list.length, cell: cell };
  };
  // (v375) object culling past the walls: Renderer.occ (set each frame by js/app.js) says whether you are out in the open or indoors,
  //  and on which floor. Out in the open, what stands indoors is left out beyond a short way (a room is only ever seen through a
  //  window close by); indoors, what stands on another storey is left out unless it is close (up a stairwell). A tile is measured
  //  by its own square of the map, not its middle
  function occHid(oc, t, e, hc) { if (!t.cl) return false; var rx = Math.max(0, Math.abs(e[0] - t.gx) - hc), rz = Math.max(0, Math.abs(e[2] - t.gz) - hc), hd = Math.sqrt(rx * rx + rz * rz);
    return oc.out ? hd > oc.rOut : (t.y0 > oc.fy + 4.3 || t.y1 < oc.fy - 0.6) && hd > oc.rFl; }
  Renderer.prototype.drawInst = function (tpl, I) {
    var gl = this.gl, X = this.instX, P = this.cur, shadow = this.pass === 'shadow'; if (!X || !P || !(P.a.aI >= 0) || !(P.a.aJ >= 0)) return false;
    for (var i = 0; i < tpl.bufs.length; i++) { var b = tpl.bufs[i], loc = P.a[b[2]]; if (loc === undefined || loc < 0) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, b[0]); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, b[1], gl.FLOAT, false, 0, 0); }
    this.lastMesh = null;
    gl.uniform1f(P.u.uInst, 1); gl.uniform1f(P.u.uMatO, -1); if (!shadow) { gl.uniform4f(P.u.uTint, 1, 1, 1, 1); gl.uniform1f(P.u.uGlow, 0); if (P._fd && P.u.uFade) { P._fd = 0; gl.uniform2f(P.u.uFade, 0, 0); } }
    var li = P.a.aI, lj = P.a.aJ; gl.bindBuffer(gl.ARRAY_BUFFER, I.buf); gl.enableVertexAttribArray(li); gl.enableVertexAttribArray(lj); X.vertexAttribDivisorANGLE(li, 1); X.vertexAttribDivisorANGLE(lj, 1);
    var T = I.tiles, pl = shadow ? this.lPlanes : this.vPlanes, e = this.camEye || [0, 0, 0], md = shadow || !I.maxD || window.__allD ? 0 : I.maxD, oc = !shadow && I.occ && this.occ && !window.__allD ? this.occ : null, hc = (I.cell || 24) / 2 + 1;
    for (var k = 0; k < T.length; k++) { var t = T[k], vis = true; if (oc && occHid(oc, t, e, hc)) { this.occN = (this.occN || 0) + 1; continue; }
      if (md) { var dx = t.x - e[0], dy = t.y - e[1], dz = t.z - e[2], R2 = md + t.r; if (dx * dx + dy * dy + dz * dz > R2 * R2) vis = false; }
      if (vis && I.band) { var bx = t.gx - e[0], bz = t.gz - e[2], bd = bx * bx + bz * bz; if (bd < I.band[0] * I.band[0] || bd >= I.band[1] * I.band[1]) vis = false; }
      if (vis && pl) for (var q = 0; q < 24; q += 4) if (pl[q] * t.x + pl[q + 1] * t.y + pl[q + 2] * t.z + pl[q + 3] < -t.r) { vis = false; break; }
      if (!vis) continue;
      gl.vertexAttribPointer(li, 4, gl.FLOAT, false, 24, t.s * 24); gl.vertexAttribPointer(lj, 2, gl.FLOAT, false, 24, t.s * 24 + 16);
      X.drawArraysInstancedANGLE(gl.TRIANGLES, 0, tpl.n, t.n); }
    X.vertexAttribDivisorANGLE(li, 0); X.vertexAttribDivisorANGLE(lj, 0); gl.disableVertexAttribArray(li); gl.disableVertexAttribArray(lj);
    gl.uniform1f(P.u.uInst, 0); return true;
  };
  Renderer.prototype.drawTiles = function (mesh) {
    var gl = this.gl, T = mesh.tiles, shadow = this.pass === 'shadow', pl = shadow ? this.lPlanes : this.vPlanes, e = this.camEye || [0, 0, 0];
    var md = shadow || !mesh.maxD || window.__allD ? 0 : mesh.maxD, a = -1, z = 0, nd = 0, oc = !shadow && mesh.occ && this.occ && !window.__allD ? this.occ : null, hc = (mesh.cell || 24) / 2 + 1;
    for (var i = 0; i < T.length; i++) { var t = T[i], vis = true; if (oc && occHid(oc, t, e, hc)) { this.occN = (this.occN || 0) + 1; continue; }
      if (md) { var dx = t.x - e[0], dy = t.y - e[1], dz = t.z - e[2], R2 = md + t.r; if (dx * dx + dy * dy + dz * dz > R2 * R2) vis = false; }
      if (vis && shadow && mesh.lowCast && this.shLow) { var hx = t.x - this.shLow[0], hz = t.z - this.shLow[1], hr = this.shLow[2] + t.r; if (hx * hx + hz * hz > hr * hr) vis = false; }   // (v325: low things - cars, benches, lamps - cast no shadow into the map from far off along the sun's line)
      if (vis && mesh.band) { var bx = t.gx - e[0], bz = t.gz - e[2], bd = bx * bx + bz * bz; if (bd < mesh.band[0] * mesh.band[0] || bd >= mesh.band[1] * mesh.band[1]) vis = false; }   // (levels of detail: by the tile's own square)
      if (vis && pl) for (var k = 0; k < 24; k += 4) if (pl[k] * t.x + pl[k + 1] * t.y + pl[k + 2] * t.z + pl[k + 3] < -t.r) { vis = false; break; }
      if (!vis) continue;
      if (a >= 0 && z === t.s) z = t.s + t.n; else { if (a >= 0) { gl.drawArrays(gl.TRIANGLES, a, z - a); nd++; } a = t.s; z = t.s + t.n; } }
    if (a >= 0) { gl.drawArrays(gl.TRIANGLES, a, z - a); nd++; }
    return nd;
  };
  Renderer.prototype.prim = function (name, prim) {
    if (this.meshCache[name]) return this.meshCache[name];
    var b = new Builder(); b.add(prim, M4.ident(), [1, 1, 1, 0], 0);
    return (this.meshCache[name] = this.upload(b));
  };
  Renderer.prototype.resize = function () {
    var c = this.canvas, dpr = Math.min(window.devicePixelRatio || 1, this.dprMax || 2) * this.scale;   // (v267: Ultra draws at the screen's own pixel density, up to 3)
    // (v215: the canvas's size on the page read only when it may have changed - reading it every frame made the browser lay the
    //  page out again each frame, the HUD having changed since)
    var self = this; if (!this._szL) { this._szL = true; var upd = function () { self._sz = null; };
      window.addEventListener('resize', upd); window.addEventListener('orientationchange', upd); document.addEventListener('fullscreenchange', upd);
      if (window.ResizeObserver) { this._ro = new ResizeObserver(upd); this._ro.observe(c); } }
    if (!this._sz || !this._sz[0]) this._sz = [c.clientWidth, c.clientHeight];
    var w = Math.floor(this._sz[0] * dpr), h = Math.floor(this._sz[1] * dpr);
    var budget = this.maxPix || 2100000;
    if (w * h > budget) { var k = Math.sqrt(budget / (w * h)); w = Math.floor(w * k); h = Math.floor(h * k); }
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  };
  // ---- shadow pass ----
  Renderer.prototype.setShadowSize = function (n) {
    var gl = this.gl; this.shadowSize = n;
    if (this.sTex) { gl.deleteTexture(this.sTex); gl.deleteFramebuffer(this.sFb); gl.deleteRenderbuffer(this.sRb); }
    this.sTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.sTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.sFb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.sFb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.sTex, 0);
    this.sRb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.sRb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, n, n);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.sRb);
    var ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.shadowsOK = ok; if (!ok) this.shadowsOn = false;
  };
  Renderer.prototype.beginShadow = function (cx, cy, cz, half, t) {
    if (!this.settled) this.settle();
    if (!this.shadowsOn) return false;
    if (!this.sTex) this.setShadowSize(this.shadowSize);
    if (!this.shadowsOn) return false;
    var gl = this.gl, L = this.env.sun;
    var V = M4.lookAt([L[0] * 200, L[1] * 200, L[2] * 200], [0, 0, 0], [0, 1, 0]);
    // (the map is pinned to whole texels, and its depth range to whole metres, so redrawing it as you move gives exactly the same
    // shadows where nothing has moved - no crawling edges or speckle; the range is no deeper than it needs to be, and the bias
    // against self-shadowing is set in metres, so light no longer leaks a metre down the walls under every roof)
    var c = M4.xform(V, cx, cy, cz), texel = half * 2 / this.shadowSize, R2 = half + 45;
    var sx = Math.round(c[0] / texel) * texel, sy = Math.round(c[1] / texel) * texel, sz = Math.round(c[2]);
    var Pm = M4.ortho(sx - half, sx + half, sy - half, sy + half, -sz - R2, -sz + R2);
    this.LPV = M4.mul(Pm, V); this.lPlanes = planes(this.LPV); this.nOff = texel * 1.8; this.sK = 1 / (2 * R2);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sFb); gl.viewport(0, 0, this.shadowSize, this.shadowSize);
    gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    this.use(this.depth); this.pass = 'shadow';
    gl.uniformMatrix4fv(this.depth.u.uLPV, false, this.LPV); gl.uniform1f(this.depth.u.uTime, t || 0); if (this.depth.u.uGust) gl.uniform1f(this.depth.u.uGust, this.env.gust || 0);
    gl.cullFace(gl.FRONT);
    return true;
  };
  Renderer.prototype.endShadow = function () { var gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.cullFace(gl.BACK); this.pass = 'main'; };
  // (v429) the ambient occlusion's and light shafts' programs, made the first time they are wanted (Ultra only) - with the point
  //  count fixed in the program (8 or 12) - and if anything about them fails, they stay off for the visit
  Renderer.prototype.aoPrep = function () { var gl = this.gl, n = this.ssaoN >= 12 ? 12 : 8;
    if (this.aoFail || !this.dtX) return false; if (this.pAO && this.pAON === n) return true;
    try { this.pAO = compile(gl, VSQ, FSAO.replace(HP, HP + '#define AON ' + n + '\n'), ['aQ'], ['uD', 'uPx', 'uPr', 'uK', 'uRad', 'uStr']); this.pAON = n;
      if (!this.pAOB) this.pAOB = compile(gl, VSQ, FSAOB, ['aQ'], ['uT', 'uD', 'uDir', 'uPr']);
      if (!this.pShM) try { this.pShM = compile(gl, VSQ, FSSHM, ['aQ'], ['uT', 'uD', 'uSP', 'uAsp']); this.pShB = compile(gl, VSQ, FSSHB, ['aQ'], ['uT', 'uSP', 'uLen']); } catch (eS) { this.pShM = this.pShB = null; }
      return true; } catch (eA) { this.pAO = this.pAOB = null; this.aoFail = true; if (window.console) console.warn('ambient occlusion off', eA); return false; } };
  Renderer.prototype.begin = function (cam, t) {
    if (!this.settled) this.settle();
    var gl = this.gl, e = this.env; this.resize();
    var W = this.canvas.width, H = this.canvas.height;
    this.posting = false;
    if (this.postOn) {
      var wAO = !!(this.ssao && this.dtX && !this.aoFail && !this.jitter && this.aoPrep());   // (v426: the ambient occlusion wants the scene's depth as a texture - drawn into one, not the multisampled canvas)
      if (!this.scene || this.scene.w !== W || this.scene.h !== H || !!this.scene.ao !== wAO) {
        freeTarget(gl, this.scene); freeTarget(gl, this.bA); freeTarget(gl, this.bB); freeTarget(gl, this.aoA); freeTarget(gl, this.aoB); this.aoA = this.aoB = null;
        this.scene = wAO ? makeTarget(gl, W, H, true, this.dtX) : this.msaa ? makeCopy(gl, W, H) : makeTarget(gl, W, H, true);
        if (wAO && (!this.scene.ok || !this.scene.dtex)) { freeTarget(gl, this.scene); this.aoFail = true; wAO = false; this.scene = this.msaa ? makeCopy(gl, W, H) : makeTarget(gl, W, H, true); }
        freeTarget(gl, this.shA); freeTarget(gl, this.shB); this.shA = this.shB = null;
        if (wAO) { this.scene.ao = true; this.aoA = makeTarget(gl, Math.max(1, W >> 1), Math.max(1, H >> 1), false); this.aoB = makeTarget(gl, Math.max(1, W >> 1), Math.max(1, H >> 1), false); }
        if (wAO && this.pShM) { this.shA = makeTarget(gl, Math.max(1, W >> 2), Math.max(1, H >> 2), false); this.shB = makeTarget(gl, Math.max(1, W >> 2), Math.max(1, H >> 2), false); }
        var bw = Math.max(1, W >> 2), bh = Math.max(1, H >> 2);
        this.bA = makeTarget(gl, bw, bh, false); this.bB = makeTarget(gl, bw, bh, false);
        if (!this.scene.ok || !this.bA.ok) this.postOn = false;
      }
      if (this.postOn) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.scene.copy ? null : this.scene.fb); this.posting = true; }
    }
    gl.viewport(0, 0, W, H);
    gl.clearColor(e.fog[0], e.fog[1], e.fog[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    var asp = this.canvas.width / Math.max(1, this.canvas.height);
    var nr = Math.max(0.15, Math.min(4, (cam.eye[1] - 1) * 0.035)); if (cam.eye[1] > 300) nr = cam.eye[1] * 0.6; this.P = M4.persp(cam.fov || 1.0, asp, nr, Math.max(2600, cam.eye[1] * 1.3)); this.zNF = [nr, Math.max(2600, cam.eye[1] * 1.3)]; this.V = M4.lookAt(cam.eye, cam.target, [0, 1, 0]);
    if (this.jitter) { this.P[8] += this.jitter[0]; this.P[9] += this.jitter[1]; }   // (a sub-pixel shift of the picture, for the film renderer's averaged frames: tools/film)
    this.PV = M4.mul(this.P, this.V); this.vPlanes = planes(this.PV); this.camEye = cam.eye; this.t = t || 0;
    if (!this.phReq && this.env.real && this.phOK && BC.PHOTOS) this.loadPhotos();   // (v337: the photo surfaces, once, the first frame they are wanted)
    if (!this.detDone && this.env.real) this.makeDetail();   // (v266: the HD detail maps, the first frame they are wanted)
    // sky
    var S = this.skyP; this.use(S);
    gl.depthMask(false); gl.disable(gl.DEPTH_TEST);
    gl.uniformMatrix4fv(S.u.uInv, false, M4.inv(this.PV)); gl.uniform3fv(S.u.uCam, cam.eye); gl.uniform3fv(S.u.uSun, e.sun); gl.uniform3fv(S.u.uSunCol, e.sunCol);
    gl.uniform3fv(S.u.uFog, lin(e.fog)); gl.uniform3fv(S.u.uZenith, lin(e.zenith)); gl.uniform1f(S.u.uTime, this.t); gl.uniform1f(S.u.uCloud, e.cloud); gl.uniform1f(S.u.uNight, e.night || 0); gl.uniform1f(S.u.uBow, e.bow || 0); gl.uniform1f(S.u.uCT, e.ct != null ? e.ct : this.t);
    for (var i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.skyBuf); gl.enableVertexAttribArray(S.a.aQ); gl.vertexAttribPointer(S.a.aQ, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disableVertexAttribArray(S.a.aQ);
    gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
    // main
    var M = this.main; this.use(M); this.pass = 'main';
    gl.uniformMatrix4fv(M.u.uPV, false, this.PV); gl.uniformMatrix4fv(M.u.uLPV, false, this.LPV);
    gl.uniform3fv(M.u.uSun, e.sun); gl.uniform3fv(M.u.uSunCol, e.sunCol); gl.uniform3fv(M.u.uSky, e.sky); gl.uniform3fv(M.u.uGround, e.ground);
    gl.uniform3fv(M.u.uFog, lin(e.fog)); gl.uniform3fv(M.u.uZenith, lin(e.zenith)); gl.uniform2fv(M.u.uFogR, e.fogR); gl.uniform1f(M.u.uMist, e.mist || 0); gl.uniform3fv(M.u.uCam, cam.eye); gl.uniform1f(M.u.uTime, this.t); gl.uniform1f(M.u.uClip, this.clipY || 1e5); if (this.clipY) gl.disable(gl.CULL_FACE);
    gl.uniform1f(M.u.uNight, e.night || 0); gl.uniform1f(M.u.uToon, e.toon || 0); gl.uniform1f(M.u.uFlat, e.flat || 0); gl.uniform1f(M.u.uRim, e.rim || 0); gl.uniform1f(M.u.uWall, e.wall == null ? 1 : e.wall); gl.uniform1f(M.u.uCool, e.cool || 0); gl.uniform1f(M.u.uPaint, e.paint || 0); gl.uniform1f(M.u.uNOff, this.nOff || 0.15); gl.uniform1f(M.u.uShadowOn, this.shadowsOn && this.sTex ? 1 : 0); gl.uniform1f(M.u.uPCF, this.pcf == null ? 1 : this.pcf); gl.uniform1f(M.u.uShadowTexel, 1 / this.shadowSize); gl.uniform1f(M.u.uSK, this.sK || 1 / 320);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.landTex || null); gl.uniform1i(M.u.uLand, 3); gl.uniform1f(M.u.uLandOn, this.landTex ? 1 : 0);
    if (this.landR) gl.uniform4f(M.u.uLandR, this.landR.x0, this.landR.z0, 1 / this.landR.w, 1 / this.landR.h);
    gl.uniform1f(M.u.uReal, e.real || 0); gl.uniform1f(M.u.uMkOn, this.mkA && e.real ? 1 : 0);
    gl.uniform1f(M.u.uCloud, e.cloud || 0); gl.uniform1f(M.u.uWet, e.wet || 0); gl.uniform1f(M.u.uRain, e.rain || 0); gl.uniform1f(M.u.uGust, e.gust || 0); gl.uniform1f(M.u.uGustF, e.gust || 0); gl.uniform1f(M.u.uSnow, e.snow || 0); gl.uniform1f(M.u.uFrost, e.frost || 0); gl.uniform1f(M.u.uCTv, e.ct != null ? e.ct : this.t); gl.uniform1f(M.u.uCTf, e.ct != null ? e.ct : this.t); gl.uniform1f(M.u.uCloudVS, e.cloud || 0); gl.uniform3fv(M.u.uSunVS, e.sun); gl.uniform1f(M.u.uRealVS, e.real || 0);
    if (BC.PITCHES && !this._pitU) { var PU = new Float32Array(12), PX = [0, 0, 0, 0], PY = [0, 0, 0, 0]; BC.PITCHES.slice(0, 3).forEach(function (q, i) { PU.set([q.x, q.z, Math.cos(q.a), Math.sin(q.a)], i * 4); PX[i] = q.X + 3; PY[i] = q.Z + (q.G || 0) + 3; }); this._pitU = [PU, PX, PY, BC.PITCHES[0].y]; }
    if (this._pitU) { gl.uniform4fv(M.u.uPit, this._pitU[0]); gl.uniform4fv(M.u.uPitX, this._pitU[1]); gl.uniform4fv(M.u.uPitY, this._pitU[2]); }
    var nd = this.det && e.real ? this.det.length : 0; gl.uniform1f(M.u.uDetN, nd);
    for (var di = 0; di < 3; di++) { gl.activeTexture(gl.TEXTURE7 + di); if (di < nd) gl.bindTexture(gl.TEXTURE_2D, this.det[di]); }
    if (nd) { gl.uniform1i(M.u.uDet1, 7); gl.uniform1i(M.u.uDet2, nd > 1 ? 8 : 7); gl.uniform1i(M.u.uDet3, nd > 2 ? 9 : 7); }
    if (this.mkA) { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.mkA); gl.uniform1i(M.u.uMk, 4); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.mkB); gl.uniform1i(M.u.uMk2, 5);
      gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, this.mkC); gl.uniform1i(M.u.uMk3, 6);
      gl.uniform4f(M.u.uMkR, this.mkR.x0, this.mkR.z0, 1 / this.mkR.w, 1 / this.mkR.h); gl.uniform4f(M.u.uMkR3, this.mkR3.x0, this.mkR3.z0, 1 / this.mkR3.w, 1 / this.mkR3.h); }
    var atOn = !!(this.atl && this.atl[0] && this.atl[1]); gl.uniform1f(M.u.uAtOn, atOn ? 1 : 0);
    var ck = this.clk || [0, 0, 0], cc = this.clkC || [0, 0, 1]; gl.uniform3f(M.u.uClk, ck[0], ck[1], ck[2]); gl.uniform3f(M.u.uClkC, cc[0], cc[1], cc[2]);
    if (atOn) { gl.activeTexture(gl.TEXTURE10); gl.bindTexture(gl.TEXTURE_2D, this.atl[0]); gl.uniform1i(M.u.uAtA, 10); gl.activeTexture(gl.TEXTURE11); gl.bindTexture(gl.TEXTURE_2D, this.atl[1]); gl.uniform1i(M.u.uAtB, 11); }
    else { gl.uniform1i(M.u.uAtA, 3); gl.uniform1i(M.u.uAtB, 3); }
    var atC = !!(this.atl && this.atl[2]); gl.uniform1f(M.u.uAtCOn, atC ? 1 : 0);   // (v333: the models' own textures - js/props.js)
    if (atC) { gl.activeTexture(gl.TEXTURE12); gl.bindTexture(gl.TEXTURE_2D, this.atl[2]); gl.uniform1i(M.u.uAtC, 12); } else gl.uniform1i(M.u.uAtC, 3);
    if (M.u.uPhOn) { var phO = !!(this.phReady && this.env.real); gl.uniform1f(M.u.uPhOn, phO ? 1 : 0);   // (v337: the photo surfaces)
      if (phO) { gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, this.atl[3]); gl.uniform1i(M.u.uPhA, 13); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, this.atl[4]); gl.uniform1i(M.u.uPhD, 14);
        gl.activeTexture(gl.TEXTURE0); }
      else { gl.uniform1i(M.u.uPhA, 3); gl.uniform1i(M.u.uPhD, 3); } }
    if (M.u.uGM) { if (this.gMT) { gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, this.gMT); gl.uniform1i(M.u.uGM, 15); gl.uniform3f(M.u.uGMB, this.gMB[0], this.gMB[1], this.gMB[2]); gl.activeTexture(gl.TEXTURE0); }
      else { gl.uniform1i(M.u.uGM, 3); gl.uniform3f(M.u.uGMB, -1e6, -1e6, 1); } }   // (v346: the grass map, for the lawns' stripes and the long grass's look from afar)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.sTex || null); gl.uniform1i(M.u.uShadow, 0);
  };
  // (v266) the HD detail maps: drawn once into three repeating, mipmapped textures (texture units 7, 8, 9 - or just the first, on a
  //  graphics chip with fewer than ten units). Returns how many were made
  Renderer.prototype.makeDetail = function () {
    var gl = this.gl; this.detDone = true; if (!this.pDet) return 0;
    var units = gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) || 8, n = units >= 10 ? 3 : units >= 8 ? 1 : 0; if (!n) return 0;
    var an = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic'), N = 512, out = [];
    var fb = gl.createFramebuffer(), vp = gl.getParameter(gl.VIEWPORT), fb0 = gl.getParameter(gl.FRAMEBUFFER_BINDING);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    for (var k = 0; k < n; k++) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7 + k); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { gl.deleteTexture(t); break; }
      gl.viewport(0, 0, N, N); this.use(this.pDet); gl.uniform1f(this.pDet.u.uWhich, k); this.quad(this.pDet);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb0); gl.activeTexture(gl.TEXTURE7 + k); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      out.push(t); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb0); gl.deleteFramebuffer(fb); gl.viewport(vp[0], vp[1], vp[2], vp[3]); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.activeTexture(gl.TEXTURE0);
    for (var i = 0; i < 4; i++) gl.disableVertexAttribArray(i); this.cur = null;
    this.det = out; return out.length; };
  // (v263) the photo-real look's two maps over the buildings (js/realism.js): RGBA bytes, w x h, over the rectangle r (x0, z0, w, h metres)
  // (v337) the photo-scanned surfaces (data/photos.js, tools/textures/build.py): the colour and the relief / roughness / occlusion
  //  atlases - half size on a phone - into picture atlases 3 and 4, and each surface's cell, size, relief, shine and average colour
  // (v353) the street lamps' light on the ground at night, into the grass map's spare red channel (0.78 m a pixel): under each lamp
  //  head the brightest, falling away with the slant and the distance (a point 6 m up lighting flat ground), gone by 16 m
  Renderer.prototype.setLampLight = function (L) {
    var gl = this.gl, d = this.gMData, res = this.gMRes, b = this.gMB; if (!this.gMT || !d || !b) return false; var q = b[2] / res, R = 16, i, j, k;
    for (k = 0; k < d.length; k += 4) d[k] = 0;
    L.forEach(function (h) { var H = Math.max(3, h[3] || 6), i0 = Math.max(0, Math.floor((h[0] - R - b[0]) / q)), i1 = Math.min(res - 1, Math.ceil((h[0] + R - b[0]) / q)), j0 = Math.max(0, Math.floor((h[2] - R - b[1]) / q)), j1 = Math.min(res - 1, Math.ceil((h[2] + R - b[1]) / q));
      for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) { var x = b[0] + (i + 0.5) * q - h[0], z = b[1] + (j + 0.5) * q - h[2], r2 = x * x + z * z; if (r2 > R * R) continue;
        var e = Math.pow(H * H / (H * H + r2), 1.5) * (1 - r2 / (R * R)); k = (j * res + i) * 4; d[k] = Math.min(255, d[k] + Math.round(255 * e)); } });
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.gMT); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, res, res, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.bindTexture(gl.TEXTURE_2D, null); return true;
  };
  // (v363) far shadows: past the sun's shadow map (35-45 m round you) the trees' and buildings' shadows on the ground, drawn flat for
  //  the sun as it stands into the grass map's spare green channel - a 400 m square round you, redrawn when you have gone 120 m or the
  //  sun has moved a degree and a half (at most once in three seconds): a tree on a far lawn has its shadow under it, not floating
  function hull2(P) { P.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], up = [], i; for (i = 0; i < P.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], P[i]) <= 0) lo.pop(); lo.push(P[i]); }
    for (i = P.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], P[i]) <= 0) up.pop(); up.push(P[i]); }
    up.pop(); lo.pop(); return lo.concat(up); }
  //  (the work spread over three frames - trees, buildings, then the read-back and upload - so walking or flying on never stutters)
  Renderer.prototype.farShadows = function (cam, W) {
    var d = this.gMData, res = this.gMRes, b = this.gMB, gl = this.gl, L = this.env.sun, st = this._fs, J = this._fsJob, now = performance.now(), i, j, k;
    if (!this.gMT || !d || !W || !W.cols || typeof document === 'undefined') return;
    if (!J) {
      if (st && now - st.t < 3000) return;
      var up = L && L[1] > 0.08, moved = !st || st.up !== up || Math.hypot(cam[0] - st.x, cam[2] - st.z) > 120 || (up && L[0] * st.L[0] + L[1] * st.L[1] + L[2] * st.L[2] < 0.99966);
      if (!moved) return;
      var q = b[2] / res, HALF = 200, a0 = Math.max(0, Math.floor((cam[0] - HALF - b[0]) / q)), a1 = Math.min(res, Math.ceil((cam[0] + HALF - b[0]) / q)), c0 = Math.max(0, Math.floor((cam[2] - HALF - b[1]) / q)), c1 = Math.min(res, Math.ceil((cam[2] + HALF - b[1]) / q));
      if (a1 - a0 <= 0 || c1 - c0 <= 0) return;
      J = this._fsJob = { s: 0, x: cam[0], z: cam[2], L: L ? L.slice() : [0, 1, 0], up: up, q: q, box: [a0, a1, c0, c1], X0: cam[0] - HALF - 80, X1: cam[0] + HALF + 80, Z0: cam[2] - HALF - 80, Z1: cam[2] + HALF + 80 };
    }
    var w = J.box[1] - J.box[0], h = J.box[3] - J.box[2], Ls = J.L, ox = -Ls[0] / Math.max(0.08, Ls[1]), oz = -Ls[2] / Math.max(0.08, Ls[1]);
    var cv = this._fsCv || (this._fsCv = document.createElement('canvas')), cx;
    if (J.s === 0) {   // (frame one: the trees)
      cv.width = w; cv.height = h; cx = cv.getContext('2d', { willReadFrequently: true }); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, w, h);
      if (J.up) { var x0 = b[0] + J.box[0] * J.q, z0 = b[1] + J.box[2] * J.q; cx.setTransform(1 / J.q, 0, 0, 1 / J.q, -x0 / J.q, -z0 / J.q);
        var st2 = 1 / Math.max(0.25, Ls[1]), ang = Math.atan2(oz, ox); cx.fillStyle = 'rgba(0,0,0,0.72)'; cx.strokeStyle = 'rgba(0,0,0,0.72)';
        var T = (W.forest && W.forest.list || []).concat(W.forest && W.forest.farRecs || []);
        for (k = 0; k < T.length; k++) { var t = T[k]; if (t.x < J.X0 || t.x > J.X1 || t.z < J.Z0 || t.z > J.Z1) continue; var hc = t.cy - t.y, rc = Math.max(0.3, t.r * 0.72);
          cx.beginPath(); cx.ellipse(t.x + ox * hc, t.z + oz * hc, Math.min(rc * st2, rc * 4), rc, ang, 0, 6.2832); cx.fill();
          cx.lineWidth = Math.max(0.25, t.r * 0.07); cx.beginPath(); cx.moveTo(t.x, t.z); cx.lineTo(t.x + ox * hc * 0.75, t.z + oz * hc * 0.75); cx.stroke(); } }
      J.s = 1; return;
    }
    cx = cv.getContext('2d', { willReadFrequently: true });
    if (J.s === 1) {   // (frame two: the buildings, walls and sheds, then their own roofs cut back out)
      if (J.up) {
        var SL = this._fsList; if (!SL || SL.n !== W.cols.list.length) {   // (the shadow-casting blocks, worked out once: corners, and heights above the ground)
          SL = this._fsList = []; SL.n = W.cols.list.length; var C = W.cols.list;
          for (k = 0; k < C.length; k++) { var c = C[k]; if (c.kind !== 1 && c.kind !== 3 && c.kind !== 4) continue; if (c.kind === 1 && Math.min(c.hw, c.hd) < 0.1) continue;   // (a fence, a railing: next to no shadow)
            var g = W.groundAt ? W.groundAt(c.cx, c.cz) : 0;
            if (W.groundAt && Math.min(c.hw, c.hd) < 1) { var tx = c.hw < c.hd, o1 = (tx ? c.hw : c.hd) + 1.2, ax = tx ? c.ca : c.sa, az = tx ? -c.sa : c.ca;   // (a retaining wall: the ground as high as its top on one side casts no shadow there)
              g = Math.max(g, W.groundAt(c.cx + ax * o1, c.cz + az * o1), W.groundAt(c.cx - ax * o1, c.cz - az * o1)); }
            var ha = Math.max(0, c.y0 - g), hb = c.y1 - g, fa = 1, fhd = c.hd;
            if (c.fs) { if (!c.fs[0]) continue; ha = 0; hb = c.fs[0]; fhd = c.fs[1]; fa = c.fs[2]; }   // (a boundary: its hedge, wall or mesh, not its tall stop)
            if (hb < 1.2 || hb > 60) continue;
            if (c.hw * fhd * 4 < 0.8 && hb < 3) continue;   // (a bin, a bollard, a bench: too small to show at this scale)
            var NB = W.cols.near ? W.cols.near(c.cx, c.cz) : [], cov = false;   // (anything with a floor or roof over it is indoors: its shadow is the building's)
            for (i = 0; i < NB.length && !cov; i++) { var o = NB[i]; if (o === c || (o.kind !== 4 && o.kind !== 3) || o.y0 < c.y1 - 0.4 || o.hw * o.hd < c.hw * c.hd * 0.9) continue;
              var dx = c.cx - o.cx, dz = c.cz - o.cz, lx = dx * o.ca - dz * o.sa, lz = dx * o.sa + dz * o.ca; if (Math.abs(lx) <= o.hw - 0.6 && Math.abs(lz) <= o.hd - 0.6) cov = true; }
            if (cov) continue;
            var F = []; [[-c.hw, -fhd], [c.hw, -fhd], [c.hw, fhd], [-c.hw, fhd]].forEach(function (l) { F.push(c.cx + l[0] * c.ca + l[1] * c.sa, c.cz - l[0] * c.sa + l[1] * c.ca); });
            SL.push({ c: c, F: F, ha: ha, hb: hb, a: fa, roof: c.kind !== 1 }); } }
        var Pp = [], fa0 = -1;
        for (k = 0; k < SL.length; k++) { var e = SL[k], c1 = e.c; if (c1.dead || c1.game || c1.off) continue; if (c1.cx < J.X0 || c1.cx > J.X1 || c1.cz < J.Z0 || c1.cz > J.Z1) continue;
          if (e.a !== fa0) { fa0 = e.a; cx.fillStyle = 'rgba(0,0,0,' + fa0 + ')'; }
          Pp.length = 0; for (i = 0; i < 4; i++) Pp.push([e.F[i * 2] + ox * e.ha, e.F[i * 2 + 1] + oz * e.ha], [e.F[i * 2] + ox * e.hb, e.F[i * 2 + 1] + oz * e.hb]);
          var H = hull2(Pp); cx.beginPath(); cx.moveTo(H[0][0], H[0][1]); for (i = 1; i < H.length; i++) cx.lineTo(H[i][0], H[i][1]); cx.closePath(); cx.fill(); }
        cx.globalCompositeOperation = 'destination-out';   // (roofs and floors lit from above: no flat shadow drawn over a building's own footprint)
        for (k = 0; k < SL.length; k++) { var e2 = SL[k], c2 = e2.c; if (!e2.roof || c2.dead || c2.game || c2.off) continue; if (c2.cx < J.X0 || c2.cx > J.X1 || c2.cz < J.Z0 || c2.cz > J.Z1) continue;
          cx.beginPath(); cx.moveTo(e2.F[0], e2.F[1]); for (i = 1; i < 4; i++) cx.lineTo(e2.F[i * 2], e2.F[i * 2 + 1]); cx.closePath(); cx.fill(); }
        cx.globalCompositeOperation = 'source-over'; }
      J.s = 2; return;
    }
    // (frame three: read back, swap the old square for the new, and send the changed part to the graphics card)
    var B0 = st && st.box, bx = J.box; if (B0) for (j = B0[2]; j < B0[3]; j++) for (i = B0[0]; i < B0[1]; i++) d[(j * res + i) * 4 + 1] = 0;
    if (J.up) { var img = cx.getImageData(0, 0, w, h).data; for (j = 0; j < h; j++) { var ro = ((j + bx[2]) * res + bx[0]) * 4 + 1, rj = j * w * 4 + 3; for (i = 0; i < w; i++) d[ro + i * 4] = img[rj + i * 4]; } }
    var U = B0 ? [Math.min(bx[0], B0[0]), Math.max(bx[1], B0[1]), Math.min(bx[2], B0[2]), Math.max(bx[3], B0[3])] : bx, uw = U[1] - U[0], uh = U[3] - U[2];
    var sub = new Uint8Array(uw * uh * 4); for (j = 0; j < uh; j++) sub.set(d.subarray(((j + U[2]) * res + U[0]) * 4, ((j + U[2]) * res + U[1]) * 4), j * uw * 4);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.gMT); gl.texSubImage2D(gl.TEXTURE_2D, 0, U[0], U[2], uw, uh, gl.RGBA, gl.UNSIGNED_BYTE, sub); gl.bindTexture(gl.TEXTURE_2D, null);
    this._fs = { x: J.x, z: J.z, L: J.L, up: J.up, t: now, box: bx }; this._fsJob = null;
  };
  // (v338) the photo surfaces' table, written into the shader as constants (no uniform arrays: a phone's few uniform slots stay free):
  //  which material, and on which faces, each set dresses, its cell in the atlases, its size, relief, shine and average colour
  // (v361) the half-size set only on a phone short of memory (under 4 GB, where the browser says); other phones take the full set - a
  //  wall close to is as sharp as on a computer
  function photoTouch() { var dm = navigator.deviceMemory; return !!(window.matchMedia && window.matchMedia('(hover: none)').matches) && (BC.PHOTOS && BC.PHOTOS.content && BC.PHOTOS.content[1] < 0.2 ? !(typeof dm === 'number' && dm >= 8) : typeof dm === 'number' && dm < 4); }   // (v418: with the atlases grown to 4 x 8 cells, a phone takes the half-size set unless it has 8 GB)
  function photoSel(P) {
    var t = photoTouch(), f = function (v) { v = +v; return (Math.round(v * 1e6) / 1e6).toString().indexOf('.') < 0 && !/e/.test(String(v)) ? v.toFixed(1) : String(Math.round(v * 1e6) / 1e6); };
    var W = { floor: ' && n.y > 0.9', wall: ' && abs(n.y) < 0.6', pitched: ' && n.y <= 0.985', dark: ' && lum < 0.1', light: ' && lum >= 0.1', flat: ' && n.y > 0.985' };
    var cs = t ? P.contentS : P.content, o = "const vec4 PHS = vec4(" + [t ? P.pxS : P.px, t ? 3 : 4, cs[0], cs[1]].map(f).join(', ') + ");\n";
    o += "float phSel(float m, vec3 n, float lum, out vec4 c, out vec4 q, out vec4 r, out vec3 mn){ c = vec4(0.0); q = vec4(0.0); r = vec4(0.0); mn = vec3(1.0);\n";
    Object.keys(P.sets).forEach(function (k, i) { var e = P.sets[k], cl = t ? P.cellS[e.srcKey || k] || P.cellS[k] : e.cell; if (!cl) return;
      o += "  if (m == " + f(e.mat) + (W[e.where] || '') + ") { c = vec4(" + [cl[0], cl[1], e.size[0], e.size[1]].map(f).join(', ') + "); q = vec4(" + [e.height, e.rough[0], e.rough[1], e.ao].map(f).join(', ') +
        "); r = vec4(" + [e.mix, e.chroma, 0, 0].map(f).join(', ') + "); mn = vec3(" + e.mean.map(f).join(', ') + "); return " + f(i) + "; }\n"; });
    return o + "  return -1.0; }";
  }
  Renderer.prototype.loadPhotos = function () {
    this.phReq = true; var P = BC.PHOTOS, self = this; if (!P || !this.phOK) return;
    var touch = photoTouch();
    var ims = [new Image(), new Image()], n = 0;
    function done() { if (++n < 2) return; if (self.setAtlas(3, ims[0]) && self.setAtlas(4, ims[1])) { self.phReady = true; BC.__photos = { touch: touch, w: ims[0].width }; } }
    ims.forEach(function (im, i) { im.onload = done; im.onerror = function () { if (window.console) console.warn('photo surfaces', im.src); }; im.src = i ? (touch ? P.Ds : P.D) : (touch ? P.As : P.A); });
  };
  // (v330) the picture atlases (js/classroom.js): 0 = the touch screens' slides, 1 = the wall displays' prints - mipmapped, sharp at a slant
  Renderer.prototype.setAtlas = function (i, cv) {
    var gl = this.gl; try { if (gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < 12 + Math.max(0, i - 1)) return false;
      var t = gl.createTexture(), t0 = this.atl && this.atl[i]; gl.activeTexture(gl.TEXTURE10 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var an = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      (this.atl = this.atl || [])[i] = t; if (t0) gl.deleteTexture(t0); } catch (e) { return false; } finally { gl.activeTexture(gl.TEXTURE0); } return true; };
  Renderer.prototype.setMasks = function (a, b, w, h, r, c, cw, chh, r3) {
    var gl = this.gl, self = this; function tx(d, u, w, h) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
    try { if (gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) < 7 || w > gl.getParameter(gl.MAX_TEXTURE_SIZE) || h > gl.getParameter(gl.MAX_TEXTURE_SIZE)) return;
      this.mkA = tx(a, 4, w, h); this.mkB = tx(b, 5, w, h); this.mkC = tx(c, 6, cw, chh); this.mkR = r; this.mkR3 = r3; } catch (e) { this.mkA = this.mkB = this.mkC = null; }
    gl.activeTexture(gl.TEXTURE0); };
  // the ground's colour over the whole map (an image, mipmapped, sharp at a slant where the GPU can)
  Renderer.prototype.setLand = function (im, r) {
    var gl = this.gl, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var an = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.activeTexture(gl.TEXTURE0); this.landTex = t; this.landR = r;
  };
  Renderer.prototype.draw = function (mesh, m, tint, glow, mat) {
    var gl = this.gl, P = this.cur, shadow = this.pass === 'shadow';
    if (this.lastMesh !== mesh) {
      for (var i = 0; i < mesh.bufs.length; i++) {
        var b = mesh.bufs[i], loc = P.a[b[2]];
        if (loc === undefined || loc < 0) continue;
        gl.bindBuffer(gl.ARRAY_BUFFER, b[0]); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, b[1], gl.FLOAT, false, 0, 0);
      }
      this.lastMesh = mesh;
    }
    gl.uniformMatrix4fv(P.u.uM, false, m);
    gl.uniform1f(P.u.uMatO, mat === undefined ? -1 : mat);
    if (!shadow) {
      gl.uniformMatrix3fv(P.u.uNM, false, m._n3 || M4.normal3(m));   // (a fixed matrix can carry its normal matrix, worked out once)
      var t = tint || [1, 1, 1, 1];
      gl.uniform4f(P.u.uTint, t[0], t[1], t[2], t[3] === undefined ? 1 : t[3]);
      gl.uniform1f(P.u.uGlow, glow || 0);
      // (v253: a mesh of details with a draw distance dissolves over its last stretch - js/app.js keeps maxD moving with the frame
      //  rate - instead of whole tiles of chairs and signs blinking in and out at the edge)
      var fd = mesh.maxD && !window.__allD ? mesh.maxD : 0;
      var nf = this.nearF || 0; if (P._nf !== nf && P.u.uNearF) { P._nf = nf; gl.uniform1f(P.u.uNearF, nf); }   // (v397: rain and snow close to your eye left out - they were big blocks)
      if (P._fd !== fd && P.u.uFade) { P._fd = fd; if (fd) gl.uniform2f(P.u.uFade, fd - Math.max(3, fd * 0.16), fd); else gl.uniform2f(P.u.uFade, 0, 0); }
    }
    if (mesh.tiles) this.drawTiles(mesh); else gl.drawArrays(gl.TRIANGLES, 0, mesh.n);
  };
  // ---- grass field ----
  Renderer.prototype.setupGrass = function (hData, mData, mRes, mBox) {
    if (!this.grassP) return false;
    var gl = this.gl;
    function tex(data, res, linear) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, res, res, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      var f = linear ? gl.LINEAR : gl.NEAREST; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
    this.gHT = tex(hData, 256, false); this.gMT = tex(mData, mRes, true); this.gMB = mBox; this.gMData = mData; this.gMRes = mRes;
    // one patch of blades: 3 triangles each (tapering two-segment blade), in random order so drawing a prefix thins it evenly
    var S = 10, N = 6400, G = new Float32Array(N * 9 * 4), Rr = new Float32Array(N * 9 * 3), s = 9781;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    var V = [[0, -1], [0, 1], [0.55, -1], [0.55, -1], [0, 1], [0.55, 1], [0.55, -1.002], [0.55, 1.002], [1, 0]];   // (v336: the top triangle's corners marked, a hair wider)
    for (var i = 0; i < N; i++) { var x = rnd() * S, z = rnd() * S, ra = rnd(), rh = rnd(), rz = rnd();
      for (var k = 0; k < 9; k++) { var o = (i * 9 + k); G[o * 4] = x; G[o * 4 + 1] = z; G[o * 4 + 2] = V[k][0]; G[o * 4 + 3] = V[k][1]; Rr[o * 3] = ra; Rr[o * 3 + 1] = rh; Rr[o * 3 + 2] = rz; } }
    this.gBufG = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.gBufG); gl.bufferData(gl.ARRAY_BUFFER, G, gl.STATIC_DRAW);
    this.gBufR = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.gBufR); gl.bufferData(gl.ARRAY_BUFFER, Rr, gl.STATIC_DRAW);
    // (v336) which patches hold long grass: only those are drawn beyond the lawns' reach
    var TL = new Map(), q = mBox[2] / mRes; for (var mj = 0; mj < mRes; mj += 2) for (var mi = 0; mi < mRes; mi += 2) { var mk = (mj * mRes + mi) * 4; if (mData[mk + 3] < 128 || mData[mk + 2] < 20) continue;
      var key = Math.floor((mBox[0] + (mi + 0.5) * q) / S) * 4096 + Math.floor((mBox[1] + (mj + 0.5) * q) / S); TL.set(key, 1); }
    this.gTall = TL;
    this.gS = S; this.gN = N * 9; return true;
  };
  // the heights under the blades: a 256-square, cell metres apart, from x0, z0 (RGBA, height in r and g)
  Renderer.prototype.grassHeights = function (data, x0, z0, cell) {
    if (!this.gHT) return; var gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.gHT); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 256, gl.RGBA, gl.UNSIGNED_BYTE, data); this.gHB = [x0, z0, cell]; };
  Renderer.prototype.drawGrass = function (focus, rad, den, nr, nden, radT) {
    if (!this.grassP || !this.gHT || this.pass !== 'main') return;
    var gl = this.gl, P = this.grassP, e = this.env, S = this.gS;
    this.use(P); this.lastMesh = null;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.gBufG); gl.enableVertexAttribArray(P.a.aG); gl.vertexAttribPointer(P.a.aG, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.gBufR); gl.enableVertexAttribArray(P.a.aR); gl.vertexAttribPointer(P.a.aR, 3, gl.FLOAT, false, 0, 0);
    gl.uniformMatrix4fv(P.u.uPV, false, this.PV); gl.uniformMatrix4fv(P.u.uLPV, false, this.LPV);
    gl.uniform3fv(P.u.uCam, this.camEye); gl.uniform3fv(P.u.uFoc, focus); gl.uniform1f(P.u.uTime, this.t); gl.uniform1f(P.u.uRad, rad); gl.uniform1f(P.u.uDen, 1.0); gl.uniform1f(P.u.uReal, this.env.real || 0);
    radT = Math.max(rad, radT || rad); gl.uniform1f(P.u.uRadT, radT); gl.uniform1f(P.u.uCloud, this.env.cloud || 0); if (P.u.uGustV) gl.uniform1f(P.u.uGustV, this.env.gust || 0); if (P.u.uCTg) gl.uniform1f(P.u.uCTg, this.env.ct != null ? this.env.ct : this.t); if (P.u.uFrostG) gl.uniform1f(P.u.uFrostG, Math.max((this.env.frost || 0) * 0.9, (this.env.snow || 0) * 0.3)); gl.uniform3fv(P.u.uSunV, this.env.sun); gl.uniform1f(P.u.uNightG, this.env.night || 0);
    if (!this._pitG && BC.PITCHES) { var GA = new Float32Array(12), GB = new Float32Array(12); BC.PITCHES.slice(0, 3).forEach(function (q, i) { GA.set([q.x, q.z, Math.cos(q.a), Math.sin(q.a)], i * 4); GB.set([q.X, q.Z, q.G || 0, q.y], i * 4); }); this._pitG = [GA, GB]; }
    if (this._pitG) { gl.uniform4fv(P.u.uPA, this._pitG[0]); gl.uniform4fv(P.u.uPB, this._pitG[1]); } gl.uniform1f(P.u.uSc, 1); gl.uniform1f(P.u.uNear, 0); gl.uniform1f(P.u.uPx, 2 / ((this.P ? this.P[5] : 1.5) * Math.max(200, gl.drawingBufferHeight)));
    gl.uniform3fv(P.u.uSun, e.sun); gl.uniform3fv(P.u.uSunCol, e.sunCol); gl.uniform3fv(P.u.uSky, e.sky); gl.uniform3fv(P.u.uGround, e.ground); gl.uniform3fv(P.u.uFog, lin(e.fog)); gl.uniform2fv(P.u.uFogR, e.fogR); gl.uniform1f(P.u.uMist, e.mist || 0);
    gl.uniform1f(P.u.uShadowOn, this.shadowsOn && this.sTex ? 1 : 0); gl.uniform1f(P.u.uShadowTexel, 1 / this.shadowSize);
    gl.uniform4f(P.u.uMB, this.gMB[0], this.gMB[1], this.gMB[2], 0); var hb = this.gHB || [-800, -800, 8]; gl.uniform4f(P.u.uHB, hb[0], hb[1], hb[2], 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.sTex || null); gl.uniform1i(P.u.uShadow, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.gHT); gl.uniform1i(P.u.uHT, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.gMT); gl.uniform1i(P.u.uMT, 2);
    gl.disable(gl.CULL_FACE);
    var n = Math.floor(this.gN * Math.max(0.1, Math.min(1, den)) / 9) * 9, x0 = Math.floor((focus[0] - radT) / S), x1 = Math.floor((focus[0] + radT) / S), z0 = Math.floor((focus[2] - radT) / S), z1 = Math.floor((focus[2] + radT) / S), TL = this.gTall;
    for (var i = x0; i <= x1; i++) for (var j = z0; j <= z1; j++) {
      var cx = (i + 0.5) * S, cz = (j + 0.5) * S, dx = Math.max(0, Math.abs(cx - focus[0]) - S / 2), dz = Math.max(0, Math.abs(cz - focus[2]) - S / 2), d2 = dx * dx + dz * dz;
      if (d2 > radT * radT) continue; if (d2 > rad * rad && !(TL && TL.has(i * 4096 + j))) continue;   // (beyond the lawns' reach only where there is long grass)
      if (!this.inView(cx, focus[1], cz, S * 0.9 + 6)) continue;
      // (v234: levels of detail - full density within 14 m, thinning with distance beyond, each blade wider to make up)
      var pd = Math.hypot(cx - focus[0], cz - focus[2]), dp = pd < 14 ? 1 : Math.max(0.05, Math.pow(14 / pd, 1.7)), np = Math.max(9, Math.floor(n * dp / 9) * 9);
      gl.uniform1f(P.u.uWide, Math.min(3.2, Math.pow(1 / dp, 0.6)));
      gl.uniform2f(P.u.uOrg, i * S, j * S); gl.drawArrays(gl.TRIANGLES, 0, np);
    }
    // (v336) the near layer: the same patch shrunk to 4 m - five times as many blades to the square metre - round your feet, thinning
    //  out into the field by nr metres: a lawn close to looks thick, not a few blades stuck in a green floor
    if (nr > 0) { var S2 = S * 0.4, n2 = Math.max(9, Math.floor(this.gN * Math.max(0.1, Math.min(1, nden || 1)) / 9) * 9);
      gl.uniform1f(P.u.uSc, 0.4); gl.uniform1f(P.u.uNear, 1); gl.uniform1f(P.u.uRad, nr); gl.uniform1f(P.u.uWide, 1);
      var a0 = Math.floor((focus[0] - nr) / S2), a1 = Math.floor((focus[0] + nr) / S2), b0 = Math.floor((focus[2] - nr) / S2), b1 = Math.floor((focus[2] + nr) / S2);
      for (var i2 = a0; i2 <= a1; i2++) for (var j2 = b0; j2 <= b1; j2++) {
        var qx = (i2 + 0.5) * S2, qz = (j2 + 0.5) * S2, ex = Math.max(0, Math.abs(qx - focus[0]) - S2 / 2), ez = Math.max(0, Math.abs(qz - focus[2]) - S2 / 2);
        if (ex * ex + ez * ez > nr * nr) continue; if (!this.inView(qx, focus[1], qz, S2 * 0.9 + 3)) continue;
        gl.uniform2f(P.u.uOrg, i2 * S2, j2 * S2); gl.drawArrays(gl.TRIANGLES, 0, n2); } }
    gl.enable(gl.CULL_FACE); gl.activeTexture(gl.TEXTURE0);
    gl.disableVertexAttribArray(P.a.aG); gl.disableVertexAttribArray(P.a.aR);
    this.use(this.main);
  };
  Renderer.prototype.quad = function (P) {
    var gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.skyBuf); gl.enableVertexAttribArray(P.a.aQ); gl.vertexAttribPointer(P.a.aQ, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  Renderer.prototype.finish = function () {
    if (!this.posting) return;
    var gl = this.gl, e = this.env, A = this.bA, Bt = this.bB, S = this.scene;
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(false);
    if (S.copy) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.tex); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, S.w, S.h); }
    // 1. bright pass into quarter-size buffer
    gl.bindFramebuffer(gl.FRAMEBUFFER, A.fb); gl.viewport(0, 0, A.w, A.h);
    this.use(this.pBright); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.tex);
    gl.uniform1i(this.pBright.u.uT, 0); gl.uniform2f(this.pBright.u.uPx, 1 / S.w, 1 / S.h); gl.uniform1f(this.pBright.u.uTh, 0.8 - (e.night || 0) * 0.3);
    this.quad(this.pBright);
    // 2. blur (two separable passes, twice for a wide soft glow)
    this.use(this.pBlur); gl.uniform1i(this.pBlur.u.uT, 0);
    for (var k = 0; k < 2; k++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, Bt.fb); gl.bindTexture(gl.TEXTURE_2D, A.tex); gl.uniform2f(this.pBlur.u.uDir, (1 + k) / A.w, 0); this.quad(this.pBlur);
      gl.bindFramebuffer(gl.FRAMEBUFFER, A.fb); gl.bindTexture(gl.TEXTURE_2D, Bt.tex); gl.uniform2f(this.pBlur.u.uDir, 0, (1 + k) / A.h); this.quad(this.pBlur);
    }
    // (v426) the ambient occlusion: at half size from the depth, then blurred across and down, keeping to each surface
    var aoOn = !!(S.ao && S.dtex && this.aoA && this.aoA.ok && this.aoB && this.aoB.ok);
    if (aoOn) { var Pr = [this.P[0], this.P[5], this.zNF[0], this.zNF[1]], AA = this.aoA, AB = this.aoB;
      if (!this._aoK) { var K = []; for (var ki = 0; ki < 12; ki++) {   // (the 12 points of the hemisphere: round in a golden-angle spiral, each at its own height and reach; any first 8 cover it evenly)
          var fa = ki * 2.39996, h = 0.15 + 0.85 * ((ki * 0.381966) % 1), rr = Math.sqrt(1 - h * h), sc = 0.25 + 0.75 * Math.pow((ki * 0.618034 + 0.31) % 1, 1.6);
          K.push(Math.cos(fa) * rr * sc, Math.sin(fa) * rr * sc, h * sc); } this._aoK = new Float32Array(K); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, AA.fb); gl.viewport(0, 0, AA.w, AA.h); this.use(this.pAO);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.dtex); gl.uniform1i(this.pAO.u.uD, 0);
      gl.uniform2f(this.pAO.u.uPx, 1 / AA.w, 1 / AA.h); gl.uniform4fv(this.pAO.u.uPr, Pr); gl.uniform3fv(this.pAO.u.uK, this._aoK);
      gl.uniform1f(this.pAO.u.uRad, 0.5); gl.uniform1f(this.pAO.u.uStr, 1.0); this.quad(this.pAO);
      this.use(this.pAOB); gl.uniform1i(this.pAOB.u.uT, 0); gl.uniform1i(this.pAOB.u.uD, 1); gl.uniform4fv(this.pAOB.u.uPr, Pr);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, S.dtex); gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, AB.fb); gl.bindTexture(gl.TEXTURE_2D, AA.tex); gl.uniform2f(this.pAOB.u.uDir, 1 / AA.w, 0); this.quad(this.pAOB);
      gl.bindFramebuffer(gl.FRAMEBUFFER, AA.fb); gl.bindTexture(gl.TEXTURE_2D, AB.tex); gl.uniform2f(this.pAOB.u.uDir, 0, 1 / AA.h); this.quad(this.pAOB); }
    // (v426) the light shafts: where the sun is in the picture, or just off it, by day
    var shC = [0, 0, 0];
    if (aoOn && this.shA && this.shA.ok && this.shB && this.shB.ok && this.shafts !== false && (e.night || 0) < 0.5) {
      var se = this.camEye, sd = e.sun, pm = this.PV, wx = se[0] + sd[0] * 1000, wy = se[1] + sd[1] * 1000, wz = se[2] + sd[2] * 1000;
      var cw = pm[3] * wx + pm[7] * wy + pm[11] * wz + pm[15];
      if (cw > 0 && sd[1] > -0.05) { var sx = (pm[0] * wx + pm[4] * wy + pm[8] * wz + pm[12]) / cw * 0.5 + 0.5, sy = (pm[1] * wx + pm[5] * wy + pm[9] * wz + pm[13]) / cw * 0.5 + 0.5;
        var off = Math.max(0, Math.max(Math.abs(sx - 0.5), Math.abs(sy - 0.5)) - 0.5), kS = Math.max(0, 1 - off * 2.2) * (1 - (e.night || 0) * 2) * Math.min(1, sd[1] * 4 + 0.3) * (this.shaftK || 0.16);
        if (kS > 0.01) { var SA = this.shA, SB = this.shB;
          gl.bindFramebuffer(gl.FRAMEBUFFER, SA.fb); gl.viewport(0, 0, SA.w, SA.h); this.use(this.pShM);
          gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, S.dtex); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.tex);
          gl.uniform1i(this.pShM.u.uT, 0); gl.uniform1i(this.pShM.u.uD, 1); gl.uniform2f(this.pShM.u.uSP, sx, sy); gl.uniform1f(this.pShM.u.uAsp, S.w / S.h); this.quad(this.pShM);
          gl.bindFramebuffer(gl.FRAMEBUFFER, SB.fb); this.use(this.pShB); gl.bindTexture(gl.TEXTURE_2D, SA.tex); gl.uniform1i(this.pShB.u.uT, 0); gl.uniform2f(this.pShB.u.uSP, sx, sy); gl.uniform1f(this.pShB.u.uLen, 0.9); this.quad(this.pShB);
          gl.bindFramebuffer(gl.FRAMEBUFFER, SA.fb); gl.bindTexture(gl.TEXTURE_2D, SB.tex); gl.uniform1f(this.pShB.u.uLen, 0.35); this.quad(this.pShB);
          var sc0 = e.sunCol; shC = [sc0[0] * kS, sc0[1] * kS, sc0[2] * kS]; } } }
    // 3. composite to screen: FXAA + bloom + grade + vignette
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    var C = this.pComp; this.use(C);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, shC[0] + shC[1] + shC[2] > 0 ? this.shA.tex : null); gl.uniform1i(C.u.uSh, 3); gl.uniform3fv(C.u.uShC, shC);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, aoOn ? this.aoA.tex : null); gl.uniform1i(C.u.uAO, 2); gl.uniform1f(C.u.uAOOn, aoOn ? (this.ssaoK || 0.85) : 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, S.tex); gl.uniform1i(C.u.uT, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, A.tex); gl.uniform1i(C.u.uB, 1);
    gl.uniform2f(C.u.uPx, 1 / S.w, 1 / S.h); gl.uniform1f(C.u.uBloom, e.bloom + (e.night || 0) * 0.5); gl.uniform1f(C.u.uVig, e.vig); gl.uniform1f(C.u.uSat, e.sat); gl.uniform1f(C.u.uInk, e.ink || 0); gl.uniform1f(C.u.uCine, e.cine || 0); gl.uniform1f(C.u.uReal, e.real || 0); gl.uniform1f(C.u.uTime, (this.t || 0) % 10);
    this.quad(C);
    gl.activeTexture(gl.TEXTURE0);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
  };
  Renderer.prototype.cullFront = function (on) { this.gl.cullFace(on ? this.gl.FRONT : this.gl.BACK); };   // (for ink outlines: the back faces of a slightly larger copy)
  Renderer.prototype.cull = function (on) { var gl = this.gl; if (on) gl.enable(gl.CULL_FACE); else gl.disable(gl.CULL_FACE); };
  Renderer.prototype.alpha = function (on) { var gl = this.gl; if (on) { gl.enable(gl.BLEND); gl.depthMask(false); } else { gl.disable(gl.BLEND); gl.depthMask(true); } };
  Renderer.prototype.inView = function (x, y, z, r) {
    var m = this.PV; if (!m) return true;
    var cw = m[3] * x + m[7] * y + m[11] * z + m[15]; if (cw < -r) return false;
    var cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], k = r * 2.2 + 0.5;
    return cx > -cw - k && cx < cw + k && cy > -cw - k && cy < cw + k;
  };
  Renderer.prototype.project = function (x, y, z) {
    var m = this.PV, cx = m[0] * x + m[4] * y + m[8] * z + m[12], cy = m[1] * x + m[5] * y + m[9] * z + m[13], cw = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (cw <= 0.1) return null;
    return [(cx / cw * 0.5 + 0.5) * this.canvas.clientWidth, (1 - (cy / cw * 0.5 + 0.5)) * this.canvas.clientHeight, cw];
  };
  function lin(c) { return [c[0] * c[0], c[1] * c[1], c[2] * c[2]]; }

  function hex(h, e) {
    h = h.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, e || 0];
  }

  window.BC = window.BC || {};
  BC.M4 = M4; BC.MAT = MAT; BC.Builder = Builder; BC.Renderer = Renderer; BC.hex = hex; BC.norm = norm;
  // a hipped roof on a unit footprint (-0.5..0.5) rising to 1, ridge along x; r = how far the hips run in (0..0.5)
  function hip(r) {
    var k = 'hip' + r.toFixed(3); if (cache[k]) return cache[k];
    var P = new Prim(), a = [-0.5, 0, -0.5], b = [0.5, 0, -0.5], c = [0.5, 0, 0.5], d = [-0.5, 0, 0.5], p = [-0.5 + r, 1, 0], q = [0.5 - r, 1, 0];
    function both(f) { f(); }
    P.quad(d, c, q, p, [0, 0.7, 0.7]); P.quad(b, a, p, q, [0, 0.7, -0.7]); P.tri(a, d, p, [-0.7, 0.7, 0]); P.tri(c, b, q, [0.7, 0.7, 0]);
    P.quad(p, q, c, d, [0, 0.7, 0.7]); P.quad(q, p, a, b, [0, 0.7, -0.7]); P.tri(p, d, a, [-0.7, 0.7, 0]); P.tri(q, b, c, [0.7, 0.7, 0]);   // both windings
    return (cache[k] = P);
  }
  // a unit box with rounded edges and corners (radius rad, a fraction of its size): for anything moulded or pressed - car bodies
  function rbox(rad) {
    var k = 'rbox' + rad; if (cache[k]) return cache[k];
    var P = new Prim(), N = 3, inner = 0.5 - rad;   // (three steps round each edge: smooth enough at a car's size, light enough for a car park full)
    var faces = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [0, 0, -1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
    function vert(f, s2, t2) { var F = faces[f], q = [0, 1, 2].map(function (i) { return F[0][i] * 0.5 + F[1][i] * (s2 - 0.5) + F[2][i] * (t2 - 0.5); });
      var cl = q.map(function (v) { return Math.max(-inner, Math.min(inner, v)); }), d = [q[0] - cl[0], q[1] - cl[1], q[2] - cl[2]], L = Math.hypot(d[0], d[1], d[2]);
      var nn = L > 1e-6 ? [d[0] / L, d[1] / L, d[2] / L] : F[0]; return [[cl[0] + nn[0] * rad, cl[1] + nn[1] * rad, cl[2] + nn[2] * rad], nn]; }
    for (var f = 0; f < 6; f++) for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) {
      var a = vert(f, i / N, j / N), b = vert(f, (i + 1) / N, j / N), c = vert(f, (i + 1) / N, (j + 1) / N), d = vert(f, i / N, (j + 1) / N);
      P.tri(a[0], b[0], c[0], a[1], b[1], c[1]); P.tri(a[0], c[0], d[0], a[1], c[1], d[1]); }
    return (cache[k] = P);
  }
  BC.P = { hip: hip, box: box, sphere: sphere, cyl: cyl, cone: cone, torus: torus, octa: octa, rbox: rbox };
})();
