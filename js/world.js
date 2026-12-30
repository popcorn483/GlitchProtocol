/* The school, built from BC.SCHOOL (tools/replica/extract.py): every wall, pane of glazing, floor, roof and stair exactly
   where the architects' plans put them. Metres; y is height above the new build's Level 00 (+71.20 m AOD). */
(function (BC) {
  'use strict';
  var M4 = BC.M4, P = BC.P, MT = BC.MAT, hex = BC.hex;

  // ---------- colliders: oriented boxes in a spatial hash ----------
  var COLSRC = /colsrc/.test(location.search);   /*COLSRC*/
  // (v215: the 4 m squares keyed by number in a Map - a string built for every look-up was a measurable share of the build and of
  //  every frame's collisions)
  function Cols() { this.list = []; this.grid = new Map(); this.S = 4; }
  Cols.key = function (gx, gz) { return (gx + 32768) * 65536 + gz + 32768; };
  Cols.prototype.add = function (cx, cz, hw, hd, ang, y0, y1, kind) {
    var ca = Math.cos(ang), sa = Math.sin(ang), ex = Math.abs(hw * ca) + Math.abs(hd * sa), ez = Math.abs(hw * sa) + Math.abs(hd * ca);
    var c = { cx: cx, cz: cz, hw: hw, hd: hd, ca: ca, sa: sa, y0: y0, y1: y1, kind: kind || 0 };
    if (COLSRC) { var st = (new Error().stack || '').split('\n'); c.src = (st[2] || '').replace(/^.*\/js\//, '').replace(/\)$/, '') + ' < ' + (st[3] || '').replace(/^.*\/js\//, '').replace(/\)$/, ''); }   /*COLSRC*/
    this.list.push(c);
    for (var gx = Math.floor((cx - ex) / this.S); gx <= Math.floor((cx + ex) / this.S); gx++)
      for (var gz = Math.floor((cz - ez) / this.S); gz <= Math.floor((cz + ez) / this.S); gz++) {
        var k = (gx + 32768) * 65536 + gz + 32768, gl = this.grid.get(k); if (!gl) this.grid.set(k, gl = []); gl.push(c);
      }
    return c;
  };
  Cols.prototype.rebuild = function () { var g = this.grid; g.forEach(function (L, k) { g.set(k, L.filter(function (c) { return !c.dead; })); }); };
  var NONE = [];
  Cols.prototype.near = function (x, z) { return this.grid.get((Math.floor(x / this.S) + 32768) * 65536 + Math.floor(z / this.S) + 32768) || NONE; };
  // the box's local coordinates of a world point (box frame: x along hw, z along hd)
  Cols.prototype.local = function (c, x, z) { var dx = x - c.cx, dz = z - c.cz; return [dx * c.ca - dz * c.sa, dx * c.sa + dz * c.ca]; };

  // ---------- the grounds: surfaces from the architects' site plan; ground levels from the topographic survey spot levels on the
  // civil engineers' drainage layout (OCSC, 1:500), made up to the levels on the plans round the buildings: Level 00 +71.20 round
  // the new build, the courtyard/cloister +73.00, Portora House ground floor +74.96; the lough ~45.5 m. Beyond the survey, Portora
  // Hill falls away to the lough as a smooth drumlin (approximate) ----------
  var GR = BC.GROUNDS, CLS = (function () { var b = atob(GR.cls), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; })();
  var WD = (function () { var b = atob(GR.water.d), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; })();
  var LOUGH = -26.65;   // the lough ~45.5 m AOD; y = metres above the new build's Level 00 (+72.15)
  function b64(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  var SV = GR.hgt ? { g: GR.hgt, h: new Int16Array(b64(GR.hgt.d).buffer), c: b64(GR.hgt.c), p: b64(GR.hgt.p) } : null;
  // the survey at (x, z): [height above Level 00, confidence 0..1, new-build pad weight 0..1], bilinear over the 2 m grid
  function survey(x, z) {
    if (!SV) return null; var g = SV.g, fx = (x - g.x0) / g.step, fz = (z - g.z0) / g.step, i = Math.floor(fx), j = Math.floor(fz);
    if (i < 0 || j < 0 || i >= g.w - 1 || j >= g.h - 1) return null;
    var tx = fx - i, tz = fz - j, w = [(1 - tx) * (1 - tz), tx * (1 - tz), (1 - tx) * tz, tx * tz], k = [j * g.w + i, j * g.w + i + 1, (j + 1) * g.w + i, (j + 1) * g.w + i + 1], r = [0, 0, 0];
    for (var q = 0; q < 4; q++) { r[0] += w[q] * SV.h[k[q]] / 100; r[1] += w[q] * SV.c[k[q]] / 255; r[2] += w[q] * SV.p[k[q]] / 255; }
    var de = Math.min(fx, fz, g.w - 1 - fx, g.h - 1 - fz) * g.step, fe = smooth(0, 30, de); r[1] *= fe; r[2] *= fe;   // (faded out over the grid's last 30 m: no cliff where it ends)
    r[0] -= 0.95; return r;   // (the grid is stored above +71.20)
  }
  // the school grounds at 0.5 m from the landscape proposals (data/fine.js), the site plan's 1 m classes beyond
  var FN = BC.FINE, FC = null, F2O = [0, 1, 2, 3, 6, 8, 7, 9, 10, 3];   // (9: tarmac laid where the plan has paving - v372, below)
  if (FN) { var rb = atob(FN.rle); FC = new Uint8Array(FN.w * FN.h); for (var ri = 0, rp = 0; ri < rb.length; ri += 2) { var rv = rb.charCodeAt(ri), rn = rb.charCodeAt(ri + 1); FC.fill(rv, rp, rp + rn); rp += rn; } }
  // (v190) the boat club's yard as the aerial photograph has it: paved within its outline (js/estate.js BOAT_YARD_POLY), and the plan's
  //  paving and bed round its own outline - drawn up to 7 m east of where the buildings stand - given back to the grass and the woods
  if (FC && BC.BOAT_YARD_POLY) (function () { var P = BC.BOAT_YARD_POLY;
    for (var j = Math.max(0, Math.floor((15 - FN.z0) / FN.res)); j < Math.min(FN.h, Math.ceil((100 - FN.z0) / FN.res)); j++) for (var i = Math.max(0, Math.floor((126.5 - FN.x0) / FN.res)); i < Math.min(FN.w, Math.ceil((160 - FN.x0) / FN.res)); i++) {
      var x = FN.x0 + (i + 0.5) * FN.res, z = FN.z0 + (j + 0.5) * FN.res, k = j * FN.w + i, ins = false;
      for (var q = 0, r = P.length - 1; q < P.length; r = q++) if ((P[q][1] > z) !== (P[r][1] > z) && x < (P[r][0] - P[q][0]) * (z - P[q][1]) / (P[r][1] - P[q][1]) + P[q][0]) ins = !ins;
      if (ins) FC[k] = 4; else if (FC[k] === 4 || FC[k] === 2) FC[k] = 0; } })();
  // (v281) the Portora Gates' apron (js/estate.js SITES.gates): the drive's surface laid from the gate screen out to Lough Shore Road over
  //  the screen's whole width, both pairs of columns and the pedestrian gates - the plan's raster had grass there, the drive stopping
  //  short of the road in a wedge
  if (FC) (function () { var gx = -23.785, gz = 204.85, ga = 0.2975, c = Math.cos(ga), sn = Math.sin(ga);
    for (var j = Math.floor((gz - 20 - FN.z0) / FN.res); j < Math.ceil((gz + 20 - FN.z0) / FN.res); j++) for (var i = Math.floor((gx - 20 - FN.x0) / FN.res); i < Math.ceil((gx + 20 - FN.x0) / FN.res); i++) {
      if (i < 0 || j < 0 || i >= FN.w || j >= FN.h) continue; var x = FN.x0 + (i + 0.5) * FN.res, z = FN.z0 + (j + 0.5) * FN.res, dx = x - gx, dz = z - gz, lx = dx * c - dz * sn, lz = dx * sn + dz * c;
      if (lx > -6.6 && lx < 6.6 && lz > -1.0 && lz < 13.5 + Math.abs(lx) * 0.35) { var k = j * FN.w + i; if (FC[k] !== 255) FC[k] = 3; } } })();
  function fineAt(x, z) { if (!FC) return -1; var i = Math.floor((x - FN.x0) / FN.res), j = Math.floor((z - FN.z0) / FN.res); if (i < 0 || j < 0 || i >= FN.w || j >= FN.h) return -1; var v = FC[j * FN.w + i]; return v === 255 ? -1 : v; }   // (255: beyond the works)
  // (the estate's pitches and the castle's ground are grass whatever the plan's raster says: its line-work read as hard surface)
  var EG = (BC.ESTATE_GRASS || []).map(function (P) { var b = [1e9, 1e9, -1e9, -1e9]; P.forEach(function (p) { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); }); return { P: P, b: b }; });
  function inEG(x, z) { for (var k = 0; k < EG.length; k++) { var g = EG[k], b = g.b, P = g.P, ins = false; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue;
      for (var i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) ins = !ins;
      if (ins) return true; } return false; }
  // (Castle Lane and the playing fields, re-traced from the aerial photograph: grass but for the roads and what the estate builds)
  var LTR0 = BC.LANE_TREES && BC.LANE_TREES.region;
  function inPolyR(x, z, P) { if (!P) return false; var ins = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) ins = !ins; return ins; }
  function polylineDist(x, z, L) { var best = 1e9; for (var i = 0; i < L.length - 1; i++) { var a = L[i], b = L[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)); best = Math.min(best, Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u)); } return best; }
  function inRiverWoods(x, z) { return inPolyR(x, z, BC.RIVER_TREES && BC.RIVER_TREES.region); }
  function inLane(x, z) { if (!LTR0) return false; var P = LTR0, ins = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) ins = !ins; return ins; }
  function clsAt(x, z) { if (EG.length && inEG(x, z)) return 0;
 var raw = rawCls(x, z); if (z < -330 && inLane(x, z)) return raw === 3 ? 3 : 0; return raw; }   // (v295: the woods by the lane are grass - but a road the plan carries on into them stays a road: it stopped in a point at their edge)
  function rawCls(x, z) { var f = fineAt(x, z); if (f >= 0) return F2O[f]; var i = Math.floor(x - GR.x0), j = Math.floor(z - GR.z0); if (i < 0 || j < 0 || i >= GR.w || j >= GR.h) return 0; return CLS[j * GR.w + i]; }
  function onLaneRoad(x, z) { for (var dx = -1.5; dx <= 1.5; dx += 1.5) for (var dz = -1.5; dz <= 1.5; dz += 1.5) if (z < -330 && inLane(x + dx, z + dz) && rawCls(x + dx, z + dz) === 3) return true; return false; }
  BC.clsAt = function (x, z) { return clsAt(x, z); };   // (v270: the site plan's surface here - js/estate.js joins steps to the paving)
  BC.waterDist = function (x, z) { return waterDist(x, z); };   // (v411: how far to the lough or the river - js/ambience.js)
  function waterDist(x, z) {
    // (the river under Portora's sluice deck: the aerial's concrete deck had been read as a bar of land right across the Erne)
    if (x > 84 && x < 143 && z > -609 && z < -585) return -4;
    //  (the boat club's pontoon floats in the river along the quay: the aerial's grey pontoon had been read as land - js/estate.js YARD)
    if (x > 145 && x < 170 && z > 24 && z < 100) { var YD = BC.BOAT_YARD || { x: 146, z: 58, a: -0.1 }, yc = Math.cos(YD.a), ys = Math.sin(YD.a), ydx = x - YD.x, ydz = z - YD.z, ylx = ydx * yc - ydz * ys, ylz = ydx * ys + ydz * yc;
      if (ylx > 8.1 && ylx < 14 && ylz > -29 && ylz < 38) return -0.4 - (ylx - 8.1); }
    //  (and the lock beside it: the chamber between the lock's river wall and the castle bank - js/estate.js)
    if (z > -621.6 && z < -573.4) { var wxL = 77.7 + (z + 621.1) * 0.1486; if (x > wxL - 7.7 && x < wxL + 4.5) return -4; }   // (and the river just outside the wall: the aerial's bright wall and its shadow had been read as land)
    var w = GR.water, fx = (x + w.ext) / w.cell - 0.5, fz = (z + w.ext) / w.cell - 0.5, n = w.n, i = Math.floor(fx), j = Math.floor(fz);
    if (fx < -40 || fz < -40 || fx > n + 40 || fz > n + 40) return 200;
    i = Math.max(0, Math.min(n - 2, i)); j = Math.max(0, Math.min(n - 2, j));
    var tx = Math.max(0, Math.min(1, fx - i)), tz = Math.max(0, Math.min(1, fz - j)), v = function (a, b) { return (WD[b * n + a] - 128) * 2; };
    return (v(i, j) * (1 - tx) + v(i + 1, j) * tx) * (1 - tz) + (v(i, j + 1) * (1 - tx) + v(i + 1, j + 1) * tx) * tz;
  }
  function smooth(e0, e1, x) { var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
  // (v468) Portora House's sash windows at the heights the architects' south elevation draws them (sheet 1450, elevation A, at
  //  1:200: ground +74.00 at the porch steps) - [foot of the glass, head of the glass], absolute, by storey and by part of the front:
  //  the centre block, the end pavilions (each its own), the round-headed windows of the bays over the porticoes. Elsewhere (the
  //  wings behind) the old rule: 0.85 m up, to 0.75 m under the ceiling
  function phWin(Ly, Lh, x, z) {
    var pavW = x < -27.69, pavE = x > 10.51, cen = x > -20.83 && x < 4.27, rec = !cen && !pavW && !pavE && z < -8.9 && z > -9.8;
    if (Ly < 0.1) return [Ly + 0.85, 2.35];                                                 // the basement, onto the area
    if (Ly < 5) return pavW ? [3.69, 6.32] : pavE ? [3.66, 6.35] : [3.66, 6.37];         // the ground floor
    if (Ly < 9) { if (cen && z > -20.4) return [8.08, 10.45]; if (pavW) return [9.15, 11.48]; if (pavE) return [8.72, 11.01];
      if (rec) return [8.64, 11.68];                                                        // (to the crown of the arch)
      return [Ly + 0.85, Math.max(Ly + 2.4, Ly + Lh - 0.75)]; }
    return [11.53, 12.62];                                                                  // the top storey's short sashes
  }
  BC.phWin = phWin;
  // (v469) Steele Hall's windows at the heights its drawings give them (elevation B on the west, section D-D on the east; the floor
  //  inside is left at Level 00): round-headed, [foot of the glass, crown of the arch]. And its tall upstairs windows, which the upper
  //  sheet leaves out (it draws the walls whole), where those drawings put them: [x0, x1 through the wall, z centre, width]
  function shWin(Ly) { return Ly < 1 ? [0.15, 2.15] : [4.6, 7.25]; }
  var SH_UPWIN = [[-60.5, -59.58, -33.55, 1.3], [-60.5, -59.58, -30.6, 1.3], [-60.5, -59.58, -28.35, 1.3], [-60.5, -59.58, -22.1, 1.3], [-60.5, -59.58, -19.25, 1.3],
    [-60.5, -59.58, -10.95, 1.3], [-67.0, -66.64, -14.85, 1.3], [-50.95, -50.03, -11.95, 1.3], [-50.95, -50.03, -13.99, 1.3], [-50.95, -50.03, -19.78, 1.3], [-50.95, -50.03, -21.81, 1.3]];
  BC.SH_UPWIN = SH_UPWIN;   // (js/steele.js breaks the hall's plaster at them)
  function shUpWin(x, z, m) { m = m || 0; return SH_UPWIN.some(function (q) { return x > q[0] - 0.3 - m && x < q[1] + 0.3 + m && Math.abs(z - q[2]) < q[3] / 2 + m; }); }
  // the school plateau (from the site plan's developed area): Level 00 round the new build, rising to the ground floor of Portora
  // House in front of it
  // (its north-west edge from the turning circle to the sports platform's corner: beyond it the street runs down the hill and the
  //  ground falls away to Castle Lane and the Lough Shore Road, as the spot heights there say - not a level shelf over the lane)
  var PLAT = [[-70, -160], [-35, -200], [0, -292], [100, -292], [102, -120], [78, -20], [40, 42], [-60, 62], [-126, 22], [-104, -138]];
  function polyDist(x, z, P) {   // signed: - inside
    var inside = false, d2 = 1e18;   // (v215: the nearest edge by its squared distance - one square root at the end, not one per edge)
    for (var i = 0, j = P.length - 1; i < P.length; j = i++) {
      var a = P[i], b = P[j], ax = a[0], az = a[1];
      if ((az > z) !== (b[1] > z) && x < (b[0] - ax) * (z - az) / (b[1] - az) + ax) inside = !inside;
      var ex = b[0] - ax, ez = b[1] - az, t = ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez); t = t < 0 ? 0 : t > 1 ? 1 : t;
      var qx = x - ax - t * ex, qz = z - az - t * ez, q2 = qx * qx + qz * qz; if (q2 < d2) d2 = q2;
    }
    var d = Math.sqrt(d2); return inside ? -d : d;
  }
  // (a level - a pad, a road - eased into the ground beside it: within its own blend, and never steeper than BANK_S, so a big
  //  difference in level makes a long grassed bank, not a cliff; the bank's toe rounded off)
  var BANK_S = 0.45;
  function bank(h, hp, e, b, S) {   // (S: a steeper bank where one is wanted - the step down to the end pitch)
    if (e <= 0) return hp; var d = h - hp, ad = Math.abs(d); if (ad < 1e-4) return h;
    var old = ad * smooth(0, b, e), lim = (S || BANK_S) * e, k = 2.0, q = Math.max(k - Math.abs(ad - lim), 0) / k, sl = Math.min(ad, lim) - q * q * k / 4;
    var dev = Math.max(0, Math.min(old, sl)); return hp + (d < 0 ? -dev : dev);
  }
  function hash(i, j) { var s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }
  function vnoise(x, z) { var i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j; fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
    var a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), e = hash(i + 1, j + 1); return (a + (b - a) * fx + (c - a) * fz + (a - b - c + e) * fx * fz) * 2 - 1; }
  // level pads written on the plans: [poly, y, blend metres]. The new courtyard/cloister west of Portora House at +73.00 ('New
  // Architecturally Integrated Stair to new Courtyard/Cloister Level 73.00m', Level 01 drawing)
  // ---- the sports area north of the school (Overall Landscape Proposals): the 3G hockey / football pitch inside its fence, the
  //      multi-use games area below it and two tennis courts beside that, all on one level platform at Level 00 ----
  var SP_TL = [49, -306], SP_U = [0.9597, 0.2813], SP_V = [-0.2813, 0.9597], SP_W = 60.4, SP_L = 104, SP_ML = 43;   // (pitch: 60.4 x 104 m; the MUGA 43 m on below it)
  function spP(s, t) { return [SP_TL[0] + SP_U[0] * s + SP_V[0] * t, SP_TL[1] + SP_U[1] * s + SP_V[1] * t]; }
  var SP_COURTS = [[73.7, 102.7], [73.7, 130.3]];   // (the two tennis courts' centres beside the MUGA, in the pitch's frame [s across, t down])
  var SP_PAD = [spP(-3, -3), spP(SP_W + 26, -3), spP(SP_W + 26, SP_L + SP_ML + 3), spP(-3, SP_L + SP_ML + 3)];
  var FLAT = [[SP_PAD, 0, 10],[[[-41.44, -6.3], [-30.5, -6.3], [-30.5, 0.5], [-41.44, 0.5]], 2.0, 6, 'final'],   // (v263: the court's top landing - the paths' grading came after it and left a 60 cm step at its north edge; now graded last, out over 6 m)
              // the turning circle and drop-off at the street's south end, level with the street and the B1 plaza beside it
              [(function () { var P = []; for (var i = 0; i < 32; i++) { var t = i / 32 * Math.PI * 2; P.push([-54.61 + 24 * Math.cos(t), -156.84 + 24 * Math.sin(t)]); } return P; })(), -4.2, 14],
              [[[-70, -172], [-38, -172], [-38, -138], [-70, -138]], -4.2, 14],
              // the ground along the sports block's west and north sides at Level B1 (+68.00): its lower storey opens onto it (B1 sheet)
              //  (v260: level with that storey's floor - 5 cm below it, every apron and doorway onto it had a lip)
              [[[-98, -45.6], [-77.5, -45.6], [-77.5, -113.5], [-84.2, -113.5], [-84.2, -128.5], [-76.3, -128.5], [-76.3, -125.5], [-73.3, -125.5], [-73.3, -128.5], [-59.8, -128.5], [-59.8, -125.5], [-56.8, -125.5], [-56.8, -128.5], [-40, -128.5], [-40, -142], [-98, -142]], -4.15, 8]   // (right up to the sports hall's west wall - its doors and the bin store open onto it - the changing rooms' north wall, and into the two open entrance recesses in it)   // the street in front of the entrance pavilion (+74.15)
              ,
              // the Main Car Park east of Portora House, dead level (its own outline off the landscape drawing, at the ground's middle
              //  height across it - it had followed the hillside's 4 m cross-fall, and the parked cars rocked into the tarmac), the ground
              //  built up round its low east side and falling away over 10 m
              //  (v467: at y 0.4 - the drainage layout's proposed cover levels in it, +72.34 and +72.70 - not -1.7; and kept off the front drive)
              [[[67.25, -79.25], [57.75, -81.25], [51.25, -76.25], [30.25, -10.25], [30.25, -0.25], [49.75, -0.25], [54.75, -15.75], [60.25, -16.75], [75.75, -65.25], [71.25, -74.75]], 0.4, 14]
].concat(BC.ESTATE_PADS || []);   // (and the estate's level pads, js/estate.js; Portora House's basement area has its own floor)
  // (each pad's reach - its outline grown by its blend distance - as a box: points beyond it are not measured against the pad)
  FLAT.forEach(function (f) { var xs = f[0].map(function (p) { return p[0]; }), zs = f[0].map(function (p) { return p[1]; });
    var mg = Math.max(f[2], 50); f.box = [Math.min.apply(null, xs) - mg, Math.min.apply(null, zs) - mg, Math.max.apply(null, xs) + mg, Math.max.apply(null, zs) + mg]; });
  // the visitors' entrance court between Steele Hall and Portora House (data/court.js) is built up from made ground below its
  // lowest landing; applied last, over the survey
  var COURTPAD = BC.COURT && BC.COURT.flat ? [BC.COURT.flat] : null;
  // the courtyard (Level 00 drawing): the lower courtyard (Level 00) inside the curved bank, the bank rising to the upper courtyard
  // (+73.00, the half level); tiered seating along the north-west block (built as steps, see build)
  // (the B1 sheet: the lower courtyard runs on under the wings - the UNDERCROFT WALKWAY under the Level 00 labs and Fitness Room,
  //  between their columns, to the gym block's wall, the Circulation LB1_031's doors and the lightwell beside it; north to the
  //  wing's B1 rooms under Level 00's overhang; east under the deck by the WC block to Circulation LB1_012's doors at the foot of
  //  Staircore 6. South, the foot of the steps and the rock garden's curved wall, as on the Level 00 sheet)
  //  (and north along the walkway to Staircore 4's door, open to the pupils' entrance plaza beyond its columns - B1 sheet)
  var CY_LOW = [[-55.36, -127.34], [-46.09, -155.87], [-28.49, -150.15], [-30.81, -143.02], [-22.25, -140.24], [-26.67, -126.64], [6.14, -116.15], [11.3, -114.5], [11.6, -114.5], [11.6, -115.85], [16.1, -115.85], [16.1, -107.5], [4.1, -107.45], [4.1, -104], [3, -104], [2.8, -100], [1.5, -95.5], [-1, -92.5], [-4, -90.8], [-8, -90.1], [-14, -90.2], [-19.89, -92.48],
    [-31.31, -96.4], [-30.8, -98.7], [-36.4, -100.7], [-38.6, -92.7], [-42.2, -92.6], [-42.2, -112.5]];
  var CY_LO = -4.15, CY_UP = 0, NB1A = -0.3141592653589793;
  // the outer edge of the terraces and rock garden (Level 00 sheet: the second curve round the lower courtyard), closed round it
  var CY_OUT = [[-31.31, -96.4], [-34.4, -86.99], [-22.89, -83.25], [-20, -82.2], [-15, -81.1], [-10, -80.4], [-5, -80.1], [0, -80.2], [2.5, -80.8], [4.1, -83.6], [4.6, -88], [4.6, -104], [3, -104], [-19.89, -92.48]];
  // (the steps, Level 00 sheet, in the wing's own frame: between the circulation core (west) and the rock garden's cheek wall,
  //  from the foot by the Chemistry Classroom's south wall up to the upper courtyard)
  var ST_X0 = -59.2, ST_XB = -50.2, ST_XS = -48.1, ST_X1 = -47.6, ST_Z0 = -81.9, ST_Z1 = -72.1;
  // (v238) the light well between the fitness room, the sports hall and the corridor by the Dining Room - LIGHT WELL on the roof plan
  //  (RF-1403): open to the sky, walled by the sports hall (west), the fitness room's glazing (north), the corridor's glazing (east and
  //  south, with its double doors). World frame, on the walls' centre lines
  var LWELL = [[-42.3, -102.4], [-35.23, -100.11], [-37.5, -93.1], [-42.3, -93.1]];
  function inLWell(x, z, m) { if (!inPoly(x, z, LWELL)) return false; if (!m) return true;
    for (var i = 0; i < 4; i++) { var a = LWELL[i], b = LWELL[(i + 1) % 4], ux = b[0] - a[0], uz = b[1] - a[1], L = Math.hypot(ux, uz); if (Math.abs((x - a[0]) * uz - (z - a[1]) * ux) / L < m) return false; } return true; }
  function nbl(x, z) { var c = Math.cos(NB1A), s = Math.sin(NB1A); return [x * c - z * s, x * s + z * c]; }
  function onCySteps(x, z) { var q = nbl(x, z); return q[0] > ST_X0 - 0.05 && q[0] < ST_X1 && q[1] > ST_Z0 - 0.15 && q[1] < ST_Z1 + 0.1; }   // (on the courtyard steps: the sheets' lines drawn on them are not walls)
  function nbw(x, z) { var c = Math.cos(NB1A), s = Math.sin(NB1A); return [x * c + z * s, -x * s + z * c]; }
  // the upper courtyard's lawns (the walkthrough: two lawns either side of a covered walkway across the courtyard)
  //  (v267: laid out as the landscape proposals draw them - north of the walkway one lawn, its corner by the west wing rounded as on
  //   the Level 00 sheet; south of it two lawns with a hedge along the walkway, two seating areas in buff paving between them and the
  //   east walkway, cut on the slant, and a long triangular planter with a tree along the south side - the rest paved)
  var CY_LAWNS = [[[-27.1, -76.5], [4.2, -76.5], [4.2, -64.75], [-22.1, -64.75], [-24.01, -65.13], [-25.64, -66.21], [-26.72, -67.84], [-27.1, -69.75]],
    [[-7.51, -57.74], [4.2, -57.74], [4.2, -46.73], [-9.93, -50.9]], [[-26.44, -57.26], [-10.97, -57.26], [-13.3, -50.98], [-26.44, -50.98]]];
  var CY_BEDS = [[[-26.5, -59.1], [-10.4, -59.1], [-11.0, -57.3], [-26.5, -57.3]], [[-6.75, -59.5], [4.2, -59.5], [4.2, -57.8], [-7.5, -57.8]],
    [[-5.18, -36.98], [-16.41, -40.21], [-18.14, -35.18], [-5.35, -35.1]]];
  var CY_BUFF = [[[-26.69, -50.58], [-13.3, -50.58], [-15.89, -43.12], [-26.78, -46.26]], [[-10.28, -50.5], [4.2, -46.21], [4.2, -36.75], [-13.22, -42.25]]];
  function cyCls(x, z) { function inAny(L) { return L.some(function (P) { return inPoly(x, z, P); }); }
    return inAny(CY_BEDS) ? 2 : inAny(CY_LAWNS) ? 0 : inAny(CY_BUFF) ? 8 : 4; }
  function inPoly(x, z, P) { var ins = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) ins = !ins; return ins; }   // lower courtyard at Level B1 (+68.00), upper at Level 00 (+72.15)
  // (the courtyards' surfaces, over the landscape raster: the lower courtyard paved, the terraces built, the upper courtyard paved
  //  round its two lawns - its old planting beds and paths gone)
  if (FC) (function () { for (var jz = 0; jz < FN.h; jz++) { var z = FN.z0 + (jz + 0.5) * FN.res; if (z < -160 || z > -36) continue;
    for (var ix = 0; ix < FN.w; ix++) { var x = FN.x0 + (ix + 0.5) * FN.res; if (x < -60 || x > 15.5) continue; var k = jz * FN.w + ix;
      var dl = polyDist(x, z, CY_LOW);
      if (dl <= 0.2) FC[k] = 4;
      else if (x > 7.5 || z < -118) continue;
      else if (polyDist(x, z, CY_OUT) <= 0) FC[k] = nbl(x, z)[0] >= ST_X1 ? 0 : 4;   // (the rock garden's turf; the steps)
      else if (z < -96 && dl < 4) FC[k] = 4;
      else if (z > -96 && (z < -36 || (x > -29.3 && z < -34.4))) FC[k] = cyCls(x, z); } } })();
  // (the path to the visitor entrance kept clear: the round planting bed drawn across it at the sign wall's west end, paved)
  if (FC) for (var vj = 0; vj < FN.h; vj++) { var vz = FN.z0 + (vj + 0.5) * FN.res; if (vz < -4.5 || vz > 2) continue;
    for (var vi = 0; vi < FN.w; vi++) { var vx = FN.x0 + (vi + 0.5) * FN.res; if (vx < -39 || vx > -30) continue; if (FC[vj * FN.w + vi] === 2) FC[vj * FN.w + vi] = 4; } }
  if (FC) for (var sj = 0; sj < FN.h; sj++) { var sz0 = FN.z0 + (sj + 0.5) * FN.res; if (sz0 < -312 || sz0 > -140) continue;
    for (var si = 0; si < FN.w; si++) { var sx0 = FN.x0 + (si + 0.5) * FN.res; if (sx0 < -5 || sx0 > 130) continue; if (polyDist(sx0, sz0, SP_PAD) <= -2.5) FC[sj * FN.w + si] = 5; } }
  // (v237) the turning circle at the pupils' entrance: the landscape drawing's paving ran over the east side of the loop of road round
  //  the island, so the loop was broken off there - within the ring round the island, paving is road
  if (FC) (function () { for (var j = 0; j < FN.h; j++) { var z = FN.z0 + (j + 0.5) * FN.res; if (z < -175 || z > -141) continue;
    for (var i = 0; i < FN.w; i++) { var x = FN.x0 + (i + 0.5) * FN.res; if (x < -69 || x > -39) continue; var k = j * FN.w + i; if (FC[k] !== 4) continue;
      var ox = (x + 54.2) / 13.9, oz = (z + 158) / 15.9, ix = (x + 54.2) / 7.4, iz = (z + 158) / 9.4; if (ox * ox + oz * oz < 1 && ix * ix + iz * iz > 1) FC[k] = 3; } } })();
  // (v372-v373) the front of Portora House, and the approach to the visitor entrance beside it, are tarmac right up to the house and the
  //  entrance's canopy, as the drive is (the plan's buff and grey paving there was
  //  wrong): those cells become class 9 - drawn with the drive's own surface, no kerb where the two meet, but not regraded as a road
  //  is, so the ground at the house's doors and steps stays exactly where it was
  if (FC) (function () { for (var j = 0; j < FN.h; j++) { var z = FN.z0 + (j + 0.5) * FN.res; if (z < -13.5 || z > 5.5) continue;
    for (var i = 0; i < FN.w; i++) { var x = FN.x0 + (i + 0.5) * FN.res; var front = x >= -38 && x <= 31 && !(x > 22.5 && z < -4.5), visit = x >= -45.5 && x < -38 && z >= -9.4, foot = x >= -77 && x < -45.5 && z >= 2 && z <= 5.5;
      if (!front && !visit && !foot) continue; var k = j * FN.w + i; if (FC[k] === 4 || FC[k] === 8) FC[k] = 9; } } })();   // (to the east wing's corner too - not the path up its side;
      //  west, up to the visitor entrance and on under its canopy to the doors - the path beyond to the court left paved; and the footway along the drive past the ERGS sign, to the west car park's corner - v374)
  // (v482) the entrance court is built ground of its own (data/court.js): its paved path up beside Portora House, its planter. The
  //  landscape plan's beds, buff paving and tarmac under it are laid on the survey's ground, which stands up to 40 cm higher than
  //  the court's path - they showed through it as strips of bark mulch and buff slabs. None of the plan's surfaces inside the court
  //  south of the visitor entrance, nor along the path to the house's wall
  if (FC && COURTPAD) (function () { var cp = COURTPAD[0];
    for (var j = 0; j < FN.h; j++) { var z = FN.z0 + (j + 0.5) * FN.res; if (z < -35.5 || z > 0.5) continue;
      for (var i = 0; i < FN.w; i++) { var x = FN.x0 + (i + 0.5) * FN.res; if (x < -51 || x > -35.5) continue;
        if ((z < -9.35 && polyDist(x, z, cp) < -0.05) || (x > -41.44 && x < -36.0 && z > -31.7) || (x >= -36.0 && z > -31.7 && z < -5.8)) FC[j * FN.w + i] = 0; } } })();
  // (v416) the path down the east side of Portora House to the pupils' entrance at the back: one buff paved path, right up against the
  //  wall, from the tarmac at the front to the paving behind the house - it had been tarmac for its first nine metres and buff after,
  //  with a sliver of grass left along the wall; and the tarmac at that corner squared off along the house's front (a notch of grass
  //  had been left in it, between this path and the one by the car park)
  if (FC) (function () { for (var j = 0; j < FN.h; j++) { var z = FN.z0 + (j + 0.5) * FN.res; if (z < -26.6 || z > -2.5) continue;
    for (var i = 0; i < FN.w; i++) { var x = FN.x0 + (i + 0.5) * FN.res; if (x < 19.5 || x >= 25.5) continue; var k = j * FN.w + i;
      if (z < -4.5) { if (x < 22) FC[k] = 8; } else if (FC[k] <= 2) FC[k] = 9; } } })();
  // (v453-v455) with the basement area along the wall sunk (built with the house's front, below), the side of the house is tarmac
  //  from the area's railings right across to the car park - one surface, no grass and no footway between: flat at the front's level
  //  beside the house, carried on from the tarmac at the front, then falling away into the car park (js/world.js phEastH), and down
  //  at the back to the paving behind the house. (The landscape drawing had a strip of lawn and a footway there.)
  if (FC) (function () { for (var j = 0; j < FN.h; j++) { var z = FN.z0 + (j + 0.5) * FN.res; if (z < -28.75 || z > -2.5) continue;   // (the area's wall at x 21.25-21.65)
    for (var i = 0; i < FN.w; i++) { var x = FN.x0 + (i + 0.5) * FN.res; if (x < 21.65) continue; if (x > 40) break; var k = j * FN.w + i, c = FC[k];
      if (c === 3) break; if (c === 0 || c === 2 || c === 4 || c === 8) FC[k] = 9; } } })();   // (eastward to the car park's own tarmac)
  // (the yard south of the WC block, between it and the Maths block: at Level B1 under a deck at Level 00 - the B1 sheet's
  //  Circulation LB1_012 opens onto it at the foot of Staircore 6, the Level 00 sheet's doors 0015/0016 onto the deck above)
  function courtyard(x, z) {
    if (x < -60 || x > 15.5 || z < -160 || z > -33) return null;
    var dl = polyDist(x, z, CY_LOW); if (dl <= 0) return CY_LO;
    if (dl < 1.0 && inFoot(x, z)) return CY_LO;   // (in the thickness of the walls round it the ground stays down too: no bank up to them)
    if (x < -42 || x > 12 || z < -122) return null;
    var c = Math.cos(NB1A), s = Math.sin(NB1A), lx = x * c - z * s, lz = x * s + z * c;
    // two levels, as in the walkthrough: the lower courtyard paved at Level B1, the wide terrace of steps and the raised rock garden
    //  round its south side (built below), the upper courtyard at Level 00 beyond - no grassy bank between them
    var d = polyDist(x, z, CY_LOW); if (d <= 0) return CY_LO;
    if (polyDist(x, z, CY_OUT) <= 1.6) return CY_LO;   // (under the terraces and the rock garden, and the paved strip along their top)
    return CY_UP;   // (the whole upper courtyard, up to Portora House, level at Level 00)
  }
  // ---- the public roads (OpenStreetMap, registered to the site plan: game/js/site.js): the Lough Shore Road (A46) along the hill's
  //      foot and Castle Lane down to Portora Castle - their ground graded to a smooth running level across their width ----
  var ROADS = null, RIDX = null, RG = 20;
  // (Castle Lane 4.6 m wide, as the aerial photograph shows it; the towpath from the boathouse to the castle: data/grounds2.js)
  function roadsInit() { if (ROADS) return; ROADS = []; RIDX = new Map();   // (numeric keys: a lookup per ground sample, millions at load)
    var SI = BC.SITE; if (!SI) return;
    [[SI.a46, 3.7, 'a46'], [SI.castleLane, 2.3, 'lane'], [BC.GROUNDS2 && BC.GROUNDS2.towpath, 1.15, 'path']].forEach(function (r) { var P = r[0]; if (!P) return; var pts = [];
      for (var i = 0; i < P.length - 1; i++) { var a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 3));
        for (var k = 0; k < n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
      pts.push(P[P.length - 1]);
      pts = pts.filter(function (q) { return q[0] > -520 && q[0] < 620 && q[1] > -740 && q[1] < 520; });
      // (the towpath keeps low along the water - a metre or two above it all the way from the boathouse to the castle's bank - with
      //  the wooded bank rising from it to the fields; the lane and the road follow the ground)
      var h0 = pts.map(function (q) { var t0 = terrain0(q[0], q[1]); return r[2] === 'path' ? Math.min(LOUGH + 2.1, Math.max(LOUGH + 1.25, t0)) : Math.max(LOUGH + 1.2, t0); }), h = h0.map(function (v, i) { var t = 0, c = 0; for (var j = Math.max(0, i - 12); j <= Math.min(h0.length - 1, i + 12); j++) { t += h0[j]; c++; } return t / c; });
      for (var it = 0; it < 30; it++) { for (var gi = 1; gi < h.length; gi++) h[gi] = Math.max(h[gi - 1] - 0.2, Math.min(h[gi - 1] + 0.2, h[gi])); for (gi = h.length - 2; gi >= 0; gi--) h[gi] = Math.max(h[gi + 1] - 0.2, Math.min(h[gi + 1] + 0.2, h[gi])); }   // (no grade steeper than 1 in 15)
      if (r[2] === 'lane') for (var li = 0; li < h.length; li++) h[li] += laneLift(pts[li][1]);
      var runs = [[]], onPlan = function (q) { if (r[2] !== 'lane') return false; var n = 0; for (var a = -2; a <= 2; a += 2) for (var b = -2; b <= 2; b += 2) if (fineAt(q[0] + a, q[1] + b) === 3) n++; return n >= 8; };   // (v281: handed to the plan's own road only where the plan's road covers the lane's whole width - where its painted road tapered off to a point, the lane stopped with it and left a gap)
      pts.forEach(function (q, i) { if (onPlan(q)) { if (runs[runs.length - 1].length) runs.push([]); } else runs[runs.length - 1].push(i); });
      runs.filter(function (ix) { return ix.length >= 2; }).forEach(function (ix) { var R = { p: ix.map(function (i) { return pts[i]; }), h: ix.map(function (i) { return h[i]; }), hw: r[1], kind: r[2] }, ri = ROADS.length; ROADS.push(R);
      R.p.forEach(function (q, i) { var gx = Math.floor(q[0] / RG), gz = Math.floor(q[1] / RG);
        for (var a2 = -2; a2 <= 2; a2++) for (var b2 = -2; b2 <= 2; b2++) { var k = (gx + a2 + 100000) * 200000 + (gz + b2 + 100000), lk = RIDX.get(k); if (!lk) RIDX.set(k, lk = []); lk.push([ri, i]); } }); }); }); }
  // (v226) Castle Lane beside the end pitch, by the castle: the lane and its fence stand a good metre above the levelled pitch, with a
  //  step down from the fence to the field (as the pitches' users know it - the 25 m height model is too coarse to show it): the
  //  lane carried up a metre along the pitch, eased in over 25 m at each end; on the field side a short steep bank just past the fence
  function laneLift(z) { return 0.65 * smooth(-538, -566, z) * (1 - smooth(-634, -650, z)); }
  function laneXAt(z) { var L = (BC.SITE && BC.SITE.castleLane) || []; for (var i = 0; i < L.length - 1; i++) { var a = L[i], b = L[i + 1]; if ((a[1] - z) * (b[1] - z) <= 0 && a[1] !== b[1]) return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); } return null; }
  function roadNear(x, z) {   // [distance, profile height, road] to the nearest road centreline within reach, or null
    roadsInit(); var L = RIDX && RIDX.get((Math.floor(x / RG) + 100000) * 200000 + (Math.floor(z / RG) + 100000)); if (!L) return null; var best = null;
    var bd2 = 1e18, bR = null, bi = 0, bt = 0;   // (v215: compared squared; the answer's array made once, for the nearest)
    for (var q = 0; q < L.length; q++) { var R = ROADS[L[q][0]], i = L[q][1]; if (i >= R.p.length - 1) continue; var a = R.p[i], b = R.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1;
      var t = ((x - a[0]) * dx + (z - a[1]) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; var qx = x - a[0] - dx * t, qz = z - a[1] - dz * t, d2 = qx * qx + qz * qz;
      if (d2 < bd2) { bd2 = d2; bR = R; bi = i; bt = t; } }
    return bR ? [Math.sqrt(bd2), bR.h[bi] + (bR.h[bi + 1] - bR.h[bi]) * bt, bR] : null; }
  // (v215: remembered - the build asks for the same corners many times over, each piece sharing its corners with its neighbours, and
  //  each height costs a walk over the pads, the roads and the plateau's outline: on the quarter-metre lattice, kept in a map)
  var TMEMO = new Map();
  // (v467) Portora House's east side and back, from the drawings' levels rather than by eye:
  //  - the topographic survey's spot levels on the civil engineers' drainage layout (tools/civ_levels.json: y = level - 72.15):
  //    the road down the house's east side +74.0 to +74.3 out to its far kerb (x 30.8), the basement area along the east wall
  //    +72.5, the ground behind the east end +74.1 to +74.3, falling past the new block's east end to +72.3 at z -39;
  //  - the drainage layout's proposed manhole cover levels in the Main Car Park: +72.34 at its west edge, +72.70 at its east (y 0.2
  //    to 0.55) - so the car park is laid at y 0.4 (below), and the bank from the road down to it is about 1.5 m, not 3.6;
  //  - the architects' Level 00 sheet (Portora House's lower ground floor in true position): the basement area's railing comes
  //    down the east side and closes off against the house at its back corner; behind the east end, the raised area at the road's
  //    level, railed along its west and north sides; west of it, behind the middle of the house, the ground at the new courtyard's
  //    level, up to the house's lower ground floor ('existing connection retained for new access for courtyard').
  var PHE_T = 2.0, PHE_X0 = 19.71, PHE_PX = 21.25, PHE_ZN = -23.6, PHE_BZ = -23.6, PHE_RW = 13.63, PHE_RN = -30.16, PHE_RE = 21.1, PHE_NB = -33.7, PHE_RNE = 19.52, PHE_RWS = -26.47, PHE_RD = 26.8, PHE_RS = -23.2;
  // (v477: behind the east end exactly as the Level 00 sheet's Portora House inset draws it, read line by line at full size: the yard
  //  behind the house and in front of the new block's south doors is all at the courtyard's level - the basement area's floor down the
  //  east side runs straight out into it - held from the road by the sheet's two wall lines, along the road's north end beside the
  //  house (z -23.2, x 21.25 to 26.8) and up its west side to the new block (x 26.8); the blue line is a fence on the flat round a paved
  //  yard behind the back stair, down its west side (x 13.63, z -30.16 to -26.47) and along its north side to x 19.52, where it is open.
  //  v476 had the yard raised to the road with walls under the fence, so where the fence stopped the raised ground stood out unwalled)
  // the road at the front's level: the front corner, down the east side to its far kerb, behind the east end to the railed edges
  var PHE_P = [[15.5, 1.5], [22, 1.5], [27.5, 1], [30.5, -2.5], [31.3, -8], [30.8, -27], [33.5, -46], [PHE_RD, -46], [PHE_RD, PHE_RS], [19.5, PHE_RS], [19.5, -6.2], [15.5, -6.2]];
  function pheFade(t) { return t <= 0 ? 1 : t >= 1 ? 0 : 1 - (0.5 * t + 0.5 * t * t * (3 - 2 * t)); }   // (rounding off from the flat)
  function pheTop(x, z) { return PHE_T - 1.6 * smooth(-27, -40, z) * smooth(25, 28, x); }   // (past the new block's east end the road falls north to the car park's level, as the survey has it)
  function phEastH(x, z, h) {
    if (x >= 10.26 && x < 21.5 && z >= PHE_BZ && z < -3.5 && (x >= 19.5 || z > -6.2)) return 0;   // (the floors of the basement area along the front and down the side - the step in the ground under the middle of their walls)
    // (behind the middle of the house and in front of the new block's doors: the courtyard's level, right up to the house)
    if (z < -18 && z > -40 && ((x > -33 && x < PHE_RW && (x > -28.5 || z < -30.8)) || (x >= PHE_RW && x < PHE_RD && z < PHE_RS))) { var kw = x < -28.5 ? smooth(-33, -28.5, x) : 1; return h + (0 - h) * kw; }
    var d = polyDist(x, z, PHE_P), top = pheTop(x, z);
    if (d <= 0) return top;
    var f = pheFade(d / 5);   // (and from its edges down to the car park, the drive and the lawns over 5 m - about 1 in 3, as the survey's bank is)
    return f > 0 ? h + (top - h) * f : h; }
  // (its heights kept on a quarter-metre grid, so its walls' edges are sharp - not the 1 m grid's slopes - for walking and drawing)
  var PHG = null, PHB = [-11, -35, 44, 9];
  function phgAt(x, z) {
    if (x <= PHB[0] || x >= PHB[2] || z <= PHB[1] || z >= PHB[3]) return null;
    if (!PHG) { if (RGD === null) return null; var s = 0.25, w = Math.round((PHB[2] - PHB[0]) / s) + 1, hh = Math.round((PHB[3] - PHB[1]) / s) + 1, a = new Float32Array(w * hh);
      for (var j = 0; j < hh; j++) for (var i = 0; i < w; i++) a[j * w + i] = terrain(PHB[0] + i * s, PHB[1] + j * s); PHG = { s: s, w: w, h: hh, a: a }; }
    var g = PHG, fx = (x - PHB[0]) / g.s, fz = (z - PHB[1]) / g.s, i0 = Math.floor(fx), j0 = Math.floor(fz), tx = fx - i0, tz = fz - j0, A = g.a, k = j0 * g.w + i0;
    return (A[k] * (1 - tx) + A[k + 1] * tx) * (1 - tz) + (A[k + g.w] * (1 - tx) + A[k + g.w + 1] * tx) * tz; }
  function terrain(x, z) {
    var qx = x * 4, qz = z * 4, key = -1;
    if (RGD !== null && qx === Math.round(qx) && qz === Math.round(qz) && qx > -8000 && qx < 8000 && qz > -8000 && qz < 8000) { key = (qx + 8000) * 16000 + qz + 8000; var hv = TMEMO.get(key); if (hv !== undefined) return hv; }
    var h = terrainOwn(x, z); if (courtyard(x, z) === null) h = roadGraded(x, z, h);   // (the survey stands where it reaches; the OS roads graded in)
    for (var kf = 0; kf < FLAT.length; kf++) { var ff = FLAT[kf]; if (ff[3] !== 'final') continue; var fb = ff.box; if (x < fb[0] || x > fb[2] || z < fb[1] || z > fb[3]) continue; h = bank(h, ff[1], polyDist(x, z, ff[0]), ff[2]); }
    // (v269's cap east of Portora House - it took the survey's levels there for a heap - is gone: they are the road's, v467)
    if (x > -34 && x < 48 && z > -52 && z < 10) h = phEastH(x, z, h);   // (v453/v467: Portora House's east side and back - above)
    if (key >= 0) TMEMO.set(key, h);
    return h;
  }
  // the plan's own roads, drives and car parks (data/fine.js class 3) graded smooth: on a 2 m grid of the road cells the heights are
  //  relaxed along the roads themselves (each cell towards its road neighbours, held lightly to the ground - parallel legs of a hairpin
  //  never mix), no step steeper than 1 in 12 between neighbours; the ground beside them eased into the nearest road over ~10 m
  var RGD = null;
  function terrainOwn(x, z) {   // (the ground before the plan's roads are graded: the drawn hill, the pads, the OS roads)
    var h = terrain0(x, z); if (courtyard(x, z) !== null) return h;
    var rn = roadNear(x, z), sv = survey(x, z);
    if (rn) { var sw = sv && sv[1] > 0.5, e0 = rn[2].kind === 'path' ? rn[2].hw + 0.3 : sw ? rn[2].hw + 0.4 : rn[2].hw + 0.8, bl = rn[2].kind === 'path' ? 3.2 : sw ? 3.6 : 13.2;
      var stp = 0;
      if (rn[2].kind === 'lane' && z < -530 && z > -660 && laneLift(z) > 0.03) { var lxz = laneXAt(z); if (lxz !== null && x < lxz) { e0 = rn[2].hw + 1.3; bl = 1.6; stp = 1.1; } }   // (the step down to the end pitch's field, just past the fence)
      if (rn[2].kind === 'path') { var dh = Math.abs(h - rn[1]), blp = Math.max(bl, Math.min(26, dh * 2.2)); h += (rn[1] - h) * (1 - smooth(e0, e0 + blp, rn[0])); }   // (the towpath along the shore: the wooded bank rises from it - no steeper than about 1 in 2)
      else { var hb = bank(h, rn[1], rn[0] - e0, bl, stp); h += (hb - h) * (1 - smooth(28, 39, rn[0])); } }   // (a road's cuttings and embankments, eased out before the road index's reach ends, 40 m)   // (where the site survey reaches, only the carriageway itself is held to the road's profile)
    return h;
  }
  function roadGrade() {
    if (RGD !== null) return RGD; RGD = false; if (!FC) return RGD;
    var C = 2, x0 = FN.x0, z0 = FN.z0, W = Math.floor(FN.w * FN.res / C), H = Math.floor(FN.h * FN.res / C), N = W * H, i, j, k;
    var M = new Uint8Array(N), A = new Float32Array(N), L = new Float32Array(N), Hh = new Float32Array(N), T2 = new Float32Array(N);
    for (j = 0; j < H; j++) for (i = 0; i < W; i++) { var x = x0 + (i + 0.5) * C, z = z0 + (j + 0.5) * C; k = j * W + i;
      var cnt = 0; for (var a = -0.5; a <= 0.5; a += 1) for (var b = -0.5; b <= 0.5; b += 1) if (fineAt(x + a, z + b) === 3) cnt++;
      if (cnt >= 2 && courtyard(x, z) === null && !inFoot(x, z)) { M[k] = 1; A[k] = Hh[k] = terrainOwn(x, z);
        var rn = roadNear(x, z), fl = false; for (var q = 0; q < FLAT.length && !fl; q++) { var f = FLAT[q]; if (f.box && x >= f.box[0] && x <= f.box[2] && z >= f.box[1] && z <= f.box[3] && polyDist(x, z, f[0]) < 0) fl = true; }
        var svk = survey(x, z); L[k] = (fl || (svk && svk[1] > 0.5)) ? 1.0 :   // (the site survey, where it reaches, and the level pads are kept as they are)
           (rn && rn[0] < rn[2].hw + 6 && rn[2].kind === 'a46') ? 1.0 : (rn && rn[0] < rn[2].hw + 5 && rn[2].kind === 'lane') ? 0.5 : 0.012; } }   // (and to Castle Lane where they meet it)   // (held hard on the level pads and where they join Lough Shore Road)
    var G2 = 0.16;   // (the most a 2 m step may rise: 1 in 12.5)
    var IX = [], NB = []; for (k = 0; k < N; k++) if (M[k]) { IX.push(k); i = k % W; NB.push(i > 0 && M[k - 1] ? k - 1 : -1, i < W - 1 && M[k + 1] ? k + 1 : -1, k >= W && M[k - W] ? k - W : -1, k < N - W && M[k + W] ? k + W : -1); }
    for (var it = 0; it < 1500; it++) {   // (Gauss-Seidel, over-relaxed: the grade reaches the length of the drive)
      for (var q2 = 0; q2 < IX.length; q2++) { k = IX[q2]; var s2 = 0, n2 = 0, mx = -1e9, mn = 1e9;
        for (var e = 0; e < 4; e++) { var nk = NB[q2 * 4 + e]; if (nk < 0) continue; var hv = Hh[nk]; s2 += hv; n2++; if (hv > mx) mx = hv; if (hv < mn) mn = hv; }
        var v = (s2 + L[k] * A[k]) / (n2 + L[k]); v = Hh[k] + (v - Hh[k]) * (L[k] < 0.9 ? 1.85 : 1.0);
        if (n2 && L[k] < 0.9) v = mx - G2 > mn + G2 ? (mx + mn) / 2 : Math.max(mx - G2, Math.min(mn + G2, v));
        Hh[k] = v; } }
    // beyond the roads: the height of the nearest road cell and how far it is (cells; a two-pass chamfer sweep, near enough the
    //  straight-line distance in every direction)
    var D = new Float32Array(N).fill(1e9), E = new Float32Array(N), R2 = Math.SQRT2;
    for (k = 0; k < N; k++) if (M[k]) { D[k] = 0; E[k] = Hh[k]; }
    function relax(k, k2, c) { if (D[k2] + c < D[k]) { D[k] = D[k2] + c; E[k] = E[k2]; } }
    for (j = 0; j < H; j++) for (i = 0; i < W; i++) { k = j * W + i; if (i > 0) relax(k, k - 1, 1); if (j > 0) { relax(k, k - W, 1); if (i > 0) relax(k, k - W - 1, R2); if (i < W - 1) relax(k, k - W + 1, R2); } }
    for (j = H - 1; j >= 0; j--) for (i = W - 1; i >= 0; i--) { k = j * W + i; if (i < W - 1) relax(k, k + 1, 1); if (j < H - 1) { relax(k, k + W, 1); if (i < W - 1) relax(k, k + W + 1, R2); if (i > 0) relax(k, k + W - 1, R2); } }
    RGD = { x0: x0, z0: z0, W: W, H: H, C: C, D: D, E: E }; return RGD;
  }
  function roadGraded(x, z, h) {
    var g = roadGrade(); if (!g) return h;
    var fx = (x - g.x0) / g.C - 0.5, fz = (z - g.z0) / g.C - 0.5, i = Math.floor(fx), j = Math.floor(fz); if (i < 0 || j < 0 || i >= g.W - 1 || j >= g.H - 1) return h;
    var tx = fx - i, tz = fz - j, k = j * g.W + i, W = g.W, ws = 0, vs = 0, ds = 0;
    [[k, (1 - tx) * (1 - tz)], [k + 1, tx * (1 - tz)], [k + W, (1 - tx) * tz], [k + W + 1, tx * tz]].forEach(function (c) { var d = g.D[c[0]]; if (d > 15) return; ws += c[1]; vs += c[1] * g.E[c[0]]; ds += c[1] * d; });
    if (ws <= 0.0001) return h;
    var dm = ds / ws, hb = bank(h, vs / ws, (dm - 0.6) * g.C, 9.8);   // (eased in over ~10 m, and no bank steeper than BANK_S)
    return h + (hb - h) * Math.min(1, ws) * (1 - smooth(13, 14.8, dm));
  }

  // ---- the hill's real heights beyond the survey: spot heights from the EU-DEM 25 m model (Copernicus, via OpenTopoData), metres
  //      above sea level at points round the hill and along the roads; the drawn drumlin is corrected to them (inverse-distance
  //      weighting, through each spot height), the survey round the school left as it is ----
  var CAL = [[-8.3, 277, 50.73], [-46, 226.6, 54.66], [-98, 186, 55.10], [-143, 131.8, 53.04], [-163, 64, 52.90], [-175.6, -24, 49.83], [-151, -123, 50.94], [-135, -185, 50.62],
    [-134.36, -287.91, 48.24], [-173.23, -369.63, 46.80], [-243.89, -537.97, 47.23], [-279.84, -613.63, 46.68], [-106.06, -236.9, 50.93], [-96.18, -281.64, 49.51], [-72.38, -374.36, 48.03], [-35.1, -539.01, 47.46],
    [-9.79, -618.38, 48.45], [100, -100, 68.98], [150, 0, 44.19], [100, 100, 59.01], [0, 150, 61.82], [-100, 0, 63.13], [-100, -150, 55.88], [0, -250, 60.24], [100, -300, 59.57],
    [-50, -400, 49.23], [-100, -200, 55.65], [-300, 100, 44.12], [-300, -300, 60.90], [-250, 300, 44.61], [55.09, -615.92, 45.68], [-24.56, 202.58, 54.95]], CALD = null;
  // ([-100, -200]: not EU-DEM - the slope down from the turning circle to the Lough Shore Road where the site survey's grid runs out,
  //  from its last heights and the drainage drawing's spot levels beside it, +53.97 to +57.99)
  function calDelta(x, z) {   // (each spot's pull spread over ~40 m: no dimples round a spot height)
    if (!CALD) { CALD = []; CAL.forEach(function (c) { CALD.push(c[2] - 72.15 - terrainBase(c[0], c[1])); }); }
    var tw = 0, td = 0, dm = 1e9; for (var i = 0; i < CAL.length; i++) { var dx = x - CAL[i][0], dz = z - CAL[i][1], r2 = dx * dx + dz * dz, w = 1 / ((r2 + 1600) * (r2 + 1600)); dm = Math.min(dm, r2); tw += w; td += w * CALD[i]; }
    return (td / tw) * Math.exp(-dm / (2 * 260 * 260));   // (through every spot height; fading to the drawn ground far from them all)
  }
  // the elevation model on its 30 m grid (data/dem.js): the height at (x, z) in game metres, and how far inside the grid (0 at its edge,
  //  1 from 60 m in) - outside it, null
  function demAt(x, z) { var D = BC.DEM; if (!D) return null; var fx = (x - D.x0) / D.step, fz = (z - D.z0) / D.step, i = Math.floor(fx), j = Math.floor(fz);
    if (i < 0 || j < 0 || i >= D.w - 1 || j >= D.h - 1) return null; var tx = fx - i, tz = fz - j, a = D.d, w = D.w;
    // (bicubic - Catmull-Rom through the samples - so the ground has no creases along the 30 m grid's lines)
    function cr(p0, p1, p2, p3, t) { return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0))); }
    function at(ii, jj) { ii = Math.max(0, Math.min(D.w - 1, ii)); jj = Math.max(0, Math.min(D.h - 1, jj)); return a[jj * w + ii]; }
    var rows = []; for (var q = -1; q <= 2; q++) rows.push(cr(at(i - 1, j + q), at(i, j + q), at(i + 1, j + q), at(i + 2, j + q), tx));
    var v = cr(rows[0], rows[1], rows[2], rows[3], tz);
    var e = Math.min(x - D.x0, D.x0 + (D.w - 1) * D.step - x, z - D.z0, D.z0 + (D.h - 1) * D.step - z);
    return [v - 72.15, smooth(0, 60, e)]; }
  function terrain0(x, z) {
    var cy = courtyard(x, z); if (cy !== null) return cy;
    var h = terrainBase(x, z), sv = survey(x, z), w = (sv ? 1 - sv[1] : 1) * smooth(0, 40, polyDist(x, z, PLAT));
    // (beyond the survey the ground is the elevation model's - the real lie of the land round the castle, the river and the hill,
    //  with none of the drawn drumlin's made-up bumps; outside the model's grid, the drawn ground corrected to the spot heights. Where
    //  the survey's grid runs out by the turning circle, the drainage drawing's spot levels stand - CAL [-100, -200])
    if (w > 0) { var dm = demAt(x, z), cd = calDelta(x, z);
      if (dm) { var tgt = dm[0], kd = Math.hypot(x + 100, z + 200); if (kd < 70) { var cv = h + cd; tgt += (cv - tgt) * (1 - smooth(35, 70, kd)); }
        h += ((tgt - h) * dm[1] + cd * (1 - dm[1])) * w; }
      else h += cd * w; }
    for (var k = 0; k < FLAT.length; k++) { var f = FLAT[k], bx = f.box; if (x < bx[0] || x > bx[2] || z < bx[1] || z > bx[3]) continue; var e = polyDist(x, z, f[0]); h = bank(h, f[1], e, f[2]); }
    // (the shore eased down to the water over 30 m - but at Portora the castle stands on the edge of its rise above the narrows, and
    //  the ground holds its height to a short steep bank at the river, as the photographs from the air show it: v215)
    var dw = waterDist(x, z), cr = castleReach(x, z), sd = 30 - 23 * cr; h = Math.max(h, LOUGH + 1.5); if (dw < sd) h = LOUGH + 0.6 + (h - LOUGH - 0.6) * smooth(0, sd, dw);
    if (dw > 0) for (var k2 = 0; k2 < FLAT.length; k2++) { var f2 = FLAT[k2]; if (f2[3] !== 'over') continue; var bx2 = f2.box; if (x < bx2[0] || x > bx2[2] || z < bx2[1] || z > bx2[3]) continue;   // (a bank that stands up out of the water - the castle's)
      h = bank(h, f2[1], polyDist(x, z, f2[0]), Math.min(f2[2], dw + 0.5)); }
    if (dw <= 0) h = Math.max(LOUGH - 2, Math.min(h, LOUGH + 0.6 + dw * 1.4));   // (v215: the bank runs on down under the water - the shore a clean line where it meets the surface, not a 2 m staircase of drops)
    return h;
  }
  function castleReach(x, z) {   // (1 round Portora Castle and along the river bank by the lock, fading out over 20 m)
    var ex = Math.max(28 - x, x - 98, 0), ez = Math.max(-672 - z, z + 520, 0); return 1 - smooth(0, 20, Math.hypot(ex, ez)); }
  function terrainBase(x, z) {
    var front = smooth(-36, -8, z) * (1 - smooth(46, 80, x));                      // (beyond the survey) Level 00 rising towards the front
    var top = 1.9 * front;
    var d = polyDist(x, z, PLAT), h = top;
    if (d > 0) { var u = Math.min(1, d / 175); h = top + (LOUGH - top) * (u * u * (3 - 2 * u) * 0.8 + 0.2 * u) + vnoise(x * 0.02, z * 0.02) * 1.6 * smooth(0, 60, d); }
    var sv = survey(x, z);
    if (sv) h += (sv[0] - h) * sv[1];                                             // the survey
    if (sv) h += (0 - h) * sv[2];                                                   // made up to Level 00 round the new build
    var dd = Math.hypot(x + 10, z + 60);   // the drumlin country round about, rising beyond the school's own hill
    if (dd > 260) h += (15 * (vnoise(x * 0.0032, z * 0.0032) + 1) + 7 * (vnoise(x * 0.0085 + 7.1, z * 0.0085 - 3.3) + 1)) * smooth(260, 950, dd);
    return h;   // (the level pads and the water's edge are applied after the spot-height correction: terrain0)
  }
  var HG = null;   // cached heights on a 1 m grid round the school (filled in build)
  var FPM = null;  // the buildings' lowest floors on a 0.25 m grid (filled in build): the ground stays under them
  function footCode(x, z) { if (!FPM) return 0; var i = Math.floor((x - FPM.x0) * 4), j = Math.floor((z - FPM.z0) * 4);
    return i >= 0 && j >= 0 && i < FPM.w && j < FPM.h ? FPM.a[j * FPM.w + i] : 0; }
  function inFoot(x, z) { return footCode(x, z) > 0; }
  function inStorey(x, y, z) { return footCode(x, z) > 0 ? 1 + Math.max(0, Math.min(6, Math.floor((y + 4.36) / 4.15))) : 0; }   // (v375: indoors, and on which storey - for the furniture's culling, js/engine.js occHid)
  function footY(x, z) { var c = footCode(x, z); return c === 2 ? -4.16 : -0.01; }   // (the ground under the rooms is below their floor - by 1 cm since v260: at 5 cm, wherever a floor's pieces left a gap you dropped into a little pit and climbed out of it)
  function groundRaw(x, z) {
    if (x > PHB[0] && x < PHB[2] && z > PHB[1] && z < PHB[3]) { var pg = phgAt(x, z); if (pg !== null) return pg; }   // (v453)
    if (x > -61 && x < 16.5 && z > -161 && z < -84) { var dq = polyDist(x, z, CY_LOW); if (dq <= 0.36) return CY_LO; if (dq < 1.5) return terrain(x, z); }   // (the lower courtyard exactly level to its edges, and a clean step at them: no slope from the 1 m grid)
    if (HG) { var fx = x - HG.x0, fz = z - HG.z0, i = Math.floor(fx), j = Math.floor(fz);
      if (i >= 0 && j >= 0 && i < HG.w - 1 && j < HG.h - 1) { var tx = fx - i, tz = fz - j, a = HG.a, w = HG.w;
        return (a[j * w + i] * (1 - tx) + a[j * w + i + 1] * tx) * (1 - tz) + (a[(j + 1) * w + i] * (1 - tx) + a[(j + 1) * w + i + 1] * tx) * tz; } }
    return terrain(x, z);
  }
  function groundAt(x, z) { var h = groundRaw(x, z); return inFoot(x, z) ? Math.min(h, footY(x, z)) : h; }

  // partial boxes (unit, centred): the top and four sides, the bottom alone, and a single side face
  var PRIMS = (function () {
    var h = 0.5, F = {
      px: [[h, -h, -h], [h, h, -h], [h, h, h], [h, -h, h], [1, 0, 0]], nx: [[-h, -h, h], [-h, h, h], [-h, h, -h], [-h, -h, -h], [-1, 0, 0]],
      py: [[-h, h, -h], [-h, h, h], [h, h, h], [h, h, -h], [0, 1, 0]], ny: [[-h, -h, h], [-h, -h, -h], [h, -h, -h], [h, -h, h], [0, -1, 0]],
      pz: [[-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h], [0, 0, 1]], nz: [[h, -h, -h], [-h, -h, -h], [-h, h, -h], [h, h, -h], [0, 0, -1]] };
    function mk(list) { var p = [], n = []; list.forEach(function (k) { var q = F[k]; [[0, 1, 2], [0, 2, 3]].forEach(function (t) { t.forEach(function (i) { p.push(q[i]); n.push(q[4]); }); }); }); return { p: p, n: n }; }
    return { topSides: mk(['px', 'nx', 'py', 'pz', 'nz']), bottom: mk(['ny']), sides: mk(['px', 'nx', 'pz', 'nz']), px: mk(['px']), nx: mk(['nx']), pz: mk(['pz']), nz: mk(['nz']), top: mk(['py']) };
  })();
  // the pitched (new build) and hipped (Portora House) roofs, part frame: [part, x0, z0, x1, z1]
  var PITCH = [['nb0', 16.0, -106.2, 27.5, -66.1], ['nb0', 16.0, -62.2, 27.5, -36.1], ['nb1', -71.5, -129.8, 13.8, -118.3], ['ph', -36.8, -31.6, -17.3, -5.4], ['ph', -20.9, -23.6, 19.9, -5.4], ['sh', -60.6, -35.1, -49.95, -8.6], ['sh', -67.2, -17.4, -60.4, -12.4]];
  function underPitch(pid, r) { var x = (r[0] + r[2]) / 2, z = (r[1] + r[3]) / 2; return PITCH.some(function (p) { return p[0] === pid && x > p[1] - 0.6 && x < p[3] + 0.6 && z > p[2] - 0.6 && z < p[4] + 0.6; }); }
  function build(R) {
    var EXTS = [];
    var FOREST = new BC.Trees(R), AREAS = [];
    var S = BC.SCHOOL;
    // (Portora House's rooms, named from the conservation architects' plans - data/ph_rooms.js - join the new build's)
    if (BC.PH_LABELS && !S.phLabelled) { S.labels = (S.labels || []).concat(BC.PH_LABELS); S.phLabelled = true; }
    // (v238) a door the extraction read off the Level B1 sheet's lines where the sheet has none - a pair of leaves standing on their own
    //  in the lobby by the B1 stair, no wall on one side of them: taken out (part, level, centre in the part's frame)
    if (!S.doorsDropped) { [['nb0', -4.15, 19.18, -109.35]].forEach(function (q) { S.parts.forEach(function (p) { if (p.id !== q[0]) return;
      p.levels.forEach(function (Lv) { if (Math.abs(Lv.y - q[1]) > 0.05 || !Lv.doors) return; Lv.doors = Lv.doors.filter(function (d) { return Math.hypot((d[0] + d[2]) / 2 - q[2], (d[1] + d[3]) / 2 - q[3]) > 0.3; }); }); }); }); S.doorsDropped = true; }
    // (v477) Portora House's back, west of the stair tower, as the conservation architects' plans draw it (PD25 basement, PD26
    //  ground, PD27 first, PD28 roofs) and the Level 01 sheet's PH_GA_Level_00/_01 insets: on the ground floor the opening the
    //  extraction read as a door - its swing a fan of floor strips outside, a stone landing (S.stairs) under it standing in the air
    //  over the yard - is a window, WC108, a sash like WC109 and WC110 along from it; and the tower's west wall runs on unbroken
    //  there (the inset's "UP TO LEVEL 01" lettering had cut the line). On the first floor the same fan stood where PD27 draws a
    //  small bay off the tower's landing, reached from the corridor through the back wall: its floor here, its walls, windows,
    //  roof and the corbelling it stands out on with the house's back (below); the slab that stood in for it (S.stairs) goes
    if (!S.phBackFixed) { S.phBackFixed = true;
      S.stairs = (S.stairs || []).filter(function (st) { return !(st.part === 'ph' && st.type === 'flat' && st.r[0] === 12.15 && st.r[1] === -26.1); });
      S.parts.forEach(function (p) { if (p.id !== 'ph') return;
        function fan(f) { return f[0] > 11.9 && f[2] < 13.5 && f[1] > -24.45 && f[3] < -23.1 && f[3] - f[1] < 0.31; }
        p.levels.forEach(function (Lv) {
          if (Math.abs(Lv.y - 3.43) < 0.01) {
            Lv.doors = (Lv.doors || []).filter(function (d) { return !(Math.abs(d[0] - 11.886) < 0.01 && Math.abs(d[1] + 23.073) < 0.01); });
            Lv.floor = Lv.floor.filter(function (f) { return !fan(f) && !(Math.abs(f[0] - 13.5) < 0.01 && Math.abs(f[1] + 25.6) < 0.01); });
            Lv.glass.push([11.886, -23.073, 13.257, -22.616, 1]);
            Lv.walls = Lv.walls.filter(function (w) { return !(w[0] > 11.88 && w[2] < 13.26 && w[1] > -23.2 && w[3] < -22.2) &&   // (the door's lines across the window's reveal)
                !(Math.abs(w[0] - 13.562) < 0.01 && w[1] > -26.18 && w[3] < -23.17); })   // (and the tower's west wall in short pieces - the stair's landing clearance took the short ones out - one wall)
              .concat([[13.562, -26.2, 13.968, -23.124, 1]])
              .map(function (w) { return Math.abs(w[0] - 10.666) < 0.01 && Math.abs(w[1] + 22.311) < 0.01 && Math.abs(w[2] - 13.257) < 0.01 ? [w[0], w[1], 11.886, w[3], w[4]] : w; }); }
          if (Math.abs(Lv.y - 7.58) < 0.01) { Lv.floor = Lv.floor.filter(function (f) { return !fan(f); }).concat([[11.63, -25.2, 13.359, -23.124]]);
            Lv.walls = Lv.walls.filter(function (w) { return !(w[0] > 11.6 && w[2] < 12.0 && w[1] > -23.24 && w[3] < -23.12); }); } }); }); }   // (the bay's wall's stub on the back wall: the bay is built whole)
    var RG_SHRUBS = [];   // (the rock garden's shrubs, planted with the beds')
    var WPANEL = hex('#3c4148'), WLOUV = hex('#2a2e34'), WSLAT = hex('#59606a');
    var PAR = [], B = new BC.Builder().splitDetail(), G = new BC.Builder(), FB = new BC.Builder().splitDetail(0.1), cols = new Cols(), info = { parts: {}, labels: S.labels };
    // (the building's boxes remember their geometry until the collider that goes with them is made: a sliver found at the end - a
    //  scrap of wall or glass left standing on its own - can then be taken out whole, mesh and collider)
    var GEOP = [], colsAdd0 = cols.add;
    cols.add = function () { var c = colsAdd0.apply(this, arguments); if (GEOP.length) { if (c) c.geo = GEOP; GEOP = []; } return c; };
    var COL = {
      brick: hex('#4d3f37'), buff: hex('#b9ab92'), stone: hex('#e8e5dd'), phRender: hex('#938c7f'), shRender: hex('#8b8479'),   // (as the buildings are: Portora House and Steele Hall in grey sandstone ashlar - photographs of the front and the east wing, sampled - Steele Hall a shade deeper)
      render: hex('#ece8df'), plaster: hex('#f0efea'),
      vinyl: hex('#b8bcbf'), timber: hex('#a07b55'), ceiling: hex('#f4f4f2'), roof: hex('#45464a'), frame: hex('#30343a'),
      glass: hex('#9fb8c8'), stair: hex('#bdb7ab'), rail: hex('#6f7a80'), slab: hex('#8c8a86')
    };
    // the new build's facing, block by block (elevations 1450/1451 material key; the architects' renders): (1) clay facing brick,
    //  Forum Smoked Branco - a pale smoky grey - on the teaching wings; the lower-ground sports block in a dark grey brick; the sports
    //  hall above it in (2) polycarbonate profiled sheet; the classroom block beside Portora House in charcoal brick
    var FAC = { light: hex('#bcb6ab'), dark: hex('#4f4d4b'), clad: hex('#e4dfcf'), poly: hex('#c9dad3') };
    // (v280) Prefa aluminium siding (elevation B's item 4) in bands on the west block's west face: round the lower ground storey's
    //  doors and shutters up to 3 m, and round the ground floor's windows from the cill to the louvres' heads - brick between and over
    var CLADZ = [{ x0: -79.2, x1: -76.9, z0: -93.45, z1: -46.9, bands: [[-4.3, -1.15], [1.04, 3.65]], not: [[-84.15, -80.2]] }];
    function cladZone(wx, wz, y0, y1) {
      for (var i = 0; i < CLADZ.length; i++) { var Z = CLADZ[i];
        if (wx < Z.x0 || wx > Z.x1 || wz < Z.z0 || wz > Z.z1 || Z.not.some(function (n) { return wz > n[0] && wz < n[1]; })) continue;
        var out = [], y = y0;
        Z.bands.forEach(function (b) { if (b[1] <= y || b[0] >= y1) return;
          if (b[0] > y) out.push([y, b[0], FAC.light, MT.brick]);
          var t = Math.min(b[1], y1); out.push([Math.max(b[0], y), t, FAC.clad, MT.metal]); y = t; });
        if (y < y1) out.push([y, y1, FAC.light, MT.brick]);
        return out; }
      return null; }
    function nbFacade(wx, wz, y0, y1) {
      var cz = cladZone(wx, wz, y0, y1); if (cz) return cz;
      if (wx > -84 && wx < -44 && wz > -128.5 && wz < -93.2) {   // the sports hall and its changing block (v280, elevations B and C): pale brick to 4.8 m, the polycarbonate cladding over
        if (y1 <= 4.8) return [[y0, y1, FAC.light, MT.brick]];
        if (y0 >= 4.8) return [[y0, y1, FAC.poly, MT.metal]];
        return [[y0, 4.8, FAC.light, MT.brick], [4.8, y1, FAC.poly, MT.metal]]; }
      if (y1 <= 0.4 && y0 < -0.5) return [[y0, y1, FAC.dark, MT.brick]];          // the lower ground storey (v277: not the brick under a ground floor window's cill - that is the wall round it, pale)
      if (wx > 5.5 && wx < 29 && wz > -57.5 && wz < -34) return [[y0, y1, FAC.dark, MT.brick]];   // the classroom block by Portora House
      // (v235: a wall rising from the lower ground storey through the floors above is dark brick down there too, like the walls of
      //  that storey round it - all light, it lay in the same plane as their dark faces where the two overlap and they flickered)
      if (y0 < -0.5) return [[y0, 0.4, FAC.dark, MT.brick], [0.4, y1, FAC.light, MT.brick]];
      return [[y0, y1, FAC.light, MT.brick]];
    }
    var EXT = { nb: [MT.brick, COL.brick, MT.brick, COL.buff], ph: [MT.ashlar, COL.phRender], sh: [MT.ashlar, COL.shRender] };
    var FLOORM = { nb: [MT.tile, COL.vinyl], ph: [MT.wood, COL.timber], sh: [MT.wood, COL.timber] };

    // ---- the lifts: each shaft (world x0,z0,x1,z1, axis-aligned) runs between its stops; its car is a moving platform (js/lifts.js).
    //      The floors are cut away inside the shaft above the lowest stop, and nothing drawn inside it (or a thin line across its
    //      mouth - the lift doors on the plans) is built
    var OPENST = [];   // (v324: the open stairs' outlines in plan - their own strings and balustrades guard them: no drop guard inside)
    var LIFTS = [
      { x0: 18.47, z0: -63.72, x1: 20.34, z1: -61.95, stops: [0, 4.15] },             // beside the Level 00 ICT hub
      { x0: -46.27, z0: -34.5, x1: -44.28, z1: -32.5, stops: [0, 4.15], doorsAt: [[[0, -1]], [[1, 0]]] },   // Staircore 1's lift (Level 00/01 sheets): doors north onto the main street below, east into the Staff Room lobby above
      // (the lift in the lobby east of the Dining Room was taken out at the owner's request: it only went down to Level B1)
    ];
    LIFTS.forEach(function (l) {   // (each lift's centre, half sizes and angle; and the box round it square to the world, for quick tests)
      if (l.cx == null) { l.cx = (l.x0 + l.x1) / 2; l.cz = (l.z0 + l.z1) / 2; l.hw = (l.x1 - l.x0) / 2; l.hd = (l.z1 - l.z0) / 2; l.a = 0; }
      var c = Math.cos(l.a), s2 = Math.sin(l.a), ex = Math.abs(l.hw * c) + Math.abs(l.hd * s2), ez = Math.abs(l.hw * s2) + Math.abs(l.hd * c);
      l.x0 = l.cx - ex; l.x1 = l.cx + ex; l.z0 = l.cz - ez; l.z1 = l.cz + ez;
      l.loc = function (x, z) { var dx = x - l.cx, dz = z - l.cz; return [dx * c - dz * s2, dx * s2 + dz * c]; };   // (world to the lift's own frame)
    });
    function liftAt(wx, wz, y, m, r) {   // the lift whose shaft (grown by m) holds this point, on a storey it serves
      for (var i = 0; i < LIFTS.length; i++) { var l = LIFTS[i], s = l.stops;
        if (y < s[0] - 0.1 || y > s[s.length - 1] + 0.1) continue;
        if (r) { if (!l.a) { if (r[0] < l.x1 + m && r[2] > l.x0 - m && r[1] < l.z1 + m && r[3] > l.z0 - m) return l; continue; }
          var q = l.loc((r[0] + r[2]) / 2, (r[1] + r[3]) / 2), rh = Math.max(r[2] - r[0], r[3] - r[1]) / 2; if (Math.abs(q[0]) < l.hw + m + rh * 0.3 && Math.abs(q[1]) < l.hd + m + rh * 0.3) return l; }
        else { var q2 = l.loc(wx, wz); if (Math.abs(q2[0]) < l.hw + m && Math.abs(q2[1]) < l.hd + m) return l; } }
      return null; }
    // every tagged doorway that leads somewhere, worked out before anything is built (js below: the walls keep them clear - a
    // wing's sealing lines can cross another wing's doorway): per part and storey in the part's frame, and all of them in world
    var DOORW = {}, GP = [], DROPS = [], DEAD = [], ALLD = [];
    S.parts.forEach(function (part) {
      var ang = part.ang || 0, ca = Math.cos(ang), sa = Math.sin(ang);
      function W(x, z) { return [x * ca + z * sa, -x * sa + z * ca]; }
      part.levels.forEach(function (L) { var y = L.y, yd = y;
          var DP = [], DC = [];
          // (v468) the floor a doorway stands on: a re-levelled room's (Portora House's west half, 0.88 m under its storey)
          var ZD = (S.zones || []).filter(function (t) { return t[0] === part.id && Math.abs(t[1] - y) < 0.01; });
          function floorOf(lx, lz) { for (var q = 0; q < ZD.length; q++) { var t = ZD[q]; if (lx > t[2] && lx < t[4] && lz > t[3] && lz < t[5]) return t[6]; } return y; }
          function sideOK(lx, lz) {   // somewhere to stand at this level: a floor (this wing's or another's), a stair's head or foot, the ground
            if (L.floor.some(function (f) { return lx > f[0] && lx < f[2] && lz > f[1] && lz < f[3]; })) return true;
            var wc = W(lx, lz);
            if ((S.stairs || []).some(function (st) { if (!st.r || (Math.abs(st.y1 - yd) > 0.45 && Math.abs(st.y0 - yd) > 0.45)) return false; var r = st.r;
              return st.part === part.id && lx > r[0] - 0.1 && lx < r[2] + 0.1 && lz > r[1] - 0.1 && lz < r[3] + 0.1; })) return true;
            if (S.parts.some(function (q) { if (q === part) return false; var a2 = q.ang || 0, c2 = Math.cos(a2), s2 = Math.sin(a2), qx = wc[0] * c2 - wc[1] * s2, qz = wc[0] * s2 + wc[1] * c2;
              return q.levels.some(function (M) { return Math.abs(M.y - y) < 0.1 && (M.floor || []).some(function (f) { return f && qx > f[0] && qx < f[2] && qz > f[1] && qz < f[3]; }); }); })) return true;
            var t = groundAt(wc[0], wc[1]); return t > yd - 0.45 && t < yd + 0.3; }
          (L.doors || []).forEach(function (d) { var w = d[2] - d[0], h = d[3] - d[1], along = w >= h, len = along ? w : h;
            if (len < 0.6 || len > 3.2 || Math.min(w, h) > (part.kind === 'nb' ? 0.8 : 1.5)) return;   // (v235: a doorway through the old houses' thick masonry - Portora House, Steele Hall - is a doorway too)
            var cx = (d[0] + d[2]) / 2, cz = (d[1] + d[3]) / 2, n = along ? [0, 1] : [1, 0], o = Math.min(w, h) / 2 + 0.75; yd = floorOf(cx, cz);
            // (a few points each side: the plans' floors come in strips, and a single point can fall between two)
          function sideAny(sg) { return [[0, 0], [0.2, 0], [-0.2, 0], [0, 0.15], [0, -0.15]].some(function (e) { var t = n[1] ? [e[0], e[1]] : [e[1], e[0]];
            return sideOK(cx + n[0] * sg * o + t[0] * (n[1] ? 1 : 0) + (n[0] ? 0 : 0), cz + n[1] * sg * o + t[1]) || sideOK(cx + n[0] * sg * o + e[1], cz + n[1] * sg * o + e[0]); }); }
          var okA = sideAny(1), okB = sideAny(-1);
          ALLD.push({ part: part, y: y, yf: yd, r: d, c: W(cx, cz), qa: W(cx + n[0] * o, cz + n[1] * o), qb: W(cx - n[0] * o, cz - n[1] * o), ang: ang });
          if (okA !== okB) {   // a doorway from a floor out over a drop (a door to something not built - a balcony, a fire stair): glazed, no leaf
            var q = okA ? [cx - n[0] * o, cz - n[1] * o] : [cx + n[0] * o, cz + n[1] * o], wq = W(q[0], q[1]);
            if (groundAt(wq[0], wq[1]) < yd - 1.0 || (y > -0.1 && inLWell(wq[0], wq[1]))) DROPS.push({ part: part, y: y, yf: yd, r: d, c: W(cx, cz), q: wq, ang: ang });   // (v270: the light well's doors at the ground floor look down into it)
          }
          if (!okA && !okB) DEAD.push({ y: y, yf: yd, c: W(cx, cz), qa: W(cx + n[0] * o, cz + n[1] * o), qb: W(cx - n[0] * o, cz - n[1] * o) });
          if (!okA || !okB) return;
            DP.push(along ? [d[0] + 0.12, cz - 0.95, d[2] - 0.12, cz + 0.95] : [cx - 0.95, d[1] + 0.12, cx + 0.95, d[3] - 0.12]);
            DC.push({ r: along ? [d[0] + 0.05, -1e9, d[2] - 0.05, 1e9] : [-1e9, d[1] + 0.05, 1e9, d[3] - 0.05], c: [cx, cz], along: along, n: o, len: len }); });
        DOORW[part.id + ':' + y] = { DP: DP, DC: DC };
        DC.forEach(function (dc) { var c = W(dc.c[0], dc.c[1]), u = dc.along ? [ca, -sa] : [sa, ca], n = [-u[1], u[0]], d = dc.d;
          GP.push({ y: y, c: c, u: u, n: n, hl: dc.len / 2 - 0.12, hn: 0.95 }); });
      });
    });
    function inGP(wx, wz, y) { return GP.some(function (g) { if (Math.abs(g.y - y) > 0.1) return false; var dx = wx - g.c[0], dz = wz - g.c[1];
      return Math.abs(dx * g.u[0] + dz * g.u[1]) < g.hl && Math.abs(dx * g.n[0] + dz * g.n[1]) < g.hn; }); }
    // every floor slab's top, any wing's: a wall or panel whose top stops in the plane of a floor built over it shows no top face
    // there (its top and the floor's fought for the same pixels - bands of the wall tops below crawling along the foot of every
    // wall upstairs as you walked)
    var SLABS = []; S.parts.forEach(function (q) { var a = q.ang || 0, c2 = Math.cos(a), s2 = Math.sin(a); q.levels.forEach(function (M) { SLABS.push({ y: M.y, c: c2, s: s2, f: M.floor || [] }); }); });
    function slabOver(wx, wz, yy) { for (var i = 0; i < SLABS.length; i++) { var s = SLABS[i]; if (Math.abs(s.y - yy) > 0.03) continue;
      var lx = wx * s.c - wz * s.s, lz = wx * s.s + wz * s.c;
      for (var k = 0; k < s.f.length; k++) { var f = s.f[k]; if (f && lx > f[0] - 0.05 && lx < f[2] + 0.05 && lz > f[1] - 0.05 && lz < f[3] + 0.05) return true; } } return false; }
    S.parts.forEach(function (part) {
      var ang = part.ang || 0, ca = Math.cos(ang), sa = Math.sin(ang);
      function W(x, z) { return [x * ca + z * sa, -x * sa + z * ca]; }
      // a box in this part's frame (x0..x1, z0..z1 local), y0..y1
      function box(b, x0, z0, x1, z1, y0, y1, col, mat, solid, kind, prim) {
        if (x1 - x0 < 1e-3 || z1 - z0 < 1e-3 || y1 - y0 < 1e-3) return;
        var c = W((x0 + x1) / 2, (z0 + z1) / 2);
        if (b === B && (col === COL.brick || col === COL.buff)) { var fs = nbFacade(c[0], c[1], y0, y1);
          fs.forEach(function (f, i) { box(b, x0, z0, x1, z1, f[0], f[1], f[2], f[3], solid && i === 0, kind, prim); });
          if (solid && fs.length > 1) cols.add(c[0], c[1], (x1 - x0) / 2, (z1 - z0) / 2, ang, y0, y1, kind);
          return; }
        if (prim === PRIMS.topSides && b === B && y1 - y0 > 0.3 && slabOver(c[0], c[1], y1)) prim = PRIMS.sides;
        var g0 = b.count, f0 = b.fine ? b.fine.count : 0;
        if (prim === PRIMS.topSides && b === B && (kind === 0 || kind === 1 || kind === undefined) && y1 - y0 > 0.02) {
          // (v235: a wall's top set 4 mm down inside its own sides. Tops level with a floor running over part of them - an outside
          //  wall whose middle is past the slab's edge, Level B1's walls under the ground floor, a wall under a scrap of floor
          //  filling a gap - lay in the floor's plane and fought it in the depth buffer: dark brick and plaster lines flickering
          //  through the floor tiles all over the school. Where nothing is over it, the 4 mm cannot be seen; the top goes in the
          //  main mesh even for a thin wall, never only near by, so a wall is never open-topped from the air)
          b.add(PRIMS.sides, M4.trs(c[0], (y0 + y1) / 2, c[1], ang, x1 - x0, y1 - y0, z1 - z0), col, mat);
          var fb = b.fine; b.fine = null; b.add(PRIMS.top, M4.trs(c[0], y1 - 0.0045, c[1], ang, x1 - x0, 0.001, z1 - z0), col, mat); b.fine = fb;
        } else
        b.add(prim || P.box(), M4.trs(c[0], (y0 + y1) / 2, c[1], ang, x1 - x0, y1 - y0, z1 - z0), col, mat);
        GEOP.push([b, g0, b.count]); if (b.fine && b.fine.count > f0) GEOP.push([b.fine, f0, b.fine.count]);
        if (solid) cols.add(c[0], c[1], (x1 - x0) / 2, (z1 - z0) / 2, ang, y0, y1, kind);
      }
      info.parts[part.id] = { ang: ang, W: W };
      var ext = EXT[part.kind], fm = FLOORM[part.kind];
      var CEILM = part.kind === 'nb' ? MT.ceiling : MT.ceilPlain, SOFFIT = hex('#e4e0d8');   // (the new build's suspended ceilings; the old houses' plain plaster)
      // (a parapet of another wing's roof edge standing in a curved stair's well: not built - it stood across the flights)
      var angOf0 = {}; S.parts.forEach(function (q) { angOf0[q.id] = q.ang || 0; });
      function overUStair(r) { var c = W((r[0] + r[2]) / 2, (r[1] + r[3]) / 2);
        return (S.stairs || []).some(function (st) { if (st.type !== 'ucurve') return false; var a2 = angOf0[st.part] || 0, q = [c[0] * Math.cos(a2) - c[1] * Math.sin(a2), c[0] * Math.sin(a2) + c[1] * Math.cos(a2)];
          q = ucInv(st, q[0], q[1]); return q[0] > st.x0 - 0.5 && q[0] < st.c[0] + st.ro + 0.5 && Math.abs(q[1] - st.c[1]) < st.ro + 0.5; }); }
      // a curved stair may be turned in its part's frame by quarter turns about its centre (st.q, each a quarter turn from +x towards +z):
      //  it is laid out as if its legs ran along x from x0 with the half turn at the +x end, then turned
      //  (st.m: mirrored across its length first - the leg on the -z side climbs first)
      //  (v222: st.rot - turned on by any angle after that, the same way round: a stair laid square to the world in a wing that is not)
      function ucF(st, x, z) { var k = (((st.q || 0) % 4) + 4) % 4, c = st.c, dx = x - c[0], dz = (z - c[1]) * (st.m ? -1 : 1), t;
        for (var i = 0; i < k; i++) { t = dx; dx = -dz; dz = t; }
        if (st.rot) { var cr = Math.cos(st.rot), sr = Math.sin(st.rot); t = dx * cr - dz * sr; dz = dx * sr + dz * cr; dx = t; }
        return [c[0] + dx, c[1] + dz]; }
      function ucInv(st, x, z) { var k = (((st.q || 0) % 4) + 4) % 4, c = st.c, dx = x - c[0], dz = z - c[1], t;
        if (st.rot) { var cr = Math.cos(st.rot), sr = Math.sin(st.rot); t = dx * cr + dz * sr; dz = -dx * sr + dz * cr; dx = t; }
        for (var i = 0; i < k; i++) { t = dx; dx = dz; dz = -t; } return [c[0] + dx, c[1] + dz * (st.m ? -1 : 1)]; }
      function ucRect(st, r) { if (!st.q && !st.m && !st.rot) return r; var a2 = ucF(st, r[0], r[1]), b2 = ucF(st, r[2], r[3]); return [Math.min(a2[0], b2[0]), Math.min(a2[1], b2[1]), Math.max(a2[0], b2[0]), Math.max(a2[1], b2[1])]; }
      BC.ucF = ucF; BC.ucInv = ucInv;
      // a curved stair's treads as rectangles: its two legs, and its half turn in slices
      function ucHoles(st) { var c = st.c, ri = st.ri, ro = st.ro, xb = st.xb != null ? st.xb : st.x0, out = [[st.x0, c[1] + ri - 0.02, c[0], c[1] + ro + 0.02], [xb, c[1] - ro - 0.02, c[0], c[1] - ri + 0.02]], n = 10;
        for (var i = 0; i < n; i++) { var xa = c[0] + ro * i / n, xb = c[0] + ro * (i + 1) / n, dxa = xa - c[0], dxb = xb - c[0];
          var zo = Math.sqrt(Math.max(0, ro * ro - dxa * dxa)) + 0.02, zi = dxb < ri ? Math.sqrt(Math.max(0, ri * ri - dxb * dxb)) - 0.02 : 0;
          out.push([xa, c[1] + zi, xb, c[1] + zo]); out.push([xa, c[1] - zo, xb, c[1] - zi]); }
        if (st.xb != null) out.shift();   // (legs of different lengths: the first, long leg is still low under the floor above - only the turn and the second leg open it)
        if (st.rot) {   // (turned by an odd angle: the floor opened in 0.2 m squares of the part's frame over those treads)
          // (v325: a square is opened if its middle is within 0.16 m of the treads - the legs' rectangles, and the true ring of the turn,
          //  not the rectangles sliced round it, whose corners stood out past the ring of floor laid back round the turn and left holes)
          var legs = out.slice(0, st.xb != null ? 1 : 2), inStair = function (lq) { if (legs.some(function (r) { return lq[0] >= r[0] - 0.16 && lq[0] <= r[2] + 0.16 && lq[1] >= r[1] - 0.16 && lq[1] <= r[3] + 0.16; })) return true;
            var dx = lq[0] - c[0], dz = lq[1] - c[1], rr = Math.hypot(Math.max(0, dx), dz); return dx >= -0.16 && rr <= ro + 0.16 && rr >= ri - 0.16; };
          var G = 0.2, RG = [], cnr = []; out.forEach(function (r) { [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]]].forEach(function (p) { cnr.push(ucF(st, p[0], p[1])); }); });
          var bx0 = Math.min.apply(null, cnr.map(function (p) { return p[0]; })), bx1 = Math.max.apply(null, cnr.map(function (p) { return p[0]; })), bz0 = Math.min.apply(null, cnr.map(function (p) { return p[1]; })), bz1 = Math.max.apply(null, cnr.map(function (p) { return p[1]; }));
          for (var gz = Math.floor(bz0 / G) * G; gz < bz1; gz += G) { var run = null;
            for (var gx = Math.floor(bx0 / G) * G; gx < bx1 + G; gx += G) { var lq = ucInv(st, gx + G / 2, gz + G / 2), on = gx < bx1 && inStair(lq);
              if (on && run === null) run = gx; else if (!on && run !== null) { RG.push([run, gz, gx, gz + G]); run = null; } } }
          return RG; }
        return out.map(function (r) { return ucRect(st, r); }); }
      // a room that must not be seen into (toilets, changing rooms, showers, hygiene and medical rooms), by the room schedule
      var PRIV = /\bWC\b|Toilet|Changing|Shower|Hygiene|Hyg\.|Medical|Medic/i;
      function privAt(lx, lz, y) { var w = W(lx, lz), best = null, bd = 1e9;
        (S.rooms || []).forEach(function (r) { if (Math.abs(r[2] - y) > 0.5) return; var b = r[4];
          if (b && (w[0] < b[0] || w[0] > b[2] || w[1] < b[1] || w[1] > b[3])) return; var d = Math.hypot(r[0] - w[0], r[1] - w[1]); if (!b && d > 3) return; if (d < bd) { bd = d; best = r; } });
        return !!best && PRIV.test(best[3]); }
      // stair holes in the floors above them
      var holes = {};
      (S.stairs || []).forEach(function (st) {
        if (st.part !== part.id || st.ext) return;
        var hl = holes[st.y1] || (holes[st.y1] = []);
        if (st.type === 'ucurve') { ucHoles(st).forEach(function (q) { hl.push(q); }); return; }   // (a curved stair: the floor above opened over its treads only - its core and the corners outside its curve stay floored)
        var r = st.r || st.cut; hl.push(r);
      });
      LIFTS.forEach(function (l) { var lc = Math.cos(l.a), ls = Math.sin(l.a), same = Math.abs(l.a - ang) < 0.01, sh = same || !l.a ? 0 : 0.45;   // (in another wing's frame: the box inside the turned shaft)
        var q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (e) { var u = e[0] * (l.hw - sh), v = e[1] * (l.hd - sh), X = l.cx + u * lc + v * ls, Z = l.cz - u * ls + v * lc; return [X * ca - Z * sa, X * sa + Z * ca]; });
        var r = [Math.min.apply(null, q.map(function (p) { return p[0]; })), Math.min.apply(null, q.map(function (p) { return p[1]; })),
                 Math.max.apply(null, q.map(function (p) { return p[0]; })), Math.max.apply(null, q.map(function (p) { return p[1]; }))];
        l.stops.slice(1).forEach(function (y) { (holes[y] || (holes[y] = [])).push(r); }); });
      // (no Level 00 floor over the courtyard steps: the sheets carry the lobby's and the classroom's floors out across them)
      (function () { var P4 = [[ST_X0, ST_Z0], [ST_X1, ST_Z0], [ST_X1, ST_Z1], [ST_X0, ST_Z1]].map(function (q) { var w = nbw(q[0], q[1]); return [w[0] * ca - w[1] * sa, w[0] * sa + w[1] * ca]; });
        var x0 = Math.min.apply(null, P4.map(function (q) { return q[0]; })), x1 = Math.max.apply(null, P4.map(function (q) { return q[0]; })), z0 = Math.min.apply(null, P4.map(function (q) { return q[1]; })), z1 = Math.max.apply(null, P4.map(function (q) { return q[1]; }));
        var hl = holes[0] || (holes[0] = []), G = 0.25;
        for (var hz = z0; hz < z1; hz += G) { var run = null;
          for (var hx = x0; hx < x1 + G; hx += G) { var w = W(hx + G / 2, hz + G / 2), on = hx < x1 && onCySteps(w[0], w[1]);
            if (on && run === null) run = hx; else if (!on && run !== null) { hl.push([run, hz, hx, hz + G]); run = null; } } } })();
      // (v238: no roof, no ceiling and no indoor floor over the light well - its paving and parapets are built with the parapets below;
      //  the roof is cut a little inside the walls' centre lines, the floor on them, so the steps of the cut stay inside the walls)
      if (part.kind === 'nb') (function () { var P4 = LWELL.map(function (q) { return [q[0] * ca - q[1] * sa, q[0] * sa + q[1] * ca]; });
        var x0 = Math.min.apply(null, P4.map(function (q) { return q[0]; })) - 0.2, x1 = Math.max.apply(null, P4.map(function (q) { return q[0]; })) + 0.2, z0 = Math.min.apply(null, P4.map(function (q) { return q[1]; })) - 0.2, z1 = Math.max.apply(null, P4.map(function (q) { return q[1]; })) + 0.2;
        var hF = holes[0] || (holes[0] = []), hR = holes[4.15] || (holes[4.15] = []), G = 0.1;
        [[hF, 0], [hR, 0.05]].forEach(function (e) { for (var hz = z0; hz < z1; hz += G) { var run = null;
          for (var hx = x0; hx < x1 + G; hx += G) { var w = W(hx + G / 2, hz + G / 2), on = hx < x1 && inLWell(w[0], w[1], e[1]);
            if (on && run === null) run = hx; else if (!on && run !== null) { e[0].push([run, hz, hx, hz + G]); run = null; } } } }); })();
      function inShaft(L, r) { var c = W((r[0] + r[2]) / 2, (r[1] + r[3]) / 2);
        if (liftAt(c[0], c[1], L.y, -0.02)) return true;
        if (Math.min(r[2] - r[0], r[3] - r[1]) > 0.16) return false;
        var q = [W(r[0], r[1]), W(r[2], r[3]), W(r[0], r[3]), W(r[2], r[1])];
        return !!liftAt(0, 0, L.y, 0.3, [Math.min(q[0][0], q[1][0], q[2][0], q[3][0]), Math.min(q[0][1], q[1][1], q[2][1], q[3][1]), Math.max(q[0][0], q[1][0], q[2][0], q[3][0]), Math.max(q[0][1], q[1][1], q[2][1], q[3][1])]); }
      function cutRects(rects, hs) {
        if (!hs || !hs.length) return rects;
        var out = rects;
        hs.forEach(function (h) {
          var next = [];
          out.forEach(function (r) {
            if (h[0] >= r[2] || h[2] <= r[0] || h[1] >= r[3] || h[3] <= r[1]) { next.push(r); return; }
            if (h[1] > r[1]) next.push([r[0], r[1], r[2], h[1]]);
            if (h[3] < r[3]) next.push([r[0], h[3], r[2], r[3]]);
            if (h[0] > r[0]) next.push([r[0], Math.max(r[1], h[1]), h[0], Math.min(r[3], h[3])]);
            if (h[2] < r[2]) next.push([h[2], Math.max(r[1], h[1]), r[2], Math.min(r[3], h[3])]);
          });
          out = next;
        });
        return out;
      }
      // anything drawn inside a stair (treads, balustrades) is the stair itself, built below
      function inStair(st, x, z) {
        if (st.type === 'ucurve') { var c = st.c, qq = ucInv(st, x, z); x = qq[0]; z = qq[1]; var d = Math.hypot(x - c[0], z - c[1]);
          if (x >= c[0] && d > st.ri - 0.2 && d < st.ro + 0.25) return true;
          var xb0 = st.xb != null ? st.xb : st.x0;
          return x < c[0] + 0.05 && ((x > st.x0 - 0.2 && z > c[1] + st.ri - 0.2 && z < c[1] + st.ro + 0.25) || (x > xb0 - 0.2 && z < c[1] - st.ri + 0.2 && z > c[1] - st.ro - 0.25)); }
        var r = st.r; return x > r[0] + 0.12 && x < r[2] - 0.12 && z > r[1] + 0.12 && z < r[3] - 0.12;
      }
      var allStairs = (S.stairs || []).filter(function (st) { return !st.ext; }), angOf = {}; S.parts.forEach(function (q) { angOf[q.id] = q.ang || 0; });
      function stairAt(L, r) {   // drawn inside a stair - its own part's or one in another wing's frame (the wings overlap at the lift)
        var x = (r[0] + r[2]) / 2, z = (r[1] + r[3]) / 2, w = W(x, z);
        return allStairs.some(function (st) { if (!(L.y >= st.y0 - 0.01 && L.y <= st.y1 + 0.01)) return false;
          if (st.part === part.id) return inStair(st, x, z);
          var c = Math.cos(angOf[st.part]), s = Math.sin(angOf[st.part]); return inStair(st, w[0] * c - w[1] * s, w[0] * s + w[1] * c); }); }
      // a wall drawn inside a stair's outline is dropped (treads, nosings and the lines between flights come through as walls),
      // except the stairwell's own enclosure: a wall along the outline's edge, parallel to it, or round a curved stair's outer
      // edge or its lift - those were going too, leaving stairwells open to the outside
      function stairEdge(L, r) {
        var x = (r[0] + r[2]) / 2, z = (r[1] + r[3]) / 2, wv = W(x, z), al = (r[2] - r[0]) >= (r[3] - r[1]);
        return allStairs.some(function (st) { if (!(L.y >= st.y0 - 0.01 && L.y <= st.y1 + 0.01)) return false;
          var lx = x, lz = z, same = st.part === part.id;
          if (!same) { var c = Math.cos(angOf[st.part]), s = Math.sin(angOf[st.part]); lx = wv[0] * c - wv[1] * s; lz = wv[0] * s + wv[1] * c; if (Math.abs(angOf[st.part] - ang) > 0.01) return false; }
          if (!inStair(st, lx, lz)) return false;
          if (st.type === 'ucurve') { var cc = st.c, q3 = ucInv(st, lx, lz); lx = q3[0]; lz = q3[1]; var d = Math.hypot(lx - cc[0], lz - cc[1]);
            if (lx >= cc[0]) return d >= st.ro - 0.12 || d <= st.ri + 0.12;
            var dz = Math.abs(lz - cc[1]); return dz >= st.ro - 0.12 || dz <= st.ri + 0.12; }
          var q = st.r, m = 0.4;
          return al ? (Math.abs(lz - q[1]) < m || Math.abs(lz - q[3]) < m) : (Math.abs(lx - q[0]) < m || Math.abs(lx - q[2]) < m); }); }
      part.levels.forEach(function (L, li) {
        var y = L.y, h = L.h, top = y + h, upper = y > 0.1 || part.levels.some(function (M) { return M.y < y - 1; });   // (a slab with a storey under it is that storey's ceiling - Level B1's too)
        var TZ = (S.tall || []).filter(function (t) { return t[0] === part.id && Math.abs(t[1] - y) < 0.01; });
        var NL = part.levels[li + 1];   // a double-height hall rises only where nothing is built over it
        function covered(x, z) { return !!NL && NL.floor.some(function (f) { return x > f[0] && x < f[2] && z > f[1] && z < f[3]; }); }
        // under a re-levelled room on the storey above (Portora House's west rooms, lowered or raised to 74.70 m): this storey's
        //  walls, lintels and glazing stop at that room's floor, not at the storey's own top (they stood 26 cm proud of it as ridges)
        var ZUP = NL ? (S.zones || []).filter(function (t) { return t[0] === part.id && Math.abs(t[1] - NL.y) < 0.01; }) : [];
        // (v468) and under a storey that starts below this one's top - Portora House's second floor, +83.17 m on the architects'
        //  sections, inside the 4.6 m of the first floor's ranges and pavilions: under it the first floor's walls stop at its floor
        if (NL && NL.y < top - 0.01) (NL.extent || []).forEach(function (r) { ZUP.push([part.id, NL.y, r[0], r[1], r[2], r[3], NL.y]); });
        // (v468) and where the drawings stop a lower storey short of the next floor (S.caps) - under Portora House's east portico, whose
        //  floor is 0.45 m under the hall's
        if (NL) (S.caps || []).forEach(function (t) { if (t[0] === part.id && Math.abs(t[1] - NL.y) < 0.01) ZUP.push(t); });
        function capTop(r, t0) { var x = (r[0] + r[2]) / 2, z = (r[1] + r[3]) / 2;
          for (var q = 0; q < ZUP.length; q++) { var t = ZUP[q]; if (x > t[2] && x < t[4] && z > t[3] && z < t[5]) return Math.min(t0, t[6] - 0.003); } return t0; }   // (v468: 3 mm under the floor above - level with it, a wall's top showed through it in patches)
        function topAt(r, m) { var x = (r[0] + r[2]) / 2, z = (r[1] + r[3]) / 2; m = m || 0;
          for (var q = 0; q < TZ.length; q++) { var t = TZ[q]; if (x > t[2] - m && x < t[4] + m && z > t[3] - m && z < t[5] + m && !covered(x, z)) return y + t[6]; } return capTop(r, top); }
        function porchClip(ws) {   // drop what the plan draws inside the porches along the column line (z -7.6..-6.95), between their side walls
          var IN = [[-27.64, -20.78], [4.01, 10.77]], out = [];
          ws.forEach(function (w) { if (w[1] > -6.95 || w[3] < -7.6) { out.push(w); return; }
            var pcs = [w]; IN.forEach(function (I) { var nx = []; pcs.forEach(function (q) { if (q[2] <= I[0] || q[0] >= I[1]) { nx.push(q); return; }
              if (q[0] < I[0]) nx.push([q[0], q[1], I[0], q[3]].concat(q.slice(4))); if (q[2] > I[1]) nx.push([I[1], q[1], q[2], q[3]].concat(q.slice(4))); }); pcs = nx; });
            pcs.forEach(function (q) { if (q[2] - q[0] > 0.02) out.push(q); }); });
          // the porches' side walls are drawn as inside walls: their porch faces are the outside (stone render), lined within
          return out.map(function (w) { if (w[4] || w[3] <= -9.31 || w[1] >= -6.8) return w;
            var f = Math.abs(w[2] + 27.64) < 0.06 || Math.abs(w[2] - 4.01) < 0.06 ? 2 : Math.abs(w[0] + 20.78) < 0.06 || Math.abs(w[0] - 10.77) < 0.06 ? 1 : 0;
            return f ? w.slice(0, 4).concat([f], w.slice(5)) : w; }); }
        // a rect cut at the edges of the double-height halls (grown by m): each piece with the height it rises to - the hall's own
        // where it is inside one (and nothing is built over it), the storey's elsewhere. (A roof, wall or parapet that runs past a
        // hall's edge no longer takes the hall's height all along its length.)
        function zsplit(r, m) {
          var out = [], rest = [r];
          TZ.forEach(function (t) { var zr = [t[2] - m, t[3] - m, t[4] + m, t[5] + m], next = [];
            rest.forEach(function (q) { var ix = [Math.max(q[0], zr[0]), Math.max(q[1], zr[1]), Math.min(q[2], zr[2]), Math.min(q[3], zr[3])];
              if (ix[2] - ix[0] > 0.01 && ix[3] - ix[1] > 0.01 && !covered((ix[0] + ix[2]) / 2, (ix[1] + ix[3]) / 2)) {
                out.push([ix.concat(q.slice(4)), y + t[6], t]);
                cutRects([q.slice(0, 4)], [zr]).forEach(function (p) { if (p[2] - p[0] > 0.01 && p[3] - p[1] > 0.01) next.push(p.concat(q.slice(4))); });
              } else next.push(q); });
            rest = next; });
          rest.forEach(function (q) { var pcs = [q];   // (and under a re-levelled room above: that part stops at the room's floor)
            ZUP.forEach(function (t) { var zr = [t[2], t[3], t[4], t[5]], nx = [];
              pcs.forEach(function (p) { var ix = [Math.max(p[0], zr[0]), Math.max(p[1], zr[1]), Math.min(p[2], zr[2]), Math.min(p[3], zr[3])];
                if (ix[2] - ix[0] > 0.01 && ix[3] - ix[1] > 0.01 && t[6] < top) { out.push([ix.concat(p.slice(4)), t[6] - 0.003, null]);
                  cutRects([p.slice(0, 4)], [zr]).forEach(function (c) { if (c[2] - c[0] > 0.01 && c[3] - c[1] > 0.01) nx.push(c.concat(p.slice(4))); }); }
                else nx.push(p); });
              pcs = nx; });
            pcs.forEach(function (p) { out.push([p, top, null]); }); });
          return out; }
        var RAISED = [];   // (hall walls risen to a hall's height: checked round each hall's edge below)
        // floors re-levelled on the plans (Portora House rooms lowered from 74.96 m / raised from 74.21 m to 74.70 m, to meet the
        // new build's Level 01): [x0, z0, x1, z1, y]
        var ZN = (S.zones || []).filter(function (t) { return t[0] === part.id && Math.abs(t[1] - y) < 0.01; }).map(function (t) { return [t[2], t[3], t[4], t[5], t[6]]; });
        var ylow = ZN.reduce(function (m, t) { return Math.min(m, t[4]); }, y);
        function nearZone(r, m) { return ZN.some(function (t) { return r[0] < t[2] + m && r[2] > t[0] - m && r[1] < t[3] + m && r[3] > t[1] - m; }); }
        function zoneY(x, z) { for (var q = 0; q < ZN.length; q++) { var t = ZN[q]; if (x > t[0] && x < t[2] && z > t[1] && z < t[3]) return t[4]; } return y; }
        // walls: full storey height; the outside face in the building's facing material, the inside plastered
        var EM = ext[0], EC = (part.kind === 'nb' && upper) ? ext[3] : ext[1];
        // the new build's windows, as on the architects' elevations (Isherwood & Ellis, non-material change sheets): punched windows,
        // not floor to ceiling - a metal cill 0.45 m up, a dark solid panel to 1.1 m, the glass (an opening light beside a fixed one)
        // to 3.1 m, a louvred vent over it up to the head at 3.75 m. r: the opening through the wall's thickness; ax: it runs along x
        // (v278: or, read off the elevation window by window (tools/elev), sp = [cill, top of the dark panel, top of the glass, head])
        function nbWin(r, ax, y0, head, sp) {
          var c = ax ? (r[1] + r[3]) / 2 : (r[0] + r[2]) / 2, s = y0 + 0.45, p = y0 + 1.1, gt = Math.min(y0 + 3.1, head - 0.3);
          if (sp) { s = y0 + sp[0]; p = y0 + Math.max(sp[0], sp[1]); gt = y0 + sp[2]; head = y0 + sp[3]; }
          function pl(a, b, col, mat, th, gl) { if (b - a < 0.005) return; var q = ax ? [r[0], c - th, r[2], c + th] : [c - th, r[1], c + th, r[3]];
            if (gl) box(G, q[0], q[1], q[2], q[3], a, b, col, mat, false); else box(B, q[0], q[1], q[2], q[3], a, b, col, mat, false, 0, PRIMS.topSides); }
          box(B, r[0], r[1], r[2], r[3], s - 0.05, s, COL.frame, MT.metal, false, 0, PRIMS.topSides);   // the cill
          if (p - s > 0.06) { pl(s, p - 0.03, WPANEL, MT.metal, 0.03); pl(p - 0.03, p + 0.03, COL.frame, MT.metal, 0.04); }
          pl(p + 0.03, gt - 0.03, COL.glass, MT.glass, 0.03, true);
          if (head - gt > 0.1) { pl(gt - 0.03, gt + 0.03, COL.frame, MT.metal, 0.04); pl(gt + 0.03, head - 0.06, WLOUV, MT.metal, 0.03);
            for (var ly = gt + 0.12; ly < head - 0.12; ly += 0.12) pl(ly, ly + 0.025, WSLAT, MT.metal, 0.045); }   // (the louvre's blades)
          box(B, r[0], r[1], r[2], r[3], head - 0.06, head, COL.frame, MT.metal, false, 0, PRIMS.sides);   // the head
          var wl = ax ? r[2] - r[0] : r[3] - r[1];
          if (wl > 1.2) { var m = (ax ? r[0] : r[1]) + wl * 0.5;   // (the mullion between the opening light and the fixed one)
            if (ax) box(B, m - 0.03, c - 0.04, m + 0.03, c + 0.04, p + 0.03, gt - 0.03, COL.frame, MT.metal, false, 0, PRIMS.sides);
            else box(B, c - 0.04, m - 0.03, c + 0.04, m + 0.03, p + 0.03, gt - 0.03, COL.frame, MT.metal, false, 0, PRIMS.sides); } }
        // (an upper storey's outside walls with no storey built under them stand on the ground, as Portora House's west wing does)
        // (any wing's lower storeys: the wings overlap where they meet)
        var LOW = []; S.parts.forEach(function (q) { var a = q.ang || 0; q.levels.forEach(function (M) { if (M.y < y - 0.1) LOW.push([M, Math.cos(a), Math.sin(a)]); }); });
        // the underside of a slab: a room's ceiling where a storey is built under it; where nothing is (the undercroft walkway
        //  round the lower courtyard, an overhang over the plaza) it is outdoors - a plain painted soffit, no ceiling tiles or panels
        function roomBelow(px, pz) { var c = W(px, pz);
          if (Math.abs(y) < 0.5 && polyDist(c[0], c[1], CY_LOW) < -0.1) return false;   // (the lower courtyard, which runs on under the wings: outdoors)
          return LOW.some(function (e) { var M = e[0], cx = c[0] * e[1] - c[1] * e[2], cz = c[0] * e[2] + c[1] * e[1];
            return M.floor.some(function (q) { return cx > q[0] - 0.05 && cx < q[2] + 0.05 && cz > q[1] - 0.05 && cz < q[3] + 0.05; }); }); }
        function ceilUnder(f, fy) {
          var allIn = true;
          for (var sx = 0; sx <= 1.0001 && allIn; sx += Math.min(1, 2.5 / Math.max(0.1, f[2] - f[0]))) for (var sz = 0; sz <= 1.0001 && allIn; sz += Math.min(1, 2.5 / Math.max(0.1, f[3] - f[1])))
            if (!roomBelow(f[0] + (f[2] - f[0]) * Math.min(1, Math.max(0, sx)) * 0.999 + 0.0005, f[1] + (f[3] - f[1]) * Math.min(1, Math.max(0, sz)) * 0.999 + 0.0005)) allIn = false;
          if (allIn) { box(B, f[0], f[1], f[2], f[3], fy - 0.25, fy, COL.ceiling, CEILM, false, 0, PRIMS.bottom); return; }
          var nx = Math.max(1, Math.round((f[2] - f[0]) / 0.5)), nz = Math.max(1, Math.round((f[3] - f[1]) / 0.5)), dx = (f[2] - f[0]) / nx, dz = (f[3] - f[1]) / nz;
          for (var j = 0; j < nz; j++) { var run = 0, cls0 = null;
            for (var i = 0; i <= nx; i++) { var cl = i < nx ? roomBelow(f[0] + (i + 0.5) * dx, f[1] + (j + 0.5) * dz) : null;
              if (cl !== cls0) { if (cls0 !== null) box(B, f[0] + run * dx, f[1] + j * dz, f[0] + i * dx, f[1] + (j + 1) * dz, cls0 ? fy - 0.25 : fy - 0.247, fy, cls0 ? COL.ceiling : SOFFIT, cls0 ? CEILM : MT.render, false, 0, PRIMS.bottom); run = i; cls0 = cl; } } }   // (v235: the outdoor soffit 3 mm up: where two slabs' pieces overlap, a room's ceiling is seen, not the two flickering)
        }
        // (v281) the length of an upper outside wall with nothing built under it, where the rest of it has: Portora House's north wall
        //  runs on west over the open ground beside the house (its west wing's upper floor reaches past the ground floor) - the whole
        //  wall had stopped at its floor, and you walked in under the house. Each 0.5 m of it is tested; the bare runs get a wall
        //  from the ground up to the floor
        function footUnder(w) { var al = (w[2] - w[0]) > (w[3] - w[1]), L0 = al ? w[0] : w[1], L1 = al ? w[2] : w[3], n = Math.max(2, Math.round((L1 - L0) / 0.5)), st = (L1 - L0) / n, run = -1;
          function piece(a, b) { return al ? [a, w[1], b, w[3]] : [w[0], a, w[2], b]; }
          for (var i = 0; i <= n; i++) { var bare = i < n && !builtBelow(piece(L0 + i * st + 0.02, L0 + (i + 1) * st - 0.02));
            if (bare && run < 0) run = i; if (!bare && run >= 0) { var r = piece(L0 + run * st - (run > 0 ? 0.45 : 0), L0 + i * st + (i < n ? 0.45 : 0)), t = tmin(r) - 0.15;   /* (on into the built part by the test's own 0.4 m reach: no slit left at the corner) */ if (t < y - 0.05) box(B, r[0], r[1], r[2], r[3], t, y, EC, EM, true, 1, PRIMS.topSides); run = -1; } } }
        function builtBelow(w) {   // (anything of a lower storey under the wall - at its middle, ends or quarter points: a wall partly over a
          //  stair core or basement must not hang down into it)
          var al = (w[2] - w[0]) > (w[3] - w[1]);
          // (over an open undercroft the upper storey's outside walls stop at its floor: the Level 00 sheet leaves the ground under
          //  the Computer Graphics room open - the covered way north of the link, where its doors 0004-0006 come out)
          var wc = W((w[0] + w[2]) / 2, (w[1] + w[3]) / 2), uc = [wc[0] * Math.cos(-0.3141592653589793) - wc[1] * Math.sin(-0.3141592653589793), wc[0] * Math.sin(-0.3141592653589793) + wc[1] * Math.cos(-0.3141592653589793)];
          if (y > 2 && uc[0] > -33.3 && uc[0] < -18.8 && uc[1] > -130.0 && uc[1] < -121.2) return true;
          // (v433: and the first floor's edge over the west entrance's porch - the Level 00 sheet has the porch open to its door)
          if (y > 2 && part.id === 'nb0' && wc[0] > 7.2 && wc[0] < 11.9 && wc[1] > -63.0 && wc[1] < -62.1) return true;   // (its north side too: the sheet draws only the slab edge over it, on columns - open to the north)
          // (and Level 00 over the lower courtyard: the undercroft walkway, the overhang along the wing's B1 rooms, the deck)
          if (Math.abs(y) < 0.5 && polyDist(wc[0], wc[1], CY_LOW) < 0.35) return true;   // (on its edge too: the Chemistry Classroom's south wall over the foot of the steps)
          for (var s = 0; s <= 4; s++) { var u = s / 4, c = W(al ? w[0] + (w[2] - w[0]) * u : (w[0] + w[2]) / 2, al ? (w[1] + w[3]) / 2 : w[1] + (w[3] - w[1]) * u);
            if (LOW.some(function (e) { var M = e[0], cx = c[0] * e[1] - c[1] * e[2], cz = c[0] * e[2] + c[1] * e[1];
              return M.floor.concat(M.walls).some(function (q) { return cx > q[0] - 0.4 && cx < q[2] + 0.4 && cz > q[1] - 0.4 && cz < q[3] + 0.4; }); })) return true; }
          return false; }
        // the lowest ground along a wall (five points down its length): where nothing is built under a wall it goes down to that
        function tmin(r) { var al = (r[2] - r[0]) > (r[3] - r[1]), m = 1e9;
          for (var s = 0; s <= 4; s++) { var u = s / 4, c = W(al ? r[0] + (r[2] - r[0]) * u : (r[0] + r[2]) / 2, al ? (r[1] + r[3]) / 2 : r[1] + (r[3] - r[1]) * u); m = Math.min(m, terrain(c[0], c[1])); }
          return m; }
        // (Portora House's porticoes: the plan draws each column as a little wall; the columns are built with the front instead)
        var WL = L.walls; if (part.id === 'ph' && Math.abs(y - 3.43) < 0.01) WL = porchClip(L.walls);
        if (part.id === 'sh' && Math.abs(y - 4.15) < 0.01) {   // (v469: Steele Hall's upstairs windows - the wall cut, the glazing in)
          // (first the long walls made whole: the upper sheet leaves gaps in them - here the elevations draw plain wall or a window)
          [[-60.498, -59.583, [[-35.12, -17.188], [-12.667, -8.755]], 1], [-50.947, -50.033, [[-27.551, -8.755]], 2]].forEach(function (fc) {
            var on = WL.filter(function (w) { return Math.min(w[2], fc[1]) - Math.max(w[0], fc[0]) > 0.3 && w[3] - w[1] > w[2] - w[0]; }).map(function (w) { return [w[1], w[3]]; }).sort(function (p, q) { return p[0] - q[0]; });
            fc[2].forEach(function (rg) { var z = rg[0]; on.concat([[rg[1], rg[1]]]).forEach(function (iv) { var e = Math.min(iv[0], rg[1]); if (e - z > 0.05) WL = WL.concat([[fc[0], z, fc[1], e, fc[3], 'v469 fill']]); z = Math.max(z, iv[1]); }); }); });
          var WL2 = []; WL.forEach(function (w) { var pcs = [w];
            SH_UPWIN.forEach(function (q) { var z0 = q[2] - q[3] / 2, z1 = q[2] + q[3] / 2, nx = [];
              pcs.forEach(function (p) { if (!(p[0] < q[1] - 0.05 && p[2] > q[0] + 0.05 && p[3] - p[1] > p[2] - p[0] - 0.01 && p[1] < z1 && p[3] > z0)) { nx.push(p); return; }
                if (z0 - p[1] > 0.02) nx.push([p[0], p[1], p[2], z0].concat(p.slice(4))); if (p[3] - z1 > 0.02) nx.push([p[0], z1, p[2], p[3]].concat(p.slice(4))); });
              pcs = nx; });
            WL2 = WL2.concat(pcs); });
          WL = WL2; var shGlass = (L.glass || []).concat(SH_UPWIN.map(function (q) { return [q[0], q[2] - q[3] / 2, q[1], q[2] + q[3] / 2, 1]; }));
        }
        // (v322) the Steele Hall is double height south of its gallery: the upper sheet's line of the gallery front (drawn across the
        //  hall as a wall, with a doorway and its lintel) and the stubs of the posts on its side walls are not walls standing in the
        //  hall's air - js/steele.js builds the gallery's front, the posts and the walls' plaster
        function shVoid(w) { var cx = (w[0] + w[2]) / 2, cz = (w[1] + w[3]) / 2; return part.id === 'sh' && Math.abs(y - 4.15) < 0.05 && cx > -59.7 && cx < -50.9 && cz > -27.62 && cz < -8.9; }
        WL = WL.filter(function (w) { return !shVoid(w); });
        if (part.id === 'sh') WL = WL.map(function (w) { return (typeof w[5] === 'string' && /^v286 door into the hall/.test(w[5])) ? [w[0], w[1], -59.6, w[3], w[4], w[5]] : w; });   // (that door closed flush with the hall's wall, not standing out into it)
        // every doorway the plans tag that leads somewhere (a floor, an outside landing or the ground at its level on both sides)
        // is kept clear: the thin lines the drawings put across and beside an opening (frame and threshold lines, door swings
        // drawn as glass) and stubs in its way are left out, and where the tag sits in an uncut wall the opening is cut, with
        // the wall carried on above the door head
        var DW = DOORW[part.id + ':' + y] || { DP: [], DC: [] }, DP = DW.DP, DC = DW.DC;
        function onAnyFloor(lx, lz) {   // a floor at this storey here - this wing's or another's
          if (L.floor.some(function (f) { return lx > f[0] && lx < f[2] && lz > f[1] && lz < f[3]; })) return true;
          var wc = W(lx, lz);
          return S.parts.some(function (q) { if (q === part) return false; var a2 = q.ang || 0, c2 = Math.cos(a2), s2 = Math.sin(a2), qx = wc[0] * c2 - wc[1] * s2, qz = wc[0] * s2 + wc[1] * c2;
            return q.levels.some(function (M) { return Math.abs(M.y - y) < 0.1 && (M.floor || []).some(function (f) { return f && qx > f[0] - 0.15 && qx < f[2] + 0.15 && qz > f[1] - 0.15 && qz < f[3] + 0.15; }); }); }); }
        function inBldg(lx, lz) {   // inside the building here: a floor at this storey, or any storey of this house (a void, a hall's height), and not a portico
          if (part.id === 'ph' && (lz > -5.8 || (lz > -9.4 && ((lx > -27.69 && lx < -20.83) || (lx > 4.27 && lx < 10.51))))) return false;   // (in front of the front wall, and the porticoes)
          if (onAnyFloor(lx, lz) || stairAt(L, [lx - 0.01, lz - 0.01, lx + 0.01, lz + 0.01])) return true;
          return part.levels.some(function (M) { return (M.floor || []).some(function (f) { return lx > f[0] && lx < f[2] && lz > f[1] && lz < f[3]; }); }); }
        function faces4(w) { var cx = (w[0] + w[2]) / 2, cz = (w[1] + w[3]) / 2, IB = inBldg;
          // (v289/v291: Portora House - only a storey's own rooms are inside, and a face looking into a window's opening is the
          //  window's plastered reveal, not stone)
          if (part.id === 'ph') IB = function (lx, lz) { return (L.glass || []).concat(L.doors || []).some(function (g) { return lx > g[0] - 0.05 && lx < g[2] + 0.05 && lz > g[1] - 0.05 && lz < g[3] + 0.05; }) ||
            (L.floor || []).some(function (f) { return lx > f[0] && lx < f[2] && lz > f[1] && lz < f[3]; }) || stairAt(L, [lx - 0.01, lz - 0.01, lx + 0.01, lz + 0.01]); };
          if (IB !== inBldg) { var any = function (f) { return [0.2, 0.5, 0.8].some(f); }, X = function (u) { return w[0] + (w[2] - w[0]) * u; }, Z = function (u) { return w[1] + (w[3] - w[1]) * u; };
            return { px: any(function (u) { return IB(w[2] + 0.35, Z(u)); }), nx: any(function (u) { return IB(w[0] - 0.35, Z(u)); }), pz: any(function (u) { return IB(X(u), w[3] + 0.35); }), nz: any(function (u) { return IB(X(u), w[1] - 0.35); }) }; }
          return { px: IB(w[2] + 0.35, cz), nx: IB(w[0] - 0.35, cz), pz: IB(cx, w[3] + 0.35), nz: IB(cx, w[1] - 0.35) }; }
        function faceFix(w, f) {
          var al = (w[2] - w[0]) >= (w[3] - w[1]), th = (al ? w[3] - w[1] : w[2] - w[0]) / 2 + 0.35, cx = (w[0] + w[2]) / 2, cz = (w[1] + w[3]) / 2, np = 0, nm = 0;
          function ins(lx, lz) { return onAnyFloor(lx, lz) || stairAt(L, [lx - 0.01, lz - 0.01, lx + 0.01, lz + 0.01]); }
          [0.2, 0.5, 0.8].forEach(function (u) { var px = al ? w[0] + (w[2] - w[0]) * u : cx, pz = al ? cz : w[1] + (w[3] - w[1]) * u;
            if (al ? ins(px, pz + th) : ins(px + th, pz)) np++; if (al ? ins(px, pz - th) : ins(px - th, pz)) nm++; });
          if (np >= 2 && nm >= 2) return -1;
          if (np >= 2 && nm === 0) return al ? 3 : 1;
          if (nm >= 2 && np === 0) return al ? 4 : 2;
          return f; }
        function ovl(a, b) { var x0 = Math.max(a[0], b[0]), z0 = Math.max(a[1], b[1]), x1 = Math.min(a[2], b[2]), z1 = Math.min(a[3], b[3]); return x1 > x0 && z1 > z0 ? (x1 - x0) * (z1 - z0) : 0; }
        function inPassage(r, thin) { var A = (r[2] - r[0]) * (r[3] - r[1]), mn = Math.min(r[2] - r[0], r[3] - r[1]), mx = Math.max(r[2] - r[0], r[3] - r[1]);
          if (!(mn <= (thin || 0.08) || mx < 0.5)) return false;
          return DP.some(function (p) { return ovl(r, p) > 0.5 * A; }); }
        var LZ = [];   // the landing at each end of a stair (where its foot or head meets this floor) is kept clear in the same way: the stair
        // drawings' end lines, handrail stubs and nosings come through as slim pieces of wall across the way on and off
        (S.stairs || []).forEach(function (st) { if (st.part !== part.id || !st.r || (st.type !== 'switch' && st.type !== 'straight')) return;
          var r = st.r, xa = r[0], za = r[1], xb = r[2], zb = r[3], d = st.side, al = (d === 'W' || d === 'E'), Lr = al ? xb - xa : zb - za, Wd = al ? zb - za : xb - xa;
          function P2(u, v) { if (d === 'W') return [xa + u, za + v]; if (d === 'E') return [xb - u, za + v]; if (d === 'N') return [xa + v, za + u]; return [xa + v, zb - u]; }
          function zr(u0, u1) { var p = P2(u0, -0.1), q = P2(u1, Wd + 0.1); return [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])]; }
          if (Math.abs(st.y0 - y) < 0.1 || (st.type === 'switch' && Math.abs(st.y1 - y) < 0.1)) LZ.push(zr(-1.1, 0.12));
          if (st.type === 'straight' && Math.abs(st.y1 - y) < 0.1) LZ.push(zr(Lr - 0.12, Lr + 1.1)); });
        // (another wing's slim pieces - its sealing lines - standing in any doorway's passage are left out too)
        WL = WL.filter(function (w) { var mn = Math.min(w[2] - w[0], w[3] - w[1]), mx = Math.max(w[2] - w[0], w[3] - w[1]); if (!(mn <= 0.2 && mx < 2.5)) return true;
          var c = W((w[0] + w[2]) / 2, (w[1] + w[3]) / 2); return !inGP(c[0], c[1], y); });
        // (nothing of the sheets' lines stands on the courtyard steps: their treads, drawn at Level 00 and B1, read as glazing and walls)
        if (y < 0.1) WL = WL.filter(function (w) { var c = W((w[0] + w[2]) / 2, (w[1] + w[3]) / 2); return !onCySteps(c[0], c[1]); });
        // (thin lines and slim pieces - up to 0.2 m, a drawn leaf or frame - lose the part that crosses a doorway's passage)
        WL = [].concat.apply([], WL.map(function (w) { var mn = Math.min(w[2] - w[0], w[3] - w[1]), mx = Math.max(w[2] - w[0], w[3] - w[1]);
          if (!(mn <= 0.2 || mx < 0.5)) return [w];
          var hs = DP.concat(LZ).filter(function (p) { return ovl(w, p) > 0; }); if (!hs.length) return [w];
          return cutRects([w], hs).filter(function (q) { return Math.max(q[2] - q[0], q[3] - q[1]) > 0.12; }).map(function (q) { return q.concat(w.slice(4)); }); }));
        // an uncut wall across a tagged doorway: cut the door's width out of it (from the floor to the door head)
        var CUTS = [];
        WL = [].concat.apply([], WL.map(function (w) {
          var hit = DC.filter(function (dc) { var mn = Math.min(w[2] - w[0], w[3] - w[1]); if (mn <= 0.08) return false;
            var c = dc.c; if (!(c[0] > w[0] - 0.05 && c[0] < w[2] + 0.05 && c[1] > w[1] - 0.05 && c[1] < w[3] + 0.05)) return false;   // (the tag's centre in this wall)
            var wAlong = (w[2] - w[0]) >= (w[3] - w[1]); return wAlong === dc.along; });
          if (!hit.length) return [w];
          var rs = hit.map(function (dc) { var r = dc.r; return [Math.max(r[0], w[0] - 1), Math.max(r[1], w[1] - 1), Math.min(r[2], w[2] + 1), Math.min(r[3], w[3] + 1)]; });
          rs.forEach(function (r) { var q = [Math.max(r[0], w[0]), Math.max(r[1], w[1]), Math.min(r[2], w[2]), Math.min(r[3], w[3])]; if (q[2] > q[0] && q[3] > q[1]) CUTS.push(q.concat(w.slice(4))); });
          return cutRects([w], rs).map(function (q) { return q.concat(w.slice(4)); }); }));
        CUTS.forEach(function (q) { var top = y + h; if (top - (y + 2.15) > 0.05) box(B, q[0], q[1], q[2], q[3], y + 2.15, top, q[4] ? EC : COL.plaster, q[4] ? EM : MT.plaster, true, 1, PRIMS.topSides); });
        // ---- curved walls: the plans' curves come out of the drawings as stacks of thin raster strips, 5 cm each, every one a
        //      little longer or shorter than the last - built as boxes, a curve's faces were saw-toothed, jutting in and out. A stack
        //      is built instead as one smooth wall: both faces traced down the strips' ends, smoothed, and drawn as a continuous
        //      surface with smooth normals (the strips stay as its colliders) ----
        (function () {
          var skipW = WL.map(function (w0) { return (stairAt(L, w0) && !(Math.max(w0[2] - w0[0], w0[3] - w0[1]) > 0.6 && (w0[4] || Math.min(w0[2] - w0[0], w0[3] - w0[1]) > 0.12) && stairEdge(L, w0))) || inShaft(L, w0) || w0[5] === 'gapfill' || w0[5] === 'seal' || (ZN.length && nearZone(w0, 0.6)); });
          var ST = BC.wallStacks(WL, skipW); if (!ST.length) return;
          var drop = {};
          function V(px, pz, py, nx, nz, ny, col, mat) { var q = W(px, pz), nn = W(nx, nz); B.p.push(q[0], py, q[1]); B.n.push(nn[0], ny, nn[1]); B.c.push(col[0], col[1], col[2], 0); B.m.push(mat); B.count++; }
          ST.forEach(function (st) {
            var ax = st.ax, R = st.idx.map(function (i) { return WL[i]; }).sort(function (p0, q0) { return ax ? p0[0] - q0[0] : p0[1] - q0[1]; });
            var mid = R[Math.floor(R.length / 2)], fs = R.map(function (r) { return r[4] || 0; }).sort(), f = fs[Math.floor(fs.length / 2)];
            var yb = y; if (li === 0 || !builtBelow(mid)) yb = Math.min(yb, tmin(mid) - 0.15);
            var zp = zsplit(mid, 0.45), top = zp.length ? Math.max.apply(null, zp.map(function (pc) { return pc[1]; })) : y + h;
            // stations down the stack: the first strip's start, each strip's middle, the last strip's end; both faces' positions there
            var T = [], LO = [], HI = [];
            R.forEach(function (r) { T.push(ax ? (r[0] + r[2]) / 2 : (r[1] + r[3]) / 2); LO.push(ax ? r[1] : r[0]); HI.push(ax ? r[3] : r[2]); });
            function sm(A) { return A.map(function (v, i) { var s2 = 0, n2 = 0; for (var k = -2; k <= 2; k++) { var j = i + k; if (j < 0 || j >= A.length) continue; s2 += A[j]; n2++; } return s2 / n2; }); }
            function env(A, f2) { return A.map(function (v, i) { var e = v; for (var k = -2; k <= 2; k++) { var j = i + k; if (j >= 0 && j < A.length) e = f2(e, A[j]); } return e; }); }
            LO = sm(env(LO, Math.min)); HI = sm(env(HI, Math.max));   // (each face at the strips' outer envelope, smoothed: the floor's own stepped edge stays hidden under the wall)
            T.unshift(ax ? R[0][0] : R[0][1]); LO.unshift(LO[0]); HI.unshift(HI[0]);
            T.push(ax ? R[R.length - 1][2] : R[R.length - 1][3]); LO.push(LO[LO.length - 1]); HI.push(HI[HI.length - 1]);
            function P2(v, t) { return ax ? [t, v] : [v, t]; }   // (a face position v at station t, in the part's plan)
            function nrm(A, i, sgn) {   // the face's normal at a station: the mean of its two edges' (pointing to -v for lo, +v for hi)
              var e = [], k; for (k = Math.max(0, i - 1); k < Math.min(A.length - 1, i + 1); k++) { var dt = T[k + 1] - T[k], dv = A[k + 1] - A[k], l = Math.hypot(dt, dv) || 1; e.push([sgn * dt / l, -sgn * dv / l]); }
              var nv = e.reduce(function (s3, q) { return s3 + q[0]; }, 0), nt = e.reduce(function (s3, q) { return s3 + q[1]; }, 0), l2 = Math.hypot(nv, nt) || 1; return P2(nv / l2, nt / l2); }
            var colLo = COL.plaster, matLo = MT.plaster, colHi = COL.plaster, matHi = MT.plaster, capC = f ? EC : COL.plaster, capM = f ? EM : MT.plaster;
            if (f) { var linHi = ax ? f === 3 : f === 1, linLo = ax ? f === 4 : f === 2;   // (an outside wall: its finish outside, lined on its inside face)
              if (!linLo) { colLo = EC; matLo = EM; } if (!linHi) { colHi = EC; matHi = EM; } }
            for (var i = 0; i + 1 < T.length; i++) {
              [[LO, -1, colLo, matLo], [HI, 1, colHi, matHi]].forEach(function (fc) { var A = fc[0], a0 = P2(A[i], T[i]), a1 = P2(A[i + 1], T[i + 1]), n0 = nrm(A, i, fc[1]), n1 = nrm(A, i + 1, fc[1]);
                // (wound so the face looks out along its normal)
                var g = [a1[0] - a0[0], a1[1] - a0[1]], cr = g[0] * n0[1] - g[1] * n0[0], s0 = cr > 0;
                var q0 = [a0, yb, n0], q1 = [a1, yb, n1], q2 = [a1, top, n1], q3 = [a0, top, n0], ord = s0 ? [q0, q1, q2, q0, q2, q3] : [q0, q2, q1, q0, q3, q2];
                ord.forEach(function (v) { V(v[0][0], v[0][1], v[1], v[2][0], v[2][1], 0, fc[2], fc[3]); }); });
              var l0 = P2(LO[i], T[i]), l1 = P2(LO[i + 1], T[i + 1]), h0 = P2(HI[i], T[i]), h1 = P2(HI[i + 1], T[i + 1]);   // the top
              var tri = [[l0, l1, h1], [l0, h1, h0]];
              tri.forEach(function (tq) { var ux = tq[1][0] - tq[0][0], uz = tq[1][1] - tq[0][1], vx = tq[2][0] - tq[0][0], vz = tq[2][1] - tq[0][1], up = (uz * vx - ux * vz) > 0;
                var o = up ? tq : [tq[0], tq[2], tq[1]]; o.forEach(function (pt) { V(pt[0], pt[1], top, 0, 0, 1, capC, capM); }); });
            }
            [[0, -1], [T.length - 1, 1]].forEach(function (en) {   // the two ends
              var i2 = en[0], l = P2(LO[i2], T[i2]), hh = P2(HI[i2], T[i2]), nn = P2(0, en[1]), Q = [[l, yb], [hh, yb], [hh, top], [l, top]];
              var g = [hh[0] - l[0], hh[1] - l[1]], s0 = (g[0] * nn[1] - g[1] * nn[0]) > 0, ord = s0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
              ord.forEach(function (k) { V(Q[k][0][0], Q[k][0][1], Q[k][1], nn[0], nn[1], 0, capC, capM); }); });
            R.forEach(function (r) { var c = W((r[0] + r[2]) / 2, (r[1] + r[3]) / 2); cols.add(c[0], c[1], (r[2] - r[0]) / 2, (r[3] - r[1]) / 2, ang, yb, top, 1); });
            st.idx.forEach(function (i) { drop[i] = 1; });
          });
          WL = WL.filter(function (w, i) { return !drop[i]; });
        })();
        // slivers: after all the cutting, a scrap of wall or glazing left standing on its own - a crumb (under 0.04 m2; a column
        //  excepted), a wall no thicker than 7 cm and under a metre long, a bit of glazing under 0.4 m - with nothing else (wall,
        //  glazing or doorway) within 0.25 m of it, is not built: the drawings' stray marks, and the ends of lines cut by openings
        (function () {
          var GLS = (typeof shGlass !== 'undefined' && shGlass) || L.glass || [], DRS = L.doors || [], items = WL.map(function (w) { return [w, 0]; }).concat(GLS.map(function (g) { return [g, 1]; })), n = items.length, par = [];
          for (var i = 0; i < n; i++) par.push(i);
          function find(i) { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; }
          function gap(a, b) { return Math.max(0, Math.max(a[0], b[0]) - Math.min(a[2], b[2]), Math.max(a[1], b[1]) - Math.min(a[3], b[3])); }
          var GR = {}, CS = 1.0; function key(i, j) { return i + ',' + j; }
          items.forEach(function (it, i) { var r = it[0]; for (var gx = Math.floor((r[0] - 0.3) / CS); gx <= Math.floor((r[2] + 0.3) / CS); gx++) for (var gz = Math.floor((r[1] - 0.3) / CS); gz <= Math.floor((r[3] + 0.3) / CS); gz++) (GR[key(gx, gz)] = GR[key(gx, gz)] || []).push(i); });
          Object.keys(GR).forEach(function (k) { var L2 = GR[k]; for (var a2 = 0; a2 < L2.length; a2++) for (var b2 = a2 + 1; b2 < L2.length; b2++) if (gap(items[L2[a2]][0], items[L2[b2]][0]) <= 0.03) { var ra = find(L2[a2]), rb = find(L2[b2]); if (ra !== rb) par[ra] = rb; } });
          var comp = {}; items.forEach(function (it, i) { var r = find(i); (comp[r] = comp[r] || []).push(i); });
          var dropW = {}, dropG = {}, nS = 0;
          Object.keys(comp).forEach(function (k) { var ids = comp[k], A = 0, bb = [1e9, 1e9, -1e9, -1e9], th = 0, allW = true, allG = true;
            ids.forEach(function (i) { var r = items[i][0], w = r[2] - r[0], d = r[3] - r[1]; A += w * d; bb = [Math.min(bb[0], r[0]), Math.min(bb[1], r[1]), Math.max(bb[2], r[2]), Math.max(bb[3], r[3])]; th = Math.max(th, Math.min(w, d)); if (items[i][1]) allW = false; else allG = false; });
            var bw = bb[2] - bb[0], bd = bb[3] - bb[1], post = ids.length === 1 && Math.min(bw, bd) >= 0.11 && Math.max(bw, bd) < 0.6 && Math.abs(bw - bd) < 0.15;
            var bad = (A < 0.04 && !post) || (allW && th < 0.07 && Math.max(bw, bd) < 1.0) || (allG && Math.hypot(bw, bd) < 0.4);
            if (!bad) return;
            // (kept only where it closes a gap - another piece within 0.25 m beyond each of its two ends - or stands at a doorway, a
            //  jamb; a scrap lying along a wall's face, or on its own, goes)
            var al = bw >= bd, endA = al ? [bb[0] - 0.25, bb[1] - 0.02, bb[0], bb[3] + 0.02] : [bb[0] - 0.02, bb[1] - 0.25, bb[2] + 0.02, bb[1]],
                endB = al ? [bb[2], bb[1] - 0.02, bb[2] + 0.25, bb[3] + 0.02] : [bb[0] - 0.02, bb[3], bb[2] + 0.02, bb[3] + 0.25], hitA = false, hitB = false;
            for (var gx = Math.floor((bb[0] - 0.3) / CS); gx <= Math.floor((bb[2] + 0.3) / CS); gx++) for (var gz = Math.floor((bb[1] - 0.3) / CS); gz <= Math.floor((bb[3] + 0.3) / CS); gz++)
              (GR[key(gx, gz)] || []).forEach(function (j) { if (find(j) === find(ids[0])) return; if (gap(items[j][0], endA) <= 0) hitA = true; if (gap(items[j][0], endB) <= 0) hitB = true; });
            if ((hitA && hitB) || DRS.some(function (d) { return gap(d, bb) < 0.25; })) return;
            if (!allW) {   // (glazing: only where it stands on its own - a bit of glass by anything else may be the edge of a window the builder fills out)
              var nearG = false, near6 = false; for (var gx2 = Math.floor((bb[0] - 0.7) / CS); gx2 <= Math.floor((bb[2] + 0.7) / CS); gx2++) for (var gz2 = Math.floor((bb[1] - 0.7) / CS); gz2 <= Math.floor((bb[3] + 0.7) / CS); gz2++)
                (GR[key(gx2, gz2)] || []).forEach(function (j) { if (find(j) === find(ids[0])) return; var gg = gap(items[j][0], bb); if (gg < 0.25) nearG = true; if (gg < 0.6) near6 = true; });
              if (nearG) return;
              if (!near6) { ids.forEach(function (i) { dropG[i - WL.length] = 1; }); nS++; return; }   // (nothing within 0.6 m: it seals nothing)
              var gcx = (bb[0] + bb[2]) / 2, gcz = (bb[1] + bb[3]) / 2, fl = function (x, z) { return L.floor.some(function (f) { return x > f[0] && x < f[2] && z > f[1] && z < f[3]; }); };
              if ([0.25, 0.5, 0.8].some(function (o) { return fl(gcx + o, gcz) !== fl(gcx - o, gcz) || fl(gcx, gcz + o) !== fl(gcx, gcz - o); })) return; }   // (on the floor's edge: the outside line - kept)
            ids.forEach(function (i) { if (items[i][1]) dropG[i - WL.length] = 1; else dropW[i] = 1; }); nS++;
            var wcS = W((bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2); (BC.__slv = BC.__slv || []).push([part.id, y, +wcS[0].toFixed(2), +wcS[1].toFixed(2), +bw.toFixed(2), +bd.toFixed(2), allW ? 'w' : allG ? 'g' : 'wg']); });
          if (nS) { WL = WL.filter(function (w, i) { return !dropW[i]; }); L.__glassBuilt = GLS.filter(function (g, i) { return !dropG[i]; }); BC.__slivers = (BC.__slivers || 0) + nS; }
          else L.__glassBuilt = GLS;
        })();
        // (v325) a thin wall traced along a window's own line - the drawings' glazing drawn twice, once as a 6 cm wall - stood in the
        //  window: brick through the glass both sides, the pane flickering on it. The stretch of it the glazing covers is not built
        (function () { var GL2 = (L.__glassBuilt || []).filter(function (g) { return g[5] !== 'full'; }); if (!GL2.length) return; var nD = 0;
          // (first, a pane drawn flat against a solid wall - on its face or in it, the wall not opened for it: the new build's lower floor,
          //  the walk by the Steele Hall - was brick seen through glass from both sides: the pane is not built, the wall stands plain)
          var back = GL2.filter(function (g) { var gax = (g[2] - g[0]) >= (g[3] - g[1]), gl = gax ? (g[1] + g[3]) / 2 : (g[0] + g[2]) / 2, gL = gax ? g[2] - g[0] : g[3] - g[1], g0 = gax ? g[0] : g[1], g1 = gax ? g[2] : g[3];
            if (gL < 0.3) return false; var cov = 0;
            WL.forEach(function (w) { var ax = (w[2] - w[0]) >= (w[3] - w[1]); if (ax !== gax) return; var th = ax ? w[3] - w[1] : w[2] - w[0]; if (th <= 0.08) return;
              var ln = ax ? (w[1] + w[3]) / 2 : (w[0] + w[2]) / 2; if (Math.abs(gl - ln) > th / 2 + 0.035) return;
              cov += Math.max(0, Math.min(g1, ax ? w[2] : w[3]) - Math.max(g0, ax ? w[0] : w[1])); });
            return cov >= 0.8 * gL; });
          if (back.length) { L.__glassBuilt = L.__glassBuilt.filter(function (g) { return back.indexOf(g) < 0; });
            back.forEach(function (g) { var c = W((g[0] + g[2]) / 2, (g[1] + g[3]) / 2); (BC.__glassBack = BC.__glassBack || []).push([part.id, y, +c[0].toFixed(2), +c[1].toFixed(2), +Math.max(g[2] - g[0], g[3] - g[1]).toFixed(2)]); }); GL2 = GL2.filter(function (g) { return back.indexOf(g) < 0; }); }
          WL = [].concat.apply([], WL.map(function (w) { var ax = (w[2] - w[0]) >= (w[3] - w[1]), th = ax ? w[3] - w[1] : w[2] - w[0], ln = ax ? (w[1] + w[3]) / 2 : (w[0] + w[2]) / 2;
            if (th > 0.08 || typeof w[5] === 'string') return [w];
            var a0 = ax ? w[0] : w[1], a1 = ax ? w[2] : w[3], cut = [];
            GL2.forEach(function (g) { var gax = (g[2] - g[0]) >= (g[3] - g[1]); if (gax !== ax) return; var gl = gax ? (g[1] + g[3]) / 2 : (g[0] + g[2]) / 2; if (Math.abs(gl - ln) > 0.03) return;
              var b0 = Math.max(a0, gax ? g[0] : g[1]), b1 = Math.min(a1, gax ? g[2] : g[3]); if (b1 - b0 > 0.05) cut.push([b0, b1]); });
            if (!cut.length) return [w];
            cut.sort(function (p, q) { return p[0] - q[0]; }); var out = [], pos = a0;
            cut.forEach(function (c) { if (c[0] - pos > 0.03) out.push(ax ? [pos, w[1], c[0], w[3]].concat(w.slice(4)) : [w[0], pos, w[2], c[0]].concat(w.slice(4))); pos = Math.max(pos, c[1]); });
            if (a1 - pos > 0.03) out.push(ax ? [pos, w[1], a1, w[3]].concat(w.slice(4)) : [w[0], pos, w[2], a1].concat(w.slice(4)));
            nD++; var wcD = W((w[0] + w[2]) / 2, (w[1] + w[3]) / 2); (BC.__glassDupL = BC.__glassDupL || []).push([part.id, y, +wcD[0].toFixed(2), +wcD[1].toFixed(2), +(a1 - a0).toFixed(2), out.length]); return out; }));
          if (nD) { BC.__glassDup = (BC.__glassDup || 0) + nD; }
          })();
        WL.forEach(function (w0) {
          if ((stairAt(L, w0) && !(Math.max(w0[2] - w0[0], w0[3] - w0[1]) > 0.6 && (w0[4] || Math.min(w0[2] - w0[0], w0[3] - w0[1]) > 0.12) && stairEdge(L, w0))) || inShaft(L, w0)) return;
          if (!w0[4] && Math.min(w0[2] - w0[0], w0[3] - w0[1]) <= 0.1) { var wx0 = (w0[0] + w0[2]) / 2, wz0 = (w0[1] + w0[3]) / 2;   // (a drawn line standing out past the floor's edge - a fin, a reveal - is no wall)
            if (!L.floor.some(function (f) { return wx0 > f[0] - 0.05 && wx0 < f[2] + 0.05 && wz0 > f[1] - 0.05 && wz0 < f[3] + 0.05; })) return; }
          zsplit(w0, 0.45).forEach(function (pc) { var w = pc[0], top = pc[1]; if (pc[2]) RAISED.push([w, pc[2]]);
          var f = w[4], yb = (ZN.length && nearZone(w, 0.6)) ? ylow : y;
          if (li === 0 || !builtBelow(w)) yb = Math.min(yb, tmin(w) - 0.15);   // (every wall with nothing built under it stands on the ground)
          else if (f && Math.max(w[2] - w[0], w[3] - w[1]) > 1.5) footUnder(w);   // (v281: a long outside wall partly over a lower storey - the length of it with nothing under it comes down to the ground too)
          if (w[5] === 'fold') {   /* a folding partition, drawn closed (the hall's east side): its panels, 1.1 m, with a dark joint
            between each, hung from a track at 3.0 m; plaster over the track to the ceiling */
            var fAx = (w[2] - w[0]) >= (w[3] - w[1]), fLen = fAx ? w[2] - w[0] : w[3] - w[1], fN = Math.max(1, Math.round(fLen / 1.1)), fW = fLen / fN, fHd = Math.min(top, y + 3.0), fc = fAx ? (w[1] + w[3]) / 2 : (w[0] + w[2]) / 2;
            var fPC = hex('#cdbfa6'), fJC = hex('#4a4640');
            if (fAx) box(B, w[0], fc - 0.03, w[2], fc + 0.03, y, fHd - 0.1, fJC, MT.metal, false, 0, PRIMS.topSides); else box(B, fc - 0.03, w[1], fc + 0.03, w[3], y, fHd - 0.1, fJC, MT.metal, false, 0, PRIMS.topSides);
            for (var fi = 0; fi < fN; fi++) { var fa0 = fi * fW + 0.012, fa1 = (fi + 1) * fW - 0.012;
              if (fAx) box(B, w[0] + fa0, w[1], w[0] + fa1, w[3], y + 0.01, fHd - 0.1, fPC, MT.wood, false, 0, PRIMS.topSides);
              else box(B, w[0], w[1] + fa0, w[2], w[1] + fa1, y + 0.01, fHd - 0.1, fPC, MT.wood, false, 0, PRIMS.topSides); }
            box(B, w[0], w[1], w[2], w[3], fHd - 0.1, fHd, COL.frame, MT.metal, false, 0, PRIMS.topSides);
            if (top - fHd > 0.05) box(B, w[0], w[1], w[2], w[3], fHd, top, COL.plaster, MT.plaster, false, 0, PRIMS.topSides);
            cols.add.apply(cols, (function () { var c = W((w[0] + w[2]) / 2, (w[1] + w[3]) / 2); return [c[0], c[1], (w[2] - w[0]) / 2, (w[3] - w[1]) / 2, ang, y, top, 1]; })());
            return; }
          // (Portora House and Steele Hall: each face of a wall judged by itself - a face with the building beyond it is plastered, a face
          //  with the outside beyond it (or a portico) is the stone, whatever the drawings' tag says. A short piece of the thick outer walls
          //  was taken for a wall running the other way and came out plaster both sides: white strips down the front and the east side)
          if (part.kind !== 'nb' && w[5] !== 'gapfill' && w[5] !== 'seal') {
            var F4 = faces4(w);
            if (!(F4.px && F4.nx && F4.pz && F4.nz)) {
              box(B, w[0], w[1], w[2], w[3], yb, top, EC, EM, true, 1, PRIMS.topSides);
              // (v468: each face plastered from its own room's floor - in Portora House's west half that is 0.88 m under the storey's)
              var t4 = 0.015, wcx4 = (w[0] + w[2]) / 2, wcz4 = (w[1] + w[3]) / 2, yl = function (px, pz) { return Math.max(yb, zoneY(px, pz)); };
              if (F4.px) box(B, w[2], w[1], w[2] + t4, w[3], yl(w[2] + 0.3, wcz4), top, COL.plaster, MT.plaster, false, 0, PRIMS.px);
              if (F4.nx) box(B, w[0] - t4, w[1], w[0], w[3], yl(w[0] - 0.3, wcz4), top, COL.plaster, MT.plaster, false, 0, PRIMS.nx);
              if (F4.pz) box(B, w[0], w[3], w[2], w[3] + t4, yl(wcx4, w[3] + 0.3), top, COL.plaster, MT.plaster, false, 0, PRIMS.pz);
              if (F4.nz) box(B, w[0], w[1] - t4, w[2], w[1], yl(wcx4, w[1] - 0.3), top, COL.plaster, MT.plaster, false, 0, PRIMS.nz);
              return; } }
          if (!f && (w[5] === 'gapfill' || w[5] === 'seal')) {   // (an outer-wall opening closed - here or by the seal pass: the outside finish, not white plaster)
            var wl = Math.max(w[2] - w[0], w[3] - w[1]), wax = (w[2] - w[0]) >= (w[3] - w[1]), th = Math.min(w[2] - w[0], w[3] - w[1]);
            cols.add.apply(cols, (function () { var c = W((w[0] + w[2]) / 2, (w[1] + w[3]) / 2); return [c[0], c[1], (w[2] - w[0]) / 2, (w[3] - w[1]) / 2, ang, yb, top, 1]; })());
            // a long run of the new build's wall gets windows like its others (nbWin): 1.8 m wide, 3 m apart
            var nwin = part.kind === 'nb' && th >= 0.04 && wl >= 2.6 && top - y > 3.4 ? Math.floor((wl - 0.8) / 3.0) + 1 : 0, wsp = nwin ? (wl - 0.8) / nwin : 0, wHd = Math.min(y + 3.75, top - 0.12);
            function seg(a0, a1, y0, y1, col, mat) { if (a1 - a0 < 0.01 || y1 - y0 < 0.01) return; if (wax) box(B, w[0] + a0, w[1], w[0] + a1, w[3], y0, y1, col, mat, false, 0, PRIMS.topSides); else box(B, w[0], w[1] + a0, w[2], w[1] + a1, y0, y1, col, mat, false, 0, PRIMS.topSides); }
            if (!nwin) { seg(0, wl, yb, top, EC, EM); return; }
            var pos = 0;
            for (var wi = 0; wi < nwin; wi++) { var c0 = 0.4 + wsp * (wi + 0.5), a0 = c0 - Math.min(0.9, wsp / 2 - 0.3), a1 = c0 + Math.min(0.9, wsp / 2 - 0.3);
              seg(pos, a0, yb, top, EC, EM); seg(a0, a1, yb, y + 0.4, EC, EM); seg(a0, a1, wHd, top, EC, EM);   // (the brick up to the cill's foot)
              nbWin(wax ? [w[0] + a0, w[1], w[0] + a1, w[3]] : [w[0], w[1] + a0, w[2], w[1] + a1], wax, y, wHd);
              pos = a1; }
            seg(pos, wl, yb, top, EC, EM); return; }
          if (!f) {   // (a wall the drawings mark as inside but with no floor on one side of it is in the outside wall: its finish is the outside's)
            var wAx = (w[2] - w[0]) >= (w[3] - w[1]), wcx = (w[0] + w[2]) / 2, wcz = (w[1] + w[3]) / 2, wth = Math.min(w[2] - w[0], w[3] - w[1]) / 2 + (part.id === 'sh' ? 0.42 : 0.3);   // (v322: the Steele Hall's thick walls - its west door's jambs read as outside wall, in stone in the hall)
            var fl = onAnyFloor;
            if (Math.max(w[2] - w[0], w[3] - w[1]) > 0.4 && !(wAx ? fl(wcx, wcz + wth) && fl(wcx, wcz - wth) : fl(wcx + wth, wcz) && fl(wcx - wth, wcz)) && (wAx ? fl(wcx, wcz + wth) || fl(wcx, wcz - wth) : fl(wcx + wth, wcz) || fl(wcx - wth, wcz))) {
              box(B, w[0], w[1], w[2], w[3], yb, top, EC, EM, true, 1, PRIMS.topSides); return; } }
          // (v468: an inside wall's footing in stone only below the lowest floor beside it - not a band of stone round Portora House's west rooms)
          if (!f) { var zf0 = (ZN.length && nearZone(w, 0.6)) ? ylow : y; if (yb < zf0 - 0.05) { box(B, w[0], w[1], w[2], w[3], yb, zf0, EC, EM, true, 1, PRIMS.topSides); yb = zf0; }
            var st = y + h;   // (an inside wall risen with a hall shows its outside face above the roofs round it)
            if (top > st + 0.05) { box(B, w[0], w[1], w[2], w[3], yb, st, COL.plaster, MT.plaster, true, 1, PRIMS.topSides); box(B, w[0], w[1], w[2], w[3], st, top, EC, EM, true, 1, PRIMS.topSides); return; }
            box(B, w[0], w[1], w[2], w[3], yb, top, COL.plaster, MT.plaster, true, 1, PRIMS.topSides); return; }
          // (a wall the drawings mark as outside is checked against the floors either side of it: with a floor - this wing's,
          // another's, a stair - on both sides it is inside the building, plastered both faces, not brick in a classroom; with a
          // floor on one side only, its lining goes on that side, whichever face the drawings put it on)
          f = faceFix(w, f);
          if (f === -1) { var zf0 = (ZN.length && nearZone(w, 0.6)) ? ylow : y; if (yb < zf0 - 0.05) { box(B, w[0], w[1], w[2], w[3], yb, zf0, EC, EM, true, 1, PRIMS.topSides); yb = zf0; }
            box(B, w[0], w[1], w[2], w[3], yb, top, COL.plaster, MT.plaster, true, 1, PRIMS.topSides); return; }
          box(B, w[0], w[1], w[2], w[3], yb, top, EC, EM, true, 1, PRIMS.topSides);
          var t = 0.015;   // plaster lining on the inside face
          if (f === 1) box(B, w[2], w[1], w[2] + t, w[3], yb, top, COL.plaster, MT.plaster, false, 0, PRIMS.px);
          else if (f === 2) box(B, w[0] - t, w[1], w[0], w[3], yb, top, COL.plaster, MT.plaster, false, 0, PRIMS.nx);
          else if (f === 3) box(B, w[0], w[3], w[2], w[3] + t, yb, top, COL.plaster, MT.plaster, false, 0, PRIMS.pz);
          else box(B, w[0], w[1] - t, w[2], w[1], yb, top, COL.plaster, MT.plaster, false, 0, PRIMS.nz);
          });
        });
        // over each door opening (door tags on the plans) the wall carries on above the door head
        // (v323) a lintel carried on to the wall each side of its opening: the plans' door widths and wall ends do not always meet, and
        //  the gap - a few centimetres to a quarter of a metre, from the door head to the ceiling - showed as a slit, or left the wall
        //  over the door hanging free at one end. Not across glass beside the door (a sidelight) or into another opening.
        function lintelReach(d0) { var d = d0.slice(), ax = (d[2] - d[0]) >= (d[3] - d[1]), R2 = 0.3, GL = (L.glass || []).concat((L.doors || []).filter(function (g) { return !(g[0] < d0[2] + 0.01 && g[2] > d0[0] - 0.01 && g[1] < d0[3] + 0.01 && g[3] > d0[1] - 0.01); }));   // (v325: not its own door - the opening it heads, often drawn a little wider than it)
          function clear(r) { return !GL.some(function (g) { return g[0] < r[2] - 0.005 && g[2] > r[0] + 0.005 && g[1] < r[3] - 0.005 && g[3] > r[1] + 0.005; }); }
          // (v325: the wall it reaches is the nearest that covers most of its depth - a stub at one corner of its end does not stop it
          //  short of the wall just past; failing one, any wall that touches its line - a wall turning the corner beside the door; and
          //  where its own door does not reach under the new length, the gap below is walled too, floor to door head - a jamb)
          var dep0 = ax ? d[1] : d[0], dep1 = ax ? d[3] : d[2], dep = dep1 - dep0, FILL = [], OWN = (L.doors || []).filter(function (g) { return g[0] < d0[2] + 0.01 && g[2] > d0[0] - 0.01 && g[1] < d0[3] + 0.01 && g[3] > d0[1] - 0.01; });
          [0, 1].forEach(function (e) {
            var end = e ? (ax ? d[2] : d[3]) : (ax ? d[0] : d[1]);
            var pick = function (minCov) { var best = null;
              WL.forEach(function (w) { if (w === d0) return; var w0 = ax ? w[1] : w[0], w1 = ax ? w[3] : w[2], ov = Math.min(w1, dep1) - Math.max(w0, dep0);
                if (minCov > 0 ? ov < minCov * dep : ov < -0.005) return;
                var lo = ax ? w[0] : w[1], hi = ax ? w[2] : w[3];
                if (e ? (lo < end - 0.002 && hi > end) : (hi > end + 0.002 && lo < end)) { if (minCov > 0) best = 0; return; }   // (a wall already over its end)
                var edge = e ? lo : hi, gap = e ? edge - end : end - edge; if (gap >= -0.002 && gap <= R2 && best !== 0 && (best === null || gap < best.g)) best = { g: gap, v: edge }; });
              return best; };
            var best = pick(0.6); if (best === null) best = pick(0);
            if (!best || best.g <= 0.002) return;
            var r = ax ? (e ? [d[2], d[1], best.v, d[3]] : [best.v, d[1], d[0], d[3]]) : (e ? [d[0], d[3], d[2], best.v] : [d[0], best.v, d[2], d[1]]);
            if (!clear(r)) return;
            if (!OWN.some(function (g) { return g[0] <= r[0] + 0.01 && g[2] >= r[2] - 0.01 && g[1] <= r[1] + 0.01 && g[3] >= r[3] - 0.01; })) FILL.push(r);
            if (ax) { if (e) d[2] = best.v; else d[0] = best.v; } else { if (e) d[3] = best.v; else d[1] = best.v; } });
          d.fill = FILL;
          return d; }
        (L.lintels || []).forEach(function (d0) { if (shVoid(d0)) return; var hb = typeof d0[4] === 'number' ? d0[4] : 2.15;   // (v267: a lintel may give its own soffit height - the stage's proscenium, the doors onto it)
          var zy = zoneY((d0[0] + d0[2]) / 2, (d0[1] + d0[3]) / 2);   // (v468: its own floor - Portora House's west rooms are 0.88 m under the storey's)
          d0 = lintelReach(d0);
          (d0.fill || []).forEach(function (r) { box(B, r[0], r[1], r[2], r[3], zy, zy + hb, COL.plaster, MT.plaster, true, 1, PRIMS.topSides); });   // (v325: the jamb beside its door)
          zsplit(d0, 0.3).forEach(function (pc) { var d = pc[0], t2 = pc[1]; if (pc[2]) RAISED.push([d, pc[2]]); if (t2 - (zy + hb) <= 0.05) return;
          // (in an outside wall - a wall either side of the opening faces out - the lintel is the outside finish, lined inside)
          var nb = WL.filter(function (w) { return w[4] && w[0] < d[2] + 0.08 && w[2] > d[0] - 0.08 && w[1] < d[3] + 0.08 && w[3] > d[1] - 0.08; })[0], f = nb ? nb[4] : 0, yb = zy + hb, t = 0.015;
          if (f) f = faceFix(d, f);
          if (!f || f === -1) { box(B, d[0], d[1], d[2], d[3], yb, t2, COL.plaster, MT.plaster, true, 1, PRIMS.topSides); return; }
          box(B, d[0], d[1], d[2], d[3], yb, t2, EC, EM, true, 1, PRIMS.topSides);
          if (f === 1) box(B, d[2], d[1], d[2] + t, d[3], yb, t2, COL.plaster, MT.plaster, false, 0, PRIMS.px);
          else if (f === 2) box(B, d[0] - t, d[1], d[0], d[3], yb, t2, COL.plaster, MT.plaster, false, 0, PRIMS.nx);
          else if (f === 3) box(B, d[0], d[3], d[2], d[3] + t, yb, t2, COL.plaster, MT.plaster, false, 0, PRIMS.pz);
          else box(B, d[0], d[1] - t, d[2], d[1], yb, t2, COL.plaster, MT.plaster, false, 0, PRIMS.nz); }); });
        // glazing: a frame at the floor and head, the pane between; spandrel panel to the floor above
        // (v468) a Portora House window's opening: its sash's foot and head (phWin), under the storey's ceiling; a round-headed
        //  window's opening stops at the springing of its arch - the arch is built on the front (below)
        function phOpen(g, t) { var x = (g[0] + g[2]) / 2, z = (g[1] + g[3]) / 2, q = phWin(y, h, x, z), hd = q[1];
          if (y > 5 && y < 9 && x > -27.69 && x < 10.51 && !(x > -20.83 && x < 4.27) && z < -8.9 && z > -9.8) hd -= Math.min(g[2] - g[0], 1.45) / 2;
          return [q[0], Math.min(t - 0.02, hd)]; }
        function shOpen(g, t) { var q = shWin(y), w = Math.min(Math.max(g[2] - g[0], g[3] - g[1]), 1.45); return [q[0], Math.min(t - 0.02, q[1] - w / 2)]; }   // (v469: to the arch's springing)
        var DRB =(L.doors || []).filter(function (d) { var w = d[2] - d[0], h = d[3] - d[1]; return Math.max(w, h) >= 0.6 && Math.max(w, h) <= 3.2; });
        function inDoorBox(g) { var ga = (g[2] - g[0]) * (g[3] - g[1]); if (ga <= 0 || Math.min(g[2] - g[0], g[3] - g[1]) > 0.2) return false;   // (v235: a pane lying in a door's own opening - its leaf, drawn as glass - would shut the door)
          return DRB.some(function (d) { var ox = Math.min(g[2], d[2] + 0.05) - Math.max(g[0], d[0] - 0.05), oz = Math.min(g[3], d[3] + 0.05) - Math.max(g[1], d[1] - 0.05); return ox > 0 && oz > 0 && ox * oz >= 0.6 * ga; }); }
        (L.__glassBuilt || L.glass).forEach(function (g0) {
          if (stairAt(L, g0) || inShaft(L, g0) || inPassage(g0, 0.4) || inDoorBox(g0)) return;
          if (y < 0.1) { var gq = W((g0[0] + g0[2]) / 2, (g0[1] + g0[3]) / 2); if (onCySteps(gq[0], gq[1])) return; }
          if (Math.min(g0[2] - g0[0], g0[3] - g0[1]) <= 0.2 && Math.max(g0[2] - g0[0], g0[3] - g0[1]) < 2.5) { var gc = W((g0[0] + g0[2]) / 2, (g0[1] + g0[3]) / 2); if (inGP(gc[0], gc[1], y)) return; }
          if (part.id === 'ph' && Math.abs(y - 3.43) < 0.01 && g0[1] > -9.32 && g0[3] < -6.8 && ((g0[0] > -27.7 && g0[2] < -20.7) || (g0[0] > 3.95 && g0[2] < 10.85))) return;   // (door swings drawn in the porches)
          zsplit(g0, 0.45).forEach(function (pc) { var g = pc[0], top = pc[1]; if (pc[2]) RAISED.push([g, pc[2]]);
          if (g0[5] === 'full') {   // (a screen glazed floor to ceiling - the Dining Room's side over the sports hall and gymnasium: mullions every 1.5 m)
            var fv = (g[3] - g[1]) > (g[2] - g[0]), fl = fv ? g[3] - g[1] : g[2] - g[0], fn = Math.max(1, Math.round(fl / 1.5));
            box(B, g[0], g[1], g[2], g[3], y, y + 0.06, COL.frame, MT.metal, false, 0, PRIMS.topSides); box(B, g[0], g[1], g[2], g[3], top - 0.06, top, COL.frame, MT.metal, false, 0, PRIMS.sides);
            for (var fi = 0; fi <= fn; fi++) { var fu = fl * fi / fn; if (fv) box(B, g[0], g[1] + Math.max(0, fu - 0.03), g[2], g[1] + Math.min(fl, fu + 0.03), y, top, COL.frame, MT.metal, false, 0, PRIMS.sides); else box(B, g[0] + Math.max(0, fu - 0.03), g[1], g[0] + Math.min(fl, fu + 0.03), g[3], y, top, COL.frame, MT.metal, false, 0, PRIMS.sides); }
            box(G, fv ? (g[0] + g[2]) / 2 - 0.02 : g[0], fv ? g[1] : (g[1] + g[3]) / 2 - 0.02, fv ? (g[0] + g[2]) / 2 + 0.02 : g[2], fv ? g[3] : (g[1] + g[3]) / 2 + 0.02, y + 0.06, top - 0.06, COL.glass, MT.glass, false);
            cols.add.apply(cols, (function () { var c = W((g[0] + g[2]) / 2, (g[1] + g[3]) / 2); return [c[0], c[1], (g[2] - g[0]) / 2, (g[3] - g[1]) / 2, ang, y, top, 2]; })());
            return; }
          // glazing inside the building (the drawings' lines between rooms) is built as wall: classrooms are not walled in glass
          if (g[4] !== 1 && Math.max(g[2] - g[0], g[3] - g[1]) < 0.8) { box(B, g[0], g[1], g[2], g[3], y, top, EC, EM, true, 1, PRIMS.topSides); return; }   // (the short lines between window panes: mullions, in the wall's own finish)
          // (glazing the drawings mark as inside but with no floor on one side of it is in the outside wall: a window after all)
          var gIn = g[4] !== 1;
          if (gIn) { var gAx = (g[2] - g[0]) >= (g[3] - g[1]), gcx = (g[0] + g[2]) / 2, gcz = (g[1] + g[3]) / 2;
            var onFl = onAnyFloor;
            var e1 = gAx ? onFl(gcx, g[3] + 0.4) : onFl(g[2] + 0.4, gcz), e2 = gAx ? onFl(gcx, g[1] - 0.4) : onFl(g[0] - 0.4, gcz);
            if (!(e1 && e2)) { gIn = false; g = g.slice(0, 4).concat([1]); } }
          if (gIn) { var gx = (g[0] + g[2]) / 2, gz = (g[1] + g[3]) / 2;
            if (!L.floor.some(function (f) { return gx > f[0] && gx < f[2] && gz > f[1] && gz < f[3]; })) return;   // (lines out past the floor's edge - reveals, mullions - are no wall at all)
            // (no glass into a toilet, a changing room, a shower or the medical room: a wall between those and anything else - and
            //  between the ladies' and the gents')
            var gAx2 = (g[2] - g[0]) >= (g[3] - g[1]);
            if (privAt(gAx2 ? gx : g[0] - 0.5, gAx2 ? g[1] - 0.5 : gz, y) || privAt(gAx2 ? gx : g[2] + 0.5, gAx2 ? g[3] + 0.5 : gz, y)) { box(B, g[0], g[1], g[2], g[3], y, top, COL.plaster, MT.plaster, true, 1, PRIMS.topSides); return; }
            // glazing between two rooms is a glazed screen, as drawn (the Fitness Room's walls to the sports hall and corridor, the
            // General Office's screen to the foyer): a frame at the floor and head, glass between, plaster above the head
            var yb0 = ZN.length && nearZone(g, 0.6) ? ylow : y, gh = part.kind === 'nb' ? Math.min(top, y + 2.75) : Math.max(y + 2.4, top - 0.75), gv = (g[3] - g[1]) > (g[2] - g[0]);
            if (top - gh > 0.05) box(B, g[0], g[1], g[2], g[3], gh, top, COL.plaster, MT.plaster, true, 1, PRIMS.topSides);
            box(B, g[0], g[1], g[2], g[3], yb0, y + 0.1, COL.frame, MT.metal, false, 0, PRIMS.topSides);
            box(B, g[0], g[1], g[2], g[3], gh - 0.08, gh, COL.frame, MT.metal, false, 0, PRIMS.sides);
            box(G, gv ? (g[0] + g[2]) / 2 - 0.02 : g[0], gv ? g[1] : (g[1] + g[3]) / 2 - 0.02, gv ? (g[0] + g[2]) / 2 + 0.02 : g[2], gv ? g[3] : (g[1] + g[3]) / 2 + 0.02, y + 0.1, gh - 0.08, COL.glass, MT.glass, false);
            cols.add.apply(cols, (function () { var c = W(gx, gz); return [c[0], c[1], (g[2] - g[0]) / 2, (g[3] - g[1]) / 2, ang, y, gh, 2]; })());   // (the pane up to its head: the plaster above stands on it)
            return; }
          // the new build's windows, as in the architects' views: punched windows on a sill (0.9 m) up to 2.75 m; a clerestory band
          // high in the halls; full height only in the screens round its entrance doors on the ground floor
          var gAlongX = (g[2] - g[0]) >= (g[3] - g[1]), gLine = gAlongX ? (g[1] + g[3]) / 2 : (g[0] + g[2]) / 2;
          var hall = !!pc[2], entr = !hall && y < 0.5 && (L.doors || []).some(function (d) {   // (a door in the same outside wall, beside it)
            var dl = gAlongX ? (d[1] + d[3]) / 2 : (d[0] + d[2]) / 2; if (Math.abs(dl - gLine) > 0.5) return false;
            return gAlongX ? (d[0] < g[2] + 1.5 && d[2] > g[0] - 1.5) : (d[1] < g[3] + 1.5 && d[3] > g[1] - 1.5); });
          var gsp = g.filter(function (v) { return Array.isArray(v) && v.length === 4; })[0] || null;   // (v278: from the elevations)
          if (gsp) { hall = false; entr = false; }
          // (v439) glass into a toilet, a shower, a changing room or the medical room is never glass to the floor, door or no door
          //  beside it: a window like the rest
          if (entr && part.kind === 'nb' && (function () { var mx = (g[0] + g[2]) / 2, mz = (g[1] + g[3]) / 2, o = 0.6;
              var a = gAlongX ? [mx, g[1] - o] : [g[0] - o, mz], b = gAlongX ? [mx, g[3] + o] : [g[2] + o, mz];
              return (onAnyFloor(a[0], a[1]) && privAt(a[0], a[1], y)) || (onAnyFloor(b[0], b[1]) && privAt(b[0], b[1], y)); })()) {
            entr = false; }
          var nbw = part.kind === 'nb' && !hall && !entr && (top - y > 2.6 || !!gsp);   // (a classroom window, nbWin)
          var head = part.kind === 'nb' ? (hall ? top - 0.4 : entr ? Math.min(top, y + 3.0) : nbw ? Math.min(top - 0.12, y + 3.75) : Math.min(top, y + 2.75)) : (part.id === 'ph' ? phOpen(g, top)[1] : part.id === 'sh' ? shOpen(g, top)[1] : Math.max(y + 2.4, top - 0.75)), vert = (g[3] - g[1]) > (g[2] - g[0]);   // tall sash windows in the old houses
          if (gsp) head = Math.min(top, y + gsp[3]);
          var cx0 = vert ? (g[0] + g[2]) / 2 - 0.03 : g[0], cx1 = vert ? (g[0] + g[2]) / 2 + 0.03 : g[2];
          var cz0 = vert ? g[1] : (g[1] + g[3]) / 2 - 0.03, cz1 = vert ? g[3] : (g[1] + g[3]) / 2 + 0.03;
          var big = Math.max(g[2] - g[0], g[3] - g[1]) > 0.25;
          var outside = g[4] === 1, PC = outside ? EC : COL.plaster, PM = outside ? EM : MT.plaster;
          // (v289) an old house's wall over and under its window: plastered on the room's side, its stone only on the outside face
          var oldSkin = outside && part.kind !== 'nb' ? (function () { var onFl = function (x, z) { return L.floor.some(function (f) { return x > f[0] && x < f[2] && z > f[1] && z < f[3]; }); };
            var mx = (g[0] + g[2]) / 2, mz = (g[1] + g[3]) / 2, a = vert ? !onFl(g[0] - 0.7, mz) : !onFl(mx, g[1] - 0.7), b2 = vert ? !onFl(g[2] + 0.7, mz) : !onFl(mx, g[3] + 0.7);
            if (a === b2) { onFl = function (x, z) { return part.levels.some(function (M) { return (M.floor || []).some(function (f) { return x > f[0] && x < f[2] && z > f[1] && z < f[3]; }); }); };   // (a hall's upper windows: the hall's own floor below)
              a = vert ? !onFl(g[0] - 0.7, mz) : !onFl(mx, g[1] - 0.7); b2 = vert ? !onFl(g[2] + 0.7, mz) : !onFl(mx, g[3] + 0.7); }
            return a === b2 ? null : (vert ? (b2 ? [g[2], g[1], g[2] + 0.015, g[3]] : [g[0] - 0.015, g[1], g[0], g[3]]) : (b2 ? [g[0], g[3], g[2], g[3] + 0.015] : [g[0], g[1] - 0.015, g[2], g[1]])); })() : null;
          function wallBit(y0b, y1b) { if (!oldSkin) { box(B, g[0], g[1], g[2], g[3], y0b, y1b, PC, PM, false, 0, PRIMS.topSides); return; }
            box(B, g[0], g[1], g[2], g[3], y0b, y1b, COL.plaster, MT.plaster, false, 0, PRIMS.topSides); box(B, oldSkin[0], oldSkin[1], oldSkin[2], oldSkin[3], y0b, y1b, EC, EM, false, 0, PRIMS.topSides); }
          if (top - head > 0.05) wallBit(head, top);
          var sill = part.kind === 'nb' ? (hall ? Math.max(0.9, head - 2.0 - y) : entr ? 0.08 : nbw ? 0.45 : 0.9) : (part.id === 'ph' ? phOpen(g, top)[0] - y : part.id === 'sh' ? shOpen(g, top)[0] - y : 0.85);   // the old houses' sash windows sit on a sill
          if (gsp) sill = gsp[0];
          if (big && !nbw) { box(B, g[0], g[1], g[2], g[3], y + sill - 0.08, y + sill, COL.frame, MT.metal, false, 0, PRIMS.topSides); box(B, g[0], g[1], g[2], g[3], head - 0.08, head, COL.frame, MT.metal, false, 0, PRIMS.sides); }
          var sb = ZN.length && nearZone(g, 0.6) ? ylow : y;
          if (outside && (li === 0 || !builtBelow(g))) sb = Math.min(sb, tmin(g) - 0.15);   // (down to the ground: no gap under a window)
          if (sill > 0.1) wallBit(sb, y + sill - (nbw ? 0.05 : big ? 0.08 : 0));   // (v235: up to the metal cill, not through it - their tops and faces coincided and flickered)
          // (v276) a long run of the drawings' outside glazing is a row of punched windows, as the elevations have them - about 1.9 m of
          //  window to 1.3 m of wall - not one strip of glass from end to end
          var gLen = vert ? g[3] - g[1] : g[2] - g[0];
          if (nbw && outside && gLen > 3.0 && !gsp) { var WW = 1.9, PW = 1.3, nW = Math.max(1, Math.floor((gLen + PW) / (WW + PW))), e0 = (gLen - nW * WW - (nW - 1) * PW) / 2, a0 = vert ? g[1] : g[0];
            var sub = function (u0, u1) { return vert ? [g[0], u0, g[2], u1] : [u0, g[1], u1, g[3]]; }, pier = function (u0, u1) { if (u1 - u0 < 0.02) return; var q = sub(u0, u1); box(B, q[0], q[1], q[2], q[3], y + sill - 0.05, head, PC, PM, false, 0, PRIMS.topSides); };
            pier(a0, a0 + e0);
            for (var wi = 0; wi < nW; wi++) { var w0 = a0 + e0 + wi * (WW + PW); nbWin(sub(w0, w0 + WW), !vert, y, head); if (wi < nW - 1) pier(w0 + WW, w0 + WW + PW); }
            pier(a0 + gLen - e0, a0 + gLen); }
          else if (nbw) nbWin(g, !vert, y, head, gsp); else box(G, cx0, cz0, cx1, cz1, y + sill, head - 0.08, COL.glass, MT.glass, false);
          cols.add.apply(cols, (function () { var c = W((g[0] + g[2]) / 2, (g[1] + g[3]) / 2); return [c[0], c[1], (g[2] - g[0]) / 2, (g[3] - g[1]) / 2, ang, y, top, 2]; })());
          });
        });
        // the reception counter (L.hatches): along the whole screen to the foyer a counter - solid to 1.0 m, a timber top overhanging both
        // sides - open above it to a bulkhead at 2.1 m, plaster to the ceiling above that: no glass
        (L.hatches || []).forEach(function (h) { var hv = (h[3] - h[1]) > (h[2] - h[0]), mx = (h[0] + h[2]) / 2, mz = (h[1] + h[3]) / 2, ct = y + 1.0, bh = y + 2.1, ceil = y + L.h;
          box(B, h[0], h[1], h[2], h[3], y, ct - 0.04, COL.plaster, MT.plaster, true, 1, PRIMS.topSides);
          if (hv) box(B, h[0] - 0.3, h[1], h[2] + 0.3, h[3], ct - 0.04, ct, hex('#a8794f'), MT.wood, false, 0, PRIMS.topSides);
          else box(B, h[0], h[1] - 0.3, h[2], h[3] + 0.3, ct - 0.04, ct, hex('#a8794f'), MT.wood, false, 0, PRIMS.topSides);
          box(B, h[0], h[1], h[2], h[3], bh, ceil, COL.plaster, MT.plaster, true, 1, PRIMS.topSides);
          var hc = W(mx, mz); cols.add(hc[0], hc[1], (h[2] - h[0]) / 2 + (hv ? 0.3 : 0), (h[3] - h[1]) / 2 + (hv ? 0 : 0.3), ang, y, ct, 1); cols.add(hc[0], hc[1], (h[2] - h[0]) / 2, (h[3] - h[1]) / 2, ang, bh, ceil, 1); });
        // round each hall's edge, where no wall of the plans rises to the hall's height and the storey beside it stops at its own
        // roof: an upstand from that roof to the hall's (so a raised hall roof never floats over the rooms next to it)
        TZ.forEach(function (t) { var zt = y + t[6], X0 = t[2], Z0 = t[3], X1 = t[4], Z1 = t[5], T = 0.25;
          [[0, X0, Z0, X0, Z1], [1, X1, Z0, X1, Z1], [2, X0, Z0, X1, Z0], [3, X0, Z1, X1, Z1]].forEach(function (e) {
            var alongZ = e[0] < 2, len = alongZ ? Z1 - Z0 : X1 - X0, n = Math.max(1, Math.round(len / 0.5)), run = null;
            function flush(k) { if (run === null) return; var a = run, b = k; run = null;
              var u0 = (alongZ ? Z0 : X0) + a * len / n, u1 = (alongZ ? Z0 : X0) + b * len / n;
              if (e[0] === 0) box(B, X0, u0, X0 + T, u1, top - 0.02, zt, EC, EM, true, 1, PRIMS.topSides);
              else if (e[0] === 1) box(B, X1 - T, u0, X1, u1, top - 0.02, zt, EC, EM, true, 1, PRIMS.topSides);
              else if (e[0] === 2) box(B, u0, Z0, u1, Z0 + T, top - 0.02, zt, EC, EM, true, 1, PRIMS.topSides);
              else box(B, u0, Z1 - T, u1, Z1, top - 0.02, zt, EC, EM, true, 1, PRIMS.topSides); }
            for (var k = 0; k < n; k++) {
              var u = (alongZ ? Z0 : X0) + (k + 0.5) * len / n, px = alongZ ? e[1] : u, pz = alongZ ? u : e[2];
              var ix = px + (e[0] === 0 ? 0.3 : e[0] === 1 ? -0.3 : 0), iz = pz + (e[0] === 2 ? 0.3 : e[0] === 3 ? -0.3 : 0);
              var ox = px + (e[0] === 0 ? -0.6 : e[0] === 1 ? 0.6 : 0), oz = pz + (e[0] === 2 ? -0.6 : e[0] === 3 ? 0.6 : 0);
              var need = !covered(ix, iz) && !covered(ox, oz)
                && !TZ.some(function (t2) { return t2 !== t && y + t2[6] >= zt - 0.05 && ox > t2[2] && ox < t2[4] && oz > t2[3] && oz < t2[5]; })
                && !RAISED.some(function (q) { var r = q[0]; return q[1][6] >= t[6] - 0.05 && px > r[0] - 0.5 && px < r[2] + 0.5 && pz > r[1] - 0.5 && pz < r[3] + 0.5; });
              if (need && run === null) run = k; else if (!need) flush(k);
            }
            flush(n);
          });
        });
        // (the lowest storey stands on its foundations: under its windows and doorways too, where the ground falls away)
        L.glass.concat(L.doors || []).forEach(function (r) { if (li > 0 && builtBelow(r)) return; var rq = W((r[0] + r[2]) / 2, (r[1] + r[3]) / 2); if (y < 0.1 && onCySteps(rq[0], rq[1])) return; var t = tmin(r);
          if (t < y - 0.2) box(B, r[0], r[1], r[2], r[3], t - 0.3, y - 0.26, EC, EM, true, 1, PRIMS.topSides); });
        // floor slab (ceiling of the storey below underneath), with the stairwells left open
        // (v468: and over a stair that climbs to a re-levelled room's floor - the A2 stair to Portora House's west half, at +74.70 m)
        var FL = cutRects(L.floor, (holes[y] || []).concat([].concat.apply([], ZN.map(function (t) { return holes[t[4]] || []; })))), FZ = [];
        // (v468) the east portico's floor is its own landing and steps (S.stairs): the plan's strips of floor inside it would stand 0.45 m proud
        if (part.id === 'ph' && Math.abs(y - 3.43) < 0.01) FL = cutRects(FL, [[4.01, -9.31, 10.77, -5.8]]);
        ZN.forEach(function (t) {   // the re-levelled rooms: their part of each slab, set at the new level
          FL.forEach(function (f) { var q = [Math.max(f[0], t[0]), Math.max(f[1], t[1]), Math.min(f[2], t[2]), Math.min(f[3], t[3])]; if (q[2] - q[0] > 0.02 && q[3] - q[1] > 0.02) FZ.push([q, t[4]]); });
          FL = cutRects(FL, [t.slice(0, 4)]);
        });
        var FS = []; FL.forEach(function (f0) { zsplit(f0, 0).forEach(function (pc) { FS.push([pc[0], y, !!pc[2]]); }); });
        // (the sports hall's sprung timber floor - js/fitout.js - is the floor there: the slab under it is walked on but not drawn. Two
        //  surfaces 2 cm apart fought in the depth buffer from any distance, and from the dining room's windows the plain slab won along
        //  the hall's north side - "floors going into the gym" seen only from there)
        var COURT = part.id === 'nb0' && Math.abs(y + 4.15) < 0.01 ? [-77.6, -113.0, -42.5, -93.1] : null;
        if (COURT) { var FS2 = []; FS.forEach(function (e) { var f = e[0], q = [Math.max(f[0], COURT[0]), Math.max(f[1], COURT[1]), Math.min(f[2], COURT[2]), Math.min(f[3], COURT[3])];
            if (q[2] - q[0] > 0.01 && q[3] - q[1] > 0.01) { var qc = W((q[0] + q[2]) / 2, (q[1] + q[3]) / 2); cols.add(qc[0], qc[1], (q[2] - q[0]) / 2, (q[3] - q[1]) / 2, ang, e[1] - 0.25, e[1], 3); }
            cutRects([f], [COURT]).forEach(function (p2) { if (p2[2] - p2[0] > 0.01 && p2[3] - p2[1] > 0.01) FS2.push([p2.concat(f.slice(4)), e[1], e[2]]); }); });
          FS = FS2; }
        FS.concat(FZ).forEach(function (e) {
          var f = e[0], fy = e[1], hall = !!e[2], step = ZN.length && fy > ylow + 0.01 && nearZone(f, 0.3);
          // (v235: a hall's sprung timber 3 mm up, so where its piece overlaps the tiles beside it the timber is seen, not the two in
          //  turn; and a stepped slab's edges set 3 mm in from the walls they run along - in the wall's own face they flickered with it,
          //  a band of floor colour round the old houses' fronts at every floor)
          var fy2 = hall ? fy + 0.003 : fy;
          box(B, f[0], f[1], f[2], f[3], fy2 - 0.25, fy2, hall ? COL.timber : fm[1], hall ? MT.wood : fm[0], true, 3, PRIMS.top);
          if (step && f[2] - f[0] > 0.01 && f[3] - f[1] > 0.01) box(B, f[0] + 0.003, f[1] + 0.003, f[2] - 0.003, f[3] - 0.003, fy2 - 0.25, fy2 - 0.002, hall ? COL.timber : fm[1], hall ? MT.wood : fm[0], false, 3, PRIMS.sides);
          if (upper) ceilUnder(f, fy);
        });
        // furniture where the plans draw it: tables and desks (with legs), worktops and counters, chairs, round tables
        (L.furn || []).forEach(function (f, k) {
          if (f[6] !== 'fix') return;   // (only the fixed counters read off the drawings by eye: the rooms' furniture is js/furnish.js)
          var c = W(f[0], f[1]), a = ang - f[4], w = f[2] - 0.05, d = f[3] - 0.05, sh = (k * 0.618) % 1, y = zoneY(f[0], f[1]);
          // (nothing drawn standing in a doorway's way is put there: the plans' furniture sometimes overlaps a door swing)
          var fa = Math.cos(a), fb = Math.sin(a), smp = [];   // (sampled all over it, every 25 cm: a long counter's middle can stand in a doorway with its ends clear)
          for (var su = -1; su <= 1.0001; su += Math.min(1, 0.5 / Math.max(0.25, w / 2))) for (var sv = -1; sv <= 1.0001; sv += Math.min(1, 0.5 / Math.max(0.25, d / 2))) smp.push([su, sv]);
          if (smp.some(function (e) { var u = e[0] * (w / 2 - 0.08), v = e[1] * (d / 2 - 0.08);
            return inGP(c[0] + u * fa + v * fb, c[1] - u * fb + v * fa, L.y); })) return;
          if (f[5] === 'chair') {
            var cc = [hex('#2f5d8a'), hex('#3a3f46'), hex('#b4413a'), hex('#2f7a55')][(part.kind === 'nb' ? k : 1) % 4];
            var sw = Math.min(w, 0.44), sd = Math.min(d, 0.42), cA = Math.cos(a), sA = Math.sin(a), at = function (lx, lz) { return [c[0] + lx * cA + lz * sA, c[1] - lx * sA + lz * cA]; };
            // which side is the back: the long side of the drawn chair symbol faces the desk; put the back on the far side from the
            // nearest table (unknown here), so use the drawn orientation: back along the local -z edge
            FB.add(PRIMS.topSides, M4.trs(c[0], y + 0.45, c[1], a, sw, 0.04, sd), cc, MT.paint);
            var bk = at(0, -sd / 2 + 0.02); FB.add(PRIMS.topSides, M4.trs(bk[0], y + 0.68, bk[1], a, sw, 0.42, 0.03), cc, MT.paint);
            [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { var q = at(e[0] * (sw / 2 - 0.03), e[1] * (sd / 2 - 0.03)); FB.add(PRIMS.sides, M4.trs(q[0], y + 0.22, q[1], a, 0.025, 0.44, 0.025), hex('#4a4f55'), MT.metal); });
            return;
          }
          if (f[5] === 'counter') {
            FB.add(PRIMS.topSides, M4.trs(c[0], y + 0.44, c[1], a, w, 0.88, d), hex('#e9e6df'), MT.paint);
            FB.add(PRIMS.topSides, M4.trs(c[0], y + 0.9, c[1], a, w + 0.04, 0.04, d + 0.04), hex('#8b8f94'), MT.tile);
            cols.add(c[0], c[1], Math.max(0.12, w / 2 - 0.15), Math.max(0.12, d / 2 - 0.15), a, y, y + 0.92, 7); return;   // (a little inside its edge: room to squeeze past)
          }
          var top = hex(sh < 0.5 ? '#d9c7a6' : '#e8e3d8');
          if (f[5] === 'round') {
            FB.add(P.cyl(12, 1, 1, true), M4.trs(c[0], y + 0.72, c[1], 0, w, 0.04, d), top, MT.wood);
            FB.add(P.cyl(6, 1, 1, false), M4.trs(c[0], y + 0.36, c[1], 0, 0.08, 0.7, 0.08), hex('#555a60'), MT.metal);
          } else {
            FB.add(PRIMS.topSides, M4.trs(c[0], y + 0.72, c[1], a, w, 0.04, d), top, MT.wood);
            var ca2 = Math.cos(a), sa2 = Math.sin(a);
            [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { var lx = e[0] * (w / 2 - 0.05), lz = e[1] * (d / 2 - 0.05);
              FB.add(PRIMS.sides, M4.trs(c[0] + lx * ca2 + lz * sa2, y + 0.35, c[1] - lx * sa2 + lz * ca2, a, 0.04, 0.7, 0.04), hex('#555a60'), MT.metal); });
          }
          cols.add(c[0], c[1], Math.max(0.12, w / 2 - 0.15), Math.max(0.12, d / 2 - 0.15), a, y, y + 0.74, 7);   // (a little inside its edge: room to squeeze past)
        });
        // roofs over this storey where nothing stands above it
        function atGround(r, t) { var c = W((r[0] + r[2]) / 2, (r[1] + r[3]) / 2); return terrain(c[0], c[1]) > t - 0.6; }   // a 'roof' at ground level is paving
        var roofHoles = []; Object.keys(holes).forEach(function (k) { if (Math.abs(+k - (L.y + L.h)) < 0.3) roofHoles = roofHoles.concat(holes[k]); });   // (no roof over a stairwell)
        ZUP.forEach(function (t) { var hk = holes[t[6]]; if (hk && Math.abs(t[6] - (L.y + L.h)) >= 0.3) roofHoles = roofHoles.concat(hk); });   // (v468: nor under a re-levelled room's stairwell)
        function overFloor(r) { var cx = (r[0] + r[2]) / 2, cz = (r[1] + r[3]) / 2; return L.floor.some(function (f) { return cx > f[0] && cx < f[2] && cz > f[1] && cz < f[3]; }); }
        // (where an outside landing is the roof of the storey below - Portora House's east portico - the landing is all there is)
        function underLanding(r, t) { var cx = (r[0] + r[2]) / 2, cz = (r[1] + r[3]) / 2;
          return (S.stairs || []).some(function (st) { return st.part === part.id && st.ext && Math.abs(st.y1 - t) < 0.4 && cx > st.r[0] - 0.1 && cx < st.r[2] + 0.1 && cz > st.r[1] - 0.1 && cz < st.r[3] + 0.1; }); }
        // (a roof piece the storey above stands on - its floor or its walls, any part's - is no roof: the sheets' roof outlines and the
        //  floor above them meet a few centimetres apart, and those slivers stood 35 cm proud of the floor above, a ridge to trip on)
        function upperCovers(r, top) { var pts = [], nX = Math.max(1, Math.ceil((r[2] - r[0]) / 0.5)), nZ = Math.max(1, Math.ceil((r[3] - r[1]) / 0.5));
          for (var a1 = 0; a1 <= nX; a1++) for (var b1 = 0; b1 <= nZ; b1++) pts.push(W(r[0] + (r[2] - r[0]) * (0.02 + 0.96 * a1 / nX), r[1] + (r[3] - r[1]) * (0.02 + 0.96 * b1 / nZ)));
          return pts.every(function (q) { return (S.parts || []).some(function (p2) { var a2 = p2.ang || 0, c2 = Math.cos(a2), s2 = Math.sin(a2), lx = q[0] * c2 - q[1] * s2, lz = q[0] * s2 + q[1] * c2;
            return p2.levels.some(function (L2) { if (Math.abs(L2.y - top) > 0.06) return false;
              return (L2.floor || []).concat(L2.walls || []).some(function (f) { return lx > f[0] - 0.06 && lx < f[2] + 0.06 && lz > f[1] - 0.06 && lz < f[3] + 0.06; }); }); }); }); }
        function coveredAt(q, top) { return (S.parts || []).some(function (p2) { var a2 = p2.ang || 0, c2 = Math.cos(a2), s2 = Math.sin(a2), lx = q[0] * c2 - q[1] * s2, lz = q[0] * s2 + q[1] * c2;
            return p2.levels.some(function (L2) { if (Math.abs(L2.y - top) > 0.06) return false;
              return (L2.floor || []).concat(L2.walls || []).some(function (f) { return lx > f[0] - 0.02 && lx < f[2] + 0.02 && lz > f[1] - 0.02 && lz < f[3] + 0.02; }); }); }); }
        function gapInUpper(r, top) {   // (a narrow roof strip with the floor above on both its long sides, along most of it)
          var alX = r[2] - r[0] >= r[3] - r[1], L1 = alX ? r[2] - r[0] : r[3] - r[1], hw2 = (alX ? r[3] - r[1] : r[2] - r[0]) / 2 + 0.12, n = Math.max(2, Math.ceil(L1 / 0.5)), ok = 0;
          for (var k1 = 0; k1 <= n; k1++) { var t = 0.03 + 0.94 * k1 / n, cx = alX ? r[0] + (r[2] - r[0]) * t : (r[0] + r[2]) / 2, cz = alX ? (r[1] + r[3]) / 2 : r[1] + (r[3] - r[1]) * t;
            var A1 = alX ? W(cx, cz - hw2) : W(cx - hw2, cz), A2 = alX ? W(cx, cz + hw2) : W(cx + hw2, cz); if (coveredAt(A1, top) && coveredAt(A2, top)) ok++; }
          return ok >= 0.7 * (n + 1); }
        cutRects(L.roof || [], roofHoles).forEach(function (r0) { zsplit(r0, 0).forEach(function (pc) { var r = pc[0], top = pc[1]; if (underLanding(r, top)) return;
          if (Math.abs(top - (L.y + L.h)) < 0.06 && upperCovers(r, top)) return;
          var smallTouch = (r[2] - r[0]) * (r[3] - r[1]) < 3 && (function () { for (var a3 = 0; a3 <= 3; a3++) for (var b3 = 0; b3 <= 3; b3++) { if (coveredAt(W(r[0] + (r[2] - r[0]) * (0.05 + 0.3 * a3), r[1] + (r[3] - r[1]) * (0.05 + 0.3 * b3)), top)) return true; } return false; })();
          if (Math.abs(top - (L.y + L.h)) < 0.06 && ((Math.min(r[2] - r[0], r[3] - r[1]) < 0.4 && gapInUpper(r, top)) || smallTouch)) {   // a gap between the floors above (or a scrap of roof inside a room above): floor, flush
            box(B, r[0], r[1], r[2], r[3], top - 0.25, top, fm[1], fm[0], true, 3, PRIMS.top); return; }
          if (atGround(r, top)) {   // a roof at ground level: paving where it covers rooms below (the ground is not drawn over them), else nothing
            if (!overFloor(r)) return;
            box(B, r[0], r[1], r[2], r[3], top - 0.25, top, hex('#b9b5ac'), MT.paving, true, 4, PRIMS.top);
            box(B, r[0], r[1], r[2], r[3], top - 0.25, top, COL.ceiling, CEILM, false, 0, PRIMS.bottom); return; }
          // (the slab's edges are the building's own outside finish, set 3 cm back: the plans' roof outlines run along the wall faces,
          // to within millimetres, and an edge in the same plane as a wall flickered against it - a dark band shimmering along
          // every roof line as you went past)
          box(B, r[0], r[1], r[2], r[3], top, top + 0.35, COL.roof, MT.roof, true, 4, PRIMS.top);
          var e3 = 0.03; if (r[2] - r[0] > 2 * e3 + 0.01 && r[3] - r[1] > 2 * e3 + 0.01) box(B, r[0] + e3, r[1] + e3, r[2] - e3, r[3] - e3, top, top + 0.34, EC, EM, false, 0, PRIMS.sides);
          box(B, r[0], r[1], r[2], r[3], top, top + 0.35, COL.ceiling, CEILM, false, 0, PRIMS.bottom);
        }); });
        (L.parapet || []).forEach(function (r0) { zsplit(r0, 0.3).forEach(function (pc) { var r = pc[0], top = pc[1]; if (atGround(r, top) || underPitch(part.id, r) || overUStair(r)) return; var pq = W((r[0] + r[2]) / 2, (r[1] + r[3]) / 2); if (onCySteps(pq[0], pq[1]) || inLWell(pq[0], pq[1], 0.2)) return;
          PAR.push({ r: r, y0: top + 0.35, y1: top + 1.05, W: W, ang: ang, col: EC, mat: EM });   // (built once every wall is in: see below)
        }); });
      });
      // stairs
      (S.stairs || []).forEach(function (st) {
        if (st.part !== part.id) return;
        var y0 = st.y0, y1 = st.y1, rise = y1 - y0;
        if (st.ext) { var e0 = W(st.r[0], st.r[1]), e1 = W(st.r[2], st.r[3]); EXTS.push([Math.min(e0[0], e1[0]) - 1.2, Math.min(e0[1], e1[1]) - 1.2, Math.max(e0[0], e1[0]) + 1.2, Math.max(e0[1], e1[1]) + 1.2]); }
        (st.rails || []).forEach(function (q) {   // balustrades round a stairwell's edge on the floor the stair climbs to: glass, a steel handrail
          var a2 = W(q[0], q[1]), b2 = W(q[2], q[3]), Ln = Math.hypot(b2[0] - a2[0], b2[1] - a2[1]), mx = (a2[0] + b2[0]) / 2, mz = (a2[1] + b2[1]) / 2, rr = Math.atan2(b2[0] - a2[0], b2[1] - a2[1]) + Math.PI / 2;
          G.add(P.box(), M4.trs(mx, st.y1 + 0.5, mz, rr, Ln, 1.0, 0.03), COL.glass, MT.glass); B.add(P.box(), M4.trs(mx, st.y1 + 1.02, mz, rr, Ln, 0.05, 0.06), COL.rail, MT.metal);
          cols.add(mx, mz, Ln / 2, 0.05, rr, st.y1, st.y1 + 1.05, 1); });
        if (st.type === 'flat') { box(B, st.r[0], st.r[1], st.r[2], st.r[3], st.base != null ? st.base : y0, y1, st.ext ? hex('#b3aa9a') : COL.stair, MT.concrete, true, 5); return; }
        if (st.type === 'switch' || st.type === 'straight' || st.type === 'ramp') {
          var r = st.r, xa = r[0], za = r[1], xb = r[2], zb = r[3], d = st.side;
          var along = (d === 'W' || d === 'E'), Lr = along ? xb - xa : zb - za, Wd = along ? zb - za : xb - xa;
          var P2 = function (u, v) { if (d === 'W') return [xa + u, za + v]; if (d === 'E') return [xb - u, za + v]; if (d === 'N') return [xa + v, za + u]; return [xa + v, zb - u]; };
          var blk = function (u0, u1, v0, v1, yb, yt, col, mat, solid) { var p0 = P2(u0, v0), p1 = P2(u1, v1); box(B, Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), yb, yt, col, mat, solid, 5); };
          var SC = st.ext ? hex('#b3aa9a') : COL.stair;   // outside: stone
          // (a flight's underside and its balustrade follow its pitch: a sloping slab under the treads - no stepped blocks hanging in
          //  the air - and a glass balustrade with a handrail along any open side; the colliders stay stepped, one per tread)
          var SOFF = hex('#e4e0d8');   // (a flight's underside: painted plaster, like the soffits)
          var W3 = function (u, v) { var q = P2(u, v); return W(q[0], q[1]); };
          var slope = function (bld, u0, ya, u1, yb, v0, v1, th, col, mat) {
            var vm = (v0 + v1) / 2, A0 = W3(u0, vm), A1 = W3(u1, vm), ddx = A1[0] - A0[0], ddz = A1[1] - A0[1], Lh = Math.hypot(ddx, ddz); if (Lh < 0.05) return;
            var pit = Math.atan2(yb - ya, Lh), Ls = Math.hypot(Lh, yb - ya), sh = th / 2 * Math.sin(pit) / Lh;
            // (v324: the box's centre set down square to the slope - along it as well as down - so its top face runs exactly on the line
            //  given: it had been put straight down, which lifted the top a few centimetres - the soffit then rode up off the treads, their
            //  corners showing through it as a line per step - and stood a flight's glass 20 cm up through its handrail)
            bld.add(P.box(), M4.trs((A0[0] + A1[0]) / 2 + ddx * sh, (ya + yb) / 2 - th / 2 * Math.cos(pit), (A0[1] + A1[1]) / 2 + ddz * sh, Math.atan2(-ddz, ddx), Ls, th, Math.abs(v1 - v0), 0, pit), col, mat); };
          // (v324) a flight's closed string: a smooth band along its side from under its soffit (or the floor it stands on) to 5 cm over
          //  the line of its nosings - the side of a flight had shown each tread's block, a sawtooth strip over the sloping soffit,
          //  juddering as you walked past. From uA (the foot, tread 0's nosing) n treads of rise rhh to uB; floorY: stands on that floor
          var cstring = function (uA, uB, n, rhh, yb, floorY, clampLo, vIn, vOut, col, mat) {
            var pit = Math.atan2(n * rhh, Math.abs(uB - uA)), thv = 0.17 / Math.cos(pit) + 0.01, pr = { p: [], n: [] }, K = n * 2, V = [];
            for (var k = 0; k <= K; k++) { var t = k / K, u = uA + (uB - uA) * t, ii = Math.min(t * n, n - 1), top = yb + (ii + 1) * rhh + 0.05;
              var bot = floorY != null ? floorY : Math.max(clampLo, yb - 0.01 + t * n * rhh - thv), a = W3(u, vIn), b = W3(u, vOut);
              V.push({ a: a, b: b, yb: bot, yt: top }); }
            var tri = function (P0, P1, P2, want) { var u1 = [P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]], u2 = [P2[0] - P0[0], P2[1] - P0[1], P2[2] - P0[2]];
              var cx = u1[1] * u2[2] - u1[2] * u2[1], cy = u1[2] * u2[0] - u1[0] * u2[2], cz = u1[0] * u2[1] - u1[1] * u2[0], l = Math.hypot(cx, cy, cz); if (l < 1e-12) return;
              var nn = [cx / l, cy / l, cz / l]; if (nn[0] * want[0] + nn[1] * want[1] + nn[2] * want[2] < 0) { pr.p.push(P0, P2, P1); nn = [-nn[0], -nn[1], -nn[2]]; } else pr.p.push(P0, P1, P2); pr.n.push(nn, nn, nn); };
            var quad = function (A, Bq, Cq, Dq, want) { tri(A, Bq, Cq, want); tri(A, Cq, Dq, want); };
            var o = [V[0].b[0] - V[0].a[0], 0, V[0].b[1] - V[0].a[1]], ol = Math.hypot(o[0], o[2]) || 1; o = [o[0] / ol, 0, o[2] / ol];
            var tg = [V[K].a[0] - V[0].a[0], 0, V[K].a[1] - V[0].a[1]];
            for (var i = 0; i < K; i++) { var v0 = V[i], v1 = V[i + 1]; if (v0.yt - v0.yb < 0.01 || v1.yt - v1.yb < 0.01) continue;
              quad([v0.b[0], v0.yb, v0.b[1]], [v1.b[0], v1.yb, v1.b[1]], [v1.b[0], v1.yt, v1.b[1]], [v0.b[0], v0.yt, v0.b[1]], o);
              quad([v0.a[0], v0.yb, v0.a[1]], [v1.a[0], v1.yb, v1.a[1]], [v1.a[0], v1.yt, v1.a[1]], [v0.a[0], v0.yt, v0.a[1]], [-o[0], 0, -o[2]]);
              quad([v0.a[0], v0.yt, v0.a[1]], [v0.b[0], v0.yt, v0.b[1]], [v1.b[0], v1.yt, v1.b[1]], [v1.a[0], v1.yt, v1.a[1]], [0, 1, 0]);
              quad([v0.a[0], v0.yb, v0.a[1]], [v0.b[0], v0.yb, v0.b[1]], [v1.b[0], v1.yb, v1.b[1]], [v1.a[0], v1.yb, v1.a[1]], [0, -1, 0]); }
            [[0, -1], [K, 1]].forEach(function (e) { var v = V[e[0]]; quad([v.a[0], v.yb, v.a[1]], [v.b[0], v.yb, v.b[1]], [v.b[0], v.yt, v.b[1]], [v.a[0], v.yt, v.a[1]], [tg[0] * e[1], 0, tg[2] * e[1]]); });
            if (pr.p.length) B.add(pr, M4.trs(0, 0, 0, 0, 1, 1, 1), col || SOFF, mat || MT.paint); };
          var OLDST = part.id === 'ph' || part.id === 'sh', OAKR = hex('#4a2f1c'), SPIN = hex('#efe9dc');   // (v299: the old houses' stairs: timber)
          var balus = function (u0, ya, u1, yb, v, nT) {   // glass on the nosing line, a steel handrail on top, a collider per tread
            if (OLDST) {   // (in Portora House and Steele Hall: a polished timber handrail on white painted spindles, two to a tread)
              slope(B, u0, ya + 0.94, u1, yb + 0.94, v - 0.035, v + 0.035, 0.07, OAKR, MT.wood);
              var nS = Math.max(2, nT * 2); for (var sp = 0; sp <= nS; sp++) { var fS = sp / nS, uS = u0 + (u1 - u0) * fS, yS = ya + (yb - ya) * fS, pS = W3(uS, v); B.add(P.box(), M4.trs(pS[0], yS + 0.45, pS[1], 0, 0.035, 0.9, 0.035), SPIN, MT.paint); }
            } else {
            // (v324: the glass a sheared panel - its ends upright at the flight's foot and head, its foot along the nosings - not a
            //  box tilted to the pitch, whose square-cut ends left a corner of glass standing out past the head of the flight)
            var rhb = Math.abs(yb - ya) / Math.max(1, nT), G0 = W3(u0, v - 0.015), G1 = W3(u1, v - 0.015), G2 = W3(u1, v + 0.015), G3 = W3(u0, v + 0.015), gp = { p: [], n: [] };
            var gq = function (A, Bq, Cq, Dq, want) { [[A, Bq, Cq], [A, Cq, Dq]].forEach(function (t) { var u1v = [t[1][0] - t[0][0], t[1][1] - t[0][1], t[1][2] - t[0][2]], u2v = [t[2][0] - t[0][0], t[2][1] - t[0][1], t[2][2] - t[0][2]];
                var nx = u1v[1] * u2v[2] - u1v[2] * u2v[1], ny = u1v[2] * u2v[0] - u1v[0] * u2v[2], nz = u1v[0] * u2v[1] - u1v[1] * u2v[0], l = Math.hypot(nx, ny, nz); if (l < 1e-12) return;
                var nn = [nx / l, ny / l, nz / l]; if (nn[0] * want[0] + nn[1] * want[1] + nn[2] * want[2] < 0) { gp.p.push(t[0], t[2], t[1]); nn = [-nn[0], -nn[1], -nn[2]]; } else gp.p.push(t[0], t[1], t[2]); gp.n.push(nn, nn, nn); }); };
            var gb0 = ya + rhb - 0.03, gb1 = yb + rhb - 0.03, gt0 = ya + 1.0, gt1 = yb + 1.0, gn = [G3[0] - G0[0], 0, G3[1] - G0[1]], ga = [G1[0] - G0[0], 0, G1[1] - G0[1]];
            gq([G0[0], gb0, G0[1]], [G1[0], gb1, G1[1]], [G1[0], gt1, G1[1]], [G0[0], gt0, G0[1]], [-gn[0], 0, -gn[2]]);
            gq([G3[0], gb0, G3[1]], [G2[0], gb1, G2[1]], [G2[0], gt1, G2[1]], [G3[0], gt0, G3[1]], gn);
            gq([G0[0], gt0, G0[1]], [G1[0], gt1, G1[1]], [G2[0], gt1, G2[1]], [G3[0], gt0, G3[1]], [0, 1, 0]);
            gq([G0[0], gb0, G0[1]], [G1[0], gb1, G1[1]], [G2[0], gb1, G2[1]], [G3[0], gb0, G3[1]], [0, -1, 0]);
            gq([G0[0], gb0, G0[1]], [G3[0], gb0, G3[1]], [G3[0], gt0, G3[1]], [G0[0], gt0, G0[1]], [-ga[0], 0, -ga[2]]);
            gq([G1[0], gb1, G1[1]], [G2[0], gb1, G2[1]], [G2[0], gt1, G2[1]], [G1[0], gt1, G1[1]], ga);
            G.add(gp, M4.trs(0, 0, 0, 0, 1, 1, 1), COL.glass, MT.glass);
            slope(B, u0, ya + 1.06, u1, yb + 1.06, v - 0.03, v + 0.03, 0.06, COL.rail, MT.metal); }
            for (var q5 = 0; q5 < nT; q5++) { var ua = u0 + (u1 - u0) * q5 / nT, ub = u0 + (u1 - u0) * (q5 + 1) / nT, yq = ya + (yb - ya) * (q5 + 1) / nT, pa = W3(ua, v), pb = W3(ub, v);
              cols.add((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) / 2, 0.03, Math.atan2(-(pb[1] - pa[1]), pb[0] - pa[0]), yq - 0.2, yq + 1.06, 8); } };
          // (v247) the finish of a flight, as a school stair is: each tread's top in dark anti-slip vinyl, a bright contrasting nosing
          //  along its front edge, and where the flight runs along a wall a handrail on brackets and a sloping skirting (no colliders: looks)
          var TRD = OLDST ? hex('#5a3a22') : hex('#4c5157'), NOSE = OLDST ? hex('#6e4a2c') : hex('#e2bd45'), SKRT = OLDST ? hex('#efe9dc') : hex('#3d4248');   // (the old houses: oak treads, a rounded oak nosing, a painted string)
          var finish = function (u0, u1, v0, v1, top, up) {   // a tread from u0 to u1 (up: +1 if the flight climbs towards larger u)
            // (v324: the vinyl stops where the nosing starts, and the nosing stands 3 mm proud of the riser - they had overlapped, their
            //  fronts and ends in one plane, and every step's edge flickered yellow and grey down the stair's sides as you moved)
            if (st.ext) return; blk(up > 0 ? u0 + 0.055 : u0, up > 0 ? u1 : u1 - 0.055, v0 + 0.015, v1 - 0.015, top - 0.002, top + 0.006, TRD, MT.paint, false);
            var ne = up > 0 ? u0 : u1; blk(up > 0 ? ne - 0.003 : ne - 0.055, up > 0 ? ne + 0.055 : ne + 0.003, v0 + 0.012, v1 - 0.012, top - 0.001, top + 0.009, NOSE, MT.paint, false); };
          var wallRail = function (u0, ya, u1, yb, v, into) {   // a handrail fixed to the wall along the flight, 0.9 m over the nosings
            if (st.ext) return; var vr = v + into * 0.07;
            slope(B, u0, ya + 0.92, u1, yb + 0.92, vr - 0.02, vr + 0.02, 0.045, OLDST ? OAKR : COL.rail, OLDST ? MT.wood : MT.metal);
            slope(B, u0, ya + 0.12, u1, yb + 0.12, v + into * 0.004, v + into * 0.016, 0.12, SKRT, MT.paint);
            var Lf = Math.abs(u1 - u0), nb = Math.max(2, Math.round(Lf / 1.1));
            for (var bq = 0; bq <= nb; bq++) { var f = bq / nb, uu = u0 + (u1 - u0) * f, yy2 = ya + (yb - ya) * f + 0.86; blk(uu - 0.02, uu + 0.02, Math.min(v, vr), Math.max(v, vr), yy2, yy2 + 0.04, COL.rail, MT.metal, false); } };
          var openSide = function (v, out, ya, yb) {   // nothing standing along this side of the flight (a wall, glazing, a rail)
            return [0.25, 0.5, 0.75].filter(function (f) { var pq = W3(Lr * f, v + out * 0.12), yq = ya + (yb - ya) * f + 0.6, Lq = cols.near(pq[0], pq[1]);
              return !Lq.some(function (c) { if ((c.kind !== 1 && c.kind !== 2 && c.kind !== 8) || c.y0 > yq || c.y1 < yq) return false; var l = cols.local(c, pq[0], pq[1]); return Math.abs(l[0]) <= c.hw + 0.1 && Math.abs(l[1]) <= c.hd + 0.1; }); }).length >= 2; };
          if (st.type === 'straight') {
            var n0 = Math.max(1, Math.round(rise / 0.17)), run0 = Lr / n0;
            // (a flight that starts above the floor - from a half landing - hangs on its slab; one that starts on a floor is solid down to it)
            var hung = st.base == null && !st.ext && !part.levels.some(function (M) { return Math.abs(M.y - y0) < 0.05; });
            for (var i0 = 0; i0 < n0; i0++) blk(i0 * run0, (i0 + 1) * run0, 0, Wd, hung ? y0 + i0 * rise / n0 - 0.03 : (st.base != null ? st.base : (st.ext ? y0 - 1 : y0)), y0 + (i0 + 1) * rise / n0, SC, MT.concrete, true);   // (solid down to st.base where it stands on a lower floor)
            if (hung) slope(B, 0, y0 - 0.01, Lr, y1 - 0.01, 0.01, Wd - 0.01, 0.17, SOFF, MT.ceilPlain);   // (a waist of concrete under the line of the treads' roots)
            for (var f0 = 0; f0 < n0; f0++) finish(f0 * run0, (f0 + 1) * run0, 0, Wd, y0 + (f0 + 1) * rise / n0, 1);
            if (!st.ext) [[0, -1], [Wd, 1]].forEach(function (sd) { if (openSide(sd[0], sd[1], y0, y1)) { balus(0, y0, Lr, y1, sd[0] - sd[1] * 0.04, n0);
              cstring(0, Lr, n0, rise / n0, y0, hung ? null : (st.base != null ? st.base : y0), y0 - 0.4, sd[0] - sd[1] * 0.003, sd[0] + sd[1] * 0.03, OLDST ? SPIN : null); }   // (v324: its closed string)
              else wallRail(0, y0 + rise / n0, Lr, y1, sd[0], -sd[1]); });
            // indoors, the opening it climbs through is guarded on the floor above: a rail along each side and across its foot end,
            // wherever that floor runs up to the opening (in pieces, leaving any doorway's way through)
            if (!st.ext && !st.norail) { var LU = part.levels.filter(function (M) { return Math.abs(M.y - y1) < 0.05; })[0];   // (v468: not the steps through Portora House's spine wall - the floor they climb from is the floor beside them)
              var flAt = function (p) { return LU && LU.floor.some(function (f) { return p[0] > f[0] - 0.05 && p[0] < f[2] + 0.05 && p[1] > f[1] - 0.05 && p[1] < f[3] + 0.05; }); };
              var rail = function (u0, u1, v0, v1, nu, nv) { var N = Math.max(1, Math.round(Math.max(u1 - u0, v1 - v0) / 0.5));
                for (var q2 = 0; q2 < N; q2++) { var a0 = u0 + (u1 - u0) * q2 / N, a1 = u0 + (u1 - u0) * (q2 + 1) / N, b0 = v0 + (v1 - v0) * q2 / N, b1 = v0 + (v1 - v0) * (q2 + 1) / N;
                  var mid = P2(u1 > u0 + 0.06 ? (a0 + a1) / 2 : u0 + nu * 0.3, v1 > v0 + 0.06 ? (b0 + b1) / 2 : v0 + nv * 0.3), mw = W(mid[0], mid[1]);
                  if (!flAt(mid) || inGP(mw[0], mw[1], y1)) continue;
                  blk(u1 > u0 + 0.06 ? a0 : u0, u1 > u0 + 0.06 ? a1 : u1, v1 > v0 + 0.06 ? b0 : v0, v1 > v0 + 0.06 ? b1 : v1, y1, y1 + 1.05, COL.rail, MT.metal, true); } };
              rail(0, Lr - 0.3, -0.05, 0, 0, -1); rail(0, Lr - 0.3, Wd, Wd + 0.05, 0, 1); rail(-0.05, 0, 0, Wd, -1, 0); }
            return;
          }
          if (st.type === 'ramp') {   // a gentle ramp, as short level strips
            var n1 = Math.max(2, Math.round(rise / 0.04)), run1 = Lr / n1;
            for (var i1 = 0; i1 < n1; i1++) blk(i1 * run1, (i1 + 1) * run1, 0, Wd, y0 - 1, y0 + (i1 + 0.5) * rise / n1, SC, MT.concrete, true);
            blk(0, Lr, -0.12, 0, y0 - 1, y1 + 0.12, SC, MT.concrete, true); blk(0, Lr, Wd, Wd + 0.12, y0 - 1, y1 + 0.12, SC, MT.concrete, true);   // kerbs
            return;
          }
          // (as drawn where the drawing gives it: st.nr risers a flight, a half landing st.land long, the first flight across
          // st.fa and the second across st.fb - otherwise two equal flights side by side)
          var n = st.nr || Math.round(rise / 2 / 0.17), rh = rise / (2 * n), land = st.land || Math.min(1.6, Lr * 0.3), run = (Lr - land) / n, fw = Wd / 2;
          var fa = st.fa || [0, fw], fb = st.fb || [fw, Wd];
          // (each flight and landing a slab 0.35 m thick under its treads, so that flights stacked storey over storey leave headroom)
          for (var i = 0; i < n; i++) blk(i * run, (i + 1) * run, fa[0], fa[1], Math.max(y0, y0 + i * rh - 0.03), y0 + (i + 1) * rh, COL.stair, MT.concrete, true);
          blk(n * run, Lr, 0, Wd, Math.max(y0, y0 + rise / 2 - 0.35), y0 + rise / 2, COL.stair, MT.concrete, true);
          for (var k = 0; k < n; k++) blk((n - 1 - k) * run, (n - k) * run, fb[0], fb[1], y0 + rise / 2 + k * rh - 0.03, y0 + rise / 2 + (k + 1) * rh, COL.stair, MT.concrete, true);
          for (var fi2 = 0; fi2 < n; fi2++) { finish(fi2 * run, (fi2 + 1) * run, fa[0], fa[1], y0 + (fi2 + 1) * rh, 1); finish((n - 1 - fi2) * run, (n - fi2) * run, fb[0], fb[1], y0 + rise / 2 + (fi2 + 1) * rh, -1); }
          if (!st.ext) { var oa = fa[0] < fb[0] ? [fa[0], -1] : [fa[1], 1], ob = fb[0] > fa[0] ? [fb[1], 1] : [fb[0], -1];   // (the outer side of each flight, away from the well)
            if (!openSide(oa[0], oa[1], y0, y0 + rise / 2)) wallRail(0, y0 + rh, n * run, y0 + rise / 2, oa[0], -oa[1]); else cstring(0, n * run, n, rh, y0, null, y0, oa[0] - oa[1] * 0.003, oa[0] + oa[1] * 0.03, OLDST ? SPIN : null);
            if (!openSide(ob[0], ob[1], y0 + rise / 2, y1)) wallRail(n * run, y0 + rise / 2 + rh, 0, y1, ob[0], -ob[1]); else cstring(n * run, 0, n, rh, y0 + rise / 2, null, y0 + rise / 2 - 0.35, ob[0] - ob[1] * 0.003, ob[0] + ob[1] * 0.03, OLDST ? SPIN : null);
            // (v324: and along the well side of each flight - its own string, 3 mm proud of its treads' ends, so the two never share a face)
            var wa = fa[0] < fb[0] ? [fa[1], 1] : [fa[0], -1], wb = fb[0] > fa[0] ? [fb[0], -1] : [fb[1], 1];
            cstring(0, n * run, n, rh, y0, null, y0, wa[0] - wa[1] * 0.027, wa[0] + wa[1] * 0.003, OLDST ? SPIN : null);
            cstring(n * run, 0, n, rh, y0 + rise / 2, null, y0 + rise / 2 - 0.35, wb[0] - wb[1] * 0.027, wb[0] + wb[1] * 0.003, OLDST ? SPIN : null); }
          // (the flights' sloping undersides: no stepped blocks seen from below)
          slope(B, 0, y0 - 0.01, n * run, y0 + rise / 2 - 0.01, fa[0] + 0.01, fa[1] - 0.01, 0.17, SOFF, MT.ceilPlain);   // (a waist of concrete under the line of the treads' roots)
          slope(B, n * run, y0 + rise / 2 - 0.01, 0, y1 - 0.01, fb[0] + 0.01, fb[1] - 0.01, 0.17, SOFF, MT.ceilPlain);
          var g0 = Math.min(fa[1], fb[1]), g1 = Math.max(fa[0], fb[0]);   // the well between the flights (none: one balustrade between them)
          var ea = fa[1] <= fb[0] ? fa[1] - 0.04 : fa[0] + 0.04, eb = fa[1] <= fb[0] ? fb[0] + 0.04 : fb[1] - 0.04;
          if (g1 - g0 < 0.1) { var gs = fa[0] < fb[0] ? -1 : 1;   // (v257: one line between the flights - each flight's glass on its own side of it, not both in one plane overlapping)
            balus(0, y0, n * run, y0 + rise / 2, (g0 + g1) / 2 + gs * 0.03, n); balus(n * run, y0 + rise / 2, 0, y1, (g0 + g1) / 2 - gs * 0.03, n); }
          else { balus(0, y0, n * run, y0 + rise / 2, ea, n); balus(n * run, y0 + rise / 2, 0, y1, eb, n); }   // (a balustrade along each flight's well side, rising with its treads)
          // the stairwell walled in: on each floor it serves, its far end and both long sides are closed from floor to ceiling
          // wherever the drawings' walls did not come through (some cores stood open to the outside), leaving any doorway open;
          // the finish is the outside's where no floor lies beyond
          if (!st.ext) [y0, y1].forEach(function (yy) {
            var LV = part.levels.filter(function (M) { return Math.abs(M.y - yy) < 0.05; })[0]; if (!LV) return;
            var hh = LV.h, upp = yy > 0.1, ECs = (part.kind === 'nb' && upp) ? ext[3] : ext[1], EMs = ext[0];
            function covered(u, v, nu, nv) {   // a wall or glass already standing on this edge (within 0.35 m across it)
              for (var o = -0.1; o <= 0.4; o += 0.1) { var p = P2(u + nu * o, v + nv * o), wq = W(p[0], p[1]), L2 = cols.near(wq[0], wq[1]);
                for (var k2 = 0; k2 < L2.length; k2++) { var c2 = L2[k2]; if ((c2.kind !== 1 && c2.kind !== 2) || c2.y0 > yy + 1.5 || c2.y1 < yy + 1.5) continue;
                  var l2 = cols.local(c2, wq[0], wq[1]); if (Math.abs(l2[0]) <= c2.hw + 0.02 && Math.abs(l2[1]) <= c2.hd + 0.02) return true; } }
              return false; }
            function floorBeyond(u, v) { var p = P2(u, v); return LV.floor.some(function (f) { return p[0] > f[0] && p[0] < f[2] && p[1] > f[1] && p[1] < f[3]; }); }
            [[0, Lr, Wd, 0, 1], [0, Lr, 0, 0, -1], [Lr, Lr, 0, 1, 0]].forEach(function (sd) {   // [u0, u1 | u, v | v0, normal]
              var alongU = sd[0] !== sd[1], len = alongU ? Lr : Wd, N = Math.max(1, Math.round(len / 0.3)), segs = [], cur = null;
              for (var k3 = 0; k3 < N; k3++) { var a0 = len * k3 / N, a1 = len * (k3 + 1) / N, am = (a0 + a1) / 2;
                var u = alongU ? am : sd[0], v = alongU ? sd[2] : am, nu = alongU ? 0 : 1, nv = alongU ? sd[4] : 0;
                var pc = P2(u + nu * 0.12, v + nv * 0.12), wc = W(pc[0], pc[1]);
                var need = !covered(u, v, nu, nv) && !inGP(wc[0], wc[1], yy);
                if (need) { if (!cur) cur = [a0, a1, !floorBeyond(u + nu * 0.6, v + nv * 0.6)]; else cur[1] = a1; } else if (cur) { segs.push(cur); cur = null; } }
              if (cur) segs.push(cur);
              segs.forEach(function (sg) { if (sg[1] - sg[0] < 0.25) return;
                var nu2 = alongU ? 0 : 1, nv2 = alongU ? sd[4] : 0;
                var p0 = alongU ? P2(sg[0], sd[2]) : P2(sd[0], sg[0]), p1 = alongU ? P2(sg[1], sd[2] + nv2 * 0.2) : P2(sd[0] + nu2 * 0.2, sg[1]);
                box(B, Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), yy, yy + hh, sg[2] ? ECs : COL.plaster, sg[2] ? EMs : MT.plaster, true, 1, PRIMS.topSides); });
            }); });
          // a rail across the head of the first flight on the floor it climbs to (the stairwell's open edge), unless the next
          // stair up starts there
          if (!(S.stairs || []).some(function (o) { return o !== st && o.part === st.part && o.r && Math.abs(o.r[0] - r[0]) < 0.05 && Math.abs(o.r[1] - r[1]) < 0.05 && Math.abs(o.y0 - y1) < 0.05; }))
            for (var rv = 0, fa0 = fa[0], faw = fa[1] - fa[0]; rv < 8; rv++) { var rc = P2(-0.025, fa0 + (rv + 0.5) * faw / 8), rw = W(rc[0], rc[1]);   // (in pieces, leaving a doorway's way through; across the first flight - fa - not across the one arriving)
              if (!inGP(rw[0], rw[1], y1)) blk(-0.05, 0, fa0 + rv * faw / 8, fa0 + (rv + 1) * faw / 8, y1, y1 + 1.0, COL.rail, MT.metal, true); }
        } else if (st.type === 'ucurve') {
          // a U-shaped stair round a lift: a straight leg, a half turn, a straight leg back (as drawn)
          var c = st.c, ri = st.ri, ro = st.ro, rm = (ri + ro) / 2, leg = c[0] - st.x0, nArc = 16, nLeg = 4, N = nLeg * 2 + nArc, rh2 = rise / N, q = 0;
          // (legs of different lengths - st.xb, where the second leg ends: treads of about 0.28 m on each, risers of about 0.19 m, the
          //  rest as winders round the turn)
          var xb = st.xb != null ? st.xb : st.x0, legB = c[0] - xb, nA = nLeg, nB = nLeg;
          if (st.xb != null) { N = Math.max(12, Math.round(rise / 0.19)); nA = Math.max(2, Math.round(leg / 0.28)); nB = Math.max(2, Math.round(legB / 0.28)); nArc = Math.max(6, N - nA - nB); N = nA + nB + nArc; rh2 = rise / N; }
          // (v247: each tread's top in dark anti-slip vinyl with a bright nosing on its front edge - lo: the edge at the smaller x)
          var TRD2 = hex('#4c5157'), NOSE2 = hex('#e2bd45');
          var step = function (pts, yt, front) { var xs = pts.map(function (p) { return p[0]; }), zs = pts.map(function (p) { return p[1]; });
            var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), z0 = Math.min.apply(null, zs), z1 = Math.max.apply(null, zs), nx0 = front === 'lo' ? x0 : x1 - 0.055, nx1 = nx0 + 0.055;
            if (st.rot) { var mq = ucF(st, (x0 + x1) / 2, (z0 + z1) / 2), mw = W(mq[0], mq[1]), aq = ang - (st.q || 0) * Math.PI / 2 - st.rot, yb4 = Math.max(y0, yt - rh2 - 0.03);
              B.add(P.box(), M4.trs(mw[0], (yb4 + yt) / 2, mw[1], aq, x1 - x0, yt - yb4, z1 - z0), COL.stair, MT.concrete); cols.add(mw[0], mw[1], (x1 - x0) / 2, (z1 - z0) / 2, aq, yb4, yt, 5);
              var fx0 = front === 'lo' ? x0 + 0.055 : x0, fx1 = front === 'lo' ? x1 : x1 - 0.055, fq = ucF(st, (fx0 + fx1) / 2, (z0 + z1) / 2), fw = W(fq[0], fq[1]);   // (v324: vinyl and nosing side by side, not one over the other)
              B.add(P.box(), M4.trs(fw[0], yt + 0.002, fw[1], aq, fx1 - fx0, 0.008, z1 - z0 - 0.03), TRD2, MT.paint);
              var nq = ucF(st, (nx0 + nx1) / 2 + (front === 'lo' ? -0.0015 : 0.0015), (z0 + z1) / 2), nw = W(nq[0], nq[1]); B.add(P.box(), M4.trs(nw[0], yt + 0.004, nw[1], aq, 0.058, 0.01, z1 - z0 - 0.024), NOSE2, MT.paint); return; }
            var rr = ucRect(st, [x0, z0, x1, z1]); box(B, rr[0], rr[1], rr[2], rr[3], Math.max(y0, yt - rh2 - 0.03), yt, COL.stair, MT.concrete, true, 5);
            var rf = ucRect(st, [front === 'lo' ? x0 + 0.055 : x0, z0 + 0.015, front === 'lo' ? x1 : x1 - 0.055, z1 - 0.015]); box(B, rf[0], rf[1], rf[2], rf[3], yt - 0.002, yt + 0.006, TRD2, MT.paint, false);   // (v324: not over the nosing, nor flush with the tread's sides)
            var nr2 = ucRect(st, [nx0 - (front === 'lo' ? 0.003 : 0), z0 + 0.012, nx1 + (front === 'lo' ? 0 : 0.003), z1 - 0.012]); box(B, nr2[0], nr2[1], nr2[2], nr2[3], yt - 0.001, yt + 0.009, NOSE2, MT.paint, false); };
          var TH = (st.q || 0) * Math.PI / 2;
          var sector = function (ra, rb, ta, tb, ya, yb, col, mat) {   // (v324) a wedge of the ring round the turn: radii ra..rb, angles ta..tb, ya..yb
            var nS = 4, pr = { p: [], n: [] }, P3 = function (r, t, y) { var w = ucF(st, c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r), v = W(w[0], w[1]); return [v[0], y, v[1]]; };
            var sub = function (v, u) { return [v[0] - u[0], v[1] - u[1], v[2] - u[2]]; }, unit = function (v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, neg = function (v) { return [-v[0], -v[1], -v[2]]; };
            var tri = function (A, Bv, Cv, nA_, nB_, nC_, want) { var u1 = sub(Bv, A), u2 = sub(Cv, A), cx = u1[1] * u2[2] - u1[2] * u2[1], cy = u1[2] * u2[0] - u1[0] * u2[2], cz = u1[0] * u2[1] - u1[1] * u2[0];
              if (Math.hypot(cx, cy, cz) < 1e-12) return; if (cx * want[0] + cy * want[1] + cz * want[2] < 0) { pr.p.push(A, Cv, Bv); pr.n.push(nA_, nC_, nB_); } else { pr.p.push(A, Bv, Cv); pr.n.push(nA_, nB_, nC_); } };
            var quad = function (A, Bv, Cv, Dv, nA_, nB_, nC_, nD_, want) { tri(A, Bv, Cv, nA_, nB_, nC_, want); tri(A, Cv, Dv, nA_, nC_, nD_, want); };
            var UP = [0, 1, 0], DN = [0, -1, 0];
            for (var k = 0; k < nS; k++) { var u0 = ta + (tb - ta) * k / nS, u1 = ta + (tb - ta) * (k + 1) / nS;
              var o0 = unit(sub(P3(rb, u0, 0), P3(ra, u0, 0))), o1 = unit(sub(P3(rb, u1, 0), P3(ra, u1, 0))), wo = unit([o0[0] + o1[0], 0, o0[2] + o1[2]]);
              quad(P3(ra, u0, yb), P3(rb, u0, yb), P3(rb, u1, yb), P3(ra, u1, yb), UP, UP, UP, UP, UP);
              quad(P3(ra, u0, ya), P3(rb, u0, ya), P3(rb, u1, ya), P3(ra, u1, ya), DN, DN, DN, DN, DN);
              quad(P3(rb, u0, ya), P3(rb, u1, ya), P3(rb, u1, yb), P3(rb, u0, yb), o0, o1, o1, o0, wo);
              quad(P3(ra, u0, ya), P3(ra, u1, ya), P3(ra, u1, yb), P3(ra, u0, yb), neg(o0), neg(o1), neg(o1), neg(o0), neg(wo)); }
            var rmid = (ra + rb) / 2, e = unit(sub(P3(rmid, ta, 0), P3(rmid, tb, 0)));
            quad(P3(ra, ta, ya), P3(rb, ta, ya), P3(rb, ta, yb), P3(ra, ta, yb), e, e, e, e, e);
            quad(P3(ra, tb, ya), P3(rb, tb, ya), P3(rb, tb, yb), P3(ra, tb, yb), neg(e), neg(e), neg(e), neg(e), neg(e));
            B.add(pr, M4.trs(0, 0, 0, 0, 1, 1, 1), col, mat); };
          for (var a = 0; a < nA; a++, q++) step([[st.x0 + a * leg / nA, c[1] + ri], [st.x0 + (a + 1) * leg / nA, c[1] + ro]], y0 + (q + 1) * rh2, 'lo');
          for (var b2 = 0; b2 < nArc; b2++, q++) {
            var t0 = Math.PI / 2 - b2 * Math.PI / nArc, t1 = Math.PI / 2 - (b2 + 1) * Math.PI / nArc, yt = y0 + (q + 1) * rh2;
            // each winder as an oriented block along its mid-arc chord
            var tm = (t0 + t1) / 2, len = ro - ri, wid = rm * Math.PI / nArc + 0.06, mx = c[0] + Math.cos(tm) * rm, mz = c[1] + Math.sin(tm) * rm;
            var wq = ucF(st, mx, mz), wc = W(wq[0], wq[1]), aa = ang + (st.m ? -1 : 1) * (Math.PI / 2 - tm) - TH - (st.rot || 0);
            var yb3 = Math.max(y0, yt - rh2 - 0.03);
            // (v324) each winder as the true wedge of the ring between the radii, its vinyl on top the same shape: a straight block on
            //  the chord overlapped its neighbours and its outer corners stood 7 cm past the stair's edge, poking through the string
            sector(ri, ro, t1, t0, yb3, yt, COL.stair, MT.concrete);
            cols.add(wc[0], wc[1], wid / 2, len / 2, aa, yb3, yt, 5);
            sector(ri + 0.02, ro - 0.02, t1, t0 - 0.028 / rm, yt - 0.002, yt + 0.006, TRD2, MT.paint);   // (stopping at the nosing, its ends clear of the nosing's)
            var nq2 = ucF(st, c[0] + Math.cos(t0) * rm, c[1] + Math.sin(t0) * rm), nw2 = W(nq2[0], nq2[1]), an = ang + (st.m ? -1 : 1) * (Math.PI / 2 - t0) - TH - (st.rot || 0);
            B.add(P.box(), M4.trs(nw2[0], yt + 0.004, nw2[1], an, 0.055, 0.01, len - 0.03), NOSE2, MT.paint);
          }
          for (var e = 0; e < nB; e++, q++) step([[c[0] - e * legB / nB, c[1] - ri], [c[0] - (e + 1) * legB / nB, c[1] - ro]], y0 + (q + 1) * rh2, 'hi');
          // (its underside: one sloping slab winding under the treads - legs, half turn and all - instead of stepped blocks)
          (function () {
            var pts = [], qc = 0, yOf = function (qq) { return Math.max(y0, y0 + qq * rh2 - 0.01); };
            var at = function (x, z) { var w = ucF(st, x, z); return W(w[0], w[1]); };
            for (var a3 = 0; a3 <= nA; a3++) pts.push([at(st.x0 + a3 * leg / nA, c[1] + ri + 0.01), at(st.x0 + a3 * leg / nA, c[1] + ro - 0.01), yOf(a3)]);
            for (var b3 = 1; b3 <= nArc * 2; b3++) { var t3 = Math.PI / 2 - b3 * Math.PI / (nArc * 2);
              pts.push([at(c[0] + Math.cos(t3) * (ri + 0.01), c[1] + Math.sin(t3) * (ri + 0.01)), at(c[0] + Math.cos(t3) * (ro - 0.01), c[1] + Math.sin(t3) * (ro - 0.01)), yOf(nA + b3 / 2)]); }
            for (var e3 = 1; e3 <= nB; e3++) pts.push([at(c[0] - e3 * legB / nB, c[1] - ri - 0.01), at(c[0] - e3 * legB / nB, c[1] - ro + 0.01), yOf(nA + nArc + e3)]);
            var pr = { p: [], n: [] }, TH2 = 0.17, cw = at(c[0], c[1]);
            var tri = function (A, Bq, Cq, want) {   // (wound to face the way it should)
              var u1 = [Bq[0] - A[0], Bq[1] - A[1], Bq[2] - A[2]], u2 = [Cq[0] - A[0], Cq[1] - A[1], Cq[2] - A[2]];
              var nx = u1[1] * u2[2] - u1[2] * u2[1], ny = u1[2] * u2[0] - u1[0] * u2[2], nz = u1[0] * u2[1] - u1[1] * u2[0], l = Math.hypot(nx, ny, nz); if (l < 1e-9) return;
              if (nx * want[0] + ny * want[1] + nz * want[2] < 0) { var t = Bq; Bq = Cq; Cq = t; nx = -nx; ny = -ny; nz = -nz; }
              var nn = [nx / l, ny / l, nz / l]; pr.p.push(A, Bq, Cq); pr.n.push(nn, nn, nn); };
            var quad = function (A, Bq, Cq, D, want) { tri(A, Bq, Cq, want); tri(A, Cq, D, want); };
            for (var k3 = 0; k3 < pts.length - 1; k3++) { var P0 = pts[k3], P1 = pts[k3 + 1];
              var i0 = [P0[0][0], P0[2] - TH2, P0[0][1]], o0 = [P0[1][0], P0[2] - TH2, P0[1][1]], i1 = [P1[0][0], P1[2] - TH2, P1[0][1]], o1 = [P1[1][0], P1[2] - TH2, P1[1][1]];
              var I0 = [i0[0], P0[2], i0[2]], O0 = [o0[0], P0[2], o0[2]], I1 = [i1[0], P1[2], i1[2]], O1 = [o1[0], P1[2], o1[2]];
              quad(i0, o0, o1, i1, [0, -1, 0]);   // the soffit
              var oc = [(o0[0] + o1[0]) / 2 - cw[0], 0, (o0[2] + o1[2]) / 2 - cw[1]], ic = [-((i0[0] + i1[0]) / 2 - cw[0]), 0, -((i0[2] + i1[2]) / 2 - cw[1])];
              quad(o0, o1, O1, O0, oc); quad(i0, i1, I1, I0, ic); }   // (its edges: the outer string and the inner one against the core)
            B.add(pr, M4.trs(0, 0, 0, 0, 1, 1, 1), hex('#e4e0d8'), MT.ceilPlain); })();
          // (v267) the floor round the head of the stairwell finished to the stair's true outline: the opening is cut in 0.2 m squares of the
          //  part's frame (the stair stands at an odd angle to it), which left a saw-toothed dark edge all round - the floor is laid back over
          //  the teeth, 3 mm proud, right up to the curve and the legs' edges, and over the core and the half-disc inside the turn
          if (st.rot) (function () { var M = 0.5, yF = y1 + 0.003, pr = { p: [], n: [] }, xm = Math.min(st.x0, xb), NA = 32;
            function P3(x, z) { var q = ucF(st, x, z); return [q[0], yF, q[1]]; }
            function tri(A, B2, C) { var u1 = [B2[0] - A[0], 0, B2[2] - A[2]], u2 = [C[0] - A[0], 0, C[2] - A[2]], ny = u1[2] * u2[0] - u1[0] * u2[2]; if (Math.abs(ny) < 1e-9) return;
              if (ny < 0) { var t = B2; B2 = C; C = t; } pr.p.push(A, B2, C); pr.n.push([0, 1, 0], [0, 1, 0], [0, 1, 0]); }
            function rect(x0r, z0r, x1r, z1r) { var a = P3(x0r, z0r), b = P3(x1r, z0r), cc = P3(x1r, z1r), d = P3(x0r, z1r); tri(a, b, cc); tri(a, cc, d); }
            for (var k = 0; k < NA; k++) { var t0 = Math.PI / 2 - k * Math.PI / NA, t1 = Math.PI / 2 - (k + 1) * Math.PI / NA;
              var o0 = P3(c[0] + Math.cos(t0) * ro, c[1] + Math.sin(t0) * ro), o1 = P3(c[0] + Math.cos(t1) * ro, c[1] + Math.sin(t1) * ro);
              var O0 = P3(c[0] + Math.cos(t0) * (ro + M), c[1] + Math.sin(t0) * (ro + M)), O1 = P3(c[0] + Math.cos(t1) * (ro + M), c[1] + Math.sin(t1) * (ro + M));
              tri(o0, O0, O1); tri(o0, O1, o1);                                                                                  // (the ring outside the turn)
              var i0 = P3(c[0] + Math.cos(t0) * ri, c[1] + Math.sin(t0) * ri), i1 = P3(c[0] + Math.cos(t1) * ri, c[1] + Math.sin(t1) * ri); tri(P3(c[0], c[1]), i0, i1); }   // (the half-disc inside it)
            rect(xm - M, c[1] - ri, c[0], c[1] + ri);                 // (the core between the legs)
            rect(xb - M, c[1] - ro - M, c[0], c[1] - ro);             // (along the outside of the second leg)
            rect(xb - M, c[1] - ro, xb, c[1] - ri);                   // (beyond the second leg's end, where it comes out onto the floor)
            rect(c[0] - M, c[1] + ri, c[0], c[1] + ro + M);           // (where the turn meets the first leg, left under the floor)
            var FM = FLOORM[part.kind] || FLOORM.nb; B.add(pr, M4.trs(0, 0, 0, ang, 1, 1, 1), FM[1], FM[0]);
            // (and it is floor to walk on: the ring, the core and the half-disc as solid pieces, matching what is drawn)
            var aqR = ang - TH - (st.rot || 0), cR = function (x0r, z0r, x1r, z1r) { var q = ucF(st, (x0r + x1r) / 2, (z0r + z1r) / 2), w = W(q[0], q[1]); cols.add(w[0], w[1], (x1r - x0r) / 2, (z1r - z0r) / 2, aqR, y1 - 0.3, yF, 3); };
            for (var k2 = 0; k2 < NA; k2++) { var ta = Math.PI / 2 - (k2 + 0.5) * Math.PI / NA, rm2 = ro + M / 2, mq = ucF(st, c[0] + Math.cos(ta) * rm2, c[1] + Math.sin(ta) * rm2), mw = W(mq[0], mq[1]);
              cols.add(mw[0], mw[1], rm2 * Math.PI / NA / 2 + 0.02, M / 2, ang + (st.m ? -1 : 1) * (Math.PI / 2 - ta) - TH - (st.rot || 0), y1 - 0.3, yF, 3); }
            cR(xm - M, c[1] - ri, c[0], c[1] + ri); cR(xb - M, c[1] - ro - M, c[0], c[1] - ro); cR(xb - M, c[1] - ro, xb, c[1] - ri); cR(c[0] - M, c[1] + ri, c[0], c[1] + ro + M);
            for (var j2 = 0; j2 < 4; j2++) { var zh = Math.sqrt(Math.max(0, ri * ri - Math.pow((j2 + 1) * ri / 4, 2))); if (zh > 0.05) cR(c[0] + j2 * ri / 4, c[1] - zh, c[0] + (j2 + 1) * ri / 4, c[1] + zh); }
          })();
          // its enclosure: the core it turns round (a wall at the inner edge of both legs and of the half turn) and the curved wall
          // round the outside of the turn, a storey high - carried up to a rail's height on the top floor, where no stair goes on up;
          // balustrades up the open outer edges of the legs, and round the head of the stairwell on the floor above
          var topmost = !(S.stairs || []).some(function (o) { return o !== st && o.type === 'ucurve' && o.part === st.part && Math.abs(o.c[0] - c[0]) < 0.1 && Math.abs(o.c[1] - c[1]) < 0.1 && Math.abs(o.y0 - y1) < 0.05; });
          var wTop = y1 + (topmost ? 1.1 : 0), WC = COL.plaster;
          function seg(xa, za, xb, zb, ya, yb, th, col, mat, kind) {   // a wall (or rail) piece from (xa,za) to (xb,zb) in the part's frame
            var qa = ucF(st, xa, za), qb = ucF(st, xb, zb), pa = W(qa[0], qa[1]), pb = W(qb[0], qb[1]), L = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]); if (L < 0.02) return;
            var qm = [(qa[0] + qb[0]) / 2, (qa[1] + qb[1]) / 2];   // (no piece of the enclosure across a doorway the sheet draws into the stairwell)
            if (part.levels.some(function (Lv) { return Lv.y >= ya - 0.3 && Lv.y <= yb - 1.5 && (Lv.doors || []).some(function (d) { return qm[0] > d[0] - 0.12 && qm[0] < d[2] + 0.12 && qm[1] > d[1] - 0.12 && qm[1] < d[3] + 0.12; }); })) return;
            var a2 = Math.atan2(pb[0] - pa[0], pb[1] - pa[1]) + Math.PI / 2, mx = (pa[0] + pb[0]) / 2, mz = (pa[1] + pb[1]) / 2;
            B.add(P.box(), M4.trs(mx, (ya + yb) / 2, mz, a2, L + (mat === MT.glass ? 0 : 0.02), yb - ya, th), col, mat); cols.add(mx, mz, L / 2 + 0.01, th / 2, a2, ya, yb, kind); }   // (v257: glass panels butt exactly - each stepping up from the last, overlapped by 2 cm they had shimmered at every joint)
          var nW = 24;
          if (st.open) (function () {   // (v267: a stair standing open in a hall - the technology area's: no walls round its turn)
            // (v324) its sides as one smooth piece each, following the pitch: a plastered string from the floor to just over the line of
            //  the nosings, a glass balustrade on it and a steel handrail on top - along the first leg, round the half turn and back down
            //  the second (and round the inside of the turn). They were stepped pieces, one per tread - a sawtooth string with the
            //  winders' corners poking through it, panes and rail lengths stepping and overlapping - the "juddering" edge seen across
            //  the hall. On the floor it climbs to, a glass guard round the head of the turn, its foot on the rising rail.
            var at = function (x, z) { var w = ucF(st, x, z); return W(w[0], w[1]); };
            var hP = function (tau) { return y0 + (Math.min(tau, N - 1) + 1) * rh2; };   // (the line of the nosings: tread k's front edge at tau = k)
            function path(r, arcOnly) { var Sm = [], i;
              if (!arcOnly) for (i = 0; i <= nA * 2; i++) Sm.push({ x: st.x0 + leg * i / (nA * 2), z: c[1] + r, ox: 0, oz: 1, tau: i / 2, A: 1 });
              for (i = arcOnly ? 0 : 1; i <= nArc * 4; i++) { var t = Math.PI / 2 - i * Math.PI / (nArc * 4); Sm.push({ x: c[0] + Math.cos(t) * r, z: c[1] + Math.sin(t) * r, ox: Math.cos(t), oz: Math.sin(t), tau: nA + i / 4 }); }
              if (!arcOnly) for (i = 1; i <= nB * 2; i++) Sm.push({ x: c[0] - legB * i / (nB * 2), z: c[1] - r, ox: 0, oz: -1, tau: nA + nArc + i / 2 });
              return Sm; }
            function band(Sm, dIn, dOut, ybF, ytF, col, mat, kind, under) {
              var pr = { p: [], n: [] }, V = Sm.map(function (q) { var a = at(q.x + q.ox * dIn, q.z + q.oz * dIn), b = at(q.x + q.ox * dOut, q.z + q.oz * dOut), o = [b[0] - a[0], b[1] - a[1]], ol = Math.hypot(o[0], o[1]) || 1;
                return { a: a, b: b, yb: ybF(q), yt: ytF(q), o: [o[0] / ol, 0, o[1] / ol] }; });
              var ok = function (v) { return v.yt - v.yb > 0.015; };
              function tri(P0, P1, P2, n0, n1, n2, want) { var u1 = [P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]], u2 = [P2[0] - P0[0], P2[1] - P0[1], P2[2] - P0[2]];
                var cx = u1[1] * u2[2] - u1[2] * u2[1], cy = u1[2] * u2[0] - u1[0] * u2[2], cz = u1[0] * u2[1] - u1[1] * u2[0]; if (Math.hypot(cx, cy, cz) < 1e-10) return;
                if (cx * want[0] + cy * want[1] + cz * want[2] < 0) { pr.p.push(P0, P2, P1); pr.n.push(n0, n2, n1); } else { pr.p.push(P0, P1, P2); pr.n.push(n0, n1, n2); } }
              function quad(P0, P1, P2, P3, n0, n1, n2, n3, want) { tri(P0, P1, P2, n0, n1, n2, want); tri(P0, P2, P3, n0, n2, n3, want); }
              var UP = [0, 1, 0], DN = [0, -1, 0], neg = function (v) { return [-v[0], -v[1], -v[2]]; };
              for (var i = 0; i + 1 < V.length; i++) { var v0 = V[i], v1 = V[i + 1]; if (!ok(v0) || !ok(v1)) continue;
                var A0 = [v0.a[0], v0.yb, v0.a[1]], A1 = [v1.a[0], v1.yb, v1.a[1]], B0 = [v0.b[0], v0.yb, v0.b[1]], B1 = [v1.b[0], v1.yb, v1.b[1]];
                var a0 = [v0.a[0], v0.yt, v0.a[1]], a1 = [v1.a[0], v1.yt, v1.a[1]], b0 = [v0.b[0], v0.yt, v0.b[1]], b1 = [v1.b[0], v1.yt, v1.b[1]];
                var wo = [(v0.o[0] + v1.o[0]) / 2, 0, (v0.o[2] + v1.o[2]) / 2];
                quad(B0, B1, b1, b0, v0.o, v1.o, v1.o, v0.o, wo);                       // (the face outwards)
                quad(A0, A1, a1, a0, neg(v0.o), neg(v1.o), neg(v1.o), neg(v0.o), neg(wo));   // (the face towards the stair)
                quad(a0, b0, b1, a1, UP, UP, UP, UP, UP);                               // (its top)
                if (under) quad(A0, B0, B1, A1, DN, DN, DN, DN, DN);
                var ma = [(v0.a[0] + v0.b[0]) / 2, (v0.a[1] + v0.b[1]) / 2], mb = [(v1.a[0] + v1.b[0]) / 2, (v1.a[1] + v1.b[1]) / 2], Lc = Math.hypot(mb[0] - ma[0], mb[1] - ma[1]);
                if (kind && Lc > 0.01) cols.add((ma[0] + mb[0]) / 2, (ma[1] + mb[1]) / 2, Lc / 2 + 0.01, Math.max(0.03, Math.abs(dOut - dIn) / 2), Math.atan2(mb[0] - ma[0], mb[1] - ma[1]) + Math.PI / 2, Math.min(v0.yb, v1.yb), Math.max(v0.yt, v1.yt), kind); }
              [0, V.length - 1].forEach(function (e) { var v = V[e], nb = V[e ? e - 1 : 1]; if (!v || !nb || !ok(v)) return;   // (its two ends closed)
                var tg = [(v.a[0] + v.b[0] - nb.a[0] - nb.b[0]) / 2, 0, (v.a[1] + v.b[1] - nb.a[1] - nb.b[1]) / 2], tl = Math.hypot(tg[0], tg[2]) || 1; tg = [tg[0] / tl, 0, tg[2] / tl];
                quad([v.a[0], v.yb, v.a[1]], [v.b[0], v.yb, v.b[1]], [v.b[0], v.yt, v.b[1]], [v.a[0], v.yt, v.a[1]], tg, tg, tg, tg, tg); });
              if (pr.p.length) B.add(pr, M4.trs(0, 0, 0, 0, 1, 1, 1), col, mat); }
            var foot = st.openFoot ? st.x0 + st.openFoot * leg / nLeg - 1e-6 : -1e9;
            OPENST.push({ c: at(c[0], c[1]), r: ro + 0.12, y0: y0, y1: y1 + 0.1, legs: [[at(Math.min(st.x0, xb) - 0.05, c[1] + ri - 0.1), at(c[0], c[1] + ri - 0.1), at(c[0], c[1] + ro + 0.12), at(Math.min(st.x0, xb) - 0.05, c[1] + ro + 0.12)],
              [at(Math.min(st.x0, xb) - 0.05, c[1] - ro - 0.12), at(c[0], c[1] - ro - 0.12), at(c[0], c[1] - ri + 0.1), at(Math.min(st.x0, xb) - 0.05, c[1] - ri + 0.1)]] });
            [[ro, 0, 1], [ri, 1, -1]].forEach(function (sd) { var r = sd[0], Sm = path(r, sd[1]), k = sd[2];   // (k: +1 the outside of the stair, -1 the inside of its turn)
              var off = function (d) { return k > 0 ? d : -d; }, lo = function (a, b) { return Math.min(off(a), off(b)); }, hi = function (a, b) { return Math.max(off(a), off(b)); };
              band(Sm, lo(-0.05, 0.06), hi(-0.05, 0.06), function () { return y0; }, function (q) { return hP(q.tau) + 0.05; }, WC, MT.plaster, 1, false);
              var Sg = Sm.filter(function (q) { return !(q.A && q.x < foot); });
              band(Sg, lo(0.0, 0.02), hi(0.0, 0.02), function (q) { return hP(q.tau) + 0.03; }, function (q) { return hP(q.tau) + 1.01; }, COL.glass, MT.glass, 1, false);
              band(Sg, lo(-0.02, 0.05), hi(-0.02, 0.05), function (q) { return hP(q.tau) + 1.0; }, function (q) { return hP(q.tau) + 1.06; }, COL.rail, MT.metal, 8, true);
              if (topmost) { var Sa = k > 0 ? Sm.filter(function (q) { return !q.A || q.x >= c[0] - 1e-6; }) : path(r, 1);   // (v325: round the turn and on along the second leg, where the floor runs beside it)
                band(Sa, lo(0.0, 0.02), hi(0.0, 0.02), function (q) { return Math.max(y1, hP(q.tau) + 1.06); }, function () { return y1 + 1.0; }, COL.glass, MT.glass, 1, false);
                band(Sa, lo(-0.02, 0.05), hi(-0.02, 0.05), function (q) { return hP(q.tau) + 1.06 < y1 + 0.96 ? y1 + 0.96 : y1 + 2; }, function () { return y1 + 1.02; }, COL.rail, MT.metal, 8, true); } });
          })();
          for (var k2 = 0; k2 < nW && !st.open; k2++) { var ta = Math.PI / 2 - k2 * Math.PI / nW, tb = Math.PI / 2 - (k2 + 1) * Math.PI / nW;
            seg(c[0] + Math.cos(ta) * (ro + 0.08), c[1] + Math.sin(ta) * (ro + 0.08), c[0] + Math.cos(tb) * (ro + 0.08), c[1] + Math.sin(tb) * (ro + 0.08), y0, wTop, 0.16, WC, MT.plaster, 1);
            seg(c[0] + Math.cos(ta) * (ri - 0.08), c[1] + Math.sin(ta) * (ri - 0.08), c[0] + Math.cos(tb) * (ri - 0.08), c[1] + Math.sin(tb) * (ri - 0.08), y0, wTop, 0.16, WC, MT.plaster, 1); }
          [1, -1].forEach(function (sg) { seg((sg > 0 ? st.x0 : xb) + 0.02, c[1] + sg * (ri - 0.08), c[0] + 0.02, c[1] + sg * (ri - 0.08), y0, wTop, 0.16, WC, MT.plaster, 1); });
          seg(Math.max(st.x0, xb) + 0.1, c[1] - ri + 0.1, Math.max(st.x0, xb) + 0.1, c[1] + ri - 0.1, y0, wTop, 0.2, WC, MT.plaster, 1);   // (the core's end wall)
          // the legs' outer edges: a glass balustrade with a steel handrail, stepping up with the treads (each leg's quarter)
          for (var g = 0; g < nLeg && !st.walled && !st.open; g++) {   // (st.walled: both legs run against walls - nothing to guard; st.open: drawn above, smooth)
            var ya1 = y0 + (g + 1) * rh2, yb1 = y1 - g * rh2;   // (the +z leg climbs from x0; the -z leg comes back down to x0)
            var xg0 = st.x0 + g * leg / nLeg, xg1 = st.x0 + (g + 1) * leg / nLeg;
            if (!(st.openFoot && g < st.openFoot)) {   // (st.openFoot: the first treads stand open to the floor beside them - the way on at the foot)
              if (g > 0) seg(xg0, c[1] + ro + 0.03, xg1, c[1] + ro + 0.03, ya1, ya1 + 1.0, 0.04, COL.glass, MT.glass, 1);
              seg(xg0, c[1] + ro + 0.03, xg1, c[1] + ro + 0.03, ya1 + 0.96, ya1 + 1.02, 0.06, COL.rail, MT.metal, 8); }
            var yq = yb1;   // (the -z leg: the quarter from xg0 to xg1 sits at the top of the stair, highest at x0)
            if (st.open) seg(xg0, c[1] - ro - 0.03, xg1, c[1] - ro - 0.03, y0, yq - rh2 + 0.02, 0.12, WC, MT.plaster, 1);   // (v268: an open stair's string down to the floor under its second leg)
            seg(xg0, c[1] - ro - 0.03, xg1, c[1] - ro - 0.03, yq, yq + 1.0, 0.04, COL.glass, MT.glass, 1);
            seg(xg0, c[1] - ro - 0.03, xg1, c[1] - ro - 0.03, yq + 0.96, yq + 1.02, 0.06, COL.rail, MT.metal, 8);
          }
          if (topmost && st.xb != null) {   // (the floor above runs on over the long first leg: a balustrade where it meets the open turn)
            seg(c[0] - 0.03, c[1] + ri - 0.08, c[0] - 0.03, c[1] + ro + 0.03, y1, y1 + 1.0, 0.04, COL.glass, MT.glass, 1);
            seg(c[0] - 0.03, c[1] + ri - 0.08, c[0] - 0.03, c[1] + ro + 0.03, y1 + 0.96, y1 + 1.02, 0.06, COL.rail, MT.metal, 8);
          } else if (topmost) {   // round the head of the stairwell, on the floor the stair climbs to: across the foot of the +z leg and along its side
            seg(st.x0 - 0.03, c[1] + ri - 0.08, st.x0 - 0.03, c[1] + ro + 0.03, y1, y1 + 1.0, 0.04, COL.glass, MT.glass, 1);
            seg(st.x0, c[1] + ro + 0.03, c[0], c[1] + ro + 0.03, y1, y1 + 1.0, 0.04, COL.glass, MT.glass, 1);
            seg(st.x0 - 0.03, c[1] + ri - 0.08, st.x0 - 0.03, c[1] + ro + 0.03, y1 + 0.96, y1 + 1.02, 0.06, COL.rail, MT.metal, 8);
            seg(st.x0, c[1] + ro + 0.03, c[0], c[1] + ro + 0.03, y1 + 0.96, y1 + 1.02, 0.06, COL.rail, MT.metal, 8);
          }
        }
      });
    });
    // ---- the visitors' entrance court (data/court.js, from the Stage 4 entrance drawings): paving, switch-back ramps and stairs,
    //      board-marked concrete walls, planting, Stair 1 to Portora House, Stair 6 to Steele Hall's basement, the entrance pavilion
    //      and the covered entrance ----
    (function () { var CT = BC.COURT; if (!CT) return;
      // (the court's model of the entrance - from the walkthrough video - put the stair tower's dark cladding and its fins as solid
      //  blocks 2 m inside the new build's south wall, in the entrance hall and Staircore 1: inside the drawn building the drawing wins,
      //  and only what stands above its roof is kept)
      function overNB(x0, z0, x1, z1) { var n = 0, m = 0;
        var stx = Math.min(0.5, (x1 - x0) / 2), stz = Math.min(0.5, (z1 - z0) / 2);   // (thin boxes - a wall, a fin - sampled down their middle)
        for (var px = x0 + stx / 2; px < x1; px += stx) for (var pz = z0 + stz / 2; pz < z1; pz += stz) { m++;
          if (S.parts.some(function (p) { if (p.kind !== 'nb') return false; var a = p.ang || 0, ca = Math.cos(a), sa = Math.sin(a), lx = px * ca - pz * sa, lz = px * sa + pz * ca;
            return p.levels.some(function (M) { return M.y > -0.5 && M.y < 4.5 && M.floor.some(function (f) { return lx > f[0] && lx < f[2] && lz > f[1] && lz < f[3]; }); }); })) n++; }
        return m ? n / m : 0; }
      var NB = [];
      CT.boxes.forEach(function (b) { var f = b[5] <= 0.1 ? 0 : overNB(b[0], b[1], b[2], b[3]);
        if (f === 0) { NB.push(b); return; }
        if (f >= 0.3) { if (b[5] > 8.2) { var c = b.slice(); c[4] = Math.max(c[4], 8.17); NB.push(c); } return; }   // (v235: from 2 cm over the roof's ceiling, not in its plane)
        // (partly inside - a long wall running in from the court: in 0.5 m pieces, those over the building's floors left out)
        var ax = (b[2] - b[0]) >= (b[3] - b[1]), Ln = ax ? b[2] - b[0] : b[3] - b[1], n = Math.max(1, Math.ceil(Ln / 0.5)), run = null;
        for (var i = 0; i <= n; i++) { var a0 = (ax ? b[0] : b[1]) + Ln * i / n, a1 = (ax ? b[0] : b[1]) + Ln * (i + 1) / n;
          var inside = i < n && overNB(ax ? a0 : b[0], ax ? b[1] : a0, ax ? a1 : b[2], ax ? b[3] : a1) >= 0.5;
          if (i < n && !inside) { if (!run) run = [a0, a1]; else run[1] = a1; }
          else if (run) { var c2 = b.slice(); if (ax) { c2[0] = run[0]; c2[2] = run[1]; } else { c2[1] = run[0]; c2[3] = run[1]; } NB.push(c2); run = null; } } });
      CT.boxes = NB;
      // (and its ramps and banks: trimmed back to where they leave the building - the grass bank and its kerbs began 2 m inside the
      //  entrance hall, in Staircore 1's first flight)
      CT.slopes = CT.slopes.map(function (sl) { var q = sl.slice(), ax = q[4] === 'x', lo = ax ? 0 : 1, hi = ax ? 2 : 3, L0 = q[hi] - q[lo], ya = q[5], yb = q[6];
        function strip(a0, a1) { return overNB(ax ? a0 : q[0], ax ? q[1] : a0, ax ? a1 : q[2], ax ? q[3] : a1); }
        var a = sl[lo], b = sl[hi];
        while (b - a > 0.3 && strip(a, a + 0.25) >= 0.5) a += 0.25;
        while (b - a > 0.3 && strip(b - 0.25, b) >= 0.5) b -= 0.25;
        if (b - a <= 0.3) return null;
        q[lo] = a; q[hi] = b; q[5] = ya + (yb - ya) * (a - sl[lo]) / L0; q[6] = ya + (yb - ya) * (b - sl[lo]) / L0; return q; }).filter(function (q) { return q; });
      // (v482) the path up to the visitor entrance paved right to Portora House's wall (its face is 5 cm past the court's drawn
      //  edge, x -36.27), and its ramp stopping where the landing at its top begins, not 5 cm into it (the two tops in one plane)
      CT.slopes.forEach(function (q) { if (q[7] !== 'paving' || Math.abs(q[2] + 36.32) > 0.01) return; q[2] = -36.2;
        if (q[4] === 'z' && q[3] > -6.36 && q[3] < -6.2) { var nz = -6.35; q[6] = q[5] + (q[6] - q[5]) * (nz - q[1]) / (q[3] - q[1]); q[3] = nz; } });
      CT.boxes.forEach(function (b) { if (b[6] === 'paving' && Math.abs(b[2] + 36.32) < 0.01 && b[1] > -6.4 && b[5] < 2.5) b[2] = -36.2; });
      // (v235: a box capped by another - the link's roof slab over the Steele Hall stair tower - stops under the cap: two tops at one
      //  height fought in the depth buffer, the roof and the bronze siding flickering through each other from the air)
      var CAPY = CT.boxes.map(function (b) { var t = b[5];
        CT.boxes.forEach(function (o) { if (o !== b && o[9] !== 'invisible' && Math.abs(o[5] - b[5]) < 0.004 && o[4] > b[4] + 0.01 && o[4] < t &&
          o[0] < b[2] - 0.01 && o[2] > b[0] + 0.01 && o[1] < b[3] - 0.01 && o[3] > b[1] + 0.01) t = o[4]; }); return t; });
      CT.boxes.forEach(function (b, bi) {
        var x0 = b[0], z0 = b[1], x1 = b[2], z1 = b[3], y0 = b[4], y1 = CAPY[bi], k = b[8], yv = y0 <= -0.9 ? -3 : y0;   // (built ground goes down out of sight)
        var bc = b[7], bm = MT[b[6]]; if (bc === '#1d1e20' && y1 > 6) { bc = '#bfae8e'; bm = MT.metal; }   // (the stair tower: (4) Prefa aluminium siding, bronze - the Upper Courtyard render)
        if (b[9] !== 'invisible') B.add(y0 > 0.5 ? P.box() : PRIMS.topSides, M4.trs((x0 + x1) / 2, (yv + y1) / 2, (z0 + z1) / 2, 0, x1 - x0, y1 - yv, z1 - z0), hex(bc), bm);   // (overhead pieces - the porch soffit, the link's roof - have undersides)
        // (v464) a near-black overhead piece - the visitor entrance's canopy - had shown its underside as a black hole over the spawn:
        //  its soffit is a mid-dark grey metal panel, lit by the paving below
        if (b[9] !== 'invisible' && y0 > 0.5 && bc === '#1d1e20' && y1 - y0 < 1.5) B.add(PRIMS.bottom, M4.trs((x0 + x1) / 2, y0 - 0.004, (z0 + z1) / 2, 0, x1 - x0 - 0.02, 0.01, z1 - z0 - 0.02), hex('#5a5e63'), MT.metal);
        if (k) cols.add((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 0, y0, b[5], k);
      });
      CT.slopes.forEach(function (sl) {   // a ramp: one sloping slab to look at, short level strips to walk on
        var x0 = sl[0], z0 = sl[1], x1 = sl[2], z1 = sl[3], ax = sl[4], ya = sl[5], yb = sl[6], yB = -3, col = hex(sl[8]), mat = MT[sl[7]];
        function hy(x, z) { var t = ax === 'x' ? (x - x0) / (x1 - x0) : (z - z0) / (z1 - z0); return ya + (yb - ya) * t; }
        var q = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]].map(function (p) { return [p[0], hy(p[0], p[1]), p[1]]; });
        var nrm = ax === 'x' ? BC.norm([-(yb - ya) / (x1 - x0), 1, 0]) : BC.norm([0, 1, -(yb - ya) / (z1 - z0)]), pr = { p: [], n: [] };
        [[0, 1, 2], [0, 2, 3]].forEach(function (t) { t.forEach(function (i) { pr.p.push(q[i]); pr.n.push(nrm); }); });
        var sides = [[q[0], q[1], [0, -1, 0]], [q[1], q[2], [0, 0, 1]], [q[2], q[3], [1, 0, 0]], [q[3], q[0], [0, 0, -1]]], ps = { p: [], n: [] };
        // (v482) each side's normal square out from its edge - it had pointed along the edge, so the planter's kerbs were lit as if
        //  side-on to the sun and their shadow lookup was never pushed off the face: shadow acne in rippling arcs down the kerbs
        sides.forEach(function (sd) { var a = sd[0], b = sd[1], n = BC.norm([-(b[2] - a[2]), 0, b[0] - a[0]]);
          [[a, [a[0], yB, a[2]], [b[0], yB, b[2]]], [a, [b[0], yB, b[2]], b]].forEach(function (tr) { tr.forEach(function (v) { ps.p.push(v); ps.n.push(n); }); }); });
        B.add(pr, M4.ident(), col, mat);
        if (mat === MT.grass) B.add(ps, M4.ident(), hex('#b9b5ac'), MT.concrete); else B.add(ps, M4.ident(), col, mat);   // (a lawn's edge: a kerb)
        var L2 = ax === 'x' ? x1 - x0 : z1 - z0, n2 = Math.max(2, Math.ceil(L2 / 0.25), Math.ceil(Math.abs(yb - ya) / 0.008)), st = L2 / n2;   // (v260: strips no more than 8 mm a rise - at 25 cm each, the main ramp's were 2.2 cm, and walking it went up a flight of tiny steps)
        for (var i = 0; i < n2; i++) {
          var a0 = (ax === 'x' ? x0 : z0) + i * st, cx = ax === 'x' ? a0 + st / 2 : (x0 + x1) / 2, cz = ax === 'x' ? (z0 + z1) / 2 : a0 + st / 2;
          cols.add(cx, cz, ax === 'x' ? st / 2 : (x1 - x0) / 2, ax === 'x' ? (z1 - z0) / 2 : st / 2, 0, yB, hy(cx, cz) + 0.01, 3);
        }
      });
      (CT.trees || []).forEach(function (t, k) {   // the planter's three trees
        FOREST.add(t[0], t[2], t[1], 'young', 0.95 + 0.06 * (k % 2), k + 1);
        cols.add(t[0], t[1], 0.25, 0.25, 0, t[2] - 1, t[2] + 2.5, 6);
      });
      // (v482) Portora House's west wall comes down to the court's path: the wall stops 15 cm under the survey's ground there, which
      //  stands up to half a metre over the path - a gap under it, the ground showing through as a bank of grass along the house. Its
      //  stone base course, 3 cm proud of the wall, from under the paving to over the wall's foot, its top running up with the path
      (function () { var XF = -36.30, XB = -36.27, Z0 = -31.3, Z1 = -5.85, m = { p: [], n: [] }, S = [];
        function pathY(z) { return z < -29.17 ? 0 : z > -6.35 ? 2.0 : 2.0 * (z + 29.17) / 22.82; }
        for (var z = Z0; z < Z1 + 0.01; z += 0.5) { var zz = Math.min(z, Z1), tb = Math.max(pathY(zz) + 0.32, terrain(-35.84, zz) - 0.02); S.push([zz, pathY(zz) - 0.25, tb]); }
        for (var i = 0; i + 1 < S.length; i++) { var a = S[i], b = S[i + 1], nF = [-1, 0, 0], nU = [0, 1, 0];
          m.p.push([XF, a[1], a[0]], [XF, b[1], b[0]], [XF, b[2], b[0]], [XF, a[1], a[0]], [XF, b[2], b[0]], [XF, a[2], a[0]]); m.n.push(nF, nF, nF, nF, nF, nF);
          m.p.push([XF, a[2], a[0]], [XF, b[2], b[0]], [XB + 0.05, b[2], b[0]], [XF, a[2], a[0]], [XB + 0.05, b[2], b[0]], [XB + 0.05, a[2], a[0]]); m.n.push(nU, nU, nU, nU, nU, nU); }
        B.add(m, M4.ident(), COL.phRender, MT.ashlar); })();
      // (v482) the planter's lawn planted up: a border of flowers along each kerb and a ring round each tree (js/flowers.js)
      var LAWN = CT.slopes.filter(function (q) { return q[7] === 'grass' && q[4] === 'z' && Math.abs(q[0] + 47.43) < 0.05; })[0];
      if (LAWN && BC.plantBed) BC.plantBed({ B: B, MT: MT, hex: hex, slope: LAWN, trees: CT.trees || [], kerbs: [[LAWN[2], -1], [LAWN[0], 1]] });
      EXTS.push([-51.5, -35.5, -32.0, -3.0]);   // (keep the court's made ground as it is)
    })();
    // ---- parapets: round the flat roofs, except where the roof meets the wall of another building (Steele Hall, the link, Portora House)
    PAR.forEach(function (q) {
      var r = q.r, c = q.W((r[0] + r[2]) / 2, (r[1] + r[3]) / 2), hw = (r[2] - r[0]) / 2 + 0.3, hd = (r[3] - r[1]) / 2 + 0.3;
      if (Math.max(r[2] - r[0], r[3] - r[1]) < 0.6) return;   // corner stubs
      var clash = cols.near(c[0], c[1]).some(function (k) {
        if (k.kind === 3 && Math.abs(k.y1 - (q.y0 - 0.35)) < 0.45) { var l3 = cols.local(k, c[0], c[1]); return Math.abs(l3[0]) < k.hw + 0.45 && Math.abs(l3[1]) < k.hd + 0.45; }   // a floor runs on at roof level: a doorway, not a roof edge
        if (k.kind !== 1 || k.y1 < q.y1 - 0.05 || k.y0 > q.y0 + 0.05) return false;
        var l = cols.local(k, c[0], c[1]); return Math.abs(l[0]) < k.hw + Math.min(hw, hd) && Math.abs(l[1]) < k.hd + Math.min(hw, hd); });
      if (clash) return;
      // (a line across the middle of a roof - roof at the same level on both sides of it - is no edge: no parapet there)
      var thinX = (r[2] - r[0]) < (r[3] - r[1]), mx = (r[0] + r[2]) / 2, mz = (r[1] + r[3]) / 2;
      function roofAt(lx, lz) { var w = q.W(lx, lz); return cols.near(w[0], w[1]).some(function (k) { if (k.kind !== 4 || Math.abs(k.y1 - q.y0) > 0.3) return false; var l4 = cols.local(k, w[0], w[1]); return Math.abs(l4[0]) <= k.hw && Math.abs(l4[1]) <= k.hd; }); }
      if ([-0.3, 0, 0.3].every(function (t) { var L2 = thinX ? (r[3] - r[1]) : (r[2] - r[0]), px = thinX ? mx : mx + t * L2, pz = thinX ? mz + t * L2 : mz;
        return thinX ? roofAt(r[0] - 0.6, pz) && roofAt(r[2] + 0.6, pz) : roofAt(px, r[1] - 0.6) && roofAt(px, r[3] + 0.6); })) return;
      var pf = (q.col === COL.brick || q.col === COL.buff) ? nbFacade(c[0], c[1], q.y0, q.y1)[0] : [0, 0, q.col, q.mat];
      B.add(PRIMS.topSides, M4.trs(c[0], (q.y0 + q.y1) / 2, c[1], q.ang, r[2] - r[0], q.y1 - q.y0, r[3] - r[1]), pf[2], pf[3]);
      cols.add(c[0], c[1], (r[2] - r[0]) / 2, (r[3] - r[1]) / 2, q.ang, q.y0, q.y1, 8);
    });
    // ---- (v238) the light well: paved, open to the sky, a parapet round its top on the three single-storey sides (the sports hall's
    //      wall rises past it on the fourth); a gully along the middle
    //      (v270: down at the lower ground floor - the well lights the storey below: no floor across it at the ground floor, its paving at
    //      Level B1 with rendered walls up to the ground floor's slab round it, a planted bed along its west side)
    (function () { var A = LWELL, y = -4.15 - 0.004, PV = hex('#b4b0a7'), tri = { p: [], n: [] };
      function V(q) { return [q[0], y, q[1]]; }
      [[0, 1, 2], [0, 2, 3]].forEach(function (t) { var a = A[t[0]], b = A[t[1]], c = A[t[2]], up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0;
        (up ? [a, b, c] : [a, c, b]).forEach(function (q) { tri.p.push(V(q)); tri.n.push([0, 1, 0]); }); });
      B.add(tri, M4.trs(0, 0, 0, 0, 1, 1, 1), PV, MT.paving);
      for (var z = -102.6; z < -92.9; z += 0.5) { var xs = []; for (var x = -42.6; x < -34.8; x += 0.05) if (inPoly(x, z + 0.25, A)) xs.push(x);
        if (xs.length) { var xa = xs[0] - 0.15, xb = xs[xs.length - 1] + 0.15; cols.add((xa + xb) / 2, z + 0.25, (xb - xa) / 2, 0.27, 0, y - 0.25, y + 0.004, 3); } }
      B.add(P.box(), M4.trs(-39.6, y + 0.006, -97.4, -0.15, 0.18, 0.012, 7.2), hex('#6e6c68'), MT.metal);   // (the gully grating down its middle)
      [[0, 1], [1, 2], [2, 3], [3, 0]].forEach(function (e) { var a = A[e[0]], b = A[e[1]], ux = b[0] - a[0], uz = b[1] - a[1], L = Math.hypot(ux, uz), cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, ry = Math.atan2(-uz, ux);
        var ix = -uz / L, iz = ux / L; if (!inPoly(cx + ix * 0.4, cz + iz * 0.4, A)) { ix = -ix; iz = -iz; }   // (the walls round the well, inside its edge, up to the slab)
        // (v281) with a gap at each doorway onto the well - the Circulation's door at its north-west corner was walled up behind
        var ux1 = ux / L, uz1 = uz / L, gaps = ALLD.filter(function (dd) { if (Math.abs(dd.y + 4.15) > 0.3) return false; var dx = dd.c[0] - (cx + ix * 0.12), dz = dd.c[1] - (cz + iz * 0.12);
          return Math.abs(dx * ix + dz * iz) < 0.7 && Math.abs(dx * ux1 + dz * uz1) < L / 2 + 0.5; }).map(function (dd) { var t = (dd.c[0] - a[0]) * ux1 + (dd.c[1] - a[1]) * uz1, hl = Math.max(Math.abs(dd.r[2] - dd.r[0]), Math.abs(dd.r[3] - dd.r[1])) / 2 + 0.05; return [t - hl, t + hl]; }).sort(function (p1, p2) { return p1[0] - p2[0]; });
        var runs = [], t0 = 0; gaps.forEach(function (g) { if (g[0] > t0 + 0.02) runs.push([t0, Math.min(L, g[0])]); t0 = Math.max(t0, g[1]); }); if (t0 < L - 0.02) runs.push([t0, L]);
        runs.forEach(function (rn) { var m = (rn[0] + rn[1]) / 2, Lr = rn[1] - rn[0], wx = a[0] + ux1 * m + ix * 0.12, wz = a[1] + uz1 * m + iz * 0.12;
          B.add(PRIMS.topSides, M4.trs(wx, (y - 0.3 - 0.02) / 2, wz, ry, Lr, -0.02 - (y - 0.3), 0.24), hex('#cfc9bd'), MT.render || MT.plaster);
          cols.add(wx, wz, Lr / 2, 0.12, ry, y - 0.3, -0.02, 1); });
        gaps.forEach(function (g) { var m = (Math.max(0, g[0]) + Math.min(L, g[1])) / 2, Lg = Math.min(L, g[1]) - Math.max(0, g[0]); if (Lg <= 0) return; var wx = a[0] + ux1 * m + ix * 0.12, wz = a[1] + uz1 * m + iz * 0.12;
          B.add(PRIMS.topSides, M4.trs(wx, (y + 2.2 + -0.02) / 2, wz, ry, Lg, -0.02 - (y + 2.2), 0.24), hex('#cfc9bd'), MT.render || MT.plaster);   // (the wall over the doorway)
          cols.add(wx, wz, Lg / 2, 0.12, ry, y + 2.2, -0.02, 1); }); });
      [[-41.6, -96.0], [-41.6, -98.6], [-41.4, -101.0]].forEach(function (q, k) {   // (a raised bed of evergreen shrubs along the sports hall's wall)
        B.add(PRIMS.topSides, M4.trs(q[0], y + 0.22, q[1], 0, 0.9, 0.45, 2.2), hex('#6f6a63'), MT.concrete);
        for (var j = 0; j < 3; j++) B.add(BC.P.sphere ? BC.P.sphere(8) : P.box(), M4.trs(q[0] + (j % 2 ? 0.1 : -0.1), y + 0.75 + (j === 1 ? 0.15 : 0), q[1] - 0.65 + j * 0.65, k + j, 0.55, 0.5, 0.6), hex(['#3f7a3a', '#4c8a43', '#356b31'][(j + k) % 3]), MT.leaf || MT.paint);
        cols.add(q[0], q[1], 0.45, 1.1, 0, y, y + 0.45, 7); });
      [[0, 1], [1, 2], [2, 3]].forEach(function (e) { var a = A[e[0]], b = A[e[1]], ux = b[0] - a[0], uz = b[1] - a[1], L = Math.hypot(ux, uz), cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, ry = Math.atan2(-uz, ux);
        var y0 = 4.15, y1 = 5.2, pf = nbFacade(cx, cz, y0, y1)[0];
        B.add(PRIMS.topSides, M4.trs(cx, (y0 + y1) / 2, cz, ry, L + 0.36, y1 - y0, 0.36), pf[2], pf[3]);
        B.add(P.box(), M4.trs(cx, y1 + 0.025, cz, ry, L + 0.42, 0.05, 0.44), hex('#b8b9b6'), MT.metal);   // (the coping)
        cols.add(cx, cz, (L + 0.36) / 2, 0.18, ry, y0, y1 + 0.05, 8); });
    })();
    // ---- the courtyard's two levels, as in the walkthrough: round the lower courtyard's south side, between its curve and the
    //      second curve on the Level 00 sheet, the wide terrace of steps to sit on and climb (west) and the raised rock garden in
    //      its curved dark brick wall (east); on the upper courtyard, two lawns and the covered walkways ----
    (function () {
      // (v270: in eighth-metre cells - the quarter-metre ones stepped round the curve in plain sight - and the brick cheek wall along the
      //  courtyard's edge laid as one smooth run of wall, below, not as a staircase of cells)
      var G0 = 0.125, rows = {}, STONE = [hex('#bdb6a8'), hex('#b3ab9c')], BRICK = hex('#2f2d2e'), TURF = hex('#5e8a45'), NT = 10, RISE = (CY_UP - CY_LO) / NT;
      for (var z = -110; z < -76.2; z += G0) for (var x = -36; x < 7.4; x += G0) { var cx = x + G0 / 2, cz = z + G0 / 2;
        var dIn = polyDist(cx, cz, CY_LOW); if (dIn <= 0) continue; var dOut = -polyDist(cx, cz, CY_OUT); if (dOut < -2.9) continue;
        if (inFoot(cx, cz)) continue;   // (not inside the buildings round it)
        var f = dOut <= 0 ? 1 : dIn / (dIn + dOut), top, kind, col, mat, lq = nbl(cx, cz);
        if (dOut <= 0) { top = CY_UP - 0.004; kind = 3; col = hex('#bdb2a0'); mat = MT.paving; }   // (the paved strip along their top, over the ground's step - v235: 4 mm under a floor that reaches over it, not in its plane)
        else if (lq[0] < ST_X1) continue;   // (the steps: built below in the wing's frame)
        else if (dIn < 0.4) continue;
        else { top = CY_LO + 1.25 + Math.round(Math.pow(f, 0.8) * (CY_UP - CY_LO - 1.25) / 0.2) * 0.2; kind = 5; col = TURF; mat = MT.grass; }
        var key = z.toFixed(3); (rows[key] = rows[key] || []).push([x, top, kind, col, mat]); }
      Object.keys(rows).forEach(function (kz) { var R = rows[kz], z = +kz, i = 0;
        while (i < R.length) { var j = i; while (j + 1 < R.length && Math.abs(R[j + 1][0] - R[j][0] - G0) < 1e-6 && R[j + 1][1] === R[i][1] && R[j + 1][2] === R[i][2]) j++;
          var x0 = R[i][0], x1 = R[j][0] + G0, top = R[i][1];
          B.add(PRIMS.topSides, M4.trs((x0 + x1) / 2, (CY_LO - 0.3 + top) / 2, z + G0 / 2, 0, x1 - x0, top - CY_LO + 0.3, G0), R[i][3], R[i][4]);
          cols.add((x0 + x1) / 2, z + G0 / 2, (x1 - x0) / 2, G0 / 2, 0, CY_LO - 0.3, top, R[i][2]); i = j + 1; } });
      // the cheek wall: along every edge of the lower courtyard with the bank behind it, 0.4 m thick, 1.25 m high, in short straight runs
      for (var ei = 0; ei < CY_LOW.length; ei++) { var ea = CY_LOW[ei], eb = CY_LOW[(ei + 1) % CY_LOW.length], ex = eb[0] - ea[0], ez = eb[1] - ea[1], EL = Math.hypot(ex, ez); if (EL < 0.05) continue;
        var nx = ez / EL, nz = -ex / EL, m0 = [(ea[0] + eb[0]) / 2, (ea[1] + eb[1]) / 2]; if (polyDist(m0[0] + nx * 0.3, m0[1] + nz * 0.3, CY_LOW) <= 0) { nx = -nx; nz = -nz; }
        var nS = Math.max(1, Math.ceil(EL / 1.0));
        for (var si = 0; si < nS; si++) { var t0 = si / nS, t1 = (si + 1) / nS, pa = [ea[0] + ex * t0, ea[1] + ez * t0], pb = [ea[0] + ex * t1, ea[1] + ez * t1], pm = [(pa[0] + pb[0]) / 2 + nx * 0.2, (pa[1] + pb[1]) / 2 + nz * 0.2];
          var dOm = -polyDist(pm[0], pm[1], CY_OUT); if (dOm <= 0 || dOm < -2.9 || inFoot(pm[0], pm[1]) || pm[0] < -36 || pm[0] > 7.4 || pm[1] < -110 || pm[1] > -76.2 || nbl(pm[0], pm[1])[0] < ST_X1) continue;
          var aW = Math.atan2(-ez, ex), segL = EL / nS + 0.04;
          B.add(PRIMS.topSides, M4.trs(pm[0], (CY_LO - 0.3 + CY_LO + 1.25) / 2, pm[1], aW, segL, 1.55, 0.4), BRICK, MT.brick);
          B.add(P.box(), M4.trs(pm[0], CY_LO + 1.27, pm[1], aW, segL, 0.04, 0.46), hex('#8d8a84'), MT.concrete);   // (its coping)
          cols.add(pm[0], pm[1], segL / 2, 0.2, aW, CY_LO - 0.3, CY_LO + 1.25, 1); } }
      // the steps (Level 00 sheet; the walkthrough): ten broad seating treads between the circulation core and the stair, the stair
      //  of 24 risers beside them, and the rock garden's pale cheek wall rising with it - boxes square to the wing
      function stepBox(xa, xb, za, zb, top, col, kind) { var c = nbw((xa + xb) / 2, (za + zb) / 2);
        B.add(PRIMS.topSides, M4.trs(c[0], (CY_LO - 0.3 + top) / 2, c[1], NB1A, xb - xa, top - CY_LO + 0.3, zb - za), col, MT.concrete);
        cols.add(c[0], c[1], (xb - xa) / 2, (zb - za) / 2, NB1A, CY_LO - 0.3, top, kind); }
      var DZ = (ST_Z1 - ST_Z0) / NT, DS = (ST_Z1 - ST_Z0) / 24;
      for (var k = 1; k <= NT; k++) stepBox(ST_X0, ST_XB, ST_Z0 + (k - 1) * DZ, ST_Z0 + k * DZ, CY_LO + k * RISE, STONE[k % 2], 5);
      for (var k2 = 1; k2 <= 24; k2++) { var t2 = CY_LO + k2 * (CY_UP - CY_LO) / 24;
        stepBox(ST_XB, ST_XS, ST_Z0 + (k2 - 1) * DS, ST_Z0 + k2 * DS, t2, STONE[1], 5);
        stepBox(ST_XS, ST_X1, ST_Z0 + (k2 - 1) * DS, ST_Z0 + k2 * DS, Math.max(CY_LO + 1.35, Math.min(CY_UP, t2) + 0.9), hex('#a59d8f'), 1); }
      // a steel handrail up the middle of the stair
      (function () { var a = nbw((ST_XB + ST_XS) / 2, ST_Z0), b = nbw((ST_XB + ST_XS) / 2, ST_Z1), L = Math.hypot(b[0] - a[0], b[1] - a[1]), sl = Math.atan2(CY_UP - CY_LO, L);
        B.add(P.box(), M4.trs((a[0] + b[0]) / 2, (CY_LO + CY_UP) / 2 + 0.95, (a[1] + b[1]) / 2, NB1A, 0.05, 0.05, Math.hypot(L, CY_UP - CY_LO), -sl), hex('#3a3d42'), MT.metal);
        for (var q = 0; q <= 4; q++) { var u = q / 4, pz = ST_Z0 + 0.4 + (ST_Z1 - ST_Z0 - 0.8) * u, pc = nbw((ST_XB + ST_XS) / 2, pz), py = CY_LO + (CY_UP - CY_LO) * (pz - ST_Z0) / (ST_Z1 - ST_Z0);
          B.add(P.box(), M4.trs(pc[0], py + 0.47, pc[1], NB1A, 0.05, 0.95, 0.05), hex('#3a3d42'), MT.metal); } })();
      // the deck over the yard by the WC block (Level 00), its soffit over the lower courtyard, a glass balustrade along its edge and
      //  on along the upper courtyard's edge above the lower one (the Level 00 sheet's double line with its posts)
      (function () { var drow = {};
        for (var z = -116.5; z < -107.45; z += G0) for (var x = 4.1; x < 16.1; x += G0) { var cx = x + G0 / 2, cz = z + G0 / 2; if (nbl(cx, cz)[1] < -109.95) continue;
          (drow[z.toFixed(2)] = drow[z.toFixed(2)] || []).push(x); }
        Object.keys(drow).forEach(function (kz) { var R = drow[kz], z = +kz, i = 0;
          while (i < R.length) { var j = i; while (j + 1 < R.length && Math.abs(R[j + 1] - R[j] - G0) < 1e-6) j++;
            var x0 = R[i], x1 = R[j] + G0; B.add(P.box(), M4.trs((x0 + x1) / 2, CY_UP - 0.177, z + G0 / 2, 0, x1 - x0, 0.346, G0), hex('#bdb2a0'), MT.paving);   // (v235: its top 4 mm under the floor's, where a floor runs over it)
            B.add(P.box(), M4.trs((x0 + x1) / 2, CY_UP - 0.356, z + G0 / 2, 0, x1 - x0, 0.01, G0), hex('#e4e0d8'), MT.render);   // (its soffit: plain painted, as outside)
            cols.add((x0 + x1) / 2, z + G0 / 2, (x1 - x0) / 2, G0 / 2, 0, CY_UP - 0.35, CY_UP, 3); i = j + 1; } });
        var zA = -114.25, zB = -104, GL = hex('#a9c7d6'), RL = hex('#3a3d42');
        B.add(P.box(), M4.trs(4.12, CY_UP + 0.55, (zA + zB) / 2, 0, 0.03, 1.0, zB - zA), GL, MT.glass);
        B.add(P.box(), M4.trs(4.12, CY_UP + 1.07, (zA + zB) / 2, 0, 0.07, 0.05, zB - zA), RL, MT.metal);
        cols.add(4.12, (zA + zB) / 2, 0.05, (zB - zA) / 2, 0, CY_UP, CY_UP + 1.1, 2); })();
      // retaining walls where the lower courtyard's edge meets higher open ground (no building, no terrace there): board-marked concrete
      (function () { var RW = hex('#9b968d');
        function anyFloor(x, z) { return S.parts.some(function (q) { var a = q.ang || 0, c = Math.cos(a), sn = Math.sin(a), lx = x * c - z * sn, lz = x * sn + z * c;
          return q.levels.some(function (M) { return M.y < -1 && (M.floor || []).some(function (f) { return lx > f[0] - 0.6 && lx < f[2] + 0.6 && lz > f[1] - 0.6 && lz < f[3] + 0.6; }); }); }); }
        for (var e = 0; e < CY_LOW.length; e++) { var A = CY_LOW[e], Bp = CY_LOW[(e + 1) % CY_LOW.length], L = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]); if (L < 0.2) continue;
          var tx = (Bp[0] - A[0]) / L, tz = (Bp[1] - A[1]) / L, n = Math.ceil(L / 0.5), sg = L / n, ang = Math.atan2(-tz, tx);
          for (var k = 0; k < n; k++) { var mx = A[0] + tx * (k + 0.5) * sg, mz = A[1] + tz * (k + 0.5) * sg, nx = -tz, nz = tx;
            if (polyDist(mx + nx * 0.45, mz + nz * 0.45, CY_LOW) < 0) { nx = -nx; nz = -nz; }
            var px = mx + nx * 0.45, pz = mz + nz * 0.45; if (anyFloor(px, pz)) continue; var g = terrain(px, pz); if (g < CY_LO + 1) continue;
            var cx = mx + nx * 0.15, cz = mz + nz * 0.15;
            B.add(PRIMS.topSides, M4.trs(cx, (CY_LO - 0.3 + g) / 2, cz, ang, sg + 0.02, g - CY_LO + 0.3, 0.3), RW, MT.concrete);
            cols.add(cx, cz, sg / 2 + 0.01, 0.15, ang, CY_LO - 0.3, g, 1); } } })();
      // a boulder: a lumpy, faceted ball - the same for a given seed - its underside flattened where it sits in the ground
      function boulder(seed) { var Q = P.sphere(16), out = { p: [], n: [] }, k1 = 1.3 + (seed % 5) * 0.21, k2 = 2.1 + (seed % 7) * 0.17;
        function d(v) { var x = v[0] * 2, y = v[1] * 2, z = v[2] * 2, r = 1 + 0.14 * Math.sin(k1 * x * 3.1 + seed) * Math.cos(k2 * z * 2.3 + seed * 0.7) + 0.08 * Math.sin(5.3 * y + k1 * x * 2 + seed * 1.3) + 0.05 * Math.sin(9.1 * x + 7.7 * z + seed);
          var q = [v[0] * r, v[1] * r, v[2] * r]; if (q[1] < -0.22) q[1] = -0.22 + (q[1] + 0.22) * 0.25; return q; }
        for (var a = 0; a < Q.p.length; a += 3) { var A = d(Q.p[a]), Bv = d(Q.p[a + 1]), C = d(Q.p[a + 2]);
          var ux = Bv[0] - A[0], uy = Bv[1] - A[1], uz = Bv[2] - A[2], wx = C[0] - A[0], wy = C[1] - A[1], wz = C[2] - A[2], nn = BC.norm([uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]);
          var c0 = [(A[0] + Bv[0] + C[0]) / 3, (A[1] + Bv[1] + C[1]) / 3, (A[2] + Bv[2] + C[2]) / 3]; if (nn[0] * c0[0] + nn[1] * c0[1] + nn[2] * c0[2] < 0) nn = [-nn[0], -nn[1], -nn[2]];
          out.p.push(A, Bv, C); out.n.push(nn, nn, nn); }
        return out; }
      // the rock garden: big sandstone boulders, low shrubs, three trees (deterministic places on the mound)
      var ROCK = [hex('#a99c88'), hex('#9b8f7c'), hex('#b4a58d')], SHR = [hex('#4f7d3a'), hex('#5c8c40')];
      function mound(x, z) { var dIn = polyDist(x, z, CY_LOW), dOut = -polyDist(x, z, CY_OUT); if (dIn < 0.9 || dOut < 0.6 || nbl(x, z)[0] < ST_X1 + 1.2) return null; var f = dIn / (dIn + dOut); return CY_LO + 1.25 + Math.pow(f, 0.8) * (CY_UP - CY_LO - 1.25); }
      // (as in the walkthrough: big rounded sandstone boulders two or three metres across, round clipped shrubs between them, tall
      //  trees rising out of the grass behind - picked over the mound on a jittered grid, the same every time)
      var spots = [];
      for (var gz2 = -101; gz2 < -80; gz2 += 2.4) for (var gx2 = -23; gx2 < 4.4; gx2 += 2.4) { var jx = gx2 + ((gz2 * 3.7 + gx2 * 1.3) % 1 + 1) % 1 * 1.2, jz = gz2 + ((gx2 * 2.9 - gz2) % 1 + 1) % 1 * 1.2, hh = mound(jx, jz); if (hh !== null) spots.push([jx, jz, hh]); }
      var trees = 0;   // (the video: five trees, the rest boulders packed close with clipped shrubs between)
      spots.forEach(function (q, i) { var px = q[0], pz = q[1], h = q[2], t = [0, 0, 1, 0, 2, 0, 0, 1][i % 8];
        if (t === 2 && trees >= 5) t = 0; if (t === 2) trees++;
        if (t === 0) { var sc = 2.3 + (i % 4) * 0.35; if (BC.PROPSYS && BC.PROPSYS.has('boulder') && i % 2 === 0) BC.PROPSYS.put('boulder', px, h - sc * 0.08, pz, i * 0.9, sc * 0.75); else B.add(BC.MODELS.rock(i % 7), M4.trs(px, h - sc * 0.06, pz, i * 0.9, sc * 0.6, sc * 0.52, sc * 0.5), ROCK[i % 3], MT.stone);   // (v424: every other one the scanned boulder - Poly Haven)   // (v269: a real boulder - rounded, with fracture faces across it)
          if (i % 3 === 0) B.add(BC.MODELS.rock(7 + i % 5), M4.trs(px + 0.9, h - sc * 0.05, pz - 0.6, i, sc * 0.4, sc * 0.36, sc * 0.35), ROCK[(i + 1) % 3], MT.stone);
          cols.add(px, pz, sc * 0.55, sc * 0.5, i * 0.9, h - 0.3, h + sc * 0.5, 1); }
        else if (t === 1) { RG_SHRUBS.push([px, h, pz, 1.3 + (i % 3) * 0.2]); RG_SHRUBS.push([px + 0.5, h, pz - 0.4, 1.0]); }   // (clipped shrubs, as the planting beds' own)
        else { FOREST.add(px, h, pz, 'young', 0.8 + (i % 3) * 0.08, 500 + i); cols.add(px, pz, 0.18, 0.18, 0, h, h + 5, 6); } });
      // a steel handrail along the top of the rock garden's wall and where the terraces meet it
      // the covered walkways on the upper courtyard, as the Level 00 sheet draws them: ACROSS its north end, 4.8 m wide (z -64.5 to
      //  -59.7), from the west wing's double doors (x -38.1) to the east wing, where it runs on into the porch to that wing's double
      //  doors (x 11.2); and DOWN its east side in front of the east wing (x 4.5 to the wing's wall at 7.5). Dark steel columns on the
      //  sheet's marks (about 3.5 m apart) along the open sides only - against a wall the wall carries the roof; a flat roof at 3.0 m
      //  with a deep fascia and a pale soffit (v267: the walkway had been drawn 3-4 m south of the doors, along the reception block's
      //  end wall, and the north lawn ran across where it belongs)
      var POST = hex('#2b2c2f'), RF = hex('#3a3b3f'), SOF = hex('#dcdcd8'), WY = CY_UP, RT = 3.0;
      function canopy(x0, z0, x1, z1) {
        B.add(PRIMS.topSides, M4.trs((x0 + x1) / 2, WY + RT + 0.06, (z0 + z1) / 2, 0, x1 - x0, 0.12, z1 - z0), RF, MT.roof);
        B.add(P.box(), M4.trs((x0 + x1) / 2, WY + RT - 0.015, (z0 + z1) / 2, 0, x1 - x0, 0.03, z1 - z0), SOF, MT.render);
        cols.add((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 0, WY + RT - 0.03, WY + RT + 0.12, 4); }
      function fascia(x0, z0, x1, z1) { B.add(P.box(), M4.trs((x0 + x1) / 2, WY + RT + 0.03, (z0 + z1) / 2, 0, x1 - x0, 0.36, z1 - z0), RF, MT.metal); }
      function post(px, pz) { B.add(P.box(), M4.trs(px, WY + (RT - 0.03) / 2, pz, 0, 0.15, RT - 0.03, 0.15), POST, MT.metal);
        B.add(P.box(), M4.trs(px, WY + 0.01, pz, 0, 0.28, 0.02, 0.28), POST, MT.metal);   // (its base plate)
        cols.add(px, pz, 0.09, 0.09, 0, WY, WY + RT, 1); }
      var XW = -37.98, XC = -29.1, XE = 4.5, XF = 7.5, ZN = -64.5, ZS = -59.7, ZE0 = -78.8, ZE1 = -34.6, FT = 0.06;
      canopy(XW, ZN, XE, ZS); canopy(XE, ZE0, XF, ZE1);
      fascia(XW, ZN - FT, XE - FT, ZN); fascia(XC, ZS, XE - FT, ZS + FT);                              // (across: along its open sides)
      fascia(XE - FT, ZE0 - FT, XF, ZE0); fascia(XE - FT, ZE1, XF, ZE1 + FT);                          // (down the side: its two ends)
      fascia(XE - FT, ZE0, XE, ZN); fascia(XE - FT, ZS, XE, ZE1);                                       // (and its open side, either side of the junction)
      var PX = []; for (var q = 0; q <= 11; q++) PX.push(-34.2 + q * (XE + 34.2) / 11);
      PX.forEach(function (x) { post(x, ZN); if (x > XC + 1) post(x, ZS); });
      for (var q2 = 0; q2 < 4; q2++) post(XE, ZE0 + q2 * (ZN - ZE0) / 4);
      for (var q3 = 1; q3 <= 7; q3++) post(XE, ZS + q3 * (ZE1 - ZS) / 7);
      // (the long planter along the south side: one tree, as drawn)
      (function () { var tx = -14.9, tz = -38.4, ty = groundAt(tx, tz); FOREST.add(tx, ty, tz, 'young', 1.05, 611); cols.add(tx, tz, 0.2, 0.2, 0, ty, ty + 4, 6); })();
    })();
    // ---- the stage (v267): the room behind the Multi-Purpose Hall's proscenium is the stage, raised 0.8 m as the Level 00 sheet's
    //      side steps show (up from the corridor to its two west doors, up from the lift lobby to the north, down into the wing to the
    //      south). A black timber deck with a white edge to its apron (0.3 m into the hall), steps down into the hall at both ends of
    //      the apron, deep red house curtains gathered at the sides under a pelmet, black drapes along the back, a lectern, and a
    //      lighting bar over the front of the hall. (The proscenium opening now runs up to 4.6 m, the doors onto the deck stand on it:
    //      data/school.js) ----
    (function () {
      var SH = 0.8, DK = hex('#2b2725'), DKS = hex('#161516'), EDGE = hex('#ecebe4'), RED = hex('#7d1426'), REDD = hex('#5c0d1b'), BLK = hex('#141416'), BLKD = hex('#0c0c0d'), STEEL = hex('#3a3d42'), OAK = hex('#7a5533');
      function slab(x0, z0, x1, z1, top) {   // a piece of deck or a tread: black sides, a black-stained timber top
        B.add(P.box(), M4.trs((x0 + x1) / 2, (top - 0.02) / 2, (z0 + z1) / 2, 0, x1 - x0, top - 0.02, z1 - z0), DKS, MT.paint);
        B.add(P.box(), M4.trs((x0 + x1) / 2, top - 0.01, (z0 + z1) / 2, 0, x1 - x0, 0.02, z1 - z0), DK, MT.wood);
        cols.add((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 0, 0, top, 3); }
      // the deck: the stage between its walls, the alcove by the north steps, and the apron through the opening
      slab(-62.433, -60.909, -56.744, -51.566, SH); slab(-57.82, -61.874, -56.744, -60.909, SH); slab(-56.744, -59.25, -56.14, -52.95, SH);
      [0, 1, 2, 3].forEach(function (i) { var xe = -56.165 + i * 0.3, ye = SH - i * 0.2; B.add(P.box(), M4.trs(xe, ye + 0.002, -56.1, 0, 0.05, 0.004, 6.3), EDGE, MT.paint); });   // (white nosings: the apron's edge and each step's)
      function flight(n, x0, z0, x1, z1, axis, upTo) {   // n treads rising towards (axis 'x-' / 'x+' / 'z-' / 'z+'), the top one at upTo - 0.2
        for (var i = 0; i < n; i++) { var t = upTo - 0.2 * (n - i), a, b;
          if (axis === 'x-') { b = x1 - i * (x1 - x0) / n; a = b - (x1 - x0) / n; slab(a, z0, b, z1, t); }
          else if (axis === 'x+') { a = x0 + i * (x1 - x0) / n; b = a + (x1 - x0) / n; slab(a, z0, b, z1, t); }
          else if (axis === 'z-') { b = z1 - i * (z1 - z0) / n; a = b - (z1 - z0) / n; slab(x0, a, x1, b, t); }
          else { a = z0 + i * (z1 - z0) / n; b = a + (z1 - z0) / n; slab(x0, a, x1, b, t); } } }
      // (treads listed from the bottom: each 0.2 m up, the last one level with the deck)
      flight(3, -56.14, -59.25, -55.24, -52.95, 'x-', SH);   // into the hall: the whole width of the opening (v268: no edge to fall off)
      flight(3, -58.52, -51.566, -56.744, -50.666, 'z-', SH);                                                   // down into the south wing
      flight(3, -58.826, -62.2, -57.92, -61.3, 'z+', SH); slab(-58.826, -61.3, -57.92, -60.909, SH);           // up from the lift lobby
      [[-61.75, -60.775, -59.15], [-57.3, -56.325, -54.7]].forEach(function (q) {                               // the side steps in the corridor
        flight(3, -63.7, q[0], -62.738, q[1], 'z+', SH); slab(-63.7, q[1], -62.43, q[2], SH);   // (the landing runs on under the door to the deck)
        // (a steel balustrade along their open side and the landing's end)
        var y1 = SH + 1.0;
        B.add(P.box(), M4.trs(-63.67, y1, (q[0] + q[2]) / 2, 0, 0.05, 0.05, q[2] - q[0]), STEEL, MT.metal);
        B.add(P.box(), M4.trs((-63.7 - 62.738) / 2, y1, q[2] - 0.03, 0, 0.96, 0.05, 0.05), STEEL, MT.metal);
        [q[0] + 0.05, (q[0] + q[1]) / 2, q[1], (q[1] + q[2]) / 2, q[2] - 0.03].forEach(function (z) { B.add(P.box(), M4.trs(-63.67, y1 / 2, z, 0, 0.04, y1, 0.04), STEEL, MT.metal); });
        cols.add(-63.67, (q[0] + q[2]) / 2, 0.03, (q[2] - q[0]) / 2, 0, 0, y1, 8); cols.add((-63.7 - 62.738) / 2, q[2] - 0.03, 0.48, 0.03, 0, 0, y1, 8); });
      // the house curtains: pleated, gathered at both sides of the opening just behind the proscenium, a pelmet across the top
      function drape(x, z0, z1, y0, y1, c0, c1, n) { var dz = (z1 - z0) / n;
        for (var i = 0; i < n; i++) B.add(P.box(), M4.trs(x + (i % 2 ? 0.05 : -0.05), (y0 + y1) / 2, z0 + (i + 0.5) * dz, 0, 0.07, y1 - y0, dz * 1.15), i % 2 ? c1 : c0, MT.paint); }
      drape(-56.93, -59.25, -57.75, SH + 0.01, 4.72, RED, REDD, 12); drape(-56.93, -54.45, -52.95, SH + 0.01, 4.72, RED, REDD, 12);
      drape(-56.86, -59.25, -52.95, 4.05, 4.72, RED, REDD, 40);
      cols.add(-56.93, -58.5, 0.1, 0.75, 0, SH, 4.7, 1); cols.add(-56.93, -53.7, 0.1, 0.75, 0, SH, 4.7, 1);
      drape(-62.3, -60.8, -51.68, SH + 0.01, 6.2, BLK, BLKD, 46);                                               // the black drapes at the back
      // a lectern, centre stage, facing the hall
      (function () { var x = -57.7, z = -56.1, y = SH;
        B.add(P.box(), M4.trs(x, y + 0.03, z, 0, 0.5, 0.06, 0.62), OAK, MT.wood);
        B.add(P.box(), M4.trs(x, y + 0.55, z, 0, 0.36, 1.0, 0.5), OAK, MT.wood);
        B.add(P.box(), M4.trs(x + 0.02, y + 1.1, z, 0, 0.5, 0.04, 0.6, 0, 0.35), OAK, MT.wood);
        B.add(P.box(), M4.trs(x + 0.185, y + 0.6, z, 0, 0.01, 0.34, 0.3), hex('#c9a227'), MT.metal);   // (its brass plate)
        cols.add(x, z, 0.26, 0.31, 0, y, y + 1.2, 7); })();
      // the lighting bar over the front of the hall, hung from the roof, its lanterns turned on the stage
      (function () { var x = -53.4, y = 6.3, z0 = -59.4, z1 = -52.8;
        B.add(P.box(), M4.trs(x, y, (z0 + z1) / 2, 0, 0.06, 0.06, z1 - z0), STEEL, MT.metal);
        [z0 + 0.3, z1 - 0.3].forEach(function (z) { B.add(P.box(), M4.trs(x, (y + 7.5) / 2, z, 0, 0.03, 7.5 - y, 0.03), STEEL, MT.metal); });
        for (var k = 0; k < 6; k++) { var z = z0 + 0.6 + k * (z1 - z0 - 1.2) / 5;
          B.add(P.box(), M4.trs(x, y - 0.12, z, 0, 0.03, 0.2, 0.03), STEEL, MT.metal);
          B.add(P.box(), M4.trs(x - 0.05, y - 0.32, z, Math.PI, 0.46, 0.24, 0.24, 0, -0.6), hex('#1d1e21'), MT.metal);
          B.add(P.box(), M4.trs(x - 0.25, y - 0.47, z, Math.PI, 0.02, 0.2, 0.2, 0, -0.6), hex("#fff3c4"), MT.paint); } })();
    })();
    // ---- roofs from the consultation video: the two teaching wings under charcoal pitched roofs with glazed monitor rooflights
    //      along the ridge; Portora House under hipped slate roofs ----
    function prism(W, ang, x0, z0, x1, z1, y, rise, alongX, col, mat, hipped) {
      var L = alongX ? x1 - x0 : z1 - z0, D = alongX ? z1 - z0 : x1 - x0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, c = W(cx, cz);
      var r = hipped ? Math.min(0.45, D / 2 / L) : 0, pr = P.hip(r), ry = ang + (alongX ? 0 : Math.PI / 2);
      B.add(pr, M4.trs(c[0], y, c[1], ry, L, rise, D), col, mat);
      cols.add(c[0], c[1], (x1 - x0) / 2, (z1 - z0) / 2, ang, y, y + rise * 0.5, 4);
    }
    var RCH = hex('#323337'), SLATE = hex('#3f434a');
    // (v471: the two teaching wings as the Stage 4 roof plan (RF-1403) and elevations C and D draw them - not one roof over each whole
    //  wing, as the consultation video had it, but a 30-degree roof of dark grey clay tiles over the outer classrooms only, 11.1 m
    //  across, its eaves at 80.66 and ridge at 83.867 AOD (8.51 and 11.72 here), and flat roofs behind it on the courtyard side; brick
    //  gables at each end rising 0.2 m over the tiles to 84.064 (11.91); the rooflights where the roof plan draws them, three-pane, in
    //  the slope over the corridor side. The east wing in two lengths with the flat-roofed link between, the north wing one length.)
    var EAV = 8.508, RID = 11.717, GTOP = 11.914, T30 = Math.tan(Math.PI / 6);
    // [part, alongX, outer eaves, inner eaves, tiles from, tiles to, [gable from, gable to]..., rooflight centres along the ridge, their offset in from the inner eaves]
    [['nb0', false, 27.33, 16.214, -105.58, -66.76, [[-106.12, -105.58], [-66.76, -66.18]], [-93.18, -78.15], 0.99],
     ['nb0', false, 27.33, 16.214, -61.59, -36.72, [[-62.13, -61.59], [-36.72, -36.14]], [-54.31, -46.24], 0.99],
     ['nb1', true, -129.62, -118.504, -70.9, 13.25, [[-71.45, -70.9], [13.25, 13.75]], [-57.96, -46.56, -34.5], 1.56]].forEach(function (q) {
      var p = info.parts[q[0]], alongX = q[1], o = q[2], n = q[3], a0 = q[4], a1 = q[5], c0 = Math.min(o, n), c1 = Math.max(o, n), sg = n > o ? 1 : -1;
      var rise = RID - EAV, ry = p.ang + (alongX ? 0 : Math.PI / 2), mid = (o + n) / 2;
      function rect(u0, u1, v0, v1) { return alongX ? [u0, v0, u1, v1] : [v0, u0, v1, u1]; }   // (along the ridge u, across it v - to the part's x, z)
      function at(u, v) { return alongX ? p.W(u, v) : p.W(v, u); }
      var rr = rect(a0, a1, c0, c1); prism(p.W, p.ang, rr[0], rr[1], rr[2], rr[3], EAV, rise, alongX, RCH, MT.roof, false);
      var cm = at((a0 + a1) / 2, mid), cg = at((a0 + a1) / 2, o + (o - n) / Math.abs(o - n) * 0.07);
      B.add(P.box(), M4.trs(cm[0], RID + 0.04, cm[1], ry, a1 - a0, 0.12, 0.32), hex('#2a2b2e'), MT.roof);          // (the ridge tiles)
      B.add(P.box(), M4.trs(cg[0], EAV - 0.07, cg[1], ry, a1 - a0, 0.15, 0.16), hex('#2b2d30'), MT.metal);          // (the gutter along the outer eaves)
      q[6].forEach(function (g) {   // the gables, in the wing's brick, their tops 0.2 m over the tiles
        var cgx = at((g[0] + g[1]) / 2, mid), fc = nbFacade(cgx[0], cgx[1], 8.6, 8.7)[0];
        var gr = rect(g[0], g[1], c0, c1); prism(p.W, p.ang, gr[0], gr[1], gr[2], gr[3], EAV + 0.2, GTOP - EAV - 0.2, alongX, fc[2], fc[3], false);
        B.add(P.box(), M4.trs(cgx[0], 8.15 + (EAV + 0.2 - 8.15) / 2, cgx[1], ry, g[1] - g[0], EAV + 0.2 - 8.15, c1 - c0), fc[2], fc[3]);
        cols.add(cgx[0], cgx[1], (alongX ? g[1] - g[0] : c1 - c0) / 2, (alongX ? c1 - c0 : g[1] - g[0]) / 2, p.ang, 8.15, EAV + 0.2 + (GTOP - EAV - 0.2) * 0.5, 4); });
      q[7].forEach(function (u) {   // the rooflights: a three-pane unit, 3.86 m along the slope's foot, 1.45 m up it (plan), in a dark frame
        var d = q[8], v = n - sg * d, hy = EAV + d * T30, c = at(u, v), tilt = sg * Math.PI / 6;
        B.add(P.box(), M4.trs(c[0], hy + 0.05, c[1], ry, 3.86, 0.14, 1.45 / Math.cos(Math.PI / 6), tilt), hex('#26282b'), MT.metal);
        [-1.22, 0, 1.22].forEach(function (k) { var cp = at(u + k, v); G.add(P.box(), M4.trs(cp[0], hy + 0.145, cp[1], ry, 1.12, 0.04, 1.2, tilt), COL.glass, MT.glass); }); });
    });
    // ---- external steps from a door standing above the ground outside it: a landing at the door, then a flight along the wall down
    //      to the ground, its risers sized to meet it (Steele Hall's west door, over the lower ground on that side) ----
    function doorSteps(x, z, y, out, along, w) {   // out: unit vector away from the wall; along: the flight's direction
      var STONE2 = hex('#b9b2a5'), RL = hex('#2e3338'), ang = Math.atan2(-along[1], along[0]), lc = [x + out[0] * 0.8, z + out[1] * 0.8];
      B.add(PRIMS.topSides, M4.trs(lc[0], (y - 0.3 + groundAt(lc[0], lc[1]) - 0.3) / 2 + 0.15, lc[1], ang, 1.6, y - groundAt(lc[0], lc[1]) + 0.3, 1.6), STONE2, MT.concrete);
      cols.add(lc[0], lc[1], 0.8, 0.8, ang, groundAt(lc[0], lc[1]) - 0.3, y, 5);
      var top = y, k = 0, sx = lc[0] + along[0] * 0.95, sz = lc[1] + along[1] * 0.95;
      while (k < 30) { var gx = sx + along[0] * k * 0.3, gz = sz + along[1] * k * 0.3, g = groundAt(gx, gz); top -= 0.17; if (top <= g + 0.04) break;
        B.add(PRIMS.topSides, M4.trs(gx, (g - 0.3 + top) / 2, gz, ang, 0.3, top - g + 0.3, w), STONE2, MT.concrete); cols.add(gx, gz, 0.15, w / 2, ang, g - 0.3, top, 5); k++; }
      // a steel handrail on the open side
      var e0 = [lc[0] + out[0] * 0.75, lc[1] + out[1] * 0.75], e1 = [e0[0] + along[0] * (0.95 + k * 0.3), e0[1] + along[1] * (0.95 + k * 0.3)];
      for (var q = 0; q <= k; q += 3) { var px = e0[0] + along[0] * (0.95 + q * 0.3), pz = e0[1] + along[1] * (0.95 + q * 0.3), py = y - 0.17 * q; B.add(P.box(), M4.trs(px, py + 0.5, pz, 0, 0.05, 1.0, 0.05), RL, MT.metal); }
      cols.add((e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2, Math.hypot(e1[0] - e0[0], e1[1] - e0[1]) / 2, 0.05, ang, y - 0.17 * k, y + 1.0, 1); }
    // Steele Hall's west door (its sill 2.6 m over the ground outside): a landing at the door and a straight flight of steps down to the
    //  west, as wide as the doors, steel railings both sides (owner's call, Dec 2026)
    (function () { var X0 = -60.55, Z0 = -34.73, Z1 = -32.73, LD = 1.6, STONE2 = hex('#b9b2a5'), RL = hex('#2e3338'), zc = (Z0 + Z1) / 2, w = Z1 - Z0;
      var gEnd = groundAt(X0 - LD - 5, zc), n = Math.max(1, Math.round((0 - gEnd) / 0.17)), rise = (0 - gEnd) / n;
      B.add(PRIMS.topSides, M4.trs(X0 - LD / 2, (gEnd - 0.3) / 2, zc, 0, LD, -gEnd + 0.3, w), STONE2, MT.concrete); cols.add(X0 - LD / 2, zc, LD / 2, w / 2, 0, gEnd - 0.3, 0, 5);
      for (var k = 1; k < n; k++) { var x = X0 - LD - (k - 0.5) * 0.3, top = -k * rise, g = groundAt(x, zc);
        B.add(PRIMS.topSides, M4.trs(x, (g - 0.3 + top) / 2, zc, 0, 0.3, top - g + 0.3, w), STONE2, MT.concrete); cols.add(x, zc, 0.15, w / 2, 0, g - 0.3, top, 5); }
      var xEnd = X0 - LD - (n - 1) * 0.3, run = X0 - LD - xEnd, slope = Math.atan2(-gEnd - rise, run);
      [Z0 - 0.05, Z1 + 0.05].forEach(function (z) {
        B.add(P.box(), M4.trs(X0 - LD / 2, 1.0, z, 0, LD, 0.05, 0.05), RL, MT.metal);   // (the landing's rail)
        B.add(P.box(), M4.trs((X0 - LD + xEnd) / 2, (0 + gEnd + rise) / 2 + 1.0, z, 0, Math.hypot(run, -gEnd - rise), 0.05, 0.05, 0, slope), RL, MT.metal);
        for (var q = 0; q <= n; q += 3) { var px = X0 - LD - Math.min(q, n - 1) * 0.3, py = -Math.min(q, n - 1) * rise; B.add(P.box(), M4.trs(px, py + 0.5, z, 0, 0.05, 1.0, 0.05), RL, MT.metal); }
        B.add(P.box(), M4.trs(X0 - LD, 0.5, z, 0, 0.05, 1.0, 0.05), RL, MT.metal);
        cols.add((X0 + xEnd) / 2, z, (X0 - xEnd) / 2, 0.04, 0, gEnd, 1.05, 1); });
    })();
    // ---- the sports area: 3G hockey pitch (markings, goals, fence, floodlights), multi-use games area, two tennis courts ----
    (function () {
      var ANG = Math.atan2(-SP_U[1], SP_U[0]), WH = hex('#f4f6f2'), TURF = hex('#46a84c'), MUGA = hex('#6c9c86'), TEN = hex('#3f72b5'), TENS = hex('#4f9a5f'), FEN = hex('#2d4a38'), STEEL = hex('#7d858c');
      function at(s, t, y) { var q = spP(s, t); return [q[0], y == null ? 0 : y, q[1]]; }
      function slab(s, t, w, l, y, col, mat) { var q = spP(s + w / 2, t + l / 2); B.add(P.box(), M4.trs(q[0], y, q[1], ANG, w, 0.04, l), col, mat); }
      function lineST(s0, t0, s1, t1, y, wd) { var L = Math.hypot(s1 - s0, t1 - t0), q = spP((s0 + s1) / 2, (t0 + t1) / 2), a = ANG - Math.atan2(t1 - t0, s1 - s0);
        B.add(P.box(), M4.trs(q[0], y, q[1], a, L, 0.012, wd || 0.1), WH, MT.paint); }
      function arcST(cs, ct, r, a0, a1, y, dash) { var n = Math.max(8, Math.round(r * Math.abs(a1 - a0) / 0.8)); for (var i = 0; i < n; i++) { if (dash && i % 2) continue;
          var u0 = a0 + (a1 - a0) * i / n, u1 = a0 + (a1 - a0) * (i + 1) / n; lineST(cs + Math.cos(u0) * r, ct + Math.sin(u0) * r, cs + Math.cos(u1) * r, ct + Math.sin(u1) * r, y, 0.1); } }
      function fence(s0, t0, s1, t1, h, gapAt) { var L = Math.hypot(s1 - s0, t1 - t0), n = Math.max(1, Math.round(L / 2.5));
        for (var i = 0; i <= n; i++) { var s = s0 + (s1 - s0) * i / n, t = t0 + (t1 - t0) * i / n; if (gapAt && Math.abs(i / n - gapAt) < 0.05) continue; var q = spP(s, t); B.add(P.box(), M4.trs(q[0], h / 2, q[1], 0, 0.08, h, 0.08), FEN, MT.metal); }
        var segs = gapAt ? [[0, gapAt - 0.04], [gapAt + 0.04, 1]] : [[0, 1]];
        segs.forEach(function (g) { var a0 = [s0 + (s1 - s0) * g[0], t0 + (t1 - t0) * g[0]], a1 = [s0 + (s1 - s0) * g[1], t0 + (t1 - t0) * g[1]], LL = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]), q = spP((a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2), a = ANG - Math.atan2(a1[1] - a0[1], a1[0] - a0[0]);
          G.add(P.box(), M4.trs(q[0], h / 2, q[1], a, LL, h, 0.02), FEN, MT.mesh || MT.glass);   // (v356: weldmesh you can see through, not a green glass sheet) [0.05, h - 0.05].forEach(function (ry) { B.add(P.box(), M4.trs(q[0], ry, q[1], a, LL, 0.06, 0.06), FEN, MT.metal); });
          cols.add(q[0], q[1], LL / 2, 0.06, a, -0.5, h, 1); }); }
      // the 3G pitch
      slab(0, 0, SP_W, SP_L, 0.075, TURF, MT.grass);
      var Y = 0.1, ps0 = (SP_W - 55) / 2, pt0 = (SP_L - 91.4) / 2, ps1 = ps0 + 55, pt1 = pt0 + 91.4, cs = SP_W / 2;
      lineST(ps0, pt0, ps1, pt0, Y); lineST(ps0, pt1, ps1, pt1, Y); lineST(ps0, pt0, ps0, pt1, Y); lineST(ps1, pt0, ps1, pt1, Y);
      lineST(ps0, SP_L / 2, ps1, SP_L / 2, Y); [22.9, 91.4 - 22.9].forEach(function (d) { lineST(ps0, pt0 + d, ps1, pt0 + d, Y); });
      [[pt0, 1], [pt1, -1]].forEach(function (g) { var t = g[0], k = g[1];   // the shooting circles (14.63 m) and the dashed 5 m line, the goals
        arcST(cs - 1.83, t, 14.63, k > 0 ? Math.PI / 2 : -Math.PI, k > 0 ? Math.PI : -Math.PI / 2, Y); arcST(cs + 1.83, t, 14.63, k > 0 ? 0 : -Math.PI / 2, k > 0 ? Math.PI / 2 : 0, Y);
        lineST(cs - 1.83, t + k * 14.63, cs + 1.83, t + k * 14.63, Y); arcST(cs - 1.83, t, 19.63, k > 0 ? Math.PI / 2 : -Math.PI, k > 0 ? Math.PI : -Math.PI / 2, Y, true); arcST(cs + 1.83, t, 19.63, k > 0 ? 0 : -Math.PI / 2, k > 0 ? Math.PI / 2 : 0, Y, true);
        var gq = at(cs, t - k * 0.6); [-1.83, 1.83].forEach(function (o) { var pq = spP(cs + o, t); B.add(P.box(), M4.trs(pq[0], 1.07, pq[1], 0, 0.06, 2.14, 0.06), WH, MT.paint); });
        var bar = spP(cs, t); B.add(P.box(), M4.trs(bar[0], 2.14, bar[1], ANG, 3.72, 0.06, 0.06), WH, MT.paint);
        var bk = spP(cs, t - k * 1.2); G.add(P.box(), M4.trs(bk[0], 1.07, bk[1], ANG, 3.66, 2.14, 0.02), hex('#e8e8e8'), MT.glass); B.add(P.box(), M4.trs(bk[0], 0.23, bk[1], ANG, 3.66, 0.46, 0.05), hex('#2d4a8f'), MT.paint);
        cols.add(bk[0], bk[1], 1.9, 0.6, ANG, 0, 2.2, 1); });
      fence(0, 0, SP_W, 0, 4.5); fence(0, 0, 0, SP_L, 4.5); fence(SP_W, 0, SP_W, SP_L, 4.5); fence(0, SP_L, SP_W, SP_L, 3.0, 0.5);   // (the gate on the MUGA side)
      [[-1.2, 12], [-1.2, SP_L / 2], [-1.2, SP_L - 12], [SP_W + 1.2, 12], [SP_W + 1.2, SP_L / 2], [SP_W + 1.2, SP_L - 12]].forEach(function (m) {   // floodlight masts
        var q = spP(m[0], m[1]); B.add(P.cyl(8, 1, 1, true), M4.trs(q[0], 7.5, q[1], 0, 0.28, 15, 0.28), STEEL, MT.metal); cols.add(q[0], q[1], 0.2, 0.2, 0, 0, 15, 1);
        var hq = spP(m[0] + (m[0] < 0 ? 0.6 : -0.6), m[1]); B.add(P.box(), M4.trs(hq[0], 15.2, hq[1], ANG, 1.6, 0.7, 0.5), hex('#3a3f45'), MT.metal); B.add(P.box(), M4.trs(hq[0], 15.0, hq[1], ANG, 1.4, 0.06, 0.4), hex('#fff6d8'), MT.paint); });
      // the multi-use games area (football and netball markings) on the level ground below the pitch
      var T0 = SP_L + 1.5, ML = SP_ML - 3;
      slab(0, T0, SP_W, ML, 0.075, MUGA, MT.asphalt);   // (v355: painted macadam - the tarmac's grain under the paint)
      lineST(2, T0 + 2, SP_W - 2, T0 + 2, Y); lineST(2, T0 + ML - 2, SP_W - 2, T0 + ML - 2, Y); lineST(2, T0 + 2, 2, T0 + ML - 2, Y); lineST(SP_W - 2, T0 + 2, SP_W - 2, T0 + ML - 2, Y);
      lineST(SP_W / 2, T0 + 2, SP_W / 2, T0 + ML - 2, Y); arcST(SP_W / 2, T0 + ML / 2, 5, 0, Math.PI * 2, Y);
      [2, SP_W - 2].forEach(function (s, k) { var d = k ? -1 : 1; arcST(s, T0 + ML / 2, 9, k ? Math.PI / 2 : -Math.PI / 2, k ? Math.PI * 1.5 : Math.PI / 2, Y);
        [-1.5, 1.5].forEach(function (o) { var pq = spP(s - d * 0.3, T0 + ML / 2 + o); B.add(P.box(), M4.trs(pq[0], 1.0, pq[1], 0, 0.08, 2.0, 0.08), WH, MT.paint); });
        var bq = spP(s - d * 0.3, T0 + ML / 2); B.add(P.box(), M4.trs(bq[0], 2.0, bq[1], ANG + Math.PI / 2, 3.08, 0.08, 0.08), WH, MT.paint); });
      fence(0, T0 + ML, SP_W, T0 + ML, 3.0, 0.5); fence(0, SP_L, 0, T0 + ML, 3.0, 0.5);
      // two tennis courts beside the MUGA: blue courts on a green surround, white lines, nets
      SP_COURTS.forEach(function (c) { var s0 = c[0] - 7.5, t0 = c[1] - 13.75;
        slab(s0, t0, 15, 27.5, 0.075, TENS, MT.asphalt); slab(c[0] - 6.25, c[1] - 12.5, 12.5, 25, 0.087, TEN, MT.asphalt);
        var a = c[0] - 10.97 / 2, b = c[1] - 23.77 / 2, Yt = 0.112; lineST(a, b, a + 10.97, b, Yt, 0.05); lineST(a, b + 23.77, a + 10.97, b + 23.77, Yt, 0.05); lineST(a, b, a, b + 23.77, Yt, 0.05); lineST(a + 10.97, b, a + 10.97, b + 23.77, Yt, 0.05);
        [1.37, 10.97 - 1.37].forEach(function (o) { lineST(a + o, b, a + o, b + 23.77, Yt, 0.05); }); [6.4, 23.77 - 6.4].forEach(function (o) { lineST(a + 1.37, b + o, a + 10.97 - 1.37, b + o, Yt, 0.05); });
        lineST(a + 10.97 / 2, b + 6.4, a + 10.97 / 2, b + 23.77 - 6.4, Yt, 0.05);
        var nq = spP(a + 10.97 / 2, b + 23.77 / 2); G.add(P.box(), M4.trs(nq[0], 0.48, nq[1], ANG, 12.8, 0.9, 0.02), hex('#1d1f22'), MT.glass); B.add(P.box(), M4.trs(nq[0], 0.93, nq[1], ANG, 12.8, 0.06, 0.04), WH, MT.paint);
        [-6.4, 6.4].forEach(function (o) { var pq = spP(a + 10.97 / 2 + o, b + 23.77 / 2); B.add(P.cyl(8, 1, 1, true), M4.trs(pq[0], 0.53, pq[1], 0, 0.08, 1.07, 0.08), FEN, MT.metal); });
        cols.add(nq[0], nq[1], 6.4, 0.06, ANG, 0, 0.95, 1);
        fence(s0, t0, s0 + 15, t0, 3.0); fence(s0 + 15, t0, s0 + 15, t0 + 27.5, 3.0); fence(s0, t0 + 27.5, s0 + 15, t0 + 27.5, 3.0); fence(s0, t0, s0, t0 + 27.5, 3.0, 0.5); });
    })();
    // ---- the ART TERRACE (Level 01 sheet): the flat roof of Level 00 round the art rooms, opening off the 3D classroom (its double
    //      doors, east) and the 3D store and corridor (south): paved, a glass balustrade on its parapets, easels and tables to paint at ----
    (function () {
      var TER = [[30.70, -131.33], [57.78, -121.83], [50.77, -99.33], [26.89, -107.36], [26.64, -115.99]], G2 = 0.5, rows = {}, PAVE = [hex('#c9c1b3'), hex('#beb6a8')];
      function hitAt(x, z, k, ytop) { var L = cols.near(x, z); for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.kind !== k || Math.abs(c.y1 - ytop) > 0.06) continue; var l = cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd) return true; } return false; }
      for (var z = -132; z < -99; z += G2) for (var x = 26; x < 58; x += G2) { var cx = x + G2 / 2, cz = z + G2 / 2;
        if (!inPoly(cx, cz, TER) || hitAt(cx, cz, 3, 4.15) || !hitAt(cx, cz, 4, 4.5)) continue; (rows[z.toFixed(1)] = rows[z.toFixed(1)] || []).push(x); }
      Object.keys(rows).forEach(function (kz) { var R = rows[kz], z = +kz, i = 0;
        while (i < R.length) { var j = i; while (j + 1 < R.length && Math.abs(R[j + 1] - R[j] - G2) < 1e-6) j++;
          B.add(P.box(), M4.trs((R[i] + R[j] + G2) / 2, 4.515, z + G2 / 2, 0, R[j] + G2 - R[i], 0.03, G2), PAVE[Math.round(z * 2) % 2 ? 0 : 1], MT.paving); i = j + 1; } });
      // the balustrade: glass on a steel top rail along the terrace's outer edges, 0.2 m in
      var GL = hex('#b8d4e0'), RL = hex('#3a3d42');
      [[0, 1], [1, 2], [2, 3]].forEach(function (e) { var a = TER[e[0]], b = TER[e[1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = -uz, nz = ux;
        if (inPoly((a[0] + b[0]) / 2 + nx * 0.5, (a[1] + b[1]) / 2 + nz * 0.5, TER) === false) { nx = -nx; nz = -nz; }
        var ang = Math.atan2(-uz, ux), cx = (a[0] + b[0]) / 2 + nx * 0.2, cz = (a[1] + b[1]) / 2 + nz * 0.2;
        G.add(P.box(), M4.trs(cx, 4.5 + 0.55, cz, ang, L, 1.0, 0.03), GL, MT.glass); B.add(P.box(), M4.trs(cx, 4.5 + 1.08, cz, ang, L, 0.06, 0.08), RL, MT.metal);
        cols.add(cx, cz, L / 2, 0.06, ang, 4.5, 5.6, 2); });
      // easels with canvases, painting tables with stools, planters (deterministic, on the paving only)
      var WOODE = hex('#b3874f'), CANV = [hex('#f4f0e6'), hex('#f8e9c8'), hex('#e9f1f6')], SPLASH = [hex('#ff6b6b'), hex('#48dbfb'), hex('#feca57'), hex('#1dd1a1'), hex('#5f27cd')];
      function onT(x, z) { return inPoly(x, z, TER) && !hitAt(x, z, 3, 4.15) && hitAt(x, z, 4, 4.5) && inPoly(x + 0.6, z, TER) && inPoly(x - 0.6, z, TER) && inPoly(x, z + 0.6, TER) && inPoly(x, z - 0.6, TER) &&
        Math.hypot(x - 52.15, z + 116.41) > 2.6 && Math.hypot(x - 41.3, z + 111.8) > 2.4; }   // (v237: the doors onto the terrace kept clear)
      var n = 0;
      [[54.2, -118.5], [54.6, -115.2], [53.2, -111.8], [52.2, -108.2], [51.0, -104.6], [36.5, -111.2], [33.0, -112.2], [40.2, -109.6]].forEach(function (q, i) { var x = q[0], z = q[1]; if (!onT(x, z)) return; n++;
        var a = i < 5 ? -1.88 : 0.33;   // (facing the view: east over the lough, or south over the grounds)
        function leg(dx, dz, tilt) { B.add(P.box(), M4.trs(x + dx, 4.5 + 0.8, z + dz, a, 0.04, 1.65, 0.04, tilt, 0), WOODE, MT.wood); }
        leg(Math.cos(a) * 0.3, -Math.sin(a) * 0.3, 0.12); leg(-Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.12); leg(-Math.sin(a) * 0.35, -Math.cos(a) * 0.35, -0.3);
        var cv = [x + Math.sin(a) * 0.08, z + Math.cos(a) * 0.08]; B.add(P.box(), M4.trs(cv[0], 4.5 + 1.25, cv[1], a, 0.62, 0.78, 0.03, 0.12, 0), CANV[i % 3], MT.paint);
        [0, 1, 2].forEach(function (k) { B.add(P.box(), M4.trs(cv[0] + Math.sin(a) * 0.02 + Math.cos(a) * (k - 1) * 0.16, 4.5 + 1.15 + k * 0.12, cv[1] + Math.cos(a) * 0.02 - Math.sin(a) * (k - 1) * 0.16, a, 0.18, 0.12, 0.012, 0.12, 0), SPLASH[(i + k) % 5], MT.paint); });
        cols.add(x, z, 0.35, 0.3, a, 4.5, 6.2, 7); });
      [[46.0, -103.0], [33.5, -109.0]].forEach(function (q) { var x = q[0], z = q[1]; if (!onT(x, z)) return;
        B.add(P.box(), M4.trs(x, 4.5 + 0.74, z, 0.33, 1.8, 0.06, 0.9), WOODE, MT.wood); cols.add(x, z, 0.9, 0.45, 0.33, 4.5, 5.25, 7);
        [[-0.6, -0.65], [0.6, -0.65], [-0.6, 0.65], [0.6, 0.65]].forEach(function (s2) { var sx = x + s2[0] * Math.cos(0.33) + s2[1] * Math.sin(0.33), sz = z - s2[0] * Math.sin(0.33) + s2[1] * Math.cos(0.33);
          B.add(P.cyl(10, 1, 1, true), M4.trs(sx, 4.5 + 0.45, sz, 0, 0.36, 0.06, 0.36), SPLASH[(n++) % 5], MT.paint); B.add(P.cyl(6, 1, 1, false), M4.trs(sx, 4.5 + 0.21, sz, 0, 0.06, 0.42, 0.06), RL, MT.metal); }); });
      [[31.6, -129.0], [56.0, -121.6], [49.6, -101.0], [28.2, -108.6]].forEach(function (q) { var x = q[0], z = q[1]; if (!inPoly(x, z, TER)) return;
        B.add(BC.MODELS.rbox(1.0, 0.6, 1.0, 0.03, 1), M4.trs(x, 4.5, z, 0.33, 1, 1, 1), hex('#8a8f96'), MT.concrete); BC.MODELS.place(B, hex, MT, BC.MODELS.plant(['palm', 'rubber'][Math.round(x) % 2 ? 1 : 0], Math.round(z) % 4, 'cyl'), x, 4.5 + 0.6 - 0.385 * 1.4, z, x, null, 1.4); /* (v269: a real plant in the planter) */ cols.add(x, z, 0.5, 0.5, 0.33, 4.5, 5.1, 7); });
    })();
    // ---- Portora House: its Georgian front as photographed (carried over from the first version of the game) on the plans' walls:
    //      pavilion | Tuscan portico | seven-bay centre of three storeys | Tuscan portico | pavilion; quoins, string course and
    //      cornices in a paler dressed stone, sash windows with glazing bars and sills, bracketed hoods over the ground floor,
    //      round-headed windows over the porticoes, the basement area and its railings, hipped slate roofs and chimneys ----
    (function () {
      // (photographs: smooth grey render, sandstone quoins and columns, paler architraves, white sashes, green railings and doors)
      var FZ = -5.85, F0 = FZ + 0.05, STONE = COL.phRender, DRESS = hex('#a29b8e'), ARCH = hex('#aaa396'), COLS = hex('#b0a99c'), SASHC = hex('#f4f1ea'), GLC = hex('#2b3a48'), LEAD = hex('#7d8790'), RAILC = hex('#1a3a2a');
      // (v468) heights off the architects' south elevation (sheet 1450, elevation A) and sections (sheet 1500; zone A2): the second
      //  floor +83.17 m (11.02 up), the centre's cornice 13.14-13.50, the pavilions' 12.58-12.96 (west) and 12.84-13.18 (east), the
      //  bays over the porticoes' 12.62-13.23, the ranges' first floor to 12.18
      var GND = 2.0, G0 = 3.43, F1 = 7.58, T1 = 11.0, TOPC = 13.5, RZ = -9.31, BACKC = -20.15, RNG = 12.18;
      var CORC = [13.14, 13.5], CORW = [12.58, 12.96], CORE = [12.84, 13.18], CORP = [12.62, 13.23];
      var PAVW = [-36.48, -27.69], PORW = [-27.69, -20.83], CEN = [-20.83, 4.27], PORE = [4.27, 10.51], PAVE = [10.51, 19.71];
      var HALF = (function () {
        function mk(r0) { var o = { p: [], n: [] }, N = 20, Fn = [0, 0, 1], Bk = [0, 0, -1];
          for (var i = 0; i < N; i++) { var a0 = i / N * Math.PI, a1 = (i + 1) / N * Math.PI, o0 = [Math.cos(a0) * 0.5, Math.sin(a0) * 0.5, 0], o1 = [Math.cos(a1) * 0.5, Math.sin(a1) * 0.5, 0], i0 = [Math.cos(a0) * r0, Math.sin(a0) * r0, 0], i1 = [Math.cos(a1) * r0, Math.sin(a1) * r0, 0];
            o.p.push(i0, o0, o1, i0, o1, i1, i0, o1, o0, i0, i1, o1); o.n.push(Fn, Fn, Fn, Fn, Fn, Fn, Bk, Bk, Bk, Bk, Bk, Bk); }
          return o; }
        return { disc: mk(0), ring: mk(0.4) };
      })();
      function bx(x0, x1, y0, y1, z0, z1, col, mat, kind) { B.add(PRIMS.topSides, M4.trs((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, x1 - x0, y1 - y0, z1 - z0), col, mat);
        if (kind) cols.add((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 0, y0, y1, kind); }
      // a sash: dressed surround, dark glass, white sashes and glazing bars, a projecting sill. On the face at z (normal +z), or with
      // o = {face, sgn, ax} on any outside face: ax 'z' faces along z (sgn +1 south / -1 north), 'x' along x (+1 east / -1 west)
      function sashW(x, y, w, h, panes, z, round, o) {
        o = o || { face: z === undefined ? F0 : z, sgn: 1, ax: 'z' };
        function q(a0, a1, y0, y1, n0, n1, col, mat) { var f0 = o.face + o.sgn * n0, f1 = o.face + o.sgn * n1, lo = Math.min(f0, f1), hi = Math.max(f0, f1);
          if (o.ax === 'z') bx(a0, a1, y0, y1, lo, hi, col, mat); else bx(lo, hi, y0, y1, a0, a1, col, mat); }
        q(x - w / 2 - 0.18, x + w / 2 + 0.18, y - 0.18, y + h + (round ? 0 : 0.18), -0.05, 0.05, ARCH, MT.render);
        q(x - w / 2, x + w / 2, y, y + h, 0.03, 0.09, GLC, MT.glass);
        q(x - 0.04, x + 0.04, y, y + h, 0.08, 0.13, SASHC, MT.paint);
        for (var i = 1; i < panes; i++) q(x - w / 2, x + w / 2, y + h * i / panes - 0.04, y + h * i / panes + 0.04, 0.08, 0.13, SASHC, MT.paint);
        for (var c = 1; c < 3; c++) q(x - w / 2 + w * c / 3 - 0.025, x - w / 2 + w * c / 3 + 0.025, y, y + h, 0.08, 0.12, SASHC, MT.paint);
        q(x - w / 2 - 0.25, x + w / 2 + 0.25, y - 0.22, y - 0.02, 0, 0.35, ARCH, MT.render);
        if (round && o.ax === 'z') { B.add(HALF.disc, M4.trs(x, y + h, o.face + 0.06, 0, w, w, 1), GLC, MT.glass); B.add(HALF.ring, M4.trs(x, y + h, o.face + 0.07, 0, w + 0.36, w + 0.36, 1), ARCH, MT.render); }
        if (round && o.ax === 'x') { B.add(HALF.disc, M4.trs(o.face + o.sgn * 0.06, y + h, x, Math.PI / 2, w, w, 1), GLC, MT.glass); B.add(HALF.ring, M4.trs(o.face + o.sgn * 0.07, y + h, x, Math.PI / 2, w + 0.36, w + 0.36, 1), ARCH, MT.render); }
      }
      function quoins(x, y0, y1) { for (var y = y0, k = 0; y < y1 - 0.3; y += 0.5, k++) { var w = k % 2 ? 0.6 : 0.95; bx(x - w / 2, x + w / 2, y + 0.03, y + 0.47, F0 - 0.05, F0 + 0.06, DRESS, MT.render); } }
      function inSpan(g, sp) { var c = (g[0] + g[2]) / 2; return c > sp[0] && c < sp[1]; }
      // the windows of the front wall, where the plans put them
      var ph = BC.SCHOOL.parts.filter(function (q) { return q.id === 'ph'; })[0], centreBays = [];
      ph.levels.forEach(function (L) {
        L.glass.forEach(function (g) {
          var pw = phWin(L.y, L.h, (g[0] + g[2]) / 2, (g[1] + g[3]) / 2), sill = pw[0], head = pw[1];   // (v468: as the elevation draws them)
          var w = g[2] - g[0], front = g[3] > FZ - 0.9 && g[1] > FZ - 1.4 && w > g[3] - g[1], recess = g[1] > RZ - 0.9 && g[3] < RZ + 0.4 && w > g[3] - g[1];
          if (front && w > 0.6) {
            var x = (g[0] + g[2]) / 2;
            if (L.y < 0.1) { sashW(x, sill, w, head - sill, 2); return; }   // basement, onto the area
            if (w > 2.2) {   // the pavilions' tripartite window under a bracketed hood
              var wc = w - 1.9; sashW(x, sill, wc, head - sill, 3); sashW(g[0] + 0.45, sill, 0.7, head - sill, 3); sashW(g[2] - 0.45, sill, 0.7, head - sill, 3);
              [-1, 1].forEach(function (e) { bx(x + e * (w / 2 + 0.25) - 0.15, x + e * (w / 2 + 0.25) + 0.15, head + 0.05, head + 0.5, F0, F0 + 0.45, ARCH, MT.render); });
              bx(g[0] - 0.4, g[2] + 0.4, head + 0.5, head + 0.62, F0, F0 + 0.62, ARCH, MT.render); bx(g[0] - 0.46, g[2] + 0.46, head + 0.62, head + 0.8, F0, F0 + 0.75, ARCH, MT.render); return;
            }
            sashW(x, sill, w, head - sill, L.y > 10.5 ? 2 : 3);
            if (L.y > 2 && L.y < 5 && inSpan(g, CEN)) {   // ground floor of the centre: a hood on brackets
              centreBays.push([x, w]);
              bx(x - 1.2, x + 1.2, head + 0.3, head + 0.6, F0, F0 + 0.55, ARCH, MT.render);
              [-1, 1].forEach(function (e) { bx(x + e * 1.05 - 0.12, x + e * 1.05 + 0.12, head - 0.1, head + 0.3, F0, F0 + 0.4, ARCH, MT.render); });
            }
          } else if (recess && L.y > 7 && (inSpan(g, PORW) || inSpan(g, PORE))) {   // the set-back bays over the porticoes: round-headed
            var xr = (g[0] + g[2]) / 2, wr = Math.min(w, 1.45); sashW(xr, sill, wr, head - sill - wr / 2, 2, RZ + 0.05, true);
          } else if (g[4] === 1 && L.y > 2) {   // the house's other outside windows (ends, back): sashes as on the front
            var dz = g[3] - g[1], alx = w >= dz, len = alx ? w : dz, cx = (g[0] + g[2]) / 2, cz2 = (g[1] + g[3]) / 2;
            function onF(x, z) { return L.floor.some(function (f) { return x > f[0] && x < f[2] && z > f[1] && z < f[3]; }); }
            if (len < 0.6 || len > 2.4) return;
            if (alx) { var oS = !onF(cx, g[3] + 0.7), oN = !onF(cx, g[1] - 0.7); if (oS === oN) return;
              sashW(cx, sill, len, head - sill, 3, 0, false, { face: oS ? g[3] + 0.05 : g[1] - 0.05, sgn: oS ? 1 : -1, ax: 'z' }); }
            else { var oE = !onF(g[2] + 0.7, cz2), oW = !onF(g[0] - 0.7, cz2); if (oE === oW) return;
              sashW(cz2, sill, len, head - sill, 3, 0, false, { face: oE ? g[2] + 0.05 : g[0] - 0.05, sgn: oE ? 1 : -1, ax: 'x' }); }
          }
        });
      });
      // (v477) the bay off the back stair tower's first-floor landing (PD27: x 11.63-13.47 out to z -25.2 from the back wall, thin
      //  walls with a sash in its north and west sides, open to the tower; PD28: its flat roof below the eaves). The plans below it
      //  (PD25, PD26) have nothing there - the basement door and the ground floor's window WC108 are under it - so it stands out on
      //  a corbelled stone base off the tower and the back wall. Its floor is the storey's (the v477 note where the data are read)
      (function () { var X0 = 11.63, XT = 13.53, Z0 = -25.2, ZB = -23.10, T = 0.3, YB = 7.23, YT = 11.0, SL = 8.45, HD = 10.45, BXP = BC.P;
        function sb(x0, x1, y0, y1, z0, z1, col, mat, kind) { B.add(BXP.box(), M4.trs((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, x1 - x0, y1 - y0, z1 - z0), col, mat);
          if (kind) cols.add((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 0, y0, y1, kind); }
        function wallX(z0, z1, y0, y1) { sb(X0, X0 + T, y0, y1, z0, z1, STONE, MT.ashlar, 1); sb(X0 + T, X0 + T + 0.006, y0, y1, z0, z1, COL.plaster, MT.plaster); }   // (the west wall: stone out, plaster in)
        function wallZ(x0, x1, y0, y1) { sb(x0, x1, y0, y1, Z0, Z0 + T, STONE, MT.ashlar, 1); sb(x0, x1, y0, y1, Z0 + T, Z0 + T + 0.006, COL.plaster, MT.plaster); }   // (the north wall)
        var WZ = [-24.88, -23.35], WX = [11.97, 13.27];   // (the windows: west, along z; north, along x)
        wallX(Z0, WZ[0], YB, YT); wallX(WZ[1], ZB, YB, YT); wallX(WZ[0], WZ[1], YB, SL); wallX(WZ[0], WZ[1], HD, YT);
        wallZ(X0, WX[0], YB, YT); wallZ(WX[1], XT, YB, YT); wallZ(WX[0], WX[1], YB, SL); wallZ(WX[0], WX[1], HD, YT);
        G.add(BXP.box(), M4.trs(X0 + T / 2, (SL + HD) / 2, (WZ[0] + WZ[1]) / 2, 0, 0.03, HD - SL, WZ[1] - WZ[0]), COL.glass, MT.glass); cols.add(X0 + T / 2, (WZ[0] + WZ[1]) / 2, 0.03, (WZ[1] - WZ[0]) / 2, 0, SL, HD, 2);
        G.add(BXP.box(), M4.trs((WX[0] + WX[1]) / 2, (SL + HD) / 2, Z0 + T / 2, 0, WX[1] - WX[0], HD - SL, 0.03), COL.glass, MT.glass); cols.add((WX[0] + WX[1]) / 2, Z0 + T / 2, (WX[1] - WX[0]) / 2, 0.03, 0, SL, HD, 2);
        sashW((WZ[0] + WZ[1]) / 2, SL, WZ[1] - WZ[0], HD - SL, 3, 0, false, { face: X0, sgn: -1, ax: 'x' });
        sashW((WX[0] + WX[1]) / 2, SL, WX[1] - WX[0], HD - SL, 3, 0, false, { face: Z0, sgn: -1, ax: 'z' });
        sb(X0 + T, XT - 0.06, YT - 0.15, YT, Z0 + T, ZB, COL.plaster, MT.plaster);   // the ceiling
        sb(X0 + 0.1, XT, YT, YT + 0.12, Z0 + 0.1, ZB, LEAD, MT.render);   // the flat roof, leaded, inside a stone coping round its edge
        sb(X0 - 0.08, XT, YT - 0.04, YT + 0.2, Z0 - 0.08, Z0 + 0.14, DRESS, MT.render); sb(X0 - 0.08, X0 + 0.14, YT - 0.04, YT + 0.2, Z0 + 0.14, ZB, DRESS, MT.render);
        sb(X0, XT, YB, 7.56, Z0, ZB, STONE, MT.ashlar);   // the floor's slab (the floor itself is the storey's)
        for (var k = 0; k < 3; k++) { var i0 = 0.1 * (k + 1), yy1 = YB - 0.16 * k, yy0 = yy1 - 0.16;   // the corbelling: three dressed courses, each set back
          sb(X0 + i0, X0 + i0 + 0.32, yy0, yy1, Z0 + i0, ZB, DRESS, MT.render); sb(X0 + i0, XT, yy0, yy1, Z0 + i0, Z0 + i0 + 0.32, DRESS, MT.render); }
        sb(X0 + 0.3, XT, YB - 0.5, YB - 0.46, Z0 + 0.3, ZB, STONE, MT.ashlar);   // (the soffit between, under the slab)
        sb(X0, 13.37, YT + 0.12, 12.18, ZB - 0.06, ZB - 0.01, STONE, MT.ashlar);   // (the back wall over the bay's roof: outside again there, stone)
        sb(13.37, 13.79, YT + 0.1, 12.18, -25.05, -23.1, STONE, MT.ashlar, 1); sb(13.79, 13.8, YT + 0.1, 12.18, -25.05, -23.1, COL.plaster, MT.plaster);   // (the tower's wall over its opening into the bay, above the bay's roof - the landing clearance took its short pieces there too)
      })();
      // Steele Hall (architects' renders): the same render, white sashes in every outside window, both storeys
      var shp = BC.SCHOOL.parts.filter(function (q) { return q.id === 'sh'; })[0];
      // (v469: round-headed, at the drawings' heights - js/world.js shWin - and the tall upstairs ones the upper sheet leaves out)
      shp.levels.forEach(function (L) {
        var q0 = shWin(L.y), sill = q0[0], crown = q0[1];
        function onF(x, z) { return L.floor.some(function (f) { return x > f[0] && x < f[2] && z > f[1] && z < f[3]; }); }
        (L.glass || []).concat(L.y > 1 ? SH_UPWIN.map(function (q) { return [q[0], q[2] - q[3] / 2, q[1], q[2] + q[3] / 2, 1, q]; }) : []).forEach(function (g) {
          var w = g[2] - g[0], dz = g[3] - g[1], alx = w >= dz, len = alx ? w : dz, cx = (g[0] + g[2]) / 2, cz2 = (g[1] + g[3]) / 2, wr = Math.min(len, 1.45);
          if (len < 0.6 || len > 2.6) return;
          if (g[5]) { var east = g[0] > -55; sashW(cz2, sill, wr, crown - sill - wr / 2, 4, 0, true, { face: east ? g[2] + 0.05 : g[0] - 0.05, sgn: east ? 1 : -1, ax: 'x' }); return; }
          if (alx) { var oS = !onF(cx, g[3] + 0.8), oN = !onF(cx, g[1] - 0.8); if (oS === oN) return;
            sashW(cx, sill, wr, crown - sill - wr / 2, L.y > 1 ? 4 : 3, 0, true, { face: oS ? g[3] + 0.05 : g[1] - 0.05, sgn: oS ? 1 : -1, ax: 'z' }); }
          else { var oE = !onF(g[2] + 0.8, cz2), oW = !onF(g[0] - 0.8, cz2); if (oE === oW) return;
            sashW(cz2, sill, wr, crown - sill - wr / 2, L.y > 1 ? 4 : 3, 0, true, { face: oE ? g[2] + 0.05 : g[0] - 0.05, sgn: oE ? 1 : -1, ax: 'x' }); }
        });
      });
      // centre: a third storey (above the plans' levels, outside only) with its own row of sashes, quoins, string course, cornice
      // (v289: the third storey is a storey now - PD28's rooms, data/school.js ph 12.18 - its walls and its short sashes come with it;
      //  under the hipped roof, its plastered ceiling)
      B.add(PRIMS.topSides, M4.trs((CEN[0] + CEN[1]) / 2, TOPC + 0.06, (BACKC + FZ) / 2, 0, CEN[1] - CEN[0] - 0.1, 0.12, FZ - BACKC - 0.1), COL.ceiling, MT.plaster);
      cols.add((CEN[0] + CEN[1]) / 2, (BACKC + FZ) / 2, (CEN[1] - CEN[0]) / 2, (FZ - BACKC) / 2, 0, TOPC, TOPC + 0.12, 4);
      // (v468) a moulded cornice from yb to yt along the front - bed moulding, corona, cymatium, each further out (proj: the
      //  cymatium's) - turning each end's corner and running back along that side to z = zW / zE (none where 0)
      function corn(x0, x1, yb, yt, proj, zW, zE) { var H = yt - yb;
        [[0, 0.28, 0.35], [0.28, 0.72, 0.85], [0.72, 1, 1]].forEach(function (q) { var y0 = yb + H * q[0], y1 = yb + H * q[1], o = proj * q[2];
          bx(x0 - (zW ? o : 0), x1 + (zE ? o : 0), y0, y1, F0 - 0.15, F0 + o, DRESS, MT.render);
          if (zW) bx(x0 - o, x0 + 0.15, y0, y1, zW, F0 - 0.15, DRESS, MT.render);
          if (zE) bx(x1 - 0.15, x1 + o, y0, y1, zE, F0 - 0.15, DRESS, MT.render); }); }
      quoins(CEN[0] + 0.48, GND, CORC[0]); quoins(CEN[1] - 0.48, GND, CORC[0]); corn(CEN[0], CEN[1], CORC[0], CORC[1], 0.45, RZ, RZ);
      // the end pavilions: no attic storey - their first floors (to 12.18) under a plain blocking course to the cornice, quoins at
      //  both corners up to it, the cornice turning both corners (the west's back along the wing to its end)
      [[PAVW, -31.25, CORW, -31.25, RZ], [PAVE, -23.6, CORE, RZ, -23.6]].forEach(function (q) { var Pv = q[0], C2 = q[2];
        bx(Pv[0], Pv[1], RNG, C2[1], q[1], FZ, STONE, MT.render, 1);
        quoins(Pv[0] + 0.48, GND, C2[0]); quoins(Pv[1] - 0.48, GND, C2[0]); corn(Pv[0], Pv[1], C2[0], C2[1], 0.42, q[3], q[4]);
      });
      // porticoes (measured off the photographs, front and three-quarter): four slender Tuscan columns along the FRONT of each porch,
      // evenly spaced, the end ones close to the walls; each on a plain square plinth (1.6 diameters wide, 0.9 high) at the head of
      // the steps; a single torus and fillet for a base; a smooth sandstone shaft built in drums of slightly differing tint (pinkish
      // and grey), straight for its lower third then tapering to 0.86 of its foot; astragal, necking, echinus and a thin square
      // abacus. Floor to abacus about 9 diameters. A plain two-fascia architrave and frieze carried across under a small cornice,
      // a lead roof sloping back up to the set-back bay, and Doric pilasters between the round-headed windows of that bay
      var SAND = hex('#b6ab99'), SANDD = hex('#a59a87'), JOINT = hex('#9a8f7d'), CZ = -7.3, PF = G0;   // (the column line as drawn, 1.45 m behind the front; porch floor)
      var TINTS = ['#b7ab98', '#b8a794', '#aea89c', '#bcad97', '#aba395', '#b4a998'].map(function (h) { return hex(h); });
      function ring(x, y, z, d, h, col) { B.add(P.cyl(28, 1, 1, true), M4.trs(x, y + h / 2, z, 0, d, h, d), col, MT.render); }
      function frustum(x, y0, y1, z, d0, d1, col) { B.add(P.cyl(28, Math.round(d1 / d0 * 1000) / 1000, 1, false), M4.trs(x, (y0 + y1) / 2, z, 0, d0, y1 - y0, d0), col, MT.render); }
      function sbx(x0, x1, y0, y1, z0, z1, col) { bx(x0, x1, y0, y1, z0, z1, col, MT.render); }
      function obx(x0, x1, y0, y1, z0, z1, col, mat) {   // an overhead piece, seen from below: with its underside
        B.add(P.box(), M4.trs((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, x1 - x0, y1 - y0, z1 - z0), col, mat || MT.render); }
      function hsh(n) { var t = Math.sin(n * 127.1 + 311.7) * 43758.5453; return t - Math.floor(t); }
      // (column centres as the plan draws them, evened out: 0.59 m in from the porch's left wall, 0.35-0.45 m from its right)
      var COLX = [[-27.05, -25.11, -23.17, -21.235], [4.57, 6.52, 8.47, 10.415]], PIN = [[-27.64, -20.78], [4.01, 10.77]];
      [PORW, PORE].forEach(function (Lp, pi) {
        var w = Lp[1] - Lp[0], AT = 6.33, D = 0.5, PF = pi ? 2.98 : 2.57;   // (AT: top of the abaci, underside of the architrave - v468: 6.33, the elevation's; PF: its floor - the east portico's 0.4 m higher, as drawn)
        for (var c = 0; c < 4; c++) { var px = COLX[pi][c], y = PF;
          sbx(px - 0.4, px + 0.4, y, y + 0.46, CZ - 0.4, CZ + 0.4, SAND);                                         // plinth
          B.add(P.torus(28, 0.22), M4.trs(px, y + 0.52, CZ, 0, 0.64, 0.12 / 0.44, 0.64), SAND, MT.render);        // torus
          ring(px, y + 0.58, CZ, 0.56, 0.03, SAND);                                                               // fillet
          var s0 = y + 0.61, s1 = AT - 0.325, H = s1 - s0;
          var dia = function (f) { return D * (f < 1 / 3 ? 1 : 1 - 0.14 * Math.pow((f - 1 / 3) * 1.5, 1.4)); };
          frustum(px, s0, s0 + 0.06, CZ, 0.56, D, SAND);                                                          // apophyge
          // drums: six, of uneven height, each its own shade of the stone, the joints as fine dark lines
          var cut = [0]; for (var k = 1; k < 6; k++) cut.push(k / 6 + (hsh(pi * 40 + c * 7 + k) - 0.5) * 0.06); cut.push(1);
          for (var k2 = 0; k2 < 6; k2++) { var f0 = cut[k2], f1 = cut[k2 + 1], tc = TINTS[Math.floor(hsh(pi * 50 + c * 11 + k2 * 3) * TINTS.length)];
            var fm = (f0 + f1) / 2;
            frustum(px, s0 + f0 * H + 0.06 * (k2 === 0), s0 + fm * H, CZ, dia(f0), dia(fm), tc);
            frustum(px, s0 + fm * H, s0 + f1 * H, CZ, dia(fm), dia(f1), tc);
            if (k2 > 0) ring(px, s0 + f0 * H - 0.004, CZ, dia(f0) + 0.006, 0.008, JOINT); }
          B.add(P.torus(28, 0.22), M4.trs(px, s1, CZ, 0, 0.5, 0.05 / 0.44, 0.5), SAND, MT.render);                // astragal
          ring(px, s1, CZ, 0.43, 0.12, SAND);                                                                     // necking
          ring(px, s1 + 0.12, CZ, 0.47, 0.025, SANDD);                                                            // fillet
          frustum(px, s1 + 0.145, AT - 0.09, CZ, 0.48, 0.62, SAND);                                               // echinus
          obx(px - 0.33, px + 0.33, AT - 0.09, AT, CZ - 0.33, CZ + 0.33, SAND);                                   // abacus
          cols.add(px, CZ, 0.4, 0.4, 0, PF, PF + 0.46, 1); cols.add(px, CZ, 0.26, 0.26, 0, PF + 0.46, AT, 1);
        }
        // (the porch runs between its side walls - not quite the plan's bay lines - and the stonework is built 5 cm into them)
        var E0 = PIN[pi][0] - 0.05, E1 = PIN[pi][1] + 0.05;
        // entablature along the front: architrave in two fasciae, a fillet, a plain frieze, the cornice; the porch ceiling behind
        // (v468: as the elevation draws it - architrave 6.33-6.59, frieze to 6.88, cornice to 7.22)
        obx(E0, E1, AT, AT + 0.12, CZ - 0.27, CZ + 0.27, SAND);
        obx(E0, E1, AT + 0.12, AT + 0.26, CZ - 0.29, CZ + 0.29, SAND);
        obx(E0, E1, AT + 0.26, AT + 0.29, CZ - 0.32, CZ + 0.32, SANDD);
        obx(E0, E1, AT + 0.29, AT + 0.55, CZ - 0.29, CZ + 0.29, SAND);                                       // frieze
        obx(E0, E1, AT + 0.55, AT + 0.62, CZ - 0.36, CZ + 0.36, SANDD);                                      // bed moulding
        obx(E0, E1, AT + 0.62, AT + 0.89, CZ - 0.42, CZ + 0.52, SAND);                                       // cornice
        obx(E0, E1, AT + 0.29, AT + 0.89, RZ - 0.15, CZ - 0.29, ARCH);                                      // ceiling and roof deck
        // lead roof: from the back of the cornice up to the set-back bay, under its window sills
        var yf = AT + 0.91, yb = 8.38, zf = CZ + 0.5, zb = RZ, dz = zf - zb, dy = yb - yf, th = Math.atan2(dy, dz), Ll = Math.hypot(dz, dy);
        B.add(PRIMS.topSides, M4.trs((E0 + E1) / 2, (yf + yb) / 2 - 0.06, (zf + zb) / 2, 0, E1 - E0, 0.12, Ll, th), LEAD, MT.render);
        bx(E0, E1, AT + 0.89, AT + 0.99, zf - 0.08, zf + 0.04, LEAD, MT.render);                              // its roll at the front
        cols.add((E0 + E1) / 2, (RZ + CZ + 0.52) / 2, (E1 - E0) / 2, (CZ + 0.52 - RZ) / 2, 0, AT, yb, 4);
        // (v468) the set-back bay to its cornice (12.62-13.23): a plain frieze over the first floor's 12.18, the cornice turning
        //  both ends back to the pavilion and the centre; the range behind it built up to the cornice's top under its roof
        bx(E0, E1, RNG - 0.05, CORP[0], RZ - 0.3, RZ + 0.08, STONE, MT.render);
        [[0, 0.28, 0.12], [0.28, 0.72, 0.36], [0.72, 1, 0.45]].forEach(function (q) { var H = CORP[1] - CORP[0]; obx(E0, E1, CORP[0] + H * q[0], CORP[0] + H * q[1], RZ - 0.3, RZ + 0.08 + q[2], DRESS); });
        // Doric pilasters on the set-back bay: at its ends and between its round-headed windows
        var PH_ = S.parts.filter(function (q) { return q.id === 'ph'; })[0], L1 = PH_ && PH_.levels.filter(function (q) { return Math.abs(q.y - 7.58) < 0.01; })[0];
        var wx = L1 ? L1.glass.filter(function (g) { var cx = (g[0] + g[2]) / 2, cz = (g[1] + g[3]) / 2; return cx > Lp[0] + 0.3 && cx < Lp[1] - 0.3 && Math.abs(cz - RZ) < 0.6 && g[2] - g[0] > 0.5; })
          .map(function (g) { return (g[0] + g[2]) / 2; }).sort(function (p, q) { return p - q; }) : [];
        var px2 = [E0 + 0.22, E1 - 0.22]; for (var m = 0; m < wx.length - 1; m++) if (wx[m + 1] - wx[m] > 1.2) px2.push((wx[m] + wx[m + 1]) / 2);
        px2.forEach(function (x) { bx(x - 0.17, x + 0.17, yb - 0.05, 12.28, RZ, RZ + 0.22, ARCH, MT.render);
          bx(x - 0.22, x + 0.22, 12.28, 12.45, RZ, RZ + 0.27, DRESS, MT.render); bx(x - 0.21, x + 0.21, yb - 0.05, yb + 0.17, RZ, RZ + 0.26, DRESS, MT.render); });
      });
      // the basement area along the centre and the east pavilion: retaining wall, green railings on it, the area floor below
      var AZ = FZ + 2.2;
      [CEN, PAVE].forEach(function (A) { var EW = A === PAVE, AX1 = EW ? PHE_PX : A[1], RE = EW ? PHE_PX + 0.2 : A[1];   // (v453: the east pavilion's area turns the corner - below)
        AREAS.push([A[0], FZ - 0.3, AX1, AZ]);
        bx(A[0] - 0.25, AX1 + (EW ? 0.4 : 0.25), -0.3, GND, AZ, AZ + 0.25, hex('#8a857b'), MT.render, 1);
        [A[0] - 0.25].concat(EW ? [] : [A[1]]).forEach(function (x) { bx(x, x + 0.25, -0.3, GND, FZ, AZ, hex('#8a857b'), MT.render, 1); });
        bx(A[0], AX1, -0.3, -0.02, FZ, AZ, hex('#6d6a63'), MT.concrete, 3);
        for (var rx = A[0]; rx <= RE + 0.01; rx += 0.25) bx(rx - 0.025, rx + 0.025, GND, GND + 0.93, AZ + 0.1, AZ + 0.15, RAILC, MT.metal);
        for (var px2 = A[0]; px2 <= RE + 0.01; px2 += 2.5) bx(px2 - 0.05, px2 + 0.05, GND, GND + 1.05, AZ + 0.07, AZ + 0.18, RAILC, MT.metal);
        bx(A[0], RE, GND + 0.88, GND + 0.95, AZ + 0.08, AZ + 0.17, RAILC, MT.metal); bx(A[0], RE, GND + 0.12, GND + 0.18, AZ + 0.08, AZ + 0.17, RAILC, MT.metal);
        cols.add((A[0] + RE) / 2, AZ + 0.12, (RE - A[0]) / 2, 0.08, 0, GND, GND + 1.17, 1);
        // (and the railings turn at each end and run back along the area's side walls to the house - the east pavilion's only at its west end)
        [A[0] - 0.125].concat(EW ? [] : [A[1] + 0.125]).forEach(function (x) {
          for (var rz = FZ + 0.2; rz <= AZ + 0.01; rz += 0.25) bx(x - 0.025, x + 0.025, GND, GND + 0.93, rz - 0.025, rz + 0.025, RAILC, MT.metal);
          bx(x - 0.05, x + 0.05, GND, GND + 1.05, AZ + 0.07, AZ + 0.18, RAILC, MT.metal);
          bx(x - 0.045, x + 0.045, GND + 0.88, GND + 0.95, FZ + 0.08, AZ + 0.17, RAILC, MT.metal); bx(x - 0.045, x + 0.045, GND + 0.12, GND + 0.18, FZ + 0.08, AZ + 0.17, RAILC, MT.metal);
          cols.add(x, (FZ + AZ) / 2, 0.08, (AZ - FZ) / 2, 0, GND, GND + 1.17, 1); });
      });
      // (v453-v467) the house's east side and back, as the architects' Level 00 sheet draws them: the basement area turns the front's
      //  corner and runs back along the east wall to the house's back corner, where its retaining wall and green railings - one height
      //  all the way, as the front's - turn and close off against the house (v461 had run them on along the back). Behind the east
      //  end, the raised area at the road's level is railed along its west side, from the house, and its north side; and on along the
      //  new block's side of the road to its wall - below those railings, the ground at the courtyard's level (js/world.js phEastH)
      (function () {
        var WALLC = hex('#8a857b'), PR = PHE_PX + 0.2, ZE = PHE_BZ, RZE = ZE - 0.2;
        AREAS.push([PHE_X0, ZE, PHE_PX, FZ]);
        bx(PHE_X0, PHE_PX, -0.3, -0.02, ZE, FZ, hex('#b9ab92'), MT.paving, 3);
        bx(PHE_PX, PHE_PX + 0.4, -0.3, GND, PHE_RS - 0.3, AZ, WALLC, MT.render, 1);     // (down the east side, to the road's north end - v477: open at the back, into the yard, as the sheet has it)
        // the railings: bars every quarter metre, a post every 2.5 m, top and bottom rails, on the wall's middle line (v468: 0.95 m
        //  high, as elevation A draws them; what stops you is still 1.17 m, as it was)
        function railX(x, z0, z1) { var a0 = Math.min(z0, z1), a1 = Math.max(z0, z1);
          for (var rz = a1; rz >= a0 - 0.01; rz -= 0.25) bx(x - 0.025, x + 0.025, GND, GND + 0.93, rz - 0.025, rz + 0.025, RAILC, MT.metal);
          for (var pz = a1; pz >= a0 - 0.01; pz -= 2.5) bx(x - 0.05, x + 0.05, GND, GND + 1.05, pz - 0.05, pz + 0.05, RAILC, MT.metal);
          bx(x - 0.045, x + 0.045, GND + 0.88, GND + 0.95, a0, a1, RAILC, MT.metal); bx(x - 0.045, x + 0.045, GND + 0.12, GND + 0.18, a0, a1, RAILC, MT.metal);
          cols.add(x, (a0 + a1) / 2, 0.08, (a1 - a0) / 2, 0, GND, GND + 1.17, 1); }
        function railZ(z, x0, x1) { var a0 = Math.min(x0, x1), a1 = Math.max(x0, x1);
          for (var rx = a0; rx <= a1 + 0.01; rx += 0.25) bx(rx - 0.025, rx + 0.025, GND, GND + 0.93, z - 0.025, z + 0.025, RAILC, MT.metal);
          for (var px = a0; px <= a1 + 0.01; px += 2.5) bx(px - 0.05, px + 0.05, GND, GND + 1.05, z - 0.05, z + 0.05, RAILC, MT.metal);
          bx(a0, a1, GND + 0.88, GND + 0.95, z - 0.045, z + 0.045, RAILC, MT.metal); bx(a0, a1, GND + 0.12, GND + 0.18, z - 0.045, z + 0.045, RAILC, MT.metal);
          cols.add((a0 + a1) / 2, z, (a1 - a0) / 2, 0.08, 0, GND, GND + 1.17, 1); }
        railX(PR, PHE_RS - 0.15, AZ + 0.17);
        // the raised area behind the east end: its retaining walls, on the low side, and their railings
        // (v477) the road held up at the sheet's two wall lines - its north end beside the house, its west side up to the new block -
        //  the walls standing 0.9 m over the road as a parapet; and the fence round the yard behind the back stair, on the flat
        bx(PHE_PX, PHE_RD + 0.3, -0.3, pheTop(23, PHE_RS) + 0.9, PHE_RS - 0.3, PHE_RS, WALLC, MT.render, 1);
        for (var wz = PHE_RS; wz > PHE_NB + 0.01; wz -= 1) { var wz1 = Math.max(PHE_NB, wz - 1);
          bx(PHE_RD, PHE_RD + 0.3, -0.3, pheTop(PHE_RD + 0.3, (wz + wz1) / 2) + 0.9, wz1, wz, WALLC, MT.render, 1); }
        var GND0 = GND; GND = 0; railX(PHE_RW, PHE_RN, PHE_RWS); railZ(PHE_RN, PHE_RW, PHE_RNE); GND = GND0;
      })();
      // blue plaques: Oscar Wilde on the west pavilion's corner by the portico, Samuel Beckett on the east pavilion's front
      [[PAVW[1] - 0.75, 5.51], [17.5, 5.71]].forEach(function (q) {
        B.add(HALF.disc, M4.trs(q[0], q[1], F0 + 0.14, 0, 0.75, 0.75, 1), hex('#1e5fbf'), MT.paint); B.add(HALF.disc, M4.trs(q[0], q[1], F0 + 0.14, 0, 0.75, -0.75, 1), hex('#1e5fbf'), MT.paint);
        B.add(HALF.ring, M4.trs(q[0], q[1], F0 + 0.15, 0, 0.78, 0.78, 1), hex('#e8e8e8'), MT.paint); B.add(HALF.ring, M4.trs(q[0], q[1], F0 + 0.15, 0, 0.78, -0.78, 1), hex('#e8e8e8'), MT.paint);
      });
      // the front door in each porch's back wall, in the opening the plans leave there (which they run up to the storey top): as
      // photographed, a green panelled door in a dressed stone architrave under a plain frieze and cornice, the wall made good
      // above it, a lantern beside it. The door stands open into the hall (the way in), its leaf back against the inside wall
      // (v468: each on its own floor - the west hall at +74.70 m, the east at +75.58 - its head where the elevation draws it)
      [[-25.05, -23.47, -9.92, -9.31, 2.55, 5.3], [6.65, 8.23, -10.02, -9.2, 3.43, 5.56]].forEach(function (o) {
        var G0 = o[4], o0 = o[0], o1 = o[1], zi = o[2], zf = o[3], DH = o[5], GRN = hex('#1f5f3a'), FR = 0.2, PH3 = (DH - G0 - 0.25) / 3;
        bx(o0, o1, DH + 0.2, F1, zi, zf, STONE, MT.render, 1);                                                    // wall over the door
        bx(o0, o1, DH + 0.2, F1, zi - 0.015, zi, COL.plaster, MT.plaster);
        obx(o0, o1, DH, DH + 0.2, zi, zf, DRESS);                                                                 // the door head
        bx(o0, o0 + FR, G0, DH, zi, zf, DRESS, MT.render, 1); bx(o1 - FR, o1, G0, DH, zi, zf, DRESS, MT.render, 1);   // frame
        bx(o0 - 0.12, o0 + FR, G0, DH + 0.3, zf, zf + 0.06, DRESS, MT.render); bx(o1 - FR, o1 + 0.12, G0, DH + 0.3, zf, zf + 0.06, DRESS, MT.render);   // architrave
        bx(o0 - 0.12, o1 + 0.12, DH + 0.2, DH + 0.3, zf, zf + 0.06, DRESS, MT.render);
        bx(o0 - 0.12, o1 + 0.12, DH + 0.3, DH + 0.62, zf, zf + 0.03, DRESS, MT.render);                           // frieze
        obx(o0 - 0.3, o1 + 0.3, DH + 0.62, DH + 0.76, zf, zf + 0.22, DRESS);                                      // cornice
        var lw = o1 - o0 - 2 * FR, hx = o0 + FR, zl = zi - 0.02;                                                  // the leaf, open
        bx(hx, hx + 0.055, G0 + 0.01, DH - 0.01, zl - lw, zl, GRN, MT.paint);
        for (var pr = 0; pr < 3; pr++) [0.28, 0.72].forEach(function (u) { var py0 = G0 + 0.15 + pr * PH3;    // its six panels
          bx(hx + 0.055, hx + 0.07, py0, py0 + PH3 - 0.12, zl - lw * u - lw * 0.17, zl - lw * u + lw * 0.17, hex('#184d2f'), MT.paint); });
        bx(o0 - 0.62, o0 - 0.48, G0 + 2.0, G0 + 2.32, zf, zf + 0.12, hex('#1c1c1c'), MT.metal);                   // lantern
        bx(o0 - 0.6, o0 - 0.5, G0 + 2.04, G0 + 2.28, zf + 0.12, zf + 0.22, hex('#e9dcae', 0.35), MT.paint);
        bx((o0 + o1) / 2 - 0.22, (o0 + o1) / 2 + 0.22, DH + 0.95, DH + 1.45, zf, zf + 0.04, hex('#d9cfae'), MT.paint);   // the crest
        bx((o0 + o1) / 2 - 0.15, (o0 + o1) / 2 + 0.15, DH + 1.03, DH + 1.37, zf + 0.04, zf + 0.06, hex('#7a1f2b'), MT.paint);
      });
      // (v468) the roofs as the architects draw them (elevation A, section C-C, the roof plan 1403): slate, and none of them higher
      //  than the drawings. A face is a flat polygon (convex, its corners in order), turned to face along 'up'
      var p = info.parts.ph, PY = 12.53, ID = M4.trs(0, 0, 0, 0, 1, 1, 1), LEADF = hex('#5d6369');   // (the lead flats: dull, darker than the porches' new lead)
      function face(pts, up, col, mat) { var a = pts[0], b = pts[1], c = pts[2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        var n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
        if (n[0] * up[0] + n[1] * up[1] + n[2] * up[2] < 0) { pts = pts.slice().reverse(); n = [-n[0], -n[1], -n[2]]; }
        var m = { p: [], n: [] }; for (var i = 1; i < pts.length - 1; i++) { m.p.push(pts[0], pts[i], pts[i + 1]); m.n.push(n, n, n); }
        B.add(m, ID, col, mat); }
      // the centre: a hipped roof round a hollow (an M roof) - from the eaves on the cornice (13.50) up 40 degrees to a ring of ridges
      //  at 16.07, and down inside to a lead flat at 14.24 (the roof plan's rectangles: ridges x -17.55..1.18, z -17.23..-9.00; the
      //  flat x -14.57..-1.80, z -14.25..-12.01)
      (function () { var O = [CEN[0] + 0.05, BACKC - 0.25, CEN[1] - 0.05, FZ + 0.25], R = [-17.55, -17.23, 1.18, -9.0], I = [-14.57, -14.25, -1.8, -12.01], yE = 13.47, yR = 16.07, yI = 14.24;
        function P3(r, i, y) { return [[r[0], y, r[1]], [r[2], y, r[1]], [r[2], y, r[3]], [r[0], y, r[3]]][i]; }
        // outer slopes: south, east, north, west (corner k of each rect: 0 NW, 1 NE, 2 SE, 3 SW)
        [[3, 2, [0, 1, 1]], [2, 1, [1, 1, 0]], [1, 0, [0, 1, -1]], [0, 3, [-1, 1, 0]]].forEach(function (q) { face([P3(O, q[0], yE), P3(O, q[1], yE), P3(R, q[1], yR), P3(R, q[0], yR)], q[2], SLATE, MT.slate); });
        [[3, 2, [0, 1, -1]], [2, 1, [-1, 1, 0]], [1, 0, [0, 1, 1]], [0, 3, [1, 1, 0]]].forEach(function (q) { face([P3(R, q[0], yR), P3(R, q[1], yR), P3(I, q[1], yI), P3(I, q[0], yI)], q[2], SLATE, MT.slate); });
        face([P3(I, 0, yI), P3(I, 1, yI), P3(I, 2, yI), P3(I, 3, yI)], [0, 1, 0], LEADF, MT.render);
        cols.add((O[0] + O[2]) / 2, (O[1] + O[3]) / 2, (O[2] - O[0]) / 2, (O[3] - O[1]) / 2, 0, yE, yE + 1.0, 4); })();
      // the pavilions: hipped, 35 degrees, the hip's foot on the front set in from the cornice's ends (west eaves 12.96 to 15.31 at
      //  its apex; east 13.18 to 15.84)
      prism(p.W, p.ang, -35.38, -30.65, -28.78, FZ - 0.55, CORW[1], 2.35, false, SLATE, MT.slate, true);
      prism(p.W, p.ang, 11.27, -23.0, 18.89, FZ - 0.55, CORE[1], 2.66, false, SLATE, MT.slate, true);
      // (v474) the roofs either side of the centre and behind it, as the conservation architects' second floor plan (PD28) draws them
      //  in plan - and the roof plan 1403 with it - not a lead flat run from the front to the back as v468 had: on each side, behind the
      //  portico, a slate roof pitched from the bay's cornice (13.20) up to a ridge along the front at z -12.8, 14.58 (section C-C), and
      //  behind it a range running back, its ridge north-south, pitched down to the valley along the pavilion and to the centre; the
      //  west one runs on behind the centre's west end to the extension, the east one hipped at the back (PD28's V); a glazed valley
      //  light between the west range and the pavilion, tapering to the back (PD28). Each a solid of slate, the ones beside it run
      //  into it, so where two meet the valley is where the drawings have it
      var RG = 14.58, ZR = -12.8, ZF = RZ - 0.35;
      [[-28.78, -17.25, -30.65, ZR, CORW[1], true], [2.3, PAVE[0] + 0.76, -22.8, ZR, CORE[1], true]].forEach(function (q) {   // the ranges behind, ridge N-S
        bx(q[0], q[1], RNG, q[4], q[2], q[3], STONE, MT.render, 4);                                                           // (the wall heads under the eaves)
        prism(p.W, p.ang, q[0], q[2], q[1], q[3], q[4], RG - q[4], false, SLATE, MT.slate, q[5]); });
      [[-31.05, -19.4, CORW[1]], [2.9, 13.3, CORE[1]]].forEach(function (q) {                                                  // behind the porticoes, ridge E-W
        var zb = ZR - (ZR - ZF);   // (as deep behind the ridge as before it)
        bx(Math.max(q[0], PORW[0]) * (q[0] < 0 ? 1 : 0) + (q[0] < 0 ? 0 : PORE[0]), q[0] < 0 ? PORW[1] : PORE[1], RNG, 13.2, zb, ZF, STONE, MT.render, 4);
        prism(p.W, p.ang, q[0], zb, q[1], ZF, 13.2, RG - 13.2, true, SLATE, MT.slate, false); });
      (function () { var T = (RG - CORW[1]) / ((-17.25 + 28.78) / 2), xc = (-28.78 - 17.25) / 2;   // the glazed valley light on the west range's west slope
        function on(x, z) { return [x, CORW[1] + (x + 28.78) * T + 0.04, z]; }
        var A = [[-28.2, -15.3], [-25.9, -15.3], [-26.95, -29.6], [-27.25, -29.6]], pts = A.map(function (a) { return on(a[0], a[1]); });
        face(pts, [-T, 1, 0], COL.glass, MT.glass);
        for (var k = 0; k < 7; k++) { var z = -15.3 - k * 2.05, w0 = 2.3 - k * 0.3; var a0 = on(-28.2 + k * 0.17, z), a1 = on(-28.2 + k * 0.17 + w0, z);
          B.add(P.box(), M4.trs((a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2 + 0.02, z, 0, w0, 0.05, 0.08, 0, Math.atan(T)), hex('#2a2d31'), MT.metal); } })();
      // Steele Hall: a slate roof pitched from its long sides, gable ends to the street and the north (photograph) - v469: at the
      //  drawings' heights, eaves 8.4 and ridge 11.85 (elevation B, sections C-C and D-D); the entrance bay's gable to the west, its
      //  ridge 9.75, run on into the main roof; the gables themselves in the walls' render, not slate
      (function () { var q = info.parts.sh, SHR = COL.shRender;
        prism(q.W, q.ang, -60.8, -35.3, -49.75, -8.4, 8.4, 3.45, false, SLATE, MT.slate, false);
        prism(q.W, q.ang, -67.3, -17.45, -58.4, -12.3, 8.4, 1.35, true, SLATE, MT.slate, false);
        face([[-60.8, 8.4, -35.33], [-49.75, 8.4, -35.33], [-55.275, 11.85, -35.33]], [0, 0, -1], SHR, MT.ashlar);
        face([[-60.8, 8.4, -8.37], [-49.75, 8.4, -8.37], [-55.275, 11.85, -8.37]], [0, 0, 1], SHR, MT.ashlar);
        face([[-67.33, 8.4, -17.45], [-67.33, 8.4, -12.3], [-67.33, 9.75, -14.875]], [-1, 0, 0], SHR, MT.ashlar);
        bx(-60.8, -49.75, 8.35, 8.42, -35.3, -8.4, SHR, MT.ashlar); bx(-67.3, -60.5, 8.35, 8.42, -17.45, -12.3, SHR, MT.ashlar); })();   // (the wall heads under the eaves)
      // (v468) the chimney stacks as elevation A draws them - where, how wide, the cap and the pots' tops - each from inside the roof
      //  it stands on: [x, z, width, depth, foot, top of the stack, top of the cap, pots, top of the pots] (the depths, and where the
      //  roof plan does not mark a stack how far back it stands, are not drawn)
      [[-12.66, -16.0, 0.8, 0.8, 14.6, 16.75, 16.89, 1, 17.29], [-7.98, -13.1, 2.79, 1.2, 14.0, 16.67, 16.77, 4, 17.07], [-4.14, -16.0, 0.8, 0.8, 14.6, 16.77, 16.9, 1, 17.31],
       [-31.9, -13.0, 3.13, 0.9, 14.2, 16.01, 16.14, 3, 16.55], [-22.53, -15.0, 2.01, 0.9, 14.3, 15.45, 15.58, 2, 15.99],
       [15.31, -14.7, 3.88, 1.0, 14.6, 16.45, 16.65, 6, 17.02], [12.2, -16.0, 0.5, 0.5, 13.6, 15.75, 15.85, 1, 16.06],
       [-32.0, -30.35, 1.6, 1.0, 12.9, 16.0, 16.13, 2, 16.5], [-22.1, -30.35, 1.85, 1.0, 12.9, 15.6, 15.73, 3, 16.1]].forEach(function (c) {   // (v474: the two stacks at the back of the west roofs, PD28)
        var w = c[2], d = c[3], pw = Math.min(0.42, w / c[7] * 0.7);
        bx(c[0] - w / 2, c[0] + w / 2, c[4], c[5], c[1] - d / 2, c[1] + d / 2, STONE, MT.ashlar);
        bx(c[0] - w / 2 - 0.08, c[0] + w / 2 + 0.08, c[5], c[6], c[1] - d / 2 - 0.08, c[1] + d / 2 + 0.08, DRESS, MT.ashlar);
        for (var q = 0; q < c[7]; q++) B.add(P.cyl(8, 1, 1, true), M4.trs(c[0] - w / 2 + w * (q + 0.5) / c[7], (c[6] + c[8]) / 2, c[1], 0, pw, c[8] - c[6], pw), hex('#b5651d'), MT.brick);
      });
    })();
    // (v191) the gaps left in the walls and glazing, closed (data/seal.js): glazing as glazing, a wall in the outside wall's brick or
    //  an inside wall's plaster - every room shut but for its doors and windows
    // (v277) a seal in an outside wall in the same facing as the wall round it: the new build's brick (or cladding) as nbFacade has
    //  it storey by storey; Portora House's and Steele Hall's walls their stone; inside, plaster
    var OLDH = []; S.parts.forEach(function (q) { if (q.kind === 'nb') return; var b = [1e9, 1e9, -1e9, -1e9]; q.levels.forEach(function (M) { (M.extent || []).forEach(function (r) { b[0] = Math.min(b[0], r[0]); b[1] = Math.min(b[1], r[1]); b[2] = Math.max(b[2], r[2]); b[3] = Math.max(b[3], r[3]); }); }); OLDH.push([b, q.kind]); });
    function oldHouse(x, z) { for (var i = 0; i < OLDH.length; i++) { var b = OLDH[i][0]; if (x > b[0] - 0.3 && x < b[2] + 0.3 && z > b[1] - 0.3 && z < b[3] + 0.3) return OLDH[i][1]; } return null; }
    function sealWall(cx, cz, a, L, T, b0, b1, out) {
      if (!out) { B.add(BC.P.box(), BC.M4.trs(cx, (b0 + b1) / 2, cz, a, L, b1 - b0, T), COL.plaster, MT.plaster); return; }
      var oh = oldHouse(cx, cz); if (oh) { B.add(BC.P.box(), BC.M4.trs(cx, (b0 + b1) / 2, cz, a, L, b1 - b0, T), oh === 'ph' ? COL.phRender : COL.shRender, MT.ashlar); return; }
      nbFacade(cx, cz, b0, b1).forEach(function (f) { if (f[1] - f[0] > 0.002) B.add(BC.P.box(), BC.M4.trs(cx, (f[0] + f[1]) / 2, cz, a, L, f[1] - f[0], T), f[2], f[3]); }); }
    if (BC.SEAL && !/[?&]seal=0/.test(location.search)) BC.SEAL.forEach(function (q) {
      var F = q[0], Hh = q[1], cx = q[2], cz = q[3], L = q[4], T = q[5], a = q[6], gl = q[7], out = q[8], y0 = F - 0.02, y1 = F + Hh;
      if (F > 4.1 && F < 9 && cx > -59.95 && cx < -50.4 && cz > -27.95 && cz < -8.9) return;   // (v322: no stone piers or jambs in the Steele Hall's air over its floor - js/steele.js plasters its upper walls)
      if (F > 4.1 && F < 4.2 && shUpWin(cx, cz, 0.05)) return;   // (v469: nor across its upstairs windows)
      if (gl && out && Hh > 3) {   // (v276) in an outside wall: a window as the elevations have them - wall to the cill, the glass, a louvre, wall over
        var Tw = Math.max(T, 0.2), M4s = BC.M4; function band(b0, b1, col, mat, th, gls) { (gls ? G : B).add(BC.P.box(), M4s.trs(cx, (b0 + b1) / 2, cz, a, L, b1 - b0, th), col, mat); }
        sealWall(cx, cz, a, L, Tw, y0, F + 0.45, 1); band(F + 0.4, F + 0.45, COL.frame, MT.metal, Tw + 0.04);
        band(F + 0.45, F + 1.1, WPANEL, MT.metal, 0.06); band(F + 1.1, F + 3.1, COL.glass, MT.glass, 0.04, true); band(F + 3.1, F + 3.75, WLOUV, MT.metal, 0.06);
        band(F + 3.72, F + 3.78, COL.frame, MT.metal, Tw + 0.02); sealWall(cx, cz, a, L, Tw, F + 3.75, y1, 1);
        cols.add(cx, cz, L / 2, Tw / 2, a, y0, y1, 2); }
      else if (gl) { G.add(BC.P.box(), BC.M4.trs(cx, (y0 + y1) / 2, cz, a, L, y1 - y0, Math.min(T, 0.06)), COL.glass, MT.glass); cols.add(cx, cz, L / 2, Math.max(T, 0.06) / 2, a, y0, y1, 2); }
      else { sealWall(cx, cz, a, L, T, y0, y1, out); cols.add(cx, cz, L / 2, T / 2, a, y0, y1, 1); } });
    // (v280) things the elevations draw on a facade that no plan has (data/facade.js BC.FACADE): [type, ax, az, bx, bz, y0, y1, nx, nz] -
    //  along the outside face from a to b, between y0 and y1, standing out along n. 'louvre': a plant room's louvre panel, dark, its
    //  blades upright; 'fins': composite timber-effect fins, upright, in front of what is behind them
    if (BC.FACADE) BC.FACADE.forEach(function (q) {
      var t = q[0], ax = q[1], az = q[2], bx = q[3], bz = q[4], y0 = q[5], y1 = q[6], nx = q[7], nz = q[8], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
      if (L < 0.05) return; var ux = dx / L, uz = dz / L, a = Math.atan2(-dz, dx), hY = y1 - y0, M4f = BC.M4;
      function at(s, off) { return [ax + ux * s + nx * off, az + uz * s + nz * off]; }
      if (t === 'louvre') { var c = at(L / 2, 0.02); B.add(BC.P.box(), M4f.trs(c[0], (y0 + y1) / 2, c[1], a, L, hY, 0.04), WLOUV, MT.metal);
        [[0, 0.05], [L - 0.05, L]].forEach(function (e) { var c2 = at((e[0] + e[1]) / 2, 0.05); B.add(BC.P.box(), M4f.trs(c2[0], (y0 + y1) / 2, c2[1], a, 0.05, hY, 0.08), COL.frame, MT.metal); });
        [y0, y1 - 0.05].forEach(function (yy) { var c3 = at(L / 2, 0.05); B.add(BC.P.box(), M4f.trs(c3[0], yy + 0.025, c3[1], a, L, 0.05, 0.08), COL.frame, MT.metal); });
        for (var s2 = 0.1; s2 < L - 0.06; s2 += 0.09) { var c4 = at(s2, 0.05); B.add(BC.P.box(), M4f.trs(c4[0], (y0 + y1) / 2, c4[1], a, 0.025, hY - 0.1, 0.05), WSLAT, MT.metal); } }
      else if (t === 'fins') { var TIM = hex('#7d6450');
        for (var s3 = 0.06; s3 < L - 0.03; s3 += 0.16) { var c5 = at(s3, 0.09); B.add(BC.P.box(), M4f.trs(c5[0], (y0 + y1) / 2, c5[1], a, 0.05, hY, 0.16), TIM, MT.wood);
          cols.add(c5[0], c5[1], 0.025, 0.08, a, y0, y1, 1); }
        var c6 = at(L / 2, 0.09); B.add(BC.P.box(), M4f.trs(c6[0], y1 + 0.04, c6[1], a, L, 0.08, 0.2), TIM, MT.wood); }
    });
    // (v323) wall joins (data/joins.js): the slits left between wall pieces in line - beside a door head, between a wall's segments, in
    //  Portora House's stone - closed with a piece of the wall's own core and of the plaster on its faces, measured on the built school
    if (BC.JOINS && !/[?&]joins=0/.test(location.search)) BC.JOINS.forEach(function (q) {
      B.add(BC.P.box(), BC.M4.trs(q[0], q[1], q[2], q[3], q[4], q[5], q[6]), [q[7], q[8], q[9]], q[10]); });
    // (v273) the floor patches (data/patch.js): the strips left open between a floor's edge and its walls, found storey by storey on the
    //  game's own colliders - a slab just under the floor, so that where there is floor the floor shows and where there was a gap it is closed
    if (BC.PATCH && !/[?&]patch=0/.test(location.search)) BC.PATCH.forEach(function (q) {
      var Y = q[0], cx = q[1], cz = q[2], Lq = q[3], Tq = q[4], a = q[5], tim = q[6];
      B.add(BC.P.box(), BC.M4.trs(cx, Y - 0.103, cz, a, Lq, 0.2, Tq), tim === 2 ? COL.roof : tim ? COL.timber : COL.vinyl, tim === 2 ? MT.roof || MT.concrete : tim ? MT.wood : MT.tile);   // (2: under a roof, not a room - the roof's own finish)
      if (tim === 2) B.add(BC.P.box(), BC.M4.trs(cx, Y - 0.206, cz, a, Lq, 0.012, Tq), COL.ceiling, MT.plaster);   // (and seen from the room below, a ceiling)
      cols.add(cx, cz, Lq / 2, Tq / 2, a, Y - 0.2, Y - 0.003, 3); });
    // (v416) the floor fills (data/floorfill.js): the cracks, seams and notches still open in the floors - round the stairwells' cuts
    //  above all, and where two wings' floors meet at an angle - closed with the finish of the floor beside each one, 6 mm under the
    //  floor's face (so where a fill runs under a floor's edge the floor shows, and the two never meet in one plane), walked on
    var FFL = BC.FLOORFILL && !/[?&]ffill=0/.test(location.search) ? BC.FLOORFILL : null;
    if (FFL) Object.keys(FFL.L).forEach(function (ky) { var Y = +ky, A = FFL.L[ky], cs = FFL.cs;
      for (var k = 0; k < A.length; k += 5) { var w = A[k + 2] * cs, d = A[k + 3] * cs, cx = FFL.x0 + A[k] * cs + w / 2, cz = FFL.z0 + A[k + 1] * cs + d / 2, f = FFL.pal[A[k + 4]] || FFL.pal[0];
        B.add(PRIMS.top, BC.M4.trs(cx, Y - 0.011, cz, 0, w, 0.01, d), [f[0], f[1], f[2], 0], f[3]);
        if (w > 0.12 && d > 0.12) cols.add(cx, cz, w / 2, d / 2, 0, Y - 0.2, Y - 0.006, 3); } });
    // (v276) glass balustrades (data/patch.js BC.RAILS): a glass panel in a base channel, steel posts and a handrail, 1.1 m high
    if (BC.RAILS) BC.RAILS.forEach(function (q) {
      var y = q[0], dx = q[3] - q[1], dz = q[4] - q[2], Lr = Math.hypot(dx, dz), a = Math.atan2(-dz, dx), cx = (q[1] + q[3]) / 2, cz = (q[2] + q[4]) / 2;
      G.add(BC.P.box(), BC.M4.trs(cx, y + 0.53, cz, a, Lr, 0.9, 0.02), COL.glass, MT.glass);
      B.add(BC.P.box(), BC.M4.trs(cx, y + 0.04, cz, a, Lr + 0.04, 0.08, 0.08), COL.rail, MT.metal);
      B.add(BC.P.box(), BC.M4.trs(cx, y + 1.06, cz, a, Lr + 0.04, 0.05, 0.06), COL.rail, MT.metal);
      var np = Math.max(1, Math.round(Lr / 1.2)); for (var i = 0; i <= np; i++) { var f = i / np; B.add(BC.P.box(), BC.M4.trs(q[1] + dx * f, y + 0.55, q[2] + dz * f, a, 0.05, 1.06, 0.05), COL.rail, MT.metal); }
      cols.add(cx, cz, Lr / 2, 0.05, a, y, y + 1.1, 8); });
    if (BC.estate) BC.estate({ B: B, G: G, cols: cols, hex: hex, MT: MT, PRIMS: PRIMS, groundAt: groundAt, roadNear: roadNear, letters: function (s, p, ux, uz, nx, nz, y, px, col) { BC.blockText(B, s, p, ux, uz, nx, nz, y, px, col, MT); }, font: function (s, p, ux, uz, nx, nz, y, h, col, opt) { BC.fontText(B, s, p, ux, uz, nx, nz, y, h, col, MT, opt); } });   // (js/estate.js)
    if (BC.buildSteele) BC.buildSteele({ B: B, cols: cols, hex: hex, MT: MT, PRIMS: PRIMS });
    if (BC.buildShutters) BC.buildShutters({ B: B, cols: cols, hex: hex, MT: MT, S: S, info: info, facade: nbFacade });   // (js/steele.js: roller shutters where the sheets draw them)   // (js/steele.js: the Steele Hall's roof of arched braces, gallery, stage)
    if (BC.buildBoundary) BC.buildBoundary({ B: B, G: G, cols: cols, hex: hex, MT: MT, PRIMS: PRIMS, groundAt: groundAt });
    if (BC.buildFields) BC.buildFields({ B: B, cols: cols, hex: hex, MT: MT, groundAt: groundAt, roadNear: roadNear, waterDist: waterDist, inFoot: inFoot });   // (js/fields.js: the hedgerows and the woods' undergrowth)   // (js/boundary.js: the grounds' edge)
    // doorways from a floor out over a drop - unless what is built outside them (a landing, a walkway, the court's steps) gives
    // somewhere to stand - are glazed full height with a rail across, and get no door leaf
    function standAt(q, y) { var t = groundAt(q[0], q[1]); if (t > y - 0.45 && t < y + 0.45) return true;
      return cols.near(q[0], q[1]).some(function (k) { if ((k.kind !== 3 && k.kind !== 4 && k.kind !== 5) || k.y1 < y - (k.kind === 5 ? 1.2 : 0.45) || k.y1 > y + 0.45) return false;   // (a stair's head: its treads a little below)
        var l = cols.local(k, q[0], q[1]); return Math.abs(l[0]) <= k.hw + 0.1 && Math.abs(l[1]) <= k.hd + 0.1; }); }
    function fy(dd) { return dd.yf != null ? dd.yf : dd.y; }   // (v468: a doorway's own floor - a re-levelled room's)
    DEAD = DEAD.filter(function (dd) { return !standAt(dd.qa, fy(dd)) && !standAt(dd.qb, fy(dd)); });   // (a tag with nowhere to stand either side: no leaf)
    // (and any other tagged doorway that, as built, has somewhere to stand on one side only - over a stairwell, say)
    ALLD.forEach(function (dd) { if (DROPS.some(function (e) { return e.r === dd.r; })) return;
      var sa = standAt(dd.qa, fy(dd)), sb = standAt(dd.qb, fy(dd)); if (sa === sb) return;
      DROPS.push({ part: dd.part, y: dd.y, yf: dd.yf, r: dd.r, c: dd.c, q: sa ? dd.qb : dd.qa, ang: dd.ang }); });
    var PHSHUT = [];
    DROPS = DROPS.filter(function (dd) { var y = fy(dd), q = dd.q;
      if (standAt(q, y)) return false;
      var r = dd.r, al = (r[2] - r[0]) >= (r[3] - r[1]), L2 = al ? r[2] - r[0] : r[3] - r[1], a2 = dd.ang + (al ? 0 : -Math.PI / 2), c = dd.c;
      // (v286) Portora House's doors that lead nowhere as built (a basement door against the bank, a ground-floor door over the area):
      //  kept shut and locked - its own painted door, not a sheet of glass across a Georgian doorway
      if (c[0] > -37.5 && c[0] < 21 && c[1] > -32.5 && c[1] < -3.5 && !(c[0] > -17.3 && c[0] < -4.9 && c[1] > -31 && c[1] < -20.1)) {
        PHSHUT.push([c[0], c[1], y]); cols.add(c[0], c[1], L2 / 2, 0.06, a2, y, y + 2.2, 1); return false; }
      G.add(P.box(), M4.trs(c[0], y + 1.1, c[1], a2, L2, 2.2, 0.06), COL.glass, MT.glass);
      B.add(P.box(), M4.trs(c[0], y + 1.01, c[1], a2, L2, 0.06, 0.12), COL.frame, MT.metal);
      cols.add(c[0], c[1], L2 / 2, 0.05, a2, y, y + 2.2, 2);
      return true; });
    info.phShut = BC.__phShut = PHSHUT; info.inGP = inGP; info.dropDoor = function (x, z, y) { return DROPS.concat(DEAD).some(function (d) { return Math.abs(d.y - y) < 0.3 && Math.hypot(d.c[0] - x, d.c[1] - z) < 1.2; }); };
    // the Bin Store west of the sports hall (B1 sheet, LB1_049): an open-topped enclosure on the apron, fenced (v259) in green weld-mesh
    //  panels like the hockey pitch's - dark green posts every 2.5 m, top, middle and bottom rails, the mesh - 2.4 m high, on three
    //  sides against the hall's wall on the fourth; a pair of mesh gates in its west side (kept shut), its name on them; inside, the
    //  school's bins - four 1100-litre Eurobins and a row of wheelie bins
    (function () { var x0 = -86.4, x1 = -78.25, z0 = -107.1, z1 = -97.6, y = -4.15, h = 2.4, FEN = hex('#2d4a38'), MESH = hex('#b9cdbf');
      function run(ax, az, bx2, bz, gate) { var L = Math.hypot(bx2 - ax, bz - az), along = Math.abs(bx2 - ax) > Math.abs(bz - az), mx = (ax + bx2) / 2, mz = (az + bz) / 2;
        var np = Math.max(1, Math.round(L / 2.5));
        for (var k = 0; k <= np; k++) { var t = k / np; B.add(P.box(), M4.trs(ax + (bx2 - ax) * t, y + h / 2, az + (bz - az) * t, 0, 0.08, h, 0.08), FEN, MT.metal); }   // posts
        if (gate) B.add(P.box(), M4.trs(mx, y + h / 2 - 0.02, mz, 0, 0.06, h - 0.04, 0.06), FEN, MT.metal);   // (the gates' meeting stiles)
        [0.05, h / 2, h - 0.05].forEach(function (yy) { B.add(P.box(), M4.trs(mx, y + yy, mz, 0, along ? L : 0.06, 0.06, along ? 0.06 : L), FEN, MT.metal); });   // rails
        G.add(P.box(), M4.trs(mx, y + h / 2, mz, 0, along ? L : 0.02, h, along ? 0.02 : L), MESH, MT.glass);   // the mesh
        cols.add(mx, mz, along ? L / 2 : 0.06, along ? 0.06 : L / 2, 0, y, y + h, 1); }
      run(x0, z0, x1, z0); run(x0, z1, x1, z1); run(x0, z0, x0, -103.6); run(x0, -101.1, x0, z1); run(x0, -103.6, x0, -101.1, true);
      [-102.95, -101.75].forEach(function (gz) { B.add(P.box(), M4.trs(x0 - 0.06, y + 1.1, gz, 0, 0.04, 0.05, 0.3), hex('#2a2d31'), MT.metal); });   // the gate handles
      B.add(P.box(), M4.trs(x0 - 0.08, y + 1.75, -102.35, 0, 0.03, 0.5, 2.2), hex('#2e5b3c'), MT.paint);   // the sign plate
      if (BC.blockText) BC.blockText(B, 'BIN STORE', [x0 - 0.1, -102.35], 0, 1, -1, 0, y + 1.7, 0.05, hex('#f4f1e6'), MT);
      // the bins: Eurobins along the hall's wall (body, a lid of the waste stream's colour, castors), wheelie bins along the north side
      function wheels(cx, cz, hx, hz, r) { [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (w) { B.add(P.cyl(10), M4.trs(cx + w[0] * hx, y + r, cz + w[1] * hz, 0, r * 2, 0.06, r * 2, 0, Math.PI / 2), hex('#1c1d1f'), MT.paint); }); }
      [['#4b5055', '#2c2f33'], ['#4b5055', '#2f6db3'], ['#4b5055', '#2e8b3e'], ['#4b5055', '#2c2f33']].forEach(function (c, k) {
        var cx = x1 - 0.75, cz = z0 + 1.2 + k * 1.75;
        B.add(P.box(), M4.trs(cx, y + 0.78, cz, 0, 1.0, 1.15, 1.32), hex(c[0]), MT.paint);
        B.add(P.box(), M4.trs(cx - 0.04, y + 1.4, cz, 0, 1.12, 0.1, 1.38), hex(c[1]), MT.paint);
        B.add(P.box(), M4.trs(cx - 0.58, y + 1.0, cz, 0, 0.05, 0.05, 1.1), hex('#2a2c2e'), MT.metal);   // the push bar
        wheels(cx, cz, 0.4, 0.55, 0.1); cols.add(cx, cz, 0.55, 0.69, 0, y, y + 1.45, 7); });
      ['#2c2f33', '#2c2f33', '#2f6db3', '#2f6db3', '#2e8b3e', '#7a5b3e'].forEach(function (c, k) {
        var cx = x0 + 0.9 + k * 0.8, cz = z1 - 0.6;
        if (cx > x1 - 1.6) return;
        B.add(P.box(), M4.trs(cx, y + 0.55, cz, 0, 0.58, 0.95, 0.72), hex(c), MT.paint);
        B.add(P.box(), M4.trs(cx, y + 1.05, cz - 0.02, 0, 0.62, 0.06, 0.78), hex(c), MT.paint);
        B.add(P.box(), M4.trs(cx, y + 1.0, cz + 0.4, 0, 0.5, 0.04, 0.04), hex('#1f2123'), MT.paint);   // the handle
        [-0.24, 0.24].forEach(function (o) { B.add(P.cyl(10), M4.trs(cx + o, y + 0.11, cz + 0.32, 0, 0.22, 0.06, 0.22, 0, Math.PI / 2), hex('#1c1d1f'), MT.paint); });
        cols.add(cx, cz, 0.3, 0.38, 0, y, y + 1.08, 7); });
    })();
    // ---- slivers: the last word on scraps. Every wall and glass collider (with the boxes it was built from) is joined to what it
    //      touches (within 3 cm, overlapping in height); a piece of under 0.04 m2 (a column excepted), a wall no thicker than 7 cm and
    //      under a metre long, or a bit of glass under 0.4 m, is taken out - mesh and collider - unless it closes a gap (something
    //      within 0.25 m beyond both its ends), is a doorway's jamb, or is glazing on the building's edge with something within 0.6 m ----
    (function () {
      var L0 = cols.list.filter(function (c) { return (c.kind === 1 || c.kind === 2) && !c.game; }), n = L0.length, par = new Int32Array(n);
      for (var i = 0; i < n; i++) par[i] = i;
      function find(i) { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; }
      function bbOf(c) { var ex = Math.abs(c.ca) * c.hw + Math.abs(c.sa) * c.hd, ez = Math.abs(c.sa) * c.hw + Math.abs(c.ca) * c.hd; return [c.cx - ex, c.cz - ez, c.cx + ex, c.cz + ez]; }
      var BBs = L0.map(bbOf), GRD = {}, CS = 1.0;
      function gapB(a, b) { return Math.max(0, Math.max(a[0], b[0]) - Math.min(a[2], b[2]), Math.max(a[1], b[1]) - Math.min(a[3], b[3])); }
      BBs.forEach(function (bb, i) { for (var gx = Math.floor((bb[0] - 0.3) / CS); gx <= Math.floor((bb[2] + 0.3) / CS); gx++) for (var gz = Math.floor((bb[1] - 0.3) / CS); gz <= Math.floor((bb[3] + 0.3) / CS); gz++) { var k = gx + ',' + gz; (GRD[k] = GRD[k] || []).push(i); } });
      function vov(a, b) { return Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 0.05; }
      Object.keys(GRD).forEach(function (k) { var Lk = GRD[k]; for (var a = 0; a < Lk.length; a++) for (var b = a + 1; b < Lk.length; b++) { var i = Lk[a], j = Lk[b];
        if (gapB(BBs[i], BBs[j]) <= 0.03 && vov(L0[i], L0[j])) { var ri = find(i), rj = find(j); if (ri !== rj) par[ri] = rj; } } });
      var comp = {}; for (i = 0; i < n; i++) { var r = find(i); (comp[r] = comp[r] || []).push(i); }
      var DOORS0 = []; S.parts.forEach(function (p) { var a = p.ang || 0, ca = Math.cos(a), sa = Math.sin(a);
        p.levels.forEach(function (Lv) { (Lv.doors || []).forEach(function (d) { var cx = (d[0] + d[2]) / 2, cz = (d[1] + d[3]) / 2, al = (d[2] - d[0]) >= (d[3] - d[1]);
          DOORS0.push({ x: cx * ca + cz * sa, z: -cx * sa + cz * ca, y: Lv.y, ux: al ? ca : sa, uz: al ? -sa : ca, len: Math.max(d[2] - d[0], d[3] - d[1]) }); }); }); });
      function floored(x, z, y) { var Lf = cols.near(x, z); for (var q = 0; q < Lf.length; q++) { var c = Lf[q]; if ((c.kind !== 3 && c.kind !== 4) || Math.abs(c.y1 - y) > 0.35) continue; var l = cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd) return true; } return false; }
      // (scraps that seal the building after all - found by the containment test (tools/test/contain.js): their removal let a body out)
      var KEEPSL = [[37.1, -101.37, 0], [36.91, -100.69, 0], [42.09, -92.64, 0], [41.53, -92.24, 0], [42.04, -92.07, 0], [41.47, -93.94, 0], [40.92, -93.54, 0], [45.88, -91.63, 0], [46.25, -90.71, 0], [46.73, -90.55, 0]];
      var gone = 0, kill = [], SMALL = {};
      // (first, which pieces are scraps by their size alone: a scrap seals a gap only between pieces that are not scraps themselves)
      Object.keys(comp).forEach(function (k) { var ids = comp[k], A = 0, bb = [1e9, 1e9, -1e9, -1e9], th = 0, allW = true, allG = true;
        ids.forEach(function (i) { var c = L0[i], b2 = BBs[i]; A += 4 * c.hw * c.hd; bb = [Math.min(bb[0], b2[0]), Math.min(bb[1], b2[1]), Math.max(bb[2], b2[2]), Math.max(bb[3], b2[3])]; th = Math.max(th, 2 * Math.min(c.hw, c.hd)); if (c.kind === 2) allW = false; else allG = false; });
        var bw = bb[2] - bb[0], bd = bb[3] - bb[1], post = ids.length <= 2 && th >= 0.11 && Math.max(bw, bd) < 0.6 && Math.abs(bw - bd) < 0.15;
        if ((A < 0.04 && !post) || (allW && th < 0.07 && Math.max(bw, bd) < 1.0) || (allG && Math.hypot(bw, bd) < 0.4)) SMALL[k] = 1; });
      Object.keys(comp).forEach(function (k) { var ids = comp[k];
        var WHY = function (w) { (BC.__slvwhy = BC.__slvwhy || []).push([w, +L0[ids[0]].cx.toFixed(2), +L0[ids[0]].cz.toFixed(2), +L0[ids[0]].y0.toFixed(2)]); };   // (what was kept, and why: for the checks)
        if (ids.some(function (i) { return !L0[i].geo; })) { var A9 = 0; ids.forEach(function (i) { A9 += 4 * L0[i].hw * L0[i].hd; }); if (A9 < 0.06) WHY('nogeo'); return; }   // (only what was built from boxes: columns and posts made otherwise stay)
        var A = 0, bb = [1e9, 1e9, -1e9, -1e9], th = 0, allW = true, allG = true, y0 = 1e9, y1 = -1e9;
        ids.forEach(function (i) { var c = L0[i], b2 = BBs[i]; A += 4 * c.hw * c.hd; bb = [Math.min(bb[0], b2[0]), Math.min(bb[1], b2[1]), Math.max(bb[2], b2[2]), Math.max(bb[3], b2[3])]; th = Math.max(th, 2 * Math.min(c.hw, c.hd)); y0 = Math.min(y0, c.y0); y1 = Math.max(y1, c.y1); if (c.kind === 2) allW = false; else allG = false; });
        if (y1 - y0 < 1.2) { if (A < 0.04) WHY('low'); return; }   // (only what stands a storey high: sills, heads and rails are not slivers)
        var bw = bb[2] - bb[0], bd = bb[3] - bb[1], post = ids.length <= 2 && th >= 0.11 && Math.max(bw, bd) < 0.6 && Math.abs(bw - bd) < 0.15;
        if (!((A < 0.04 && !post) || (allW && th < 0.07 && Math.max(bw, bd) < 1.0) || (allG && Math.hypot(bw, bd) < 0.4))) return;
        // (it closes a gap - with a piece that is no scrap within 0.6 m, a body's width, beyond both its ends - and so stays)
        //  (both ways - along x and along z - with a quarter-metre to either side, for the turned wing's lines)
        var eXA = [bb[0] - 0.6, bb[1] - 0.25, bb[0], bb[3] + 0.25], eXB = [bb[2], bb[1] - 0.25, bb[2] + 0.6, bb[3] + 0.25], eZA = [bb[0] - 0.25, bb[1] - 0.6, bb[2] + 0.25, bb[1]], eZB = [bb[0] - 0.25, bb[3], bb[2] + 0.25, bb[3] + 0.6];
        var hXA = false, hXB = false, hZA = false, hZB = false, near6 = false, me0 = L0[ids[0]];
        for (var gx = Math.floor((bb[0] - 0.7) / CS); gx <= Math.floor((bb[2] + 0.7) / CS); gx++) for (var gz = Math.floor((bb[1] - 0.7) / CS); gz <= Math.floor((bb[3] + 0.7) / CS); gz++)
          (GRD[gx + ',' + gz] || []).forEach(function (j) { if (find(j) === find(ids[0]) || !vov(L0[j], me0) || SMALL[find(j)]) return; var bj = BBs[j];
            if (gapB(bj, eXA) <= 0) hXA = true; if (gapB(bj, eXB) <= 0) hXB = true; if (gapB(bj, eZA) <= 0) hZA = true; if (gapB(bj, eZB) <= 0) hZB = true; if (gapB(bj, bb) < 0.6) near6 = true; });
        if ((hXA && hXB) || (hZA && hZB)) { WHY('bridge'); return; }
        var cx = (bb[0] + bb[2]) / 2, cz = (bb[1] + bb[3]) / 2;
        if (DOORS0.some(function (d) { if (d.y < y0 - 0.5 || d.y > y1) return false; var dx = cx - d.x, dz = cz - d.z, t = dx * d.ux + dz * d.uz, o = -dx * d.uz + dz * d.ux; return Math.abs(o) < 0.25 && Math.abs(t) < d.len / 2 + 0.35; })) { WHY('jamb'); return; }
        if (KEEPSL.some(function (q) { return Math.hypot(q[0] - cx, q[1] - cz) < 0.3 && q[2] > y0 - 0.5 && q[2] < y1; })) { WHY('keep'); return; }
        kill.push(ids); });
      kill.forEach(function (ids) { ids.forEach(function (i) { var c = L0[i];
          c.geo.forEach(function (g) { var bld = g[0], P2 = bld.p.a || bld.p; for (var v = g[1]; v < g[2]; v++) { P2[v * 3] = P2[g[1] * 3]; P2[v * 3 + 1] = P2[g[1] * 3 + 1]; P2[v * 3 + 2] = P2[g[1] * 3 + 2]; } });
          c.dead = true; }); gone++; (BC.__slv2 = BC.__slv2 || []).push([+L0[ids[0]].cx.toFixed(2), +L0[ids[0]].cz.toFixed(2), +L0[ids[0]].y0.toFixed(2)]); });
      if (gone) { var keep = cols.list.filter(function (c) { return !c.dead; }); cols.list.length = 0; keep.forEach(function (c) { cols.list.push(c); }); if (cols.rebuild) cols.rebuild(); }
      info.slivers = gone;
    })();
    // ---- (v268) no sudden drops: wherever a floor, a landing or a step's open edge stands more than 0.55 m over what lies beside it
    //      and nothing guards it - a wall, glazing, a rail, a door - a glass balustrade with a steel handrail goes along that edge, a
    //      metre high, as building regulations would have it. (Not across a doorway, nor a lift's mouth; only round the school itself) ----
    (function () { var t0 = (window.performance || Date).now(), nSeg = 0, GL = COL.glass, RL = COL.rail;
      var DRS = []; S.parts.forEach(function (p) { var a = p.ang || 0, ca = Math.cos(a), sa = Math.sin(a);
        p.levels.forEach(function (Lv) { (Lv.doors || []).forEach(function (d) { var cx = (d[0] + d[2]) / 2, cz = (d[1] + d[3]) / 2; DRS.push([cx * ca + cz * sa, -cx * sa + cz * ca, Lv.y + (typeof d[4] === 'number' ? d[4] : 0), Math.max(d[2] - d[0], d[3] - d[1])]); }); }); });
      function inside(c, x, z, m) { var l = cols.local(c, x, z); return Math.abs(l[0]) <= c.hw + m && Math.abs(l[1]) <= c.hd + m; }
      function support(x, z, h) { var L = cols.near(x, z), best = -1e9; for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.dead || (c.kind !== 3 && c.kind !== 5 && c.kind !== 4) || c.y1 > h + 0.42 || c.y1 <= best) continue; if (inside(c, x, z, 0)) best = c.y1; }
        var g = groundAt(x, z); return g <= h + 0.42 && g > best ? g : best; }
      function guarded(x0, z0, x1, z1, h) { for (var u = 0.1; u <= 1.001; u += 0.3) { var x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u, L = cols.near(x, z);
          for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.dead || c.kind === 3 || c.kind === 4 || c.kind === 5) continue; if (c.y0 > h + 1.0 || c.y1 < h + 0.55) continue; if (inside(c, x, z, 0.02)) return true; } } return false; }
      function inQuad(q, x, z) { var sg = 0; for (var i = 0; i < 4; i++) { var a = q[i], b = q[(i + 1) % 4], cr = (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]); if (Math.abs(cr) < 1e-9) continue; if (!sg) sg = cr > 0 ? 1 : -1; else if ((cr > 0 ? 1 : -1) !== sg) return false; } return true; }
      function exempt(x, z, h) { if (DRS.some(function (d) { return Math.abs(d[2] - h) < 1.3 && Math.hypot(d[0] - x, d[1] - z) < d[3] / 2 + 0.9; })) return true;
        if (OPENST.some(function (o) { return h > o.y0 - 0.05 && h < o.y1 && (Math.hypot(x - o.c[0], z - o.c[1]) < o.r || o.legs.some(function (q) { return inQuad(q, x, z); })); })) return true;   // (v324: inside an open stair's own balustrade)
        return LIFTS.some(function (l) { return x > l.x0 - 0.6 && x < l.x1 + 0.6 && z > l.z0 - 0.6 && z < l.z1 + 0.6; }); }
      var LIST = cols.list.filter(function (c) { return !c.dead && !c.game && (c.kind === 3 || c.kind === 5) && c.cx > -100 && c.cx < 80 && c.cz > -170 && c.cz < 12 && c.hw > 0.04 && c.hd > 0.04; }), ADD = [];
      LIST.forEach(function (c) { var h = c.y1;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (sd) {   // (each side, in the piece's own frame: its outward normal sd, along it the other axis)
          var along = sd[0] ? c.hd : c.hw, off = sd[0] ? c.hw : c.hd, n = Math.max(1, Math.round(along * 2 / 0.4)), flags = [];
          for (var k = 0; k < n; k++) { var t = -along + (k + 0.5) * 2 * along / n, lx = sd[0] ? sd[0] * off : t, lz = sd[0] ? t : sd[1] * off;
            var ex = c.cx + lx * c.ca + lz * c.sa, ez = c.cz - lx * c.sa + lz * c.ca, nx = sd[0] * c.ca + sd[1] * c.sa, nz = -sd[0] * c.sa + sd[1] * c.ca;
            var ox = ex + nx * 0.3, oz = ez + nz * 0.3, sup = support(ox, oz, h);
            flags.push(h - sup > 0.55 && !guarded(ex - nx * 0.05, ez - nz * 0.05, ox, oz, h) && !exempt(ex, ez, h) && support(ex - nx * 0.15, ez - nz * 0.15, h) > h - 0.05 ? [t, ex, ez, nx, nz] : null); }
          for (var a = 0; a < n; a++) { if (!flags[a]) continue; var b = a; while (b + 1 < n && flags[b + 1]) b++;
            var tA = Math.max(-along, flags[a][0] - along / n), tB = Math.min(along, flags[b][0] + along / n);
            ADD.push([c, sd, off, tA, tB, h]); a = b; } }); });
      ADD.forEach(function (q) { var c = q[0], sd = q[1], off = q[2] - 0.03, h = q[5];
        function W2(t) { var lx = sd[0] ? sd[0] * off : t, lz = sd[0] ? t : sd[1] * off; return [c.cx + lx * c.ca + lz * c.sa, c.cz - lx * c.sa + lz * c.ca]; }
        var A = W2(q[3]), Bq = W2(q[4]), L = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]); if (L < 0.15) return;
        var nx2 = sd[0] * c.ca + sd[1] * c.sa, nz2 = -sd[0] * c.sa + sd[1] * c.ca, mid = W2((q[3] + q[4]) / 2); if (guarded(mid[0] - nx2 * 0.05, mid[1] - nz2 * 0.05, mid[0] + nx2 * 0.3, mid[1] + nz2 * 0.3, h)) return;   // (one along it already)
        var a2 = Math.atan2(-(Bq[1] - A[1]), Bq[0] - A[0]), mx = (A[0] + Bq[0]) / 2, mz = (A[1] + Bq[1]) / 2;
        B.add(P.box(), M4.trs(mx, h + 0.5, mz, a2, L, 0.96, 0.02), GL, MT.glass); B.add(P.box(), M4.trs(mx, h + 0.99, mz, a2, L + 0.02, 0.05, 0.05), RL, MT.metal);
        [A, Bq].forEach(function (e) { B.add(P.box(), M4.trs(e[0], h + 0.5, e[1], a2, 0.04, 1.0, 0.04), RL, MT.metal); });
        cols.add(mx, mz, L / 2, 0.03, a2, h, h + 1.02, 2); nSeg++; (BC.__guards = BC.__guards || []).push([+mx.toFixed(2), +h.toFixed(2), +mz.toFixed(2), +L.toFixed(2)]); });
      info.guards = nSeg; if (window.console) console.log('[guards] ' + nSeg + ' edges guarded in ' + Math.round((window.performance || Date).now() - t0) + ' ms');
    })();
    var DB = new BC.Builder().splitDetail();   // (the grounds' dressing - cars, buses, benches, bins, lamps, markings: a mesh of its own, drawn within 260 m)
    if (BC.dressing) BC.dressing({ FOREST: FOREST, S: S, info: info, B: DB, G: G, cols: cols, P: P, M4: M4, MT: MT, hex: hex, groundAt: groundAt, clsAt: clsAt, inFoot: inFoot, PRIMS: PRIMS, meshH: function (x, z) { return meshH(x, z); } });   // (meshH: the drawn ground, so paint lies flush on the tarmac laid over it)   // (js/dressing.js: the renders' cars, letters, benches, rooflights)
    info.lifts = LIFTS;
    if (BC.fitout) BC.fitout({ S: S, info: info, FB: FB, G: G, cols: cols, PRIMS: PRIMS, hex: hex, MT: MT, P: P, R: R });   // (js/fitout.js)
    if (BC.dressRooms) try { BC.dressRooms({ S: S, cols: cols }); } catch (e) { if (window.console) console.warn('dress', e); }   // (v418: js/dress.js - the rooms' own things on their benches and desks)
    if (BC.CLS && BC.CLS.upload) try { BC.CLS.upload(R); } catch (e) { if (window.console) console.error('classroom atlases', e); }   // (v330: the touch screens' slides and the displays' prints - js/classroom.js)
    if (BC.realMasks) try { BC.realMasks({ S: S, cols: cols, R: R }); } catch (e) { if (window.console) console.error('realism maps', e); }   // (v263: js/realism.js - the photo-real look's light and shade maps)
    BC.unfightAll([G], { dedupe: true }); [G, G.fine].forEach(function (q) { if (q) q._unf = false; }); BC.unfightAll([B, DB, FB, G]);   // (v257: faces laid flush on one another - a sign on a wall, a panel on a pier - parted, across all three; v325: the glass too, once its doubles are out - a pane flush with a door or a frame shimmered)
    info.mesh = R.uploadTiles(B, 32); info.props = R.uploadTiles(DB, 32, 220); info.glass = R.uploadTiles(G, 32);    // (drawn tile by tile: what is in view; the fittings only within 75 m)
    info.meshFine = R.uploadTiles(B.fine, 24, 110); info.propsFine = R.uploadTiles(DB.fine, 24, 80);    // (fine detail only near by)
    // ---------- the grounds ----------
    // under the buildings the ground drops out of sight (each storey has its own floor)
    var UNDER = {};
    S.parts.forEach(function (part) { var W = info.parts[part.id].W;
      part.levels.filter(function (L, li) { return li === 0 || L.y <= 0.1; }).forEach(function (L0) { L0.floor.concat(L0.walls).forEach(function (r) { for (var x = r[0]; x <= r[2] + 0.5; x += 0.7) for (var z = r[1]; z <= r[3] + 0.5; z += 0.7) { var p = W(Math.min(x, r[2]), Math.min(z, r[3])); UNDER[Math.floor(p[0]) + ',' + Math.floor(p[1])] = 1; } }); }); });
    // (and under every stairwell inside: the ground came up through the lower flights in places)
    (S.stairs || []).forEach(function (st) { if (st.ext || st.y0 > 0.1) return; var W = info.parts[st.part].W, r = st.r || st.cut; if (!r) return;
      for (var x = r[0] - 0.5; x <= r[2] + 0.5; x += 0.5) for (var z = r[1] - 0.5; z <= r[3] + 0.5; z += 0.5) { var p = W(x, z); UNDER[Math.floor(p[0]) + ',' + Math.floor(p[1])] = 1; } });
    // (where the ground outside stands above the lowest floor, as round the basements of Portora House and Steele Hall, it falls to
    // that floor at the walls, like the old houses' basement areas)
    var gx0 = -170, gz0 = -330, gw = 300, gh = 460, A = new Float32Array(gw * gh);
    // the lowest floor of every building, 0.25 m cells: the ground is kept below it there (and not drawn), and nowhere else
    var fw = 300 * 4, fh = 460 * 4, FA = new Uint8Array(fw * fh);
    S.parts.forEach(function (part) { var W = info.parts[part.id].W;
      part.levels.forEach(function (L0, li) { if (li > 0 && L0.y > 0.1) return; var code = L0.y < -1 ? 2 : 1;   // (every storey at or below Level 00: B1 = 2)
        L0.floor.forEach(function (r) { for (var x = r[0]; x < r[2]; x += 0.2) for (var z = r[1]; z < r[3]; z += 0.2) { var p = W(x + 0.1 < r[2] ? x + 0.1 : (x + r[2]) / 2, z + 0.1 < r[3] ? z + 0.1 : (z + r[3]) / 2), i = Math.floor((p[0] - gx0) * 4), j = Math.floor((p[1] - gz0) * 4); if (i >= 0 && j >= 0 && i < fw && j < fh && FA[j * fw + i] < code) FA[j * fw + i] = code; } }); }); });
    if (FFL) Object.keys(FFL.L).forEach(function (ky) { var Y = +ky; if (Y > 0.1) return; var A = FFL.L[ky], cs = FFL.cs, code = Y < -1 ? 2 : 1;   // (v416: the ground kept under the floor fills too)
      for (var k = 0; k < A.length; k += 5) { var x0 = FFL.x0 + A[k] * cs, z0 = FFL.z0 + A[k + 1] * cs, x1 = x0 + A[k + 2] * cs, z1 = z0 + A[k + 3] * cs;
        for (var fx = Math.floor((x0 - gx0) * 4); fx <= Math.floor((x1 - gx0) * 4 - 1e-6); fx++) for (var fz = Math.floor((z0 - gz0) * 4); fz <= Math.floor((z1 - gz0) * 4 - 1e-6); fz++) if (fx >= 0 && fz >= 0 && fx < fw && fz < fh && !FA[fz * fw + fx]) FA[fz * fw + fx] = code; } });
    AREAS.forEach(function (r) { for (var ax = r[0] + 0.125; ax < r[2]; ax += 0.25) for (var az = r[1] + 0.125; az < r[3]; az += 0.25) FA[Math.floor((az - gz0) * 4) * fw + Math.floor((ax - gx0) * 4)] = 1; });

    // (a lift shaft is open down to its lowest stop: no ground standing up inside it)
    LIFTS.forEach(function (l) { var code = l.stops[0] < -1 ? 2 : 1;
      for (var ax = l.x0 - 0.125; ax < l.x1 + 0.125; ax += 0.25) for (var az = l.z0 - 0.125; az < l.z1 + 0.125; az += 0.25) FA[Math.floor((az - gz0) * 4) * fw + Math.floor((ax - gx0) * 4)] = code; });
    // (nor inside a stair that goes down to Level B1: its flights are not floors, and the ground standing at Level 00 inside a core
    //  carried anyone climbing out of the basement straight up through the treads - Staircores 2 and 6)
    (S.stairs || []).forEach(function (st) { if (!st.r || st.ext || !info.parts[st.part]) return; var lo = Math.min(st.y0, st.base != null ? st.base : st.y0); if (lo > -1) return;
      var Wp = info.parts[st.part].W, r = st.r;
      for (var sx = r[0] - 0.3; sx < r[2] + 0.3; sx += 0.2) for (var sz = r[1] - 0.3; sz < r[3] + 0.3; sz += 0.2) { var p = Wp(sx, sz), i = Math.floor((p[0] - gx0) * 4), j = Math.floor((p[1] - gz0) * 4); if (i >= 0 && j >= 0 && i < fw && j < fh) FA[j * fw + i] = 2; } });
    if (COURTPAD) {   // the entrance court between the houses is built ground of its own (data/court.js): no survey ground in it
      var cp = COURTPAD[0], cx0 = Math.min.apply(null, cp.map(function (q) { return q[0]; })), cx1 = Math.max.apply(null, cp.map(function (q) { return q[0]; }));
      var cz0 = Math.min.apply(null, cp.map(function (q) { return q[1]; })), cz1 = Math.max.apply(null, cp.map(function (q) { return q[1]; }));
      for (var cx = cx0 + 0.125; cx < cx1; cx += 0.25) for (var cz = cz0 + 0.125; cz < cz1; cz += 0.25) if (polyDist(cx, cz, cp) < -0.35) { var ci = Math.floor((cx - gx0) * 4), cj = Math.floor((cz - gz0) * 4); FA[cj * fw + ci] = 1; }
      // (v482) and none in the last 0.6 m to Portora House's wall: the court's path runs right up to it, but the survey's ground had
      //  been left standing there - a bank of grass 30 cm above the paving all the way along the house)
      for (var sx = -37.375; sx < -35.5; sx += 0.25) for (var sz = -31.625; sz < -5.8; sz += 0.25) { var si = Math.floor((sx - gx0) * 4), sj = Math.floor((sz - gz0) * 4); if (si >= 0 && sj >= 0 && si < fw && sj < fh) FA[sj * fw + si] = 1; }
    }
    var FE = new Uint8Array(fw * fh);   // a cell's in only with its four neighbours in (floors drawn a little past their walls)
    for (var ej = 1; ej < fh - 1; ej++) for (var ei = 1; ei < fw - 1; ei++) { var ek = ej * fw + ei; if (FA[ek] && FA[ek - 1] && FA[ek + 1] && FA[ek - fw] && FA[ek + fw]) FE[ek] = FA[ek]; }
    FPM = { x0: gx0, z0: gz0, w: fw, h: fh, a: FE };
    info.furn = R.uploadTiles(FB, 24, 75, inStorey); info.furnFine = R.uploadTiles(FB.fine, 16, 35, inStorey);   // (v375: the furniture once the footprints are known - each piece sorted indoors by storey, or out in the open)
    // (the 1 m heights, after the footprints: the lower courtyard's ground runs on down under the buildings round it)
    for (var j = 0; j < gh; j++) for (var i = 0; i < gw; i++) A[j * gw + i] = terrain(gx0 + i, gz0 + j);
    HG = { x0: gx0, z0: gz0, w: gw, h: gh, a: A };
    var SURF = [[hex('#5a7f3c'), MT.grass], [hex('#577a3a'), MT.grass], [hex('#4a6634'), MT.grass], [hex('#4a4b4f'), MT.asphalt], [hex('#56585b'), MT.asphalt],
      [hex('#86888b'), MT.asphalt], [hex('#bdb2a0'), MT.paving], [hex('#3f8e3c'), MT.paint], [hex('#3a6e8e'), MT.paint], [hex('#6c6f72'), MT.asphalt], [hex('#bdb2a0'), MT.paving]];
    // per-vertex surface colours blended over the neighbouring 1 m cells of the site plan (soft edges, no stair-stepping); hard surfaces
    //  are drawn crisply over the grass, or as the roads' ribbons - never as blocky colour in the ground
    var VC = {}, VCM;
    // (v181) where the trees stand thick enough to be woodland: every planted tree's crown stamped on a 2 m grid; where two or more
    //  overlap (not under a lone tree on a lawn) the floor is leaf litter and the grass only sparse tufts
    var CAN = null;
    function canopyF(x, z) {
      if (!CAN) { CAN = { x0: -420, z0: -720, w: 470, h: 570, a: new Uint8Array(470 * 570) };
        GR.trees.filter(function (t) { return !inLane(t[0], t[1]) && !inRiverWoods(t[0], t[1]); }).concat(BC.LANE_TREES ? BC.LANE_TREES.trees.filter(function (t) { return !onLaneRoad(t[0], t[1]); }) : []).concat(BC.RIVER_TREES ? BC.RIVER_TREES.trees : []).forEach(function (t) {
          var r = (t[2] || 3) * 0.85, i0 = Math.floor((t[0] - r - CAN.x0) / 2), i1 = Math.floor((t[0] + r - CAN.x0) / 2), j0 = Math.floor((t[1] - r - CAN.z0) / 2), j1 = Math.floor((t[1] + r - CAN.z0) / 2);
          for (var j = Math.max(0, j0); j <= Math.min(CAN.h - 1, j1); j++) for (var i = Math.max(0, i0); i <= Math.min(CAN.w - 1, i1); i++) {
            var cx = CAN.x0 + i * 2 + 1, cz = CAN.z0 + j * 2 + 1; if ((cx - t[0]) * (cx - t[0]) + (cz - t[1]) * (cz - t[1]) <= r * r) { var k = j * CAN.w + i; if (CAN.a[k] < 255) CAN.a[k]++; } } }); }
      var i = Math.floor((x - CAN.x0) / 2), j = Math.floor((z - CAN.z0) / 2), sum = 0;
      for (var dj = -1; dj <= 1; dj++) for (var di = -1; di <= 1; di++) { var ii = i + di, jj = j + dj; if (ii >= 0 && jj >= 0 && ii < CAN.w && jj < CAN.h) sum += CAN.a[jj * CAN.w + ii]; }
      return Math.max(0, Math.min(1, (sum / 9 - 0.5) / 0.8)); }   // (continuous canopy - every cell round about under a crown - counts; a lone tree on a lawn does not)
    // (the woods: the traced riverside woods - where the aerial photograph shows a continuous canopy - or the planted trees thick enough)
    function woodF(x, z) { return Math.max(canopyF(x, z), x > 20 && z < 60 && z > -470 && inRiverWoods(x, z) ? 0.85 : 0); }   // (v215: not the open meadow by the castle, which the river woods' outline takes in - only where crowns meet there)
    function woodCol(c, x, z) { var w = woodF(x, z); if (!w) return c; w *= 0.62 + 0.18 * hash(x * 0.11, z * 0.13); return [c[0] * (1 - w) + 0.2 * w, c[1] * (1 - w) + 0.215 * w, c[2] * (1 - w) + 0.12 * w, c[3] || 0]; }
    function vcol(x, z) {
      if (!VCM) VCM = new Map(); var k = (x === (x | 0) && z === (z | 0) && x > -9000 && x < 9000 && z > -9000 && z < 9000) ? (x + 9000) * 20000 + z + 9000 : x + ',' + z, kv = VCM.get(k); if (kv) return kv;   // (v215: a number for a key, not a string built every corner)
      var r = 0, g = 0, b = 0, n = 0;
      for (var dz = -1.5; dz <= 1.5; dz += 1) for (var dx = -1.5; dx <= 1.5; dx += 1) { var cq = clsAt(x + dx, z + dz), c = (SURF[cq > 2 && cq !== 7 ? 0 : cq] || SURF[0])[0]; r += c[0]; g += c[1]; b += c[2]; n++; }
      var v = 0.95 + hash(x * 0.37, z * 0.37) * 0.08;
      var cf = woodF(x, z); if (cf > 0) { var wf = cf * (0.62 + 0.18 * hash(x * 0.11, z * 0.13)); r = r * (1 - wf) + 0.2 * n * wf; g = g * (1 - wf) + 0.215 * n * wf; b = b * (1 - wf) + 0.12 * n * wf; }   // (v181: under woodland - where the trees' crowns overlap - leaf litter and moss, not lawn)
      kv = [r / n * v, g / n * v, b / n * v]; VCM.set(k, kv); return kv;
    }
    // the ground meets every building and the entrance court flush: near a footprint it is drawn in 0.25 m pieces; a corner well
    // inside a footprint is kept below the floor (hidden under it), corners at or outside its edge keep the true ground level, and
    // pieces wholly inside are left out. No trench outside a wall, no hole beside it.
    function interior(x, z) { return inFoot(x + 0.05, z + 0.05) && inFoot(x - 0.05, z + 0.05) && inFoot(x + 0.05, z - 0.05) && inFoot(x - 0.05, z - 0.05); }
    // (v321) the open ground lit smoothly: each corner of a 2 m piece takes the slope of the ground round that point (from the heights
    //  2 m either side), not its own piece's - so a steep bank (the towpath's) is one smooth curve of light, not a patchwork of flat
    //  facets each lit its own way. Worked once per point and kept. (The small pieces by the buildings keep their own flat light.)
    var GNC = new Map();
    function gN(x, z, e, hf) { var k = (Math.round(x * 4) + 40000) * 131072 + Math.round(z * 4) + 60000, n = GNC.get(k); if (n) return n;
      n = BC.norm([(hf(x - e, z) - hf(x + e, z)) / (2 * e), 1, (hf(x, z - e) - hf(x, z + e)) / (2 * e)]); GNC.set(k, n); return n; }
    function quad(T, x, z, step, h00, h10, h01, h11, smooth) {
      var xb = x + step, zb = z + step, c = clsAt(x + step / 2, z + step / 2), sf = (c > 2 ? SURF[0] : SURF[c]) || SURF[0];   // (hard surfaces are drawn over it)
      if (Math.max(h00, h10, h01, h11) < LOUGH - 1.5) return;
      var qcx = x + step / 2, qcz = z + step / 2; if (qcx > -77.6 && qcx < -42.5 && qcz > -113.0 && qcz < -93.15) return;   // (v202: no ground inside the sports hall - it sits a storey down, on its own timber floor; a band of the natural ground at Level 00 showed inside it, seen through the dining room's windows)
      var nrm = BC.norm([(h00 - h10 + h01 - h11) / step, 2, (h00 - h01 + h10 - h11) / step]);
      var V = [[x, h00, z], [x, h01, zb], [xb, h11, zb], [x, h00, z], [xb, h11, zb], [xb, h10, z]];
      for (var q = 0; q < 6; q++) { var p = V[q], cc = vcol(Math.round(p[0]), Math.round(p[2])), nv = smooth ? gN(p[0], p[2], step, groundRaw) : nrm; T.v(p[0], p[1], p[2], nv[0], nv[1], nv[2], cc[0], cc[1], cc[2], 0, sf[1]); }   // (T.v counts each corner)
    }
    function tile(T, x0, z0, x1, z1, step) {
      for (var z = z0; z < z1; z += step) for (var x = x0; x < x1; x += step) {
        var near = false;
        for (var a = 0; a <= 4 && !near; a++) for (var b = 0; b <= 4 && !near; b++) if (inFoot(x + a * step / 4, z + b * step / 4)) near = true;
        if (!near && x > -63 && x < 18 && z > -163 && z < -82 && Math.abs(polyDist(x + step / 2, z + step / 2, CY_LOW)) < 2.5) near = true;   // (the lower courtyard's edge: in small pieces, a clean step)
        if (!near && x + step > PHB[0] && x < PHB[2] && z + step > PHB[1] && z < PHB[3]) near = true;   // (v453: and Portora House's east side, the area's walls' steps)
        if (!near) { quad(T, x, z, step, groundRaw(x, z), groundRaw(x + step, z), groundRaw(x, z + step), groundRaw(x + step, z + step), true); continue; }
        var n = Math.round(step / 0.25), s = step / n, H = [], I = [], all = true;
        for (var j = 0; j <= n; j++) for (var i = 0; i <= n; i++) { var vx = x + i * s, vz = z + j * s, inn = interior(vx, vz), h = groundRaw(vx, vz); I.push(inn); H.push(inn ? Math.min(h, footY(vx, vz)) : h); all = all && inn; }
        if (all) { var hm = Math.min.apply(null, H); quad(T, x, z, step, hm, hm, hm, hm); continue; }   // (wholly under floors: kept flat below the lowest of them - a 2 m quad from the sports hall's floor up to a Level 00 floor beside it stood up inside the hall as a grass bank)
        // (in 0.25 m pieces only where it matters: a block all one side of a wall, and flat or evenly sloping to within a centimetre,
        //  is drawn as one piece - the same surface in a sixteenth of the triangles)
        (function emitB(i0, j0, sz) {
          var c00 = j0 * (n + 1) + i0, c10 = c00 + sz, c01 = c00 + sz * (n + 1), c11 = c01 + sz, same = sz === 1;
          if (!same) { same = true; var st = I[c00];
            for (var jj = 0; jj <= sz && same; jj++) for (var ii = 0; ii <= sz && same; ii++) { var kk = (j0 + jj) * (n + 1) + i0 + ii, u = ii / sz, v = jj / sz;
              if (I[kk] !== st) same = false;
              else if (Math.abs(H[kk] - ((H[c00] * (1 - u) + H[c10] * u) * (1 - v) + (H[c01] * (1 - u) + H[c11] * u) * v)) > 0.01) same = false; } }
          if (same) { quad(T, x + i0 * s, z + j0 * s, sz * s, H[c00], H[c10], H[c01], H[c11]); return; }
          var hz = sz / 2; emitB(i0, j0, hz); emitB(i0 + hz, j0, hz); emitB(i0, j0 + hz, hz); emitB(i0 + hz, j0 + hz, hz);
        })(0, 0, n);
      }
    }
    var T = new BC.Builder();
    tile(T, -176, -464, 168, 248, 2);                                          // the grounds, finely (the landscape drawing's whole extent)
    // ---- crisp hard surfaces over the grass, from the landscape proposals at 0.5 m: roads and car parks with kerbs, footpaths,
    //      paving, courts and the pitch, planting beds; their edges traced smoothly (marching squares) ----
    // the ground's own height as drawn (its 2 m triangles, or the 0.25 m pieces by a building), so a surface laid on it never dips under
    var NEARC = NEARC || {};
    var NEARM;   // (filled lazily: the grounds' dressing asks for meshH before this point is reached)
    function nearTile(tx, tz) { if (!NEARM) NEARM = new Map(); var k = (tx + 9000) * 20000 + tz + 9000, kv = NEARM.get(k); if (kv !== undefined) return kv; var nr = false;
      for (var a = 0; a <= 4 && !nr; a++) for (var b = 0; b <= 4 && !nr; b++) if (inFoot(tx + a * 0.5, tz + b * 0.5)) nr = true;
      if (!nr && tx > -63 && tx < 18 && tz > -163 && tz < -82 && Math.abs(polyDist(tx + 1, tz + 1, CY_LOW)) < 2.5) nr = true;   // (as tile() draws them)
      NEARM.set(k, nr); return nr; }
    function meshH(x, z) {
      if (x > -61 && x < 16.5 && z > -161 && z < -84 && polyDist(x, z, CY_LOW) <= 0.36) return CY_LO;   // (the lower courtyard's paving dead level to its edge, under its retaining walls)
      var tx = -160 + Math.floor((x + 160) / 2) * 2, tz = -320 + Math.floor((z + 320) / 2) * 2;
      if (nearTile(tx, tz) || (x > PHB[0] && x < PHB[2] && z > PHB[1] && z < PHB[3])) return groundRaw(x, z);
      var fx = (x - tx) / 2, fz = (z - tz) / 2, h00 = groundRaw(tx, tz), h10 = groundRaw(tx + 2, tz), h01 = groundRaw(tx, tz + 2), h11 = groundRaw(tx + 2, tz + 2);
      return fz >= fx ? h00 + fz * (h01 - h00) + fx * (h11 - h01) : h00 + fx * (h10 - h00) + fz * (h11 - h10);
    }
    // (v390) the top of the paving and tarmac laid over the ground here (the GROUPS below: each a few centimetres up), or null where
    //  there is none - for what lies on it (js/footsteps.js: a splash where you tread)
    var SDY = { 3: 0.07, 9: 0.07, 4: 0.06, 7: 0.065, 8: 0.06, 5: 0.06, 6: 0.06, 2: 0.05 };
    BC.surfY = function (x, z) { var f = fineAt(x, z), d = SDY[f]; return d ? meshH(x, z) + d : null; };
    BC.meshH = function (x, z) { return meshH(x, z); };
    BC.fineAt = function (x, z) { return fineAt(x, z); };   // (v404: the drawn ground's own height here)
    if (FC) (function () {
      var R0 = FN.res, NW = FN.w, NH = FN.h;
      var GROUPS = [{ c: 3, c2: 9, col: hex('#45474b'), mat: MT.asphalt, kerb: true, dy: 0.07 }, { c: 4, col: hex('#a3a097'), mat: MT.paving, dy: 0.06 },
        { c: 7, col: hex('#8f8d88'), mat: MT.paving, dy: 0.065 }, { c: 8, col: hex('#cdb999'), mat: MT.paving, dy: 0.06 },
        { c: 5, col: hex('#3c4743'), mat: MT.paint, dy: 0.06 }, { c: 6, col: hex('#557d48'), mat: MT.paint, dy: 0.06 },
        { c: 2, col: hex('#4a3a2c'), mat: MT.sand, dy: 0.05 }];   // (planting beds: bark mulch, the shrubs on it below)
      var KC = hex('#cfccc5');
      // (v215: each class's extent on the raster, so each pass below walks only that part of it, not the whole million cells seven times)
      var BBX = {}; (function () { for (var jj = 0; jj < NH; jj++) for (var ii = 0; ii < NW; ii++) { var cv = FC[jj * NW + ii], bb = BBX[cv];
        if (!bb) BBX[cv] = [ii, jj, ii, jj]; else { if (ii < bb[0]) bb[0] = ii; if (ii > bb[2]) bb[2] = ii; if (jj < bb[1]) bb[1] = jj; if (jj > bb[3]) bb[3] = jj; } } })();
      GROUPS.forEach(function (g) {
        var BB = BBX[g.c]; if (!BB) return; if (g.c2 && BBX[g.c2]) { var B2 = BBX[g.c2]; BB = [Math.min(BB[0], B2[0]), Math.min(BB[1], B2[1]), Math.max(BB[2], B2[2]), Math.max(BB[3], B2[3])]; }
        var I0 = Math.max(0, BB[0] - 3), I1 = Math.min(NW, BB[2] + 4), J0 = Math.max(0, BB[1] - 3), J1 = Math.min(NH, BB[3] + 4);
        var CV = new Float32Array((NW + 1) * (NH + 1)), i, j;
        for (j = J0; j <= J1; j++) for (i = I0; i <= I1; i++) { var s = 0, n = 0;   // each corner: the share of the four cells round it
          for (var a = -1; a <= 0; a++) for (var b = -1; b <= 0; b++) { var ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= NW || jj >= NH) continue; var fq = FC[jj * NW + ii]; s += fq === g.c || (g.c2 && fq === g.c2) ? 1 : 0; n++; }
          CV[j * (NW + 1) + i] = n ? s / n : 0; }
        // (smoothed once more, 1-2-1 each way, before the edge is traced at the half-way level: a curve's edge comes out as a curve, not
        //  the 0.5 m raster's steps and 45-degree notches; strips a metre wide and more keep their width)
        var CV2 = new Float32Array(CV.length);
        for (j = J0; j <= J1; j++) for (i = I0; i <= I1; i++) { var s2 = 0, w2 = 0;
          for (var b2 = -1; b2 <= 1; b2++) for (var a2 = -1; a2 <= 1; a2++) { var i2 = i + a2, j2 = j + b2; if (i2 < 0 || j2 < 0 || i2 > NW || j2 > NH) continue; var wq = (a2 ? 1 : 2) * (b2 ? 1 : 2); s2 += CV[j2 * (NW + 1) + i2] * wq; w2 += wq; }
          CV2[j * (NW + 1) + i] = s2 / w2; }
        CV = CV2;
        function v3(x, z, up) { return [x, meshH(x, z) + g.dy + (up || 0), z]; }
        // (v202: the plan's paving stops at the sports hall's north wall, cut along it - it ran on at Level 00 into the hall, seen from
        //  the dining room's windows as a floor hanging over the court; the dining room's own floor by the glass is this paving)
        function tri(a, b, c, col, mat, nn) { var tcx = (a[0] + b[0] + c[0]) / 3; if (tcx < -77.9 || tcx > -42.2 || (a[2] >= -93.25 && b[2] >= -93.25 && c[2] >= -93.25)) return tri0(a, b, c, col, mat, nn);
          if (a[2] < -113.0 && b[2] < -113.0 && c[2] < -113.0) return tri0(a, b, c, col, mat, nn);
          var P = [a, b, c], O = [], ZC = -93.25; for (var i = 0; i < 3; i++) { var p = P[i], q = P[(i + 1) % 3], pin = p[2] >= ZC, qin = q[2] >= ZC; if (pin) O.push(p);
            if (pin !== qin) { var f = (ZC - p[2]) / (q[2] - p[2]); O.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, ZC]); } }
          for (var k = 1; k + 1 < O.length; k++) tri0(O[0], O[k], O[k + 1], col, mat, nn); }
        function tri0(a, b, c, col, mat, nn) { var n = nn;
          if (!n) { var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];   // (lit as the slope it lies on - flat-lit paving on the banks showed as loose shards)
            n = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx]; var ln = Math.hypot(n[0], n[1], n[2]) || 1; if (n[1] < 0) ln = -ln; n = [n[0] / ln, n[1] / ln, n[2] / ln]; if (!(n[1] > 0.2)) n = [0, 1, 0];
            if (a[0] > PHB[0] && a[0] < PHB[2] && a[2] > PHB[1] && a[2] < PHB[3]) { var na = sN(a), nb = sN(b), nc = sN(c);   // (v455: on Portora House's east side, where the tarmac rounds off down into the car park, lit smoothly across its curve - not in bands)
              T.v(a[0], a[1], a[2], na[0], na[1], na[2], col[0], col[1], col[2], 0, mat); T.v(b[0], b[1], b[2], nb[0], nb[1], nb[2], col[0], col[1], col[2], 0, mat); T.v(c[0], c[1], c[2], nc[0], nc[1], nc[2], col[0], col[1], col[2], 0, mat); return; } }
          T.v(a[0], a[1], a[2], n[0], n[1], n[2], col[0], col[1], col[2], 0, mat); T.v(b[0], b[1], b[2], n[0], n[1], n[2], col[0], col[1], col[2], 0, mat); T.v(c[0], c[1], c[2], n[0], n[1], n[2], col[0], col[1], col[2], 0, mat); }
        function sN(p) { var e = 0.5; return BC.norm([(meshH(p[0] - e, p[2]) - meshH(p[0] + e, p[2])) / (2 * e), 1, (meshH(p[0], p[2] - e) - meshH(p[0], p[2] + e)) / (2 * e)]); }
        // (a whole 2 m square of the ground's own grid covered all over: two triangles on the ground's own two, not thirty-two)
        var DONE = new Uint8Array(NW * NH), TS = Math.round(2 / R0);
        for (var tj = 0; tj + TS <= NH; tj += TS) for (var ti = 0; ti + TS <= NW; ti += TS) {
          if (tj + TS < J0 || tj > J1 || ti + TS < I0 || ti > I1) continue;
          var tx0 = FN.x0 + ti * R0, tz0 = FN.z0 + tj * R0, full = true;
          if (((tx0 + 160) % 2 + 2) % 2 || ((tz0 + 320) % 2 + 2) % 2) continue;
          for (var cj = 0; cj <= TS && full; cj++) for (var ci = 0; ci <= TS && full; ci++) if (CV[(tj + cj) * (NW + 1) + ti + ci] < 0.5) full = false;
          var nearT = nearTile(tx0, tz0) || (tx0 > -65 && tx0 < 19 && tz0 > -165 && tz0 < -81) || (tx0 + 2 > PHB[0] && tx0 < PHB[2] && tz0 + 2 > PHB[1] && tz0 < PHB[3]);   // (by a building, or by the lower courtyard's edge, or on Portora House's east side - its ground drawn finely, v454: checked)
          if (full && nearT) { var g00 = meshH(tx0, tz0), g10 = meshH(tx0 + 2, tz0), g01 = meshH(tx0, tz0 + 2), g11 = meshH(tx0 + 2, tz0 + 2);
            for (cj = 0; cj <= 4 && full; cj++) for (ci = 0; ci <= 4 && full; ci++) { var u2 = ci / 4, v2 = cj / 4;
              if (Math.abs(meshH(tx0 + ci * 0.5, tz0 + cj * 0.5) - ((g00 * (1 - u2) + g10 * u2) * (1 - v2) + (g01 * (1 - u2) + g11 * u2) * v2)) > 0.01) full = false; }
            if (full) nearT = false; }
          if (full && !nearT) { var QA = v3(tx0, tz0), QB = v3(tx0 + 2, tz0), QC = v3(tx0 + 2, tz0 + 2), QD = v3(tx0, tz0 + 2);
            tri(QA, QC, QB, g.col, g.mat); tri(QA, QD, QC, g.col, g.mat);
            for (cj = 0; cj < TS; cj++) for (ci = 0; ci < TS; ci++) DONE[(tj + cj) * NW + ti + ci] = 1; continue; }
          // (or each 1 m quarter covered all over: two triangles, split on the ground's own diagonal - by a building, only where the
          //  ground there is flat or evenly sloping to within a centimetre)
          var HS = TS / 2;
          for (var qj = 0; qj < 2; qj++) for (var qi = 0; qi < 2; qi++) { var bi0 = ti + qi * HS, bj0 = tj + qj * HS, bx0 = tx0 + qi, bz0 = tz0 + qj, ok = true;
            for (cj = 0; cj <= HS && ok; cj++) for (ci = 0; ci <= HS && ok; ci++) if (CV[(bj0 + cj) * (NW + 1) + bi0 + ci] < 0.5) ok = false;
            if (!ok) continue;
            var h00 = meshH(bx0, bz0), h10 = meshH(bx0 + 1, bz0), h01 = meshH(bx0, bz0 + 1), h11 = meshH(bx0 + 1, bz0 + 1);
            if (nearT) for (cj = 0; cj <= 2 && ok; cj++) for (ci = 0; ci <= 2 && ok; ci++) { var uu = ci / 2, vv = cj / 2;
              if (Math.abs(meshH(bx0 + uu, bz0 + vv) - ((h00 * (1 - uu) + h10 * uu) * (1 - vv) + (h01 * (1 - uu) + h11 * uu) * vv)) > 0.01) ok = false; }
            if (!ok) continue;
            var QA1 = v3(bx0, bz0), QB1 = v3(bx0 + 1, bz0), QC1 = v3(bx0 + 1, bz0 + 1), QD1 = v3(bx0, bz0 + 1);
            tri(QA1, QC1, QB1, g.col, g.mat); tri(QA1, QD1, QC1, g.col, g.mat);
            for (cj = 0; cj < HS; cj++) for (ci = 0; ci < HS; ci++) DONE[(bj0 + cj) * NW + bi0 + ci] = 1; }
        }
        for (j = J0; j < Math.min(NH, J1); j++) for (i = I0; i < Math.min(NW, I1); i++) {
          if (DONE[j * NW + i]) continue;
          var x = FN.x0 + i * R0, z = FN.z0 + j * R0, f = [CV[j * (NW + 1) + i], CV[j * (NW + 1) + i + 1], CV[(j + 1) * (NW + 1) + i + 1], CV[(j + 1) * (NW + 1) + i]];
          if (f[0] < 0.5 && f[1] < 0.5 && f[2] < 0.5 && f[3] < 0.5) continue;
          if (inFoot(x + 0.25, z + 0.25) && polyDist(x + 0.25, z + 0.25, CY_LOW) > -0.1) continue;   // (under a building or the entrance court - but the lower courtyard runs on, paved, under the wings)
          var C = [[x, z], [x + R0, z], [x + R0, z + R0], [x, z + R0]], poly = [], cut = [];
          for (var k = 0; k < 4; k++) {
            var k2 = (k + 1) % 4, A = f[k] >= 0.5, Bq = f[k2] >= 0.5;
            if (A) poly.push(C[k]);
            if (A !== Bq) { var t = (0.5 - f[k]) / (f[k2] - f[k]), pnt = [C[k][0] + (C[k2][0] - C[k][0]) * t, C[k][1] + (C[k2][1] - C[k][1]) * t]; poly.push(pnt); cut.push(pnt); }
          }
          var P0 = v3(poly[0][0], poly[0][1]);
          for (k = 1; k < poly.length - 1; k++) tri(P0, v3(poly[k + 1][0], poly[k + 1][1]), v3(poly[k][0], poly[k][1]), g.col, g.mat);
          if (cut.length === 2 && (g.kerb || g.side)) {
            var p1 = cut[0], p2 = cut[1], dx = p2[0] - p1[0], dz = p2[1] - p1[1], L = Math.hypot(dx, dz) || 1;
            if (g.kerb) { var ox = -dz / L * 0.08, oz = dx / L * 0.08, KA = v3(p1[0] + ox, p1[1] + oz, 0.07), KB = v3(p2[0] + ox, p2[1] + oz, 0.07), KC2 = v3(p2[0] - ox, p2[1] - oz, 0.07), KD = v3(p1[0] - ox, p1[1] - oz, 0.07);
              tri(KA, KC2, KB, KC, MT.concrete); tri(KA, KD, KC2, KC, MT.concrete); }
            else { var nn = BC.norm([dz, 0.3, -dx]), T1 = v3(p1[0], p1[1]), T2 = v3(p2[0], p2[1]), B1 = [p1[0], T1[1] - g.dy - 0.1, p1[1]], B2 = [p2[0], T2[1] - g.dy - 0.1, p2[1]];
              tri(T1, B1, B2, g.col, g.mat, nn); tri(T1, B2, T2, g.col, g.mat, nn); tri(T1, B2, B1, g.col, g.mat, [-nn[0], nn[1], -nn[2]]); tri(T1, T2, B2, g.col, g.mat, [-nn[0], nn[1], -nn[2]]); }
          }
        }
      });
    })();
    // shrubs in the planting beds, one every couple of square metres, a little jittered
    if (FC) (function () { var pts = [];
      for (var j = 0; j < FN.h; j += 3) for (var i = 0; i < FN.w; i += 3) {
        var c = FC[j * FN.w + i]; if (c !== 2) continue;
        var x = FN.x0 + (i + 0.5 + (hash(i, j) - 0.5) * 2) * FN.res, z = FN.z0 + (j + 0.5 + (hash(j, i) - 0.5) * 2) * FN.res;
        if (fineAt(x, z) !== 2 || inFoot(x, z)) continue;
        if (FPM) { var fi = Math.floor((x - FPM.x0) * 4), fj = Math.floor((z - FPM.z0) * 4); if (fi >= 0 && fj >= 0 && fi < FPM.w && fj < FPM.h && FA[fj * FPM.w + fi]) continue; }   // (nor in a room of the lower floors - a shrub stood in the B1 Grounds Maintenance room)
        pts.push([x, groundRaw(x, z), z, 0.8 + hash(i * 3, j * 7) * 0.6]);
      }
      FOREST.shrubs(pts.concat(RG_SHRUBS).concat(BC.FIELD_SHRUBS || []));   // (and the fields' hedgerows and the woods' undergrowth: js/fields.js)
    })();
    var Tf = new BC.Builder();                                                   // the hillside and fields round about, coarsely
    // (the country beyond the estate - its streets, houses and woods - is data/outskirts.js; its ground's colour data/land.jpg. The
    //  far ground is drawn in 8 m squares, or 2 m ones by a road, along a street of the town round about and at the water's edge -
    //  farH() is the height it is drawn at, for laying the streets on it)
    var OSK = BC.OUTSKIRTS, OSUB = {};
    if (OSK) OSK.roads.forEach(function (r) { var hw = (BC.OSK_HW || {})[r[0]] || 2.5, P = r[1], e = hw + 3;
      for (var i = 0; i + 1 < P.length; i++) { var a = P[i], b = P[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
        for (var t = 0; t <= n; t++) { var x = a[0] + (b[0] - a[0]) * t / n, z = a[1] + (b[1] - a[1]) * t / n;
          for (var gx = Math.floor((x - e + 420) / 8); gx <= Math.floor((x + e + 420) / 8); gx++) for (var gz = Math.floor((z - e + 720) / 8); gz <= Math.floor((z + e + 720) / 8); gz++) OSUB[(gx * 8 - 420) + ',' + (gz * 8 - 720)] = 1; } } });
    if (OSK) { var landIm = new Image(); landIm.onload = function () { R.setLand(landIm, OSK.land); }; landIm.src = 'data/land.jpg'; }
    // (v321) the strip of the school's ground along the towpath, outside the landscape drawing (east of x 168 and up towards the
    //  castle): grass like the rest of the grounds, coloured as they are, in 2 m pieces - not the aerial photograph of the
    //  countryside, which met the grass in a hard straight line beside the path
    var TOWS = {}; (function () { var TP = BC.GROUNDS2 && BC.GROUNDS2.towpath; if (!TP) return; var e = 44;
      for (var i = 0; i + 1 < TP.length; i++) { var a = TP[i], b = TP[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4));
        for (var t = 0; t <= n; t++) { var x = a[0] + (b[0] - a[0]) * t / n, z = a[1] + (b[1] - a[1]) * t / n;
          for (var gx = Math.floor((x - e + 420) / 8); gx <= Math.floor((x + e + 420) / 8); gx++) for (var gz = Math.floor((z - e + 720) / 8); gz <= Math.floor((z + e + 720) / 8); gz++) {
            var cx = gx * 8 - 420 + 4, cz = gz * 8 - 720 + 4; if (Math.hypot(cx - x, cz - z) < e) TOWS[(gx * 8 - 420) + ',' + (gz * 8 - 720)] = 1; } } } })();
    function TOWC(x2, z2) { return !!TOWS[x2 + ',' + z2]; }
    var FSUB = {};
    function farSub(x2, z2) { var k = x2 + ',' + z2; if (FSUB[k] !== undefined) return FSUB[k];
      var rq = roadNear(x2 + 4, z2 + 4), a00 = terrain(x2, z2), a10 = terrain(x2 + 8, z2), a01 = terrain(x2, z2 + 8), a11 = terrain(x2 + 8, z2 + 8);
      var lo = Math.min(a00, a10, a01, a11), hi = Math.max(a00, a10, a01, a11);
      return (FSUB[k] = !!((rq && rq[0] < rq[2].hw + 16) || OSUB[k] || (lo < LOUGH + 0.5 && hi > LOUGH - 1.5) || ESTF(x2 + 4, z2 + 4) || TOWS[k])); }
    function ESTF(x, z) { return x > -200 && x < 250 && z > -720 && z < -464; }   // (the castle's fields, north of the landscape drawing: in 2 m pieces, grass like the rest of the grounds)
    function farH(x, z) {
      var x2 = -420 + Math.floor((x + 420) / 8) * 8, z2 = -720 + Math.floor((z + 720) / 8) * 8, st = 8;
      if (farSub(x2, z2)) { x2 += Math.floor((x - x2) / 2) * 2; z2 += Math.floor((z - z2) / 2) * 2; st = 2; }
      var fx = (x - x2) / st, fz = (z - z2) / st, h00 = terrain(x2, z2), h10 = terrain(x2 + st, z2), h01 = terrain(x2, z2 + st), h11 = terrain(x2 + st, z2 + st);
      return fz >= fx ? h00 + fz * (h01 - h00) + fx * (h11 - h01) : h00 + fx * (h10 - h00) + fz * (h11 - h10);
    }
    // (v235: the 8 m pieces in the columns at x -180 and 164 ran 4 m on over the fine grounds (-176 .. 168), and the far country's
    //  40 m pieces 20 m on over these 8 m ones at x -420 and z 420: two grounds in one place, fighting in the depth buffer in long
    //  bands. The part over the finer ground is now sunk out of sight under it - kept, not left out, so no crack opens where the two
    //  meshes meet. PH8: a point on a quad's own two triangles (u across x, v across z, its diagonal from the first corner)
    function SK(x, z) { return x > -175.99 && x < 167.99 && z > -463.99 && z < 247.99 ? 1.0 : 0; }
    function SK2(x, z) { return x > -419.99 && x < 519.99 && z > -719.99 && z < 419.99 ? 1.5 : 0; }
    function PH8(h00, h10, h01, h11, u, v) { return v >= u ? h00 + v * (h01 - h00) + u * (h11 - h01) : h00 + u * (h10 - h00) + v * (h11 - h10); }
    for (var z2 = -720; z2 < 420; z2 += 8) for (var x2 = -420; x2 < 520; x2 += 8) {
      if (x2 >= -176 && x2 + 8 <= 168 && z2 >= -464 && z2 + 8 <= 248) continue;
      var c2 = clsAt(x2 + 4, z2 + 4), sf2 = (c2 > 2 && c2 !== 7 ? SURF[0] : SURF[c2]) || SURF[0], a00 = terrain(x2, z2), a10 = terrain(x2 + 8, z2), a01 = terrain(x2, z2 + 8), a11 = terrain(x2 + 8, z2 + 8);
      if (Math.max(a00, a10, a01, a11) < LOUGH - 1.5) continue;
      var TWC = TOWC(x2, z2); if (OSK && !ESTF(x2 + 4, z2 + 4) && !TWC) sf2 = [sf2[0], MT.land];
      if (farSub(x2, z2)) {   // (by a road or a street, or at the water: in 2 m pieces, so the graded verges, the streets and the shore lie true)
        for (var sz2 = 0; sz2 < 8; sz2 += 2) for (var sx2 = 0; sx2 < 8; sx2 += 2) { var X0 = x2 + sx2, Z0 = z2 + sz2, e00 = terrain(X0, Z0) - SK(X0, Z0), e10 = terrain(X0 + 2, Z0) - SK(X0 + 2, Z0), e01 = terrain(X0, Z0 + 2) - SK(X0, Z0 + 2), e11 = terrain(X0 + 2, Z0 + 2) - SK(X0 + 2, Z0 + 2);
          var n00 = gN(X0, Z0, 2, terrain), n01 = gN(X0, Z0 + 2, 2, terrain), n11 = gN(X0 + 2, Z0 + 2, 2, terrain), n10 = gN(X0 + 2, Z0, 2, terrain);   // (v321: lit smoothly too)
          if (sf2[1] === MT.land) Tf.add({ p: [[X0, e00, Z0], [X0, e01, Z0 + 2], [X0 + 2, e11, Z0 + 2], [X0, e00, Z0], [X0 + 2, e11, Z0 + 2], [X0 + 2, e10, Z0]], n: [n00, n01, n11, n00, n11, n10] }, M4.ident(), sf2[0], sf2[1]);
          else {   // (v215: the woodland floor's tint at each corner, blended across the piece - not a 2 m staircase of flat squares)
            var k00 = TWC ? vcol(X0, Z0) : woodCol(sf2[0], X0, Z0), k01 = TWC ? vcol(X0, Z0 + 2) : woodCol(sf2[0], X0, Z0 + 2), k11 = TWC ? vcol(X0 + 2, Z0 + 2) : woodCol(sf2[0], X0 + 2, Z0 + 2), k10 = TWC ? vcol(X0 + 2, Z0) : woodCol(sf2[0], X0 + 2, Z0);
            [[X0, e00, Z0, k00, n00], [X0, e01, Z0 + 2, k01, n01], [X0 + 2, e11, Z0 + 2, k11, n11], [X0, e00, Z0, k00, n00], [X0 + 2, e11, Z0 + 2, k11, n11], [X0 + 2, e10, Z0, k10, n10]].forEach(function (v) {
              Tf.p.push(v[0], v[1], v[2]); Tf.n.push(v[4][0], v[4][1], v[4][2]); Tf.c.push(v[3][0], v[3][1], v[3][2], v[3][3] || 0); Tf.m.push(sf2[1]); }); Tf.count += 6; } }
        continue; }
      var n2 = BC.norm([a00 - a10 + a01 - a11, 16, a00 - a01 + a10 - a11]);
      if (x2 < 168 && x2 + 8 > -176 && z2 < 248 && z2 + 8 > -464) {   // (a piece half over the fine grounds: in quarters on its own surface)
        var k2 = sf2[1] === MT.land ? sf2[0] : woodCol(sf2[0], x2 + 4, z2 + 4);
        for (var qz = 0; qz < 8; qz += 4) for (var qx = 0; qx < 8; qx += 4) { var QX = x2 + qx, QZ = z2 + qz;
          var q00 = PH8(a00, a10, a01, a11, qx / 8, qz / 8) - SK(QX, QZ), q10 = PH8(a00, a10, a01, a11, (qx + 4) / 8, qz / 8) - SK(QX + 4, QZ),
            q01 = PH8(a00, a10, a01, a11, qx / 8, (qz + 4) / 8) - SK(QX, QZ + 4), q11 = PH8(a00, a10, a01, a11, (qx + 4) / 8, (qz + 4) / 8) - SK(QX + 4, QZ + 4);
          Tf.add({ p: [[QX, q00, QZ], [QX, q01, QZ + 4], [QX + 4, q11, QZ + 4], [QX, q00, QZ], [QX + 4, q11, QZ + 4], [QX + 4, q10, QZ]], n: [n2, n2, n2, n2, n2, n2] }, M4.ident(), k2, sf2[1]); }
        continue; }
      var m00 = gN(x2, z2, 8, terrain), m01 = gN(x2, z2 + 8, 8, terrain), m11 = gN(x2 + 8, z2 + 8, 8, terrain), m10 = gN(x2 + 8, z2, 8, terrain);   // (v321: lit smoothly)
      Tf.add({ p: [[x2, a00, z2], [x2, a01, z2 + 8], [x2 + 8, a11, z2 + 8], [x2, a00, z2], [x2 + 8, a11, z2 + 8], [x2 + 8, a10, z2]], n: [m00, m01, m11, m00, m11, m10] }, M4.ident(), sf2[1] === MT.land ? sf2[0] : woodCol(sf2[0], x2 + 4, z2 + 4), sf2[1]);
    }
    // the roads themselves: asphalt on the graded ground, the Lough Shore Road with white edge lines and a dashed centre line and a
    //  footway on its school side behind a kerb; Castle Lane plain, narrower (OpenStreetMap traces)
    roadsInit();
    (ROADS || []).forEach(function (R) { var P = R.p, hw = R.hw, ASPH = hex(R.kind === 'path' ? '#8f7f66' : '#4b4c50'), LINE = hex('#e9e7e1'), FOOT = hex('#9d9a93'), KERB = hex('#b9b5ad');
      function nrm(i) { var a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; }
      function hOn(p, nv, o) { if (o >= -hw - 1e-6 && o <= hw + 1e-6) { var l = terrain(p[0] - nv[0] * hw, p[1] - nv[1] * hw), r = terrain(p[0] + nv[0] * hw, p[1] + nv[1] * hw); return l + (o + hw) / (2 * hw) * (r - l); }
        return terrain(p[0] + nv[0] * o, p[1] + nv[1] * o); }
      function strip(o0, o1, lift, col, mat, every) {   // a band from offset o0 to o1 across the road (metres from its centreline), all along it
        for (var i = 0; i < P.length - 1; i++) { if (every && !every(i)) continue; var na = nrm(i), nb = nrm(i + 1), a = P[i], b = P[i + 1];
          if (inFoot(a[0], a[1]) || inFoot(b[0], b[1])) continue;
          var A0 = [a[0] + na[0] * o0, a[1] + na[1] * o0], A1 = [a[0] + na[0] * o1, a[1] + na[1] * o1], B0 = [b[0] + nb[0] * o0, b[1] + nb[1] * o0], B1 = [b[0] + nb[0] * o1, b[1] + nb[1] * o1];
          // (v235: across the carriageway every band - the asphalt, its lines - lies on the one straight section from edge to edge, the
          //  asphalt's own: a line set on the ground's curve at its own few centimetres sank under the asphalt where the road crossed
          //  a hump, and the two flickered)
          var hA0 = hOn(a, na, o0) + lift, hA1 = hOn(a, na, o1) + lift, hB0 = hOn(b, nb, o0) + lift, hB1 = hOn(b, nb, o1) + lift;
          if (Math.max(hA0, hA1, hB0, hB1) < LOUGH) continue; var up = [0, 1, 0];
          Tf.add({ p: [[A0[0], hA0, A0[1]], [B0[0], hB0, B0[1]], [B1[0], hB1, B1[1]], [A0[0], hA0, A0[1]], [B1[0], hB1, B1[1]], [A1[0], hA1, A1[1]]], n: [up, up, up, up, up, up] }, M4.ident(), col, mat);
          Tf.add({ p: [[A0[0], hA0, A0[1]], [B1[0], hB1, B1[1]], [B0[0], hB0, B0[1]], [A0[0], hA0, A0[1]], [A1[0], hA1, A1[1]], [B1[0], hB1, B1[1]]], n: [up, up, up, up, up, up] }, M4.ident(), col, mat); } }
      strip(-hw, hw, R.kind === 'path' ? 0.07 : 0.1, ASPH, R.kind === 'path' ? MT.sand : MT.asphalt);
      if (R.kind === 'path') { strip(-hw - 0.08, -hw, 0.11, hex('#6b5440'), MT.wood); strip(hw, hw + 0.08, 0.11, hex('#6b5440'), MT.wood); }   // (timber edging boards)
      if (R.kind === 'lane') { strip(-hw - 0.5, -hw, 0.085, hex('#8c8a7c'), MT.sand); strip(hw, hw + 0.5, 0.085, hex('#8c8a7c'), MT.sand); }   // (worn gravel verges)
      if (R.kind === 'a46') {
        // (v237: no white lines - the edge and centre lines were laid badly on the bends and the joins, and are left off)
        strip(hw, hw + 0.15, 0.22, KERB, MT.concrete); strip(hw + 0.15, hw + 2.0, 0.2, FOOT, MT.paving); }
    });
    // (Castle Lane's houses: js/estate.js, where the aerial photograph puts them)
    // the edge of the map: invisible walls round the estate (the hillside and fields drawn in detail) - no walking off into the far country
    [[51, -721, 472, 1.5], [51, 421, 472, 1.5], [-421, -150, 1.5, 572], [521, -150, 1.5, 572]].forEach(function (e) { cols.add(e[0], e[1], e[2], e[3], 0, -80, 400, 1); });
    // the far country out to the horizon, coarsely (hills, fields, the lough where the map has it)
    for (var z3 = -3200; z3 < 3200; z3 += 40) for (var x3 = -3200; x3 < 3200; x3 += 40) {
      if (x3 >= -420 && x3 + 40 <= 520 && z3 >= -720 && z3 + 40 <= 420) continue;
      var b00 = terrain(x3, z3), b10 = terrain(x3 + 40, z3), b01 = terrain(x3, z3 + 40), b11 = terrain(x3 + 40, z3 + 40);
      if (Math.max(b00, b10, b01, b11) < LOUGH - 1.5) continue;
      var n3 = BC.norm([b00 - b10 + b01 - b11, 80, b00 - b01 + b10 - b11]);
      var fv = 0.5 + 0.3 * Math.sin(x3 * 0.0061 + Math.sin(z3 * 0.0043) * 2.1) * Math.cos(z3 * 0.0052 - x3 * 0.0017) + 0.2 * (hash(x3 * 0.05, z3 * 0.05) - 0.5);   // (fields fading gently into each other, not a chequerboard)
      var fcol = [SURF[0][0][0] + (SURF[2][0][0] - SURF[0][0][0]) * fv, SURF[0][0][1] + (SURF[2][0][1] - SURF[0][0][1]) * fv, SURF[0][0][2] + (SURF[2][0][2] - SURF[0][0][2]) * fv];
      if (x3 < 520 && x3 + 40 > -420 && z3 < 420 && z3 + 40 > -720) {   // (half over the 8 m ground: in quarters, that half sunk)
        for (var rz = 0; rz < 40; rz += 20) for (var rx = 0; rx < 40; rx += 20) { var RX = x3 + rx, RZ = z3 + rz;
          var r00 = PH8(b00, b10, b01, b11, rx / 40, rz / 40) - SK2(RX, RZ), r10 = PH8(b00, b10, b01, b11, (rx + 20) / 40, rz / 40) - SK2(RX + 20, RZ),
            r01 = PH8(b00, b10, b01, b11, rx / 40, (rz + 20) / 40) - SK2(RX, RZ + 20), r11 = PH8(b00, b10, b01, b11, (rx + 20) / 40, (rz + 20) / 40) - SK2(RX + 20, RZ + 20);
          Tf.add({ p: [[RX, r00, RZ], [RX, r01, RZ + 20], [RX + 20, r11, RZ + 20], [RX, r00, RZ], [RX + 20, r11, RZ + 20], [RX + 20, r10, RZ]], n: [n3, n3, n3, n3, n3, n3] }, M4.ident(), fcol, MT.grass); }
        continue; }
      Tf.add({ p: [[x3, b00, z3], [x3, b01, z3 + 40], [x3 + 40, b11, z3 + 40], [x3, b00, z3], [x3 + 40, b11, z3 + 40], [x3 + 40, b10, z3]], n: [n3, n3, n3, n3, n3, n3] }, M4.ident(), fcol, MT.grass);
    }
    // the lough
    Tf.add(P.box(), M4.trs(50, LOUGH - 0.05, -110, 0, 6400, 0.1, 6400), hex('#3d5f74'), MT.water);
    // trees from the site plan: broadleaf trees as the walkthrough shows them (js/trees.js)
    var LT = BC.LANE_TREES;   // (Castle Lane and the playing fields: the trees traced from the aerial photograph instead)
    var RT = BC.RIVER_TREES;   // (and the riverside woods along the towpath, traced from the aerial mosaic: data/river_trees.js)
    GR.trees.filter(function (t) { return !inLane(t[0], t[1]) && !inRiverWoods(t[0], t[1]); }).concat(LT ? LT.trees.filter(function (t) { return !onLaneRoad(t[0], t[1]); }) : []).concat(RT ? RT.trees : []).forEach(function (t, k) {
      var x = t[0], z = t[1], s = t[2] || 2, h = groundAt(x, z); if (h < LOUGH + 0.2) return;
      if (BC.BOAT_STEPS && polylineDist(x, z, BC.BOAT_STEPS.line) < BC.BOAT_STEPS.width / 2 + 0.6 + 0.08 * s) return;   // (v196: none on the boat club steps)
      if (BC.BOAT_COMPOUND && BC.BOAT_COMPOUND.inside(x, z)) return;   // (v202: none in the boat compound)
      if (t[3] === 'y' && (BC.ESTATE_CLEAR || []).some(function (P0) { return inPolyR(x, z, P0); })) return;
      if (t[3] === 'y') { var rdy = roadNear(x, z); if (rdy && rdy[0] < rdy[2].hw + 0.8) return; if (waterDist(x, z) < 0.5) return;   // (the understorey: a young tree)
        FOREST.add(x, h, z, 'young', s, 7000 + k); cols.add(x, z, 0.1 * s, 0.1 * s, 0, h - 1, h + 3, 6); return; }
      if (UNDER[Math.floor(x) + ',' + Math.floor(z)]) return;
      if (polyDist(x, z, SP_PAD) < 2) return;   // (not on the pitches and courts)
      var rd = roadNear(x, z); if (rd && rd[0] < rd[2].hw + 0.9 + 0.12 * s) return;   // (never in a road, a lane or the towpath - its trunk clear of the edge)
      var fc = fineAt(x, z); if (fc === 3 || fc === 4 || fc === 7 || fc === 8 || fc === 9) return;   // (nor on a car park, a drive or paving)
      var oc = clsAt(x, z); if (oc >= 3 && oc !== 7 && oc !== 8) return;   // (nor on the site plan's tarmac or paving, beyond the landscape drawing)
      if (inFoot(x, z)) return;
      if ((BC.ESTATE_CLEAR || []).some(function (P0) { return inPolyR(x, z, P0); })) return;   // (v422: nor where the estate has built - the rugby clubhouse and its lock-up)
      FOREST.add(x, h, z, 'mature', s / 2.5 * (0.9 + 0.2 * ((k * 0.618) % 1)), k);
      cols.add(x, z, 0.12 * s, 0.12 * s, 0, h - 1, h + 3, 6);
    });
    if (BC.buildOutskirts) info.outskirts = BC.buildOutskirts({ B: Tf, cols: cols, forest: FOREST, terrain: terrain, farH: farH, lough: LOUGH, clsAt: clsAt, onRoad: function (x, z) { var rd = roadNear(x, z); return !!(rd && rd[0] < rd[2].hw + 0.9); } });
    info.ground = R.uploadTiles(T, 32); info.far = R.uploadTiles(Tf, 128);
    // where blades of grass grow: the landscape drawing's lawns (short, mown) and meadows (long), never under a building - an 800 m
    //  square at 0.78 m, b = how thick, a = how tall
    //  (and beyond the landscape drawing, the estate's own grass: the pitches and the castle's lawns mown short, the fields between
    //   Castle Lane and the river long pasture - a square 1 km across at 0.78 m)
    var LREG = BC.LANE_TREES && BC.LANE_TREES.region, RREG = BC.RIVER_TREES && BC.RIVER_TREES.region, CSG = BC.ESTATE_SITES && BC.ESTATE_SITES.castle;
    var FCC = {};
    var FCM;
    function fieldCls(x, z) { if (!FCM) FCM = new Map(); var key = (Math.floor(x / 2) + 9000) * 20000 + Math.floor(z / 2) + 9000, kv = FCM.get(key); if (kv !== undefined) return kv; var xc = Math.floor(x / 2) * 2 + 1, zc = Math.floor(z / 2) * 2 + 1, v;
      if (waterDist(xc, zc) < 0.6) v = -1;
      else if (CSG && Math.hypot(xc - CSG.x, zc - CSG.z) < 48) v = 0;
      else if (inPolyR(xc, zc, RREG) || (inPolyR(xc, zc, LREG) && xc > laneX(zc))) v = 1;
      else v = 0;
      FCM.set(key, v); return v; }
    function laneX(z) { var L = (BC.SITE && BC.SITE.castleLane) || [], bx = -1e9, bd = 1e9; for (var i = 0; i < L.length - 1; i++) { var a = L[i], b = L[i + 1]; if ((a[1] - z) * (b[1] - z) <= 0 && a[1] !== b[1]) { var t = (z - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * t; } } return -1e9; }
    if (FC) (function () { var RES = 1280, X0 = -320, Z0 = -720, SZ = 1000, d = new Uint8Array(RES * RES * 4), q = SZ / RES;
      // (v215: the boat club's steps and compound measured against only within their own reach - not for each of 1.6 million cells)
      function bbx(P, m) { if (!P) return null; var b = [1e9, 1e9, -1e9, -1e9]; P.forEach(function (p) { b[0] = Math.min(b[0], p[0] - m); b[1] = Math.min(b[1], p[1] - m); b[2] = Math.max(b[2], p[0] + m); b[3] = Math.max(b[3], p[1] + m); }); return b; }
      var SBX = BC.BOAT_STEPS ? bbx(BC.BOAT_STEPS.line, BC.BOAT_STEPS.width / 2 + 1) : null, CBX = BC.BOAT_COMPOUND ? bbx(BC.BOAT_COMPOUND.poly, 8) : null;
      for (var j = 0; j < RES; j++) for (var i = 0; i < RES; i++) { var x = X0 + (i + 0.5) * q, z = Z0 + (j + 0.5) * q, c = fineAt(x, z);
        if (c === -1 && z < -300) c = fieldCls(x, z);
        if (c !== 0 && c !== 1) continue; if (inFoot(x, z)) continue; if (SBX && x > SBX[0] && x < SBX[2] && z > SBX[1] && z < SBX[3] && polylineDist(x, z, BC.BOAT_STEPS.line) < BC.BOAT_STEPS.width / 2 + 0.35) continue; if (CBX && x > CBX[0] && x < CBX[2] && z > CBX[1] && z < CBX[3] && BC.BOAT_COMPOUND.inside(x, z)) continue;   /* (v196: no grass through the steps) */ var rdg = roadNear(x, z); if (rdg && rdg[0] < rdg[2].hw + 0.25) continue; var k = (j * RES + i) * 4, wd = woodF(x, z) > 0.4; d[k + 2] = wd ? 70 : c === 0 ? 255 : 215; d[k + 3] = c === 0 ? 0 : wd ? 190 : 255; }   // (in the woods: sparse tufts)
      info.grassMask = { data: d, res: RES, box: [X0, Z0, SZ] }; })(); info.forest = FOREST;
    info.cols = cols; info.groundAt = groundAt; info.inGP = inGP;
    info.canopyF = canopyF; info.vcol = vcol; info.waterDist = waterDist; info.inFoot = inFoot; info.clsAt = clsAt; info.lough = LOUGH; info.fineAt = fineAt; info.roadNear = roadNear;   // (for the game: malware keeps to dry, open ground)
    return info;
  }
  // stacks of thin strips lying one against the next - the plans' curved walls, read off the drawings as raster rows
  //  (ax 0: strips thin in z, their x extents changing down z; ax 1: thin in x). Indices into R; skip[i]: leave that one out
  BC.wallStacks = function (R, skip) {
    var out = [];
    [0, 1].forEach(function (ax) {
      var Tl = R.map(function (r, i) { return [r, i]; }).filter(function (e) { var r = e[0], th = ax ? r[2] - r[0] : r[3] - r[1], ln = ax ? r[3] - r[1] : r[2] - r[0]; return !(skip && skip[e[1]]) && th <= 0.11 && ln > th; });
      Tl.sort(function (a, b) { return ax ? a[0][0] - b[0][0] : a[0][1] - b[0][1]; });
      var used = {};
      Tl.forEach(function (e, k) { if (used[e[1]]) return; var chain = [e], cur = e; used[e[1]] = 1;
        for (var m = k + 1; m < Tl.length; m++) { var q = Tl[m]; if (used[q[1]]) continue; var a = cur[0], b = q[0];
          var gap = ax ? b[0] - a[2] : b[1] - a[3]; if (gap > 0.02) { if (gap > 0.3) break; continue; } if (gap < -0.02) continue;
          var ov = ax ? Math.min(a[3], b[3]) - Math.max(a[1], b[1]) : Math.min(a[2], b[2]) - Math.max(a[0], b[0]); if (ov < 0.02) continue;
          if (Math.abs((a[4] || 0) - (b[4] || 0)) > 0 && (a[4] && b[4])) continue;
          chain.push(q); used[q[1]] = 1; cur = q; }
        var lo = chain.map(function (c) { return ax ? c[0][1] : c[0][0]; }), hi = chain.map(function (c) { return ax ? c[0][3] : c[0][2]; });
        var span = Math.max(Math.max.apply(null, lo) - Math.min.apply(null, lo), Math.max.apply(null, hi) - Math.min.apply(null, hi));
        var maxStep = 0; for (var i = 1; i < chain.length; i++) maxStep = Math.max(maxStep, Math.abs(lo[i] - lo[i - 1]), Math.abs(hi[i] - hi[i - 1]));
        if (chain.length >= 5 && span > 0.25 && maxStep < 0.6) out.push({ ax: ax, idx: chain.map(function (c) { return c[1]; }) });
        else chain.forEach(function (c) { delete used[c[1]]; }); });
    });
    return out;
  };
  BC.buildSchool = build;
})(window.BC = window.BC || {});
