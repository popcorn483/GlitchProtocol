// (v303) furniture clipping audit: load the game with ?furnaudit (js/furnish.js files every part with its piece), then run this in
//  the page (tools/audit via lt4s-style runner). Finds parts of different pieces that run into each other by more than TOL on every
//  axis, and parts that run into a wall or a pane. Output: JSON { pairs: [[tagA, tagB, depth, x, z, y]], walls: [[tag, depth, x, z, y]] }
(function () {
  var F = BC.__FA; if (!F) return JSON.stringify({ err: 'no audit (load with ?furnaudit)' });
  var R = F.r, T = F.tag, N = R.length / 9, TOL = +(window.__clipTol || 0.03), S = 1;
  function ex(o) { return [Math.abs(R[o + 4] * R[o + 2]) + Math.abs(R[o + 5] * R[o + 3]), Math.abs(R[o + 4] * R[o + 3]) + Math.abs(R[o + 5] * R[o + 2])]; }
  function axes(o) { return [[R[o + 2], R[o + 3], R[o + 4]], [-R[o + 3], R[o + 2], R[o + 5]]]; }   // (unit axis x, z, half extents)
  function pen(cA, AA, cB, BB) {   // SAT: least overlap over the four axes (negative: apart)
    var dx = cB[0] - cA[0], dz = cB[1] - cA[1], best = 1e9, ax = [AA[0], AA[1], BB[0], BB[1]];
    for (var i = 0; i < 4; i++) { var n = ax[i], d = Math.abs(dx * n[0] + dz * n[1]);
      var ra = AA[0][2] * Math.abs(AA[0][0] * n[0] + AA[0][1] * n[1]) + AA[1][2] * Math.abs(AA[1][0] * n[0] + AA[1][1] * n[1]);
      var rb = BB[0][2] * Math.abs(BB[0][0] * n[0] + BB[0][1] * n[1]) + BB[1][2] * Math.abs(BB[1][0] * n[0] + BB[1][1] * n[1]);
      var o = ra + rb - d; if (o < best) best = o; if (best < TOL) return best; }
    return best; }
  var G = new Map();
  for (var i = 0; i < N; i++) { var o = i * 9; if (Math.max(R[o + 4], R[o + 5]) < 0.015 || R[o + 7] - R[o + 6] < 0.005 || /^Ldisplays/.test(T[i])) continue; var e = ex(o); if (e[0] > 12 || e[1] > 12) continue;
    for (var gx = Math.floor((R[o] - e[0]) / S); gx <= Math.floor((R[o] + e[0]) / S); gx++) for (var gz = Math.floor((R[o + 1] - e[1]) / S); gz <= Math.floor((R[o + 1] + e[1]) / S); gz++) {
      var k = (gx + 5000) * 10000 + gz + 5000, L = G.get(k); if (!L) G.set(k, L = []); L.push(i); } }
  var seen = new Map();
  G.forEach(function (L) {
    for (var a = 0; a < L.length; a++) { var i = L[a], oi = i * 9, gi = R[oi + 8];
      for (var b = a + 1; b < L.length; b++) { var j = L[b], oj = j * 9, gj = R[oj + 8]; if (gi === gj) continue;
        var yo = Math.min(R[oi + 7], R[oj + 7]) - Math.max(R[oi + 6], R[oj + 6]); if (yo < TOL) continue;
        var key = gi < gj ? gi + '|' + gj : gj + '|' + gi, prev = seen.get(key);
        var p = pen([R[oi], R[oi + 1]], axes(oi), [R[oj], R[oj + 1]], axes(oj)); if (p < TOL) continue; var dep = Math.min(p, yo);
        if (!prev || dep > prev[2]) seen.set(key, [T[i], T[j], +dep.toFixed(3), +((R[oi] + R[oj]) / 2).toFixed(2), +((R[oi + 1] + R[oj + 1]) / 2).toFixed(2), +Math.max(R[oi + 6], R[oj + 6]).toFixed(2), i, j]); } } });
  var pairs = []; seen.forEach(function (v) { pairs.push(v); }); pairs.sort(function (a, b) { return b[2] - a[2]; });
  // the walls and panes
  var W = BC.replica && BC.replica.W, C = W && W.cols, walls = new Map();
  if (C) for (var i2 = 0; i2 < N; i2++) { var o2 = i2 * 9; if (Math.max(R[o2 + 4], R[o2 + 5]) < 0.015 || /^Ldisplays/.test(T[i2])) continue; var e2 = ex(o2), A2 = axes(o2), cand = new Set();
    for (var x = R[o2] - e2[0]; x <= R[o2] + e2[0] + 0.5; x += 0.5) for (var z = R[o2 + 1] - e2[1]; z <= R[o2 + 1] + e2[1] + 0.5; z += 0.5) C.near(Math.min(x, R[o2] + e2[0]), Math.min(z, R[o2 + 1] + e2[1])).forEach(function (c) { cand.add(c); });
    cand.forEach(function (c) { if (c.dead || c.game || (c.kind !== 1 && c.kind !== 2) || c.y1 - c.y0 > 60) return; var yo = Math.min(R[o2 + 7], c.y1) - Math.max(R[o2 + 6], c.y0); if (yo < TOL) return;
      var p = pen([R[o2], R[o2 + 1]], A2, [c.cx, c.cz], [[c.ca, -c.sa, c.hw], [c.sa, c.ca, c.hd]]); if (p < TOL) return; var g = R[o2 + 8], prev = walls.get(g), dep = Math.min(p, yo);
      if (!prev || dep > prev[1]) walls.set(g, [T[i2], +dep.toFixed(3), +R[o2].toFixed(2), +R[o2 + 1].toFixed(2), +R[o2 + 6].toFixed(2), c.kind, [+c.cx.toFixed(2), +c.cz.toFixed(2), +c.hw.toFixed(2), +c.hd.toFixed(2), +Math.atan2(c.sa, c.ca).toFixed(3), +c.y0.toFixed(2), +c.y1.toFixed(2)], [+R[o2 + 4].toFixed(2), +R[o2 + 5].toFixed(2), +R[o2 + 7].toFixed(2)]]); }); }
  var wl = []; walls.forEach(function (v) { wl.push(v); }); wl.sort(function (a, b) { return b[1] - a[1]; });
  return JSON.stringify({ n: N, pairs: pairs.map(function (p) { return p.slice(0, 6); }), walls: wl });
})()
