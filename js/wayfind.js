/* Wayfinding (v234): you can tell which department you are in from the corridor itself, and find your way to any other.
   1. The departments' areas, worked out from the plans: the school on a 1 m grid, storey by storey - its floors, its walls (as
      edges you can't walk through) and its rooms. Each department's rooms are walked out from, room by room, along the corridors;
      a corridor belongs to the department whose rooms open onto it (the nearest by walking, weighted). From each department, and
      from every stair and lift, a walking-distance field is spread over the floor - the way to it from anywhere on that storey.
   2. What you see: along every corridor wall a band in the department's colour with its name; big department graphics on the
      walls where an area begins and along it; signs hung across the corridors listing which way each department is (worked out
      from the walking distances, so the arrows follow the corridors, not a straight line through the walls); a floor directory
      at each stair core - what is on every level, and YOU ARE HERE; door frames in the department's colour and a flag sign
      over each door with the room's number and name, readable all the way down the corridor.
   3. In play: a chip at the top of the screen naming the department you are in and the level; a stamp in your department
      passport the first time you walk into each; and a guide - choose a department at any sign and the arrow leads you there
      along the corridors and up or down the stairs (BC.wayNext).
   Built by js/fitout.js (BC.wayfind) once the rooms are fitted out and the corridors dressed. */
(function (BC) {
  'use strict';
  var M4 = BC.M4;
  // ---- the departments: id, name on the signs, short name, colour, pictogram, emoji, the rooms that are theirs ----
  var DEPTS = [
    ['maths', 'Mathematics', 'Maths', '#2a6fdb', 'maths', '📐', /maths/i, 'MA'],
    ['english', 'English', 'English', '#7b3fb0', 'book', '📚', /english|drama/i, 'EN'],
    ['science', 'Science', 'Science', '#1f9d55', 'flask', '🧪', /biology|chemistry|physics|science|technician's room/i, 'SC'],
    ['lang', 'Modern Languages', 'Languages', '#e08f00', 'speech', '🗣️', /language|french|spanish|german|irish/i, 'ML'],
    ['hum', 'Humanities', 'Humanities', '#c0502a', 'globe', '🌍', /history|geograph|^re |religio/i, 'HU'],
    ['bus', 'Business Studies', 'Business', '#4a6d8c', 'chart', '📈', /business|economics classroom/i, 'BS'],
    ['dt', 'Digital Technology', 'Digital Tech', '#0f9fa8', 'laptop', '💻', /ict classroom|ict resource|computer graphics|av\/ict/i, 'DT'],
    ['td', 'Technology & Design', 'Technology', '#f06a1d', 'gear', '⚙️', /manufacture|systems and design|special materials/i, 'TD'],
    ['art', 'Art & Design', 'Art', '#d6337f', 'palette', '🎨', /2d classroom|3d classroom|3d store|ceramic|kiln|clay|darkroom|head of art/i, 'AR'],
    ['music', 'Music', 'Music', '#b3202f', 'note', '🎵', /music|ensemble|recording|keyboard|instrument store/i, 'MU'],
    ['he', 'Home Economics', 'Home Economics', '#5f9e2c', 'chef', '🍳', /home economics/i, 'HE'],
    ['pe', 'PE & Sport', 'PE & Sport', '#3546a8', 'ball', '🏅', /sports hall|gymnas|fitness|\bpe\b|changing|gym equip|shower/i, 'PE'],
    ['ls', 'Learning Support', 'Learning Support', '#0b8a77', 'heart', '🤝', /learning support|chill-out/i, 'LS'],
    ['sixth', 'Sixth Form', 'Sixth Form', '#56677a', 'cap', '🎓', /sixth|6th form|prefect|careers/i, '6F'],
    ['library', 'Library', 'Library', '#2f7a52', 'books', '📖', /library/i, 'LB'],
    ['admin', 'Reception & Offices', 'Reception', '#a8770f', 'info', '🏫', /general office|boardroom|interview|medical|sick room|reprograph|seale|principal|secretary|staff room/i, 'AD'],
    ['dining', 'Dining Hall', 'Dining Hall', '#8a5a3b', 'cutlery', '🍽️', /dining room/i, 'DH'],
    ['hall', 'Main Hall', 'Main Hall', '#6a46b8', 'stage', '🎭', /multi-purpose hall|^stage$|chair store/i, 'MH']
  ].map(function (d, i) { return { i: i + 1, id: d[0], name: d[1], short: d[2], col: d[3], icon: d[4], emo: d[5], re: d[6], code: d[7] }; });
  var CIRC = /circulation|foyer|corridor|lobby|ict hub|landing|stair|street|concourse|atrium|lift/i;
  function deptIdx(name) { name = name || ''; if (CIRC.test(name) && !/ict hub/i.test(name)) return 0; for (var i = 0; i < DEPTS.length; i++) if (DEPTS[i].re.test(name)) return i + 1; return 0; }
  BC.DEPTS = DEPTS;
  BC.deptOf = function (name) { var i = deptIdx(name); return i ? DEPTS[i - 1] : null; };
  BC.deptById = function (id) { for (var i = 0; i < DEPTS.length; i++) if (DEPTS[i].id === id) return DEPTS[i]; return null; };

  // ---- the grid ----
  var X0 = -96, Z0 = -152, NX = 152, NZ = 158, N = NX * NZ, LV = [-4.15, 0, 2.55, 3.43, 4.15, 7.58], FAR = 65535;
  var LVNAME = { '-4.15': ['Level B1', 'Lower Ground'], '0': ['Level 00', 'Ground Floor'], '2.55': ['Level 01', 'First Floor'], '3.43': ['Level 01', 'First Floor'], '4.15': ['Level 01', 'First Floor'], '7.58': ['Level 02', 'Second Floor'], '11': ['Level 03', 'Third Floor'] };
  function inPH(x, z) { return x > -45 && x < 25 && z > -36 && z < 0; }   // (Portora House, with its own storey heights)
  var ZG = null;
  function mkZG() { return { lv: [], X0: X0, Z0: Z0, NX: NX, NZ: NZ, LV: LV, FAR: FAR, LVNAME: LVNAME, cellOf: cellOf, cx: cx, cz: cz, inPH: inPH }; }
  function cellOf(x, z) { var i = Math.floor(x - X0), j = Math.floor(z - Z0); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i; }
  function cx(i) { return X0 + (i % NX) + 0.5; } function cz(i) { return Z0 + Math.floor(i / NX) + 0.5; }
  function levelOf(x, y, z) {   // the storey you are on: the nearest whose floor is here
    if (!ZG) return null; var c = cellOf(x, z); if (c < 0) return null; var best = null, bd = 1.6;
    for (var k = 0; k < ZG.lv.length; k++) { var L = ZG.lv[k], d = Math.abs(y - L.y); if (d < bd && L.floor[c]) { bd = d; best = L; } }
    return best; }

  BC.wayfind = function (ctx) {
    var t0 = (typeof performance !== 'undefined' ? performance.now() : 0);
    var S = ctx.S, cols = ctx.cols, FB = ctx.FB, hex = ctx.hex, MT = ctx.MT, PRIMS = ctx.PRIMS, P = ctx.P, DOORS = ctx.doors || [];
    var stat = { band: 0, graphic: 0, hang: 0, dir: 0, flag: 0, frame: 0, labels: 0 };
    // ---------- 1. the plan on a grid ----------
    function covers(c, x, z) { var dx = x - c.cx, dz = z - c.cz; return Math.abs(dx * c.ca - dz * c.sa) <= c.hw && Math.abs(dx * c.sa + dz * c.ca) <= c.hd; }
    function floorAt(x, z, y) { var L = cols.near(x, z); for (var i = 0; i < L.length; i++) { var c = L[i]; if ((c.kind === 3 || c.kind === 4) && Math.abs(c.y1 - y) < 0.07 && covers(c, x, z)) return true; } return false; }
    function roofed(x, z, y) { var L = cols.near(x, z); for (var i = 0; i < L.length; i++) { var c = L[i]; if ((c.kind === 3 || c.kind === 4 || c.kind === 1) && c.y0 > y + 2.0 && c.y0 < y + 14 && covers(c, x, z)) return true; } return false; }
    function hitWallY(x, z, yh) { var L = cols.near(x, z); for (var i = 0; i < L.length; i++) { var c = L[i]; if ((c.kind !== 1 && c.kind !== 2) || c.y0 > yh || c.y1 < yh) continue; if (covers(c, x, z)) return c; } return null; }
    function segHitList(L, x0, z0, x1, z1, y) {
      for (var i = 0; i < L.length; i++) { var c = L[i], k = c.kind; if (k !== 1 && k !== 2 && k !== 8) continue; var yh = k === 8 ? y + 0.8 : y + 1.0; if (c.y0 > yh || c.y1 < yh) continue;
        var ax = x0 - c.cx, az = z0 - c.cz, bx = x1 - c.cx, bz = z1 - c.cz, la = ax * c.ca - az * c.sa, lb = ax * c.sa + az * c.ca, ma = bx * c.ca - bz * c.sa, mb = bx * c.sa + bz * c.ca;
        var dx = ma - la, dz = mb - lb, t0 = 0, t1 = 1, ok = true, pq = [[-dx, la + c.hw], [dx, c.hw - la], [-dz, lb + c.hd], [dz, c.hd - lb]];
        for (var q = 0; q < 4 && ok; q++) { var p = pq[q][0], qq = pq[q][1]; if (Math.abs(p) < 1e-9) { if (qq < 0) ok = false; } else { var t = qq / p; if (p < 0) { if (t > t0) t0 = t; } else if (t < t1) t1 = t; if (t0 > t1) ok = false; } }
        if (ok) return true; }
      return false; }
    function segBlocked(x0, z0, x1, z1, y) { var A = cols.near(x0, z0), B2 = cols.near(x1, z1); return segHitList(A, x0, z0, x1, z1, y) || (B2 !== A && segHitList(B2, x0, z0, x1, z1, y)); }
    var ND = DEPTS.length, LABS = (S.labels || []).slice(), ROOMS = S.rooms || [];
    ZG = mkZG();
    LV.forEach(function (y, li) {
      var floor = new Uint8Array(N), ex = new Uint8Array(N), ez = new Uint8Array(N), room = new Int16Array(N), corr = new Uint8Array(N), zone = new Uint8Array(N), nf = 0;
      for (var i = 0; i < N; i++) { var x = cx(i), z = cz(i); if (floorAt(x, z, y) && roofed(x, z, y)) { floor[i] = 1; nf++; } }
      if (!nf) return;
      for (i = 0; i < N; i++) { if (!floor[i]) continue; var x1 = cx(i), z1 = cz(i);
        if ((i % NX) + 1 < NX && floor[i + 1] && !segBlocked(x1, z1, x1 + 1, z1, y)) ex[i] = 1;
        if (i + NX < N && floor[i + NX] && !segBlocked(x1, z1, x1, z1 + 1, y)) ez[i] = 1; }
      // the rooms that hold each cell (the smallest), from the schedule's extents; corridors are what no room holds
      var rsz = new Float32Array(N);
      ROOMS.forEach(function (r, ri) { var b = r[4]; if (!b || Math.abs(r[2] - y) > 0.4 || CIRC.test(r[3] || '')) return; var a = (b[2] - b[0]) * (b[3] - b[1]);
        for (var gz = Math.floor(b[1] - Z0); gz <= Math.floor(b[3] - Z0); gz++) for (var gx = Math.floor(b[0] - X0); gx <= Math.floor(b[2] - X0); gx++) {
          if (gx < 0 || gz < 0 || gx >= NX || gz >= NZ) continue; var c = gz * NX + gx, X = cx(c), Zc = cz(c); if (X < b[0] || X > b[2] || Zc < b[1] || Zc > b[3]) continue;
          if (!room[c] || a < rsz[c]) { room[c] = ri + 1; rsz[c] = a; } } });
      var PHL = LABS.filter(function (l) { return Math.abs(l[2] - y) < 0.3 && inPH(l[0], l[1]); });
      for (i = 0; i < N; i++) { if (!floor[i] || room[i]) continue; var X2 = cx(i), Z2 = cz(i);
        if (inPH(X2, Z2)) { var bl = null, bd = 49; PHL.forEach(function (l) { var d = (l[0] - X2) * (l[0] - X2) + (l[1] - Z2) * (l[1] - Z2); if (d < bd) { bd = d; bl = l; } }); if (bl && !CIRC.test(bl[4])) continue; }
        corr[i] = 1; }
      // each department's rooms, walked out from along the floor: a cell scores for every room within 16 m's walk
      var score = new Float32Array(N * ND), dist = new Int16Array(N).fill(-1), Q = new Int32Array(N), touched = [];
      function walk(seeds, maxD, fn) {
        var h = 0, t = 0; seeds.forEach(function (s) { if (dist[s] < 0) { dist[s] = 0; Q[t++] = s; touched.push(s); } });
        while (h < t) { var c = Q[h++], d = dist[c]; fn(c, d); if (d >= maxD) continue; var nb = [ex[c] ? c + 1 : -1, c > 0 && ex[c - 1] ? c - 1 : -1, ez[c] ? c + NX : -1, c >= NX && ez[c - NX] ? c - NX : -1];
          for (var k = 0; k < 4; k++) { var n2 = nb[k]; if (n2 < 0 || dist[n2] >= 0) continue; dist[n2] = d + 1; Q[t++] = n2; touched.push(n2); } }
        for (var q = 0; q < touched.length; q++) dist[touched[q]] = -1; touched.length = 0; }
      // (the sources: the new build's rooms from its schedule - clean names and extents, every cell a room holds - and Portora
      //  House's rooms from the conservation plans, by their name tags)
      var SRC = ROOMS.map(function (r, ri) { return { x: r[0], z: r[1], y: r[2], name: r[3], area: r[5] || 0, ri: ri + 1, box: r[4] }; })
        .concat((BC.PH_LABELS || []).map(function (l) { return { x: l[0], z: l[1], y: l[2], name: l[4], area: l[5] || 0, ri: 0, box: null }; }));
      SRC.forEach(function (l) { if (Math.abs(l.y - y) > 0.3) return; var d = deptIdx(l.name); if (!d) return;
        var seeds = [];
        if (l.box) { var bx = l.box; for (var gz = Math.floor(bx[1] - Z0); gz <= Math.floor(bx[3] - Z0); gz++) for (var gx = Math.floor(bx[0] - X0); gx <= Math.floor(bx[2] - X0); gx++) { if (gx < 0 || gz < 0 || gx >= NX || gz >= NZ) continue; var c = gz * NX + gx; if (floor[c] && room[c] === l.ri) seeds.push(c); } }
        if (!seeds.length) { for (var r2 = 0; r2 <= 2 && !seeds.length; r2++) for (var a = -r2; a <= r2; a++) for (var b2 = -r2; b2 <= r2; b2++) { var c2 = cellOf(l.x + a, l.z + b2); if (c2 >= 0 && floor[c2]) seeds.push(c2); } }
        if (!seeds.length) return;
        var A = 1 + Math.min(1, l.area / 300), dd = d - 1;
        walk(seeds, 16, function (c, s) { score[c * ND + dd] += A / (1 + (s / 5) * (s / 5)); }); });
      var cnt = new Int32Array(ND + 1);
      for (i = 0; i < N; i++) { if (!floor[i]) continue; var bs = 0, bd2 = -1; for (var q = 0; q < ND; q++) { var v = score[i * ND + q]; if (v > bs) { bs = v; bd2 = q; } }
        zone[i] = bs >= 0.3 ? bd2 + 1 : 0;
        if (room[i]) { var rd = deptIdx(ROOMS[room[i] - 1][3]); if (rd) zone[i] = rd; } }
      for (var it = 0; it < 2; it++) { var z2 = zone.slice();   // (smoothed along the corridors: a lone cell takes its neighbours' department)
        for (i = 0; i < N; i++) { if (!corr[i]) continue; var tally = {}, best = zone[i], bc = 0;
          for (var oz = -1; oz <= 1; oz++) for (var ox = -1; ox <= 1; ox++) { var j = i + oz * NX + ox; if (j < 0 || j >= N || !floor[j]) continue; var zv = zone[j]; tally[zv] = (tally[zv] || 0) + 1; if (tally[zv] > bc) { bc = tally[zv]; best = zv; } }
          if (bc >= 5) z2[i] = best; }
        zone = z2; }
      for (i = 0; i < N; i++) if (floor[i]) cnt[zone[i]]++;
      // the way to each department (to any part of its area) and to the stairs and lifts, from anywhere on this storey
      function field(seeds) { var f = new Uint16Array(N).fill(FAR), h = 0, t = 0; seeds.forEach(function (s) { f[s] = 0; Q[t++] = s; });
        while (h < t) { var c = Q[h++], d = f[c] + 1, nb = [ex[c] ? c + 1 : -1, c > 0 && ex[c - 1] ? c - 1 : -1, ez[c] ? c + NX : -1, c >= NX && ez[c - NX] ? c - NX : -1];
          for (var k = 0; k < 4; k++) { var n2 = nb[k]; if (n2 >= 0 && f[n2] > d) { f[n2] = d; Q[t++] = n2; } } }
        return f; }
      var fields = {};
      for (q = 0; q < ND; q++) { if (cnt[q + 1] < 6) continue; var sd = []; for (i = 0; i < N; i++) if (zone[i] === q + 1) sd.push(i); fields[q + 1] = field(sd); }
      var st = [], stairs = cols.list.filter(function (c) { return c.kind === 5 && Math.abs(c.y1 - y) < 0.75; });
      stairs.forEach(function (c) { var r = Math.max(c.hw, c.hd) + 1.2; for (var gz = Math.floor(c.cz - r - Z0); gz <= Math.floor(c.cz + r - Z0); gz++) for (var gx = Math.floor(c.cx - r - X0); gx <= Math.floor(c.cx + r - X0); gx++) {
        if (gx < 0 || gz < 0 || gx >= NX || gz >= NZ) continue; var k2 = gz * NX + gx; if (!floor[k2]) continue; var l2 = cols.local(c, cx(k2), cz(k2)); if (Math.abs(l2[0]) <= c.hw + 1.0 && Math.abs(l2[1]) <= c.hd + 1.0) st.push(k2); } });
      ((ctx.info && ctx.info.lifts) || []).forEach(function (l) { if (l.x0 === undefined) return; for (var gz = Math.floor(l.z0 - 1 - Z0); gz <= Math.floor(l.z1 + 1 - Z0); gz++) for (var gx = Math.floor(l.x0 - 1 - X0); gx <= Math.floor(l.x1 + 1 - X0); gx++) { if (gx < 0 || gz < 0 || gx >= NX || gz >= NZ) continue; var k3 = gz * NX + gx; if (floor[k3]) st.push(k3); } });
      ZG.lv.push({ y: y, li: li, floor: floor, ex: ex, ez: ez, room: room, corr: corr, zone: zone, cnt: cnt, fields: fields, stair: st.length ? field(st) : null, stairSeeds: st });
    });
    BC.ZG = ZG;
    stat.ms = Math.round((typeof performance !== 'undefined' ? performance.now() : 0) - t0);
    if (BC.wayfindSigns) BC.wayfindSigns(ctx, ZG, stat, { covers: covers, floorAt: floorAt, hitWallY: hitWallY, segBlocked: segBlocked });
    stat.msAll = Math.round((typeof performance !== 'undefined' ? performance.now() : 0) - t0);
    BC.__wayfind = stat;
    if (window.console) console.log('wayfinding', JSON.stringify(stat));
  };

  // ---------- 3. in play ----------
  // which department a point is in (and the storey), or null
  BC.zoneAt = function (x, y, z) { var L = levelOf(x, y, z); if (!L) return null; var c = cellOf(x, z), d = L.zone[c]; return { dept: d ? DEPTS[d - 1] : null, level: L, lname: LVNAME[String(L.y)] || ['', ''], corr: !!L.corr[c] }; };
  BC.levelName = function (y, x, z) { var L = x !== undefined ? levelOf(x, y, z) : null; var k = L ? L.y : LV.reduce(function (a, b) { return Math.abs(b - y) < Math.abs(a - y) ? b : a; }); return LVNAME[String(k)] || ['', '']; };
  // the path from a cell down a field: the cell it leads to after up to n steps (keeping to cells you can see from the start)
  function descend(L, f, c, n, see) {
    var cur = c; for (var s = 0; s < n; s++) { var v = f[cur]; if (!v || v === FAR) break; var best = -1, bv = v;
      var nb = [L.ex[cur] ? cur + 1 : -1, cur > 0 && L.ex[cur - 1] ? cur - 1 : -1, L.ez[cur] ? cur + NX : -1, cur >= NX && L.ez[cur - NX] ? cur - NX : -1];
      for (var k = 0; k < 4; k++) { var q = nb[k]; if (q >= 0 && f[q] < bv) { bv = f[q]; best = q; } }
      if (best < 0) break; if (see && !see(best)) break; cur = best; }
    return cur; }
  BC.__descend = descend;
  // the next point to head for on the way to a department (or to the stairs, when it is on another storey): { x, y, z, stairs, d }
  BC.wayNext = function (x, y, z, deptId) {
    var D = BC.deptById(deptId); if (!D || !ZG) return null; var L = levelOf(x, y, z); if (!L) return null; var c = cellOf(x, z);
    if (L.zone[c] === D.i) return { arrived: true };
    var f = L.fields[D.i], stairs = false, togo;
    if (!f || f[c] === FAR) { f = L.stair; stairs = true; if (!f || f[c] === FAR) return null; }
    togo = f[c];
    var see = function (q) { return !RPsee || RPsee(x, z, cx(q), cz(q), L.y); };
    var e = descend(L, f, c, 14, see);
    if (e === c) e = descend(L, f, c, 3, null);
    return { x: cx(e), y: L.y, z: cz(e), stairs: stairs, d: togo, up: stairs ? (deptLevels(D).some(function (yy) { return yy > L.y + 0.5; })) : false }; };
  var RPsee = null;
  function deptLevels(D) { return ZG.lv.filter(function (L) { return L.cnt[D.i] >= 6; }).map(function (L) { return L.y; }); }
  BC.deptLevels = function (id) { var D = BC.deptById(id); return D && ZG ? deptLevels(D) : []; };
  // the department's middle on a storey: for the guide's distance and for the map
  BC.deptSpot = function (id, y) { var D = BC.deptById(id); if (!D || !ZG) return null; var best = null, bd = 1e9;
    ZG.lv.forEach(function (L) { if (L.cnt[D.i] < 6) return; var sx = 0, sz = 0, n = 0; for (var i = 0; i < N; i++) if (L.zone[i] === D.i && L.room[i]) { sx += cx(i); sz += cz(i); n++; }
      if (!n) for (i = 0; i < N; i++) if (L.zone[i] === D.i) { sx += cx(i); sz += cz(i); n++; }
      var d = Math.abs(L.y - (y || 0)); if (n && d < bd) { bd = d; var px = sx / n, pz = sz / n, bc = -1, bq = 1e9; for (i = 0; i < N; i++) if (L.zone[i] === D.i) { var e = Math.hypot(cx(i) - px, cz(i) - pz); if (e < bq) { bq = e; bc = i; } } best = { x: cx(bc), y: L.y, z: cz(bc) }; } });
    return best; };

  // ---- the chip at the top of the screen, and the passport ----
  var chip = null, lastId = '', pend = '', pendT = 0, tick = 0, RP = null;
  function css() {
    var s = document.createElement('style');
    s.textContent = '#wfChip{position:fixed;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);z-index:5;pointer-events:none;display:flex;align-items:center;gap:8px;' +
      'padding:5px 12px 5px 6px;border-radius:999px;background:rgba(12,18,28,.78);color:#fff;font:600 13px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;' +
      'box-shadow:0 2px 10px rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.14);opacity:0;transition:opacity .4s ease;white-space:nowrap;max-width:92vw}' +
      '#wfChip.on{opacity:1}#wfChip .sw{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:13px;box-shadow:inset 0 0 0 2px rgba(255,255,255,.35)}' +
      '#wfChip small{opacity:.7;font-weight:500;margin-left:2px}' +
      'body.game #wfChip{top:calc(max(10px,env(safe-area-inset-top)) + 44px);pointer-events:auto;cursor:var(--curp,pointer)}' +
      '#wfChip .zp{margin-left:4px;padding:2px 8px;border-radius:999px;background:#ffd166;color:#1b1b1b;font-size:11px;font-weight:700}#wfChip .zp.ok{background:#39d98a}#wfChip:not(.on){pointer-events:none}';
    document.head.appendChild(s); chip = document.createElement('div'); chip.id = 'wfChip'; document.body.appendChild(chip); }
  function ready(rp) { RP = rp; if (!chip) css();
    RPsee = function (x0, z0, x1, z1, y) { var W = RP.W, Lc = W.cols; var n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.3);
      for (var k = 1; k < n; k++) { var u = k / n, X = x0 + (x1 - x0) * u, Z = z0 + (z1 - z0) * u, L2 = Lc.near(X, Z); for (var q = 0; q < L2.length; q++) { var c = L2[q]; if ((c.kind !== 1 && c.kind !== 2) || c.y0 > y + 1.2 || c.y1 < y + 1.2) continue; var l = Lc.local(c, X, Z); if (Math.abs(l[0]) <= c.hw + 0.25 && Math.abs(l[1]) <= c.hd + 0.25) return false; } }
      return true; }; }
  function seenGet() { try { return JSON.parse(localStorage.getItem('wf.seen') || '{}'); } catch (e) { return {}; } }
  function seenSet(o) { try { localStorage.setItem('wf.seen', JSON.stringify(o)); } catch (e) { } }
  BC.passport = function () { var s = seenGet(); return DEPTS.filter(function (d) { return ZG && deptLevels(d).length; }).map(function (d) { return { id: d.id, name: d.name, emo: d.emo, col: d.col, seen: !!s[d.id] }; }); };
  function update(me, dt) {
    if (!chip || !ZG) return; if ((tick += dt) < 0.25) return; tick = 0;
    var busy = BC.uiBusy && BC.uiBusy(), cine = BC.cine && BC.cine.on;
    var z = (me.fly || busy || cine) ? null : BC.zoneAt(me.x, me.y, me.z);
    // (v385) in the game: the zone you are in (js/zones.js) - and, inside, the department and the floor - with how much is left to do
    //  in it; tap it for the Journal's Zones page. Out of the game (the drone tour) the department, as before
    var ZN = !(me.fly || busy || cine) && BC.gameOn && BC.zones ? BC.zones.zoneOf(me.x, me.y, me.z) : null;
    if (!z && !ZN) { chip.classList.remove('on'); BC.where = null; return; }
    var D = z ? z.dept : null, id = D ? D.id : z ? (z.lname[0] || '') : '', lv = z ? (inPH(me.x, me.z) ? 'Portora House · ' + z.lname[0] : z.lname[0] + ' · ' + z.lname[1]) : '', h;
    if (ZN) { var sm = BC.zones.summary()[ZN.id], lf = sm ? sm.n - sm.d : 0, sub = z ? (D ? D.short + ' · ' : '') + z.lname[0] : '';
      var INF = null; if (!z) (BC.Combat && BC.Combat.zones ? BC.Combat.zones() : []).forEach(function (c) { if (!c.secured && Math.hypot(me.x - c.cx, me.z - c.cz) < c.r1 + 4) { var S = BC.Combat.sug ? BC.Combat.sug(c) : null, F = c.awaitBoss && BC.Combat.famous ? BC.Combat.famous(c.id) : null;   // (v447: and its suggested level)
        sub = (F ? '👑 ' + F.nm : '🦠 ' + BC.Combat.zoneAlive(c) + ' malware left') + (S ? ' · <b style="color:' + S.c + '">Lv ' + S.lv + '</b>' : ''); INF = (F ? '👑 ' : '🦠 ') + c.name + (S ? ' · <b style="color:' + S.c + '">Lv ' + S.lv + '</b>' : ''); } });
      BC.where = { emo: ZN.emo, col: ZN.col, name: ZN.name, inf: INF, todo: sm && sm.n ? lf : null };   // (v450: the mini map shows this instead of the chip - js/minimap.js)
      h = '<span class="sw" style="background:' + ZN.col + '">' + ZN.emo + '</span>' + ZN.name + (sub ? '<small>' + sub + '</small>' : '') + (sm && sm.n ? '<b class="zp' + (lf ? '' : ' ok') + '">' + (lf ? lf + ' to do' : '✓ done') + '</b>' : '');
      if (!chip._tap) { chip._tap = 1; chip.addEventListener('click', function () { if (BC.game && BC.game.openZones) BC.game.openZones(); }); }
    } else h = D ? '<span class="sw" style="background:' + D.col + '">' + D.emo + '</span>' + D.name + '<small>' + lv + '</small>' : '<span class="sw" style="background:#3b4656">📍</span>' + (inPH(me.x, me.z) ? 'Portora House' : 'Corridors') + '<small>' + z.lname[0] + ' · ' + z.lname[1] + '</small>';
    if (chip._h !== h) { chip.innerHTML = h; chip._h = h; } chip.classList.add('on');
    if (id !== pend) { pend = id; pendT = 0; } else pendT += 0.25;
    if (z && D && pend === D.id && pendT >= 0.75 && lastId !== D.id) { lastId = D.id;
      var s = seenGet(); if (!s[D.id] && BC.gameOn) { s[D.id] = 1; seenSet(s); var all = BC.passport(), n = all.filter(function (q) { return q.seen; }).length;
        if (BC.game && BC.game.toast) BC.game.toast('🗺️ <b>New department: ' + D.name + '</b><small>Passport stamped · ' + n + ' of ' + all.length + ' departments found' + (BC.game.reward ? ' · +10 XP' : '') + '</small>', 3200);
        if (BC.game && BC.game.reward) BC.game.reward(10, 1, n === all.length ? 'passport' : null); } }
    if (!D && pendT >= 0.75) lastId = '';
  }
  BC.hooks = BC.hooks || []; BC.hooks.push({ ready: ready, update: update });
})(window.BC);
