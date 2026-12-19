/* Footsteps (v388): your own steps, by what is underfoot - a soft brush on the grass, a crisp tap on tarmac and paving, a hollower
   knock on the floors indoors (the boards of Portora House warmer still), - and, out of
   doors in the wet, a splash in each one. A thud as you land from a jump. Made in the browser from a little noise and a tone, quiet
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
    var k = BC.clsAt ? BC.clsAt(me.x, me.z) : 0; return k >= 3 ? 'hard' : 'grass'; }   // (js/world.js SURF: 0-2 grass; 3, 4, 5, 9 tarmac; 6, 10 paving; 7, 8 the courts)
  var LOG = { n: 0, last: null };
  function step(kind, loud, land) {
    LOG.n++; LOG.last = kind; var c = ctx(); if (!c) return; var t = c.currentTime + 0.005, v = 0.75 + Math.random() * 0.35, wx = BC.weather ? BC.weather.now() : null, wet = wx && kind !== 'floor' && kind !== 'boards' ? wx.wet : 0;
    loud *= v * (land ? 1.6 : 1); var p = 0.88 + Math.random() * 0.24;
    if (kind === 'grass') { burst(c, t, 'lowpass', 900 * p, 0.7, 0.05 * loud, 0.11); burst(c, t + 0.01, 'bandpass', 3200 * p, 0.9, 0.012 * loud, 0.07); }
    else if (kind === 'boards') { thump(c, t, 120 * p, 0.09 * loud, 0.09); burst(c, t, 'bandpass', 900 * p, 1.4, 0.035 * loud, 0.06); }
    else if (kind === 'floor') { thump(c, t, 95 * p, 0.06 * loud, 0.06); burst(c, t, 'bandpass', 2100 * p, 1.3, 0.04 * loud, 0.045); }
    else { thump(c, t, 80 * p, 0.05 * loud, 0.05); burst(c, t, 'bandpass', 1700 * p, 1.1, 0.045 * loud, 0.05); burst(c, t + 0.008, 'highpass', 4200 * p, 0.7, 0.012 * loud, 0.035); }
    if (wet > 0.2) burst(c, t + 0.012, 'bandpass', (kind === 'grass' ? 2300 : 2900) * p, 0.6, (kind === 'grass' ? 0.018 : 0.04) * wet * loud, 0.16);   // (the splash)
  }
  function update(me, dt) {
    if (!RP || !W || !BC.gameOn || document.hidden || me.fly || (BC.cine && BC.cine.on) || BC.paused) { px = null; return; }
    if (px === null) { px = me.x; pz = me.z; acc = 0; wasGround = !!me.onGround; return; }
    var d = Math.hypot(me.x - px, me.z - pz); px = me.x; pz = me.z;
    if (d > 3) { acc = 0; return; }   // (a teleport, a lift, a warp: no steps for it)
    if (!me.onGround) { air += dt; wasGround = false; return; }
    if (!wasGround) { wasGround = true; if (air > 0.35) { step(surface(), 1, true); acc = 0; } air = 0; return; }
    air = 0; var sp = d / Math.max(dt, 1e-3); if (sp < 0.4) { acc = Math.min(acc, 0.6); return; }
    acc += d; var stride = 0.62 + sp * 0.16;   // (a walk's stride about 1.1 m, a run's longer)
    if (acc >= stride) { acc -= stride; if (acc > stride) acc = 0; foot ^= 1; step(surface(), Math.min(1.3, 0.55 + sp * 0.11) * (foot ? 1 : 0.9), false); }
  }
  BC.hooks = BC.hooks || []; BC.hooks.push({ ready: function (rp) { RP = rp; W = rp.W; }, update: update });
  BC.footsteps = { surface: function () { return RP ? surface() : null; }, log: LOG };
})(window.BC = window.BC || {});
