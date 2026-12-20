/* The rest of the Lough Shore estate, from photographs: Portora Castle's ruins on the south bank of the Erne narrows (the 1613
   bawn with its round flankers and the ruined house across its west end), the Portora boathouse of Enniskillen Royal Boat Club
   with its pontoon and boats, the rugby pitches with their posts and the rugby clubhouse, and the Portora gate screen - four
   Corinthian columns paired under entablatures with tall wrought-iron gates - at the drive's junction with the main road. */
(function (BC) {
  'use strict';
  var R2 = function (a) { return [Math.cos(a), -Math.sin(a)]; };
  // sites in world metres (x north, z east), placed from the satellite trace geo-referenced to Google's place markers (the
  // game's BC.SITE.feat, the same frame) and, for the pitches and their pavilions, from the landscape architects' plan
  function rect(cx, cz, hw, hd, a) { var c = Math.cos(a), s = Math.sin(a); return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(function (p) { return [cx + p[0] * c + p[1] * s, cz - p[0] * s + p[1] * c]; }); }
  // Portora Castle's outline in world metres, read off the aerial photograph (Dec 2026): the bawn's corners, the house's courtyard wall
  var CASTLE_PTS = { W: [41.91, -625.76], N: [67.67, -629.15], Hn: [66.70, -620.96], Hw: [44.79, -617.43], E: [65.02, -606.7], S: [49.79, -602.94],
    fW: [41.2, -626.6], fS: [49.2, -602.0], fN: [68.6, -630.3], path: [[-2.53, -615.31], [12.19, -616.54], [40.97, -612.61], [46.0, -612.0]] };
  var YARD = { x: 146.0, z: 58.0, a: -0.10 };
  var BOAT_YARD_POLY = [[136.81,19.39],[153.6,21.0],[154.0,29.8],[156.85,30.95],[150.37,95.62],[133.35,93.92],[136.1,66.55],[128.63,65.81],[132.03,31.98],[135.51,32.32]];   // (the paved ground round the club's three buildings, as the aerial has it)   // (the boat club's yard frame: x out to the river, the quay's edge at x = 8.1 - see SITES.boat)
  var SITES = {
    castle: { x: 58.0, z: -614.4, a: 0 },                     // (in the courtyard: the scaffolding to the boss arena stands in it, the arena's deck over the house)                      // on the south bank by Portora Lock (marker 40.3, -599.2), its river wall along the water
    // the club's three buildings, their walls (v190: measured on Bing's level-21 aerial photographs (Maxar), 0.053 m a pixel - the
    //  roofs' unshadowed river and downstream edges, less the eaves; the boat shed's land side under the trees taken from its ridge,
    //  6 m in from the river eave. The site plan's outlines had them up to 7 m east and the shed 4 m too wide)
    boat: [{ x: 141.6, z: 79.0, a: -0.1374, w: 10.6, l: 19.3, kind: 'shed' },
           { x: 140.03, z: 40.11, a: -0.106, w: 11.53, l: 12.03, kind: 'club' },     // (v420: the changing facility and the launch house as
           { x: 146.53, z: 25.37, a: -0.076, w: 12.1, l: 9.28, kind: 'launch' }],    //  L/2012/0063/F's drawing PL03 has them, on the aerial's river faces)
    // three pitches on one levelled field: their fields of play from OpenStreetMap's pitch outlines (try line to try line, touchline
    //  to touchline), which the aerial photograph confirms to a metre (the H posts stand on their ends: Bing/Maxar imagery, Dec 2026);
    //  levelled at the playing fields' height by the lough (EU-DEM spot heights round them 44-49 m AOD)
    pitches: [{ x: -59.61, z: -606.76, y: -25.1, a: -0.2507, X: 32.78, Z: 51.16, G: 5 },
              { x: -109.71, z: -523.7, y: -25.1, a: 1.3667, X: 31.78, Z: 48.79, G: 6 },
              { x: -114.3, z: -433.11, y: -25.1, a: -0.216, X: 35.16, Z: 42.65, G: 8 }],
    // the pavilion: on the pitches' side of Castle Lane, against the lane at the east touchline of the pitch nearest the school, a gravel
    //  lay-by for cars along the lane north of it (the old one traced from the aerial: a brown-roofed block along the lane, a white
    //  flat-roofed L on its pitch side, a grey-blue cabin at its south end - v422: replaced by the new rugby clubhouse on its site).
    //  Local frame: z along the lane (towards the school), x towards the lane.
    pavilion: { x: -58.2, z: -472.44, y: -25.1, a: -0.3595 },
    // (v422) the new rugby clubhouse on the pavilion's site, squared to Castle Lane and the touchline (the lane and the near pitch's
    //  touchline run parallel here, 16.7 m apart): the same origin, turned 7.8 degrees. Local x towards the lane, z along it
    clubhouse: { x: -58.2, z: -472.44, y: -25.1, a: -0.2234 },
    // Castle Lane's houses: three two-storey red-brick pairs in a row on the lane's east side, their brown roofs' ridges along it,
    //  a flat-roofed outhouse at the back of each by its south gable, back gardens to the field hedge (traced from the aerial)
    laneHouses: [{ x: -52.27, z: -402.91, y: -23.6 }, { x: -58.49, z: -380.81, y: -23.4 }, { x: -64.7, z: -358.55, y: -22.0 }],
    gates: { x: -23.785, z: 204.85, a: 0.2975 }             // (the Portora gate screen, placed from Google Street View (Sept 2025) by triangulating its two column pairs
                                                              //  from two points on Lough Shore Road: pair centres (-27.64, 206.03) and (-19.93, 203.67), 8.05 m apart,
                                                              //  the line at bearing 37 deg - where the landscape plan marks them - the end pier at (-31.22, 207.56))
  };
  SITES.pitches.forEach(function (p) { p.s = [p.X + 3, p.Z + p.G + 3]; });   // (the levelled slab: 3 m round the in-goals and touchlines)
  function prect(P, lx0, lz0, lx1, lz1) { var c = Math.cos(P.a), s = Math.sin(P.a); return [[lx0, lz0], [lx1, lz0], [lx1, lz1], [lx0, lz1]].map(function (q) { return [P.x + q[0] * c + q[1] * s, P.z - q[0] * s + q[1] * c]; }); }
  BC.ESTATE_PADS = [[[[35, -610], [35.5, -633], [69, -638], [72.5, -627], [79.5, -573], [73, -570.5], [67.5, -597], [56, -596.5], [44, -597.5]], -24.55, 12, 'over'],   // (the castle's terrace and the lock's bank: two metres above the water, level with the lock's copings - kept so at the water's edge)
     //  (v215: just the mown terrace round the bawn and the strip along the lock - the meadows round it rising away to the hill,
     //   not one 80 m shelf at the castle's level)
     [BOAT_YARD_POLY, -25.3, 6]]   // (the boat club's yard, v190: the paved ground round the three buildings as the aerial has it - YARD below)
    .concat(SITES.pitches.map(function (p) { return [rect(p.x, p.z, p.s[0] + 2, p.s[1] + 2, p.a), p.y, 16]; }))
    .concat([[prect(SITES.pavilion, -9, -30, 4.5, 0), SITES.pavilion.y, 6], [prect(SITES.clubhouse, -10.5, -2.5, 5.0, 35.5), SITES.clubhouse.y, 6]])
    .concat(SITES.laneHouses.map(function (h) { h.a = -0.2847; return [prect(h, -9.5, -11, 11, 15), h.y, 5]; }));
  BC.ESTATE_CLEAR = [prect(SITES.clubhouse, -9.5, -2.0, 5.2, 35.5)];   // (v422: no trees where the rugby clubhouse and its lock-up stand, nor in their eaves - js/world.js)
  BC.PITCHES = SITES.pitches; BC.BOAT_YARD = YARD; BC.BOAT_YARD_POLY = BOAT_YARD_POLY;   // (for the game's achievements: try line to try line - js/play.js)
  BC.ESTATE_GRASS = SITES.pitches.map(function (p) { return rect(p.x, p.z, p.s[0] + 4, p.s[1] + 4, p.a); }).concat([[[36, -630], [73, -635], [70, -600], [45, -597]]]);
  BC.ESTATE_SITES = SITES;

  BC.estate = function (ctx) {
    var B = ctx.B, cols = ctx.cols, hex = ctx.hex, MT = ctx.MT, M4 = BC.M4, P = BC.P, PR = ctx.PRIMS, ground = ctx.groundAt;
    function frame(s) { var c = Math.cos(s.a), sn = Math.sin(s.a); return function (lx, lz) { return [s.x + lx * c + lz * sn, s.z - lx * sn + lz * c]; }; }
    function box(F, a, lx, lz, w, d, y0, y1, col, mat, kind) { var c = F(lx, lz); B.add(kind === 4 || (kind === 3 && y1 - y0 < 0.6) ? BC.P.box() : PR.topSides, M4.trs(c[0], (y0 + y1) / 2, c[1], a, w, y1 - y0, d), col, mat); if (kind) cols.add(c[0], c[1], w / 2, d / 2, a, y0, y1, kind); }
    function rnd(i) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
    function wav(u, sd) { return 0.5 + 0.5 * (Math.sin(u * 0.55 + sd) * 0.6 + Math.sin(u * 1.7 + sd * 1.7) * 0.3 + (rnd(Math.floor(u * 3) + sd) - 0.5) * 0.2); }   // a broken wall top: slow, with a little rubble

    // ---------- Portora Castle ----------
    //  traced from the aerial photograph (Bing / Maxar, 0.1 m) and drawn from photographs of it: the 1613 bawn - an irregular
    //  four-sided courtyard (gravelled) - with the ruined three-storey house across its north-west end, two round flankers whole to
    //  about 5 m on its west and south corners, the stump of a third by the river at the house's north end, the courtyard's low
    //  rubble walls on its other sides with a gap to the river, a gravel path round its outside and the path in from the field
    (function () {
      var ST = [hex('#a29f97'), hex('#99968e'), hex('#aaa79f'), hex('#9d9a91')], GRAV = hex('#9b7d6a'), PATHC = hex('#9a958c'), C = CASTLE_PTS;   // (grey limestone rubble; the courtyard's red-brown gravel; the grey path round)
      // (a ruined top: breaks a metre or so apart, not a jitter every slice)
      function wav(u, sd) { return 0.5 + 0.5 * (Math.sin(u * 0.45 + sd) * 0.62 + Math.sin(u * 1.05 + sd * 1.7) * 0.26 + (rnd(Math.floor(u * 0.8) + sd * 7) - 0.5) * 0.24); }
      // (the drums: the walls run into them, not through their rooms)
      var DRUMS = [[C.fW, 3.4], [C.fN, 3.4], [C.fS, 3.4]];
      // a length of wall from p (its centre line) to q, th thick, its foot at yb and its broken top running from ya (at p) to yb2 (at q):
      //  the top slopes between the breaks as a ruin's does, instead of stepping block by block
      function slab(p, q, th, ylo0, ylo1, yt0, yt1, col) {
        var dx = q[0] - p[0], dz = q[1] - p[1], L2 = Math.hypot(dx, dz); if (L2 < 1e-3) return; var nx = -dz / L2 * th / 2, nz = dx / L2 * th / 2;
        var P0 = [p[0] + nx, ylo0, p[1] + nz], P1 = [q[0] + nx, ylo1, q[1] + nz], P2 = [q[0] - nx, ylo1, q[1] - nz], P3 = [p[0] - nx, ylo0, p[1] - nz];
        var T0 = [p[0] + nx, yt0, p[1] + nz], T1 = [q[0] + nx, yt1, q[1] + nz], T2 = [q[0] - nx, yt1, q[1] - nz], T3 = [p[0] - nx, yt0, p[1] - nz];
        var mid = [(p[0] + q[0]) / 2, (ylo0 + yt0 + ylo1 + yt1) / 4, (p[1] + q[1]) / 2];
        function face(A, B2, Cc, D) { var u = [B2[0] - A[0], B2[1] - A[1], B2[2] - A[2]], v = [Cc[0] - A[0], Cc[1] - A[1], Cc[2] - A[2]], n = BC.norm([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]);
          var fc = [(A[0] + Cc[0]) / 2 - mid[0], (A[1] + Cc[1]) / 2 - mid[1], (A[2] + Cc[2]) / 2 - mid[2]];
          if (n[0] * fc[0] + n[1] * fc[1] + n[2] * fc[2] < 0) { var t = B2; B2 = D; D = t; n = [-n[0], -n[1], -n[2]]; }
          B.add({ p: [A, B2, Cc, A, Cc, D], n: [n, n, n, n, n, n] }, M4.ident(), col, MT.rock); }
        face(P0, P1, T1, T0); face(P3, T3, T2, P2); face(T0, T1, T2, T3); face(P0, T0, T3, P3); face(P1, P2, T2, T1);
      }
      function ring(c, r0, r1, tA, tB, yb, ytA, ytB, col) {
        function V(rr, t, y) { return [c[0] + Math.cos(t) * rr, y, c[1] + Math.sin(t) * rr]; }
        var oA0 = V(r1, tA, yb), oB0 = V(r1, tB, yb), oB1 = V(r1, tB, ytB), oA1 = V(r1, tA, ytA), iA0 = V(r0, tA, yb), iB0 = V(r0, tB, yb), iB1 = V(r0, tB, ytB), iA1 = V(r0, tA, ytA);
        var tm = (tA + tB) / 2, no = [Math.cos(tm), 0, Math.sin(tm)], ni = [-no[0], 0, -no[2]];
        function q4(A, B2, Cc, D, nn) { var u = [B2[0] - A[0], B2[1] - A[1], B2[2] - A[2]], v = [Cc[0] - A[0], Cc[1] - A[1], Cc[2] - A[2]], cr = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
          if (cr[0] * nn[0] + cr[1] * nn[1] + cr[2] * nn[2] < 0) { var t = B2; B2 = D; D = t; } B.add({ p: [A, B2, Cc, A, Cc, D], n: [nn, nn, nn, nn, nn, nn] }, M4.ident(), col, MT.rock); }
        q4(oA0, oB0, oB1, oA1, no); q4(iA0, iB0, iB1, iA1, ni);
        var tn = BC.norm([(oB1[1] - oA1[1]) * 0 - 0, 1, 0]); q4(oA1, oB1, iB1, iA1, [0, 1, 0]);   // (the top, near enough level across)
      }
      function inDrum(x, z) { return DRUMS.some(function (d) { return Math.hypot(x - d[0][0], z - d[0][1]) < d[1] - 0.5; }); }
      function seg(p0, p1, hTop, opens, seed, th) {   // a rubble wall from p0 to p1 (world), its top given along it, openings cut through it
        th = th || 1.1; var dx = p1[0] - p0[0], dz = p1[1] - p0[1], L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / 0.8)), ry = Math.atan2(-dz, dx);
        for (var i = 0; i < n; i++) { var t = (i + 0.5) / n, u = t * L, cx = p0[0] + dx * t, cz = p0[1] + dz * t, g = ground(cx, cz), top = hTop(u, L); if (inDrum(cx, cz)) continue;
          var ua = i / n * L, ub = (i + 1) / n * L, pa = [p0[0] + dx * i / n, p0[1] + dz * i / n], pb = [p0[0] + dx * (i + 1) / n, p0[1] + dz * (i + 1) / n], ta = hTop(ua, L), tb = hTop(ub, L);
          var segs = [[-1.2, top]];
          (opens || []).forEach(function (o) { if (u > o[0] && u < o[0] + o[1]) { var nx = []; segs.forEach(function (s2) { if (o[3] <= s2[0] || o[2] >= s2[1]) { nx.push(s2); return; }   // (an opening cut out of the wall: what stands below it and above it)
            if (o[2] > s2[0]) nx.push([s2[0], o[2]]); if (o[3] < s2[1]) nx.push([o[3], s2[1]]); }); segs = nx; } });
          segs.forEach(function (s2) { if (s2[1] - s2[0] < 0.05) return; var isTop = Math.abs(s2[1] - top) < 1e-6, col2 = ST[(seed + (i >> 3)) % 4];
            if (isTop) slab(pa, pb, th, g + s2[0], g + s2[0], g + Math.max(s2[0] + 0.1, ta), g + Math.max(s2[0] + 0.1, tb), col2);
            else B.add(PR.topSides, M4.trs(cx, g + (s2[0] + s2[1]) / 2, cz, ry, L / n + 0.03, s2[1] - s2[0], th), col2, MT.rock);
            cols.add(cx, cz, L / n / 2 + 0.01, th / 2, ry, g + s2[0], g + s2[1], 1); });
        }
      }
      // a round flanker (photographs; Pynnar's survey of 1619; the Department for Communities' notes): rubble drums with walls over a
      //  metre thick round a room about 3 m across; splayed gun loops low down (a slit outside, a wide splay inside); in the two tall
      //  ones that were part of the house (north and west, 30 ft - the house's own height) a window to each upper floor and a
      //  doorway from the house; the south one, at the bawn's corner, lower, its doorway from the courtyard
      function flanker(c, r, h0, h1, seed, doorTo, wins, fall) {
        var n = 44, TH = 1.6, rm = r - TH / 2, da = doorTo !== undefined ? Math.atan2(doorTo[1] - c[1], doorTo[0] - c[0]) : null;
        // (v181, from photographs: the two tall flankers stand as broken shells - their courtyard side fallen to a stump)
        function hAt(fi) { var h = h0 + (h1 - h0) * wav(fi * 0.55, seed); if (!fall) return h; var a = fi / n * 6.2832, dF = Math.abs(Math.atan2(Math.sin(a - fall[0]), Math.cos(a - fall[0])));
          var k = Math.max(0, Math.min(1, (dF - (fall[1] - 0.85)) / 0.85)); k = Math.min(1, Math.floor(k * 4 + 0.35 * wav(fi * 2.1, seed + 5)) / 4);   // (the break steps down course by course, ragged - no thin horns)
          return fall[2] + 0.5 * wav(fi * 1.3, seed + 3) + (h - fall[2]) * k; }
        for (var i = 0; i < n; i++) { var th = i / n * 6.2832, px = c[0] + Math.cos(th) * rm, pz = c[1] + Math.sin(th) * rm, g = ground(px, pz), h = hAt(i), ry = -th + Math.PI / 2;
          var dA = da === null ? 9 : Math.abs(Math.atan2(Math.sin(th - da), Math.cos(th - da))), segs = [[-0.6, h]];
          if (dA < 0.2) segs = [[2.3, h]];                                                                  // the doorway, its head
          (wins || []).forEach(function (w) { var wA = Math.abs(Math.atan2(Math.sin(th - w[0]), Math.cos(th - w[0]))); if (wA < 0.12 && h > w[2] + 0.4) { var nx = []; segs.forEach(function (s2) { if (w[1] > s2[0] && w[2] < s2[1]) nx.push([s2[0], w[1]], [w[2], s2[1]]); else nx.push(s2); }); segs = nx; } });
          var tA = (i - 0.5) / n * 6.2832, tB = (i + 0.5) / n * 6.2832, hA = hAt(i - 0.5), hB = hAt(i + 0.5), ext = 1.02;
          // (each piece of the drum a true ring sector - its faces meet its neighbours' exactly, no seams - its top sloping between
          //  the heights at its two ends)
          segs.forEach(function (s2) { if (s2[1] - s2[0] < 0.05) return; var col2 = ST[(seed + (i >> 2)) % 4], top2 = Math.abs(s2[1] - h) < 1e-6;
            ring(c, r - TH, r, tA, tB, g + s2[0], top2 ? g + Math.max(s2[0] + 0.1, hA) : g + s2[1], top2 ? g + Math.max(s2[0] + 0.1, hB) : g + s2[1], col2); });
          cols.add(px, pz, 3.1416 * r / n + 0.05, TH / 2, ry, g + (dA < 0.2 ? 2.3 : -0.6), g + h, 1);
          // gun loops: a slit in the outer face, the splay inside
          if (i % 7 === 3 && dA > 0.6 && h > 2.2) { B.add(PR.topSides, M4.trs(c[0] + Math.cos(th) * (r + 0.005), g + 1.3, c[1] + Math.sin(th) * (r + 0.005), ry, 0.13, 0.62, 0.02), hex('#1b1a18'), MT.paint);
            B.add(PR.topSides, M4.trs(c[0] + Math.cos(th) * (r - TH - 0.005), g + 1.3, c[1] + Math.sin(th) * (r - TH - 0.005), ry, 0.62, 0.78, 0.02), hex('#2b2925'), MT.paint); } }
        // the window openings' dressed stone heads and sills (pale sandstone)
        (wins || []).forEach(function (w) { var px = c[0] + Math.cos(w[0]) * r, pz = c[1] + Math.sin(w[0]) * r, g = ground(px, pz), ry = -w[0] + Math.PI / 2;
          B.add(P.box(), M4.trs(px, g + w[1] - 0.06, pz, ry, 0.9, 0.12, 0.3), hex('#b9ad94'), MT.rock); B.add(P.box(), M4.trs(px, g + w[2] + 0.08, pz, ry, 0.9, 0.16, 0.3), hex('#b9ad94'), MT.rock); });
        B.add(P.cyl(16, 1, 1, false), M4.trs(c[0], ground(c[0], c[1]) + 0.02, c[1], 0, (r - TH) * 2 + 0.1, 0.06, (r - TH) * 2 + 0.1), GRAV, MT.sand);   // (its floor)
      }
      // the house: three storeys, 30 ft, across the bawn's north-west end - its outer wall and the two gables standing, the courtyard
      //  wall mostly fallen (the gunpowder of 1859 and the storm of 1894); a window to each floor; fireplaces in the gables
      var W = C.W, N = C.N, Hn = C.Hn, Hw = C.Hw, E = C.E, S = C.S;
      var win = []; [[1.2, 2.5], [4.0, 5.3]].forEach(function (r, k) { for (var u = 3.4 + (k % 2) * 0.6; u < 24; u += 4.4) win.push([u, 1.0, r[0], r[1]]); });
      seg(W, N, function (u, L) { return 6.5 - wav(u, 3) * 1.3 + Math.max(0, 3.2 - u) * 0.55 - (u > L - 3 ? (u - (L - 3)) * 0.5 : 0); }, win, 3, 1.2);   // outer wall, its top ragged (about 5-6.5 m now; the west corner higher)
      seg(Hw, Hn, function (u, L) { var b = u < 4 ? 6.2 : u < 7 ? 6.2 - (u - 4) * 1.2 : 2.4 + wav(u, 7) * 1.2; return b - wav(u, 9) * 0.7; }, win.concat([[9.6, 1.6, -1.2, 2.4]]), 7, 1.0);   // courtyard front: its door; most of it fallen
      seg(W, Hw, function (u, L) { return 6.3 + Math.max(0, L / 2 - Math.abs(u - L / 2)) * 0.32 - wav(u, 13) * 0.5; }, [[1.6, 1.0, 4.0, 5.3], [5.6, 1.0, 1.4, 2.6]], 11, 1.2);   // the south-west gable (the tallest fragment, about 7.5 m)
      seg(N, Hn, function (u, L) { return 5.6 - wav(u, 21) * 1.5 - (u > L - 2.5 ? (u - (L - 2.5)) * 1.0 : 0); }, [[5.8, 1.0, 1.6, 2.8]], 13, 1.2);   // the north-east gable, its courtyard end fallen
      // fireplaces, one to each floor, in the middle of each gable's inner face - a dark hearth in a dressed sandstone surround;
      //  the chimney stack over the south-west gable; a row of joist sockets along the outer wall at each upper floor
      function inner(p0, p1, toward) { var dx = p1[0] - p0[0], dz = p1[1] - p0[1], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L; if ((toward[0] - p0[0]) * nx + (toward[1] - p0[1]) * nz < 0) { nx = -nx; nz = -nz; } return [nx, nz, L, dx / L, dz / L]; }
      var CC = [(Hw[0] + Hn[0] + W[0] + N[0]) / 4, (Hw[1] + Hn[1] + W[1] + N[1]) / 4], SAND = hex('#b9ad94');
      [[W, Hw], [N, Hn]].forEach(function (gb, gi) { var f = inner(gb[0], gb[1], CC), m = [(gb[0][0] + gb[1][0]) / 2 + f[0] * 0.61, (gb[0][1] + gb[1][1]) / 2 + f[1] * 0.61], g = ground(m[0], m[1]), ry = Math.atan2(-f[4], f[3]);
        [0.0, 3.0].forEach(function (fy, k) {   // (the top floor's fallen in both)
          B.add(P.box(), M4.trs(m[0], g + fy + 0.75, m[1], ry, 1.3, 1.1, 0.04), hex('#1d1b18'), MT.paint);                     // the hearth's opening
          B.add(P.box(), M4.trs(m[0] + f[0] * 0.05, g + fy + 1.4, m[1] + f[1] * 0.05, ry, 1.8, 0.24, 0.12), SAND, MT.rock);    // its lintel
          B.add(P.box(), M4.trs(m[0] + f[0] * 0.05 - f[3] * 0.78, g + fy + 0.7, m[1] + f[1] * 0.05 - f[4] * 0.78, ry, 0.22, 1.4, 0.12), SAND, MT.rock);   // the jambs
          B.add(P.box(), M4.trs(m[0] + f[0] * 0.05 + f[3] * 0.78, g + fy + 0.7, m[1] + f[1] * 0.05 + f[4] * 0.78, ry, 0.22, 1.4, 0.12), SAND, MT.rock); }); });
      (function () { var f = inner(W, N, CC); for (var u = 1.2; u < f[2] - 1.5; u += 0.9) [3.0].forEach(function (fy) { var x = W[0] + f[3] * u + f[0] * 0.61, z = W[1] + f[4] * u + f[1] * 0.61;
        if (win.some(function (w) { return Math.abs(w[0] - u) < 0.8; })) return; B.add(P.box(), M4.trs(x, ground(x, z) + fy - 0.15, z, Math.atan2(-f[4], f[3]), 0.22, 0.26, 0.03), hex('#24221e'), MT.paint); }); })();
      // the bawn's walls - lime and stone, about 4 m (Pynnar), broken down: the river side (its east flanker lost to the 1950s dredging)
      //  low with a gap; the south-east side with the bawn's gateway (a round-headed arch in dressed stone); the south-west side, by the
      //  field, with the break the path comes in through
      seg(Hn, E, function (u, L) { return 1.5 + wav(u, 31) * 1.0; }, [[6.0, 2.6, -1.2, 9]], 17);
      var GW = 7.6;   // (the gateway, along E -> S)
      seg(E, S, function (u, L) { return Math.max(1.9 + wav(u, 37) * 0.8, 3.4 - Math.max(0, Math.abs(u - GW) - 1.7) * 1.3); }, [[GW - 1.3, 2.6, -1.2, 2.9]], 19);   // (taller only round the gateway's arch)
      (function () { var dx = S[0] - E[0], dz = S[1] - E[1], L = Math.hypot(dx, dz), tx = dx / L, tz = dz / L, ry = Math.atan2(-tz, tx);
        for (var k = 0; k <= 8; k++) { var a = k / 8 * Math.PI, ox = -Math.cos(a) * 1.3, oy = 1.75 + Math.sin(a) * 1.15, x = E[0] + tx * (GW + ox), z = E[1] + tz * (GW + ox), g = ground(x, z);   // the arch's voussoirs
          B.add(P.box(), M4.trs(x, g + oy, z, ry - (a - Math.PI / 2) * 0, 0.42, 0.42, 1.16), hex('#b9ad94'), MT.rock); }
        [-1.42, 1.42].forEach(function (o) { var x = E[0] + tx * (GW + o), z = E[1] + tz * (GW + o), g = ground(x, z); B.add(P.box(), M4.trs(x, g + 0.85, z, ry, 0.3, 1.8, 1.16), hex('#b9ad94'), MT.rock); }); })();
      seg(S, Hw, function (u, L) { return 2.1 + wav(u, 41) * 0.8; }, [[8.6, 2.4, -1.2, 9]], 23);
      // the flankers: west and north tall with the house (doorways from it, a window to each upper floor), south lower
      var HC = [(Hw[0] + Hn[0] + W[0] + N[0]) / 4, (Hw[1] + Hn[1] + W[1] + N[1]) / 4], BC2 = [(Hw[0] + Hn[0] + E[0] + S[0]) / 4, (Hw[1] + Hn[1] + E[1] + S[1]) / 4];
      function away(c, from) { return Math.atan2(c[1] - from[1], c[0] - from[0]); }
      flanker(C.fW, 3.4, 5.8, 7.2, 5, HC, [[away(C.fW, HC) - 1.2, 3.9, 5.2]], [away(C.fW, HC) + Math.PI, 1.15, 1.3]);
      flanker(C.fN, 3.4, 5.4, 6.8, 15, HC, [[away(C.fN, HC) + 1.2, 3.9, 5.2]], [away(C.fN, HC) + Math.PI, 1.0, 1.5]);
      flanker(C.fS, 3.4, 3.5, 4.3, 9, BC2);
      // the courtyard grassed (photographs: a lawn, as the State Care monument is kept), a paved path round its inside, along the walls;
      //  a gravel path round the outside of the south-west and south-east walls and the path in from the field
      function strip(pts, wdt, col) { for (var i = 0; i < pts.length - 1; i++) { var p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz), n = Math.ceil(L / 1.5);
        for (var k = 0; k < n; k++) { var t = (k + 0.5) / n, x = p[0] + dx * t, z = p[1] + dz * t; B.add(P.box(), M4.trs(x, ground(x, z) + 0.04, z, Math.atan2(-dz, dx), L / n + 0.05, 0.1, wdt), col, MT.sand); } } }
      function off(p, q, d) { var dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); return [[p[0] + dz / L * d, p[1] - dx / L * d], [q[0] + dz / L * d, q[1] - dx / L * d]]; }
      (function () { var P4 = [Hw, Hn, E, S], cx = (Hw[0] + Hn[0] + E[0] + S[0]) / 4, cz = (Hw[1] + Hn[1] + E[1] + S[1]) / 4;
        for (var k = 0; k < 4; k++) { var p = P4[k], q = P4[(k + 1) % 4], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], o = off(p, q, 1.0), sg = Math.hypot(o[0][0] + (o[1][0] - o[0][0]) / 2 - cx, o[0][1] + (o[1][1] - o[0][1]) / 2 - cz) < Math.hypot(m[0] - cx, m[1] - cz) ? 1 : -1;
          var o2 = off(p, q, 1.45 * sg), dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
          strip([[o2[0][0] + ux * 1.4, o2[0][1] + uz * 1.4], [o2[1][0] - ux * 1.4, o2[1][1] - uz * 1.4]], 1.1, PATHC); } })();
      strip(off(S, W, 2.6), 2.0, PATHC); strip(off(E, S, 2.6), 2.0, PATHC); strip(C.path, 2.2, PATHC);
      // the castle's sign where the path leaves the lane (photographs): on the grass to the left of the path as you walk in, two black
      //  posts holding the navy name panel 'Portora Castle', the white 'State Care Monument' strip under it with the Department for
      //  Communities' mark, and two small white information boards below, purple-headed; it faces back down the path to the lane
      (function () { var p0 = C.path[0], p1 = C.path[1], dx = p1[0] - p0[0], dz = p1[1] - p0[1], L = Math.hypot(dx, dz); dx /= L; dz /= L;
        var ux = -dz, uz = dx, nx = -dx, nz = -dz, c = [p0[0] + dx * 4.5 + dz * 2.7, p0[1] + dz * 4.5 - dx * 2.7], g = ground(c[0], c[1]), ry = Math.atan2(-uz, ux);
        function pnl(o, dn, w, y0, y1, d, col, mat) { var q = [c[0] + ux * o + nx * dn, c[1] + uz * o + nz * dn]; B.add(P.box(), M4.trs(q[0], g + (y0 + y1) / 2, q[1], ry, w, y1 - y0, d), col, mat); }
        var NAVY = hex('#1d2a52'), WH = hex('#f4f4f0'), PURP = hex('#5a2d82'), INKG = hex('#8a8d92');
        [-0.82, 0.82].forEach(function (o) { pnl(o, -0.07, 0.09, -0.1, 2.18, 0.09, hex('#1b1c1e'), MT.metal); });
        pnl(0, 0, 1.84, 1.6, 2.14, 0.05, NAVY, MT.paint);   // (the name panel)
        pnl(0, 0, 1.84, 1.4, 1.6, 0.05, WH, MT.paint);   // (the strip)
        pnl(-0.74, 0.027, 0.16, 1.43, 1.57, 0.004, hex('#2f6db5'), MT.paint);   // (the Department's mark)
        [-0.41, 0.41].forEach(function (o) { pnl(o, 0, 0.74, 0.78, 1.3, 0.04, WH, MT.paint); pnl(o, 0.022, 0.74, 1.19, 1.3, 0.004, PURP, MT.paint);
          for (var r = 0; r < 6; r++) pnl(o - 0.04, 0.022, 0.56, 1.11 - r * 0.045, 1.125 - r * 0.045, 0.003, INKG, MT.paint);   // (lines of text)
          pnl(o + 0.24, 0.022, 0.16, 0.86, 1.0, 0.003, hex('#9aa08a'), MT.paint); });   // (a little picture of the ruin)
        cols.add(c[0], c[1], 0.95, 0.12, ry, g, g + 2.15, 1);
        if (ctx.font) { var q = [c[0] + nx * 0.026, c[1] + nz * 0.026], SANS = function (r) { return { res: r, font: 'bold ' + r + 'px "Trebuchet MS", "Segoe UI", Arial, sans-serif' }; };
          ctx.font('Portora Castle', q, ux, uz, nx, nz, g + 1.79, 0.15, hex('#ffffff'), SANS(48));
          ctx.font('STATE CARE MONUMENT', [q[0] + ux * 0.1, q[1] + uz * 0.1], ux, uz, nx, nz, g + 1.455, 0.075, NAVY, SANS(30));
          [-0.41, 0.41].forEach(function (o) { ctx.font(o < 0 ? 'PORTORA CASTLE' : 'VISITING', [c[0] + ux * o + nx * 0.025, c[1] + uz * o + nz * 0.025], ux, uz, nx, nz, g + 1.225, 0.04, WH, SANS(26)); }); }
      })();
      // the timber post-and-rail fence along the field side of the path (photographs, the aerial): three rails on posts every 2 m,
      //  from the lane to near the castle, where the field's own boundary turns away along the bawn
      (function () { var TIM = hex('#6f604c'), pts = [C.path[0], C.path[1], C.path[2]], o = 1.75;
        for (var i = 0; i < pts.length - 1; i++) { var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); dx /= L; dz /= L;
          var t0 = i === 0 ? 1.5 : 0, t1 = i === pts.length - 2 ? L - 3.0 : L, n = Math.max(1, Math.round((t1 - t0) / 2)), st = (t1 - t0) / n, ry = Math.atan2(-dz, dx);
          for (var k = 0; k <= n; k++) { var t = t0 + k * st, x = a[0] + dx * t - dz * o, z = a[1] + dz * t + dx * o, g = ground(x, z);
            B.add(P.box(), M4.trs(x, g + 0.55, z, ry, 0.12, 1.3, 0.12), TIM, MT.wood);
            if (k < n) { var t2 = t + st / 2, x2 = a[0] + dx * t2 - dz * o, z2 = a[1] + dz * t2 + dx * o, g2 = ground(x2, z2);
              [0.35, 0.72, 1.08].forEach(function (h) { B.add(P.box(), M4.trs(x2, g2 + h, z2, ry, st + 0.05, 0.1, 0.04), TIM, MT.wood); });
              cols.add(x2, z2, st / 2, 0.06, ry, g2, g2 + 1.2, 1); } } } })();
    })();

    // ---------- Portora Sluice and Lock (Rivers Agency, 1956; new gates 2014): the control structure across the Erne by the castle ----------
    //  where the aerial photographs (Bing / Maxar, 0.1 m and 0.4 m) put it: a concrete deck on five piers right across the river, the
    //  four sluice gates (steel, vertical-lift) between the piers on the upstream side; at its castle end the lock - its long river wall
    //  running down the castle bank, the chamber between the wall and the bank closed by a pair of mitre gates at each end
    (function () {
      var LW = -26.65, CON = hex('#b8b3a7'), CON2 = hex('#a39e93'), STL = hex('#3b4851'), STL2 = hex('#56656f'), RAIL = hex('#d4d6d2'), TIM = hex('#4a3a2c');
      var A = [82.4, -594.9], Bq = [146.2, -602.3], TD = -24.4;   // (v186: 2.7 m south, and the lock wall's line, re-measured on the 0.5 m aerial - the deck's two edges and the wall's centre line)   // (the deck's ends; its top, a metre above the bank)
      var dx = Bq[0] - A[0], dz = Bq[1] - A[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz, nz = ux, ry = Math.atan2(-dz, dx);
      if (nz < 0) { nx = -nx; nz = -nz; }   // (n: across the deck, towards the upstream side, +z)
      function at(u, v) { return [A[0] + ux * u + nx * v, A[1] + uz * u + nz * v]; }
      function blk(u, v, w, d, y0, y1, col, mat, kind) { var c = at(u, v); B.add(PR.topSides, M4.trs(c[0], (y0 + y1) / 2, c[1], ry, w, y1 - y0, d), col, mat); if (kind) cols.add(c[0], c[1], w / 2, d / 2, ry, y0, y1, kind); }
      // the deck, its parapet rails, and the piers it stands on; the gates between the piers, on the upstream face
      blk(L / 2, 0, L + 1.0, 4.6, TD - 0.55, TD, CON, MT.concrete, 3);
      // (as in the photographs: over the piers a long white housing for the gates' hoists - the gates lift up into it - its faces
      //  marked over each span with a red-and-white board for boats; at the castle end the taller control house)
      var WHT = hex('#eef0ec'), WHT2 = hex('#dfe2de'), RED = hex('#c8322c');
      blk(L / 2, 0.2, L + 0.6, 4.2, TD, TD + 2.6, WHT, MT.render, 1);
      blk(L / 2, 0.2, L + 0.8, 4.4, TD + 2.6, TD + 2.75, WHT2, MT.concrete);   // (its coping)
      [-1, 1].forEach(function (sd) { for (var u = 0.8; u < L - 0.5; u += 3.2) blk(u, 0.2 + sd * 2.11, 0.9, 0.03, TD + 1.5, TD + 2.0, hex('#38444c'), MT.glass); });   // (the hoist room's windows)
      var NPb = 5, PWb = 2.2;
      for (var kb = 0; kb < NPb - 1; kb++) { var ua = PWb / 2 + kb * (L - PWb) / (NPb - 1), ub = PWb / 2 + (kb + 1) * (L - PWb) / (NPb - 1), um = (ua + ub) / 2;
        [-1, 1].forEach(function (sd) { var vv = 0.2 + sd * 2.13;
          blk(um, vv, 6.0, 0.03, TD + 0.25, TD + 1.05, WHT, MT.paint);
          for (var cs = 0; cs < 6; cs++) { var cu = um - 2.5 + cs * 1.0; blk(cu, vv + sd * 0.005, 0.5, 0.03, TD + 0.3, TD + 1.0, RED, MT.paint); } }); }   // (red and white stripes)
      (function () { var c = at(-3.0, 0.2); B.add(PR.topSides, M4.trs(c[0], TD + 2.0, c[1], ry, 5.4, 4.0 + 0.4, 5.6), WHT, MT.render); cols.add(c[0], c[1], 2.7, 2.8, ry, TD - 0.2, TD + 4.2, 1);
        B.add(PR.topSides, M4.trs(c[0], TD + 4.3, c[1], ry, 5.8, 0.2, 6.0), WHT2, MT.concrete);
        [-1, 1].forEach(function (sd) { var w = at(-3.0, 0.2 + sd * 2.81); B.add(PR.topSides, M4.trs(w[0], TD + 2.6, w[1], ry, 3.6, 0.9, 0.03), hex('#38444c'), MT.glass); }); })();
      var NP = 5, PW = 2.2;
      for (var k = 0; k < NP; k++) { var u = PW / 2 + k * (L - PW) / (NP - 1);
        blk(u, 0.6, PW, 7.4, LW - 3.0, TD - 0.55, CON2, MT.concrete, 1);
        blk(u, 4.0, PW * 0.9, 1.2, LW - 3.0, TD - 1.2, CON2, MT.concrete);   // (the cutwater on the upstream nose)
        if (k < NP - 1) { var u1 = PW / 2 + (k + 1) * (L - PW) / (NP - 1), gl = u1 - u - PW, gm = (u + u1) / 2;
          blk(gm, 2.6, gl, 0.35, LW - 1.2, TD - 0.6, STL, MT.metal, 1);   // the gate leaf, closed to the deck
          for (var r = 0; r < 4; r++) blk(gm, 2.38, gl, 0.08, LW - 0.6 + r * 0.6, LW - 0.48 + r * 0.6, STL2, MT.metal);   // (its stiffening ribs)
          blk(gm, 2.55, gl - 0.2, 0.2, TD - 0.6, TD - 0.4, STL2, MT.metal); } }   // (and its head beam under the deck)
      // the lock: the river wall from upstream of the deck down the castle bank, its top a walkway; a pair of mitre gates at each end of
      //  the chamber between the wall and the bank (balance beams on the wall and the bank side)
      var WN = [77.7, -621.1], WS = [84.7, -574.0];
      (function () { var wx = WS[0] - WN[0], wz = WS[1] - WN[1], WLn = Math.hypot(wx, wz), wr = Math.atan2(-wz, wx), m = [(WN[0] + WS[0]) / 2, (WN[1] + WS[1]) / 2];
        B.add(PR.topSides, M4.trs(m[0], (LW - 3 + TD) / 2, m[1], wr, WLn, TD - LW + 3, 1.4), CON, MT.concrete); cols.add(m[0], m[1], WLn / 2, 0.7, wr, LW - 3, TD, 3);
        // (the chamber, 6.3 m wide (v186: the 0.5 m aerial's cross-sections put the castle bank 7-7.5 m from the wall's centre line): its
        //  bank side a wall too, its top the castle bank's - js/world.js keeps the water in it)
        (function () { var ex0 = -wz / WLn, ez0 = wx / WLn; if (ex0 > 0) { ex0 = -ex0; ez0 = -ez0; } var bm2 = [m[0] + ex0 * 7.7, m[1] + ez0 * 7.7], bt = ground(bm2[0] + ex0 * 1.5, bm2[1] + ez0 * 1.5);
          B.add(PR.topSides, M4.trs(bm2[0], (LW - 3 + bt) / 2, bm2[1], wr, WLn, bt - LW + 3, 1.4), CON, MT.concrete); cols.add(bm2[0], bm2[1], WLn / 2, 0.7, wr, LW - 3, bt, 3); })();
        [WN, WS].forEach(function (E, e) {   // the chamber's ends: a pair of steel mitre gates across it (photographs, 2017-21)
          // (flat steel-plate leaves, their tops a little above the water and well below the copings, meeting at a shallow mitre
          //  pointing upstream; red diagonal bracing on their downstream faces; worked by hydraulic rams on the copings - no balance
          //  beams)
          var ex = -wz / WLn, ez = wx / WLn; if (ex > 0) { ex = -ex; ez = -ez; }
          var span = 6.3; E = [E[0] + ex * 0.7, E[1] + ez * 0.7];
          var gr = Math.atan2(-ez, ex), half = span / 2, up = e ? -1 : 1, GT = LW + 0.45, GB = LW - 2.6;
          var PLATE = hex('#4b4a44'), RUST = hex('#6b4a34'), BRACE = hex('#b0392e'), BEAM = hex('#2f3134');
          [0, 1].forEach(function (lf) {
            var c0 = [E[0] + ex * (lf ? span - half / 2 : half / 2), E[1] + ez * (lf ? span - half / 2 : half / 2)];
            var c = [c0[0] + wx / WLn * up * 0.22, c0[1] + wz / WLn * up * 0.22], tw = (lf ? -1 : 1) * 0.16 * up, ra = gr + tw;
            B.add(PR.topSides, M4.trs(c[0], (GB + GT) / 2, c[1], ra, half + 0.08, GT - GB, 0.28), PLATE, MT.metal);
            B.add(PR.topSides, M4.trs(c[0], GT + 0.06, c[1], ra, half + 0.12, 0.12, 0.36), BEAM, MT.metal);   // (its top beam)
            B.add(PR.topSides, M4.trs(c[0], LW - 0.05, c[1], ra, half + 0.08, 0.5, 0.3), RUST, MT.metal);    // (the waterline's rust)
            var dn = [-wx / WLn * up * 0.16, -wz / WLn * up * 0.16];   // (the braces, on the downstream face)
            B.add(PR.topSides, M4.trs(c[0] + dn[0], LW - 0.25, c[1] + dn[1], ra, half * 1.05, 0.14, 0.05, 0, (lf ? 1 : -1) * 0.38), BRACE, MT.paint);
            B.add(PR.topSides, M4.trs(c[0] + dn[0], GT - 0.12, c[1] + dn[1], ra, half, 0.1, 0.05), BRACE, MT.paint);
            cols.add(c[0], c[1], half / 2 + 0.05, 0.2, gr, GB, GT + 0.12, 1);
            // the ram on the coping at the leaf's heel: a grey cylinder in a steel cradle
            var hp = [E[0] + ex * (lf ? span + 0.75 : -0.75), E[1] + ez * (lf ? span + 0.75 : -0.75)], hy = Math.max(TD, ground(hp[0], hp[1]));
            B.add(PR.topSides, M4.trs(hp[0] + wx / WLn * up * 0.9, hy + 0.35, hp[1] + wz / WLn * up * 0.9, Math.atan2(-wz, wx), 1.8, 0.22, 0.22), hex('#8d949a'), MT.metal);
            B.add(PR.topSides, M4.trs(hp[0], hy + 0.2, hp[1], gr, 0.5, 0.4, 0.5), BEAM, MT.metal); });
        });
        // white bollards along both copings, the lock-keeper's hut on the bank by the downstream gates (a white kiosk with its
        //  lifebuoy), the round blue sign on its post at the upstream end
        (function () { var ex = -wz / WLn, ez = wx / WLn; if (ex > 0) { ex = -ex; ez = -ez; }
          [0.0, 6.6].forEach(function (off) { for (var u3 = 3; u3 < WLn - 2; u3 += 9) { var q = [WN[0] + wx / WLn * u3 + ex * off, WN[1] + wz / WLn * u3 + ez * off], qy = Math.max(TD, ground(q[0], q[1]));
            B.add(P.cyl(10, 1, 1, true), M4.trs(q[0], qy + 0.3, q[1], 0, 0.32, 0.6, 0.32), hex('#f4f4f0'), MT.paint); cols.add(q[0], q[1], 0.16, 0.16, 0, qy, qy + 0.6, 7); } });
          var hq = [WS[0] - wx / WLn * 4.0 + ex * 8.8, WS[1] - wz / WLn * 4.0 + ez * 8.8], hy2 = ground(hq[0], hq[1]), hr = Math.atan2(-wz, wx);
          B.add(PR.topSides, M4.trs(hq[0], hy2 + 1.15, hq[1], hr, 1.8, 2.3, 1.6), hex('#f2f2ee'), MT.paint); cols.add(hq[0], hq[1], 0.9, 0.8, hr, hy2, hy2 + 2.3, 1);
          // (photographs: its upper half glazed all round in white frames, under a low hipped grey roof; the lifebuoy on its lock face)
          var kw = [wx / WLn, wz / WLn], KWH = hex('#f2f2ee'), KGL = hex('#3c4a55');
          function kp(dw, de, y, sx, sy, sz, col, mat) { B.add(PR.topSides, M4.trs(hq[0] + kw[0] * dw + ex * de, hy2 + y, hq[1] + kw[1] * dw + ez * de, hr, sx, sy, sz), col, mat); }
          [-1, 1].forEach(function (sd) { kp(sd * 0.905, 0, 1.72, 0.02, 0.62, 1.3, KGL, MT.glass); kp(sd * 0.915, 0, 1.72, 0.02, 0.62, 0.06, KWH, MT.paint);
            kp(0, sd * 0.805, 1.72, 1.5, 0.62, 0.02, KGL, MT.glass); kp(0, sd * 0.815, 1.72, 0.06, 0.62, 0.02, KWH, MT.paint); });
          kp(0, 0, 2.34, 2.1, 0.08, 1.9, KWH, MT.paint);   // (the eaves)
          B.add(P.hip(0.5), M4.trs(hq[0], hy2 + 2.38, hq[1], hr, 2.1, 0.55, 1.9), hex('#6b7075'), MT.slate);
          if (BC.PROPSYS && BC.PROPSYS.has('lifebuoy')) BC.PROPSYS.put('lifebuoy', hq[0] - ex * 0.87 + wx / WLn * 0.4, hy2 + 0.7, hq[1] - ez * 0.87 + wz / WLn * 0.4, Math.atan2(ez, -ex), 1);   // (v424: the real lifebuoy)
          else { B.add(P.cyl(14, 1, 1, true), M4.trs(hq[0] - ex * 0.82 + wx / WLn * 0.4, hy2 + 1.05, hq[1] - ez * 0.82 + wz / WLn * 0.4, hr, 0.5, 0.08, 0.5, Math.PI / 2), hex('#d23b2e'), MT.paint);
          B.add(P.cyl(14, 1, 1, true), M4.trs(hq[0] - ex * 0.83 + wx / WLn * 0.4, hy2 + 1.05, hq[1] - ez * 0.83 + wz / WLn * 0.4, hr, 0.27, 0.08, 0.27, Math.PI / 2), KWH, MT.paint); }
          // the sign on its post at the upstream gates, facing down the chamber: blue, white-rimmed, a white arrow pointing down and to
          //  the left (photographs)
          var sq = [WN[0] + wx / WLn * 1.5 + ex * -0.2, WN[1] + wz / WLn * 1.5 + ez * -0.2], sr = Math.atan2(-wz, wx), lz = [Math.sin(sr), Math.cos(sr)], SY = TD + 2.1;
          B.add(PR.topSides, M4.trs(sq[0], TD + 1.0, sq[1], 0, 0.08, 2.0, 0.08), hex('#8d949a'), MT.metal);
          function sp(dw, dl, y, sx, sy, sz, rx) { B.add(P.box(), M4.trs(sq[0] + kw[0] * dw + lz[0] * dl, y, sq[1] + kw[1] * dw + lz[1] * dl, sr, sx, sy, sz, rx || 0), hex('#ffffff'), MT.paint); }
          B.add(P.cyl(20, 1, 1, true), M4.trs(sq[0] + kw[0] * 0.06, SY, sq[1] + kw[1] * 0.06, sr, 0.9, 0.03, 0.9, 0, Math.PI / 2), hex('#f4f4f0'), MT.paint);
          B.add(P.cyl(20, 1, 1, true), M4.trs(sq[0] + kw[0] * 0.08, SY, sq[1] + kw[1] * 0.08, sr, 0.8, 0.03, 0.8, 0, Math.PI / 2), hex('#1f5fae'), MT.paint);
          sp(0.1, 0.012, SY - 0.012, 0.012, 0.42, 0.085, -Math.PI / 4);   // (the arrow's shaft, up-right to down-left)
          sp(0.1, 0.05, SY - 0.16, 0.012, 0.08, 0.3); sp(0.1, 0.16, SY - 0.05, 0.012, 0.3, 0.08); })();   // (its head: the corner at the tip)
        for (var u2 = 0.6; u2 < WLn; u2 += 2.0) { var q = [WN[0] + wx / WLn * u2, WN[1] + wz / WLn * u2], o = 0.62; var ox = wz / WLn, oz = -wx / WLn; if (ox < 0) { ox = -ox; oz = -oz; }
          B.add(PR.topSides, M4.trs(q[0] + ox * o, TD + 0.5, q[1] + oz * o, wr, 0.05, 1.0, 0.05), RAIL, MT.metal); }
        var ro = 0.62, rx = wz / WLn, rz = -wx / WLn; if (rx < 0) { rx = -rx; rz = -rz; }
        B.add(PR.topSides, M4.trs(m[0] + rx * ro, TD + 1.0, m[1] + rz * ro, wr, WLn, 0.06, 0.06), RAIL, MT.metal); cols.add(m[0] + rx * ro, m[1] + rz * ro, WLn / 2, 0.05, wr, TD, TD + 1.05, 8);
      })();
    })();

    function nrm(p, q, r) { var u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]]; return BC.norm([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]); }
    function tri2(p, q, r, col, mat) { var n = nrm(p, q, r), m = [-n[0], -n[1], -n[2]]; B.add({ p: [p, q, r, p, r, q], n: [n, n, n, m, m, m] }, M4.ident(), col, mat); }
    // a pitched roof over a rectangle (ridge along local z) with its two gable triangles filled
    function pitched(F, a, yb, hw, hl, rise, ROOF, WALL, eave) {
      function V(lx, lz, yy) { var c = F(lx, lz); return [c[0], yy, c[1]]; }
      var h = hw + eave, l = hl + eave * 0.6, yr = yb + rise, A1 = V(-h, -l, yb - eave * rise / hw), A2 = V(-h, l, yb - eave * rise / hw), R1 = V(0, -l, yr), R2 = V(0, l, yr), B1 = V(h, -l, yb - eave * rise / hw), B2 = V(h, l, yb - eave * rise / hw);
      tri2(A1, A2, R2, ROOF, MT.slate); tri2(A1, R2, R1, ROOF, MT.slate); tri2(B1, R1, R2, ROOF, MT.slate); tri2(B1, R2, B2, ROOF, MT.slate);
      [-hl, hl].forEach(function (z) { tri2(V(-hw, z, yb), V(hw, z, yb), V(0, z, yr - 0.08), WALL, MT.render); });
      var c0 = F(0, 0); cols.add(c0[0], c0[1], hw, hl, a, yb, yr, 4);
    }

    // ---------- the boat club steps (v196): the long concrete flight up the wooded bank from the boat club's yard to the drive between
    //  Portora House and the car park - OpenStreetMap way 255709095 (highway=steps, surface=concrete), its five points turned into the
    //  game's frame; the owner's word that it comes out just off the car park, between the two. A tread every 0.35 m, each set on the
    //  highest ground under it and never lower than the one below, so the flight climbs the bank and turns into a level walk where
    //  the ground does; a landing every 14 steps; a steel handrail on posts down its north side ----------
    function flight(LINE, WID) {
      // (v215: the flight ends at the footway at the top of the bank; OSM's way runs on along the drive to Portora House, and laid as
      //  steps with a handrail it fenced the road off between the house and the car park)
      var TR = 0.35, CON = hex('#a9a59c'), NOSE = hex('#8f8b83'), RAIL = hex('#3a4046');
      var pts = [], acc = 0;
      for (var i = 0; i < LINE.length - 1; i++) { var a = LINE[i], b = LINE[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / TR));
        for (var k = 0; k < n; k++) { var u = (k + 0.5) / n; pts.push({ x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, dx: (b[0] - a[0]) / L, dz: (b[1] - a[1]) / L, len: L / n }); } }
      var top = -1e9, run = 0;
      pts.forEach(function (q) { var sx = -q.dz, sz = q.dx, g = -1e9;   // (the highest ground under the tread: middle, both edges, both ends)
        [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].forEach(function (o) { g = Math.max(g, ground(q.x + sx * o[0] * WID * 0.5 + q.dx * o[1] * q.len * 0.5, q.z + sz * o[0] * WID * 0.5 + q.dz * o[1] * q.len * 0.5)); });
        var want = g + 0.04; if (want > top + 0.21) want = top + 0.21 > -1e8 ? top + 0.21 : want;   // (no riser over 21 cm: a steep patch gets more treads' worth of climb)
        if (want > top + 0.02) { q.top = want; run++; } else q.top = top;
        if (run >= 14 && q.top > top + 0.02) { run = 0; q.land = 1; }   // (a landing after every fourteen steps)
        top = q.top; q.g = g; });
      // (where the 21 cm cap left treads below the ground, lift them back up to it - the flight steepens there)
      for (var j = pts.length - 2; j >= 0; j--) { if (pts[j].top < pts[j].g + 0.02 && pts[j + 1].top - pts[j].g > 0) pts[j].top = Math.min(pts[j + 1].top, pts[j].g + 0.04); }
      var Fid = function (x, z) { return [x, z]; };
      pts.forEach(function (q, k) { var a = Math.atan2(-q.dz, q.dx), len = q.len * (q.land ? 1.0 : 1.0) + 0.02, gl = Math.min(q.g, q.top) - 0.6;
        box(Fid, a, q.x, q.z, len, WID, gl, q.top, CON, MT.concrete, 5);
        if (k > 0 && pts[k - 1].top < q.top - 0.02) box(Fid, a, q.x - q.dx * (q.len * 0.5 - 0.03), q.z - q.dz * (q.len * 0.5 - 0.03), 0.06, WID, q.top - 0.03, q.top + 0.005, NOSE, MT.concrete);   // (the nosing)
      });
      // the handrail: posts every 2 m along the north side, a rail at 0.9 m above the treads
      var sAcc = 0, prev = null;
      pts.forEach(function (q, k) { sAcc += q.len; var sx = -q.dz, sz = q.dx, px = q.x + sx * (WID * 0.5 + 0.05), pz = q.z + sz * (WID * 0.5 + 0.05), ry = q.top + 0.9;
        if (sAcc >= 2 || k === 0 || k === pts.length - 1) { sAcc = 0; B.add(BC.P.box(), M4.trs(px, q.top + 0.45, pz, 0, 0.05, 0.92, 0.05), RAIL, MT.metal); }
        if (prev) { var mx = (prev[0] + px) / 2, mz = (prev[1] + pz) / 2, my = (prev[2] + ry) / 2, dl = Math.hypot(px - prev[0], pz - prev[1]), pit = Math.atan2(ry - prev[2], dl), ya = Math.atan2(-(pz - prev[1]), px - prev[0]);
          B.add(BC.P.box(), M4.trs(mx, my, mz, ya, Math.hypot(dl, ry - prev[2]) + 0.01, 0.045, 0.045, 0, pit), RAIL, MT.metal);
          cols.add(mx, mz, dl / 2 + 0.01, 0.05, ya, Math.min(ry, prev[2]) - 0.9, Math.max(ry, prev[2]) + 0.05, 8); }
        prev = [px, pz, ry]; });
    }
    // (v269: on up the last of the bank to the footway itself - it had stopped 2.6 m short of it, the path above out of reach)
    var BLINE = [[128.08, 31.9], [97.48, 10.6], [58.91, 2.06], [53.0, 0.75]]; flight(BLINE, 1.5);
    BC.BOAT_STEPS = { line: BLINE, width: 1.5 };   // (for the trees: none on the flight - js/trees.js)
    // (v269) steps up the grass bank south of the school, from the lower field to the level ground by the courts
    flight([[-23.4, -163.2], [-16.4, -163.2]], 2.0);
    // (v270) and from each end of it a paved path on to the nearest hard surface the landscape plan lays - no stepping off onto the
    //  grass - and a bed of shrubs down each side of the flight
    (function () { var CA = BC.clsAt; if (!CA) return; var PAVE = hex('#bdb2a0'), Fi = function (x, z) { return [x, z]; };
      var hard = function (x, z) { var c = CA(x, z); return c === 6 || c === 10 || c === 3 || c === 4 || c === 5 || c === 9; };
      [[[-16.4, -163.2], [1, 0]], [[-23.4, -163.2], [-1, 0]]].forEach(function (e) { var p0 = e[0], d = e[1], L = 0;
        for (var s = 0.25; s < 32; s += 0.25) { var hx = p0[0] + d[0] * s, hz = p0[1] + d[1] * s; if (hard(hx, hz) && hard(hx + d[0] * 0.5, hz + d[1] * 0.5)) { L = s; break; } }
        if (!L) return;
        for (var s2 = 0; s2 < L + 0.4; s2 += 0.5) { var x = p0[0] + d[0] * (s2 + 0.25), z = p0[1] + d[1] * (s2 + 0.25), g = Math.max(ground(x, z), ground(x, z + 1.0), ground(x, z - 1.0));
          box(Fi, 0, x, z, 0.52, 2.2, g - 0.35, g + 0.04, PAVE, MT.paving, 3); B.add(P.box(), M4.trs(x, g + 0.03, z + 1.16, 0, 0.52, 0.1, 0.1), hex('#8f8a80'), MT.concrete); B.add(P.box(), M4.trs(x, g + 0.03, z - 1.16, 0, 0.52, 0.1, 0.1), hex('#8f8a80'), MT.concrete); } });
      var SH = ['#3f7a3a', '#4c8a43', '#356b31', '#5a8f3f'];
      for (var sx = -23.0, k = 0; sx <= -16.8; sx += 1.1, k++) [-1, 1].forEach(function (sd) { var z = -163.2 + sd * (1.0 + 0.75 + (k % 2) * 0.25), g = ground(sx, z), r = 0.45 + ((k * 7 + (sd > 0 ? 3 : 0)) % 5) * 0.06;
        B.add(P.sphere ? P.sphere(8) : P.box(), M4.trs(sx, g + r * 0.75, z, k * 0.7, r * 1.3, r * 1.1, r * 1.2), hex(SH[(k + (sd > 0 ? 1 : 0)) % 4]), MT.leaf || MT.paint); cols.add(sx, z, r * 0.9, r * 0.9, 0, g, g + r * 1.4, 7); }); })();

    // ---------- the boat compound (v202): where the old swimming pool stood, inside Portora Gates - the Old Swimming Pool car park runs
    //  on into a steel-fenced compound where the club keeps its boats (OpenStreetMap: parking way 255709086 'Old Swimming Pool car park',
    //  fence way 255709091, fence_type=metal; the aerial for what is in it). Galvanised palisade 2.1 m high on posts, the double gates
    //  standing open where the car park comes in, the ground paved; racks of upturned rowing shells along the fence, a boat trailer
    //  loaded with three more, single sculls on trestles, a coach's launch on its trailer ----------
    (function () {
      var POLY = [[40.48, 175.85], [88.83, 148.43], [79.52, 131.68], [77.96, 128.63], [45.88, 145.96], [44.28, 143.29], [28.78, 152.98], [32.76, 161.34]], GATE = 7;   // (edge 7: back to the first point - the car park side)
      var GALV = hex('#8d959c'), GALVD = hex('#6c747b'), PAVE = hex('#7d7b76'), HULL = hex('#f1f0ea'), HULL2 = hex('#e8d27a'), KEEL = hex('#2f3336'), RACK = hex('#5b6268'), TYRE = hex('#16181a');
      var Fid = function (x, z) { return [x, z]; };
      function inside(x, z) { var c = false; for (var i = 0, j = POLY.length - 1; i < POLY.length; j = i++) { var a = POLY[i], b = POLY[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
      // the paving: 2 m slabs, each at the highest ground under it
      var U = [0.8698, -0.4933], V = [-0.4933, -0.8698], O = POLY[0], ang0 = Math.atan2(-U[1], U[0]);
      for (var gu = -2; gu < 60; gu += 2) for (var gv = -6; gv < 30; gv += 2) { var cx = O[0] + U[0] * (gu + 1) + V[0] * (gv + 1), cz = O[1] + U[1] * (gu + 1) + V[1] * (gv + 1);
        if (!inside(cx, cz)) continue; var gm = -1e9; [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]].forEach(function (o) { gm = Math.max(gm, ground(cx + U[0] * o[0] + V[0] * o[1], cz + U[1] * o[0] + V[1] * o[1])); });
        box(Fid, ang0, cx, cz, 2.02, 2.02, gm - 0.5, gm + 0.13, PAVE, MT.concrete); }   // (over the tarmac and its lines)
      function at(u, v) { var x = O[0] + U[0] * u + V[0] * v, z = O[1] + U[1] * u + V[1] * v; return [x, z, ground(x, z) + 0.13]; }
      // the fence: posts every 2.5 m, top and bottom rails, pales every 0.2 m with split tops; the gates open on the car park side
      for (var e = 0; e < POLY.length; e++) { if (e === 3) continue;   /* (the north-west side is the strip of building's own wall) */ var a = POLY[e], b = POLY[(e + 1) % POLY.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, ya = Math.atan2(-dz, dx);
        var gate = e === GATE, g0 = gate ? L * 0.5 - 3.0 : 1e9, g1 = gate ? L * 0.5 + 3.0 : -1e9;
        var np = Math.max(1, Math.round(L / 2.5));
        for (var k = 0; k <= np; k++) { var u = k / np * L; if (u > g0 + 0.1 && u < g1 - 0.1) continue; var px = a[0] + dx * u, pz = a[1] + dz * u, gy = ground(px, pz); box(Fid, ya, px, pz, 0.08, 0.08, gy - 0.4, gy + 2.25, GALVD, MT.metal); }
        [0.25, 1.85].forEach(function (h) { for (var u0 = 0; u0 < L; u0 += 2.5) { var u1 = Math.min(L, u0 + 2.5), um = (u0 + u1) / 2; if (um > g0 && um < g1) continue; var mx = a[0] + dx * um, mz = a[1] + dz * um, gy = (ground(a[0] + dx * u0, a[1] + dz * u0) + ground(a[0] + dx * u1, a[1] + dz * u1)) / 2;
          box(Fid, ya, mx, mz, u1 - u0, 0.05, gy + h, gy + h + 0.06, GALV, MT.metal); } });
        for (var u2 = 0.1; u2 < L; u2 += 0.2) { if (u2 > g0 && u2 < g1) continue; var qx = a[0] + dx * u2, qz = a[1] + dz * u2, qy = ground(qx, qz); B.add(P.box(), M4.trs(qx, qy + 1.06, qz + 0, ya, 0.07, 2.12, 0.025), GALV, MT.metal); }
        for (var u3 = 0; u3 < L; u3 += 0.5) { var u4 = Math.min(L, u3 + 0.5), cm = (u3 + u4) / 2; if (cm > g0 && cm < g1) continue; var ccx = a[0] + dx * cm, ccz = a[1] + dz * cm, cg = ground(ccx, ccz); cols.add(ccx, ccz, (u4 - u3) / 2 + 0.02, 0.06, ya, cg - 0.4, cg + 2.2, 8); }
        if (gate) [[g0, 1], [g1, -1]].forEach(function (gg) {   // (the gateposts, and each leaf swung open back along the inside of the fence)
          var hx = a[0] + dx * gg[0], hz = a[1] + dz * gg[0], hy = ground(hx, hz); box(Fid, ya, hx, hz, 0.14, 0.14, hy - 0.5, hy + 2.35, GALVD, MT.metal);
          var nx = -dz * -1, nz = dx * -1;   // (into the compound)
          var ix = V[0], iz = V[1], lx = hx + ix * 1.5 - dx * gg[1] * 0.12, lz = hz + iz * 1.5 - dz * gg[1] * 0.12, la = Math.atan2(-iz, ix);
          box(Fid, la, lx, lz, 3.0, 0.05, hy + 0.15, hy + 0.2, GALV, MT.metal); box(Fid, la, lx, lz, 3.0, 0.05, hy + 1.95, hy + 2.0, GALV, MT.metal);
          for (var pl = 0; pl < 15; pl++) { var f = (pl + 0.5) / 15 * 3.0 - 1.5; B.add(P.box(), M4.trs(lx + ix * f, hy + 1.08, lz + iz * f, la, 0.07, 2.05, 0.025), GALV, MT.metal); }
          cols.add(lx, lz, 1.5, 0.08, la, hy, hy + 2.1, 8); });
      }
      // a rowing shell: a long, slim hull, upturned (keel up) as they are stored, its riggers off
      function shell(u, v, y, len, beam, col, up) { var c = at(u, v), x = c[0], z = c[1], yy = (y == null ? c[2] + 0.9 : y);
        (BC.SHELLS = BC.SHELLS || []).push([x, yy, z, 'yard']);
        var MDs = BC.MODELS; if (MDs && MDs.rowShell) { MDs.place(B, hex, MT, MDs.rowShell(len, beam, 0.3, !!up), x, up ? yy - 0.16 : yy + 0.16, z, ang0, { hull: col }); return; }   // (v427: a real hull's lines)
        B.add(P.sphere(12), M4.trs(x, yy, z, ang0 + Math.PI / 2, beam, 0.32, len), col, MT.paint);
        B.add(P.box(), M4.trs(x, yy + (up ? 0.15 : -0.15), z, ang0 + Math.PI / 2, 0.03, 0.03, len * 0.94), KEEL, MT.metal); }
      // the racks along the far fence: steel uprights with three tiers of arms, a shell on each
      for (var r = 0; r < 6; r++) { var ru = 9 + r * 6.0, rv = 1.6; [0, 1].forEach(function (end) { var c2 = at(ru + end * 5.0, rv); box(Fid, ang0, c2[0], c2[1], 0.1, 0.1, c2[2] - 0.3, c2[2] + 2.3, RACK, MT.metal, 4);
          [0.7, 1.4, 2.1].forEach(function (ty) { B.add(P.box(), M4.trs(c2[0] + V[0] * 0.45, c2[2] + ty, c2[1] + V[1] * 0.45, Math.atan2(-V[1], V[0]), 0.9, 0.05, 0.05), RACK, MT.metal); }); });
        [0.78, 1.48, 2.18].forEach(function (ty, ti) { var c3 = at(ru + 2.5, rv + 0.45); if ((r + ti) % 4 !== 3) shell(ru + 2.5, rv + 0.45, c3[2] + ty + 0.1, 7.6 + ((r + ti) % 3) * 1.6, 0.42, (r * 3 + ti) % 5 ? HULL : HULL2, true); }); }
      // a boat trailer: a long A-frame on two wheels, loaded with three shells
      (function () { var u0 = 26, v0 = 11, c0 = at(u0, v0), L2 = 12;
        box(Fid, ang0, c0[0], c0[1], L2, 0.12, c0[2] + 0.45, c0[2] + 0.55, RACK, MT.metal, 4);
        [-1, 1].forEach(function (sd) { var cw = at(u0, v0 + sd * 0.7); B.add(P.cyl(14), M4.trs(cw[0], cw[2] + 0.3, cw[1], ang0, 0.6, 0.2, 0.6, 0, Math.PI / 2), TYRE, MT.paint); });
        [-4.5, -1.5, 1.5, 4.5].forEach(function (f) { var cb = at(u0 + f, v0); B.add(P.box(), M4.trs(cb[0], c0[2] + 0.62, cb[1], Math.atan2(-V[1], V[0]), 1.6, 0.06, 0.06), RACK, MT.metal);
          B.add(P.box(), M4.trs(cb[0], c0[2] + 1.3, cb[1], 0, 0.06, 1.4, 0.06), RACK, MT.metal); B.add(P.box(), M4.trs(cb[0], c0[2] + 2.0, cb[1], Math.atan2(-V[1], V[0]), 1.6, 0.06, 0.06), RACK, MT.metal); });
        shell(u0, v0 - 0.4, c0[2] + 0.85, 11.5, 0.5, HULL, true); shell(u0, v0 + 0.4, c0[2] + 0.85, 11.5, 0.5, HULL, true); shell(u0, v0, c0[2] + 2.2, 8.2, 0.44, HULL2, true);
        var cg = at(u0 - L2 / 2 - 0.6, v0); B.add(P.box(), M4.trs(cg[0], c0[2] + 0.5, cg[1], ang0, 1.4, 0.08, 0.08), RACK, MT.metal); })();
      // single sculls on trestles near the gate, and the coach's launch on its trailer
      [[12, 13], [16.5, 14.5]].forEach(function (q, qi) { var ct = at(q[0], q[1]); [-2, 2].forEach(function (f) { var c4 = at(q[0] + f, q[1]); B.add(P.box(), M4.trs(c4[0], c4[2] + 0.4, c4[1], Math.atan2(-V[1], V[0]), 0.7, 0.8, 0.05), RACK, MT.metal); });
        shell(q[0], q[1], ct[2] + 0.92, 7.2, 0.32, qi ? HULL2 : HULL, true); });
      (function () { var c5 = at(44, 13); B.add(P.sphere(12), M4.trs(c5[0], c5[2] + 0.95, c5[1], ang0 + Math.PI / 2, 1.7, 0.7, 4.6), hex('#d9dde0'), MT.paint);
        B.add(P.box(), M4.trs(c5[0], c5[2] + 1.25, c5[1], ang0, 4.2, 0.08, 1.7), hex('#bfc5ca'), MT.paint);
        var cm = at(46.2, 13); B.add(P.box(), M4.trs(cm[0], c5[2] + 1.35, cm[1], ang0, 0.4, 0.55, 0.35), hex('#1d1f22'), MT.paint);   // (the outboard)
        [-1, 1].forEach(function (sd) { var cw = at(44, 13 + sd * 0.9); B.add(P.cyl(14), M4.trs(cw[0], cw[2] + 0.28, cw[1], ang0, 0.56, 0.18, 0.56, 0, Math.PI / 2), TYRE, MT.paint); });
        cols.add(c5[0], c5[1], 2.4, 0.95, ang0, c5[2], c5[2] + 1.4, 7); })();
      // the strip of building that is left of the old swimming pool (the owner's word: 'the dark green part near the compound'): a long,
      //  narrow single-storey block along the compound's north-west side, its flat roof dark green with moss; painted walls, a run of
      //  boat-store roller doors and a pedestrian door onto the compound, high windows on the field side
      var SA = [45.88, 145.96], SB = [77.96, 128.63], SL = Math.hypot(SB[0] - SA[0], SB[1] - SA[1]), sd = [(SB[0] - SA[0]) / SL, (SB[1] - SA[1]) / SL], so = [-sd[1], sd[0]];   // (so: out, away from the compound)
      if (so[0] * 14 + so[1] * 4 > 0) so = [-so[0], -so[1]];
      var T0 = -2.0, T1 = SL - 0.6, W0 = 0.25, W1 = 4.45, SH = 3.1, sang = Math.atan2(-sd[1], sd[0]);
      function sp(t, w) { return [SA[0] + sd[0] * t + so[0] * w, SA[1] + sd[1] * t + so[1] * w]; }
      var gmin = 1e9, gmax = -1e9; for (var st = T0; st <= T1; st += 2) [W0, W1].forEach(function (w) { var q = sp(st, w), g2 = ground(q[0], q[1]); gmin = Math.min(gmin, g2); gmax = Math.max(gmax, g2); });
      var FLR = gmax + 0.12, WALL = hex('#4f5d4f'), WALLD = hex('#3f4a3f'), ROOF = hex('#2f4a2c'), MOSS = hex('#3d5a33'), DOOR = hex('#8b9399'), SILL = hex('#9a9890');
      var mc = sp((T0 + T1) / 2, (W0 + W1) / 2), LEN = T1 - T0, WID = W1 - W0;
      box(Fid, sang, mc[0], mc[1], LEN + 0.1, WID + 0.1, gmin - 0.6, FLR, hex('#8e8b82'), MT.concrete);   // (the plinth, down to the ground)
      [[W0, 0], [W1, 0]].forEach(function (wq) { var c6 = sp((T0 + T1) / 2, wq[0]); box(Fid, sang, c6[0], c6[1], LEN, 0.25, FLR, FLR + SH, WALL, MT.render, 1); });
      [T0, T1].forEach(function (te) { var c7 = sp(te, (W0 + W1) / 2); box(Fid, sang, c7[0], c7[1], 0.25, WID, FLR, FLR + SH, WALL, MT.render, 1); });
      box(Fid, sang, mc[0], mc[1], LEN + 0.5, WID + 0.5, FLR + SH, FLR + SH + 0.22, ROOF, MT.slate);   // (the flat roof, overhanging)
      box(Fid, sang, mc[0], mc[1], LEN + 0.56, WID + 0.56, FLR + SH + 0.14, FLR + SH + 0.2, WALLD, MT.metal);   // (its fascia)
      for (var mp = 0; mp < 14; mp++) { var mt = T0 + 1 + rnd(mp + 3) * (LEN - 2), mw = W0 + 0.4 + rnd(mp + 17) * (WID - 0.8), mq = sp(mt, mw); B.add(P.box(), M4.trs(mq[0], FLR + SH + 0.235, mq[1], sang + rnd(mp) * 0.5, 1.2 + rnd(mp + 5) * 2.2, 0.03, 0.8 + rnd(mp + 9) * 1.4), MOSS, MT.sand); }   // (moss patches)
      for (var dr = 0; dr < 5; dr++) { var dt = T0 + 3.5 + dr * 6.6, dq = sp(dt, W0 - 0.16); box(Fid, sang, dq[0], dq[1], 3.2, 0.06, FLR, FLR + 2.6, DOOR, MT.metal);   // (roller doors onto the compound)
        for (var sl2 = 0; sl2 < 10; sl2++) B.add(P.box(), M4.trs(dq[0] - so[0] * 0.02, FLR + 0.15 + sl2 * 0.25, dq[1] - so[1] * 0.02, sang, 3.18, 0.02, 0.02), hex('#737b81'), MT.metal);
        var hq = sp(dt, W0 - 0.3); box(Fid, sang, hq[0], hq[1], 3.4, 0.2, FLR + 2.6, FLR + 2.9, WALLD, MT.metal); }
      var pd = sp(T1 - 1.4, W0 - 0.16); box(Fid, sang, pd[0], pd[1], 0.95, 0.06, FLR, FLR + 2.05, hex('#2b3a2b'), MT.paint);   // (a pedestrian door)
      for (var hw = 0; hw < 8; hw++) { var wt = T0 + 2.5 + hw * 4.3, wq2 = sp(wt, W1 + 0.16); box(Fid, sang, wq2[0], wq2[1], 1.6, 0.06, FLR + 2.0, FLR + 2.7, hex('#1c2429'), MT.glass); var sq = sp(wt, W1 + 0.2); box(Fid, sang, sq[0], sq[1], 1.7, 0.12, FLR + 1.94, FLR + 2.0, SILL, MT.concrete); }   // (high windows on the field side)
      var STRIP = [sp(T0 - 0.6, W0 - 0.4), sp(T1 + 0.6, W0 - 0.4), sp(T1 + 0.6, W1 + 1.2), sp(T0 - 0.6, W1 + 1.2)];
      function inStrip(x, z) { var c = false; for (var i = 0, j = 3; i < 4; j = i++) { var a = STRIP[i], b = STRIP[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
      BC.BOAT_COMPOUND = { poly: POLY, inside: function (x, z) { return inside(x, z) || inStrip(x, z); } };   // (no trees or grass in it or the strip - js/world.js)
    })();

    // (v422) the shared pieces of the boat club's and the rugby clubhouse's architecture: olive profiled sheet, a gable roof of it,
    //  the gables' triangles, a bar between two points
    var OLV = hex('#414b36'), OLVD = hex('#353c2d'), RFC = hex('#5d6459'), CLAD = MT.cladding !== undefined ? MT.cladding : MT.metal;
    function V3(F, lx, lz, yy) { var c = F(lx, lz); return [c[0], yy, c[1]]; }
    function beam(p, q, th, col, mat) { var dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], h = Math.hypot(dx, dz);   // a bar from one point to another
      B.add(P.box(), M4.trs((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, Math.atan2(-dz, dx), Math.hypot(h, dy), th, th, 0, Math.atan2(dy, h)), col, mat); }
    // a gable roof of profiled sheet: its ridge along local z (ax 'z', the span across x) or along local x; eaves ev beyond the walls
    function gableRoof(F, a, ax, yb, hx, hz, rise, ev, col) {
      var V = function (u, v, yy) { return ax === 'z' ? V3(F, u, v, yy) : V3(F, v, u, yy); }, hs = ax === 'z' ? hx : hz, hr = ax === 'z' ? hz : hx;
      var h = hs + ev, l = hr + ev * 0.6, ye = yb - ev * rise / hs, yr = yb + rise;
      var A1 = V(-h, -l, ye), A2 = V(-h, l, ye), R1 = V(0, -l, yr), R2 = V(0, l, yr), B1 = V(h, -l, ye), B2 = V(h, l, ye);
      tri2(A1, A2, R2, col, CLAD); tri2(A1, R2, R1, col, CLAD); tri2(B1, R1, R2, col, CLAD); tri2(B1, R2, B2, col, CLAD);
      var c0 = F(0, 0); cols.add(c0[0], c0[1], hx, hz, a, yb, yr, 4);
      return { h: h, l: l, ye: ye, yr: yr };
    }
    // a gable's triangle above the wall plate, between two points across it (u from u0 to u1 of a half-span hs), at the gable's line
    function gableTri(F, ax, at, u0, u1, hs, yb, rise, col, mat) {
      var V = function (u, yy) { return ax === 'z' ? V3(F, u, at, yy) : V3(F, at, u, yy); }, Y = function (u) { return yb + rise * (1 - Math.abs(u) / hs); };
      if (u0 < 0 && u1 > 0) { gableTri(F, ax, at, u0, 0, hs, yb, rise, col, mat); gableTri(F, ax, at, 0, u1, hs, yb, rise, col, mat); return; }
      tri2(V(u0, yb), V(u1, yb), V(u1, Y(u1)), col, mat); tri2(V(u0, yb), V(u1, Y(u1)), V(u0, Y(u0)), col, mat);
    }

    // ---------- Portora Boat Club (Enniskillen Royal Boat Club since 2016): the boathouse on the bank below the school ----------
    //  from photographs of it from the river: the big boat shed - dark green profiled steel cladding over a pale block plinth, a
    //  shallow pitched roof with its ridge along the river, ENNISKILLEN ROYAL BOAT CLUB in gold letters along its river side with a
    //  row of oars mounted over them, a roller door in its downstream gable; beyond it the clubhouse - the changing facility - and the
    //  launch house, both as their 2012 planning drawings have them (v420, below)
    (function () {
      var GRN = hex('#2f463a'), RIB = hex('#273c31'), PL = hex('#c2b9a4'), ROOF = hex('#4a4e53'), PALE = hex('#d9cdaa'), PALE2 = hex('#cbbd97'), GOLD = hex('#dcb85e', 0.15),
        DOOR = hex('#5b6368'), LW = -26.65, y0 = ground(146.0, 58.0);
      // inside the boat shed (v222): steel cantilever racks down both long walls, five tiers of upturned shells - eights the length of
      //  the shed, fours, pairs and singles - in the club's white, yellow, blue and maroon; a free-standing rack down the middle with
      //  sculls on both faces; oars stood blade-up in racks along the far gable, more hung on the walls; a single on trestles by the
      //  open end. The aisles between are clear to walk.
      function solid(F, a, lx, lz, w, d, y0, y1, kind) { var c = F(lx, lz); cols.add(c[0], c[1], w / 2, d / 2, a, y0, y1, kind); }   // (a collider alone)
      function boatRacks(F, a, S, y, hw, hl) {
        var STL = hex('#5a5f66'), HULL = [hex('#f0efe9'), hex('#e3c542'), hex('#2d5f9a'), hex('#7a1f2b'), hex('#f0efe9')], SEAT = hex('#2b2b2b');
        function shell(lx, lz, len, by, col, wd) {   // an upturned hull: a full-width middle, narrowing to the bow and stern
          wd = wd || 0.5; var MDs = BC.MODELS; if (MDs && MDs.rowShell) { var sc = F(lx, lz); (BC.SHELLS = BC.SHELLS || []).push([sc[0], by, sc[1], 'shed']); MDs.place(B, hex, MT, MDs.rowShell(len, wd, 0.27, true), sc[0], by, sc[1], a - Math.PI / 2, { hull: col }); return; }   // (v427: a real hull's lines)
          box(F, a, lx, lz, wd, len * 0.5, by, by + 0.26, col, MT.paint);
          [-1, 1].forEach(function (e) { box(F, a, lx, lz + e * len * 0.34, wd * 0.62, len * 0.18, by + 0.03, by + 0.23, col, MT.paint); box(F, a, lx, lz + e * len * 0.46, wd * 0.28, len * 0.08, by + 0.06, by + 0.18, col, MT.paint); });
          box(F, a, lx, lz, 0.04, len * 0.96, by + 0.26, by + 0.29, SEAT, MT.metal); }   // (the keel strip)
        var TI = [0.55, 1.15, 1.75, 2.35, 2.95], RX = hw - 0.95;
        [-1, 1].forEach(function (sd) {
          for (var p = -hl + 0.9; p <= hl - 0.8; p += 3.0) {   // the uprights, against the wall, arms reaching in under each tier
            box(F, a, sd * (hw - 0.3), p, 0.1, 0.1, y + 0.1, y + 3.3, STL, MT.metal);
            TI.forEach(function (t) { box(F, a, sd * (hw - 0.85), p, 1.1, 0.07, y + t - 0.05, y + t, STL, MT.metal); }); }
          solid(F, a, sd * (hw - 0.85), 0, 1.4, S.l - 1.0, y + 0.1, y + 3.3, 7);   // (the racks, as one obstacle: furniture)
          TI.forEach(function (t, i) { var k = (i + (sd > 0 ? 0 : 2)) % 5, L = [17.4, 12.6, 17.4, 9.6, 12.6][k];
            if (L < S.l - 2) { shell(sd * RX, -hl + 1.0 + L / 2, L, y + t, HULL[k]); shell(sd * RX, hl - 1.0 - 7.6 / 2 + 0.2, 7.2, y + t, HULL[(k + 2) % 5], 0.36); }
            else shell(sd * RX, 0, L, y + t, HULL[k]); });
        });
        // the middle rack: an A-frame spine down the shed's far half, three tiers a side of singles and doubles
        for (var q = 0; q < 3; q++) { var qz = 1.0 + q * 3.2; box(F, a, 0, qz, 0.1, 0.1, y + 0.1, y + 2.3, STL, MT.metal);
          [0.75, 1.35, 1.95].forEach(function (t) { box(F, a, 0, qz, 1.7, 0.06, y + t - 0.05, y + t, STL, MT.metal); }); }
        solid(F, a, 0, 4.2, 1.9, 7.6, y + 0.1, y + 2.3, 7);
        [0.75, 1.35, 1.95].forEach(function (t, i) { [-1, 1].forEach(function (sd) { shell(sd * 0.55, 4.2, 7.8 - (i === 1 ? 0 : 0.6), y + t, HULL[(i * 2 + (sd > 0 ? 1 : 3)) % 5], 0.34); }); });
        // oars along the far gable, stood blade-up in a rack: shafts white, blades in the club's colours
        var BLD = [hex('#151515'), hex('#f2c230'), hex('#c8202f'), hex('#7a1f2b')];
        box(F, a, 0, hl - 0.45, S.w - 2.6, 0.08, y + 1.3, y + 1.36, STL, MT.metal);
        for (var o = 0; o < 30; o++) { var ox = -hw + 1.6 + o * ((S.w - 3.2) / 29), oc = F(ox, hl - 0.32 - (o % 2) * 0.12);
          B.add(BC.P.box(), M4.trs(oc[0], y + 1.95, oc[1], a, 0.04, 3.7, 0.04), hex('#e8e2d0'), MT.wood);
          B.add(BC.P.box(), M4.trs(oc[0], y + 3.6, oc[1], a, 0.2, 0.5, 0.03), BLD[o % 4], MT.paint); }
        solid(F, a, 0, hl - 0.4, S.w - 2.4, 0.5, y + 0.1, y + 3.0, 7);
        // a single scull on two trestles near the open end, riggers off, for work on it
        [-1.9, 1.9].forEach(function (tz) { box(F, a, -2.2, -hl + 4.0 + tz, 0.7, 0.06, y + 0.82, y + 0.86, hex('#6b4b2e'), MT.wood);
          [-0.3, 0.3].forEach(function (tx) { box(F, a, -2.2 + tx, -hl + 4.0 + tz, 0.05, 0.05, y + 0.1, y + 0.84, hex('#6b4b2e'), MT.wood); }); });
        shell(-2.2, -hl + 4.0, 8.0, y + 0.86, HULL[2], 0.32); solid(F, a, -2.2, -hl + 4.0, 0.8, 8.2, y + 0.1, y + 1.2, 7);
      }
      // ---- (v420) the club's changing facility and its launch house, rebuilt to their planning drawings: application L/2012/0063/F
      //  (Portora Royal School, 'Proposed New Rowing Facilities', granted 27 March 2012 - demolition of the two old boathouses, a new
      //  changing facility and a new launch house), drawing PL03 of January 2012: the floor plan, a section and the eight elevations.
      //  Walls of pale grey sand-cement render on a blue-black engineering-brick plinth, wall cladding and roofs of sinusoidal profiled
      //  sheet in olive green, powder-coated aluminium double-glazed windows and doors. Each building keeps its river face where the
      //  aerial photographs have it; the drawing gives the rest (the aerial's land sides, under the trees, had them 2-3 m too deep) ----
      // the clubhouse's name (the club's own photographs, 2020-26): NORTHRIDGE / BOATHOUSE in big raised gold serif letters, TOWARDS A
      //  SHARED FUTURE in small ones under them, on the olive cladding of the Enniskillen gable over the porch - from just past the ridge
      //  across most of the clad half; and NORTHRIDGE BOATHOUSE again in one line along the fascia over the river face
      function northridge(F, a, D, L, y, SOF) {
        if (!ctx.font) return; var INK = hex('#121212');
        var gu = [Math.cos(a), -Math.sin(a)], gn = [Math.sin(a), Math.cos(a)], pg = F(1.9, L / 2 + 0.035);   // (the gable: read to the river)
        box(F, a, 1.9, L / 2 + 0.03, 3.1, 0.02, y + 2.61, y + 2.83, hex('#d0d3cf'), MT.paint);   // (the motto's pale plaque)
        [['NORTHRIDGE', 3.3, 0.34], ['BOATHOUSE', 2.9, 0.34], ['TOWARDS A SHARED FUTURE', 2.665, 0.12]].forEach(function (ln) {
          ctx.font(ln[0], pg, gu[0], gu[1], gn[0], gn[1], y + ln[1], ln[2], GOLD, { edge: true, edgeCol: INK, res: ln[2] > 0.2 ? 48 : 34 }); });
        var fu = [-Math.sin(a), -Math.cos(a)], fn = [Math.cos(a), -Math.sin(a)], pf = F(D / 2 + 0.47, L / 2 - 6.7);   // (the fascia: read from the river, east to west)
        ctx.font('NORTHRIDGE BOATHOUSE', pf, fu[0], fu[1], fn[0], fn[1], SOF + 0.1, 0.22, GOLD, { edge: true, edgeCol: INK, res: 40 }); }

      // the changing facility (the clubhouse). Plan metres: X west from its Enniskillen (east) face, Y north from its land face
      function buildClub(F, a, S, y) {
        var D = S.w, L = S.l, Y0 = y + 0.1, YC = Y0 + 2.4, WP = y + 2.9, RISE = 2.6, SOF = y + 2.3, GB = y - 0.05,
          REN = hex('#bcbfbb'), PLB = hex('#2b2d33'), WHT = hex('#eeece6'), WET = hex('#e1e8e6'), GBRK = hex('#b9bcbe'), CEIL = hex('#f2f0ea'),
          ALU = hex('#3b3f44'), GLZ = hex('#6f8798'), SILL = hex('#a9aaa5'), LAM = hex('#5f7f8f'), DOORC = hex('#8f9aa3'), LITE = hex('#ffffff', 0.9);
        function lxz(X, Yp) { return [-D / 2 + Yp, L / 2 - X]; }
        function at(X, Yp) { var q = lxz(X, Yp); return F(q[0], q[1]); }
        function pb(X0, X1, Ya, Yb, h0, h1, col, mat, kind) { var q = lxz((X0 + X1) / 2, (Ya + Yb) / 2); box(F, a, q[0], q[1], Math.abs(Yb - Ya), Math.abs(X1 - X0), h0, h1, col, mat, kind); }
        function pb2(ax, p0, p1, q0, q1, h0, h1, col, mat, kind) { if (ax === 'X') pb(p0, p1, q0, q1, h0, h1, col, mat, kind); else pb(q0, q1, p0, p1, h0, h1, col, mat, kind); }
        function face(c, m, b, t, pl) { return { c: c, m: m, b: b, t: t, pl: pl }; }
        var OUT = face(REN, MT.render, GB, WP, 1), OUTS = face(REN, MT.render, GB, SOF, 1);
        function inn(c, m) { return face(c, m || MT.plaster, Y0, YC); }
        // a wall along X at Y = c (ax 'X') or along Y at X = c (ax 'Y'), from u0 to u1, th thick; its faces (fa towards the smaller
        //  coordinate, fb the larger; one face alone fills the thickness); openings [u0, u1, sill, head, 'w' | 'd' | 'o', trim colour]
        //  with heights above the floor; out: which side is outdoors (-1 the smaller, 1 the larger, 0 none) for the sills
        function wall(ax, c, u0, u1, th, fa, fb, opens, out) {
          var FS = fb ? [[fa, c - th / 4, th / 2], [fb, c + th / 4, th / 2]] : [[fa, c, th]], os = (opens || []).slice().sort(function (p, q) { return p[0] - q[0]; });
          function seg(p0, p1, v0, v1, f) { if (p1 - p0 < 0.004 || v1 - v0 < 0.004) return; var q0 = f[1] - f[2] / 2, q1 = f[1] + f[2] / 2, P = f[0];
            if (P.pl && v0 < y + 0.3) { pb2(ax, p0, p1, q0, q1, v0, Math.min(v1, y + 0.3), PLB, MT.brick, 1); v0 = Math.min(v1, y + 0.3); if (v1 - v0 < 0.004) return; }
            pb2(ax, p0, p1, q0, q1, v0, v1, P.c, P.m, 1); }
          FS.forEach(function (f) { var u = u0, P = f[0];
            os.forEach(function (o) { seg(u, o[0], P.b, P.t, f); seg(o[0], o[1], P.b, Math.max(P.b, Y0 + o[2]), f); seg(o[0], o[1], Math.min(P.t, Y0 + o[3]), P.t, f); u = o[1]; });
            seg(u, u1, P.b, P.t, f); });
          os.forEach(function (o) { var m = (o[0] + o[1]) / 2, ln = o[1] - o[0], s0 = Y0 + o[2], s1 = Y0 + o[3];
            if (o[4] === 'w') {   // the pane, its powder-coated frame, a mullion in a wide one; the sills inside and out
              pb2(ax, o[0], o[1], c - 0.015, c + 0.015, s0, s1, GLZ, MT.glass, 2);
              [[o[0], o[0] + 0.06], [o[1] - 0.06, o[1]]].concat(ln > 1.4 ? [[m - 0.03, m + 0.03]] : []).forEach(function (j) { pb2(ax, j[0], j[1], c - 0.05, c + 0.05, s0, s1, ALU, MT.paint); });
              pb2(ax, o[0], o[1], c - 0.05, c + 0.05, s1 - 0.06, s1, ALU, MT.paint); pb2(ax, o[0], o[1], c - 0.05, c + 0.05, s0, s0 + 0.06, ALU, MT.paint);
              if (out) { pb2(ax, o[0] - 0.05, o[1] + 0.05, c + out * th / 2 - (out > 0 ? 0 : 0.1), c + out * th / 2 + (out > 0 ? 0.1 : 0), s0 - 0.06, s0, SILL, MT.concrete);
                pb2(ax, o[0], o[1], c - out * th / 2 - (out > 0 ? 0.16 : 0), c - out * th / 2 + (out > 0 ? 0 : 0.16), s0 - 0.03, s0, WHT, MT.paint); } }
            else if (o[4] === 'd') { var tc = o[5] || WHT;   // the door's frame - its linings and the architraves round it on both faces
              [-1, 1].forEach(function (sd) { var fq = c + sd * (th / 2 + 0.01);
                pb2(ax, o[0] - 0.07, o[0], fq - 0.012, fq + 0.012, Y0, s1 + 0.07, tc, MT.paint); pb2(ax, o[1], o[1] + 0.07, fq - 0.012, fq + 0.012, Y0, s1 + 0.07, tc, MT.paint);
                pb2(ax, o[0], o[1], fq - 0.012, fq + 0.012, s1, s1 + 0.07, tc, MT.paint); });
              pb2(ax, o[0], o[0] + 0.02, c - th / 2, c + th / 2, Y0, s1, tc, MT.paint); pb2(ax, o[1] - 0.02, o[1], c - th / 2, c + th / 2, Y0, s1, tc, MT.paint); pb2(ax, o[0], o[1], c - th / 2, c + th / 2, s1 - 0.02, s1, tc, MT.paint); } });
        }
        // mirrored on the building's middle line (the male side is the female side turned over): X -> L - X
        function mx(X) { return L - X; }
        function wallM(ax, c, u0, u1, th, fa, fb, opens, out) { if (ax === 'Y') wall('Y', mx(c), u0, u1, th, fb || fa, fb ? fa : null, opens, out);
          else wall('X', c, mx(u1), mx(u0), th, fa, fb, (opens || []).map(function (o) { return [mx(o[1]), mx(o[0])].concat(o.slice(2)); }), out); }

        // ---- the outside walls ----
        var HI = function (u0, u1) { return [u0, u1, 1.6, 2.15, 'w']; }, LO = function (u0, u1) { return [u0, u1, 0.85, 2.15, 'w']; };
        wall('X', 0.165, 0, L, 0.33, OUT, inn(WET), [HI(0.72, 1.89), HI(3.29, 5.05), HI(L - 5.05, L - 3.29), HI(L - 1.89, L - 0.72)], -1);   // the land face: high windows over the showers and changing rooms
        wall('X', 11.365, 1.04, 7.32, 0.33, inn(GBRK, MT.brick), OUT, [LO(3.1, 4.82)], 1);   // the river face: the crew room's window,
        wall('X', 11.365, 7.32, 10.44, 0.33, inn(WHT), OUT, [LO(8.35, 9.21)], 1);           //  the staff room's,
        wall('X', 11.365, 10.44, L, 0.33, inn(WHT), OUT, [], 1);                             //  the boiler room
        wall('Y', 0.15, 0, 5.81, 0.3, OUTS, inn(WET), [], -1);                              // the Enniskillen face of the changing block (the gable above)
        wall('Y', L - 0.15, 0, 11.53, 0.3, inn(WET), OUTS, [HI(6.13, 7.3), [9.72, 10.84, 0, 2.1, 'd', ALU]], 1);   // the lock-gates face: the accessible WC's high window, the boiler room's door
        // the covered entrance: a recess the depth of the porch at the river end of the Enniskillen face - the entrance lobby's glazed
        //  screen and door (in its yellow frame, as the club's photographs show it) and the crew room's window, behind a black mesh grille
        var BLK = face(hex('#c6bfae'), MT.brick, GB, SOF, 0);   // (the porch's walls: fair-faced buff blockwork, as photographed)
        wall('Y', 1.21, 5.81, 7.46, 0.12, BLK, inn(WHT), [[5.86, 6.87, 0, 2.1, 'd', hex('#e2c12a')], [6.95, 7.4, 0.1, 2.1, 'w']], -1);
        wall('Y', 1.2, 7.46, 11.53, 0.32, BLK, inn(GBRK, MT.brick), [LO(9.35, 10.84)], -1);
        for (var mg = 0; mg < 8; mg++) pb(1.0, 1.02, 9.39 + mg * 0.205, 9.41 + mg * 0.205, Y0 + 0.85, Y0 + 2.15, hex('#0e0f10'), MT.metal);   // (the grille)
        for (var mh = 0; mh < 7; mh++) pb(1.0, 1.02, 9.35, 10.84, Y0 + 0.9 + mh * 0.2, Y0 + 0.92 + mh * 0.2, hex('#0e0f10'), MT.metal);
        pb(0, 1.15, 5.81, 11.53, SOF - 0.03, SOF, hex('#e9e7e1'), MT.paint, 4);              // (the porch's soffit)
        var cq0 = at(0.2, 11.36); B.add(P.cyl(16, 1, 1, true), M4.trs(cq0[0], (GB + SOF) / 2, cq0[1], 0, 0.22, SOF - GB, 0.22), hex('#d3d5d1'), MT.paint); cols.add(cq0[0], cq0[1], 0.11, 0.11, a, GB, SOF, 1);   // (its round corner column)
        pb(1.3, 2.25, 6.0, 6.75, GB, GB + 0.07, hex('#1d1e20'), MT.carpet);   // (the mat outside the door)
        // the toilets block's own end wall in the porch, its north face outdoors
        wall('X', 5.665, 0.3, 1.15, 0.29, inn(WET), face(REN, MT.render, GB, SOF, 1), [], 1);
        // ---- the gables, the eaves and the roof ----
        //  Enniskillen gable: rendered over the changing block, clad over the porch; the lock-gates gable clad above the eaves line
        pb(-0.02, 0.3, 0, 5.81, SOF, WP, REN, MT.render, 1); pb(-0.02, 0.12, 5.81, 11.53, SOF, WP, OLV, CLAD, 1); pb(L - 0.3, L + 0.02, 0, 11.53, SOF, WP, OLV, CLAD, 1);
        gableTri(F, 'z', L / 2 + 0.02, -D / 2, 0, D / 2, WP, RISE, REN, MT.render); gableTri(F, 'z', L / 2 + 0.02, 0, D / 2, D / 2, WP, RISE, OLV, CLAD);
        gableTri(F, 'z', -L / 2 - 0.02, -D / 2, D / 2, D / 2, WP, RISE, OLV, CLAD);
        var RF = gableRoof(F, a, 'z', WP, D / 2, L / 2, RISE, 0.4, RFC);
        [-1, 1].forEach(function (sd) {   // the fascias, the soffits and the gutters along the eaves, a downpipe at each corner
          box(F, a, sd * (D / 2 + 0.42), 0, 0.06, L + 0.48, SOF - 0.02, RF.ye + 0.04, OLV, CLAD); box(F, a, sd * (D / 2 + 0.2), 0, 0.4, L + 0.48, SOF - 0.02, SOF, hex('#e9e7e1'), MT.paint);   // (the fascia: a deep band of the olive sheeting)
          var gq = F(sd * (D / 2 + 0.53), 0); B.add(P.cyl(10, 1, 1, false), M4.trs(gq[0], RF.ye - 0.01, gq[1], a - Math.PI / 2, 0.12, L + 0.5, 0.12, 0, Math.PI / 2), OLVD, MT.plastic);
          [-1, 1].forEach(function (e) { var dq = F(sd * (D / 2 + 0.12), e * (L / 2 - 0.15)); B.add(P.cyl(8, 1, 1, true), M4.trs(dq[0], (GB + RF.ye) / 2, dq[1], 0, 0.08, RF.ye - GB, 0.08), OLVD, MT.plastic); }); });
        [-1, 1].forEach(function (e) { [-1, 1].forEach(function (sd) {   // (the barge boards up the gables)
          var len = Math.hypot(D / 2 + 0.4, RISE * (D / 2 + 0.4) / (D / 2)), mid = F(sd * (D / 4 + 0.2), e * (L / 2 + 0.25));
          B.add(P.box(), M4.trs(mid[0], (RF.yr + RF.ye) / 2 - 0.08, mid[1], a, len, 0.2, 0.04, 0, -sd * Math.atan2(RISE, D / 2)), OLVD, MT.paint); }); });
        // the two rooflights in the land slope, over the toilets; the boiler's flue through the river slope by the lock-gates gable
        var TH = Math.atan2(RISE, D / 2);
        [[2.58, 3.33], [L - 3.33, L - 2.58]].forEach(function (rx) { var lz = L / 2 - (rx[0] + rx[1]) / 2, lxm = -1.72, yy = WP + RISE * (1 - 1.72 / (D / 2)), q = F(lxm, lz);
          B.add(P.box(), M4.trs(q[0], yy + 0.05, q[1], a, 1.55, 0.08, 0.82, 0, TH), ALU, MT.paint); B.add(P.box(), M4.trs(q[0], yy + 0.1, q[1], a, 1.45, 0.02, 0.72, 0, TH), hex('#7f97a6'), MT.glass);
          pb(rx[0] + 0.03, rx[1] - 0.03, 3.55, 4.7, YC - 0.012, YC - 0.004, LITE, MT.paint); });   // (and its light well's opening in the ceiling below)
        var fq = F(4.3, L / 2 - 11.1), fy = WP + RISE * (1 - 4.3 / (D / 2)); B.add(P.cyl(12, 1, 1, true), M4.trs(fq[0], fy + 0.45, fq[1], 0, 0.13, 1.1, 0.13), hex('#9aa0a5'), MT.steel); B.add(P.cyl(12, 1, 1, true), M4.trs(fq[0], fy + 1.05, fq[1], 0, 0.2, 0.12, 0.2), hex('#2b2d30'), MT.metal);
        // the windows to the river: a sliding galvanised security shutter beside each, on its rail
        [[4.92, 6.78], [9.28, 10.15]].forEach(function (sh) { pb(sh[0], sh[1], 11.55, 11.6, Y0 + 0.82, Y0 + 2.18, hex('#a7adb1'), MT.steel); for (var k = sh[0] + 0.08; k < sh[1]; k += 0.12) pb(k, k + 0.025, 11.6, 11.62, Y0 + 0.82, Y0 + 2.18, hex('#8f969b'), MT.steel); });
        pb(3.0, 6.85, 11.55, 11.64, Y0 + 2.18, Y0 + 2.24, hex('#8f969b'), MT.steel); pb(8.3, 10.2, 11.55, 11.64, Y0 + 2.18, Y0 + 2.24, hex('#8f969b'), MT.steel);
        [2.55, 7.6, 9.95].forEach(function (lq) { var q = at(lq, 11.6); B.add(P.cyl(16, 1, 1, true), M4.trs(q[0], y + 2.0, q[1], a, 0.24, 0.07, 0.24, 0, Math.PI / 2), hex('#1a1b1d'), MT.metal); var q2 = at(lq, 11.64); B.add(P.cyl(16, 1, 1, true), M4.trs(q2[0], y + 2.0, q2[1], a, 0.17, 0.02, 0.17, 0, Math.PI / 2), hex('#f4f1e6', 0.5), MT.glass); });   // (round bulkhead lights)
        var lq3 = at(-0.06, 4.55); B.add(P.cyl(16, 1, 1, true), M4.trs(lq3[0], y + 1.95, lq3[1], a + Math.PI / 2, 0.22, 0.07, 0.22, 0, Math.PI / 2), hex('#1a1b1d'), MT.metal);   // (and on the gable: a light, the alarm)
        pb(-0.1, -0.02, 5.05, 5.4, y + 2.35, y + 2.7, hex('#f2f2ef'), MT.plastic); pb(-0.12, -0.1, 5.15, 5.3, y + 2.45, y + 2.6, hex('#c8202f', 0.6), MT.plastic);
        northridge(F, a, D, L, y, SOF);
        // the bench outside along the Enniskillen face, under the club's name on the plans
        pb(-0.64, -0.1, 0.69, 5.1, Y0 + 0.36, Y0 + 0.42, hex('#9a7048'), MT.wood, 7); [1.0, 2.9, 4.8].forEach(function (bq) { pb(-0.55, -0.2, bq - 0.03, bq + 0.03, GB, Y0 + 0.36, hex('#3a3f44'), MT.metal); });
        pb(-0.16, -0.1, 0.69, 5.1, Y0 + 0.42, Y0 + 0.8, hex('#9a7048'), MT.wood);

        // ---- inside: the floors, the ceiling, the walls between the rooms ----
        pb(0.3, L - 0.3, 0.33, 5.52, Y0, Y0 + 0.012, hex('#6e8eab'), MT.safety);   // the changing rooms, showers and toilets: blue non-slip vinyl
        pb(1.27, 9.13, 5.81, 7.41, Y0, Y0 + 0.012, hex('#8d949a'), MT.safety);    // the entrance lobby
        pb(1.36, 6.57, 7.52, 8.84, Y0, Y0 + 0.012, hex('#a8743f'), MT.wood); pb(1.36, 7.27, 8.84, 11.2, Y0, Y0 + 0.012, hex('#a8743f'), MT.wood);   // the crew room: a timber floor
        pb(7.64, 9.13, 7.52, 8.1, Y0, Y0 + 0.012, hex('#5d6670'), MT.carpetT); pb(7.37, 10.38, 8.1, 11.2, Y0, Y0 + 0.012, hex('#5d6670'), MT.carpetT);   // the staff room
        pb(9.23, L - 0.3, 5.81, 8.05, Y0, Y0 + 0.012, hex('#6e8eab'), MT.safety);  // the accessible changing room
        pb(0.3, L - 0.3, 0.33, 5.81, YC, YC + 0.04, CEIL, MT.ceilPlain, 4); pb(1.15, L - 0.3, 5.81, 11.2, YC, YC + 0.04, CEIL, MT.ceilPlain, 4);
        // the changing block: the wall down the middle; on each side the showers and drying bay, the changing room, its lobby and toilets
        wall('Y', 6.015, 0.33, 5.52, 0.15, inn(WET), inn(WET), [], 0);
        wall('X', 5.665, 1.15, 9.23, 0.29, inn(WET), inn(WHT), [[4.93, 5.83, 0, 2.1, 'd'], [L - 5.83, L - 4.93, 0, 2.1, 'd']], 0);   // (the lobbies' doors off the entrance lobby)
        wall('X', 5.665, 9.23, L - 0.3, 0.29, inn(WET), inn(WET), [], 0);
        [wall, wallM].forEach(function (W2) {
          W2('Y', 2.33, 0.33, 3.85, 0.12, inn(WET), inn(WET), [[1.55, 2.68, 0, 2.1, 'd']], 0);   // showers | changing room
          W2('X', 3.8, 0.3, 2.39, 0.1, inn(WET), inn(WET), [], 0);                               // drying bay | WCs
          W2('X', 3.43, 2.39, 4.34, 0.1, inn(WET), inn(WET), [], 0);                             // changing room | toilets
          W2('Y', 4.42, 2.85, 5.52, 0.16, inn(WET), inn(WET), [[3.57, 4.48, 0, 2.1, 'd']], 0);   // toilets | lobby
          W2('X', 2.905, 4.34, 5.94, 0.11, inn(WET), inn(WET), [[4.59, 5.51, 0, 2.1, 'd']], 0); // changing room | lobby
        });
        // the entrance lobby's far side: the crew room's double doors, the store's, the staff room's; the accessible changing room
        wall('X', 7.465, 1.27, 6.62, 0.11, inn(WHT), inn(GBRK, MT.brick), [[3.03, 4.87, 0, 2.1, 'd', DOORC]], 0);
        wall('X', 7.465, 6.62, 9.23, 0.11, inn(WHT), inn(WHT), [[6.73, 7.48, 0, 2.1, 'd', DOORC], [7.96, 8.97, 0, 2.1, 'd', DOORC]], 0);
        wall('Y', 9.18, 5.81, 8.1, 0.1, inn(WHT), inn(WET), [[5.86, 6.81, 0, 2.1, 'd']], 0);
        wall('X', 8.1, 9.13, L - 0.3, 0.1, inn(WET), inn(WHT), [], 0);
        wall('Y', 6.62, 7.52, 8.84, 0.11, inn(GBRK, MT.brick), inn(WHT), [], 0); wall('Y', 7.58, 7.52, 8.84, 0.12, inn(WHT), inn(WHT), [], 0); wall('X', 8.84, 6.57, 7.64, 0.1, inn(WHT), inn(GBRK, MT.brick), [], 0);
        wall('Y', 7.32, 8.84, 11.2, 0.1, inn(GBRK, MT.brick), inn(WHT), [], 0);
        wall('Y', 10.44, 8.1, 11.2, 0.12, inn(WHT), inn(WHT), [[8.2, 9.1, 0, 2.1, 'd', DOORC]], 0); wall('X', 9.22, 10.38, L - 0.3, 0.06, inn(WHT), inn(WHT), [], 0);
        pb(L - 0.1, L - 0.04, 9.74, 10.82, Y0, Y0 + 2.08, hex('#4a5056'), MT.metal, 1);   // (the boiler room's door, shut: the plant room)

        // ---- the rooms' fittings ----
        var MD = BC.MODELS;
        function putM(m, X, Yp, h, ang) { var q = at(X, Yp); MD.place(B, hex, MT, m, q[0], h, q[1], ang); }
        function yaw(dir) { return dir === 'E' ? a - Math.PI / 2 : dir === 'W' ? a + Math.PI / 2 : dir === 'N' ? a : a + Math.PI; }   // (a model's front, its +x: east, west, north to the river, south)
        function solidAt(X, Yp, wX, wY, h) { var q = at(X, Yp); cols.add(q[0], q[1], wY / 2, wX / 2, a, Y0, Y0 + h, 7); }
        [0, 1].forEach(function (side) { var Xs = side ? mx : function (X) { return X; }, toE = side ? 'W' : 'E', toW = side ? 'E' : 'W';
          // the showers: three on the outside wall, a towel radiator, the drying bay's bench
          [0.95, 1.75].forEach(function (Yp) { putM(MD.shower(), Xs(0.3), Yp, Y0, yaw(toW)); });
          putM(MD.shower(), Xs(1.3), 0.33, Y0, yaw('N'));
          pb(Xs(1.55) - 0.3, Xs(1.55) + 0.3, 0.33, 0.4, Y0 + 0.4, Y0 + 1.3, hex('#f3f3f0'), MT.steel);
          for (var tr = 0; tr < 7; tr++) pb(Xs(1.55) - 0.3, Xs(1.55) + 0.3, 0.37, 0.42, Y0 + 0.45 + tr * 0.13, Y0 + 0.48 + tr * 0.13, hex('#e6e6e2'), MT.steel);
          var cbq = at(Xs(0.52), 3.2); MD.place(B, hex, MT, MD.changingBench(1.0), cbq[0], Y0, cbq[1], yaw(toW)); solidAt(Xs(0.62), 3.2, 0.4, 1.0, 0.5);
          // the changing room: benches with their coat hooks along three walls
          var cb1 = at(Xs(3.95), 0.55); MD.place(B, hex, MT, MD.changingBench(3.0), cb1[0], Y0, cb1[1], yaw('N'));
          var cb2 = at(Xs(5.72), 1.65); MD.place(B, hex, MT, MD.changingBench(2.3), cb2[0], Y0, cb2[1], yaw(toE));
          var cb3 = at(Xs(3.35), 3.2); MD.place(B, hex, MT, MD.changingBench(1.8), cb3[0], Y0, cb3[1], yaw('S'));
          solidAt(Xs(3.95), 0.55, 3.0, 0.45, 0.5); solidAt(Xs(5.72), 1.65, 0.45, 2.3, 0.5); solidAt(Xs(3.35), 3.2, 1.8, 0.45, 0.5);
          // the toilets: two WCs in cubicles off them, three basins on a vanity with the mirror over it
          [[3.85, 4.64], [4.64, 5.49]].forEach(function (cu) { var cm = (cu[0] + cu[1]) / 2;
            putM(MD.wcPan(), Xs(0.5), cm, Y0, yaw(toW)); solidAt(Xs(0.55), cm, 0.6, 0.4, 0.45);
            pb(Xs(2.33) - 0.012, Xs(2.33) + 0.012, cu[0], cu[0] + 0.12, Y0 + 0.15, Y0 + 2.0, LAM, MT.paint, 7); pb(Xs(2.33) - 0.012, Xs(2.33) + 0.012, cu[0] + 0.74, cu[1], Y0 + 0.15, Y0 + 2.0, LAM, MT.paint, 7);
            pb(Xs(1.72), Xs(2.32), cu[0] + 0.13, cu[0] + 0.155, Y0 + 0.15, Y0 + 2.0, hex('#4c6b7a'), MT.paint); });   // (its door, standing open against the side)
          pb(Xs(0.3), Xs(2.33), 4.63, 4.65, Y0 + 0.15, Y0 + 2.0, LAM, MT.paint, 7);
          pb(Xs(2.95), Xs(4.25), 5.24, 5.52, Y0, Y0 + 0.8, hex('#ecebe6'), MT.paint, 7);
          [3.1, 3.6, 4.1].forEach(function (bx2) { putM(MD.basin(), Xs(bx2), 5.3, Y0 + 0.8, yaw('S')); });
          pb(Xs(2.98), Xs(4.22), 5.505, 5.515, Y0 + 1.1, Y0 + 1.9, hex('#c3ccd2'), MT.mirror);
          pb(Xs(2.6), Xs(2.85), 5.4, 5.52, Y0 + 1.15, Y0 + 1.5, hex('#d9dcdf'), MT.plastic);   // (a hand dryer)
        });
        // the accessible changing room and WC: its pan, basin, grab rails, the shower in the corner with its seat and curtain rail
        putM(MD.wcPan(), 9.45, 7.48, Y0, yaw('W')); solidAt(9.5, 7.48, 0.6, 0.4, 0.45);
        putM(MD.basin(), 10.33, 7.83, Y0 + 0.75, yaw('S')); pb(10.06, 10.6, 8.03, 8.045, Y0 + 1.0, Y0 + 1.6, hex('#c3ccd2'), MT.mirror);
        pb(9.24, 9.27, 6.95, 7.75, Y0 + 0.8, Y0 + 0.84, hex('#e8e8e4'), MT.plastic); pb(9.6, 9.64, 7.0, 7.9, Y0 + 0.78, Y0 + 0.82, hex('#e8e8e4'), MT.plastic);
        putM(MD.shower(), L - 0.3, 6.15, Y0, yaw('E')); pb(L - 0.75, L - 0.32, 5.9, 6.45, Y0 + 0.45, Y0 + 0.5, hex('#e8e8e4'), MT.plastic);
        pb(10.85, 10.88, 5.85, 6.7, Y0 + 2.0, Y0 + 2.03, hex('#c9ccd0'), MT.steel); pb(10.86, 10.87, 5.9, 6.6, Y0 + 0.2, Y0 + 2.0, hex('#c7d7de', 0.0), MT.fabric);
        pb(9.3, 10.0, 5.84, 6.22, Y0 + 0.42, Y0 + 0.47, hex('#b88a56'), MT.wood, 7);
        // the crew room: (v425) a lounge - no rowing machines in the clubhouse itself - a long upholstered sofa in the club's navy, its back
        //  against the river wall under the window (the sill is at 0.85 m, the sofa's back 0.82), two coffee tables in front of it (Poly
        //  Haven, CC0); the tea point along its far wall, the coaches' whiteboard
        var SOFA = { X: 3.9, Y: 11.2 - 0.44, W: 2.7, d: -1 }, SFC = hex('#24324a'), SFM = MT.fabric || MT.paint, sAng = yaw('E');   // (d: the way it faces, -Y into the room)
        (function () { var c = at(SOFA.X, SOFA.Y), bk = at(SOFA.X, SOFA.Y - SOFA.d * 0.32), W = SOFA.W;
          B.add(MD.rbox(W, 0.3, 0.85, 0.06, 2), M4.trs(c[0], Y0 + 0.1, c[1], sAng, 1, 1, 1), SFC, SFM);
          B.add(MD.rbox(W - 0.1, 0.42, 0.22, 0.08, 2), M4.trs(bk[0], Y0 + 0.4, bk[1], sAng, 1, 1, 1), SFC, SFM);
          var nCu = Math.max(1, Math.round((W - 0.4) / 0.6)), cw2 = (W - 0.42) / nCu;
          for (var cu = 0; cu < nCu; cu++) { var cq = at(SOFA.X - (W - 0.42) / 2 + (cu + 0.5) * cw2, SOFA.Y + SOFA.d * 0.06); B.add(MD.rbox(cw2 - 0.02, 0.12, 0.62, 0.05, 2), M4.trs(cq[0], Y0 + 0.38, cq[1], sAng, 1, 1, 1), SFC, SFM); }
          [-1, 1].forEach(function (e) { var q = at(SOFA.X + e * (W / 2 - 0.1), SOFA.Y); B.add(MD.rbox(0.2, 0.28, 0.85, 0.07, 2), M4.trs(q[0], Y0 + 0.35, q[1], sAng, 1, 1, 1), SFC, SFM); });
          [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { var q = at(SOFA.X + e[0] * (W / 2 - 0.08), SOFA.Y + e[1] * 0.36); B.add(P.cyl(8, 1, 1, true), M4.trs(q[0], Y0 + 0.05, q[1], 0, 0.05, 0.1, 0.05), hex('#2a2018'), MT.wood); });
          solidAt(SOFA.X, SOFA.Y, W - 0.1, 0.8, 0.6); })();
        var CTY = SOFA.Y + SOFA.d * (0.425 + 0.4 + 0.3);   // (the coffee tables 0.4 m in front of the seat)
        [3.25, 4.55].forEach(function (X) { if (BC.PROPSYS && BC.PROPSYS.has('coffeetable')) { var q = at(X, CTY); BC.PROPSYS.put('coffeetable', q[0], Y0, q[1], yaw('E'), 1); }
          else { pb(X - 0.6, X + 0.6, CTY - 0.3, CTY + 0.3, Y0 + 0.36, Y0 + 0.39, hex('#a77b52'), MT.wood); pb(X - 0.55, X + 0.55, CTY - 0.25, CTY + 0.25, Y0, Y0 + 0.36, hex('#6b4a2e'), MT.wood); }
          solidAt(X, CTY, 1.2, 0.6, 0.39); });
        var SEATS = [[3.05, SOFA.Y - SOFA.d * 0.02], [3.9, SOFA.Y - SOFA.d * 0.02], [4.75, SOFA.Y - SOFA.d * 0.02]];
        pb(6.65, 7.27, 8.89, 11.15, Y0, Y0 + 0.88, hex('#e9e4da'), MT.paint, 7); pb(6.62, 7.27, 8.86, 11.18, Y0 + 0.88, Y0 + 0.92, hex('#4a4e53'), MT.tile);
        putM(MD.kitchenSink(), 6.95, 10.1, Y0 + 0.92, yaw('E'));
        pb(6.95, 7.27, 8.89, 11.15, Y0 + 1.45, Y0 + 2.1, hex('#e9e4da'), MT.paint);   // (the wall cupboards)
        for (var cd = 0; cd < 4; cd++) pb(6.94, 6.95, 8.95 + cd * 0.55, 9.43 + cd * 0.55, Y0 + 1.5, Y0 + 2.05, hex('#f4f1ea'), MT.paint);
        if (BC.PROPSYS) { var kq = at(6.92, 9.3); BC.PROPSYS.put('kettle', kq[0], Y0 + 0.92, kq[1], yaw('E'), 1); }
        for (var mu = 0; mu < 5; mu++) { var mq = at(6.9, 9.6 + mu * 0.12); B.add(P.cyl(10, 1, 1, true), M4.trs(mq[0], Y0 + 0.97, mq[1], 0, 0.08, 0.1, 0.08), [hex('#f2efe6'), hex('#13294b'), hex('#c8202f')][mu % 3], MT.paint); }
        pb(1.36, 1.38, 7.7, 9.2, Y0 + 0.95, Y0 + 2.0, hex('#f8f8f6'), MT.paint);   // the coaches' whiteboard: today's session in blue and red
        pb(1.38, 1.385, 7.8, 9.1, Y0 + 1.7, Y0 + 1.74, hex('#2d5f9a'), MT.paint); pb(1.38, 1.385, 7.8, 8.6, Y0 + 1.55, Y0 + 1.58, hex('#c8202f'), MT.paint); pb(1.38, 1.385, 7.8, 8.9, Y0 + 1.42, Y0 + 1.45, hex('#2d5f9a'), MT.paint);
        pb(1.6, 2.85, 7.55, 7.57, Y0 + 1.1, Y0 + 1.95, hex('#7a5a3a'), MT.paint);   // the noticeboard: crews, the regatta calendar
        if (BC.PROPSYS && BC.PROPSYS.has('clock')) { var clq = at(4.3, 7.545); BC.PROPSYS.put('clock', clq[0], Y0 + 1.95, clq[1], yaw('N'), 1); }   // (v424: the crew room's clock)
        [[1.7, 1.25], [2.1, 1.5], [2.45, 1.2], [1.85, 1.65], [2.55, 1.62]].forEach(function (n) { pb(n[0], n[0] + 0.24, 7.57, 7.575, Y0 + n[1], Y0 + n[1] + 0.3, hex('#f6f4ee'), MT.paint); });
        [5.42, 6.2].forEach(function (hb) { pb(hb - 0.34, hb + 0.34, 7.53, 7.56, Y0 + 1.1, Y0 + 2.05, hex('#3b2416'), MT.wood);   // the honour boards: crews and captains in gold
          for (var ln = 0; ln < 6; ln++) pb(hb - 0.26, hb + 0.26 - (ln % 2) * 0.08, 7.56, 7.565, Y0 + 1.85 - ln * 0.12, Y0 + 1.88 - ln * 0.12, hex('#dcb85e', 0.2), MT.paint); });
        [[2.5, 8.2], [4.9, 8.2], [2.5, 10.4], [4.9, 10.4]].forEach(function (lq) { pb(lq[0] - 0.3, lq[0] + 0.3, lq[1] - 0.3, lq[1] + 0.3, YC - 0.012, YC - 0.004, LITE, MT.paint); });
        // the staff room: the desk under the window, its chair, a filing cabinet, the basin on the wall by the door
        pb(8.0, 9.6, 10.6, 11.18, Y0 + 0.72, Y0 + 0.75, hex('#a77b52'), MT.wood, 7); pb(8.05, 8.1, 10.65, 11.15, Y0, Y0 + 0.72, hex('#3a3f44'), MT.metal); pb(9.5, 9.55, 10.65, 11.15, Y0, Y0 + 0.72, hex('#3a3f44'), MT.metal);
        pb(7.42, 7.9, 10.6, 11.15, Y0, Y0 + 1.32, hex('#8a9096'), MT.metal, 7); putM(MD.basin(), 7.45, 9.17, Y0 + 0.8, yaw('W'));
        pb(8.6, 9.1, 10.0, 10.5, Y0 + 0.42, Y0 + 0.47, hex('#2b2e33'), MT.fabric || MT.paint, 7);
        if (BC.PROPSYS) { var cq2 = at(8.4, 10.9); BC.PROPSYS.put('clipboard', cq2[0], Y0 + 0.75, cq2[1], yaw('S'), 1); var mq2 = at(9.25, 10.85); BC.PROPSYS.put('megaphone', mq2[0], Y0 + 0.75, mq2[1], yaw('S'), 1); }
        [[3.8, 2.0], [L - 3.8, 2.0], [1.5, 1.6], [L - 1.5, 1.6], [3.4, 4.5], [L - 3.4, 4.5], [5.2, 4.2], [L - 5.2, 4.2], [3.0, 6.6], [6.0, 6.6], [8.9, 9.6], [10.4, 6.9]].forEach(function (lq) { pb(lq[0] - 0.3, lq[0] + 0.3, lq[1] - 0.3, lq[1] + 0.3, YC - 0.012, YC - 0.004, LITE, MT.paint); });
        // the entrance lobby: the fire extinguisher on its bracket under its sign, the defibrillator, the mat inside the door
        var xq = at(1.5, 7.3); if (BC.PROPSYS && BC.PROPSYS.has('extinguisher')) BC.PROPSYS.put('extinguisher', xq[0], Y0 + 0.42, xq[1], yaw('S'), 1); else B.add(P.cyl(12, 1, 1, true), M4.trs(xq[0], Y0 + 0.75, xq[1], 0, 0.15, 0.55, 0.15), hex('#c8202f'), MT.gloss || MT.paint);   // (v424: the extinguisher model) pb(1.38, 1.62, 7.39, 7.41, Y0 + 1.15, Y0 + 1.35, hex('#c8202f'), MT.paint);
        pb(2.2, 2.6, 7.37, 7.41, Y0 + 1.1, Y0 + 1.55, hex('#2e8b57'), MT.paint); pb(2.3, 2.5, 7.365, 7.37, Y0 + 1.3, Y0 + 1.45, hex('#f4f4f0'), MT.paint);
        pb(1.3, 2.3, 5.9, 6.85, Y0 + 0.012, Y0 + 0.02, hex('#2b2d30'), MT.carpet);
        // where people are: the rowers' seats, the coach, the tea point, the bench outside - and the doors (js/play.js)
        BC.BOAT_CLUBHOUSE = { x: S.x, z: S.z, a: a, y: y, hw: D / 2, hl: L / 2, fl: 0,
          sofa: SEATS.map(function (E) { return lxz(E[0], E[1]); }), sofaTurn: SOFA.d < 0 ? Math.PI : 0, coach: lxz(1.75, 8.25), tea: lxz(6.3, 10.1), bench: [lxz(-0.37, 2.0), lxz(-0.37, 3.3)],
          doors: [{ at: at(1.21, 6.365), len: 1.0, a: a, glass: true }],
          inner: [{ at: at(3.95, 7.465), len: 1.84, a: a - Math.PI / 2, pair: true }, { at: at(7.105, 7.465), len: 0.75, a: a - Math.PI / 2, store: 'Boat Club Store' },
            { at: at(8.465, 7.465), len: 1.0, a: a - Math.PI / 2, locked: true }, { at: at(9.18, 6.335), len: 0.95, a: a },
            { at: at(5.38, 5.665), len: 0.9, a: a - Math.PI / 2 }, { at: at(L - 5.38, 5.665), len: 0.9, a: a - Math.PI / 2 },
            { at: at(5.05, 2.905), len: 0.92, a: a - Math.PI / 2 }, { at: at(L - 5.05, 2.905), len: 0.92, a: a - Math.PI / 2 },
            { at: at(4.42, 4.025), len: 0.91, a: a }, { at: at(L - 4.42, 4.025), len: 0.91, a: a }, { at: at(10.44, 8.65), len: 0.9, a: a, locked: true }] };
      }

      // the launch house: one bay for the club's six coaching launches, a roller door in its river gable onto the slipway, a door for
      //  people in its Enniskillen side under the boathouse's name; olive cladding over a pale blockwork base, its ridge running to the river
      function buildLaunch(F, a, S, y) {
        var hw = S.w / 2, hl = S.l / 2, Y0 = y + 0.1, EV = y + 2.64, RL = 1.72, PLN = hex('#c4bca8'), LIN = hex('#b9bec1'), STL = hex('#5a5f66'), DW = 3.0, DH = 2.4;
        function wallZ(lz, x0, x1, opens) {   // a long side, along local x at lz: the block base and the cladding over it (outside, then its liner)
          var u = x0, sg = lz > 0 ? 1 : -1; (opens || []).concat([[x1, x1, 0]]).forEach(function (o) { [[u, o[0]]].forEach(function (s) { if (s[1] - s[0] < 0.01) return; var m = (s[0] + s[1]) / 2, ln = s[1] - s[0];
              box(F, a, m, lz, ln, 0.25, y - 0.05, y + 0.8, PLN, MT.concrete, 1); box(F, a, m, lz + sg * 0.06, ln, 0.08, y + 0.8, EV, OLV, CLAD, 1); box(F, a, m, lz - sg * 0.04, ln, 0.06, y + 0.8, EV, LIN, CLAD, 1); });
            if (o[1] > o[0]) { box(F, a, (o[0] + o[1]) / 2, lz + sg * 0.06, o[1] - o[0], 0.08, y + o[2], EV, OLV, CLAD, 1); box(F, a, (o[0] + o[1]) / 2, lz - sg * 0.04, o[1] - o[0], 0.06, y + o[2], EV, LIN, CLAD, 1); } u = o[1]; }); }
        wallZ(hl, -hw, hw, [[hw - 1.9, hw - 0.83, 2.1]]); wallZ(-hl, -hw, hw, []);
        // the gables: the land one whole, the river one round its roller door
        [[-hw, []], [hw, [[-DW - 0.1, DW + 0.1]]]].forEach(function (g) { var sg = g[0] > 0 ? 1 : -1, u = -hl;
          g[1].concat([[hl, hl]]).forEach(function (o) { if (o[0] - u > 0.01) { var m = (u + o[0]) / 2, ln = o[0] - u;
              box(F, a, g[0], m, 0.25, ln, y - 0.05, y + 0.8, PLN, MT.concrete, 1); box(F, a, g[0] + sg * 0.06, m, 0.08, ln, y + 0.8, EV, OLV, CLAD, 1); box(F, a, g[0] - sg * 0.04, m, 0.06, ln, y + 0.8, EV, LIN, CLAD, 1); }
            if (o[1] > o[0]) { box(F, a, g[0] + sg * 0.06, (o[0] + o[1]) / 2, 0.08, o[1] - o[0], y + DH + 0.1, EV, OLV, CLAD, 1); box(F, a, g[0] - sg * 0.04, (o[0] + o[1]) / 2, 0.06, o[1] - o[0], y + DH + 0.1, EV, LIN, CLAD, 1); } u = o[1]; });
          gableTri(F, 'x', g[0] + sg * 0.1, -hl, hl, hl, EV, RL, OLV, CLAD); gableTri(F, 'x', g[0] - sg * 0.07, -hl, hl, hl, EV, RL, LIN, CLAD); });
        var RF = gableRoof(F, a, 'x', EV, hw, hl, RL, 0.3, RFC), RA0 = Math.atan2(RL, hl);
        [-1, 1].forEach(function (sd) { var q = F(-0.5, sd * hl * 0.45), yy = EV + RL * 0.55; B.add(P.box(), M4.trs(q[0], yy + 0.04, q[1], a - Math.PI / 2, 1.6, 0.03, 2.4, 0, -sd * RA0), hex('#d9dedd', 0.15), MT.plastic); });   // (translucent rooflights)
        [-1, 1].forEach(function (sd) { box(F, a, 0, sd * (hl + 0.3), hw * 2 + 0.36, 0.03, EV - 0.25, RF.ye + 0.02, OLVD, MT.paint);
          var gq = F(0, sd * (hl + 0.36)); B.add(P.cyl(10, 1, 1, false), M4.trs(gq[0], RF.ye - 0.06, gq[1], a, 0.12, hw * 2 + 0.4, 0.12, 0, Math.PI / 2), OLVD, MT.plastic);
          [-1, 1].forEach(function (e) { var dq = F(e * (hw - 0.15), sd * (hl + 0.12)); B.add(P.cyl(8, 1, 1, true), M4.trs(dq[0], (y + RF.ye) / 2, dq[1], 0, 0.08, RF.ye - y, 0.08), OLVD, MT.plastic); }); });
        // the roller door's frame: its guides, the drum's box over the opening inside, the slats' bottom rail when it is up
        [-1, 1].forEach(function (sd) { box(F, a, hw - 0.05, sd * (DW + 0.06), 0.14, 0.12, y, y + DH + 0.1, STL, MT.metal, 1); });
        box(F, a, hw - 0.3, 0, 0.45, 2 * DW + 0.35, y + DH + 0.05, y + DH + 0.5, hex('#8a9096'), MT.metal); box(F, a, hw - 0.06, 0, 0.06, 2 * DW, y + DH, y + DH + 0.1, hex('#73797f'), MT.metal);
        // the door for people: black, shut, its frame
        box(F, a, hw - 1.365, hl + 0.11, 1.07, 0.06, y + 0.02, y + 2.1, hex('#141518'), MT.paint, 1); box(F, a, hw - 1.365, hl + 0.13, 1.2, 0.03, y + 2.1, y + 2.18, hex('#141518'), MT.paint);
        var hq = F(hw - 1.75, hl + 0.16); B.add(P.box(), M4.trs(hq[0], y + 1.05, hq[1], a, 0.12, 0.03, 0.03), hex('#c9ccd0'), MT.steel);
        // inside: the concrete floor, the steel frames (two portals and the gable posts), the purlins, the lights
        box(F, a, 0, 0, 2 * hw - 0.3, 2 * hl - 0.3, y + 0.1, y + 0.11, hex('#9c9a94'), MT.concrete);
        var RA = Math.atan2(RL, hl);
        [-1.75, 1.99].forEach(function (fx) { [-1, 1].forEach(function (sd) { box(F, a, fx, sd * (hl - 0.18), 0.2, 0.16, y + 0.1, EV, STL, MT.metal, 7);
            var rm = F(fx, sd * hl / 2), rl = Math.hypot(hl, RL); B.add(P.box(), M4.trs(rm[0], EV + RL / 2 - 0.15, rm[1], a - Math.PI / 2, rl, 0.22, 0.12, 0, -sd * RA), STL, MT.metal); }); });
        for (var pu = -2; pu <= 2; pu++) { var pz = pu * hl / 2.6, pyy = EV + RL * (1 - Math.abs(pz) / hl) - 0.12; box(F, a, 0, pz, 2 * hw - 0.2, 0.08, pyy - 0.12, pyy, hex('#7d838a'), MT.metal); }
        [-3.6, 0, 3.6].forEach(function (lx) { box(F, a, lx, 0, 1.3, 0.12, EV + RL - 0.5, EV + RL - 0.45, hex('#ffffff', 0.9), MT.paint); });
        // the six coaching launches on their trolleys, bows to the land, two rows of three; their outboards tilted up at the stern
        function launchBoat(cx, cz, k) {   // (cx: midships; bow tip at cx - 1.9, the outboard's cowl to cx + 2.1)
          var HUL = [hex('#eceeec'), hex('#e4e7e9'), hex('#eceeec'), hex('#dfe3e6'), hex('#eceeec'), hex('#e6e8e6')][k], FEN = hex('#2b2e31'), IN = hex('#9aa0a4'), b0 = y + 0.42, GL = MT.gloss || MT.paint;
          box(F, a, cx + 0.5, cz, 2.2, 1.55, b0, b0 + 0.55, HUL, GL);                                                   // (the hull, midships to the transom)
          box(F, a, cx - 1.0, cz, 0.8, 1.15, b0 + 0.06, b0 + 0.6, HUL, GL); box(F, a, cx - 1.65, cz, 0.5, 0.6, b0 + 0.14, b0 + 0.64, HUL, GL);   // (the bow, narrowing and rising)
          box(F, a, cx + 0.05, cz, 3.1, 1.62, b0 + 0.5, b0 + 0.6, FEN, MT.plastic); box(F, a, cx - 1.25, cz, 0.6, 1.22, b0 + 0.55, b0 + 0.64, FEN, MT.plastic);   // (the rubbing strake round the gunwale)
          box(F, a, cx + 0.45, cz, 2.2, 1.36, b0 + 0.6, b0 + 0.62, IN, MT.paint);                                          // (the cockpit floor seen over the side)
          box(F, a, cx + 0.2, cz, 0.5, 0.6, b0 + 0.62, b0 + 1.18, hex('#d8dcdf'), MT.plastic); box(F, a, cx - 0.03, cz, 0.06, 0.48, b0 + 1.03, b0 + 1.3, hex('#3d5a6e', 0.1), MT.glass);   // (the console, its screen)
          box(F, a, cx + 0.95, cz, 0.45, 0.75, b0 + 0.62, b0 + 0.95, hex('#13294b'), MT.fabric || MT.paint);              // (the seat)
          var oq = F(cx + 1.85, cz); B.add(P.box(), M4.trs(oq[0], b0 + 0.95, oq[1], a, 0.5, 0.4, 0.38, 0, 0.35), hex('#1c1d1f'), MT.plastic);   // (the outboard's cowl, tilted up)
          var lq = F(cx + 1.62, cz); B.add(P.box(), M4.trs(lq[0], b0 + 0.72, lq[1], a, 0.6, 0.1, 0.12, 0, 0.35), hex('#2a2b2e'), MT.metal);
          [-1, 1].forEach(function (e) { var wq = F(cx + 0.3, cz + e * 0.72); B.add(P.cyl(14, 1, 1, true), M4.trs(wq[0], y + 0.3, wq[1], a, 0.4, 0.16, 0.4, Math.PI / 2, 0), hex('#151515'), MT.plastic); });   // (the trolley's wheels)
          box(F, a, cx + 0.1, cz, 3.2, 0.9, y + 0.32, y + 0.42, hex('#8d949a'), MT.metal);
          var c0 = F(cx + 0.1, cz); cols.add(c0[0], c0[1], 2.0, 0.8, a, y, b0 + 0.7, 7); }
        var k6 = 0; [-1.9, 2.75].forEach(function (rx) { [1.85, 0, -1.85].forEach(function (rz) { launchBoat(rx, rz, k6++); }); });
        // along the walls: lifejackets on their pegs, red fuel cans, the workbench and its toolbox, shelving at the land end
        for (var lj = 0; lj < 8; lj++) box(F, a, -1.4 + lj * 0.42, -hl + 0.2, 0.32, 0.12, y + 1.25, y + 1.75, hex('#f06a1a'), MT.fabric || MT.paint);
        box(F, a, 0.07, -hl + 0.14, 3.6, 0.04, y + 1.78, y + 1.82, STL, MT.metal);
        var PSj = BC.PROPSYS && BC.PROPSYS.has && BC.PROPSYS.has('jerry');   // (v424: the fuel cans the real model, where it is here)
        [[-4.6, -3.7], [-4.2, -3.7], [-3.8, -3.7]].forEach(function (fc) { if (PSj) { var jq = F(fc[0], fc[1]); BC.PROPSYS.put('jerry', jq[0], y + 0.1, jq[1], a + Math.PI, 1); cols.add(jq[0], jq[1], 0.1, 0.18, a, y, y + 0.55, 7); } else box(F, a, fc[0], fc[1], 0.32, 0.2, y + 0.1, y + 0.5, hex('#c8202f'), MT.plastic, 7); });
        if (BC.PROPSYS && BC.PROPSYS.has('crate')) [[-4.5, -2.9, 0], [-4.5, -2.9, 0.27]].forEach(function (c4) { var q = F(c4[0], c4[1]); BC.PROPSYS.put(c4[2] ? 'crate3' : 'crate', q[0], y + 0.1 + c4[2], q[1], a, 1); });
        box(F, a, -hw + 0.5, 1.9, 0.7, 2.0, y + 0.85, y + 0.9, hex('#a77b52'), MT.wood, 7); [-0.75, 0.75].forEach(function (e) { box(F, a, -hw + 0.5, 1.9 + e * 0.95, 0.6, 0.06, y + 0.1, y + 0.85, STL, MT.metal); });
        if (BC.PROPSYS) { var tq = F(-hw + 0.5, 2.3); BC.PROPSYS.put('toolbox', tq[0], y + 0.9, tq[1], a + Math.PI / 2, 1); var sq = F(-hw + 0.45, -2.0); BC.PROPSYS.put('shelving', sq[0], y + 0.1, sq[1], a + Math.PI / 2, 1); cols.add(sq[0], sq[1], 0.3, 0.6, a, y, y + 1.9, 7); }
        // the slipway: a concrete apron out to the quay's edge, then the slip down into the river, between stone walls flaring out from the
        //  door's jambs (the plan's hatched stonework); galvanised railings along their tops as far as the water
        var LW = -26.65, qy = ground.apply(null, F(hw + 3.6, 0)), A0 = y + 0.02, A1 = Math.max(qy + 0.04, LW + 0.45), X1 = hw + 4.0, X2 = hw + 9.0, B1 = LW - 0.8;
        function slab(x0, y0, x1, y1, ww) { var m = F((x0 + x1) / 2, 0), sl = Math.atan2(y0 - y1, x1 - x0); B.add(P.box(), M4.trs(m[0], (y0 + y1) / 2 - 0.15, m[1], a, Math.hypot(x1 - x0, y0 - y1), 0.3, ww, 0, -sl), hex('#9d9a92'), MT.concrete);
          var N = Math.max(4, Math.ceil(Math.abs(y0 - y1) / 0.06)), st = (x1 - x0) / N;   // (underfoot: its slope as a run of shallow steps - you walk on it, and what lies on it lies on top)
          for (var k = 0; k < N; k++) { var cq = F(x0 + (k + 0.5) * st, 0), ty = y0 + (y1 - y0) * (k + 0.5) / N; cols.add(cq[0], cq[1], st / 2 + 0.01, ww / 2, a, ty - 0.6, ty, 3); }
          return sl; }
        slab(hw, A0, X1, A1, 2 * DW + 0.2); var sl2 = slab(X1, A1, X2, B1, 2 * DW + 0.2);
        for (var rb = 0; rb < 10; rb++) { var rx2 = X1 + 0.3 + rb * 0.45, rq = F(rx2, 0), ry = A1 - (rx2 - X1) * (A1 - B1) / (X2 - X1); B.add(P.box(), M4.trs(rq[0], ry + 0.012, rq[1], a, 0.06, 0.03, 2 * DW, 0, -sl2), hex('#8a8780'), MT.concrete); }   // (its grooves for grip)
        function wallTop(t) { var lx = hw + 0.35 + t * 8.4; return lx <= X1 ? y + 0.42 - (lx - hw) * 0.06 : Math.max(LW + 0.25, A1 + 0.36 - (lx - X1) * 0.34); }
        [-1, 1].forEach(function (sd) { var N = 10;
          for (var sw = 0; sw < N; sw++) { var t = (sw + 0.5) / N, lx = hw + 0.35 + t * 8.4, lz = sd * (DW + 0.38 + t * t * 1.6), yt = wallTop(t), q = F(lx, lz), ang = a - sd * Math.atan2(3.2 * t / 8.4, 1);
            B.add(P.box(), M4.trs(q[0], (yt + LW - 1.6) / 2, q[1], ang, 0.9, yt - LW + 1.6, 0.6), hex('#7d776c'), MT.rock); cols.add(q[0], q[1], 0.45, 0.3, ang, LW - 1.6, yt, 1);
            B.add(P.box(), M4.trs(q[0], yt + 0.03, q[1], ang, 0.92, 0.06, 0.64), hex('#8f897d'), MT.concrete); }   // (each length, its coping)
          for (var rs = 0; rs < 5; rs++) { var t0 = rs / 10, t1 = (rs + 1) / 10, p0 = F(hw + 0.35 + t0 * 8.4, sd * (DW + 0.38 + t0 * t0 * 1.6)), p1 = F(hw + 0.35 + t1 * 8.4, sd * (DW + 0.38 + t1 * t1 * 1.6));   // (the railing along its top)
            beam([p0[0], wallTop(t0) + 1.0, p0[1]], [p1[0], wallTop(t1) + 1.0, p1[1]], 0.05, hex('#b9bec2'), MT.steel); beam([p0[0], wallTop(t0) + 0.5, p0[1]], [p1[0], wallTop(t1) + 0.5, p1[1]], 0.035, hex('#b9bec2'), MT.steel);
            B.add(P.cyl(8, 1, 1, true), M4.trs(p0[0], wallTop(t0) + 0.53, p0[1], 0, 0.05, 1.0, 0.05), hex('#b9bec2'), MT.steel); } });
        BC.BOAT_LAUNCH = { x: S.x, z: S.z, a: a, y: y, hw: hw, hl: hl, door: { at: F(hw + 0.02, 0), w: 2 * DW, h: DH, a: a - Math.PI / 2 } };
      }
      SITES.boat.forEach(function (S) {
        var F = frame(S), a = S.a, y = ground(S.x, S.z), hw = S.w / 2, hl = S.l / 2;   // local +x faces the river
        if (S.kind === 'club' || S.kind === 'launch') for (var gu = -1; gu <= 1; gu += 0.5) for (var gv = -1; gv <= 1; gv += 0.5) { var gq = F(gu * hw, gv * hl); y = Math.max(y, ground(gq[0], gq[1])); }   // (v420: the floor clear of the ground everywhere under it - the yard falls to the river)
        box(F, a, 0, 0, S.w + 0.6, S.l + 0.6, y - 1.2, y + 0.1, hex('#9d9a92'), MT.concrete, 3);
        var ux = -Math.sin(a), uz = -Math.cos(a), nx = Math.cos(a), nz = -Math.sin(a);   // (along the river face, and out of it)
        if (S.kind === 'shed') {
          var Hh = 4.6, PLh = 1.2, BRK = hex('#cfc7b2');
          // walls: the buff brick base, the green cladding over it (the river face, the land face, the two gables), ribs on the cladding.
          //  (v192, from the club's own photographs: the base is buff brick - waist high along the river, up past the door heads on the
          //  downstream gable, the Northridge Boathouse end)
          // (v222: the upstream gable - the end facing the boathouse - stands open, the whole width between two corner piers, the
          //  cladding carried over it on a beam: you walk straight in among the racks)
          [[hw, 0, 0.3, S.l, PLh], [-hw, 0, 0.3, S.l, PLh], [0, hl, S.w, 0.3, 2.75]].forEach(function (w) {
            box(F, a, w[0], w[1], w[2], w[3], y, y + w[4], BRK, MT.brick, 1); box(F, a, w[0], w[1], w[2], w[3], y + w[4], y + Hh, GRN, CLAD, 1); });
          [-1, 1].forEach(function (sd) { box(F, a, sd * (hw - 0.3), -hl, 0.6, 0.3, y, y + PLh, BRK, MT.brick, 1); box(F, a, sd * (hw - 0.3), -hl, 0.6, 0.3, y + PLh, y + Hh, GRN, CLAD, 1); });
          box(F, a, 0, -hl, S.w, 0.3, y + 3.5, y + Hh, GRN, CLAD, 1); box(F, a, 0, -hl - 0.17, S.w - 1.2, 0.06, y + 3.42, y + 3.5, hex('#1d2622'), MT.metal);
          for (var gr0 = -hw + 0.3; gr0 < hw; gr0 += 0.3) box(F, a, gr0, -hl - 0.17, 0.12, 0.05, y + 3.5, y + Hh + (1 - Math.abs(gr0) / hw) * S.w * 0.11 - 0.1, RIB, MT.metal);
          boatRacks(F, a, S, y, hw, hl);
          BC.BOAT_SHED = { x: S.x, z: S.z, a: a, y: y, hw: hw, hl: hl };   // (v306: for js/play.js - its open end shut by a roller door till the shore is cleared)
          for (var gr = -hw + 0.3; gr < hw; gr += 0.3) box(F, a, gr, hl + 0.17, 0.12, 0.05, y + 2.75, y + Hh + (1 - Math.abs(gr) / hw) * S.w * 0.11 - 0.1, RIB, MT.metal);   // (the gable's cladding ribs)
          for (var r = -hl + 0.5; r < hl; r += 0.9) { box(F, a, hw + 0.17, r, 0.05, 0.12, y + PLh, y + Hh, RIB, MT.metal); box(F, a, -hw - 0.17, r, 0.05, 0.12, y + PLh, y + Hh, RIB, MT.metal); }
          // the downstream gable: a wide roller door the boats come out through; a door for people at the end of the river face
          box(F, a, -2.65, hl + 0.17, 3.9, 0.12, y, y + 2.7, DOOR, MT.metal); for (var dr = 0; dr < 8; dr++) box(F, a, -2.65, hl + 0.24, 3.9, 0.02, y + 0.15 + dr * 0.31, y + 0.18 + dr * 0.31, hex('#4a5155'), MT.metal);
          // (v222: the shed's door for people in its downstream gable - plain: the Northridge Boathouse's yellow-framed door, its grilled
          //  window and its name are on the boathouse, the clubhouse along the bank, not on this shed)
          box(F, a, 0.75, hl + 0.19, 1.15, 0.1, y, y + 2.25, hex('#3a4642'), MT.metal); box(F, a, 0.75, hl + 0.22, 0.95, 0.1, y, y + 2.15, hex('#1c1f22'), MT.metal);
          box(F, a, hw + 0.17, hl - 1.6, 0.1, 1.0, y, y + 2.15, hex('#22302a'), MT.metal);
          gableRoof(F, a, 'z', y + Hh, hw, hl, S.w * 0.11, 0.3, hex('#868c8f')); gableTri(F, 'z', hl + 0.02, -hw, hw, hw, y + Hh, S.w * 0.11, GRN, CLAD); gableTri(F, 'z', -hl - 0.02, -hw, hw, hw, y + Hh, S.w * 0.11, GRN, CLAD);
          var SRA = Math.atan2(S.w * 0.11, hw); for (var rl = 0; rl < 6; rl++) { var rq = F(hw * 0.45, -hl + 1.8 + rl * (S.l - 3.6) / 5); B.add(P.box(), M4.trs(rq[0], y + Hh + S.w * 0.11 * 0.55 + 0.03, rq[1], a, 2.0, 0.03, 1.1, 0, -SRA), hex('#e6ebea', 0.15), MT.plastic); }   // (its rooflights, in the river slope)
          // the name, and the oars over it
          if (ctx.font) { var pb = F(hw + 0.2, -0.8); ctx.font('ENNISKILLEN ROYAL BOAT CLUB', pb, ux, uz, nx, nz, y + 2.15, 0.36, GOLD, { res: 36 }); }
          var BL = [hex('#151515'), hex('#f2c230'), hex('#c8202f')];
          // (the photographs: the oars stand blade-up in a rack against the wall at the Northridge end of the river face, a few with
          //  maroon blades leaning further along)
          for (var o = 0; o < 14; o++) { var oz = hl - 0.9 - o * 0.17, lean = 0.12 + 0.03 * (o % 3), oc = F(hw + 0.35 + lean * 0.5, oz);
            B.add(BC.P.box(), M4.trs(oc[0], y + 1.85, oc[1], a, 0.04, 3.6, 0.04), hex('#e8e2d0'), MT.wood);
            B.add(BC.P.box(), M4.trs(oc[0] + nx * 0.02, y + 3.85, oc[1] + nz * 0.02, a, 0.03, 0.5, 0.2), BL[0], MT.paint);
            B.add(BC.P.box(), M4.trs(oc[0] + nx * 0.035, y + 3.95, oc[1] + nz * 0.035, a, 0.02, 0.1, 0.2), BL[1 + (o % 2)], MT.paint); }
          box(F, a, hw + 0.4, hl - 2.0, 0.08, 2.6, y + 1.2, y + 1.26, hex('#3a3f44'), MT.metal);   // (the rack's rail)
          for (var o2 = 0; o2 < 3; o2++) { var oc2 = F(hw + 0.45, -2.2 - o2 * 0.22);
            B.add(BC.P.box(), M4.trs(oc2[0], y + 1.85, oc2[1], a, 0.04, 3.6, 0.04), hex('#e8e2d0'), MT.wood);
            B.add(BC.P.box(), M4.trs(oc2[0] + nx * 0.02, y + 3.85, oc2[1] + nz * 0.02, a, 0.03, 0.5, 0.2), hex('#7a1f2b'), MT.paint); }
        } else if (S.kind === 'club') buildClub(F, a, S, y);   // (v420: js above - the changing facility and the launch house as drawn)
        else buildLaunch(F, a, S, y);
      });
      // the hard standing between the sheds and the water, the pontoon on the river and the gangway down to it
      // (the yard, v190: its frame on the quay as the level-21 aerial shows it - local x out to the river, the quay's edge at x = 8.1,
      //  the floating pontoon 2.7 m wide along it with the boats tied at its outer edge, a blue landing stage past its south end;
      //  js/world.js keeps the water under the pontoon, js/play.js walks the crew along it)
      var Fy = frame(YARD), A = YARD.a, CONC = hex('#a9a69e'), DECK = hex('#7d7a74');
      box(Fy, A, 2.55, 3.5, 11.1, 63, y0 - 1.4, y0 + 0.05, CONC, MT.concrete, 3);   // the quay and the hard standing in front of the buildings
      box(Fy, A, -9.5, -0.75, 13, 20.5, y0 - 1.2, y0 + 0.04, CONC, MT.concrete, 3);   // and back between the clubhouse and the boat shed
      box(Fy, A, 9.45, 2, 2.7, 58, LW - 0.35, LW + 0.32, DECK, MT.concrete, 3);   // the pontoon
      box(Fy, A, 10.75, 2, 0.12, 58, LW + 0.25, LW + 0.42, hex('#2b2b2b'), MT.metal);   // (its rubbing strip)
      for (var p = 0; p < 10; p++) { var pq = Fy(10.95, -25 + p * 6); B.add(P.cyl(8, 1, 1, true), M4.trs(pq[0], LW + 0.3, pq[1], 0, 0.24, 3.0, 0.24), hex('#4d5257'), MT.metal); }
      for (var g = 0; g < 6; g++) box(Fy, A, 9.45, -3 + g * 1.0, 2.2, 1.02, LW - 0.2, y0 - g * (y0 - LW - 0.3) / 6, hex('#8a6a4a'), MT.wood, 3);   // the gangway down onto it
      box(Fy, A, 10.1, 33.75, 4.0, 4.5, LW - 0.3, LW + 0.3, hex('#2f6f9f'), MT.paint, 3);   // the blue landing stage
      // (v424) lifebuoys on their posts at the quay's edge, old tyres hung along the pontoon's outer side as fenders (Poly Haven, CC0)
      if (BC.PROPSYS && BC.PROPSYS.has('lifebuoy')) [-20, 2, 24].forEach(function (z) { box(Fy, A, 7.7, z, 0.1, 0.1, y0, y0 + 1.45, hex('#3a3f44'), MT.metal, 1); var q = Fy(7.8, z); BC.PROPSYS.put('lifebuoy', q[0], y0 + 0.6, q[1], A, 1); });
      if (BC.PROPSYS && BC.PROPSYS.has('tyre')) for (var ty = 0; ty < 9; ty++) { var tq = Fy(10.9, -22 + ty * 6); BC.PROPSYS.put('tyre', tq[0], LW - 0.25, tq[1], A, 1); }
      // boats on their racks on the hard standing between the clubhouse and the shed: long, slim shells, two tiers
      for (var r = 0; r < 6; r++) { var by = y0 + 0.8 + Math.floor(r / 3) * 0.55; box(Fy, A, 3.0 + (r % 3) * 1.4, 0, 0.45, 12.5, by, by + 0.28, [hex('#f0efe9'), hex('#e3c542'), hex('#2d5f9a')][r % 3], MT.paint); }
      [-6, 6].forEach(function (o) { box(Fy, A, 4.4, o, 4.6, 0.08, y0 + 0.75, y0 + 0.8, hex('#5a5f66'), MT.metal); box(Fy, A, 4.4, o, 0.08, 0.08, y0, y0 + 1.6, hex('#5a5f66'), MT.metal, 1); });
    })();

    // distance from Castle Lane's centreline (nothing solid within its 2.3 m half-width plus a margin)
    function laneDist(x, z) { var L = (BC.SITE && BC.SITE.castleLane) || [], best = 1e9;
      for (var i = 0; i < L.length - 1; i++) { var p = L[i], q = L[i + 1], dx = q[0] - p[0], dz = q[1] - p[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / l2));
        best = Math.min(best, Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t)); } return best; }
    // a strip along Castle Lane on its field (west) side, from o0 to o1 metres beyond the lane's edge, between two z's
    function laneSide(zA, zB, o0, o1, lift, col, mat) {
      var L = (BC.SITE && BC.SITE.castleLane) || [], HW = 2.3;
      for (var i = 0; i < L.length - 1; i++) { var p = L[i], q = L[i + 1], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz);
        if (l < 0.01 || Math.max(p[1], q[1]) < Math.min(zA, zB) || Math.min(p[1], q[1]) > Math.max(zA, zB)) continue;
        var nx = -dz / l, nz = dx / l; if (nx > 0) { nx = -nx; nz = -nz; }
        var n = Math.ceil(l / 1.5);
        for (var k = 0; k < n; k++) { var t = (k + 0.5) / n, cx = p[0] + dx * t, cz = p[1] + dz * t; if (cz < Math.min(zA, zB) || cz > Math.max(zA, zB)) continue;
          var o = HW + (o0 + o1) / 2, X = cx + nx * o, Z = cz + nz * o, g = ground(X, Z);
          B.add(BC.P.box(), M4.trs(X, g + lift / 2, Z, Math.atan2(-dz, dx), l / n + 0.05, lift + 0.1, o1 - o0), col, mat); } }
    }

    // ---------- the rugby pitches (three on one levelled field, from OpenStreetMap and the aerial) and their pavilion ----------
    (function () {
      var WH = hex('#f4f4f0');
      SITES.pitches.forEach(function (S, k) {
        var F = frame(S), a = S.a, y = S.y + 0.02;   // (v336: the lines painted on the turf - a hair above it, not 4.5 cm sticks lying on it)
        function ln(lx0, lz0, lx1, lz1, dash) {   // a painted line (dashed if asked)
          var L = Math.hypot(lx1 - lx0, lz1 - lz0), ang = a - Math.atan2(lz1 - lz0, lx1 - lx0) + Math.PI / 2, n = dash ? Math.floor(L / 3) : 1;
          for (var i = 0; i < n; i++) { var t0 = dash ? i / n : 0, t1 = dash ? t0 + 0.5 / n : 1, tm = (t0 + t1) / 2;
            box(F, ang, lx0 + (lx1 - lx0) * tm, lz0 + (lz1 - lz0) * tm, 0.12, L * (t1 - t0), y - 0.014, y, WH, MT.grass); }   // (matt: white paint on grass, the blades' grain and the mowing stripes through it)
        }
        var X = S.X, Z = S.Z, G = S.G;   // (senior: 70 m wide, 100 m between the try lines; the middle pitch a junior one)
        ln(-X, -Z - G, -X, Z + G); ln(X, -Z - G, X, Z + G);
        [-Z - G, -Z, -Z + 0.22 * 2 * Z, 0, Z - 0.22 * 2 * Z, Z, Z + G].forEach(function (z) { ln(-X, z, X, z); });
        [-10, 10].forEach(function (z) { ln(-X, z, X, z, true); });
        [-X + 5, -X + 15, X - 15, X - 5].forEach(function (x) { ln(x, -Z + 5, x, Z - 5, true); });
        [-Z + 5, Z - 5].forEach(function (z) { ln(-X + 5, z, X - 5, z, true); });
        [-Z, Z].forEach(function (zg) {   // H posts: uprights 5.6 m apart, crossbar at 3 m, padded at the foot
          [-2.8, 2.8].forEach(function (o) { var c = F(o, zg); B.add(P.cyl(20, 1, 1, true), M4.trs(c[0], y + 6, c[1], 0, 0.12, 12, 0.12), WH, MT.paint);   // (v428: round, not faceted)
            B.add(P.cyl(20, 1, 1, true), M4.trs(c[0], y + 0.9, c[1], 0, 0.42, 1.8, 0.42), hex(k % 2 ? '#c8202f' : '#1d3f8f'), MT.fabric || MT.paint);
            [0.06, 1.74].forEach(function (h) { B.add(P.cyl(20, 1, 1, true), M4.trs(c[0], y + h, c[1], 0, 0.43, 0.035, 0.43), hex('#f2f2ee'), MT.fabric || MT.paint); });   // (the pad's white piping)
            cols.add(c[0], c[1], 0.2, 0.2, 0, y, y + 12, 1); });
          (function () { var c0 = F(0, zg); B.add(P.cyl(20, 1, 1, true), M4.trs(c0[0], y + 3.0, c0[1], a, 0.11, 5.6, 0.11, 0, Math.PI / 2), WH, MT.paint); })();   // (the crossbar, a round tube)
        });
      });
      // the pavilion and its lay-by on Castle Lane (traced from the aerial photograph; see SITES.pavilion)
      (function () {
        var S = SITES.pavilion, F = frame(S), a = S.a, y0 = S.y, REN = hex('#ddd6c6'), PLN = hex('#8f8a80'), BRN = hex('#6c4f40'), WHT = hex('#e8e4da'),
          CAB = hex('#93a6b0'), CABR = hex('#a9bbc4'), DOOR = hex('#2f4a5e'), GLZ = hex('#26323c'), GRAV = hex('#a59d8b'), TIM = hex('#7a5b3e');
        // the gravel lay-by along the lane, north of the building (cars pull in off the lane; the way onto the pitches)
        laneSide(S.z - 27 * Math.cos(a) - 2, S.z - 1.5 * Math.cos(a), 0.05, 5.0, 0.075, GRAV, MT.sand);   // (from the lane's edge, never over it)
        // ---- (v422) the new rugby clubhouse, in place of the old pavilion (its brown-roofed clubroom, the white flat-roofed changing
        //  rooms and the steel kit cabin): one single-storey building in the boat club's architecture - pale render on a blue-black brick
        //  plinth, a profiled-sheet gable roof with its ridge along the lane, the gables clad above the eaves - in the school's navy, a
        //  red-framed entrance in a covered porch at the lay-by corner; squared to the lane and the touchline (SITES.clubhouse), 3 m off
        //  the touchline. Inside, from the lay-by end: the clubroom for match teas (the kitchen's glazed servery onto it), the kitchen, the
        //  office, the first-aid room with its own door to the pitch; a home and an away changing room - each benched for a matchday 23,
        //  with six showers and its toilets, its door out to the pitch under a canopy with a boot-wash trough, a boot scraper and an
        //  outside tap by it - and between them the staff and referees' changing room with its own shower; a corridor down the lane side,
        //  the fire exit at its end; and against the far gable, a lower garage-like lock-up for the training kit behind a roller door.
        //  Plan metres: X along the lane from the lay-by gable, Y across from the pitch face
        (function () {
          var CH = SITES.clubhouse, F = frame(CH), a = CH.a;
          var D = 12.0, L = 29.0, y = y0, Y0 = y + 0.12, YC = Y0 + 2.6, WP = y + 3.0, RISE = 2.5, SOF = y + 2.5, GB = y - 0.05,
            REN = hex('#c9cbc6'), PLB = hex('#2b2d33'), NAV = hex('#1f2b46'), NAVD = hex('#161e33'), RED = hex('#c8202f'), RFG = hex('#464b52'),
            WHT = hex('#eeece6'), WET = hex('#e3e9ea'), TIL = hex('#dce4e7'), CEIL = hex('#f2f0ea'), ALU = hex('#2f343a'), GLZ = hex('#6f8798'),
            SILL = hex('#a9aaa5'), DOORC = hex('#8f9aa3'), LITE = hex('#ffffff', 0.9), BLKC = hex('#c6bfae'), STEEL = hex('#c3c8cc'), TR = hex('#8f979e'),
            FAB = MT.fabric || MT.paint, MD = BC.MODELS, XM = 40.375;   // (the away suite is the home suite turned over: X -> 40.375 - X, its end wall the far gable)
          function lxz(X, Yp) { return [-8.0 + Yp, -1.0 + X]; }
          function at(X, Yp) { var q = lxz(X, Yp); return F(q[0], q[1]); }
          function pb(X0, X1, Ya, Yb, h0, h1, col, mat, kind) { var q = lxz((X0 + X1) / 2, (Ya + Yb) / 2); box(F, a, q[0], q[1], Math.abs(Yb - Ya), Math.abs(X1 - X0), h0, h1, col, mat, kind); }
          function pb2(ax, p0, p1, q0, q1, h0, h1, col, mat, kind) { if (ax === 'X') pb(p0, p1, q0, q1, h0, h1, col, mat, kind); else pb(q0, q1, p0, p1, h0, h1, col, mat, kind); }
          function face(c, m, b, t, pl) { return { c: c, m: m, b: b, t: t, pl: pl }; }
          var OUT = face(REN, MT.render, GB, WP, 1), OUTS = face(REN, MT.render, GB, SOF, 1), BLK = face(BLKC, MT.brick, GB, SOF, 0);
          function inn(c, m) { return face(c, m || MT.plaster, Y0, YC); }
          var HI = function (u0, u1) { return [u0, u1, 1.6, 2.15, 'w']; }, HI2 = function (u0, u1) { return [u0, u1, 1.85, 2.35, 'w']; }, LO = function (u0, u1) { return [u0, u1, 0.85, 2.15, 'w']; };
          // a wall along X at Y = c (ax 'X') or along Y at X = c (ax 'Y') - as the boat club's (its faces fa towards the smaller
          //  coordinate, fb the larger; openings [u0, u1, sill, head, 'w' | 'd' | 'o', trim]; out: which side is outdoors, for the sills)
          function wall(ax, c, u0, u1, th, fa, fb, opens, out) {
            var FS = fb ? [[fa, c - th / 4, th / 2], [fb, c + th / 4, th / 2]] : [[fa, c, th]], os = (opens || []).slice().sort(function (p, q) { return p[0] - q[0]; });
            function seg(p0, p1, v0, v1, f) { if (p1 - p0 < 0.004 || v1 - v0 < 0.004) return; var q0 = f[1] - f[2] / 2, q1 = f[1] + f[2] / 2, P = f[0];
              if (P.pl && v0 < y + 0.3) { pb2(ax, p0, p1, q0, q1, v0, Math.min(v1, y + 0.3), PLB, MT.brick, 1); v0 = Math.min(v1, y + 0.3); if (v1 - v0 < 0.004) return; }
              pb2(ax, p0, p1, q0, q1, v0, v1, P.c, P.m, 1); }
            FS.forEach(function (f) { var u = u0, P = f[0];
              os.forEach(function (o) { seg(u, o[0], P.b, P.t, f); seg(o[0], o[1], P.b, Math.max(P.b, Y0 + o[2]), f); seg(o[0], o[1], Math.min(P.t, Y0 + o[3]), P.t, f); u = o[1]; });
              seg(u, u1, P.b, P.t, f); });
            os.forEach(function (o) { var m = (o[0] + o[1]) / 2, ln = o[1] - o[0], s0 = Y0 + o[2], s1 = Y0 + o[3];
              if (o[4] === 'w') {
                pb2(ax, o[0], o[1], c - 0.015, c + 0.015, s0, s1, GLZ, MT.glass, 2);
                [[o[0], o[0] + 0.06], [o[1] - 0.06, o[1]]].concat(ln > 1.4 ? [[m - 0.03, m + 0.03]] : []).forEach(function (j) { pb2(ax, j[0], j[1], c - 0.05, c + 0.05, s0, s1, ALU, MT.paint); });
                pb2(ax, o[0], o[1], c - 0.05, c + 0.05, s1 - 0.06, s1, ALU, MT.paint); pb2(ax, o[0], o[1], c - 0.05, c + 0.05, s0, s0 + 0.06, ALU, MT.paint);
                if (out) { pb2(ax, o[0] - 0.05, o[1] + 0.05, c + out * th / 2 - (out > 0 ? 0 : 0.1), c + out * th / 2 + (out > 0 ? 0.1 : 0), s0 - 0.06, s0, SILL, MT.concrete);
                  pb2(ax, o[0], o[1], c - out * th / 2 - (out > 0 ? 0.16 : 0), c - out * th / 2 + (out > 0 ? 0 : 0.16), s0 - 0.03, s0, WHT, MT.paint); } }
              else if (o[4] === 'd') { var tc = o[5] || WHT;
                [-1, 1].forEach(function (sd) { var fq = c + sd * (th / 2 + 0.01);
                  pb2(ax, o[0] - 0.07, o[0], fq - 0.012, fq + 0.012, Y0, s1 + 0.07, tc, MT.paint); pb2(ax, o[1], o[1] + 0.07, fq - 0.012, fq + 0.012, Y0, s1 + 0.07, tc, MT.paint);
                  pb2(ax, o[0], o[1], fq - 0.012, fq + 0.012, s1, s1 + 0.07, tc, MT.paint); });
                pb2(ax, o[0], o[0] + 0.02, c - th / 2, c + th / 2, Y0, s1, tc, MT.paint); pb2(ax, o[1] - 0.02, o[1], c - th / 2, c + th / 2, Y0, s1, tc, MT.paint); pb2(ax, o[0], o[1], c - th / 2, c + th / 2, s1 - 0.02, s1, tc, MT.paint); } });
          }
          function yaw(dir) { return dir === '+Y' ? a : dir === '-Y' ? a + Math.PI : dir === '+X' ? a - Math.PI / 2 : a + Math.PI / 2; }   // (a model's front, its +x)
          function putM(mdl, X, Yp, h, ang) { var q = at(X, Yp); MD.place(B, hex, MT, mdl, q[0], h, q[1], ang); }
          function solidAt(X, Yp, wX, wY, h, kind) { var q = at(X, Yp); cols.add(q[0], q[1], wY / 2, wX / 2, a, Y0, Y0 + h, kind || 7); }
          function lamp(X0, X1, Ya, Yb) { pb(X0, X1, Ya, Yb, YC - 0.012, YC - 0.004, LITE, MT.paint); }
          function cyl(X, Yp, h0, h1, r, col, mat, seg) { var q = at(X, Yp); B.add(P.cyl(seg || 12, 1, 1, true), M4.trs(q[0], (h0 + h1) / 2, q[1], 0, r * 2, h1 - h0, r * 2), col, mat); }
          function chair(X, Yp, dir, col) {   // a plain stacking chair, its back away from the way it faces (v424: the white plastic one, where its model is here)
            if (HAS('monobloc')) { var mq = at(X, Yp); PS.put('monobloc', mq[0], Y0, mq[1], yaw(dir), 1); solidAt(X, Yp, 0.5, 0.5, 0.45); return; }
            var o = dir === '+Y' ? [0, -0.2] : dir === '-Y' ? [0, 0.2] : dir === '+X' ? [-0.2, 0] : [0.2, 0];
            pb(X - 0.22, X + 0.22, Yp - 0.22, Yp + 0.22, Y0 + 0.44, Y0 + 0.48, col, MT.plastic, 7);
            pb(X + o[0] - (o[0] ? 0.02 : 0.22), X + o[0] + (o[0] ? 0.02 : 0.22), Yp + o[1] - (o[1] ? 0.02 : 0.22), Yp + o[1] + (o[1] ? 0.02 : 0.22), Y0 + 0.48, Y0 + 0.9, col, MT.plastic);
            pb(X - 0.02, X + 0.02, Yp - 0.02, Yp + 0.02, Y0, Y0 + 0.44, hex('#3a3f44'), MT.metal); }
          function table(X0, X1, Ya, Yb, col) { pb(X0, X1, Ya, Yb, Y0 + 0.72, Y0 + 0.76, col, MT.wood, 7);
            [[X0 + 0.1, Ya + 0.1], [X1 - 0.1, Ya + 0.1], [X0 + 0.1, Yb - 0.1], [X1 - 0.1, Yb - 0.1]].forEach(function (l) { pb(l[0] - 0.03, l[0] + 0.03, l[1] - 0.03, l[1] + 0.03, Y0, Y0 + 0.72, hex('#3a3f44'), MT.metal); }); }
          // the suites: s along X from the suite's outer wall's inside face (home: the first-aid room's wall; away: the far gable)
          function sx(m, s) { return m ? 28.7 - s : 11.675 + s; }
          function pbs(m, s0, s1, Ya, Yb, h0, h1, col, mat, kind) { var p = sx(m, s0), q = sx(m, s1); pb(Math.min(p, q), Math.max(p, q), Ya, Yb, h0, h1, col, mat, kind); }
          function ws(m, s, Ya, Yb, th, fLo, fHi, opens) { wall('Y', sx(m, s), Ya, Yb, th, m ? fHi : fLo, m ? fLo : fHi, opens, 0); }   // (a wall across the suite at s: fLo faces smaller s)
          function sOpen(m, o) { var p = sx(m, o[0]), q = sx(m, o[1]); return [Math.min(p, q), Math.max(p, q)].concat(o.slice(2)); }
          function yawS(m, dir) { return yaw(m && dir === '+X' ? '-X' : m && dir === '-X' ? '+X' : dir); }

          // ---- the slab, the floors, the ceilings ----
          pb(0, L, 0, D, y - 0.3, Y0, hex('#b4ae9f'), MT.concrete, 3);
          pb(0.02, 2.2, 6.45, 11.98, Y0, Y0 + 0.008, hex('#b9b2a2'), MT.paving);                       // (the porch: buff paving)
          pb(0.3, 7.925, 0.3, 6.34, Y0, Y0 + 0.012, hex('#9a7a55'), MT.wood);                           // the clubroom
          pb(8.075, 11.525, 0.3, 6.34, Y0, Y0 + 0.012, hex('#a3acb1'), MT.safety);                     // the first-aid room
          pb(2.26, 5.2, 6.46, 11.7, Y0, Y0 + 0.012, hex('#7d858c'), MT.safety); pb(5.2, L - 0.3, 10.46, 11.7, Y0, Y0 + 0.012, hex('#7d858c'), MT.safety);   // the lobby, the corridor
          pb(5.275, 8.94, 6.46, 10.34, Y0, Y0 + 0.012, hex('#8e4a3a'), MT.tile);                       // the kitchen: red quarry tiles
          pb(9.06, 11.525, 6.46, 10.34, Y0, Y0 + 0.012, hex('#5d6670'), MT.carpetT);                    // the office
          pb(3.46, 5.125, 6.46, 8.34, Y0, Y0 + 0.012, hex('#c4ced2'), MT.tile);                        // the toilet off the lobby
          pb(0.3, 2.2, 0.3, 6.34, YC, YC + 0.04, CEIL, MT.ceilPlain, 4); pb(2.2, L - 0.3, 0.3, 11.7, YC, YC + 0.04, CEIL, MT.ceilPlain, 4);

          // ---- the outside walls ----
          wall('X', 0.15, 0, 8.0, 0.3, OUT, inn(WHT), [LO(0.8, 3.2), [3.6, 5.2, 0, 2.1, 'd', NAV], LO(5.6, 7.6)], -1);   // the pitch face: the clubroom's windows and doors,
          wall('X', 0.15, 8.0, 11.6, 0.3, OUT, inn(WHT), [HI(8.3, 9.1), [9.3, 10.3, 0, 2.1, 'd', NAV], HI(10.5, 11.3)], -1);   //  the first-aid room's,
          [0, 1].forEach(function (m) { var o = [HI2(0.6, 2.6), [3.0, 4.0, 0, 2.1, 'd', NAV], HI2(4.4, 6.4)].map(function (q) { return sOpen(m, q); });
            wall('X', 0.15, m ? 21.775 : 11.6, m ? L : 18.6, 0.3, OUT, inn(WET), o, -1); });            //  the changing rooms' doors and high windows,
          wall('X', 0.15, 18.6, 21.775, 0.3, face(NAV, CLAD, GB, WP, 1), inn(TIL, MT.tile), [HI(19.3, 20.9)], -1);   //  the staff room's bay, clad in the navy sheet
          wall('X', 11.85, 2.2, L, 0.3, inn(WHT), OUT, [HI(2.9, 4.6), HI(6.6, 8.0), HI(12.6, 14.0), HI(19.4, 20.8), HI(25.4, 26.8)], 1);   // the lane face: the lobby's and the corridor's high windows
          wall('Y', 0.15, 0, 6.4, 0.3, OUTS, inn(WHT), [LO(1.0, 5.4)], -1);                             // the lay-by gable: the clubroom's window
          wall('Y', L - 0.15, 0, D, 0.3, inn(WET), OUTS, [[10.6, 11.5, 0, 2.1, 'd', NAV]], 1);          // the far gable: the fire exit
          // the porch: a recess at the lane corner of the lay-by gable - the lobby's glazed door in its red frame
          wall('X', 6.4, 0, 2.2, 0.18, inn(WHT), BLK, [], 1);
          wall('Y', 2.2, 6.4, 12.0, 0.12, BLK, inn(WHT), [[9.4, 10.4, 0, 2.1, 'd', RED], [10.5, 11.7, 0.1, 2.1, 'w']], -1);
          pb(0, 2.2, 6.4, 12.0, SOF - 0.03, SOF, hex('#e9e7e1'), MT.paint, 4);
          var cq0 = at(0.2, 11.8); B.add(P.cyl(16, 1, 1, true), M4.trs(cq0[0], (GB + SOF) / 2, cq0[1], 0, 0.22, SOF - GB, 0.22), hex('#d3d5d1'), MT.paint); cols.add(cq0[0], cq0[1], 0.11, 0.11, a, GB, SOF, 1);
          pb(1.1, 2.1, 9.4, 10.4, Y0 + 0.008, Y0 + 0.02, hex('#1d1e20'), MT.carpet);                    // (the mat outside the door)

          // ---- the gables, the eaves and the roof (as the boat club's, in navy) ----
          var Fc = function (lx, lz) { return F(lx - 2.0, lz + 13.5); };   // (the building's middle)
          pb(-0.02, 0.3, 0, D, SOF, WP, NAV, CLAD, 1); pb(L - 0.3, L + 0.02, 0, D, SOF, WP, NAV, CLAD, 1);
          gableTri(Fc, 'z', -L / 2 - 0.02, -D / 2, D / 2, D / 2, WP, RISE, NAV, CLAD); gableTri(Fc, 'z', L / 2 + 0.02, -D / 2, D / 2, D / 2, WP, RISE, NAV, CLAD);
          var RF = gableRoof(Fc, a, 'z', WP, D / 2, L / 2, RISE, 0.45, RFG);
          [-1, 1].forEach(function (sd) {   // the fascias, the soffits, the gutters, a downpipe at each corner
            box(Fc, a, sd * (D / 2 + 0.42), 0, 0.06, L + 0.5, SOF - 0.02, RF.ye + 0.04, NAV, CLAD); box(Fc, a, sd * (D / 2 + 0.2), 0, 0.4, L + 0.5, SOF - 0.02, SOF, hex('#e9e7e1'), MT.paint);
            var gq = Fc(sd * (D / 2 + 0.53), 0); B.add(P.cyl(10, 1, 1, false), M4.trs(gq[0], RF.ye - 0.01, gq[1], a - Math.PI / 2, 0.12, L + 0.5, 0.12, 0, Math.PI / 2), NAVD, MT.plastic);
            [-1, 1].forEach(function (e) { var dq = Fc(sd * (D / 2 + 0.12), e * (L / 2 - 0.15)); B.add(P.cyl(8, 1, 1, true), M4.trs(dq[0], (GB + RF.ye) / 2, dq[1], 0, 0.08, RF.ye - GB, 0.08), NAVD, MT.plastic); }); });
          [-1, 1].forEach(function (e) { [-1, 1].forEach(function (sd) {   // (the barge boards)
            var len = Math.hypot(D / 2 + 0.45, RISE * (D / 2 + 0.45) / (D / 2)), mid = Fc(sd * (D / 4 + 0.22), e * (L / 2 + 0.27));
            B.add(P.box(), M4.trs(mid[0], (RF.yr + RF.ye) / 2 - 0.08, mid[1], a, len, 0.2, 0.04, 0, -sd * Math.atan2(RISE, D / 2)), NAVD, MT.paint); }); });
          // rooflights in the pitch slope: one over the clubroom, one over each changing room, the light well's opening under each
          var TH = Math.atan2(RISE, D / 2);
          [4.0, sx(0, 3.4), sx(1, 3.4)].forEach(function (X) { var lxm = -2.8, yy = WP + RISE * (1 - 2.8 / (D / 2)), q = Fc(lxm, X - 14.5);
            B.add(P.box(), M4.trs(q[0], yy + 0.05, q[1], a, 1.55, 0.08, 1.2, 0, TH), ALU, MT.paint); B.add(P.box(), M4.trs(q[0], yy + 0.1, q[1], a, 1.45, 0.02, 1.1, 0, TH), hex('#7f97a6'), MT.glass);
            lamp(X - 0.55, X + 0.55, 2.6, 3.9); });

          // ---- outside: lights, canopies over the doors to the pitch, the boot-wash troughs, boot scrapers, outside taps and hose reels,
          //  the paved terrace in front of the clubroom, picnic tables by the gable, the defibrillator in the porch ----
          var PS = BC.PROPSYS, HAS = function (k) { return !!(PS && PS.has && PS.has(k)); };   // (v424: the real models where they are here - js/props.js)
          function bulk(X, Yp, h) { if (HAS('walllamp')) { var wq = at(X, -0.05); PS.put('walllamp', wq[0], y + h - 0.15, wq[1], yaw('-Y'), 1); return; } var q = at(X, Yp); B.add(P.cyl(16, 1, 1, true), M4.trs(q[0], y + h, q[1], a + Math.PI / 2, 0.24, 0.07, 0.24, 0, Math.PI / 2), hex('#1a1b1d'), MT.metal); }
          function canopy(Xd, w) { pb(Xd - w / 2, Xd + w / 2, -1.15, 0.0, y + 2.3, y + 2.38, NAV, MT.metal, 4);
            [-1, 1].forEach(function (e) { var p0 = at(Xd + e * (w / 2 - 0.1), 0.0), p1 = at(Xd + e * (w / 2 - 0.1), -0.9); beam([p0[0], y + 1.75, p0[1]], [p1[0], y + 2.3, p1[1]], 0.04, NAVD, MT.metal); }); bulk(Xd, -0.04, 2.2); }
          function scraper(X, Yp) {   // a boot scraper: a steel tray, brushes on both sides and under, and a scraping blade
            pb(X - 0.25, X + 0.25, Yp - 0.2, Yp + 0.2, GB, GB + 0.05, hex('#2b2e33'), MT.metal, 7);
            [-1, 1].forEach(function (e) { pb(X + e * 0.2 - 0.04, X + e * 0.2 + 0.04, Yp - 0.18, Yp + 0.18, GB + 0.05, GB + 0.3, hex('#141517'), FAB); pb(X + e * 0.2 - 0.05, X + e * 0.2 + 0.05, Yp - 0.19, Yp + 0.19, GB + 0.3, GB + 0.34, TR, MT.steel); });
            pb(X - 0.15, X + 0.15, Yp - 0.16, Yp + 0.16, GB + 0.05, GB + 0.11, hex('#141517'), FAB); pb(X - 0.16, X + 0.16, Yp - 0.01, Yp + 0.01, GB + 0.11, GB + 0.16, TR, MT.steel); }
          function tap(X, h) {   // an outside tap on its backplate, a hose reel on the wall beside it
            pb(X - 0.07, X + 0.07, -0.02, 0.0, y + h - 0.08, y + h + 0.08, TR, MT.steel); pb(X - 0.015, X + 0.015, -0.1, -0.02, y + h - 0.01, y + h + 0.02, hex('#b48a3c'), MT.metal);
            pb(X - 0.02, X + 0.02, -0.11, -0.08, y + h - 0.06, y + h, hex('#b48a3c'), MT.metal); pb(X - 0.04, X + 0.04, -0.06, -0.02, y + h + 0.04, y + h + 0.07, RED, MT.plastic);
            if (HAS('hosereel')) { var hr = at(X + 0.55, -0.115); PS.put('hosereel', hr[0], y + h - 0.2, hr[1], yaw('-Y'), 1); return; }
            var rq = at(X + 0.55, -0.12); B.add(P.cyl(16, 1, 1, true), M4.trs(rq[0], y + h + 0.1, rq[1], a, 0.5, 0.18, 0.5, Math.PI / 2), hex('#2f7d3c'), MT.plastic);
            B.add(P.cyl(16, 1, 1, true), M4.trs(rq[0], y + h + 0.1, rq[1], a, 0.3, 0.19, 0.3, Math.PI / 2), hex('#2a2c30'), MT.plastic); }
          bulk(2.0, -0.04, 2.05); bulk(6.8, -0.04, 2.05); canopy(4.4, 2.6); canopy(9.8, 1.8); scraper(2.9, -0.7); scraper(10.75, -0.7); tap(11.2, 0.75);
          [0, 1].forEach(function (m) { var Xd = sx(m, 3.5);
            canopy(Xd, 2.2); pbs(m, 2.7, 4.3, -1.7, -0.02, GB + 0.02, GB + 0.06, hex('#1f2124'), MT.carpet);   // (rubber matting off the pitch)
            // the boot-wash: a stainless trough on legs against the wall, three upright brushes in it, a spout over each
            var Bq = [sx(m, 0.8), sx(m, 2.3)], B0 = Math.min(Bq[0], Bq[1]), B1 = Math.max(Bq[0], Bq[1]);
            pb(B0, B1, -0.6, -0.04, y + 0.42, y + 0.8, TR, MT.steel, 7); pb(B0 + 0.05, B1 - 0.05, -0.55, -0.09, y + 0.8, y + 0.808, hex('#4c5258'), MT.steel);
            pb(B0, B1, -0.04, 0.0, y + 0.42, y + 1.15, TR, MT.steel);
            [B0 + 0.06, B1 - 0.06].forEach(function (X) { pb(X - 0.03, X + 0.03, -0.56, -0.5, GB, y + 0.42, TR, MT.steel); pb(X - 0.03, X + 0.03, -0.12, -0.06, GB, y + 0.42, TR, MT.steel); });
            for (var bq = 0; bq < 3; bq++) { var bX = B0 + 0.3 + bq * 0.45; pb(bX - 0.11, bX + 0.11, -0.44, -0.16, y + 0.8, y + 1.02, hex('#141517'), FAB);
              pb(bX - 0.12, bX + 0.12, -0.45, -0.15, y + 1.02, y + 1.05, RED, MT.plastic); pb(bX - 0.02, bX + 0.02, -0.16, -0.04, y + 1.12, y + 1.16, STEEL, MT.steel); }
            pb(B0, B1, -0.08, -0.04, y + 1.15, y + 1.19, STEEL, MT.steel);
            scraper(sx(m, 4.55), -0.75); tap(sx(m, m ? 5.55 : 5.0), 0.75); });
          pb(0.0, 8.0, -1.9, -0.02, GB, GB + 0.05, hex('#b3ad9f'), MT.paving);   // (the terrace: paving slabs along the clubroom's front)
          for (var ps = 0; ps < 8; ps++) pb(ps * 1.0 + 0.49, ps * 1.0 + 0.51, -1.9, -0.02, GB + 0.05, GB + 0.052, hex('#8f897c'), MT.concrete);
          if (HAS('chalkboard')) { var abq = at(-0.9, 8.6); PS.put('chalkboard', abq[0], ground(abq[0], abq[1]), abq[1], yaw('-X'), 1); solidAt(-0.9, 8.6, 0.6, 0.6, 1.0); }   // (v424: the A-board out by the porch)
          if (HAS('picnic2')) { var pq2 = at(-2.3, 2.2); PS.put('picnic2', pq2[0], ground(pq2[0], pq2[1]), pq2[1], a, 1); solidAt(-2.3, 2.2, 1.6, 2.6, 0.75); }
          else if (BC.PROPSYS) [[-2.4, 1.2], [-2.4, 3.0]].forEach(function (pt) { var q = at(pt[0], pt[1]); BC.PROPSYS.put('picnic', q[0], ground(q[0], q[1]), q[1], a, 1); });
          if (BC.PROPSYS) { var bnq = at(0.6, 7.0); BC.PROPSYS.put('bin', bnq[0], Y0, bnq[1], a, 1); }
          pb(1.0, 1.45, 6.49, 6.58, Y0 + 1.0, Y0 + 1.55, hex('#2e8b57'), MT.paint); pb(1.1, 1.35, 6.58, 6.59, Y0 + 1.25, Y0 + 1.42, hex('#f4f4f0'), MT.paint);   // (the public defibrillator's cabinet)
          pb(-0.1, -0.02, 5.6, 5.95, y + 2.1, y + 2.45, hex('#f2f2ef'), MT.plastic); pb(-0.12, -0.1, 5.7, 5.85, y + 2.2, y + 2.35, hex('#c8202f', 0.6), MT.plastic);   // (the alarm on the gable)

          // ---- inside: the walls between the rooms ----
          wall('Y', 8.0, 0.3, 6.4, 0.15, inn(WHT), inn(WHT), [], 0);                                    // clubroom | first-aid room
          wall('X', 6.4, 2.2, 11.6, 0.12, inn(WHT), inn(WHT), [[2.35, 3.3, 0, 2.1, 'd', DOORC], [6.1, 7.7, 0.95, 1.95, 'o']], 0);   // the clubroom's door from the lobby, the kitchen's servery
          [[6.06, 6.1], [7.7, 7.74]].forEach(function (j) { pb(j[0], j[1], 6.33, 6.47, Y0 + 0.95, Y0 + 1.97, ALU, MT.paint); }); pb(6.06, 7.74, 6.33, 6.47, Y0 + 1.93, Y0 + 1.97, ALU, MT.paint);   // (the servery's frame,
          pb(6.06, 7.74, 6.46, 6.58, Y0 + 1.97, Y0 + 2.17, ALU, MT.metal); (function () { var q = at(6.9, 6.4); cols.add(q[0], q[1], 0.06, 0.8, a, Y0 + 0.95, Y0 + 1.95, 1); })();   //  its shutter rolled up in its box; open, but not to be climbed through)
          wall('Y', 5.2, 6.4, 10.4, 0.15, inn(WHT), inn(WHT), [], 0);                                   // lobby | kitchen
          wall('Y', 9.0, 6.4, 10.4, 0.12, inn(WHT), inn(WHT), [], 0);                                   // kitchen | office
          wall('Y', 11.6, 0.3, 10.4, 0.15, inn(WHT), inn(WET), [], 0);                                  // first aid and office | home showers and changing room
          wall('Y', 3.4, 6.4, 8.4, 0.12, inn(WHT), inn(WET), [[7.3, 8.2, 0, 2.1, 'd', DOORC]], 0); wall('X', 8.4, 3.4, 5.2, 0.12, inn(WET), inn(WHT), [], 0);   // the toilet off the lobby
          wall('X', 10.4, 5.2, L - 0.3, 0.12, inn(WET), inn(WHT), [[7.8, 8.7, 0, 2.1, 'd', DOORC], [10.0, 10.9, 0, 2.1, 'd', DOORC], sOpen(0, [3.75, 4.65, 0, 2.1, 'd', DOORC]),
            [19.6, 20.5, 0, 2.1, 'd', DOORC], sOpen(1, [3.75, 4.65, 0, 2.1, 'd', DOORC])], 0);           // the corridor
          [0, 1].forEach(function (m) {
            wall('X', 6.2, Math.min(sx(m, -0.075), sx(m, 6.925)), Math.max(sx(m, -0.075), sx(m, 6.925)), 0.12, inn(WET), inn(WET), [sOpen(m, [0.5, 1.9, 0, 2.1, 'o']), sOpen(m, [3.75, 4.65, 0, 2.1, 'd', DOORC])], 0);   // changing room | showers, passage, toilets
            ws(m, 3.56, 6.2, 10.4, 0.12, inn(TIL, MT.tile), inn(WET), []);                              // showers | passage
            ws(m, 4.84, 6.2, 10.4, 0.12, inn(WET), inn(WET), [[9.0, 9.9, 0, 2.1, 'd', DOORC]]);        // passage | toilets
            ws(m, 6.925, 0.3, 10.4, 0.15, inn(WET), inn(WET), []);                                     // the suite | the staff room
          });
          wall('X', 3.4, 18.675, 21.7, 0.12, inn(TIL, MT.tile), inn(WET), [[20.6, 21.4, 0, 2.1, 'd', DOORC]], 0);   // the staff room | its shower room

          // ---- the changing rooms (home, then away), for a matchday 23: benches and hooks down both sides and along the pitch wall,
          //  the shirts on the pegs, a ball cage, a kit hamper, the coach's whiteboard; six showers, tiled; the toilets - a WC, two
          //  urinals, two basins ----
          [0, 1].forEach(function (m) {
            var FL = hex('#6b7785'), TF = hex('#c4ced2'), SH = hex(m ? '#1d6b3a' : '#16213d'), HP = hex(m ? '#f2f2ee' : '#c8202f'), shirts = 0;
            pbs(m, 0, 6.85, 0.3, 6.14, Y0, Y0 + 0.012, FL, MT.safety); pbs(m, 3.62, 4.78, 6.26, 10.34, Y0, Y0 + 0.012, FL, MT.safety);
            pbs(m, 0, 3.5, 6.26, 10.34, Y0, Y0 + 0.012, TF, MT.tile); pbs(m, 4.9, 6.85, 6.26, 10.34, Y0, Y0 + 0.012, TF, MT.tile);
            function shirtY(s, Yk) { pbs(m, s - 0.02, s + 0.02, Yk - 0.22, Yk + 0.22, Y0 + 0.72, Y0 + 1.28, SH, FAB);   // (a shirt on a side wall's hook: the school's navy with red hoops, the visitors' green and white)
              [0.86, 1.06].forEach(function (h) { pbs(m, s - 0.025, s + 0.025, Yk - 0.221, Yk + 0.221, Y0 + h, Y0 + h + 0.09, HP, FAB); }); shirts++; }
            function shirtX(s) { pbs(m, s - 0.22, s + 0.22, 0.33, 0.37, Y0 + 0.72, Y0 + 1.28, SH, FAB);   // (one on the pitch wall's)
              [0.86, 1.06].forEach(function (h) { pbs(m, s - 0.221, s + 0.221, 0.325, 0.375, Y0 + h, Y0 + h + 0.09, HP, FAB); }); shirts++; }
            [[0, 1], [6.85, -1]].forEach(function (w) { var s = w[0] + w[1] * 0.21, q = at(sx(m, s), 3.35);
              MD.place(B, hex, MT, MD.changingBench(5.0), q[0], Y0, q[1], yawS(m, w[1] > 0 ? '+X' : '-X')); var sc = sx(m, w[0] + w[1] * 0.3); solidAt(sc, 3.35, 0.45, 5.0, 0.5);
              for (var k = 0; k < 8; k++) shirtY(w[0] + w[1] * 0.05, 1.2 + k * 0.62); });
            [[0.05, 2.9, 4, 0.45, 0.65], [4.1, 6.8, 3, 4.55, 0.75]].forEach(function (b) { var q = at(sx(m, (b[0] + b[1]) / 2), 0.51);
              MD.place(B, hex, MT, MD.changingBench(b[1] - b[0]), q[0], Y0, q[1], yaw('+Y')); var p0 = sx(m, b[0]), p1 = sx(m, b[1]); solidAt((p0 + p1) / 2, 0.6, Math.abs(p1 - p0), 0.45, 0.5);
              for (var k = 0; k < b[2]; k++) shirtX(b[3] + k * b[4]); });
            var cg = at(sx(m, 2.75), 5.55); MD.place(B, hex, MT, MD.ballCage(), cg[0], Y0, cg[1], a); solidAt(sx(m, 2.75), 5.55, 0.84, 0.6, 1.0);
            pbs(m, 5.15, 5.95, 5.5, 6.05, Y0, Y0 + 0.62, hex('#8a6a42'), MT.wood, 7); pbs(m, 5.13, 5.97, 5.48, 6.07, Y0 + 0.62, Y0 + 0.66, hex('#6f5434'), MT.wood);   // (the kit hamper)
            pbs(m, 2.0, 3.6, 6.12, 6.14, Y0 + 1.15, Y0 + 2.0, hex('#f8f8f6'), MT.paint);   // the whiteboard: a lineout called in red and blue
            [[2.2, 1.75], [2.45, 1.75], [2.7, 1.75], [2.95, 1.75], [2.35, 1.45], [2.85, 1.45]].forEach(function (p, k) { pbs(m, p[0] - 0.04, p[0] + 0.04, 6.115, 6.12, Y0 + p[1], Y0 + p[1] + 0.08, hex(k < 4 ? '#2d5f9a' : '#c8202f'), MT.paint); });
            pbs(m, 2.2, 3.1, 6.115, 6.12, Y0 + 1.6, Y0 + 1.62, hex('#2d5f9a'), MT.paint);
            [[1.6, 1.6], [5.2, 1.6], [1.6, 4.6], [5.2, 4.6]].forEach(function (l) { var X = sx(m, l[0]); lamp(X - 0.3, X + 0.3, l[1] - 0.3, l[1] + 0.3); });
            // the showers: tiled to head height, three heads on the corridor wall and three on the end wall, a drain channel across
            pbs(m, 0, 0.01, 6.26, 10.34, Y0, Y0 + 2.2, TIL, MT.tile); pbs(m, 3.49, 3.5, 6.26, 10.34, Y0, Y0 + 2.2, TIL, MT.tile);
            pbs(m, 0, 3.5, 10.33, 10.34, Y0, Y0 + 2.2, TIL, MT.tile); pbs(m, 0, 0.5, 6.26, 6.27, Y0, Y0 + 2.2, TIL, MT.tile); pbs(m, 1.9, 3.5, 6.26, 6.27, Y0, Y0 + 2.2, TIL, MT.tile);
            [0.7, 1.7, 2.7].forEach(function (s) { putM(MD.shower(), sx(m, s), 10.33, Y0, yaw('-Y')); });
            [7.6, 8.6, 9.6].forEach(function (Yp) { putM(MD.shower(), sx(m, 0.01), Yp, Y0, yawS(m, '+X')); });
            pbs(m, 0.4, 3.1, 8.2, 8.3, Y0 + 0.012, Y0 + 0.016, hex('#5b6066'), MT.steel); var shX = sx(m, 1.75); lamp(shX - 0.3, shX + 0.3, 7.6, 8.2); lamp(shX - 0.3, shX + 0.3, 9.2, 9.8);
            // the passage; the toilets: the WC in its cubicle at the far end, two urinals on the end wall, two basins and a mirror
            var paX = sx(m, 4.2); lamp(paX - 0.25, paX + 0.25, 7.5, 8.0);
            pbs(m, 5.75, 5.78, 6.26, 7.56, Y0 + 0.15, Y0 + 2.0, hex('#4f6d86'), MT.paint, 7); pbs(m, 5.75, 5.85, 7.53, 7.56, Y0 + 0.15, Y0 + 2.0, hex('#4f6d86'), MT.paint, 7); pbs(m, 6.7, 6.85, 7.53, 7.56, Y0 + 0.15, Y0 + 2.0, hex('#4f6d86'), MT.paint, 7);   // (the cubicle's panels)
            pbs(m, 5.84, 5.87, 6.75, 7.52, Y0 + 0.15, Y0 + 2.0, hex('#466279'), MT.paint);   // (its door, open)
            putM(MD.wcPan(), sx(m, 6.3), 6.43, Y0, yaw('+Y')); solidAt(sx(m, 6.3), 6.5, 0.4, 0.6, 0.45);
            [8.1, 8.8].forEach(function (Yp) { pbs(m, 6.55, 6.85, Yp - 0.2, Yp + 0.2, Y0 + 0.5, Y0 + 1.15, hex('#f4f4f1'), MT.paint, 7); });
            [5.4, 6.25].forEach(function (s) { putM(MD.basin(), sx(m, s), 10.12, Y0 + 0.8, yaw('-Y')); }); pbs(m, 5.1, 6.6, 10.33, 10.34, Y0 + 1.1, Y0 + 1.7, hex('#c3ccd2'), MT.mirror);
            pbs(m, 4.9, 5.02, 6.9, 7.15, Y0 + 1.15, Y0 + 1.5, hex('#d9dcdf'), MT.plastic);
            var wcX = sx(m, 5.9); lamp(wcX - 0.25, wcX + 0.25, 8.2, 8.7);
          });

          // ---- the staff and referees' changing room: a bench with its hooks, lockers, a mirror, a desk with the match card, the
          //  touch flags in the corner, a kit bag; its own shower room: the shower behind a glass screen, the WC, a basin ----
          pb(18.675, 21.7, 3.46, 10.34, Y0, Y0 + 0.012, hex('#6b7785'), MT.safety); pb(18.675, 21.7, 0.3, 3.34, Y0, Y0 + 0.012, hex('#c4ced2'), MT.tile);
          var rb = at(18.885, 5.7); MD.place(B, hex, MT, MD.changingBench(3.4), rb[0], Y0, rb[1], yaw('+X')); solidAt(18.98, 5.7, 0.45, 3.4, 0.5);
          pb(21.275, 21.7, 4.2, 6.2, Y0, Y0 + 1.85, hex('#7d8892'), MT.metal, 7);   // (four lockers)
          for (var lk = 0; lk < 4; lk++) { pb(21.265, 21.275, 4.25 + lk * 0.5, 4.65 + lk * 0.5, Y0 + 0.1, Y0 + 1.8, hex('#8b96a0'), MT.metal); pb(21.26, 21.265, 4.3 + lk * 0.5, 4.4 + lk * 0.5, Y0 + 1.6, Y0 + 1.68, hex('#3b4047'), MT.metal); }
          pb(21.685, 21.7, 6.4, 7.2, Y0 + 1.1, Y0 + 1.8, hex('#c3ccd2'), MT.mirror);
          pb(21.12, 21.7, 7.4, 8.6, Y0 + 0.74, Y0 + 0.78, hex('#a77b52'), MT.wood, 7); pb(21.17, 21.22, 7.45, 8.55, Y0, Y0 + 0.74, hex('#3a3f44'), MT.metal);
          if (BC.PROPSYS) { var cq = at(21.4, 7.9); BC.PROPSYS.put('clipboard', cq[0], Y0 + 0.78, cq[1], yaw('-X'), 1); }
          [[18.85, '#e8d22a'], [18.97, '#c8202f']].forEach(function (f) { var q = at(f[0], 10.1); B.add(P.cyl(8, 1, 1, true), M4.trs(q[0], Y0 + 0.75, q[1], 0, 0.025, 1.5, 0.025, 0.12), hex('#2a2c30'), MT.metal);
            pb(f[0] - 0.02, f[0] + 0.02, 9.81, 10.07, Y0 + 1.2, Y0 + 1.48, hex(f[1]), FAB); });   // (the touch flags, leaning in the corner)
          pb(18.75, 19.4, 7.75, 8.1, Y0, Y0 + 0.32, hex('#1b1c1e'), FAB, 7);   // (the kit bag)
          lamp(19.9, 20.5, 5.0, 5.6); lamp(19.9, 20.5, 7.8, 8.4); lamp(19.9, 20.5, 1.5, 2.1);
          putM(MD.shower(), 21.69, 1.0, Y0, yaw('-X')); pb(20.8, 21.69, 1.75, 1.77, Y0 + 0.05, Y0 + 2.0, hex('#cfe0e6', 0.0), MT.glass, 2);
          putM(MD.wcPan(), 19.3, 0.47, Y0, yaw('+Y')); solidAt(19.3, 0.55, 0.4, 0.6, 0.45);
          putM(MD.basin(), 18.895, 2.4, Y0 + 0.8, yaw('+X')); pb(18.675, 18.685, 2.15, 2.65, Y0 + 1.1, Y0 + 1.7, hex('#c3ccd2'), MT.mirror);

          // ---- the clubroom: four tables with their chairs, the servery counter under the kitchen's hatch, the television, the
          //  honours boards; the toilet off the lobby ----
          [[1.25, 2.65, 1.75, 2.55], [1.25, 2.65, 4.0, 4.8], [5.6, 7.0, 1.75, 2.55], [5.6, 7.0, 4.0, 4.8]].forEach(function (t) { table(t[0], t[1], t[2], t[3], hex('#a77b52'));
            [t[0] + 0.35, t[1] - 0.35].forEach(function (X) { chair(X, t[2] - 0.4, '+Y', NAV); chair(X, t[3] + 0.4, '-Y', NAV); }); });
          pb(6.0, 7.8, 6.0, 6.34, Y0, Y0 + 0.92, hex('#3b2416'), MT.wood, 7); pb(5.98, 7.82, 5.96, 6.34, Y0 + 0.92, Y0 + 0.96, hex('#a77b52'), MT.wood);   // (the servery counter)
          pb(7.9, 7.925, 2.6, 3.9, Y0 + 1.2, Y0 + 1.95, hex('#0d0f12'), MT.gloss || MT.paint); pb(7.89, 7.9, 2.65, 3.85, Y0 + 1.25, Y0 + 1.9, hex('#1b2a3a'), MT.glass);   // (the television)
          [[0.7, 2.2], [4.3, 5.8]].forEach(function (hb) { pb(7.9, 7.925, hb[0], hb[1], Y0 + 1.0, Y0 + 2.1, hex('#3b2416'), MT.wood);   // (the honours boards: their gilt lines)
            for (var hl = 0; hl < 8; hl++) pb(7.895, 7.9, hb[0] + 0.12, hb[1] - 0.12 - (hl % 2) * 0.25, Y0 + 1.9 - hl * 0.11, Y0 + 1.93 - hl * 0.11, hex('#dcb85e', 0.2), MT.paint); });
          [[2.0, 2.2], [6.2, 2.2], [2.0, 4.6], [6.2, 4.6]].forEach(function (l) { lamp(l[0] - 0.3, l[0] + 0.3, l[1] - 0.3, l[1] + 0.3); });
          putM(MD.wcPan(), 4.7, 6.63, Y0, yaw('+Y')); solidAt(4.7, 6.7, 0.4, 0.6, 0.45); putM(MD.basin(), 4.905, 7.8, Y0 + 0.8, yaw('-X'));
          pb(5.11, 5.125, 7.55, 8.05, Y0 + 1.1, Y0 + 1.7, hex('#c3ccd2'), MT.mirror); pb(3.46, 3.49, 6.6, 7.2, Y0 + 0.8, Y0 + 0.84, hex('#e8e8e4'), MT.plastic); lamp(4.0, 4.5, 7.1, 7.6);

          // ---- the kitchen (staff only; seen through its servery): the fridge, the range under its hood, stainless worktops, the sink,
          //  a dishwasher, the urn, the cups and the plates for the match teas, shelves ----
          putM(MD.fridge(), 5.675, 6.9, Y0, yaw('+X')); solidAt(5.675, 6.9, 0.8, 0.7, 1.95);
          pb(5.275, 5.925, 7.25, 7.75, Y0, Y0 + 0.9, STEEL, MT.steel, 7);
          if (HAS('stove')) { var stq = at(5.605, 8.2); PS.put('stove', stq[0], Y0, stq[1], yaw('+X'), 1); pb(5.275, 5.925, 7.75, 7.94, Y0, Y0 + 0.9, STEEL, MT.steel, 7); pb(5.275, 5.925, 8.46, 8.65, Y0, Y0 + 0.9, STEEL, MT.steel, 7); } else putM(MD.range(), 5.675, 8.2, Y0, yaw('+X'));
          solidAt(5.675, 8.2, 0.8, 0.9, 0.95);
          pb(5.275, 5.95, 7.7, 8.7, Y0 + 1.85, Y0 + 2.25, STEEL, MT.steel); pb(5.3, 5.93, 7.75, 8.65, Y0 + 1.83, Y0 + 1.85, hex('#5b6066'), MT.steel);   // (the extractor hood)
          pb(5.275, 5.925, 8.65, 10.34, Y0, Y0 + 0.9, STEEL, MT.steel, 7); putM(MD.kitchenSink(), 5.6, 9.6, Y0 + 0.9, yaw('+X'));
          pb(5.4, 5.85, 9.95, 10.3, Y0 + 0.9, Y0 + 1.17, hex('#d9dbdc'), MT.plastic);   // (the microwave)
          pb(6.1, 8.94, 6.46, 7.06, Y0, Y0 + 0.9, STEEL, MT.steel, 7); pb(6.15, 6.75, 7.05, 7.07, Y0 + 0.1, Y0 + 0.82, hex('#a9b0b6'), MT.steel);   // (the worktop under the servery; the dishwasher's front)
          var uq = at(8.45, 6.76); B.add(P.cyl(16, 1, 1, true), M4.trs(uq[0], Y0 + 1.13, uq[1], 0, 0.32, 0.46, 0.32), STEEL, MT.steel); B.add(P.cyl(16, 1, 1, true), M4.trs(uq[0], Y0 + 1.38, uq[1], 0, 0.22, 0.05, 0.22), hex('#2a2c30'), MT.plastic);   // (the urn)
          for (var mu = 0; mu < 9; mu++) { var mq = at(6.4 + (mu % 3) * 0.13, 6.62 + Math.floor(mu / 3) * 0.14); B.add(P.cyl(10, 1, 1, true), M4.trs(mq[0], Y0 + 0.95, mq[1], 0, 0.08, 0.1, 0.08), [hex('#f2efe6'), hex('#13294b'), hex('#c8202f')][mu % 3], MT.paint); }
          var plq = at(7.6, 6.75); B.add(P.cyl(16, 1, 1, true), M4.trs(plq[0], Y0 + 1.0, plq[1], 0, 0.26, 0.2, 0.26), hex('#f4f4f0'), MT.paint);   // (a stack of plates)
          if (BC.PROPSYS) { var kq = at(7.1, 6.75); BC.PROPSYS.put('kettle', kq[0], Y0 + 0.9, kq[1], yaw('-Y'), 1); }
          [1.45, 1.85].forEach(function (h) { pb(8.6, 8.94, 7.6, 10.0, Y0 + h, Y0 + h + 0.03, STEEL, MT.steel); });   // (the shelves)
          for (var tb = 0; tb < 6; tb++) pb(8.66, 8.9, 7.7 + tb * 0.38, 7.98 + tb * 0.38, Y0 + 1.48, Y0 + 1.7 - (tb % 2) * 0.06, hex(['#e9e4da', '#c8202f', '#d9b24a'][tb % 3]), MT.plastic);
          lamp(6.8, 7.4, 7.8, 8.4); lamp(6.8, 7.4, 9.3, 9.9);

          // ---- the office (staff only): the desk against the wall, its screen and chair, the filing cabinet, the team sheet ----
          putM(MD.execDesk(1.4, 0.7), 11.175, 7.8, Y0, yaw('+X')); solidAt(11.175, 7.8, 0.7, 1.4, 0.76);
          putM(MD.flatMon(), 11.3, 7.8, Y0 + 0.74, yaw('-X'));
          var sq = at(10.45, 7.8); B.add(MD.execSeat(), M4.trs(sq[0], Y0, sq[1], yaw('+X'), 1, 1, 1), hex('#1b1c1f'), FAB); B.add(MD.officeFrame(), M4.trs(sq[0], Y0, sq[1], yaw('+X'), 1, 1, 1), hex('#2a2c30'), MT.steel);
          putM(MD.filing(3), 9.37, 6.9, Y0, yaw('+X')); solidAt(9.37, 6.9, 0.62, 0.47, 1.05);
          pb(9.06, 9.075, 7.6, 9.6, Y0 + 0.95, Y0 + 1.95, hex('#f8f8f6'), MT.paint);   // (the team sheet: fifteen names and the bench)
          for (var tn = 0; tn < 8; tn++) { pb(9.075, 9.08, 7.75, 8.45 - (tn % 3) * 0.08, Y0 + 1.8 - tn * 0.1, Y0 + 1.82 - tn * 0.1, hex('#2d5f9a'), MT.paint); pb(9.075, 9.08, 8.75, 9.4 - (tn % 2) * 0.1, Y0 + 1.8 - tn * 0.1, Y0 + 1.82 - tn * 0.1, hex(tn < 7 ? '#2d5f9a' : '#c8202f'), MT.paint); }
          lamp(10.0, 10.6, 8.1, 8.7);

          // ---- the first-aid room: the physio's couch, the first-aid cabinet, a basin, the spinal board, the ice machine, a chair ----
          pb(8.85, 10.75, 3.7, 4.35, Y0 + 0.62, Y0 + 0.74, hex('#1f2b46'), FAB, 7); [[8.95, 3.8], [10.65, 3.8], [8.95, 4.25], [10.65, 4.25]].forEach(function (l) { pb(l[0] - 0.03, l[0] + 0.03, l[1] - 0.03, l[1] + 0.03, Y0, Y0 + 0.62, STEEL, MT.steel); });
          pb(8.85, 9.2, 3.7, 4.35, Y0 + 0.74, Y0 + 0.82, hex('#2a3a5c'), FAB);   // (its head rest)
          pb(11.45, 11.525, 1.5, 2.3, Y0 + 1.1, Y0 + 1.9, hex('#f4f4f0'), MT.paint); pb(11.44, 11.45, 1.82, 1.98, Y0 + 1.3, Y0 + 1.7, hex('#2e8b57'), MT.paint); pb(11.44, 11.45, 1.7, 2.1, Y0 + 1.42, Y0 + 1.58, hex('#2e8b57'), MT.paint);
          putM(MD.basin(), 8.295, 2.2, Y0 + 0.8, yaw('+X')); pb(8.075, 8.085, 1.95, 2.45, Y0 + 1.1, Y0 + 1.7, hex('#c3ccd2'), MT.mirror);
          pb(11.46, 11.525, 4.8, 5.25, Y0 + 0.1, Y0 + 1.95, hex('#e46a1d'), MT.plastic);   // (the spinal board, standing against the wall)
          pb(8.15, 8.8, 5.6, 6.3, Y0, Y0 + 0.9, hex('#e9ebec'), MT.paint, 7); pb(8.8, 8.81, 5.7, 6.2, Y0 + 0.5, Y0 + 0.8, hex('#9aa3a8'), MT.steel);   // (the ice machine)
          chair(10.9, 5.6, '-X', NAV); lamp(9.5, 10.1, 1.6, 2.2); lamp(9.5, 10.1, 4.6, 5.2);

          // ---- the lobby and the corridor: the trophy display, the honours board, the extinguisher and the defibrillator, the mat;
          //  the noticeboard; the fire exit's sign ----
          [8.6, 10.26].forEach(function (Yp) { pb(4.65, 5.125, Yp, Yp + 0.04, Y0 + 0.8, Y0 + 2.0, hex('#3b2416'), MT.wood); });
          pb(4.65, 5.125, 8.6, 10.3, Y0, Y0 + 0.8, hex('#3b2416'), MT.wood, 7); pb(4.67, 5.125, 8.6, 10.3, Y0 + 2.0, Y0 + 2.08, hex('#3b2416'), MT.wood);
          pb(4.7, 5.125, 8.64, 10.26, Y0 + 1.37, Y0 + 1.41, hex('#3b2416'), MT.wood); pb(5.1, 5.12, 8.64, 10.26, Y0 + 0.8, Y0 + 2.0, NAV, FAB);
          [[8.9, 0.8, 0.3], [9.35, 0.8, 0.42], [9.95, 0.8, 0.26], [9.05, 1.41, 0.24], [9.6, 1.41, 0.36], [10.05, 1.41, 0.22]].forEach(function (t) {   // (the cups)
            var q = at(4.9, t[0]); B.add(P.cyl(12, 1, 1, true), M4.trs(q[0], Y0 + t[1] + 0.04, q[1], 0, 0.14, 0.08, 0.14), hex('#2a2016'), MT.wood);
            B.add(P.cyl(12, 0.6, 1, true), M4.trs(q[0], Y0 + t[1] + 0.08 + t[2] / 2, q[1], 0, 0.12, t[2], 0.12), hex('#d9b24a'), MT.gloss || MT.metal); });
          pb(2.26, 2.28, 6.6, 8.3, Y0 + 1.0, Y0 + 2.0, hex('#3b2416'), MT.wood);
          for (var hl2 = 0; hl2 < 7; hl2++) pb(2.28, 2.285, 6.75, 8.15 - (hl2 % 2) * 0.2, Y0 + 1.8 - hl2 * 0.11, Y0 + 1.83 - hl2 * 0.11, hex('#dcb85e', 0.2), MT.paint);
          var xq = at(3.9, 11.58); if (HAS('extinguisher')) PS.put('extinguisher', xq[0], Y0 + 0.42, xq[1], yaw('-Y'), 1); else B.add(P.cyl(12, 1, 1, true), M4.trs(xq[0], Y0 + 0.75, xq[1], 0, 0.15, 0.55, 0.15), hex('#c8202f'), MT.gloss || MT.paint);
          pb(4.3, 4.7, 11.66, 11.7, Y0 + 1.1, Y0 + 1.55, hex('#2e8b57'), MT.paint); pb(4.4, 4.6, 11.655, 11.66, Y0 + 1.3, Y0 + 1.45, hex('#f4f4f0'), MT.paint);
          pb(2.29, 3.3, 9.3, 10.5, Y0 + 0.012, Y0 + 0.02, hex('#2b2d30'), MT.carpet);
          lamp(3.5, 4.1, 9.0, 9.6); lamp(3.5, 4.1, 10.8, 11.4);
          pb(13.0, 14.6, 10.46, 10.48, Y0 + 1.0, Y0 + 1.9, hex('#7a5a3a'), MT.paint);   // (the noticeboard: fixtures, the squad lists)
          [[13.1, 1.2], [13.5, 1.45], [13.9, 1.15], [14.25, 1.5], [13.3, 1.6]].forEach(function (n) { pb(n[0], n[0] + 0.28, 10.48, 10.485, Y0 + n[1], Y0 + n[1] + 0.32, hex('#f6f4ee'), MT.paint); });
          [7.0, 10.5, 14.0, 17.5, 21.0, 24.5, 28.0].forEach(function (X) { lamp(X - 0.3, X + 0.3, 10.9, 11.5); });
          pb(L - 0.32, L - 0.3, 10.75, 11.35, Y0 + 2.2, Y0 + 2.42, hex('#2e8b57', 0.8), MT.plastic); pb(L - 0.335, L - 0.32, 10.9, 11.2, Y0 + 2.24, Y0 + 2.38, hex('#f4f4f0', 0.6), MT.plastic);

          // ---- the kit lock-up: a lower garage against the far gable - navy sheet over a blockwork plinth, its own low gable roof, a
          //  roller door in its end for the kit to come out to the pitches, a side door; inside, the training kit: tackle bags, rucking
          //  pillars, tackle shields in their rack, stacks of cones on the shelves, ball cages and ball bags, poles and corner flags, the
          //  line marker ----
          var LX0 = L, LX1 = L + 6.0, LY0 = 0.5, LY1 = 8.5, LWP = y + 3.1, LR = 0.9, BLKI = hex('#b7b2a6');
          var OUTL = face(NAV, CLAD, GB, LWP, 1), INL = face(BLKI, MT.brick, Y0, LWP);
          pb(LX0, LX1, LY0, LY1, y - 0.3, Y0, hex('#9d988d'), MT.concrete, 3);
          wall('X', LY0 + 0.15, LX0, LX1, 0.3, OUTL, INL, [], -1); wall('X', LY1 - 0.15, LX0, LX1, 0.3, INL, OUTL, [[LX0 + 1.2, LX0 + 2.1, 0, 2.1, 'd', NAV]], 1);
          wall('Y', LX1 - 0.15, LY0, LY1, 0.3, INL, OUTL, [[2.7, 6.3, 0, 2.6, 'o']], 1);
          var Fl = function (lx, lz) { return F(lx - 8.0 + (LY0 + LY1) / 2, lz - 1.0 + (LX0 + LX1) / 2); }, LH = (LY1 - LY0) / 2, LLz = (LX1 - LX0) / 2;
          gableTri(Fl, 'z', LLz + 0.02, -LH, LH, LH, LWP, LR, NAV, CLAD);
          var RL = gableRoof(Fl, a, 'z', LWP, LH, LLz, LR, 0.35, RFG);
          [-1, 1].forEach(function (sd) { box(Fl, a, sd * (LH + 0.32), 0.15, 0.06, 2 * LLz + 0.3, LWP - 0.25, RL.ye + 0.04, NAV, CLAD);
            var gq = Fl(sd * (LH + 0.4), 0.15); B.add(P.cyl(10, 1, 1, false), M4.trs(gq[0], RL.ye - 0.01, gq[1], a - Math.PI / 2, 0.11, 2 * LLz + 0.3, 0.11, 0, Math.PI / 2), NAVD, MT.plastic);
            var dq = Fl(sd * (LH + 0.12), LLz - 0.15); B.add(P.cyl(8, 1, 1, true), M4.trs(dq[0], (GB + RL.ye) / 2, dq[1], 0, 0.08, RL.ye - GB, 0.08), NAVD, MT.plastic); });
          pb(LX1, LX1 + 0.25, 2.55, 6.45, Y0 + 2.6, Y0 + 3.0, NAVD, MT.metal); [2.62, 6.38].forEach(function (Yg) { pb(LX1 - 0.02, LX1 + 0.08, Yg - 0.06, Yg + 0.06, GB, Y0 + 2.6, hex('#5a5f66'), MT.steel); });   // (the roller door's drum box and its guides)
          pb(LX1, LX1 + 1.8, 2.7, 6.3, GB, GB + 0.06, hex('#9d988d'), MT.concrete);   // (the apron)
          pb(LX1 + 0.02, LX1 + 0.04, 1.4, 1.8, y + 2.3, y + 2.7, hex('#1a1b1d'), MT.metal);
          (function () { var q = at(LX0 + 3.0, LY1 + 0.04), q2 = at(LX0 + 3.0, LY1 + 0.12); B.add(P.box(), M4.trs(q[0], y + 0.85, q[1], a, 0.14, 0.16, 0.02), TR, MT.steel); B.add(P.box(), M4.trs(q2[0], y + 0.84, q2[1], a, 0.03, 0.03, 0.12), hex('#b48a3c'), MT.metal); })();   // (a tap on its side wall)
          if (BC.PROPSYS) { var wq = at(LX0 + 4.6, LY1 + 0.75); BC.PROPSYS.put('wheelies', wq[0], ground(wq[0], wq[1]), wq[1], yaw('+Y'), 1); }
          var IX0 = LX0 + 0.02, IX1 = LX1 - 0.3, IY0 = LY0 + 0.3, IY1 = LY1 - 0.3;   // (inside faces: the far gable's render, the lock-up's blockwork)
          // the tackle bags, standing along the pitch-side wall: the school's navy and red
          for (var tg = 0; tg < 6; tg++) cyl(IX0 + 0.5 + tg * 0.68, IY0 + 0.4, Y0, Y0 + 1.15, 0.3, hex(tg % 2 ? '#c8202f' : '#1f2b46'), FAB, 14);
          solidAt((IX0 + 0.2 + IX0 + 0.5 + 5 * 0.68 + 0.3) / 2, IY0 + 0.4, 3.9, 0.62, 1.15);
          // the rucking pillars: taller, slimmer, in the corner by the gable
          [[IX0 + 0.35, IY1 - 0.35], [IX0 + 0.85, IY1 - 0.35], [IX0 + 0.35, IY1 - 0.85], [IX0 + 0.85, IY1 - 0.85]].forEach(function (pp) { cyl(pp[0], pp[1], Y0, Y0 + 1.7, 0.21, hex('#1f2b46'), FAB, 14); cyl(pp[0], pp[1], Y0 + 1.15, Y0 + 1.35, 0.215, hex('#c8202f'), FAB, 14); });
          solidAt(IX0 + 0.6, IY1 - 0.6, 1.0, 1.0, 1.7);
          // the tackle shields in their rack along the lane-side wall
          pb(IX0 + 2.3, IX0 + 4.5, IY1 - 0.5, IY1 - 0.45, Y0, Y0 + 0.9, hex('#5a5f66'), MT.steel, 7); pb(IX0 + 2.3, IX0 + 4.5, IY1 - 0.05, IY1, Y0 + 0.2, Y0 + 0.9, hex('#5a5f66'), MT.steel);
          for (var tsh = 0; tsh < 7; tsh++) pb(IX0 + 2.4 + tsh * 0.3, IX0 + 2.4 + tsh * 0.3 + 0.16, IY1 - 0.42, IY1 - 0.06, Y0 + 0.1, Y0 + 0.95, hex(tsh % 3 === 2 ? '#c8202f' : '#1f2b46'), FAB);
          // the shelving along the end wall: stacks of cones, ball bags, kicking tees, water-bottle carriers; the ball cages beside it
          var SX0 = IX1 - 0.5;
          [0.05, 0.75, 1.45, 2.05].forEach(function (h) { pb(SX0, IX1, IY0 + 0.05, IY0 + 1.75, Y0 + h, Y0 + h + 0.03, hex('#7d8288'), MT.steel); });
          [IY0 + 0.07, IY0 + 1.73].forEach(function (Yu) { pb(SX0, IX1, Yu - 0.02, Yu + 0.02, Y0, Y0 + 2.1, hex('#3b4047'), MT.steel); }); solidAt((SX0 + IX1) / 2, IY0 + 0.9, 0.5, 1.7, 2.1);
          [['#f08a1c', 0.78, IY0 + 0.3], ['#e8d22a', 0.78, IY0 + 0.68], ['#f08a1c', 0.78, IY0 + 1.06], ['#1f8fd6', 0.78, IY0 + 1.44]].forEach(function (cs) {
            for (var c3 = 0; c3 < 10; c3++) { var q = at(IX1 - 0.25, cs[2]); B.add(P.cyl(10, 0.2, 1, false), M4.trs(q[0], Y0 + cs[1] + 0.12 + c3 * 0.04, q[1], 0, 0.24, 0.22, 0.24), hex(cs[0]), MT.plastic); } });
          [IY0 + 0.5, IY0 + 1.25].forEach(function (Yb) { cyl(IX1 - 0.25, Yb, Y0 + 1.48, Y0 + 1.95, 0.24, hex('#1d1f22'), FAB, 10); });   // (ball bags)
          for (var kt = 0; kt < 5; kt++) cyl(IX1 - 0.25, IY0 + 0.25 + kt * 0.3, Y0 + 0.08, Y0 + 0.16, 0.07, hex(['#e8d22a', '#f08a1c'][kt % 2]), MT.plastic, 8);   // (kicking tees)
          [IY0 + 0.4, IY0 + 1.1].forEach(function (Yb) { var q = at(IX1 - 1.0, Yb); MD.place(B, hex, MT, MD.ballCage(), q[0], Y0, q[1], a); solidAt(IX1 - 1.0, Yb, 0.84, 0.6, 1.0); });
          // poles and corner flags leaning in the far corner; the line marker; the agility ladder on its hook
          for (var pl = 0; pl < 6; pl++) { var q = at(IX1 - 0.15 - (pl % 3) * 0.07, IY1 - 0.15 - Math.floor(pl / 3) * 0.07); B.add(P.cyl(8, 1, 1, true), M4.trs(q[0], Y0 + 0.85, q[1], 0, 0.035, 1.7, 0.035, 0.06), hex(pl < 3 ? '#e8d22a' : '#f4f4f0'), MT.plastic); }
          for (var cf = 0; cf < 4; cf++) pb(IX1 - 0.4 - cf * 0.05, IX1 - 0.38 - cf * 0.05, IY1 - 0.6, IY1 - 0.35, Y0 + 1.25, Y0 + 1.5, hex(cf % 2 ? '#c8202f' : '#f4f4f0'), FAB);
          pb(IX0 + 2.0, IX0 + 2.9, IY0 + 2.2, IY0 + 2.75, Y0 + 0.25, Y0 + 0.75, hex('#e9ebec'), MT.plastic, 7); [IX0 + 2.15, IX0 + 2.75].forEach(function (X) { cyl(X, IY0 + 2.18, Y0 + 0.14, Y0 + 0.16, 0.14, hex('#1b1c1e'), MT.plastic, 12); cyl(X, IY0 + 2.77, Y0 + 0.14, Y0 + 0.16, 0.14, hex('#1b1c1e'), MT.plastic, 12); });
          pb(IX0 + 2.9, IX0 + 3.3, IY0 + 2.4, IY0 + 2.55, Y0 + 0.75, Y0 + 1.05, hex('#3a3f44'), MT.metal);   // (the line marker's handle)
          pb(IX1 - 0.9, IX1 - 0.5, IY1 - 0.05, IY1, Y0 + 1.3, Y0 + 2.1, hex('#e8d22a'), MT.plastic);   // (the agility ladder, rolled on its hook)
          [[LX0 + 1.9, 3.3], [LX0 + 4.1, 5.7]].forEach(function (l) { pb(l[0] - 0.3, l[0] + 0.3, l[1] - 0.3, l[1] + 0.3, LWP - 0.062, LWP - 0.054, LITE, MT.paint); });
          pb(LX0, LX1 - 0.3, LY0 + 0.3, LY1 - 0.3, LWP - 0.05, LWP - 0.01, hex('#d9d7d0'), MT.ceilPlain, 4);   // (its ceiling under the roof)

          // ---- (v424) real models (Poly Haven, CC0): the dartboard and its oche in the clubroom; a clock in each room; the team photos
          //  down the corridor; the kitchen's jug, flask, chopping board and tea set; in the lock-up, the crates, the sack truck, the
          //  ladder, the brush and pan, fluorescent battens; outside, the gas bottles, bin bags, the security cameras, the air
          //  conditioning on the lane side, an electricity cabinet, the water main's cover ----
          if (PS) {
            function wallP(k, X, Yp, h, dir) { if (!HAS(k)) return; var q = at(X, Yp); PS.put(k, q[0], h, q[1], yaw(dir), 1); }
            wallP('dartboard', 4.6, 6.279, Y0 + 1.5, '-Y'); pb(4.25, 4.95, 3.95, 3.99, Y0 + 0.012, Y0 + 0.018, hex('#e8e4d8'), MT.paint);   // (the oche, 2.37 m out)
            pb(4.2, 5.0, 6.3, 6.34, Y0 + 1.28, Y0 + 2.17, hex('#1d1f22'), MT.paint);   // (the board's dark surround, centred on the bull at 1.73 m)
            wallP('clock', 7.9, 3.25, Y0 + 2.04, '-X');                                         // the clubroom's clock, over the television
            // (a framed shirt: a dark box frame, a white mount and the shirt pinned out on it, sleeves and collar - the home navy with red
            //  hoops, or the visitors' green and white; d: -1 on a wall facing -Y whose face is at Yf, +1 facing +Y)
            function fShirt(X, Yf, d, hc, away) { var SHc = hex(away ? '#1d6b3a' : '#16213d'), HPc = hex(away ? '#f2f2ee' : '#c8202f'), FABc = MT.fabric || MT.paint;
              function dy(a, b) { return d < 0 ? [Yf - b, Yf - a] : [Yf + a, Yf + b]; }
              var q = dy(0, 0.035); pb(X - 0.31, X + 0.31, q[0], q[1], hc - 0.39, hc + 0.39, hex('#24201c'), MT.wood);
              q = dy(0.035, 0.04); pb(X - 0.27, X + 0.27, q[0], q[1], hc - 0.35, hc + 0.35, hex('#f1eee6'), MT.paint);
              q = dy(0.04, 0.052); pb(X - 0.125, X + 0.125, q[0], q[1], hc - 0.21, hc + 0.13, SHc, FABc); pb(X - 0.225, X - 0.125, q[0], q[1], hc + 0.0, hc + 0.13, SHc, FABc); pb(X + 0.125, X + 0.225, q[0], q[1], hc + 0.0, hc + 0.13, SHc, FABc);
              q = dy(0.052, 0.055); [-0.12, 0.0].forEach(function (h) { pb(X - 0.126, X + 0.126, q[0], q[1], hc + h - 0.035, hc + h + 0.035, HPc, FABc); });
              pb(X - 0.05, X + 0.05, q[0], q[1], hc + 0.1, hc + 0.135, hex('#f2f2ee'), FABc); }   // (the collar)
            [0, 1].forEach(function (m) { wallP('clock', sx(m, 4.2), 6.115, Y0 + 2.2, '-Y'); fShirt(sx(m, 5.55), 6.14, -1, Y0 + 1.6, m === 1); });   // the changing rooms': over the door, and a framed shirt
            wallP('clock', 21.675, 8.0, Y0 + 2.0, '-X'); wallP('clock', 6.6, 10.315, Y0 + 1.95, '-Y'); wallP('clock', 9.7, 10.315, Y0 + 1.95, '-Y');   // the staff room's, the kitchen's, the office's
            [6.4, 18.0, 27.2].forEach(function (X) { fShirt(X, 10.46, 1, Y0 + 1.6, false); }); [9.3, 22.4].forEach(function (X) { wallP('frame', X, 10.475, Y0 + 1.35, '+Y'); });   // the corridor's: framed shirts and pictures
            if (HAS('jug')) { var jq = at(5.6, 7.5); PS.put('jug', jq[0], Y0 + 0.9, jq[1], yaw('+X'), 1); }
            if (HAS('thermos')) { var tq2 = at(5.55, 9.0); PS.put('thermos', tq2[0], Y0 + 0.9, tq2[1], yaw('+X'), 1); }
            if (HAS('board')) { var bq2 = at(5.6, 10.0); PS.put('board', bq2[0], Y0 + 0.9, bq2[1], yaw('+X'), 1); }
            if (HAS('teaset')) { var tsq = at(7.2, 6.95); PS.put('teaset', tsq[0], Y0 + 0.9, tsq[1], yaw('+Y'), 1); }
            // the lock-up
            if (HAS('crate')) [[IX0 + 0.4, IY1 - 1.6, 0], [IX0 + 0.4, IY1 - 1.6, 0.27], [IX0 + 0.9, IY1 - 1.6, 0], [IX0 + 0.4, IY1 - 2.1, 0]].forEach(function (c4) { var q = at(c4[0], c4[1]); PS.put(c4[2] ? 'crate3' : 'crate', q[0], Y0 + c4[2], q[1], yaw('+Y'), 1); });
            solidAt(IX0 + 0.65, IY1 - 1.85, 0.8, 0.9, 0.55);
            if (HAS('handtruck')) { var hq3 = at(IX0 + 4.9, IY1 - 0.3); PS.put('handtruck', hq3[0], Y0, hq3[1], yaw('-Y'), 1); solidAt(IX0 + 4.9, IY1 - 0.3, 0.6, 0.5, 1.2); }
            if (HAS('ladder')) { var lq3 = at(IX0 + 0.12, IY0 + 3.2); PS.put('ladder', lq3[0], Y0, lq3[1], yaw('+X'), 1); }
            if (HAS('broom')) { var brq = at(IX0 + 0.1, IY0 + 4.2); PS.put('broom', brq[0], Y0, brq[1], yaw('+X'), 1); }
            if (HAS('dustpan')) { var dpq = at(IX0 + 0.25, IY0 + 4.6); PS.put('dustpan', dpq[0], Y0, dpq[1], yaw('+X'), 1); }
            if (HAS('fluoro')) [LX0 + 1.9, LX0 + 4.1].forEach(function (X) { var q = at(X, 4.5); PS.put('fluoro', q[0], LWP - 0.1, q[1], yaw('+Y'), 1); });
            // outside
            if (HAS('lpg')) [LX0 + 2.6, LX0 + 3.05].forEach(function (X) { var q = at(X, LY1 + 0.35); PS.put('lpg', q[0], ground(q[0], q[1]), q[1], yaw('+Y'), 1); });
            pb(LX0 + 2.3, LX0 + 3.35, LY1 + 0.05, LY1 + 0.65, GB, GB + 0.05, hex('#9d988d'), MT.concrete); solidAt(LX0 + 2.82, LY1 + 0.35, 1.0, 0.55, 0.65);   // (the gas bottles, on their plinth)
            if (HAS('trashbag')) [[LX0 + 5.4, LY1 + 0.6], [LX0 + 5.75, LY1 + 0.9]].forEach(function (t4) { var q = at(t4[0], t4[1]); PS.put('trashbag', q[0], ground(q[0], q[1]), q[1], a + t4[0], 1); });
            if (HAS('cctv')) [[0.35, -0.2, '-Y'], [L - 0.35, -0.2, '-Y'], [LX1 + 0.2, 7.8, '+X']].forEach(function (c5) { var q = at(c5[0], c5[1]); PS.put('cctv', q[0], y + 2.25, q[1], yaw(c5[2]), 1); });
            if (HAS('aircon')) { var acq = at(9.5, D + 0.16); PS.put('aircon', acq[0], y + 0.35, acq[1], yaw('+Y'), 1); pb(8.7, 10.3, D, D + 0.3, y + 0.3, y + 0.35, hex('#5a5f66'), MT.steel); solidAt(9.5, D + 0.16, 1.6, 0.34, 1.15); }
            if (HAS('utilbox')) { var ubq = at(13.4, D + 0.19); PS.put('utilbox', ubq[0], ground(ubq[0], ubq[1]), ubq[1], yaw('+Y'), 1); solidAt(13.4, D + 0.19, 0.5, 0.4, 1.0); }
            if (HAS('manhole')) [[-6.0, 10.5], [16.0, -2.6]].forEach(function (mh) { var q = at(mh[0], mh[1]); PS.put('manhole', q[0], ground(q[0], q[1]) - 0.055, q[1], a, 1); });
          }
          // the doors, for js/play.js: the outside doors (shut till the Rugby Pitches are cleared), the lock-up's roller door (down
          //  till then too), and the doors inside - the kitchen's, the office's, the staff room's and the lock-up's side door locked
          BC.PAVILION = { y: Y0, x: CH.x, z: CH.z, a: a,
            doors: [{ at: at(2.2, 9.9), len: 1.0, a: a, glass: true }, { at: at(4.4, 0.15), len: 1.6, a: a - Math.PI / 2, pair: true, glass: true }, { at: at(9.8, 0.15), len: 1.0, a: a - Math.PI / 2 },
              { at: at(sx(0, 3.5), 0.15), len: 1.0, a: a - Math.PI / 2 }, { at: at(sx(1, 3.5), 0.15), len: 1.0, a: a - Math.PI / 2 }, { at: at(L - 0.15, 11.05), len: 0.9, a: a }],
            inner: [{ at: at(2.825, 6.4), len: 0.95, a: a - Math.PI / 2 }, { at: at(3.4, 7.75), len: 0.9, a: a },
              { at: at(8.25, 10.4), len: 0.9, a: a - Math.PI / 2, locked: true }, { at: at(10.45, 10.4), len: 0.9, a: a - Math.PI / 2, locked: true },
              { at: at(20.05, 10.4), len: 0.9, a: a - Math.PI / 2, locked: true }, { at: at(21.0, 3.4), len: 0.8, a: a - Math.PI / 2 },
              { at: at(sx(0, 4.2), 10.4), len: 0.9, a: a - Math.PI / 2 }, { at: at(sx(0, 4.2), 6.2), len: 0.9, a: a - Math.PI / 2 }, { at: at(sx(0, 4.84), 9.45), len: 0.9, a: a },
              { at: at(sx(1, 4.2), 10.4), len: 0.9, a: a - Math.PI / 2 }, { at: at(sx(1, 4.2), 6.2), len: 0.9, a: a - Math.PI / 2 }, { at: at(sx(1, 4.84), 9.45), len: 0.9, a: a },
              { at: at(LX0 + 1.65, LY1 - 0.15), len: 0.9, a: a - Math.PI / 2, locked: true }],
            shuts: [{ at: at(LX1 - 0.15, 4.5), w: 3.6, h: 2.6, a: a, y: Y0 }] };
        })();
        // the Eisenhower Playing Fields board at the lay-by (the commemorative panel: posts, a dark board under a gold title band)
        var bx0 = -3.6, bz0 = -4.5;
        [-0.95, 0.95].forEach(function (o) { box(F, a, bx0, bz0 + o, 0.12, 0.12, y0, y0 + 2.2, hex('#3a3a3a'), MT.metal, 1); });
        box(F, a, bx0 + 0.04, bz0, 0.06, 2.0, y0 + 0.75, y0 + 2.05, hex('#25292c'), MT.paint, 1);
        box(F, a, bx0 + 0.08, bz0, 0.03, 1.9, y0 + 1.82, y0 + 1.98, hex('#e2c12e'), MT.paint);   // (the yellow title band)
        // (photographs: the panel below it - old photographs of the visit down its left, a green map of the fields on its right)
        [[0.62, 1.3, 1.72, '#8b7d66'], [0.62, 0.84, 1.26, '#6f7469'], [0.21, 1.3, 1.72, '#7c7f78']].forEach(function (ph) { box(F, a, bx0 + 0.075, bz0 + ph[0], 0.012, 0.38, y0 + ph[1], y0 + ph[2], hex(ph[3]), MT.paint); });
        box(F, a, bx0 + 0.075, bz0 - 0.45, 0.012, 0.92, y0 + 0.84, y0 + 1.72, hex('#5f8f4e'), MT.paint);   // (the map)
        [[-0.25, 1.38, 0.3, 0.22], [-0.62, 1.38, 0.3, 0.22], [-0.25, 1.05, 0.3, 0.22], [-0.62, 1.05, 0.3, 0.22]].forEach(function (pc) { box(F, a, bx0 + 0.083, bz0 + pc[0], 0.006, pc[2], y0 + pc[1], y0 + pc[1] + pc[3], hex('#86b86a'), MT.paint); });   // (its pitches)
        box(F, a, bx0 + 0.083, bz0 - 0.45, 0.006, 0.92, y0 + 1.64, y0 + 1.7, hex('#4f7fb0'), MT.paint);   // (the river along its top)
        box(F, a, bx0 + 0.083, bz0 + 0.21, 0.006, 0.38, y0 + 0.86, y0 + 1.24, hex('#d8d6ce'), MT.paint);   // (the story)
        if (ctx.letters) { var ux = -Math.sin(a), uz = -Math.cos(a), nx = Math.cos(a), nz = -Math.sin(a), pb = F(bx0 + 0.11, bz0);
          ctx.letters('THE EISENHOWER PLAYING FIELDS', pb, ux, uz, nx, nz, y0 + 1.86, 0.012, hex('#26292c')); }
      })();
      // Castle Lane's houses (SITES.laneHouses; local x to the back gardens, east; local z along the lane, south)
      SITES.laneHouses.forEach(function (S, k) {
        var F = frame(S), a = S.a, y = S.y, BRK = hex(['#8d4b38', '#93513c', '#874635'][k]), RFC = hex('#6f5a47'), FR = hex('#f1efe8'), WINC = hex('#24303a'),
          FEN = hex('#7b5a3c'), HEDGE = hex('#2f5a2c');
        box(F, a, 0, 0, 8, 20, y - 0.8, y + 5.5, BRK, MT.brick, 1);
        pitched(F, a, y + 5.5, 4, 10, 2.8, RFC, BRK, 0.35);
        [-5, 5].forEach(function (z) { box(F, a, 0, z, 0.7, 1.1, y + 7.3, y + 9.1, BRK, MT.brick, 1); box(F, a, 0, z, 0.8, 1.2, y + 9.1, y + 9.25, hex('#9a8f84'), MT.concrete); });
        [-1, 1].forEach(function (side) { [-7.6, -2.6, 2.6, 7.6].forEach(function (z) { [1.5, 4.1].forEach(function (wy) {
          box(F, a, side * 4.03, z, 0.06, 1.3, y + wy - 0.6, y + wy + 0.6, FR, MT.paint); box(F, a, side * 4.06, z, 0.04, 1.1, y + wy - 0.5, y + wy + 0.5, WINC, MT.glass); }); }); });
        [-5, 5].forEach(function (z) { box(F, a, -4.05, z, 0.08, 1.0, y, y + 2.1, hex(['#2e4a6b', '#6b2e2e', '#2e5b3c'][k]), MT.paint);
          var pc = F(-6.3, z); if (laneDist(pc[0], pc[1]) > 4.5) box(F, a, -6.3, z, 4.4, 1.2, y - 0.2, y + 0.06, hex('#a9a499'), MT.paving); });   // front doors (one to each house of the pair), their paths
        // the outhouse at the back by the south gable: rendered, a flat dark roof
        box(F, a, 7.5, 12, 5, 5, y - 0.4, y + 2.6, hex('#b9ad9c'), MT.render, 1); box(F, a, 7.5, 12, 5.3, 5.3, y + 2.6, y + 2.8, hex('#3b3d40'), MT.roof, 4);
        // front hedge along the lane (gaps for the paths), the back gardens: post-and-rail between them, the field hedge at their end
        [[-11, -6.1], [-3.9, 3.9], [6.1, 11]].forEach(function (r) { for (var hz = r[0]; hz < r[1] - 0.01; hz += 0.7) { var e = Math.min(hz + 0.7, r[1]), c0 = F(-8.6, (hz + e) / 2);
          if (laneDist(c0[0], c0[1]) < 3.0) continue;   // (never out over the lane)
          box(F, a, -8.6, (hz + e) / 2, 0.8, e - hz, y - 0.2, y + 1.1, HEDGE, MT.leaf, 1); } });
        function fence(lx0, lz0, lx1, lz1) { var L = Math.hypot(lx1 - lx0, lz1 - lz0), ang = a - Math.atan2(lz1 - lz0, lx1 - lx0), n = Math.ceil(L / 2.4);
          function gy(t) { var c = F(lx0 + (lx1 - lx0) * t, lz0 + (lz1 - lz0) * t); return ground(c[0], c[1]); }
          for (var i = 0; i <= n; i++) { var t = i / n, g = gy(t); box(F, a, lx0 + (lx1 - lx0) * t, lz0 + (lz1 - lz0) * t, 0.11, 0.11, g - 0.3, g + 1.2, FEN, MT.wood);
            if (i < n) { var tm = (i + 0.5) / n, gm = (g + gy((i + 1) / n)) / 2, seg = L / n, rise = gy((i + 1) / n) - g, sl = Math.atan2(rise, seg);
              [0.45, 0.95].forEach(function (h) { var c = F(lx0 + (lx1 - lx0) * tm, lz0 + (lz1 - lz0) * tm); B.add(BC.P.box(), M4.trs(c[0], gm + h + 0.05, c[1], ang, Math.hypot(seg, rise), 0.1, 0.06, 0, sl), FEN, MT.wood);
                if (h > 0.5) cols.add(c[0], c[1], seg / 2, 0.08, ang, gm, gm + 1.1, 1); }); } } }
        fence(4.2, 0, 19, 0); fence(4.5, 14.6, 19, 14.6); if (k === 0) fence(4.2, -10.5, 19, -10.5);
        for (var hz = -10; hz < 14.9; hz += 2.5) { var hc = F(19.4, hz + 1.25), hg = ground(hc[0], hc[1]); box(F, a, 19.4, hz + 1.25, 1.2, 2.55, hg - 0.4, hg + 1.8, HEDGE, MT.leaf, 1); }   // (following the rising field)
      });
      // (v227) the fence between Castle Lane and the playing fields: green weld-mesh panels about five feet (1.52 m) high on green
      //  posts, the whole length of the fields on the lane's west side - from a galvanised metal field gate at its south end, by the
      //  castle pitch, to the fields' north end - open only by the changing rooms (the pavilion and its lay-by, the way onto the
      //  pitches). It stands on the lane's shoulder, at the top of the step down to the end pitch. (Was timber post-and-rail, in two
      //  short runs)
      (function () {
        var L = (BC.SITE && BC.SITE.castleLane) || [], GRN = hex('#2c5636'), MESH = hex('#3d7a4a'), GALV = hex('#a4abb0'), FH = 1.52, OF = 3.3, GM = ctx.G || B;
        function seg(p, q) { var dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, nx = -uz, nz = ux; if (nx > 0) { nx = -nx; nz = -nz; } return { dx: dx, dz: dz, l: l, ux: ux, uz: uz, nx: nx, nz: nz }; }
        function post(x, z, h, col, w) { var g = ground(x, z); B.add(BC.P.box(), M4.trs(x, g + (h - 0.3) / 2, z, 0, w, h + 0.3, w), col, MT.metal); return g; }
        function runs(zA, zB) {   // along the lane between two z's, 3.3 m off its centre on the field side (the field's own segments, northwards)
          for (var i = 0; i < L.length - 1; i++) { var p = L[i], q = L[i + 1]; if (Math.max(p[1], q[1]) < zA || Math.min(p[1], q[1]) > zB || q[1] < p[1]) continue;
            var S = seg(p, q), t0 = Math.max(0, (zA - p[1]) / S.dz), t1 = Math.min(1, (zB - p[1]) / S.dz); if (t1 - t0 < 1e-3) continue;
            var n = Math.max(1, Math.ceil((t1 - t0) * S.l / 2.5)), ry = Math.atan2(-S.uz, S.ux), sl = (t1 - t0) * S.l / n;
            for (var k = 0; k <= n; k++) { var t = t0 + (t1 - t0) * k / n, x = p[0] + S.dx * t + S.nx * OF, z = p[1] + S.dz * t + S.nz * OF; post(x, z, FH + 0.05, GRN, 0.07);
              if (k < n) { var t2 = t0 + (t1 - t0) * (k + 0.5) / n, xm = p[0] + S.dx * t2 + S.nx * OF, zm = p[1] + S.dz * t2 + S.nz * OF, gm = ground(xm, zm);
                GM.add(BC.P.box(), M4.trs(xm, gm + 0.02 + FH / 2, zm, ry, sl, FH - 0.04, 0.02), MESH, GM !== B && MT.mesh ? MT.mesh : MT.glass);   // (the mesh, seen through - v357: its wires drawn by the shader)
                [0.04, 0.42, 0.95, FH - 0.02].forEach(function (h) { B.add(BC.P.box(), M4.trs(xm, gm + h, zm, ry, sl, 0.035, 0.035), GRN, MT.metal); });   // (its wires and V-bends)
                for (var v = 0.2; v < sl - 0.05; v += 0.2) { var vx = xm + S.ux * (v - sl / 2), vz = zm + S.uz * (v - sl / 2); B.add(BC.P.box(), M4.trs(vx, gm + 0.02 + FH / 2, vz, ry, 0.014, FH - 0.04, 0.014), GRN, MT.metal); }
                cols.add(xm, zm, sl / 2, 0.06, ry, gm - 0.3, gm + FH, 1); } } }
        }
        // the metal field gate at the south end, by the castle pitch: galvanised, five bars and a brace, hung between two posts, shut
        var GZ0 = -639.4, GW = 3.7, gi = -1;
        for (var ii = 0; ii < L.length - 1; ii++) if (Math.abs(L[ii][1] - GZ0) < 0.05 && L[ii + 1][1] > L[ii][1]) gi = ii;
        var zGate = GZ0;
        if (gi >= 0) { var p0 = L[gi], S0 = seg(p0, L[gi + 1]), ax = p0[0] + S0.nx * OF, az = p0[1] + S0.nz * OF, bx = ax + S0.ux * GW, bz = az + S0.uz * GW, gry = Math.atan2(-S0.uz, S0.ux);
          var ga = post(ax, az, 1.55, GALV, 0.13), gb = post(bx, bz, 1.55, GALV, 0.13), gy = Math.max(ga, gb), mx = (ax + bx) / 2, mz = (az + bz) / 2, LW = GW - 0.2;
          [0.18, 0.42, 0.66, 0.9, 1.15].forEach(function (h) { B.add(BC.P.box(), M4.trs(mx, gy + h, mz, gry, LW, h > 1.1 || h < 0.2 ? 0.05 : 0.035, 0.04), GALV, MT.metal); });
          [-1, 1].forEach(function (e) { B.add(BC.P.box(), M4.trs(mx + S0.ux * e * LW / 2, gy + 0.66, mz + S0.uz * e * LW / 2, gry, 0.05, 1.0, 0.05), GALV, MT.metal); });
          var br = Math.hypot(LW * 0.55, 0.95), ba = Math.atan2(0.95, LW * 0.55); B.add(BC.P.box(), M4.trs(mx - S0.ux * LW * 0.2, gy + 0.66, mz - S0.uz * LW * 0.2, gry, br, 0.035, 0.035, 0, ba), GALV, MT.metal);
          cols.add(mx, mz, GW / 2, 0.08, gry, Math.min(ga, gb) - 0.3, gy + 1.25, 1);
          zGate = p0[1] + S0.dz / S0.l * GW; }
        runs(zGate, -500.5); runs(-443.5, -372);   // (open only at the lay-by and the clubhouse (v422: the fence now starts past its far gable); to the fields' north end)
      })();
    })();

    // ---------- the Portora gate screen ----------
    //  (Street View, Sept 2025: from Lough Shore Road the low rubble wall with railings along the road ends at a square pier; a short
    //   railing on a low wall runs on to the first pair of Corinthian columns, the wrought-iron carriage gates hang between the pairs,
    //   and the drive passes the far pair. The gates' leaves are drawn each frame (js/cine.js) so they can swing - open for the
    //   arrival, shut by THE GLITCH's lockdown)
    (function () {
      var S = SITES.gates, F = frame(S), a = S.a, gy = ground(S.x, S.z), STN = hex('#a29e95'), CAP = hex('#b3aea3'), IRON = hex('#16181a'), SH = hex('#97948c');   // (the columns and entablatures are smooth dressed stone, not coursed - the photograph)
      // (v207) each column as the photographs show them (the Irish Aesthete, Jan 2016; Street View): weathered grey limestone, the
      //  shaft plain - not fluted - in five drums with their joints showing and a gentle entasis, on an Attic base (two tori and a
      //  scotia) on a square plinth and pedestal block; a Corinthian capital - a bell wrapped in two rows of acanthus leaves curling
      //  out at their tips, volutes springing to the corners, a concave-sided abacus with a fleuron on each face; the stone stained
      //  darker low down and in the shadowed mouldings. (They came from the bow-fronted portico of Innismore Hall, c.1840)
      function stone(k, d) { var r = 0.5 + 0.5 * Math.sin(k * 12.9898 + 78.233), v = (r - 0.5) * 0.09 - (d || 0) * 1.4; return [0.53 + v, 0.53 + v * 0.98, 0.505 + v * 0.95]; }   // (weathered grey limestone, no two stones quite alike)
      function column(lx, ci) { var c = F(lx, 0), x = c[0], z = c[1], y = gy;
        B.add(PR.topSides, M4.trs(x, y + 0.2, z, a, 1.06, 0.5, 1.06), stone(ci, 0.07), MT.concrete);                 // pedestal block, darkened by the splash
        B.add(PR.topSides, M4.trs(x, y + 0.535, z, a, 0.98, 0.17, 0.98), stone(ci + 1, 0.04), MT.concrete);        // plinth
        B.add(P.torus(20, 0.16), M4.trs(x, y + 0.67, z, 0, 0.86, 0.86, 0.86), stone(ci + 2, 0.03), MT.render);    // lower torus
        B.add(P.cyl(20, 1, 1, false), M4.trs(x, y + 0.76, z, 0, 0.74, 0.1, 0.74), stone(ci + 3, 0.08), MT.render);  // scotia, in shadow
        B.add(P.torus(20, 0.14), M4.trs(x, y + 0.83, z, 0, 0.8, 0.8, 0.8), stone(ci + 4, 0.02), MT.render);        // upper torus
        var D = 5, y0 = 0.88, y1 = 5.3, dh = (y1 - y0) / D;
        function dia(t) { return t < 0.33 ? 0.76 : 0.76 - 0.1 * Math.pow((t - 0.33) / 0.67, 1.4); }   // (entasis: straight for a third, then tapering)
        for (var d = 0; d < D; d++) { var t0 = d / D, t1 = (d + 1) / D, r0 = dia(t0), r1 = dia(t1);
          B.add(P.cyl(28, r1 / r0, 1, false), M4.trs(x, y + y0 + dh * (d + 0.5), z, d * 0.7, r0, dh - 0.012, r0), stone(ci * 7 + d, d === 0 ? 0.03 : 0), MT.render);
          if (d > 0) B.add(P.cyl(28, 1, 1, false), M4.trs(x, y + y0 + dh * d, z, 0, r0 - 0.008, 0.016, r0 - 0.008), [0.42, 0.41, 0.39], MT.render); }   // (the drum joints)
        for (var sk = 0; sk < 7; sk++) { var sa2 = (sk * 2.4 + ci * 1.3), sl2 = 0.8 + ((sk * 37 + ci * 11) % 10) / 10 * 2.6, sy2 = y + 5.2 - sl2 / 2 - ((sk * 13) % 5) * 0.2, sr = dia((sy2 - y - y0) / (y1 - y0)) / 2 + 0.002;
          B.add(P.box(), M4.trs(x + Math.sin(sa2) * sr, sy2, z + Math.cos(sa2) * sr, sa2, 0.05 + (sk % 3) * 0.03, sl2, 0.004), [0.4, 0.4, 0.37], MT.render); }   // (rain streaks)
        B.add(P.torus(24, 0.12), M4.trs(x, y + 5.33, z, 0, 0.72, 0.72, 0.72), stone(ci + 5), MT.render);           // astragal
        B.add(P.cyl(24, 1.24, 1, false), M4.trs(x, y + 5.74, z, 0, 0.68, 0.8, 0.68), stone(ci + 6, 0.05), MT.render);   // the bell
        for (var row = 0; row < 2; row++) for (var k = 0; k < 8; k++) {   // two rows of acanthus leaves, the upper set between the lower
          var an = (k + (row ? 0.5 : 0)) / 8 * Math.PI * 2, rr = row ? 0.4 : 0.37, ly = y + 5.36 + row * 0.27, lx2 = x + Math.sin(an) * rr, lz2 = z + Math.cos(an) * rr, hh = row ? 0.46 : 0.4;
          B.add(P.sphere(10), M4.trs(lx2, ly + hh * 0.42, lz2, an, 0.17, hh, 0.07, 0.12), stone(ci + 9 + k, 0.02), MT.render);
          B.add(P.sphere(8), M4.trs(x + Math.sin(an) * (rr + 0.08), ly + hh * 0.88, z + Math.cos(an) * (rr + 0.08), an, 0.15, 0.1, 0.12, 0.9), stone(ci + 3 + k, 0.06), MT.render); }   // (each leaf's tip curling out)
        for (var v = 0; v < 4; v++) { var va = a + Math.PI / 4 + v * Math.PI / 2, vx = x + Math.sin(va) * 0.5, vz = z + Math.cos(va) * 0.5;   // the corner volutes, and their stalks
          B.add(P.torus(14, 0.3), M4.trs(vx, y + 6.0, vz, va, 0.16, 0.16, 0.16, Math.PI / 2), stone(ci + 20 + v, 0.04), MT.render);
          B.add(P.cyl(10, 0.6, 1, false), M4.trs(x + Math.sin(va) * 0.38, y + 5.86, z + Math.cos(va) * 0.38, va, 0.07, 0.3, 0.07, 0.6), stone(ci + 24 + v, 0.03), MT.render); }
        B.add(PR.topSides, M4.trs(x, y + 6.17, z, a, 1.02, 0.1, 1.02), stone(ci + 30), MT.render);                 // abacus
        B.add(PR.topSides, M4.trs(x, y + 6.245, z, a, 0.96, 0.05, 0.96), stone(ci + 31, 0.03), MT.render);
        for (var f2 = 0; f2 < 4; f2++) { var fa = a + f2 * Math.PI / 2, fx = x + Math.sin(fa) * 0.52, fz = z + Math.cos(fa) * 0.52; B.add(P.sphere(8), M4.trs(fx, y + 6.17, fz, fa, 0.09, 0.09, 0.05), stone(ci + 33 + f2, 0.05), MT.render); }   // (fleurons)
        cols.add(c[0], c[1], 0.5, 0.5, a, gy, gy + 6.3, 1); }
      var CN = 0;
      [[-5.58, -3.38], [3.38, 5.58]].forEach(function (pr) {   // two pairs, each under its entablature (v181, from the photograph: the pair's columns wider apart - a pedestrian way between)
        column(pr[0], CN++); column(pr[1], CN++); var m = (pr[0] + pr[1]) / 2, EW = Math.abs(pr[1] - pr[0]) + 1.24;
        // the entablature over the pair: an architrave of two fascias and a fillet, a plain frieze, then the cornice - bed mould, the
        //  deep overhanging corona with its shadowed soffit, and a moulded top
        [[6.27, 6.44, 0.9, 0, 0.02], [6.44, 6.6, 0.95, 0.03, 0], [6.6, 6.65, 1.0, 0.05, 0.03], [6.65, 6.93, 0.92, 0, 0.01], [6.93, 7.01, 1.06, 0.08, 0.05],
          [7.01, 7.17, 1.32, 0.22, 0.0], [7.17, 7.26, 1.22, 0.16, 0.02]].forEach(function (L2, li) {
          box(F, a, m, 0, EW + L2[3] * 2, L2[2], gy + L2[0], gy + L2[1], stone(40 + li + pr[0], L2[4]), MT.render); });
        box(F, a, m, 0, EW + 0.4, 1.28, gy + 7.0, gy + 7.015, [0.4, 0.39, 0.37], MT.render);   // (the corona's soffit, dark in its shadow)
        // (between the pair, a tall iron panel - the left one the pedestrian gate - with the gilded band of ovals the carriage gates have)
        var sd0 = m < 0 ? -1 : 1, la = sd0 * 3.72, lb = sd0 * 5.24, GILT = hex('#a8842f');
        for (var b2 = 0; b2 <= 8; b2++) box(F, a, la + (lb - la) * b2 / 8, 0, 0.03, 0.03, gy + 0.08, gy + 4.45, IRON, MT.metal);
        [0.25, 3.45, 4.25].forEach(function (hh) { box(F, a, (la + lb) / 2, 0, Math.abs(lb - la), 0.05, gy + hh, gy + hh + 0.05, IRON, MT.metal); });
        for (var o2 = 0; o2 < 4; o2++) { var oc = F(la + (lb - la) * (o2 + 0.5) / 4, 0); B.add(P.torus(14, 0.12), M4.trs(oc[0], gy + 3.85, oc[1], a, 0.3, 0.05, 0.62, Math.PI / 2), GILT, MT.metal); }
        cols.add(F((la + lb) / 2, 0)[0], F((la + lb) / 2, 0)[1], Math.abs(lb - la) / 2, 0.08, a, gy - 0.5, gy + 4.5, 1); });
      // a granite-sett apron in front of the gates, out to the road (the photograph)
      // (v281) the gateway's apron: the plan's own drive surface (data/fine.js class 3) laid from the gates out to the road over the whole
      //  width of the screen - see js/world.js, where the plan's raster is read; the flat slab that stood here stopped short of the road

      // the carriage gates: two leaves hung on the inner columns, 2.9 m each (drawn and made solid in js/cine.js)
      BC.PORTORA_GATE = { x: S.x, z: S.z, a: a, gy: gy, hinge: 3.05, leaf: 2.95, open: 0 };
      // the short railing on its low wall from the first pair to the end pier, where the roadside wall takes over (js/boundary.js)
      //  - on both sides (v181: the east side had none, and you could walk round the gates); from each end pier the site plan's existing
      //  wall (west) and hedge (east) run on to the roadside boundary (data/boundary.js)
      [-1, 1].forEach(function (sd) {
        box(F, a, sd * 6.86, 0, 1.5, 0.5, gy - 0.5, gy + 0.45, STN, MT.ashlar, 1);   // (v181: the railings beside the gates as tall as the gates, on a low plinth - the photograph)
        for (var b = 0; b < 8; b++) box(F, a, sd * (6.2 + b * 0.19), 0, 0.03, 0.03, gy + 0.45, gy + 2.95, IRON, MT.metal);
        [0.62, 2.55, 2.9].forEach(function (hh) { box(F, a, sd * 6.86, 0, 1.5, 0.04, gy + hh, gy + hh + 0.05, IRON, MT.metal); }); cols.add(F(sd * 6.86, 0)[0], F(sd * 6.86, 0)[1], 0.75, 0.12, a, gy - 0.5, gy + 3.0, 1);
        box(F, a, sd * 8.2, 0, 1.2, 1.2, gy - 0.5, gy + 2.6, hex('#c7c1b2'), MT.ashlar, 1); box(F, a, sd * 8.2, 0, 1.35, 1.35, gy + 2.6, gy + 2.8, CAP, MT.ashlar); });
      // the school's sign board behind the roadside railings beyond the pier (navy, white lettering), on two posts
      var sb = F(-11.2, 0.35), sg = ground(sb[0], sb[1]);   // (in front of the wall, facing the road)
      box(F, a, -11.2, 0.35, 2.4, 0.08, sg + 1.2, sg + 2.7, hex('#1f2f5c'), MT.paint, 1);
      [-1, 1].forEach(function (s2) { box(F, a, -11.2 + s2 * 0.9, 0.3, 0.1, 0.1, sg, sg + 1.25, hex('#2a2c30'), MT.metal); });
      if (ctx.letters) { var ux = Math.cos(a), uz = -Math.sin(a), nx = Math.sin(a), nz = Math.cos(a), lp = F(-11.2, 0.4);
        ctx.letters('ENNISKILLEN', lp, ux, uz, nx, nz, sg + 2.35, 0.02, hex('#f2f2f2')); ctx.letters('ROYAL GRAMMAR', lp, ux, uz, nx, nz, sg + 2.0, 0.02, hex('#f2f2f2')); ctx.letters('SCHOOL', lp, ux, uz, nx, nz, sg + 1.65, 0.02, hex('#f2f2f2')); }
    })();
  };
})(window.BC = window.BC || {});
