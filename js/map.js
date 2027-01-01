/* The map (v234: redrawn so you can see it). Each storey is the school's own plan - the floors and walls from the 1 m grid the
   wayfinding works on (js/wayfind.js) - every department's area in its colour, rooms a shade deeper than the corridors, the walls
   drawn as lines, and one label per department. Zoom in (pinch, the wheel, the + button, or a double tap) and the rooms are named
   with their numbers; drag to look about. Labels never overlap: where two would collide, the less important one waits until you
   zoom in. Below the plan, the departments on that floor: tap one to show it, then let the arrow guide you there (in the game) or
   go straight there. The grounds tab keeps to the places worth going; the infected areas have their own tab. */
(function (BC) {
  'use strict';
  var STOREYS = [[[-4.15], 'B1', 'Lower ground'], [[0], '00', 'Ground floor'], [[4.15, 3.43, 2.55], '01', 'First floor'], [[7.58], '02', 'Portora House top floor'], [999, '🌳', 'Grounds & estate'], [998, '🦠', 'Infected areas']];
  var INF = 5, EST = 4;
  // the grounds and the estate: [label, x, z, y (null: the ground there), icon]
  var ESTATE = [
    ['Front of the school', -7, 12, 1.95, '🏫'], ['Lower courtyard', -6, -104, -4.15, '🌳'], ['Upper courtyard', -14, -62, null, '🌿'], ['Art terrace', 54.4, -116.2, 4.5, '🖌'],
    ['Main sports field', 66, -205, null, '🏟'], ['Rugby pitches', -107.5, -478.9, null, '🏉'], ['Rugby clubhouse', -63.1, -459.7, null, '🏠'],
    ['Boat Club', 131.17, 49.59, null, '🚣'], ['Portora Castle', 18.6, -607.24, null, '🏰'], ['Portora Gates', -33.15, 187.43, null, '⛩']];
  var S, Rp, places = [], cur = 1, ui = null, VIEW = {}, SEL = null, cache = {};

  function Wp(part, x, z) { var a = part.ang || 0, ca = Math.cos(a), sa = Math.sin(a); return [x * ca + z * sa, -x * sa + z * ca]; }
  function free(x, z, y) {   // somewhere a person can stand: on this storey's floor, nothing solid within 0.4 m
    var f = Rp.floorUnder(x, z, y + 0.3, 0.05); if (Math.abs(f - y) > 0.35) return false;
    var L = Rp.nearAll(x, z, 0.45), C = Rp.W.cols;
    for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.y1 <= f + 0.1 || c.y0 >= f + 1.8) continue; if (c.kind === 3 || c.kind === 4 || c.kind === 6) continue;
      var l = C.local(c, x, z), qx = Math.max(-c.hw, Math.min(c.hw, l[0])), qz = Math.max(-c.hd, Math.min(c.hd, l[1])); if (Math.hypot(l[0] - qx, l[1] - qz) < 0.4) return false; }
    return true; }
  function spot(x, z, y) {
    for (var d = 0; d <= 8; d += 0.3) { var n = d === 0 ? 1 : Math.max(8, Math.round(d * 6.283 / 0.3));
      for (var k = 0; k < n; k++) { var a = k / n * 6.283, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d; if (free(px, pz, y)) return [px, pz]; } }
    return null; }
  function allPlaces() { var x = BC.Explore && BC.Explore.mapPlaces ? BC.Explore.mapPlaces() : [], y = BC.Pastimes && BC.Pastimes.mapPlaces ? BC.Pastimes.mapPlaces() : []; return places.concat(x, y); }   // (v478: the things to do, and the places you have discovered - js/explore.js)
  function build() { S = BC.SCHOOL; Rp = BC.replica; places = ESTATE.map(function (e) { return { name: e[0], x: e[1], z: e[2], y: e[3] == null ? Rp.W.groundAt(e[1], e[2]) : e[3], icon: e[4], outside: true }; }); }
  function go(p) {
    var me = Rp.me, s = p.outside ? [p.x, p.z] : spot(p.x, p.z, p.y);
    if (!s) { msg('No clear spot to stand in ' + p.name + '.'); return; }
    if (me.fly && Rp.setFly) Rp.setFly(false);
    me.x = s[0]; me.z = s[1]; me.y = p.outside ? Math.max(p.y, Rp.W.groundAt(s[0], s[1])) : p.y + 0.02; me.vy = 0;
    if (!p.outside && (Math.abs(s[0] - p.x) > 0.3 || Math.abs(s[1] - p.z) > 0.3)) me.yaw = Math.atan2(-(p.x - s[0]), -(p.z - s[1]));
    close(); msg('🗺 ' + p.name); }
  function msg(t) { var d = document.createElement('div'); d.className = 'mapToast'; d.textContent = t; document.body.appendChild(d);
    setTimeout(function () { d.style.opacity = '0'; }, 1600); setTimeout(function () { d.remove(); }, 2200); }

  // ---- the view: where the map is centred and how many pixels to a metre (each tab its own) ----
  function fitView(i, Wd, Hd) { var s = STOREYS[i][0], bb;
    if (s === 999 || s === 998) bb = [-330, -665, 235, 300]; else if (s[0] === 7.58) bb = [-42, -34, 24, -2]; else if (s[0] === -4.15) bb = [-92, -150, 62, -28]; else bb = [-92, -150, 62, 2];
    var k = Math.min((Wd - 20) / (bb[2] - bb[0]), (Hd - 20) / (bb[3] - bb[1])); return { cx: (bb[0] + bb[2]) / 2, cz: (bb[1] + bb[3]) / 2, k: k, k0: k }; }
  function view(Wd, Hd) { if (!VIEW[cur]) VIEW[cur] = fitView(cur, Wd, Hd); return VIEW[cur]; }
  // ---- the plan of a storey: cells by department, walls, labels ----
  function lvls() { var s = STOREYS[cur][0]; return BC.ZG && Array.isArray(s) ? BC.ZG.lv.filter(function (L) { return s.some(function (y) { return Math.abs(L.y - y) < 0.1; }); }) : []; }
  function mix(h, w, a) { var c = parseInt(h.slice(1), 16), r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255; return 'rgb(' + Math.round(r + (w[0] - r) * a) + ',' + Math.round(g + (w[1] - g) * a) + ',' + Math.round(b + (w[2] - b) * a) + ')'; }
  function deptSpots() {   // each department's label spot on this tab: the middle of its biggest patch of rooms
    var key = 'ds' + cur; if (cache[key]) return cache[key]; var ZG = BC.ZG, out = [];
    lvls().forEach(function (L) { for (var d = 1; d <= BC.DEPTS.length; d++) { if (L.cnt[d] < 25) continue; var seen = new Uint8Array(L.zone.length), best = null;
      for (var i = 0; i < L.zone.length; i++) { if (L.zone[i] !== d || seen[i] || !L.room[i]) continue; var st = [i], n = 0, sx = 0, sz = 0; seen[i] = 1;
        while (st.length) { var c = st.pop(); n++; sx += ZG.cx(c); sz += ZG.cz(c); [c + 1, c - 1, c + ZG.NX, c - ZG.NX].forEach(function (q) { if (q >= 0 && q < L.zone.length && !seen[q] && L.zone[q] === d && L.room[q]) { seen[q] = 1; st.push(q); } }); }
        if (!best || n > best[0]) best = [n, sx / n, sz / n]; }
      if (best && !out.some(function (o) { return o.D.i === d && Math.hypot(o.x - best[1], o.z - best[2]) < 25; })) out.push({ D: BC.DEPTS[d - 1], x: best[1], z: best[2], n: best[0], y: L.y }); } });
    return (cache[key] = out); }
  // (v245) a storey's own outlines from the plans, in the world frame: every floor, wall and pane as a four-cornered shape
  var PLC = {};
  function planOf(y) { var key = String(y); if (PLC[key]) return PLC[key]; var out = { floor: [], walls: [], glass: [] };
    (S.parts || []).forEach(function (part) { (part.levels || []).forEach(function (Lv) { if (Math.abs(Lv.y - y) > 0.3) return;
      function quad(r, pad) { pad = pad || 0; return [Wp(part, r[0] - pad, r[1] - pad), Wp(part, r[2] + pad, r[1] - pad), Wp(part, r[2] + pad, r[3] + pad), Wp(part, r[0] - pad, r[3] + pad)]; }
      (Lv.floor || []).forEach(function (r) { out.floor.push(quad(r, 0.06)); }); (Lv.walls || []).forEach(function (r) { out.walls.push(quad(r)); out.floor.push(quad(r, 0.02)); }); (Lv.glass || []).forEach(function (r) { out.glass.push(quad(r)); out.floor.push(quad(r, 0.02)); }); }); });
    return (PLC[key] = out); }
  // (and the departments' colours under that outline, on a 25 cm grid: each metre cell's colour flows out from its centre and stops at
  //  the plans' walls, so a room's colour meets the corridor's at the wall between them, not in a smudge or a staircase; remade only
  //  when a department is picked)
  var OWN = {}, CIM = {};
  function owners(L) { var key = String(L.y); if (OWN[key]) return OWN[key]; var ZG = BC.ZG, F = 4, i0 = 1e9, j0 = 1e9, i1 = -1, j1 = -1;
    for (var c = 0; c < L.floor.length; c++) if (L.floor[c]) { var ci = c % ZG.NX, cj = (c / ZG.NX) | 0; if (ci < i0) i0 = ci; if (ci > i1) i1 = ci; if (cj < j0) j0 = cj; if (cj > j1) j1 = cj; }
    if (i1 < 0) return (OWN[key] = null); i0 = Math.max(0, i0 - 2); j0 = Math.max(0, j0 - 2); i1 = Math.min(ZG.NX - 1, i1 + 2); j1 = Math.min(ZG.NZ - 1, j1 + 2);
    var W = (i1 - i0 + 1) * F, H = (j1 - j0 + 1) * F, X0 = ZG.X0 + i0, Z0 = ZG.Z0 + j0, blk = new Uint8Array(W * H), own = new Int32Array(W * H).fill(-1), q = new Int32Array(W * H), qh = 0, qt = 0;
    planOf(L.y).walls.forEach(function (Q) { var xs = Q.map(function (p) { return p[0]; }), zs = Q.map(function (p) { return p[1]; }), cx = (xs[0] + xs[2]) / 2, cz = (zs[0] + zs[2]) / 2;
      var ex = [Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]], ez = [Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]], lx = Math.hypot(ex[0], ex[1]) || 1e-6, lz = Math.hypot(ez[0], ez[1]) || 1e-6, hx = lx / 2 + 0.09, hz = lz / 2 + 0.09;
      ex = [ex[0] / lx, ex[1] / lx]; ez = [ez[0] / lz, ez[1] / lz];
      var a0 = Math.floor((Math.min.apply(null, xs) - 0.1 - X0) * F), a1 = Math.ceil((Math.max.apply(null, xs) + 0.1 - X0) * F), b0 = Math.floor((Math.min.apply(null, zs) - 0.1 - Z0) * F), b1 = Math.ceil((Math.max.apply(null, zs) + 0.1 - Z0) * F);
      for (var b = Math.max(0, b0); b <= Math.min(H - 1, b1); b++) for (var a = Math.max(0, a0); a <= Math.min(W - 1, a1); a++) { var px = X0 + (a + 0.5) / F - cx, pz = Z0 + (b + 0.5) / F - cz;
        if (Math.abs(px * ex[0] + pz * ex[1]) <= hx && Math.abs(px * ez[0] + pz * ez[1]) <= hz) blk[b * W + a] = 1; } });
    for (var cj2 = j0; cj2 <= j1; cj2++) for (var ci2 = i0; ci2 <= i1; ci2++) { var cc = cj2 * ZG.NX + ci2; if (!L.floor[cc]) continue; var s0 = ((cj2 - j0) * F + 2) * W + (ci2 - i0) * F + 2; if (blk[s0]) continue; own[s0] = cc; q[qt++] = s0; }
    while (qh < qt) { var s1 = q[qh++], sa = s1 % W, o = own[s1]; [sa > 0 ? s1 - 1 : -1, sa < W - 1 ? s1 + 1 : -1, s1 - W, s1 + W].forEach(function (n) { if (n < 0 || n >= W * H || blk[n] || own[n] >= 0) return; own[n] = o; q[qt++] = n; }); }
    for (var k2 = 0; k2 < W * H; k2++) if (own[k2] < 0) { var nb = [k2 - 1, k2 + 1, k2 - W, k2 + W].filter(function (n) { return n >= 0 && n < W * H && own[n] >= 0 && !blk[n]; })[0]; if (nb !== undefined) own[k2] = own[nb]; }
    return (OWN[key] = { own: own, W: W, H: H, X0: X0, Z0: Z0, F: F }); }
  function colourImg(L) { var key = L.y + '|' + (SEL || ''); if (CIM[key]) return CIM[key]; var O = owners(L); if (!O) return null;
    function rgb(h, a) { var c = parseInt(h.slice(1), 16), r = c >> 16 & 255, gg = c >> 8 & 255, b = c & 255; return [r + (255 - r) * a, gg + (255 - gg) * a, b + (255 - b) * a]; }
    var memo = {}, cv = document.createElement('canvas'); cv.width = O.W; cv.height = O.H; var cx = cv.getContext('2d'), im = cx.createImageData(O.W, O.H), A = im.data;
    function colOf(c) { if (memo[c]) return memo[c]; var d = L.zone[c], D = d ? BC.DEPTS[d - 1] : null, room = !L.corr[c], col;
      if (SEL && D && SEL !== D.id) col = room ? [77, 88, 102] : [109, 120, 135]; else col = D ? rgb(D.col, room ? 0.08 : 0.55) : (room ? [93, 107, 124] : [133, 146, 161]); return (memo[c] = col); }
    for (var k = 0; k < O.W * O.H; k++) { var o = O.own[k], col = o >= 0 ? colOf(o) : [133, 146, 161]; A[k * 4] = col[0]; A[k * 4 + 1] = col[1]; A[k * 4 + 2] = col[2]; A[k * 4 + 3] = 255; }
    cx.putImageData(im, 0, 0); Object.keys(CIM).forEach(function (q2) { if (q2.split('|')[0] === String(L.y)) delete CIM[q2]; }); return (CIM[key] = { cv: cv, O: O }); }
  function draw() {
    var cv = ui.querySelector('canvas'), g = cv.getContext('2d'), dpr = window.devicePixelRatio || 1, Wd = cv.clientWidth, Hd = cv.clientHeight;
    cv.width = Wd * dpr; cv.height = Hd * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, Wd, Hd);
    var V = view(Wd, Hd), k = V.k; function P(x, z) { return [Wd / 2 + (x - V.cx) * k, Hd / 2 + (z - V.cz) * k]; }
    ui._P = P; ui._pins = []; ui._zp = [];
    var LB = [];   // labels: [x, y, text, prio, colour, font, pin?]
    if (STOREYS[cur][0] === 999 || STOREYS[cur][0] === 998) { drawEstate(g, Wd, Hd, P, k, STOREYS[cur][0] === 998, LB); placeLabels(g, LB, Wd, Hd); legend(); return; }
    var ZG = BC.ZG; if (!ZG) return;
    var Ls = lvls(), x0 = Math.floor((V.cx - Wd / 2 / k) - ZG.X0) - 1, x1 = Math.ceil((V.cx + Wd / 2 / k) - ZG.X0) + 1, z0 = Math.floor((V.cz - Hd / 2 / k) - ZG.Z0) - 1, z1 = Math.ceil((V.cz + Hd / 2 / k) - ZG.Z0) + 1;
    x0 = Math.max(0, x0); z0 = Math.max(0, z0); x1 = Math.min(ZG.NX - 1, x1); z1 = Math.min(ZG.NZ - 1, z1);
    var W1 = [255, 255, 255], sk = k + 0.6;
    Ls.forEach(function (L) {
      // (v245: drawn from the plans themselves, not the 1 m grid - the floors' own outlines, the turned wing at its own angle, the walls
      //  as the plans draw them; the departments' colours laid under, blended between the metre cells, so nothing is stepped or jagged)
      var PL = planOf(L.y), img = colourImg(L);
      g.save(); g.beginPath(); PL.floor.forEach(function (q) { var a = P(q[0][0], q[0][1]); g.moveTo(a[0], a[1]); for (var n = 1; n < 4; n++) { var b = P(q[n][0], q[n][1]); g.lineTo(b[0], b[1]); } g.closePath(); }); g.clip();
      if (img) { g.imageSmoothingEnabled = true; var o0 = P(img.O.X0, img.O.Z0); g.drawImage(img.cv, o0[0], o0[1], img.O.W / img.O.F * k, img.O.H / img.O.F * k); } g.restore();
      g.fillStyle = 'rgba(12,18,26,.92)'; g.beginPath(); PL.walls.forEach(function (q) { var a = P(q[0][0], q[0][1]); g.moveTo(a[0], a[1]); for (var n = 1; n < 4; n++) { var b = P(q[n][0], q[n][1]); g.lineTo(b[0], b[1]); } g.closePath(); }); g.fill();
      g.fillStyle = 'rgba(150,205,235,.85)'; g.beginPath(); PL.glass.forEach(function (q) { var a = P(q[0][0], q[0][1]); g.moveTo(a[0], a[1]); for (var n = 1; n < 4; n++) { var b = P(q[n][0], q[n][1]); g.lineTo(b[0], b[1]); } g.closePath(); }); g.fill();
      // the stairs and lifts: a small mark
      if (k > 3) { g.fillStyle = 'rgba(255,255,255,.85)'; (L.stairSeeds || []).forEach(function (c2, n) { if (n % 3) return; var p2 = P(ZG.cx(c2) - 0.15, ZG.cz(c2) - 0.15); g.fillRect(p2[0], p2[1], Math.max(1.5, k * 0.3), Math.max(1.5, k * 0.3)); }); } });
    // labels: departments first, then (zoomed in) the rooms with their numbers
    deptSpots().forEach(function (o) { var p = P(o.x, o.z); LB.push([p[0], p[1], o.D.emo + ' ' + o.D.short, 100 + o.n / 50, o.D.col, '700 ' + (k > 6 ? 14 : 12) + 'px system-ui,sans-serif', { dept: o.D.id }]); });
    if (k >= 6) (S.rooms || []).forEach(function (r) { if (!Ls.some(function (L) { return Math.abs(L.y - r[2]) < 0.3; }) || !r[4] || /store|wc|clean|cloak|shower|switch|tank|boiler|riser|hyg|dis\. ch|st$/i.test(r[3])) return;
      var b = r[4], p = P((b[0] + b[2]) / 2, (b[1] + b[3]) / 2), code = BC.ROOMCODE && BC.ROOMCODE[r[0] + ',' + r[1] + ',' + r[2]];
      LB.push([p[0], p[1], (code ? code + ' · ' : '') + r[3].replace(/ Classroom$/, ''), 20 + (r[5] || 0) / 20, null, '600 11px system-ui,sans-serif', null]); });
    // you, and where the guide is taking you
    var me = Rp.me;
    if (Ls.some(function (L) { return Math.abs(me.y - L.y) < 2.2; })) { var m = P(me.x, me.z);
      g.save(); g.translate(m[0], m[1]); g.rotate(-me.yaw); g.fillStyle = '#ffd23f'; g.strokeStyle = '#1b1b1b'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 8); g.lineTo(0, 4); g.lineTo(-8, 8); g.closePath(); g.stroke(); g.fill(); g.restore();
      LB.push([m[0], m[1] + 18, 'You', 1000, '#ffd23f', '700 11px system-ui,sans-serif', null]); }
    var gd = BC.game && BC.game.guiding && BC.game.guiding(); if (gd) { var gp = /^p:/.test(gd) && BC.game.npcList ? BC.game.npcList().filter(function (n) { return n.id === gd.slice(2); })[0] : null, sp = gp ? { x: gp.x, z: gp.z } : BC.deptSpot(gd, Ls.length ? Ls[0].y : 0); if (sp) {   /* (v378: or the person you are being guided to) */ var q = P(sp.x, sp.z); g.beginPath(); g.arc(q[0], q[1], 9, 0, 6.283); g.lineWidth = 3; g.strokeStyle = '#ffd166'; g.stroke(); } }
    placeLabels(g, LB, Wd, Hd); legend();
  }
  // labels in order of importance; one that would overlap one already down is left out (zoom in to see it)
  function placeLabels(g, LB, Wd, Hd) {
    var put = []; LB.sort(function (a, b) { return b[3] - a[3]; });
    LB.forEach(function (l) { g.font = l[5]; var w = g.measureText(l[2]).width + (l[4] ? 14 : 6), h = 18, x = l[0] - w / 2, y = l[1] - h / 2;
      if (x < 2 || y < 2 || x + w > Wd - 2 || y + h > Hd - 2) return; if (put.some(function (q) { return x < q[2] && x + w > q[0] && y < q[3] && y + h > q[1]; })) return; put.push([x, y, x + w, y + h]);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      if (l[4]) { g.fillStyle = 'rgba(12,18,26,.82)'; rr(g, x, y, w, h, 9); g.fill(); g.fillStyle = l[4]; g.beginPath(); g.arc(x + 8, y + h / 2, 3.5, 0, 6.283); g.fill(); g.fillStyle = '#fff'; g.fillText(l[2], l[0] + 4, l[1] + 0.5); }
      else { g.lineWidth = 3; g.strokeStyle = 'rgba(10,14,20,.85)'; g.strokeText(l[2], l[0], l[1]); g.fillStyle = '#eef3f8'; g.fillText(l[2], l[0], l[1]); }
      if (l[6]) ui._pins.push([l[0], l[1], l[6], w / 2]); }); }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  // ---- the grounds and the estate ----
  var WIMG = null;
  function waterImg(Wm) { if (WIMG) return WIMG; var x0 = -440, z0 = -740, sc = 2, w = 390, h = 535, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var cx = cv.getContext('2d'), im = cx.createImageData(w, h), A = im.data;
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) { var wd = Wm.waterDist(x0 + (i + 0.5) * sc, z0 + (j + 0.5) * sc), al = Math.max(0, Math.min(1, 0.5 - wd / (sc * 1.2))), q = (j * w + i) * 4;
      A[q] = 58; A[q + 1] = 120; A[q + 2] = 184; A[q + 3] = Math.round(al * 255); }
    cx.putImageData(im, 0, 0); return (WIMG = { cv: cv, x0: x0, z0: z0, w: w, h: h, s: sc }); }
  function drawEstate(g, Wd, Hd, P, k, inf, LB) {
    var Wm = Rp.W, st = Math.max(2, Math.min(8, 6 / Math.max(0.5, k / 0.9)));
    g.fillStyle = '#3f7a46'; g.fillRect(0, 0, Wd, Hd);
    var V = VIEW[cur], xa = V.cx - Wd / 2 / k, xb = V.cx + Wd / 2 / k, za = V.cz - Hd / 2 / k, zb = V.cz + Hd / 2 / k;
    // (v245: the river and the lough from a smoothed picture of the water, made once - their banks curve instead of stepping)
    if (Wm.waterDist) { var WI = waterImg(Wm), a0 = P(WI.x0, WI.z0); g.imageSmoothingEnabled = true; g.drawImage(WI.cv, a0[0], a0[1], WI.w * WI.s * k, WI.h * WI.s * k); }
    function line(pts, col, w) { if (!pts) return; g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach(function (p, i) { var s = P(p[0], p[1]); if (i) g.lineTo(s[0], s[1]); else g.moveTo(s[0], s[1]); }); g.stroke(); }
    var SI = BC.SITE || {}; line(SI.a46, '#cfd3d8', Math.max(2, 7 * k)); line(SI.castleLane, '#cfd3d8', Math.max(1.5, 5 * k)); line(SI.gateDrive, '#e4dcc8', Math.max(1.5, 5 * k));
    function poly(R, fill, stroke) { g.beginPath(); R.forEach(function (p, i) { var s = P(p[0], p[1]); if (i) g.lineTo(s[0], s[1]); else g.moveTo(s[0], s[1]); }); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); } }
    function rect(cx, cz, hw, hd, an) { var c = Math.cos(an), sn = Math.sin(an); return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(function (p) { return [cx + p[0] * c + p[1] * sn, cz - p[0] * sn + p[1] * c]; }); }
    var ES = BC.ESTATE_SITES || {};
    (ES.pitches || []).forEach(function (p) { poly(rect(p.x, p.z, p.s[0], p.s[1], p.a), '#5aa64f', '#e8f5e0'); poly(rect(p.x, p.z, p.X, p.Z, p.a), null, '#ffffff'); });
    (ES.boat || []).forEach(function (bt) { poly(rect(bt.x, bt.z, bt.w / 2, bt.l / 2, bt.a), '#2f5d3a', '#d7c27a'); });
    if (ES.castle) poly(rect(ES.castle.x, ES.castle.z, 11, 13, ES.castle.a || 0), '#9a948a', '#fff');
    (S.parts || []).forEach(function (part) { (part.levels || []).forEach(function (L) { if (Math.abs(L.y) > 0.3 && !(part.kind !== 'nb' && L === part.levels[0])) return;
      (L.floor || []).forEach(function (r) { poly([Wp(part, r[0], r[1]), Wp(part, r[2], r[1]), Wp(part, r[2], r[3]), Wp(part, r[0], r[3])], part.kind === 'nb' ? '#55657a' : '#c9a990', null); }); }); });
    if (inf) {   // the infected areas: where malware still roams, and what each is attacking
      var Z = BC.Combat && BC.Combat.zones ? BC.Combat.zones() : [], TZ = BC.game && BC.game.trackedZone ? BC.game.trackedZone() : null;
      Z.forEach(function (z) { var c = P(z.cx, z.cz), r = Math.max(z.r1 * k, z.secured ? 4 : 9);
        g.beginPath(); g.arc(c[0], c[1], r, 0, 6.283); var zcol = /^#[0-9a-f]{6}$/i.test(z.col || '') ? z.col : '#ff3b5c';   // (v442: each area in its own colour - the colour under its malware)
        g.fillStyle = z.secured ? 'rgba(57,255,158,.08)' : zcol + '55'; g.fill(); g.setLineDash(z.secured ? [5, 4] : []); g.lineWidth = z === TZ ? 3 : 2; g.strokeStyle = z === TZ ? '#ffd166' : z.secured ? '#39ff9e' : zcol; g.stroke(); g.setLineDash([]);
        if (!z.secured) ui._zp.push([c[0], c[1], z, r]);
        var zlt = BC.Combat.types && BC.Combat.types[z.lead]; LB.push([c[0], c[1] - r - 9, z.secured ? '🛡️ ' + z.name : z.awaitBoss ? '👑 ' + z.name + ' · Lv ' + (z.sug || z.lvl) : (zlt ? zlt.ic : '🦠') + ' ' + z.name + ' · Lv ' + (z.sug || z.lvl) + ' · ' + BC.Combat.zoneAlive(z) + ' left', z === TZ ? 900 : z.secured ? 10 : 200 - Math.hypot(z.cx - Rp.me.x, z.cz - Rp.me.z) / 10, null, '600 10px system-ui,sans-serif', null]); }); }
    else allPlaces().forEach(function (p) { var s = P(p.x, p.z); g.fillStyle = '#fff'; g.beginPath(); g.arc(s[0], s[1], 4, 0, 6.283); g.fill(); g.strokeStyle = '#1b2430'; g.lineWidth = 2; g.stroke();
      LB.push([s[0], s[1] - 13, p.icon + ' ' + p.name, 100, '#2e7d5b', '600 11px system-ui,sans-serif', { place: p }]); });
    if (BC.gameOn && BC.zones && BC.zones.centers) {   // (v385) the zones out in the grounds: each one's name, and how much is left to do in it
      var SMz = BC.zones.summary(); BC.zones.centers().forEach(function (c) { var s = P(c.x, c.cz), m2 = SMz[c.z.id], lf = m2 ? m2.n - m2.d : 0;
        LB.push([s[0], s[1] + 16, c.z.emo + ' ' + c.z.name + (m2 && m2.n ? (lf ? ' · ' + lf + ' to do' : ' · ✓') : ''), 60, lf ? '#24415e' : '#1f6b45', '600 10.5px system-ui,sans-serif', null]); }); }
    var me = Rp.me, m = P(me.x, me.z);
    g.save(); g.translate(m[0], m[1]); g.rotate(-me.yaw); g.fillStyle = '#ffd23f'; g.strokeStyle = '#1b1b1b'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 8); g.lineTo(0, 4); g.lineTo(-8, 8); g.closePath(); g.stroke(); g.fill(); g.restore();
    LB.push([m[0], m[1] + 18, 'You', 1000, '#ffd23f', '700 11px system-ui,sans-serif', null]); }
  // ---- what is listed under the plan ----
  function legend() {
    var list = ui.querySelector('.mapList'), act = ui.querySelector('.mapAct'); list.innerHTML = ''; act.innerHTML = '';
    if (STOREYS[cur][0] === 998) { infList(); return; }
    if (STOREYS[cur][0] === 999) { allPlaces().forEach(function (p) { var b = document.createElement('button'); b.textContent = p.icon + ' ' + p.name; b.onclick = function () { go(p); }; list.appendChild(b); }); return; }
    var seen = {}; deptSpots().slice().sort(function (a, b) { return b.n - a.n; }).forEach(function (o) { if (seen[o.D.id]) return; seen[o.D.id] = 1;
      var b = document.createElement('button'); b.className = 'mapDept' + (SEL === o.D.id ? ' on' : ''); b.style.setProperty('--c', o.D.col); b.innerHTML = '<i></i>' + o.D.emo + ' ' + o.D.name;
      b.onclick = function () { select(SEL === o.D.id ? null : o.D.id, true); }; list.appendChild(b); });
    if (SEL) { var D = BC.deptById(SEL), sp = deptSpots().filter(function (o) { return o.D.id === SEL; })[0];
      act.innerHTML = '<b style="color:' + D.col + '">' + D.emo + ' ' + D.name + '</b>';
      if (BC.gameOn && BC.game && BC.game.guide) { var gb = document.createElement('button'); gb.className = 'go'; gb.textContent = '🧭 Guide me there'; gb.onclick = function () { close(); BC.game.guide(SEL); }; act.appendChild(gb); }
      if (sp) { var tb = document.createElement('button'); tb.textContent = '➜ Go there now'; tb.onclick = function () { go({ name: D.name, x: sp.x, z: sp.z, y: sp.y }); }; act.appendChild(tb); } } }
  function select(id, pan) { SEL = id; if (id && pan) { var sp = deptSpots().filter(function (o) { return o.D.id === id; })[0], V = VIEW[cur]; if (sp && V) { V.cx = sp.x; V.cz = sp.z; V.k = Math.max(V.k, V.k0 * 1.8); } } draw(); }
  // the infected areas, nearest first: what's left in each, track it (the arrow leads you there) or go straight to its edge
  function infList() {
    var list = ui.querySelector('.mapList'), Z = BC.Combat && BC.Combat.zones ? BC.Combat.zones() : [], me = Rp.me, TZ = BC.game && BC.game.trackedZone ? BC.game.trackedZone() : null;
    list.innerHTML = '';
    if (!Z.length) { list.innerHTML = '<div class="mapNote">Malware is switched off in this game (Menu → Malware).</div>'; return; }
    var left = Z.filter(function (z) { return !z.secured; }).sort(function (a, b) { return Math.hypot(a.cx - me.x, a.cz - me.z) - Math.hypot(b.cx - me.x, b.cz - me.z); });
    var head = document.createElement('div'); head.className = 'mapNote';
    head.innerHTML = left.length ? '<b>' + left.length + ' of ' + Z.length + '</b> areas still infected - delete all the malware in one to clear it for good. Tap an area to track it.' : '🛡️ <b>Every area is clear.</b> THE GLITCH has lost its hold on the grounds.';
    list.appendChild(head);
    left.forEach(function (z) { var row = document.createElement('div'); row.className = 'mapZone' + (z === TZ ? ' on' : ''); var n = z.node;
      var zlt = BC.Combat.types && BC.Combat.types[z.lead], zmx = BC.Combat.zoneMix ? BC.Combat.zoneMix(z) : [];
      row.innerHTML = '<span><i style="color:' + (z.col || '#ff5a78') + ';font-style:normal">●</i> ' + (zlt ? zlt.ic : '🦠') + ' <b>' + z.name + '</b> <em style="font-style:normal;opacity:.75">' + (zlt ? zlt.nest : '') + '</em><small>' + (zmx.length ? zmx.map(function (m) { return m.ic + '×' + m.n; }).join(' ') + ' · ' : '') + (z.awaitBoss && BC.Combat.famous ? (function () { var F = BC.Combat.famous(z.id), b = BC.Combat.zoneBoss(z), st = BC.game && BC.game.threat ? BC.game.threat(z.id) : null;   // (v446)
          return '👑 ' + (F ? F.nm : '') + (b ? ' is out - delete it' : st === 'found' ? ' · run the threat scan at its node' : ' · find its threat file in the school'); })() : BC.Combat.zoneAlive(z) + ' malware left') + (BC.Combat.sug ? (function () { var S = BC.Combat.sug(z); return ' · <b style="color:' + S.c + '">suggested level ' + S.lv + ' · ' + S.w.toLowerCase() + '</b>'; })() : '') + (z.boss ? ' · boss' : '') + ' · ' + Math.round(Math.hypot(z.cx - me.x, z.cz - me.z)) + ' m away' +
        (n ? ' · its ' + n.kind + (n.inf ? ' <i>infected</i>' : ' ' + Math.round(n.hp) + '%') : '') + '</small></span>';
      var tb = document.createElement('button'); tb.textContent = z === TZ ? '✓ Tracking' : '🎯 Track'; tb.onclick = function () { if (BC.game && BC.game.trackZone) BC.game.trackZone(z === TZ ? null : z.id); draw(); };
      var gb = document.createElement('button'); gb.textContent = '➜ Go'; gb.onclick = function () { goZone(z); };
      row.appendChild(tb); row.appendChild(gb); list.appendChild(row); });
    Z.filter(function (z) { return z.secured; }).forEach(function (z) { var row = document.createElement('div'); row.className = 'mapZone done'; row.innerHTML = '<span>🛡️ <b>' + z.name + '</b><small>cleared</small></span>'; list.appendChild(row); }); }
  // to the edge of an area (outside it, on the side nearest you), facing in - and it is tracked
  function goZone(z) { var me = Rp.me, a = Math.atan2(me.x - z.cx, me.z - z.cz), Wm = Rp.W, s = null;
    for (var k = 0; k < 24 && !s; k++) { var aa = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.26, d = z.r1 + 6, x = z.cx + Math.sin(aa) * d, zz = z.cz + Math.cos(aa) * d;
      if (Wm.waterDist && Wm.waterDist(x, zz) <= 1) continue; s = [x, zz]; }
    if (!s) s = [z.cx + Math.sin(a) * (z.r1 + 6), z.cz + Math.cos(a) * (z.r1 + 6)];
    if (BC.game && BC.game.trackZone) BC.game.trackZone(z.id);
    go({ name: z.name, x: s[0], z: s[1], y: Wm.groundAt(s[0], s[1]), outside: true });
    me.yaw = Math.atan2(-(z.cx - s[0]), -(z.cz - s[1])); }
  // ---- zoom and drag ----
  function zoomAt(f, sx, sy) { var cv = ui.querySelector('canvas'), V = VIEW[cur]; if (!V) return; var Wd = cv.clientWidth, Hd = cv.clientHeight;
    var wx = V.cx + (sx - Wd / 2) / V.k, wz = V.cz + (sy - Hd / 2) / V.k; V.k = Math.max(V.k0 * 0.8, Math.min(V.k0 * 14, V.k * f)); V.cx = wx - (sx - Wd / 2) / V.k; V.cz = wz - (sy - Hd / 2) / V.k; draw(); }
  function tap(x, y) {
    var best = null, bd = 26; (ui._pins || []).forEach(function (q) { var d = Math.hypot(q[0] - x, q[1] - y); if (d < Math.max(bd, q[3] || 0) && d < bd + (q[3] || 0)) { bd = d; best = q[2]; } });
    if (best && best.place) { go(best.place); return; } if (best && best.dept) { select(best.dept, false); return; }
    var bz = null, bzd = 1e9; (ui._zp || []).forEach(function (q) { var d = Math.hypot(q[0] - x, q[1] - y); if (d < Math.max(q[3], 16) && d < bzd) { bzd = d; bz = q[2]; } });
    if (bz && BC.game && BC.game.trackZone) { BC.game.trackZone(bz.id); if (cur !== INF) { cur = INF; tabsOn(); } draw(); return; }
    // (a tap on a department's area picks it)
    var V = VIEW[cur], ZG = BC.ZG; if (!V || !ZG || !Array.isArray(STOREYS[cur][0])) return; var cv = ui.querySelector('canvas'), wx = V.cx + (x - cv.clientWidth / 2) / V.k, wz = V.cz + (y - cv.clientHeight / 2) / V.k, c = ZG.cellOf(wx, wz);
    if (c < 0) return; var hit = null; lvls().forEach(function (L) { if (L.floor[c] && L.zone[c]) hit = BC.DEPTS[L.zone[c] - 1]; }); select(hit ? (SEL === hit.id ? null : hit.id) : null, false); }
  function wire(cv) {
    var pts = new Map(), moved = 0, last = 0, pinch = null;
    cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (pts.size === 2) { var a = Array.from(pts.values()); pinch = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); } });
    cv.addEventListener('pointermove', function (e) { if (!pts.has(e.pointerId)) return; var p = pts.get(e.pointerId), dx = e.clientX - p[0], dy = e.clientY - p[1], V = VIEW[cur]; if (!V) return;
      if (pts.size === 1) { V.cx -= dx / V.k; V.cz -= dy / V.k; moved += Math.abs(dx) + Math.abs(dy); pts.set(e.pointerId, [e.clientX, e.clientY]); draw(); }
      else if (pts.size === 2) { pts.set(e.pointerId, [e.clientX, e.clientY]); var a = Array.from(pts.values()), d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), r = cv.getBoundingClientRect();
        if (pinch) zoomAt(d / pinch, (a[0][0] + a[1][0]) / 2 - r.left, (a[0][1] + a[1][1]) / 2 - r.top); pinch = d; moved += 10; } });
    function up(e) { if (!pts.has(e.pointerId)) return; var p = pts.get(e.pointerId); pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
      if (moved < 6 && pts.size === 0) { var r = cv.getBoundingClientRect(), now = Date.now(); if (now - last < 300) zoomAt(2, p[0] - r.left, p[1] - r.top); else tap(p[0] - r.left, p[1] - r.top); last = now; } }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) { e.preventDefault(); var r = cv.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  }
  function open(tab) {
    if (!places.length) build();
    if (!ui) {
      ui = document.createElement('div'); ui.id = 'mapUI';
      ui.innerHTML = '<div class="mapBox"><div class="mapHead"><b>🗺 Map</b><span class="mapTabs"></span><button class="mapX">✕</button></div>' +
        '<div class="mapWrap"><canvas></canvas><div class="mapZoom"><button data-z="1">＋</button><button data-z="-1">－</button><button data-z="0" title="Centre on me">◎</button></div></div>' +
        '<div class="mapHint"></div><div class="mapAct"></div><div class="mapList"></div></div>';
      document.body.appendChild(ui);
      var tabs = ui.querySelector('.mapTabs');
      STOREYS.forEach(function (s, i) { var b = document.createElement('button'); b.innerHTML = '<b>' + s[1] + '</b> <span>' + s[2] + '</span>'; b.title = s[2]; b.onclick = function () { cur = i; SEL = null; tabsOn(); draw(); }; tabs.appendChild(b); });
      ui.querySelector('.mapX').onclick = close;
      ui.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      ui.addEventListener('keydown', function (e) { e.stopPropagation(); });
      ui.onclick = function (e) { if (e.target === ui) close(); };
      Array.prototype.forEach.call(ui.querySelectorAll('.mapZoom button'), function (b) { b.onclick = function () { var z = +b.getAttribute('data-z'), cv = ui.querySelector('canvas'), V = VIEW[cur];
        if (z) zoomAt(z > 0 ? 1.6 : 1 / 1.6, cv.clientWidth / 2, cv.clientHeight / 2); else if (V) { V.cx = Rp.me.x; V.cz = Rp.me.z; V.k = Math.max(V.k, V.k0 * 2.5); draw(); } }; });
      wire(ui.querySelector('canvas'));
    }
    var me = Rp.me, inSchool = me.x > -95 && me.x < 65 && me.z > -152 && me.z < 2;
    cur = tab === 'infected' ? INF : !inSchool ? EST : me.y < -2 ? 0 : me.y > 6.5 && me.x > -45 && me.x < 25 && me.z > -36 ? 3 : me.y > 2 ? 2 : 1;
    ui.style.display = 'flex'; tabsOn(); requestAnimationFrame(draw); BC.mapOpen = true; }
  function tabsOn() { var cb = !!(BC.Combat && BC.Combat.zones && BC.Combat.zones().length && BC.gameOn);
    if (cur === INF && !cb) cur = EST;
    Array.prototype.forEach.call(ui.querySelectorAll('.mapTabs button'), function (b, i) { b.classList.toggle('on', i === cur); if (i === INF) b.style.display = cb ? '' : 'none'; });
    var h = ui.querySelector('.mapHint'); if (h) h.textContent = cur === INF ? 'Tap an infected area to track it - the arrow at the top leads you there.' : cur === EST ? 'Drag to look about, pinch or scroll to zoom. Tap a place to go there.' : 'Drag to look about, pinch or scroll to zoom (rooms are named when you zoom in). Tap a department to pick it.'; }
  function close() { if (ui) ui.style.display = 'none'; BC.mapOpen = false; }
  function init() {
    if (!BC.replica || !BC.SCHOOL) { setTimeout(init, 500); return; }
    var prevBusy = BC.uiBusy; BC.uiBusy = function () { return !!BC.mapOpen || !!(prevBusy && prevBusy()); };   // (no walking about while the map is up)
    var css = document.createElement('style');
    css.textContent = '#mapUI{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(8,12,18,.55)}' +
      '#mapUI .mapBox{background:#1b2430;color:#fff;border-radius:14px;padding:10px;width:min(96vw,920px);max-height:96vh;display:flex;flex-direction:column;gap:7px;box-shadow:0 8px 30px rgba(0,0,0,.5)}' +
      '#mapUI .mapHead{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#mapUI .mapTabs{display:flex;gap:5px;flex-wrap:wrap}#mapUI .mapX{margin-left:auto}' +
      '#mapUI .mapTabs button{padding:5px 9px;font-size:12.5px;background:#2a3646}#mapUI .mapTabs button.on{background:#2e7d5b}#mapUI .mapTabs button span{opacity:.75;font-weight:500}' +
      '@media (max-width:640px){#mapUI .mapTabs button span{display:none}}' +
      '#mapUI .mapWrap{position:relative}#mapUI canvas{width:100%;height:min(58vh,480px);background:#121922;border-radius:10px;touch-action:none;display:block;cursor:grab}' +
      '#mapUI .mapZoom{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:5px}#mapUI .mapZoom button{width:34px;height:34px;padding:0;font-size:18px;background:rgba(27,36,48,.9);border-radius:9px}' +
      '#mapUI .mapAct{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:14px}#mapUI .mapAct:empty{display:none}#mapUI .mapAct button{font-size:13px;padding:7px 11px;background:#2a3646}#mapUI .mapAct button.go{background:#2e7d5b}' +
      '#mapUI .mapNote{width:100%;font-size:13px;opacity:.9;margin:2px 0 4px}#mapUI .mapZone{width:100%;display:flex;gap:6px;align-items:center;background:#2a1820;border:1px solid #5a2533;border-radius:10px;padding:6px 8px}' +
      '#mapUI .mapZone span{flex:1;font-size:13px}#mapUI .mapZone small{display:block;opacity:.8;font-size:11.5px}#mapUI .mapZone i{color:#ff8a9a;font-style:normal;font-weight:700}#mapUI .mapZone.on{border-color:#ffd166}' +
      '#mapUI .mapZone.done{background:#18261f;border-color:#2c5a40;opacity:.75}#mapUI .mapZone button{background:#3a2430;white-space:nowrap}' +
      '#mapUI .mapHint{font-size:12px;opacity:.7}#mapUI .mapList{display:flex;flex-wrap:wrap;gap:6px;overflow:auto;max-height:22vh}#mapUI .mapList button{font-size:13px;padding:6px 10px;background:#2a3646}' +
      '#mapUI .mapDept{display:flex;align-items:center;gap:6px}#mapUI .mapDept i{width:11px;height:11px;border-radius:3px;background:var(--c);display:inline-block}#mapUI .mapDept.on{outline:2px solid var(--c);background:#33435a}' +
      '.mapToast{position:fixed;left:50%;top:64px;transform:translateX(-50%);background:rgba(20,26,34,.85);color:#fff;padding:8px 14px;border-radius:10px;font:600 14px system-ui,sans-serif;z-index:41;transition:opacity .5s}';
    document.head.appendChild(css);
    var b = document.createElement('button'); b.id = 'mapBtn'; b.textContent = '🗺 Map'; b.onclick = function () { if (BC.mapOpen) close(); else open(); };
    var top = document.getElementById('top'), mode = document.getElementById('mode'); if (top) top.insertBefore(b, mode || null);
    window.addEventListener('keydown', function (e) { if (e.code === 'KeyM' && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) { if (BC.mapOpen) close(); else open(); } if (e.code === 'Escape' && BC.mapOpen) close(); });
    window.addEventListener('resize', function () { if (BC.mapOpen) draw(); });
  }
  // (v448) the mini map's pictures (js/minimap.js), each drawn once and kept: the grounds - grass, the river and the lough, the roads,
  //  the pitches, the boat club, the castle, the buildings' footprints - and each storey's own plan in its departments' colours, with
  //  its walls and glass, as on this map
  var MB = {};
  function miniEstate() { if (MB.est) return MB.est; if (!places.length) build(); if (!Rp || !Rp.W || !S) return null;
    var Wm = Rp.W, bb = [-330, -665, 235, 300], k = 2, Wd = Math.round((bb[2] - bb[0]) * k), Hd = Math.round((bb[3] - bb[1]) * k), cv = document.createElement('canvas'); cv.width = Wd; cv.height = Hd;
    var g = cv.getContext('2d'); function P(x, z) { return [(x - bb[0]) * k, (z - bb[1]) * k]; }
    g.fillStyle = '#3f7a46'; g.fillRect(0, 0, Wd, Hd);
    if (Wm.waterDist) { var WI = waterImg(Wm), a0 = P(WI.x0, WI.z0); g.imageSmoothingEnabled = true; g.drawImage(WI.cv, a0[0], a0[1], WI.w * WI.s * k, WI.h * WI.s * k); }
    function line(pts, col, w) { if (!pts) return; g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); pts.forEach(function (p, i) { var q = P(p[0], p[1]); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.stroke(); }
    var SI = BC.SITE || {}; line(SI.a46, '#cfd3d8', 7 * k); line(SI.castleLane, '#cfd3d8', 5 * k); line(SI.gateDrive, '#e4dcc8', 5 * k);
    function poly(R, fill, stroke) { g.beginPath(); R.forEach(function (p, i) { var q = P(p[0], p[1]); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); } }
    function rect(cx, cz, hw, hd, an) { var c = Math.cos(an), sn = Math.sin(an); return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(function (p) { return [cx + p[0] * c + p[1] * sn, cz - p[0] * sn + p[1] * c]; }); }
    var ES = BC.ESTATE_SITES || {};
    (ES.pitches || []).forEach(function (p) { poly(rect(p.x, p.z, p.s[0], p.s[1], p.a), '#5aa64f', '#e8f5e0'); poly(rect(p.x, p.z, p.X, p.Z, p.a), null, '#ffffff'); });
    (ES.boat || []).forEach(function (bt) { poly(rect(bt.x, bt.z, bt.w / 2, bt.l / 2, bt.a), '#2f5d3a', '#d7c27a'); });
    if (ES.castle) poly(rect(ES.castle.x, ES.castle.z, 11, 13, ES.castle.a || 0), '#9a948a', '#fff');
    (S.parts || []).forEach(function (part) { (part.levels || []).forEach(function (L) { if (Math.abs(L.y) > 0.3 && !(part.kind !== 'nb' && L === part.levels[0])) return;
      (L.floor || []).forEach(function (r) { poly([Wp(part, r[0], r[1]), Wp(part, r[2], r[1]), Wp(part, r[2], r[3]), Wp(part, r[0], r[3])], part.kind === 'nb' ? '#55657a' : '#c9a990', null); }); }); });
    return (MB.est = { cv: cv, x0: bb[0], z0: bb[1], k: k }); }
  function miniStorey(y) { var i = -1, bd = 1.6; for (var n = 0; n < 4; n++) STOREYS[n][0].forEach(function (sy) { var d = Math.abs(y - sy); if (d < bd) { bd = d; i = n; } }); if (i < 0) return null;
    var key = 'st' + i; if (MB[key] !== undefined) return MB[key]; if (!places.length) build(); var ZG = BC.ZG; if (!ZG || !S) return null;
    var bb = [-100, -160, 70, 10], k = 4, Wd = (bb[2] - bb[0]) * k, Hd = (bb[3] - bb[1]) * k, cv = document.createElement('canvas'); cv.width = Wd; cv.height = Hd;
    var g = cv.getContext('2d'); function P(x, z) { return [(x - bb[0]) * k, (z - bb[1]) * k]; }
    var sy = STOREYS[i][0], Ls = ZG.lv.filter(function (L) { return sy.some(function (q) { return Math.abs(L.y - q) < 0.1; }); }), sel = SEL; SEL = null;
    function shape(list) { g.beginPath(); list.forEach(function (q) { var a = P(q[0][0], q[0][1]); g.moveTo(a[0], a[1]); for (var n = 1; n < 4; n++) { var b = P(q[n][0], q[n][1]); g.lineTo(b[0], b[1]); } g.closePath(); }); }
    try { Ls.forEach(function (L) { var PL = planOf(L.y), img = colourImg(L);
        g.save(); shape(PL.floor); g.fillStyle = '#85929f'; g.fill(); g.clip(); if (img) { g.imageSmoothingEnabled = true; var o0 = P(img.O.X0, img.O.Z0); g.drawImage(img.cv, o0[0], o0[1], img.O.W / img.O.F * k, img.O.H / img.O.F * k); } g.restore();
        g.fillStyle = 'rgba(12,18,26,.95)'; shape(PL.walls); g.fill(); g.fillStyle = 'rgba(150,205,235,.9)'; shape(PL.glass); g.fill(); }); }
    finally { SEL = sel; }
    return (MB[key] = Ls.length ? { cv: cv, x0: bb[0], z0: bb[1], k: k } : null); }
  BC.map = { mini: { estate: miniEstate, storey: miniStorey }, open: open, close: close, places: function () { if (!places.length) build(); return places; }, go: function (i) { if (!places.length) build(); go(places[i]); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(window.BC = window.BC || {});
