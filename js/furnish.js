/* Standard furniture for every room by its use, laid out neatly (the plans' own furniture symbols are not used): pupils' desks in
   rows facing the front in the classrooms, computer desks in the ICT rooms, lab benches in the science labs, big tables in the art
   rooms, kitchen islands in the HE room, keyboards in music, desks in the offices, sofas in the staff room and the chill-out
   space, tables and benches in the dining room, gym machines in the fitness room, benches in the cloaks and changing rooms.
   Nothing is put in a doorway's way, in a wall, or on top of anything else. */
(function (BC) {
  'use strict';
  BC.furnish = function (ctx) {
    var DISPQ = [];
    BC.PROPS = [];
    var S = ctx.S, info = ctx.info, FB = ctx.FB, cols = ctx.cols, PRIMS = ctx.PRIMS, hex = ctx.hex, MT = ctx.MT, P = ctx.P, M4 = BC.M4;
    var WOOD = hex('#c9b48e'), WOOD2 = hex('#b9a27c'), LEG = hex('#555a60'), GREYT = hex('#3d4248'), WHITE = hex('#eceae4'), BLACK = hex('#121416'),
      DARK = hex('#2a2d31'), STEEL = hex('#b7bcc1'), CHAIRS = ['#2b4766', '#33373d', '#2b4766', '#3c4147'].map(hex), SOFA = [hex('#3b6e8f'), hex('#8f4a3b'), hex('#4f7a3a')];
    var stats = { rooms: 0, items: 0 };
    // (v303, tests only - ?furnaudit: every part set down is filed with the piece it belongs to, for tools/audit/clip.js to find the
    //  pieces that run into one another or into the walls)
    var AUD = typeof location !== 'undefined' && /furnaudit/.test(location.search), AG = 0, AD = 0, ATAG = '', ALINES = null, AFN = '';
    if (AUD) { var FB0 = FB, FA = BC.__FA = { r: [], tag: [] };
      FB = { add: function (prim, m, col, mat) { FB0.add(prim, m, col, mat); var p = prim.p; if (!p || !p.length) return this;
          if (AD === 0) { var st = (new Error().stack || '').split('\n'), fr = ''; for (var i = 2; i < st.length; i++) { if (/ at (bx|place|Object\.add) /.test(st[i])) continue; fr = st[i]; break; }
            var ln = ((fr.match(/\/js\/([a-z0-9]+)\.js/) || [])[1] || '') + ':' + ((fr.match(/:(\d+):\d+\)?$/) || [])[1] || '?'), fn = (fr.match(/ at ([^ ]+) /) || [])[1] || '';
            var sameSpot = FA.r.length && Math.hypot(FA.r[FA.r.length - 9] - m[12], FA.r[FA.r.length - 8] - m[14]) < 0.02;   // (the parts of one thing drawn on one line: one piece)
            if (!ALINES || (ALINES.has(ln) && !sameSpot) || fn !== AFN) { AG++; ALINES = new Set(); AFN = fn; ATAG = 'L' + ln + '|' + (CURROOM || ''); } ALINES.add(ln); }
          var e = prim.__e; if (!e) { e = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (var j = 0; j < p.length; j++) for (var k = 0; k < 3; k++) { if (p[j][k] < e[k]) e[k] = p[j][k]; if (p[j][k] > e[k + 3]) e[k + 3] = p[j][k]; } try { prim.__e = e; } catch (er) { } }
          var cx = (e[0] + e[3]) / 2, cy = (e[1] + e[4]) / 2, cz = (e[2] + e[5]) / 2, hx = (e[3] - e[0]) / 2, hy = (e[4] - e[1]) / 2, hz = (e[5] - e[2]) / 2;
          var wx = m[0] * cx + m[4] * cy + m[8] * cz + m[12], wy = m[1] * cx + m[5] * cy + m[9] * cz + m[13], wz = m[2] * cx + m[6] * cy + m[10] * cz + m[14];
          var tilt = Math.abs(m[1]) + Math.abs(m[9]) + Math.abs(m[4]) + Math.abs(m[6]) > 1e-3, X, Z, HX, HZ, HY;
          if (!tilt) { var lx = Math.hypot(m[0], m[2]) || 1e-9, lz = Math.hypot(m[8], m[10]) || 1e-9; X = [m[0] / lx, m[2] / lx]; HX = hx * lx; HZ = hz * lz; HY = hy * Math.abs(m[5]); }
          else { X = [1, 0]; HX = hx * Math.abs(m[0]) + hy * Math.abs(m[4]) + hz * Math.abs(m[8]); HY = hx * Math.abs(m[1]) + hy * Math.abs(m[5]) + hz * Math.abs(m[9]); HZ = hx * Math.abs(m[2]) + hy * Math.abs(m[6]) + hz * Math.abs(m[10]); }
          FA.r.push(wx, wz, X[0], X[1], HX, HZ, wy - HY, wy + HY, AD > 0 ? AG : AG); FA.tag.push(ATAG); return this; } };
    }
    function AW(f, nm) { if (!AUD) return f; return function () { if (AD === 0) { AG++; ALINES = null; ATAG = nm + '|' + (CURROOM || ''); } AD++; try { return f.apply(this, arguments); } finally { AD--; if (AD === 0) ALINES = null; } }; }
    // (v303) what stands on what, for js/play.js (the Easter eggs set down on a real desk, a real screen, the real copier): the desk
    //  and worktop tops [x, z, top, a, half along local x, half along local z], the screens on them [x, z, y, a, kind], the copiers
    //  [x, z, y, a], and what already stands on a top [centre x, centre z, y, half along its x, half along its z, a]
    var TOPS = BC.TOPS = [], TOPG = new Map(), MONS = BC.MONS = [], COPIERS = BC.COPIERS = [], ONTOP = BC.ONTOP = [];
    function topAdd(x, z, yt, a, w, d) { var t = [x, z, yt, a, w / 2, d / 2, CURROOM || '', CURKIND || ''], r = Math.hypot(w, d) / 2; TOPS.push(t);
      for (var gx = Math.floor((x - r) / 4); gx <= Math.floor((x + r) / 4); gx++) for (var gz = Math.floor((z - r) / 4); gz <= Math.floor((z + r) / 4); gz++) { var k = gx * 100003 + gz, L = TOPG.get(k); if (!L) TOPG.set(k, L = []); L.push(t); } }
    function topAt(x, z, y) { var L = TOPG.get(Math.floor(x / 4) * 100003 + Math.floor(z / 4)); if (!L) return null;
      for (var i = 0; i < L.length; i++) { var t = L[i]; if (Math.abs(t[2] - y) > 0.03) continue; var dx = x - t[0], dz = z - t[1], ca = Math.cos(t[3]), sa = Math.sin(t[3]);
        if (Math.abs(dx * ca - dz * sa) <= t[4] + 0.02 && Math.abs(dx * sa + dz * ca) <= t[5] + 0.02) return t; } return null; }
    function sat(ax, az, ahx, ahz, aa, bx2, bz, bhx, bhz, ba) {   // (two rectangles' least overlap over their four axes - negative: apart)
      var A0 = [Math.cos(aa), -Math.sin(aa)], A1 = [Math.sin(aa), Math.cos(aa)], B0 = [Math.cos(ba), -Math.sin(ba)], B1 = [Math.sin(ba), Math.cos(ba)], dx = bx2 - ax, dz = bz - az, best = 1e9, N = [A0, A1, B0, B1];
      for (var i = 0; i < 4; i++) { var n = N[i], o = ahx * Math.abs(A0[0] * n[0] + A0[1] * n[1]) + ahz * Math.abs(A1[0] * n[0] + A1[1] * n[1]) + bhx * Math.abs(B0[0] * n[0] + B0[1] * n[1]) + bhz * Math.abs(B1[0] * n[0] + B1[1] * n[1]) - Math.abs(dx * n[0] + dz * n[1]); if (o < best) best = o; }
      return best; }
    function topNear(x, z, y) { var best = null, bd = 0.35; for (var gx = -1; gx <= 1; gx++) for (var gz = -1; gz <= 1; gz++) { var L = TOPG.get((Math.floor(x / 4) + gx) * 100003 + Math.floor(z / 4) + gz); if (!L) continue;
        for (var i = 0; i < L.length; i++) { var t = L[i]; if (Math.abs(t[2] - y) > 0.03) continue; var dx = x - t[0], dz = z - t[1], ca = Math.cos(t[3]), sa = Math.sin(t[3]), d = Math.max(Math.abs(dx * ca - dz * sa) - t[4], Math.abs(dx * sa + dz * ca) - t[5]); if (d < bd) { bd = d; best = t; } } }
      return best; }
    // (v303) a loose thing set down on a top - papers and binders, a phone, a laptop, a parts box - goes where it fits: wholly on the top
    //  and clear of what already stands on it, moved along the top as little as it takes; where it fits nowhere it is left off
    function putLoose(m, x, z, y, a0, opts, s, alt) { var t = TOPS.length ? topNear(x, z, y) : null; if (!t) { putM(m, x, z, y, a0, opts, s); return true; }
      var R0 = Math.hypot(t[4], t[5]) + 1.5, NB = ONTOP.filter(function (q) { return Math.abs(q[2] - y) < 0.05 && Math.hypot(q[0] - t[0], q[1] - t[1]) < R0; }), tc = Math.cos(t[3]), ts = Math.sin(t[3]);
      if (!putLoose.C) { putLoose.C = []; for (var du = -1.2; du <= 1.2001; du += 0.05) for (var dv = -0.8; dv <= 0.8001; dv += 0.05) putLoose.C.push([du, dv, du * du + dv * dv]); putLoose.C.sort(function (p, q) { return p[2] - q[2]; }); }
      var C = putLoose.C, MS = [m].concat(alt ? [alt] : []);
      for (var mi = 0; mi < MS.length; mi++) for (var ri = 0; ri < 2; ri++) { var mm = MS[mi], a = a0 + ri * Math.PI / 2, b = mbb(mm), k = s || 1, mx = (b[0] + b[2]) / 2 * k, mz = (b[1] + b[3]) / 2 * k, hx = (b[2] - b[0]) / 2 * k, hz = (b[3] - b[1]) / 2 * k, ca = Math.cos(a), sa = Math.sin(a);
        for (var i = 0; i < C.length; i++) { var px = x + C[i][0] * tc + C[i][1] * ts, pz = z - C[i][0] * ts + C[i][1] * tc, cx = px + mx * ca + mz * sa, cz = pz - mx * sa + mz * ca, ok = true;
          for (var e = 0; e < 4 && ok; e++) { var ex = (e & 1 ? 1 : -1) * hx, ez = (e & 2 ? 1 : -1) * hz, dx = cx + ex * ca + ez * sa - t[0], dz = cz - ex * sa + ez * ca - t[1];
            if (Math.abs(dx * tc - dz * ts) > t[4] + 0.01 || Math.abs(dx * ts + dz * tc) > t[5] + 0.01) ok = false; }
          if (!ok) continue;
          for (var j = 0; j < NB.length && ok; j++) { var q = NB[j]; if (sat(cx, cz, hx, hz, a, q[0], q[1], q[3], q[4], q[5]) > 0.005) ok = false; }
          if (!ok) continue;
          putM(mm, px, pz, y, a, opts, s); var LS = BC.__loose = BC.__loose || { ok: 0, moved: 0, left: 0, small: 0 }; if (i || ri) LS.moved++; else LS.ok++; if (mi) LS.small++; return true; } }
      (BC.__loose = BC.__loose || { ok: 0, moved: 0, left: 0, small: 0 }).left++; return false; }
    function onTop(x, z, y, hx, hz, a) { if (TOPS.length && topAt(x, z, y)) ONTOP.push([x, z, y, hx, hz, a || 0]); }
    function mbb(m) { if (m.__bb) return m.__bb; var b = [1e9, 1e9, -1e9, -1e9, 1e9, -1e9]; (m.parts || []).forEach(function (pt) { (pt[0].p || []).forEach(function (v) { if (v[0] < b[0]) b[0] = v[0]; if (v[2] < b[1]) b[1] = v[2]; if (v[0] > b[2]) b[2] = v[0]; if (v[2] > b[3]) b[3] = v[2]; if (v[1] < b[4]) b[4] = v[1]; if (v[1] > b[5]) b[5] = v[1]; }); });
      if (b[0] > b[2]) b = [0, 0, 0, 0, 0, 0]; try { m.__bb = b; } catch (e) { } return b; }
    function onTopM(m, x, z, y, a, s) { if (!TOPS.length || !topAt(x, z, y)) return; var b = mbb(m), k = s || 1, mx = (b[0] + b[2]) / 2 * k, mz = (b[1] + b[3]) / 2 * k, ca = Math.cos(a || 0), sa = Math.sin(a || 0);
      ONTOP.push([x + mx * ca + mz * sa, z - mx * sa + mz * ca, y, (b[2] - b[0]) / 2 * k, (b[3] - b[1]) / 2 * k, a || 0]); }
    function solid(x, z, y, k) {   // a wall or pane (k: also furniture already placed) at this point, at desk height
      var L = cols.near(x, z);
      for (var i = 0; i < L.length; i++) { var c = L[i]; if (!(c.kind === 1 || c.kind === 2 || (k && c.kind === 7))) continue;
        if (c.y0 > y + 0.6 || c.y1 < y + 0.4) continue; var l = cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd) return true; }
      return false;
    }
    function across(x0, z0, x1, z1, y) {   // (v250) a wall or pane anywhere on the line between two points (a thin wall falls between spot checks)
      var n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.05));
      for (var i = 0; i <= n; i++) if (solid(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, y, false)) return true; return false; }
    function ray(x, z, y, dx, dz) { for (var t = 0.1; t < 30; t += 0.08) if (solid(x + dx * t, z + dz * t, y, false)) return t; return 30; }
    function clean(n) { return (n || '').toLowerCase().replace(/[^a-z]/g, ''); }
    function kindOf(name) {
      var lo = (name || '').toLowerCase(), n = clean(name);
      if (/inst\.? ?st|instrument store/.test(lo)) return 'inststore';
      if (/\bwc\b|toilet|hygiene/.test(lo) && !/store|\bst\b|clnr|clean/.test(lo)) return /acc|^d\.|disab|hygiene/.test(lo) ? 'accwc' : 'wc';
      if (/water tank/.test(lo)) return 'tank';
      if (/boiler/.test(lo)) return 'boiler';
      // (v269) the rooms that were left empty - stores, kit and plant rooms, showers, the halls - each fitted out for what it is
      if (/chair st/.test(lo)) return 'chairstore';
      if (/desk store|dining furniture store|furn\/? ?stor/.test(lo)) return 'deskstore';
      if (/^mat st/.test(lo)) return 'matstore';
      if (/gym equip|sports hall eq|external eq/.test(lo)) return 'gymstore';
      if ((/clean|^cl\.|cleaning/.test(lo)) && !/office/.test(lo)) return 'cleaner';
      if (/kiln/.test(lo)) return 'kiln';
      if (/dark ?room/.test(lo)) return 'darkroom';
      if (/switch room|ict hub|server|comms/.test(lo)) return 'server';
      if (/cold store/.test(lo)) return 'coldstore';
      if (/grounds/.test(lo)) return 'grounds';
      if (/bin store/.test(lo)) return 'bins';
      if (/shower/.test(lo)) return 'shower';
      if (/^hyg\.? ?rm|^dis\.? ?ch/.test(lo)) return 'accwc';
      if (/recording/.test(lo)) return 'recording';
      if (/^(gymnasium|sports hall)$/.test(lo)) return 'gym';
      if (/multi-purpose hall/.test(lo)) return 'hall';
      if (/foyer/.test(lo)) return 'foyer';
      if (/clay st|special materials|3d store|general store|small store|learning support store|set store|^store$|equipment store|prot\.? ?fl|resource store/.test(lo)) return 'store';
      if (/\bst\.?\b|store|stor|\bst$|eq\.|equip|wc|toilet|plant|circulation|lift|stair|riser|shower|lobby|void|duct|bin|server|switch|boiler|tank|elect|maint|dark|kiln|prot|hyg|dis\.|cl\.|cld\./.test(lo)) return null;
      if (/hub|foyer|disp|hall|stage|gymnasium|annexe?$/.test(lo) && !/annex/.test(lo)) return null;
      if (/technician|^ictresource$/.test(n)) return 'tech';   // (v270: the technicians' rooms - a repair bench, broken computers waiting their turn)
      if (/office/.test(n) && /head|hod/.test(n)) return 'office';   // (v270: the Head of Science's office is an office, not a lab)
      if (/iology|hysics|hemistry|science/.test(n)) return 'lab';
      if (/manufacture/.test(n)) return 'workshop';
      if (/computergraphics/.test(n)) return null;   // (the Mac room: built from the sheet itself, below)
      if (/systemsanddesign/.test(n)) return 'sysdesign';
      if (/medic|sickroom|sickbay|firstaid/.test(n)) return 'medical';   // (v281: the sick bay - a couch and first aid, not computers)
      if (/ictresource|resource|office|hod|reprograph|introom|refroom|recrm|resour|ofic/.test(n)) return /generaloffice/.test(n) ? 'reception' : 'office';
      if (/staffroom/.test(n)) return 'staff';
      // (Portora House, PD25-PD27)
      if (/bedroom/.test(n)) return 'bedroom';   // (v287: the boarders' old rooms on the first floor - a bed, a wardrobe, a desk)
      if (/principal|secretary/.test(n) || n === 'room') return 'office';   // (v300: a room its sheet names only 'Room': an office)
      if (/commonroom|prefect/.test(n)) return 'chill';
      if (/boardroom|sealeroom|meetingroom/.test(n)) return 'board';
      if (/library/.test(n)) return 'library';
      if (/careers/.test(n)) return 'ict';
      if (/kitchenette|teapoint/.test(n)) return 'kitchen';
      if (/study/.test(n)) return 'class';
      if (/diningroom/.test(n)) return 'dining';
      if (/fitness/.test(n)) return 'fitness';
      if (/chillout/.test(n)) return 'chill';
      if (/cloak/.test(n)) return 'cloaks';
      if (/changing/.test(n)) return 'changing';
      if (/^kitchen$/.test(n)) return 'kitchen';
      if (/hemultipurpose/.test(n)) return 'food';
      if (/dclassroom|ceramics/.test(n)) return 'art';
      if (/music|ensemb|enspract|combens|keybd|record/.test(n)) return /music|keybd/.test(n) ? 'music' : 'ensemble';
      if (/ict|computer|computing|graphics/.test(n)) return 'ict';
      if (/business/.test(n)) return 'class';   // (Business Studies: ordinary desks, no computers)
      if (/instst|instrumentstore|inststore/.test(n)) return 'inststore';
      if (/grprm|grouproom/.test(n)) return 'group';
      if (/classroom|genclass|english|form|annex|clas|seminar/.test(n)) return 'class';
      return null;
    }
    // (nothing stands in front of a door: a 1.2 m clear zone each side of every door leaf, its own width plus 0.3 m either way)
    // (v215: the doors filed by 4 m square, each with its turn worked out once - every piece's corners were measured against every door)
    var DZI = null;
    function doorZone(x, z, y) { var DL = (info.doors && info.doors.list) || [];
      if (!DZI || DZI.n !== DL.length) { DZI = new Map(); DZI.n = DL.length; DL.forEach(function (d) { var r = Math.hypot(d.len / 2 + 0.3, 1.2), e = { d: d, ca: Math.cos(d.a), sa: Math.sin(d.a), h: d.len / 2 + 0.3 };
        for (var gx = Math.floor((d.x - r) / 4); gx <= Math.floor((d.x + r) / 4); gx++) for (var gz = Math.floor((d.z - r) / 4); gz <= Math.floor((d.z + r) / 4); gz++) { var k = (gx + 5000) * 10000 + gz + 5000, L = DZI.get(k); if (!L) DZI.set(k, L = []); L.push(e); } }); }
      var L2 = DZI.get((Math.floor(x / 4) + 5000) * 10000 + Math.floor(z / 4) + 5000); if (!L2) return false;
      for (var i = 0; i < L2.length; i++) { var e2 = L2[i], d = e2.d; if (Math.abs(d.y - y) > 0.5) continue; var dx = x - d.x, dz = z - d.z, al = dx * e2.ca - dz * e2.sa, ac = dx * e2.sa + dz * e2.ca;
        if (Math.abs(al) < e2.h && Math.abs(ac) < 1.2) return true; } return false; }
    function pieceInDoor(x, z, y, a, L, D) {   // (any part of a piece L x D turned by a - M4.trs's sense - in front of a door)
      var ca = Math.cos(a), sa = Math.sin(a), nL = Math.max(2, Math.ceil(L / 0.3)), nD = Math.max(1, Math.ceil(D / 0.3));
      for (var i = 0; i <= nL; i++) for (var j = 0; j <= nD; j++) { var u = (i / nL - 0.5) * L, v = (j / nD - 0.5) * D; if (doorZone(x + u * ca + v * sa, z - u * sa + v * ca, y)) return true; }
      return false; }
    // ---- the pieces (x, z: centre on the floor; a: the angle that turns the piece's local x onto the room's side axis) ----
    function bx(x, z, y0, y1, a, w, d, col, mat) { FB.add(PRIMS.topSides, M4.trs(x, (y0 + y1) / 2, z, a, w, y1 - y0, d), col, mat); stats.items++; onTop(x, z, y0, w / 2, d / 2, a); }
    function at(o, u, v) { return [o.x + o.f[0] * u + o.s[0] * v, o.z + o.f[1] * u + o.s[1] * v]; }   // a room point from (u in from the front, v across)
    // (v267: the pieces modelled as the real thing - js/models.js: a moulded school chair on its steel frame, a lab stool, a desk with
    //  a softened laminate top on a square-tube frame, a slim monitor on its stand with keyboard and mouse)
    var PS = BC.PROPSYS, MDm = BC.MODELS, M4m = BC.M4;
    if (PS && PS.has('taskchair')) { var TFB = new BC.Builder(); TFB.add(MDm.officeSeat(), M4m.trs(0, 0, 0, 0, 1, 1, 1), hex('#2b2f36'), BC.MAT.fabric); TFB.add(MDm.officeFrame(), M4m.trs(0, 0, 0, 0, 1, 1, 1), hex('#1d1f22'), BC.MAT.plastic); PS.far('taskchair#far', TFB); }
    if (PS && PS.has('computer')) { var KFB = new BC.Builder(); KFB.add(MDm.monitorBody(), M4m.trs(-0.135, 0, 0, 0, 1, 1, 1), hex('#1b1d20'), BC.MAT.plastic); KFB.add(MDm.monitorFace(), M4m.trs(-0.135, 0, 0, 0, 1, 1, 1), hex('#0d141c'), BC.MAT.glass);
      KFB.add(MDm.keyboard(), M4m.trs(0.135, 0, 0, 0, 1, 1, 1), hex('#24272b'), BC.MAT.plastic); KFB.add(MDm.keys(), M4m.trs(0.135, 0, 0, 0, 1, 1, 1), hex('#4a4e54'), BC.MAT.plastic); KFB.add(MDm.mouse(), M4m.trs(0.135, 0, 0.3, 0, 1, 1, 1), hex('#2a2d31'), BC.MAT.plastic); PS.far('computer#far', KFB); }
    if (PS && PS.has('chair')) { var CFB = new BC.Builder(); CFB.add(BC.MODELS.chairShell(), M4.trs(0, 0, 0, 0, 1, 1, 1), hex('#2c3d63'), BC.MAT.plastic); CFB.add(BC.MODELS.chairFrame(), M4.trs(0, 0, 0, 0, 1, 1, 1), hex('#3b3f45'), BC.MAT.metal); PS.far('chair#far', CFB); }
    var MD = BC.MODELS, CHROME = hex('#8d939a'), FRAMEC = hex('#3b3f45'), MONC = hex('#1b1d20'), SCREENC = hex('#0d141c');
    // (v287) a chair in Portora House's own rooms is a timber dining chair - turned legs, a padded seat, a curved top rail - not a
    //  plastic shell on steel: its pad in the house's green, claret or blue
    var PHC_W = hex('#3d2817'), PHC_S = [hex('#2f5d46'), hex('#7a2e34'), hex('#3a4f6e')];
    function inPH(x, z, y) { return y > 2 && Math.abs(y - 4.15) > 0.3 && x > -38.5 && x < 21 && z > -37 && z < -3 && !(x > -17.3 && x < -4.9 && z > -31 && z < -20.1); }
    function periodChair(x, z, y, a) { var fx = Math.cos(a), fz = -Math.sin(a), sx = Math.sin(a), sz = Math.cos(a), pc = PHC_S[Math.abs(Math.round(x * 5 + z * 3)) % 3];
      function P2(u, v) { return [x + fx * u + sx * v, z + fz * u + sz * v]; }
      [[0.18, 0.19], [0.18, -0.19], [-0.18, 0.19], [-0.18, -0.19]].forEach(function (q) { var c = P2(q[0], q[1]); bx(c[0], c[1], y, y + 0.44, a, 0.04, 0.04, PHC_W, MT.wood); });
      bx(x, z, y + 0.42, y + 0.47, a, 0.44, 0.44, PHC_W, MT.wood); bx(x, z, y + 0.47, y + 0.52, a, 0.4, 0.4, pc, MT.fabric || MT.paint);
      [0.19, -0.19].forEach(function (v) { var c = P2(-0.2, v); bx(c[0], c[1], y + 0.47, y + 0.98, a, 0.04, 0.04, PHC_W, MT.wood); });
      var cb = P2(-0.2, 0); bx(cb[0], cb[1], y + 0.9, y + 0.98, a, 0.04, 0.44, PHC_W, MT.wood); bx(cb[0], cb[1], y + 0.62, y + 0.86, a, 0.03, 0.34, pc, MT.fabric || MT.paint); }
    var CHP = [];   // (v303: every seat set down, for what comes after to keep clear of)
    // (v303) the footprints of the pieces stood on the floor [x, z, half x, half z, a, y0, y1, solid]: a desk or table is open under
    //  its top (a chair can tuck in), a cabinet, unit or bookcase is solid to the floor
    var FOOT = [], OPENM = [];   // (OPENM: the models open beneath, a table's or desk's - filled as they are made)
    var FOOTG = new Map(), CHPG = new Map();   // (filed by 2 m and 1 m squares - every chair and piece is measured against its neighbours only)
    function gk(gx, gz) { return (gx + 5000) * 10000 + gz + 5000; }
    function footAdd() { for (var ai = 0; ai < arguments.length; ai++) { var q = arguments[ai], r = q[2] + q[3]; FOOT.push(q);
        for (var gx = Math.floor((q[0] - r) / 2); gx <= Math.floor((q[0] + r) / 2); gx++) for (var gz = Math.floor((q[1] - r) / 2); gz <= Math.floor((q[1] + r) / 2); gz++) { var k = gk(gx, gz), L = FOOTG.get(k); if (!L) FOOTG.set(k, L = []); L.push(q); } } }
    function freeRect(cx, cz, hx, hz, a, y0, y1, solidOnly) { var r = hx + hz, seen = null;
      for (var gx = Math.floor((cx - r) / 2); gx <= Math.floor((cx + r) / 2); gx++) for (var gz = Math.floor((cz - r) / 2); gz <= Math.floor((cz + r) / 2); gz++) { var L = FOOTG.get(gk(gx, gz)); if (!L) continue;
        for (var i = 0; i < L.length; i++) { var q = L[i]; if ((solidOnly && !q[7]) || Math.min(y1, q[6]) - Math.max(y0, q[5]) < 0.02) continue;
          if (sat(cx, cz, hx, hz, a, q[0], q[1], q[2], q[3], q[4]) > 0.01) return false; } }
      return true; }
    function chpAdd(x, z, y) { var q = [x, z, y]; CHP.push(q); var k = gk(Math.floor(x), Math.floor(z)), L = CHPG.get(k); if (!L) CHPG.set(k, L = []); L.push(q); }
    function chpList(x, z, r) { var out = []; for (var gx = Math.floor(x - r); gx <= Math.floor(x + r); gx++) for (var gz = Math.floor(z - r); gz <= Math.floor(z + r); gz++) { var L = CHPG.get(gk(gx, gz)); if (L) out.push.apply(out, L); } return out; }
    function chpNear(x, z, y, r, dy) { var L = chpList(x, z, r); for (var i = 0; i < L.length; i++) { var q = L[i]; if (Math.abs(q[2] - y) < (dy || 0.05) && Math.hypot(q[0] - x, q[1] - z) < r) return true; } return false; }
    function placeChair(x, z, y, a, col) { chpAdd(x, z, y); if (CHSTYLE === 'task') { placeTask(x, z, y, a); return; } if (inPH(x, z, y)) { periodChair(x, z, y, a); return; }
      if (PS && PS.has('chair')) { PS.put('chair', x, y, z, a, 1, 'chair#far'); stats.items += 2; return; }   // (v333: the school chair from Poly Haven near you - js/props.js; this shape, in its blue, further off)
      FB.add(MD.chairShell(), M4.trs(x, y, z, a, 1, 1, 1), col, MT.plastic); FB.add(MD.chairFrame(), M4.trs(x, y, z, a, 1, 1, 1), FRAMEC, MT.metal); stats.items += 2; }
    function placeStool(x, z, y, h, col) { chpAdd(x, z, y);
      if (PS && PS.has('labstool')) { PS.put('labstool', x, y, z, (x * 7.3 + z * 3.1) % 6.28, h / 0.88); stats.items += 2; return; }   // (v424: the steel stool from Poly Haven, sized to the bench)
      FB.add(MD.stoolFrame(h), M4.trs(x, y, z, 0, 1, 1, 1), CHROME, MT.metal);
      FB.add(MD.rbox(0.34, 0.035, 0.34, 0.0165, 1), M4.trs(x, y + h - 0.035, z, 0.4, 1, 1, 1), col || GREYT, MT.plastic); stats.items += 2; }
    function placeMonitor(x, z, y, a, bare) {   // (a: the way its screen faces, M4.trs's sense; y: the desk top)
      MONS.push([x, z, y, a, 'mon']); ONTOP.push([x - 0.035 * Math.cos(a), z + 0.035 * Math.sin(a), y, 0.085, 0.28, a]); if (bare) return;
      FB.add(MD.monitorBody(), M4.trs(x, y, z, a, 1, 1, 1), MONC, MT.plastic); FB.add(MD.monitorFace(), M4.trs(x, y, z, a, 1, 1, 1), SCREENC, MT.glass); stats.items += 2; }
    function placeKeyboard(x, z, y, a, bare) { if (bare) { var ca0 = Math.cos(a), sa0 = Math.sin(a); ONTOP.push([x, z, y, 0.075, 0.225, a], [x + sa0 * 0.3, z + ca0 * 0.3, y, 0.065, 0.04, a]); return; } FB.add(MD.keyboard(), M4.trs(x, y, z, a, 1, 1, 1), hex('#24272b'), MT.plastic); FB.add(MD.keys(), M4.trs(x, y, z, a, 1, 1, 1), hex('#4a4e54'), MT.plastic);
      var ca = Math.cos(a), sa = Math.sin(a), mx = x + sa * 0.3, mz = z + ca * 0.3; ONTOP.push([x, z, y, 0.075, 0.225, a], [mx, mz, y, 0.065, 0.04, a]); FB.add(MD.mouse(), M4.trs(mx, y, mz, a, 1, 1, 1), hex('#2a2d31'), MT.plastic); stats.items += 3; }
    // (v269) the rest of the modelled pieces (js/models2.js): set down whole, each part in its own colour and material
    function putM(m, x, z, y, a, opts, s) { MD.place(FB, hex, MT, m, x, y, z, a, opts, s); stats.items++;
      var bb = mbb(m), k3 = s || 1; if ((bb[5] - bb[4]) * k3 > 0.6 && !topAt(x, z, y)) { var c3 = Math.cos(a || 0), s3 = Math.sin(a || 0), mx3 = (bb[0] + bb[2]) / 2 * k3, mz3 = (bb[1] + bb[3]) / 2 * k3;   // (v303: what stands on the floor, for FOOT)
        footAdd([x + mx3 * c3 + mz3 * s3, z - mx3 * s3 + mz3 * c3, (bb[2] - bb[0]) / 2 * k3, (bb[3] - bb[1]) / 2 * k3, a || 0, y + bb[4] * k3, y + bb[5] * k3, m.open || OPENM.indexOf(m) >= 0 ? 0 : 1]); }
      if (m === MD.copier()) COPIERS.push([x, z, y, a, 1.06]); else if (m === MD.imac()) { MONS.push([x, z, y, a, 'imac']); onTopM(m, x, z, y, a, s); } else onTopM(m, x, z, y, a, s); }
    function placeTask(x, z, y, a, col) { if (seatInWall(x, z, y, a) || chpNear(x, z, y, 0.66)) return; chpAdd(x, z, y);
      if (PS && PS.has('taskchair')) { PS.put('taskchair', x, y, z, a, 1, 'taskchair#far'); stats.items += 2; return; }   // (v333: the office chair model near you)
      FB.add(MD.officeSeat(), M4.trs(x, y, z, a, 1, 1, 1), col || hex('#2b2f36'), MT.fabric); FB.add(MD.officeFrame(), M4.trs(x, y, z, a, 1, 1, 1), hex('#1d1f22'), MT.plastic); stats.items += 2; }
    function placeExec(x, z, y, a) { if (seatInWall(x, z, y, a) || chpNear(x, z, y, 0.66)) return; chpAdd(x, z, y);
      if (PS && PS.has('taskchair')) { PS.put('taskchair', x, y, z, a, 1, 'taskchair#far'); stats.items += 2; return; }   // (v424: the office chair model for the heads' chairs too)
      FB.add(MD.execSeat(), M4.trs(x, y, z, a, 1, 1, 1), hex('#1b1c1f'), MT.fabric); FB.add(MD.officeFrame(), M4.trs(x, y, z, a, 1, 1, 1), hex('#2a2c30'), MT.steel); stats.items += 2; }
    var PLT = ['rubber', 'snake', 'palm'], PSTY = ['cyl', 'taper', 'bowl'], POTC = ['#ece8e0', '#2f3236', '#c8663f', '#9aa3a8', '#f2efe6', '#3f5a4c'];
    function plantAt(x, z, y, seed, tx, tz) { seed = Math.abs(Math.round(seed)); var t0 = PLT[seed % 3], rot = seed * 1.37, ca = Math.cos(rot), sa = Math.sin(rot);
      // (v303) its leaves clear of the walls and panes round it: the plant asked for where it fits - moved out from the corner towards
      //  (tx, tz) up to half a metre if that is what it takes - else a smaller one; none where nothing fits. Returns where it stands
      var types = [t0].concat(['rubber', 'snake'].filter(function (q) { return q !== t0; })), dl = tx === undefined ? 0 : Math.hypot(tx - x, tz - z) || 1;
      for (var ti = 0; ti < types.length; ti++) { var t = types[ti], st = t === 'palm' ? 'cyl' : PSTY[(seed >> 1) % 3], m = MD.plant(t, seed % 4, st), b = mbb(m);
        var cn = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(function (q) { return [q[0] * ca + q[1] * sa, -q[0] * sa + q[1] * ca]; });
        for (var sh = 0; sh <= (dl ? 0.5 : 0); sh += 0.1) { var px = x + (dl ? (tx - x) / dl * sh : 0), pz = z + (dl ? (tz - z) / dl * sh : 0), ok = true;
          var rx = 0; cn.forEach(function (q) { rx = Math.max(rx, Math.hypot(q[0], q[1])); }); if (chpNear(px, pz, y, Math.min(rx, 0.6) + 0.25, 0.5)) ok = false;
          for (var k = 0; k < 16 && ok; k++) { var th = k * Math.PI / 8, dx = Math.cos(th), dz = Math.sin(th), ext = 0; cn.forEach(function (q) { ext = Math.max(ext, q[0] * dx + q[1] * dz); });
            if (ext > 0.12 && ray(px, pz, y + 0.6, dx, dz) < ext + 0.04) ok = false; }
          if (ok) { putM(m, px, pz, y, rot, { pot: st === 'taper' ? '#b8613c' : POTC[seed % 6] }); return [px, pz]; } } }
      return null; }
    function placeDesk(x, z, y, a, w, d, h, top, legs, hole) {   // (w along the piece's local x, d along its z; hole: a sink let in at local x = hole)
      if (hole === undefined) topAdd(x, z, y + h, a, w, d); footAdd([x, z, w / 2, d / 2, a, y, y + h, 0]);
      if (hole !== undefined) { var hr = 0.14, ca2 = Math.cos(a), sa2 = Math.sin(a), T2 = top || WOOD;
        function tp(lx0, lx1, lz0, lz1) { if (lx1 - lx0 < 0.01 || lz1 - lz0 < 0.01) return; var mx = (lx0 + lx1) / 2, mz = (lz0 + lz1) / 2; FB.add(MD.rbox(lx1 - lx0, 0.025, lz1 - lz0, 0.004, 1), M4.trs(x + mx * ca2 + mz * sa2, y + h - 0.025, z - mx * sa2 + mz * ca2, a, 1, 1, 1), T2, MT.veneer); }
        tp(-w / 2, hole - hr, -d / 2, d / 2); tp(hole + hr, w / 2, -d / 2, d / 2); tp(hole - hr, hole + hr, -d / 2, -hr); tp(hole - hr, hole + hr, hr, d / 2); }
      else FB.add(MD.rbox(w, 0.025, d, 0.006, 1), M4.trs(x, y + h - 0.025, z, a, 1, 1, 1), top || WOOD, MT.veneer); FB.add(MD.deskFrame(d, w, h), M4.trs(x, y, z, a, 1, 1, 1), legs || FRAMEC, MT.metal); stats.items += 2; }
    function table(o, u, v, w, d, y, h, top, legs) {   // w across the room, d front to back
      var c = at(o, u, v); placeDesk(c[0], c[1], y, o.a, w, d, h, top, legs);
      cols.add(c[0], c[1], Math.max(0.12, w / 2 - 0.12), Math.max(0.12, d / 2 - 0.12), o.a, y, y + h, 7);
    }
    function seatInWall(x, z, y, a) {   // (v303) a seat's footprint - its front 0.21 m ahead of it, its back 0.27 m behind, 0.21 m each side - into a wall or a pane
      var ca = Math.cos(a || 0), sa = Math.sin(a || 0), b0 = a === undefined ? -0.27 : -0.27, f0 = a === undefined ? 0.27 : 0.21; function P(u, v) { return [x + u * ca + v * sa, z - u * sa + v * ca]; }
      for (var i = 0; i <= 4; i++) for (var j = 0; j <= 4; j++) { var p = P(b0 + i * (f0 - b0) / 4, -0.21 + j * 0.105); if (solid(p[0], p[1], y, false)) return true; }
      var c = [P(b0, -0.21), P(f0, -0.21), P(f0, 0.21), P(b0, 0.21)]; for (var k = 0; k < 4; k++) if (across(c[k][0], c[k][1], c[(k + 1) % 4][0], c[(k + 1) % 4][1], y)) return true;
      return false; }
    function seatFree(x, z, y, a) { if (seatInWall(x, z, y, a) || chpNear(x, z, y, 0.44)) return false;   // (v303: no chair set into another)
      var ca = Math.cos(a || 0), sa = Math.sin(a || 0);
      if (!freeRect(x - 0.03 * ca, z + 0.03 * sa, 0.24, 0.21, a || 0, y + 0.05, y + 0.85, true)) return false;   // (nor into a cabinet or a unit)
      return freeRect(x - 0.255 * ca, z + 0.255 * sa, 0.012, 0.19, a || 0, y + 0.69, y + 0.85, false); }   // (nor its back through a table's top)
    function chair(o, u, v, y, face, ci) {   // face +1: facing the front (back towards the back of the room)
      var c = at(o, u, v), b = at(o, u + face * 0.2, v); if (!seatFree(c[0], c[1], y, Math.atan2(-(c[1] - b[1]), c[0] - b[0]))) return; var col = CHAIRS[ci % 4];
      if (CURROOM) (BC.CSEATS = BC.CSEATS || []).push([c[0], c[1], y, Math.atan2(c[0] - b[0], c[1] - b[1]), CURROOM]);   // (v240: where a pupil sits in a lesson - js/life.js - and where you can sit in on one)
      placeChair(c[0], c[1], y, Math.atan2(-(c[1] - b[1]), c[0] - b[0]), col);
    }
    function chairAt(x, z, y, a) { if (!seatFree(x, z, y, a)) return; var col = CHAIRS[Math.abs(Math.round(x * 3 + z)) % 4], bxk = x - Math.cos(a) * 0.2, bzk = z + Math.sin(a) * 0.2;   // (facing the way a turns local x to)
      (BC.CSEATS = BC.CSEATS || []).push([x, z, y, Math.atan2(Math.cos(a), -Math.sin(a)), CURROOM]);   // (v240: a seat for a lesson - its room found where it stands: js/life.js)
      placeChair(x, z, y, a, col); }
    function stool(o, u, v, y, h) { var c = at(o, u, v); if (!freeRect(c[0], c[1], 0.17, 0.17, 0, y, y + h, true) || seatInWall(c[0], c[1], y) || chpNear(c[0], c[1], y, 0.36)) return; placeStool(c[0], c[1], y, h); }
    function monitor(o, u, v, y, face) {   // (whoever uses it sits on its +face side along the room's front-back axis: the screen faces them, the keyboard before it)
      var c = at(o, u - face * 0.12, v), fx = face * o.f[0], fz = face * o.f[1], a = Math.atan2(-fz, fx), k = at(o, u + face * 0.15, v);
      if (PS && PS.has('computer')) { var md = at(o, u + face * 0.015, v); placeMonitor(c[0], c[1], y + 0.72, a, true); placeKeyboard(k[0], k[1], y + 0.72, a, true); PS.put('computer', md[0], y + 0.72, md[1], a, 1, 'computer#far'); stats.items += 3; return; }   // (v333: the desktop computer model - screen, keyboard and mouse - near you)
      placeMonitor(c[0], c[1], y + 0.72, a); placeKeyboard(k[0], k[1], y + 0.72, a); }
    function cabinet(o, u, v, w, d, y, h, body, top, hole) {   // (v269 hole: a sink's bowl let into the worktop - the carcass stops short under it)   // (v267: a fitted unit - recessed plinth, carcass with softened edges, a worktop proud of it, door fronts with shadow gaps and bar handles on its long faces)
      var c = at(o, u, v), PL = 0.09, TT = 0.03, A = o.a, ca = Math.cos(A), sa = Math.sin(A), GAP = hex('#26282b'); if (!hole) topAdd(c[0], c[1], y + h, A, w + 0.02, d + 0.03); footAdd([c[0], c[1], (w + 0.02) / 2, (d + 0.03) / 2, A, y, y + h, 1]);
      function lp(lx, lz) { return [c[0] + lx * ca + lz * sa, c[1] - lx * sa + lz * ca]; }
      FB.add(MD.rbox(Math.max(0.1, w - 0.06), PL, Math.max(0.1, d - 0.12), 0.004, 1), M4.trs(c[0], y, c[1], A, 1, 1, 1), hex('#2b2d31'), MT.paint);
      if (!hole) { FB.add(MD.rbox(w, h - TT - PL, d, 0.006, 1), M4.trs(c[0], y + PL, c[1], A, 1, 1, 1), body, MT.paint);
        FB.add(MD.rbox(w + 0.02, TT, d + 0.03, 0.005, 1), M4.trs(c[0], y + h - TT, c[1], A, 1, 1, 1), top, MT.tile); }
      else { var SK = 0.24, WX = (w + 0.02) / 2, WZ = (d + 0.03) / 2;
        FB.add(MD.rbox(w, h - TT - PL - SK, d, 0.006, 1), M4.trs(c[0], y + PL, c[1], A, 1, 1, 1), body, MT.paint);
        [[0, d / 2 - 0.009, w, 0.018], [0, -d / 2 + 0.009, w, 0.018], [w / 2 - 0.009, 0, 0.018, d], [-w / 2 + 0.009, 0, 0.018, d]].forEach(function (q) { var p2 = lp(q[0], q[1]); FB.add(MD.rbox(q[2], SK, q[3], 0.004, 1), M4.trs(p2[0], y + h - TT - SK, p2[1], A, 1, 1, 1), body, MT.paint); });
        [[0, (hole + WZ) / 2, 2 * WX, WZ - hole], [0, -(hole + WZ) / 2, 2 * WX, WZ - hole], [(hole + WX) / 2, 0, WX - hole, 2 * hole], [-(hole + WX) / 2, 0, WX - hole, 2 * hole]].forEach(function (q) {
          var p2 = lp(q[0], q[1]); FB.add(MD.rbox(q[2], TT, q[3], 0.003, 1), M4.trs(p2[0], y + h - TT, p2[1], A, 1, 1, 1), top, MT.tile); }); }
      var nD = Math.max(1, Math.round(w / 0.5)), dw = w / nD, hb = h - TT - PL;
      if (hb > 0.4) [-1, 1].forEach(function (e) { var zf = e * (d / 2 + 0.0015);
        for (var k = 1; k < nD; k++) { var q = lp(-w / 2 + k * dw, zf); FB.add(P.box(), M4.trs(q[0], y + PL + hb / 2, q[1], A, 0.004, hb - 0.03, 0.004), GAP, MT.paint); }
        var dq = lp(0, zf); FB.add(P.box(), M4.trs(dq[0], y + h - TT - 0.15, dq[1], A, w - 0.02, 0.004, 0.004), GAP, MT.paint);   // (the drawer line)
        for (k = 0; k < nD; k++) { var hx = -w / 2 + (k + 0.5) * dw + (k % 2 ? -1 : 1) * (dw / 2 - 0.06), hq = lp(hx, e * (d / 2 + 0.014));
          FB.add(MD.rbox(0.012, 0.12, 0.018, 0.005, 1), M4.trs(hq[0], y + h - TT - 0.36, hq[1], A, 1, 1, 1), CHROME, MT.steel);
          var dh = lp(-w / 2 + (k + 0.5) * dw, e * (d / 2 + 0.012)); FB.add(MD.rbox(0.1, 0.012, 0.016, 0.005, 1), M4.trs(dh[0], y + h - TT - 0.081, dh[1], A, 1, 1, 1), CHROME, MT.steel); } });
      stats.items += 3;
      cols.add(c[0], c[1], Math.max(0.12, w / 2 - 0.1), Math.max(0.12, d / 2 - 0.1), o.a, y, y + h, 7); }
    function sofa(o, u, v, w, y, face, col) { var c = at(o, u, v), b = at(o, u + face * 0.32, v);   // (v268: upholstered - soft rounded base, back and arms, seat cushions, little feet)
      FB.add(MD.rbox(w, 0.3, 0.85, 0.06, 2), M4.trs(c[0], y + 0.1, c[1], o.a, 1, 1, 1), col, MT.fabric); FB.add(MD.rbox(w - 0.1, 0.42, 0.22, 0.08, 2), M4.trs(b[0], y + 0.4, b[1], o.a, 1, 1, 1), col, MT.fabric);
      var nCu = Math.max(1, Math.round((w - 0.4) / 0.6)), cw2 = (w - 0.42) / nCu, cc = at(o, u - face * 0.06, v);
      for (var cu = 0; cu < nCu; cu++) { var cq = at(o, u - face * 0.06, v - (w - 0.42) / 2 + (cu + 0.5) * cw2); FB.add(MD.rbox(cw2 - 0.02, 0.12, 0.62, 0.05, 2), M4.trs(cq[0], y + 0.38, cq[1], o.a, 1, 1, 1), col, MT.fabric); }
      [-1, 1].forEach(function (e) { var q = at(o, u, v + e * (w / 2 - 0.1)); FB.add(MD.rbox(0.2, 0.28, 0.85, 0.07, 2), M4.trs(q[0], y + 0.35, q[1], o.a, 1, 1, 1), col, MT.fabric); });
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { var q = at(o, u + e[1] * 0.36, v + e[0] * (w / 2 - 0.08)); FB.add(P.cyl(8, 1, 1, true), M4.trs(q[0], y + 0.05, q[1], 0, 0.05, 0.1, 0.05), hex('#2a2018'), MT.wood); });
      cols.add(c[0], c[1], w / 2 - 0.1, 0.32, o.a, y, y + 0.6, 7); }
    function drums(x, z, a) {   // a drum kit: bass drum, snare, toms, floor tom, two cymbals on stands, a stool
      var y = arguments[3] != null ? arguments[3] : null; var Y = drums.y; var RED = hex('#b4232a'), CH = hex('#d0d3d6'), GOLD = hex('#d8b45a');
      function P2(f, s2) { return [x + Math.sin(a) * f + Math.cos(a) * s2, z + Math.cos(a) * f - Math.sin(a) * s2]; }
      var b = P2(0, 0); FB.add(P.cyl(14, 1, 1, false), M4.trs(b[0], Y + 0.28, b[1], a, 0.56, 0.56, 0.4), RED, MT.paint);
      [[0.45, -0.35, 0.36, 0.2, 0.62], [0.3, 0.12, 0.28, 0.2, 0.82], [0.3, -0.18, 0.28, 0.2, 0.82], [0.55, 0.45, 0.4, 0.35, 0.5]].forEach(function (q) { var c = P2(q[0], q[1]); FB.add(P.cyl(12, 1, 1, true), M4.trs(c[0], Y + q[4], c[1], 0, q[2], q[3], q[2]), q[2] < 0.3 ? RED : CH, MT.paint); FB.add(P.cyl(6, 1, 1, false), M4.trs(c[0], Y + q[4] / 2, c[1], 0, 0.03, q[4], 0.03), CH, MT.metal); });
      [[0.1, -0.6, 1.25], [0.15, 0.55, 1.35]].forEach(function (q) { var c = P2(q[0], q[1]); FB.add(P.cyl(6, 1, 1, false), M4.trs(c[0], Y + q[2] / 2, c[1], 0, 0.02, q[2], 0.02), CH, MT.metal); FB.add(P.cyl(16, 1, 1, true), M4.trs(c[0], Y + q[2], c[1], 0, 0.45, 0.01, 0.45), GOLD, MT.metal); });
      var st = P2(0.8, 0); FB.add(P.cyl(10, 1, 1, true), M4.trs(st[0], Y + 0.5, st[1], 0, 0.36, 0.06, 0.36), DARK, MT.paint); FB.add(P.cyl(6, 1, 1, false), M4.trs(st[0], Y + 0.25, st[1], 0, 0.04, 0.5, 0.04), LEG, MT.metal);
      cols.add(b[0], b[1], 0.6, 0.6, a, Y, Y + 0.9, 7); stats.items++; }
    function guitar(c, a, col) {   // a guitar on its stand
      putM(MD.guitar(), c[0], c[1], drums.y, a - Math.PI / 2, { body: col }); }   // (v269: a modelled guitar on its stand)
    function bench(o, u, v, w, d, y) { table(o, u, v, w, d, y, 0.45, WOOD2); }
    function schedName(o, y) { var rm = (S.rooms || []).filter(function (r) { return Math.abs(r[2] - y) < 0.4 && Math.hypot(r[0] - o.lx, r[1] - o.lz) < 3; }).sort(function (a, b) { return Math.hypot(a[0] - o.lx, a[1] - o.lz) - Math.hypot(b[0] - o.lx, b[1] - o.lz); })[0]; return rm ? rm[3] : null; }
    // (an office's first desk is somebody's: the game seats a member of staff there - BC.__seats)
    var SEATS = BC.__seats = [];
    function seat(o, u, v, y, name, kind, ryOwn) {
      // (the room's own name from the schedule - the label's text on the sheet is often scrambled or just 'HOD')
      var rm = (S.rooms || []).filter(function (r) { return Math.abs(r[2] - y) < 0.4 && Math.hypot(r[0] - o.lx, r[1] - o.lz) < 3; }).sort(function (a, b) { return Math.hypot(a[0] - o.lx, a[1] - o.lz) - Math.hypot(b[0] - o.lx, b[1] - o.lz); })[0];
      if (rm) name = rm[3];
      if (kind !== 'office' || !/office/i.test(name) || /general office|cleaners/i.test(name)) return;
      var c = at(o, u, v);
      if (SEATS.some(function (q) { return q.room === name && Math.abs(q.y - y) < 0.5 && Math.hypot(q.x - c[0], q.z - c[1]) < 12; })) return;
      SEATS.push({ x: c[0], z: c[1], y: y, ry: ryOwn != null ? ryOwn : Math.atan2(-o.f[0], -o.f[1]), room: name });
    }
    // ---- room by room ----
    var LAB = S.labels.slice(), done = [];
    // (v270: tags the sheets garbled past reading, named here: the design classroom at the west end of the east Manufacture Room -
    //  its desks and worktops drawn, the tag read as 'R 45')
    var RENAME = [[38.43, -100.57, 0, 'Design Classroom']];
    LAB = LAB.map(function (l) { var r = RENAME.filter(function (q) { return Math.abs(q[2] - l[2]) < 0.5 && Math.hypot(q[0] - l[0], q[1] - l[1]) < 0.5; })[0]; return r ? [l[0], l[1], l[2], l[3], r[3], l[5]] : l; });
    // (rooms the schedule names but whose tag on the sheet was not read - the technology rooms - furnished from the schedule's own point)
    (S.rooms || []).forEach(function (r) { if (!kindOf(r[3])) return;   // (v269: every room in the schedule the sheets' own labels missed - it was left empty - not only the workshops)
      if (LAB.some(function (l) { return Math.abs(l[2] - r[2]) < 0.5 && Math.hypot(l[0] - r[0], l[1] - r[1]) < 3 && kindOf(l[4]); })) return;
      LAB.push([r[0], r[1], r[2], 'SCHED', r[3], r[5]]); });
    if (AUD) { putM = AW(putM, 'putM'); placeDesk = AW(placeDesk, 'desk'); placeChair = AW(placeChair, 'chair'); placeMonitor = AW(placeMonitor, 'monitor'); placeKeyboard = AW(placeKeyboard, 'keyboard');
      placeStool = AW(placeStool, 'stool'); placeTask = AW(placeTask, 'task'); placeExec = AW(placeExec, 'exec'); plantAt = AW(plantAt, 'plant'); cabinet = AW(cabinet, 'cabinet'); sofa = AW(sofa, 'sofa');
      table = AW(table, 'table'); chair = AW(chair, 'chair'); chairAt = AW(chairAt, 'chair'); stool = AW(stool, 'stool'); monitor = AW(monitor, 'monitor'); periodChair = AW(periodChair, 'pchair'); drums = AW(drums, 'drums'); guitar = AW(guitar, 'guitar'); }
    var RMlog = null, seen = [];
    var KITS = /^(prep|store|coldstore|chairstore|hall|deskstore|matstore|gymstore|cleaner|kiln|darkroom|server|grounds|bins|shower|recording|gym|foyer)$/;
    var CURROOM = null, CURKIND = null, CHSTYLE = null;   // (v269: the offices' chairs are task chairs on castors)
    // (v287) Portora House's rooms by its own tags (data/ph_rooms.js) - most of its first floor's east rooms, the bedrooms, the sick
    //  room, the kitchen, the offices, are on no sheet's furniture plan: those (and only those) go through the ordinary layouts
    function phDrawn(lab) { if (lab[2] > 10) return false; var F = BC.PH_FURN && BC.PH_FURN[lab[2] > 6 ? '7.58' : '2.81']; return !!F && F.some(function (it) { return Math.hypot(it[1] - lab[0], it[2] - lab[1]) < 3; }); }
    (BC.PH_LABELS || []).forEach(function (q) { if (q[2] < 2 || !kindOf(q[4])) return;
      if (LAB.some(function (l) { return Math.abs(l[2] - q[2]) < 0.5 && Math.hypot(l[0] - q[0], l[1] - q[1]) < 2; })) return;
      if (phDrawn([q[0], q[1], q[2]])) return; LAB.push([q[0], q[1], q[2], q[3], q[4], q[5] || 0]); });
    LAB.forEach(function (lab) {
      var name = lab[4] || '', kind = kindOf(name); CURROOM = null; CURKIND = null; CHSTYLE = null; if (!kind) return; CURROOM = name; CURKIND = kind; CHSTYLE = /^(office|reception)$/.test(kind) ? 'task' : null;
      if (BC.PH_FURN && lab[2] > 2 && lab[0] > -38.5 && lab[0] < 20 && lab[1] > -37 && lab[1] < -3 && phDrawn(lab)) return;   // (Portora House's two upper storeys: furnished from its own sheets, below - v287: a room its sheets draw nothing in is furnished as any other)
      var x = lab[0], z = lab[1], y = lab[2]; if (y > 3 && y < 5) y = 4.15; else if (y < -3) y = -4.15; else y = Math.abs(y) < 0.5 ? 0 : y;
      if (done.some(function (d) { return Math.hypot(d[0] - x, d[1] - z) < 2.5 && Math.abs(d[2] - y) < 0.5; })) return; done.push([x, z, y]);
      // the room's frame: the wing its walls follow (the nearest wall's angle), its extent by rays from the label
      var ang = 0;
      // (v270: a tag sitting on the room's edge - in a doorway, on the wall it shares - is moved to the middle of the room the schedule
      //  boxes it in, so the rays and the wall vote below start inside the room)
      var sbx = (S.rooms || []).filter(function (r) { return r[4] && Math.abs(r[2] - y) < 0.5 && Math.hypot(r[0] - x, r[1] - z) < 0.6; })[0];
      if (sbx) { var bx0 = sbx[4], mx = (bx0[0] + bx0[2]) / 2, mz = (bx0[1] + bx0[3]) / 2;
        var onEdge = [[0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35]].some(function (e) { return solid(x + e[0], z + e[1], y, false); }) || (info.doors && info.doors.list || []).some(function (d) { return Math.abs(d.y - y) < 0.6 && Math.hypot(d.x - x, d.z - z) < 1.2; });
        if (onEdge && Math.hypot(mx - x, mz - z) > 2 && (bx0[2] - bx0[0]) * (bx0[3] - bx0[1]) < (+sbx[5] || 0) * 1.8 && !solid(mx, mz, y, true)) { x = mx; z = mz; } }
      // (v270: the wing by a vote of the walls round the tag, weighted by their length - not the nearest stub, which may be a square jamb
      //  or seal piece in a turned room - so the furniture is square to the room's own walls)
      var vote = [0, 0];
      [[1, 0], [-1, 0], [0, 1], [0, -1], [0.707, 0.707], [-0.707, 0.707], [0.707, -0.707], [-0.707, -0.707]].forEach(function (v) {
        for (var dd = 0.5; dd < 9; dd += 0.4) { var L = cols.near(x + v[0] * dd, z + v[1] * dd), hit = null;
          for (var i = 0; i < L.length; i++) { var c = L[i]; if ((c.kind !== 1 && c.kind !== 2) || c.y0 > y + 1.5 || c.y1 < y + 0.5) continue; var l = cols.local(c, x + v[0] * dd, z + v[1] * dd); if (Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd) { hit = c; break; } }
          if (!hit) continue; var a0 = Math.atan2(hit.sa, hit.ca), ln = Math.max(hit.hw, hit.hd);
          var turned = Math.abs(Math.abs(a0) - 0.314) < 0.06 || Math.abs(Math.abs(a0) - (Math.PI / 2 - 0.314)) < 0.06 || Math.abs(Math.abs(a0) - (Math.PI / 2 + 0.314)) < 0.06 || Math.abs(Math.abs(a0) - (Math.PI - 0.314)) < 0.06;
          if (ln > 0.4) vote[turned ? 1 : 0] += Math.min(ln, 6); break; } });
      if (vote[1] > vote[0]) ang = -0.3141592653589793;
      // (better, the wing whose floor the label stands on, where only one wing's does: the rooms of the turned wing are square to it)
      var wings = (S.parts || []).filter(function (p) { if (p.kind !== 'nb') return false; var a = p.ang || 0, ca = Math.cos(a), sa = Math.sin(a), lx = x * ca - z * sa, lz = x * sa + z * ca;
        return p.levels.some(function (M) { return Math.abs(M.y - y) < 0.3 && M.floor.some(function (f) { return lx > f[0] + 0.3 && lx < f[2] - 0.3 && lz > f[1] + 0.3 && lz < f[3] - 0.3; }); }); });
      if (wings.length === 1) ang = wings[0].ang || 0;
      var ex = [Math.cos(ang), -Math.sin(ang)], ez = [Math.sin(ang), Math.cos(ang)];
      function med(dx, dz) { var v = []; [-1.2, -0.6, 0, 0.6, 1.2].forEach(function (o) { v.push(ray(x - dz * o, z + dx * o, y, dx, dz)); }); v.sort(function (a, b) { return a - b; }); return v[2]; }
      var r1 = med(ex[0], ex[1]), r2 = med(-ex[0], -ex[1]), r3 = med(ez[0], ez[1]), r4 = med(-ez[0], -ez[1]);
      var wX = r1 + r2, wZ = r3 + r4; var DROP = function (why) { (BC.__fdrop = BC.__fdrop || []).push([name, +x.toFixed(2), +z.toFixed(2), y, why, +wX.toFixed(1), +wZ.toFixed(1), area]); };
      // (where the rays fail - a desk or a jamb close to the tag, a doorway they slip out of - the room is found by flooding its floor from
      //  the tag up to its walls and doors, square to its wing, and its extent taken from that)
      var flood = function () { var G2 = 0.2, seenF = {}, q = [[0, 0]], n = 0, bb = [0, 0, 0, 0], lim = Math.round((area > 4 ? area * 1.7 : 30) / (G2 * G2)), DLf = (info.doors && info.doors.list) || [];
        var free = function (u, v) { var px = x + ex[0] * u * G2 + ez[0] * v * G2, pz = z + ex[1] * u * G2 + ez[1] * v * G2;
          if (!cols.near(px, pz).some(function (c) { if (c.kind !== 3 && c.kind !== 5) return false; if (Math.abs(c.y1 - y) > 0.12) return false; var l = cols.local(c, px, pz); return Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd; })) return false;
          if (cols.near(px, pz).some(function (c) { if ((c.kind !== 1 && c.kind !== 2) || c.y0 > y + 1.6 || c.y1 < y + 0.4) return false; var l = cols.local(c, px, pz); return Math.abs(l[0]) <= c.hw + 0.1 && Math.abs(l[1]) <= c.hd + 0.1; })) return false;
          return !DLf.some(function (d) { if (Math.abs(d.y - y) > 0.6) return false; var dx = px - d.x, dz = pz - d.z, al = dx * Math.cos(d.a) - dz * Math.sin(d.a), ac = dx * Math.sin(d.a) + dz * Math.cos(d.a); return Math.abs(al) < d.len / 2 + 0.05 && Math.abs(ac) < 0.2; }); };
        var s0 = null; for (var R = 0; R < 6 && !s0; R++) for (var a1 = -R; a1 <= R && !s0; a1++) for (var b1 = -R; b1 <= R && !s0; b1++) if (Math.max(Math.abs(a1), Math.abs(b1)) === R && free(a1, b1)) s0 = [a1, b1];
        if (!s0) return null; q = [s0]; seenF[s0[0] + ',' + s0[1]] = 1; bb = [s0[0], s0[1], s0[0], s0[1]];
        for (var h = 0; h < q.length; h++) { var pq = q[h]; n++; if (n > lim) return null; bb = [Math.min(bb[0], pq[0]), Math.min(bb[1], pq[1]), Math.max(bb[2], pq[0]), Math.max(bb[3], pq[1])];
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var u = pq[0] + d[0], v = pq[1] + d[1], k = u + ',' + v; if (seenF[k]) return; seenF[k] = 1; if (free(u, v)) q.push([u, v]); }); }
        var A2 = n * G2 * G2; if (area > 4 && (A2 < area * 0.45 || A2 > area * 1.6)) return null;
        return [(bb[2] + 0.5) * G2 + 0.1, (-bb[0] + 0.5) * G2 + 0.1, (bb[3] + 0.5) * G2 + 0.1, (-bb[1] + 0.5) * G2 + 0.1]; };
      var useFlood = function () { var fl = flood(); if (!fl) return false; r1 = fl[0]; r2 = fl[1]; r3 = fl[2]; r4 = fl[3]; wX = r1 + r2; wZ = r3 + r4; (BC.__fflood = BC.__fflood || []).push([name, +x.toFixed(2), +z.toFixed(2), y, +wX.toFixed(1), +wZ.toFixed(1), area]); return true; };
      if (wX < 1.6 || wZ < 1.6 || wX > 40 || wZ > 40) { if (!useFlood()) { DROP('size'); return; } }
      // (the rays slip out through doorways and open sides: a room found much bigger than the area the plans give it is not furnished,
      //  and a room already furnished from another label is not done twice)
      var area = +lab[5] || 0;
      var srA = (S.rooms || []).filter(function (r) { return Math.abs(r[2] - y) < 0.5 && Math.hypot(r[0] - x, r[1] - z) < 3 && +r[5] > 0; }).sort(function (a, b) { return Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z); })[0];
      if (srA) area = +srA[5];   // (the room schedule's area: the sheet's own tag text is often garbled - '67m2 10 - 2100' read as 10)
      if (!area) { var sr = (S.rooms || []).filter(function (r) { return Math.abs(r[2] - y) < 0.5 && Math.hypot(r[0] - x, r[1] - z) < 3; })
          .sort(function (a, b) { return Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z); })[0]; if (sr) area = +sr[5] || 0; }   // (the schedule's area where the sheet's tag lost it: else a small room's rays run out along the corridor and it is furnished there)
      // (where a ray slipped out through a doorway or an open side, the room comes out too long that way: the longer ray of the pair
      //  is cut back so the room has the area the plans give it - or, with no area given, a classroom's 11 m)
      function trim() { var ax = wX >= wZ, other = ax ? wZ : wX, tgt = area > 4 ? area / other : 11, cur = ax ? wX : wZ; if (cur <= tgt * 1.2) return false;
        if (ax) { if (r1 >= r2) r1 = Math.max(0.8, tgt - r2); else r2 = Math.max(0.8, tgt - r1); wX = r1 + r2; }
        else { if (r3 >= r4) r3 = Math.max(0.8, tgt - r4); else r4 = Math.max(0.8, tgt - r3); wZ = r3 + r4; } return true; }
      if ((area > 4 && wX * wZ > area * 1.35 + 3) || (!area && Math.max(wX, wZ) > 14)) trim();
      if ((area > 4 && wX * wZ > area * 1.6 + 4) || (!area && Math.max(wX, wZ) > 14)) { if (!useFlood() || (area > 4 && wX * wZ > area * 1.9 + 4)) { DROP('too big'); return; } }
      var cxl = (r1 - r2) / 2, czl = (r3 - r4) / 2, cx = x + ex[0] * cxl + ez[0] * czl, cz = z + ex[1] * cxl + ez[1] * czl;
      if (seen.some(function (q) { return Math.abs(q[2] - y) < 0.5 && Math.hypot(q[0] - cx, q[1] - cz) < 1.5; })) { DROP('seen'); return; } seen.push([cx, cz, y]);
      // the front: for teaching rooms the fit-out's own front wall (display and teacher's desk) if it found this room; else the end of
      // the long axis with less glazing
      var RM = (info.rooms || []).filter(function (r) { return Math.abs(r.y - y) < 0.5 && Math.hypot(r.x - cx, r.z - cz) < 1.5; })[0];
      var longX = wX >= wZ, Ax = longX ? ex : ez, Bx = longX ? ez : ex, Lr = longX ? wX : wZ, Wd = longX ? wZ : wX;
      var f = [Ax[0], Ax[1]], front = [cx - Ax[0] * Lr / 2, cz - Ax[1] * Lr / 2];
      if (RM && RM.front) { f = [ex, [-ex[0], -ex[1]], ez, [-ez[0], -ez[1]]].sort(function (a, b) { return (b[0] * RM.inn[0] + b[1] * RM.inn[1]) - (a[0] * RM.inn[0] + a[1] * RM.inn[1]); })[0]; Lr = Math.abs(f[0] * ex[0] + f[1] * ex[1]) > 0.7 ? wX : wZ; Wd = Lr === wX ? wZ : wX; front = [cx - f[0] * Lr / 2, cz - f[1] * Lr / 2]; }   // (v270: the fit-out's front, squared to this room's own walls)
      var s = [-f[1], f[0]], o = { x: front[0], z: front[1], f: f, s: s, a: Math.atan2(-s[1], s[0]), L: Lr, W: Wd, lx: x, lz: z };
      // a piece fits where its whole footprint (and a margin round it) is clear of walls, doorways and the pieces already put down
      function fits(u, v, w, d, m) { m = m === undefined ? 0.12 : m;
        if (u - d / 2 < 0.25 || u + d / 2 > Lr - 0.25 || Math.abs(v) + w / 2 > Wd / 2 - 0.2) return false;
        for (var i = 0; i <= 4; i++) for (var j = 0; j <= 4; j++) { var p = at(o, u + (i / 4 - 0.5) * (d + 2 * m), v + (j / 4 - 0.5) * (w + 2 * m));
          if (solid(p[0], p[1], y, true) || (info.inGP && info.inGP(p[0], p[1], y)) || doorZone(p[0], p[1], y)) return false; }
        return !thinWall(u, v, w, d); }
      // (v269) a piece set with its back to a wall - the back wall or a side wall, wherever it first fits clear of walls, doors and what
      //  is already down (clr: room to stand in front of it) - drawn by draw(centre, its turn, the way it faces, u, v)
      function thinWall(u, v, w, d) {   // (v303) a thin wall or pane crossing the footprint between the sample points: along its edges and its two middle lines
        var c = [at(o, u - d / 2, v - w / 2), at(o, u + d / 2, v - w / 2), at(o, u + d / 2, v + w / 2), at(o, u - d / 2, v + w / 2)], m1 = at(o, u, v - w / 2), m2 = at(o, u, v + w / 2), m3 = at(o, u - d / 2, v), m4 = at(o, u + d / 2, v);
        for (var k = 0; k < 4; k++) if (across(c[k][0], c[k][1], c[(k + 1) % 4][0], c[(k + 1) % 4][1], y)) return true;
        return across(m1[0], m1[1], m2[0], m2[1], y) || across(m3[0], m3[1], m4[0], m4[1], y); }
      function fitsW(u, v, w, d) { for (var i = 0; i <= 4; i++) for (var j = 0; j <= 4; j++) { var p = at(o, u + (i / 4 - 0.5) * (d + 0.02), v + (j / 4 - 0.5) * (w + 0.02));
          if (solid(p[0], p[1], y, true) || doorZone(p[0], p[1], y) || (info.inGP && info.inGP(p[0], p[1], y))) return false; } return !thinWall(u, v, w - 0.02, d - 0.02); }
      function alongWall(draw, w, d, h, sides, u0, clr, okF) { clr = clr || 0; var T = [], q, t, k;   // (v270 okF(centre, facing): a further test of the spot)
        if (sides.indexOf('b') >= 0) for (var vv = 0; vv < Wd / 2; vv += 0.3) [vv, -vv].forEach(function (qv, kk) { if (kk && !vv) return; T.push({ u: Lr - d / 2 - 0.02, v: qv, fw: w, fd: d, out: [-1, 0] }); });
        if (sides.indexOf('s') >= 0) [-1, 1].forEach(function (sd) { for (var uu = (u0 || 1.2) + w / 2; uu < Lr - w / 2 - 0.05; uu += 0.3) T.push({ u: uu, v: sd * (Wd / 2 - d / 2 - 0.02), fw: d, fd: w, out: [0, -sd] }); });
        if (sides.indexOf('s') < sides.indexOf('b') && sides.indexOf('s') >= 0) T.sort(function (a, b) { return Math.abs(a.out[1]) > Math.abs(b.out[1]) ? -1 : 1; });
        for (t = 0; t < T.length; t++) { q = T[t]; var uu2 = q.u, vv2 = q.v;
          for (k = 0; k < 6; k++) { if (fitsW(uu2 + q.out[0] * clr / 2, vv2 + q.out[1] * clr / 2, q.fw + Math.abs(q.out[1]) * clr, q.fd + Math.abs(q.out[0]) * clr)) break; uu2 += q.out[0] * 0.05; vv2 += q.out[1] * 0.05; }
          if (k === 6) continue;
          var c = at(o, uu2, vv2), F = [o.f[0] * q.out[0] + o.s[0] * q.out[1], o.f[1] * q.out[0] + o.s[1] * q.out[1]];
          if (okF && !okF(c, F)) continue;
          if (!freeRect(c[0], c[1], q.fw / 2 - 0.01, q.fd / 2 - 0.01, o.a, y, y + h)) continue;   // (v303: nor into a piece already there that has no collider of its own)
          if (chpList(c[0], c[1], Math.hypot(q.fw, q.fd) / 2 + 0.3).some(function (s9) { if (Math.abs(s9[2] - y) > 0.05) return false; var l9 = [(s9[0] - c[0]) * Math.cos(o.a) - (s9[1] - c[1]) * Math.sin(o.a), (s9[0] - c[0]) * Math.sin(o.a) + (s9[1] - c[1]) * Math.cos(o.a)]; return Math.abs(l9[0]) < q.fw / 2 + 0.2 && Math.abs(l9[1]) < q.fd / 2 + 0.2; })) continue;   // (nor onto a chair)
          var nF = FOOT.length; draw(c, Math.atan2(-F[1], F[0]), F, uu2, vv2); cols.add(c[0], c[1], q.fw / 2, q.fd / 2, o.a, y, y + h, 7); if (FOOT.length === nF) footAdd([c[0], c[1], q.fw / 2, q.fd / 2, o.a, y, y + h, 1]); return c; }
        return null; }
      function workstation(c, F) {   // a desk against the wall: its monitor at the back, the keyboard before it, a task chair pulled up
        var fa = Math.atan2(-F[1], F[0]); placeDesk(c[0], c[1], y, fa, 0.7, 1.4, 0.74);
        placeMonitor(c[0] - F[0] * 0.17, c[1] - F[1] * 0.17, y + 0.74, fa); placeKeyboard(c[0] + F[0] * 0.12, c[1] + F[1] * 0.12, y + 0.74, fa);
        placeTask(c[0] + F[0] * 0.72, c[1] + F[1] * 0.72, y, fa + Math.PI);
        var Sd = [-F[1], F[0]], wk = Math.round(Math.abs(c[0] * 7 + c[1] * 3)); putLoose(MD.deskClutter(wk % 9), c[0] + Sd[0] * 0.42, c[1] + Sd[1] * 0.42, y + 0.74, fa, undefined, undefined, MD.deskClutter(wk % 9, true));   // (v269: paperwork, a tray, binders, a mug)
        putM(MD.wasteBin(), c[0] + Sd[0] * 0.5 + F[0] * 0.15, c[1] + Sd[1] * 0.5 + F[1] * 0.15, y, 0); }
      if (kind === 'food' || (/^(class|ict)$/.test(kind) && /home economics (classroom|room)/i.test(schedName(o, y) || name))) kind = 'hekitchen';
      if (/science (resource|prep)/i.test((schedName(o, y) || '') + ' ' + name)) { kind = 'prep'; CHSTYLE = null; }   // (v269: the science department's preparation room, not an office)   // (the food rooms: kitchens, not desks)
      // carpet tiles in the teaching rooms, offices and staff room, so a room reads differently from the corridor's vinyl
      // (v418) every room its own floor, as a real school is laid: loop-pile carpet tiles in the teaching rooms - charcoal, slate and
      //  blue-grey, no two neighbours alike - softer carpet in the offices, staff room and library; safety vinyl, its fine fleck
      //  sealed in, in the labs, workshops, kitchens and art rooms (blue-grey, grey, terracotta, stone); non-slip blue in the toilets and
      //  changing rooms; large porcelain tiles in the foyer and the dining room. The corridors keep the slab's own sheet vinyl
      var rh = Math.abs(Math.sin(cx * 12.9898 + cz * 78.233 + y * 3.1) * 43758.5453) % 1;
      var CTILE = ['#4c535c', '#56606b', '#4a5566', '#5d6168', '#475a64', '#5a5a62'], FIN = {
        'class': [CTILE[Math.floor(rh * CTILE.length)], MT.carpetT], ict: [['#4e5866', '#4a525e'][Math.floor(rh * 2)], MT.carpetT], group: [CTILE[Math.floor(rh * CTILE.length)], MT.carpetT],
        music: ['#5a5068', MT.carpetT], ensemble: ['#5a5068', MT.carpetT], recording: ['#3e4148', MT.carpetT],
        office: [['#5b6067', '#6a6058', '#556070'][Math.floor(rh * 3)], MT.carpet], staff: ['#7a5f4c', MT.carpet], library: ['#5d6b55', MT.carpet], board: ['#5a3f45', MT.carpet], reception: ['#5b6067', MT.carpet], chill: ['#4f6a73', MT.carpet], bedroom: ['#6b5545', MT.carpet],
        lab: ['#8c9aa6', MT.safety], prep: ['#8c9aa6', MT.safety], workshop: ['#8a8d8c', MT.safety], sysdesign: ['#8a8d8c', MT.safety], tech: ['#8a8d8c', MT.safety],
        hekitchen: ['#9a5a47', MT.safety], kitchen: ['#9a5a47', MT.safety], food: ['#9a5a47', MT.safety], art: ['#a89f90', MT.safety], kiln: ['#8a8d8c', MT.safety], medical: ['#9fbcb8', MT.safety],
        accwc: ['#6e8eab', MT.safety], changing: ['#6e8eab', MT.safety], shower: ['#6e8eab', MT.safety], cleaner: ['#8a8d8c', MT.safety],
        dining: ['#cdc8be', MT.porcelain], foyer: ['#d4d0c8', MT.porcelain] }[kind];
      if (FIN && FIN[1] != null) FB.add(PRIMS.top, M4.trs(cx, y + 0.008, cz, ang, wX - 0.04, 0.012, wZ - 0.04), hex(FIN[0]), FIN[1]);
      var rmName = schedName(o, y) || name;
      // (v331: the displays go up once every room is furnished - a bookcase or cupboard put against the wall later had stood through a board)
      if (BC.wallDisplays && /^(class|ict|lab|art|food|hekitchen|music|group|workshop|sysdesign)$/.test(kind)) DISPQ.push({ FB: FB, cols: cols, MT: MT, hex: hex, o: o, L: Lr, W: Wd, y: y, at: at, name: rmName + ' ' + name, kind: kind, dways: ctx.dways });
      drums.y = y;
      stats.rooms++; var n0 = stats.items; (BC.__furn = BC.__furn || []).push(RMlog = { name: name, kind: kind, x: +cx.toFixed(1), z: +cz.toFixed(1), y: y, wX: +wX.toFixed(1), wZ: +wZ.toFixed(1), n: 0, f: [+f[0].toFixed(3), +f[1].toFixed(3)], L: +Lr.toFixed(1), W: +Wd.toFixed(1) });
      var ci = Math.round(Math.abs(x * 7 + z * 3)) % 4;
      function edgeOf(q) {   // (an ICT room's computers are on the desks round its edge: a table within 1.5 m of the back or a side wall)
        var dx = q.x - o.x, dz = q.z - o.z, u = dx * o.f[0] + dz * o.f[1], v = dx * o.s[0] + dz * o.s[1];
        return u > Lr - 1.5 || Math.abs(v) > Wd / 2 - 1.5; }
      function rows(dw, dd2, gapV, pitchU, u0, uEnd, put) {   // a grid of pieces dw x dd2, aisles gapV, rows pitchU from u0
        var nC = Math.max(1, Math.floor((Wd - 0.8 + gapV) / (dw + gapV))), tot = nC * dw + (nC - 1) * gapV;
        for (var u = u0; u <= uEnd; u += pitchU) for (var c = 0; c < nC; c++) { var v = -tot / 2 + dw / 2 + c * (dw + gapV); if (fits(u, v, dw, dd2 + 0.9, 0.05)) put(u, v); }
      }
      // ---- the plans' own furniture: where the Level 00 / 01 drawing shows tables in this room (data/furn_plan.js), they are put
      //      down exactly there - banks of tables with aisles between, as the architects laid them out - chairs on the free sides,
      //      a monitor on each place in the ICT rooms; the rows below are only for rooms the drawing leaves empty ----
      var PLv = BC.FURN_PLAN && BC.FURN_PLAN[Math.abs(y) < 0.6 ? 'L00' : Math.abs(y - 4.15) < 0.6 ? 'L01' : '-'];   // (the new build's Level 00 stands at 0 here, its Level 01 at 4.15)
      var mine = !PLv ? [] : PLv.filter(function (t) { var dx = t[1] - o.x, dz = t[2] - o.z, u = dx * f[0] + dz * f[1], v = dx * s[0] + dz * s[1]; return u > 0.3 && u < Lr - 0.3 && Math.abs(v) < Wd / 2 - 0.2; });
      mine.forEach(function (t) { t.__u = 1; });
      // (v267: the drawing's pieces are read off the image, a degree or few out here and there - each turned square to the room's walls)
      mine.forEach(function (t) { if (typeof t[5] !== 'number') return; var yw = -t[5], k = Math.round((yw - ang) / (Math.PI / 2)), sn = ang + k * Math.PI / 2; if (Math.abs(yw - sn) < 0.21) t[5] = -sn; });   // (claimed by this room: the pass after the rooms places what no room's frame took)
      var ptab = mine.filter(function (t) { return t[0] === 't' || t[0] === 'b'; }), punit = mine.filter(function (t) { return t[0] === 'u'; });
      var pchair = mine.filter(function (t) { return t[0] === 'c'; }), psink = mine.filter(function (t) { return t[0] === 's'; });
      // (a 'sink' is only a sink let into a worktop, or into a lab's bench: anywhere else it is a chair drawn tucked under a table)
      var inU = function (t, L) { return L.some(function (u2) { var sd = [Math.cos(u2[5]), Math.sin(u2[5])], dx = t[1] - u2[1], dz = t[2] - u2[2]; return Math.abs(dx * sd[0] + dz * sd[1]) < u2[3] / 2 + 0.03 && Math.abs(-dx * sd[1] + dz * sd[0]) < u2[4] / 2 + 0.03; }); };
      psink = psink.filter(function (t) { var ok = inU(t, punit) || (kind === 'lab' && inU(t, ptab)); if (!ok) pchair.push(t); return ok; });
      RMlog.cand = ptab.length;
      // (every room the drawing furnishes takes exactly what it draws - a teaching room needs two or more tables for it, so a lone
      //  teacher's desk does not empty it; the offices, staff room, kitchens, workshops and the rest any one piece)
      var TEACH = /^(class|ict|music|group|lab|art|food|library|ensemble)$/.test(kind), OTHER = /^(office|staff|chill|board|kitchen)$/.test(kind);   // (v269: not the General Office - its four executive desks are laid out below)   // (v269: not the workshops - their benches and machines are laid out below)
      // (v267: not the ICT rooms - the drawing's banks of tables filled their middles; they get computers round the walls, below)
      if (kind !== 'ict' && kind !== 'lab' && ((TEACH && ptab.length >= 2) || (OTHER && ptab.length + punit.length >= 1))) {   // (v270: not the labs - uniform double benches, below)
        var TF = ptab.map(function (t) { var sd = [Math.cos(t[5]), Math.sin(t[5])], fd = [-sd[1], sd[0]]; return { t: t, x: t[1], z: t[2], L: t[3], S: t[4], s: sd, f: fd, a: Math.atan2(-sd[1], sd[0]) }; });
        function inTab(px, pz, q, m) { var dx = px - q.x, dz = pz - q.z; return Math.abs(dx * q.s[0] + dz * q.s[1]) < q.L / 2 + m && Math.abs(dx * q.f[0] + dz * q.f[1]) < q.S / 2 + m; }
        function clearAt(px, pz) { return !solid(px, pz, y, true) && !doorZone(px, pz, y) && !(info.inGP && info.inGP(px, pz, y)); }
        var placed = [];
        TF.forEach(function (q) {   // (each table: only where its whole footprint is clear of walls, doorways and what is already there)
          for (var i = 0; i <= 2; i++) for (var j = 0; j <= 2; j++) { var px = q.x + q.s[0] * (i - 1) * (q.L / 2 - 0.08) + q.f[0] * (j - 1) * (q.S / 2 - 0.08), pz = q.z + q.s[1] * (i - 1) * (q.L / 2 - 0.08) + q.f[1] * (j - 1) * (q.S / 2 - 0.08); if (!clearAt(px, pz)) return; }
          var cn = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (e) { return [q.x + q.s[0] * e[0] * (q.L / 2 - 0.03) + q.f[0] * e[1] * (q.S / 2 - 0.03), q.z + q.s[1] * e[0] * (q.L / 2 - 0.03) + q.f[1] * e[1] * (q.S / 2 - 0.03)]; });
          for (var ce = 0; ce < 4; ce++) if (across(cn[ce][0], cn[ce][1], cn[(ce + 1) % 4][0], cn[(ce + 1) % 4][1], y) || across(q.x, q.z, cn[ce][0], cn[ce][1], y)) return;   // (v250: no table through a thin wall)   // (just inside its edges: a bank's tables touch)
          var oq = { x: q.x, z: q.z, f: q.f, s: q.s, a: q.a };
          var th = q.t[0] === 'b' ? 0.76 : 0.72, sinkE = 0;
          if (kind === 'lab' && q.L >= 1.1) [1, -1].some(function (e) { var px = q.x + q.s[0] * e * (q.L / 2 + 0.3), pz = q.z + q.s[1] * e * (q.L / 2 + 0.3); if (TF.some(function (q2) { return q2 !== q && inTab(px, pz, q2, 0.05); })) return false; sinkE = e; return true; });
          if (sinkE) { var tcq = at(oq, 0, 0); placeDesk(tcq[0], tcq[1], y, oq.a, q.L, q.S, th, hex('#4b5056'), null, sinkE * (q.L / 2 - 0.22)); cols.add(tcq[0], tcq[1], Math.max(0.12, q.L / 2 - 0.12), Math.max(0.12, q.S / 2 - 0.12), oq.a, y, y + th, 7);
            var skq = at(oq, 0, sinkE * (q.L / 2 - 0.22)); putM(MD.labSink(), skq[0], skq[1], y + th, Math.atan2(sinkE * q.s[1], -sinkE * q.s[0])); }   // (v269: a sink let into the free end of each group bench, its swan-neck tap over it)
          else table(oq, 0, 0, q.L, q.S, y, th, kind === 'lab' ? hex('#4b5056') : kind === 'art' || kind === 'food' ? hex('#e6e1d6') : null);
          placed.push(q);
          if (kind === 'lab' && q.L >= 1.1) [-1, 1].forEach(function (e) { if (e === sinkE) return; var gq = at(oq, 0, e * q.L / 4); putM(MD.gasTap(), gq[0], gq[1], y + th, q.a + (e > 0 ? 0 : Math.PI)); }); });   // (v269: a dark lab top, a gas tap at each pair of places)
        mine.filter(function (t) { return t[0] === 'u'; }).forEach(function (t) {   // the wall units and benches: worktop height (v303: before the chairs, so that none is set into one)
          var sd = [Math.cos(t[5]), Math.sin(t[5])], fd = [-sd[1], sd[0]], ok = true;
          for (var i = 0; i <= 2; i++) { var px = t[1] + sd[0] * (i - 1) * t[3] / 2, pz = t[2] + sd[1] * (i - 1) * t[3] / 2; if (solid(px, pz, y, true) || doorZone(px, pz, y)) ok = false; }
          if (!ok) return; var oq = { x: t[1], z: t[2], f: fd, s: sd, a: Math.atan2(-sd[1], sd[0]) };
          if (!freeRect(t[1], t[2], t[3] / 2, Math.min(0.7, t[4]) / 2, oq.a, y, y + 0.9)) return;   // (v303: not into a table or unit already there)
          cabinet(oq, 0, 0, t[3], Math.min(0.7, t[4]), y, 0.9, kind === 'lab' ? hex('#dcdad3') : WHITE, kind === 'lab' ? hex('#2f3337') : hex('#9aa0a6')); });
        mine.filter(function (t) { return t[0] === 'm'; }).forEach(function (t) {   // the machines drawn - copiers, printers: a grey body, a dark lid
          var sa3 = Math.atan2(-Math.sin(t[5]), Math.cos(t[5])); if (solid(t[1], t[2], y, false) || pieceInDoor(t[1], t[2], y, sa3, Math.max(0.5, t[3]), Math.max(0.5, t[4]))) return;
          var mw = Math.max(0.5, t[3]) / 2, md = Math.max(0.5, t[4]) / 2, mc = Math.cos(sa3), ms = Math.sin(sa3), mcn = [[-mw, -md], [mw, -md], [mw, md], [-mw, md]].map(function (q) { return [t[1] + q[0] * mc + q[1] * ms, t[2] - q[0] * ms + q[1] * mc]; });   // (v303: its whole footprint clear of the walls and of what is there)
          for (var mk = 0; mk < 4; mk++) if (across(mcn[mk][0], mcn[mk][1], mcn[(mk + 1) % 4][0], mcn[(mk + 1) % 4][1], y) || across(t[1], t[2], mcn[mk][0], mcn[mk][1], y)) return;
          if (!freeRect(t[1], t[2], mw, md, sa3, y, y + 1.0)) return; footAdd([t[1], t[2], mw, md, sa3, y, y + 1.0, 1]);
          bx(t[1], t[2], y, y + 0.95, sa3, Math.max(0.5, t[3]), Math.max(0.5, t[4]), hex('#d9dadc'), MT.paint); bx(t[1], t[2], y + 0.95, y + 1.0, sa3, Math.max(0.5, t[3]) - 0.04, Math.max(0.5, t[4]) - 0.04, DARK, MT.paint);
          cols.add(t[1], t[2], Math.max(0.25, t[3] / 2), Math.max(0.25, t[4] / 2), sa3, y, y + 1.0, 7); COPIERS.push([t[1], t[2], y, sa3, 1.0]); });
        var dotF = function (q) { return q.f[0] * f[0] + q.f[1] * f[1]; };
        // (the chairs the drawing shows, where it shows them: each turned to the table or worktop it is drawn at - else away from the
        //  wall behind it; where the drawing draws no chairs, they are set at the tables' free sides as below)
        var PCH = pchair.filter(function (t) { return clearAt(t[1], t[2]); });
        if (PCH.length) {
          var targ = placed.concat(punit.map(function (t) { var sd = [Math.cos(t[5]), Math.sin(t[5])]; return { x: t[1], z: t[2], L: t[3], S: t[4], s: sd, f: [-sd[1], sd[0]], u: 1 }; }));
          PCH.forEach(function (t, k) {
            var best = null, bd = 1.2, bTarg = null;
            targ.forEach(function (q) { var dx = t[1] - q.x, dz = t[2] - q.z, a1 = dx * q.s[0] + dz * q.s[1], b1 = dx * q.f[0] + dz * q.f[1];
              var ca1 = Math.max(-q.L / 2, Math.min(q.L / 2, a1)), cb1 = Math.max(-q.S / 2, Math.min(q.S / 2, b1)), dd = Math.hypot(a1 - ca1, b1 - cb1);
              if (dd < bd) { bd = dd; bTarg = q; best = [q.x + q.s[0] * ca1 + q.f[0] * cb1, q.z + q.s[1] * ca1 + q.f[1] * cb1]; } });
            var fx, fz, cx0 = t[1], cz0 = t[2];
            if (best && across(best[0], best[1], t[1], t[2], y)) return;   // (v250: a chair drawn through a wall from its table - into the corridor - is left out)
            // (v303) a chair drawn tucked in under its table stands back from it far enough that its back clears the table's top (a
            //  worktop or unit: its seat clear of the carcass) - straight out from the edge it faces; where there is no room for it there,
            //  it is left out rather than run into the table
            if (best && bTarg && kind !== 'lab' && kind !== 'art') { var need = bTarg.u ? 0.24 : 0.3; if (bd < need) { var nx = t[1] - best[0], nz = t[2] - best[1], nl = Math.hypot(nx, nz);
                if (nl < 1e-3) { var dxq = t[1] - bTarg.x, dzq = t[2] - bTarg.z, aq = dxq * bTarg.s[0] + dzq * bTarg.s[1], bq = dxq * bTarg.f[0] + dzq * bTarg.f[1];
                  if (bTarg.L / 2 - Math.abs(aq) < bTarg.S / 2 - Math.abs(bq)) { nx = bTarg.s[0] * (aq < 0 ? -1 : 1); nz = bTarg.s[1] * (aq < 0 ? -1 : 1); best = [bTarg.x + bTarg.s[0] * (aq < 0 ? -1 : 1) * bTarg.L / 2 + bTarg.f[0] * bq, bTarg.z + bTarg.s[1] * (aq < 0 ? -1 : 1) * bTarg.L / 2 + bTarg.f[1] * bq]; }
                  else { nx = bTarg.f[0] * (bq < 0 ? -1 : 1); nz = bTarg.f[1] * (bq < 0 ? -1 : 1); best = [bTarg.x + bTarg.s[0] * aq + bTarg.f[0] * (bq < 0 ? -1 : 1) * bTarg.S / 2, bTarg.z + bTarg.s[1] * aq + bTarg.f[1] * (bq < 0 ? -1 : 1) * bTarg.S / 2]; } nl = 1; }
                cx0 = best[0] + nx / nl * need; cz0 = best[1] + nz / nl * need;
                if (!clearAt(cx0, cz0) || across(best[0], best[1], cx0, cz0, y) || placed.some(function (q2) { return q2 !== bTarg && inTab(cx0, cz0, q2, 0.25); })) return; } }
            if (best) { fx = best[0] - cx0; fz = best[1] - cz0; }
            else { fx = o.x + o.f[0] * Lr / 2 - t[1]; fz = o.z + o.f[1] * Lr / 2 - t[2]; }   // (no table by it: facing the room)
            var fl = Math.hypot(fx, fz) || 1; if (kind === 'lab' || kind === 'art') { stool({ x: cx0, z: cz0, f: [1, 0], s: [0, 1] }, 0, 0, y, 0.65); (BC.CSEATS = BC.CSEATS || []).push([cx0, cz0, y + 0.2, Math.atan2(fx / fl, fz / fl), CURROOM, undefined, 'stool']); } else chairAt(cx0, cz0, y, Math.atan2(-fz / fl, fx / fl));
            if (k === 0 && (kind === 'office' || kind === 'reception')) { var dx0 = t[1] - o.x, dz0 = t[2] - o.z; seat(o, dx0 * f[0] + dz0 * f[1], dx0 * s[0] + dz0 * s[1], y, name, kind); }
          });
          RMlog.chairs = PCH.length;
        }
        var drawnNear = function (px, pz) { return PCH.some(function (t) { return Math.hypot(t[1] - px, t[2] - pz) < 0.55; }); };
        placed.forEach(function (q) {   // chairs on each long side no other table closes, facing it (a lone table: from behind, facing the front)
          var sides = [1, -1].filter(function (e) { var px = q.x + q.f[0] * e * (q.S / 2 + 0.42), pz = q.z + q.f[1] * e * (q.S / 2 + 0.42);
            var ok2 = [-0.45, 0, 0.45].every(function (ss) { var sl = ss * q.L, ex = q.x + q.f[0] * e * (q.S / 2) + q.s[0] * sl, ez = q.z + q.f[1] * e * (q.S / 2) + q.s[1] * sl; return !across(ex, ez, ex + q.f[0] * e * 0.62, ez + q.f[1] * e * 0.62, y); });   // (v250: not through a wall)
            return ok2 && !placed.some(function (q2) { return q2 !== q && inTab(px, pz, q2, 0.12); }) && clearAt(px, pz); });
          if (sides.length === 2 && Math.abs(dotF(q)) > 0.5) sides = [dotF(q) > 0 ? 1 : -1];
          var nC = q.L >= 1.05 ? 2 : 1, oq = { x: q.x, z: q.z, f: q.f, s: q.s, a: q.a };
          if (kind === 'lab' || kind === 'art') { nC = Math.max(1, Math.round(q.L / 0.8)); }
          sides.forEach(function (e) { for (var c = 0; c < nC; c++) { var vv = (c - (nC - 1) / 2) * (q.L / nC);
            var gp = at(oq, e * (q.S / 2 + 0.3), vv); if (PCH.length && drawnNear(gp[0], gp[1])) { if ((kind === 'ict' && edgeOf(q)) || kind === 'office' || kind === 'reception') monitor(oq, e * (q.S / 2 - 0.22), vv, y, e); continue; }
            if (kind === 'lab' || kind === 'art') stool(oq, e * (q.S / 2 + 0.32), vv, y, 0.65);
            else { chair(oq, e * (q.S / 2 + 0.26), vv, y, e, ci++); if ((kind === 'ict' && edgeOf(q)) || kind === 'office' || kind === 'reception') monitor(oq, e * (q.S / 2 - 0.22), vv, y, e); } } });
        });
        psink.forEach(function (t) {   // the sinks drawn in the benches and worktops: a steel bowl let into the top, a swan-neck tap behind it
          var onU = punit.some(function (u2) { var sd = [Math.cos(u2[5]), Math.sin(u2[5])], dx = t[1] - u2[1], dz = t[2] - u2[2]; return Math.abs(dx * sd[0] + dz * sd[1]) < u2[3] / 2 && Math.abs(-dx * sd[1] + dz * sd[0]) < u2[4] / 2; });
          var hy = y + (onU ? 0.9 : (kind === 'lab' ? 0.72 : 0.72)), sa2 = Math.atan2(-Math.sin(t[5]), Math.cos(t[5]));
          bx(t[1], t[2], hy - 0.005, hy + 0.004, sa2, Math.max(0.3, t[3] * 0.9), Math.max(0.28, t[4] * 0.9), STEEL, MT.metal);
          bx(t[1], t[2], hy - 0.004, hy + 0.006, sa2, Math.max(0.24, t[3] * 0.7), Math.max(0.22, t[4] * 0.7), hex('#8e959b'), MT.metal);
          FB.add(P.cyl(6, 1, 1, false), M4.trs(t[1], hy + 0.16, t[2], 0, 0.025, 0.32, 0.025), STEEL, MT.metal); });
        RMlog.plan = placed.length; RMlog.cand = ptab.length; RMlog.units = punit.length; RMlog.sinks = psink.length;
      } else
      if (kind === 'ict') {
        // an ICT room: desks round the back and side walls, each with a computer and a chair facing the wall - and nothing in the
        //  middle of the room (v267: the owner's layout - the floor clear to walk round behind the pupils; the front keeps the board
        //  and the teacher's desk)
        var DD = 0.7, n0i = stats.items;
        for (var vI = -Wd / 2 + 0.9; vI <= Wd / 2 - 0.9; vI += 1.0) if (fits(Lr - DD / 2 - 0.27, vI, 0.95, DD, 0.02)) { table(o, Lr - DD / 2 - 0.27, vI, 0.95, DD, y, 0.72); monitor(o, Lr - DD / 2 - 0.27 + 0.15, vI, y, -1); chair(o, Lr - DD - 0.55, vI, y, -1, ci++); }
        [-1, 1].forEach(function (sd) { for (var uI = 2.6; uI <= Lr - 1.4; uI += 1.0) { var vI2 = sd * (Wd / 2 - DD / 2 - 0.22);
          if (!fits(uI, vI2, DD, 0.95, 0.02)) continue; var oq = { x: o.x, z: o.z, f: o.f, s: o.s, a: o.a };
          table(o, uI, vI2, DD, 0.95, y, 0.72);
          var mc = at(o, uI, vI2 + sd * 0.17), kc = at(o, uI, vI2 - sd * 0.14), ma = Math.atan2(sd * o.s[1], -sd * o.s[0]);   // (the screen faces the room: -sd across it)
          placeMonitor(mc[0], mc[1], y + 0.72, ma); placeKeyboard(kc[0], kc[1], y + 0.72, ma);
          var ch = at(o, uI, vI2 - sd * 0.75); chairAt(ch[0], ch[1], y, o.a + (sd > 0 ? 0 : Math.PI)); } });
      } else if (kind === 'class') {
        var ict = false;
        rows(ict ? 1.3 : 1.1, 0.55, ict ? 1.7 : 1.6, ict ? 2.6 : 2.5, 3.0, Lr - 1.5, function (u, v) {   // (fewer desks than a real classroom, wide aisles: room to walk about)
          table(o, u, v, ict ? 1.3 : 1.1, ict ? 0.65 : 0.55, y, 0.7);
          [-1, 1].forEach(function (e) { var vv = v + e * (ict ? 0.33 : 0.28); chair(o, u + 0.52, vv, y, 1, ci++); if (ict) monitor(o, u + 0.1, vv, y, 1); });
        });
      } else if (kind === 'group' && x < -60 && z > -82 && z < -44 && Math.abs(y) < 0.5) {
        // (v269) the music department's group rooms: where a group practises - an upright piano against the wall, a keyboard, an amp
        //  and a guitar, two or three chairs each with a music stand before it, facing the piano
        alongWall(function (c, fa) { putM(MD.piano(), c[0], c[1], y, fa); }, 1.5, 0.62, 1.3, 'bs', 0.2, 0.7);
        alongWall(function (c, fa) { putM(MD.amp(), c[0], c[1], y, fa); guitar([c[0] + Math.sin(fa) * 0.45, c[1] + Math.cos(fa) * 0.45], fa, ['#b4232a', '#1f4f8f', '#d9a441'][ci % 3]); }, 1.0, 0.3, 0.5, 'bs', 0.2, 0.5);
        var mc2 = at(o, Lr / 2, 0), nCh = Lr * Wd > 9 ? 3 : 2;
        for (var gk = 0; gk < nCh; gk++) { var gv = (gk - (nCh - 1) / 2) * 0.75, gu = Lr / 2 + 0.25; if (!fitsW(gu, gv, 0.5, 0.5) || !fitsW(gu - 0.5, gv, 0.5, 0.3)) continue;
          chair(o, gu, gv, y, 1, ci++); var ms = at(o, gu - 0.55, gv); putM(MD.musicStand(), ms[0], ms[1], y, Math.atan2(o.f[1], -o.f[0])); }
      } else if (kind === 'group') {
        if (fits(Lr / 2, 0, 1.6, 0.8 + 1.0, 0.05)) { table(o, Lr / 2, 0, 1.6, 0.8, y, 0.72); [-0.4, 0.4].forEach(function (vv) { chair(o, Lr / 2 + 0.6, vv, y, 1, ci++); chair(o, Lr / 2 - 0.6, vv, y, -1, ci++); }); }
      } else if (kind === 'lab') {
        // (v270) a science lab as the owner has it: the teacher's demonstration bench across the front, then the pupils' DOUBLE benches -
        //  every one the same, two places each, in straight rows all facing the front - each with a small sink and swan-neck tap let into
        //  the middle of its front edge and a gas tap either side of it; the worktops the drawing shows round the walls, their sinks in them
        var LTOP = hex('#2f3337'), LBODY = hex('#dcdad3');
        punit.forEach(function (t) {
          var sd = [Math.cos(t[5]), Math.sin(t[5])], fd = [-sd[1], sd[0]], ok = true;
          for (var i = 0; i <= 2; i++) { var px = t[1] + sd[0] * (i - 1) * t[3] / 2, pz = t[2] + sd[1] * (i - 1) * t[3] / 2; if (solid(px, pz, y, true) || doorZone(px, pz, y)) ok = false; }
          if (!ok) return; cabinet({ x: t[1], z: t[2], f: fd, s: sd, a: Math.atan2(-sd[1], sd[0]) }, 0, 0, t[3], Math.min(0.7, t[4]), y, 0.9, LBODY, LTOP); });
        psink.forEach(function (t) { if (!inU(t, punit)) return; var sa2 = Math.atan2(-Math.sin(t[5]), Math.cos(t[5])); putM(MD.kitchenSink(), t[1], t[2], y + 0.9, sa2); });
        if (!punit.length && fits(Lr - 0.35, 0, Math.min(Wd - 1.2, 6), 0.6, 0.02)) cabinet(o, Lr - 0.35, 0, Math.min(Wd - 1.2, 6), 0.6, y, 0.9, LBODY, LTOP);   // (no worktops drawn: one along the back wall)
        var iw = Math.min(Wd - 2.4, 3.6);
        if (iw > 1.6 && fits(1.55, 0, iw, 0.9, 0.05)) { cabinet(o, 1.55, 0, iw, 0.9, y, 0.95, LBODY, LTOP);
          var sk = at(o, 1.55, iw / 2 - 0.45); putM(MD.labSink(), sk[0], sk[1], y + 0.95, Math.atan2(o.s[1], -o.s[0]));
          var gt = at(o, 1.55, -iw / 2 + 0.4); putM(MD.gasTap(), gt[0], gt[1], y + 0.95, Math.atan2(-o.f[1], o.f[0]));
          var lt = at(o, 1.4, 0); bx(lt[0], lt[1], y + 0.95, y + 1.0, o.a, 0.36, 0.26, DARK, MT.paint);   // (a laptop on it)
          stool(o, 1.0, 0.5, y, 0.75); }
        var BW = 1.4, BD = 0.7, BH = 0.9, AIS = 0.95, sideM = punit.length ? 0.8 : 0.35, nB = Math.max(1, Math.floor((Wd - 2 * sideM + AIS) / (BW + AIS))), totB = nB * BW + (nB - 1) * AIS, nBench = 0;
        for (var uB = 3.35; uB <= Lr - 1.35; uB += 1.95) {
          // (a whole row or none: every bench in it the same, so the rows stay straight and uniform)
          var vs = [], cB; for (cB = 0; cB < nB; cB++) vs.push(-totB / 2 + BW / 2 + cB * (BW + AIS));
          var okR = vs.filter(function (v) { return fits(uB + 0.3, v, BW, BD + 0.75, 0.04); });
          if (okR.length < Math.max(1, nB - 1)) continue;
          okR.forEach(function (v) { var c = at(o, uB, v);
            placeDesk(c[0], c[1], y, o.a, BW, BD, BH, LTOP, null, 0); cols.add(c[0], c[1], BW / 2 - 0.05, BD / 2 - 0.05, o.a, y, y + BH, 7); nBench++;
            [-1, 1].forEach(function (e) { var hq = at(o, uB + 0.14, v + e * 0.43); topAdd(hq[0], hq[1], y + BH, o.a, 0.5, 0.36); });   // (v418: each half behind its sink and gas taps, for what stands on a bench - js/dress.js)
            var sk2 = at(o, uB, v); putM(MD.labSink(), sk2[0], sk2[1], y + BH, Math.atan2(o.f[1], -o.f[0]));   // (the bowl in the middle, its tap at the front edge)
            [-1, 1].forEach(function (e) { var g2 = at(o, uB - BD / 2 + 0.09, v + e * 0.42); putM(MD.gasTap(), g2[0], g2[1], y + BH, Math.atan2(-o.f[1], o.f[0]));
              (BC.PROPS = BC.PROPS || []).push({ k: 'gas', x: g2[0], z: g2[1], y: y + BH, room: rmName });
              stool(o, uB + BD / 2 + 0.32, v + e * 0.38, y, 0.65); var sc3 = at(o, uB + BD / 2 + 0.32, v + e * 0.38); (BC.CSEATS = BC.CSEATS || []).push([sc3[0], sc3[1], y + 0.2, Math.atan2(-o.f[0], -o.f[1]), CURROOM, undefined, 'stool']); }); });
        }
        RMlog.benches = nBench;
      } else if (kind === 'hekitchen') {
        // a teaching kitchen: fitted units round the walls - the back wall and both sides (the front keeps its board and the teacher's
        //  desk) - in bays of a sink, a worktop, a hob over an oven and a worktop, 0.6 m modules 0.9 m high; in a big room an island
        //  with a sink down the middle. No desks, no chairs.
        var MODW = 0.6, DEP = 0.62, bayI = 0, WTOP = hex('#d9d4c9'), BODY = hex('#f1efe9'), OVEN = hex('#1d2024'), STEELc = hex('#c3c7cb');
        function fitsK(u, v, w, d) {   // (against a wall: no margin to the room's edge, only clear of walls, doorways and what is down)
          for (var i = 0; i <= 4; i++) for (var j = 0; j <= 4; j++) { var p = at(o, u + (i / 4 - 0.5) * (d + 0.04), v + (j / 4 - 0.5) * (w + 0.04));
            if (solid(p[0], p[1], y, true) || doorZone(p[0], p[1], y)) return false; }
          return true; }
        function module(u, v, w, d, type, out) {   // out: the unit's front, as (du, dv); slid off the wall until it is clear of it
          var k0; for (k0 = 0; k0 < 5; k0++) { if (fitsK(u, v, w, d)) break; u += out[0] * 0.07; v += out[1] * 0.07; } if (k0 === 5) return false;
          cabinet(o, u, v, w, d, y, 0.9, BODY, WTOP, type === 'sink' ? 0.2 : 0);
          var c = at(o, u, v), fc = at(o, u + out[0] * (d / 2 + 0.005), v + out[1] * (w / 2 + 0.005));
          if (type === 'hob') {
            (BC.PROPS = BC.PROPS || []).push({ k: 'hob', x: c[0], z: c[1], y: y + 0.9, f: [fc[0] - c[0], fc[1] - c[1]] });
            // (v269: a ceramic hob let into the worktop - its rings and touch controls - over a built-in oven: black glass door with its
            //  window, a steel bar handle on stand-offs, the control fascia with its knobs and clock)
            var Fd = [o.f[0] * out[0] + o.s[0] * out[1], o.f[1] * out[0] + o.s[1] * out[1]], fa = Math.atan2(-Fd[1], Fd[0]), mw = out[0] ? w : d;
            putM(MD.hobTop(mw), c[0], c[1], y + 0.9, fa); putM(MD.ovenFront(mw), fc[0], fc[1], y, fa);
          } else if (type === 'sink') {
            var Fs = [o.f[0] * out[0] + o.s[0] * out[1], o.f[1] * out[0] + o.s[1] * out[1]], sa2 = Math.atan2(-Fs[1], Fs[0]);   // (v269: an inset stainless bowl and drainer, a swan-neck mixer)
            putM(MD.kitchenSink(), c[0], c[1], y + 0.9, sa2);
          }
          return true; }
        var SEQ = ['sink', 'top', 'hob', 'top'];
        // the back wall: modules across v, fronts facing the front (out = -u)
        var uB = Lr - DEP / 2 - 0.01;
        for (var vv = -Wd / 2 + 0.35 + MODW / 2; vv <= Wd / 2 - 0.35 - MODW / 2; vv += MODW) { if (module(uB, vv, MODW, DEP, SEQ[bayI % 4], [-1, 0])) bayI++; }
        // the side walls: modules along u, fronts facing the middle
        [-1, 1].forEach(function (sd) { var vS = sd * (Wd / 2 - DEP / 2 - 0.01);
          for (var uu = 2.2; uu <= Lr - DEP - 0.05 - MODW / 2; uu += MODW) { if (module(uu, vS, DEP, MODW, SEQ[bayI % 4], [0, -sd])) bayI++; } });
        if (Lr * Wd > 55 && Wd > 6) {   // (an island down the middle, with a sink)
          var iu = Lr / 2 + 0.6; if (fits(iu, 0, 1.2, 2.4, 0.4)) { cabinet(o, iu, 0, 1.2, 2.4, y, 0.9, BODY, WTOP); var ic = at(o, iu, 0); bx(ic[0], ic[1], y + 0.9, y + 0.913, o.a, 0.6, 0.45, STEELc, MT.metal); stats.items += 2; } }
        RMlog.kitchen = bayI;
      } else if (kind === 'art' || kind === 'food') {
        var art = kind === 'art';
        rows(art ? 1.8 : 1.8, art ? 1.2 : 0.9, 1.1, art ? 2.6 : 2.4, 2.8, Lr - 1.2, function (u, v) {
          if (art) { table(o, u, v, 1.8, 1.2, y, 0.76, hex('#e6e1d6')); [[-0.85, -0.45], [-0.85, 0.45], [0.85, -0.45], [0.85, 0.45]].forEach(function (e) { stool(o, u + e[0], v + e[1], y, 0.6); }); }
          else { cabinet(o, u, v, 1.8, 0.9, y, 0.9, WHITE, hex('#9aa0a6')); var h = at(o, u, v + 0.45); bx(h[0], h[1], y + 0.9, y + 0.915, o.a, 0.6, 0.5, BLACK, MT.glass); [-0.45, 0.45].forEach(function (vv) { stool(o, u + 0.75, v + vv, y, 0.65); }); }
        });
        if (fits(Lr - 0.35, 0, Math.min(Wd - 1.2, 5), 0.6, 0.02)) cabinet(o, Lr - 0.35, 0, Math.min(Wd - 1.2, 5), 0.6, y, 0.9, WHITE, GREYT);
      } else if (kind === 'music' && /keyb/i.test(rmName + ' ' + name)) {
        // the Keyboard Room: keyboards on stands round the walls, a stool at each, the middle of the room left clear
        function kbAt(u, v, a2) { var c = at(o, u, v); FB.add(PRIMS.topSides, M4.trs(c[0], y + 0.76, c[1], o.a + a2, 1.15, 0.08, 0.32), BLACK, MT.paint); FB.add(PRIMS.topSides, M4.trs(c[0], y + 0.805, c[1], o.a + a2, 1.05, 0.01, 0.14), WHITE, MT.paint);
          FB.add(PRIMS.topSides, M4.trs(c[0], y + 0.36, c[1], o.a + a2, 0.9, 0.72, 0.05), LEG, MT.metal); cols.add(c[0], c[1], 0.55, 0.16, o.a + a2, y, y + 0.8, 7); stats.items++; (BC.PROPS = BC.PROPS || []).push({ k: 'keys', x: c[0], z: c[1], y: y + 0.8 }); }
        // (v269: placed against the walls with the wall test - the room-edge margin had turned every one away - each a digital piano
        //  on its stand, a stool before it)
        function kbM(u, v, F) { var c = at(o, u, v); putM(MD.digiPiano(), c[0], c[1], y, Math.atan2(-F[1], F[0])); cols.add(c[0], c[1], 0.2, 0.68, o.a + (Math.abs(F[0] * o.f[0] + F[1] * o.f[1]) > 0.5 ? Math.PI / 2 : 0), y, y + 0.95, 7); (BC.PROPS = BC.PROPS || []).push({ k: 'keys', x: c[0], z: c[1], y: y + 0.8 }); }
        for (var ku = 1.4; ku < Lr - 0.9; ku += 1.5) [-1, 1].forEach(function (e) { for (var sl = 0; sl < 4; sl++) { var vv = e * (Wd / 2 - 0.2 - sl * 0.05); if (!fitsW(ku, vv, 0.36, 1.36) || !fitsW(ku, vv - e * 0.65, 0.4, 0.4)) continue;
          kbM(ku, vv, [-e * o.s[0], -e * o.s[1]]); stool(o, ku, vv - e * 0.62, y, 0.55); break; } });
        var bv = Wd / 2 - 0.9; for (var kv = -bv; kv <= bv + 0.01; kv += 1.5) for (var sl2 = 0; sl2 < 4; sl2++) { var uu3 = Lr - 0.2 - sl2 * 0.05; if (!fitsW(uu3, kv, 1.36, 0.36) || !fitsW(uu3 - 0.65, kv, 0.4, 0.4)) continue; kbM(uu3, kv, [-o.f[0], -o.f[1]]); stool(o, uu3 - 0.62, kv, y, 0.55); break; }
      } else if (kind === 'music') {
        rows(1.3, 0.45, 1.1, 1.9, 2.6, Lr - 1.0, function (u, v) {
          table(o, u, v, 1.3, 0.45, y, 0.7, DARK); var k = at(o, u - 0.05, v); bx(k[0], k[1], y + 0.7, y + 0.78, o.a, 1.15, 0.3, BLACK, MT.paint); bx(k[0], k[1], y + 0.78, y + 0.785, o.a, 1.05, 0.14, WHITE, MT.paint); (BC.PROPS = BC.PROPS || []).push({ k: 'keys', x: k[0], z: k[1], y: y + 0.78 });
          chair(o, u + 0.5, v, y, 1, ci++); });
      } else if (kind === 'ensemble' && /comb|ensemble/i.test(rmName + ' ' + name)) {
        // a band's kit: drum kit at the back, amps, guitars on stands, a keyboard, a mic stand at the front (the band themselves:
        //  js/play.js)
        // (v256: the kit faces the front - the drummer behind it on the stool, the room's back wall behind them - and where everything
        //  stands is kept, for the band to play it: js/band.js)
        var ka = Math.atan2(o.f[0], o.f[1]), dk = at(o, Lr - 1.55, 0); drums(dk[0], dk[1], ka);
        (BC.BANDKIT = BC.BANDKIT || []).push({ name: rmName, y: y, f: o.f.slice(), s: o.s.slice(), front: at(o, 0, 0), Lr: Lr, Wd: Wd, kit: dk, ka: ka,
          stool: [dk[0] + Math.sin(ka) * 0.8, dk[1] + Math.cos(ka) * 0.8], mic: at(o, 1.0, 0), voc: at(o, 1.4, 0), gtr: at(o, 2.05, -(Wd / 2 - 1.05)), bass: at(o, 2.05, Wd / 2 - 1.15) });
        [[Lr - 0.4, -Wd / 2 + 0.7, '#2a2a2a'], [Lr - 0.4, Wd / 2 - 0.7, '#3a2a1f']].forEach(function (q) { var c = at(o, q[0], q[1]); FB.add(PRIMS.topSides, M4.trs(c[0], y + 0.35, c[1], o.a, 0.6, 0.7, 0.32), hex(q[2]), MT.paint); FB.add(PRIMS.topSides, M4.trs(c[0], y + 0.35, c[1] , o.a, 0.5, 0.5, 0.01 + 0.32), hex('#7a6a55'), MT.paint); cols.add(c[0], c[1], 0.3, 0.16, o.a, y, y + 0.7, 7); });
        [[1.6, -Wd / 2 + 0.5, '#b4232a'], [1.6, Wd / 2 - 0.5, '#1f4f8f']].forEach(function (q) { guitar(at(o, q[0], q[1]), o.a, q[2]); });
        if (fits(Lr / 2, Wd / 2 - 0.4, 0.4, 1.2, 0.0)) { var kc = at(o, Lr / 2, Wd / 2 - 0.4); FB.add(PRIMS.topSides, M4.trs(kc[0], y + 0.8, kc[1], o.a + Math.PI / 2, 1.15, 0.08, 0.32), BLACK, MT.paint); FB.add(PRIMS.topSides, M4.trs(kc[0], y + 0.4, kc[1], o.a + Math.PI / 2, 0.9, 0.8, 0.05), LEG, MT.metal); }
        var mc = at(o, 1.0, 0); FB.add(P.cyl(6, 1, 1, false), M4.trs(mc[0], y + 0.75, mc[1], 0, 0.03, 1.5, 0.03), LEG, MT.metal); FB.add(P.cyl(8, 1, 1, true), M4.trs(mc[0], y + 1.52, mc[1], 0, 0.06, 0.12, 0.06), DARK, MT.metal);
      } else if (kind === 'inststore') {
        // the Instrument Store: packed - drum kits, cases, guitars on racks, shelves of percussion
        for (var iu = 0.6; iu < Lr - 0.5; iu += 1.1) [-1, 1].forEach(function (e) { var vv = e * (Wd / 2 - 0.35); if (!fits(iu, vv, 0.6, 0.9, 0.0)) return; var c = at(o, iu, vv); FB.add(PRIMS.topSides, M4.trs(c[0], y + 0.9, c[1], o.a, 0.5, 1.8, 0.9), hex('#6b5a45'), MT.wood);
          for (var sh = 0.45; sh < 1.8; sh += 0.45) FB.add(PRIMS.topSides, M4.trs(c[0] - Math.sin(o.a) * 0, y + sh, c[1], o.a, 0.52, 0.03, 0.92), hex('#5a4a38'), MT.wood);
          FB.add(PRIMS.topSides, M4.trs(c[0], y + 0.6, c[1], o.a, 0.36, 0.22, 0.3), hex(['#c8323a', '#2f6fb3', '#e0a526', '#3c9a4e'][(iu * 3 | 0) % 4]), MT.paint); stats.items++; });
        var d1 = at(o, Lr / 2, -0.4), d2 = at(o, Lr / 2 + 1.2, 0.5); drums(d1[0], d1[1], o.a); drums(d2[0], d2[1], o.a + 0.4);
        [[Lr / 2 - 1.0, 0.6, '#151515'], [Lr / 2 - 1.3, 0.2, '#5b3a22']].forEach(function (q) { var c = at(o, q[0], q[1]); FB.add(PRIMS.topSides, M4.trs(c[0], y + 0.55, c[1], o.a + 0.3, 0.4, 1.1, 0.14), hex(q[2]), MT.paint); });
      } else if (kind === 'ensemble') {
        if (fits(0.6, 0, 1.5, 0.6, 0.05)) { cabinet(o, 0.6, 0, 1.5, 0.6, y, 1.25, BLACK, BLACK); var kb = at(o, 0.95, 0); bx(kb[0], kb[1], y + 0.72, y + 0.76, o.a, 1.3, 0.25, WHITE, MT.paint); (BC.PROPS = BC.PROPS || []).push({ k: 'piano', x: kb[0], z: kb[1], y: y + 0.74 }); }   // an upright piano
        for (var k2 = 0; k2 < 4; k2++) { var vv = (k2 - 1.5) * 0.7, uu = Math.min(Lr - 0.6, 2.3) + Math.abs(vv) * -0.2; if (fits(uu, vv, 0.45, 0.45, 0.05)) chair(o, uu, vv, y, 1, ci++); }
      } else if (kind === 'office' && /head of|\bhod\b|^pe office|home economics office|learning support office|principal(?!'s secretary)/i.test(rmName + ' ' + name)) {
        // a head of department's office: one corner desk (an L, in the corner farthest from the door), an executive chair and a PC
        var DLo = (info.doors && info.doors.list) || [], cands = [];
        [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (e) { var q = at(o, e[0] > 0 ? Lr - 0.6 : 0.6, e[1] * (Wd / 2 - 0.6)), dd = 1e9;
          DLo.forEach(function (d) { if (Math.abs(d.y - y) < 0.5) dd = Math.min(dd, Math.hypot(d.x - q[0], d.z - q[1])); }); cands.push({ eu: e[0], ev: e[1], dd: dd }); });
        cands.sort(function (a, b) { return b.dd - a.dd; });
        var EXEC = hex('#1b1c1f'), TOP = hex('#d8cfc0'), PED = hex('#9a9590');
        var tryC = []; cands.forEach(function (k) { [[0.27, 0.22, 1.6], [0.4, 0.35, 1.45], [0.55, 0.5, 1.3], [0.4, 0.35, 1.2]].forEach(function (g) { tryC.push({ eu: k.eu, ev: k.ev, gu: g[0], gv: g[1], ln: g[2] }); }); });
        tryC.some(function (k) {
          var du = -k.eu, ev = k.ev, uK = k.eu > 0 ? Lr - k.gu : k.gu, vK = ev * (Wd / 2 - k.gv), L1 = Math.min(k.ln, Lr - 2 * k.gu - 0.7), L2 = Math.min(k.ln - 0.1, Wd - 2 * k.gv - 0.6);
          if (L1 < 1.0 || L2 < 1.05) return false;
          var u1 = uK + du * L1 / 2, v1 = vK - ev * 0.375, u2 = uK + du * 0.3, v2 = vK - ev * (0.75 + (L2 - 0.75) / 2);
          function clearR(u, v, w, d) { for (var i = 0; i <= 3; i++) for (var j = 0; j <= 3; j++) { var q = at(o, u + (i / 3 - 0.5) * (d - 0.16), v + (j / 3 - 0.5) * (w - 0.16));
              if (solid(q[0], q[1], y, false) || doorZone(q[0], q[1], y) || (info.inGP && info.inGP(q[0], q[1], y))) return false; } return true; }   // (nor in any door's swing)
          if (!clearR(u1, v1, 0.75, L1) || !clearR(u2, v2, L2 - 0.75, 0.6) || !clearR(uK + du * 0.8, vK - ev * 1.2, 0.5, 0.5)) return false;
          var p1 = at(o, u1, v1), p2 = at(o, u2, v2);
          // (v269: the L-desk modelled - softened veneer tops, a drawer pedestal, modesty and end panels; a slim monitor, keyboard and
          //  mouse; the PC tower under the return; a high-backed office chair on its five-star base)
          function rbx(x, z, y0, y1, w, d, col, mat, r) { FB.add(MD.rbox(w, y1 - y0, d, r || 0.004, 1), M4.trs(x, y0, z, o.a, 1, 1, 1), col, mat); stats.items++; }
          rbx(p1[0], p1[1], y + 0.705, y + 0.74, 0.75, L1, TOP, MT.veneer, 0.008); rbx(p2[0], p2[1], y + 0.705, y + 0.74, L2 - 0.75, 0.6, TOP, MT.veneer, 0.008);
          topAdd(p1[0], p1[1], y + 0.74, o.a, 0.75, L1); topAdd(p2[0], p2[1], y + 0.74, o.a, L2 - 0.75, 0.6); footAdd([p1[0], p1[1], 0.375, L1 / 2, o.a, y, y + 0.74, 0], [p2[0], p2[1], (L2 - 0.75) / 2, 0.3, o.a, y, y + 0.74, 0]);
          var pe = at(o, uK + du * (L1 - 0.25), v1); rbx(pe[0], pe[1], y + 0.02, y + 0.7, 0.7, 0.42, PED, MT.paint, 0.006);                   // drawers at the far end
          [0.2, 0.42].forEach(function (hy) { var sq = at(o, uK + du * (L1 - 0.25), v1 - ev * 0.352); rbx(sq[0], sq[1], y + hy, y + hy + 0.004, 0.006, 0.4, hex('#55595e'), MT.paint, 0.001);
            var hq = at(o, uK + du * (L1 - 0.25), v1 - ev * 0.358); rbx(hq[0], hq[1], y + hy + 0.15, y + hy + 0.162, 0.012, 0.12, CHROME, MT.steel, 0.004); });
          var pe2 = at(o, u2, vK - ev * (L2 - 0.03)); rbx(pe2[0], pe2[1], y, y + 0.705, 0.03, 0.58, PED, MT.paint, 0.004);                    // the return's end panel
          var pe3 = at(o, uK + 0.0, v1); rbx(pe3[0], pe3[1], y, y + 0.705, 0.72, 0.03, PED, MT.paint, 0.004);                                 // the end panel in the corner
          var pe4 = at(o, uK + du * L1 / 2, vK + ev * 0.0); rbx(pe4[0], pe4[1], y + 0.3, y + 0.69, 0.02, L1 - 0.5, PED, MT.paint, 0.003);        // the modesty panel
          cols.add(p1[0], p1[1], 0.375, L1 / 2, o.a, y, y + 0.74, 7); cols.add(p2[0], p2[1], (L2 - 0.75) / 2, 0.3, o.a, y, y + 0.74, 7);
          var Fm = [-ev * o.s[0], -ev * o.s[1]], am = Math.atan2(-Fm[1], Fm[0]);   // (the screen faces the chair)
          var mo = at(o, uK + du * 0.75, vK - ev * 0.16); placeMonitor(mo[0], mo[1], y + 0.74, am);
          var kb = at(o, uK + du * 0.75, vK - ev * 0.5); placeKeyboard(kb[0], kb[1], y + 0.74, am);
          var tw = at(o, u2, vK - ev * (L2 - 0.35)); rbx(tw[0], tw[1], y + 0.01, y + 0.46, 0.2, 0.45, hex('#1d1f22'), MT.plastic, 0.01);
          var ch = at(o, uK + du * 0.8, vK - ev * 1.15); placeExec(ch[0], ch[1], y, Math.atan2(-(-Fm[1]), -Fm[0]));
          var dcq = at(o, uK + du * (L1 - 0.45), v1); putLoose(MD.deskClutter(Math.round(Math.abs(dcq[0] * 5)) % 9), dcq[0], dcq[1], y + 0.74, am, undefined, undefined, MD.deskClutter(Math.round(Math.abs(dcq[0] * 5)) % 9, true)); var wbq = at(o, uK + du * 1.35, vK - ev * 0.5); putM(MD.wasteBin(), wbq[0], wbq[1], y, 0);
          seat(o, uK + du * 1.25, vK - ev * 1.55, y, name, kind, Math.atan2(ev * o.s[0], ev * o.s[1]));   // (whoever's office it is stands beside the chair)
          return true; });
        alongWall(function (c, fa) { putM(MD.filing(4), c[0], c[1], y, fa); }, 0.47, 0.62, 1.36, 'sb', 0.6, 0.5);   // (v269: a filing cabinet and a bookcase on the free walls)
        alongWall(function (c, fa) { putM(MD.bookcase(0.9, 1.9, 0.34, Math.round(c[0] * 3)), c[0], c[1], y, fa); }, 0.9, 0.34, 1.9, 'sb', 0.6, 0.5);
      } else if (kind === 'medical') {
        // (v281) the sick bay: a treatment couch with its paper roll and pillow, a privacy screen, the green first-aid cabinet on the
        //  wall, a hand basin, a yellow clinical-waste bin, and the first aider's small desk and chair - no computers
        var VIN = hex('#3d8c8a'), CHR = hex('#c9ced3'), PAPER = hex('#f4f3ef'), WHT = hex('#eeeeea'), FAG = hex('#1e8a4c'), SCR = hex('#b9d6e6');
        alongWall(function (c, fa, F) { var Sd = [-F[1], F[0]];
          [[-0.85, -0.24], [-0.85, 0.24], [0.85, -0.24], [0.85, 0.24]].forEach(function (e) { bx(c[0] + Sd[0] * e[0] + F[0] * e[1], c[1] + Sd[1] * e[0] + F[1] * e[1], y, y + 0.52, fa, 0.05, 0.05, CHR, MT.metal); });
          bx(c[0], c[1], y + 0.5, y + 0.57, fa, 0.64, 1.88, CHR, MT.metal);
          bx(c[0] - Sd[0] * 0.18, c[1] - Sd[1] * 0.18, y + 0.57, y + 0.67, fa, 0.62, 1.5, VIN, MT.fabric);
          bx(c[0] + Sd[0] * 0.72, c[1] + Sd[1] * 0.72, y + 0.57, y + 0.76, fa, 0.62, 0.42, VIN, MT.fabric);   // (the raised head end)
          bx(c[0] - Sd[0] * 0.15, c[1] - Sd[1] * 0.15, y + 0.67, y + 0.675, fa, 0.5, 1.4, PAPER, MT.paint);   // (the couch roll)
          bx(c[0] + Sd[0] * 0.74, c[1] + Sd[1] * 0.74, y + 0.76, y + 0.83, fa, 0.42, 0.3, WHT, MT.fabric);   // (a pillow)
          // the privacy screen along its open side: three panels on chrome posts
          var sc = [c[0] + F[0] * 0.95, c[1] + F[1] * 0.95]; bx(sc[0], sc[1], y + 0.25, y + 1.75, fa, 0.02, 1.9, SCR, MT.fabric);
          [-0.95, -0.32, 0.32, 0.95].forEach(function (e) { bx(sc[0] + Sd[0] * e, sc[1] + Sd[1] * e, y, y + 1.8, fa, 0.04, 0.04, CHR, MT.metal); });
          cols.add(sc[0], sc[1], 0.05, 0.98, Math.atan2(-Sd[1], Sd[0]) + Math.PI / 2, y, y + 1.8, 7);
          seat(o, 0, 0, y, name, kind); }, 1.95, 0.7, 0.8, 'sb', 0.9, 0.4);
        alongWall(function (c, fa, F) { var Sd = [-F[1], F[0]];   // the first-aid cabinet: white, a green door with a white cross
          bx(c[0], c[1], y + 1.2, y + 1.85, fa, 0.24, 0.6, WHT, MT.paint); bx(c[0] + F[0] * 0.125, c[1] + F[1] * 0.125, y + 1.24, y + 1.81, fa, 0.012, 0.54, FAG, MT.paint);
          bx(c[0] + F[0] * 0.133, c[1] + F[1] * 0.133, y + 1.37, y + 1.68, fa, 0.008, 0.08, WHT, MT.paint); bx(c[0] + F[0] * 0.133, c[1] + F[1] * 0.133, y + 1.49, y + 1.56, fa, 0.008, 0.31, WHT, MT.paint); }, 0.6, 0.25, 1.9, 'sb', 0.6, 0.3);
        alongWall(function (c, fa, F) { putM(MD.basin(), c[0], c[1], y + 0.8, fa); bx(c[0] - F[0] * 0.05, c[1] - F[1] * 0.05, y, y + 0.8, fa, 0.45, 0.6, WHT, MT.paint);
          var Sd2 = [-F[1], F[0]]; bx(c[0] - F[0] * 0.17, c[1] - F[1] * 0.17, y + 1.15, y + 1.55, fa, 0.12, 0.3, WHT, MT.plastic);   // (a paper-towel dispenser over it)
          bx(c[0] - F[0] * 0.2 + Sd2[0] * 0.3, c[1] - F[1] * 0.2 + Sd2[1] * 0.3, y + 1.05, y + 1.3, fa, 0.08, 0.1, hex('#dfe7ec'), MT.plastic); }, 0.6, 0.5, 0.9, 'sb', 0.6, 0.4);   // (a hand basin, the soap beside)
        alongWall(function (c, fa, F) { var Sd = [-F[1], F[0]]; placeDesk(c[0], c[1], y, fa, 0.6, 1.0, 0.74);
          putLoose(MD.deskClutter(4), c[0] + Sd[0] * 0.2, c[1] + Sd[1] * 0.2, y + 0.74, fa, undefined, undefined, MD.deskClutter(4, true)); placeTask(c[0] + F[0] * 0.6, c[1] + F[1] * 0.6, y, fa + Math.PI);
          chairAt(c[0] + F[0] * 0.55 + Sd[0] * 0.75, c[1] + F[1] * 0.55 + Sd[1] * 0.75, y, fa + Math.PI / 2);   // (a chair for whoever is waiting)
          bx(c[0] - Sd[0] * 0.75, c[1] - Sd[1] * 0.75, y, y + 0.45, 0, 0.32, 0.32, hex('#f2c230'), MT.plastic); }, 1.0, 0.6, 0.74, 'sb', 0.6, 0.6);   // (and the yellow clinical-waste bin)
      } else if (kind === 'bedroom') {
        // (v287) a bedroom: a single bed with its headboard to a wall (mattress, duvet, pillow), a bedside table and lamp, a wardrobe,
        //  a desk and chair under the window side, a rug
        var BWD = hex('#6b4529'), BWL = hex('#8a6240'), DUV = [hex('#3a5a7a'), hex('#7a3a3a'), hex('#4c6b4a')][Math.abs(Math.round(x * 3 + z)) % 3], LIN = hex('#f1eee6');
        alongWall(function (c, fa, F) { var Sd = [-F[1], F[0]];
          bx(c[0] - F[0] * 0.98, c[1] - F[1] * 0.98, y, y + 1.05, fa, 0.06, 1.0, BWD, MT.wood);   // headboard
          bx(c[0] + F[0] * 0.98, c[1] + F[1] * 0.98, y, y + 0.55, fa, 0.05, 1.0, BWD, MT.wood);   // footboard
          bx(c[0], c[1], y + 0.18, y + 0.36, fa, 1.92, 0.96, BWL, MT.wood);   // the frame
          [[-0.9, -0.42], [-0.9, 0.42], [0.9, -0.42], [0.9, 0.42]].forEach(function (e) { bx(c[0] + F[0] * e[0] + Sd[0] * e[1], c[1] + F[1] * e[0] + Sd[1] * e[1], y, y + 0.2, fa, 0.06, 0.06, BWD, MT.wood); });
          bx(c[0], c[1], y + 0.36, y + 0.55, fa, 1.88, 0.9, LIN, MT.fabric);   // mattress
          bx(c[0] + F[0] * 0.22, c[1] + F[1] * 0.22, y + 0.55, y + 0.62, fa, 1.4, 0.94, DUV, MT.fabric);   // duvet
          bx(c[0] - F[0] * 0.72, c[1] - F[1] * 0.72, y + 0.55, y + 0.67, fa, 0.34, 0.62, LIN, MT.fabric); }, 1.02, 2.0, 0.7, 'sb', 0.5, 0.5);   // pillow
        alongWall(function (c, fa, F) { bx(c[0], c[1], y, y + 0.55, fa, 0.4, 0.42, BWL, MT.wood); bx(c[0] + F[0] * 0.205, c[1] + F[1] * 0.205, y + 0.3, y + 0.42, fa, 0.01, 0.34, BWD, MT.wood);
          FB.add(P.cyl(10, 1, 1, true), M4.trs(c[0], y + 0.56, c[1], 0, 0.07, 0.02, 0.07), hex('#3a3a3a'), MT.metal); FB.add(PRIMS.sides, M4.trs(c[0], y + 0.68, c[1], 0, 0.012, 0.22, 0.012), hex('#3a3a3a'), MT.metal);
          FB.add(P.cyl(12, 1, 1, true), M4.trs(c[0], y + 0.83, c[1], 0, 0.11, 0.16, 0.11), hex('#efe3c3'), MT.fabric); }, 0.45, 0.42, 0.9, 'sb', 0.4, 0.3);   // bedside table and lamp
        alongWall(function (c, fa, F) { var Sd = [-F[1], F[0]]; bx(c[0], c[1], y, y + 2.0, fa, 0.6, 1.0, BWL, MT.wood); bx(c[0], c[1], y + 2.0, y + 2.05, fa, 0.64, 1.04, BWD, MT.wood);
          bx(c[0] + F[0] * 0.302, c[1] + F[1] * 0.302, y + 0.1, y + 1.95, fa, 0.004, 0.01, BWD, MT.wood);   // (the doors' meeting line)
          [-0.06, 0.06].forEach(function (e) { bx(c[0] + F[0] * 0.31 + Sd[0] * e, c[1] + F[1] * 0.31 + Sd[1] * e, y + 1.0, y + 1.16, fa, 0.02, 0.02, hex('#b8954a'), MT.metal); }); }, 1.0, 0.6, 2.05, 'sb', 0.5, 0.6);   // wardrobe
        alongWall(function (c, fa, F) { var Sd = [-F[1], F[0]]; bx(c[0], c[1], y + 0.7, y + 0.74, fa, 0.55, 1.1, BWL, MT.wood);
          [[-0.22, -0.5], [-0.22, 0.5], [0.22, -0.5], [0.22, 0.5]].forEach(function (e) { bx(c[0] + F[0] * e[0] + Sd[0] * e[1], c[1] + F[1] * e[0] + Sd[1] * e[1], y, y + 0.7, fa, 0.04, 0.04, BWD, MT.wood); });
          putLoose(MD.deskClutter(2), c[0], c[1], y + 0.74, fa, undefined, undefined, MD.deskClutter(2, true)); chairAt(c[0] + F[0] * 0.55, c[1] + F[1] * 0.55, y, fa + Math.PI); }, 1.1, 0.55, 0.74, 'sb', 0.5, 0.7);   // desk and chair
        bx(o.x + o.f[0] * Lr * 0.55, o.z + o.f[1] * Lr * 0.55, y + 0.001, y + 0.008, o.a, Math.min(2.2, Lr * 0.4), Math.min(1.5, Wd * 0.4), hex('#7d3b35'), MT.fabric);   // (a rug)
      } else if (kind === 'office' || kind === 'reception') {
        // (v269) an office as one is: the desks round its walls, each with its monitor, keyboard and task chair; filing cabinets, a
        //  bookcase and the printer on the free walls - the middle left clear. A resource room: shelving and bookcases round the
        //  walls, a table and chairs in the middle
        if (kind === 'reception') {
          // (v269) the General Office: four people work here - four executive desks, each facing into the room with its sitter's back
          //  to the wall: a walnut top on panel ends with a modesty panel and a drawer pedestal, a slim monitor, keyboard and phone, the
          //  day's paperwork, a high-backed chair behind it and a bin beside; filing cabinets, the copier and a bookcase on the free walls
          for (var kx = 0; kx < 4; kx++) alongWall(function (c, fa, F, uu, vv) { var dc = [c[0] + F[0] * 0.45, c[1] + F[1] * 0.45], Sd = [-F[1], F[0]], fwd = Math.atan2(-F[1], F[0]), back = fwd + Math.PI;
              putM(MD.execDesk(1.8, 0.9), dc[0], dc[1], y, fwd); topAdd(dc[0], dc[1], y + 0.74, fwd, 0.9, 1.8);
              placeMonitor(dc[0] + F[0] * 0.12 - Sd[0] * 0.15, dc[1] + F[1] * 0.12 - Sd[1] * 0.15, y + 0.74, back); placeKeyboard(dc[0] - F[0] * 0.2 - Sd[0] * 0.15, dc[1] - F[1] * 0.2 - Sd[1] * 0.15, y + 0.74, back);
              putLoose(MD.deskPhone(), dc[0] - F[0] * 0.05 + Sd[0] * 0.42, dc[1] - F[1] * 0.05 + Sd[1] * 0.42, y + 0.74, back);
              putLoose(MD.deskClutter((kx * 3 + 1) % 9), dc[0] + F[0] * 0.05 - Sd[0] * 0.62, dc[1] + F[1] * 0.05 - Sd[1] * 0.62, y + 0.74, back, undefined, undefined, MD.deskClutter((kx * 3 + 1) % 9, true));
              placeExec(c[0] - F[0] * 0.4, c[1] - F[1] * 0.4, y, fwd); putM(MD.wasteBin(), c[0] - F[0] * 0.35 + Sd[0] * 1.05, c[1] - F[1] * 0.35 + Sd[1] * 1.05, y, 0);
              cols.add(dc[0], dc[1], 0.9, 0.45, Math.atan2(-Sd[1], Sd[0]), y, y + 0.76, 7); }, 2.0, 1.85, 0.76, 'sb', 0.6, 0.6);
          alongWall(function (c, fa) { putM(MD.filing(4), c[0], c[1], y, fa); }, 0.47, 0.62, 1.36, 'sb', 0.6, 0.6);
          alongWall(function (c, fa) { putM(MD.filing(4), c[0], c[1], y, fa); }, 0.47, 0.62, 1.36, 'sb', 0.6, 0.6);
          alongWall(function (c, fa) { putM(MD.copier(), c[0], c[1], y, fa); }, 0.62, 0.68, 1.15, 'sb', 0.6, 0.6);
          alongWall(function (c, fa) { putM(MD.bookcase(0.9, 1.9, 0.34, 21), c[0], c[1], y, fa); }, 0.9, 0.34, 1.9, 'sb', 0.6, 0.5);
        } else if (/resource|resour/i.test(rmName + ' ' + name) && !/learning support (office|class)/i.test(rmName)) {
          var nSh = 0; for (var k5 = 0; k5 < 6; k5++) if (alongWall(function (c, fa) { putM(k5 % 2 ? MD.shelving(1.0, 1.95, 0.42, 5, k5 + Math.round(c[0])) : MD.bookcase(0.9, 1.95, 0.34, k5 + Math.round(c[1])), c[0], c[1], y, fa); }, 1.0, 0.42, 1.95, 'bs')) nSh++;
          if (Lr * Wd > 9 && fits(Lr / 2, 0, 1.6, 0.8 + 1.1, 0.05)) { table(o, Lr / 2, 0, 1.6, 0.8, y, 0.72); [-0.4, 0.4].forEach(function (vv) { chair(o, Lr / 2 + 0.62, vv, y, 1, ci++); chair(o, Lr / 2 - 0.62, vv, y, -1, ci++); }); }
          seat(o, Lr / 2 - 1.0, 0.6, y, name, kind);
        } else {
          var nW = Math.max(1, Math.min(6, Math.round(Lr * Wd / 10))), nWS = 0;
          for (var k6 = 0; k6 < nW; k6++) { var got = alongWall(function (c, fa, F, uu, vv) { workstation(c, F); if (nWS === 0) seat(o, uu + F[0] * 0 , vv, y, name, kind); }, 1.4, 0.7, 0.74, 'bs', 0.9, 0.85); if (!got) break; nWS++; }
          alongWall(function (c, fa) { putM(MD.filing(4), c[0], c[1], y, fa); }, 0.47, 0.62, 1.36, 'sb');
          if (Lr * Wd > 16) alongWall(function (c, fa) { putM(MD.filing(3), c[0], c[1], y, fa); }, 0.47, 0.62, 1.03, 'sb');
          if (Lr * Wd > 12) alongWall(function (c, fa) { putM(MD.bookcase(0.9, 1.9, 0.34, Math.round(c[0] * 3)), c[0], c[1], y, fa); }, 0.9, 0.34, 1.9, 'sb');
          if (kind === 'reception' || /reprograph/i.test(rmName + name)) alongWall(function (c, fa) { putM(MD.copier(), c[0], c[1], y, fa); }, 0.62, 0.68, 1.15, 'sb');
        }
      } else if (kind === 'staff') {
        for (var u2 = 1.6; u2 < Lr - 1.0; u2 += 3.4) for (var v2 = -Wd / 2 + 2.0; v2 < Wd / 2 - 1.5; v2 += 4.0) {
          if (!fits(u2, v2, 2.2, 2.4, 0.05)) continue;
          sofa(o, u2 - 0.85, v2, 2.0, y, -1, SOFA[(ci++) % 3]); sofa(o, u2 + 0.85, v2, 2.0, y, 1, SOFA[(ci++) % 3]);
          table(o, u2, v2, 1.0, 0.55, y, 0.42, WOOD2); }
      } else if (kind === 'chill') {
        // the chill-out room: bright rugs, beanbags in a loose ring, a low round table, cushions, a couple of plants, fairy lights
        var BB = ['#ff6b6b', '#feca57', '#48dbfb', '#1dd1a1', '#ff9ff3', '#5f27cd', '#ff9f43'].map(hex);
        var rc = at(o, Lr / 2, 0); FB.add(P.cyl(24, 1, 1, true), M4.trs(rc[0], y + 0.012, rc[1], 0, Math.min(Lr, Wd) - 1.0, 0.012, Math.min(Lr, Wd) - 1.0), hex('#ffd6a5'), MT.carpet);
        FB.add(P.cyl(24, 1, 1, true), M4.trs(rc[0], y + 0.018, rc[1], 0, Math.min(Lr, Wd) - 2.0, 0.012, Math.min(Lr, Wd) - 2.0), hex('#a0c4ff'), MT.carpet);
        FB.add(P.cyl(14, 1, 1, true), M4.trs(rc[0], y + 0.18, rc[1], 0, 0.9, 0.36, 0.9), hex('#e9e4d6'), MT.veneer); cols.add(rc[0], rc[1], 0.35, 0.35, 0, y, y + 0.36, 7);
        var nB = Math.max(4, Math.min(9, Math.floor((Lr + Wd) * 0.6))), rr = Math.min(Lr, Wd) / 2 - 0.9;
        for (var bi = 0; bi < nB; bi++) { var ta = bi * Math.PI * 2 / nB + 0.3, bu = Lr / 2 + Math.cos(ta) * rr * (Lr / Math.min(Lr, Wd)) * 0.8, bvv = Math.sin(ta) * rr; if (!fits(bu, bvv, 0.8, 0.8, 0.0)) continue;
          var bc = at(o, bu, bvv); FB.add(P.sphere(10), M4.trs(bc[0], y + 0.28, bc[1], ta, 0.85, 0.55, 0.8), BB[bi % BB.length], MT.paint); FB.add(P.cyl(12, 1, 1, true), M4.trs(bc[0], y + 0.12, bc[1], 0, 0.82, 0.24, 0.82), BB[bi % BB.length], MT.paint); cols.add(bc[0], bc[1], 0.3, 0.3, 0, y, y + 0.5, 7); stats.items++; }
        [[0.5, -Wd / 2 + 0.5], [Lr - 0.5, Wd / 2 - 0.5]].forEach(function (q) { if (!fits(q[0], q[1], 0.5, 0.5, 0.0)) return; var pc = at(o, q[0], q[1]); FB.add(P.cyl(10, 1, 1, true), M4.trs(pc[0], y + 0.2, pc[1], 0, 0.4, 0.4, 0.4), hex('#c97b4a'), MT.paint); FB.add(P.cyl(10, 1, 1, true), M4.trs(pc[0], y + 0.75, pc[1], 0, 0.7, 0.8, 0.7), hex('#3c9a4e'), MT.leaf || MT.paint); });
      } else if (kind === 'board') {
        // a boardroom (Portora House): one long polished table down the room, chairs all round it
        var tl = Math.max(2.4, Math.min(Lr - 2.6, 7.2)), tw = Math.min(1.4, Wd - 2.6), FA = Math.atan2(o.f[1], -o.f[0]);
        if (tw > 0.8 && fits(Lr / 2, 0, tw + 1.2, tl, 0.02)) { table(o, Lr / 2, 0, tw, tl, y, 0.74, hex('#5a3b26'));
          var o2 = { x: o.x, z: o.z, f: o.s, s: [-o.f[0], -o.f[1]], a: FA };
          for (var bu = Lr / 2 - tl / 2 + 0.45; bu <= Lr / 2 + tl / 2 - 0.4; bu += 0.75) [-1, 1].forEach(function (e) { chair(o2, e * (tw / 2 + 0.38), -bu, y, e, ci++); });
          chair(o, Lr / 2 - tl / 2 - 0.4, 0, y, -1, ci++); chair(o, Lr / 2 + tl / 2 + 0.4, 0, y, 1, ci++); }
      } else if (kind === 'library') {
        // a library (Portora House): bookcases along both long walls, reading tables with chairs down the middle
        var BOOKS = ['#7b2d26', '#2d4a7b', '#3c6b3a', '#b0892f', '#5b3c6e'].map(hex), SHELF = hex('#8a6a48');
        [-1, 1].forEach(function (e) { var vv = e * (Wd / 2 - 0.22);
          for (var u3 = 0.9; u3 < Lr - 0.9; u3 += 1.05) { if (!fits(u3, vv, 0.36, 0.95, 0.0)) continue; var lc = at(o, u3, vv);
            putM(MD.bookcase(0.95, 2.0, 0.36, Math.round(u3 * 7 + e * 3)), lc[0], lc[1], y, Math.atan2(e * o.s[1], -e * o.s[0]), { body: '#8a6a48' }); cols.add(lc[0], lc[1], 0.18, 0.47, o.a, y, y + 2.0, 7); } });
        rows(1.6, 0.9, 1.6, 2.6, 2.0, Lr - 1.2, function (u, v) { table(o, u, v, 1.6, 0.9, y, 0.72, WOOD2); [-0.4, 0.4].forEach(function (dv) { chair(o, u - 0.65, v + dv, y, -1, ci++); chair(o, u + 0.65, v + dv, y, 1, ci++); }); });
      } else if (kind === 'dining') {
        // the Dining Room as the Level 00 sheet furnishes it (world = the north wing's frame): three long tables along the north
        //  wall, round tables for eight, square tables for eight in two rows, an L-shaped bar with stools - and the servery: the
        //  kitchen's serving counter along the west wall (heated wells under a gantry, menu boards over it), a queue lane in front of
        //  it between barriers, the tills at its south end; the café counter in the north-east corner with its own till
        var TT = hex('#d9c7a6'), CH = [hex('#2f6fb3'), hex('#e07b28'), hex('#3c9a4e'), hex('#c8323a')];
        function chairW(x, z, a, k) { var b = [x - Math.sin(a) * 0.2, z - Math.cos(a) * 0.2];   // (a: the way the chair faces)
          (BC.SEATS = BC.SEATS || []).push([x, z, y, a]);   // (v233: where a pupil can sit at lunch - js/life.js)
          placeChair(x, z, y, a - Math.PI / 2, CH[k % 4]); }   // (v268: the moulded chair)
        function rectT(x, z, w, d, nPer) { placeDesk(x, z, y, 0, w, d, 0.74, TT);
          cols.add(x, z, w / 2 - 0.05, d / 2 - 0.05, 0, y, y + 0.74, 7); stats.items++; }
        function roundT(x, z, r, n) { FB.add(P.cyl(28, 1, 1, true), M4.trs(x, y + 0.72, z, 0, r * 2, 0.035, r * 2), TT, MT.veneer); FB.add(P.cyl(28, 1, 1, false), M4.trs(x, y + 0.7, z, 0, r * 2 - 0.004, 0.01, r * 2 - 0.004), hex('#a89a80'), MT.paint);   // (v268: a round top with its edge band)
          FB.add(P.cyl(10, 1, 1, false), M4.trs(x, y + 0.36, z, 0, 0.08, 0.7, 0.08), FRAMEC, MT.metal); FB.add(P.cyl(20, 0.85, 1, true), M4.trs(x, y + 0.015, z, 0, 0.56, 0.03, 0.56), FRAMEC, MT.metal);   // (its column and round foot)
          cols.add(x, z, r * 0.7, r * 0.7, 0, y, y + 0.74, 7); for (var k = 0; k < n; k++) { var aa = k * Math.PI * 2 / n; chairW(x + Math.sin(aa) * (r + 0.32), z + Math.cos(aa) * (r + 0.32), aa + Math.PI, k); } }
        [-58.375, -55.675, -52.925].forEach(function (x, i) { rectT(x, -91.8, 2.0, 0.65); for (var k = 0; k < 3; k++) { chairW(x - 0.6 + k * 0.6, -92.35, 0, i + k); chairW(x - 0.6 + k * 0.6, -91.25, Math.PI, i + k + 1); } });
        // (v233: thinned out so there's room to walk - the drawing's sixty-odd places were a wall of chairs: two round tables by the
        //  bar, one row of four square tables, one row of four round ones, wide aisles between them all)
        [[-58.2, -89.4], [-55.9, -87.1]].forEach(function (q) { roundT(q[0], q[1], 0.52, 6); });
        [-57.2, -53.6, -50.0, -46.4].forEach(function (x, i) { var z = -84.0; rectT(x, z, 1.15, 1.15);
          [-0.27, 0.27].forEach(function (e, k) { chairW(x + e, z - 0.82, 0, i + k); chairW(x + e, z + 0.82, Math.PI, i + k + 1); }); });
        [-57.5, -53.5, -49.5, -45.5].forEach(function (x) { roundT(x, -79.6, 0.52, 6); });
        // the bar: an L of high tables with stools along both sides
        var BAR = hex('#efece6');
        FB.add(PRIMS.topSides, M4.trs(-53.56, y + 1.03, -88.44, 0, 0.62, 0.05, 3.37), BAR, MT.veneer); FB.add(PRIMS.topSides, M4.trs(-53.56, y + 0.5, -88.44, 0, 0.3, 1.0, 3.2), LEG, MT.metal); cols.add(-53.56, -88.44, 0.31, 1.68, 0, y, y + 1.05, 7);
        FB.add(PRIMS.topSides, M4.trs(-49.75, y + 1.03, -87.06, 0, 7.0, 0.05, 0.62), BAR, MT.veneer); FB.add(PRIMS.topSides, M4.trs(-49.75, y + 0.5, -87.06, 0, 6.8, 1.0, 0.3), LEG, MT.metal); cols.add(-49.75, -87.06, 3.5, 0.31, 0, y, y + 1.05, 7);
        function stool(x, z) { placeStool(x, z, y, 0.75, hex('#2b2d31')); }
        for (var sx = -52.6; sx < -46.4; sx += 0.62) { stool(sx, -86.35); }
        for (var sz = -89.8; sz < -87.6; sz += 0.62) stool(-54.2, sz);
        // the kitchen's serving counter along the west wall (the counter itself: world.js, from the drawings) - heated wells, a gantry
        //  with lights and a shelf over it, trays at its north end, menu boards on the wall above the shutter
        var ST = hex('#b7bcc1'), DK = hex('#2a2d31'), FOOD = ['#d9a441', '#9c3d22', '#e8d8a0', '#5a8f3a', '#c0612b', '#f0e6c8'].map(hex);
        // (v249) the hot food in its wells, each a dish you can tell from across the hall: chips, sausages, beans, peas, mash, pasta bake,
        //  pizza slices, curry and rice - a serving spoon in each
        var SPH = P.sphere(8), rng2 = (function (sd) { return function () { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; }; })(97);
        function well(cx, cz, kind2) { var yb = y + 0.935;
          FB.add(PRIMS.topSides, M4.trs(cx, y + 0.925, cz, 0, 0.42, 0.012, 0.56), DK, MT.metal); FB.add(PRIMS.topSides, M4.trs(cx, y + 0.9, cz, 0, 0.38, 0.05, 0.52), ST, MT.metal);
          function lump(dx, dz, sx, sy, sz, col, rot) { FB.add(SPH, M4.trs(cx + dx, yb + sy * 0.3, cz + dz, rot || 0, sx, sy, sz), hex(col), MT.paint); }
          function bit(dx, dz, sx, sy, sz, col, rot) { FB.add(PRIMS.topSides, M4.trs(cx + dx, yb + sy / 2, cz + dz, rot || 0, sx, sy, sz), hex(col), MT.paint); }
          var k, r1 = function (m) { return (rng2() - 0.5) * m; };
          if (kind2 === 'chips') { bit(0, 0, 0.34, 0.02, 0.48, '#d9a441'); for (k = 0; k < 26; k++) bit(r1(0.3), r1(0.44), 0.018, 0.018, 0.09, ['#e8c45a', '#d9a441', '#f0d27a'][k % 3], rng2() * 3); }
          else if (kind2 === 'sausage') { bit(0, 0, 0.34, 0.012, 0.48, '#7a3d1e'); for (k = 0; k < 6; k++) FB.add(P.cyl(8, 1, 1, true), M4.trs(cx - 0.12 + (k % 3) * 0.12, yb + 0.03, cz - 0.12 + Math.floor(k / 3) * 0.22, r1(0.3), 0.045, 0.16, 0.045, Math.PI / 2, 0), hex('#8a4a2a'), MT.paint); }
          else if (kind2 === 'beans') { bit(0, 0, 0.34, 0.03, 0.48, '#c0452a'); for (k = 0; k < 16; k++) lump(r1(0.28), r1(0.42), 0.04, 0.025, 0.03, '#d4562f'); }
          else if (kind2 === 'peas') { bit(0, 0, 0.34, 0.025, 0.48, '#4f8a32'); for (k = 0; k < 22; k++) lump(r1(0.3), r1(0.44), 0.03, 0.03, 0.03, '#5a9a3a'); }
          else if (kind2 === 'mash') { bit(0, 0, 0.34, 0.025, 0.48, '#efe2b8'); for (k = 0; k < 5; k++) lump(r1(0.18), r1(0.32), 0.14, 0.07, 0.12, '#f3e7c4'); }
          else if (kind2 === 'pasta') { bit(0, 0, 0.34, 0.045, 0.48, '#d98a3a'); for (k = 0; k < 14; k++) lump(r1(0.28), r1(0.42), 0.05, 0.02, 0.04, ['#e9b54a', '#a8452a'][k % 2]); }
          else if (kind2 === 'pizza') { for (k = 0; k < 6; k++) { var px = cx - 0.09 + (k % 2) * 0.18, pz = cz - 0.17 + Math.floor(k / 2) * 0.17; FB.add(PRIMS.topSides, M4.trs(px, yb + 0.01, pz, 0.1 * (k - 2), 0.16, 0.02, 0.15), hex('#e0b25a'), MT.paint); FB.add(PRIMS.topSides, M4.trs(px, yb + 0.022, pz, 0.1 * (k - 2), 0.13, 0.008, 0.12), hex('#c8452c'), MT.paint); FB.add(PRIMS.topSides, M4.trs(px, yb + 0.028, pz, 0.1 * (k - 2), 0.11, 0.006, 0.1), hex('#f0d48a'), MT.paint);
              for (var pp = 0; pp < 3; pp++) FB.add(P.cyl(8, 1, 1, true), M4.trs(px + r1(0.08), yb + 0.034, pz + r1(0.07), 0, 0.03, 0.006, 0.03), hex('#9c2f22'), MT.paint); } }
          else if (kind2 === 'curry') { bit(0, -0.12, 0.34, 0.03, 0.22, '#9c5a22'); for (k = 0; k < 8; k++) lump(r1(0.26), -0.12 + r1(0.18), 0.05, 0.03, 0.04, ['#c0612b', '#e8d27a'][k % 2]); bit(0, 0.13, 0.34, 0.05, 0.22, '#f3eee0'); for (k = 0; k < 6; k++) lump(r1(0.26), 0.13 + r1(0.16), 0.07, 0.04, 0.06, '#f6f2e6'); }
          FB.add(P.cyl(8, 1, 1, true), M4.trs(cx + 0.12, yb + 0.12, cz + 0.2, 0, 0.012, 0.28, 0.012, 0.9, 0), ST, MT.chrome); FB.add(SPH, M4.trs(cx + 0.06, yb + 0.03, cz + 0.13, 0, 0.07, 0.025, 0.08), ST, MT.chrome);   // (a serving spoon)
          stats.items++; }
        ['chips', 'sausage', 'beans', 'peas', 'mash', 'pasta', 'pizza', 'curry', 'chips'].forEach(function (k3, wi) { var wz = -91.0 + wi * 0.66; if (wz < -85.4) well(-62.0, wz, k3); });
        // (plated puddings and fruit at the counter's end: bowls of fruit, cups of yoghurt, slices of cake on plates)
        [[-61.9, -91.95, 'fruit'], [-61.9, -85.75, 'cake']].forEach(function (q2) { var cxp = q2[0], czp = q2[1];
          if (q2[2] === 'fruit') { FB.add(P.cyl(14, 1.0, 0.6, true), M4.trs(cxp, y + 0.97, czp, 0, 0.3, 0.08, 0.3), hex('#e9e6df'), MT.paint); ['#e74c3c', '#f1c40f', '#27ae60', '#f39c12', '#e74c3c', '#27ae60'].forEach(function (fc, fi) { var fa = fi * 1.05; FB.add(SPH, M4.trs(cxp + Math.sin(fa) * 0.07, y + 1.03 + (fi % 2) * 0.02, czp + Math.cos(fa) * 0.07, 0, fc === '#f1c40f' ? 0.16 : 0.07, 0.06, fc === '#f1c40f' ? 0.05 : 0.07, 0, 0), hex(fc), MT.paint); }); }
          else for (var ck = 0; ck < 3; ck++) { FB.add(P.cyl(14, 1, 1, true), M4.trs(cxp, y + 0.94, czp - 0.12 + ck * 0.12, 0, 0.12, 0.01, 0.12), hex('#f4f4f2'), MT.paint); FB.add(PRIMS.topSides, M4.trs(cxp, y + 0.965, czp - 0.12 + ck * 0.12, ck, 0.07, 0.04, 0.05), hex(['#7a4b2a', '#f0d48a', '#c46b8a'][ck]), MT.paint); } });
        [-91.4, -88.3, -85.2].forEach(function (pz) { FB.add(PRIMS.topSides, M4.trs(-61.82, y + 1.2, pz, 0, 0.05, 0.6, 0.05), ST, MT.metal); });
        FB.add(PRIMS.topSides, M4.trs(-61.95, y + 1.5, -88.3, 0, 0.5, 0.04, 6.3), ST, MT.metal); FB.add(PRIMS.topSides, M4.trs(-61.95, y + 1.47, -88.3, 0, 0.2, 0.02, 6.1), hex('#fff3c4', 0.9), MT.paint);
        FB.add(PRIMS.topSides, M4.trs(-61.75, y + 1.18, -88.3, 0, 0.02, 0.36, 6.3), hex('#d8e8ee'), MT.metal);   // (the sneeze screen)
        for (var tr = 0; tr < 6; tr++) FB.add(PRIMS.topSides, M4.trs(-61.95, y + 0.94 + tr * 0.02, -91.7, 0, 0.35, 0.015, 0.45), hex(['#7a4b45', '#2f6fb3'][tr % 2]), MT.paint);
        if (BC.blockText) { var MB = hex('#1b1d21'), MW = hex('#ffffff', 0.6), MY = hex('#ffd23f', 0.6);
          [['HOT FOOD', -90.6], ['MAIN MEALS', -88.3], ['DESSERTS', -86.0]].forEach(function (m) { FB.add(PRIMS.topSides, M4.trs(-62.12, y + 2.85, m[1], 0, 0.04, 0.9, 2.1), MB, MT.paint);
            BC.blockText(FB, m[0], [-62.09, m[1]], 0, -1, 1, 0, y + 3.05, 0.045, MY, MT); BC.blockText(FB, m[0] === 'DESSERTS' ? 'FRUIT  YOGURT' : 'TODAY', [-62.09, m[1]], 0, -1, 1, 0, y + 2.6, 0.028, MW, MT); }); }
        // the queue: in at the north end, along the counter between it and a line of posts and belts 1.1 m out, the tills at the
        //  south end - then out into the room
        var POST = hex('#8f969c'), BELT = hex('#b4232a');
        for (var qz = -92.2; qz <= -84.6; qz += 1.0) { FB.add(P.cyl(8, 1, 1, false), M4.trs(-60.55, y + 0.5, qz, 0, 0.06, 1.0, 0.06), POST, MT.metal); FB.add(P.cyl(10, 1, 1, true), M4.trs(-60.55, y + 0.01, qz, 0, 0.32, 0.02, 0.32), POST, MT.metal);
          if (qz + 1.0 <= -84.55) { FB.add(PRIMS.topSides, M4.trs(-60.55, y + 0.9, qz + 0.5, 0, 0.012, 0.06, 0.94), BELT, MT.paint); } }
        cols.add(-60.55, -88.4, 0.05, 3.85, 0, y, y + 0.95, 7);
        // the tills: two stations on the counter's south end facing the lane, a PAY HERE sign hung over them
        [-85.15, -84.55].forEach(function (tz, i) { FB.add(PRIMS.topSides, M4.trs(-61.9, y + 1.12, tz, 0, 0.04, 0.26, 0.36), BLACK, MT.glass); FB.add(PRIMS.topSides, M4.trs(-61.92, y + 1.12, tz, 0, 0.02, 0.22, 0.32), hex('#3a7bd5', 0.7), MT.paint);
          FB.add(PRIMS.topSides, M4.trs(-61.86, y + 0.96, tz - 0.25, 0, 0.12, 0.06, 0.08), DK, MT.paint); });
        FB.add(PRIMS.topSides, M4.trs(-61.0, y + 2.35, -85.2, 0, 1.3, 0.32, 0.04), hex('#1f6f3a'), MT.paint);
        if (BC.blockText) { BC.blockText(FB, 'PAY HERE', [-61.0, -85.23], -1, 0, 0, -1, y + 2.27, 0.03, hex('#ffffff', 0.6), MT); BC.blockText(FB, 'PAY HERE', [-61.0, -85.17], 1, 0, 0, 1, y + 2.27, 0.03, hex('#ffffff', 0.6), MT); }
        // (v238: hung on wires right up to the ceiling - the dining room's is 6 m up - with a plate where each meets it)
        function ceilOver(x, z, def) { var best = 1e9; cols.near(x, z).forEach(function (k) { if (k.dead || (k.kind !== 3 && k.kind !== 4) || k.y0 < y + 2.6 || k.y0 > y + 9) return; var l = cols.local(k, x, z); if (Math.abs(l[0]) <= k.hw + 0.02 && Math.abs(l[1]) <= k.hd + 0.02 && k.y0 < best) best = k.y0; }); return best < 1e8 ? best : def; }
        function wires(x0, z0, x1, z1, top) { [[x0, z0], [x1, z1]].forEach(function (q) { var cl = ceilOver(q[0], q[1], y + 4.15);
          FB.add(PRIMS.topSides, M4.trs(q[0], (top + cl) / 2, q[1], 0, 0.008, cl - top, 0.008), LEG, MT.metal); FB.add(PRIMS.topSides, M4.trs(q[0], cl - 0.008, q[1], 0, 0.07, 0.016, 0.07), LEG, MT.metal); }); }
        wires(-61.55, -85.2, -60.45, -85.2, y + 2.51);
        // the café counter in the north-east corner, as drawn: a U open to the north wall, its till on the south side
        var CF = hex('#e9e6df'), CT = hex('#5b4a3a');
        [[-50.15, -91.6, 0.35, 2.4], [-48.0, -90.2, 4.6, 0.4], [-45.65, -91.5, 0.4, 2.3]].forEach(function (b) { FB.add(PRIMS.topSides, M4.trs(b[0], y + 0.5, b[1], 0, b[2], 1.0, b[3]), CF, MT.paint);
          FB.add(PRIMS.topSides, M4.trs(b[0], y + 1.02, b[1], 0, b[2] + 0.06, 0.04, b[3] + 0.06), CT, MT.veneer); cols.add(b[0], b[1], b[2] / 2, b[3] / 2, 0, y, y + 1.05, 7); });
        FB.add(PRIMS.topSides, M4.trs(-49.0, y + 1.2, -90.25, 0, 0.36, 0.26, 0.04), BLACK, MT.glass); FB.add(PRIMS.topSides, M4.trs(-49.0, y + 1.2, -90.22, 0, 0.32, 0.22, 0.02), hex('#3a7bd5', 0.7), MT.paint);
        FB.add(PRIMS.topSides, M4.trs(-47.2, y + 1.25, -90.6, 0, 0.5, 0.42, 0.45), hex('#2b2d31'), MT.metal);   // (the coffee machine)
        FB.add(PRIMS.topSides, M4.trs(-49.0, y + 2.45, -90.2, 0, 1.4, 0.32, 0.04), hex('#5b4a3a'), MT.paint); wires(-49.6, -90.2, -48.4, -90.2, y + 2.61); if (BC.blockText) BC.blockText(FB, 'CAFE', [-49.0, -90.17], 1, 0, 0, 1, y + 2.37, 0.04, hex('#ffd23f', 0.6), MT);
      } else if (kind === 'wc' || kind === 'accwc') {
        // WCs: a row of cubicles (laminate partitions, a pan each on a boxed-in cistern) along the long wall away from the door, the
        //  basins on a vanity with a mirror along the wall by the door; an accessible WC: one pan, a basin, grab rails
        var PART = hex('#5f7f8f'), PAN = hex('#f6f6f3'), VAN = hex('#ecebe6'), TAP = hex('#c9ccd0'), MIR = hex('#c3ccd2');
        // (v222: the toilets' ways in have no doors - the sheets draw open entrances from their lobbies - and the cubicles are set out
        //  from those as from a door: never across the way in)
        var WCO = [[13.45, -105.92, 4.15], [13.45, -100.62, 4.15], [20.87, -57.87, 0], [-46.0, -74.9, 0], [-46.0, -69.4, 0], [12.25, -116.9, 0]].map(function (q) { return { x: q[0], z: q[1], y: q[2] }; });
        var DL = ((info.doors && info.doors.list) || []).concat(WCO), dn = null, dbest = 1e9;
        DL.forEach(function (d) { if (Math.abs(d.y - y) > 0.5) return; var e = Math.hypot(d.x - cx, d.z - cz); if (e < Math.max(Lr, Wd) / 2 + 1.0 && e < dbest) { dbest = e; dn = d; } });
        var du = dn ? (dn.x - o.x) * o.f[0] + (dn.z - o.z) * o.f[1] : -1, dv = dn ? (dn.x - o.x) * o.s[0] + (dn.z - o.z) * o.s[1] : 0;
        var c = Math.abs(dv) > Wd / 2 - 0.6 ? -Math.sign(dv) : 1, doorFront = du < Lr / 2, uA = doorFront ? 1.25 : 0.3, uB = Lr - (doorFront ? 0.3 : 1.25);
        function clearAt(u, v) { var q = at(o, u, v); return !solid(q[0], q[1], y, true); }
        if (kind === 'wc' && Wd >= 2.9) {
          var nC = 0, u0 = null, u1 = null;
          for (var uc = uA + 0.475; uc + 0.475 <= uB + 0.01; uc += 0.95) {
            var vc = c * (Wd / 2 - 0.75);
            if (![-0.4, 0, 0.4].every(function (e) { return clearAt(uc + e, c * (Wd / 2 - 0.4)) && clearAt(uc + e, c * (Wd / 2 - 1.45)); })) continue;
            [-0.475, 0.475].forEach(function (e) { var q = at(o, uc + e, vc); bx(q[0], q[1], y + 0.15, y + 2.0, o.a, 1.5, 0.025, PART, MT.paint); cols.add(q[0], q[1], 0.75, 0.03, o.a, y, y + 2.0, 7); });
            [-0.4, 0.4].forEach(function (e) { var q = at(o, uc + e, c * (Wd / 2 - 1.5)); bx(q[0], q[1], y + 0.15, y + 2.0, o.a, 0.025, 0.15, PART, MT.paint); cols.add(q[0], q[1], 0.03, 0.075, o.a, y, y + 2.0, 7); });
            var dq = at(o, uc + 0.04, c * (Wd / 2 - 1.5) + c * 0.18); bx(dq[0], dq[1], y + 0.15, y + 2.0, o.a + c * 0.45, 0.025, 0.62, hex('#4c6b7a'), MT.paint);   // the door, ajar
            var pq = at(o, uc, c * (Wd / 2 - 0.5)), pm = at(o, uc, c * (Wd / 2 - 0.43)); putM(MD.wcPan(), pm[0], pm[1], y, Math.atan2(c * o.s[1], -c * o.s[0]));   // (v269: a modelled pan and seat)
            cols.add(pq[0], pq[1], 0.3, 0.19, o.a, y, y + 0.43, 7);
            u0 = u0 === null ? uc - 0.475 : Math.min(u0, uc - 0.475); u1 = u1 === null ? uc + 0.475 : Math.max(u1, uc + 0.475); nC++;
          }
          if (nC) { var dq2 = at(o, (u0 + u1) / 2, c * (Wd / 2 - 0.1)); bx(dq2[0], dq2[1], y, y + 1.05, o.a, 0.2, u1 - u0, VAN, MT.paint); }
          // the basins: along the other long wall, clear of the door end
          var vb = -c * (Wd / 2 - 0.28), nB = 0, b0 = null, b1 = null;
          for (var ub = uA + 0.4; ub + 0.4 <= uB + 0.01 && nB < 8; ub += 0.8) {
            if (!clearAt(ub, -c * (Wd / 2 - 0.65)) || !clearAt(ub - 0.35, -c * (Wd / 2 - 0.65)) || !clearAt(ub + 0.35, -c * (Wd / 2 - 0.65))) continue;
            var bqd = at(o, ub, vb); if (pieceInDoor(bqd[0], bqd[1], y, o.a, 0.8, 0.56)) continue;   // (never in the door's way)
            if (solid(bqd[0], bqd[1], y, false) || thinWall(ub, vb, 0.54, 0.78)) continue;   // (v303: nor into a pier or a side wall)
            var bq = at(o, ub, vb); putM(MD.basin(), bq[0], bq[1], y + 0.8, Math.atan2(-c * o.s[1], c * o.s[0]));   // (v269: a modelled basin and its mixer tap)
            b0 = b0 === null ? ub - 0.4 : Math.min(b0, ub - 0.4); b1 = b1 === null ? ub + 0.4 : Math.max(b1, ub + 0.4); nB++;
          }
          if (nB) { var vq = at(o, (b0 + b1) / 2, vb); bx(vq[0], vq[1], y, y + 0.8, o.a, 0.56, b1 - b0, VAN, MT.paint); cols.add(vq[0], vq[1], 0.28, (b1 - b0) / 2, o.a, y, y + 0.87, 7);
            var mq = at(o, (b0 + b1) / 2, -c * (Wd / 2 - 0.012)); bx(mq[0], mq[1], y + 1.08, y + 1.92, o.a, 0.008, b1 - b0 - 0.06, hex('#9aa0a6'), MT.steel); var mq3 = at(o, (b0 + b1) / 2, -c * (Wd / 2 - 0.018)); bx(mq3[0], mq3[1], y + 1.1, y + 1.9, o.a, 0.006, b1 - b0 - 0.1, MIR, MT.mirror); }   // (v269: a real mirror in a thin steel frame)
        } else {   // one pan, its basin, grab rails
          var uE = doorFront ? Lr - 0.45 : 0.45, ue = doorFront ? -1 : 1;
          var pq2 = at(o, uE, c * (Wd / 2 - 0.5)), pm2 = at(o, uE, c * (Wd / 2 - 0.43)); putM(MD.wcPan(), pm2[0], pm2[1], y, Math.atan2(c * o.s[1], -c * o.s[0])); cols.add(pq2[0], pq2[1], 0.3, 0.19, o.a, y, y + 0.45, 7);
          var cq = at(o, uE + ue * -0.2 * 0 + 0.0, c * (Wd / 2 - 0.1)); bx(cq[0], cq[1], y, y + 1.0, o.a, 0.2, 0.5, VAN, MT.paint);
          var rq = at(o, uE, c * (Wd / 2 - 0.05)); FB.add(MD.rbox(0.035, 0.035, 0.8, 0.0174, 2), M4.trs(rq[0], y + 0.75, rq[1], o.a, 1, 1, 1), hex('#e8e8e4'), MT.plastic);
          var bq2 = at(o, uE + ue * 0.95, c * (Wd / 2 - 0.28)); if (clearAt(uE + ue * 0.95, c * (Wd / 2 - 0.6)) && !pieceInDoor(bq2[0], bq2[1], y, o.a, 0.46, 0.4)) {   /* (never in the door's way) */ putM(MD.basin(), bq2[0], bq2[1], y + 0.74, Math.atan2(c * o.s[1], -c * o.s[0])); bx(bq2[0], bq2[1], y + 0.45, y + 0.75, o.a, 0.1, 0.1, hex('#f4f4f1'), MT.ceramic);
            var mq2 = at(o, uE + ue * 0.95, c * (Wd / 2 - 0.012)); bx(mq2[0], mq2[1], y + 1.03, y + 1.77, o.a, 0.008, 0.54, hex('#9aa0a6'), MT.steel); var mq4 = at(o, uE + ue * 0.95, c * (Wd / 2 - 0.018)); bx(mq4[0], mq4[1], y + 1.05, y + 1.75, o.a, 0.006, 0.5, MIR, MT.mirror); }
        }
      } else if (kind === 'mac') {
        // the Computer Graphics room, as drawn: an iMac on every desk round the walls (three to a run, a gap in the middle of each
        //  long wall), two more at each end, and the big table in the middle for drawing and planning
        var WTOP = hex('#f2f1ee'), AL = hex('#c9ccd0'), SCR = hex('#1a2433', 0.35);
        var CHINS = ['#9fb8cc', '#c7a8c9', '#a9c7a3', '#e6c38c', '#d9a19a'];
        function macAt(q, k, F) { var ya = Math.atan2(-F[1], F[0]); putM(MD.imac(), q[0], q[1], y + 0.74, ya, { screen: SCR, chin: CHINS[(ci + k) % 5] });   // (v269: a modelled iMac - slim display, coloured chin, bent stand)
          FB.add(MD.keyboard(), M4.trs(q[0] + F[0] * 0.3, y + 0.74, q[1] + F[1] * 0.3, ya, 0.85, 0.6, 0.85), hex('#e4e6e8'), MT.plastic); FB.add(MD.keys(), M4.trs(q[0] + F[0] * 0.3, y + 0.735, q[1] + F[1] * 0.3, ya, 0.85, 0.6, 0.85), hex('#fafafa'), MT.plastic); }
        function imac(u, v, face) { macAt(at(o, u, v), Math.round(u * 3 + v), [-face * o.f[0], -face * o.f[1]]); }
        function run(u0, u1, side) {   // desks along a long wall (side +1/-1), u0..u1
          var vv = side * (Wd / 2 - 0.4), mid = at(o, (u0 + u1) / 2, vv); bx(mid[0], mid[1], y + 0.71, y + 0.74, o.a, 0.75, u1 - u0, WTOP, MT.veneer);
          bx(mid[0], mid[1], y, y + 0.71, o.a, 0.05, u1 - u0 - 0.1, AL, MT.metal); cols.add(mid[0], mid[1], 0.37, (u1 - u0) / 2, o.a, y, y + 0.74, 7);
          for (var u = u0 + 0.5; u < u1; u += 0.9) { var c = at(o, u, 0); var qv = side * (Wd / 2 - 0.55);
            macAt(at(o, u, side * (Wd / 2 - 0.3)), Math.round(u * 5), [-side * o.s[0], -side * o.s[1]]);
            var cs = at(o, u, side * (Wd / 2 - 1.2)), cb = at(o, u, side * (Wd / 2 - 1.42)), CC = CHAIRS[(ci++) % 4];   // (a chair facing the desk)
            chairAt(cs[0], cs[1], y, Math.atan2(-side * o.s[1], side * o.s[0])); } }
        var mU = Lr / 2;
        if (Wd > 3.4) { [1, -1].forEach(function (sd) { if (fits(mU - 2.4, sd * (Wd / 2 - 0.4), 0.75, 2.7, 0.0)) run(mU - 3.8, mU - 1.0, sd); if (fits(mU + 2.4, sd * (Wd / 2 - 0.4), 0.75, 2.7, 0.0)) run(mU + 1.0, mU + 3.8, sd); }); }
        [0.45, Lr - 0.45].forEach(function (uu, e) { var face = e ? -1 : 1; [-0.55, 0.55].forEach(function (vv) { if (!fits(uu, vv, 0.9, 0.75, 0.0)) return; table(o, uu, vv, 0.9, 0.75, y, 0.72, WTOP, AL); imac(uu - face * 0.18, vv, -face); chair(o, uu + face * 0.75, vv, y, face, ci++); }); });
        if (Wd > 3.6 && fits(mU, 0, 1.2, 4.2, 0.1)) { table(o, mU, 0, 1.2, 4.2, y, 0.72, WTOP, AL); for (var cu = mU - 1.6; cu <= mU + 1.61; cu += 0.8) { chair(o, cu, 0.85, y, 0, ci++); chair(o, cu, -0.85, y, 0, ci++); } }
      } else if (kind === 'workshop') {
        // (v269) a school workshop as it is: heavy laminated-beech benches down the middle, an engineer's vice at two corners of each,
        //  with room to work round them; the machines round the walls, each facing into the room on its own yellow-and-black marked
        //  floor zone - pillar drills, a bandsaw, a disc sander, a centre lathe and a laser cutter - and a pegboard of hand tools
        var aF = Math.atan2(-o.f[1], o.f[0]);
        // (v424: the machines go down first, clear of the side walls - before, they were set 0.08 m off the wall where the room's own
        //  0.2 m margin turned every one away, so no workshop had any - then the benches in the middle, leaving a gangway to the machines)
        var MACH = [['drill', 0.55, 0.45], ['drill', 0.55, 0.45], ['bandsaw', 0.55, 0.65], ['sander', 0.45, 0.5], ['lathe', 0.55, 1.6], ['laser', 1.0, 1.35]], mk = 0;
        function zone(u, v, du, dv) { [[0, dv / 2, du, 0.06], [0, -dv / 2, du, 0.06], [du / 2, 0, 0.06, dv], [-du / 2, 0, 0.06, dv]].forEach(function (q) { var p2 = at(o, u + q[0], v + q[1]); FB.add(PRIMS.top, M4.trs(p2[0], y + 0.004, p2[1], o.a, q[3], 0.004, q[2]), hex('#e8c21a'), MT.paint); }); }
        [-1, 1].forEach(function (sd) { for (var um = 1.3; um < Lr - 0.8 && mk < MACH.length; ) { var m = MACH[mk], dep = m[1], len = m[2], vm = sd * (Wd / 2 - dep / 2 - 0.24);
          if (!fits(um + len / 2, vm, dep, len, 0.04)) { um += 0.3; continue; }
          var c = at(o, um + len / 2, vm), F = [-sd * o.s[0], -sd * o.s[1]], fa = Math.atan2(-F[1], F[0]);
          var mod = m[0] === 'drill' ? MD.pillarDrill() : m[0] === 'bandsaw' ? MD.bandsaw() : m[0] === 'sander' ? MD.sander() : m[0] === 'lathe' ? MD.centreLathe() : MD.laser();
          if (m[0] === 'drill' && PS && PS.has('pillardrill')) {   // (v424: the drill press from Poly Haven, on its steel stand)
            FB.add(MD.rbox(0.5, 0.74, 0.42, 0.01, 1), M4.trs(c[0], y, c[1], fa, 1, 1, 1), hex('#3e5a48'), MT.metal); PS.put('pillardrill', c[0], y + 0.74, c[1], fa, 1); stats.items += 2; }
          else putM(mod, c[0], c[1], y, fa);
          cols.add(c[0], c[1], dep / 2, len / 2, o.a, y, y + 1.6, 7); zone(um + len / 2, vm - sd * 0.15, len + 0.3, dep + 0.6);
          um += len + 0.7; mk++; } });
        var Wd0 = Wd; if (mk) Wd = Math.max(4.4, Wd - 3.0);
        rows(1.8, 1.2, 1.3, 2.6, 2.6, Lr - 1.6, function (u, v) { var c = at(o, u, v); putM(MD.workbench(1.8, 1.2, 0.86), c[0], c[1], y, aF); topAdd(c[0], c[1], y + 0.86, aF, 1.2, 0.8);
          cols.add(c[0], c[1], 0.85, 0.55, o.a, y, y + 0.86, 7); });
        Wd = Wd0;
        // (v424: the pegboard on whichever end wall is solid wall - not the glazed screen between the
        //  workshops - all along behind them; before, the board was asked to fit inside the room's 0.25 m margin and never did)
        function wallBehind(u, v, w) { for (var j = -1; j <= 1; j++) { var p = at(o, u, v + j * w / 2), L = cols.near(p[0], p[1]), hit = false;
            for (var i = 0; i < L.length && !hit; i++) { var c = L[i]; if (c.dead || c.kind !== 1 || c.y0 > y + 0.5 || c.y1 < y + 2.0) continue; var l = cols.local(c, p[0], p[1]); hit = Math.abs(l[0]) <= c.hw + 0.02 && Math.abs(l[1]) <= c.hd + 0.02; }
            if (!hit) return false; } return true; }
        var tb = Math.min(3.0, Wd - 2.4);
        [[Lr, -1], [0, 1]].some(function (E) { var uw = E[0], dn = E[1], uin = uw + dn * 0.03, ufa = Math.atan2(-dn * o.f[1], dn * o.f[0]);
          if (tb <= 1.2 || !wallBehind(uw - dn * 0.12, 0, tb) || !fits(uw + dn * 0.55, 0, tb, 0.5, 0.0)) return false;
          var tc = at(o, uin, 0); putM(MD.toolBoard(tb), tc[0], tc[1], y + 1.0, ufa);
          return true; });
        // (and a roller tool chest along a side wall after the machines, its drawers to the room)
        if (PS && PS.has('toolchest')) [1, -1].some(function (sd) { var vm = sd * (Wd / 2 - 0.2 - 0.24), ok = false;
          for (var um = 1.0; um < Lr - 0.8 && !ok; um += 0.3) if (fits(um + 0.34, vm, 0.4, 0.68, 0.04)) { var tq = at(o, um + 0.34, vm), F = [-sd * o.s[0], -sd * o.s[1]];
            PS.put('toolchest', tq[0], y + 0.001, tq[1], Math.atan2(-F[1], F[0]), 1); cols.add(tq[0], tq[1], 0.2, 0.34, o.a, y, y + 0.66, 7); stats.items++; ok = true; }
          return ok; });
      } else if (kind === 'sysdesign') {
        // Systems and Design, as drawn: a sweep of computer desks round a half circle on its west side, two rows of desks in the
        //  middle, and the oval island in the middle of the room (the plans' own positions, in the wing's frame)
        var nbP = (S.parts || []).filter(function (p) { return p.id === 'nb1'; })[0], Wn = nbP && info.parts.nb1 && info.parts.nb1.W;
        if (Wn) {
          var aw = nbP.ang || 0, TOPc = hex('#eceae4');
          function wbx(lx, lz, y0, y1, w, d, a, col, mat, colk) { var p = Wn(lx, lz); bx(p[0], p[1], y0, y1, aw + a, w, d, col, mat); if (colk) cols.add(p[0], p[1], w / 2, d / 2, aw + a, y0, y1, 7); }
          // the two curved runs of PC benches exactly where the plan draws them - their backs along the studio's glass screen
          //  (BC.SD_OUT, js/fitout.js): the north run from the west doorway round to the pod, the south run back to the west doorway
          var SDO = BC.SD_OUT;
          if (SDO) [SDO.slice(0, 8), SDO.slice(27, 33)].forEach(function (RUN) {
            var Ls = [0]; for (var q = 1; q < RUN.length; q++) Ls.push(Ls[q - 1] + Math.hypot(RUN[q][0] - RUN[q - 1][0], RUN[q][1] - RUN[q - 1][1])); var LT = Ls[Ls.length - 1];
            function atS(sv) { sv = Math.max(0, Math.min(LT, sv)); for (var q = 1; q < RUN.length; q++) if (sv <= Ls[q]) { var t = (sv - Ls[q - 1]) / (Ls[q] - Ls[q - 1] || 1); return [RUN[q - 1][0] + (RUN[q][0] - RUN[q - 1][0]) * t, RUN[q - 1][1] + (RUN[q][1] - RUN[q - 1][1]) * t]; } return RUN[RUN.length - 1]; }
            var nD = Math.max(1, Math.round((LT - 0.2) / 1.0)), dl = (LT - 0.2) / nD;
            for (var k = 0; k < nD; k++) { var p0 = atS(0.1 + k * dl), p1 = atS(0.1 + (k + 1) * dl), dx = p1[0] - p0[0], dz = p1[1] - p0[1], L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
              var nx = -uz, nz = ux, mx = (p0[0] + p1[0]) / 2, mz = (p0[1] + p1[1]) / 2; if ((33.4 - mx) * nx + (-112.6 - mz) * nz < 0) { nx = -nx; nz = -nz; }   // (into the studio)
              var an = Math.atan2(-uz, ux);
              function pc(off) { return [mx + nx * off, mz + nz * off]; }
              var bk = pc(0.14), tp = pc(0.53), sc = pc(0.33);   // (v303: their back panels a little in from the curved screen and short of its turns - they ran through the glass)
              bx(bk[0], bk[1], y, y + 1.1, an, L - 0.08, 0.06, hex('#cfcac0'), MT.paint); cols.add(bk[0], bk[1], L / 2 - 0.04, 0.03, an, y, y + 1.1, 7);
              bx(tp[0], tp[1], y + 0.72, y + 0.75, an, L - 0.04, 0.75, TOPc, MT.veneer); cols.add(tp[0], tp[1], Math.max(0.12, L / 2 - 0.1), 0.27, an, y, y + 0.75, 7);
              var ma = Math.atan2(-nz, nx), kq = pc(0.65); placeMonitor(sc[0], sc[1], y + 0.75, ma); placeKeyboard(kq[0], kq[1], y + 0.75, ma);   // (v269: a slim monitor, keyboard and mouse at each place)
              var cq2 = pc(1.18); placeTask(cq2[0], cq2[1], y, ma + Math.PI); } });
          var C0 = [-5.0, -117.4], RO = 4.75, RI = 4.0, RM = 4.375;
          if (!SDO) {
          for (var k2 = 0; k2 < 12; k2++) { var t0 = Math.PI / 2 + k2 * Math.PI / 12, t1 = t0 + Math.PI / 12, tm = (t0 + t1) / 2;
            var mx = C0[0] + Math.cos(tm) * RM, mz = C0[1] + Math.sin(tm) * RM, wd = RM * Math.PI / 12 + 0.03;
            wbx(mx, mz, y + 0.72, y + 0.75, 0.75, wd, -tm, TOPc, MT.veneer, true);
            var bkx = C0[0] + Math.cos(tm) * (RO + 0.03), bkz = C0[1] + Math.sin(tm) * (RO + 0.03); wbx(bkx, bkz, y, y + 1.1, 0.06, RO * Math.PI / 12 + 0.04, -tm, hex('#cfcac0'), MT.paint, true);
            if (k2 % 2 === 0) { var sx2 = C0[0] + Math.cos(tm) * (RO - 0.2), sz2 = C0[1] + Math.sin(tm) * (RO - 0.2); wbx(sx2, sz2, y + 0.8, y + 1.15, 0.03, 0.55, -tm, BLACK, MT.glass, false); } }
          [-1, 1].forEach(function (e) { for (var xs = C0[0]; xs < -1.5; xs += 1.0) { var zc = C0[1] + e * RM;
            wbx(xs + 0.5, zc, y + 0.72, y + 0.75, 0.75, 1.02, Math.PI / 2, TOPc, MT.veneer, true); wbx(xs + 0.5, C0[1] + e * (RO + 0.03), y, y + 1.1, 0.06, 1.02, Math.PI / 2, hex('#cfcac0'), MT.paint, true);
            wbx(xs + 0.5, C0[1] + e * (RO - 0.2), y + 0.8, y + 1.15, 0.03, 0.55, Math.PI / 2, BLACK, MT.glass, false); } });
          }
          // the middle: two rows of four desks with PCs (x -7.0..-3.9, z -119.0..-117.0)
          [-118.5, -117.5].forEach(function (zr, i) { for (var xs2 = -6.6; xs2 < -3.9; xs2 += 0.8) { wbx(xs2, zr, y + 0.72, y + 0.75, 0.98, 0.78, Math.PI / 2, TOPc, MT.veneer, true); wbx(xs2, zr + (i ? -0.3 : 0.3), y + 0.8, y + 1.15, 0.03, 0.5, Math.PI / 2, BLACK, MT.glass, false); } });
          // the oval island: a 1.1 m high curved counter round (1.05, -117.37), straight sides z -119.5..-115.3, ends of radius 1.58
          var OC = [1.05, -117.37], OR = 1.58, OH = 2.1;
          // (v303) each length of the island's counter only where it stands clear of the studio's glass and walls
          function isleOK(lx, lz, w, d, a) { var ca = Math.cos(aw + a), sa = Math.sin(aw + a), p = Wn(lx, lz), cn = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(function (q) { return [p[0] + q[0] * ca + q[1] * sa, p[1] - q[0] * sa + q[1] * ca]; });
            for (var k = 0; k < 4; k++) if (across(cn[k][0], cn[k][1], cn[(k + 1) % 4][0], cn[(k + 1) % 4][1], y)) return false; return true; }
          [-1, 1].forEach(function (e) { if (isleOK(OC[0] + e * OR, OC[1], 0.3, OH * 2, 0)) { wbx(OC[0] + e * OR, OC[1], y, y + 1.05, 0.2, OH * 2, 0, hex('#e7e2d7'), MT.paint, true); wbx(OC[0] + e * OR, OC[1], y + 1.05, y + 1.09, 0.3, OH * 2, 0, hex('#d8cfc0'), MT.wood, false); }
            for (var k3 = 0; k3 < 8; k3++) { var ta = k3 * Math.PI / 8, tb = ta + Math.PI / 8, tmm = (ta + tb) / 2, cz2 = OC[1] + e * OH, ra = -(e > 0 ? tmm : -tmm);
              if (!isleOK(OC[0] + Math.cos(tmm) * OR, cz2 + e * Math.sin(tmm) * OR, 0.3, OR * Math.PI / 8 + 0.06, ra)) continue;
              wbx(OC[0] + Math.cos(tmm) * OR, cz2 + e * Math.sin(tmm) * OR, y, y + 1.05, 0.2, OR * Math.PI / 8 + 0.05, ra, hex('#e7e2d7'), MT.paint, true);
              wbx(OC[0] + Math.cos(tmm) * OR, cz2 + e * Math.sin(tmm) * OR, y + 1.05, y + 1.09, 0.3, OR * Math.PI / 8 + 0.06, ra, hex('#d8cfc0'), MT.veneer, false); } });
        }
      } else if (kind === 'tank') {   // the cold water storage: a sectional GRP tank on its steel base, its pipework and an access ladder
        var TK = hex('#6f8fa3'), TL = hex('#5d7b8e'), PIPE = hex('#2f6d3a');
        var tw = Math.min(Wd - 1.4, 3.6), tl = Math.min(Lr - 1.6, 4.8), th = 2.0, tc = at(o, Lr / 2, 0);
        if (tw > 1.2 && tl > 1.2) {
          bx(tc[0], tc[1], y, y + 0.25, o.a, tw + 0.2, tl + 0.2, hex('#3a3f46'), MT.metal);
          bx(tc[0], tc[1], y + 0.25, y + 0.25 + th, o.a, tw, tl, TK, MT.paint); cols.add(tc[0], tc[1], tw / 2 + 0.05, tl / 2 + 0.05, o.a, y, y + 0.25 + th, 7);
          for (var pu = -tl / 2 + 0.5; pu < tl / 2; pu += 1.0) { var q1 = at(o, Lr / 2 + pu, tw / 2 + 0.01); bx(q1[0], q1[1], y + 0.25, y + 0.25 + th, o.a, 0.03, 0.06, TL, MT.paint);
            var q2 = at(o, Lr / 2 + pu, -tw / 2 - 0.01); bx(q2[0], q2[1], y + 0.25, y + 0.25 + th, o.a, 0.03, 0.06, TL, MT.paint); }
          for (var pv = 0.75; pv < th; pv += 0.75) { bx(tc[0], tc[1], y + 0.25 + pv - 0.02, y + 0.25 + pv + 0.02, o.a, tw + 0.04, tl + 0.04, TL, MT.paint); }
          var pp = at(o, Lr / 2 + tl / 2 + 0.25, 0); bx(pp[0], pp[1], y + 0.3, y + 2.6, o.a, 0.1, 0.1, PIPE, MT.metal); var pp2 = at(o, Lr / 2, tw / 2 + 0.3); bx(pp2[0], pp2[1], y + 2.5, y + 2.6, o.a, 0.1, tl, PIPE, MT.metal);
          var ld = at(o, Lr / 2 - tl / 2 - 0.15, -tw / 4); [-0.2, 0.2].forEach(function (e) { var r = at(o, Lr / 2 - tl / 2 - 0.15, -tw / 4 + e); bx(r[0], r[1], y, y + 2.6, o.a, 0.04, 0.04, STEEL, MT.metal); });
          for (var rg = 0.3; rg < 2.5; rg += 0.3) bx(ld[0], ld[1], y + rg, y + rg + 0.03, o.a, 0.44, 0.03, STEEL, MT.metal);
        }
      } else if (kind === 'boiler') {   // boilers on their plinths along one wall, the flues up through the ceiling, the header pipes
        var BO = hex('#c9ccd0'), FL = hex('#8d939a');
        for (var bu = 1.2, nb = 0; bu < Lr - 1.0 && nb < 4; bu += 1.6, nb++) { var bq = at(o, bu, -Wd / 2 + 0.9);
          bx(bq[0], bq[1], y, y + 0.12, o.a, 1.1, 1.2, hex('#3a3f46'), MT.concrete); bx(bq[0], bq[1], y + 0.12, y + 1.9, o.a, 0.9, 1.0, BO, MT.metal); cols.add(bq[0], bq[1], 0.5, 0.55, o.a, y, y + 1.9, 7);
          FB.add(P.cyl(10, 1, 1, false), M4.trs(bq[0], y + 3.0, bq[1], 0, 0.25, 2.2, 0.25), FL, MT.metal); stats.items++; }
        var hp = at(o, Lr / 2, -Wd / 2 + 2.0); bx(hp[0], hp[1], y + 2.3, y + 2.42, o.a, 0.12, Lr - 1.6, hex('#b3261e'), MT.metal); bx(hp[0], hp[1], y + 2.55, y + 2.67, o.a, 0.12, Lr - 1.6, hex('#2f5d8a'), MT.metal);
      } else if (kind === 'fitness') {
        // (v249) the Fitness Suite as the Level 00 sheet draws it: four treadmills in a row along the glazed west wall, a cross-trainer
        //  after them, the four-station multi-gym in the north-west corner; two barbell benches in the middle, their racks at the far
        //  ends; an upright bike, three adjustable benches with dumbbells and a lat pulldown towards the east wall - each machine built
        //  to look like the real thing, on a rubber floor. Where the drawing is not this room (any other fitness room), a few pieces
        //  round its walls instead of rows of racks
        var GK = { frame: hex('#24272b'), chrome: hex('#c8cdd2'), pad: hex('#161719'), red: hex('#b3202b'), plate: hex('#1b1c1e'), belt: hex('#141516'), hood: hex('#33373c'), rail: hex('#8d939a'), scr: hex('#0f2236') };
        function mach(cx, cz, a2) { var ca = Math.cos(a2), sa = Math.sin(a2), g = {};
          g.p = function (lx, lz) { return [cx + lx * ca + lz * sa, cz - lx * sa + lz * ca]; };
          g.box = function (lx, lz, y0, y1, w, d, col, mat) { var q = g.p(lx, lz); bx(q[0], q[1], y + y0, y + y1, a2, w, d, col, mat === undefined ? MT.metal : mat); };
          g.cyl = function (lx, ly, lz, sx, sy, sz, rx, rz, col, mat, n) { var q = g.p(lx, lz); FB.add(P.cyl(n || 14, 1, 1, true), M4.trs(q[0], y + ly, q[1], a2, sx, sy, sz, rx || 0, rz || 0), col, mat === undefined ? MT.metal : mat); stats.items++; };
          g.post = function (lx, lz, y0, y1, t, col) { g.box(lx, lz, y0, y1, t || 0.06, t || 0.06, col || GK.frame); };
          g.col = function (lx, lz, hw, hd, y1) { var q = g.p(lx, lz); cols.add(q[0], q[1], hw, hd, a2, y, y + y1, 7); };
          g.use = function (o2) { (BC.GYM = BC.GYM || []).push(Object.assign({ y: y, a: a2 }, o2)); };
          return g; }
        function plate(g, lx, ly, lz, dia, th) { g.cyl(lx, ly, lz, dia, th, dia, 0, Math.PI / 2, GK.plate, MT.paint, 18); g.cyl(lx, ly, lz, dia * 0.28, th + 0.006, dia * 0.28, 0, Math.PI / 2, GK.chrome, MT.chrome, 10); }
        function barbell(g, ly, lz, len) { g.cyl(0, ly, lz, 0.028, len, 0.028, 0, Math.PI / 2, GK.chrome, MT.chrome, 8);   // (the bar along local x, two plates and a collar a side)
          [-1, 1].forEach(function (e) { plate(g, e * (len / 2 - 0.3), ly, lz, 0.45, 0.05); plate(g, e * (len / 2 - 0.24), ly, lz, 0.34, 0.04); g.cyl(e * (len / 2 - 0.19), ly, lz, 0.06, 0.04, 0.06, 0, Math.PI / 2, GK.chrome, MT.chrome, 8); }); }
        function dumbbell(x, z, yy, ang, k) { var q = mach(x, z, ang); q.cyl(0, yy, 0, 0.03, 0.2, 0.03, 0, Math.PI / 2, GK.chrome, MT.chrome, 8); [-1, 1].forEach(function (e) { q.cyl(e * 0.12, yy, 0, 0.11 + k * 0.02, 0.06, 0.11 + k * 0.02, 0, Math.PI / 2, GK.plate, MT.paint, 10); }); }
        function treadmill(cx, cz, a2, use, bot) { var g = mach(cx, cz, a2);   // (local +z: the way the runner faces, the console at that end)
          g.box(0, -0.12, 0.05, 0.19, 0.78, 1.66, GK.hood); g.box(0, -0.14, 0.19, 0.205, 0.5, 1.6, GK.belt, MT.paint);
          [-1, 1].forEach(function (e) { g.box(e * 0.33, -0.14, 0.19, 0.215, 0.12, 1.62, GK.rail, MT.paint);
            g.post(e * 0.36, 0.86, 0.3, 1.2, 0.07, GK.hood); g.box(e * 0.37, 0.62, 1.0, 1.04, 0.04, 0.5, GK.chrome, MT.chrome); g.post(e * 0.37, 0.4, 0.96, 1.04, 0.035, GK.chrome); });
          g.cyl(0, 0.12, -0.97, 0.1, 0.78, 0.1, 0, Math.PI / 2, GK.hood);
          g.box(0, 0.83, 0.05, 0.34, 0.82, 0.32, GK.hood, MT.paint); g.box(0, 0.68, 0.3, 0.34, 0.82, 0.02, GK.red, MT.paint);
          g.box(0, 0.86, 1.16, 1.3, 0.8, 0.26, GK.hood, MT.paint); g.box(0, 0.75, 1.2, 1.38, 0.46, 0.03, GK.scr, MT.glass); g.box(0.3, 0.74, 1.2, 1.24, 0.04, 0.02, GK.red, MT.paint);
          g.col(0, 0, 0.4, 1.0, 1.35); g.use({ k: 'tread', x: g.p(0, -0.2)[0], z: g.p(0, -0.2)[1], foot: 0.215, use: use, bot: bot }); }
        function crossTrainer(cx, cz, a2, use) { var g = mach(cx, cz, a2);
          [-1, 1].forEach(function (e) { g.box(e * 0.15, -0.1, 0, 0.07, 0.07, 1.7, GK.frame); g.box(e * 0.14, e * 0.2 - 0.05, 0.26, 0.3, 0.15, 0.4, GK.pad, MT.paint);   // (rails; the pedals, one forward one back)
            g.box(e * 0.14, e * 0.2 + 0.18, 0.12, 0.28, 0.04, 0.5, GK.rail); g.post(e * 0.3, 0.5, 0.3, 1.55, 0.045, GK.chrome); });
          g.box(0, 0.7, 0, 0.62, 0.3, 0.42, GK.hood, MT.paint); g.cyl(0, 0.38, 0.72, 0.5, 0.32, 0.5, 0, Math.PI / 2, GK.hood); g.box(0, 0.7, 0.62, 1.2, 0.1, 0.1, GK.frame);
          g.box(0, 0.68, 1.18, 1.32, 0.34, 0.16, GK.hood, MT.paint); g.box(0, 0.6, 1.22, 1.32, 0.24, 0.02, GK.scr, MT.glass);
          g.col(0, 0.1, 0.36, 0.95, 1.4); g.use({ k: 'cross', x: g.p(0, -0.1)[0], z: g.p(0, -0.1)[1], foot: 0.29, use: use }); }
        function bike(cx, cz, a2, use) { var g = mach(cx, cz, a2);   // (an upright bike: the rider on the saddle at local -z, the bars at +z)
          g.box(0, 0, 0, 0.05, 0.5, 1.0, GK.frame); g.box(0, 0.3, 0.05, 0.62, 0.24, 0.42, GK.hood, MT.paint); g.cyl(0, 0.33, 0.25, 0.44, 0.22, 0.44, 0, Math.PI / 2, GK.hood);
          g.post(0, -0.22, 0.05, 0.6, 0.06, GK.frame); g.box(0, -0.22, 0.6, 0.66, 0.2, 0.28, GK.pad, MT.paint);
          g.post(0, 0.36, 0.6, 1.05, 0.06, GK.frame); g.box(0, 0.4, 1.0, 1.04, 0.46, 0.04, GK.chrome, MT.chrome); g.box(0, 0.45, 1.06, 1.18, 0.26, 0.12, GK.hood, MT.paint); g.box(0, 0.39, 1.09, 1.17, 0.18, 0.02, GK.scr, MT.glass);
          [-1, 1].forEach(function (e) { g.box(e * 0.15, 0.12, 0.22, 0.26, 0.1, 0.06, GK.pad, MT.paint); });
          g.col(0, 0.05, 0.26, 0.52, 1.1); g.use({ k: 'bike', x: g.p(0, -0.24)[0], z: g.p(0, -0.24)[1], seat: 0.66, use: use }); }
        function pressBench(cx, cz, a2, use, bot) {   // (a flat bench, the rack's uprights at local -z: the head end; the lifter's feet towards +z)
          var g = mach(cx, cz, a2); g.box(0, 0.05, 0.34, 0.45, 0.3, 1.2, GK.pad, MT.paint); g.box(0, 0.05, 0.2, 0.34, 0.08, 1.0, GK.frame);
          [-0.45, 0.55].forEach(function (lz) { g.box(0, lz, 0, 0.05, 0.5, 0.08, GK.frame); g.post(0, lz, 0.05, 0.34, 0.07, GK.frame); });
          g.box(0, 0.72, 0, 0.12, 0.3, 0.18, GK.pad, MT.paint);   // (the foot step at the end)
          [-1, 1].forEach(function (e) { g.box(e * 0.55, -0.62, 0, 0.05, 0.08, 0.6, GK.frame); g.post(e * 0.55, -0.62, 0.05, 1.3, 0.07, GK.frame); g.box(e * 0.55, -0.56, 1.0, 1.04, 0.07, 0.1, GK.red, MT.paint);
            g.box(e * 0.55, -0.62, 0.8, 0.83, 0.07, 0.5, GK.frame); });   // (the uprights, their J-hooks, safety arms)
          g.box(0, -0.62, 1.28, 1.32, 1.17, 0.07, GK.frame);
          if (!use) barbell(g, 1.06, -0.56, 1.8);
          // (a plate tree beside the rack: a post on a cross foot, the spare plates hung on its pegs)
          var pt = g.p(0.98, -0.25); bx(pt[0], pt[1], y, y + 0.04, a2, 0.5, 0.5, GK.frame, MT.metal); bx(pt[0], pt[1], y + 0.04, y + 1.15, a2, 0.07, 0.07, GK.frame, MT.metal); cols.add(pt[0], pt[1], 0.25, 0.25, a2, y, y + 1.15, 7);
          [[0.35, 0.45, -1], [0.62, 0.34, 1], [0.86, 0.26, -1]].forEach(function (pg) { var w = g.p(0.98 + pg[2] * 0.08, -0.25); g.cyl(0.98 + pg[2] * 0.07, pg[0], -0.25, 0.04, 0.14, 0.04, 0, Math.PI / 2, GK.chrome, MT.chrome, 8);
            FB.add(P.cyl(18, 1, 1, true), M4.trs(w[0], y + pg[0], w[1], a2, pg[1], 0.05, pg[1], 0, Math.PI / 2), GK.plate, MT.paint); });
          g.col(0, 0.05, 0.18, 0.62, 0.45); [-1, 1].forEach(function (e) { g.col(e * 0.55, -0.62, 0.06, 0.3, 1.3); });
          var head = g.p(0, -0.56); g.use({ k: 'bench', hx: head[0], hz: head[1], lie: 0.45, barY: 1.06, use: use, bot: bot }); }
        function adjBench(cx, cz, a2, use) {   // (an adjustable bench: seat at local +z, the back pad behind it; a pair of dumbbells beside)
          var g = mach(cx, cz, a2); g.box(0, 0.3, 0.36, 0.45, 0.28, 0.36, GK.pad, MT.paint); g.box(0, -0.22, 0.36, 0.45, 0.28, 0.66, GK.pad, MT.paint);
          g.box(0, 0.0, 0.08, 0.36, 0.07, 1.0, GK.frame); [-0.45, 0.42].forEach(function (lz) { g.box(0, lz, 0, 0.06, 0.48, 0.08, GK.frame); }); g.cyl(0, 0.07, -0.5, 0.08, 0.06, 0.08, 0, Math.PI / 2, GK.pad, MT.paint, 8);
          g.col(0, 0, 0.16, 0.5, 0.45); [-1, 1].forEach(function (e) { var w = g.p(e * 0.38, 0.32 + e * 0.04); dumbbell(w[0], w[1], 0.11, a2 + Math.PI / 2, use ? 1 : 0); });
          var st = g.p(0, 0.34); g.use({ k: 'curl', x: st[0], z: st[1], seat: 0.45, use: use }); }
        function pulldown(cx, cz, a2, use, bot) {   // (a lat pulldown: the stack and the tall frame at local -z, the seat and knee pads, the bar overhead)
          var g = mach(cx, cz, a2); g.box(0, -0.45, 0, 0.05, 0.9, 0.5, GK.frame);
          [-1, 1].forEach(function (e) { g.post(e * 0.32, -0.5, 0.05, 2.15, 0.08, GK.frame); }); g.box(0, -0.5, 2.1, 2.2, 0.72, 0.1, GK.frame); g.box(0, -0.15, 2.1, 2.18, 0.1, 0.78, GK.frame);
          for (var k = 0; k < 10; k++) g.box(0, -0.5, 0.08 + k * 0.05, 0.12 + k * 0.05, 0.34, 0.16, k % 2 ? GK.plate : hex('#2f3237'), MT.paint);   // (the weight stack)
          g.post(0, -0.5, 0.6, 2.1, 0.025, GK.chrome); g.box(0, -0.5, 1.3, 2.1, 0.6, 0.02, hex('#7d848c'), MT.metal);   // (the guide rods behind a guard)
          g.box(0, 0.25, 0.4, 0.5, 0.38, 0.38, GK.pad, MT.paint); g.post(0, 0.25, 0.05, 0.4, 0.07, GK.frame); g.box(0, 0.25, 0, 0.05, 0.5, 0.5, GK.frame);
          [-1, 1].forEach(function (e) { g.cyl(e * 0.12, 0.72, 0.1, 0.12, 0.22, 0.12, 0, Math.PI / 2, GK.pad, MT.paint, 10); }); g.post(0, 0.1, 0.4, 0.72, 0.05, GK.frame);
          g.col(0, -0.45, 0.45, 0.25, 2.2); g.col(0, 0.25, 0.25, 0.25, 0.5);
          if (!use) { g.cyl(0, 1.6, 0.12, 0.03, 1.1, 0.03, 0, Math.PI / 2, GK.chrome, MT.chrome, 8); g.post(0, 0.12, 1.6, 2.1, 0.012, GK.frame); }
          var st = g.p(0, 0.25); g.use({ k: 'pull', x: st[0], z: st[1], seat: 0.5, use: use, cable: g.p(0, 0.12), bot: bot }); }
        function multiGym(cx, cz, use) {   // (the four-station multi-gym: the stack tower in the middle, a chest press seat to the west, a leg
          //  extension bench to the east, a high pulley to the north, a low pulley to the south)
          var g = mach(cx, cz, 0); g.box(0, 0, 0, 0.06, 1.1, 0.6, GK.frame);
          [-1, 1].forEach(function (e) { g.post(e * 0.48, 0, 0.06, 2.2, 0.09, GK.frame); }); g.box(0, 0, 2.14, 2.24, 1.2, 0.12, GK.frame); g.box(0, 0.55, 2.14, 2.22, 0.1, 1.2, GK.frame);
          for (var k = 0; k < 14; k++) g.box(0, 0, 0.1 + k * 0.05, 0.14 + k * 0.05, 0.4, 0.2, k % 2 ? GK.plate : hex('#2f3237'), MT.paint);
          g.box(0, 0, 0.9, 2.05, 0.82, 0.02, hex('#7d848c'), MT.metal); g.box(0, 0.33, 1.6, 1.9, 0.6, 0.02, GK.red, MT.paint);
          // west: the chest press - a seat and back pad facing west, the press arms either side reaching forward to the handles
          g.box(-1.4, 0, 0, 0.05, 0.6, 0.5, GK.frame); g.post(-1.4, 0, 0.05, 0.42, 0.07); g.box(-1.4, 0, 0.42, 0.5, 0.4, 0.4, GK.pad, MT.paint); g.box(-1.12, 0, 0.5, 1.1, 0.1, 0.42, GK.pad, MT.paint);
          g.box(-0.85, 0, 0.05, 0.12, 0.6, 0.12, GK.frame); g.post(-1.04, 0, 0.12, 1.12, 0.07);
          [-1, 1].forEach(function (e) { g.box(-1.0, e * 0.3, 0.6, 1.25, 0.05, 0.05, GK.frame); if (!use) g.box(-1.32, e * 0.3, 0.86, 0.9, 0.56, 0.04, GK.frame); });
          // east: a leg extension bench with its roller pads by the tower
          g.box(1.78, 0, 0.34, 0.45, 1.15, 0.3, GK.pad, MT.paint); g.box(1.78, 0, 0, 0.34, 1.0, 0.07, GK.frame); g.cyl(1.05, 0.28, 0, 0.12, 0.4, 0.12, 0, Math.PI / 2, GK.pad, MT.paint, 10); g.box(0.85, 0, 0.1, 0.3, 0.3, 0.06, GK.frame);
          // north: the high pulley's bar; south: the low pulley's handle
          g.post(0, 1.15, 1.35, 2.2, 0.012, GK.frame); g.cyl(0, 1.35, 1.15, 0.03, 0.6, 0.03, 0, Math.PI / 2, GK.chrome, MT.chrome, 8); g.box(0, 1.25, 0, 0.05, 0.5, 0.08, GK.frame);
          g.box(0, -1.05, 0, 0.12, 0.3, 0.3, GK.frame); g.cyl(0, 0.2, -1.15, 0.03, 0.45, 0.03, 0, Math.PI / 2, GK.chrome, MT.chrome, 8); g.box(0, -0.65, 0, 0.05, 0.08, 0.8, GK.frame);
          g.col(0, 0, 0.6, 0.35, 2.24); g.col(-1.2, 0, 0.3, 0.3, 1.2); g.col(1.6, 0, 0.75, 0.18, 0.46);
          var st = g.p(-1.4, 0); g.use({ k: 'press', x: st[0], z: st[1], seat: 0.5, a: -Math.PI / 2, use: use }); }
        function rubberFloor(poly, inset) {   // a black rubber floor, in strips clipped to the room's outline
          var zs = poly.map(function (q) { return q[1]; }), z0 = Math.min.apply(null, zs), z1 = Math.max.apply(null, zs);
          for (var zz = z0 + inset; zz < z1 - inset; zz += 0.25) { var zm = Math.min(zz + 0.25, z1 - inset), zc = (zz + zm) / 2, xs = [];
            for (var i = 0; i < poly.length; i++) { var A = poly[i], B = poly[(i + 1) % poly.length]; if ((A[1] <= zc) !== (B[1] <= zc)) xs.push(A[0] + (zc - A[1]) / (B[1] - A[1]) * (B[0] - A[0])); }
            xs.sort(function (p1, p2) { return p1 - p2; });
            for (var j = 0; j + 1 < xs.length; j += 2) { var xa = xs[j] + inset, xb = xs[j + 1] - inset; if (xb - xa > 0.1) FB.add(PRIMS.top, M4.trs((xa + xb) / 2, y + 0.006, zc, 0, xb - xa, 0.01, zm - zz), hex('#5b5f64'), MT.carpet); } } }
        if (Math.abs(x + 37.7) < 2.5 && Math.abs(z + 107) < 2.5 && Math.abs(y) < 0.5) {
          rubberFloor([[-42.23, -113.47], [-39.35, -113.47], [-31.64, -110.85], [-35.03, -100.25], [-42.06, -102.46]], 0.18);
          [-111.97, -110.44, -108.92, -107.25].forEach(function (zt, i) { treadmill(-40.42, zt, Math.PI / 2, i !== 2, i === 1 ? 'Cardio-Bot' : null); });   // (the gym's robots - js/play.js - on three of the machines)
          crossTrainer(-40.37, -105.8, Math.PI / 2, true);
          multiGym(-39.96, -103.54, true);
          pressBench(-37.5, -110.85, 0, true, 'Flex-Bot'); pressBench(-37.5, -107.85, Math.PI, false);
          bike(-35.47, -110.3, -Math.PI / 2, true);
          adjBench(-35.39, -108.92, Math.PI / 2, true); adjBench(-33.53, -108.92, Math.PI / 2, false); adjBench(-35.39, -107.46, Math.PI / 2, false);
          pulldown(-35.8, -105.7, Math.PI, true, 'Rep-Bot');
        } else {
          var gg = [];   // (another fitness room: two treadmills on the front wall, a bike, one bench with its rack at each side wall)
          for (var v4 = -Wd / 2 + 0.8, nT = 0; v4 < Wd / 2 - 0.6 && nT < 3; v4 += 1.1) { if (!fits(1.3, v4, 0.8, 2.1, 0.05)) continue; var t = at(o, 1.3, v4); nT++; if (nT < 3) treadmill(t[0], t[1], Math.atan2(-o.f[0], -o.f[1]), nT === 1); else bike(t[0], t[1], Math.atan2(-o.f[0], -o.f[1]), false); }
          [-1, 1].forEach(function (e) { var u5 = Lr * (e < 0 ? 0.45 : 0.65), v5 = e * (Wd / 2 - 1.1); if (!fits(u5, v5, 2.4, 1.6, 0.05)) return; var c5 = at(o, u5, v5); pressBench(c5[0], c5[1], Math.atan2(o.s[0] * e, o.s[1] * e) + Math.PI, false); });
        }
      } else if (kind === 'cloaks' || kind === 'changing') {
        [-1, 1].forEach(function (e) { var vv = e * (Wd / 2 - 0.4), len = Math.min(Lr - 1.2, 6);
          if (fits(Lr / 2, vv, 0.4, len, 0.02)) { var cbq = at(o, Lr / 2, e * (Wd / 2 - 0.23)); putM(MD.changingBench(len), cbq[0], cbq[1], y, Math.atan2(e * o.s[1], -e * o.s[0])); cols.add(cbq[0], cbq[1], 0.2, len / 2, o.a, y, y + 0.45, 7); } });   // (v269: slatted bench on wall frames, coat hooks and a shelf over it)
      } else if (kind === 'kitchen' && Lr * Wd > 40) {   // (v269) the school's kitchen: stainless steel throughout - range cookers under their canopies, upright fridges, sinks, prep tables down the middle
        for (var k19 = 0; k19 < 4; k19++) if (!alongWall(function (c, fa, F) { if (PS && PS.has('stove')) { PS.put('stove', c[0] + F[0] * 0.1, y, c[1] + F[1] * 0.1, fa, 1); stats.items++; } else putM(MD.range(), c[0] + F[0] * 0.1, c[1] + F[1] * 0.1, y, fa); }, 0.96, 1.16, 2.45, 'b', 1.0, 1.0)) break;   // (v424: the cooker from Poly Haven)   // (v303: its canopy's back to the wall, not through it)
        for (var k20 = 0; k20 < 3; k20++) if (!alongWall(function (c, fa) { putM(MD.fridge(), c[0], c[1], y, fa); }, 0.72, 0.8, 2.03, 's', 1.0, 0.8)) break;
        for (var k21 = 0; k21 < 2; k21++) if (!alongWall(function (c, fa, F, uu, vv) { cabinet(o, uu, vv, 0.64, 0.64, y, 0.9, STEEL, STEEL, 0.2); putM(MD.kitchenSink(), c[0], c[1], y + 0.9, fa); }, 0.66, 0.66, 0.9, 's', 1.0, 0.8)) break;
        rows(1.8, 0.8, 1.4, 2.4, 2.2, Lr - 2.0, function (u, v) { var c = at(o, u, v); putM(MD.steelTable(1.8, 0.8), c[0], c[1], y, Math.atan2(-o.f[1], o.f[0])); cols.add(c[0], c[1], 0.85, 0.35, o.a, y, y + 0.9, 7); });
      } else if (kind === 'kitchen' && inPH(x, z, y)) {
        // (v287) Portora House's own kitchen is a house kitchen: a run of cream painted units with a timber worktop, the sink under
        //  its tap and a hob, a tall fridge, and a little table with two chairs
        var CRM = hex('#e8e1cf'), WTOP = hex('#7a5533'), KNOB = hex('#b8954a');
        alongWall(function (c, fa, F) { var Sd = [-F[1], F[0]];
          bx(c[0] - F[0] * 0.02, c[1] - F[1] * 0.02, y + 0.1, y + 0.88, fa, 0.58, 2.4, CRM, MT.paint); bx(c[0] + F[0] * 0.02, c[1] + F[1] * 0.02, y, y + 0.1, fa, 0.5, 2.4, hex('#3b3b3b'), MT.paint);
          bx(c[0], c[1], y + 0.88, y + 0.92, fa, 0.62, 2.44, WTOP, MT.wood);
          for (var k = -1.05; k <= 1.06; k += 0.6) { var q = [c[0] + F[0] * 0.295 + Sd[0] * k, c[1] + F[1] * 0.295 + Sd[1] * k]; bx(q[0], q[1], y + 0.14, y + 0.84, fa, 0.008, 0.005, hex('#cfc7b2'), MT.paint); bx(q[0] + F[0] * 0.01 + Sd[0] * 0.24, q[1] + F[1] * 0.01 + Sd[1] * 0.24, y + 0.72, y + 0.76, fa, 0.02, 0.1, KNOB, MT.metal); }
          var sk = [c[0] - Sd[0] * 0.6, c[1] - Sd[1] * 0.6]; bx(sk[0], sk[1], y + 0.9, y + 0.925, fa, 0.44, 0.56, hex('#c9ced3'), MT.metal); bx(sk[0], sk[1], y + 0.905, y + 0.93, fa, 0.36, 0.46, hex('#8f969d'), MT.metal);
          bx(sk[0] - F[0] * 0.24, sk[1] - F[1] * 0.24, y + 0.92, y + 1.2, fa, 0.03, 0.03, hex('#c9ced3'), MT.chrome || MT.metal); bx(sk[0] - F[0] * 0.16, sk[1] - F[1] * 0.16, y + 1.18, y + 1.21, fa, 0.18, 0.03, hex('#c9ced3'), MT.chrome || MT.metal);
          var hb = [c[0] + Sd[0] * 0.6, c[1] + Sd[1] * 0.6]; bx(hb[0], hb[1], y + 0.92, y + 0.935, fa, 0.5, 0.58, hex('#151515'), MT.glass);
          [[-0.12, -0.14], [-0.12, 0.14], [0.12, -0.14], [0.12, 0.14]].forEach(function (e) { FB.add(P.cyl(14, 1, 1, true), M4.trs(hb[0] + F[0] * e[0] + Sd[0] * e[1], y + 0.937, hb[1] + F[1] * e[0] + Sd[1] * e[1], 0, 0.08, 0.003, 0.08), hex('#5a2a22'), MT.glass); });
          putM(MD.kettle ? MD.kettle() : MD.deskClutter(1), c[0] + Sd[0] * 0.1, c[1] + Sd[1] * 0.1, y + 0.92, fa); }, 2.44, 0.62, 0.95, 'sb', 0.5, 0.6);
        alongWall(function (c, fa, F) { bx(c[0], c[1], y, y + 1.82, fa, 0.64, 0.6, hex('#f2f2ef'), MT.paint); bx(c[0] + F[0] * 0.321, c[1] + F[1] * 0.321, y + 1.1, y + 1.112, fa, 0.004, 0.56, hex('#d0d0cc'), MT.paint);
          var Sd = [-F[1], F[0]]; bx(c[0] + F[0] * 0.33 + Sd[0] * 0.22, c[1] + F[1] * 0.33 + Sd[1] * 0.22, y + 1.2, y + 1.5, fa, 0.02, 0.02, hex('#9a9a96'), MT.metal); }, 0.62, 0.66, 1.85, 'sb', 0.5, 0.6);   // fridge
        alongWall(function (c, fa, F) { var Sd = [-F[1], F[0]]; bx(c[0], c[1], y + 0.72, y + 0.76, fa, 0.7, 0.9, WTOP, MT.wood);
          [[-0.3, -0.4], [-0.3, 0.4], [0.3, -0.4], [0.3, 0.4]].forEach(function (e) { bx(c[0] + F[0] * e[0] + Sd[0] * e[1], c[1] + F[1] * e[0] + Sd[1] * e[1], y, y + 0.72, fa, 0.05, 0.05, PHC_W, MT.wood); });
          chairAt(c[0] + Sd[0] * 0.65, c[1] + Sd[1] * 0.65, y, fa + Math.PI / 2); chairAt(c[0] - Sd[0] * 0.65, c[1] - Sd[1] * 0.65, y, fa - Math.PI / 2); }, 0.9, 0.7, 0.76, 'sb', 0.5, 0.9);   // table and two chairs
      } else if (kind === 'kitchen') {
        [-1, 1].forEach(function (e) { var vv = e * (Wd / 2 - 0.5), len = Math.min(Lr - 1.4, 8); if (fits(Lr / 2, vv, 0.7, len, 0.02)) cabinet(o, Lr / 2, vv, 0.7, len, y, 0.9, STEEL, STEEL); });
        if (Wd > 4.2 && fits(Lr / 2, 0, 1.2, Math.min(Lr - 3, 4), 0.05)) cabinet(o, Lr / 2, 0, 1.2, Math.min(Lr - 3, 4), y, 0.9, STEEL, STEEL);
      } else if (kind === 'tech') {   // (v270) a technician's room: the repair bench where he works on a machine opened up, his own desk, racks
        //  of broken computers waiting their turn, towers along the floor tagged for repair, a table stacked with laptops
        var techAt = null;
        alongWall(function (c, fa, F) { var Sd = [-F[1], F[0]], ty = y + 0.9;
          placeDesk(c[0], c[1], y, fa, 0.8, 2.0, 0.9, hex('#5d6369'), STEEL); stats.items++;
          putLoose(MD.antiStatic(), c[0] + F[0] * 0.02 - Sd[0] * 0.3, c[1] + F[1] * 0.02 - Sd[1] * 0.3, ty, fa);
          putLoose(MD.pcTower(true, 1), c[0] - F[0] * 0.05 - Sd[0] * 0.5, c[1] - F[1] * 0.05 - Sd[1] * 0.5, ty + 0.004, Math.atan2(F[0], F[1]));
          putLoose(MD.screwKit(), c[0] + F[0] * 0.18 - Sd[0] * 0.05, c[1] + F[1] * 0.18 - Sd[1] * 0.05, ty + 0.004, fa);
          putLoose(MD.laptop(1), c[0] + F[0] * 0.05 + Sd[0] * 0.45, c[1] + F[1] * 0.05 + Sd[1] * 0.45, ty, fa);
          putLoose(MD.flatMon(false), c[0] - F[0] * 0.28 + Sd[0] * 0.05, c[1] - F[1] * 0.28 + Sd[1] * 0.05, ty, fa);
          putLoose(MD.partsBox(0), c[0] - F[0] * 0.1 + Sd[0] * 0.82, c[1] - F[1] * 0.1 + Sd[1] * 0.82, ty, fa + 0.2);
          putM(MD.partsBox(2), c[0] + Sd[0] * 0.75, c[1] + Sd[1] * 0.75, y, fa - 0.3);
          placeTask(c[0] + F[0] * 0.75 + Sd[0] * 0.6, c[1] + F[1] * 0.75 + Sd[1] * 0.6, y, fa + Math.PI + 0.5);
          techAt = [c[0] + F[0] * 0.72 - Sd[0] * 0.3, y, c[1] + F[1] * 0.72 - Sd[1] * 0.3, Math.atan2(-F[0], -F[1])]; }, 2.0, 0.8, 0.9, 'bs', 0.6, 1.2);
        alongWall(function (c, fa, F) { workstation(c, F); }, 1.4, 0.7, 0.74, 'bs', 0.6, 1.0);
        for (var kR = 0; kR < 3; kR++) if (!alongWall(function (c, fa, F) { var Sd = [-F[1], F[0]]; putM(MD.shelving(1.2, 1.8, 0.45, 4, 300 + kR, 'none'), c[0], c[1], y, fa);
            [0.08, 0.64, 1.2].forEach(function (sy, si) { for (var t = 0; t < 4; t++) { var zz = -0.42 + t * 0.28, kk = kR * 7 + si * 3 + t;
              if (si === 2 && t > 1) { putM(MD.flatMon(kk % 2 === 0), c[0] + F[0] * 0.05 + Sd[0] * (zz + 0.1), c[1] + F[1] * 0.05 + Sd[1] * (zz + 0.1), y + sy, fa); t++; continue; }
              putM(MD.pcTower(kk % 4 === 1, kk), c[0] + Sd[0] * zz, c[1] + Sd[1] * zz, y + sy, fa); } });
            for (var lp = 0; lp < 4; lp++) putM(MD.laptop(2), c[0] + Sd[0] * (-0.3), c[1] + Sd[1] * (-0.3), y + 1.76 + lp * 0.025, fa + (lp % 2) * 0.08);
            putM(MD.partsBox(kR + 1), c[0] + Sd[0] * 0.3, c[1] + Sd[1] * 0.3, y + 1.76, fa); }, 1.2, 0.45, 1.8, 'bs', 0.5, 0.8)) break;
        alongWall(function (c, fa, F) { var Sd = [-F[1], F[0]]; for (var t = 0; t < 5; t++) putM(MD.pcTower(t % 3 === 1, t + 5), c[0] + Sd[0] * (-0.6 + t * 0.3), c[1] + Sd[1] * (-0.6 + t * 0.3), y, fa); }, 1.5, 0.46, 0.45, 'bs', 0.5, 0.6);
        alongWall(function (c, fa, F) { var Sd = [-F[1], F[0]]; placeDesk(c[0], c[1], y, fa, 0.6, 1.2, 0.74); stats.items++;
          for (var lp = 0; lp < 5; lp++) putM(MD.laptop(lp === 4 ? 1 : 2), c[0] + Sd[0] * 0.25, c[1] + Sd[1] * 0.25, y + 0.74 + lp * 0.025, fa + (lp % 2) * 0.1);
          putM(MD.flatMon(true), c[0] - F[0] * 0.05 - Sd[0] * 0.3, c[1] - F[1] * 0.05 - Sd[1] * 0.3, y + 0.74, fa); }, 1.2, 0.6, 0.74, 'bs', 0.5, 0.8);
        if (Lr > 4.5 && Wd > 4 && fits(Lr / 2, 0, 1.8, 0.9, 0.5)) { var tcx = at(o, Lr / 2, 0), tSd = o.f;   // (a big room: a work table down the middle, machines opened up on it)
          putM(MD.steelTable(1.8, 0.9), tcx[0], tcx[1], y, o.a + Math.PI / 2); topAdd(tcx[0], tcx[1], y + 0.9, o.a + Math.PI / 2, 0.9, 1.8); cols.add(tcx[0], tcx[1], 0.9, 0.45, o.a + Math.PI / 2, y, y + 0.9, 7);
          putM(MD.pcTower(true, 0), tcx[0] - tSd[0] * 0.55, tcx[1] - tSd[1] * 0.55, y + 0.9, o.a); putM(MD.laptop(1), tcx[0] + tSd[0] * 0.1, tcx[1] + tSd[1] * 0.1, y + 0.9, o.a + Math.PI);
          putM(MD.partsBox(1), tcx[0] + tSd[0] * 0.6, tcx[1] + tSd[1] * 0.6, y + 0.9, o.a + 0.3); putM(MD.screwKit(), tcx[0] - tSd[0] * 0.05 + o.s[0] * 0.25, tcx[1] - tSd[1] * 0.05 + o.s[1] * 0.25, y + 0.9, o.a); }
        if (techAt) (BC.__techSpots = BC.__techSpots || []).push({ x: techAt[0], y: techAt[1], z: techAt[2], ry: techAt[3], room: rmName });
      } else if (kind === 'prep') {   // (v269) the science prep room: benches round the walls with dark resin tops, sinks let into them, a fume cupboard,
        //  tall shelving of reagent bottles, the lab fridge, trolleys of glassware ready for lessons, a bench island down the middle
        var DTOP = hex('#2f3337'), BODY2 = hex('#e6e4de'), nSk = 0;
        alongWall(function (c, fa) { putM(MD.fumeCupboard(), c[0], c[1], y, fa); }, 1.26, 0.82, 2.4, 'bs', 0.8, 1.0);
        for (var k22 = 0; k22 < 4; k22++) if (!alongWall(function (c, fa) { putM(MD.shelving(1.0, 2.0, 0.42, 5, k22 + 130, 'bottles'), c[0], c[1], y, fa); }, 1.0, 0.42, 2.0, 'bs', 0.8, 0.8)) break;
        alongWall(function (c, fa) { putM(MD.fridge(), c[0], c[1], y, fa); }, 0.72, 0.8, 2.03, 'bs', 0.8, 0.8);
        for (var k23 = 0; k23 < 10; k23++) if (!alongWall(function (c, fa, F, uu, vv) { var sk = nSk < 2 && k23 % 3 === 0; cabinet(o, uu, vv, 0.64, 0.64, y, 0.9, BODY2, DTOP, sk ? 0.2 : 0);
            if (sk) { putM(MD.kitchenSink(), c[0], c[1], y + 0.9, fa); nSk++; } else putM(MD.labware(k23 + Math.round(c[0])), c[0], c[1], y + 0.9, fa, null, 0.55); }, 0.66, 0.66, 0.9, 'bs', 0.8, 0.9)) break;
        if (Lr > 5 && Wd > 4.5 && fits(Lr / 2, 0, 1.3, Math.min(3.6, Lr - 3.2), 0.4)) { var il = Math.min(3.6, Lr - 3.2); cabinet(o, Lr / 2, 0, 1.3, il, y, 0.9, BODY2, DTOP); var ic2 = at(o, Lr / 2, 0);
          putM(MD.labware(77), ic2[0], ic2[1], y + 0.9, o.a + Math.PI / 2); [-1, 1].forEach(function (e) { stool(o, Lr / 2 + e * (il / 2 + 0.35), 0, y, 0.65); }); }
        for (var k24 = 0; k24 < 2; k24++) { var tu = 1.0 + k24 * 1.2, tv = Wd / 2 - 1.3; if (fitsW(tu, -tv + 0.4, 0.6, 0.95)) { var tc2 = at(o, tu, -tv + 0.4); putM(MD.steelTable(0.9, 0.5), tc2[0], tc2[1], y, o.a + Math.PI / 2); putM(MD.labware(k24 + 90), tc2[0], tc2[1], y + 0.9, o.a + Math.PI / 2, null, 0.8); cols.add(tc2[0], tc2[1], 0.3, 0.47, o.a, y, y + 0.9, 7); } }
        seat(o, Lr / 2 - 1.2, 0.8, y, name, 'office');
      } else if (kind === 'store' || kind === 'coldstore') {   // (v269) steel shelving round the walls, loaded with boxes, crates and files; the middle clear to get at it
        for (var k7 = 0; k7 < 10; k7++) if (!alongWall(function (c, fa) { putM(MD.shelving(1.2, 2.0, 0.45, 5, k7 * 3 + Math.round(c[0] * 7), kind === 'coldstore' ? 'crates' : ''), c[0], c[1], y, fa); }, 1.2, 0.45, 2.0, 'bs', 0.35, 0.5)) break;
        if (kind === 'coldstore') alongWall(function (c, fa) { putM(MD.fridge(), c[0], c[1], y, fa); }, 0.7, 0.8, 2.03, 's', 0.35, 0.5);
      } else if (kind === 'chairstore' || kind === 'hall') {   // the hall's chairs, stacked nine high on their dollies
        var nS = 0, mS = kind === 'hall' ? 6 : 10;
        function stackAt(c, a2, k8) { putM(MD.chairDolly(), c[0], c[1], y, a2); for (var j = 0; j < 8; j++) placeChair(c[0], c[1], y + 0.09 + j * 0.065, a2, CHAIRS[k8 % 4]); }
        if (kind === 'chairstore') { for (var su = 0.55; su < Lr - 0.35 && nS < mS; su += 0.62) for (var sv = -Wd / 2 + 0.42; sv < Wd / 2 - 0.35 && nS < mS; sv += 0.6) { if (!fitsW(su, sv, 0.52, 0.55)) continue;
            var cS = at(o, su, sv); stackAt(cS, o.a + Math.PI / 2, nS); cols.add(cS[0], cS[1], 0.26, 0.27, o.a, y, y + 1.5, 7); nS++; } }
        else { for (var k9 = 0; k9 < mS; k9++) if (!alongWall(function (c, fa) { stackAt(c, fa, k9); }, 0.55, 0.55, 1.5, 'b', 1.0)) break;
          alongWall(function (c, fa) { putM(MD.piano(), c[0], c[1], y, fa); }, 1.5, 0.62, 1.3, 's', 2.0, 0.8); }
      } else if (kind === 'deskstore') {   // the dining and exam tables, stacked in pairs top to top, in rows
        var nT = 0; for (var tu = 0.7; tu < Lr - 0.45 && nT < 12; tu += 0.95) for (var tv = -Wd / 2 + 0.8; tv < Wd / 2 - 0.75 && nT < 12; tv += 1.45) { if (!fitsW(tu, tv, 1.25, 0.8)) continue;
          var cT = at(o, tu, tv); placeDesk(cT[0], cT[1], y, o.a, 1.2, 0.75, 0.74, hex('#d9c7a6'));
          FB.add(MD.rbox(1.2, 0.025, 0.75, 0.008, 1), M4.trs(cT[0], y + 0.74, cT[1], o.a, 1, 1, 1), hex('#d9c7a6'), MT.veneer); FB.add(MD.deskFrame(0.75, 1.2, 0.74), M4.trs(cT[0], y + 0.765 + 0.715, cT[1], o.a, 1, 1, 1, Math.PI, 0), FRAMEC, MT.metal);
          cols.add(cT[0], cT[1], 0.6, 0.37, o.a, y, y + 1.5, 7); nT++; }
      } else if (kind === 'matstore' || kind === 'gymstore') {   // the PE stores: gym mats in high stacks, the vaulting box, benches, a cage of balls
        function mats(c, a2) { for (var j = 0; j < 10; j++) FB.add(MD.rbox(1.8, 0.045, 0.9, 0.02, 1), M4.trs(c[0], y + j * 0.047, c[1], a2 + (j % 3 - 1) * 0.02, 1, 1, 1), hex(j % 2 ? '#2f5d9a' : '#28518a'), MT.fabric); stats.items++; }
        if (kind === 'matstore') { for (var km = 0; km < 4; km++) if (!alongWall(function (c, fa) { mats(c, fa); }, 0.95, 1.85, 0.5, 'bs', 0.3, 0.4)) break; }
        else { alongWall(function (c, fa) { putM(MD.vaultBox(), c[0], c[1], y, fa + Math.PI / 2); }, 1.55, 0.65, 1.0, 'bs', 0.3, 0.4);
          alongWall(function (c, fa) { putM(MD.ballCage(), c[0], c[1], y, fa); }, 0.9, 0.65, 1.0, 'bs', 0.3, 0.4);
          alongWall(function (c, fa) { putM(MD.gymBench(2.8), c[0], c[1], y, fa); putM(MD.gymBench(2.8), c[0], c[1], y + 0.33, fa); }, 2.85, 0.38, 0.66, 'bs', 0.3, 0.4);
          alongWall(function (c, fa) { mats(c, fa); }, 0.95, 1.85, 0.5, 'bs', 0.3, 0.4);
          for (var k10 = 0; k10 < 3; k10++) if (!alongWall(function (c, fa) { putM(MD.shelving(1.2, 2.0, 0.45, 5, k10 + 40, 'crates'), c[0], c[1], y, fa); }, 1.2, 0.45, 2.0, 'bs', 0.3, 0.4)) break; }
      } else if (kind === 'cleaner') {   // the cleaners' store: the cleaning trolley, a mop bucket, a deep sink, shelving of supplies
        alongWall(function (c, fa) { putM(MD.cleanTrolley(), c[0], c[1], y, fa); }, 0.95, 0.52, 1.0, 'bs', 0.2, 0.3);
        alongWall(function (c, fa) { putM(MD.mopBucket(), c[0], c[1], y, fa); }, 0.5, 0.5, 0.4, 'bs', 0.2, 0.2);
        alongWall(function (c, fa, F, uu, vv) { cabinet(o, uu, vv, 0.62, 0.62, y, 0.9, WHITE, GREYT, 0.2); putM(MD.kitchenSink(), c[0], c[1], y + 0.9, fa); }, 0.64, 0.64, 0.9, 'bs', 0.2, 0.3);
        for (var k11 = 0; k11 < 3; k11++) if (!alongWall(function (c, fa) { putM(MD.shelving(1.0, 1.9, 0.4, 5, k11 + 70), c[0], c[1], y, fa); }, 1.0, 0.4, 1.9, 'bs', 0.2, 0.3)) break;
      } else if (kind === 'kiln') {   // the kiln, its controller on its side, shelves of pots waiting for their firing
        alongWall(function (c, fa) { putM(MD.kiln(), c[0], c[1], y, fa); }, 1.0, 1.0, 1.25, 'bs', 0.2, 0.5);
        alongWall(function (c, fa) { putM(MD.shelving(1.0, 1.9, 0.45, 5, 90), c[0], c[1], y, fa); }, 1.0, 0.45, 1.9, 'bs', 0.2, 0.4);
      } else if (kind === 'darkroom') {   // benches with enlargers and their trays, a red safelight over each
        for (var k12 = 0; k12 < 4; k12++) if (!alongWall(function (c, fa, F) { putM(MD.steelTable(1.6, 0.7), c[0], c[1], y, fa); putM(MD.enlarger(), c[0] - F[0] * 0.08, c[1] - F[1] * 0.08, y + 0.9, fa);
            FB.add(MD.rbox(0.12, 0.08, 0.16, 0.02, 1), M4.trs(c[0] - F[0] * 0.3, y + 2.1, c[1] - F[1] * 0.3, fa, 1, 1, 1), hex('#ff2a12', 0.95), MT.paint); }, 1.6, 0.7, 0.9, 'bs', 0.2, 0.7)) break;
      } else if (kind === 'server') {   // the comms cabinets, their lights winking behind the glass doors
        for (var k13 = 0; k13 < 3; k13++) if (!alongWall(function (c, fa) { putM(MD.rack(), c[0], c[1], y, fa); }, 0.62, 1.0, 2.0, 'bs', 0.1, 0.6)) break;
      } else if (kind === 'grounds') {   // the grounds staff's workshop: a bench and its tools, shelving, the bins of grit and salt
        alongWall(function (c, fa) { putM(MD.workbench(1.8, 0.7, 0.9), c[0], c[1], y, fa); }, 1.8, 0.7, 0.9, 'bs', 0.5, 0.8);
        for (var k14 = 0; k14 < 4; k14++) if (!alongWall(function (c, fa) { putM(MD.shelving(1.2, 2.0, 0.45, 5, k14 + 110), c[0], c[1], y, fa); }, 1.2, 0.45, 2.0, 'bs', 0.5, 0.6)) break;
        alongWall(function (c, fa) { putM(MD.euroBin(), c[0], c[1], y, fa, { body: '#c9a227', lid: '#b38f1f' }); }, 1.3, 1.05, 1.3, 'bs', 0.5, 0.6);
      } else if (kind === 'bins') {   // the bin store: a row of four-wheeled 1100-litre bins - general waste, recycling, food
        var BINC = [['#2a2c2f', '#1f2123'], ['#2f5d9a', '#28518a'], ['#2f6b3a', '#2a5c33'], ['#7a7f86', '#6a6f75']];
        for (var k15 = 0; k15 < 8; k15++) if (!alongWall(function (c, fa) { putM(MD.euroBin(), c[0], c[1], y, fa, { body: BINC[k15 % 4][0], lid: BINC[k15 % 4][1] }); }, 1.3, 1.05, 1.3, 'bs', 0.3, 0.6)) break;
      } else if (kind === 'shower') {   // showers along the walls: valve, riser and head every 0.9 m
        [-1, 1].forEach(function (sd) { for (var uS = 0.5; uS < Lr - 0.4; uS += 0.9) { var vS = sd * (Wd / 2 - 0.03), pS = at(o, uS, sd * (Wd / 2 - 0.1)), pW = at(o, uS, sd * (Wd / 2 + 0.06));
          if (!solid(pW[0], pW[1], y, false) || solid(pS[0], pS[1], y, false) || doorZone(pS[0], pS[1], y)) continue;
          var pS2 = at(o, uS, vS); putM(MD.shower(), pS2[0], pS2[1], y, Math.atan2(sd * o.s[1], -sd * o.s[0])); } });
      } else if (kind === 'recording') {   // the recording studio: the mixing desk, its monitor speakers, a microphone on its stand, foam on the walls
        alongWall(function (c, fa, F) { placeDesk(c[0], c[1], y, fa, 0.75, 1.6, 0.74); putM(MD.mixingDesk(), c[0] + F[0] * 0.02, c[1] + F[1] * 0.02, y + 0.74, fa);
          var Sd = [-F[1], F[0]]; [-1, 1].forEach(function (e) { putM(MD.speaker(), c[0] - F[0] * 0.2 + Sd[0] * e * 0.62, c[1] - F[1] * 0.2 + Sd[1] * e * 0.62, y + 0.74, fa); });
          placeTask(c[0] + F[0] * 0.75, c[1] + F[1] * 0.75, y, fa + Math.PI); }, 1.6, 0.75, 0.74, 'bs', 0.3, 0.8);
        var mc = at(o, Lr / 2, 0); if (fitsW(Lr / 2, 0, 0.7, 0.7)) putM(MD.micStand(), mc[0], mc[1], y, o.a);
        [-1, 1].forEach(function (sd) { for (var uA = 0.8; uA < Lr - 0.5; uA += 0.9) { var pA = at(o, uA, sd * (Wd / 2 - 0.03)), pW2 = at(o, uA, sd * (Wd / 2 + 0.12)); if (!solid(pW2[0], pW2[1], y + 1.0, false) || solid(pA[0], pA[1], y + 1.2, false)) continue;
          FB.add(MD.rbox(0.05, 0.6, 0.6, 0.015, 1), M4.trs(pA[0], y + 1.1, pA[1], o.a, 1, 1, 1), hex(uA % 1.8 < 0.9 ? '#2b2e33' : '#3a3536'), MT.fabric); } });
      } else if (kind === 'gym') {   // the gymnasium and sports hall: benches along the walls, a stack of mats; wall bars in the gymnasium
        for (var k16 = 0; k16 < 4; k16++) if (!alongWall(function (c, fa) { putM(MD.gymBench(3.6), c[0], c[1], y, fa); }, 3.6, 0.4, 0.33, 's', 2.0, 0.6)) break;
        if (/gymnasium/i.test(rmName + name)) alongWall(function (c, fa) { putM(MD.wallBars(4), c[0], c[1], y, fa); }, 3.6, 0.12, 2.6, 'b', 1.0, 0.6);
        alongWall(function (c, fa) { for (var j = 0; j < 8; j++) FB.add(MD.rbox(1.8, 0.045, 0.9, 0.02, 1), M4.trs(c[0], y + j * 0.047, c[1], fa + Math.PI / 2, 1, 1, 1), hex(j % 2 ? '#2f5d9a' : '#28518a'), MT.fabric); }, 1.85, 0.95, 0.4, 'b', 1.0, 0.5);
      } else if (kind === 'foyer') {   // the foyer and display: pupils' work on white plinths round the walls, a plant or two
        // (v270: only where the floor opens out in front - never in a corridor's width, nor by a doorway: they had stood in the music
        //  corridor's way)
        var opaque = function (x, z) { return cols.near(x, z).some(function (k) { if (k.kind !== 1 || k.y0 > y + 1.2 || k.y1 < y + 1.2) return false; var l = cols.local(k, x, z); return Math.abs(l[0]) <= k.hw + 0.05 && Math.abs(l[1]) <= k.hd + 0.05; }); };
        var roomy = function (c, F) { return opaque(c[0] - F[0] * 0.45, c[1] - F[1] * 0.45) && ray(c[0] + F[0] * 0.3, c[1] + F[1] * 0.3, y, F[0], F[1]) > 3.0 && !doorZone(c[0] + F[0] * 0.9, c[1] + F[1] * 0.9, y) && [-1, 1].every(function (e) { return ray(c[0] + F[0] * 0.5, c[1] + F[1] * 0.5, y, -F[1] * e, F[0] * e) > 1.2; }); };
        for (var k17 = 0; k17 < 6; k17++) if (!alongWall(function (c, fa) { putM(MD.plinth(k17 % 3), c[0], c[1], y, fa + k17); }, 0.55, 0.55, 1.3, 'bs', 0.8, 0.8, roomy)) break;
        for (var k18 = 0; k18 < 2; k18++) alongWall(function (c) { plantAt(c[0], c[1], y, k18 * 5 + 1); }, 0.5, 0.5, 1.4, 'bs', 0.8, 0.6, roomy);
      }
      if (kind === 'reception') {   // the reception counter behind the hatch: a desk along the screen, monitor and chair
        (S.parts || []).forEach(function (part) { var W = info.parts[part.id].W; part.levels.forEach(function (L) { if (Math.abs(L.y - y) > 0.3) return;
          (L.hatches || []).forEach(function (h) { var c = W((h[0] + h[2]) / 2, (h[1] + h[3]) / 2); if (Math.hypot(c[0] - cx, c[1] - cz) > 9) return;
            var hv = (h[3] - h[1]) > (h[2] - h[0]), pa = part.ang || 0, nx = Math.cos(hv ? pa : pa - Math.PI / 2), nz = -Math.sin(hv ? pa : pa - Math.PI / 2);
            if ((cx - c[0]) * nx + (cz - c[1]) * nz < 0) { nx = -nx; nz = -nz; }   // into the office
            var q = { x: c[0], z: c[1], f: [nx, nz], s: [-nz, nx] }; q.a = Math.atan2(-q.s[1], q.s[0]);
            var hl = hv ? h[3] - h[1] : h[2] - h[0];   // (the receptionist's desk behind the counter, a monitor and chair at each end)
            // (v281) short of the end nearest the office's door by 1.4 m: run the counter's whole length, it met the desks by the door
            //  and shut the office off - you could get in at the door and no further
            var dEnd = 0, best = 1e9; (L.doors || []).forEach(function (d) { var dc = W((d[0] + d[2]) / 2, (d[1] + d[3]) / 2); [-1, 1].forEach(function (sg) {
              var ex = c[0] + q.s[0] * sg * hl / 2, ez = c[1] + q.s[1] * sg * hl / 2, dd = Math.hypot(dc[0] - ex, dc[1] - ez); if (dd < best && dd < 3) { best = dd; dEnd = sg; } }); });
            var dl = Math.max(1.2, hl - (dEnd ? 1.6 : 0.4)), dv = dEnd ? -dEnd * (hl - dl) / 2 + dEnd * 0.2 : 0;
            cabinet(q, 0.75, dv, dl, 0.7, y, 0.75, WHITE, WOOD);
            (dl > 2.2 ? [dv - dl / 4, dv + dl / 4] : [dv]).forEach(function (vv, i) { monitor(q, 0.8, vv, y, 1); chair(q, 1.45, vv, y, 1, i); }); }); }); });
      }
      if (stats.items === n0 && kind !== 'cloaks' && kind !== 'changing' && kind !== 'kitchen' && !KITS.test(kind)) {   // (a small room the layout left empty: one desk and a chair)
        var uu = Math.max(0.7, Math.min(Lr / 2, Lr - 0.9));
        var dq0 = at(o, uu, 0), narrow = ray(dq0[0], dq0[1], y, o.s[0], o.s[1]) + ray(dq0[0], dq0[1], y, -o.s[0], -o.s[1]) < 2.4;   // (a "room" that is really a stretch of corridor gets no desk)
        if (!narrow && fits(uu, 0, 1.2, 1.3, 0.02)) { table(o, uu, 0, 1.2, 0.6, y, 0.72); if (kind === 'office' || kind === 'reception') monitor(o, uu - 0.1, 0, y, 1); chair(o, uu + 0.5, 0, y, 1, ci++); seat(o, uu + 0.55, 0, y, name, kind); }
      }
      // ---- cosy cartoon touches (as in Pokemon Let's Go's rooms): a leafy plant in each back corner, a low bookcase of bright books
      //      on the back wall, a round rug in the offices and staff room ----
      if (/^(class|ict|lab|art|music|staff|hekitchen|workshop|library)$/.test(kind)) alongWall(function (c, fa) { putM(MD.recycleBins(), c[0], c[1], y, fa); }, 1.06, 0.44, 0.84, 'sb', 0.9, 0.6);   // (v269: the room's general waste, paper and cans bins)
      if (/^(class|ict|office|staff|library|board|group|music|lab|art|chill)$/.test(kind)) {   // (v270: not Systems and Design - an open studio in the hub, its 'corners' out in the hub's way)
        var POTS = ['#e2725b', '#f2c14e', '#4aa3df', '#ffffff', '#ff9ff3'].map(hex), GRN = ['#4caf50', '#66bb6a', '#2e9e5b'].map(hex);
        [[Lr - 0.45, Wd / 2 - 0.45], [Lr - 0.45, -(Wd / 2 - 0.45)], [0.55, Wd / 2 - 0.45]].forEach(function (q, qi) { if (qi === 2 && Lr < 8) return; if (!fits(q[0], q[1], 0.5, 0.5, 0.02)) return;
          var c = at(o, q[0], q[1]), pc = POTS[(ci + qi) % 5];
          if (!cols.near(c[0], c[1]).some(function (k2) { if ((k2.kind !== 3 && k2.kind !== 4) || k2.y0 < y + 2 || k2.y0 > y + 9) return false; var l = cols.local(k2, c[0], c[1]); return Math.abs(l[0]) <= k2.hw && Math.abs(l[1]) <= k2.hd; })) return;   // (indoors only - a ceiling over it: a corner the rays put out on a terrace gets no pot)
          var lx0 = o.lx, lz0 = o.lz, dl = Math.hypot(c[0] - lx0, c[1] - lz0); for (var tt = 0.3; tt < dl - 0.3; tt += 0.15) if (solid(lx0 + (c[0] - lx0) * tt / dl, lz0 + (c[1] - lz0) * tt / dl, y, false)) return;   // (nor through a wall or a pane from the room's own label)
          if (ray(c[0], c[1], y, o.f[0], o.f[1]) + ray(c[0], c[1], y, -o.f[0], -o.f[1]) < 2.6 || ray(c[0], c[1], y, o.s[0], o.s[1]) + ray(c[0], c[1], y, -o.s[0], -o.s[1]) < 2.6) return;   // (nor in a passage)
          var pp = plantAt(c[0], c[1], y, ci * 3 + qi + Math.round(Math.abs(c[0] * 7 + c[1] * 3)), o.lx, o.lz);   // (v269: a real plant, grown leaf by leaf, in a glazed pot)
          if (pp) { cols.add(pp[0], pp[1], 0.24, 0.24, 0, y, y + 1.2, 7); stats.items++; } });
        if (/^(class|library|office|group|staff)$/.test(kind) && Wd > 4) { var bw = Math.min(2.4, Wd * 0.35), bu = Lr - 0.25;
          if (fits(bu, 0, bw, 0.34, 0.02)) { var lb = at(o, bu, 0); putM(MD.bookcase(bw, 0.95, 0.34, ci + Math.round(lb[0] * 3)), lb[0], lb[1], y, Math.atan2(o.f[1], -o.f[0]), { body: '#d8b483' });   // (v269: a real low bookcase, its books every size)
            cols.add(lb[0], lb[1], bw / 2, 0.17, o.a, y, y + 0.95, 7); } }
        if (/^(office|staff|board|chill)$/.test(kind) && kind !== 'chill') { var rc = at(o, Lr / 2, 0), rr = Math.min(Lr, Wd) * 0.55;
          FB.add(P.cyl(28, 1, 1, true), M4.trs(rc[0], y + 0.018, rc[1], 0, rr, 0.01, rr), hex('#f6c35b'), MT.carpet);
          FB.add(P.cyl(28, 1, 1, true), M4.trs(rc[0], y + 0.022, rc[1], 0, rr * 0.7, 0.01, rr * 0.7), hex('#f08a5d'), MT.carpet); }
      }
      RMlog.n = stats.items - n0;
    });
    // the worktops, counters and machines the Level 00 / 01 drawings show in the parts of rooms that no room's rectangle covers (the
    //  arm of an L-shaped room - the Staff Room's long counter, say): each put down where it is drawn, if that spot is a room's floor
    //  and clear of walls, panes and the furniture already there
    (function () { var LEFT = 0;
      CURROOM = null; [['L00', 0], ['L01', 4.15]].forEach(function (LV) { var y = LV[1], L = BC.FURN_PLAN && BC.FURN_PLAN[LV[0]]; if (!L) return;
        var onFloor = function (x, z) { return cols.near(x, z).some(function (c) { if (c.kind !== 3 || Math.abs(c.y1 - y) > 0.08) return false; var l = cols.local(c, x, z); return Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd; }); };
        var inCirc = function (x, z) { return (S.rooms || []).some(function (r) { var b = r[4]; return b && Math.abs(r[2] - y) < 0.3 && x > b[0] && x < b[2] && z > b[1] && z < b[3] && /corridor|circulation|lobby|stair|street/i.test(r[3]); }); };
        // (tables and their chairs that no room's frame took - a study area tagged with no extent, the 6th Form Annex say: as drawn)
        var TT = [];
        var studyAt = function (x, z) { var best = null, bd = 6; (S.rooms || []).forEach(function (r) { if (Math.abs(r[2] - y) > 0.3) return; var d = Math.hypot(r[0] - x, r[1] - z); if (d < bd) { bd = d; best = r; } });
          if (best && /annex|study|common room|office|resource/i.test(best[3]) && !/general office|reprograph/i.test(best[3])) return true;   // (and the offices and resource rooms: a desk drawn in the part of the room its frame missed)
          // (or a room the frame-finder could not size - its tag garbled, its outline odd: it takes the drawing's pieces as they stand)
          return (BC.__fdrop || []).some(function (d) { return Math.abs(d[3] - y) < 0.3 && Math.hypot(d[1] - x, d[2] - z) < Math.max(4, Math.sqrt(+d[7] || 10)) && !/wc|cloak/i.test(d[0]); }); };
        L.forEach(function (t) { if (t.__u || (t[0] !== 't' && t[0] !== 'b')) return; if (!onFloor(t[1], t[2]) || inCirc(t[1], t[2]) || !studyAt(t[1], t[2])) return;
          var a = Math.atan2(-Math.sin(t[5]), Math.cos(t[5]));
          if (pieceInDoor(t[1], t[2], y, a, t[3], t[4]) || solid(t[1], t[2], y, true)) return;
          bx(t[1], t[2], y + 0.68, y + 0.72, a, t[3], t[4], WOOD, MT.veneer);
          [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { var u = e[0] * (t[3] / 2 - 0.06), v = e[1] * (t[4] / 2 - 0.06); bx(t[1] + u * Math.cos(a) + v * Math.sin(a), t[2] - u * Math.sin(a) + v * Math.cos(a), y, y + 0.68, a, 0.04, 0.04, LEG, MT.metal); });
          cols.add(t[1], t[2], Math.max(0.12, t[3] / 2 - 0.1), Math.max(0.12, t[4] / 2 - 0.1), a, y, y + 0.72, 7); t.__u = 1; TT.push(t); LEFT++; (BC.__leftT = BC.__leftT || []).push([t[1], t[2], y]); });
        L.forEach(function (t) { if (t.__u || t[0] !== 'c') return; var nb = null, nd = 1.0;
          TT.forEach(function (q) { var dd = Math.hypot(q[1] - t[1], q[2] - t[2]) - Math.min(q[3], q[4]) / 2; if (dd < nd) { nd = dd; nb = q; } });
          if (!nb || !onFloor(t[1], t[2]) || solid(t[1], t[2], y, true)) return;
          var ca2 = Math.cos(nb[5]), sa2 = Math.sin(nb[5]), dx = t[1] - nb[1], dz = t[2] - nb[2], uu = Math.max(-nb[3] / 2, Math.min(nb[3] / 2, dx * ca2 + dz * sa2)), vv = Math.max(-nb[4] / 2, Math.min(nb[4] / 2, -dx * sa2 + dz * ca2));
          var px = nb[1] + uu * ca2 - vv * sa2, pz = nb[2] + uu * sa2 + vv * ca2, fx = px - t[1], fz = pz - t[2];
          chairAt(t[1], t[2], y, Math.atan2(-fz, fx)); t.__u = 1; t.__ch = 1; nb.__ch = 1; LEFT++; });
        TT.forEach(function (q) { if (q.__ch) return;   // (a table drawn without its chairs: chairs down both long sides, facing it)
          var ca2 = Math.cos(q[5]), sa2 = Math.sin(q[5]), n2 = Math.max(1, Math.floor(q[3] / 0.6));
          [-1, 1].forEach(function (e) { for (var k2 = 0; k2 < n2; k2++) { var uu = (k2 - (n2 - 1) / 2) * (q[3] / n2), vv = e * (q[4] / 2 + 0.32);
            var px = q[1] + uu * ca2 - vv * sa2, pz = q[2] + uu * sa2 + vv * ca2; if (!onFloor(px, pz) || solid(px, pz, y, true)) continue;
            chairAt(px, pz, y, Math.atan2(-(q[2] - pz), q[1] - px)); LEFT++; } }); });
        L.forEach(function (t) { if (t.__u || (t[0] !== 'u' && t[0] !== 'm')) return;
          var inRoom = (S.rooms || []).some(function (r) { var b = r[4]; return Math.abs(r[2] - y) < 0.3 && (b ? (t[1] > b[0] && t[1] < b[2] && t[2] > b[1] && t[2] < b[3]) : Math.hypot(t[1] - r[0], t[2] - r[1]) < Math.sqrt(r[5] || 10) + 1.5) && !/corridor|circulation|lobby|stair/i.test(r[3]); });
          if (!inRoom || !onFloor(t[1], t[2])) return;
          var a = Math.atan2(-Math.sin(t[5]), Math.cos(t[5])), ca = Math.cos(t[5]), sa = Math.sin(t[5]), clear = true;
          [-0.45, 0, 0.45].forEach(function (e) { [-0.3, 0.3].forEach(function (g) { var px = t[1] + ca * e * t[3] - sa * g * t[4], pz = t[2] + sa * e * t[3] + ca * g * t[4]; if (solid(px, pz, y, true)) clear = false; }); });
          if (pieceInDoor(t[1], t[2], y, a, t[3], Math.min(0.75, t[4]))) clear = false;   // (never across a doorway)
          if (clear) { var hw2 = (t[0] === 'm' ? Math.max(0.5, t[3]) : t[3]) / 2 - 0.01, hd2 = (t[0] === 'm' ? Math.max(0.5, t[4]) : Math.min(0.75, t[4])) / 2 - 0.01, pc2 = [[-hw2, -hd2], [hw2, -hd2], [hw2, hd2], [-hw2, hd2]].map(function (q) { return [t[1] + q[0] * ca - q[1] * sa, t[2] + q[0] * sa + q[1] * ca]; });
            for (var pk = 0; pk < 4 && clear; pk++) if (across(pc2[pk][0], pc2[pk][1], pc2[(pk + 1) % 4][0], pc2[(pk + 1) % 4][1], y)) clear = false; }   // (v303: nor with its ends through a wall or a pane)
          if (!clear) return;
          if (t[0] === 'm') { bx(t[1], t[2], y, y + 0.95, a, Math.max(0.5, t[3]), Math.max(0.5, t[4]), hex('#d9dadc'), MT.paint); bx(t[1], t[2], y + 0.95, y + 1.0, a, Math.max(0.5, t[3]) - 0.04, Math.max(0.5, t[4]) - 0.04, DARK, MT.paint); cols.add(t[1], t[2], Math.max(0.25, t[3] / 2), Math.max(0.25, t[4] / 2), a, y, y + 1.0, 7); COPIERS.push([t[1], t[2], y, a, 1.0]); }
          else { bx(t[1], t[2], y, y + 0.87, a, t[3], Math.min(0.75, t[4]), WHITE, MT.paint); bx(t[1], t[2], y + 0.87, y + 0.9, a, t[3] + 0.02, Math.min(0.75, t[4]) + 0.02, GREYT, MT.tile); cols.add(t[1], t[2], t[3] / 2, Math.min(0.75, t[4]) / 2, a, y, y + 0.9, 7); }
          t.__u = 1; LEFT++; }); });
      (BC.__furn = BC.__furn || []).push({ name: '(plan pieces outside the rooms\' frames)', kind: 'left', x: 0, z: 0, y: 0, n: LEFT, plan: LEFT });
    })();
    // the Computer Graphics room (Level 01), the Mac room, exactly as the Level 01 sheet furnishes it (north wing's frame): runs of
    //  desks with three iMacs each either side of the north and south walls' middle, a desk along each end wall with two iMacs and a
    //  printer, and three tables pushed together in the middle with twelve chairs
    (function () { var nbP = (S.parts || []).filter(function (p) { return p.id === 'nb1'; })[0], Wn = nbP && info.parts.nb1 && info.parts.nb1.W; if (!Wn) return;
      var y = 4.15, A = nbP.ang || 0, WT = hex('#f2f1ee'), AL = hex('#c9ccd0'), SCR = hex('#1a2433', 0.35), DK = hex('#2a2d31');
      function piece(lx, lz, y0, y1, w, d, col, mat, col7, rot) { var p = Wn(lx, lz); FB.add(PRIMS.topSides, M4.trs(p[0], (y0 + y1) / 2, p[1], A + (rot || 0), w, y1 - y0, d), col, mat); if (col7) cols.add(p[0], p[1], w / 2, d / 2, A + (rot || 0), y0, y1, 7); stats.items++; }
      function desk(x0, z0, x1, z1) { var pc = Wn((x0 + x1) / 2, (z0 + z1) / 2); topAdd(pc[0], pc[1], y + 0.74, A, x1 - x0, z1 - z0); piece((x0 + x1) / 2, (z0 + z1) / 2, y + 0.71, y + 0.74, x1 - x0, z1 - z0, WT, MT.veneer, true); piece((x0 + x1) / 2, (z0 + z1) / 2, y, y + 0.71, x1 - x0 - 0.1, 0.04, AL, MT.metal); }
      function imac(lx, lz, fx, fz) {   // facing (fx,fz) in the wing's frame
        var rot = fz !== 0 ? 0 : Math.PI / 2, w = 0.56, q0 = Wn(lx, lz), q1 = Wn(lx + fx, lz + fz), fa = Math.atan2(-(q1[1] - q0[1]), q1[0] - q0[0]), ca = Math.cos(fa), sa = Math.sin(fa);
        MONS.push([q0[0], q0[1], y + 0.74, fa, 'cg']); ONTOP.push([q0[0], q0[1], y + 0.74, 0.1, 0.29, fa], [q0[0] + 0.3 * ca, q0[1] - 0.3 * sa, y + 0.74, 0.075, 0.22, fa]);   // (v303: its screen, for js/play.js)
        piece(lx, lz, y + 0.9, y + 1.33, fz !== 0 ? w : 0.025, fz !== 0 ? 0.025 : w, AL, MT.metal);
        piece(lx + fx * 0.015, lz + fz * 0.015, y + 0.97, y + 1.31, fz !== 0 ? 0.52 : 0.004, fz !== 0 ? 0.004 : 0.52, SCR, MT.paint);
        piece(lx - fx * 0.06, lz - fz * 0.06, y + 0.74, y + 0.9, 0.12, 0.12, AL, MT.metal);
        piece(lx + fx * 0.3, lz + fz * 0.3, y + 0.74, y + 0.755, fz !== 0 ? 0.42 : 0.13, fz !== 0 ? 0.13 : 0.42, WT, MT.paint); }
      function seat(lx, lz, fx, fz, k) { var C2 = CHAIRS[k % 4]; piece(lx, lz, y + 0.43, y + 0.47, 0.42, 0.42, C2, MT.paint); piece(lx - fx * 0.2, lz - fz * 0.2, y + 0.47, y + 0.85, fz !== 0 ? 0.42 : 0.03, fz !== 0 ? 0.03 : 0.42, C2, MT.paint); piece(lx, lz, y, y + 0.43, 0.05, 0.05, LEG, MT.metal); }
      var k = 0;
      [[-26.0, -23.4, [-25.4, -24.5, -23.6]], [-21.3, -18.6, [-20.6, -19.7, -18.8]]].forEach(function (r) {
        desk(r[0], -125.95, r[1], -125.25); r[2].forEach(function (x) { imac(x, -125.65, 0, 1); seat(x, -124.85, 0, -1, k++); }); });
      // (the south-west run stops short of the room's way in from the lobby - the opening in its south wall at x -24.9..-23.9 - so
      //  that the entrance is clear: one iMac there instead of three)
      [[-26.0, -25.1, [-25.55]], [-21.1, -18.3, [-20.4, -19.5, -18.6]]].forEach(function (r) {
        desk(r[0], -121.85, r[1], -121.15); r[2].forEach(function (x) { imac(x, -121.45, 0, -1); seat(x, -122.25, 0, 1, k++); }); });
      desk(-26.85, -125.95, -26.2, -121.85); [-124.0, -123.1].forEach(function (z) { imac(-26.6, z, 1, 0); seat(-25.8, z, -1, 0, k++); });
      desk(-18.3, -125.25, -17.65, -121.15); [-124.0, -123.1].forEach(function (z) { imac(-17.9, z, -1, 0); seat(-18.7, z, 1, 0, k++); });
      [[-26.5, -125.2], [-17.95, -121.9]].forEach(function (q) { var pq = Wn(q[0], q[1]); ONTOP.push([pq[0], pq[1], y + 0.74, 0.25, 0.25, A]); piece(q[0], q[1], y + 0.74, y + 1.05, 0.45, 0.5, hex('#e6e6e2'), MT.paint); piece(q[0], q[1], y + 1.05, y + 1.08, 0.4, 0.3, DK, MT.paint); });   // (printers)
      var pm = Wn(-22.55, -123.8); topAdd(pm[0], pm[1], y + 0.74, A, 4.5, 1.0); piece(-22.55, -123.8, y + 0.71, y + 0.74, 4.5, 1.0, WT, MT.veneer, true); [-24.6, -22.55, -20.5].forEach(function (x) { piece(x, -123.8, y, y + 0.71, 0.05, 0.8, AL, MT.metal); });
      for (var x = -24.4; x <= -20.55; x += 0.77) { seat(x, -124.6, 0, 1, k++); seat(x, -123.0, 0, -1, k++); }
    })();
    // the Kiln Room (Level 01, art department; north wing's frame), as the sheet draws it: the kiln - a 1.05 x 0.6 m box - standing
    //  free in the room, and the bench along its south wall (the room is a locked store: seen through its door)
    (function () { var nbP = (S.parts || []).filter(function (p) { return p.id === 'nb1'; })[0], Wn = nbP && info.parts.nb1 && info.parts.nb1.W; if (!Wn) return;
      var y = 4.15, A = nbP.ang || 0, KS = hex('#9aa0a6'), KD = hex('#4a4f55'), BR = hex('#d8cbb2');
      function piece(lx, lz, y0, y1, w, d, col, mat, col7) { var p = Wn(lx, lz); FB.add(PRIMS.topSides, M4.trs(p[0], (y0 + y1) / 2, p[1], A, w, y1 - y0, d), col, mat); if (col7) cols.add(p[0], p[1], w / 2, d / 2, A, y0, y1, 7); stats.items++; }
      piece(-0.575, -127.9, y, y + 0.08, 0.95, 0.5, KD, MT.metal);                  // (its stand)
      piece(-0.575, -127.9, y + 0.08, y + 0.9, 1.05, 0.6, KS, MT.metal, true);       // the kiln: steel case
      piece(-0.575, -127.9, y + 0.9, y + 0.98, 1.0, 0.56, KD, MT.metal);             //  its lid
      piece(-0.08, -127.58, y + 0.55, y + 0.8, 0.22, 0.04, KD, MT.metal);            //  the controller on its front, with its readout
      piece(-0.08, -127.555, y + 0.7, y + 0.75, 0.14, 0.012, hex('#d23b2a'), MT.paint);
      piece(-0.575, -127.9, y + 0.98, y + 1.4, 0.12, 0.12, KS, MT.metal);           //  the vent flue
      piece(-0.625, -126.7, y + 0.86, y + 0.9, 3.65, 0.42, BR, MT.veneer, true);        // the bench
      piece(-0.625, -126.7, y, y + 0.86, 3.6, 0.38, hex('#cfc8bb'), MT.paint);
    })();
    // Portora House's Ground and First Floors furnished exactly as their sheets draw them (data/ph_furn.js, tools/eis/ph_furn_extract.py):
    //  hexagonal tables with six chairs, round tables, desks and tables at their drawn size and turn, the chairs drawn at them, worktops
    //  in the kitchens, shelves in the library; computers only on the teacher's desk and, in the ICT rooms, on the desks round the walls
    (function () { var PF = BC.PH_FURN; if (!PF) return;
      function floorY(x, z, y) { var best = null, L = cols.near(x, z);
        for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.kind !== 3 && c.kind !== 4) continue; if (c.y1 > y + 0.3 || c.y1 < y - 0.6) continue;
          var l = cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd && (best === null || c.y1 > best)) best = c.y1; }
        return best; }
      function blocked(x, z, y, r) { var L = cols.near(x, z);
        for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.y1 <= y + 0.1 || c.y0 >= y + 1.2) continue; if (c.kind !== 1 && c.kind !== 2 && c.kind !== 5 && c.kind !== 7) continue;
          var l = cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw + r && Math.abs(l[1]) <= c.hd + r) return true; } return false; }
      // (v303) a piece's whole footprint clear of the walls, panes, stairs and chimney breasts - not just its middle: where it runs
      //  into one it is moved straight out from it, the least that clears it (up to 0.45 m), or left out
      function rectHit(x, z, y, a, L, D, h) { var ca = Math.cos(a), sa = Math.sin(a), nL = Math.max(2, Math.ceil(L / 0.05)), nD = Math.max(2, Math.ceil(D / 0.05));
        for (var i = 0; i <= nL; i++) for (var j = 0; j <= nD; j++) { if (i && j && i < nL && j < nD && (i % 4) && (j % 4)) continue; var u = (i / nL - 0.5) * L, v = (j / nD - 0.5) * D, px = x + u * ca + v * sa, pz = z - u * sa + v * ca, Lc = cols.near(px, pz);
          for (var k = 0; k < Lc.length; k++) { var c = Lc[k]; if (c.kind !== 1 && c.kind !== 2 && c.kind !== 5) continue; if (c.y1 <= y + 0.1 || c.y0 >= y + (h || 1.2)) continue; var l = cols.local(c, px, pz); if (Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd) return true; } }
        return false; }
      function rectSettle(x, z, y, a, L, D, h) { if (!rectHit(x, z, y, a, L, D, h)) return [x, z]; var ca = Math.cos(a), sa = Math.sin(a), dirs = [[ca, -sa], [-ca, sa], [sa, ca], [-sa, -ca]];
        for (var t = 0.05; t <= 0.451; t += 0.05) for (var q = 0; q < 4; q++) { var nx = x + dirs[q][0] * t, nz = z + dirs[q][1] * t; if (!rectHit(nx, nz, y, a, L, D, h)) return [nx, nz]; }
        return null; }
      function wallDist(x, z, y) { for (var d = 0.1; d <= 2.6; d += 0.1) for (var q = 0; q < 8; q++) { var a = q * Math.PI / 4, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, L = cols.near(px, pz);
          for (var i = 0; i < L.length; i++) { var c = L[i]; if ((c.kind !== 1 && c.kind !== 2) || c.y0 > y + 1.0 || c.y1 < y + 1.0) continue; var l = cols.local(c, px, pz); if (Math.abs(l[0]) <= c.hw && Math.abs(l[1]) <= c.hd) return d; } }
        return 9; }
      function roomOf(x, z, y) { var best = '', bd = 1e9;
        (BC.PH_LABELS || []).forEach(function (r) { if (Math.abs(r[2] - y) > 0.6) return; var d = Math.hypot(r[0] - x, r[1] - z); if (d < bd && d < 6) { bd = d; best = r[4]; } });   // (v297: the house's own room tags first)
        if (best) return best;
        (S.rooms || []).forEach(function (r) { if (Math.abs(r[2] - y) > 0.6) return; var b = r[4];
          if (b && (x < b[0] - 0.3 || x > b[2] + 0.3 || z < b[1] - 0.3 || z > b[3] + 0.3)) return; var d = Math.hypot(r[0] - x, r[1] - z); if (d < bd) { bd = d; best = r[3]; } });
        return bd < 9 ? best : ''; }
      // (v281) a Georgian house's furniture, not the new build's: dark oak tables and desks on turned wooden legs and pedestals, and
      //  upholstered timber chairs - a curved top rail, two back posts, a padded seat in the room's green or claret
      var TOP = hex('#5e3d26'), DESK = hex('#6b4529'), SHELF = hex('#5a3a22'), BOOKS = [hex('#7a3b33'), hex('#2f4f6f'), hex('#4c6b3c'), hex('#8c7a3f')], n0 = stats.items, ci = 0;
      var LEG = hex('#3d2817'), SEATC = [hex('#2f5d46'), hex('#7a2e34'), hex('#3a4f6e')];
      function legs(x, z, y, h, a, w, d) { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (e) { var u = e[0] * (w / 2 - 0.06), v = e[1] * (d / 2 - 0.06);
        FB.add(PRIMS.sides, M4.trs(x + u * Math.cos(a) + v * Math.sin(a), y + (h - 0.04) / 2, z - u * Math.sin(a) + v * Math.cos(a), a, 0.05, h - 0.04, 0.05), LEG, MT.wood); }); }
      function seat(x, z, y, face) {   // a chair at (x,z) facing the direction 'face' (radians, as M4.trs turns): its back behind it
        var sp9 = rectSettle(x, z, y, face, 0.44, 0.44, 0.98); if (!sp9) return; x = sp9[0]; z = sp9[1];   // (v303: never into a wall or a chimney breast)
        var ca = Math.cos(face), sa = -Math.sin(face), sc = SEATC[(ci++) % 3];
        function at2(u, v) { return [x + ca * u - sa * v, z + sa * u + ca * v]; }   // (u forward, v across)
        [[0.18, 0.19], [0.18, -0.19], [-0.18, 0.19], [-0.18, -0.19]].forEach(function (q) { var c = at2(q[0], q[1]); bx(c[0], c[1], y, y + 0.44, face, 0.04, 0.04, LEG, MT.wood); });
        var c0 = at2(0, 0); bx(c0[0], c0[1], y + 0.42, y + 0.47, face, 0.44, 0.44, LEG, MT.wood); bx(c0[0], c0[1], y + 0.47, y + 0.52, face, 0.4, 0.4, sc, MT.fabric || MT.paint);
        [0.19, -0.19].forEach(function (v) { var c = at2(-0.2, v); bx(c[0], c[1], y + 0.47, y + 0.98, face, 0.04, 0.04, LEG, MT.wood); });
        var cb = at2(-0.2, 0); bx(cb[0], cb[1], y + 0.9, y + 0.98, face, 0.04, 0.44, LEG, MT.wood); bx(cb[0], cb[1], y + 0.62, y + 0.86, face, 0.03, 0.34, sc, MT.fabric || MT.paint);
        }   // (v291: no collider - you pass between the chairs as everywhere else)
      var placed = [];
      Object.keys(PF).forEach(function (yk) { var Y = +yk;
        var items = PF[yk].slice().sort(function (p, q) { return (p[0] === 'c') - (q[0] === 'c'); });
        // (v296) a desk the sheets draw as two thin halves side by side - a library's study desks, a pair of pupils' places - is one
        //  desk with a chair at each side, not two benches
        var used = {}, merged = [];
        items.forEach(function (it, i) { if (used[i]) return; if (it[0] !== 't' || Math.min(it[3], it[4]) > 0.25 || Math.max(it[3], it[4]) > 1.0) { merged.push(it); return; }
          var a0 = -it[5], ca = Math.cos(a0), sa = Math.sin(a0), nx = Math.sin(a0), nz = Math.cos(a0), best = -1, bd = 1;
          items.forEach(function (q, j) { if (j === i || used[j] || q[0] !== 't' || Math.abs(q[5] - it[5]) > 0.05 || Math.min(q[3], q[4]) > 0.25) return;
            var dx = q[1] - it[1], dz = q[2] - it[2], along = dx * ca - dz * sa, across = dx * nx + dz * nz; if (Math.abs(along) < 0.12 && Math.abs(across) < 0.4 && Math.abs(across) < bd) { bd = Math.abs(across); best = j; } });
          if (best < 0) { merged.push(it); return; } used[best] = true; var q = items[best];
          merged.push(['t', (it[1] + q[1]) / 2, (it[2] + q[2]) / 2, it[3], bd + (it[4] + q[4]) / 2, it[5], 'pair']); });
        items = merged;
        items.forEach(function (it) { var k = it[0], x = it[1], z = it[2];
          var y = floorY(x, z, Y); if (y === null) return; var rm = roomOf(x, z, Y);
          if (/\bWC\b|toilet|lift|stair|store|plant|clean/i.test(rm)) return;
          // (v267: an ICT room keeps only what stands along its walls - computers round the edge, nothing in the middle)
          if (/\bict\b|careers|av\/ict|computer/i.test(rm)) { var wd = wallDist(x, z, y), half = k === 'c' ? 0 : Math.min(it[3] || 0, it[4] || 0) / 2;
            if (wd > (k === 'c' ? 1.7 : half + 0.45)) return; }
          if (k === 'h' || k === 'r') { var R2 = it[3], hgt = 0.72; if (k === 'r' && R2 < 0.33) { if (blocked(x, z, y, 0.05)) return;   // (a stool or a pouffe)
              FB.add(P.cyl(14, 1, 1, true), M4.trs(x, y + 0.22, z, 0, R2 * 2, 0.44, R2 * 2), SOFA[ci++ % 3], MT.fabric || MT.paint); cols.add(x, z, R2 * 0.7, R2 * 0.7, 0, y, y + 0.44, 7); stats.items++; return; }
            if (blocked(x, z, y, 0.1)) return; var sr = rectSettle(x, z, y, 0, R2 * 2, R2 * 2, 0.75); if (!sr) return; x = sr[0]; z = sr[1];
            FB.add(P.cyl(k === 'h' ? 6 : 20, 1, 1, true), M4.trs(x, y + hgt - 0.02, z, k === 'h' ? -it[5] : 0, R2 * 2, 0.04, R2 * 2), TOP, MT.veneer);
            FB.add(P.cyl(10, 1, 1, false), M4.trs(x, y + (hgt - 0.04) / 2, z, 0, 0.12, hgt - 0.04, 0.12), LEG, MT.wood);
            [0, 2.094, 4.189].forEach(function (fa) { FB.add(PRIMS.topSides, M4.trs(x + Math.cos(fa) * 0.18, y + 0.05, z - Math.sin(fa) * 0.18, fa, 0.36, 0.06, 0.07), LEG, MT.wood); });   // (a tripod foot)
            cols.add(x, z, R2 * 0.72, R2 * 0.72, 0, y, y + hgt, 7); stats.items += 3; placed.push([x, z, Y, R2]);
            var nC = k === 'h' ? 6 : (R2 > 0.5 ? 4 : 3);
            for (var q = 0; q < nC; q++) { var t = (k === 'h' ? -it[5] + Math.PI / 6 : 0.4) + q * 2 * Math.PI / nC, d = R2 * (k === 'h' ? 0.866 : 1) + 0.28, sx = x + Math.cos(t) * d, sz = z - Math.sin(t) * d;
              if (!blocked(sx, sz, y, 0.05)) seat(sx, sz, y, t + Math.PI); }
            return; }
          var L = it[3], D = it[4], a = -it[5];   // (the sheet's turn: image angle, clockwise; the world's: anticlockwise from +x)
          var a9 = Math.round(a / (Math.PI / 2)) * Math.PI / 2; if (Math.abs(a - a9) < 0.21) a = a9;   // (v267: square to the walls - Portora House stands square to the world)
          if (k === 'c') { if (blocked(x, z, y, 0.02)) return; var sc0 = rectSettle(x, z, y, a, 0.44, 0.44, 0.98); if (!sc0) return; x = sc0[0]; z = sc0[1]; var nb = null, nd = 1.3;
              placed.forEach(function (p) { if (p[2] !== Y) return; var dd = Math.hypot(p[0] - x, p[1] - z) - (p[3] || 0); if (dd < nd) { nd = dd; nb = p; } });
              seat(x, z, y, nb ? Math.atan2(-(nb[1] - z), nb[0] - x) : a); return; }
          if (L < 0.3 || D < 0.12) return;
          var lib = /library/i.test(rm), kit = /kitchen|tea point|servery|cafe|dining/i.test(rm), ict = /\bict\b|careers|av\/ict|computer/i.test(rm);
          if (blocked(x, z, y, -0.05)) return;
          var sp0 = rectSettle(x, z, y, a, L, D, lib && D < 0.6 && L > 0.6 && it[6] !== 'pair' ? 1.9 : 0.9); if (!sp0) return; x = sp0[0]; z = sp0[1];   // (v303)
          if (pieceInDoor(x, z, y, a, L, D)) return;   // (nothing stands in a doorway or across the swing of its door)
          if (lib && D < 0.6 && L > 0.6 && it[6] !== 'pair') {   // a bookcase (v296: the stacks drawn 0.78 m long are bookcases too, not benches)
            bx(x, z, y, y + 1.9, a, L, D, SHELF, MT.wood); for (var sh = 0; sh < 5; sh++) bx(x, z, y + 0.12 + sh * 0.37, y + 0.36 + sh * 0.37, a, L - 0.08, D + 0.02, BOOKS[(sh + ci++) % 4], MT.paint);
            cols.add(x, z, L / 2, D / 2, a, y, y + 1.9, 7); placed.push([x, z, Y, 0]); (BC.PROPS = BC.PROPS || []).push({ k: 'books', x: x, z: z, y: y + 1.0, a: a, L: L, D: D }); return; }
          if (kit) { bx(x, z, y, y + 0.87, a, L, D, WHITE, MT.paint); bx(x, z, y + 0.87, y + 0.9, a, L + 0.02, D + 0.02, GREYT, MT.tile); cols.add(x, z, L / 2, D / 2, a, y, y + 0.9, 7); placed.push([x, z, Y, 0]); return; }
          // a desk or a table
          var hgt2 = 0.72; bx(x, z, y + hgt2 - 0.04, y + hgt2, a, L, D, D < 0.9 && L < 2 ? DESK : TOP, MT.veneer); legs(x, z, y, hgt2 - 0.03, a, L, D);   // (v281: timber, on four wooden legs)
          if (!ict && /principal|vice|secretary|office|bursar/i.test(rm) && Math.max(L, D) >= 1.0 && Math.min(L, D) >= 0.45 && Math.min(L, D) <= 1.2) {   // (v297: an office's desk has its computer on it)
            var dz9 = L >= D, odx = dz9 ? Math.sin(a) : Math.cos(a), odz = dz9 ? Math.cos(a) : -Math.sin(a), dep = Math.min(L, D);   // (its depth: across its shorter side)
            var ows = wallDist(x + odx * 0.6, z + odz * 0.6, y) < wallDist(x - odx * 0.6, z - odz * 0.6, y) ? 1 : -1;   // (the screen faces away from the wall -
            var och = null, ocd = 1.6; PF[yk].forEach(function (q) { if (q[0] !== 'c') return; var dd = Math.hypot(q[1] - x, q[2] - z); if (dd < ocd) { ocd = dd; och = q; } });   //  or, where the sheet draws the chair at it, towards the chair)
            if (och) { var sdot = (och[1] - x) * odx + (och[2] - z) * odz; if (Math.abs(sdot) > 0.15) ows = sdot > 0 ? -1 : 1; }
            var ofa = Math.atan2(odz * ows, -odx * ows);
            placeMonitor(x + odx * ows * (dep / 2 - 0.18), z + odz * ows * (dep / 2 - 0.18), y + hgt2, ofa); placeKeyboard(x - odx * ows * 0.02, z - odz * ows * 0.02, y + hgt2, ofa); }
          if (it[6] !== 'pair' && /study|class|common|prefect/i.test(rm) && Math.max(L, D) <= 1.5 && Math.min(L, D) >= 0.4 && Math.min(L, D) <= 0.85 &&
              !PF[yk].some(function (q) { return q[0] === 'c' && Math.hypot(q[1] - x, q[2] - z) < 1.0; })) {   // (v298: a study desk the sheet draws without its chair gets one)
            var cdz = L >= D, cdx = cdz ? Math.sin(a) : Math.cos(a), cdzz = cdz ? Math.cos(a) : -Math.sin(a), cdep = Math.min(L, D);
            var cs = wallDist(x + cdx * 0.6, z + cdzz * 0.6, y) < wallDist(x - cdx * 0.6, z - cdzz * 0.6, y) ? -1 : 1, chx = x + cdx * cs * (cdep / 2 + 0.3), chz = z + cdzz * cs * (cdep / 2 + 0.3);
            if (!blocked(chx, chz, y, 0.05)) seat(chx, chz, y, Math.atan2(-(z - chz), x - chx)); }
          if (it[6] === 'pair') { var pnx = Math.sin(a), pnz = Math.cos(a); [-1, 1].forEach(function (sd) { var cx2 = x + pnx * sd * (D / 2 + 0.3), cz2 = z + pnz * sd * (D / 2 + 0.3); if (!blocked(cx2, cz2, y, 0.05)) seat(cx2, cz2, y, Math.atan2(-(z - cz2), x - cx2)); }); }
          bx(x, z, y + hgt2 - 0.14, y + hgt2 - 0.04, a, L - 0.1, D - 0.1, LEG, MT.wood);   // (the apron rail under the top)
          cols.add(x, z, Math.max(0.12, L / 2 - 0.05), Math.max(0.12, D / 2 - 0.05), a, y, y + hgt2, 7); placed.push([x, z, Y, Math.min(L, D) / 2]);
          if (ict && L >= 1.4 && D <= 0.9) { var zx = Math.sin(a), zz = Math.cos(a), ws = wallDist(x + zx * 0.6, z + zz * 0.6, y) < wallDist(x - zx * 0.6, z - zz * 0.6, y) ? 1 : -1, fa = ws > 0 ? a + Math.PI / 2 : a - Math.PI / 2;
            for (var m = -L / 2 + 0.45; m <= L / 2 - 0.35; m += 0.85) {   // (computers along a run of desks in an ICT room: screens to the room, the wall behind them)
              var mx = x + Math.cos(a) * m, mz = z - Math.sin(a) * m; placeMonitor(mx + zx * ws * 0.14, mz + zz * ws * 0.14, y + hgt2, fa); placeKeyboard(mx - zx * ws * 0.14, mz - zz * ws * 0.14, y + hgt2, fa); } }
        });
      });
      stats.phFurn = stats.items - n0;
    })();
    // (v285) Portora House's chimneypieces, where its sheets write FIREPLACE (the word sits just off each breast): a white marble
    //  surround - two pilasters, a frieze, a mantel shelf - round a black cast-iron firebox and grate, a slate hearth, a gilt-framed
    //  mirror over it. Each finds its wall by stepping back from the word, so it sits flush whatever the wall's thickness.
    [[-0.47, -13.24, 2.81], [15.76, -14.59, 2.81], [-22.63, -30.34, 7.58], [-2.55, -13.25, 7.58], [-8.78, -12.06, 7.58]].forEach(function (q) {
      var x = q[0], z0 = q[1] + 0.35, y = q[2], t, hit = false;
      for (t = 0; t < 2.4; t += 0.02) if (solid(x, z0 - t, y, false)) { hit = true; break; }
      if (!hit) return;
      var wz = z0 - t + 0.01, MARB = hex('#ece8df'), VEIN = hex('#d9d3c6'), IRON = hex('#1d1d1f'), SLATE = hex('#3b3d40'), GILT = hex('#b8954a');
      function bxz(cx, y0, y1, w, d0, d1, col, mat) { bx(cx, wz + (d0 + d1) / 2, y + y0, y + y1, 0, w, d1 - d0, col, mat); }   // (d: out from the wall face)
      bxz(x, 0, 0.04, 1.9, 0, 0.55, SLATE, MT.tile);   // hearth
      bxz(x, 0.04, 0.95, 0.95, 0, 0.02, IRON, MT.metal);   // the firebox back
      bxz(x, 0.04, 0.12, 0.7, 0.02, 0.3, IRON, MT.metal); bxz(x, 0.12, 0.4, 0.62, 0.25, 0.28, IRON, MT.metal);   // the grate and its front bars
      bxz(x, 0.14, 0.24, 0.5, 0.08, 0.24, hex('#2a2320'), MT.rock);   // (coal in it)
      [-1, 1].forEach(function (sd) { bxz(x + sd * 0.6, 0.04, 1.12, 0.24, 0, 0.16, MARB, MT.paint); bxz(x + sd * 0.6, 0.04, 0.16, 0.3, 0, 0.2, VEIN, MT.paint); });   // pilasters on plinths
      bxz(x, 0.95, 1.12, 1.44, 0, 0.14, MARB, MT.paint); bxz(x, 1.0, 1.07, 0.5, 0.14, 0.15, VEIN, MT.paint);   // frieze and its centre tablet
      bxz(x, 1.12, 1.18, 1.7, 0, 0.22, MARB, MT.paint);   // mantel shelf
      bxz(x, 1.42, 2.42, 1.15, 0, 0.04, GILT, MT.metal); bxz(x, 1.48, 2.36, 1.03, 0.04, 0.045, hex('#c9d3d6', 0.45), MT.glass);   // over-mantel mirror
      [-0.55, 0.55].forEach(function (o) { bxz(x + o, 1.18, 1.36, 0.08, 0.06, 0.14, GILT, MT.metal); });   // (candlesticks)
      bxz(x, 1.18, 1.4, 0.22, 0.05, 0.13, hex('#3a2a1c'), MT.wood);   // (a mantel clock)
      cols.add(x, wz + 0.11, 0.86, 0.11, 0, y, y + 1.2, 7);
    });
    // (v285) and a plaster ceiling rose with a brass pendant in each of its main rooms (not halls, stairs, stores, WCs or kitchens)
    (function () { var L = BC.PH_LABELS; if (!L) return; var BR = hex('#b8954a'), PL = hex('#f2efe8'), SH = hex('#fbf3dc');
      L.forEach(function (r) { var x = r[0], z = r[1], y = r[2], nm = String(r[4] || '');
        if (!(y > 2 && y < 13) || /corridor|lobby|stair|landing|store|wc|toilet|shower|clean|plant|riser|kitchen|tea point|lift|hall|circulation|void|cupboard|duct/i.test(nm)) return;
        var cl = 1e9; cols.near(x, z).forEach(function (k) { if (k.dead || (k.kind !== 3 && k.kind !== 4) || k.y0 < y + 2.6 || k.y0 > y + 8) return; var l = cols.local(k, x, z); if (Math.abs(l[0]) <= k.hw + 0.02 && Math.abs(l[1]) <= k.hd + 0.02 && k.y0 < cl) cl = k.y0; });
        if (cl > 1e8 || cl - y < 2.4) return;
        var c = cl - 0.02;
        if (cl - y < 3.3) {   // (v301: under the top storey's lower ceiling, a flush light - a small rose, a brass ring and an opal glass bowl)
          FB.add(P.cyl(16, 1, 1, true), M4.trs(x, c - 0.015, z, 0, 0.3, 0.03, 0.3), PL, MT.plaster); FB.add(P.cyl(16, 1, 1, true), M4.trs(x, c - 0.05, z, 0, 0.36, 0.03, 0.36), BR, MT.metal);
          FB.add(P.cyl(16, 1, 1, true), M4.trs(x, c - 0.12, z, 0, 0.32, 0.12, 0.32), SH, MT.paint); stats.items += 3; return; }
        FB.add(P.cyl(16, 1, 1, true), M4.trs(x, c - 0.02, z, 0, 0.36, 0.04, 0.36), PL, MT.plaster); FB.add(P.cyl(12, 1, 1, true), M4.trs(x, c - 0.05, z, 0, 0.16, 0.04, 0.16), PL, MT.plaster);
        var b = Math.max(y + 2.75, c - 1.0);
        FB.add(PRIMS.topSides, M4.trs(x, (b + c) / 2, z, 0, 0.015, c - b, 0.015), BR, MT.metal);
        FB.add(P.cyl(10, 1, 1, true), M4.trs(x, b - 0.04, z, 0, 0.1, 0.12, 0.1), BR, MT.metal);
        for (var i = 0; i < 5; i++) { var a = i * 1.2566, ax = Math.cos(a), az = Math.sin(a);
          FB.add(PRIMS.topSides, M4.trs(x + ax * 0.15, b - 0.05, z - az * 0.15, a, 0.3, 0.015, 0.015), BR, MT.metal);
          FB.add(P.cyl(8, 1, 1, true), M4.trs(x + ax * 0.3, b + 0.03, z - az * 0.3, 0, 0.09, 0.13, 0.09), SH, MT.paint); }
        stats.items += 3; });
    })();
    // single pieces where the owner asked for them: [x, z, y, what]
    // (v425: the copier stands in the Staff Room lobby, its back to the lift shaft's wall - the point was 1.4 m further south, inside
    //  the lift shaft itself, where the nearest wall it backed onto was the shaft's far wall)
    [[-45.04, -35.3, 4.15, 'copier']].forEach(function (q) {
      var x = q[0], z = q[1], y = q[2], best = null;   // (backed against the nearest wall)
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (v) { for (var t = 0.1; t < 3; t += 0.05) if (solid(x + v[0] * t, z + v[1] * t, y, false)) { if (!best || t < best.t) best = { t: t, v: v }; break; } });
      var v = best ? best.v : [0, -1], d = best ? Math.max(0, best.t - 0.36) : 0, cx = x + v[0] * d, cz = z + v[1] * d, a = Math.atan2(v[0], v[1]);
      // a floor-standing office copier: cabinet with paper drawers, the glass and lid on top, the control panel at the front, the finisher
      FB.add(PRIMS.topSides, M4.trs(cx, y + 0.45, cz, a, 1.05, 0.9, 0.68), hex('#e6e6e2'), MT.paint);
      for (var k = 0; k < 3; k++) FB.add(PRIMS.topSides, M4.trs(cx - v[0] * 0.345, y + 0.12 + k * 0.22, cz - v[1] * 0.345, a, 0.9, 0.012, 0.01), hex('#9aa0a6'), MT.metal);
      FB.add(PRIMS.topSides, M4.trs(cx, y + 1.0, cz, a, 1.0, 0.2, 0.62), hex('#d4d4cf'), MT.paint);
      FB.add(PRIMS.topSides, M4.trs(cx - v[0] * 0.25 + v[1] * 0.3, y + 1.12, cz - v[1] * 0.25 - v[0] * 0.3, a, 0.28, 0.05, 0.16), hex('#2a2d31'), MT.paint);
      FB.add(PRIMS.topSides, M4.trs(cx - v[0] * 0.26 + v[1] * 0.3, y + 1.15, cz - v[1] * 0.26 - v[0] * 0.3, a, 0.18, 0.01, 0.1), hex('#3a7bd5', 0.6), MT.paint);
      FB.add(PRIMS.topSides, M4.trs(cx - v[1] * 0.68, y + 0.55, cz + v[0] * 0.68, a, 0.32, 0.4, 0.5), hex('#cfcfca'), MT.paint);
      cols.add(cx, cz, 0.53, 0.34, a, y, y + 1.15, 7); stats.items++;
    });
    BC.__DISPQ = DISPQ;   // (put up by js/fitout.js once the corridors' lockers and the signs are in too)
    if (window.console) console.log('furnished rooms', stats.rooms, 'pieces', stats.items);
  };
})(window.BC = window.BC || {});
