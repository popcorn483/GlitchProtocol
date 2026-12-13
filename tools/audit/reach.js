// (v281) can you walk into every room? Run in the loaded game (tools/audit/reach.py). For each storey the free floor is laid out on a
// 0.2 m grid - a cell is free where the player (0.28 m round, furniture 0.2 m) stands clear of every collider between 0.42 m (a
// step) and 1.75 m (head) over a floor at that storey - and joined into connected pieces. A room is shut off when the piece its
// label stands in never leaves the room's own outline (no way out through any door), or holds under 70% of the room's free floor
// (its furniture walls part of it off). Stores, cupboards and plant rooms are meant to be shut and are listed apart.
async () => {
  var R = BC.replica, W = R.W, S = BC.SCHOOL, G = 0.2, RAD = 0.28, HT = 1.75, STP = 0.42, out = [];
  var STORE = /\b(stores?|storage|st\.?|cupboards?|cpd|clnr|cleaners?'?s?|maintenance|plant|riser|switch room|boiler|comms|tank|duct|void|server|data|elec|meter|kiln|darkroom|lift|shaft)\b/i;
  function free(x, z, y) {
    var L = R.nearAll(x, z, RAD + 0.15);
    for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.dead || c.kind === 3 || c.kind === 4 || c.kind === 5) continue; if (c.y1 <= y + STP || c.y0 >= y + HT) continue;
      var l = W.cols.local(c, x, z), qx = Math.max(-c.hw, Math.min(c.hw, l[0])), qz = Math.max(-c.hd, Math.min(c.hd, l[1])), d = Math.hypot(l[0] - qx, l[1] - qz);
      if (d < (c.kind === 7 ? 0.2 : RAD)) return false; }
    var g = R.floorUnder(x, z, y + 0.5, 0.05); return Math.abs(g - y) < 0.45; }
  var RL = (S.rooms || []).concat((BC.PH_LABELS || []).map(function (l) { return [l[0], l[1], l[2], l[4], null, 0, 'ph']; }));   // (and Portora House's rooms - no outline: a room is shut off when its piece is small)
  var ys = {}; RL.forEach(function (r) { var y = Math.round(r[2] * 100) / 100; ys[y] = ys[y] || []; ys[y].push(r); });
  var bad = [], shut = [], nRooms = 0;
  Object.keys(ys).forEach(function (yk) { var y = +yk, RS = ys[yk];
    var x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; RS.forEach(function (r) { var b = r[4] || [r[0] - 3, r[1] - 3, r[0] + 3, r[1] + 3]; x0 = Math.min(x0, b[0] - 6); z0 = Math.min(z0, b[1] - 6); x1 = Math.max(x1, b[2] + 6); z1 = Math.max(z1, b[3] + 6); });
    var nx = Math.ceil((x1 - x0) / G), nz = Math.ceil((z1 - z0) / G), F = new Uint8Array(nx * nz), C = new Int32Array(nx * nz), sizes = [0];
    for (var j = 0; j < nz; j++) for (var i = 0; i < nx; i++) F[j * nx + i] = free(x0 + (i + 0.5) * G, z0 + (j + 0.5) * G, y) ? 1 : 0;
    var nc = 0, st = [];
    for (var k = 0; k < F.length; k++) { if (!F[k] || C[k]) continue; nc++; var n = 0; st.push(k); C[k] = nc;
      while (st.length) { var q = st.pop(); n++; var qi = q % nx, qj = (q - qi) / nx;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (e) { var ii = qi + e[0], jj = qj + e[1]; if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) return; var kk = jj * nx + ii; if (F[kk] && !C[kk]) { C[kk] = nc; st.push(kk); } }); }
      sizes.push(n); }
    RS.forEach(function (r) { nRooms++; var name = r[3], b = r[4];
      if (!b && r[6] === 'ph') { var ci0 = Math.floor((r[0] - x0) / G), cj0 = Math.floor((r[1] - z0) / G), cp = 0, bd = 1e9;
        for (var dj0 = -10; dj0 <= 10; dj0++) for (var di0 = -10; di0 <= 10; di0++) { var i0 = ci0 + di0, j0 = cj0 + dj0; if (i0 < 0 || j0 < 0 || i0 >= nx || j0 >= nz) continue; var kk0 = j0 * nx + i0; if (C[kk0] && di0 * di0 + dj0 * dj0 < bd) { bd = di0 * di0 + dj0 * dj0; cp = C[kk0]; } }
        var ar = cp ? sizes[cp] * G * G : 0, rec0 = { room: 'PH ' + name, y: y, at: [+r[0].toFixed(2), +r[1].toFixed(2)], piece: +ar.toFixed(1) };
        if (STORE.test(name)) { shut.push(rec0); return; } if (ar < 40) bad.push(rec0); return; }
      if (!b) return;
      var ci = Math.floor((r[0] - x0) / G), cj = Math.floor((r[1] - z0) / G), comp = 0, best = 1e9;
      for (var dj = -8; dj <= 8; dj++) for (var di = -8; di <= 8; di++) { var ii = ci + di, jj = cj + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue; var kk = jj * nx + ii;
        if (!C[kk]) continue; var x = x0 + (ii + 0.5) * G, z = z0 + (jj + 0.5) * G; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; var dd = di * di + dj * dj; if (dd < best) { best = dd; comp = C[kk]; } }
      if (!comp) return;
      var inRoom = 0, inComp = 0, outside = 0, pc = {};
      for (var jj = Math.max(0, Math.floor((b[1] - 1.5 - z0) / G)); jj < Math.min(nz, Math.ceil((b[3] + 1.5 - z0) / G)); jj++) for (var ii = Math.max(0, Math.floor((b[0] - 1.5 - x0) / G)); ii < Math.min(nx, Math.ceil((b[2] + 1.5 - x0) / G)); ii++) {
        var kk = jj * nx + ii, x = x0 + (ii + 0.5) * G, z = z0 + (jj + 0.5) * G, ins = x > b[0] + 0.3 && x < b[2] - 0.3 && z > b[1] + 0.3 && z < b[3] - 0.3;
        if (ins && C[kk] && BC.roomAt(x, y + 0.3, z) === name) { inRoom++; if (C[kk] === comp) inComp++; else pc[C[kk]] = (pc[C[kk]] || 0) + 1; } }
      // (the piece leaves the room: any of its cells more than 0.8 m outside the outline)
      var leaves = sizes[comp] * G * G > (b[2] - b[0] + 1.6) * (b[3] - b[1] + 1.6) + 0.5;
      var frac = inRoom ? inComp / inRoom : 1, rec = { room: name, y: y, at: [+r[0].toFixed(2), +r[1].toFixed(2)], piece: +(sizes[comp] * G * G).toFixed(1), reach: +frac.toFixed(2) };
      if (STORE.test(name)) { if (leaves) rec.note = 'store open'; shut.push(rec); return; }
      if (!leaves || frac < 0.7) bad.push(rec); });
  });
  return JSON.stringify({ rooms: nRooms, bad: bad, stores: shut.length, storesOpen: shut.filter(function (s) { return s.note; }) }); }
