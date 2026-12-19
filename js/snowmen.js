/* Snowmen (v399): once the snow has lain a while (js/weather.js), pupils build snowmen on the lawns - three balls of snow, coal eyes
   and buttons, a carrot nose, stick arms, and an ERGS scarf and bobble hat in navy and red - where the malware has been cleared. Each is built only while you are not
   looking at it (no snowman appearing in front of you), and as the snow melts it sinks and shrinks away, its hat and scarf left on the
   grass a moment before they go too. Solid while it stands. */
(function (BC) {
  'use strict';
  var SPOTS = [[8, 52, 2.6], [-30, 60, 0.4], [30, 92, -2.2]];   // (open grass on the front and lower lawns: [x, z, facing])
  var RP = null, W = null, R = null, MESH = null, HAT = null, S = [];
  function hex(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255, 0]; }
  function build() {
    var B = new BC.Builder(), P = BC.P, M4 = BC.M4, MT = BC.MAT, SN = [0.93, 0.94, 0.97, 0], COAL = [0.06, 0.06, 0.07, 0], WOOD = hex('#5a3d26'), CAR = hex('#e8741c');
    B.add(P.sphere(18), M4.trs(0, 0.36, 0, 0, 0.92, 0.8, 0.92), SN, MT.paint);   // (the base, settled into the snow)
    B.add(P.sphere(16), M4.trs(0, 0.98, 0, 0, 0.66, 0.62, 0.66), SN, MT.paint);
    B.add(P.sphere(14), M4.trs(0, 1.45, 0, 0, 0.44, 0.42, 0.44), SN, MT.paint);
    [[-0.075, 1.5], [0.075, 1.5]].forEach(function (q) { B.add(P.sphere(8), M4.trs(q[0], q[1], 0.205, 0, 0.045, 0.045, 0.03), COAL, MT.paint); });   // eyes
    for (var i = 0; i < 7; i++) { var a = (i - 3) * 0.3, x = 0.1 * Math.sin(a), y = 1.385 + 0.045 * (1 - Math.cos(a)); B.add(P.sphere(6), M4.trs(x, y, Math.sqrt(Math.max(0, 0.0484 - x * x - (y - 1.45) * (y - 1.45))) + 0.004, 0, 0.022, 0.022, 0.018), COAL, MT.paint); }   // (a coal smile)
    [1.12, 0.98, 0.84].forEach(function (y) { var dy = (y - 0.98) / 0.31; B.add(P.sphere(8), M4.trs(0, y, 0.33 * Math.sqrt(Math.max(0, 1 - dy * dy)) + 0.005, 0, 0.05, 0.05, 0.035), COAL, MT.paint); });   // buttons
    B.add(P.cone(10), M4.trs(0, 1.45, 0.3, 0, 0.05, 0.2, 0.05, Math.PI / 2), CAR, MT.paint);   // the carrot
    [-1, 1].forEach(function (s) { B.add(P.cyl(6), M4.trs(s * 0.48, 1.12, 0, 0, 0.025, 0.55, 0.025, 0, -s * 1.0), WOOD, MT.wood);   // stick arms, a twig at the end
      B.add(P.cyl(5), M4.trs(s * 0.68, 1.31, 0.02, 0, 0.015, 0.16, 0.015, 0.3, -s * 0.3), WOOD, MT.wood); });
    B._unf = true; MESH = R.upload(B);
    var H = new BC.Builder(), NV = hex('#1b2142'), RD = hex('#c8202f');
    H.add(P.torus(16, 0.2), M4.trs(0, 1.235, 0, 0, 0.62, 0.55, 0.62), NV, MT.fabric);   // the scarf round the neck, its end hanging down
    H.add(P.torus(16, 0.08), M4.trs(0, 1.235, 0, 0, 0.63, 0.3, 0.63), RD, MT.fabric);
    H.add(P.box(), M4.trs(0.12, 1.07, 0.325, 0.35, 0.11, 0.32, 0.035, 0.3), NV, MT.fabric); H.add(P.box(), M4.trs(0.12, 1.15, 0.35, 0.35, 0.112, 0.04, 0.037, 0.3), RD, MT.fabric);
    H.add(P.cyl(14), M4.trs(0, 1.66, 0, 0, 0.36, 0.17, 0.36), NV, MT.fabric); H.add(P.cyl(14), M4.trs(0, 1.6, 0, 0, 0.375, 0.06, 0.375), RD, MT.fabric);   // the bobble hat
    H.add(P.sphere(10), M4.trs(0, 1.8, 0, 0, 0.12, 0.12, 0.12), RD, MT.fabric);
    H._unf = true; HAT = R.upload(H); }
  function ready(rp) { RP = rp; W = rp.W; R = rp.R;
    SPOTS.forEach(function (q) { var g = W.groundAt(q[0], q[1]); W.cols.add(q[0], q[1], 0.42, 0.42, 0, g - 0.2, g + 1.9, 0); var c = W.cols.list[W.cols.list.length - 1]; c.off = true;
      S.push({ x: q[0], z: q[1], ry: q[2], y: g, k: 0, col: c }); }); }
  function safe(s) { var Z = BC.Combat && BC.Combat.zones ? BC.Combat.zones() : []; for (var i = 0; i < Z.length; i++) { var z = Z[i]; if (!z.secured && Math.hypot(s.x - z.cx, s.z - z.cz) < (z.r1 || 30) + 6) return false; } return true; }
  function update(me, dt) {
    if (!R || !BC.weather) return; var w = BC.weather.now(), lie = w.lie || 0;
    S.forEach(function (s) {
      if (s.k <= 0 && lie > 0.55 && BC.gameOn && !(BC.cine && BC.cine.on) && safe(s)) {   // (built while you're not watching - and only where the malware has been cleared: the pupils keep away till then)
        var d = Math.hypot(s.x - me.x, s.z - me.z), seen = R.inView ? R.inView(s.x, s.y + 1, s.z, 1.2) : true; if (d > 45 || (!seen && d > 6)) s.k = 1; }
      else if (s.k > 0 && lie < 0.35) s.k = Math.max(0, Math.min(s.k, lie / 0.35));   // (melting away)
      var on = s.k > 0.45; if (s.col.off === on) s.col.off = !on; });
  }
  function drawAll(R2, shadow) {
    if (!MESH) { if (!S.some(function (s) { return s.k > 0; })) return; build(); }
    var M4 = BC.M4, e = R2.camEye;
    S.forEach(function (s) { if (s.k <= 0) return; if (e && Math.hypot(s.x - e[0], s.z - e[2]) > 160) return;
      var k = s.k, sc = 0.35 + 0.65 * k, sink = (1 - k) * 0.5;   // (it settles and shrinks as it melts)
      R2.draw(MESH, M4.trs(s.x, s.y - sink, s.z, s.ry, sc, sc * (0.6 + 0.4 * k), sc)); if (k > 0.15) R2.draw(HAT, M4.trs(s.x, s.y - sink, s.z, s.ry, sc, sc * (0.6 + 0.4 * k), sc)); });
  }
  BC.hooks = BC.hooks || []; BC.hooks.push({ ready: ready, update: update, draw: function (R2) { drawAll(R2, false); }, shadow: function (R2) { drawAll(R2, true); } });
  BC.snowmen = { list: function () { return S; } };
})(window.BC = window.BC || {});
