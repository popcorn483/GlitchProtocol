/* Fitting out the rooms the plans name: every classroom gets its interactive display and whiteboards on the front wall, the
   teacher's desk at the front with a monitor and chair, displays and pupils' art on the walls; the ICT rooms a monitor on every
   desk; offices a desk and monitor; the sports hall a sprung timber floor with court markings; every room its name on a sign by
   its door. And the doors themselves: leaves that swing open as you come to them, the main entrance's glass doors sliding apart. */
(function (BC) {
  'use strict';
  var M4 = BC.M4;
  // ---- a small block font (3x5) for door signs ----
  var F = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
    G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
    M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101',
    S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
    Y: '101101010010010', Z: '111001010100111', '0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110',
    '4': '101101111001001', '5': '111100110001110', '6': '011100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001110',
    '.': '000000000000010', '-': '000000111000000', '/': '001001010100100', '&': '010101010101011', ' ': '000000000000000',
    '=': '000111000111000', '+': '000010111010000', '!': '010010010000010', '?': '110001010000010', ':': '000010000010000', ',': '000000000010100',
    "'": '010010000000000', '%': '101001010100101', '(': '010100100100010', ')': '010001001001010', '*': '000101010101000', '<': '001010100010001', '>': '100010001010100', '^': '010111010010010' };
  BC.FONT3 = F;
  function quad(B, p, ux, uz, w, h, y0, col, mat, nx, nz) {   // a vertical rectangle facing (nx,nz), centred at p (x,z), w along (ux,uz)
    var a = [p[0] - ux * w / 2, p[1] - uz * w / 2], b = [p[0] + ux * w / 2, p[1] + uz * w / 2], n = [nx, 0, nz];
    var P1 = [a[0], y0, a[1]], P2 = [b[0], y0, b[1]], P3 = [b[0], y0 + h, b[1]], P4 = [a[0], y0 + h, a[1]];
    var prim = (ux * nz - uz * nx) > 0 ? { p: [P1, P2, P3, P1, P3, P4], n: [n, n, n, n, n, n] } : { p: [P1, P3, P2, P1, P4, P3], n: [n, n, n, n, n, n] };
    B.add(prim, M4.ident(), col, mat);
  }
  function text(B, s, p, ux, uz, nx, nz, y, px, col, MT) {   // block letters on a wall, centred at p, baseline y
    // (v192: big lettering - menu boards, wayfinding, names on buildings - set in a real typeface instead, crisp at any distance; the
    //  small signs keep the light block letters, which cost a fraction of the triangles)
    if (BC.fontText && typeof document !== 'undefined') { var rs = Math.round(Math.min(36, Math.max(16, px * 420)));   // (v193: every sign; the small ones set coarser)
      BC.fontText(B, String(s).toUpperCase(), p, ux, uz, nx, nz, y, px * 5, col, MT, { res: rs, font: 'bold ' + rs + 'px "Trebuchet MS", "Segoe UI", Arial, sans-serif' }); return; }
    s = s.toUpperCase().replace(/[^A-Z0-9 .\-\/&=+!?:,'%()*<>^]/g, ''); var cw = 4 * px, x0 = -(s.length * cw - px) / 2;
    for (var i = 0; i < s.length; i++) { var g = F[s[i]] || F[' '];
      for (var r = 0; r < 5; r++) for (var c = 0; c < 3; c++) if (g[r * 3 + c] === '1') {
        var off = x0 + i * cw + (c + 0.5) * px; quad(B, [p[0] + ux * off + nx * 0.004, p[1] + uz * off + nz * 0.004], ux, uz, px, px, y + (4 - r) * px, col, MT.paint, nx, nz); } }
  }

  BC.blockText = function (B, s, p, ux, uz, nx, nz, y, px, col, MT) { text(B, s, p, ux, uz, nx, nz, y, px, col, MT); };
  // (v192) real lettering for the big outdoor signs: the words set in a typeface on a hidden canvas, then built as thin strips row by row
  //  (each row's runs of ink merged into one strip) - serif capitals like the signs in the photographs, not the 3x5 block font.
  //  Centred at p, cap height capH metres from baseline y; edge: a dark rim round the letters (as the boathouse's gold lettering has)
  BC.textCanvas = function () { var cv = BC.__txtCv; if (!cv) { cv = BC.__txtCv = document.createElement('canvas'); cv.__cx = cv.getContext('2d', { willReadFrequently: true }); } return cv; };
  BC.fontText = function (B, s, p, ux, uz, nx, nz, y, capH, col, MT, opt) {
    opt = opt || {}; var RES = opt.res || 40, font = opt.font || 'bold ' + RES + 'px Georgia, "Times New Roman", serif';
    // (v215: one canvas for all the lettering, kept in memory for reading back: a fresh GPU canvas each time, read back pixel by pixel,
    //  made the browser wait on the graphics card hundreds of times over while the school was built - seconds of the load)
    var cv = BC.textCanvas(), cx = cv.__cx; cx.font = font;
    var tw = Math.ceil(cx.measureText(s).width) + 8, th = Math.ceil(RES * 1.25) + 8; cv.width = tw; cv.height = th;
    cx.font = font; cx.textBaseline = 'alphabetic'; cx.fillStyle = '#fff';
    var base = th - 4 - Math.round(RES * 0.22), edge = opt.edge ? Math.max(1, Math.round(RES * 0.05)) : 0;
    if (edge) { cx.lineJoin = 'round'; cx.lineWidth = edge * 2; cx.strokeStyle = '#f00'; cx.strokeText(s, 4, base); }
    cx.fillText(s, 4, base);
    var im = cx.getImageData(0, 0, tw, th).data, capPx = RES * 0.72, m = capH / capPx, w0 = (tw - 8) * m;
    function runs(test, colr, dz) {
      for (var r = 0; r < th; r++) { var c = 0, yy = y + (base - r - 1) * m;
        while (c < tw) { if (!test(im[(r * tw + c) * 4], im[(r * tw + c) * 4 + 1])) { c++; continue; }
          var c0 = c; while (c < tw && test(im[(r * tw + c) * 4], im[(r * tw + c) * 4 + 1])) c++;
          var off = -w0 / 2 + ((c0 + c) / 2 - 4) * m; quad(B, [p[0] + ux * off + nx * dz, p[1] + uz * off + nz * dz], ux, uz, (c - c0) * m, m, yy, colr, MT.paint, nx, nz); } } }
    runs(function (rr, gg) { return gg > 110; }, col, 0.012);   // (the letters: where the white fill is)
    if (edge) runs(function (rr, gg) { return rr > 110 && gg <= 110; }, opt.edgeCol, 0.008);   // (their rim: the stroke outside the fill)
  };
  BC.fitout = function (ctx) {
    BC.BOARDS = []; BC.DRESS = []; BC.WBOARDS = []; BC.WALLKIT = [];
    var S = ctx.S, info = ctx.info, FB = ctx.FB, cols = ctx.cols, PRIMS = ctx.PRIMS, hex = ctx.hex, MT = ctx.MT, P = ctx.P, R = ctx.R;
    var REC = []; FB.rec = REC; if (FB.fine) FB.fine.rec = REC;   // (v237: every piece of the fit-out recorded, for the doorways' clearing at the end)
    var walls = function (x, z, y) { return cols.near(x, z).filter(function (c) { return (c.kind === 1 || c.kind === 2) && c.y0 <= y + 1.2 && c.y1 >= y + 1.2; }); };
    function hitWall(x, z, y) { var L = cols.near(x, z), yh = y + 1.2; for (var i = 0; i < L.length; i++) { var c = L[i]; if ((c.kind !== 1 && c.kind !== 2) || c.y0 > yh || c.y1 < yh) continue;   // (v215: walked in place - no filtered copy for each of a ray's 200 steps)
      var dx = x - c.cx, dz = z - c.cz; if (Math.abs(dx * c.ca - dz * c.sa) <= c.hw && Math.abs(dx * c.sa + dz * c.ca) <= c.hd) return c; } return null; }
    // a door leaf goes only into a real doorway: a clear opening with a wall (or glazing) at each end and open floor on both sides.
    // It is centred between the jambs it finds and sized to them; the plans' rectangle is tried both ways round.
    function seat(c, a0, len, y) {
      var best = null;
      [a0, a0 + Math.PI / 2].forEach(function (a) {
        var ux = Math.cos(a), uz = -Math.sin(a), nx = -uz, nz = ux, j = [];
        for (var s = -1; s <= 1; s += 2) { var hit = -1;
          for (var t = 0.25; t <= Math.max(len, 0.9) / 2 + 0.7; t += 0.04) if (hitWall(c[0] + ux * s * t, c[1] + uz * s * t, y)) { hit = t; break; }
          if (hit > 0) { var lo = hit - 0.04; for (var it = 0; it < 7; it++) { var mid = (lo + hit) / 2; if (hitWall(c[0] + ux * s * mid, c[1] + uz * s * mid, y)) hit = mid; else lo = mid; } }   // (to the millimetre: a leaf whose edge sat in the jamb's face flickered against it)
          j.push(hit); }
        if (j[0] < 0 || j[1] < 0) return;
        var w = j[0] + j[1] - 0.02; if (w < 0.7 || w > 3.3) return;
        var off = (j[1] - j[0]) / 2, x = c[0] + ux * off, z = c[1] + uz * off;
        for (var k = -1; k <= 1; k++) if (hitWall(x + ux * k * w * 0.3, z + uz * k * w * 0.3, y)) return;
        if (hitWall(x + nx * 0.6, z + nz * 0.6, y) || hitWall(x - nx * 0.6, z - nz * 0.6, y)) return;
        var score = Math.abs(w - len) + (a === a0 ? 0 : 0.3);
        if (!best || score < best.score) best = { x: x, z: z, a: a, len: w, score: score };
      });
      return best;
    }
    function ray(x, z, y, dx, dz) { for (var t = 0.1; t < 16; t += 0.08) { var c = hitWall(x + dx * t, z + dz * t, y); if (c) return [t, c]; } return [16, null]; }
    function glassAlong(x0, z0, x1, z1, y) { var n = 0; for (var t = 0; t <= 1; t += 0.1) { var c = hitWall(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, y); if (c && c.kind === 2) n++; } return n; }
    var WHITE = hex('#f4f4f2'), FRAME = hex('#9aa0a6'), BLACK = hex('#121416'), DESK = hex('#c9b48e'), DARK = hex('#2a2d31');
    var POSTER = ['#d8553f', '#2f78b7', '#f2c14e', '#4aa36b', '#8e5aa8', '#e98a3c', '#3fb0b0', '#c7d1d9', '#f0e6c8'].map(hex);
    var stats = { rooms: 0, ict: 0, signs: 0 }, ROOMS = [];
    // every doorway the plans draw, in world (centre, half length): furniture keeps clear of them
    var DWAYS = []; (S.parts || []).forEach(function (part) { var a = part.ang || 0, c = Math.cos(a), sn = Math.sin(a);
      part.levels.forEach(function (L) { (L.doors || []).forEach(function (d) { var x = (d[0] + d[2]) / 2, z = (d[1] + d[3]) / 2; DWAYS.push([x * c + z * sn, -x * sn + z * c, L.y, Math.max(d[2] - d[0], d[3] - d[1]) / 2]); }); }); });
    // (a doorway counts only from its own side of the walls: one through a wall behind - a corridor's door the far side of a
    //  classroom's wall - is no reason to keep its desk away)
    function nearDoorway(x, z, y, m) { for (var i = 0; i < DWAYS.length; i++) { var d = DWAYS[i]; if (Math.abs(d[2] - y) < 0.5 && Math.hypot(d[0] - x, d[1] - z) < d[3] + m && !wallBetween(x, z, d[0], d[1], y)) return true; } return false; }
    function throughDoor(x0, z0, dx, dz, L, y) { for (var t = 0.5; t < L - 0.4; t += 0.25) { var px = x0 + dx * t, pz = z0 + dz * t;
        for (var i = 0; i < DWAYS.length; i++) { var d = DWAYS[i]; if (Math.abs(d[2] - y) < 0.5 && Math.hypot(d[0] - px, d[1] - pz) < Math.min(0.5, d[3] * 0.5)) return true; } } return false; }
    function wallBetween(x0, z0, x1, z1, y) { var L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 0.12);
      for (var i = 1; i < n; i++) { var t = i / n; if (L * (1 - t) < 0.35) break; if (hitWall(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, y)) return true; } return false; }
    S.labels.forEach(function (lab, k) {
      var x = lab[0], z = lab[1], y = lab[2], name = lab[4] || '', area = lab[5] || 0;
      if (y > 3 && y < 5) y = 4.15;
      // (a label takes the room schedule's name for the room whose label stands on the very same spot - the drawing's own text is
      //  often scrambled or cut short: "B 90 i o l og y C" is the "Biology Classroom", "Gen. Class 60m2" a "Maths Classroom")
      var sr0 = (S.rooms || []).filter(function (r) { return Math.abs(r[2] - y) < 0.5 && Math.hypot(r[0] - x, r[1] - z) < 0.5; })[0]; if (sr0) name = sr0[3];
      var nm = name.toLowerCase();
      if (/wc|toilet|store|st\.|plant|circ|corridor|lift|stair|riser|clean|shower|chang|lobby|void|duct|bin|kitchen|server/.test(nm) && !/class|ict/.test(nm)) return;
      if (/hub|foyer|disp|street|atrium|landing/.test(nm)) return;   // (open circulation: no classroom furniture)
      if (/tank|boiler|plant|switch|elect|kiln|dark ?r|meter|comms|sprinkler|gas/.test(nm)) return;   // (plant rooms: no desk, no display - js/furnish.js puts in the plant)
      // the room's own frame: the rotated wing or the main grid (whichever the nearest wall follows)
      var ang = 0, nr = null;
      // (v270: by a vote of the first wall each way, weighted by its length - not the nearest stub - and a wall square to the turned wing
      //  counts for it too)
      var vote = [0, 0];
      [[1, 0], [-1, 0], [0, 1], [0, -1], [0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707]].forEach(function (v) {
        for (var d = 0.5; d < 9; d += 0.4) { var hw = hitWall(x + v[0] * d, z + v[1] * d, y); if (!hw) continue; var a0 = Math.abs(Math.atan2(hw.sa, hw.ca)), ln = Math.max(hw.hw, hw.hd);
          var tn = [0.314, Math.PI / 2 - 0.314, Math.PI / 2 + 0.314, Math.PI - 0.314].some(function (q) { return Math.abs(a0 - q) < 0.06; }); if (ln > 0.4) vote[tn ? 1 : 0] += Math.min(ln, 6); break; } });
      if (vote[1] > vote[0]) ang = -0.3141592653589793;
      var wings = (S.parts || []).filter(function (p) { if (p.kind !== 'nb') return false; var a = p.ang || 0, c0 = Math.cos(a), s0 = Math.sin(a), lx = x * c0 - z * s0, lz = x * s0 + z * c0;   // (the wing whose floor the label stands on decides, where only one wing's does)
        return p.levels.some(function (M) { return Math.abs(M.y - y) < 0.3 && M.floor.some(function (f) { return lx > f[0] + 0.3 && lx < f[2] - 0.3 && lz > f[1] + 0.3 && lz < f[3] - 0.3; }); }); });
      if (wings.length === 1) ang = wings[0].ang || 0;
      var ca = Math.cos(ang), sa = Math.sin(ang), ex = [ca, -sa], ez = [sa, ca];   // the frame's +x and +z in world
      // the room's extent: five parallel rays each way, the middle distance (a single ray slips out through a doorway)
      // (measured from the label - and where a ray slips out through a doorway or along a glazed wall, from points a little to each side
      //  of it, keeping the reading whose floor area is nearest the schedule's for the room; a big studio may run to 19 m)
      var A0 = (sr0 && sr0[5]) || area || 0, LIM, best = null; if (A0 < 12 || A0 > 400) A0 = 0; LIM = A0 > 150 ? 19 : 15;   // (the drawing's own area figure is sometimes a misread code)
      function rr(x0, z0, dx, dz) { var v = []; [-1.2, -0.6, 0, 0.6, 1.2].forEach(function (o) { v.push(ray(x0 - dz * o, z0 + dx * o, y, dx, dz)[0]); }); v.sort(function (a, b) { return a - b; }); return v[2]; }
      [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5], [1.5, 1.5], [-1.5, 1.5], [1.5, -1.5], [-1.5, -1.5], [3, 0], [-3, 0], [0, 3], [0, -3]].some(function (o, oi) {
        var x0 = x + ex[0] * o[0] + ez[0] * o[1], z0 = z + ex[1] * o[0] + ez[1] * o[1]; if (hitWall(x0, z0, y)) return false;
        var a1 = rr(x0, z0, ex[0], ex[1]), a2 = rr(x0, z0, -ex[0], -ex[1]), a3 = rr(x0, z0, ez[0], ez[1]), a4 = rr(x0, z0, -ez[0], -ez[1]), wx = a1 + a2, wz = a3 + a4;
        if (wx > LIM || wz > LIM || wx * wz < 7) return false;
        var sc = A0 ? -Math.abs(Math.log(wx * wz / A0)) : 0;
        // (a reading whose rays ran out through a doorway into the next room or the corridor - a label in line with a door - is
        //  the room and its neighbour together: Business Studies had taken in the corridor beside it)
        if ([[ex, a1], [[-ex[0], -ex[1]], a2], [ez, a3], [[-ez[0], -ez[1]], a4]].some(function (q) { return throughDoor(x0, z0, q[0][0], q[0][1], q[1], y); })) { sc -= 1; if (oi === 0) { if (!best || sc > best.sc + 0.05) best = { sc: sc, x0: x0, z0: z0, r: [a1, a2, a3, a4] }; return false; } }
        if (!best || sc > best.sc + 0.05) best = { sc: sc, x0: x0, z0: z0, r: [a1, a2, a3, a4] };
        return oi === 0 && (!A0 || sc > -0.35);   // (the label's own reading, when it agrees with the schedule, is kept)
      });
      if (!best) return;
      var wX = best.r[0] + best.r[1], wZ = best.r[2] + best.r[3];
      var cxl = (best.r[0] - best.r[1]) / 2, czl = (best.r[2] - best.r[3]) / 2, cx = best.x0 + ex[0] * cxl + ez[0] * czl, cz = best.z0 + ex[1] * cxl + ez[1] * czl;
      var RM = { name: name, x: cx, z: cz, y: y, ang: ang, wX: wX, wZ: wZ, ex: ex, ez: ez }; ROOMS.push(RM);
      var isClass = /class|graphic|annex|ict|english|science|lab|art|music|business|math|tech|drama|geog|hist|i d|s c|studi|computing|digital|room|teach|seminar|language|french|spanish|irish|re |religi|home|food|textile|design|library/.test(nm) && !/staff|office|hod|rec\. rm|resource|meeting|interview|medic|chill|sen|office|bedroom|sick|fitness|common room|group room|hygiene|cloak|prefects|boardroom|seale|recording|practice|ref\. room|int\. room|^room$|technician|prep room|store|boiler|switch room|tank room|darkroom|kiln room|reprograph|dining|hub|annex/.test(nm);   // (v429: no board or teacher's desk in a technician's or prep room, a store, the plant rooms, the dining room or the hubs - the touch screens are for the classrooms)   // (the plans' teaching rooms only: no board or teacher's desk in a bedroom, a common room or the boardroom)
      var isOffice = /office|hod|staff|meeting|interview|resource|reprograph|medic|head|deputy|bursar|reception|sen/.test(nm);
      var isArt = /art/.test(nm), isICT = /ict|computing|digital|i d|business|it suite|hub/.test(nm);
      // the front wall: one end of the long axis, the one with less glazing
      var longX = wX >= wZ, A = longX ? ex : ez, Bv = longX ? ez : ex, half = (longX ? wX : wZ) / 2, wid = longX ? wZ : wX;
      var e1 = [cx + A[0] * (half - 0.02), cz + A[1] * (half - 0.02)], e2 = [cx - A[0] * (half - 0.02), cz - A[1] * (half - 0.02)];
      var g1 = glassAlong(e1[0] - Bv[0] * wid * 0.4, e1[1] - Bv[1] * wid * 0.4, e1[0] + Bv[0] * wid * 0.4, e1[1] + Bv[1] * wid * 0.4, y);
      var g2 = glassAlong(e2[0] - Bv[0] * wid * 0.4, e2[1] - Bv[1] * wid * 0.4, e2[0] + Bv[0] * wid * 0.4, e2[1] + Bv[1] * wid * 0.4, y);
      var fr = g1 <= g2 ? e1 : e2, inn = g1 <= g2 ? [-A[0], -A[1]] : [A[0], A[1]];   // front wall point, and the way into the room
      var sx = Bv[0], sz = Bv[1], blat = 0, TW = null;
      // (where the plans draw the teacher's wall - the long, shallow unit along one wall, js/data/teach_walls.js - that is the
      //  front, whatever the glazing says: the board hangs over that unit, centred on it)
      var TWv = isClass && BC.TEACH_WALLS && BC.TEACH_WALLS[Math.abs(y) < 0.6 ? 'L00' : Math.abs(y - 4.15) < 0.6 ? 'L01' : '-'];
      (TWv || []).forEach(function (t) {
        var dx = t[0] - cx, dz = t[1] - cz, u = dx * ex[0] + dz * ex[1], v = dx * ez[0] + dz * ez[1];
        if (Math.abs(u) > wX / 2 + 0.6 || Math.abs(v) > wZ / 2 + 0.6) return;
        var ax = t[2] * ex[0] + t[3] * ex[1], az = t[2] * ez[0] + t[3] * ez[1]; if (Math.max(Math.abs(ax), Math.abs(az)) < 0.94) return;
        var n = Math.abs(ax) > Math.abs(az) ? (ax > 0 ? ex : [-ex[0], -ex[1]]) : (az > 0 ? ez : [-ez[0], -ez[1]]), alongX = Math.abs(ax) > Math.abs(az);
        var hn = alongX ? wX / 2 : wZ / 2, dn = -(dx * n[0] + dz * n[1]); if (Math.abs(dn - hn) > 0.7) return;   // (against this room's own wall, facing in)
        if (!TW || t[4] > TW.t[4]) TW = { t: t, n: n, hn: hn, alongX: alongX }; });
      if (TW) {
        inn = [TW.n[0], TW.n[1]]; Bv = TW.alongX ? ez : ex; sx = Bv[0]; sz = Bv[1]; wid = TW.alongX ? wZ : wX; half = TW.hn;
        fr = [cx - inn[0] * (half - 0.02), cz - inn[1] * (half - 0.02)];
        blat = Math.max(-(wid / 2 - 1.15), Math.min(wid / 2 - 1.15, (TW.t[0] - cx) * sx + (TW.t[1] - cz) * sz));
        stats.planFront = (stats.planFront || 0) + 1;
      }
      RM.front = fr; RM.inn = inn; RM.side = [sx, sz]; RM.cls = isClass ? (isArt ? 'art' : isICT ? 'ict' : 'class') : isOffice ? 'office' : 'other';
      // (a board goes only on a stretch of real wall, solid wall behind every part of it, and clear of every doorway - the user found
      //  displays hung across doors and standing off the wall in mid-room: v171)
      function spanOK(lat, w) { for (var k = -w / 2; k <= w / 2 + 1e-6; k += 0.2) { var px = fr[0] + sx * (lat + k), pz = fr[1] + sz * (lat + k);
          if (!hitWall(px - inn[0] * 0.1, pz - inn[1] * 0.1, y) && !hitWall(px - inn[0] * 0.25, pz - inn[1] * 0.25, y)) return false;
          if (nearDoorway(px + inn[0] * 0.3, pz + inn[1] * 0.3, y, 0.3)) return false;
          if (hitWall(px + inn[0] * 0.25, pz + inn[1] * 0.25, y) || hitWall(px + inn[0] * 0.5, pz + inn[1] * 0.5, y)) return false; } return true; }   // (v292: nor a column standing in front of it)
      function clearLat(lat, w) { var lim = Math.max(0, wid / 2 - w / 2 - 0.1); for (var o = 0; o <= 2 * lim + 1e-6; o += 0.25) { var c1 = lat + o, c2 = lat - o;
          if (Math.abs(c1) <= lim && spanOK(c1, w)) return c1; if (o && Math.abs(c2) <= lim && spanOK(c2, w)) return c2; } return null; }
      if (isClass) {
        stats.rooms++;
        var blat2 = clearLat(blat, 2.05); if (blat2 === null) stats.noBoard = (stats.noBoard || 0) + 1; else blat = blat2;
        var noBoard = blat2 === null;
        var fw = [fr[0] + inn[0] * 0.03 + sx * blat, fr[1] + inn[1] * 0.03 + sz * blat];
        // (v331) the touch screen hangs on the real face of the wall - found by feeling for it, not taken from the room's drawn outline,
        //  which can lie a few centimetres in the wall or out in the room - and only where all of it, rails and all, has solid wall
        //  behind it, nothing standing in front of it and no doorway beside it: tried along the wall from the drawn spot outwards
        var CLf = BC.CLS && BC.CLS.ready ? BC.CLS : null, panelAt = null, panelLow = true;
        function faceAt(px, pz) { var hit = null; for (var t = -0.3; t < 0.9; t += 0.01) { var qx = px + inn[0] * (0.6 - t), qz = pz + inn[1] * (0.6 - t);
            if (CLf.kindAt(cols, qx, qz, y + 1.5) === 1 && CLf.kindAt(cols, qx, qz, y + 1.0) === 1) { hit = [qx + inn[0] * 0.01, qz + inn[1] * 0.01]; break; } } return hit; }
        if (CLf && !noBoard) {
          var lims = Math.max(0, wid / 2 - 1.08), latTry = [blat]; for (var lk = 0.25; lk <= 2 * lims + 1e-6; lk += 0.25) { latTry.push(blat + lk, blat - lk); }
          var panelSz = null;
          [[1.96, 1.16], [1.74, 1.03], [1.52, 0.91]].some(function (SZ) { return latTry.some(function (lat) { if (Math.abs(lat) > lims + (1.96 - SZ[0]) / 2 + 1e-6) return false; var f0 = faceAt(fr[0] + sx * lat, fr[1] + sz * lat); if (!f0) return false;
            if (CLf.fits(cols, DWAYS, f0, inn, SZ[0] + 0.06, y + 0.8, y + 0.94 + SZ[1] + 0.03, y, { front: [0.012, 0.04, 0.07, 0.1, 0.13], back: 0.03 })) return false;
            panelAt = f0; panelSz = SZ; blat = lat; return true; }); });   // (86 inch where it fits, else a 75 or a 65)
          if (!panelAt) { noBoard = true; stats.noPanel = (stats.noPanel || 0) + 1; (BC.__noPanel = BC.__noPanel || []).push([name, +cx.toFixed(1), +cz.toFixed(1), y]); }
          else { fw = [panelAt[0] + inn[0] * 0.03, panelAt[1] + inn[1] * 0.03];
            [-0.66, -0.42, 0, 0.42, 0.66].forEach(function (k) { for (var hy = 0.1; hy < 0.8; hy += 0.15) if (CLf.kindAt(cols, panelAt[0] + sx * k + inn[0] * 0.12, panelAt[1] + sz * k + inn[1] * 0.12, y + hy)) panelLow = false; }); } }
        if (TW) {   // the teacher's wall unit itself, as long and deep as drawn (kept out of any doorway's way)
          var tL = Math.min(TW.t[4], wid - 0.3), tS = Math.max(0.3, Math.min(0.6, TW.t[5])), tl = Math.max(-(wid / 2 - tL / 2 - 0.1), Math.min(wid / 2 - tL / 2 - 0.1, (TW.t[0] - cx) * sx + (TW.t[1] - cz) * sz));
          var tc = [fr[0] + inn[0] * (tS / 2 + 0.02) + sx * tl, fr[1] + inn[1] * (tS / 2 + 0.02) + sz * tl], tda = Math.atan2(-sz, sx);
          while (tL > 1.2 && [-1, -0.5, 0, 0.5, 1].some(function (k) { return nearDoorway(tc[0] + sx * k * tL / 2 + inn[0] * tS / 2, tc[1] + sz * k * tL / 2 + inn[1] * tS / 2, y, 0.35); })) {
            var lo = [tc[0] - sx * tL / 2, tc[1] - sz * tL / 2], hi = [tc[0] + sx * tL / 2, tc[1] + sz * tL / 2], cut = nearDoorway(lo[0] + inn[0] * tS / 2, lo[1] + inn[1] * tS / 2, y, 0.35) ? 1 : -1;
            tL -= 0.3; tc = [tc[0] + sx * cut * 0.15, tc[1] + sz * cut * 0.15]; }
          if (tL > 1.2) {
            FB.add(PRIMS.topSides, M4.trs(tc[0], y + 0.37, tc[1], tda, tL, 0.74, tS), hex('#dcd8cf'), MT.paint);
            FB.add(PRIMS.topSides, M4.trs(tc[0], y + 0.755, tc[1], tda, tL + 0.02, 0.03, tS + 0.02), hex('#7c7f84'), MT.tile);
            for (var dk = -tL / 2 + 0.3; dk < tL / 2 - 0.2; dk += 0.6) quad(FB, [tc[0] + sx * dk + inn[0] * (tS / 2 + 0.003), tc[1] + sz * dk + inn[1] * (tS / 2 + 0.003)], sx, sz, 0.56, 0.66, y + 0.05, hex('#cfcac0'), MT.paint, inn[0], inn[1]);
            ctx.cols.add(tc[0], tc[1], tL / 2, tS / 2, tda, y, y + 0.77, 7); stats.twall = (stats.twall || 0) + 1;
          }
        }
        if (!noBoard) {
        if (BC.CLS && BC.CLS.ready) {   // (v330) the interactive touch screen on its wall lift, its slides running through the lesson: js/classroom.js
          BC.CLS.panel(FB, { o: panelAt, n: inn, y: y, sj: BC.CLS.subj(name), seed: Math.abs(Math.round(fw[0] * 3 + fw[1] * 7)), low: panelLow, W: panelSz[0], H: panelSz[1] });
        } else {
        quad(FB, fw, sx, sz, 1.95, 1.12, y + 0.98, BLACK, MT.glass, inn[0], inn[1]);                                   // interactive display
        // (switched on: a lit lesson slide with its title bar, and a pen tray under it - walk up to it to use it: js/play.js)
        var fs = [fw[0] + inn[0] * 0.006, fw[1] + inn[1] * 0.006];   // (v235: 3 mm clear of its frame, not 1 - layers that close flickered from the back of a room)
        quad(FB, fs, sx, sz, 1.83, 0.98, y + 1.05, hex('#e9f0f7', 0.55), MT.paint, inn[0], inn[1]);
        quad(FB, [fs[0] + inn[0] * 0.002, fs[1] + inn[1] * 0.002], sx, sz, 1.83, 0.16, y + 1.87, hex('#1f5fa8', 0.6), MT.paint, inn[0], inn[1]);
        [-0.5, 0.1].forEach(function (k) { quad(FB, [fs[0] + inn[0] * 0.002 + sx * k, fs[1] + inn[1] * 0.002 + sz * k], sx, sz, 0.7, 0.05, y + 1.55, hex('#5b6b7c', 0.4), MT.paint, inn[0], inn[1]); quad(FB, [fs[0] + inn[0] * 0.002 + sx * k, fs[1] + inn[1] * 0.002 + sz * k], sx, sz, 0.55, 0.04, y + 1.4, hex('#8a98a6', 0.4), MT.paint, inn[0], inn[1]); });
        FB.add(PRIMS.topSides, M4.trs(fw[0] + inn[0] * 0.05, y + 0.95, fw[1] + inn[1] * 0.05, Math.atan2(-sz, sx), 1.6, 0.04, 0.09), DARK, MT.metal);
        }
        (BC.BOARDS = BC.BOARDS || []).push({ x: fw[0] + inn[0] * 1.0, z: fw[1] + inn[1] * 1.0, y: y, fx: fw[0], fz: fw[1], room: name });
        if (!(BC.CLS && BC.CLS.ready)) quad(FB, [fw[0] + inn[0] * 0.003, fw[1] + inn[1] * 0.003], sx, sz, 2.03, 1.2, y + 0.94, DARK, MT.paint, inn[0], inn[1]);
        }
        if (wid > 5.5 && !noBoard) [-1, 1].forEach(function (s) { var p = [fw[0] + sx * s * 1.75, fw[1] + sz * s * 1.75]; if (Math.abs(blat + s * 1.75) + 0.75 > wid / 2 || !spanOK(blat + s * 1.75, 1.4)) return;
          if (CLf) { var fq = faceAt(fr[0] + sx * (blat + s * 1.75), fr[1] + sz * (blat + s * 1.75)); if (!fq || CLf.fits(cols, DWAYS, fq, inn, 1.42, y + 0.92, y + 2.13, y, { front: [0.02, 0.05], back: 0.03 })) return; p = [fq[0] + inn[0] * 0.03, fq[1] + inn[1] * 0.03]; }   // (v331: on the wall's real face, all of it on solid wall)
          quad(FB, p, sx, sz, 1.3, 1.15, y + 0.95, WHITE, MT.paint, inn[0], inn[1]); quad(FB, [p[0] - inn[0] * 0.004, p[1] - inn[1] * 0.004], sx, sz, 1.38, 1.23, y + 0.91, FRAME, MT.metal, inn[0], inn[1]);
          BC.WBOARDS.push({ x: p[0], z: p[1], y: y, n: [inn[0], inn[1]], u: [sx, sz], s: s, room: name }); });   // (v262: the side whiteboards, for the homework written on them - js/lore.js)
        // the teacher's desk at the front, to one side, its monitor and chair
        // (to one side of the front - whichever side, and how far over, keeps it and its chair out of every doorway's way)
        var dp = null, da = Math.atan2(sx, sz);
        // (every classroom has one: the first try keeps a metre from any doorway; if nowhere at the front allows that, 0.6 m, then a
        //  little further into the room)
        [[1.7, 1.35, 3.4], [1.3, 1.35, 3.4], [1.0, 1.35, 3.4], [0.6, 1.35, 3.0], [0.6, 2.2, 3.0]].some(function (P2) { return [0.26, -0.26, 0.34, -0.34, 0.12, -0.12, 0.4, -0.4, 0].some(function (k) {   // (v270: well clear of the doorways first - it had stood in the ICT room's way in)
          var q = [fr[0] + inn[0] * P2[1] + sx * wid * k, fr[1] + inn[1] * P2[1] + sz * wid * k], pts = [q, [q[0] - inn[0] * 0.75, q[1] - inn[1] * 0.75]];
          [-1, 1].forEach(function (e) { [-1, 1].forEach(function (f) { pts.push([q[0] + sx * e * 0.85 + inn[0] * f * 0.45, q[1] + sz * e * 0.85 + inn[1] * f * 0.45]); }); });
          if (info.inGP && pts.some(function (p) { return info.inGP(p[0], p[1], y); })) return false;
          if (pts.some(function (p) { return nearDoorway(p[0], p[1], y, P2[0]); })) return false;   // (nor beside any doorway the plans draw, tagged or not)
          if (pts.some(function (p) { return !!hitWall(p[0], p[1], y); })) return false;
          if (ray(q[0], q[1], y, sx, sz)[0] + ray(q[0], q[1], y, -sx, -sz)[0] < P2[2] || ray(q[0], q[1], y, inn[0], inn[1])[0] + ray(q[0], q[1], y, -inn[0], -inn[1])[0] < P2[2]) return false;   // (nor in a corridor - a teacher's desk is never in a 2 m passage)
          dp = q; return true; }); });
        stats.tdesk = (stats.tdesk || 0) + (dp ? 1 : 0); if (!dp) (stats.tmiss = stats.tmiss || []).push(name);
        if (dp) RM.desk = dp;   // (where the teacher sits: js/play.js stands each one at their own desk)
        if (dp && /ict|computing|digital|it suite|computer/.test(nm)) {   // the ICT teacher's desk: a proper battle station
          var nS = Math.hypot(sx, sz) || 1, nN = Math.hypot(inn[0], inn[1]) || 1, S2 = [sx / nS, sz / nS], N2 = [inn[0] / nN, inn[1] / nN];
          var G = function (a, b) { return [dp[0] + S2[0] * a + N2[0] * b, dp[1] + S2[1] * a + N2[1] * b]; };
          var ryOf = function (v) { return Math.atan2(-v[1], v[0]); };
          var gb = function (a, b, y0, y1, v, len, dep, col, mat) { var q = G(a, b); FB.add(PRIMS.topSides, M4.trs(q[0], (y0 + y1) / 2, q[1], ryOf(v), len, y1 - y0, dep), col, mat || MT.paint); };
          var RGB = ['#ff2bd6', '#7b2bff', '#2b7bff', '#00e5ff', '#00ff9c', '#c6ff00', '#ffb300', '#ff3d3d'].map(hex);
          // the desk: black top with a glowing RGB strip along its front edge, steel legs
          gb(0, 0, y + 0.70, y + 0.74, S2, 1.7, 0.8, hex('#17191d'), MT.gloss);
          for (var e2 = 0; e2 < 8; e2++) gb(-0.84 + e2 * 0.21 + 0.105, 0.405, y + 0.705, y + 0.725, S2, 0.21, 0.012, RGB[e2]);
          [-0.8, 0.8].forEach(function (a) { [-0.34, 0.34].forEach(function (b) { gb(a, b, y, y + 0.7, S2, 0.05, 0.05, hex('#3a3f46'), MT.metal); }); });
          gb(0, 0.0, y + 0.741, y + 0.744, S2, 1.2, 0.5, hex('#1c1030'));                                         // the desk mat, purple-edged
          gb(0, 0.25, y + 0.742, y + 0.745, S2, 1.2, 0.012, hex('#a020f0')); gb(0, -0.25, y + 0.742, y + 0.745, S2, 1.2, 0.012, hex('#a020f0'));
          // three monitors on one arm: the middle square to the teacher, the outer two angled in round the chair
          gb(0, 0.3, y + 0.74, y + 0.76, S2, 0.36, 0.2, hex('#2a2d31'), MT.metal); gb(0, 0.3, y + 0.76, y + 1.06, S2, 0.05, 0.05, hex('#2a2d31'), MT.metal);
          gb(0, 0.3, y + 1.04, y + 1.07, S2, 1.6, 0.04, hex('#2a2d31'), MT.metal);
          var t3 = 0.45, MON = [[0, 0.24, S2, [-N2[0], -N2[1]]], [-0.63, 0.13, [S2[0] * Math.cos(t3) + N2[0] * Math.sin(t3), S2[1] * Math.cos(t3) + N2[1] * Math.sin(t3)], [S2[0] * Math.sin(t3) - N2[0] * Math.cos(t3), S2[1] * Math.sin(t3) - N2[1] * Math.cos(t3)]],
                                [0.63, 0.13, [S2[0] * Math.cos(t3) - N2[0] * Math.sin(t3), S2[1] * Math.cos(t3) - N2[1] * Math.sin(t3)], [-S2[0] * Math.sin(t3) - N2[0] * Math.cos(t3), -S2[1] * Math.sin(t3) - N2[1] * Math.cos(t3)]]];
          MON.forEach(function (M, mi) { var c0 = G(M[0], M[1]), v = M[2], nv = M[3], ry = ryOf(v), yc = y + 1.12;
            FB.add(PRIMS.topSides, M4.trs(c0[0], yc, c0[1], ry, 0.62, 0.38, 0.025), hex('#0b0c0f'), MT.gloss);   // the panel
            var px = function (u, h, w, hh, col) { var q = [c0[0] + v[0] * u + nv[0] * 0.016, c0[1] + v[1] * u + nv[1] * 0.016]; FB.add(PRIMS.topSides, M4.trs(q[0], yc + h, q[1], ry, w, hh, 0.004), col, MT.paint); };
            px(0, 0, 0.58, 0.34, hex(mi === 1 ? '#03140a' : '#0d1117'));
            if (mi === 0) {   // the middle: code - an editor, its lines in syntax colours, a tab bar and the line numbers
              px(0, 0.155, 0.58, 0.025, hex('#21262d')); px(-0.27, -0.01, 0.03, 0.3, hex('#161b22'));
              for (var l3 = 0; l3 < 11; l3++) { var ind = [0, 1, 2, 2, 3, 2, 1, 2, 3, 1, 0][l3] * 0.03, ln = [0.22, 0.3, 0.18, 0.34, 0.12, 0.26, 0.2, 0.31, 0.15, 0.24, 0.1][l3];
                px(-0.24 + ind + ln / 2, 0.12 - l3 * 0.025, ln * 0.4, 0.011, hex(['#ff7b72', '#d2a8ff', '#79c0ff', '#a5d6ff', '#7ee787', '#ffa657'][l3 % 6]));
                px(-0.24 + ind + ln * 0.4 + ln * 0.3, 0.12 - l3 * 0.025, ln * 0.6, 0.011, hex(['#c9d1d9', '#79c0ff', '#a5d6ff', '#ffa657', '#d2a8ff', '#7ee787'][(l3 + 2) % 6])); } }
            else if (mi === 1) {   // the left: a terminal, green on black, a cursor at the prompt
              for (var l4 = 0; l4 < 12; l4++) { var ln4 = [0.3, 0.42, 0.22, 0.5, 0.36, 0.14, 0.44, 0.28, 0.4, 0.2, 0.33, 0.08][l4]; px(-0.27 + ln4 / 2, 0.145 - l4 * 0.026, ln4, 0.012, hex(l4 % 4 === 0 ? '#7CFFB2' : '#22d36b')); }
              px(-0.17, 0.145 - 12 * 0.026, 0.02, 0.016, hex('#b6ffd0')); }
            else {   // the right: the school network - a dashboard of glowing bars and a node map
              for (var b3 = 0; b3 < 7; b3++) { var hb3 = [0.08, 0.14, 0.11, 0.2, 0.16, 0.24, 0.18][b3]; px(-0.25 + b3 * 0.04, -0.14 + hb3 / 2, 0.026, hb3, RGB[(b3 + 2) % 8]); }
              [[0.08, 0.08], [0.2, 0.12], [0.14, -0.02], [0.24, -0.06], [0.06, -0.1], [0.18, -0.13]].forEach(function (nq, k3) { px(nq[0], nq[1], 0.028, 0.028, RGB[(k3 * 3) % 8]); });
              px(0.0, 0.15, 0.56, 0.02, hex('#1f6feb')); } });
          // an RGB mechanical keyboard, a mouse, headphones on their stand, the PC with its glass side and glowing fans
          gb(-0.05, -0.18, y + 0.745, y + 0.77, S2, 0.44, 0.15, hex('#101114'));
          for (var r4 = 0; r4 < 5; r4++) for (var k4 = 0; k4 < 8; k4++) gb(-0.255 + k4 * 0.0585, -0.24 + r4 * 0.03, y + 0.77, y + 0.785, S2, 0.048, 0.022, RGB[(k4 + r4) % 8]);
          gb(0.3, -0.18, y + 0.745, y + 0.775, S2, 0.065, 0.11, hex('#15161a')); gb(0.3, -0.21, y + 0.775, y + 0.78, S2, 0.012, 0.03, hex('#00e5ff'));
          gb(0.72, 0.28, y + 0.74, y + 0.75, S2, 0.12, 0.12, hex('#2a2d31'), MT.metal); gb(0.72, 0.28, y + 0.75, y + 1.02, S2, 0.02, 0.02, hex('#2a2d31'), MT.metal);
          gb(0.72, 0.28, y + 0.96, y + 1.04, S2, 0.04, 0.2, hex('#111216')); gb(0.72, 0.18, y + 0.86, y + 0.98, S2, 0.06, 0.04, hex('#ff2bd6')); gb(0.72, 0.38, y + 0.86, y + 0.98, S2, 0.06, 0.04, hex('#ff2bd6'));
          gb(-0.55, 0.05, y, y + 0.48, S2, 0.22, 0.46, hex('#0e0f12'), MT.gloss);                                         // the tower under the desk
          [0.12, 0.27, 0.42].forEach(function (hq, i3) { var q = G(-0.55, 0.05 - 0.235); FB.add(P.cyl(14, 1, 1, true), M4.trs(q[0], y + hq, q[1], ryOf(S2), 0.11, 0.004, 0.11, Math.PI / 2), RGB[(i3 * 2 + 1) % 8], MT.paint); });
          // the desk's toys: a rubber duck for debugging, a tiny computer board, a mug, a puzzle cube
          gb(-0.7, -0.05, y + 0.74, y + 0.8, S2, 0.08, 0.07, hex('#ffd400')); gb(-0.7, -0.07, y + 0.8, y + 0.845, S2, 0.05, 0.05, hex('#ffd400')); gb(-0.7, -0.105, y + 0.81, y + 0.825, S2, 0.025, 0.025, hex('#ff7a00'));
          gb(0.5, 0.05, y + 0.74, y + 0.755, S2, 0.085, 0.056, hex('#1f7a3a')); gb(0.5, 0.05, y + 0.755, y + 0.77, S2, 0.02, 0.02, hex('#c0c0c0'), MT.metal);
          var mg = G(0.55, -0.15); FB.add(P.cyl(12, 1, 1, true), M4.trs(mg[0], y + 0.79, mg[1], 0, 0.045, 0.1, 0.045), hex('#2b2d31'), MT.gloss);
          gb(-0.45, 0.2, y + 0.74, y + 0.79, S2, 0.05, 0.05, hex('#e53935')); gb(-0.45, 0.2, y + 0.79, y + 0.795, S2, 0.05, 0.05, hex('#43a047'));
          // a gaming chair: black, with neon stripes up its back
          var cp2 = G(0, -0.78), bk = G(0, -1.03);
          FB.add(PRIMS.topSides, M4.trs(cp2[0], y + 0.48, cp2[1], ryOf(S2), 0.54, 0.08, 0.52), hex('#141518'), MT.fabric);
          FB.add(PRIMS.topSides, M4.trs(bk[0], y + 0.92, bk[1], ryOf(S2), 0.54, 0.8, 0.07), hex('#141518'), MT.fabric);
          [-0.16, 0.16].forEach(function (a) { var q = G(a, -0.985); FB.add(PRIMS.topSides, M4.trs(q[0], y + 0.92, q[1], ryOf(S2), 0.05, 0.74, 0.01), hex('#00e5ff'), MT.paint); });
          FB.add(P.cyl(6, 1, 1, false), M4.trs(cp2[0], y + 0.24, cp2[1], 0, 0.06, 0.46, 0.06), DARK, MT.metal);
          ctx.cols.add(dp[0], dp[1], 0.86, 0.42, ryOf(S2), y, y + 0.76, 7); (BC.__geek = BC.__geek || []).push([nm, dp[0], dp[1], y, N2[0], N2[1]]);
        } else if (dp) {
        // (v268: modelled - a softened laminate top on a steel frame, a drawer pedestal with its handles, a slim monitor facing the
        //  teacher with keyboard and mouse in front of it, and a task chair on castors)
        var MD = BC.MODELS, nI = Math.hypot(inn[0], inn[1]) || 1, ix = inn[0] / nI, iz = inn[1] / nI, toT = Math.atan2(iz, -ix), toD = Math.atan2(-iz, ix);
        var dW = da + Math.PI / 2;   // (wide across the front of the room, the teacher behind it)
        FB.add(MD.rbox(1.5, 0.035, 0.75, 0.008, 1), M4.trs(dp[0], y + 0.705, dp[1], dW, 1, 1, 1), DESK, MT.veneer);
        FB.add(MD.deskFrame(0.75, 1.5, 0.705), M4.trs(dp[0], y, dp[1], dW, 1, 1, 1), hex('#3b3f45'), MT.metal);
        var pd = [dp[0] + sx * 0.47, dp[1] + sz * 0.47]; FB.add(MD.rbox(0.42, 0.65, 0.68, 0.006, 1), M4.trs(pd[0], y + 0.02, pd[1], dW, 1, 1, 1), hex('#d9d6cf'), MT.paint);      // pedestal drawers (v416: between the legs, its end clear of the frame's end rail and its top under the rails - its end had been in the same plane as the rail and the leg faces, and flickered)
        [0.17, 0.38, 0.6].forEach(function (hy) { var hq = [pd[0] - ix * 0.352, pd[1] - iz * 0.352]; FB.add(P.box(), M4.trs(hq[0], y + hy, hq[1], toT, 0.012, 0.014, 0.12), hex('#8d939a'), MT.metal);
          FB.add(P.box(), M4.trs(pd[0] - ix * 0.342, y + hy - 0.075, pd[1] - iz * 0.342, toT, 0.004, 0.004, 0.38), hex('#9a978f'), MT.paint); });
        var mp = [dp[0] + ix * 0.2, dp[1] + iz * 0.2], kp = [dp[0] - ix * 0.12, dp[1] - iz * 0.12], PSD = BC.PROPSYS;
        // (v333) the free models where there are any: the computer (screen, keyboard and mouse), the office chair, a bin, and on the desk a
        //  globe in a geography room or a row of books anywhere else
        if (PSD && PSD.has('computer') && PSD.has('taskchair')) {
          PSD.put('computer', dp[0] + ix * 0.04, y + 0.74, dp[1] + iz * 0.04, toT, 1, 'computer#far');
          var chq = [dp[0] - inn[0] * 0.75, dp[1] - inn[1] * 0.75]; PSD.put('taskchair', chq[0], y, chq[1], toD, 1, 'taskchair#far');
          if ((/geog/.test(nm) || Math.round(Math.abs(dp[0] * 7 + dp[1] * 3)) % 6 === 0) && PSD.has('globe')) PSD.put('globe', dp[0] + sx * 0.5 + ix * 0.12, y + 0.74, dp[1] + sz * 0.5 + iz * 0.12, toD + 0.6, 1);
          else if (PSD.has('books')) PSD.put('books', dp[0] + sx * 0.5 + ix * 0.22, y + 0.74, dp[1] + sz * 0.5 + iz * 0.22, toD, 0.9);
          if (MD.deskClutter) MD.place(FB, hex, MT, MD.deskClutter(Math.round(Math.abs(dp[0] * 3 + dp[1])) % 9), dp[0] - sx * 0.45, y + 0.74, dp[1] - sz * 0.45, toT);
          var wbq = [dp[0] + sx * 0.98 - inn[0] * 0.2, dp[1] + sz * 0.98 - inn[1] * 0.2];
          if (PSD.has('bin')) PSD.put('bin', wbq[0], y, wbq[1], toD, 0.7); else if (MD.wasteBin) MD.place(FB, hex, MT, MD.wasteBin(), wbq[0], y, wbq[1], 0);
          ctx.cols.add(dp[0], dp[1], 0.7, 0.33, dW, y, y + 0.76, 7);
        } else {
        FB.add(MD.monitorBody(), M4.trs(mp[0], y + 0.74, mp[1], toT, 1, 1, 1), hex('#1b1d20'), MT.plastic); FB.add(MD.monitorFace(), M4.trs(mp[0], y + 0.74, mp[1], toT, 1, 1, 1), hex('#0d141c'), MT.glass);
        FB.add(MD.keyboard(), M4.trs(kp[0], y + 0.74, kp[1], toT, 1, 1, 1), hex('#24272b'), MT.plastic); FB.add(MD.keys(), M4.trs(kp[0], y + 0.74, kp[1], toT, 1, 1, 1), hex('#4a4e54'), MT.plastic);
        var chp = [dp[0] - inn[0] * 0.75, dp[1] - inn[1] * 0.75];
        FB.add(MD.officeSeat(), M4.trs(chp[0], y, chp[1], toD, 1, 1, 1), hex('#2b3440'), MT.fabric); FB.add(MD.officeFrame(), M4.trs(chp[0], y, chp[1], toD, 1, 1, 1), hex('#1d1f22'), MT.plastic);
        if (MD.deskClutter) { var dcp = [dp[0] - sx * 0.45, dp[1] - sz * 0.45]; MD.place(FB, hex, MT, MD.deskClutter(Math.round(Math.abs(dp[0] * 3 + dp[1])) % 9), dcp[0], y + 0.74, dcp[1], toT);   // (v269: the teacher's paperwork, mug and pens)
          MD.place(FB, hex, MT, MD.wasteBin(), dp[0] + sx * 0.98 - inn[0] * 0.2, y, dp[1] + sz * 0.98 - inn[1] * 0.2, 0); }
        ctx.cols.add(dp[0], dp[1], 0.7, 0.33, dW, y, y + 0.76, 7);
        } }
      }
      if (isOffice || (isClass && !BC.wallDisplays)) {   // (the teaching rooms' own subject displays: js/displays.js)
        // displays and work on the side walls (framed paintings in the art rooms)
        [-1, 1].forEach(function (s) {
          var wallp = [cx + Bv[0] * s * (wid / 2 - 0.03), cz + Bv[1] * s * (wid / 2 - 0.03)], nI = [-Bv[0] * s, -Bv[1] * s], L2 = longX ? wX : wZ;
          if (glassAlong(wallp[0] - A[0] * L2 * 0.4, wallp[1] - A[1] * L2 * 0.4, wallp[0] + A[0] * L2 * 0.4, wallp[1] + A[1] * L2 * 0.4, y) > 3) return;   // (the window wall)
          var n = Math.max(1, Math.floor(L2 / 1.6)) - 1;
          for (var i = 0; i < n; i++) {
            var off = -L2 / 2 + 1.2 + i * (L2 - 2.4) / Math.max(1, n - 1), p = [wallp[0] + A[0] * off, wallp[1] + A[1] * off], h = (k * 7 + i * 3) % 9;
            if (hitWall(p[0] + nI[0] * 0.3, p[1] + nI[1] * 0.3, y)) continue;
            // (only on a wall: solid right behind it, across its whole width - not hung in the air of a corridor or a doorway)
            var bw = isArt ? 0.5 : 0.36, back = [-0.1, -0.25].map(function (dd) { return [-bw, 0, bw].every(function (e) { return hitWall(p[0] + nI[0] * dd + A[0] * e, p[1] + nI[1] * dd + A[1] * e, y); }); });
            if (!back[0] && !back[1]) continue;
            if (!back[0]) p = [p[0] - nI[0] * 0.15, p[1] - nI[1] * 0.15];
            if (isArt) { quad(FB, p, A[0], A[1], 0.9, 0.7, y + 1.35, hex('#6b4e2e'), MT.wood, nI[0], nI[1]);
              for (var q = 0; q < 6; q++) { var pp = [p[0] + A[0] * (((q * 0.37 + h * 0.11) % 0.7) - 0.35) + nI[0] * 0.005, p[1] + A[1] * (((q * 0.37 + h * 0.11) % 0.7) - 0.35) + nI[1] * 0.005];
                quad(FB, pp, A[0], A[1], 0.12 + (q % 3) * 0.08, 0.1 + ((q + h) % 4) * 0.08, y + 1.42 + ((q * 0.23 + h * 0.07) % 0.4), POSTER[(q + h) % POSTER.length], MT.paint, nI[0], nI[1]); } }
            else { quad(FB, p, A[0], A[1], 0.62, 0.86, y + 1.25, POSTER[h], MT.paint, nI[0], nI[1]);
              quad(FB, [p[0] + nI[0] * 0.004, p[1] + nI[1] * 0.004], A[0], A[1], 0.48, 0.1, y + 1.95, WHITE, MT.paint, nI[0], nI[1]);
              quad(FB, [p[0] + nI[0] * 0.004, p[1] + nI[1] * 0.004], A[0], A[1], 0.5, 0.42, y + 1.4, hex('#eeeae0'), MT.paint, nI[0], nI[1]); }
          }
        });
      }
      // (an office's desk and monitor come with its furniture - furnish.js)
      if (isICT) stats.ict++;
      ROOMS[ROOMS.length - 1].ict = isICT;
    });
    // (the plans' own desks are not used: every room is furnished afresh by js/furnish.js)
    // ---- doors: every doorway the plans give gets its leaf (or pair), and a sign with the room's name beside the nearest one ----
    // (a store's or cleaners' store's door is a different door: painted steel, shut, a STORE sign on it - searching it is worth a little)
    var STORES = (S.rooms || []).filter(function (r) { return (/\b(stores?|storage|st\.?|clnr|cleaners?'?|equip\.?|cov|prot\.?)(\b|$)/i.test(r[3]) || /switch room|boiler room|tank room|plant room/i.test(r[3])) && !/staff|stair|street|office/i.test(r[3]); });   // (and the plant rooms: locked)
    // (a store the drawing gives no extent for: measured from its tag - four rays out to its walls along the wing's own axes, the middle
    //  of five parallel rays each way so a doorway does not let one slip out - and kept only if it comes out the size the schedule gives)
    STORES.forEach(function (r) { if (r[4]) { r.box = { c: [(r[4][0] + r[4][2]) / 2, (r[4][1] + r[4][3]) / 2], ex: [1, 0], ez: [0, 1], hx: (r[4][2] - r[4][0]) / 2, hz: (r[4][3] - r[4][1]) / 2 }; return; }
      var x = r[0], z = r[1], y = r[2], best = null;
      [0, -0.3141592653589793].forEach(function (ang) { var ex = [Math.cos(ang), -Math.sin(ang)], ez = [Math.sin(ang), Math.cos(ang)];
        function med(dx, dz) { var v = []; [-0.5, -0.25, 0, 0.25, 0.5].forEach(function (o) { v.push(ray(x - dz * o, z + dx * o, y, dx, dz)[0]); }); v.sort(function (a, b) { return a - b; }); return v[2]; }
        var a1 = med(ex[0], ex[1]), a2 = med(-ex[0], -ex[1]), b1 = med(ez[0], ez[1]), b2 = med(-ez[0], -ez[1]), A = (a1 + a2) * (b1 + b2);
        var err = r[5] ? Math.abs(A - r[5]) / r[5] : (A < 40 ? 0 : 9);
        if (a1 + a2 < 12 && b1 + b2 < 12 && (!best || err < best.err)) best = { err: err, c: [x + ex[0] * (a1 - a2) / 2 + ez[0] * (b1 - b2) / 2, z + ex[1] * (a1 - a2) / 2 + ez[1] * (b1 - b2) / 2], ex: ex, ez: ez, hx: (a1 + a2) / 2, hz: (b1 + b2) / 2 }; });
      if (best && best.err < 0.45) r.box = best; });
    function inBox(B, x, z) { var dx = x - B.c[0], dz = z - B.c[1], u = dx * B.ex[0] + dz * B.ex[1], v = dx * B.ez[0] + dz * B.ez[1]; return Math.abs(u) < B.hx + 0.05 && Math.abs(v) < B.hz + 0.05; }
    var HUBS = (S.rooms || []).filter(function (r) { return /ICT Hub/.test(r[3] || ''); }).map(function (r) { return { r: r, b: r[4] ? { c: [(r[4][0] + r[4][2]) / 2, (r[4][1] + r[4][3]) / 2], ex: [1, 0], ez: [0, 1], hx: (r[4][2] - r[4][0]) / 2, hz: (r[4][3] - r[4][1]) / 2 } : null }; });
    function hubAt(fit, y) { var nx = Math.sin(fit.a), nz = Math.cos(fit.a);
      for (var s2 = -1; s2 <= 1; s2 += 2) { var px = fit.x + nx * s2 * 0.9, pz = fit.z + nz * s2 * 0.9, qx = fit.x - nx * s2 * 0.9, qz = fit.z - nz * s2 * 0.9;
        for (var i = 0; i < HUBS.length; i++) { var r = HUBS[i].r, b = HUBS[i].b; if (Math.abs(r[2] - y) > 0.5) continue;
          var inP = b ? inBox(b, px, pz) : Math.hypot(r[0] - px, r[1] - pz) < 1.6, inQ = b ? inBox(b, qx, qz) : Math.hypot(r[0] - qx, r[1] - qz) < 1.6;
          if (inP && !inQ) return { side: s2, r: r }; } } return null; }
    function storeAt(fit, y) {
      var nx = Math.sin(fit.a), nz = Math.cos(fit.a);
      for (var s2 = -1; s2 <= 1; s2 += 2) { var px = fit.x + nx * s2 * 0.9, pz = fit.z + nz * s2 * 0.9, qx = fit.x - nx * s2 * 0.9, qz = fit.z - nz * s2 * 0.9;
        for (var i = 0; i < STORES.length; i++) { var r = STORES[i], b = r.box; if (Math.abs(r[2] - y) > 0.5) continue;
          if (!b) continue;   // (only a store whose extent is known: a guess at its size would shut corridor doors)
          var inP = inBox(b, px, pz), inQ = inBox(b, qx, qz);
          if (inP && !inQ) return { name: r[3], side: s2 }; } }
      return null; }
    function headAt(x, z, y) { return cols.near(x, z).some(function (c) { if ((c.kind !== 1 && c.kind !== 2) || c.y0 > y + 2.5 || c.y1 < y + 2.5) return false; var l = cols.local(c, x, z); return Math.abs(l[0]) <= c.hw + 0.06 && Math.abs(l[1]) <= c.hd + 0.06; }); }
    // rooms the school uses as locked stores, whatever the plans name them: the two small rooms off the corridor between the Dining
    //  Room's WCs (the plans' 'D. WC' L00_029 and L00_030)
    //  and the General Office's own small offices (doors ID00-0009 and -0010 off it, -0002 off the foyer): shut, someone busy inside
    var FORCED = [[-43.16, -73.03, 0, 'Accessible WC', -44.66, -73.03], [-43.16, -71.15, 0, 'Accessible WC', -44.66, -71.15],
      [-35.5, -40.3, 0, 'Office', -35.5, -41.8, 1], [-33.45, -40.3, 0, 'Office', -33.45, -41.8, 1], [-38.0, -41.35, 0, 'Office', -37.0, -41.35, 1],
      //  the music block: the Instrument
      //  Store's three doors (0033, 0034, 0036), the Desk Store's bi-fold pair (0022/0023)
      //  (v235: the three practice rooms - the schedule's Group Rooms - are no longer locked: their doors open like any classroom's)
      [-70.71, -64.72, 0, 'Instrument Store', -70.9, -62.4], [-68.72, -64.08, 0, 'Instrument Store', -70.9, -62.4], [-71.15, -60.07, 0, 'Instrument Store', -70.9, -62.4],
      [-61.09, -65.03, 0, 'Desk Store', -61.0, -63.0], [-57.69, -75.85, 0, 'Chair Store', -58.0, -74.8],   // (and the Chair Store's bi-fold pair off the Dining Room)
      //  the art department (Level 01): the Kiln Room, the Clay Store and the 3D Store off the 3D Classroom's ceramics area - locked, as
      //  every other store is (the drawing gives them no extent, so the rule above could not find them)
      //  (v270) the small store off the Level 01 corridor by the Home Economics rooms: its double doors to the corridor locked like the rest
      [-2.8, -125.73, 4.15, 'Small Store', -2.45, -125.05],
      [40.67, -120.86, 4.15, 'Kiln Room', 39.08, -121.68], [39.99, -118.78, 4.15, 'Clay Store', 38.2, -119.31], [39.23, -116.44, 4.15, '3D Store', 37.35, -116.84],
      //  and the two riser cupboards in the corridor wall south of the 2D Classroom's stores (the sheet's pair of double cupboard doors)
      [32.54, -116.6, 4.15, 'Riser', 32.43, -116.93], [33.58, -116.0, 4.15, 'Riser', 33.4, -116.57],
      //  (v222) the pair of shallow cupboards in the English Resource Room's corridor wall (Level 00), each behind its bi-fold doors
      [14.54, -88.71, 0, 'Cupboard', 13.9, -88.71], [14.71, -91.07, 0, 'Cupboard', 13.9, -91.07],
      //  and the two riser cupboards in the corridor wall north of the Male WC by the music corridor (bi-folds ID00-0139, -0140)
      [15.06, -63.98, 0, 'Riser', 15.06, -64.4], [12.95, -64.03, 0, 'Riser', 12.95, -64.4]];
    // (v222) doors the store rules had shut that are no store's: rooms you must be able to walk into - the 2D Classroom's door off
    //  the corridor (the General Store's measured extent had leaked into the classroom), the Head of Art's Office (it shares its room
    //  with the art General Store, behind an open divider), the west staircore on B1 (the Furniture Store's extent leaked onto the
    //  stair's landing), the Cleaners' Office (an office, not a cupboard)
    var NEVER = [[1.87, -126.58, 4.15], [41.63, -111.26, 4.15], [-77.97, -81.02, -4.15], [26.29, -124.32, 0], [-57.63, -47.39, 0], [-57.63, -47.19, 0],
      [7.41, -14.51, 0], [7.49, -12.61, 0], [-28.12, -12.98, 7.58]];   // (v281: Portora House - the music lobby's doors off the basement corridor (DC006, DC007) and the first-floor west stair's door into the library (DA201))   // (v269: the hall's side exit, past the stage steps - an exit, not the chair store's)
    function neverStore(x, z, y) { for (var i = 0; i < NEVER.length; i++) { var f = NEVER[i]; if (Math.abs(f[2] - y) < 0.4 && Math.hypot(x - f[0], z - f[1]) < 0.6) return true; } return false; }
    BC.neverStore = neverStore;
    function forcedStore(fit, y) { for (var i = 0; i < FORCED.length; i++) { var f = FORCED[i]; if (Math.abs(f[2] - y) < 0.3 && Math.hypot(fit.x - f[0], fit.z - f[1]) < 0.7) return { name: f[3], side: sideToward(fit, f[4], f[5]), busy: !!f[6], music: f[6] === 'music' }; } return null; }
    function sideToward(fit, tx, tz) { var nx = Math.sin(fit.a), nz = Math.cos(fit.a); return ((tx - fit.x) * nx + (tz - fit.z) * nz) > 0 ? 1 : -1; }
    var DOORS = [];
    function zFloor(part, Ly, lx, lz) { var Z = S.zones || []; for (var q = 0; q < Z.length; q++) { var t = Z[q]; if (t[0] === part.id && Math.abs(t[1] - Ly) < 0.01 && lx > t[2] && lx < t[4] && lz > t[3] && lz < t[5]) return t[6]; } return Ly; }
    var CIRCN = /circulation|foyer|corridor|lobby|landing|stair|street|concourse|atrium|lift/i;
    function roomBoxAt(x, z, y) { var best = null, ba = 1e9; (S.rooms || []).forEach(function (r) { var b = r[4]; if (!b || Math.abs(r[2] - y) > 0.4 || CIRCN.test(r[3] || '')) return;
      if (x > b[0] && x < b[2] && z > b[1] && z < b[3]) { var a = (b[2] - b[0]) * (b[3] - b[1]); if (a < ba) { ba = a; best = r; } } }); return best; }
    S.parts.forEach(function (part) { var W = info.parts[part.id].W, pa = part.ang || 0;
      part.levels.forEach(function (L) { (L.doors || []).forEach(function (d) {
        var w = d[2] - d[0], h = d[3] - d[1], along = w >= h, len = along ? w : h; if (len < 0.6 || len > 3.2 || Math.min(w, h) > (part.kind === 'nb' ? 0.8 : 1.5)) return;   // (v235: thick old walls too)
        var c = W((d[0] + d[2]) / 2, (d[1] + d[3]) / 2), a = pa + (along ? 0 : -Math.PI / 2), y = zFloor(part, L.y, (d[0] + d[2]) / 2, (d[1] + d[3]) / 2) + (typeof d[4] === 'number' ? d[4] : 0);   // (v468: on its own floor - S.zones)   // (v267: a door may stand above its storey's floor - onto the stage)
        if (info.dropDoor && info.dropDoor(c[0], c[1], L.y)) stats.dropped = (stats.dropped || 0) + 1;   // (a door out over a drop - onto steps - is still a door: its leaf goes in)
        // (where no clean doorway is found round the plans' door - a jamb missing, glazing beside it - the leaf still goes in, exactly
        //  on the door as the data gives it: a doorway without its door is a way through)
        var fit = seat(c, a, len, y); if (!fit) { stats.unseated = (stats.unseated || 0) + 1; (BC.__unseated = BC.__unseated || []).push([+c[0].toFixed(2), +c[1].toFixed(2), L.y]); fit = { x: c[0], z: c[1], a: a, len: len }; }
        var glassy = hitWall(fit.x + Math.cos(fit.a) * (fit.len / 2 + 0.1), fit.z - Math.sin(fit.a) * (fit.len / 2 + 0.1), y);
        var st = storeAt(fit, L.y) || forcedStore(fit, L.y), hub = hubAt(fit, L.y);
        if (neverStore(fit.x, fit.z, L.y)) st = null;
        if (hub) st = null;   // (an ICT Hub's door: glazed and openable, its racks lit up behind it - the hubs are part of the game)
        // a door needs something to hang in: a wall (or glazing) at its jambs and over its head. One with neither jamb, or with no
        //  head and a jamb missing, stands on its own in the room - it is left out (a store's door is kept, and given its frame)
        var ux0 = Math.cos(fit.a), uz0 = -Math.sin(fit.a), e0 = fit.len / 2 + 0.12;
        var jA = !!hitWall(fit.x + ux0 * e0, fit.z + uz0 * e0, y), jB = !!hitWall(fit.x - ux0 * e0, fit.z - uz0 * e0, y), head = headAt(fit.x, fit.z, y);
        if (!jA && !jB || (!head && (!jA || !jB))) {
          if (!st) { stats.unsupported = (stats.unsupported || 0) + 1; (BC.__unsupported = BC.__unsupported || []).push([+fit.x.toFixed(2), +fit.z.toFixed(2), y]); }   // (v274: kept all the same, with a frame of its own - left out, a doorway in an outside wall was a hole straight outside: the visitor entrance's doors among them)
          var FR = hex('#e9e6df');   // the door's frame: a head panel to the ceiling line, and a post where a jamb is missing
          FB.add(PRIMS.topSides, M4.trs(fit.x, y + 2.45, fit.z, fit.a, fit.len + 0.24, 0.7, 0.12), FR, MT.plaster); cols.add(fit.x, fit.z, fit.len / 2 + 0.12, 0.06, fit.a, y + 2.1, y + 2.8, 1);
          [[jA, 1], [jB, -1]].forEach(function (j) { if (j[0]) return; var px = fit.x + ux0 * j[1] * (fit.len / 2 + 0.06), pz = fit.z + uz0 * j[1] * (fit.len / 2 + 0.06);
            FB.add(PRIMS.topSides, M4.trs(px, y + 1.4, pz, fit.a, 0.12, 2.8, 0.12), FR, MT.plaster); cols.add(px, pz, 0.06, 0.06, fit.a, y, y + 2.8, 1); });
        }
        if (DOORS.some(function (q) { return Math.abs(q.y - y) < 0.3 && Math.hypot(q.x - fit.x, q.z - fit.z) < 0.35; })) return;   // (the same doorway drawn twice - two tags on one opening: one leaf)
        if ((info.lifts || []).some(function (l) { var lx0 = l.x0 != null ? l.x0 : l.cx - l.hw, lx1 = l.x1 != null ? l.x1 : l.cx + l.hw, lz0 = l.z0 != null ? l.z0 : l.cz - l.hd, lz1 = l.z1 != null ? l.z1 : l.cz + l.hd;
          return fit.x > lx0 - 0.6 && fit.x < lx1 + 0.6 && fit.z > lz0 - 0.6 && fit.z < lz1 + 0.6; })) return;   // (a lift's doors are the lift's own sliding steel doors: js/lifts.js)
        DOORS.push({ x: fit.x, z: fit.z, y: y, a: fit.a, len: fit.len, pair: fit.len > 1.45, glass: hub ? true : (!st && !!(glassy && glassy.kind === 2)), t: 0, slide: false, store: st });
        // (v232) its frame: an architrave round the opening on both faces of the wall - satin white on a plastered wall, dark anodised
        //  metal in a glazed screen - so a doorway reads as a made thing in the wall, not a hole cut in it
        (function () { var jw = hitWall(fit.x + ux0 * e0, fit.z + uz0 * e0, y) || hitWall(fit.x - ux0 * e0, fit.z - uz0 * e0, y); if (!jw || !(jA || jB)) return;
          var th = Math.min(0.5, 2 * Math.min(jw.hw, jw.hd)), gl2 = jw.kind === 2, AC = gl2 ? hex('#3a4046') : hex('#f1efe9'), AM = gl2 ? MT.metal : (MT.gloss || MT.paint), nx = Math.sin(fit.a), nz = Math.cos(fit.a), W2 = 0.075, H2 = 2.15;
          // (v235: on the corridor side of a department's room, the frame is in the department's colour - js/wayfind.js - where
          //  v234 laid a coloured frame over the white one and the two fought for the same pixels)
          var rmA = roomBoxAt(fit.x + nx * 0.9, fit.z + nz * 0.9, y), rmB = roomBoxAt(fit.x - nx * 0.9, fit.z - nz * 0.9, y), DA = rmA && BC.deptOf ? BC.deptOf(rmA[3]) : null, DB2 = rmB && BC.deptOf ? BC.deptOf(rmB[3]) : null;
          [-1, 1].forEach(function (sd) { var off = sd * (th / 2 + 0.011), dpt = sd > 0 ? (!rmA && DB2 ? DB2 : null) : (!rmB && DA ? DA : null), AC2 = dpt && !gl2 ? hex(dpt.col) : AC;
            if (head) FB.add(PRIMS.topSides, M4.trs(fit.x + nx * off, y + H2 + W2 / 2, fit.z + nz * off, fit.a, fit.len + 2 * W2, W2, 0.022), AC2, AM);
            [[jA, 1], [jB, -1]].forEach(function (j) { if (!j[0]) return; var u = j[1] * (fit.len / 2 + W2 / 2);
              FB.add(PRIMS.topSides, M4.trs(fit.x + ux0 * u + nx * off, y + (H2 + W2) / 2, fit.z + uz0 * u + nz * off, fit.a, W2, H2 + W2, 0.022), AC2, AM); }); }); })();
        if (hub) {   // over the door on the corridor side: a lit sign - ICT HUB and the network's star of nodes - and a cyan strip along the floor
          var hnx = -Math.sin(fit.a) * hub.side, hnz = -Math.cos(fit.a) * hub.side, hux = hnz, huz = -hnx, hp = [fit.x + hnx * 0.2, fit.z + hnz * 0.2];
          quad(FB, hp, hux, huz, 1.3, 0.34, y + 2.18, hex('#0b2540'), MT.paint, hnx, hnz);
          text(FB, 'ICT HUB', [hp[0] + hnx * 0.004 - hux * 0.12, hp[1] + hnz * 0.004 - huz * 0.12], hux, huz, hnx, hnz, y + 2.25, 0.036, hex('#39e6ff'), MT);
          [[0.42, 2.35], [0.52, 2.27], [0.36, 2.25], [0.5, 2.43]].forEach(function (q) { quad(FB, [hp[0] + hnx * 0.005 + hux * q[0], hp[1] + hnz * 0.005 + huz * q[0]], hux, huz, 0.05, 0.05, y + q[1], hex('#39ff9e'), MT.paint, hnx, hnz); });
          FB.add(PRIMS.topSides, M4.trs(fit.x + hnx * 0.35, y + 0.012, fit.z + hnz * 0.35, fit.a, fit.len + 0.2, 0.01, 0.06), hex('#39e6ff'), MT.paint);
          (BC.HUBDOORS = BC.HUBDOORS || []).push({ x: fit.x, z: fit.z, y: y, nx: hnx, nz: hnz, name: hub.r[3] }); }
        if (st) cols.add(fit.x, fit.z, fit.len / 2, 0.05, fit.a, y, y + 2.1, 1);   // (a store's door stays shut)
      }); }); });
    // every named store is locked: one whose extent the plans don't give gets its nearest door (into it, not a corridor's)
    STORES.forEach(function (r) {
      if (DOORS.some(function (d) { return d.store && d.store.name === r[3] && Math.abs(d.y - r[2]) < 0.5 && Math.hypot(d.x - r[0], d.z - r[1]) < Math.min(8, Math.sqrt(r[5] || 6) + 1.5); })) return;   // (its own door, not a namesake's next door)
      var reach = Math.min(2.3, Math.sqrt(r[5] || 6) + 0.8), best = null, bd = 1e9;
      // (a door nearer another room's tag - an office, a classroom - is that room's door, not the store's)
      var others = (S.rooms || []).filter(function (q) { return q !== r && Math.abs(q[2] - r[2]) < 0.5 && STORES.indexOf(q) < 0; });
      DOORS.forEach(function (d) { if (d.store || Math.abs(d.y - r[2]) > 0.5 || neverStore(d.x, d.z, d.y)) return; var dd = Math.hypot(d.x - r[0], d.z - r[1]); if (dd >= reach || dd >= bd) return;
        if (others.some(function (q) { return Math.hypot(d.x - q[0], d.z - q[1]) < dd; })) return; bd = dd; best = d; });
      if (!best) return; (BC.__lateLock = BC.__lateLock || []).push([r[3], +best.x.toFixed(2), +best.z.toFixed(2), best.y, +bd.toFixed(2), r[5]]);
      best.store = { name: r[3], side: sideToward(best, r[0], r[1]) }; best.glass = false;
      cols.add(best.x, best.z, best.len / 2, 0.05, best.a, best.y, best.y + 2.1, 1); stats.lockedLate = (stats.lockedLate || 0) + 1;
    });
    // the main entrance: automatic sliding glass doors (Level 00, the entrance screen at the back of the porch)
    DOORS.forEach(function (d) { if (Math.abs(d.x + 40.05) < 0.7 && Math.abs(d.z + 34.7) < 0.6 && Math.abs(d.y) < 0.1) { d.slide = true; d.glass = true; } });
    // the toilets' signs: a blue plate with the white figure - man, woman, both, or the wheelchair - on the wall beside the door, on
    //  the side away from the toilet (by the room schedule: the room the door opens into)
    (function () {
      var FIG = { m: ['.ww.', '.ww.', 'wwww', 'wwww', 'wwww', '.ww.', '.ww.', '.ww.', '.ww.'], f: ['.ww.', '.ww.', 'wwww', 'wwww', '.ww.', 'wwww', 'wwww', '.ww.', '.ww.'],
        a: ['..ww..', '..ww..', '.www..', '.w.w..', 'wwwww.', 'w...w.', 'w...ww', '.www.w', '......'] };
      function roomName(x, z, y) { var best = null, bd = 1e9; (S.rooms || []).forEach(function (r) { if (Math.abs(r[2] - y) > 0.5) return; var b = r[4]; if (b && (x < b[0] || x > b[2] || z < b[1] || z > b[3])) return; var d = Math.hypot(r[0] - x, r[1] - z); if (!b && d > 2.5) return; if (d < bd) { bd = d; best = r[3]; } }); return best; }
      var BLUE = hex('#1f5fa8'), WH = hex('#ffffff'), n = 0;
      DOORS.forEach(function (d) { if (d.store) return;
        if (d.glass || d.pair || d.exit || d.slide || d.len > 1.3) return;   // (v429: a toilet's door is a single solid door - never a glazed or double door, or a way out)
        var nx = Math.sin(d.a), nz = Math.cos(d.a), ux = Math.cos(d.a), uz = -Math.sin(d.a);
        var A = roomName(d.x + nx * 1.0, d.z + nz * 1.0, d.y), Bn = roomName(d.x - nx * 1.0, d.z - nz * 1.0, d.y), wc = /\bWC\b|Toilet|Hygiene|\bHyg\b/i;
        var inA = A && wc.test(A), inB = Bn && wc.test(Bn); if (inA === inB) return;
        var os = inA ? -1 : 1, ox = d.x + nx * os * 1.2, oz = d.z + nz * os * 1.2;   // (v429: the other side must be indoors - a ceiling over it - not the outdoors past an outside door)
        if (!cols.near(ox, oz).some(function (c) { if ((c.kind !== 3 && c.kind !== 4) || c.y0 < d.y + 1.8 || c.y0 > d.y + 9) return false; var l = cols.local(c, ox, oz); return Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd; })) return;
        var nm = inA ? A : Bn, side = inA ? -1 : 1, kinds = /acc|^d\.|disab|hygiene|\bhyg\b/i.test(nm) ? ['a'] : /female|ladies|girls|^f\./i.test(nm) ? ['f'] : /male|gents|boys|^m\./i.test(nm) ? ['m'] : ['m', 'f'];
        if (/staff/i.test(nm) && kinds[0] !== 'a') kinds = kinds;   // (staff toilets: the same figure)
        var fx = nx * side, fz = nz * side, off = d.len / 2 + 0.3, pw = 0.26 * kinds.length + 0.04, ph = 0.3;
        [1, -1].some(function (e) { var p = [d.x + ux * e * (off + pw / 2) + fx * 0.06, d.z + uz * e * (off + pw / 2) + fz * 0.06];
          if (!hitWall(p[0] - fx * 0.12, p[1] - fz * 0.12, d.y)) return false;
          quad(FB, p, ux, uz, pw, ph, d.y + 1.35, BLUE, MT.paint, fx, fz);
          kinds.forEach(function (k, i) { var G = FIG[k], gw = G[0].length, gh = G.length, px = 0.022, cx = (i - (kinds.length - 1) / 2) * 0.26;
            for (var r = 0; r < gh; r++) for (var c = 0; c < gw; c++) if (G[r][c] === 'w') quad(FB, [p[0] + ux * (cx + (c - gw / 2 + 0.5) * px) + fx * 0.003, p[1] + uz * (cx + (c - gw / 2 + 0.5) * px) + fz * 0.003], ux, uz, px, px, d.y + 1.38 + (gh - 1 - r) * px, WH, MT.paint, fx, fz); });
          // ('WC' under the figures, on a plate of its own - the hygiene rooms and accessible toilets say so on the door)
          quad(FB, p, ux, uz, Math.max(pw, 0.3), 0.15, d.y + 1.17, BLUE, MT.paint, fx, fz); text(FB, 'WC', [p[0] + fx * 0.001, p[1] + fz * 0.001], ux, uz, fx, fz, d.y + 1.2, 0.019, WH, MT);
          n++; return true; });
      });
      stats.wcSigns = n; BC.FITSTATS = stats; BC.FITSTATS = stats;
    })();
    // the store doors' signs: a white plate with the store's own name (the plans' abbreviations written out) on the corridor face
    function storeName(n) {
      var t = ' ' + n + ' ';
      [[/ Eq\. ?/g, ' Equipment '], [/ Equip\.? /g, ' Equipment '], [/ St\.? (?=$| )/g, ' Store '], [/ Cl\. Cent\. /g, ' Cleaning Centre '], [/ Cl\. /g, ' Cleaners '], [/ Clnr\.? /g, ' Cleaners '],
       [/ Prot\. Fl Cov /g, ' Protected Floor Cover '], [/ Furn\/ ?/g, ' Furniture / '], [/ D\. WC /g, ' Accessible WC '], [/ Acc\. WC /g, ' Accessible WC ']].forEach(function (q) { t = t.replace(q[0], q[1]); });
      t = t.trim().replace(/\s+/g, ' '); if (!/store|storage|wc|office|room/i.test(t)) t += ' Store'; return t; }
    function wrap(t, n) { var w = t.split(' '), L = [''], i; for (i = 0; i < w.length; i++) { var cur = L[L.length - 1]; if (cur && (cur + ' ' + w[i]).length > n) L.push(w[i]); else L[L.length - 1] = cur ? cur + ' ' + w[i] : w[i]; } return L; }
    DOORS.forEach(function (d) { if (!d.store) return; stats.stores = (stats.stores || 0) + 1;
      var ux = Math.cos(d.a), uz = -Math.sin(d.a), nx = Math.sin(d.a) * -d.store.side, nz = Math.cos(d.a) * -d.store.side;   // (normal out of the store)
      if (ux * nz - uz * nx < 0) { ux = -ux; uz = -uz; }   // (lettering reads left to right from the corridor)
      var p = [d.x + nx * 0.03, d.z + nz * 0.03], nm = storeName(d.store.name).toUpperCase(), lines = wrap(nm, 13);
      var maxw = Math.min(d.len - 0.12, 0.82), longest = Math.max.apply(null, lines.map(function (l) { return l.length; })), px = Math.min(0.024, maxw / (4 * longest)), lh = 7 * px;
      var pw = longest * 4 * px + 0.08, ph = lines.length * lh + 0.06, yb = d.y + 1.38;
      quad(FB, p, ux, uz, pw, ph, yb, hex('#efede7'), MT.paint, nx, nz);
      quad(FB, [p[0] - nx * 0.004, p[1] - nz * 0.004], ux, uz, pw + 0.02, ph + 0.02, yb - 0.01, hex('#cfcbc2'), MT.paint, nx, nz);
      lines.forEach(function (ln, k) { text(FB, ln, [p[0] + nx * 0.004, p[1] + nz * 0.004], ux, uz, nx, nz, yb + ph - 0.03 - (k + 1) * lh + px, px, hex('#8d8a83'), MT); }); });
    // signs: each fitted room's name by its nearest doorway, on the corridor side
    ROOMS.forEach(function (r) {
      var best = null, bd = 1e9;
      DOORS.forEach(function (d) { if (Math.abs(d.y - r.y) > 0.4) return; var lx = (d.x - r.x) * r.ex[0] + (d.z - r.z) * r.ex[1], lz = (d.x - r.x) * r.ez[0] + (d.z - r.z) * r.ez[1];
        if (Math.abs(lx) > r.wX / 2 + 0.6 || Math.abs(lz) > r.wZ / 2 + 0.6) return; var e = Math.min(Math.abs(Math.abs(lx) - r.wX / 2), Math.abs(Math.abs(lz) - r.wZ / 2)); if (e < bd) { bd = e; best = d; } });
      if (!best || bd > 0.7) return;
      var ux = Math.cos(best.a), uz = -Math.sin(best.a), nx = -uz, nz = ux;   // along the door, and its normal
      if ((best.x - r.x) * nx + (best.z - r.z) * nz < 0) { nx = -nx; nz = -nz; ux = -ux; uz = -uz; }   // outwards from the room (and the lettering turned with it: it read backwards on half the signs)
      var label = r.name.replace(/\b(\d{3,4})\b/g, '').replace(/m2/gi, '').replace(/\s+/g, ' ').trim().slice(0, 16);
      if (!label) return;
      var px = 0.012, W2 = Math.max(0.3, label.length * 4 * px + 0.06);
      // (on a flat stretch of the wall's own face, clear of the door's frame: the face found by stepping out from the wall's middle,
      //  the same depth all along the plate - the plates had been set at a fixed 16 cm and ran into the walls' jogs and over doorways)
      function faceAt(x, z) { for (var t = 0; t < 0.7; t += 0.02) if (!hitWall(x + nx * t, z + nz * t, r.y)) return t; return -1; }
      var p = null;
      [1, -1].some(function (sd) { return [0, 0.25, 0.5].some(function (off) { var al = sd * (best.len / 2 + 0.14 + W2 / 2 + off), bx0 = best.x + ux * al, bz0 = best.z + uz * al;
        var f0 = faceAt(bx0, bz0); if (f0 <= 0) return false;
        var ok = [-W2 / 2, -W2 / 4, W2 / 4, W2 / 2].every(function (e) { var f = faceAt(bx0 + ux * e, bz0 + uz * e); return f > 0 && Math.abs(f - f0) < 0.03; });
        if (!ok) return false; p = [bx0 + nx * (f0 + 0.006), bz0 + nz * (f0 + 0.006)]; return true; }); });
      if (!p) return;
      quad(FB, p, ux, uz, W2, 0.12, r.y + 1.48, hex('#e8eef2'), MT.paint, nx, nz);
      quad(FB, [p[0] - nx * 0.003, p[1] - nz * 0.003], ux, uz, W2 + 0.02, 0.14, r.y + 1.47, hex(((BC.deptOf && BC.deptOf(r.name)) || {}).col || '#1f4e79'), MT.paint, nx, nz);   // (v234: edged in the department's colour)
      text(FB, label, [p[0] + nx * 0.002, p[1] + nz * 0.002], ux, uz, nx, nz, r.y + 1.51, px, hex('#1b2a38'), MT);
      stats.signs++;
    });
    // the Multi-Purpose Hall's LED screen: facing the folding partition from the far end of the hall - on the stage's proscenium
    // wall (its hall face, x -56.44), over the stage opening: 9.6 m x 5.0 m, its foot at 2.3 m (the hall rises to 7.5 m). It is
    // animated: slides that fade one into the next, a clock, and a news ticker running along its foot (BC.drawScreen, each frame)
    //  (v267: the stage behind the proscenium is raised and its opening runs up to 4.6 m, so the screen - drawn in the same units,
    //   shown at 0.46 of that size, 4.4 m x 2.3 m - hangs over the opening, centred on it, its foot at 4.85 m)
    (function () { var wx = -56.44, zc = -56.1, y0 = 4.85, w = 9.6, h = 5.0, sc = 0.46, W2 = w * sc, H2 = h * sc;
      if (!hitWall(wx - 0.12, zc, 5.2) || !hitWall(wx - 0.12, zc - W2 / 2 + 0.2, 5.2) || !hitWall(wx - 0.12, zc + W2 / 2 - 0.2, 5.2)) return;   // (only on the wall as built)
      FB.add(PRIMS.topSides, M4.trs(wx + 0.06, y0 + H2 / 2, zc, 0, 0.12, H2 + 0.2, W2 + 0.2), hex('#15171a'), MT.metal);   // the frame
      // a mesh drawn in screen units: u across from its left edge as you face it (towards -z), v up from its foot; d out from the panel
      function SB() { var b = new BC.Builder();
        this.rect = function (u0, v0, u1, v1, col, d) { var x = 0.002 + (d || 0) * 0.003, n = [1, 0, 0];
          var P1 = [x, v0, -u0], P2 = [x, v0, -u1], P3 = [x, v1, -u1], P4 = [x, v1, -u0];
          b.add({ p: [P1, P2, P3, P1, P3, P4], n: [n, n, n, n, n, n] }, M4.ident(), col, MT.paint); };
        this.text = function (str, uc, v, px, col, d) { str = str.toUpperCase(); var cw = 4 * px, u0 = uc - (str.length * cw - px) / 2;
          for (var i = 0; i < str.length; i++) { var g = F[str[i]]; if (!g) continue;
            for (var r = 0; r < 5; r++) for (var c = 0; c < 3; c++) if (g[r * 3 + c] === '1') this.rect(u0 + i * cw + c * px, v + (4 - r) * px, u0 + i * cw + (c + 1) * px, v + (5 - r) * px, col, d || 2); } };
        this.done = function () { return R.upload(b); }; }
      var E = function (c, e) { return hex(c, e == null ? 0.9 : e); };
      function slide(bg, f) { var q = new SB(); q.rect(0, 0, w, h, E(bg, 0.75), 0); q.rect(0, 0, w, 0.62, E('#06101f', 0.6), 1); f(q); return q.done(); }
      var SL = [
        slide('#0b2a5b', function (q) { q.rect(0, 0.62, w, 0.72, E('#ffd23f'), 1); q.text('ENNISKILLEN ROYAL', w / 2, 3.2, 0.12, E('#ffffff', 1)); q.text('GRAMMAR SCHOOL', w / 2, 2.25, 0.12, E('#ffffff', 1)); q.text('WELCOME', w / 2, 1.2, 0.085, E('#ffd23f', 1)); }),
        slide('#12081f', function (q) { for (var k = 0; k < 14; k++) q.rect(0.3 + (k * 0.71) % 8.8, 0.9 + (k * 1.37) % 3.6, 0.9 + (k * 0.71) % 8.8, 1.0 + (k * 1.37) % 3.6, E(k % 2 ? '#39ff14' : '#ff2bd6'), 1);
          q.text('BYTE CITY', w / 2, 2.9, 0.16, E('#39ff14', 1)); q.text('THE GLITCH PROTOCOL', w / 2, 1.85, 0.07, E('#ffffff', 1)); q.text('PATCH THE SCHOOL!', w / 2, 1.1, 0.05, E('#ff2bd6', 1)); }),
        slide('#0d3b2e', function (q) { q.text('DIGITAL TECHNOLOGY', w / 2, 3.4, 0.085, E('#ffffff', 1)); ['01000101', '01010010', '01000111', '01010011'].forEach(function (t, k) { q.text(t, w / 2, 2.6 - k * 0.42, 0.05, E('#39ff14', 1)); }); }),
        slide('#5b0b0b', function (q) { q.text('THINK BEFORE', w / 2, 3.25, 0.11, E('#ffffff', 1)); q.text('YOU CLICK', w / 2, 2.3, 0.11, E('#ffd23f', 1)); q.text('STAY SAFE ONLINE', w / 2, 1.2, 0.06, E('#ffffff', 1)); }),
        slide('#1b1f24', function (q) { q.rect(3.9, 1.5, 5.7, 3.3, E('#8b5a2b'), 1); q.rect(4.6, 2.2, 5.0, 2.6, E('#ffffff'), 2); q.text('ERGS RUGBY', w / 2, 3.7, 0.1, E('#ffffff', 1)); q.text('FOLLOW THE 1ST XV ON ERGS LIVE', w / 2, 1.0, 0.05, E('#ffd23f', 1)); })];
      // the ticker's letters and the clock's digits, one small mesh each
      var GL = {}, TP = 0.05; 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-/&!?:,\'+'.split('').forEach(function (ch) { var q = new SB(); q.text(ch, 1.5 * TP, 0, TP, E('#ffffff', 1), 3); GL[ch] = q.done(); });
      var CK = {}; '0123456789:'.split('').forEach(function (ch) { var q = new SB(); q.text(ch, 0.12, 0, 0.08, E('#ffd23f', 1), 3); CK[ch] = q.done(); });
      function wrap2(t, n) { var ws = t.split(' '), L = [''];
        ws.forEach(function (x) { var c = L[L.length - 1]; if (c && (c + ' ' + x).length > n) L.push(x); else L[L.length - 1] = c ? c + ' ' + x : x; }); return L; }
      function objSlide(title, hint) {   // the player's current objective, from the game
        return slide('#08324a', function (q) { q.rect(0, h - 0.9, w, h - 0.82, E('#ffd23f'), 1); q.text('YOUR OBJECTIVE', w / 2, h - 0.72, 0.06, E('#ffd23f', 1));
          var clean = function (t) { return String(t || '').replace(/[’‘]/g, "'").replace(/[“”]/g, '').replace(/[^A-Za-z0-9 .\-\/&=+!?:,'%()]/g, '').toUpperCase(); };
          var tl = wrap2(clean(title), 24).slice(0, 2); tl.forEach(function (ln, i) { q.text(ln, w / 2, h - 1.5 - i * 0.62, 0.1, E('#ffffff', 1)); });
          var hl = wrap2(clean(hint), 44).slice(0, 4); hl.forEach(function (ln, i) { q.text(ln, w / 2, h - 1.6 - tl.length * 0.62 - 0.25 - i * 0.36, 0.05, E('#bfe6ff', 1)); }); }); }
      SCREEN = { x: wx + 0.135, y: y0, zl: zc + W2 / 2, w: w, h: h, s: sc, slides: SL, glyph: GL, clock: CK, objSlide: objSlide, objKey: null, objMesh: null,
        tick: '  WELCOME TO ENNISKILLEN ROYAL GRAMMAR SCHOOL   -   IT NOTICE: "PASSWORD1" IS NOT A STRONG PASSWORD, EVEN WITH THE 1   -   THE PRINTER ON LEVEL 01 IS WORKING. WE DO NOT KNOW WHY. PLEASE DO NOT TOUCH IT   -   BYTE CITY NEEDS YOU: FIND MR BUTLER IN RECEPTION   -   DIGITAL TECHNOLOGY: CODE, CREATE, COLLABORATE   -   ERGS 1ST XV: FOLLOW EVERY MATCH ON ERGS LIVE   -   THINK BEFORE YOU CLICK   ' };
      stats.screen = 1; })();
    // the sports hall: a sprung timber floor with court markings (Level B1)
    (function () { var x0 = -77.6, x1 = -42.5, z0 = -113.0, z1 = -93.1, y = -4.15 + 0.012;
      // (laid in boards of about 2.5 m: the meshes are drawn tile by tile, each tile kept or dropped by its bounds - one 35 m sheet
      //  sat in a single tile and was dropped from views that saw only its edge, so from the dining room's windows the plain floor
      //  under it showed through along the hall's north side)
      var nX = Math.ceil((x1 - x0) / 2.5), nZ = Math.ceil((z1 - z0) / 2.5), sX = (x1 - x0) / nX, sZ = (z1 - z0) / nZ;
      for (var bi = 0; bi < nX; bi++) for (var bj = 0; bj < nZ; bj++) FB.add(PRIMS.topSides, M4.trs(x0 + (bi + 0.5) * sX, y, z0 + (bj + 0.5) * sZ, 0, sX, 0.02, sZ), hex('#c99a5e'), MT.wood);
      var LC = hex('#f3f3f0'), RC = hex('#d64541'), BL = hex('#2f6db5');
      function line(ax, az, bx, bz, col) { var L0 = Math.hypot(bx - ax, bz - az), nS = Math.max(1, Math.ceil(L0 / 2.5)), ang = Math.atan2(bz - az, bx - ax) * -1;   // (in short lengths too)
        for (var si = 0; si < nS; si++) { var u = (si + 0.5) / nS; FB.add(PRIMS.topSides, M4.trs(ax + (bx - ax) * u, y + 0.012, az + (bz - az) * u, ang, L0 / nS + 0.002, 0.004, 0.05), col, MT.paint); } }
      var mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
      [[x0 + 1, z0 + 1, x1 - 1, z0 + 1], [x0 + 1, z1 - 1, x1 - 1, z1 - 1], [x0 + 1, z0 + 1, x0 + 1, z1 - 1], [x1 - 1, z0 + 1, x1 - 1, z1 - 1], [mx, z0 + 1, mx, z1 - 1]].forEach(function (l) { line(l[0], l[1], l[2], l[3], LC); });
      for (var i = 0; i < 24; i++) { var t0 = i / 24 * 6.283, t1 = (i + 1) / 24 * 6.283; line(mx + Math.cos(t0) * 1.8, mz + Math.sin(t0) * 1.8, mx + Math.cos(t1) * 1.8, mz + Math.sin(t1) * 1.8, LC); }
      [[x0 + 4, z0 + 2, x0 + 4, z1 - 2], [x1 - 4, z0 + 2, x1 - 4, z1 - 2]].forEach(function (l) { line(l[0], l[1], l[2], l[3], RC); });
      [[x0 + 1, mz - 3, x0 + 6, mz - 3], [x0 + 1, mz + 3, x0 + 6, mz + 3], [x1 - 6, mz - 3, x1 - 1, mz - 3], [x1 - 6, mz + 3, x1 - 1, mz + 3], [x0 + 6, mz - 3, x0 + 6, mz + 3], [x1 - 6, mz - 3, x1 - 6, mz + 3]].forEach(function (l) { line(l[0], l[1], l[2], l[3], BL); });
    })();
    // the door leaves: one timber leaf (vision panel, steel handle) and one glazed leaf, drawn at every doorway
    function leafMesh(glass) {
      var b = new BC.Builder();
      if (glass) { b.add(PRIMS.topSides, M4.trs(0.5, 0.5, 0, 0, 1, 1, 0.7), hex('#22282e'), MT.metal); b.add(PRIMS.topSides, M4.trs(0.5, 0.5, 0, 0, 0.86, 0.92, 0.9), hex('#203040'), MT.glass); }
      else { b.add(PRIMS.topSides, M4.trs(0.5, 0.5, 0, 0, 1, 1, 1), hex('#b48a5c'), MT.veneer);   // (v269: an oak-veneered flush door - its grain running up the leaf, not planks)
        [-1, 1].forEach(function (s) { b.add(PRIMS.topSides, M4.trs(0.62, 0.62, s * 0.52, 0, 0.16, 0.42, 0.06), hex('#203040'), MT.glass);
          b.add(PRIMS.topSides, M4.trs(0.5, 0.05, s * 0.53, 0, 0.92, 0.1, 0.06), hex('#c3c7cc'), MT.steel); }); }   // (v232: a stainless kick plate, both faces)
      [-1, 1].forEach(function (s) { b.add(PRIMS.topSides, M4.trs(0.9, 0.48, s * 1.6, 0, 0.1, 0.012, 1.2), hex('#c9ccd0'), MT.steel); });
      return R.upload(b);
    }
    function storeMesh() {   // a flush store door: no vision panel, kick plate and push plate - (v278) painted the walls' own off-white,
      //  so a store, a cupboard or a cleaner's cupboard sits quietly in the wall (it stays shut)
      var b = new BC.Builder();
      b.add(PRIMS.topSides, M4.trs(0.5, 0.5, 0, 0, 1, 1, 1), hex('#e8e6df'), MT.paint);
      [-1, 1].forEach(function (s) { b.add(PRIMS.topSides, M4.trs(0.5, 0.06, s * 0.55, 0, 0.94, 0.1, 0.1), hex('#d6d2c9'), MT.paint);
        b.add(PRIMS.topSides, M4.trs(0.88, 0.47, s * 0.6, 0, 0.06, 0.08, 0.2), hex('#c9c5bc'), MT.metal); });
      return R.upload(b);
    }
    // (v281) an emergency exit's leaf: painted green, a push bar across it at waist height, a kick plate; and the green FIRE EXIT
    //  sign over it on the inside (js: the doors out of the building, found once the rooms are known - the hook below)
    function exitMesh() { var b = new BC.Builder();
      b.add(PRIMS.topSides, M4.trs(0.5, 0.5, 0, 0, 1, 1, 1), hex('#1f7a3a'), MT.paint);
      [-1, 1].forEach(function (s) { b.add(PRIMS.topSides, M4.trs(0.5, 0.05, s * 0.53, 0, 0.92, 0.1, 0.06), hex('#c3c7cc'), MT.steel);
        b.add(PRIMS.topSides, M4.trs(0.5, 0.46, s * 1.9, 0, 0.8, 0.02, 1.4), hex('#d7dade'), MT.steel); });   // (the push bar)
      return R.upload(b); }
    function exitSign() { var b = new BC.Builder(), G2 = hex('#14864a'), WH = hex('#ffffff');
      b.add(PRIMS.topSides, M4.trs(0, 0.13, 0, 0, 0.92, 0.26, 0.025), G2, MT.paint);
      b.add(PRIMS.topSides, M4.trs(-0.36, 0.13, 0.016, 0, 0.13, 0.19, 0.004), WH, MT.paint);   // (the running man's white panel)
      b.add(PRIMS.topSides, M4.trs(-0.36, 0.17, 0.019, 0, 0.025, 0.08, 0.004), G2, MT.paint); b.add(PRIMS.topSides, M4.trs(-0.36, 0.215, 0.019, 0, 0.03, 0.03, 0.004), G2, MT.paint);
      b.add(PRIMS.topSides, M4.trs(-0.385, 0.11, 0.019, 0.5, 0.02, 0.08, 0.004), G2, MT.paint); b.add(PRIMS.topSides, M4.trs(-0.335, 0.11, 0.019, -0.5, 0.02, 0.08, 0.004), G2, MT.paint);
      if (BC.fontText && typeof document !== 'undefined') BC.fontText(b, 'FIRE EXIT', [0.1, 0.016], 1, 0, 0, 1, 0.075, 0.11, WH, MT, { res: 28, font: 'bold 28px "Trebuchet MS", "Segoe UI", Arial, sans-serif' });
      return R.upload(b); }
    // (v281) Portora House's doors: six-panelled, painted, with a brass knob - as a Georgian house's are, not the new build's flush leaves
    function phDoorMesh() { var b = new BC.Builder(), BODY = hex('#efece3'), PAN = hex('#e4e0d4'), BR = hex('#c9a24a');
      b.add(PRIMS.topSides, M4.trs(0.5, 0.5, 0, 0, 1, 1, 1), BODY, MT.gloss || MT.paint);
      [[0.06, 0.33], [0.39, 0.69], [0.75, 0.94]].forEach(function (r) { [0.27, 0.73].forEach(function (cx) { [-1, 1].forEach(function (sd) {
        b.add(PRIMS.topSides, M4.trs(cx, (r[0] + r[1]) / 2, sd * 0.52, 0, 0.34, r[1] - r[0], 0.12), PAN, MT.gloss || MT.paint); }); }); });
      [-1, 1].forEach(function (sd) { b.add(PRIMS.topSides, M4.trs(0.9, 0.48, sd * 0.9, 0, 0.04, 0.025, 1.2), BR, MT.metal); });
      return R.upload(b); }
    var MESH = { wood: leafMesh(false), glass: leafMesh(true), store: storeMesh(), exit: exitMesh(), exitSign: exitSign(), ph: phDoorMesh() };
    // ---- Systems and Design: the Level 00 plan draws it as an open studio in the hub - a stadium of curved PC benches round the
    //      tables, the round-ended pod at its east end, dashed lines closing the gaps. Enclosed here as drawn: a framed glass screen
    //      along that outline (the benches' backs, the dashed lines and the pod's far side), open at three doorways - west to the
    //      stairs, south to the hub, north-east to the ICT corridor; inside, the teacher's desk where the plan draws it and an
    //      interactive screen on its stand beside it, facing the tables ----
    (function () {
      var GB = ctx.G; if (!GB) return;
      var OUT = [[27.35, -114.99], [27.45, -115.89], [27.79, -116.69], [28.37, -117.36], [29.04, -117.87], [29.82, -118.19], [30.74, -118.33], [36.49, -116.79], [36.71, -116.57], [37.61, -116.23], [38.19, -115.67],
        [38.48, -115.04], [38.53, -114.42], [39.09, -113.86], [39.36, -113.18], [39.42, -112.5], [39.37, -111.15], [39.2, -109.79], [38.75, -108.78], [38.07, -108.17], [37.27, -107.98], [36.49, -108.05], [36.16, -107.97],
        [35.82, -107.37], [35.14, -107.03], [34.46, -107.02], [33.67, -107.24], [33.33, -107.42], [29.26, -108.78], [28.47, -109.34], [27.91, -110.01], [27.5, -110.93], [27.35, -112.16], [27.45, -113.52], [27.35, -114.99]];
      // (the pod's far side runs just behind its counter, not through it)
      for (var oi = 12; oi <= 22; oi++) { var oc = [37.27, -111.3], ov = [OUT[oi][0] - oc[0], OUT[oi][1] - oc[1]], ol = Math.hypot(ov[0], ov[1]); OUT[oi] = [OUT[oi][0] + ov[0] / ol * 0.18, OUT[oi][1] + ov[1] / ol * 0.18]; }
      BC.SD_OUT = OUT;   // (js/furnish.js lays the curved PC benches along the same line)
      var DOORP = [[27.42, -113.57, 1.8], [34.6, -107.05, 1.6], [37.4, -116.35, 1.5]], y = 0, H = 2.7, GLC = hex('#cfe3ea'), FRC = hex('#4a5058'), nP = 0;
      function inDoor(x, z) { return DOORP.some(function (d) { return Math.hypot(x - d[0], z - d[1]) < d[2] / 2; }); }
      function pane(a, b) { var dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.08) return; var an = Math.atan2(-dz, dx), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
        GB.add(PRIMS.topSides, M4.trs(mx, y + 0.06 + (H - 0.12) / 2, mz, an, L, H - 0.12, 0.025), GLC, MT.glass);
        FB.add(PRIMS.topSides, M4.trs(mx, y + H - 0.03, mz, an, L + 0.02, 0.07, 0.07), FRC, MT.metal); FB.add(PRIMS.topSides, M4.trs(mx, y + 0.04, mz, an, L + 0.02, 0.08, 0.07), FRC, MT.metal);
        cols.add(mx, mz, L / 2, 0.05, an, y, y + H, 2); nP++; }
      function post(p) { FB.add(PRIMS.topSides, M4.trs(p[0], y + H / 2, p[1], 0, 0.06, H, 0.06), FRC, MT.metal); }
      // walk the outline in 0.1 m steps, a pane between doorways, a mullion every 1.2 m and at every bend
      var run = null, sinceM = 0;
      for (var i = 0; i + 1 < OUT.length; i++) { var a = OUT[i], b = OUT[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.1));
        for (var k = 0; k <= n; k++) { var t = k / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], door = inDoor(q[0], q[1]);
          if (door) { if (run) { pane(run, q); post(q); run = null; } continue; }
          if (!run) { run = q; post(q); sinceM = 0; continue; }
          sinceM += L / n; if (k === n || sinceM >= 1.2) { pane(run, q); post(q); run = q; sinceM = 0; } } }
      // the teacher's desk (the plan's L-desk by the pod) and the interactive screen on its stand, both facing the tables to the west
      var dq = [35.1, -111.5], dA = Math.atan2(0, 1);
      FB.add(PRIMS.topSides, M4.trs(dq[0], y + 0.72, dq[1], Math.PI / 2, 1.6, 0.04, 0.8), DESK, MT.veneer);
      FB.add(PRIMS.topSides, M4.trs(dq[0] + 0.2, y + 0.36, dq[1] - 0.55, Math.PI / 2, 0.42, 0.68, 0.7), hex('#d9d6cf'), MT.paint);
      FB.add(PRIMS.topSides, M4.trs(dq[0] + 0.15, y + 0.98, dq[1] + 0.2, Math.PI / 2, 0.55, 0.34, 0.03), BLACK, MT.glass);
      cols.add(dq[0], dq[1], 0.4, 0.8, 0, y, y + 0.76, 7);
      var sq = [35.4, -113.9], sx = 0, sz = 1, inn = [-1, 0], fw = [sq[0], sq[1]];
      FB.add(PRIMS.topSides, M4.trs(sq[0] + 0.12, y + 0.05, sq[1], 0, 0.7, 0.1, 1.1), FRC, MT.metal);   // the stand's feet and column
      FB.add(PRIMS.topSides, M4.trs(sq[0] + 0.12, y + 0.7, sq[1], 0, 0.1, 1.3, 0.1), FRC, MT.metal);
      quad(FB, [fw[0] + 0.06, fw[1]], sx, sz, 1.95, 1.12, y + 0.98, BLACK, MT.glass, inn[0], inn[1]);
      var fs = [fw[0] + 0.056, fw[1]]; quad(FB, fs, sx, sz, 1.83, 0.98, y + 1.05, hex('#e9f0f7', 0.55), MT.paint, inn[0], inn[1]);
      quad(FB, [fs[0] - 0.002, fs[1]], sx, sz, 1.83, 0.16, y + 1.87, hex('#1f5fa8', 0.6), MT.paint, inn[0], inn[1]);
      quad(FB, [fw[0] + 0.065, fw[1]], sx, sz, 2.03, 1.2, y + 0.94, DARK, MT.paint, inn[0], inn[1]);
      cols.add(sq[0] + 0.1, sq[1], 0.2, 1.0, 0, y, y + 2.1, 7);
      (BC.BOARDS = BC.BOARDS || []).push({ x: sq[0] - 1.0, z: sq[1], y: y, fx: fw[0], fz: fw[1], room: 'Systems and Design' });
      // (a header across each doorway, so the frame runs unbroken; over the west doorway, the room's name)
      DOORP.forEach(function (d, di) { var j = 0, bd2 = 1e9; for (var q = 0; q + 1 < OUT.length; q++) { var mq = [(OUT[q][0] + OUT[q + 1][0]) / 2, (OUT[q][1] + OUT[q + 1][1]) / 2], e = Math.hypot(mq[0] - d[0], mq[1] - d[1]); if (e < bd2) { bd2 = e; j = q; } }
        var tx = OUT[j + 1][0] - OUT[j][0], tz = OUT[j + 1][1] - OUT[j][1], tl = Math.hypot(tx, tz); tx /= tl; tz /= tl;
        FB.add(PRIMS.topSides, M4.trs(d[0], y + H - 0.03, d[1], Math.atan2(-tz, tx), d[2] + 0.1, 0.07, 0.07), FRC, MT.metal);
        if (di === 0) { quad(FB, [d[0] - 0.05, d[1]], 0, 1, 2.3, 0.3, y + H + 0.02, hex('#1f4e79'), MT.paint, -1, 0); text(FB, 'SYSTEMS AND DESIGN', [d[0] - 0.054, d[1]], 0, 1, -1, 0, y + H + 0.08, 0.03, hex('#f4f1e6'), MT); } });
      ROOMS.push({ name: 'Systems and Design', x: 33.4, z: -112.6, y: y, ang: 0, wX: 12, wZ: 11, ex: [1, 0], ez: [0, 1], front: [39.4, -112.6], inn: [-1, 0], side: [0, 1], cls: 'class', desk: dq });
      stats.sdPanes = nP; stats.tdesk = (stats.tdesk || 0) + 1; stats.rooms++;
    })();
    // (v232) the finishing trims that make a room read as built: a skirting board along the foot of every wall where a floor meets it,
    //  and under every window a window board inside and a stone sill outside - not glass meeting bare plaster
    (function trims() {
      var SK = hex('#7d8389'), WB = hex('#f2f0ea'), SS = hex('#b7b3aa'), LV = [-4.15, 0, 2.55, 3.43, 4.15, 7.58], nSk = 0, nWb = 0, GM = MT.gloss || MT.paint;
      function floorBy(x, z, y) { return cols.near(x, z).some(function (c) { if ((c.kind !== 3 && c.kind !== 5 && c.kind !== 4) || Math.abs(c.y1 - y) > 0.08) return false; var l = cols.local(c, x, z); return Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd; }); }
      function run(c, L, ux, uz, nx, nz, s, off, y, h, d, col, mat) { var n = Math.ceil(L / 2.8), sl = L / n, ry = Math.atan2(-uz, ux);
        for (var k = 0; k < n; k++) { var u = -L / 2 + sl * (k + 0.5); FB.add(PRIMS.topSides, M4.trs(c.cx + ux * u + nx * s * off, y, c.cz + uz * u + nz * s * off, ry, sl, h, d), col, mat); } }
      cols.list.forEach(function (c) { if (c.off || c.game || c.dead || (c.kind !== 1 && c.kind !== 2)) return;
        var al = c.hw >= c.hd, L = 2 * (al ? c.hw : c.hd), th = 2 * (al ? c.hd : c.hw);
        var ux = al ? c.ca : c.sa, uz = al ? -c.sa : c.ca, nx = al ? c.sa : c.ca, nz = al ? c.ca : -c.sa;
        if (c.kind === 1) { if (th > 0.45 || L < 0.4 || c.y1 - c.y0 < 2) return; var lv = null; LV.forEach(function (y) { if (Math.abs(c.y0 - y) < 0.06) lv = y; }); if (lv === null) return;
          [-1, 1].forEach(function (s) { if (!floorBy(c.cx + nx * s * (th / 2 + 0.3), c.cz + nz * s * (th / 2 + 0.3), lv)) return; run(c, L, ux, uz, nx, nz, s, th / 2 + 0.008, lv + 0.05, 0.1, 0.016, SK, GM); nSk++; });
          return; }
        // a window: glass whose foot stands 0.3-1.5 m up from a floor
        if (L < 0.3) return; var lw = null; LV.forEach(function (y) { if (c.y0 - y > 0.3 && c.y0 - y < 1.5) lw = y; }); if (lw === null) return;
        [-1, 1].forEach(function (s) { var inside = floorBy(c.cx + nx * s * (th / 2 + 0.45), c.cz + nz * s * (th / 2 + 0.45), lw);
          if (inside) { run(c, L + 0.04, ux, uz, nx, nz, s, th / 2 + 0.1, c.y0 - 0.015, 0.03, 0.2, WB, GM); nWb++; }
          else { run(c, L + 0.1, ux, uz, nx, nz, s, th / 2 + 0.07, c.y0 - 0.04, 0.06, 0.14, SS, MT.concrete || MT.paint); nWb++; } }); });
      BC.__trims = [nSk, nWb];
      // (v281) Portora House's rooms finished as a Georgian house's are: its thick walls get what the new build's thin ones do and
      //  more - a tall painted skirting, a dado rail, the walls painted a colour of their own room's (sage in the offices, a deep red
      //  in the boardroom, duck-egg in the common rooms, cream in the halls and corridors), a picture rail and a moulded cornice
      var PHB = [-37.5, -32.5, 21, -3.5], PHL = [[0, 3.43], [2.55, 5.03], [3.43, 4.15], [7.58, 4.6], [11, 2.5]], PL = (BC.PH_LABELS || []), WH = hex('#f4f1e8'), nPh = 0;
      var PAL = [[/board/i, '#8a3c3a'], [/principal|vice|office|secretary|careers/i, '#9db39a'], [/common|study|seats|tea|kitchenette/i, '#a8c5c2'], [/library|av|ict/i, '#5d7a63'],
        [/music|recording|practice/i, '#b4a6c8'], [/stair|lobby|corridor|hall|landing|entrance/i, '#e6d9bd'], [/wc|toilet|shower/i, '#dfe6e3'], [/store|plant|switch/i, '#d9d4c7']];
      function seen(x0, z0, x1, z1, y) { var d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / 0.25);   // (no wall between the wall's foot and the room's label)
        for (var i = 1; i < n; i++) { var u = i / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
          if (cols.near(x, z).some(function (k) { if (k.kind !== 1 || k.y0 > y + 1.2 || k.y1 < y + 1.2) return false; var l = cols.local(k, x, z); return Math.abs(l[0]) <= k.hw && Math.abs(l[1]) <= k.hd; })) return false; }
        return true; }
      function phCol(x, z, y) { var C2 = []; PL.forEach(function (l) { if (Math.abs(l[2] - y) > 0.4) return; var d = Math.hypot(l[0] - x, l[1] - z); if (d < 14) C2.push([d, l]); });
        C2.sort(function (p1, p2) { return p1[0] - p2[0]; }); var b = null; for (var ci = 0; ci < C2.length && ci < 4; ci++) if (seen(x, z, C2[ci][1][0], C2[ci][1][1], y)) { b = C2[ci][1]; break; }
        var nm = b ? b[4] : ''; for (var i = 0; i < PAL.length; i++) if (PAL[i][0].test(nm)) return hex(PAL[i][1]); return hex('#eadfc8'); }
      cols.list.forEach(function (c) { if (c.off || c.game || c.dead || c.kind !== 1) return; if (c.cx < PHB[0] || c.cx > PHB[2] || c.cz < PHB[1] || c.cz > PHB[3]) return;
        var al = c.hw >= c.hd, L = 2 * (al ? c.hw : c.hd), th = 2 * (al ? c.hd : c.hw); if (L < 0.5 || th > 1.3) return;
        var ux = al ? c.ca : c.sa, uz = al ? -c.sa : c.ca, nx = al ? c.sa : c.ca, nz = al ? c.ca : -c.sa, lv = null, hh = 0;
        PHL.forEach(function (q) { if (Math.abs(c.y0 - q[0]) < 0.06 && c.y1 - c.y0 > 2) { lv = q[0]; hh = q[1]; } }); if (lv === null) return;
        var top = Math.min(c.y1, lv + hh) - 0.27;
        [-1, 1].forEach(function (s) { var px = c.cx + nx * s * (th / 2 + 0.35), pz = c.cz + nz * s * (th / 2 + 0.35); if (!floorBy(px, pz, lv)) return;
          var pc = phCol(px, pz, lv), o = th / 2;
          run(c, L, ux, uz, nx, nz, s, o + 0.004, (lv + 0.24 + top - 0.3) / 2, top - 0.3 - lv - 0.24, 0.006, pc, MT.paint);   // the wall's colour
          run(c, L, ux, uz, nx, nz, s, o + 0.012, lv + 0.12, 0.24, 0.022, WH, GM);                  // skirting
          run(c, L, ux, uz, nx, nz, s, o + 0.014, lv + 0.95, 0.05, 0.028, WH, GM);                  // dado rail
          run(c, L, ux, uz, nx, nz, s, o + 0.01, top - 0.32, 0.035, 0.02, WH, GM);                  // picture rail
          run(c, L, ux, uz, nx, nz, s, o + 0.05, top - 0.09, 0.18, 0.1, WH, MT.plaster);           // cornice
          run(c, L, ux, uz, nx, nz, s, o + 0.02, top + 0.02, 0.05, 0.04, WH, MT.plaster);
          nPh++; }); });
      BC.__phTrims = nPh;
    })();
    info.doors = { list: DOORS, mesh: MESH }; info.rooms = ROOMS;
    ctx.dways = DWAYS.concat(DOORS.map(function (d) { return [d.x, d.z, d.y, d.len / 2, d.a]; })); BC.__DWAYS = ctx.dways;   // (v331: every doorway and door, for the wall displays to keep clear of)
    if (BC.furnish) BC.furnish(ctx);   // (js/furnish.js: standard furniture in every room)
    // ---- the corridors dressed (cartoon-bright, as a lived-in school): potted plants, banks of lockers, benches and notice boards
    //      along their long walls, kept clear of every doorway, stair and lift, and only where there is wall to stand against ----
    (function () {
      var CORR = /circ|corridor|street|foyer|hub|atrium|lobby|concourse|landing/i, done = [], n = { plant: 0, lock: 0, bench: 0, board: 0 };
      var POT = [hex('#e2725b'), hex('#f2c14e'), hex('#4aa3df'), hex('#ffffff')], LEAFC = [hex('#4caf50'), hex('#66bb6a'), hex('#2e9e5b')];
      var LOCK = [hex('#2f78b7'), hex('#e94e3c'), hex('#f2b830'), hex('#3aa76d'), hex('#8e5aa8')], BOARD = [hex('#3f7fbf'), hex('#c0392b'), hex('#2e8b57')];
      var PAPER = [hex('#fff7d6'), hex('#ffd6e0'), hex('#d6ecff'), hex('#e6ffd6'), hex('#ffffff')];
      function free(x, z, y, r) { var L = cols.near(x, z); for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.y1 < y + 0.15 || c.y0 > y + 1.8) continue; var l = cols.local(c, x, z);
          if (Math.abs(l[0]) <= c.hw + r && Math.abs(l[1]) <= c.hd + r) return false; } return true; }
      function onFloor(x, z, y) { var L = cols.near(x, z); for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.kind !== 3 || Math.abs(c.y1 - y) > 0.06) continue; var l = cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd) return true; } return false; }
      function nearLift(x, z, y) { return (info.lifts || []).some(function (l) { return l.x0 !== undefined && x > l.x0 - 1.5 && x < l.x1 + 1.5 && z > l.z0 - 1.5 && z < l.z1 + 1.5; }); }
      function nearStair(x, z, y) { return (S.stairs || []).some(function (st) { var r = st.r || st.cut; if (!r || st.y1 < y - 0.3 || Math.min(st.y0, st.base == null ? st.y0 : st.base) > y + 0.3) return false; var P2 = info.parts[st.part]; if (!P2) return false;
          var a = P2.ang || 0, lx = x * Math.cos(a) - z * Math.sin(a), lz = x * Math.sin(a) + z * Math.cos(a); return lx > r[0] - 1.6 && lx < r[2] + 1.6 && lz > r[1] - 1.6 && lz < r[3] + 1.6; }); }
      function box(x, z, y0, y1, a, w, d, col, mat) { FB.add(PRIMS.topSides, M4.trs(x, (y0 + y1) / 2, z, a, w, y1 - y0, d), col, mat); }
      var WAY = [[/Maths/, 'MATHS'], [/English/, 'ENGLISH'], [/Biology|Chemistry|Physics|Science/, 'SCIENCE'], [/Languages/, 'LANGUAGES'], [/History|Geography/, 'HUMANITIES'], [/^RE /, 'RE'],
        [/2D|3D|Ceramics|Kiln/, 'ART'], [/Music|Ensemble|Recording|Keyboard/, 'MUSIC'], [/ICT Classroom|Computer Graphics/, 'ICT'], [/Manufacture|Systems and Design/, 'TECHNOLOGY'], [/Home Economics/, 'HOME ECONOMICS'],
        [/Business/, 'BUSINESS'], [/Sports Hall|Gymnasium|Fitness|PE Classroom/, 'PE'], [/Dining Room/, 'DINING ROOM'], [/Sixth Form/, 'SIXTH FORM'], [/General Office/, 'RECEPTION'], [/Multi-Purpose Hall/, 'MAIN HALL'], [/Learning Support Classroom/, 'LEARNING SUPPORT'], [/Staff Room/, 'STAFF ROOM']];
      function storeyTag(y) { return y < -2 ? 'LEVEL B1' : y < 2 ? 'LEVEL 00' : 'LEVEL 01'; }
      function wayLines(sx, sz, y, ux, uz) {   // each department's nearest room: left (<) or right (>) along this corridor, or a floor up / down
        var here = [], other = [];
        WAY.forEach(function (w) { var best = null, bd = 1e9, by = null;
          (S.rooms || []).forEach(function (r) { if (!w[0].test(r[3] || '')) return; var d = Math.hypot(r[0] - sx, r[1] - sz) + Math.abs(r[2] - y) * 30; if (d < bd) { bd = d; best = r; } });
          if (!best) return; var dl = Math.abs(best[2] - y) < 0.6;
          if (dl) { var along = (best[0] - sx) * ux + (best[1] - sz) * uz, dist = Math.hypot(best[0] - sx, best[1] - sz); if (dist < 5) return; here.push([dist, (along < 0 ? '< ' : '') + w[1] + (along >= 0 ? ' >' : '')]); }
          else other.push([bd, w[1] + (best[2] > y ? ' ^ UP' : ' - DOWN')]); });
        here.sort(function (a, b) { return a[0] - b[0]; }); other.sort(function (a, b) { return a[0] - b[0]; });
        return here.slice(0, 6).concat(other.slice(0, Math.max(0, 8 - Math.min(6, here.length)))).map(function (q) { return q[1]; }).slice(0, 8); }
      function quadW(x, z, ux, uz, w, h, y0, col, nx, nz) { quad(FB, [x, z], ux, uz, w, h, y0, col, MT.paint, nx, nz); }
      var POSTERS = [['READ MORE', '#c0392b', '#f3c98b'], ['BE KIND', '#27ae60', '#bfe3c8'], ['E-SAFETY', '#2c6fb3', '#c3dbf2'], ['STEM CLUB', '#8e44ad', '#ddc6ea'], ['RESPECT', '#d35400', '#f6d2b0'],
        ['SPORTS DAY', '#16a085', '#b9e6dc'], ['ECO-SCHOOL', '#2e8b3e', '#cfe8c1'], ['CODE CLUB', '#22313f', '#c9d3dd'], ['DRAMA', '#a93226', '#f0c2bd'], ['DEBATING', '#6c3483', '#dccbe6'], ['CAREERS', '#1f618d', '#c6dcec'], ['WELLBEING', '#117a65', '#c2e5dd']];
      (S.labels || []).forEach(function (lab) {
        var name = lab[4] || '', x = lab[0], z = lab[1], y = lab[2]; if (!CORR.test(name) || /store|wc|stair|lift/i.test(name)) return;
        if (y > 3 && y < 5) y = 4.15; else if (y < -3) y = -4.15; else if (Math.abs(y) < 0.5) y = 0; else return;
        if (done.some(function (d) { return Math.abs(d[2] - y) < 0.5 && Math.hypot(d[0] - x, d[1] - z) < 4; })) return; done.push([x, z, y]);
        if (!onFloor(x, z, y)) return;
        var wings = (S.parts || []).filter(function (p2) { if (p2.kind !== 'nb') return false; var a = p2.ang || 0, lx = x * Math.cos(a) - z * Math.sin(a), lz = x * Math.sin(a) + z * Math.cos(a);
          return p2.levels.some(function (M) { return Math.abs(M.y - y) < 0.3 && M.floor.some(function (f) { return lx > f[0] && lx < f[2] && lz > f[1] && lz < f[3]; }); }); });
        var ang = wings.length ? (wings[0].ang || 0) : 0, ex = [Math.cos(ang), -Math.sin(ang)], ez = [Math.sin(ang), Math.cos(ang)];
        var rx1 = ray(x, z, y, ex[0], ex[1])[0], rx2 = ray(x, z, y, -ex[0], -ex[1])[0], rz1 = ray(x, z, y, ez[0], ez[1])[0], rz2 = ray(x, z, y, -ez[0], -ez[1])[0];
        var longX = rx1 + rx2 >= rz1 + rz2, A = longX ? ex : ez, Bv = longX ? ez : ex, a1 = longX ? rx1 : rz1, a2 = longX ? rx2 : rz2;
        var c0 = [x, z], wid = longX ? rz1 + rz2 : rx1 + rx2; if (wid < 1.8 || wid > 14 || a1 + a2 < 5) return;
        var cOff = ((longX ? rz1 - rz2 : rx1 - rx2)) / 2; c0 = [x + Bv[0] * cOff, z + Bv[1] * cOff];
        var half = wid / 2, k = 0;
        [-1, 1].forEach(function (side) {
          for (var t = -a2 + 1.4; t < a1 - 1.4; t += 3.2) {
            var px = c0[0] + A[0] * t, pz = c0[1] + A[1] * t, wx = px + Bv[0] * side * (half - 0.05), wz = pz + Bv[1] * side * (half - 0.05);
            if (!hitWall(wx + Bv[0] * side * 0.12, wz + Bv[1] * side * 0.12, y)) continue;   // (a wall to stand against)
            var kind = ['sign', 'lock', 'poster', 'bench', 'board', 'bins', 'lock', 'poster'][(k++) % 8]; if (wid < 2.6 && (kind === 'lock' || kind === 'bench')) kind = 'board'; if (wid < 2.6 && kind === 'bins') kind = 'poster';   // (v269: framed posters and recycling points along the corridors too)   // (no potted plants in the corridors - the user asked for them out; a direction board first in each corridor)
            var dep = kind === 'lock' ? 0.45 : kind === 'bench' ? 0.45 : kind === 'bins' ? 0.44 : kind === 'plant' ? 0.55 : 0.04, ix = wx - Bv[0] * side * (dep / 2 + 0.03), iz = wz - Bv[1] * side * (dep / 2 + 0.03);
            var len = kind === 'lock' ? 1.8 : kind === 'bench' ? 1.4 : kind === 'board' ? 1.5 : kind === 'sign' ? 1.8 : kind === 'bins' ? 1.06 : kind === 'poster' ? 0.7 : 0.55;
            if (nearDoorway(ix, iz, y, len / 2 + 0.6) || nearStair(ix, iz, y) || nearLift(ix, iz, y) || !onFloor(ix, iz, y)) continue;
            if (kind !== 'board' && kind !== 'poster' && !free(ix, iz, y, 0.12)) continue;
            if (kind !== 'board' && kind !== 'poster' && (!free(ix + A[0] * len / 2, iz + A[1] * len / 2, y, 0.05) || !free(ix - A[0] * len / 2, iz - A[1] * len / 2, y, 0.05))) continue;
            var ry = Math.atan2(A[0], A[1]) + Math.PI / 2;   // (the piece's width along the corridor)
            var ra = Math.atan2(-A[1], A[0]);
            // (v331) a notice board, a framed poster or a direction sign goes on the wall's real face - felt for, not taken from the
            //  corridor's measured width, which left them floating off the wall or sunk into it - and only where all of it has solid
            //  wall behind it, clear of glazing, doorways and the ends of walls; each is built back into the wall so it sits on the
            //  plaster however deep that is
            if ((kind === 'board' || kind === 'poster' || kind === 'sign') && BC.CLS) {
              var nnx = -Bv[0] * side, nnz = -Bv[1] * side, fP = null, CLK = BC.CLS.kindAt;
              for (var ft = -0.35; ft < 0.6; ft += 0.005) { var fqx = wx - nnx * ft, fqz = wz - nnz * ft; if (CLK(cols, fqx, fqz, y + 1.5) === 1 && CLK(cols, fqx, fqz, y + 1.1) === 1) { fP = [fqx + nnx * 0.005, fqz + nnz * 0.005]; break; } }
              var wI = kind === 'board' ? 1.56 : kind === 'poster' ? 0.72 : 1.86, yA = y + (kind === 'board' ? 0.98 : kind === 'poster' ? 1.1 : 1.4), yB = y + (kind === 'sign' ? 2.08 : 2.06);
              if (!fP || BC.CLS.fits(cols, DWAYS, fP, [nnx, nnz], wI, yA, yB, y, { front: [0.05, 0.09], back: 0.035 })) { n.skipped = (n.skipped || 0) + 1; continue; }
              wx = fP[0]; wz = fP[1]; }
            (BC.DRESS = BC.DRESS || []).push({ k: kind, ci: kind === 'lock' ? n.lock : n.board, x: ix, z: iz, y: y, a: ra, len: len, dep: dep, ux: A[0], uz: A[1], nx: -Bv[0] * side, nz: -Bv[1] * side, wx: wx, wz: wz });   // (v234: for the wayfinding signs to keep clear of, and the game's lockers and notice boards)
            if (kind === 'plant') {   // a round pot and a bushy plant of soft balls of leaves
              var pk = ['palm', 'rubber', 'snake'][n.plant % 3], pst = pk === 'palm' ? 'cyl' : ['cyl', 'bowl', 'taper'][(n.plant >> 1) % 3];   // (v269: a real plant, grown leaf by leaf, in a glazed pot)
              BC.MODELS.place(FB, hex, MT, BC.MODELS.plant(pk, n.plant % 4, pst), ix, y, iz, n.plant * 1.9, { pot: pst === 'taper' ? '#b8613c' : ['#ece8e0', '#2f3236', '#9aa3a8', '#3f5a4c'][n.plant % 4] }, pk === 'snake' ? 1.15 : 1.25);
              cols.add(ix, iz, 0.26, 0.26, 0, y, y + 1.3, 7); n.plant++;
            } else if (kind === 'lock') {   // a bank of lockers in a bright colour, two tiers
              // (v268: steel lockers as they are - a carcass with softened edges on a dark plinth, each door with its shadow gap, three
              //  vent slits at its head, a number plate and its handle)
              var PSY = BC.PROPSYS;
              if (PSY && PSY.has('locker')) {   // (v333) real steel lockers: the locker model, three doors to a unit, as many units as fill the bank - scaled a touch to fit it exactly
                var lsz = PSY.size('locker'), lk = Math.max(1, Math.round(len / lsz[2])), lsc = len / lk / lsz[2], lnx = -Bv[0] * side, lnz = -Bv[1] * side, la = Math.atan2(-lnz, lnx), lb = -dep / 2 + lsz[0] * lsc / 2;
                for (var lq = 0; lq < lk; lq++) { var lu = -len / 2 + (lq + 0.5) * len / lk; PSY.put('locker', ix + A[0] * lu + lnx * lb, y, iz + A[1] * lu + lnz * lb, la, lsc); }
                cols.add(ix, iz, len / 2, dep / 2, ra, y, y + 1.8 * lsc, 7); n.lock++; continue; }
              var lc = LOCK[n.lock % 5], GAPC = hex('#1e2124'), MDL = BC.MODELS; FB.add(MDL.rbox(len, 1.72, dep, 0.006, 1), M4.trs(ix, y + 0.08, iz, ra, 1, 1, 1), lc, MT.metal);
              box(ix, iz, y, y + 0.08, ra, len - 0.04, dep - 0.06, hex('#2a2c30'), MT.paint);
              var fo = dep / 2 + 0.002, fxc = ix - Bv[0] * side * fo, fzc = iz - Bv[1] * side * fo;
              box(fxc, fzc, y + 0.93, y + 0.936, ra, len - 0.02, 0.006, GAPC, MT.paint);   // (between the two tiers)
              for (var q = 0; q < 6; q++) { var u = -len / 2 + (q + 0.5) * len / 6, fx = ix + A[0] * u - Bv[0] * side * (dep / 2 + 0.005), fz = iz + A[1] * u - Bv[1] * side * (dep / 2 + 0.005);
                if (q > 0) { var us = -len / 2 + q * len / 6; box(ix + A[0] * us - Bv[0] * side * fo, iz + A[1] * us - Bv[1] * side * fo, y + 0.1, y + 1.78, ra, 0.006, 0.006, GAPC, MT.paint); }
                [0.45, 1.35].forEach(function (hy) { box(fx, fz, y + hy - 0.02, y + hy + 0.02, ra, 0.04, 0.012, hex('#e8eef3'), MT.metal);
                  [0, 1, 2].forEach(function (j) { box(fx, fz, y + hy + 0.3 + j * 0.03, y + hy + 0.308 + j * 0.03, ra, len / 6 * 0.5, 0.006, GAPC, MT.paint); });
                  box(fx, fz, y + hy + 0.17, y + hy + 0.21, ra, 0.07, 0.008, hex('#d9dde0'), MT.metal); }); }
              cols.add(ix, iz, len / 2, dep / 2, ra, y, y + 1.8, 7); n.lock++;
            } else if (kind === 'poster') {   // (v269) a framed poster: a school campaign, its title on a coloured band, a picture and a few lines of text
              var pnx = -Bv[0] * side, pnz = -Bv[1] * side, pux = pnz, puz = -pnx, pbx = wx + pnx * 0.036, pbz = wz + pnz * 0.036, PS = POSTERS[(n.poster = (n.poster || 0) + 1) % POSTERS.length];
              box(wx + pnx * 0.012, wz + pnz * 0.012, y + 1.12, y + 2.04, ra, 0.66, 0.044, hex('#2a2d31'), MT.paint);   // (v331: its frame, back to the wall)
              quadW(pbx, pbz, pux, puz, 0.66, 0.92, y + 1.12, hex('#2a2d31'), pnx, pnz);
              quadW(pbx + pnx * 0.003, pbz + pnz * 0.003, pux, puz, 0.6, 0.86, y + 1.15, hex('#f6f4ee'), pnx, pnz);
              quadW(pbx + pnx * 0.005, pbz + pnz * 0.005, pux, puz, 0.6, 0.17, y + 1.84, hex(PS[1]), pnx, pnz);
              quadW(pbx + pnx * 0.005, pbz + pnz * 0.005, pux, puz, 0.5, 0.34, y + 1.44, hex(PS[2]), pnx, pnz);
              quadW(pbx + pnx * 0.006, pbz + pnz * 0.006, pux, puz, 0.3, 0.16, y + 1.52, hex(PS[1]), pnx, pnz);
              [1.33, 1.28, 1.23].forEach(function (ly, li) { quadW(pbx + pnx * 0.005, pbz + pnz * 0.005, pux, puz, 0.48 - li * 0.08, 0.018, y + ly, hex('#8c9096'), pnx, pnz); });
              text(FB, PS[0], [pbx + pnx * 0.008, pbz + pnz * 0.008], pux, puz, pnx, pnz, y + 1.87, 0.017, hex('#ffffff'), MT);
            } else if (kind === 'bins') {   // (v269) a recycling point: general waste, paper, cans and plastic
              BC.MODELS.place(FB, hex, MT, BC.MODELS.recycleBins(), ix, y, iz, Math.atan2(Bv[1] * side, -Bv[0] * side)); cols.add(ix, iz, len / 2, 0.22, ra, y, y + 0.85, 7);
            } else if (kind === 'bench') {   // a timber bench on steel legs
              FB.add(BC.MODELS.rbox(len, 0.045, 0.38, 0.012, 1), M4.trs(ix, y + 0.425, iz, ra, 1, 1, 1), hex('#c99a5b'), MT.veneer);   // (v268: a timber top with rounded edges)
              [-1, 1].forEach(function (e) { box(ix + A[0] * e * (len / 2 - 0.12), iz + A[1] * e * (len / 2 - 0.12), y, y + 0.42, ra, 0.05, 0.34, hex('#3a3d42'), MT.metal); });
              cols.add(ix, iz, len / 2, 0.2, ra, y, y + 0.47, 7); n.bench++;
            } else if (kind === 'sign') {   // a direction board: the floor's name, and each department - this way or that, or up / down the stairs
              var snx = -Bv[0] * side, snz = -Bv[1] * side, sux = snz, suz = -snx, sbx = wx + snx * 0.03, sbz = wz + snz * 0.03;
              var lines = wayLines(sbx, sbz, y, sux, suz); if (!lines.length) { n.board++; continue; }
              var bh = 0.34 + lines.length * 0.165;
              box(wx + snx * 0.009, wz + snz * 0.009, y + 2.05 - bh, y + 2.05, ra, len, 0.038, hex('#1f3a5f'), MT.paint);   // (v331: the sign's body, back to the wall)
              quadW(sbx, sbz, sux, suz, len, bh, y + 2.05 - bh, hex('#1f3a5f'), snx, snz); quadW(sbx + snx * 0.004, sbz + snz * 0.004, sux, suz, len - 0.06, bh - 0.06, y + 2.08 - bh, hex('#f4f6f8'), snx, snz);
              quadW(sbx + snx * 0.006, sbz + snz * 0.006, sux, suz, len - 0.06, 0.2, y + 1.82, hex('#1f3a5f'), snx, snz);
              text(FB, storeyTag(y), [sbx + snx * 0.009, sbz + snz * 0.009], sux, suz, snx, snz, y + 1.85, 0.026, hex('#ffffff'), MT);
              lines.forEach(function (ln, li) { text(FB, ln, [sbx + snx * 0.009, sbz + snz * 0.009], sux, suz, snx, snz, y + 1.6 - li * 0.165, 0.022, hex('#1b2a38'), MT); });
              n.board++;
            } else {   // a notice board with bright papers pinned to it
              var bc = BOARD[n.board % 3], bx = wx - Bv[0] * side * 0.0125, bz = wz - Bv[1] * side * 0.0125;
              box(bx, bz, y + 1.0, y + 2.0, ra, len, 0.045, bc, MT.paint);   // (v331: from inside the wall's face out to 35 mm)
              for (var pq = 0; pq < 5; pq++) { var u2 = -len / 2 + 0.2 + (pq % 3) * (len - 0.4) / 2, v2 = pq < 3 ? 1.62 : 1.22, fx2 = bx + A[0] * u2 - Bv[0] * side * 0.026, fz2 = bz + A[1] * u2 - Bv[1] * side * 0.026;
                box(fx2, fz2, y + v2, y + v2 + 0.3, ra + (pq % 2 ? 0.05 : -0.04), 0.24, 0.006, PAPER[(pq + n.board) % 5], MT.paint); }
              n.board++; }
          }
          // (v333) between those, now and then: a fire extinguisher on the floor against the wall, a water cooler, a yellow wet-floor sign
          //  stood out a little from the wall - the free models (js/props.js), each only where its wall is solid, its floor is there,
          //  nothing stands in its way, and clear of doorways, stairs and lifts
          var PSG = BC.PROPSYS; if (!PSG) return;
          for (var tg = -a2 + 3.0; tg < a1 - 1.4; tg += 3.2) {
            var gk = ['ext', null, 'cooler', 'ext', null, 'wetsign', 'ext', null][(n.gap = (n.gap || 0) + 1) % 8]; if (!gk) continue;
            var gm = gk === 'ext' ? 'extinguisher' : gk; if (!PSG.has(gm)) continue; var gs = PSG.size(gm);
            var gpx = c0[0] + A[0] * tg, gpz = c0[1] + A[1] * tg, gwx = gpx + Bv[0] * side * (half - 0.05), gwz = gpz + Bv[1] * side * (half - 0.05);
            if (!hitWall(gwx + Bv[0] * side * 0.12, gwz + Bv[1] * side * 0.12, y)) continue;
            var gnx = -Bv[0] * side, gnz = -Bv[1] * side, gF = null;
            for (var gft = -0.35; gft < 0.6; gft += 0.005) { var gqx = gwx - gnx * gft, gqz = gwz - gnz * gft; if (BC.CLS && BC.CLS.kindAt(cols, gqx, gqz, y + 0.5) === 1 && BC.CLS.kindAt(cols, gqx, gqz, y + 1.1) === 1) { gF = [gqx + gnx * 0.005, gqz + gnz * 0.005]; break; } }
            if (!gF) continue;   // (solid wall behind, its face found)
            var gout = gk === 'wetsign' ? 0.55 : gs[0] / 2 + 0.03, gix = gF[0] + gnx * gout, giz = gF[1] + gnz * gout, gw = gk === 'wetsign' ? 0.4 : gs[2] / 2 + 0.04;
            if (nearDoorway(gix, giz, y, gw + 0.5) || nearStair(gix, giz, y) || nearLift(gix, giz, y) || !onFloor(gix, giz, y)) continue;
            if (gk === 'wetsign' ? !free(gix, giz, y, 0.3) : (!free(gix + gnx * (gs[0] / 2 + 0.06), giz + gnz * (gs[0] / 2 + 0.06), y, gs[2] / 2) || !free(gix, giz, y, 0.04))) continue;   // (its own footprint and the floor in front of it clear - the wall behind it is meant to be there)
            if ((BC.DRESS || []).some(function (d) { return Math.abs(d.y - y) < 0.5 && Math.hypot(d.x - gix, d.z - giz) < (d.len || 1) / 2 + gw + 0.15; })) continue;
            (BC.WALLKIT = BC.WALLKIT || []).push({ k: gk, x: gix, z: giz, y: y, wx: gF[0], wz: gF[1] });   // (v383: for the teachers' jobs - js/jobs.js - to keep clear of)
            var ga = gk === 'wetsign' ? Math.atan2(-A[1], A[0]) : Math.atan2(-gnz, gnx);   // (its front to the corridor; the sign's two faces up and down it)
            if (gk === 'ext') {   // (v334) on the wall, as the fire regulations have it: hung on its bracket, its handle a metre up; the identification
              //  sign just above it and the fire-extinguisher sign above that - only where the wall is solid all the way up to the sign
              if (!(BC.CLS.kindAt(cols, gF[0] - gnx * 0.01, gF[1] - gnz * 0.01, y + 1.75) === 1 && BC.CLS.kindAt(cols, gF[0] - gnx * 0.01, gF[1] - gnz * 0.01, y + 1.25) === 1)) continue;
              var eo = gs[0] / 2 + 0.05, EY = y + 0.42; PSG.put('extinguisher', gF[0] + gnx * eo, EY, gF[1] + gnz * eo, ga, 1);
              FB.add(PRIMS.topSides, M4.trs(gF[0] + gnx * 0.02, EY + 0.32, gF[1] + gnz * 0.02, Math.atan2(-A[1], A[0]), 0.09, 0.26, 0.04), hex('#2e3135'), MT.metal);   // (the bracket's back plate)
              FB.add(PRIMS.topSides, M4.trs(gF[0] + gnx * 0.06, EY + 0.5, gF[1] + gnz * 0.06, Math.atan2(-A[1], A[0]), 0.05, 0.03, 0.08), hex('#2e3135'), MT.metal);    // (its hook, under the valve)
              if (PSG.has('firetype')) PSG.put('firetype', gF[0] + gnx * 0.01, y + 1.36, gF[1] + gnz * 0.01, ga, 1);   // (above the painted bands)
              if (PSG.has('firesign')) PSG.put('firesign', gF[0] + gnx * 0.01, y + 1.58, gF[1] + gnz * 0.01, ga, 1);
              cols.add(gF[0] + gnx * eo, gF[1] + gnz * eo, gs[0] / 2 + 0.03, gs[2] / 2, ga, EY, EY + gs[1], 7); n.ext = (n.ext || 0) + 1; continue; }
            PSG.put(gm, gix, y, giz, ga, 1); cols.add(gix, giz, gs[2] / 2, gs[0] / 2, ga + Math.PI / 2, y, y + gs[1], 7); n[gk] = (n[gk] || 0) + 1; }
        });
      });
      if (window.console) console.log('corridors dressed', JSON.stringify(n));
    })();
    // ---- painted rooms: warm white walls, and one feature wall - the wall facing the door - in a quiet version of the subject's colour
    //      (floor to 2.9 m), as new schools are finished; only on wall, never across a doorway or over glazing ----
    (function () {
      var PAL = [[/math/i, '#4f8fe0'], [/english|drama|langu|french|spanish|irish|library/i, '#e8679a'], [/science|bio|chem|phys|lab/i, '#4dbb6a'], [/hist|geog|re |relig|business|econ/i, '#f0a83c'],
                 [/ict|comput|digital|graphic|careers|av\//i, '#28b5b0'], [/art|3d|ceram|design|tech/i, '#f07b4f'], [/music|ensemb|keyb|record/i, '#9a6fdb'], [/office|hod|staff|principal|secretary|board|seale|sick|prefect|common/i, '#d9a441']];
      var nP = 0, PAINTED = [];
      function quiet(c) { var g = (c[0] + c[1] + c[2]) / 3; return [0, 1, 2].map(function (i) { var v = c[i] + (g - c[i]) * 0.5; return v + (0.93 - v) * 0.38; }).concat([0]); }   // (half the saturation, lifted towards a soft pale)
      (info.rooms || []).forEach(function (r) { if (r.cls !== 'class' && r.cls !== 'ict' && r.cls !== 'art' && r.cls !== 'office' && r.cls !== 'other') return;
        var cs = null; for (var i = 0; i < PAL.length; i++) if (PAL[i][0].test(r.name)) { cs = PAL[i][1]; break; } if (!cs) cs = '#5aa0d8';
        var feat = quiet(hex(cs)), y = r.y, ex = r.ex, ez = r.ez, hx = r.wX / 2, hz = r.wZ / 2;
        var back = r.inn ? [r.inn[0], r.inn[1]] : null; if (!back) return;
        [[ex, ez, hx, hz], [[-ex[0], -ex[1]], ez, hx, hz], [ez, ex, hz, hx], [[-ez[0], -ez[1]], ex, hz, hx]].forEach(function (sd) {
          var nrm = sd[0], tng = sd[1], dn = sd[2], dt = sd[3], ang = Math.atan2(-tng[1], tng[0]);
          if (nrm[0] * back[0] + nrm[1] * back[1] <= 0.7) return;
          for (var t = -dt + 0.25; t < dt - 0.2; t += 0.5) {
            var ix = r.x + tng[0] * t, iz = r.z + tng[1] * t, f = -1;
            for (var q = dn - 0.6; q < dn + 0.4; q += 0.02) if (hitWall(ix + nrm[0] * q, iz + nrm[1] * q, y)) { f = q; break; }   // (the wall's face)
            if (f < 0 || nearDoorway(ix + nrm[0] * f, iz + nrm[1] * f, y, 0.55)) continue;
            var hc = hitWall(ix + nrm[0] * (f + 0.03), iz + nrm[1] * (f + 0.03), y); if (hc && hc.kind === 2) continue;   // (not over the glazing)
            // (v235: the face found to the millimetre - the 2 cm search left a painted piece anywhere from 6 mm proud to buried in the
            //  wall, and in the plaster lining's plane it flickered with it: the board stands 2 cm out, clear of any lining)
            var qa = f - 0.02, qb = f; for (var it = 0; it < 7; it++) { var qm = (qa + qb) / 2; if (hitWall(ix + nrm[0] * qm, iz + nrm[1] * qm, y)) qb = qm; else qa = qm; }
            var px = ix + nrm[0] * (qa - 0.0105), pz = iz + nrm[1] * (qa - 0.0105);
            // (and one board to a place: two rooms open to each other both painted the same stretch of wall, each its own colour, and
            //  the two boards flickered through each other)
            if (PAINTED.some(function (q) { return Math.abs(q[2] - y) < 0.5 && Math.hypot(q[0] - px, q[1] - pz) < 0.49 && q[3] * nrm[0] + q[4] * nrm[1] > 0.7; })) continue;
            PAINTED.push([px, pz, y, nrm[0], nrm[1]]);
            FB.add(PRIMS.topSides, M4.trs(px, y + 1.5, pz, ang, 0.5, 2.8, 0.019), feat, MT.paint);
            nP++; } }); });
      if (window.console) console.log('painted wall pieces', nP);
    })();
    if (BC.wayfind) try { BC.wayfind({ S: S, info: info, FB: FB, cols: cols, PRIMS: PRIMS, hex: hex, MT: MT, P: P, doors: DOORS }); } catch (e) { if (window.console) console.error('wayfinding', e); } 
    // (v331) the classrooms' display boards last of all, so they can see every wall, window, door, cupboard and bank of lockers
    (BC.__DISPQ || []).forEach(function (q) { try { BC.wallDisplays(q); } catch (e) { if (window.console) console.error('wall displays', e); } }); BC.__DISPQ = null;
    try { clearDoorways(); } catch (e) { if (window.console) console.error('doorways', e); }
    try { snapToWalls(); } catch (e) { if (window.console) console.error('snap', e); }
    if (/floatchk/.test(location.search)) BC.__REC = REC;   // (for the floating-pieces check: tools/checks)
    FB.rec = null; if (FB.fine) FB.fine.rec = null;
    // ---- v237: DOORWAYS KEPT CLEAR. Every door has a clear space in front of it on both sides - its width, and a metre and a bit
    //      out (more for a wide leaf, the arc it swings through): any piece of furniture or fitting there - a desk, a table, an easel,
    //      a bench, a locker bank, a bin, a plant - comes out, the whole of it (its pieces gathered by touching, so no half desk is left
    //      floating), with its collision. Things on the wall itself stay: signs, boards, the frame, skirting, paint. And where the floor
    //      on one side of a door is higher than the other by a step's height or two - the art terrace's roof paving outside the 3D
    //      Classroom - a stone step is laid on the lower side, so it reads as a step and not a kerb across the doorway ----
    // (v238) flat things meant to be on a wall - boards, plaques, frames, lettering - that stand off it (the wall's line on the plans
    //  and where the fitting was set out differ by a few centimetres to a few tens): moved back onto the wall's face
    function snapToWalls() {
      function floorBelow(x, z, y) { var best = -1e9; cols.near(x, z).forEach(function (k) { if (k.dead || (k.kind !== 3 && k.kind !== 4 && k.kind !== 5 && k.kind !== 7) || k.y1 > y) return; var l = cols.local(k, x, z); if (Math.abs(l[0]) <= k.hw && Math.abs(l[1]) <= k.hd && k.y1 > best) best = k.y1; }); return best; }
      var R = REC.filter(function (r) { var b = r.bb; return !r.gone && b[3] >= b[0] && Math.abs(b[0]) < 5000 && b[4] - b[1] < 6 && b[3] - b[0] < 8 && b[5] - b[2] < 8; });
      var n = R.length, par = new Int32Array(n), G = new Map(), g = 0.015; for (var i = 0; i < n; i++) par[i] = i;
      function f(i) { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; }
      R.forEach(function (r, i) { var b = r.bb, x0 = Math.floor(b[0]), x1 = Math.floor(b[3]), z0 = Math.floor(b[2]), z1 = Math.floor(b[5]);
        for (var x = x0; x <= x1; x++) for (var z = z0; z <= z1; z++) { var k = x * 100000 + z, L = G.get(k); if (!L) G.set(k, L = []);
          for (var j = 0; j < L.length; j++) { var q = R[L[j]].bb; if (b[0] <= q[3] + g && b[3] >= q[0] - g && b[1] <= q[4] + g && b[4] >= q[1] - g && b[2] <= q[5] + g && b[5] >= q[2] - g) { var a = f(i), c = f(L[j]); if (a !== c) par[a] = c; } }
          L.push(i); } });
      var T = new Map(); R.forEach(function (r, i) { var k = f(i), t = T.get(k); if (!t) T.set(k, t = []); t.push(r); });
      var moved = 0, pcs = 0, MOV = [], LIST = [];
      // (first: whatever stood on something the doorways' clearing took out - a laptop on the desk, a bar on a machine - goes too)
      var GONEP = REC.filter(function (r) { return r.gone && r.bb[3] > r.bb[0] - 1 && Math.abs(r.bb[0]) < 5000; }), orphans = 0;
      function restsOnGone(b) { return GONEP.some(function (q) { var Q = q.bb; return Math.abs(Q[4] - b[1]) < 0.06 && b[0] < Q[3] && b[3] > Q[0] && b[2] < Q[5] && b[5] > Q[2]; }); }
      function heldUp(b) { var cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2;
        return cols.near(cx, cz).some(function (k) { if (k.dead) return false; var l = cols.local(k, cx, cz), ex = Math.max(0, Math.abs(l[0]) - k.hw), ez = Math.max(0, Math.abs(l[1]) - k.hd), d = Math.hypot(ex, ez), r2 = Math.max(b[3] - b[0], b[5] - b[2]) / 2;
          if ((k.kind === 3 || k.kind === 4 || k.kind === 5 || k.kind === 7) && Math.abs(k.y1 - b[1]) < 0.05 && d < 0.02) return true;
          return (k.kind === 1 || k.kind === 2) && k.y1 > b[1] && k.y0 < b[4] && d < r2 + 0.05; }); }
      if (GONEP.length) T.forEach(function (t) { if (t.length > 200) return; var b = t.reduce(function (u, r) { var q = r.bb; return [Math.min(u[0], q[0]), Math.min(u[1], q[1]), Math.min(u[2], q[2]), Math.max(u[3], q[3]), Math.max(u[4], q[4]), Math.max(u[5], q[5])]; }, [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);
        if (Math.max(b[3] - b[0], b[5] - b[2]) > 1.6 || !restsOnGone(b) || heldUp(b)) return;
        t.forEach(function (r) { r.b.collapse(r); }); t.moved = true; orphans++; });
      T.forEach(function (t) { LIST.push(t); if (t.length > 400 || t.moved) return;
        var a = t[0].yaw, ux = Math.cos(a), uz = -Math.sin(a), vx = Math.sin(a), vz = Math.cos(a), u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9, y0 = 1e9, y1 = -1e9, ok = true;
        t.forEach(function (r) { var b = r.bb, cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2, d = Math.abs(Math.sin(2 * (r.yaw - a)));
          if (d > 0.25) { ok = false; return; }   // (pieces turned to one another: not a flat thing - the papers pinned to a board are a little askew)
          var px = Math.cos(r.yaw), pz = -Math.sin(r.yaw), qx = Math.sin(r.yaw), qz = Math.cos(r.yaw);
          [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (e) { var x = cx + px * r.hx * e[0] + qx * r.hz * e[1], z = cz + pz * r.hx * e[0] + qz * r.hz * e[1], u = x * ux + z * uz, v = x * vx + z * vz;
            if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; });
          if (b[1] < y0) y0 = b[1]; if (b[4] > y1) y1 = b[4]; });
        if (!ok) return;
        var du = u1 - u0, dv = v1 - v0, thinU = du < dv, th = Math.min(du, dv), ln = Math.max(du, dv);
        if (th > 0.25 || ln < 0.15 || y1 - y0 < 0.08 || (th > 0.1 && (ln > 1.2 || y1 - y0 > 1.2))) return;   // (flat things, and small boxes on a wall: a dispenser, a panel)
        var fl = floorBelow((u0 + u1) / 2 * ux + (v0 + v1) / 2 * vx, (u0 + u1) / 2 * uz + (v0 + v1) / 2 * vz, y0 + 0.05); if (y0 - fl < 0.3) return;   // (standing on the floor)
        var nx = thinU ? ux : vx, nz = thinU ? uz : vz, mid = thinU ? (u0 + u1) / 2 : (v0 + v1) / 2, mo = thinU ? (v0 + v1) / 2 : (u0 + u1) / 2, lx = thinU ? vx : ux, lz = thinU ? vz : uz;
        var cx = mid * nx + mo * lx, cz = mid * nz + mo * lz;
        // the nearest wall face parallel to it, either side, across most of its length and height
        var best = null;
        [1, -1].forEach(function (sg) { var gap = null;
          for (var d = th / 2 + 0.005; d <= th / 2 + 0.42; d += 0.01) { var hitN = 0, tot = 0;
            for (var s2 = -0.4; s2 <= 0.41; s2 += 0.2) { tot++; var x = cx + nx * sg * d + lx * s2 * ln, z = cz + nz * sg * d + lz * s2 * ln;
              if (cols.near(x, z).some(function (k) { if (k.dead || (k.kind !== 1 && k.kind !== 2) || k.y1 < y1 - 0.02 || k.y0 > y0 + 0.02) return false; var l = cols.local(k, x, z); return Math.abs(l[0]) <= k.hw && Math.abs(l[1]) <= k.hd; })) hitN++; }
            if (hitN >= tot - 1) { gap = d - th / 2; break; } }
          if (gap !== null && (!best || gap < best.gap)) best = { gap: gap, sg: sg }; });
        if (!best || best.gap < 0.03) return;
        // (not through something else: lettering on a board, a sign on a panel - something of the fit-out between it and the wall - stays)
        var own = new Set(t), b0 = cx + nx * best.sg * (th / 2 + 0.004), c0 = cz + nz * best.sg * (th / 2 + 0.004), b1 = cx + nx * best.sg * (th / 2 + best.gap - 0.015), c1 = cz + nz * best.sg * (th / 2 + best.gap - 0.015);
        var SX0 = Math.min(b0, b1) - Math.abs(lx) * ln * 0.45, SX1 = Math.max(b0, b1) + Math.abs(lx) * ln * 0.45, SZ0 = Math.min(c0, c1) - Math.abs(lz) * ln * 0.45, SZ1 = Math.max(c0, c1) + Math.abs(lz) * ln * 0.45, SY0 = y0 + 0.01, SY1 = y1 - 0.01, inGap = false;
        for (var gx = Math.floor(SX0); gx <= Math.floor(SX1) && !inGap; gx++) for (var gz = Math.floor(SZ0); gz <= Math.floor(SZ1) && !inGap; gz++) { var GL = G.get(gx * 100000 + gz); if (!GL) continue;
          for (var gi = 0; gi < GL.length; gi++) { var q = R[GL[gi]]; if (own.has(q) || q.gone) continue; var Q = q.bb; if (Q[0] < SX1 && Q[3] > SX0 && Q[2] < SZ1 && Q[5] > SZ0 && Q[1] < SY1 && Q[4] > SY0) { inGap = true; break; } } }
        if (inGap) return;
        var mx = nx * best.sg * (best.gap - 0.008), mz = nz * best.sg * (best.gap - 0.008);
        MOV.push({ nx: -nx * best.sg, nz: -nz * best.sg, f: (cx * nx + cz * nz) * -best.sg + th / 2, lx: lx, lz: lz, l0: mo - ln / 2, l1: mo + ln / 2, y0: y0, y1: y1, mx: mx, mz: mz, t: t });
        t.forEach(function (r) { var A = r.b.p.a; for (var q = r.s * 3; q < (r.s + r.k) * 3; q += 3) { A[q] += mx; A[q + 2] += mz; } r.bb[0] += mx; r.bb[3] += mx; r.bb[2] += mz; r.bb[5] += mz; pcs++; });
        t.moved = true; moved++; });
      // (lettering, papers, plates fixed to the face of a board that moved go with it)
      var rode = 0;
      if (MOV.length) LIST.forEach(function (t) { if (t.length > 400 || t.moved) return; var b = t.reduce(function (u, r) { var q = r.bb; return [Math.min(u[0], q[0]), Math.min(u[1], q[1]), Math.min(u[2], q[2]), Math.max(u[3], q[3]), Math.max(u[4], q[4]), Math.max(u[5], q[5])]; }, [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);
        var cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2, cy = (b[1] + b[4]) / 2;
        for (var i = 0; i < MOV.length; i++) { var M = MOV[i]; if (cy < M.y0 - 0.02 || cy > M.y1 + 0.02) continue;
          var l = cx * M.lx + cz * M.lz; if (l < M.l0 - 0.02 || l > M.l1 + 0.02) continue;
          var ext = Math.abs((b[3] - b[0]) / 2 * M.nx) + Math.abs((b[5] - b[2]) / 2 * M.nz), d = cx * M.nx + cz * M.nz - M.f;   // (how far in front of the board's face it stands, its depth either side)
          if (ext > 0.06 || d - ext < -0.01 || d - ext > 0.04) continue;
          t.forEach(function (r) { var A = r.b.p.a; for (var q = r.s * 3; q < (r.s + r.k) * 3; q += 3) { A[q] += M.mx; A[q + 2] += M.mz; } r.bb[0] += M.mx; r.bb[3] += M.mx; r.bb[2] += M.mz; r.bb[5] += M.mz; });
          t.moved = true; rode++; break; } });
      BC.__snap = { things: T.size, moved: moved, pieces: pcs, rode: rode, orphans: orphans };
    }
    function clearDoorways() {
      // the pieces gathered into things: each piece joins the thing before it if it touches it (within 12 cm) and the thing stays
      //  under 4 m across; thin, flat pieces on the walls - signs, skirting, boards, paint, lettering - are left out of it all
      var things = [], cur = null;
      function thin(r) { var hy = r.bb[4] - r.bb[1], th = 2 * Math.min(r.hx, r.hz);   // (a plate on a wall, lettering, a strip of skirting, a mat)
        return (r.id && r.k <= 12) || th < 0.045 || (hy < 0.2 && th < 0.06) || hy < 0.04; }
      REC.forEach(function (r) { var bb = r.bb; if (!(bb[3] > bb[0] - 1)) return; if (thin(r)) { cur = null; return; }
        if (cur) { var U = cur.bb, g = 0.12;
          if (bb[0] < U[3] + g && bb[3] > U[0] - g && bb[2] < U[5] + g && bb[5] > U[2] - g && bb[1] < U[4] + g && bb[4] > U[1] - g &&
            Math.max(U[3], bb[3]) - Math.min(U[0], bb[0]) < 4 && Math.max(U[5], bb[5]) - Math.min(U[2], bb[2]) < 4) {
            cur.parts.push(r); cur.bb = [Math.min(U[0], bb[0]), Math.min(U[1], bb[1]), Math.min(U[2], bb[2]), Math.max(U[3], bb[3]), Math.max(U[4], bb[4]), Math.max(U[5], bb[5])]; return; } }
        cur = { parts: [r], bb: bb.slice() }; things.push(cur); });
      // each door's clear space: its jambs' depth either side (the wall's thickness there), then out from the wall
      var Z = [];
      DOORS.forEach(function (d) { if (d.slide && d.len > 2.6) return; var ux = Math.cos(d.a), uz = -Math.sin(d.a), nx = Math.sin(d.a), nz = Math.cos(d.a);
        function depth(sg) { var jx = d.x + ux * (d.len / 2 + 0.12), jz = d.z + uz * (d.len / 2 + 0.12), w = 0.05;
          for (var q = 0.02; q < 1.0; q += 0.02) { if (!hitWall(jx + nx * sg * q, jz + nz * sg * q, d.y)) { w = q; break; } } return Math.min(0.9, w); }
        var leaf = d.pair ? d.len / 2 : d.len, D = Math.max(1.15, leaf + 0.2);
        Z.push({ d: d, ux: ux, uz: uz, nx: nx, nz: nz, hl: d.len / 2 - 0.02, a: depth(1), b: depth(-1), D: D }); });
      function hits(z, cx, cz, yaw, hx, hz, y0, y1) {   // a box (centre, turn, half sizes, heights) in this door's clear space?
        if (y1 < z.d.y + 0.08 || y0 > z.d.y + 2.0) return false;
        var ux = Math.cos(yaw), uz = -Math.sin(yaw), vx = Math.sin(yaw), vz = Math.cos(yaw), ts = [], ss = [];
        [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (k) { var x = cx + ux * hx * k[0] + vx * hz * k[1], zz = cz + uz * hx * k[0] + vz * hz * k[1], dx = x - z.d.x, dz = zz - z.d.z; ts.push(dx * z.ux + dz * z.uz); ss.push(dx * z.nx + dz * z.nz); });
        var t0 = Math.min.apply(null, ts), t1 = Math.max.apply(null, ts), s0 = Math.min.apply(null, ss), s1 = Math.max.apply(null, ss);
        if (Math.min(t1, z.hl) - Math.max(t0, -z.hl) < 0.06) return false;
        return Math.min(s1, z.a + z.D) - Math.max(s0, z.a + 0.04) > 0.06 || Math.min(s1, -z.b - 0.04) - Math.max(s0, -z.b - z.D) > 0.06; }
      var gone = 0, pieces = 0;
      things.forEach(function (t) { var bb = t.bb; if (Math.max(Math.abs(bb[0]), Math.abs(bb[2])) > 5000) return;
        var near = Z.filter(function (z) { return Math.abs(z.d.y - bb[1]) < 3 && Math.abs(z.d.x - (bb[0] + bb[3]) / 2) < 6 && Math.abs(z.d.z - (bb[2] + bb[5]) / 2) < 6; });
        if (!near.length || !t.parts.some(function (r) { var b2 = r.bb, cx = (b2[0] + b2[3]) / 2, cz = (b2[2] + b2[5]) / 2;
          return near.some(function (z) { return hits(z, cx, cz, r.yaw, r.hx, r.hz, b2[1], b2[4]); }); })) return;
        t.parts.forEach(function (r) { r.b.collapse(r); pieces++; }); gone++; });
      // and their collisions: anything to bump into (furniture, rails) in a door's clear space
      var cg = 0;
      cols.list.forEach(function (c) { if (c.dead || (c.kind !== 7 && c.kind !== 8) || c.game) return;
        var ex = Math.abs(c.hw * c.ca) + Math.abs(c.hd * c.sa), ez = Math.abs(c.hw * c.sa) + Math.abs(c.hd * c.ca);
        var near = Z.filter(function (z) { return Math.abs(z.d.y - c.y0) < 3 && Math.abs(z.d.x - c.cx) < 6 && Math.abs(z.d.z - c.cz) < 6; });
        if (near.some(function (z) { return hits(z, c.cx, c.cz, Math.atan2(c.sa, c.ca), c.hw, c.hd, c.y0, c.y1); })) { c.dead = true; cg++; } });
      if (cg) cols.rebuild();
      // a step where the floors either side differ by a step or two
      var STEPC = hex('#c9c1b3'), st = 0;
      function topAt(x, z, y) { var L = cols.near(x, z), best = -1e9; for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.dead || (c.kind !== 3 && c.kind !== 4) || c.y1 > y + 0.7 || c.y1 < y - 0.7) continue;
        var dx = x - c.cx, dz = z - c.cz; if (Math.abs(dx * c.ca - dz * c.sa) <= c.hw && Math.abs(dx * c.sa + dz * c.ca) <= c.hd && c.y1 > best) best = c.y1; } return best; }
      Z.forEach(function (z) { var d = z.d, hA = topAt(d.x + z.nx * (z.a + 0.45), d.z + z.nz * (z.a + 0.45), d.y), hB = topAt(d.x - z.nx * (z.b + 0.45), d.z - z.nz * (z.b + 0.45), d.y);
        if (hA < -1e8 || hB < -1e8) return; var dh = hA - hB; if (Math.abs(dh) < 0.2 || Math.abs(dh) > 0.5) return;
        var lowSg = dh > 0 ? -1 : 1, off = (lowSg > 0 ? z.a : z.b) + 0.2, lo = Math.min(hA, hB), hi = Math.max(hA, hB), top = lo + (hi - lo) / 2;
        var cx = d.x + z.nx * lowSg * off, cz = d.z + z.nz * lowSg * off;
        FB.add(P.box(), M4.trs(cx, (lo + top) / 2, cz, d.a, d.len + 0.1, top - lo, 0.4), STEPC, MT.paving);
        cols.add(cx, cz, d.len / 2 + 0.05, 0.2, d.a, lo, top, 3); st++; });
      stats.cleared = gone; if (window.console) console.log('doorways kept clear:', gone, 'things (' + pieces + ' pieces),', cg, 'collisions;', st, 'threshold steps');
      BC.__doorClear = { things: gone, pieces: pieces, cols: cg, steps: st };
    }  // (v234: js/wayfind.js)
    if (window.console) console.log('fit-out: classrooms', stats.rooms, 'systems and design panes', stats.sdPanes, 'fronts from the plans', stats.planFront, 'teaching walls', stats.twall, 'teachers desks', stats.tdesk, 'missing', JSON.stringify(stats.tmiss || []), 'ICT rooms', stats.ict, 'signs', stats.signs, 'doors', DOORS.length, 'store doors', stats.stores || 0, 'dropped (no doorway)', stats.dropped || 0, 'unseated', stats.unseated || 0, 'sliding', DOORS.filter(function (d) { return d.slide; }).length);
  };
  var SCREEN = null;
  // each frame: the hall's LED screen - the slide showing (6 s each, fading through dark between them), the clock, the ticker
  BC.drawScreen = function (R, T) {
    var S2 = SCREEN, sc = S2 ? S2.s || 1 : 1; if (!S2 || !R.inView(S2.x, S2.y + S2.h * sc / 2, S2.zl - S2.w * sc / 2, S2.w * sc)) return;
    var ob = BC.game && BC.game.objective ? BC.game.objective() : null, key = ob ? ob.title + '|' + ob.hint : '';
    if (key !== S2.objKey) { S2.objKey = key; try { S2.objMesh = ob ? S2.objSlide(ob.title, ob.hint) : null; } catch (e) { S2.objMesh = null; } }
    var per = 6, n = Math.floor(T / per), ph = T % per, f = Math.min(1, ph / 0.45, (per - ph) / 0.45), fade = 0.15 + 0.85 * Math.max(0, f);
    var mesh = S2.objMesh && n % 2 === 0 ? S2.objMesh : S2.slides[Math.floor(n / (S2.objMesh ? 2 : 1)) % S2.slides.length];   // (every other slide: your objective)
    R.draw(mesh, M4.trs(S2.x, S2.y, S2.zl, 0, sc, sc, sc), [fade, fade, fade, 1]);
    var now = new Date(), hh = ('0' + now.getHours()).slice(-2), mm = ('0' + now.getMinutes()).slice(-2), ck = hh + (now.getSeconds() % 2 ? ':' : ' ') + mm;
    for (var i = 0; i < ck.length; i++) { var g = S2.clock[ck[i]]; if (g) R.draw(g, M4.trs(S2.x, S2.y + (S2.h - 0.6) * sc, S2.zl - (S2.w - 1.75 + i * 0.32) * sc, 0, sc, sc, sc)); }
    var cw = 0.2, L = S2.tick.length, off = (T * 1.1) % (L * cw), u0 = 0.25, u1 = S2.w - 0.25;
    for (var j = 0; j < L; j++) { var u = j * cw - off; if (u < u0 - 0.01) u += L * cw; if (u < u0 || u + cw > u1) continue;
      var gm = S2.glyph[S2.tick[j]]; if (gm) R.draw(gm, M4.trs(S2.x, S2.y + 0.19 * sc, S2.zl - u * sc, 0, sc, sc, sc)); }
  };
  // each frame: doors open as you come within reach (swing about the hinge; the entrance pair slides apart) and close behind you
  BC.drawDoors = function (R, D, me, dt, eye) {
    if (!D) return; var M = D.mesh, H = 2.1, T = 0.045;
    for (var i = 0; i < D.list.length; i++) {
      var d = D.list[i], dx = me.x - d.x, dz = me.z - d.z, dist = Math.hypot(dx, dz), dy = me.y - d.y;
      if (dist > 45 || Math.abs(dy) > 6) continue;
      // a door opens as you come up to it - in front of it, not just walking past along the corridor - and swings away from you
      // (into the room as you go in, out as you come out), so the leaves never stand in the corridor in front of you
      var ca = Math.cos(d.a), sa = Math.sin(d.a), along = dx * ca - dz * sa, across = dx * sa + dz * ca;
      if (d.store && d.store.busy && dist < 1.5 && dy > -1 && dy < 2.5 && BC.game && BC.game.toast) { var nowT = Date.now(); if (!d.msgT || nowT - d.msgT > 9000) { d.msgT = nowT;
        BC.game.toast((d.store.music ? ['🎵 Sounds like someone’s practising in there. Best not disturb.', '🎹 Scales, scales and more scales... someone’s practising. Best not disturb.', '🎻 Someone’s rehearsing for a grade exam in there - best not disturb.']
          : ['🤫 It sounds busy in there. Best not disturb.', '📞 There’s a private phone call happening. Best not disturb.', '🚪 Someone’s in a meeting in there - best not disturb.'])[(d.msgN = ((d.msgN || 0) + 1)) % 3], 3200); } }
      var want = !d.store && !d.locked && (d.slide ? dist < 3.2 : Math.abs(along) < d.len / 2 + 0.45 && Math.abs(across) < 2.2) && dy > -1 && dy < 2.5 ? 1 : 0;
      // (in third person it also stays open while the camera behind you is near it, so it never shuts between you and the camera -
      //  v382: a store's or a locked door never: the camera coming up behind you had swung them open)
      if (!want && eye && !d.slide && !d.store && !d.locked) { var ex = eye[0] - d.x, ez = eye[2] - d.z, ea = ex * ca - ez * sa, ec = ex * sa + ez * ca;
        if (Math.abs(ea) < d.len / 2 + 0.45 && Math.abs(ec) < 3.6 && eye[1] - d.y > -1 && eye[1] - d.y < 3 && Math.abs(across) < 4) want = 1; }
      if (want && !d.t) d.from = across > 0 ? 1 : -1;   // (the side you came from, kept while it is open)
      if (want && !d._w) { d._w = 1; d._c = 1; if (BC.doorSnd) BC.doorSnd(!!d.slide, true, dist); } else if (!want && d._w) d._w = 0;   // (v410: its sound - js/footsteps.js)
      if (!want && d._c && d.t < 0.12) { d._c = 0; if (BC.doorSnd) BC.doorSnd(!!d.slide, false, dist); }
      d.t += (want - d.t) * Math.min(1, dt * (d.slide ? 3 : 6)); if (d.t < 0.01 && !want) d.t = 0;
      if (!R.inView(d.x, d.y + 1, d.z, d.len)) continue;
      var leaves = d.pair ? 2 : 1, lw = d.len / leaves, mesh = d.locked && d.ph && M.ph ? M.ph : d.locked ? M.wood : d.store ? M.store : d.exit ? M.exit : d.glass ? M.glass : (d.ph && M.ph) ? M.ph : M.wood;
      if (d.exit && M.exitSign) { var es = d.exit.side, nxs = sa * es, nzs = ca * es; R.draw(M.exitSign, M4.trs(d.x + nxs * (d.exit.off || 0.3), d.y + 2.2, d.z + nzs * (d.exit.off || 0.3), d.a + (es > 0 ? 0 : Math.PI), 1, 1, 1)); }   // (v281: FIRE EXIT over it, inside)
      var side = -(d.from || 1);   // (the leaves turn towards the far side)
      for (var k = 0; k < leaves; k++) {
        var s = k === 0 ? -1 : 1, hx = d.x + ca * s * d.len / 2, hz = d.z - sa * s * d.len / 2, m;
        if (d.slide) { var off = d.t * lw * 0.95, o = s < 0 ? -lw - off : off; m = M4.trs(d.x + ca * o, d.y, d.z - sa * o, d.a, lw, H, T); }
        else { var rot = d.a + (s < 0 ? 0 : Math.PI) + side * s * d.t * 1.45; m = M4.trs(hx, d.y, hz, rot, lw, H, T); }
        R.draw(mesh, m);
      }
    }
  };
  // ---- v171: every door checked once the rooms are known - a door with a store, a cleaners' cupboard, a plant room, a riser or
  //      the like on either side is a store's door (painted steel, shut, searchable), whatever the plans' tags said about its extent ----
  var STOREISH = /\b(stores?|storage|st\.?|clnr|cleaners?'?|equip\.?|cupboard|cpd|riser|plant|switch room|boiler|tank room|comms|server room|data|elec|meter|bin store|duct|void|darkroom|kiln)\b/i;
  BC.hooks = BC.hooks || [];
  BC.hooks.push({ ready: function (rp) {
    var W = rp.W, DL = (W.doors && W.doors.list) || [], n = 0; if (!BC.roomAt) return;
    // (v254) the space on one side of a door, filled out to its walls and the other doors near it (0.25 m cells, up to cap m2):
    //  its area, whether it takes in a point (a room's label), and whether another door opens off it (a lobby, not a cupboard)
    var C0 = W.cols;
    function wallAt(x, z, y) { var L = rp.nearAll(x, z, 0.05), yh = y + 1.0; for (var i = 0; i < L.length; i++) { var c = L[i]; if ((c.kind !== 1 && c.kind !== 2) || c.y0 > yh || c.y1 < yh) continue;
      var l = C0.local(c, x, z); if (Math.abs(l[0]) <= c.hw + 0.02 && Math.abs(l[1]) <= c.hd + 0.02) return true; } return false; }
    function side(d, sg, cap, tx, tz) { var ND = DL.filter(function (o) { return Math.abs(o.y - d.y) < 0.5 && Math.hypot(o.x - d.x, o.z - d.z) < 12; }), G = 0.25;
      var nx = Math.sin(d.a), nz = Math.cos(d.a), x0 = d.x + nx * sg * 0.35, z0 = d.z + nz * sg * 0.35, seen = { '0,0': 1 }, q = [[0, 0]], n = 0, other = false, has = false;
      function shut(x, z) { if (wallAt(x, z, d.y)) return true;
        for (var i = 0; i < ND.length; i++) { var o = ND[i], dx = x - o.x, dz = z - o.z, ua = Math.cos(o.a), ub = -Math.sin(o.a);
          if (Math.abs(dx * ua + dz * ub) < o.len / 2 + 0.05 && Math.abs(-dx * ub + dz * ua) < 0.14) { if (o !== d && Math.hypot(o.x - d.x, o.z - d.z) > 0.8) other = true; return true; } } return false; }   // (a door overlapping this one - the plans' pair drawn twice - is not another way out)
      while (q.length) { var c = q.pop(); n++; if (n * G * G > cap) return { area: 1e9, other: other, has: has };
        var cx = x0 + c[0] * G, cz = z0 + c[1] * G; if (tx !== undefined && Math.abs(cx - tx) < 0.3 && Math.abs(cz - tz) < 0.3) has = true;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (e) { var i = c[0] + e[0], j = c[1] + e[1], k = i + ',' + j; if (seen[k]) return; seen[k] = 1; if (shut(x0 + i * G, z0 + j * G)) return; q.push([i, j]); }); }
      return { area: n * G * G, other: other, has: has }; }
    var RMS = (BC.SCHOOL && BC.SCHOOL.rooms) || [];
    function labelOf(nm, d) { var b = null, bd = 1e9; RMS.forEach(function (r) { if (r[3] !== nm || Math.abs(r[2] - d.y) > 1.3) return; var dd = Math.hypot(r[0] - d.x, r[1] - d.z); if (dd < bd) { bd = dd; b = r; } }); return b; }
    BC.__doorSide = side;
    DL.forEach(function (d) { if (d.store || d.slide || (BC.neverStore && BC.neverStore(d.x, d.z, d.y))) return; var nx = Math.sin(d.a), nz = Math.cos(d.a);
      var A = BC.roomAt(d.x + nx * 0.9, d.y + 0.3, d.z + nz * 0.9) || '', Bn = BC.roomAt(d.x - nx * 0.9, d.y + 0.3, d.z - nz * 0.9) || '', sa = STOREISH.test(A), sb = STOREISH.test(Bn);
      if (!sa && !sb) return;
      // (v254: only if the store is really on that side - its label within the space the door opens into. A door off a foyer had been
      //  taken for an instrument store's, the store's label being in sight of the doorway past the jamb)
      var lab = labelOf(sa ? A : Bn, d); if (lab && !side(d, sa ? 1 : -1, 60, lab[0], lab[1]).has) return;
      d.store = { name: sa ? A : Bn, side: sa ? 1 : -1, late: true }; d.glass = false; d.t = 0;
      W.cols.add(d.x, d.z, d.len / 2, 0.05, d.a, d.y, d.y + 2.1, 1); n++; });
    if (window.console) console.log('fit-out: store doors locked late', n);
    // (v222) a door that opens onto solid wall - a riser or service cupboard the plans draw with its bi-fold or pair of doors, its
    //  inside built solid - is a cupboard: shut and searchable like a store, not a door that swings open onto a wall
    var C = W.cols, nc = 0;
    function solidAt(x, z, y) { var L = rp.nearAll(x, z, 0.05), yh = y + 1.0; for (var i = 0; i < L.length; i++) { var c = L[i]; if ((c.kind !== 1 && c.kind !== 2) || c.y0 > yh || c.y1 < yh) continue;
      var l = C.local(c, x, z); if (Math.abs(l[0]) <= c.hw + 0.02 && Math.abs(l[1]) <= c.hd + 0.02) return true; } return false; }
    DL.forEach(function (d) { if (d.store || d.slide || (BC.neverStore && BC.neverStore(d.x, d.z, d.y))) return; var nx = Math.sin(d.a), nz = Math.cos(d.a), ux = Math.cos(d.a), uz = -Math.sin(d.a);
      function side(sg) { var k = 0; [-0.25, 0, 0.25].forEach(function (o) { var q = o * d.len; if (solidAt(d.x + nx * sg * 0.55 + ux * q, d.z + nz * sg * 0.55 + uz * q, d.y)) k++; }); return k; }
      var A = side(1), Bk = side(-1); if (!((A >= 2 && Bk === 0) || (Bk >= 2 && A === 0))) return;
      d.store = { name: 'Cupboard', side: A >= 2 ? 1 : -1, late: true }; d.glass = false; d.t = 0; W.cols.add(d.x, d.z, d.len / 2, 0.05, d.a, d.y, d.y + 2.1, 1); nc++; });
    if (window.console) console.log('fit-out: cupboards', nc);
    // (v250) a door into a very small room - a cupboard, a cleaner's store, a single WC, a riser - is kept shut: the room behind it is
    //  measured (a quick fill to the walls with every other door shut) and anything under 5.5 m2 is a cupboard
    var ND = DL;
    function shut(x, z, y) { if (solidAt(x, z, y)) return true;
      for (var i = 0; i < ND.length; i++) { var o = ND[i]; if (Math.abs(o.y - y) > 0.5) continue; var dx = x - o.x, dz = z - o.z, ua = Math.cos(o.a), ub = -Math.sin(o.a);
        if (Math.abs(dx * ua + dz * ub) < o.len / 2 + 0.05 && Math.abs(-dx * ub + dz * ua) < 0.12) return true; } return false; }
    function roomArea(x0, z0, y, cap) { var G = 0.2, seen = {}, q = [[0, 0]], n = 0; seen['0,0'] = 1;
      while (q.length) { var c = q.pop(); n++; if (n * G * G > cap) return 1e9;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (e) { var i = c[0] + e[0], j = c[1] + e[1], k = i + ',' + j; if (seen[k]) return; seen[k] = 1; if (shut(x0 + i * G, z0 + j * G, y)) return; q.push([i, j]); }); }
      return n * G * G; }
    var ns = 0;
    DL.forEach(function (d) { if (d.store || d.slide || d.len > 1.45 || (BC.neverStore && BC.neverStore(d.x, d.z, d.y))) return; var nx = Math.sin(d.a), nz = Math.cos(d.a);
      ND = DL.filter(function (o) { return Math.abs(o.y - d.y) < 0.5 && Math.hypot(o.x - d.x, o.z - d.z) < 7; });
      var aA = roomArea(d.x + nx * 0.35, d.z + nz * 0.35, d.y, 8), aB = roomArea(d.x - nx * 0.35, d.z - nz * 0.35, d.y, 8), small = Math.min(aA, aB);
      if (small > 5.5 || Math.max(aA, aB) < 8) return;   // (both sides small: a lobby between two doors - leave it)
      var sd = aA <= aB ? 1 : -1, nm = BC.roomAt(d.x + nx * sd * 0.9, d.y + 0.3, d.z + nz * sd * 0.9) || 'Cupboard';
      // (v254: a small space with another door off it is a lobby - the changing rooms' entrance lobbies had both their doors shut, and
      //  the changing rooms with them - and a stair's or a lift's space is never a cupboard, however little floor its flights leave)
      if (/stair|lift|circ|corridor|lobby|chang|\bwc\b|toilet|shower|hyg/i.test(nm) || side(d, sd, 8).other) return;   // (v325: nor a toilet - the accessible WCs, small as they are, had been shut as cupboards)
      d.store = { name: nm, side: sd, late: true }; d.glass = false; d.t = 0; W.cols.add(d.x, d.z, d.len / 2, 0.05, d.a, d.y, d.y + 2.1, 1); ns++; });
    if (window.console) console.log('fit-out: small rooms shut', ns);
    // (v278) and any door into a room named as a store, a cupboard, a cleaner's cupboard, a plant room or a riser, whatever its size -
    //  not a prep room, a resource room or an office (people work in those)
    var SHUTNM = /\b(stores?|storage|cupboards?|cpd|clnr|cleaners?'?s?|maintenance|plant|riser|switch room|boiler|comms)\b/i, WORKNM = /office|classroom|resource|prep|kitchen|studio|lab/i, nn = 0;
    DL.forEach(function (d) { if (d.store || d.slide || (BC.neverStore && BC.neverStore(d.x, d.z, d.y))) return; var nx = Math.sin(d.a), nz = Math.cos(d.a);
      var A = BC.roomAt(d.x + nx * 0.9, d.y + 0.3, d.z + nz * 0.9) || '', Bn = BC.roomAt(d.x - nx * 0.9, d.y + 0.3, d.z - nz * 0.9) || '';
      var sa = SHUTNM.test(A) && !WORKNM.test(A), sb = SHUTNM.test(Bn) && !WORKNM.test(Bn); if (sa === sb) return;
      d.store = { name: sa ? A : Bn, side: sa ? 1 : -1, late: true }; d.glass = false; d.t = 0; W.cols.add(d.x, d.z, d.len / 2, 0.05, d.a, d.y, d.y + 2.1, 1); nn++; });
    if (window.console) console.log('fit-out: named stores shut', nn);
    // (v261) the stores and cupboards the passes above missed. Every door's two sides are flooded (to 30 m2): a side whose space holds
    //  only stores' names on the plans - Level 00/01 and Portora House's own room schedule - is a store, its door shut whatever else
    //  opens into it (the kitchen's cold store and equipment store, Portora House's music store, switch room, plant rooms, cleaners'
    //  store); a side that is a dead end of 7 m2 or less with no name at all is a cupboard (a riser, a shaft with no lift in it). A
    //  space holding any other room's name (an office, a recording booth) is left alone, and so is a glass door, a lift's, a slider.
    var LBL = (BC.SCHOOL.rooms || []).map(function (r) { return [r[0], r[1], r[2], r[3]]; })
      .concat((BC.SCHOOL.labels || []).map(function (l) { return [l[0], l[1], l[2], l[4]]; }))
      .concat((BC.PH_LABELS || []).map(function (l) { return [l[0], l[1], l[2], l[4]]; }));
    var LIFTB = (W.lifts || []).map(function (l) { return [Math.min(l.x0, l.x1) - 1, Math.min(l.z0, l.z1) - 1, Math.max(l.x0, l.x1) + 1, Math.max(l.z0, l.z1) + 1]; });
    var NOTSTORE = /\b(wc|toilets?|shower|chang|lift|stair|lobby|corridor|circ|office|record|practice|studio|classroom|teaching|kitchen|common)/i;
    function fill(d, sg, cap, pts) {   // the space a door opens into on one side: its area (or 1e9 past cap), another door off it, which of pts lie in it
      var ND = DL.filter(function (o) { return Math.abs(o.y - d.y) < 0.5 && Math.hypot(o.x - d.x, o.z - d.z) < 12; }), G = 0.25;
      var nx = Math.sin(d.a), nz = Math.cos(d.a), x0 = d.x + nx * sg * 0.35, z0 = d.z + nz * sg * 0.35, seen = { '0,0': 1 }, q = [[0, 0]], n = 0, other = false, inn = pts.map(function () { return false; });
      function shut(x, z) { if (wallAt(x, z, d.y)) return true;
        for (var i = 0; i < ND.length; i++) { var o = ND[i], dx = x - o.x, dz = z - o.z, ua = Math.cos(o.a), ub = -Math.sin(o.a);
          if (Math.abs(dx * ua + dz * ub) < o.len / 2 + 0.05 && Math.abs(-dx * ub + dz * ua) < 0.14) { if (o !== d && Math.hypot(o.x - d.x, o.z - d.z) > 0.8) other = true; return true; } } return false; }
      while (q.length) { var c = q.pop(); n++; if (n * G * G > cap) return { area: 1e9 };
        var cx = x0 + c[0] * G, cz = z0 + c[1] * G;
        for (var k = 0; k < pts.length; k++) if (!inn[k] && Math.abs(cx - pts[k][0]) < 0.3 && Math.abs(cz - pts[k][1]) < 0.3) inn[k] = true;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (e) { var i = c[0] + e[0], j = c[1] + e[1], kk = i + ',' + j; if (seen[kk]) return; seen[kk] = 1; if (shut(x0 + i * G, z0 + j * G)) return; q.push([i, j]); }); }
      return { area: n * G * G, other: other, names: pts.filter(function (p2, k) { return inn[k]; }).map(function (p2) { return p2[3]; }) }; }
    var nst = 0, ncu = 0, STOR2 = /\belect/i;
    DL.forEach(function (d) { if (d.store || d.slide || d.glass || (BC.neverStore && BC.neverStore(d.x, d.z, d.y))) return;
      if (LIFTB.some(function (b) { return d.x > b[0] && d.x < b[2] && d.z > b[1] && d.z < b[3]; })) return;
      // (v281) a door with a lobby, corridor, stair or WC right behind it is no store's, whatever the flood reaches past it
      if ([1, -1].some(function (sg) { return NOTSTORE.test(BC.roomAt(d.x + Math.sin(d.a) * sg * 0.9, d.y + 0.3, d.z + Math.cos(d.a) * sg * 0.9) || ''); })) return;
      var near = LBL.filter(function (r) { return Math.abs(r[2] - d.y) < 1.3 && Math.hypot(r[0] - d.x, r[1] - d.z) < 8; });
      [1, -1].some(function (sg) { var f = fill(d, sg, 30, near); if (f.area > 30) return false;
        var nm = '';
        if (f.names.length) { if (!f.names.every(function (q) { return (STOREISH.test(q) || STOR2.test(q)) && !NOTSTORE.test(q); })) return false; nm = f.names[0]; nst++; }
        else { if (f.other || f.area > 7) return false;
          var rn = BC.roomAt(d.x + Math.sin(d.a) * sg * 0.9, d.y + 0.3, d.z + Math.cos(d.a) * sg * 0.9) || '', ro = BC.roomAt(d.x - Math.sin(d.a) * sg * 0.9, d.y + 0.3, d.z - Math.cos(d.a) * sg * 0.9) || '';
          // (no name of its own: the room it opens off is the name the plans' outline gives it too - a cupboard off the kitchen - or none)
          if (rn && !STOREISH.test(rn) && rn !== ro) return false; nm = rn && rn !== ro ? rn : 'Cupboard'; ncu++; }
        if (/^elect\.?$/i.test(nm)) nm = 'Electrical Cupboard';
        d.store = { name: nm, side: sg, late: true }; d.glass = false; d.t = 0; W.cols.add(d.x, d.z, d.len / 2, 0.05, d.a, d.y, d.y + 2.1, 1);
        (BC.__lateLock = BC.__lateLock || []).push(['v261 ' + nm, +d.x.toFixed(2), +d.z.toFixed(2), d.y]); return true; }); });
    if (window.console) console.log('fit-out: stores', nst, 'cupboards', ncu, 'shut (v261)');
    // (v281) the emergency exits: a door from inside the new build straight out of it (not the glazed entrances, a store's door, or
    //  the old houses' own painted doors) - a green leaf with a push bar and the green FIRE EXIT sign over it on the inside
    var OLDH = [[-37.5, -32.5, 21, -3.5], [-63.5, -38.5, -48.5, -8.5]], nex = 0;
    DL.forEach(function (d) { if (d.x > OLDH[0][0] && d.x < OLDH[0][2] && d.z > OLDH[0][1] && d.z < OLDH[0][3] && !(d.x > -17.3 && d.x < -4.9 && d.z > -31 && d.z < -20.1)) d.ph = true; });   // (Portora House's own doors - not its new extension's)
    (BC.__phShut || []).forEach(function (q) { DL.forEach(function (d) { if (Math.abs(d.y - q[2]) < 0.35 && Math.hypot(d.x - q[0], d.z - q[1]) < 0.3) { d.locked = true; d.t = 0; } }); });   // (v286: locked, see world.js)
    // (v286) an upper-floor door that, as built, open straight onto a drop - the east end of Level 01's corridor over the porch roof
    //  (its escape stair is not part of the drawings) - kept locked, a leaf in the way (and Steele Hall's door at gallery height where there is no gallery, and Portora House's top-storey door to a second floor of the extension that is not built: walled up, data/school.js)
    // (v325: and the glazed double doors at the north end of Level 01's corridor by the lift, which open onto the drop too)
    [[24.31, -60.62, 4.15], [14.82, -107.04, 4.15]].forEach(function (q) { DL.forEach(function (d) { if (Math.abs(d.y - q[2]) < 0.35 && Math.hypot(d.x - q[0], d.z - q[1]) < 0.3 && !d.locked) {
      d.locked = true; d.t = 0; W.cols.add(d.x, d.z, d.len / 2, 0.06, d.a, d.y, d.y + 2.2, 1); } }); });
    DL.forEach(function (d) { if (d.store || d.slide || d.glass) return; if (OLDH.some(function (b) { return d.x > b[0] && d.x < b[2] && d.z > b[1] && d.z < b[3]; })) return;
      var nx = Math.sin(d.a), nz = Math.cos(d.a);
      function roofed(x, z) { return rp.nearAll(x, z, 0.05).some(function (c) { if ((c.kind !== 3 && c.kind !== 4) || c.y0 < d.y + 1.8 || c.y0 > d.y + 16) return false; var l = W.cols.local(c, x, z); return Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd; }); }   // (indoors: a slab or a roof over it)
      var iA = roofed(d.x + nx * 1.3, d.z + nz * 1.3), iB = roofed(d.x - nx * 1.3, d.z - nz * 1.3);
      if (iA === iB && W.inFoot) { iA = W.inFoot(d.x + nx * 1.3, d.z + nz * 1.3); iB = W.inFoot(d.x - nx * 1.3, d.z - nz * 1.3); }   // (under a canopy: the building's footprint decides)
      if (iA === iB) return;
      var ox = d.x - nx * (iA ? 1 : -1) * 1.3, oz = d.z - nz * (iA ? 1 : -1) * 1.3; if (ox > -42.5 && ox < -35 && oz > -102.6 && oz < -92.9) return;   // (into the light well: a courtyard, not a way out)
      if (W.groundAt && Math.abs(W.groundAt(ox, oz) - d.y) > 0.7) return;   // (out onto the ground, not over a drop or onto a roof)
      var es = iA ? 1 : -1, off = 0.3;   // (the sign on the wall's inside face: found by stepping out from the door's line until clear of the wall)
      for (var t = 0.05; t < 0.9; t += 0.02) { var sx = d.x + nx * es * t, sz = d.z + nz * es * t, inW = rp.nearAll(sx, sz, 0.02).some(function (c) { if ((c.kind !== 1 && c.kind !== 2) || c.y0 > d.y + 2.3 || c.y1 < d.y + 2.3) return false; var l = W.cols.local(c, sx, sz); return Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd; });
        if (!inW) { off = t + 0.015; break; } }
      d.exit = { side: es, off: off }; nex++; (BC.__exits = BC.__exits || []).push([+d.x.toFixed(2), +d.z.toFixed(2), d.y]); });
    if (window.console) console.log('fit-out: emergency exits', nex);

  } });
})(window.BC = window.BC || {});
