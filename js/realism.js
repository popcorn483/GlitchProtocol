/* Photo-real light (v263): the maps the realistic look reads, made once from the plans when the school is built.
   Two textures over the new build and Portora House, 20 cm to a pixel, looked up by the main shader (js/engine.js) where the
   "Photo-real" look is on:
     A  r, g, b - the new build's floors at Level B1, 00 and 01: rooms under the LED ceiling grid, lit by its panels
        a       - indoors anywhere (the new build and Portora House): the light in there is the rooms' own, not the sky's
     C  r, g, b - (1 m to a pixel) the height of the ceiling over each storey's floor: where the panels hang
        a       - (v328) daylight from the outside windows, spread a few metres into the rooms
     B  r, g, b - how close the walls (and, less, glazing and standing furniture) are, storey by storey, blurred over ~60 cm: floors
                  darken into their edges and corners, ceilings along their walls, walls into their internal corners
        a       - the buildings' footprints, blurred over ~1.2 m: the ground outside darkens towards the foot of every wall */
(function (BC) {
  'use strict';
  var RES = 0.2, LV = [-4.15, 0, 4.15];
  function blur(a, w, h, r, it) {   // a separable box blur, run it times over (twice is close to a gaussian); zero beyond the edges
    var t = new Float32Array(a.length), q = 1 / (2 * r + 1), x, y, s, o;
    for (var k = 0; k < it; k++) {
      for (y = 0; y < h; y++) { o = y * w; s = 0; for (x = 0; x <= r && x < w; x++) s += a[o + x];
        for (x = 0; x < w; x++) { t[o + x] = s * q; if (x + r + 1 < w) s += a[o + x + r + 1]; if (x - r >= 0) s -= a[o + x - r]; } }
      for (x = 0; x < w; x++) { s = 0; for (y = 0; y <= r && y < h; y++) s += t[y * w + x];
        for (y = 0; y < h; y++) { a[y * w + x] = s * q; if (y + r + 1 < h) s += t[(y + r + 1) * w + x]; if (y - r >= 0) s -= t[(y - r) * w + x]; } } }
    return a; }
  BC.realMasks = function (ctx) {
    var S = ctx.S, cols = ctx.cols, R = ctx.R; if (!S || !cols || !R || !R.setMasks || typeof document === 'undefined') return;
    var t0 = performance.now(), parts = S.parts || [], x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    function toW(p, lx, lz) { var a = p.ang || 0, c = Math.cos(a), s = Math.sin(a); return [lx * c + lz * s, -lx * s + lz * c]; }
    parts.forEach(function (p) { if (p.kind !== 'nb' && p.kind !== 'ph') return; (p.levels || []).forEach(function (L) { (L.floor || []).forEach(function (f) {
      [[f[0], f[1]], [f[2], f[1]], [f[2], f[3]], [f[0], f[3]]].forEach(function (q) { var w = toW(p, q[0], q[1]); x0 = Math.min(x0, w[0]); x1 = Math.max(x1, w[0]); z0 = Math.min(z0, w[1]); z1 = Math.max(z1, w[1]); }); }); }); });
    if (!(x1 > x0)) return; x0 -= 4; z0 -= 4; x1 += 4; z1 += 4;
    var W = Math.ceil((x1 - x0) / RES), H = Math.ceil((z1 - z0) / RES); if (W * H > 9e6) return;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var cx = cv.getContext('2d', { willReadFrequently: true });
    function layer(draw) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W, H); cx.fillStyle = '#fff'; cx.setTransform(1 / RES, 0, 0, 1 / RES, -x0 / RES, -z0 / RES); draw();
      var d = cx.getImageData(0, 0, W, H).data, out = new Float32Array(W * H); for (var i = 0; i < out.length; i++) out[i] = d[i * 4 + 3] / 255; return out; }
    function rectL(p, f) { var a = toW(p, f[0], f[1]), b = toW(p, f[2], f[1]), c = toW(p, f[2], f[3]), d = toW(p, f[0], f[3]); cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.lineTo(c[0], c[1]); cx.lineTo(d[0], d[1]); cx.closePath(); cx.fill(); }
    function colRect(c, grow) { var hw = c.hw + grow, hd = c.hd + grow, q = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(function (l) { return [c.cx + l[0] * c.ca + l[1] * c.sa, c.cz - l[0] * c.sa + l[1] * c.ca]; });
      cx.beginPath(); cx.moveTo(q[0][0], q[0][1]); for (var i = 1; i < 4; i++) cx.lineTo(q[i][0], q[i][1]); cx.closePath(); cx.fill(); }
    // A: the floors under the LED grid, storey by storey, and indoors anywhere
    var A = LV.map(function (y) { return layer(function () { parts.forEach(function (p) { if (p.kind !== 'nb') return; (p.levels || []).forEach(function (L) { if (Math.abs(L.y - y) < 0.3) (L.floor || []).forEach(function (f) { rectL(p, f); }); }); }); }); });
    var IN = layer(function () { parts.forEach(function (p) { if (p.kind !== 'nb' && p.kind !== 'ph') return; (p.levels || []).forEach(function (L) { (L.floor || []).forEach(function (f) { rectL(p, f); }); }); }); });
    blur(IN, W, H, 1, 1);
    // (and how high the ceiling is over each floor, on a 1 m grid: the underside of the slab or roof above - 3.9 m in most rooms, far
    //  more in the halls - written into the floor's own value, so the panels light the room from where its ceiling really is)
    var CW = Math.ceil((x1 - x0)), CH = Math.ceil((z1 - z0)), CHT = LV.map(function (y) { var g = new Float32Array(CW * CH);
      for (var j = 0; j < CH; j++) for (var i = 0; i < CW; i++) { var px = x0 + i + 0.5, pz = z0 + j + 0.5, best = 1e9;
        var L = cols.near(px, pz); for (var k = 0; k < L.length; k++) { var c = L[k]; if (c.dead || (c.kind !== 3 && c.kind !== 4) || c.y0 < y + 2.3 || c.y0 > y + 12 || c.y0 >= best) continue;
          var l = cols.local(c, px, pz); if (Math.abs(l[0]) <= c.hw + 0.05 && Math.abs(l[1]) <= c.hd + 0.05) best = c.y0; }
        g[j * CW + i] = best < 1e8 ? best - y : 3.9; }
      return g; });
    A.forEach(function (a) { blur(a, W, H, 1, 1); });
    // (v328) C's a: daylight from the windows - the outside glazing, every storey, spread a few metres into the rooms: the light in a
    //  classroom is brightest along its windows and falls away across the room, as it does in a real one, not the same everywhere
    var WN = layer(function () { parts.forEach(function (p) { if (p.kind !== 'nb' && p.kind !== 'ph') return; (p.levels || []).forEach(function (L) { (L.glass || []).forEach(function (g) {
      if (g[4] !== 1 && g[5] !== 'full') return; var ax = (g[2] - g[0]) >= (g[3] - g[1]); rectL(p, ax ? [g[0], g[1] - 0.5, g[2], g[3] + 0.5] : [g[0] - 0.5, g[1], g[2] + 0.5, g[3]]); }); }); }); });
    blur(WN, W, H, 8, 3);
    var dC = new Uint8Array(CW * CH * 4); for (var ci = 0; ci < CW * CH; ci++) { for (var li = 0; li < 3; li++) dC[ci * 4 + li] = Math.round(Math.max(0, Math.min(1, (CHT[li][ci] - 0.08 - 2.0) / 8.5)) * 255);
      var wi = Math.min(W - 1, Math.floor(((ci % CW) + 0.5) / RES)), wj = Math.min(H - 1, Math.floor((Math.floor(ci / CW) + 0.5) / RES)); dC[ci * 4 + 3] = Math.round(Math.min(1, WN[wj * W + wi] * 2.2) * 255); }
    // B: the walls close by, storey by storey (glazing and standing furniture count for less); the footprints, softly
    var Bm = LV.map(function (y) {
      var wl = layer(function () { cols.list.forEach(function (c) { if (c.dead || c.off || c.game || c.kind !== 1 || c.y0 > y + 1.0 || c.y1 < y + 1.0) return; if (c.cx < x0 || c.cx > x1 || c.cz < z0 || c.cz > z1) return; colRect(c, 0.02); }); });
      var gl = layer(function () { cols.list.forEach(function (c) { if (c.dead || c.off || c.game || (c.kind !== 2 && c.kind !== 7) || c.y0 > y + 0.6 || c.y1 < y + 0.6) return; if (c.cx < x0 || c.cx > x1 || c.cz < z0 || c.cz > z1) return; colRect(c, 0); }); });
      for (var i = 0; i < wl.length; i++) wl[i] = Math.max(wl[i], gl[i] * 0.55);
      return blur(wl, W, H, 2, 2); });
    var FP = blur(IN.slice(), W, H, 3, 2);
    var dA = new Uint8Array(W * H * 4), dB = new Uint8Array(W * H * 4);
    for (var i = 0; i < W * H; i++) { var k = i * 4;
      dA[k] = Math.round(Math.min(1, A[0][i]) * 255); dA[k + 1] = Math.round(Math.min(1, A[1][i]) * 255); dA[k + 2] = Math.round(Math.min(1, A[2][i]) * 255); dA[k + 3] = Math.round(Math.min(1, IN[i]) * 255);
      dB[k] = Math.round(Math.min(1, Bm[0][i]) * 255); dB[k + 1] = Math.round(Math.min(1, Bm[1][i]) * 255); dB[k + 2] = Math.round(Math.min(1, Bm[2][i]) * 255); dB[k + 3] = Math.round(Math.min(1, FP[i]) * 255); }
    R.setMasks(dA, dB, W, H, { x0: x0, z0: z0, w: W * RES, h: H * RES }, dC, CW, CH, { x0: x0, z0: z0, w: CW, h: CH });
    var nWin = 0; for (var wq = 0; wq < CW * CH; wq++) if (dC[wq * 4 + 3] > 40) nWin++;
    BC.__realMasks = { w: W, h: H, x0: +x0.toFixed(1), z0: +z0.toFixed(1), ms: Math.round(performance.now() - t0), win: nWin, cells: CW * CH };
    if (window.console) console.log('realism maps', JSON.stringify(BC.__realMasks));
  };
})(window.BC);
