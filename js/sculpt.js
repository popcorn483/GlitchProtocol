/* Sculpted characters (v479): the robots' bodies, heads, limbs, hands and clothes modelled as real meshes - lofted surfaces with
   their own anatomy and tailoring - instead of being put together out of spheres, capsules and rounded boxes.
   Each is built once, here, as a surface sampled on a grid (smooth normals from its own faces, wound outwards), and handed to the
   renderer by name; game/js/char.js draws them on the same rig, joints and poses as before (where a mesh is missing - the classic
   page, which has no js/sculpt.js - it still draws its old shapes).
   - The robot shell: a torso with chest plates, a sternum groove, ab segments, side seams and a spine; a chest plate to match;
     pauldrons with a rolled lip; armoured upper arms and thighs, gauntlets, shin guards with a keel; a helmet with a brow, a crest,
     seams round the face, flats for the ear pods and vents at the back; the visor as a cap of glass with a thickness to its edge.
   - The ERGS uniform: a blazer cut as one garment (padded shoulders, the waist taken in, the skirt flaring over the hips, a centre
     back seam, its fronts open in a V to the button and parting again below it), the shirt in the V, a tie with its knot, lapels that
     roll, the red piping along them, sleeves and trouser legs with creases and folds where they bend, a pleated skirt.
   - Hands with a padded palm and jointed fingers with nails; shoes with a toe box, a heel, a welt and a sole.
   Sizes are the rig's own (a robot at scale 1 stands about 2.2 m) or, where a part is drawn scaled - a foot, a finger, a head, a
   visor, a pauldron - the unit shape it replaces, so every transform the rig already has still fits. */
(function (BC) {
  'use strict';
  var PI = Math.PI, TAU = Math.PI * 2;
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ss(a, b, x) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function band(x, a, b, e) { return ss(a - e, a + e, x) * (1 - ss(b - e, b + e, x)); }
  function bump(d, w) { return Math.exp(-(d / w) * (d / w)); }
  function sp(t, n) { return Math.sign(t) * Math.pow(Math.abs(t), 2 / n); }   // a superellipse's coordinate: square-ish for n > 2
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function crs(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // a value along a list of [t, value] points: a smooth (Catmull-Rom) curve through them
  function curve(K, t) { if (t <= K[0][0]) return K[0][1]; var n = K.length; if (t >= K[n - 1][0]) return K[n - 1][1];
    for (var i = 0; i < n - 1; i++) if (t <= K[i + 1][0]) { var p0 = K[Math.max(0, i - 1)][1], p1 = K[i][1], p2 = K[i + 1][1], p3 = K[Math.min(n - 1, i + 2)][1], u = (t - K[i][0]) / (K[i + 1][0] - K[i][0]);
      return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u); } return K[n - 1][1]; }
  // ---- the surface: f(u, v) -> [x, y, z] over a grid (u round, v along); normals from the faces round each corner; wound outwards ----
  function grid(nu, nv, f, o) {
    o = o || {}; var wrap = o.wrap !== false, P = [], i, j;
    for (j = 0; j <= nv; j++) { var row = []; for (i = 0; i <= nu; i++) row.push(f(wrap && i === nu ? 0 : i / nu, j / nv)); P.push(row); }
    var N = []; for (j = 0; j <= nv; j++) { N.push([]); for (i = 0; i <= nu; i++) N[j].push([0, 0, 0]); }
    var T = [], vol = 0, c0 = [0, 0, 0], cnt = 0;
    for (j = 0; j <= nv; j++) for (i = 0; i <= nu; i++) { c0[0] += P[j][i][0]; c0[1] += P[j][i][1]; c0[2] += P[j][i][2]; cnt++; } c0 = [c0[0] / cnt, c0[1] / cnt, c0[2] / cnt];
    function tri(a, b, c) { var A = P[a[1]][a[0]], B = P[b[1]][b[0]], C = P[c[1]][c[0]], fn = crs(sub(B, A), sub(C, A)); vol += fn[0] * (A[0] - c0[0]) + fn[1] * (A[1] - c0[1]) + fn[2] * (A[2] - c0[2]); T.push([a, b, c, fn]); }
    for (j = 0; j < nv; j++) for (i = 0; i < nu; i++) { tri([i, j], [i + 1, j], [i + 1, j + 1]); tri([i, j], [i + 1, j + 1], [i, j + 1]); }
    var dir = vol; if (o.out) { dir = 0; T.forEach(function (t) { dir += t[3][0] * o.out[0] + t[3][1] * o.out[1] + t[3][2] * o.out[2]; }); }   // (an open patch: wound to face o.out)
    var flip = (o.flip ? -1 : 1) * (dir < 0 ? -1 : 1);
    T.forEach(function (t) { for (var k = 0; k < 3; k++) { var q = N[t[k][1]][t[k][0]]; q[0] += t[3][0] * flip; q[1] += t[3][1] * flip; q[2] += t[3][2] * flip; } });
    if (wrap) for (j = 0; j <= nv; j++) { var a = N[j][0], b = N[j][nu]; var s = [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; N[j][0] = s; N[j][nu] = s.slice(); }
    for (j = 0; j <= nv; j++) {   // (a row gathered to a point - a pole: one normal for all its corners)
      var r0 = P[j][0], pole = true; for (i = 1; i <= nu && pole; i++) if (Math.abs(P[j][i][0] - r0[0]) + Math.abs(P[j][i][1] - r0[1]) + Math.abs(P[j][i][2] - r0[2]) > 1e-7) pole = false;
      if (pole) { var sm = [0, 0, 0]; for (i = 0; i <= nu; i++) { sm[0] += N[j][i][0]; sm[1] += N[j][i][1]; sm[2] += N[j][i][2]; } for (i = 0; i <= nu; i++) N[j][i] = sm.slice(); } }
    var out = { p: [], n: [] };
    function nrm(q) { var l = Math.hypot(q[0], q[1], q[2]) || 1; return [q[0] / l, q[1] / l, q[2] / l]; }
    T.forEach(function (t) { var ord = flip > 0 ? [0, 1, 2] : [0, 2, 1]; ord.forEach(function (k) { var g = t[k]; out.p.push(P[g[1]][g[0]]); out.n.push(nrm(N[g[1]][g[0]])); }); });
    return out;
  }
  function join() { var o = { p: [], n: [] }; for (var i = 0; i < arguments.length; i++) { o.p = o.p.concat(arguments[i].p); o.n = o.n.concat(arguments[i].n); } return o; }
  // a tube along -y from a pivot: rings of a superellipse, radius and shape set along it; disp(a, y, x, z) moves a point along its
  //  outward direction (a: the angle round, 0 at the front, +z)
  function tube(y0, y1, nu, nv, ring, disp, caps) {
    return grid(nu, nv, function (u, v) {
      var y = y0 + (y1 - y0) * v, R = ring(y, v), a = u * TAU, s = Math.sin(a), c = Math.cos(a), x = R.rx * sp(s, R.n || 2), z = (c > 0 ? R.rf || R.rz : R.rb || R.rz) * sp(c, R.n || 2);
      if (caps && (v === 0 || v === 1)) { x *= 0; z *= 0; }
      var d = disp ? disp(a, y, x, z, v) : 0, l = Math.hypot(x, z) || 1;
      return [x + x / l * d + (R.cx || 0), y + (R.dy ? R.dy(a) : 0), z + z / l * d + (R.cz || 0)];
    });
  }

  // =============================================================================================================================
  // THE ROBOT SHELL
  // =============================================================================================================================
  // the torso (in place of the egg): centred, x +-0.46, y +-0.34, z +-0.32
  var TOR = { a: [[0, 0.27], [0.12, 0.31], [0.3, 0.37], [0.55, 0.44], [0.72, 0.46], [0.84, 0.45], [0.93, 0.37], [0.985, 0.25], [1, 0.19]],
    f: [[0, 0.2], [0.12, 0.245], [0.3, 0.285], [0.44, 0.3], [0.55, 0.315], [0.72, 0.32], [0.84, 0.29], [0.93, 0.23], [0.985, 0.17], [1, 0.15]],
    b: [[0, 0.21], [0.12, 0.24], [0.3, 0.26], [0.55, 0.29], [0.72, 0.3], [0.84, 0.29], [0.93, 0.24], [0.985, 0.17], [1, 0.15]],
    n: [[0, 2.2], [0.4, 2.4], [0.75, 2.7], [1, 2.3]] };
  function torsoAt(a, v) { var s = Math.sin(a), c = Math.cos(a), n = curve(TOR.n, v); return [curve(TOR.a, v) * sp(s, n), -0.34 + 0.68 * v, (c > 0 ? curve(TOR.f, v) : curve(TOR.b, v)) * sp(c, n)]; }
  function torsoDisp(a, v, P) {
    var x = P[0], y = P[1], c = Math.cos(a), fr = ss(0.05, 0.35, c), bk = ss(0.05, 0.35, -c), ax = Math.abs(x), d = 0;
    d -= 0.012 * bump(ax, 0.022) * band(y, -0.22, 0.27, 0.02) * fr;                      // the sternum groove
    [-0.07, -0.155, -0.24].forEach(function (g) { d -= 0.008 * bump(y - g, 0.018) * band(ax, -1, 0.22, 0.03) * fr; });   // the abdomen in segments
    d -= 0.007 * bump(Math.abs(Math.sin(a)) - 1, 0.012) * band(y, -0.3, 0.24, 0.03);    // the side seams
    d += 0.014 * bump(ax, 0.035) * band(y, -0.26, 0.28, 0.03) * bk;                       // the spine
    d -= 0.006 * (bump(ax - 0.27, 0.02) * band(y, -0.2, 0.24, 0.01) + bump(y - 0.24, 0.018) * band(ax, -1, 0.27, 0.01) + bump(y + 0.2, 0.018) * band(ax, -1, 0.27, 0.01)) * bk;   // the back panel's seam
    return d; }
  function scTorso(nu, nv) { return grid(nu, nv, function (u, v) { var a = u * TAU, P = torsoAt(a, v), d = v <= 0 || v >= 1 ? 0 : torsoDisp(a, v, P), l = Math.hypot(P[0], P[2]) || 1;
    if (v === 0) return [0, -0.36, 0]; if (v === 1) return [0, 0.345, 0];
    return [P[0] + P[0] / l * d, P[1], P[2] + P[2] / l * d]; }); }
  // the chest plate: the plates' outline, standing just off the torso's front, its edges rolled down into it
  function torsoFrontZ(x, y) { var v = cl((y + 0.34) / 0.68, 0, 1), aa = curve(TOR.a, v), n = curve(TOR.n, v), s = cl(x / aa, -0.999, 0.999), sn = Math.sign(s) * Math.pow(Math.abs(s), n / 2), a = Math.asin(cl(sn, -1, 1));
    var c = Math.cos(a); return curve(TOR.f, v) * sp(c, n); }
  function scChestPlate() {   // (each plate laid out on its own outline, so its edge is a clean curve; the edge rolled down into the torso)
    function plate(sd) { return grid(22, 16, function (u, v) { var x = sd * (0.038 + 0.3 * u), ax = Math.abs(x), yl = 0.02 + 0.07 * Math.pow(ax / 0.34, 2), y = yl + (0.25 - yl) * v;
      var e = Math.min(u * 2.2, (1 - u) * 1.6, v * 1.6, (1 - v) * 1.6), k = ss(0, 0.2, e);
      return [x * (1 - 0.02 * (1 - k)), y, torsoFrontZ(x, y) + 0.018 * k - 0.012 * (1 - k) - 0.003 * bump(ax - 0.2, 0.06) * bump(y - 0.14, 0.06) * k]; }, { wrap: false, out: [0, 0, 1] }); }
    return join(plate(1), plate(-1)); }
  // a pauldron (unit sphere's frame): a dome with a rolled lip and a second band below it
  function scPauldron() { return grid(28, 16, function (u, v) { var a = u * TAU, th = v * PI * 0.62, r = 0.5 * Math.sin(th), y = 0.5 * Math.cos(th);
    var lip = 0.035 * bump(v - 0.8, 0.05) + 0.02 * bump(v - 0.52, 0.035) - 0.012 * bump(v - 0.6, 0.02); var R = r + lip;
    if (v === 1) R = r - 0.04; return [R * Math.sin(a), y - 0.06 * ss(0.7, 1, v), R * Math.cos(a)]; }); }
  // the uniform's padded shoulder (unit sphere's frame): softer, no lip, a seam round it
  function scShoulderU() { return grid(28, 16, function (u, v) { var a = u * TAU, th = v * PI * 0.7, r = 0.5 * Math.sin(th) * (1 - 0.06 * ss(0.6, 1, v)), y = 0.5 * Math.cos(th) - 0.05 * ss(0.5, 1, v);
    r -= 0.008 * bump(v - 0.55, 0.02); return [r * Math.sin(a), y, r * Math.cos(a)]; }); }
  // an upper arm's armour shell: from the shoulder down most of the way to the elbow, a ridge and a flared lower lip
  function scBicep(nu, nv) { return tube(-0.02, -0.235, nu || 24, nv || 18, function (y, v) { var r = 0.088 - 0.012 * v + 0.01 * bump(v - 0.95, 0.06); return { rx: r, rz: r * 1.04, n: 2.3 }; },
    function (a, y, x, z, v) { return 0.006 * bump(v - 0.25, 0.05) - 0.004 * bump(v - 0.36, 0.035) - 0.003 * bump(Math.cos(a) - 1, 0.05) * band(v, 0.4, 0.9, 0.05); }); }
  // the gauntlet: from the elbow to the wrist - narrow at the elbow, broad at the wrist with a lip, a raised plate on its back
  function scForearm(L, nu, nv) { return tube(0.005, -L, nu || 24, nv || 24, function (y, v) { var r = curve([[0, 0.084], [0.25, 0.1], [0.7, 0.112], [0.9, 0.117], [0.95, 0.121], [1, 0.108]], v); return { rx: r * 0.97, rz: r * 1.03, n: 2.4 }; },
    function (a, y, x, z, v) { return 0.007 * band(Math.abs(Math.cos(a)), 0.55, 1.01, 0.15) * band(v, 0.18, 0.82, 0.05) - 0.004 * bump(v - 0.86, 0.03) - 0.003 * bump(v - 0.16, 0.03); }, true); }
  // a thigh's armour shell: front and sides of the thigh, a ridge down its front
  function scThighShell(nu, nv) { return tube(-0.01, -0.235, nu || 24, nv || 18, function (y, v) { var r = 0.1 - 0.012 * v + 0.006 * bump(v - 0.92, 0.06); return { rx: r, rz: r * 1.03, n: 2.3, cz: 0.004 }; },
    function (a, y, x, z, v) { return 0.005 * bump(Math.cos(a) - 1, 0.04) * band(v, 0.05, 0.9, 0.05) - 0.004 * bump(v - 0.5, 0.035) * ss(0, 0.5, Math.cos(a)); }); }
  // a shin guard: flared under the knee, the calf behind, a keel down the front, a cuff at the ankle
  function scShin(L, nu, nv) { return tube(0.0, -L, nu || 24, nv || 24, function (y, v) { var r = curve([[0, 0.092], [0.12, 0.106], [0.35, 0.104], [0.75, 0.098], [0.92, 0.108], [1, 0.1]], v);
      return { rx: r, rf: r * 1.06, rb: r * 1.0 + 0.012 * bump(v - 0.3, 0.18), n: 2.3 }; },
    function (a, y, x, z, v) { return 0.011 * bump(Math.cos(a) - 1, 0.035) * band(v, 0.04, 0.84, 0.06) - 0.004 * bump(v - 0.88, 0.03) + 0.006 * bump(v - 0.05, 0.04) * ss(0.2, 0.8, Math.cos(a)); }, true); }
  // the helmet (unit sphere's frame): a rounded box of a head, the chin drawn in, a brow over the visor, a crest, seams round the face
  //  and at the jaw, flats where the ear pods sit, vents at the back
  function helmAt(u, v) { var a = u * TAU, eta = PI / 2 - v * PI, ce = Math.cos(eta), se = Math.sin(eta), e1 = 2 / 2.2, e2 = 2 / 2.5;
    var xr = Math.sign(ce) * Math.pow(Math.abs(ce), e1), x = 0.5 * xr * Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), e2), y = 0.5 * Math.sign(se) * Math.pow(Math.abs(se), e1), z = 0.5 * xr * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), e2);
    return [x, y, z]; }
  // VV: the visor in the helmet's frame - its ellipsoid's centre (y, z) and half-axes (x, y, z) - and the window cut for it (half
  //  width, half height): inside the window the helmet is set back behind the glass, so the visor shows whole, in a socket
  function scHelm(nu, nv, VV) { return grid(nu, nv, function (u, v) {
    var P = helmAt(u, v), x = P[0], y = P[1], z = P[2]; if (v <= 0) return [0, 0.5, 0]; if (v >= 1) return [0, -0.5, 0];
    var fr = ss(0.05, 0.3, z), ax = Math.abs(x);
    var chin = ss(-0.12, -0.42, y) * ss(0.0, 0.3, z); x *= 1 - 0.16 * chin; z *= 1 - 0.07 * chin;   // (the chin drawn in)
    if (ax > 0.47) x = Math.sign(x) * (0.47 + (ax - 0.47) * 0.35);   // (the flats for the ear pods)
    var r = Math.hypot(x, y, z) || 1, d = 0, e = Math.pow(Math.pow(Math.abs(x) / (VV[5] + 0.05), 3) + Math.pow(Math.abs(y - VV[0]) / (VV[6] + 0.05), 3), 1 / 3);
    d += 0.016 * band(y, 0.33, 0.43, 0.025) * ss(0.18, 0.36, z);                           // the brow
    d += 0.014 * bump(ax, 0.06) * ss(0.25, 0.4, y);                                         // the crest, front to back over the top
    d -= 0.01 * bump(e - 1.08, 0.045) * fr;                                                  // the seam round the face
    d -= 0.007 * bump(y + 0.36, 0.03) * ss(-0.35, 0.0, z);                                   // the jaw's seam
    [-0.11, 0.0, 0.11].forEach(function (g) { d -= 0.01 * bump(y - g, 0.026) * band(ax, -1, 0.16, 0.03) * ss(-0.25, -0.42, z); });   // the vents
    var P = [x + x / r * d, y + y / r * d, z + z / r * d];
    if (P[2] > 0) {   // (the socket)
      var w = Math.pow(Math.pow(Math.abs(P[0]) / VV[5], 3) + Math.pow(Math.abs(P[1] - VV[0]) / VV[6], 3), 1 / 3), k = 1 - ss(0.86, 1.04, w);
      var vu = P[0] / VV[2], vv = (P[1] - VV[0]) / VV[3], vz = VV[1] + VV[4] * Math.sqrt(Math.max(0, 1 - vu * vu - vv * vv)) - 0.03;
      if (k > 0 && P[2] > vz) P[2] = P[2] + (vz - P[2]) * k; }
    return P; }); }
  // the visor (unit sphere's frame): the front of the sphere inside a rounded-square window, its edge turned back for a thickness
  function scVisor(nu, nv) { var W = 0.47, rim = 0.06;
    return grid(nu || 32, nv || 16, function (u, v) { var a = u * TAU, ca = Math.cos(a), sa = Math.sin(a), t = Math.pow(Math.pow(Math.abs(ca), 4) + Math.pow(Math.abs(sa), 4), -0.25);
      var k = v < 0.85 ? v / 0.85 : 1, rr = W * t * Math.pow(k, 0.8), x = rr * ca, y = rr * sa, z = Math.sqrt(Math.max(0.0004, 0.25 - x * x - y * y));
      if (v >= 0.85) { var b = (v - 0.85) / 0.15; z -= rim * b; x *= 1 - 0.04 * b; y *= 1 - 0.04 * b; }
      return [x, y, z]; }, { out: [0, 0, 1] }); }

  // =============================================================================================================================
  // THE UNIFORM - in the jacket's own frame: the bot's body, y the height above its feet (the rig sets y0 and the breath)
  // =============================================================================================================================
  var JK = { a: [[0.6, 0.465], [0.7, 0.455], [0.82, 0.432], [0.92, 0.412], [1.02, 0.43], [1.14, 0.468], [1.26, 0.478], [1.35, 0.43], [1.41, 0.3], [1.455, 0.215]],
    f: [[0.6, 0.345], [0.7, 0.335], [0.82, 0.322], [0.92, 0.318], [1.02, 0.33], [1.14, 0.345], [1.26, 0.34], [1.35, 0.285], [1.41, 0.205], [1.455, 0.16]],
    b: [[0.6, 0.338], [0.7, 0.332], [0.82, 0.322], [0.92, 0.312], [1.02, 0.315], [1.14, 0.322], [1.26, 0.318], [1.35, 0.28], [1.41, 0.21], [1.455, 0.18]],
    n: [[0.6, 2.25], [0.92, 2.2], [1.2, 2.55], [1.45, 2.3]] };
  var JY0 = 0.6, JY1 = 1.455, BTN = 0.985;
  function vW(y) { return y > BTN ? 0.152 * Math.pow(ss(BTN, 1.42, y), 0.85) : y < 0.76 ? 0.07 * ss(0.76, 0.6, y) : 0; }   // the V's half width; the fronts parting below
  function jRing(y) { return { a: curve(JK.a, y), f: curve(JK.f, y), b: curve(JK.b, y), n: curve(JK.n, y) }; }
  function jPoint(a, y) { var R = jRing(y), s = Math.sin(a), c = Math.cos(a); return [R.a * sp(s, R.n), y, (c > 0 ? R.f : R.b) * sp(c, R.n)]; }
  function jFrontZ(x, y) { var R = jRing(y), s = cl(x / R.a, -0.999, 0.999), sn = Math.sign(s) * Math.pow(Math.abs(s), R.n / 2), c = Math.cos(Math.asin(cl(sn, -1, 1))); return R.f * sp(c, R.n); }
  function gapA(y) { var w = vW(y); if (w <= 0) return 0; var R = jRing(y), q = Math.pow(cl(w / R.a, 0, 0.999), R.n / 2); return Math.asin(q); }
  function jacketDisp(a, y, P) { var c = Math.cos(a), s = Math.sin(a), x = P[0], ax = Math.abs(x), d = 0, fr = ss(0.1, 0.4, c), bk = ss(0.1, 0.4, -c);
    d += 0.012 * bump(Math.abs(s) - 1, 0.25) * band(y, 1.19, 1.33, 0.04);                       // the padded shoulders
    d -= 0.003 * bump(ax, 0.02) * band(y, 0.62, 1.38, 0.02) * bk;                                // the centre back seam
    d -= 0.004 * bump(y - 0.625, 0.02);                                                          // the hem's stitching
    d += 0.004 * Math.sin(y * 55) * band(y, 0.84, 1.04, 0.05) * bump(Math.abs(s) - 1, 0.2);      // folds at the waist, under the arms
    d += 0.004 * ss(0.85, 0.62, y) * Math.sin(a * 7) * 0.6;                                     // the skirt hanging in soft folds
    if (x > 0) d += 0.003 * fr * ss(1.0, 0.8, y);                                                // (the left front lapping over the right)
    return d; }
  function scJacket(nu, nv) {
    return grid(nu, nv, function (u, v) { var y = JY0 + (JY1 - JY0) * v, g = gapA(y), a = g + (TAU - 2 * g) * u, P = jPoint(a, y), d = jacketDisp(a, y, P), l = Math.hypot(P[0], P[2]) || 1;
      return [P[0] + P[0] / l * d, y, P[2] + P[2] / l * d]; }, { wrap: false }); }
  // the shirt in the V: a panel lying just inside the jacket's front, a placket down its middle
  function scShirtV(nu, nv) { return grid(nu || 24, nv || 26, function (u, v) { var y = 0.95 + 0.5 * v, w = vW(y) + 0.05, x = -w + 2 * w * u, z = jFrontZ(x, y) - 0.012 + 0.0025 * bump(x, 0.008);
    z -= 0.025 * ss(1.38, 1.45, y) * (1 - Math.abs(x) / w); return [x, y, z]; }, { wrap: false, out: [0, 0, 1] }); }
  // the tie: a knot at the collar, the blade down the shirt to its point
  function scTie() { var top = 1.41, bot = 1.0;
    var knot = grid(16, 8, function (u, v) { var a = u * TAU, y = top - 0.03 + 0.045 * v, w = 0.03 + 0.012 * v, x = w * Math.sin(a), zf = jFrontZ(0, y) - 0.004; return [x, y, zf + 0.018 * (Math.cos(a) * 0.5 + 0.5) + 0.004]; }, { wrap: true });
    var blade = grid(10, 30, function (u, v) { var y = top - 0.035 - (top - 0.035 - bot) * v, w = 0.026 + 0.022 * v, x = -w + 2 * w * u, pt = v > 0.93 ? (v - 0.93) / 0.07 : 0;
      y -= pt * 0.035 * (1 - Math.abs(x) / w); var z = jFrontZ(x, y) - 0.008 + 0.006 + 0.002 * (1 - Math.pow(Math.abs(x) / w, 2)); return [x, y, z]; }, { wrap: false, out: [0, 0, 1] });
    return join(knot, blade); }
  // a lapel: along the V's edge from the button to the notch, widening; its outer edge rolled down onto the jacket
  function lapel(sd) { return grid(30, 8, function (u, v) {
    var y = BTN + (1.4 - BTN) * u, e = vW(y), w = 0.03 + 0.052 * ss(0, 1, u) - 0.03 * ss(0.9, 1, u), x = sd * (e + w * v - 0.004);
    var lift = 0.012 * (1 - Math.pow(v, 2.4)) + 0.002; var z = jFrontZ(x, y) + lift; if (u > 0.88) { var nt = ss(0.88, 1, u) * ss(0.45, 0.8, v); y -= nt * 0.03; }
    return [x, y, z]; }, { wrap: false, out: [0, 0, 1] }); }
  function pipe(sd) { return grid(30, 3, function (u, v) { var y = BTN + 0.005 + (1.39 - BTN) * u, x = sd * (vW(y) + 0.002 + 0.008 * v); return [x, y, jFrontZ(x, y) + 0.0145 - 0.003 * v]; }, { wrap: false, out: [0, 0, 1] }); }
  // the red piping along the jacket's hem, from one front edge round to the other
  function hemPipe() { var y = JY0, g = gapA(y + 0.001) || 0.0;
    return grid(80, 2, function (u, v) { var yy = y + 0.002 + 0.012 * v, a = g + (TAU - 2 * g) * u, P = jPoint(a, yy), l = Math.hypot(P[0], P[2]) || 1, d = jacketDisp(a, yy, P) + 0.004;
      return [P[0] + P[0] / l * d, yy, P[2] + P[2] / l * d]; }, { wrap: false, out: [0, 0, 1], flip: false }); }
  // a sleeve, shoulder to elbow: full at the top, folds gathering at the inside of the elbow, a crease down the back
  function scSleeveU(nu, nv) { return tube(0.07, -0.345, nu || 24, nv || 22, function (y, v) { var r = curve([[0, 0.118], [0.3, 0.108], [0.75, 0.104], [1, 0.1]], v); return { rx: r, rz: r * 1.02, n: 2.15 }; },
    function (a, y, x, z, v) { var c = Math.cos(a); return 0.006 * Math.sin(v * 30) * ss(0.62, 0.95, v) * ss(-0.2, 0.7, c) + 0.003 * Math.sin(v * 17 + a * 3) * ss(0.3, 0.9, v) - 0.0025 * bump(c + 1, 0.05); }); }
  // a sleeve, elbow to cuff: a little fuller at the cuff, the stitching above it, creases at the top
  function scSleeveL(L, nu, nv) { return tube(0.03, -L, nu || 24, nv || 18, function (y, v) { var r = curve([[0, 0.106], [0.4, 0.108], [0.92, 0.113], [1, 0.112]], v); return { rx: r, rz: r * 1.03, n: 2.15 }; },
    function (a, y, x, z, v) { var c = Math.cos(a); return 0.005 * Math.sin(v * 30) * ss(0.25, 0.0, v) * ss(-0.1, 0.8, c) - 0.003 * bump(v - 0.9, 0.03); }); }
  // a trouser leg, hip to knee: the front crease pressed in, folds behind the knee
  function scTrouserU(nu, nv) { return tube(0.06, -0.37, nu || 24, nv || 22, function (y, v) { var r = curve([[0, 0.128], [0.4, 0.122], [1, 0.116]], v); return { rx: r, rz: r * 1.04, n: 2.1 }; },
    function (a, y, x, z, v) { var c = Math.cos(a); return 0.005 * bump(c - 1, 0.03) + 0.005 * Math.sin(v * 30) * ss(0.7, 1, v) * ss(-0.2, -0.8, c) + 0.003 * Math.sin(a * 2 + v * 9) * ss(0.0, 0.25, v); }); }
  // a trouser leg, knee to the shoe: the crease, the leg straight, the 'break' where it rests on the shoe, the hem
  function scTrouserL(L, nu, nv) { return tube(0.045, -L - 0.02, nu || 24, nv || 22, function (y, v) { var r = curve([[0, 0.12], [0.6, 0.12], [1, 0.126]], v); return { rx: r, rz: r * 1.05, n: 2.1 }; },
    function (a, y, x, z, v) { var c = Math.cos(a); return 0.005 * bump(c - 1, 0.03) * (1 - ss(0.82, 0.95, v)) + 0.006 * Math.sin((v - 0.8) * 34) * ss(0.78, 0.92, v) * ss(-0.2, 0.7, c) - 0.004 * bump(v - 0.97, 0.03); }); }
  // a pleated skirt (in the frame the old one was drawn in: centred, x +-1, y +-0.5, z +-1 before its scale): knife pleats all round
  function scSkirt(nu, nv) { return grid(nu || 80, nv || 8, function (u, v) { var a = u * TAU, y = 0.5 - v, fl = 0.86 + 0.14 * v, pl = (u * 16) % 1, pd = (pl < 0.75 ? pl / 0.75 : (1 - pl) / 0.25) * 0.03 * (0.4 + 0.6 * v);
    var r = 0.5 * fl + pd; return [r * Math.sin(a), y + (v === 1 ? 0.004 * Math.sin(a * 16) : 0), r * Math.cos(a)]; }); }

  // =============================================================================================================================
  // HANDS AND SHOES
  // =============================================================================================================================
  // the palm (the hand's frame): broad at the knuckles, a pad at its heel and under the thumb, the back plate's edge
  function scPalm() { return tube(0.03, -0.1, 20, 10, function (y, v) { var w = curve([[0, 0.066], [0.5, 0.086], [0.85, 0.09], [1, 0.082]], v), d = curve([[0, 0.044], [0.5, 0.05], [1, 0.038]], v); return { rx: w, rz: d, n: 3.2 }; },
    function (a, y, x, z, v) { var c = Math.cos(a); return 0.008 * ss(0.2, 0.9, c) * bump(v - 0.35, 0.25) - 0.003 * bump(c + 0.75, 0.15) * band(v, 0.15, 0.9, 0.05); }, true); }
  // a finger's segment (a capsule's frame: y +-1, radius 0.5): the knuckle full, tapering, the distal one rounded with a nail
  function finger(nail) { return grid(10, 10, function (u, v) { var a = u * TAU, y = 1 - 2 * v, t = v, r = 0.5 * (1 - 0.14 * t) * (1 + 0.08 * bump(t - 0.12, 0.12));
    if (t > 0.78) r *= Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.78) / 0.22, 2))); if (t < 0.12) r *= Math.sqrt(Math.max(0, 1 - Math.pow((0.12 - t) / 0.12, 2)) * 0.6 + 0.4);
    var x = r * Math.sin(a), z = r * 0.86 * Math.cos(a); if (nail) z += 0.05 * band(t, 0.6, 0.93, 0.04) * ss(0.3, 0.9, -Math.cos(a));
    if (v === 0) return [0, 1, 0]; if (v === 1) return [0, -1, 0]; return [x, y, z]; }); }
  // a shoe (a unit box's frame: x +-0.5 wide, y +-0.5 high, z +-0.5 long, the toe at +z): the toe box, the heel, the collar round the
  //  ankle higher at the back, the welt and a line of laces over the instep
  function shoeW(z) { return curve([[-0.5, 0.0], [-0.47, 0.32], [-0.38, 0.42], [-0.15, 0.4], [0.05, 0.43], [0.25, 0.48], [0.4, 0.42], [0.47, 0.28], [0.5, 0.0]], z); }
  function shoeH(z) { return curve([[-0.5, 0.65], [-0.45, 0.92], [-0.3, 1.0], [-0.1, 0.98], [0.1, 0.78], [0.3, 0.6], [0.42, 0.5], [0.48, 0.38], [0.5, 0.25]], z); }
  function scBoot(nu, nv) { return grid(nu || 24, nv || 30, function (u, v) { var z = -0.5 + v, a = u * TAU, w = shoeW(z), h = shoeH(z), s = Math.sin(a), c = Math.cos(a);
    if (v === 0) return [0, -0.2, -0.5]; if (v === 1) return [0, -0.38, 0.5];
    var x = w * sp(s, 3.0), yy = c >= 0 ? -0.5 + h * Math.pow(c, 0.77) : -0.5;
    var d = -0.03 * bump(yy + 0.36, 0.035) * ss(0.1, 0.5, Math.abs(s));   // the welt's seam
    var lc = 0.02 * band(z, -0.12, 0.22, 0.04) * bump(x, 0.13) * ss(0.4, 0.8, c) * (0.55 + 0.45 * Math.sin(z * 40));   // the laces
    return [x + Math.sign(x) * d, yy + lc, z]; }); }
  function scSole() { return grid(20, 14, function (u, v) { var z = -0.5 + v, a = u * TAU, w = shoeW(z) * 1.04 + 0.01, s = Math.sin(a), c = Math.cos(a);
    if (v === 0) return [0, 0, -0.5]; if (v === 1) return [0, 0, 0.51]; return [w * sp(s, 4), 0.5 * sp(c, 5), z * 1.02]; }); }

  // =============================================================================================================================
  // (the visors of the bot - visor(0, 1.78, 0.1, 0.74, 0.5, 0.62) on a head at 1.8 scaled 0.84, 0.7, 0.78 - and of the mech - visor(0, 2.15,
  //  0.08, 0.5, 0.26, 0.46) on a head at 2.16 scaled 0.56, 0.5, 0.54 - in their helmets' frames, and the windows cut for them)
  var BOTV = [-0.02 / 0.7, 0.1 / 0.78, 0.37 / 0.84, 0.25 / 0.7, 0.31 / 0.78, 0.4, 0.27], MECHV = [-0.01 / 0.5, 0.08 / 0.54, 0.25 / 0.56, 0.13 / 0.5, 0.23 / 0.54, 0.4, 0.2];
  // THE WARDROBE MIRROR (v480) - a cheval glass on a turned walnut stand, in the foyer: an oval glass in a moulded frame, swung between
  //  two posts on splayed feet; a thin light round the glass (Byte City's mirrors are smart ones). In the mirror's frame: x across,
  //  y up, z out of the glass; the glass and frame about the pivots (MIR.PY up), the posts and feet from the floor.
  var MIR = { PY: 1.04, GA: 0.29, GB: 0.7, N: 2.3, PX: 0.43 };
  function ovalPt(a, k) { return [MIR.GA * k * sp(Math.sin(a), MIR.N), MIR.GB * k * sp(Math.cos(a), MIR.N)]; }
  function ovalOut(a) { var e = 0.002, p0 = ovalPt(a - e, 1), p1 = ovalPt(a + e, 1), tx = p1[0] - p0[0], ty = p1[1] - p0[1], l = Math.hypot(tx, ty) || 1; return [-ty / l, tx / l]; }
  function mirGlass(z, k, out) { return grid(56, 3, function (u, v) { var p = ovalPt(u * TAU, k * Math.sqrt(v)); return [p[0], p[1], z]; }, { out: out }); }
  // the frame's moulding, round the glass: a lip over the glass's edge, a rounded crown, a bead at its outer edge, a flat back
  var MOULD = [[-0.012, 0.004], [-0.006, 0.016], [0.012, 0.03], [0.03, 0.03], [0.044, 0.02], [0.054, 0.022], [0.062, 0.008], [0.06, -0.012], [0.05, -0.022], [0.0, -0.022], [-0.012, -0.006], [-0.012, 0.004]];
  function mirFrame() { return grid(112, MOULD.length - 1, function (u, v) {
    var a = u * TAU, b = ovalPt(a, 1), o = ovalOut(a), j = Math.round(v * (MOULD.length - 1)), q = MOULD[j];
    return [b[0] + o[0] * q[0], b[1] + o[1] * q[0], q[1]]; }); }
  function mirLed() { return grid(112, 1, function (u, v) { var a = u * TAU, b = ovalPt(a, 1), o = ovalOut(a), w = -0.012 + 0.006 * v; return [b[0] + o[0] * w, b[1] + o[1] * w, 0.0075]; }, { out: [0, 0, 1] }); }
  // a turned post: a square foot block, the column with its beads and collars, a collar at the pivot, a ball finial
  function mirPost() { return tube(1.39, 0.0, 18, 60, function (y) {
    var r = 0.02, n = 2;
    if (y < 0.13) { r = 0.034; n = 4.5; } else if (y < 0.16) r = 0.034 - (y - 0.13) / 0.03 * 0.01;
    r += 0.008 * bump(y - 0.2, 0.012) + 0.006 * bump(y - 0.55, 0.01) + 0.006 * bump(y - 0.86, 0.01) + 0.012 * bump(y - MIR.PY, 0.03) - 0.004 * bump(y - 1.2, 0.02);
    if (y > 1.27) { var t = (y - 1.33) / 0.06; r = y > 1.33 ? 0.036 * Math.sqrt(Math.max(0, 1 - t * t)) : Math.max(r, 0.036 * Math.sqrt(Math.max(0, 1 - Math.pow((1.33 - y) / 0.06, 2)))); }
    return { rx: r, rz: r, n: n }; }, null, true); }
  // a foot: a shaped bracket along the floor, highest under the post, its toes turned up a little
  function mirFoot() { return grid(16, 30, function (u, v) {
    var z = -0.22 + 0.52 * v, a = u * TAU, h = 0.022 + 0.05 * bump(z, 0.12) + 0.01 * bump(z - 0.28, 0.03) + 0.008 * bump(z + 0.2, 0.03), w = 0.022 - 0.004 * Math.abs(z) / 0.3;
    if (v === 0 || v === 1) return [0, h / 2, z]; return [w * sp(Math.sin(a), 3.5), h / 2 + h / 2 * sp(Math.cos(a), 3.5), z]; }); }

  // =============================================================================================================================
  // THE WEAPONS (v481) - each modelled in its own frame: z along the barrel or the blade, y up, x across; sizes in metres for the hand
  //  of a robot about 1.5 m tall (js/combat.js draws them a little larger than life, so they read at a distance). Lofted along z (or
  //  along a slanted axis, for the grips) through rounded sections, each part its own mesh so it can take its own colour and finish.
  function loftZ(z0, z1, nu, nv, sec) { return grid(nu, nv, function (u, v) { var z = z0 + (z1 - z0) * v, S = sec(v, z), a = u * TAU;
    if (v === 0 || v === 1) return [S.x || 0, S.y || 0, z]; return [(S.x || 0) + S.rx * sp(Math.sin(a), S.n || 2), (S.y || 0) + S.ry * sp(Math.cos(a), S.n || 2), z]; }); }
  function loftAx(p0, p1, nu, nv, sec) {   // (along a slanted axis in the y-z plane - a grip)
    var d = [0, p1[1] - p0[1], p1[2] - p0[2]], L = Math.hypot(d[1], d[2]), ay = d[1] / L, az = d[2] / L, n = [0, -az, ay];
    return grid(nu, nv, function (u, v) { var S = sec(v), a = u * TAU, c = [0, p0[1] + d[1] * v, p0[2] + d[2] * v]; if (v === 0 || v === 1) return c;
      var x = S.rx * sp(Math.sin(a), S.n || 2), w = S.rz * sp(Math.cos(a), S.n || 2); return [x, c[1] + n[1] * w, c[2] + n[2] * w]; }); }
  function lathe(z0, z1, nu, nv, rf, y) { return loftZ(z0, z1, nu, nv, function (v, z) { var r = rf(v, z); return { y: y || 0, rx: r, ry: r }; }); }
  var WPN = {
    // Packet Blaster: a compact energy pistol - a slide over a frame, a shrouded barrel, a raked grip
    wpBlasterBody: loftZ(-0.06, 0.2, 20, 14, function (v, z) { return { y: 0.03 + 0.004 * ss(0.0, 0.3, v), rx: 0.023 - 0.003 * ss(0.7, 1, v), ry: 0.031 - 0.005 * v + 0.003 * bump(v - 0.1, 0.1), n: 3.4 }; }),
    wpBlasterBarrel: lathe(0.16, 0.3, 16, 10, function (v) { return 0.016 + 0.004 * ss(0.7, 0.9, v) - 0.004 * bump(v - 0.4, 0.08); }, 0.024),
    wpBlasterGrip: loftAx([0, 0.012, 0.0], [0, -0.1, -0.034], 14, 10, function (v) { return { rx: 0.017, rz: 0.024 + 0.003 * bump(v - 0.55, 0.2) - 0.004 * v, n: 2.6 }; }),
    // Antivirus Scanner: a chunky white body, a dish that opens forward round a glowing core
    wpScanBody: loftZ(-0.07, 0.19, 22, 14, function (v) { return { y: 0.03, rx: 0.03 - 0.004 * v, ry: 0.036 - 0.006 * v + 0.004 * bump(v - 0.25, 0.12), n: 2.8 }; }),
    wpScanDish: lathe(0.18, 0.31, 24, 10, function (v) { return 0.02 + 0.05 * Math.pow(v, 0.7); }, 0.03),
    wpScanGrip: loftAx([0, 0.0, 0.0], [0, -0.1, -0.03], 14, 10, function (v) { return { rx: 0.018, rz: 0.025 - 0.004 * v, n: 2.6 }; }),
    // Firewall Launcher: a fat tube carried on the shoulder side, its muzzle flared, ribbed, a sight on top, two grips
    wpLaunchTube: lathe(-0.17, 0.37, 24, 20, function (v) { return 0.056 + 0.012 * ss(0.88, 1, v) + 0.006 * ss(0.08, 0, v) + 0.004 * (bump(v - 0.3, 0.02) + bump(v - 0.5, 0.02) + bump(v - 0.7, 0.02)); }, 0.05),
    wpLaunchSight: loftZ(0.0, 0.14, 10, 6, function (v) { return { y: 0.117, rx: 0.012, ry: 0.012, n: 4 }; }),
    wpLaunchGrip: loftAx([0, 0.0, 0.0], [0, -0.1, -0.025], 14, 10, function (v) { return { rx: 0.018, rz: 0.025, n: 2.6 }; }),
    // Encryption Cannon: a long, heavy receiver, a barrel with a muzzle brake, a stock
    wpCanBody: loftZ(-0.24, 0.22, 22, 16, function (v) { return { y: 0.035, rx: 0.038 - 0.006 * ss(0.8, 1, v), ry: 0.046 - 0.01 * ss(0.75, 1, v) + 0.006 * bump(v - 0.3, 0.15), n: 3.2 }; }),
    wpCanBarrel: lathe(0.2, 0.62, 18, 18, function (v) { return 0.024 + 0.008 * ss(0.85, 0.9, v) - 0.004 * bump(v - 0.95, 0.015); }, 0.035),
    wpCanGrip: loftAx([0, 0.0, 0.0], [0, -0.1, -0.03], 14, 10, function (v) { return { rx: 0.018, rz: 0.025, n: 2.6 }; }),
    // Debug Blade: a straight blade with a diamond section and a long point, a swept guard, a wrapped grip, a pommel
    wpBlade: loftZ(0.07, 0.64, 8, 24, function (v) { var w = 0.026 * (1 - ss(0.78, 1.0, v) * 0.98) * (1 + 0.1 * bump(v - 0.15, 0.2)); return { rx: 0.006 * (1 - 0.6 * ss(0.8, 1, v)), ry: w, n: 1.3 }; }),
    wpGuard: loftZ(0.05, 0.085, 16, 4, function (v) { return { rx: 0.02, ry: 0.088, n: 2.4 }; }),
    wpHilt: lathe(-0.09, 0.05, 14, 14, function (v) { return 0.018 + 0.003 * Math.sin(v * 40) * ss(0.15, 0.25, v) * ss(0.95, 0.85, v) + 0.012 * bump(v, 0.08); }, 0),
    // Quarantine Hammer: a shaft with a grip, and a heavy head across it - faces chamfered, a band round its middle
    wpHamShaft: lathe(-0.1, 0.46, 12, 12, function (v) { return 0.018 + 0.004 * ss(0.25, 0, v) + 0.006 * bump(v - 1, 0.04); }, 0),
    wpHamHead: (function () { var m = grid(24, 18, function (u, v) { var y = -0.13 + 0.26 * v, a = u * TAU, r = 0.058 * (1 - 0.18 * ss(0.85, 1, Math.abs(v - 0.5) * 2)) + 0.006 * bump(v - 0.5, 0.06);
        if (v === 0 || v === 1) return [0, y, 0.52]; return [r * sp(Math.sin(a), 4), y, 0.52 + r * sp(Math.cos(a), 4)]; }); return m; })()
  };

  BC.Sculpt = {
    // the weapons' parts (js/combat.js), built the first time they are drawn
    weapons: function (R) { if (!R) return false; if (R.meshCache.wpBlade) return true; Object.keys(WPN).forEach(function (k) { R.prim(k, WPN[k]); }); return true; },
    // the Wardrobe Mirror's parts (js/play.js draws them, and what is in front of it in its glass)
    mirror: function (R) { if (!R || R.meshCache.scMirGlass) return MIR;
      var M = { scMirGlass: mirGlass(0.006, 1.0, [0, 0, 1]), scMirBack: mirGlass(-0.02, 1.06, [0, 0, -1]), scMirFrame: mirFrame(), scMirLed: mirLed(), scMirPost: mirPost(), scMirFoot: mirFoot() };
      Object.keys(M).forEach(function (k) { R.prim(k, M[k]); }); return MIR; },
    MIR: MIR,
    // the shapes, by name - each built the first time the renderer is set up (game/js/char.js's init)
    build: function (R) { if (!R) return; if (R.meshCache.scTorso) { BC.Sculpt.ok = true; return; }
      // (the uniform's parts are made in the rig's own heights, then moved into the torso's frame - its centre, 1.1 m up and 1 cm back -
      //  so that they are drawn, breathe and squash with it)
      function tf(m) { return { p: m.p.map(function (q) { return [q[0], q[1] - 1.1, q[2] + 0.01]; }), n: m.n }; }
      var M = {
        scTorso: scTorso(56, 40), scTorsoL: scTorso(24, 16), scChestPlate: scChestPlate(), scPauldron: scPauldron(), scShoulderU: scShoulderU(), scBicep: scBicep(), scForearm: scForearm(0.28),
        scThighShell: scThighShell(), scShin: scShin(0.29), scHelm: scHelm(48, 40, BOTV), scHelmL: scHelm(20, 14, BOTV), scHelmM: scHelm(48, 40, MECHV), scHelmML: scHelm(20, 14, MECHV), scVisor: scVisor(),
        scJacket: tf(scJacket(64, 40)), scJacketL: tf(scJacket(24, 14)), scShirtV: tf(scShirtV()), scTie: tf(scTie()), scLapelR: tf(lapel(1)), scLapelL: tf(lapel(-1)), scPipeR: tf(pipe(1)), scPipeL: tf(pipe(-1)), scHemPipe: tf(hemPipe()),
        scSleeveU: scSleeveU(), scSleeveL: scSleeveL(0.28), scTrouserU: scTrouserU(), scTrouserL: scTrouserL(0.29), scSkirt: scSkirt(),
        scPalm: scPalm(), scFingerP: finger(false), scFingerD: finger(true), scBoot: scBoot(), scSole: scSole(),
        // (and plainer ones for the robots further off - all but the nearest few)
        scSleeveUL: scSleeveU(10, 6), scSleeveLL: scSleeveL(0.28, 10, 5), scTrouserUL: scTrouserU(10, 6), scTrouserLL: scTrouserL(0.29, 10, 6), scForearmL: scForearm(0.28, 10, 6), scShinL: scShin(0.29, 10, 6), scBicepL: scBicep(10, 5), scThighShellL: scThighShell(10, 5),
        scSkirtL: scSkirt(32, 3), scBootL: scBoot(12, 10), scVisorL: scVisor(16, 8), scShirtVL: tf(scShirtV(6, 8)) };
      // (each with the volume of its box, so that a crowd's far robots - drawn as their ten biggest parts - keep their heads and legs and
      //  not the lapels and piping, which are drawn at no scale of their own)
      Object.keys(M).forEach(function (k) { var m = M[k], lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; m.p.forEach(function (q) { for (var i = 0; i < 3; i++) { if (q[i] < lo[i]) lo[i] = q[i]; if (q[i] > hi[i]) hi[i] = q[i]; } });
        var r = R.prim(k, m) || R.meshCache[k]; if (r) r.vol = Math.max(1e-4, (hi[0] - lo[0]) * (hi[1] - lo[1]) * (hi[2] - lo[2])); }); BC.Sculpt.ok = true; },
    // where the jacket's front is (the crest, the buttons, the pocket flaps, the tie's stripes): z at (x, y) in the torso's frame
    jz: function (x, y) { return jFrontZ(x, y + 1.1) + 0.01; }, gap: function (y) { return vW(y + 1.1); }, BTN: BTN - 1.1,
    // where the torso's front is, in its own frame (unscaled)
    tz: torsoFrontZ, ok: false,
    // the plainer shape drawn for each, further off
    low: { scTorso: 'scTorsoL', scHelm: 'scHelmL', scHelmM: 'scHelmML', scJacket: 'scJacketL', scSleeveU: 'scSleeveUL', scSleeveL: 'scSleeveLL', scTrouserU: 'scTrouserUL', scTrouserL: 'scTrouserLL',
      scForearm: 'scForearmL', scShin: 'scShinL', scBicep: 'scBicepL', scThighShell: 'scThighShellL', scSkirt: 'scSkirtL', scBoot: 'scBootL', scVisor: 'scVisorL', scShirtV: 'scShirtVL' },
    // a crowd's far robots: the parts that make their shape, the rest left off
    keep: { scJacketL: 1, scShirtVL: 1, scTorsoL: 1, scHelmL: 1, scHelmML: 1, scVisorL: 1, scTrouserUL: 1, scTrouserLL: 1, scBootL: 1, scSleeveUL: 1, scSleeveLL: 1, scForearmL: 1, scShinL: 1, scSkirtL: 1, scChestPlate: 1, scBicepL: 1, scThighShellL: 1 }
  };
})(window.BC = window.BC || {});
