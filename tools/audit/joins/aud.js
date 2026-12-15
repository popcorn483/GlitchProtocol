(() => { var R = window.__REC, D = R.d, N = R.n, W = BC.replica.W, t0 = Date.now();
  var SKIP = {}; Object.keys(R.src).forEach(function (k) { var s = R.src[k]; if (/cars\.js|life\.js|app\.js:515|world\.js:1184/.test(s)) SKIP[k] = 1; });
  // index of supports: every piece outside the skipped builders, by 1 m cells of its box round
  var CS = 1, G = new Map(), live = new Uint8Array(N), ax = new Float32Array(N * 6);
  for (var i = 0; i < N; i++) { var o = i * 22; if (SKIP[D[o + 19]]) continue; live[i] = 1;
    var ex = Math.abs(D[o + 3]) * D[o + 12] + Math.abs(D[o + 6]) * D[o + 13] + Math.abs(D[o + 9]) * D[o + 14],
      ey = Math.abs(D[o + 4]) * D[o + 12] + Math.abs(D[o + 7]) * D[o + 13] + Math.abs(D[o + 10]) * D[o + 14],
      ez = Math.abs(D[o + 5]) * D[o + 12] + Math.abs(D[o + 8]) * D[o + 13] + Math.abs(D[o + 11]) * D[o + 14];
    var x0 = D[o] - ex, x1 = D[o] + ex, z0 = D[o + 2] - ez, z1 = D[o + 2] + ez; ax.set([x0, D[o + 1] - ey, z0, x1, D[o + 1] + ey, z1], i * 6);
    if (!((x1 - x0) * (z1 - z0) < 2500)) continue;
    for (var gx = Math.floor(x0 / CS); gx <= Math.floor(x1 / CS); gx++) for (var gz = Math.floor(z0 / CS); gz <= Math.floor(z1 / CS); gz++) { var k = gx * 100000 + gz, a = G.get(k); if (!a) G.set(k, a = []); a.push(i); } }
  function inside(j, x, y, z, e) { var o = j * 22, dx = x - D[o], dy = y - D[o + 1], dz = z - D[o + 2];
    return Math.abs(dx * D[o + 3] + dy * D[o + 4] + dz * D[o + 5]) <= D[o + 12] + e && Math.abs(dx * D[o + 6] + dy * D[o + 7] + dz * D[o + 8]) <= D[o + 13] + e && Math.abs(dx * D[o + 9] + dy * D[o + 10] + dz * D[o + 11]) <= D[o + 14] + e; }
  function hit(self, x, y, z, e) { var a = G.get(Math.floor(x / CS) * 100000 + Math.floor(z / CS)); if (!a) return -1;
    for (var q = 0; q < a.length; q++) { var j = a[q]; if (j === self) continue; var b = j * 6; if (x < ax[b] - e || x > ax[b + 3] + e || y < ax[b + 1] - e || y > ax[b + 4] + e || z < ax[b + 2] - e || z > ax[b + 5] + e) continue; if (inside(j, x, y, z, e)) return j; } return -1; }
  function gnd(x, z) { try { return W.groundAt(x, z); } catch (e) { return -99; } }
  var WALLS = [], TRIMS = [], nW = 0, nT = 0;
  function hx(o) { return '#' + [15, 16, 17].map(function (k) { var v = Math.round(Math.pow(Math.max(0, Math.min(1, D[o + k])), 1 / 2.2) * 255); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  for (i = 0; i < N; i++) { if (!live[i]) continue; var o = i * 22, b = D[o + 19]; if (b !== 1 && b !== 2) continue; if (!D[o + 20]) continue; if (D[o + 7] < 0.999) continue;
    var h0 = D[o + 12], h1 = D[o + 13], h2 = D[o + 14], L = 2 * Math.max(h0, h2), T = 2 * Math.min(h0, h2), H = 2 * h1;
    var ux, uz, nxv, nzv, hl, ht; if (h0 >= h2) { ux = D[o + 3]; uz = D[o + 5]; nxv = D[o + 9]; nzv = D[o + 11]; hl = h0; ht = h2; } else { ux = D[o + 9]; uz = D[o + 11]; nxv = D[o + 3]; nzv = D[o + 5]; hl = h2; ht = h0; }
    var isW = H >= 1.0 && T <= 0.8 && L >= 0.4, isT = !isW && H <= 0.5 && T <= 0.4 && L >= 0.8; if (!isW && !isT) continue;
    var cx = D[o], cy = D[o + 1], cz = D[o + 2], y0 = cy - h1, y1 = cy + h1, ns = Math.max(2, Math.ceil(L / 0.3)), e = 0.025;
    var base = 0, side = 0, emb = 0, runF = 0, runMax = 0;
    for (var s = 0; s < ns; s++) { var tt = -hl + (s + 0.5) * 2 * hl / ns, px = cx + ux * tt, pz = cz + uz * tt, ok = false, ok2 = false;
      if (isW) { if (hit(i, px, y0 - 0.005, pz, 0.03) >= 0 || hit(i, px + nxv * ht * 0.8, y0 - 0.005, pz + nzv * ht * 0.8, 0.03) >= 0 || hit(i, px - nxv * ht * 0.8, y0 - 0.005, pz - nzv * ht * 0.8, 0.03) >= 0 || gnd(px, pz) > y0 - 0.35) base++;
        for (var hh = 0.2; hh < 0.9; hh += 0.3) { var py = y0 + H * hh; if (hit(i, px + nxv * (ht + e), py, pz + nzv * (ht + e), 0.005) >= 0 || hit(i, px - nxv * (ht + e), py, pz - nzv * (ht + e), 0.005) >= 0) { ok2 = true; break; } }
        if (ok2) side++; }
      else { var pts = [[px, cy, pz], [px + nxv * (ht + e), cy, pz + nzv * (ht + e)], [px - nxv * (ht + e), cy, pz - nzv * (ht + e)], [px, y0 - e, pz], [px, y1 + e, pz]];
        for (var pp = 0; pp < pts.length; pp++) if (hit(i, pts[pp][0], pts[pp][1], pts[pp][2], 0.006) >= 0) { ok = true; break; }
        if (!ok && pts[3][1] < gnd(px, pz) + 0.05) ok = true;
        if (ok) side++; else { runF++; if (runF > runMax) runMax = runF; } if (ok) runF = 0; } }
    var ends = 0; if (isW) [-1, 1].forEach(function (sg) { var ex2 = cx + ux * sg * (hl + e), ez2 = cz + uz * sg * (hl + e), got = false; for (var hh = 0.15; hh < 1; hh += 0.35) if (hit(i, ex2, y0 + H * hh, ez2, 0.02) >= 0) { got = true; break; } if (got) ends++; });
    var rec = { i: i, p: [+cx.toFixed(2), +y0.toFixed(2), +cz.toFixed(2)], L: +L.toFixed(2), T: +T.toFixed(2), H: +H.toFixed(2), c: hx(o), m: D[o + 18], b: b };
    if (isW) { nW++; rec.base = +(base / ns).toFixed(2); rec.side = +(side / ns).toFixed(2); rec.ends = ends; if (rec.base < 0.5 || (ends === 0 && rec.side < 0.3)) WALLS.push(rec); }
    else { nT++; rec.sup = +(side / ns).toFixed(2); rec.run = +(runMax * 2 * hl / ns).toFixed(2); if (rec.run >= 0.9) TRIMS.push(rec); } }
  return JSON.stringify({ ms: Date.now() - t0, N: N, nW: nW, nT: nT, walls: WALLS, trims: TRIMS }); })()
