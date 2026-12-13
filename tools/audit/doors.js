// (v281) every door checked in the loaded game (tools/audit/reach.py runs it like reach.js): its width, and whether you can walk
// through it - the lanes across the doorway from 1 m on one side to 1 m on the other, clear of every wall, pane, rail and piece of
// furniture (the player 0.28 m round, furniture 0.2 m) - and floor under both ends. Store doors (shut on purpose) are skipped.
async () => {
  var R = BC.replica, W = R.W, RAD = 0.28, STP = 0.42, HT = 1.75, out = { n: 0, narrow: [], blocked: [], exits: (BC.__exits || []).length };
  function hit(x, z, y) { var L = R.nearAll(x, z, RAD + 0.15);
    for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.dead || c.kind === 3 || c.kind === 4 || c.kind === 5) continue; if (c.y1 <= y + STP || c.y0 >= y + HT) continue;
      var l = W.cols.local(c, x, z), qx = Math.max(-c.hw, Math.min(c.hw, l[0])), qz = Math.max(-c.hd, Math.min(c.hd, l[1]));
      if (Math.hypot(l[0] - qx, l[1] - qz) < (c.kind === 7 ? 0.2 : RAD)) return c; } return null; }
  ((W.doors && W.doors.list) || []).forEach(function (d) { if (d.store || d.slide || d.locked) return; out.n++;
    var ux = Math.cos(d.a), uz = -Math.sin(d.a), nx = Math.sin(d.a), nz = Math.cos(d.a), leaf = d.pair ? d.len / 2 : d.len;
    if (leaf < 0.7) out.narrow.push([+d.x.toFixed(2), +d.z.toFixed(2), d.y, +d.len.toFixed(2)]);
    var ok = false, why = null, half = Math.max(0, d.len / 2 - RAD - 0.02);
    for (var o = -half; o <= half + 1e-6 && !ok; o += Math.max(0.1, half / 3 || 1)) { var bad = null;
      for (var t = -1.0; t <= 1.0 + 1e-6; t += 0.1) { var x = d.x + ux * o + nx * t, z = d.z + uz * o + nz * t, c = hit(x, z, d.y);
        if (c) { bad = 'k' + c.kind + '@' + c.cx.toFixed(2) + ',' + c.cz.toFixed(2); break; }
        if (Math.abs(t) > 0.85) { var g = R.floorUnder(x, z, d.y + 0.5, 0.05); if (Math.abs(g - d.y) > 0.5) { bad = 'nofloor ' + (t > 0 ? 'A' : 'B'); break; } } }
      if (!bad) ok = true; else why = bad; }
    if (!ok) out.blocked.push([+d.x.toFixed(2), +d.z.toFixed(2), d.y, +d.len.toFixed(2), why, d.exit ? 'exit' : '', BC.roomAt ? (BC.roomAt(d.x + nx * 0.9, d.y + 0.3, d.z + nz * 0.9) || '') + '|' + (BC.roomAt(d.x - nx * 0.9, d.y + 0.3, d.z - nz * 0.9) || '') : '']); });
  return JSON.stringify(out); }
