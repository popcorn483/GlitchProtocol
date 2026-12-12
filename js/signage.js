/* The school's wayfinding signs (v234), built from the departments' areas worked out in js/wayfind.js:
   - a band in the department's colour along every corridor wall, its name set into it now and then;
   - big department graphics on the corridor walls - a panel in the colour with the pictogram and the name - where an area
     begins and every so often along it;
   - signs hung across the corridors (two-faced): the area you are in across the top, then each department and the stairs -
     ahead, left or right, as you would walk there (from the walking-distance fields, so the arrows follow the corridors);
   - a floor directory by each stair core: every level and its departments, YOU ARE HERE on yours;
   - each department room's door frame in its colour, and a flag sign over the door - room number and name - read from down
     the corridor. Room numbers: the department's code, the level (B, 0, 1) and a number - SC 0.04.
   Lettering and pictograms are drawn on a canvas and built as strips (runs of ink merged down the rows), so they stay crisp. */
(function (BC) {
  'use strict';
  var M4 = BC.M4, SANS = '"Segoe UI", "Helvetica Neue", Arial, "Liberation Sans", "DejaVu Sans", sans-serif';
  // ---- pictograms: drawn in white on a square canvas of side s ----
  function Ln(c, p, w) { c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }
  function Fl(c, p) { c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); }
  function Ci(c, x, y, r, w) { c.beginPath(); c.arc(x, y, r, 0, 6.2832); if (w) { c.lineWidth = w; c.stroke(); } else c.fill(); }
  function cut(c, f) { c.save(); c.globalCompositeOperation = 'destination-out'; f(); c.restore(); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }
  function S_(s, a) { return a.map(function (v) { return v * s; }); }
  var ICON = {
    maths: function (c, s) { var q = s / 4, w = s * 0.09; Ln(c, S_(1, [q * 0.45, q, q * 1.55, q]), w); Ln(c, [q, q * 0.45, q, q * 1.55], w); Ln(c, [q * 2.45, q, q * 3.55, q], w);
      Ln(c, [q * 0.58, q * 2.58, q * 1.42, q * 3.42], w); Ln(c, [q * 0.58, q * 3.42, q * 1.42, q * 2.58], w); Ln(c, [q * 2.45, q * 3, q * 3.55, q * 3], w); Ci(c, q * 3, q * 2.52, w * 0.62); Ci(c, q * 3, q * 3.48, w * 0.62); },
    book: function (c, s) { Fl(c, S_(s, [0.5, 0.3, 0.1, 0.18, 0.1, 0.78, 0.5, 0.88])); Fl(c, S_(s, [0.5, 0.3, 0.9, 0.18, 0.9, 0.78, 0.5, 0.88]));
      cut(c, function () { Ln(c, S_(s, [0.5, 0.28, 0.5, 0.9]), s * 0.04); [0.38, 0.5, 0.62].forEach(function (v) { Ln(c, S_(s, [0.19, v - 0.03, 0.41, v + 0.03]), s * 0.035); Ln(c, S_(s, [0.59, v + 0.03, 0.81, v - 0.03]), s * 0.035); }); }); },
    flask: function (c, s) { Fl(c, S_(s, [0.39, 0.08, 0.61, 0.08, 0.61, 0.38, 0.88, 0.88, 0.12, 0.88, 0.39, 0.38]));
      cut(c, function () { Fl(c, S_(s, [0.45, 0.13, 0.55, 0.13, 0.55, 0.4, 0.64, 0.55, 0.36, 0.55, 0.45, 0.4])); Ci(c, s * 0.42, s * 0.73, s * 0.055); Ci(c, s * 0.6, s * 0.67, s * 0.04); Ci(c, s * 0.55, s * 0.8, s * 0.035); }); },
    speech: function (c, s) { rr(c, s * 0.06, s * 0.1, s * 0.58, s * 0.4, s * 0.09); c.fill(); Fl(c, S_(s, [0.16, 0.46, 0.14, 0.64, 0.34, 0.48]));
      cut(c, function () { rr(c, s * 0.32, s * 0.36, s * 0.66, s * 0.48, s * 0.12); c.fill(); });
      c.lineWidth = s * 0.07; rr(c, s * 0.38, s * 0.42, s * 0.54, s * 0.36, s * 0.09); c.stroke(); Fl(c, S_(s, [0.78, 0.76, 0.86, 0.94, 0.64, 0.78])); },
    globe: function (c, s) { Ci(c, s / 2, s / 2, s * 0.39, s * 0.07); c.beginPath(); c.ellipse(s / 2, s / 2, s * 0.17, s * 0.39, 0, 0, 6.2832); c.lineWidth = s * 0.055; c.stroke();
      Ln(c, S_(s, [0.12, 0.5, 0.88, 0.5]), s * 0.055); Ln(c, S_(s, [0.2, 0.31, 0.8, 0.31]), s * 0.045); Ln(c, S_(s, [0.2, 0.69, 0.8, 0.69]), s * 0.045); },
    chart: function (c, s) { c.fillRect(s * 0.12, s * 0.6, s * 0.17, s * 0.28); c.fillRect(s * 0.41, s * 0.46, s * 0.17, s * 0.42); c.fillRect(s * 0.7, s * 0.3, s * 0.17, s * 0.58);
      Ln(c, S_(s, [0.12, 0.46, 0.38, 0.28, 0.56, 0.34, 0.82, 0.12]), s * 0.06); Fl(c, S_(s, [0.92, 0.04, 0.9, 0.24, 0.72, 0.1])); },
    laptop: function (c, s) { c.lineWidth = s * 0.07; c.strokeRect(s * 0.18, s * 0.17, s * 0.64, s * 0.46); Fl(c, S_(s, [0.05, 0.71, 0.95, 0.71, 0.86, 0.84, 0.14, 0.84]));
      Ln(c, S_(s, [0.39, 0.3, 0.31, 0.4, 0.39, 0.5]), s * 0.05); Ln(c, S_(s, [0.61, 0.3, 0.69, 0.4, 0.61, 0.5]), s * 0.05); Ln(c, S_(s, [0.54, 0.27, 0.46, 0.53]), s * 0.045); },
    gear: function (c, s) { c.save(); c.translate(s / 2, s / 2); for (var k = 0; k < 8; k++) { c.rotate(Math.PI / 4); c.fillRect(-s * 0.075, -s * 0.44, s * 0.15, s * 0.2); } c.restore();
      Ci(c, s / 2, s / 2, s * 0.31); cut(c, function () { Ci(c, s / 2, s / 2, s * 0.12); }); },
    palette: function (c, s) { c.beginPath(); c.ellipse(s * 0.5, s * 0.52, s * 0.42, s * 0.33, -0.35, 0, 6.2832); c.fill();
      cut(c, function () { Ci(c, s * 0.6, s * 0.68, s * 0.075); [[0.27, 0.46], [0.38, 0.3], [0.56, 0.27], [0.73, 0.38]].forEach(function (q) { Ci(c, s * q[0], s * q[1], s * 0.06); }); Fl(c, S_(s, [0.78, 0.6, 0.98, 0.62, 0.98, 0.8])); }); },
    note: function (c, s) { c.beginPath(); c.ellipse(s * 0.28, s * 0.76, s * 0.13, s * 0.1, -0.4, 0, 6.2832); c.fill(); c.beginPath(); c.ellipse(s * 0.72, s * 0.68, s * 0.13, s * 0.1, -0.4, 0, 6.2832); c.fill();
      Ln(c, S_(s, [0.38, 0.74, 0.38, 0.2]), s * 0.065); Ln(c, S_(s, [0.82, 0.66, 0.82, 0.12]), s * 0.065); Fl(c, S_(s, [0.35, 0.16, 0.85, 0.06, 0.85, 0.2, 0.35, 0.3])); },
    chef: function (c, s) { Ci(c, s * 0.3, s * 0.38, s * 0.17); Ci(c, s * 0.5, s * 0.28, s * 0.2); Ci(c, s * 0.7, s * 0.38, s * 0.17); c.fillRect(s * 0.27, s * 0.42, s * 0.46, s * 0.4);
      cut(c, function () { Ln(c, S_(s, [0.24, 0.66, 0.76, 0.66]), s * 0.045); }); },
    ball: function (c, s) { Ci(c, s / 2, s / 2, s * 0.4); cut(c, function () { Ln(c, S_(s, [0.5, 0.08, 0.5, 0.92]), s * 0.045); Ln(c, S_(s, [0.08, 0.5, 0.92, 0.5]), s * 0.045);
      c.lineWidth = s * 0.045; c.beginPath(); c.arc(s * 0.08, s * 0.5, s * 0.3, -1.2, 1.2); c.stroke(); c.beginPath(); c.arc(s * 0.92, s * 0.5, s * 0.3, Math.PI - 1.2, Math.PI + 1.2); c.stroke(); }); },
    heart: function (c, s) { c.beginPath(); c.moveTo(s * 0.5, s * 0.88); c.bezierCurveTo(s * 0.08, s * 0.6, s * 0.02, s * 0.3, s * 0.27, s * 0.18); c.bezierCurveTo(s * 0.4, s * 0.12, s * 0.48, s * 0.22, s * 0.5, s * 0.3);
      c.bezierCurveTo(s * 0.52, s * 0.22, s * 0.6, s * 0.12, s * 0.73, s * 0.18); c.bezierCurveTo(s * 0.98, s * 0.3, s * 0.92, s * 0.6, s * 0.5, s * 0.88); c.fill(); },
    cap: function (c, s) { Fl(c, S_(s, [0.5, 0.16, 0.96, 0.38, 0.5, 0.6, 0.04, 0.38])); Fl(c, S_(s, [0.24, 0.5, 0.76, 0.5, 0.76, 0.74, 0.5, 0.82, 0.24, 0.74])); Ln(c, S_(s, [0.86, 0.42, 0.86, 0.72]), s * 0.04); Ci(c, s * 0.86, s * 0.76, s * 0.05); },
    info: function (c, s) { Ci(c, s / 2, s / 2, s * 0.42); cut(c, function () { Ci(c, s * 0.5, s * 0.28, s * 0.07); c.fillRect(s * 0.43, s * 0.41, s * 0.14, s * 0.36); }); },
    cutlery: function (c, s) { Ln(c, S_(s, [0.32, 0.4, 0.32, 0.9]), s * 0.08); Ln(c, S_(s, [0.2, 0.1, 0.2, 0.36, 0.32, 0.46, 0.44, 0.36, 0.44, 0.1]), s * 0.06); Ln(c, S_(s, [0.32, 0.1, 0.32, 0.4]), s * 0.05);
      Fl(c, S_(s, [0.62, 0.1, 0.72, 0.12, 0.78, 0.5, 0.72, 0.54, 0.72, 0.9, 0.62, 0.9])); },
    stage: function (c, s) { c.fillRect(s * 0.06, s * 0.08, s * 0.88, s * 0.14); Fl(c, S_(s, [0.08, 0.22, 0.42, 0.22, 0.3, 0.55, 0.36, 0.9, 0.08, 0.9])); Fl(c, S_(s, [0.92, 0.22, 0.58, 0.22, 0.7, 0.55, 0.64, 0.9, 0.92, 0.9]));
      Fl(c, S_(s, [0.5, 0.4, 0.54, 0.5, 0.64, 0.5, 0.56, 0.56, 0.59, 0.66, 0.5, 0.6, 0.41, 0.66, 0.44, 0.56, 0.36, 0.5, 0.46, 0.5])); },
    books: function (c, s) { c.fillRect(s * 0.12, s * 0.2, s * 0.15, s * 0.64); c.fillRect(s * 0.31, s * 0.12, s * 0.15, s * 0.72); Fl(c, S_(s, [0.52, 0.26, 0.64, 0.22, 0.86, 0.8, 0.74, 0.84])); c.fillRect(s * 0.06, s * 0.86, s * 0.88, s * 0.07);
      cut(c, function () { c.fillRect(s * 0.12, s * 0.3, s * 0.15, s * 0.04); c.fillRect(s * 0.31, s * 0.24, s * 0.15, s * 0.04); }); },
    stairs: function (c, s) { Fl(c, S_(s, [0.08, 0.92, 0.08, 0.76, 0.3, 0.76, 0.3, 0.58, 0.52, 0.58, 0.52, 0.4, 0.74, 0.4, 0.74, 0.22, 0.92, 0.22, 0.92, 0.92])); },
    aR: function (c, s) { Fl(c, S_(s, [0.1, 0.38, 0.52, 0.38, 0.52, 0.14, 0.92, 0.5, 0.52, 0.86, 0.52, 0.62, 0.1, 0.62])); },
    aL: function (c, s) { Fl(c, S_(s, [0.9, 0.38, 0.48, 0.38, 0.48, 0.14, 0.08, 0.5, 0.48, 0.86, 0.48, 0.62, 0.9, 0.62])); },
    aU: function (c, s) { Fl(c, S_(s, [0.38, 0.9, 0.38, 0.48, 0.14, 0.48, 0.5, 0.08, 0.86, 0.48, 0.62, 0.48, 0.62, 0.9])); },
    pin: function (c, s) { c.beginPath(); c.arc(s * 0.5, s * 0.38, s * 0.28, Math.PI * 0.85, Math.PI * 0.15); c.lineTo(s * 0.5, s * 0.94); c.closePath(); c.fill(); cut(c, function () { Ci(c, s * 0.5, s * 0.38, s * 0.11); }); }
  };
  BC.ICONS = ICON;

  BC.wayfindSigns = function (ctx, ZG, stat, H) {
    var FB = ctx.FB, cols = ctx.cols, hex = ctx.hex, MT = ctx.MT, P = ctx.P, S = ctx.S, DOORS = ctx.doors || [], DEPTS = BC.DEPTS;
    var PM = MT.paint, GM = MT.gloss || MT.paint, WHITE = hex('#ffffff'), INK = hex('#1b2633'), NAVY = hex('#17222e');
    var LVY = [-4.15, 0, 4.15], DRESS = BC.DRESS || [], cellOf = ZG.cellOf, FAR = ZG.FAR;
    function lvOf(y) { for (var i = 0; i < ZG.lv.length; i++) if (Math.abs(ZG.lv[i].y - y) < 0.3) return ZG.lv[i]; return null; }
    // (v238) the underside of whatever is overhead - the floor slab above (3.9 m up) or, under a roof, the roof's own ceiling (4.15 m):
    //  a hanging sign's rods run right up to it
    function ceilAt(x, z, y, def) { var best = 1e9; cols.near(x, z).forEach(function (k) { if (k.dead || (k.kind !== 3 && k.kind !== 4) || k.y0 < y + 2.9 || k.y0 > y + 6) return; var l = cols.local(k, x, z); if (Math.abs(l[0]) <= k.hw + 0.02 && Math.abs(l[1]) <= k.hd + 0.02 && k.y0 < best) best = k.y0; }); return best < 1e8 ? best : def; }
    // ---- drawing ----
    function quad(B, p, ux, uz, w, h, y0, col, mat, nx, nz) {
      var a = [p[0] - ux * w / 2, p[1] - uz * w / 2], b = [p[0] + ux * w / 2, p[1] + uz * w / 2], n = [nx, 0, nz];
      var P1 = [a[0], y0, a[1]], P2 = [b[0], y0, b[1]], P3 = [b[0], y0 + h, b[1]], P4 = [a[0], y0 + h, a[1]];
      B.add((ux * nz - uz * nx) > 0 ? { p: [P1, P2, P3, P1, P3, P4], n: [n, n, n, n, n, n] } : { p: [P1, P3, P2, P1, P4, P3], n: [n, n, n, n, n, n] }, M4.ident(), col, mat); }
    function box(x, y, z, ry, sx, sy, sz, col, mat, full) { FB.add(full ? P.box() : ctx.PRIMS.topSides, M4.trs(x, y, z, ry, sx, sy, sz), col, mat || PM); }
    var CV = BC.textCanvas(), CX = CV.__cx;
    function ink(w, h, place) {   // the canvas's ink as rectangles: each row's runs, merged down the rows while they run the same
      var d = CX.getImageData(0, 0, w, h).data, open = new Map();
      for (var r = 0; r < h; r++) { var cur = new Map(), c = 0;
        while (c < w) { if (d[(r * w + c) * 4 + 3] < 110) { c++; continue; } var c0 = c; while (c < w && d[(r * w + c) * 4 + 3] >= 110) c++;
          var k = c0 * 8192 + c, o = open.get(k); if (o) { open.delete(k); o[3] = r; cur.set(k, o); } else cur.set(k, [c0, c, r, r]); }
        open.forEach(place); open = cur; }
      open.forEach(place); }
    // lettering: left / centre / right of p (on the face, facing n), baseline yb, cap height cap; shrinks to maxW. Returns its width.
    function text(B, s, p, n, yb, cap, col, o) {
      o = o || {}; var RES = o.res || 34, font = (o.wt || 'bold') + ' ' + RES + 'px ' + (o.fam || SANS); CX.font = font;
      var tw = Math.ceil(CX.measureText(s).width) + 4, m = cap / (RES * 0.72); if (o.maxW && tw * m > o.maxW) m = o.maxW / tw;
      if (o.measure) return tw * m;
      var desc = Math.ceil(RES * 0.3), th = RES + desc + 4, base = th - desc - 2; CV.width = tw; CV.height = th; CX.clearRect(0, 0, tw, th);
      CX.font = font; CX.fillStyle = '#fff'; CX.textBaseline = 'alphabetic'; CX.fillText(s, 2, base);
      var nx = n[0], nz = n[1], ux = nz, uz = -nx, W = tw * m, sh = o.align === 'l' ? W / 2 : o.align === 'r' ? -W / 2 : 0, dz = Math.max(0.004, o.dz || 0.005);
      ink(tw, th, function (q) { var u = sh + ((q[0] + q[1]) / 2 - tw / 2) * m; quad(B, [p[0] + ux * u + nx * dz, p[1] + uz * u + nz * dz], ux, uz, (q[1] - q[0]) * m, (q[3] - q[2] + 1) * m, yb + (base - q[3] - 1) * m, col, PM, nx, nz); });
      stat.labels++; return W; }
    function icon(B, kind, p, n, y0, size, col, o) {   // a pictogram, centred at p, its foot at y0
      var f = ICON[kind]; if (!f) return; var RES = (o && o.res) || 48; CV.width = RES; CV.height = RES; CX.clearRect(0, 0, RES, RES); CX.fillStyle = '#fff'; CX.strokeStyle = '#fff'; f(CX, RES);
      var m = size / RES, nx = n[0], nz = n[1], ux = nz, uz = -nx, dz = Math.max(0.004, (o && o.dz) || 0.005);
      ink(RES, RES, function (q) { var u = ((q[0] + q[1]) / 2 - RES / 2) * m; quad(B, [p[0] + ux * u + nx * dz, p[1] + uz * u + nz * dz], ux, uz, (q[1] - q[0]) * m, (q[3] - q[2] + 1) * m, y0 + (RES - q[3] - 1) * m, col, PM, nx, nz); }); }
    function along(p, n, u) { return [p[0] + n[1] * u, p[1] - n[0] * u]; }   // u metres along a face (to the right as you look at it)
    function out(p, n, d) { return [p[0] + n[0] * d, p[1] + n[1] * d]; }

    // ---------- the corridor walls: each plastered wall face onto a corridor, sampled every 25 cm for the area it looks onto ----------
    var faces = [];
    cols.list.forEach(function (c) {
      if (c.off || c.game || c.dead || c.kind !== 1) return;
      var al = c.hw >= c.hd, Lw = 2 * (al ? c.hw : c.hd), th = 2 * (al ? c.hd : c.hw); if (th > 0.45 || Lw < 0.4 || c.y1 - c.y0 < 2) return;
      var L = null; ZG.lv.forEach(function (q) { if (LVY.indexOf(q.y) >= 0 && Math.abs(c.y0 - q.y) < 0.06) L = q; }); if (!L || ZG.inPH(c.cx, c.cz)) return;
      var ux = al ? c.ca : c.sa, uz = al ? -c.sa : c.ca, nx = al ? c.sa : c.ca, nz = al ? c.ca : -c.sa;
      [-1, 1].forEach(function (s) { var n = [nx * s, nz * s], ns = Math.max(1, Math.round(Lw / 0.25)), st = Lw / ns, smp = [], any = false;
        for (var k = 0; k < ns; k++) { var t = -Lw / 2 + (k + 0.5) * st, px = c.cx + ux * t + n[0] * (th / 2 + 0.5), pz = c.cz + uz * t + n[1] * (th / 2 + 0.5), cc = cellOf(px, pz);
          var v = cc >= 0 && L.floor[cc] && L.corr[cc] && !H.hitWallY(px, pz, L.y + 1.2) ? L.zone[cc] : -1; smp.push(v); if (v >= 0) any = true; }
        if (any) faces.push({ c: c, Lw: Lw, th: th, u: [ux, uz], n: n, L: L, y: L.y, smp: smp, st: st, top: c.y1 }); }); });
    function facePt(f, t) { return [f.c.cx + f.u[0] * t + f.n[0] * f.th / 2, f.c.cz + f.u[1] * t + f.n[1] * f.th / 2]; }
    function runs(f, same) { var R = [], k = 0; while (k < f.smp.length) { var v = f.smp[k]; if (v < 0 || (same && v === 0)) { k++; continue; } var k0 = k; while (k < f.smp.length && (same ? f.smp[k] === v : f.smp[k] >= 0)) k++;
        R.push({ a: -f.Lw / 2 + k0 * f.st, b: -f.Lw / 2 + k * f.st, d: v }); } return R; }
    function ryOf(u) { return Math.atan2(-u[1], u[0]); }
    // what is already on the wall: lockers, benches, notice boards, direction boards - and what these signs put there
    var TAKEN = DRESS.map(function (q) { return { x: q.wx, z: q.wz, y: q.y, n: [q.nx, q.nz], half: q.len / 2 }; });
    function front(p, n, y, half) {   // nothing in front of a wall sign - no stair, landing or balustrade between it and the corridor
      for (var u = -half; u <= half + 0.01; u += half) for (var d = 0.25; d <= 1.3; d += 0.35) { var x = p[0] + n[0] * d + n[1] * u, z = p[1] + n[1] * d - n[0] * u, L = cols.near(x, z);
        for (var i = 0; i < L.length; i++) { var c = L[i], k = c.kind; if (!(k === 4 || k === 5 || k === 8 || k === 7 || (k === 3 && c.y1 > y + 0.2))) continue; if (c.y1 < y + 0.3 || c.y0 > y + 2.4) continue; if (H.covers(c, x, z)) return false; } }
      return true; }
    function clear(p, n, y, half, pad) { for (var i = 0; i < TAKEN.length; i++) { var q = TAKEN[i]; if (Math.abs(q.y - y) > 0.5 || q.n[0] * n[0] + q.n[1] * n[1] < 0.6) continue;
        var dx = q.x - p[0], dz = q.z - p[1], al = Math.abs(dx * n[1] - dz * n[0]), ac = Math.abs(dx * n[0] + dz * n[1]); if (ac < 0.7 && al < half + q.half + pad) return false; } return true; }

    // ---------- 1. the colour band, and the department's name set into it ----------
    var lastName = [];
    faces.forEach(function (f) { runs(f, true).forEach(function (r) { var D = DEPTS[r.d - 1], col = hex(D.col), len = r.b - r.a; if (len < 0.45) return;
      var m = (r.a + r.b) / 2, p = facePt(f, m), ry = ryOf(f.u);
      box(p[0] + f.n[0] * 0.005, f.y + 1.09, p[1] + f.n[1] * 0.005, ry, len, 0.18, 0.01, col, PM);
      box(p[0] + f.n[0] * 0.004, f.y + 1.222, p[1] + f.n[1] * 0.004, ry, len, 0.026, 0.008, col, PM);
      stat.band++;
      if (len < 2.6) return;
      for (var t = r.a + 1.3; t < r.b - 1.2; t += 7) { var q = facePt(f, t); if (lastName.some(function (o) { return o[2] === r.d && Math.abs(o[3] - f.y) < 0.5 && Math.hypot(o[0] - q[0], o[1] - q[1]) < 5; })) continue;
        lastName.push([q[0], q[1], r.d, f.y]); text(FB, D.name.toUpperCase(), out(q, f.n, 0.01), f.n, f.y + 1.045, 0.085, WHITE, { res: 28, align: 'c', maxW: 2.2, dz: 0.001 }); } }); });

    // ---------- 2. the big department graphics ----------
    var GR = [];
    faces.forEach(function (f) { if (f.top < f.y + 2.4) return; runs(f, true).forEach(function (r) { var len = r.b - r.a; if (len < 3.4) return;
      var W = Math.min(2.4, Math.max(1.7, len - 2.2)), spots = len - 2.2 >= W ? (len < 12 ? [(r.a + r.b) / 2] : (function () { var o = [], k = Math.floor((len - 2.2) / 9) + 1; for (var i = 0; i < k; i++) o.push(r.a + 1.1 + W / 2 + (len - 2.2 - W) * (k === 1 ? 0.5 : i / (k - 1))); return o; })()) : [];
      spots.forEach(function (t) { var p = facePt(f, t), D = DEPTS[r.d - 1];
        if (GR.some(function (g) { return g.d === r.d && Math.abs(g.y - f.y) < 0.5 && Math.hypot(g.x - p[0], g.z - p[1]) < 10; })) return;
        if (!clear(p, f.n, f.y, W / 2, 0.3) || !front(p, f.n, f.y, W / 2)) return;
        GR.push({ x: p[0], z: p[1], y: f.y, d: r.d, n: f.n }); TAKEN.push({ x: p[0], z: p[1], y: f.y, n: f.n, half: W / 2 });
        var ry = ryOf(f.u), col = hex(D.col), y0 = f.y + 1.42, h = 0.66, q = out(p, f.n, 0.0225);
        box(p[0] + f.n[0] * 0.011, y0 + h / 2, p[1] + f.n[1] * 0.011, ry, W, h, 0.022, col, PM);
        box(p[0] + f.n[0] * 0.015, y0 + 0.035, p[1] + f.n[1] * 0.015, ry, W, 0.07, 0.03, hex(D.col, 0).map(function (v, i) { return i < 3 ? v * 0.72 : v; }), PM);
        icon(FB, D.icon, along(q, f.n, -W / 2 + 0.34), f.n, y0 + 0.14, 0.44, WHITE, { res: 56 });
        text(FB, D.name, along(q, f.n, -W / 2 + 0.66), f.n, y0 + 0.27, 0.2, WHITE, { align: 'l', maxW: W - 0.78, res: 44 });
        text(FB, ZG.LVNAME[String(f.y)][0].toUpperCase() + '  ·  ' + ZG.LVNAME[String(f.y)][1].toUpperCase(), along(q, f.n, -W / 2 + 0.67), f.n, y0 + 0.13, 0.05, hex('#ffffff'), { align: 'l', maxW: W - 0.8, res: 24 });
        stat.graphic++; }); }); });

    // ---------- 3. room numbers, door frames in the colour, flag signs ----------
    var ROOMS = S.rooms || [], RC = BC.ROOMCODE = {}, num = {};
    ROOMS.map(function (r, i) { return { r: r, i: i, D: BC.deptOf(r[3]) }; }).filter(function (o) { return o.D && LVY.some(function (y) { return Math.abs(o.r[2] - y) < 0.3; }) && !ZG.inPH(o.r[0], o.r[1]); })
      .sort(function (a, b) { return a.D.i - b.D.i || a.r[2] - b.r[2] || (a.r[0] + a.r[1] * 0.37) - (b.r[0] + b.r[1] * 0.37); })
      .forEach(function (o) { var lv = o.r[2] < -2 ? 'B' : o.r[2] < 2 ? '0' : '1', k = o.D.id + lv; num[k] = (num[k] || 0) + 1; RC[o.r[0] + ',' + o.r[1] + ',' + o.r[2]] = o.D.code + ' ' + lv + '.' + (num[k] < 10 ? '0' : '') + num[k]; });
    function shortName(n) { return n.replace(/ Classroom$/, '').replace(/^2D$/, '2D Art').replace(/^3D$/, '3D Art').replace(/ Room$/, '').replace(/^ICT$/, 'ICT Suite').replace(/^Home Economics$/, 'Home Ec.').replace(/Resource$/, 'Resources'); }
    var flagged = {};
    DOORS.forEach(function (d) {
      if (d.store || ZG.inPH(d.x, d.z)) return; var L = lvOf(d.y); if (!L || LVY.indexOf(L.y) < 0) return;
      var nx = Math.sin(d.a), nz = Math.cos(d.a), ux = Math.cos(d.a), uz = -Math.sin(d.a);
      var ca = cellOf(d.x + nx * 0.9, d.z + nz * 0.9), cb = cellOf(d.x - nx * 0.9, d.z - nz * 0.9); if (ca < 0 || cb < 0) return;
      var sR = L.room[ca] && !L.corr[ca] && L.corr[cb] ? 1 : L.room[cb] && !L.corr[cb] && L.corr[ca] ? -1 : 0; if (!sR) return;
      var r = ROOMS[L.room[sR > 0 ? ca : cb] - 1], D = BC.deptOf(r[3]); if (!D) return;
      var cn = [-nx * sR, -nz * sR], f = -1, jam = [];
      [1, -1].forEach(function (s) { var jx = d.x + ux * s * (d.len / 2 + 0.25), jz = d.z + uz * s * (d.len / 2 + 0.25); if (!H.hitWallY(jx, jz, d.y + 1.2)) return; jam.push(s);
        if (f < 0) for (var t = 0; t < 0.7; t += 0.005) if (!H.hitWallY(jx + cn[0] * t, jz + cn[1] * t, d.y + 1.2)) { f = t; break; } });
      if (f < 0) return;
      var col = hex(D.col), W2 = 0.075;   // (the frame itself is coloured where it is made: js/fitout.js)
      stat.frame++;
      // the flag sign: on the wall beside the door head, on the side with wall to take it
      var key = r[0] + ',' + r[1] + ',' + r[2]; if (flagged[key]) return;
      var side = 0; [1, -1].some(function (s) { for (var t = d.len / 2 + 0.1; t < d.len / 2 + 0.6; t += 0.1) if (!H.hitWallY(d.x + ux * s * t + cn[0] * (f - 0.03), d.z + uz * s * t + cn[1] * (f - 0.03), d.y + 2.42)) return false; side = s; return true; });
      if (!side) return; flagged[key] = 1;
      var uo = side * (d.len / 2 + W2 + 0.11), bx = d.x + ux * uo, bz = d.z + uz * uo, Fw = 0.56, Fh = 0.24, yb = d.y + 2.3;
      box(bx + cn[0] * (f + 0.035), yb + Fh / 2, bz + cn[1] * (f + 0.035), d.a, 0.04, 0.06, 0.07, hex('#8e969e'), MT.metal);
      var mid = [bx + cn[0] * (f + 0.07 + Fw / 2), bz + cn[1] * (f + 0.07 + Fw / 2)];
      box(mid[0], yb + Fh / 2, mid[1], d.a, 0.026, Fh, Fw, hex('#f6f7f9'), GM, true);
      var code = RC[key] || '', nm = shortName(r[3]);
      [1, -1].forEach(function (s) { var fn = [ux * s, uz * s], fc = out(mid, fn, 0.017), rd = [fn[1], -fn[0]], outer = (rd[0] * cn[0] + rd[1] * cn[1]) > 0 ? 1 : -1;
        var blk = along(fc, fn, outer * (Fw / 2 - 0.12)); quad(FB, blk, fn[1], -fn[0], 0.24, Fh, yb, col, PM, fn[0], fn[1]);
        icon(FB, D.icon, blk, fn, yb + 0.04, 0.16, WHITE, { res: 40, dz: 0.002 });
        var tc = along(fc, fn, -outer * 0.12);
        text(FB, code, tc, fn, yb + 0.15, 0.042, hex(D.col), { res: 26, maxW: 0.3 });
        text(FB, nm, tc, fn, yb + 0.045, 0.052, INK, { res: 30, maxW: 0.3 }); });
      stat.flag++; });

    // ---------- 4. signs hung across the corridors ----------
    var parts = (S.parts || []).filter(function (p2) { return p2.kind === 'nb'; });
    function wingAng(x, z, y) { for (var i = 0; i < parts.length; i++) { var p2 = parts[i], a = p2.ang || 0, lx = x * Math.cos(a) - z * Math.sin(a), lz = x * Math.sin(a) + z * Math.cos(a);
        if (p2.levels.some(function (M) { return Math.abs(M.y - y) < 0.3 && M.floor.some(function (f) { return lx > f[0] && lx < f[2] && lz > f[1] && lz < f[3]; }); })) return a; } return null; }
    function ray(x, z, y, dx, dz, mx) { for (var t = 0.1; t < mx; t += 0.1) if (H.hitWallY(x + dx * t, z + dz * t, y + 1.2)) return t; return mx; }
    var HANG = [];
    ZG.lv.forEach(function (L) { if (LVY.indexOf(L.y) < 0) return; var cand = [];
      for (var j = 0; j < ZG.NZ; j += 2) for (var i = 0; i < ZG.NX; i += 2) { var c = j * ZG.NX + i; if (!L.corr[c]) continue; var x = ZG.cx(c), z = ZG.cz(c); if (ZG.inPH(x, z)) continue;
        var a = wingAng(x, z, L.y); if (a === null) continue; var ex = [Math.cos(a), -Math.sin(a)], ez = [Math.sin(a), Math.cos(a)];
        var r1 = ray(x, z, L.y, ex[0], ex[1], 14), r2 = ray(x, z, L.y, -ex[0], -ex[1], 14), r3 = ray(x, z, L.y, ez[0], ez[1], 14), r4 = ray(x, z, L.y, -ez[0], -ez[1], 14), A, B, w, off;
        if (r3 + r4 >= 1.5 && r3 + r4 <= 4.8 && r1 + r2 >= 7) { A = ex; B = ez; w = r3 + r4; off = (r3 - r4) / 2; } else if (r1 + r2 >= 1.5 && r1 + r2 <= 4.8 && r3 + r4 >= 7) { A = ez; B = ex; w = r1 + r2; off = (r1 - r2) / 2; } else continue;
        var p = [x + B[0] * off, z + B[1] * off], pc = cellOf(p[0], p[1]); if (pc < 0 || !L.corr[pc]) continue;
        var W = Math.min(2.3, w - 0.5); if (W < 1.2) continue;
        var ok = true; for (var u = -W / 2; u <= W / 2 + 0.01 && ok; u += W / 4) for (var v = -0.1; v <= 0.1; v += 0.2) if (H.hitWallY(p[0] + B[0] * u + A[0] * v, p[1] + B[1] * u + A[1] * v, L.y + 2.7)) ok = false;
        if (!ok) continue;
        var prio = 0; for (var t = 2.5; t <= 7; t += 1) [1, -1].forEach(function (sg) { var q = [p[0] + A[0] * t * sg, p[1] + A[1] * t * sg]; if (ray(q[0], q[1], L.y, B[0], B[1], w / 2 + 3) > w / 2 + 1.3 || ray(q[0], q[1], L.y, -B[0], -B[1], w / 2 + 3) > w / 2 + 1.3) prio = 1; });
        if (ray(p[0], p[1], L.y, B[0], B[1], w / 2 + 2) > w / 2 + 0.8 || ray(p[0], p[1], L.y, -B[0], -B[1], w / 2 + 2) > w / 2 + 0.8) continue;   // (never in the junction itself)
        cand.push({ p: p, A: A, B: B, W: W, prio: prio, c: pc, L: L, h: (i * 7 + j * 13) % 17 }); }
      cand.sort(function (a, b) { return b.prio - a.prio || a.h - b.h; });
      cand.forEach(function (o) { if (HANG.some(function (h) { return h.L === o.L && Math.hypot(h.p[0] - o.p[0], h.p[1] - o.p[1]) < 12; })) return; HANG.push(o); }); });
    HANG.forEach(function (o) {
      var L = o.L, here = L.zone[o.c], HD = here ? DEPTS[here - 1] : null, fc = [];
      [1, -1].forEach(function (sg) { var n = [o.A[0] * sg, o.A[1] * sg], fw = [-n[0], -n[1]], rt = [n[1], -n[0]], ent = [];
        function dirOf(f) { var e = BC.__descend(L, f, o.c, 8, null); if (e === o.c) return null; var dx = ZG.cx(e) - o.p[0], dz = ZG.cz(e) - o.p[1], l = Math.hypot(dx, dz); if (l < 0.5) return null; dx /= l; dz /= l;
          var fwd = dx * fw[0] + dz * fw[1], sd = dx * rt[0] + dz * rt[1]; return fwd > 0.62 ? 'aU' : fwd < -0.62 ? null : sd > 0 ? 'aR' : 'aL'; }
        Object.keys(L.fields).forEach(function (k) { var di = +k, f = L.fields[k], v = f[o.c]; if (di === here || v === FAR || v === 0 || v > 150) return; var dr = dirOf(f); if (dr) ent.push({ D: DEPTS[di - 1], v: v, dr: dr }); });
        ent.sort(function (a, b) { return a.v - b.v; }); ent = ent.slice(0, 4);
        if (L.stair) { var sv = L.stair[o.c]; if (sv > 1 && sv < 35) { var sd = dirOf(L.stair); if (sd) { if (ent.length > 3) ent.length = 3; ent.push({ stairs: true, v: sv, dr: sd }); } } }
        fc.push({ n: n, ent: ent }); });
      var rows = Math.max(fc[0].ent.length, fc[1].ent.length); if (!rows && !HD) return;
      var W = o.W, HH = 0.21, RH = 0.175, Hh = HH + rows * RH + (rows ? 0.045 : 0), yb = L.y + 2.4, ry = ryOf(o.B), top = yb + Hh, ceil = L.y + 3.9;
      box(o.p[0], yb + Hh / 2, o.p[1], ry, W, Hh, 0.04, NAVY, PM, true);
      [-1, 1].forEach(function (s) { var rx = o.p[0] + o.B[0] * s * (W / 2 - 0.12), rz = o.p[1] + o.B[1] * s * (W / 2 - 0.12), cl = ceilAt(rx, rz, L.y, ceil); box(rx, (top + cl) / 2, rz, ry, 0.014, cl - top, 0.014, hex('#9aa3ab'), MT.metal, true);
        box(rx, cl - 0.006, rz, ry, 0.06, 0.012, 0.06, hex('#9aa3ab'), MT.metal, true); });   // (and a ceiling plate where each meets it)
      fc.forEach(function (F) { var n = F.n, f0 = out(o.p, n, 0.024);
        quad(FB, f0, n[1], -n[0], W, HH, top - HH, HD ? hex(HD.col) : hex('#33475c'), PM, n[0], n[1]);
        var f1 = out(f0, n, 0.002);
        icon(FB, HD ? HD.icon : 'pin', along(f1, n, -W / 2 + 0.13), n, top - HH + 0.03, 0.15, WHITE, { res: 40 });
        text(FB, HD ? HD.name : ZG.LVNAME[String(L.y)][0] + ' · ' + ZG.LVNAME[String(L.y)][1], along(f1, n, -W / 2 + 0.25), n, top - HH + 0.065, HD ? 0.085 : 0.075, WHITE, { align: 'l', maxW: W - 0.34, res: 36 });
        F.ent.forEach(function (e, k) { var y0 = top - HH - (k + 1) * RH, col = e.stairs ? hex('#5c6b7a') : hex(e.D.col);
          var ax = e.dr === 'aL' ? -W / 2 + 0.1 : W / 2 - 0.1; icon(FB, e.dr, along(f0, n, ax), n, y0 + 0.02, 0.13, WHITE, { res: 32 });
          var sw = along(f0, n, -W / 2 + 0.29); quad(FB, sw, n[1], -n[0], 0.14, 0.14, y0 + 0.012, col, PM, n[0], n[1]);
          icon(FB, e.stairs ? 'stairs' : e.D.icon, out(sw, n, 0.002), n, y0 + 0.03, 0.1, WHITE, { res: 32 });
          text(FB, e.stairs ? 'Stairs & lift' : e.D.short, along(f0, n, -W / 2 + 0.4), n, y0 + 0.05, 0.072, WHITE, { align: 'l', maxW: W - 0.4 - 0.22, res: 32 }); }); });
      stat.hang++; });
    BC.WALLGFX = GR;
    BC.HANGSIGNS = HANG.map(function (o) { return { x: o.p[0], z: o.p[1], y: o.L.y, A: o.A, W: o.W }; });

    // ---------- 5. a floor directory by each stair core ----------
    var NB = [4.15, 0, -4.15];
    function depOnLevel(y) { var L = lvOf(y); if (!L) return []; var o = []; for (var d = 1; d <= DEPTS.length; d++) { var n = 0; for (var i = 0; i < L.zone.length; i++) if (L.zone[i] === d && !ZG.inPH(ZG.cx(i), ZG.cz(i))) n++; if (n >= 40) o.push([n, DEPTS[d - 1]]); }
      return o.sort(function (a, b) { return b[0] - a[0]; }).slice(0, 8).map(function (q) { return q[1]; }); }
    var DL = {}; NB.forEach(function (y) { DL[y] = depOnLevel(y); });
    var DIRS = [];
    ZG.lv.forEach(function (L) { if (LVY.indexOf(L.y) < 0) return; var seen = new Set(), clusters = [];
      (L.stairSeeds || []).forEach(function (s0) { if (seen.has(s0) || ZG.inPH(ZG.cx(s0), ZG.cz(s0))) return; var set = new Set(L.stairSeeds), st = [s0], cl = []; seen.add(s0);
        while (st.length) { var c = st.pop(); cl.push(c); for (var oz = -1; oz <= 1; oz++) for (var ox = -1; ox <= 1; ox++) { var q = c + oz * ZG.NX + ox; if (set.has(q) && !seen.has(q)) { seen.add(q); st.push(q); } } }
        if (cl.length >= 4) { var sx = 0, sz = 0; cl.forEach(function (c) { sx += ZG.cx(c); sz += ZG.cz(c); }); clusters.push([sx / cl.length, sz / cl.length]); } });
      clusters.forEach(function (cc) { var best = null, bd = 9;
        faces.forEach(function (f) { if (f.L !== L || f.top < f.y + 2.3) return; runs(f, false).forEach(function (r) { var Wd = 1.7; if (r.b - r.a < Wd + 0.5) return;
          for (var t = r.a + 0.25 + Wd / 2; t <= r.b - 0.25 - Wd / 2; t += 0.4) { var p = facePt(f, t), d = Math.hypot(p[0] - cc[0], p[1] - cc[1]); if (d >= bd) continue;
            if (!clear(p, f.n, f.y, Wd / 2, 0.25) || !front(p, f.n, f.y, Wd / 2)) continue; best = { f: f, p: p, t: t }; bd = d; } }); });
        if (!best || DIRS.some(function (q) { return q.y === L.y && Math.hypot(q.p[0] - best.p[0], q.p[1] - best.p[1]) < 6; })) return;
        DIRS.push({ y: L.y, p: best.p, n: best.f.n }); TAKEN.push({ x: best.p[0], z: best.p[1], y: L.y, n: best.f.n, half: 0.85 });
        var f = best.f, n = f.n, p = best.p, ry = ryOf(f.u), W = 1.7, y0 = L.y + 0.98, rowsH = NB.map(function (y) { return 0.12 + Math.ceil(Math.max(1, DL[y].length) / 2) * 0.085; }), Hh = 0.36 + rowsH.reduce(function (a, b) { return a + b; }, 0) + 0.06;
        box(p[0] + n[0] * 0.015, y0 + Hh / 2, p[1] + n[1] * 0.015, ry, W, Hh, 0.03, hex('#f3f4f6'), GM);
        var q = out(p, n, 0.034); quad(FB, q, n[1], -n[0], W, 0.3, y0 + Hh - 0.3, NAVY, PM, n[0], n[1]);
        var q1 = out(q, n, 0.004), ln = ZG.LVNAME[String(L.y)];
        icon(FB, 'stairs', along(q1, n, -W / 2 + 0.17), n, y0 + Hh - 0.25, 0.2, WHITE, { res: 48 });
        text(FB, ln[0].toUpperCase(), along(q1, n, -W / 2 + 0.33), n, y0 + Hh - 0.165, 0.1, WHITE, { align: 'l', res: 40 });
        text(FB, ln[1] + '  ·  Floor directory', along(q1, n, -W / 2 + 0.34), n, y0 + Hh - 0.25, 0.042, hex('#c9d4df'), { align: 'l', res: 24, wt: '600' });
        var yy = y0 + Hh - 0.32;
        NB.forEach(function (ly, k) { var rh = rowsH[k], cur = Math.abs(ly - L.y) < 0.3, nm = ZG.LVNAME[String(ly)]; yy -= rh;
          if (cur) quad(FB, q, n[1], -n[0], W - 0.04, rh - 0.01, yy + 0.005, hex('#fff2c2'), PM, n[0], n[1]);
          var tg = along(q1, n, -W / 2 + 0.17); quad(FB, tg, n[1], -n[0], 0.26, rh - 0.04, yy + 0.02, cur ? hex('#c62828') : hex('#4a5a6a'), PM, n[0], n[1]);
          text(FB, nm[0].replace('Level ', ''), out(tg, n, 0.002), n, yy + rh / 2 - 0.035, 0.075, WHITE, { res: 32 });
          if (cur) text(FB, 'YOU ARE HERE', out(tg, n, 0.002), n, yy + 0.03, 0.022, WHITE, { res: 20, maxW: 0.24 });
          var L2 = DL[ly]; L2.forEach(function (D, i) { var col2 = i % 2, row = Math.floor(i / 2), cxu = -W / 2 + 0.38 + col2 * 0.66, cy = yy + rh - 0.1 - row * 0.085;
            var sw = along(q1, n, cxu + 0.03); quad(FB, sw, n[1], -n[0], 0.06, 0.06, cy, hex(D.col), PM, n[0], n[1]);
            text(FB, D.short, along(q1, n, cxu + 0.08), n, cy + 0.012, 0.038, INK, { align: 'l', res: 26, maxW: 0.56 }); });
          if (!L2.length) text(FB, '-', along(q1, n, -W / 2 + 0.45), n, yy + rh / 2 - 0.02, 0.04, INK, { align: 'l', res: 24 }); });
        stat.dir++; }); });
    BC.DIRECTORIES = DIRS;

    // ---------- 6. things to use (js/interact.js): lockers in the department's colour, drinking fountains, vending machines, the
    //      trophy cabinet and the school bell by reception, flame-test trolleys in the labs, a basketball hoop in the sports hall ----------
    function depth(f, t) { var p = facePt(f, t); for (var d = 0.4; d < 4.5; d += 0.2) { var x = p[0] + f.n[0] * d, z = p[1] + f.n[1] * d, c = cellOf(x, z); if (c < 0 || !f.L.floor[c] || H.hitWallY(x, z, f.y + 1.2)) return d; } return 4.5; }
    function solidAt(x, z, y0, y1, pad, kinds) { var L = cols.near(x, z); for (var i = 0; i < L.length; i++) { var c = L[i]; if (kinds.indexOf(c.kind) < 0 || c.y1 < y0 || c.y0 > y1) continue; var l = cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw + pad && Math.abs(l[1]) <= c.hd + pad) return true; } return false; }
    function wallSpots(W, minD, spacing, list, test, max) {   // spots on the corridor walls: wide enough, the corridor deep enough in front, clear
      var got = 0; faces.forEach(function (f) { if (got >= max) return; runs(f, false).forEach(function (r) { if (got >= max || r.b - r.a < W + 0.6) return;
        for (var t = r.a + 0.3 + W / 2; t <= r.b - 0.3 - W / 2 && got < max; t += 0.5) { var p = facePt(f, t);
          if (list.some(function (q) { return Math.abs(q.y - f.y) < 0.5 && Math.hypot(q.x - p[0], q.z - p[1]) < spacing; })) continue;
          if (test && !test(f, p, t)) continue; if (depth(f, t) < minD || !clear(p, f.n, f.y, W / 2, 0.35) || !front(p, f.n, f.y, W / 2)) continue;
          if (solidAt(p[0] + f.n[0] * 0.3, p[1] + f.n[1] * 0.3, f.y + 0.1, f.y + 1.9, 0.05, [5, 7, 8])) continue;
          // (v250: the whole length of the piece in front of the wall, a hand's breadth out, clear of any wall across it - a run of wall
          //  face can carry on past a corner into the next room - and of every doorway: a locker bank went through a WC's door and wall)
          var thru = false; for (var su = -W / 2; su <= W / 2 + 0.001 && !thru; su += 0.05) { var sx = p[0] + f.n[0] * 0.25 + f.n[1] * su, sz = p[1] + f.n[1] * 0.25 - f.n[0] * su; if (solidAt(sx, sz, f.y + 0.5, f.y + 1.5, 0, [1, 2])) thru = true; }
          if (thru || DOORS.some(function (d) { return Math.abs(d.y - f.y) < 0.5 && Math.hypot(d.x - p[0], d.z - p[1]) < d.len / 2 + W / 2 + 0.3; })) continue;
          list.push({ x: p[0], z: p[1], y: f.y, n: f.n, u: f.u, f: f, t: t }); TAKEN.push({ x: p[0], z: p[1], y: f.y, n: f.n, half: W / 2 + 0.2 }); got++; t += spacing; } }); }); }
    function zoneAtP(f, p) { var c = cellOf(p[0] + f.n[0] * 0.6, p[1] + f.n[1] * 0.6); return c >= 0 ? f.L.zone[c] : 0; }
    // lockers: banks of twelve, two tiers of six, in the colour of the department whose corridor they stand in
    var LK = (DRESS.filter(function (q) { return q.k === 'lock'; }).map(function (q) { return { x: q.wx, z: q.wz, y: q.y }; }));
    LVY.forEach(function (y) { var before = LK.length; wallSpots(1.8, 2.7, 8, LK, function (f) { return f.y === y; }, 9);
      LK.slice(before).forEach(function (o) { var d0 = zoneAtP(o.f, [o.x, o.z]), D = d0 ? DEPTS[d0 - 1] : null, colS = D ? D.col : '#5b7a99', col = hex(colS), dep = 0.45, len = 1.8;
        var cxp = o.x + o.n[0] * (dep / 2 + 0.01), czp = o.z + o.n[1] * (dep / 2 + 0.01), ry = ryOf(o.u), fr = [o.x + o.n[0] * (dep + 0.016), o.z + o.n[1] * (dep + 0.016)];
        box(cxp, o.y + 0.9, czp, ry, len, 1.8, dep, col, MT.metal); box(cxp, o.y + 1.81, czp, ry, len + 0.02, 0.02, dep + 0.02, hex('#d9dee3'), MT.metal);
        box(cxp, o.y + 0.04, czp, ry, len - 0.02, 0.08, dep - 0.02, hex('#2b2f34'), MT.paint);
        var dk = hex(colS).map(function (v, i) { return i < 3 ? v * 0.55 : v; });
        for (var q = 0; q <= 6; q++) { var u = -len / 2 + q * len / 6; quad(FB, along(fr, o.n, u), o.n[1], -o.n[0], 0.008, 1.72, o.y + 0.08, dk, PM, o.n[0], o.n[1]); }
        quad(FB, fr, o.n[1], -o.n[0], len, 0.008, o.y + 0.94, dk, PM, o.n[0], o.n[1]);
        for (q = 0; q < 6; q++) { var uc = -len / 2 + (q + 0.5) * len / 6; [0.5, 1.4].forEach(function (hy, ti) { var hp = along(out(fr, o.n, 0.004), o.n, uc + 0.09);
            quad(FB, hp, o.n[1], -o.n[0], 0.03, 0.1, o.y + hy, hex('#e8eef3'), PM, o.n[0], o.n[1]);
            for (var v = 0; v < 3; v++) quad(FB, along(out(fr, o.n, 0.002), o.n, uc - 0.02), o.n[1], -o.n[0], 0.14, 0.012, o.y + hy + 0.26 + v * 0.03, dk, PM, o.n[0], o.n[1]);
            text(FB, String(ti * 6 + q + 1 + (LK.indexOf(o) % 9) * 12), along(out(fr, o.n, 0.002), o.n, uc - 0.02), o.n, o.y + hy + 0.17, 0.025, WHITE, { res: 20, dz: 0.002 }); }); }
        cols.add(cxp, czp, len / 2, dep / 2, ry, o.y, o.y + 1.8, 7);
        DRESS.push({ k: 'lock', col: colS, x: cxp, z: czp, y: o.y, a: ry, len: len, dep: dep, ux: o.u[0], uz: o.u[1], nx: o.n[0], nz: o.n[1], wx: o.x, wz: o.z, built: true }); stat.lockers = (stat.lockers || 0) + 1; }); });
    // drinking fountains with bottle fillers
    var FT = BC.FOUNTAINS = [];
    LVY.forEach(function (y) { var b0 = FT.length; wallSpots(0.6, 2.3, 24, FT, function (f) { return f.y === y; }, 3);
      FT.slice(b0).forEach(function (o) { var ry = ryOf(o.u), STL = hex('#c9ced3'), q = function (d) { return out([o.x, o.z], o.n, d); };
        var c1 = q(0.17); box(c1[0], o.y + 0.86, c1[1], ry, 0.46, 0.2, 0.34, STL, MT.metal, true);
        var c2 = q(0.19); box(c2[0], o.y + 0.965, c2[1], ry, 0.36, 0.012, 0.24, hex('#8d949b'), MT.metal);
        var sp = q(0.12); box(sp[0], o.y + 1.0, sp[1], ry, 0.03, 0.05, 0.05, STL, MT.metal);
        var c3 = q(0.03); box(c3[0], o.y + 1.36, c3[1], ry, 0.4, 0.66, 0.06, hex('#dfe3e7'), MT.metal);
        var c4 = q(0.065); box(c4[0], o.y + 1.3, c4[1], ry, 0.26, 0.4, 0.02, hex('#2b3036'), MT.paint);
        var c5 = q(0.07); box(c5[0], o.y + 1.6, c5[1], ry, 0.2, 0.07, 0.02, hex('#39b6ff', 0.8), PM);
        text(FB, 'WATER', out(c5, o.n, 0.012), o.n, o.y + 1.585, 0.03, WHITE, { res: 20 });
        cols.add(c1[0], c1[1], 0.23, 0.17, ry, o.y + 0.7, o.y + 1.0, 7); stat.fountains = (stat.fountains || 0) + 1; }); });
    // vending machines: by the dining hall, the sports block and the sixth form
    var VM = BC.VENDING = [];
    ['dining', 'pe', 'sixth', 'dt', 'science'].forEach(function (id) { if (VM.length >= 4) return; var D = BC.deptById(id); if (!D) return;
      wallSpots(1.0, 2.9, 30, VM, function (f, p) { return zoneAtP(f, p) === D.i; }, 1); });
    VM.forEach(function (o, i) { var ry = ryOf(o.u), q = function (d) { return out([o.x, o.z], o.n, d); }, BODY = hex(['#c8102e', '#1d4ed8', '#111827', '#0f766e'][i % 4]);
      var c = q(0.41); box(c[0], o.y + 0.93, c[1], ry, 0.96, 1.86, 0.8, BODY, GM, true);
      var g = q(0.815); quad(FB, along(g, o.n, -0.12), o.n[1], -o.n[0], 0.6, 1.2, o.y + 0.55, hex('#0b1016'), MT.glass, o.n[0], o.n[1]);
      var CAN = ['#e11d48', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#f97316'];
      for (var r = 0; r < 5; r++) for (var k = 0; k < 5; k++) { var cp = along(out(g, o.n, 0.003), o.n, -0.12 - 0.24 + k * 0.12); quad(FB, cp, o.n[1], -o.n[0], 0.07, 0.13, o.y + 0.62 + r * 0.22, hex(CAN[(r * 2 + k + i) % 6], 0.35), PM, o.n[0], o.n[1]); }
      quad(FB, along(out(g, o.n, 0.001), o.n, 0.34), o.n[1], -o.n[0], 0.2, 0.5, o.y + 1.0, hex('#1f2937'), PM, o.n[0], o.n[1]);
      quad(FB, along(out(g, o.n, 0.002), o.n, 0.34), o.n[1], -o.n[0], 0.14, 0.08, o.y + 1.36, hex('#22d3ee', 0.8), PM, o.n[0], o.n[1]);
      for (var kk = 0; kk < 9; kk++) quad(FB, along(out(g, o.n, 0.002), o.n, 0.3 + (kk % 3) * 0.04), o.n[1], -o.n[0], 0.03, 0.03, o.y + 1.08 + Math.floor(kk / 3) * 0.05, hex('#d1d5db'), PM, o.n[0], o.n[1]);
      quad(FB, along(out(g, o.n, 0.001), o.n, -0.12), o.n[1], -o.n[0], 0.5, 0.16, o.y + 0.2, hex('#05070a'), PM, o.n[0], o.n[1]);
      quad(FB, out(g, o.n, 0.006), o.n[1], -o.n[0], 0.9, 0.2, o.y + 1.62, hex('#ffffff', 0.5), PM, o.n[0], o.n[1]);
      text(FB, 'COOL DRINKS', out(g, o.n, 0.008), o.n, o.y + 1.67, 0.08, BODY, { res: 34 });
      cols.add(c[0], c[1], 0.48, 0.4, ry, o.y, o.y + 1.86, 7); stat.vending = (stat.vending || 0) + 1; });
    // the trophy cabinet and the school bell, by reception
    var TR = BC.TROPHY = [];
    wallSpots(1.7, 2.8, 50, TR, function (f, p) { var z0 = zoneAtP(f, p); return f.y === 0 && z0 && DEPTS[z0 - 1].id === 'admin'; }, 1);
    if (!TR.length) wallSpots(1.7, 3.2, 50, TR, function (f, p) { var z0 = zoneAtP(f, p); return f.y === 0 && z0 && /hall|dining/.test(DEPTS[z0 - 1].id); }, 1);
    TR.forEach(function (o) { var ry = ryOf(o.u), q = function (d) { return out([o.x, o.z], o.n, d); }, WD = hex('#5a3a22'), GOLD = hex('#e5b93b', 0.15), SILV = hex('#cfd6dc', 0.08);
      var c = q(0.23); box(c[0], o.y + 0.45, c[1], ry, 1.6, 0.9, 0.46, WD, MT.wood, true); box(c[0], o.y + 2.05, c[1], ry, 1.6, 0.12, 0.46, WD, MT.wood, true);
      var bk = q(0.015); box(bk[0], o.y + 1.45, bk[1], ry, 1.56, 1.1, 0.02, hex('#1d2a3a'), PM);
      [-0.79, 0.79].forEach(function (u) { var e = along(c, o.n, u); box(e[0], o.y + 1.45, e[1], ry, 0.03, 1.1, 0.46, WD, MT.wood, true); });
      [0.9, 1.36].forEach(function (sy) { box(c[0], o.y + sy, c[1], ry, 1.55, 0.02, 0.42, hex('#e9eef2'), MT.glass); });
      [[0.92, -0.5, 1, 0.3], [0.92, -0.05, 0, 0.38], [0.92, 0.45, 1, 0.26], [1.38, -0.45, 0, 0.26], [1.38, 0.1, 1, 0.34], [1.38, 0.52, 0, 0.22]].forEach(function (tq) {
        var p = along(q(0.24), o.n, tq[1]), col = tq[2] ? GOLD : SILV, h = tq[3];
        FB.add(P.cyl(12, 1, 1, true), M4.trs(p[0], o.y + tq[0] + 0.04, p[1], 0, 0.12, 0.08, 0.12), hex('#2a2a2a'), PM);
        FB.add(P.cyl(10, 1, 1, false), M4.trs(p[0], o.y + tq[0] + 0.08 + h * 0.2, p[1], 0, 0.03, h * 0.4, 0.03), col, MT.metal);
        FB.add(P.cyl(14, 1, 0.55, true), M4.trs(p[0], o.y + tq[0] + 0.08 + h * 0.62, p[1], 0, 0.16, h * 0.42, 0.16), col, MT.metal); });
      var pl = q(0.465); quad(FB, pl, o.n[1], -o.n[0], 1.2, 0.12, o.y + 0.7, hex('#e5b93b'), MT.metal, o.n[0], o.n[1]);
      text(FB, 'HALL OF ACHIEVEMENT', out(pl, o.n, 0.002), o.n, o.y + 0.735, 0.05, hex('#3a2a10'), { res: 28 });
      cols.add(c[0], c[1], 0.8, 0.23, ry, o.y, o.y + 2.1, 7);
      var b = out(along([o.x, o.z], o.n, 1.25), o.n, 0.0); box(b[0] + o.n[0] * 0.03, o.y + 1.62, b[1] + o.n[1] * 0.03, ry, 0.22, 0.3, 0.06, hex('#f1f3f5'), PM, true);
      var bb = out(b, o.n, 0.11); FB.add(P.sphere(14), M4.trs(bb[0], o.y + 1.66, bb[1], 0, 0.16, 0.16, 0.12), hex('#c62828'), GM);
      FB.add(P.cyl(8, 1, 1, true), M4.trs(bb[0], o.y + 1.66, bb[1], 0, 0.03, 0.03, 0.03), hex('#b0b6bc'), MT.metal);
      text(FB, 'SCHOOL BELL', out(b, o.n, 0.062), o.n, o.y + 1.49, 0.022, INK, { res: 20 });
      BC.BELL = { x: bb[0], z: bb[1], y: o.y, n: o.n }; stat.trophy = 1; });
    // flame-test trolleys: one in each science classroom, where the floor is clear
    var FL = BC.FLAME = [];
    ROOMS.forEach(function (r) { if (!/biology|chemistry|physics|science classroom/i.test(r[3]) || !r[4]) return; var b = r[4], y = r[2], cxr = (b[0] + b[2]) / 2, czr = (b[1] + b[3]) / 2, best = null, bd = 1e9;
      for (var x = b[0] + 1.0; x <= b[2] - 1.0; x += 0.3) for (var z = b[1] + 1.0; z <= b[3] - 1.0; z += 0.3) { var d = Math.hypot(x - cxr, z - czr); if (d >= bd) continue;
        var ok = true; for (var ex = -0.75; ex <= 0.75 && ok; ex += 0.25) for (var ez = -0.6; ez <= 0.6 && ok; ez += 0.3) { if (solidAt(x + ex, z + ez, y + 0.1, y + 1.6, 0.05, [1, 2, 5, 7, 8])) ok = false; var cc = cellOf(x + ex, z + ez); if (cc < 0) ok = false; }
        if (!ok || !H.floorAt(x, z, y)) continue; best = [x, z]; bd = d; }
      if (!best) return; var x0 = best[0], z0 = best[1], STL = hex('#b8bec4');
      FB.add(ctx.PRIMS.topSides, M4.trs(x0, y + 0.86, z0, 0, 0.9, 0.03, 0.55), hex('#e8e6df'), MT.tile); FB.add(ctx.PRIMS.topSides, M4.trs(x0, y + 0.3, z0, 0, 0.86, 0.02, 0.5), STL, MT.metal);
      [[-0.42, -0.25], [0.42, -0.25], [0.42, 0.25], [-0.42, 0.25]].forEach(function (e) { FB.add(ctx.PRIMS.topSides, M4.trs(x0 + e[0], y + 0.43, z0 + e[1], 0, 0.03, 0.86, 0.03), STL, MT.metal);
        FB.add(P.cyl(8, 1, 1, true), M4.trs(x0 + e[0], y + 0.03, z0 + e[1], 0, 0.06, 0.06, 0.06), hex('#222'), PM); });
      FB.add(ctx.PRIMS.topSides, M4.trs(x0 - 0.12, y + 0.877, z0, 0, 0.28, 0.006, 0.28), hex('#3a3f45'), PM);
      FB.add(P.cyl(14, 1, 1, true), M4.trs(x0 - 0.12, y + 0.89, z0, 0, 0.11, 0.022, 0.11), hex('#1f4fa8'), MT.metal); FB.add(P.cyl(10, 1, 1, true), M4.trs(x0 - 0.12, y + 0.97, z0, 0, 0.025, 0.14, 0.025), STL, MT.metal);
      FB.add(P.cyl(8, 1, 1, false), M4.trs(x0 - 0.3, y + 0.9, z0 + 0.14, 1.2, 0.012, 0.012, 0.3), hex('#e8743b'), PM);
      var SALT = ['#d9363e', '#f2b705', '#a970ff', '#ff7a1a', '#18a999'];
      SALT.forEach(function (col, i) { var px = x0 + 0.12 + (i % 3) * 0.1, pz = z0 - 0.12 + Math.floor(i / 3) * 0.16; FB.add(P.cyl(12, 1, 1, true), M4.trs(px, y + 0.91, pz, 0, 0.06, 0.07, 0.06), hex('#f4f4f2'), MT.glass); FB.add(P.cyl(12, 1, 1, true), M4.trs(px, y + 0.95, pz, 0, 0.064, 0.015, 0.064), hex(col), PM); });
      cols.add(x0, z0, 0.47, 0.3, 0, y, y + 0.9, 7);
      FL.push({ x: x0, z: z0, y: y, b: [x0 - 0.12, y + 1.04, z0], room: r[3] }); stat.flame = (stat.flame || 0) + 1; });
    // a basketball hoop at the end of the sports hall
    ROOMS.forEach(function (r) { if (r[3] !== 'Sports Hall' || !r[4] || BC.HOOP) return; var b = r[4], y = r[2], lx = b[2] - b[0] > b[3] - b[1], cxr = (b[0] + b[2]) / 2, czr = (b[1] + b[3]) / 2;
      var A = lx ? [1, 0] : [0, 1], end = null;
      [-1, 1].some(function (sg) { var hl = (lx ? b[2] - b[0] : b[3] - b[1]) / 2; for (var d = hl - 0.6; d > hl - 4; d -= 0.2) { var x = cxr + A[0] * sg * d, z = czr + A[1] * sg * d; if (!solidAt(x, z, y + 0.1, y + 3.4, 0.6, [1, 2, 7, 8]) && H.floorAt(x, z, y)) { end = [x, z, sg]; return true; } } return false; });
      if (!end) return; var dx = -A[0] * end[2], dz = -A[1] * end[2], ry = Math.atan2(-dz, dx), x = end[0], z = end[1], RED = hex('#c62828'), DK2 = hex('#2c3137');
      FB.add(ctx.PRIMS.topSides, M4.trs(x, y + 0.15, z, ry, 1.1, 0.3, 0.9), DK2, MT.metal); FB.add(P.cyl(12, 1, 1, false), M4.trs(x, y + 1.65, z, 0, 0.13, 3.0, 0.13), hex('#3b4148'), MT.metal);
      FB.add(ctx.PRIMS.topSides, M4.trs(x + dx * 0.55, y + 3.12, z + dz * 0.55, ry, 1.1, 0.1, 0.1), hex('#3b4148'), MT.metal);
      var bp = [x + dx * 1.1, z + dz * 1.1]; FB.add(P.box(), M4.trs(bp[0], y + 3.25, bp[1], ry + Math.PI / 2, 1.8, 1.05, 0.04), hex('#f5f5f5'), GM);
      quad(FB, [bp[0] + dx * 0.021, bp[1] + dz * 0.021], -dz, dx, 0.59, 0.03, y + 3.05, RED, PM, dx, dz); quad(FB, [bp[0] + dx * 0.021, bp[1] + dz * 0.021], -dz, dx, 0.59, 0.03, y + 3.47, RED, PM, dx, dz);
      [-0.28, 0.28].forEach(function (u) { quad(FB, [bp[0] + dx * 0.021 - dz * u, bp[1] + dz * 0.021 + dx * u], -dz, dx, 0.03, 0.45, y + 3.05, RED, PM, dx, dz); });
      var rc = [bp[0] + dx * 0.25, bp[1] + dz * 0.25];
      FB.add(P.torus(20, 0.04), M4.trs(rc[0], y + 3.05, rc[1], 0, 0.5, 0.5, 0.5), hex('#ff6a00'), MT.metal);
      for (var k = 0; k < 8; k++) { var a2 = k / 8 * 6.2832; FB.add(ctx.PRIMS.topSides, M4.trs(rc[0] + Math.cos(a2) * 0.19, y + 2.86, rc[1] + Math.sin(a2) * 0.19, -a2, 0.008, 0.36, 0.008), hex('#f3f3f3'), PM); }
      cols.add(x, z, 0.55, 0.45, ry, y, y + 3.2, 7);
      BC.HOOP = { x: x, z: z, y: y, ring: [rc[0], y + 3.05, rc[1]], dir: [dx, dz] }; stat.hoop = 1; });
    // (v262) the school's history on its walls, and the homework on the classroom whiteboards - js/lore.js
    if (BC.heritageSigns) try { BC.heritageSigns({ FB: FB, cols: cols, hex: hex, MT: MT, P: P, PRIMS: ctx.PRIMS, M4: M4, DEPTS: DEPTS, ZG: ZG, stat: stat, doors: DOORS, text: text, box: box, quad: quad, along: along, out: out, ryOf: ryOf,
      wallSpots: wallSpots, zoneAtP: zoneAtP, solidAt: solidAt, faces: faces, TAKEN: TAKEN, H: H }); } catch (e) { if (window.console) console.error('heritage', e); }
  };
})(window.BC);
