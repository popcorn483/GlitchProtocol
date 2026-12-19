/* Footsteps (v388): your own steps, by what is underfoot - a soft brush on the grass, a crisp tap on tarmac and paving, a hollower
   knock on the floors indoors (the boards of Portora House warmer still), - and, out of
   doors in the wet, a splash in each one (and on tarmac and paving, one you can see). A thud as you land from a jump. Made in the browser from a little noise and a tone, quiet
   under everything else, and only while you are on your feet (not in the drone, not in a film). */
(function (BC) {
  'use strict';
  var RP = null, W = null, AC = null, NZ = null, px = null, pz = 0, acc = 0, foot = 0, air = 0, wasGround = true;
  function ctx() { if (AC) return AC.state === 'running' ? AC : null; var c = BC.Audio && BC.Audio.unlock ? BC.Audio.unlock() : null; if (!c || !c.createBuffer) return null; AC = c;
    try { var n = c.sampleRate * 0.5, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; NZ = b; } catch (e) { AC = null; return null; }
    return AC.state === 'running' ? AC : null; }
  function burst(c, t, type, f, q, gain, dec, off) {   // a little noise through a filter, fading quickly
    var s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = NZ; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
    s.connect(fl); fl.connect(g); g.connect(c.destination); s.start(t, off || Math.random() * 0.4); s.stop(t + dec + 0.03); }
  function thump(c, t, f, gain, dec) { var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + dec);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dec); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dec + 0.02); }
  function surface() {   // what is underfoot
    var me = RP.me, g = W.groundAt(me.x, me.z);
    var inF = W.inFoot && W.inFoot(me.x, me.z) && me.y < g + 14, ph = me.x > -29.2 && me.x < 20.2 && me.z > -31.8 && me.z < -5.4;   // (Portora House's own walls: js/zones.js)
    if (ph && (inF || me.y > g + 0.5)) return 'boards'; if (inF) return 'floor';
    if (me.y > g + 0.35) return 'hard';   // (on steps, a deck, a bridge, a wall)
    var wx = BC.weather ? BC.weather.now() : null; if (wx && wx.lie > 0.3) return 'snow';   // (v397: lying snow)
    var k = BC.clsAt ? BC.clsAt(me.x, me.z) : 0; return k >= 3 ? 'hard' : 'grass'; }   // (js/world.js SURF: 0-2 grass; 3, 4, 5, 9 tarmac; 6, 10 paving; 7, 8 the courts)
  var LOG = { n: 0, last: null, at: null };   // (at: a test's clock for the splashes)
  function step(kind, loud, land) {
    LOG.n++; LOG.last = kind; var c = ctx(); if (!c) return; var t = c.currentTime + 0.005, v = 0.75 + Math.random() * 0.35, wx = BC.weather ? BC.weather.now() : null, wet = wx && kind !== 'floor' && kind !== 'boards' ? wx.wet : 0;
    loud *= v * (land ? 1.6 : 1); var p = 0.88 + Math.random() * 0.24;
    if (kind === 'snow') { for (var q = 0; q < 4; q++) burst(c, t + q * 0.018 + Math.random() * 0.008, 'bandpass', (1800 + Math.random() * 1600) * p, 1.6, 0.03 * loud, 0.035); burst(c, t, 'lowpass', 500 * p, 0.7, 0.04 * loud, 0.09); return; }   // (the crunch of it)
    else if (kind === 'grass') { burst(c, t, 'lowpass', 900 * p, 0.7, 0.05 * loud, 0.11); burst(c, t + 0.01, 'bandpass', 3200 * p, 0.9, 0.012 * loud, 0.07); }
    else if (kind === 'boards') { thump(c, t, 120 * p, 0.09 * loud, 0.09); burst(c, t, 'bandpass', 900 * p, 1.4, 0.035 * loud, 0.06); }
    else if (kind === 'floor') { thump(c, t, 95 * p, 0.06 * loud, 0.06); burst(c, t, 'bandpass', 2100 * p, 1.3, 0.04 * loud, 0.045); }
    else { thump(c, t, 80 * p, 0.05 * loud, 0.05); burst(c, t, 'bandpass', 1700 * p, 1.1, 0.045 * loud, 0.05); burst(c, t + 0.008, 'highpass', 4200 * p, 0.7, 0.012 * loud, 0.035); }
    if (wet > 0.2) burst(c, t + 0.012, 'bandpass', (kind === 'grass' ? 2300 : 2900) * p, 0.6, (kind === 'grass' ? 0.018 : 0.04) * wet * loud, 0.16);   // (the splash)
  }
  // (v390) and to see: on wet tarmac and paving a ring spreads from each footfall and a few drops kick up
  var SPL = [], RING = null, DROP = null, hx = 0, hz = 1;
  function splash(kind, land) { var me = RP.me, wx = BC.weather ? BC.weather.now() : null, wet = wx ? wx.wet : 0; if (wet < 0.3 || kind !== 'hard' || SPL.length > 12) return;
    var sd = land ? 0 : (foot ? 0.11 : -0.11); var sx = me.x + hz * sd, sz = me.z - hx * sd, sy = BC.surfY ? BC.surfY(sx, sz) : null; sy = sy !== null && Math.abs(sy - me.y) < 0.2 ? Math.max(sy, me.y) : me.y;
    SPL.push({ x: sx, z: sz, y: sy + 0.008, t: performance.now() / 1000, k: land ? 1.5 : 1, w: wet, sd: Math.random() * 6.28 }); }
  // (v404) footprints in lying snow: a trail of pressed prints behind you, fading over a couple of minutes (or as the snow goes)
  var PR = [], PRM = null;
  function footprint(kind) { if (kind !== 'snow') return; var me = RP.me, sd = foot ? 0.11 : -0.11, x = me.x + hz * sd, z = me.z - hx * sd, sy = BC.surfY ? BC.surfY(x, z) : null;
    if (sy === null && BC.meshH && me.y < W.groundAt(x, z) + 0.3) sy = BC.meshH(x, z); sy = sy !== null && Math.abs(sy - me.y) < 0.25 ? Math.max(sy, me.y) : me.y; PR.push({ x: x, z: z, y: sy + 0.015, ry: Math.atan2(hx, hz), t: performance.now() / 1000 }); if (PR.length > 80) PR.shift(); }
  function prints(R2) {
    if (!PR.length) return; var wx = BC.weather ? BC.weather.now() : null, lie = wx ? wx.lie || 0 : 0; if (lie < 0.15) { PR.length = 0; return; }
    if (!PRM) PRM = R2.prim('fs_print', BC.P.cyl(14)); var now = performance.now() / 1000, M4 = BC.M4, e = R2.camEye;
    for (var i = 0; i < PR.length; i++) { var q = PR[i], a = (now - q.t) / 150; if (a >= 1) continue; if (e && Math.hypot(q.x - e[0], q.z - e[2]) > 40) continue;
      R2.draw(PRM, M4.trs(q.x, q.y, q.z, q.ry, 0.1, 0.004, 0.25), [0.3, 0.34, 0.42, 0.5 * (1 - a) * Math.min(1, lie * 1.6)], 0); } }
  function alpha(R2) {
    prints(R2);
    if (!SPL.length) return; var now = LOG.at != null ? LOG.at : performance.now() / 1000, M4 = BC.M4; if (!RING) { RING = R2.prim('fs_ring', BC.P.torus(24, 0.035)); DROP = R2.prim('fs_drop', BC.P.sphere(6)); }
    for (var i = SPL.length - 1; i >= 0; i--) { var q = SPL[i], a = (now - q.t) / 0.5; if (a >= 1) { SPL.splice(i, 1); continue; } if (a < 0) continue;
      var r = (0.06 + 0.32 * Math.sqrt(a)) * q.k, al = (1 - a) * (1 - a) * 0.34 * q.w; R2.draw(RING, M4.trs(q.x, q.y, q.z, 0, r, 0.02, r), [0.86, 0.9, 0.95, al], 0);
      if (a < 0.6) for (var d = 0; d < 5; d++) { var an = q.sd + d * 1.2566, tt = a * 0.5, ho = 0.55 * tt * q.k, vy = 1.3 * tt - 4.9 * tt * tt; if (vy < 0) continue;
        R2.draw(DROP, M4.trs(q.x + Math.cos(an) * ho, q.y + vy, q.z + Math.sin(an) * ho, 0, 0.022, 0.032, 0.022), [0.88, 0.92, 0.97, (1 - a / 0.6) * 0.65 * q.w], 0); } } }
  function update(me, dt) {
    if (!RP || !W || !BC.gameOn || document.hidden || me.fly || (BC.cine && BC.cine.on) || BC.paused) { px = null; return; }
    if (px === null) { px = me.x; pz = me.z; acc = 0; wasGround = !!me.onGround; return; }
    var d = Math.hypot(me.x - px, me.z - pz); if (d > 0.01) { hx = (me.x - px) / d; hz = (me.z - pz) / d; } px = me.x; pz = me.z;
    if (d > 3) { acc = 0; return; }   // (a teleport, a lift, a warp: no steps for it)
    if (!me.onGround) { air += dt; wasGround = false; return; }
    if (!wasGround) { wasGround = true; if (air > 0.35) { var sl = surface(); step(sl, 1, true); splash(sl, true); footprint(sl); acc = 0; } air = 0; return; }
    air = 0; var sp = d / Math.max(dt, 1e-3); if (sp < 0.4) { acc = Math.min(acc, 0.6); return; }
    acc += d; var stride = 0.62 + sp * 0.16;   // (a walk's stride about 1.1 m, a run's longer)
    if (acc >= stride) { acc -= stride; if (acc > stride) acc = 0; foot ^= 1; var sf = surface(); step(sf, Math.min(1.3, 0.55 + sp * 0.11) * (foot ? 1 : 0.9), false); splash(sf, false); footprint(sf); }
  }
  // (v410) doors: the automatic glass doors' soft whoosh as they slide, a latch and the swing of an ordinary door, and the soft
  //  thud as it shuts behind you - near you only
  BC.doorSnd = function (slide, open, dist) {
    var c = ctx(); if (!c || dist > 9 || document.hidden) return; var t = c.currentTime + 0.01, v = Math.max(0, 1 - dist / 9), p = 0.92 + Math.random() * 0.16;
    if (slide) { burst(c, t, 'bandpass', (open ? 700 : 520) * p, 0.5, 0.035 * v, open ? 0.55 : 0.45); thump(c, t, 120 * p, 0.012 * v, 0.6); if (!open) thump(c, t + 0.42, 90 * p, 0.03 * v, 0.08); }
    else if (open) { burst(c, t, 'highpass', 3200 * p, 0.8, 0.018 * v, 0.025); thump(c, t, 160 * p, 0.022 * v, 0.05); burst(c, t + 0.05, 'lowpass', 600 * p, 0.6, 0.012 * v, 0.25); }
    else { thump(c, t, 85 * p, 0.07 * v, 0.12); burst(c, t, 'lowpass', 420 * p, 0.7, 0.04 * v, 0.1); burst(c, t + 0.015, 'highpass', 2800 * p, 0.8, 0.012 * v, 0.02); } };
  BC.hooks = BC.hooks || []; BC.hooks.push({ ready: function (rp) { RP = rp; W = rp.W; }, update: update, alpha: alpha });
  BC.footsteps = { surface: function () { return RP ? surface() : null; }, log: LOG, spl: SPL, prints: PR };
})(window.BC = window.BC || {});
