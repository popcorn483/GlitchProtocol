(() => { var R = window.__REC, D = R.d, N = R.n, t0 = Date.now();
  var SKIP = {}; Object.keys(R.src).forEach(function (k) { var s = R.src[k]; if (/cars\.js|life\.js|app\.js:515|world\.js:1184/.test(s)) SKIP[k] = 1; });
  var CS = 1, G = new Map(), live = new Uint8Array(N), ax = new Float32Array(N * 6);
  for (var i = 0; i < N; i++) { var o = i * 22; if (SKIP[D[o + 19]]) continue; live[i] = 1;
    var ex = Math.abs(D[o + 3]) * D[o + 12] + Math.abs(D[o + 6]) * D[o + 13] + Math.abs(D[o + 9]) * D[o + 14], ey = Math.abs(D[o + 4]) * D[o + 12] + Math.abs(D[o + 7]) * D[o + 13] + Math.abs(D[o + 10]) * D[o + 14], ez = Math.abs(D[o + 5]) * D[o + 12] + Math.abs(D[o + 8]) * D[o + 13] + Math.abs(D[o + 11]) * D[o + 14];
    var x0 = D[o] - ex, x1 = D[o] + ex, z0 = D[o + 2] - ez, z1 = D[o + 2] + ez; ax.set([x0, D[o + 1] - ey, z0, x1, D[o + 1] + ey, z1], i * 6);
    if (!((x1 - x0) * (z1 - z0) < 2500)) continue;
    for (var gx = Math.floor(x0 / CS); gx <= Math.floor(x1 / CS); gx++) for (var gz = Math.floor(z0 / CS); gz <= Math.floor(z1 / CS); gz++) { var k = gx * 100000 + gz, a = G.get(k); if (!a) G.set(k, a = []); a.push(i); } }
  function inside(j, x, y, z, e) { var o = j * 22, dx = x - D[o], dy = y - D[o + 1], dz = z - D[o + 2];
    return Math.abs(dx * D[o + 3] + dy * D[o + 4] + dz * D[o + 5]) <= D[o + 12] + e && Math.abs(dx * D[o + 6] + dy * D[o + 7] + dz * D[o + 8]) <= D[o + 13] + e && Math.abs(dx * D[o + 9] + dy * D[o + 10] + dz * D[o + 11]) <= D[o + 14] + e; }
  function hits(self, x, y, z, e) { var a = G.get(Math.floor(x / CS) * 100000 + Math.floor(z / CS)), r = []; if (!a) return r;
    for (var q = 0; q < a.length; q++) { var j = a[q]; if (j === self) continue; var b = j * 6; if (x < ax[b] - e || x > ax[b + 3] + e || y < ax[b + 1] - e || y > ax[b + 4] + e || z < ax[b + 2] - e || z > ax[b + 5] + e) continue; if (inside(j, x, y, z, e)) r.push(j); } return r; }
  function wallInfo(j) { var o = j * 22; if (!D[o + 20] || D[o + 7] < 0.999) return null; var h0 = D[o + 12], h2 = D[o + 14];
    return h0 >= h2 ? { ux: D[o + 3], uz: D[o + 5], nx: D[o + 9], nz: D[o + 11], hl: h0, ht: h2 } : { ux: D[o + 9], uz: D[o + 11], nx: D[o + 3], nz: D[o + 5], hl: h2, ht: h0 }; }
  var SL = [], FL = [], seen = {};
  for (i = 0; i < N; i++) { if (!live[i]) continue; var o = i * 22, b = D[o + 19]; if (b !== 1) continue; var w = wallInfo(i); if (!w) continue;
    var H = 2 * D[o + 13]; if (H < 1.0 || w.ht * 2 > 0.9 || w.ht * 2 < 0.08 || w.hl * 2 < 0.2) continue; var m = D[o + 18]; if (m === 10) continue;
    var cx = D[o], cy = D[o + 1], cz = D[o + 2], y0 = cy - D[o + 13], y1 = cy + D[o + 13];
    for (var sg = -1; sg <= 1; sg += 2) { var ex0 = cx + w.ux * sg * w.hl, ez0 = cz + w.uz * sg * w.hl;
      // the first piece along the wall's own line, past its end, within 0.4 m: parallel, overlapping in thickness and height
      var found = -1, gap = 0;
      for (var d = 0.004; d <= 0.4 && found < 0; d += 0.004) { var px = ex0 + w.ux * sg * d, pz = ez0 + w.uz * sg * d, hs = hits(i, px, cy, pz, 0.0);
        for (var q = 0; q < hs.length; q++) { var j = hs[q], wj = wallInfo(j); if (!wj) { found = -2; break; } var qo = j * 22; if (D[qo + 19] !== 1 && D[qo + 19] !== 2) continue;
          if (Math.abs(wj.ux * w.ux + wj.uz * w.uz) > 0.98 || Math.abs(wj.nx * w.ux + wj.nz * w.uz) > 0.98) { found = j; gap = d; break; } } }
      if (found < 0 || gap <= 0.006) continue;
      var jo = found * 22, wj = wallInfo(found); if (Math.abs(wj.nx * w.ux + wj.nz * w.uz) > 0.98) continue;   // (a wall square across the end: a T - its pocket is closed)
      var key = Math.min(i, found) + '_' + Math.max(i, found); if (seen[key]) continue; seen[key] = 1;
      // is the gap open through the wall? the middle of the gap on the line, at three heights, and across the thickness
      var open = 0, gx2 = ex0 + w.ux * sg * gap / 2, gz2 = ez0 + w.uz * sg * gap / 2, ylo = Math.max(y0, D[jo + 1] - D[jo + 13]), yhi = Math.min(y1, D[jo + 1] + D[jo + 13]);
      [0.2, 0.5, 0.8].forEach(function (f) { var yy = ylo + (yhi - ylo) * f, clear = true; for (var t = -0.9; t <= 0.9; t += 0.45) { if (hits(i, gx2 + w.nx * w.ht * t, yy, gz2 + w.nz * w.ht * t, 0.0).length) { clear = false; break; } } if (clear) open++; });
      var fA = 0, fB = 0; [0.3, 0.7].forEach(function (f) { var yy = ylo + (yhi - ylo) * f; if (!hits(i, gx2 + w.nx * (w.ht + 0.04), yy, gz2 + w.nz * (w.ht + 0.04), 0.0).length) fA++; if (!hits(i, gx2 - w.nx * (w.ht + 0.04), yy, gz2 - w.nz * (w.ht + 0.04), 0.0).length) fB++; });
      var cls = (fA && fB) ? 'through' : (fA || fB) ? 'notch' : 'closed';
      // (a sight line square through the gap's middle, 0.8 m past the wall's faces each way, at two heights: nothing on it - you see through)
      if (cls === 'through') { var see = 0; [0.35, 0.65].forEach(function (f) { var yy = ylo + (yhi - ylo) * f, clear = true; for (var t = -(w.ht + 0.8); t <= w.ht + 0.8; t += 0.03) if (hits(-1, gx2 + w.nx * t, yy, gz2 + w.nz * t, 0.0).length) { clear = false; break; } if (clear) see++; }); if (!see) cls = 'deep'; }
      if (open && cls !== 'closed' && gap <= 0.4 && cx > -95 && cx < 80 && cz > -150 && cz < 10) {
        var dn = (D[jo] - cx) * w.nx + (D[jo + 2] - cz) * w.nz, htj = Math.abs(wj.nx * w.nx + wj.nz * w.nz) > 0.98 ? wj.ht : wj.hl, t0 = Math.max(-w.ht, dn - htj), t1 = Math.min(w.ht, dn + htj);
        if (t1 - t0 > 0.03) { var a = Math.atan2(-w.uz, w.ux), mx = gx2 + w.nx * (t0 + t1) / 2, mz = gz2 + w.nz * (t0 + t1) / 2, L2 = gap + 0.006;
          FL.push([+mx.toFixed(4), +((ylo + yhi) / 2).toFixed(4), +mz.toFixed(4), +a.toFixed(5), +L2.toFixed(4), +(yhi - ylo).toFixed(4), +(t1 - t0).toFixed(4), +D[o + 15].toFixed(4), +D[o + 16].toFixed(4), +D[o + 17].toFixed(4), D[o + 18], cls]);
          // the finish on each face of the wall beside the gap (a plaster skin on a brick or stone core), carried across it too
          [-1, 1].forEach(function (sd) { var off = sd > 0 ? t1 : t0, px = ex0 - w.ux * sg * 0.03 + w.nx * (off + sd * 0.006), pz = ez0 - w.uz * sg * 0.03 + w.nz * (off + sd * 0.006), hs2 = hits(i, px, (ylo + yhi) / 2, pz, 0.012);
            for (var q2 = 0; q2 < hs2.length; q2++) { var k2 = hs2[q2], wk = wallInfo(k2); if (!wk || wk.ht * 2 > 0.03 || Math.abs(wk.nx * w.nx + wk.nz * w.nz) < 0.98) continue; var ko = k2 * 22;
              var dk = (D[ko] - cx) * w.nx + (D[ko + 2] - cz) * w.nz, so = dk + sd * Math.max(wk.ht, 0.002);
              var sx = gx2 + w.nx * (dk + sd * 0.001), sz = gz2 + w.nz * (dk + sd * 0.001);
              FL.push([+sx.toFixed(4), +((ylo + yhi) / 2).toFixed(4), +sz.toFixed(4), +a.toFixed(5), +L2.toFixed(4), +(yhi - ylo).toFixed(4), +Math.max(0.004, Math.abs(so - dk) * 2).toFixed(4), +D[ko + 15].toFixed(4), +D[ko + 16].toFixed(4), +D[ko + 17].toFixed(4), D[ko + 18], 'skin']); break; } }); } }
      if (open) SL.push([cls, fA ? 1 : -1, i, found, +gap.toFixed(3), open, +gx2.toFixed(2), +((ylo + yhi) / 2).toFixed(2), +gz2.toFixed(2), +(2 * w.ht).toFixed(2), +(yhi - ylo).toFixed(2), m, D[jo + 18], +Math.atan2(w.uz, w.ux).toFixed(3)]); } }
  return JSON.stringify({ ms: Date.now() - t0, slits: SL, fill: FL }); })()
