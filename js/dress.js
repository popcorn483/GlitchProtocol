/* Byte City - the rooms dressed for what they are (v418): the free Poly Haven models (CC0 - models/models.json, js/props.js) set down
   where each room's work happens. Microscopes, Bunsen burners and meters on the labs' benches; vices, tool boxes, planes and
   saws on the workshops' benches; kettles in the staff room and the kitchens; staplers, clipboards and notepads on the office desks; a
   boombox in the music rooms; a megaphone and a ball in the PE office; plants on the office desks and in the foyer; cleaning bottles,
   boxes and steel shelving in the stores.

   On a top: only on a real desk, bench or worktop (BC.TOPS - js/furnish.js), clear of what already stands on it (BC.ONTOP, the
   screens) and of each other, inside the top's edge. On the floor: only against a wall (a wall found behind the piece along its
   whole width - never in a doorway), clear of everything the game collides with, and then it collides too.
   Called by js/world.js once the rooms are furnished and fitted out: BC.dressRooms({ S, cols }). */
(function (BC) {
  'use strict';
  // [room name pattern, [model, how many, 'top' | 'floor' | 'tall' (floor, 1.9 m)], ...]
  var PLAN = [
    [/Biology Classroom/, [['microscope', 3, 'top'], ['magnifier', 1, 'top'], ['bunsen', 1, 'top'], ['calathea', 1, 'top']]],
    [/Chemistry Classroom/, [['chemset', 1, 'top'], ['bunsen', 3, 'top']]],
    [/Physics Classroom/, [['multimeter', 3, 'top'], ['magnifier', 1, 'top']]],
    [/Science Prep Room/, [['chemset', 1, 'top'], ['bunsen', 2, 'top'], ['microscope', 1, 'top'], ['multimeter', 1, 'top'], ['bleach', 1, 'top']]],
    [/Technician's Room/, [['toolchest', 1, 'floor'], ['desklamp', 1, 'top'], ['multimeter', 1, 'top'], ['toolbox', 1, 'top'], ['pliers', 1, 'top']]],
    [/Manufacture Room/, [['vice', 4, 'top'], ['toolbox', 1, 'top'], ['tape', 2, 'top'], ['plane', 2, 'top'], ['saw', 1, 'top'], ['pliers', 2, 'top'], ['drill', 1, 'top'], ['hammer', 2, 'top']]],
    [/Systems and Design/, [['toolchest', 1, 'floor'], ['vice', 4, 'top'], ['toolbox', 1, 'top'], ['tape', 2, 'top'], ['plane', 2, 'top'], ['saw', 1, 'top'], ['pliers', 2, 'top'], ['drill', 1, 'top'], ['hammer', 2, 'top']]],
    [/3D Classroom/, [['hammer', 1, 'top'], ['tape', 1, 'top'], ['spraycans', 1, 'top']]],
    [/2D Classroom|Computer Graphics/, [['desklamp', 2, 'top'], ['spraycans', 1, 'top'], ['anthurium', 1, 'top']]],
    [/Staff Room/, [['kettle', 2, 'top'], ['teaset', 1, 'top'], ['thermos', 1, 'top'], ['armchair', 3, 'floor'], ['pachira', 1, 'floor'], ['anthurium', 1, 'top']]],
    [/^Kitchen|Home Economics (Classroom|Room|Office)/, [['kettle', 1, 'top'], ['jug', 1, 'top'], ['board', 1, 'top']]],
    [/General Office|Reprographics/, [['desklamp', 1, 'top'], ['stapler', 2, 'top'], ['stationery', 2, 'top'], ['notepads', 1, 'top'], ['clipboard', 1, 'top'], ['calathea', 1, 'top'], ['pachira', 1, 'floor']]],
    [/Head of .*Office|Learning Support Office|Interview Room|Boardroom|Medical Room|Cleaners' Office|Home Economics Office/, [['desklamp', 1, 'top'], ['stapler', 1, 'top'], ['stationery', 1, 'top'], ['notepads', 1, 'top'], ['calathea', 1, 'top']]],
    [/Foyer and Display/, [['armchair', 2, 'floor'], ['pachira', 2, 'floor']]],   // (v426: chairs for visitors)
    [/Music Classroom|Ensemble Practice|Recording Room|Keyboard Room/, [['boombox', 1, 'top']]],
    [/PE Office/, [['megaphone', 1, 'top'], ['clipboard', 1, 'top'], ['football', 1, 'top']]],
    [/PE Classroom/, [['clipboard', 1, 'top'], ['football', 1, 'top']]],
    [/Gym Equip|Sports Hall Eq|Equipment Store/, [['football', 2, 'floor']]],
    [/Cleaners' Store|Cleaning Equipment/, [['broom', 1, 'floor'], ['shelving', 1, 'tall'], ['dustpan', 1, 'floor'], ['cleaner', 2, 'floor'], ['bleach', 2, 'floor']]],   // (v424: the broom first, or the bottles take its wall)
    [/General Store|Desk Store|Set Store|Small Store|^Store|Furn\/ Storage|Learning Support Store|English Resource|History Resource|Geography Resource|Maths Resource|RE Resource|Languages Resource|Home Economics Resource/, [['shelving', 1, 'tall'], ['box', 2, 'floor']]],
    [/Grounds Maintenance/, [['wcan', 1, 'floor'], ['shelving', 1, 'tall'], ['box', 1, 'floor'], ['ladder', 1, 'floor'], ['broom', 1, 'floor'], ['handtruck', 1, 'floor']]],
    [/Learning Support Classroom|Group Room/, [['calathea', 1, 'top']]],
    [/Chill-Out Room/, [['duck', 1, 'top']]]   // (somebody's mascot)
  ];

  function hash(a, b) { var s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }

  BC.dressRooms = function (ctx) {
    var PS = BC.PROPSYS, S = ctx.S, cols = ctx.cols; if (!PS || !S || !S.rooms || !cols) return;
    var TOPS = BC.TOPS || [], ONTOP = BC.ONTOP || [], MONS = BC.MONS || [], stats = { top: 0, floor: 0, rooms: 0 };
    var USED = [];   // what this pass has set down: [x, z, y, radius]
    function rad(key) { var s = PS.size(key); return s ? Math.max(s[0], s[2]) / 2 : 0.15; }
    // (clear of what stands on the top already, the screens and whatever this pass has put there)
    function clearOn(x, z, y, r) {
      for (var i = 0; i < ONTOP.length; i++) { var o = ONTOP[i]; if (Math.abs(o[2] - y) > 0.25) continue; if (Math.abs(x - o[0]) < r + Math.max(o[3], o[4]) + 0.03 && Math.abs(z - o[1]) < r + Math.max(o[3], o[4]) + 0.03) return false; }
      for (var j = 0; j < MONS.length; j++) { var m = MONS[j]; if (Math.abs(m[2] - y) < 0.3 && Math.hypot(x - m[0], z - m[1]) < r + 0.3) return false; }
      for (var k = 0; k < USED.length; k++) { var u = USED[k]; if (Math.abs(u[2] - y) < 0.4 && Math.hypot(x - u[0], z - u[1]) < r + u[3] + 0.04) return false; }
      return true; }
    // (nothing the game collides with in the way: the box hx x hz, turned a, from y + 0.04 to y + h)
    function freeFloor(x, z, y, hx, hz, a, h) {
      var ca = Math.cos(a), sa = Math.sin(a);
      for (var gx = -1; gx <= 1; gx += 0.5) for (var gz = -1; gz <= 1; gz += 0.5) {
        var px = x + gx * hx * ca + gz * hz * sa, pz = z - gx * hx * sa + gz * hz * ca, L = cols.near(px, pz);
        for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.dead || c.y1 <= y + 0.04 || c.y0 >= y + h) continue; var q = cols.local(c, px, pz); if (Math.abs(q[0]) < c.hw + 0.02 && Math.abs(q[1]) < c.hd + 0.02) return false; } }
      for (var k = 0; k < USED.length; k++) { var u = USED[k]; if (Math.abs(u[2] - y) < 0.5 && Math.hypot(x - u[0], z - u[1]) < Math.max(hx, hz) + u[3] + 0.05) return false; }
      return true; }
    function wallAt(px, pz, y) { var L = cols.near(px, pz); for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.dead || c.y0 > y + 0.9 || c.y1 < y + 1.6) continue; var q = cols.local(c, px, pz); if (Math.abs(q[0]) <= c.hw + 0.01 && Math.abs(q[1]) <= c.hd + 0.01) return true; } return false; }

    // (some things only on a worktop or a counter, never on a pupil's desk: how high a top stands over the floor it is on)
    var WORKTOP = { kettle: 1, cleaner: 1, bleach: 1 }, LEVELS = [];
    S.parts.forEach(function (p) { (p.levels || []).forEach(function (L) { LEVELS.push(L.y); }); }); (S.zones || []).forEach(function (z) { LEVELS.push(+z[6]); });
    function hOf(t) { var f = -1e9; for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i] <= t[2] - 0.4 && LEVELS[i] > f) f = LEVELS[i]; return t[2] - f; }
    function onTop(key, room, n) {
      var s = PS.size(key) || [0.3, 0.3, 0.3], ex = s[0] / 2, ez = s[2] / 2, r = Math.max(ex, ez), sq = Math.max(ex, ez) / Math.max(0.01, Math.min(ex, ez)) < 1.35;
      var cand = room[5].filter(function (t) { return Math.min(t[4], t[5]) > Math.min(ex, ez) + 0.03 && Math.max(t[4], t[5]) > Math.max(ex, ez) + 0.03 && (!WORKTOP[key] || hOf(t) > 0.84); });
      if (!cand.length) return 0; var put = 0, seed = hash(room[0], room[1]), kh = 0; for (var c = 0; c < key.length; c++) kh += key.charCodeAt(c) * (c + 1);
      for (var tries = 0; tries < n * 24 && put < n; tries++) {
        var q = tries + kh * 0.37 + put * 11.3, t = cand[Math.floor(hash(seed * 97 + q, 13.1) * cand.length)], ca = Math.cos(t[3]), sa = Math.sin(t[3]);
        // (lie along the top: the piece's long side along the top's long side, unless it fits either way)
        var fits0 = ex <= t[4] - 0.03 && ez <= t[5] - 0.03, fits1 = ez <= t[4] - 0.03 && ex <= t[5] - 0.03; if (!fits0 && !fits1) continue;
        var turn = fits0 && fits1 ? Math.floor(hash(q, seed) * 4) : (fits0 ? 0 : 1) + 2 * Math.floor(hash(seed, q) * 2), fx = turn % 2 ? ez : ex, fz = turn % 2 ? ex : ez;
        var u = (hash(q * 3.1 + seed, 7.7) * 2 - 1) * (t[4] - fx - 0.03), v = (hash(q * 5.3 + seed, 2.9) * 2 - 1) * (t[5] - fz - 0.03);
        var x = t[0] + u * ca + v * sa, z = t[1] - u * sa + v * ca;
        if (!clearOn(x, z, t[2], r)) continue;
        var a = t[3] + turn * Math.PI / 2 + (sq ? (hash(z, x) - 0.5) * 0.6 : (hash(z, x) - 0.5) * 0.08);
        PS.put(key, x, t[2] + 0.001, z, a, 1); USED.push([x, z, t[2], r]); ONTOP.push([x, z, t[2], fx, fz, t[3]]); put++; stats.top++; }
      return put; }

    function onFloor(key, room, n, tall) {
      var b = room[4], y = room[2], s = PS.size(key); if (!s) return 0; var hx = s[0] / 2, hz = s[2] / 2, h = Math.min(1.9, s[1]) + 0.02, put = 0, seed = hash(room[1], room[0]);
      // along each edge of the room's box, inset by the piece's depth: its back to the wall (+x of the model faces into the room)
      var edges = [[b[0], 1, 0], [b[2], -1, 0], [b[1], 0, 1], [b[3], 0, -1]];
      for (var tries = 0; tries < 90 && put < n; tries++) {
        var e = edges[Math.floor(hash(seed + tries * 1.7, 3.3) * 4)], f = 0.12 + 0.76 * hash(seed * 3 + tries, 9.1), x, z, nx = e[1], nz = e[2];
        if (nx) { x = e[0] + nx * (hx + 0.06); z = b[1] + (b[3] - b[1]) * f; } else { z = e[0] + nz * (hx + 0.06); x = b[0] + (b[2] - b[0]) * f; }
        var a = Math.atan2(-nz, nx);   // (M4.trs turn a: the model's +x towards (cos a, -sin a) = into the room)
        // (slide back until it meets the wall, then check the wall runs the whole width behind it)
        for (var k = 0; k < 6 && !wallAt(x - nx * (hx + 0.08), z - nz * (hx + 0.08), y); k++) { x -= nx * 0.12; z -= nz * 0.12; }
        var tx = -nz, tz = nx, ok = true;
        for (var w = -1; w <= 1; w++) if (!wallAt(x - nx * (hx + 0.08) + tx * w * hz * 0.85, z - nz * (hx + 0.08) + tz * w * hz * 0.85, y)) ok = false;
        if (!ok || x < b[0] - 0.3 || x > b[2] + 0.3 || z < b[1] - 0.3 || z > b[3] + 0.3) continue;
        if (!freeFloor(x, z, y, hx + 0.02, hz + 0.02, a, h)) continue;
        // (and a little room in front of it, so it never hems in a desk or a doorway)
        if (!freeFloor(x + nx * (hx + 0.3), z + nz * (hx + 0.3), y, 0.25, Math.min(hz, 0.4), a, 1.2)) continue;
        PS.put(key, x, y + 0.001, z, a, 1); cols.add(x, z, hx, hz, a, y, y + h, 7); USED.push([x, z, y, Math.max(hx, hz)]); put++; stats.floor++; }
      return put; }

    function planOf(nm) { for (var i = 0; i < PLAN.length; i++) if (PLAN[i][0].test(nm)) return PLAN[i][1]; return null; }
    // on the tops: each room's own desks, benches and worktops as the furnishing filed them - by the kind of room it made of it (a lab,
    //  a workshop, an office...) and the name on the plans - one room being the tops of one name within a few metres on one storey
    function topPlan(kind, nm) { var n = (nm || '').toLowerCase().replace(/[^a-z]/g, '');
      if (kind === 'lab') return /iology/.test(n) ? [['microscope', 3], ['magnifier', 1], ['bunsen', 1], ['calathea', 1]] : /hemistry/.test(n) ? [['bunsen', 4], ['magnifier', 1]] :
        /hysics/.test(n) ? [['multimeter', 3], ['magnifier', 1]] : [['microscope', 1], ['bunsen', 2], ['multimeter', 1]];
      if (kind === 'workshop' || kind === 'sysdesign') return [['toolbox', 2], ['tape', 3], ['plane', 3], ['saw', 2], ['pliers', 3], ['drill', 2], ['hammer', 3], ['vice', 1]];
      if (kind === 'tech') return [['desklamp', 1], ['multimeter', 1], ['toolbox', 1], ['pliers', 1]];
      if (kind === 'staff') return [['kettle', 2], ['anthurium', 1]];
      if (kind === 'food' || kind === 'kitchen') return [['kettle', 1]];
      if (kind === 'art') return [['desklamp', 2], ['spraycans', 1], ['anthurium', 1]];
      if (kind === 'library') return [['anthurium', 1], ['magnifier', 1]];
      if (kind === 'chill') return [['duck', 1]];
      if (kind === 'office' || kind === 'reception' || kind === 'board' || kind === 'medical') return /pe(office|classroom)|^pe/.test(n) ? [['megaphone', 1], ['clipboard', 1], ['football', 1]] :
        [['desklamp', 1], ['stapler', 1], ['stationery', 1], ['notepads', 1], ['clipboard', 1], ['calathea', 1]];
      if (/music/.test(n)) return [['boombox', 1]];
      if (/peclassroom/.test(n)) return [['clipboard', 1], ['football', 1]];
      return null; }
    var groups = [];
    TOPS.forEach(function (t) { var nm = t[6] || '', kind = t[7] || ''; if (!topPlan(kind, nm)) return; var g = null;
      for (var i = 0; i < groups.length && !g; i++) { var q = groups[i]; if (q.nm === nm && q.kind === kind && Math.abs(q.y - t[2]) < 1.5 && q.tops.some(function (u) { return Math.hypot(u[0] - t[0], u[1] - t[1]) < 6; })) g = q; }
      if (!g) groups.push(g = { nm: nm, kind: kind, y: t[2], tops: [] }); g.tops.push(t); });
    groups.forEach(function (g) { var plan = topPlan(g.kind, g.nm), xs = g.tops.map(function (t) { return t[0]; }), zs = g.tops.map(function (t) { return t[1]; });
      var room = [xs.reduce(function (a, b) { return a + b; }, 0) / xs.length, zs.reduce(function (a, b) { return a + b; }, 0) / zs.length, 0, g.nm, null, g.tops]; stats.rooms++;
      plan.forEach(function (it) { if (PS.has(it[0])) onTop(it[0], room, it[1]); }); });
    // on the floors: the rooms of the schedule with their outlines
    S.rooms.forEach(function (room) {
      if (!room[4]) return; var plan = planOf(room[3]); if (!plan) return;
      plan.forEach(function (it) { if (it[2] !== 'top' && PS.has(it[0])) onFloor(it[0], room, it[1], it[2] === 'tall'); });
    });
    // (v424) on the walls: a clock high up in every room people work in, pictures at eye level in the offices, the staff room and the
    //  foyer - only on solid wall (no glass, no doorway) the whole width behind it, its back to the wall's face; pictures clear of the
    //  whiteboards
    var WB = BC.WBOARDS || [];
    var WALLPLAN = [[/Store|WC|Toilet|Cupboard|Plant|Riser|Corridor|Stair|Lift|Shower|Changing|Cleaner|Server|Lobby|Void|Duct|Comms|Switch|Bin|Lockers/, null],
      [/Foyer and Display|Boardroom|Principal/, [['clock', 1, 2.08], ['painting', 2, 1.35]]],   // (old landscapes in gilt frames)
      [/Head of .*Office|Interview Room|Staff Room|General Office|Bursar/, [['clock', 1, 2.08], ['frame', 1, 1.35], ['painting', 1, 1.35]]],
      [/Classroom|Laboratory|Library|Office|Dining|Studio|Hall|Suite|Lab|Room/, [['clock', 1, 2.08]]]];
    function wallPlanOf(nm) { for (var i = 0; i < WALLPLAN.length; i++) if (WALLPLAN[i][0].test(nm)) return WALLPLAN[i][1]; return null; }
    function solidAt(px, pz, ya, yb) { var L = cols.near(px, pz); for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.dead || c.kind !== 1 || c.y0 > ya || c.y1 < yb) continue; var q = cols.local(c, px, pz); if (Math.abs(q[0]) <= c.hw + 0.005 && Math.abs(q[1]) <= c.hd + 0.005) return true; } return false; }
    function onWall(key, room, n, hb) {
      var b = room[4], y = room[2], s = PS.size(key); if (!s) return 0; var hx = s[0] / 2, hz = s[2] / 2, Ya = y + hb, Yb = Ya + s[1], put = 0, seed = hash(room[0] * 1.3 + hb, room[1] * 0.7);
      var edges = [[b[0], 1, 0], [b[2], -1, 0], [b[1], 0, 1], [b[3], 0, -1]];
      for (var tries = 0; tries < 30 && put < n; tries++) {
        var e = edges[Math.floor(hash(seed + tries * 2.3, 5.1) * 4)], f = 0.2 + 0.6 * hash(seed * 5 + tries, 1.9), x, z, nx = e[1], nz = e[2];
        if (nx) { x = e[0] + nx * 0.5; z = b[1] + (b[3] - b[1]) * f; } else { z = e[0] + nz * 0.5; x = b[0] + (b[2] - b[0]) * f; }
        var hit = false;   // (in from the room towards the wall, a centimetre at a time, till the back meets its face)
        for (var k = 0; k < 90; k++) { if (solidAt(x - nx * (hx + 0.008), z - nz * (hx + 0.008), Ya, Yb)) { hit = true; break; } x -= nx * 0.01; z -= nz * 0.01; }
        if (!hit) continue;
        var tx = -nz, tz = nx, ok = true;
        for (var w = -1; w <= 1; w++) if (!solidAt(x - nx * (hx + 0.02) + tx * w * hz, z - nz * (hx + 0.02) + tz * w * hz, Ya, Yb)) ok = false;
        if (!ok || x < b[0] - 0.4 || x > b[2] + 0.4 || z < b[1] - 0.4 || z > b[3] + 0.4) continue;
        if (hb < 1.8 && WB.some(function (q) { return Math.abs(q.y - y) < 1 && Math.hypot(q.x - x, q.z - z) < 1.8; })) continue;
        if (USED.some(function (u) { return Math.abs(u[2] - y) < 0.5 && Math.hypot(x - u[0], z - u[1]) < Math.max(hx, hz) + u[3] + 0.4; })) continue;
        PS.put(key, x, Ya, z, Math.atan2(-nz, nx), 1); USED.push([x, z, y, Math.max(hx, hz)]); put++; stats.wall = (stats.wall || 0) + 1; }
      return put; }
    S.rooms.forEach(function (room) { if (!room[4]) return; var wp = wallPlanOf(room[3] || ''); if (!wp) return;
      wp.forEach(function (it) { if (PS.has(it[0])) onWall(it[0], room, it[1], it[2]); }); });
    if (window.console) console.log('dressed rooms', stats.rooms, 'on tops', stats.top, 'on floors', stats.floor, 'on walls', stats.wall || 0);
    BC.__dress = stats;
  };
})(window.BC = window.BC || {});
