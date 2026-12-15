(() => { var R = window.__REC, D = R.d, N = R.n, t0 = Date.now(), X = window.ZF_BOX || [-95, -150, 80, 10];
  var SKIP = {}; Object.keys(R.src).forEach(function (k) { var s = R.src[k]; if (/cars\.js|life\.js|app\.js:515/.test(s)) SKIP[k] = 1; });
  // every face of every box-like piece: plane (unit normal, offset), its rectangle in the plane
  var F = new Map(), nf = 0;
  var AX = [[3, 12, 1, 2], [6, 13, 4, 8], [9, 14, 16, 32]];   // (axis column, half-extent slot, + face bit, - face bit)
  for (var i = 0; i < N; i++) { var o = i * 22, mask = D[o + 20]; if (!mask || SKIP[D[o + 19]]) continue; var cx = D[o], cz = D[o + 2]; if (cx < X[0] || cx > X[2] || cz < X[1] || cz > X[3]) continue;
    for (var a = 0; a < 3; a++) for (var sg = -1; sg <= 1; sg += 2) { if (!(mask & (sg > 0 ? AX[a][2] : AX[a][3]))) continue;
      var nx = D[o + AX[a][0]] * sg, ny = D[o + AX[a][0] + 1] * sg, nz = D[o + AX[a][0] + 2] * sg, h = D[o + AX[a][1]];
      var px = D[o] + nx * h, py = D[o + 1] + ny * h, pz = D[o + 2] + nz * h, off = nx * px + ny * py + nz * pz;
      var key = Math.round(nx * 200) + ',' + Math.round(ny * 200) + ',' + Math.round(nz * 200) + ',' + Math.round(off * 1000);
      var b = [], ok = true; for (var q = 0; q < 3; q++) if (q !== a) b.push([D[o + AX[q][0]], D[o + AX[q][0] + 1], D[o + AX[q][0] + 2], D[o + AX[q][1]]]);
      var f = { i: i, n: [nx, ny, nz], off: off, c: [px, py, pz], b: b, col: [D[o + 15], D[o + 16], D[o + 17]], m: D[o + 18] };
      var arr = F.get(key); if (!arr) F.set(key, arr = []); arr.push(f); nf++; } }
  function proj(f, ax) { var r = 0; for (var k = 0; k < 2; k++) { var e = f.b[k]; r += Math.abs(e[0] * ax[0] + e[1] * ax[1] + e[2] * ax[2]) * e[3]; } return r; }
  function overlap(f, g) { // rectangles in a common plane: separating-axis test on the four in-plane edge directions; returns a rough overlap area
    var axes = [f.b[0], f.b[1], g.b[0], g.b[1]], minw = 1e9;
    for (var k = 0; k < 4; k++) { var ax = axes[k], d = (g.c[0] - f.c[0]) * ax[0] + (g.c[1] - f.c[1]) * ax[1] + (g.c[2] - f.c[2]) * ax[2], w = proj(f, ax) + proj(g, ax) - Math.abs(d); if (w <= 0.001) return 0; if (w < minw) minw = w; }
    // (area: the overlap along f's two axes)
    var a1 = Math.min(2 * f.b[0][3], 2 * g.b[0][3] + 2 * g.b[1][3], proj(f, f.b[0]) + proj(g, f.b[0]) - Math.abs((g.c[0] - f.c[0]) * f.b[0][0] + (g.c[1] - f.c[1]) * f.b[0][1] + (g.c[2] - f.c[2]) * f.b[0][2]));
    var a2 = Math.min(2 * f.b[1][3], 2 * g.b[0][3] + 2 * g.b[1][3], proj(f, f.b[1]) + proj(g, f.b[1]) - Math.abs((g.c[0] - f.c[0]) * f.b[1][0] + (g.c[1] - f.c[1]) * f.b[1][1] + (g.c[2] - f.c[2]) * f.b[1][2]));
    return Math.max(0, a1) * Math.max(0, a2); }
  var HITS = [], seen = new Set();
  F.forEach(function (arr, key) { var p = key.split(','), base = p.slice(0, 3).join(','), o0 = +p[3];
    [o0, o0 + 1].forEach(function (oo) { var other = oo === o0 ? arr : F.get(base + ',' + oo); if (!other) return;
      for (var x = 0; x < arr.length; x++) for (var y = (other === arr ? x + 1 : 0); y < other.length; y++) { var f = arr[x], g = other[y]; if (f.i === g.i) continue;
        if (Math.abs(f.off - g.off) > 0.0015) continue;
        var dc = Math.max(Math.abs(f.col[0] - g.col[0]), Math.abs(f.col[1] - g.col[1]), Math.abs(f.col[2] - g.col[2])); if (dc < 0.015 && f.m === g.m) continue;
        var A = overlap(f, g); if (A < 0.0015) continue;
        var k2 = Math.min(f.i, g.i) + '_' + Math.max(f.i, g.i); if (seen.has(k2)) continue; seen.add(k2);
        HITS.push([+f.c[0].toFixed(2), +f.c[1].toFixed(2), +f.c[2].toFixed(2), f.n.map(function (v) { return +v.toFixed(2); }), +A.toFixed(3), f.i, g.i, f.m, g.m, +dc.toFixed(2), D[f.i * 22 + 19], D[g.i * 22 + 19]]); } }); });
  return JSON.stringify({ ms: Date.now() - t0, faces: nf, hits: HITS }); })()
