(function(){
  // every seal piece (data/seal.js) capped at the top of the walls and panes it closes the gap between: a seal rising past them is a
  //  post standing up out of a roof or over a wall head. One touching nothing at all (beyond other seals) is dropped.
  var SE = BC.SEAL || [], seen = new Set(), all = [];
  W.cols.grid.forEach(function (L) { L.forEach(function (c) { if (seen.has(c)) return; seen.add(c); if ((c.kind === 1 || c.kind === 2) && !c.off) all.push(c); }); });
  function key(x, z) { return Math.round(x * 50) + ',' + Math.round(z * 50); }
  var byPos = {}; all.forEach(function (c) { var k = key(c.cx, c.cz); (byPos[k] = byPos[k] || []).push(c); });
  var sc = SE.map(function (e) { var L = byPos[key(e[2], e[3])] || []; for (var i = 0; i < L.length; i++) { var c = L[i]; if (Math.abs(c.y1 - (e[0] + e[1])) < 0.02 && Math.abs(c.cx - e[2]) < 0.01 && Math.abs(c.cz - e[3]) < 0.01) return c; } return null; });
  var isSeal = new Set(sc.filter(Boolean));
  var top = sc.map(function (c) { return c ? c.y1 : null; });
  function touching(c) {   // the pieces round its edge (6 cm out), each with its vertical extent
    var hw = c.hw + 0.06, hd = c.hd + 0.06, per = [], n, i, got = new Map();
    n = Math.max(2, Math.ceil(hw * 2 / 0.08)); for (i = 0; i <= n; i++) { var u = -hw + 2 * hw * i / n; per.push([u, -hd], [u, hd]); }
    n = Math.max(2, Math.ceil(hd * 2 / 0.08)); for (i = 0; i <= n; i++) { var v = -hd + 2 * hd * i / n; per.push([-hw, v], [hw, v]); }
    per.forEach(function (p) { var x = c.cx + p[0] * c.ca + p[1] * c.sa, z = c.cz - p[0] * c.sa + p[1] * c.ca, Ls = RP.nearAll(x, z, 0.05);
      Ls.forEach(function (k) { if (k === c || k.off || (k.kind !== 1 && k.kind !== 2)) return; if (k.y1 < c.y0 + 0.1 || k.y0 > c.y1 - 0.1) return;
        var l = C.local(k, x, z); if (Math.abs(l[0]) <= k.hw + 0.01 && Math.abs(l[1]) <= k.hd + 0.01) got.set(k, 1); }); });
    return Array.from(got.keys()); }
  var NB = sc.map(function (c) { return c ? touching(c) : []; }), idx = new Map(); sc.forEach(function (c, i) { if (c) idx.set(c, i); });
  for (var it = 0; it < 3; it++) sc.forEach(function (c, i) { if (!c) return; var t = -1e9;
    NB[i].forEach(function (k) { var kt = isSeal.has(k) ? top[idx.get(k)] : k.y1; if (kt != null) t = Math.max(t, kt); });
    top[i] = Math.min(c.y1, t); });
  var out = [];
  sc.forEach(function (c, i) { if (!c) { out.push([i, 'nomatch']); return; } if (top[i] < c.y1 - 0.05) out.push([i, +top[i].toFixed(3), +c.y0.toFixed(2), +c.y1.toFixed(2), +c.cx.toFixed(2), +c.cz.toFixed(2), NB[i].length]); });
  return { n: SE.length, matched: sc.filter(Boolean).length, cap: out };
})()
