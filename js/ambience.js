/* The sounds of the grounds (v393): out of doors, the wind - a low breath that rises and falls, and gusts when the weather is up -
   and, on a dry day, birds: a robin's thin warble, a blackbird fluting, a chiffchaff saying its name, a wren's rattle, now near,
   now further off, left and right; more of them early in the morning. Indoors the wind is only a murmur at the windows and the birds
   are gone. By the lough and the river, the lap of small waves. All made in the browser, quiet, under the sound-effects setting. */
(function (BC) {
  'use strict';
  var RP = null, W = null, AC = null, NZ = null, WD = null, nextBird = 0, T0 = 0;
  function ctx() { if (AC) return AC.state === 'running' ? AC : null; var c = BC.Audio && BC.Audio.unlock ? BC.Audio.unlock() : null; if (!c || !c.createBuffer) return null; AC = c; return c.state === 'running' ? c : null; }
  function windNode(c) {   // a loop of soft noise through a band-pass whose centre wanders: the wind
    try { var n = c.sampleRate * 4, b = c.createBuffer(2, n, c.sampleRate); for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch), pv = 0; for (var i = 0; i < n; i++) { pv = pv * 0.96 + (Math.random() * 2 - 1) * 0.04; d[i] = pv * 4.5; } }
      var s = c.createBufferSource(), bp = c.createBiquadFilter(), lp = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 0.6;
      lp.type = 'lowpass'; lp.frequency.value = 2400; g.gain.value = 0; s.connect(bp); bp.connect(lp); lp.connect(g); g.connect(c.destination); s.start(); return { g: g, bp: bp, lp: lp }; } catch (e) { return null; } }
  var LP = null;
  function lapNode(c) { try { var n = c.sampleRate * 3, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), pv = 0; for (var i = 0; i < n; i++) { pv = pv * 0.9 + (Math.random() * 2 - 1) * 0.1; d[i] = pv * 3; }
      var s = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; lp.type = 'lowpass'; lp.frequency.value = 520; g.gain.value = 0; s.connect(lp); lp.connect(g); g.connect(c.destination); s.start(); return { g: g, b: b }; } catch (e) { return null; } }
  function chirp(c, t, f0, f1, dur, vol, pan, shape) {
    var o = c.createOscillator(), g = c.createGain(), out = g; o.type = 'sine'; o.frequency.setValueAtTime(f0, t);
    if (shape === 'up') o.frequency.exponentialRampToValueAtTime(f1, t + dur); else if (shape === 'arc') { o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.45); o.frequency.exponentialRampToValueAtTime(f0 * 0.92, t + dur); }
    else o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.012, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (c.createStereoPanner) { var p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; } o.connect(g); out.connect(c.destination); o.start(t); o.stop(t + dur + 0.02); }
  var SONGS = [
    function robin(c, t, v, p) { var n = 5 + Math.floor(Math.random() * 6); for (var i = 0; i < n; i++) { var f = 2600 + Math.random() * 3600, d = 0.06 + Math.random() * 0.12; chirp(c, t, f, f * (0.75 + Math.random() * 0.6), d, v * (0.6 + Math.random() * 0.4), p, Math.random() < 0.5 ? 'arc' : 'line'); t += d + 0.02 + Math.random() * 0.08; } },
    function blackbird(c, t, v, p) { var n = 3 + Math.floor(Math.random() * 4), base = 1500 + Math.random() * 600; for (var i = 0; i < n; i++) { var f = base * (1 + Math.random() * 0.8), d = 0.12 + Math.random() * 0.2; chirp(c, t, f, f * (0.85 + Math.random() * 0.35), d, v * 0.9, p, 'arc'); t += d + 0.03; }
      chirp(c, t + 0.05, 4200, 3100, 0.08, v * 0.35, p, 'line'); },   // (and the scratchy flourish at the end)
    function chiffchaff(c, t, v, p) { var n = 4 + Math.floor(Math.random() * 5); for (var i = 0; i < n; i++) { var hi = i % 2 === 0, f = hi ? 5600 : 4600; chirp(c, t, f, f * 0.78, 0.07, v * 0.7, p, 'line'); t += 0.32 + Math.random() * 0.06; } },
    function wren(c, t, v, p) { var n = 14 + Math.floor(Math.random() * 10); for (var i = 0; i < n; i++) { var f = 4800 + Math.random() * 2400; chirp(c, t, f, f * 0.9, 0.035, v * 0.55, p, 'line'); t += 0.045; } } ];
  function outdoorsHere() { var me = RP.me; return !(W.inFoot && W.inFoot(me.x, me.z) && me.y < W.groundAt(me.x, me.z) + 14); }
  function update(me, dt) {
    var ok = RP && W && BC.gameOn && !document.hidden && !(BC.cine && BC.cine.on); var c = ok ? ctx() : null;
    if (!c) { if (WD && AC) WD.g.gain.setTargetAtTime(0, AC.currentTime, 0.3); if (LP && AC) LP.g.gain.setTargetAtTime(0, AC.currentTime, 0.3); return; }
    if (!WD) WD = windNode(c); if (!WD) return;
    var t = c.currentTime, out = outdoorsHere(), wx = BC.weather ? BC.weather.now() : null, rain = wx ? wx.rain : 0, gust = R0 && R0.env ? (R0.env.gust || 0) : 0, high = me.fly ? Math.min(1, Math.max(0, (me.y - W.groundAt(me.x, me.z)) / 40)) : 0;
    // (v411) by the water - the lough and the river - the lap of small waves on the shore, livelier in a wind
    if (!LP) LP = lapNode(c); if (LP) { var wd = out && !me.fly && BC.waterDist ? BC.waterDist(me.x, me.z) : 99, lk = wd < 28 ? Math.min(1, (28 - Math.max(0, wd)) / 22) : 0;
      var lap = 0.5 + 0.5 * Math.sin(T0 * 1.7 + Math.sin(T0 * 0.63) * 2.0); LP.g.gain.setTargetAtTime(lk * (0.012 + 0.02 * lap * lap) * (1 + gust * 0.8), t, 0.12);
      if (lk > 0.3 && Math.random() < dt * (0.4 + gust)) { var sp = 0.9 + Math.random() * 0.3; try { var bs = c.createBufferSource(), bf = c.createBiquadFilter(), bg = c.createGain(); bs.buffer = LP.b; bf.type = 'bandpass'; bf.frequency.value = 900 * sp; bf.Q.value = 0.9;
        bg.gain.setValueAtTime(0.0001, t); bg.gain.exponentialRampToValueAtTime(0.012 * lk, t + 0.03); bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); bs.connect(bf); bf.connect(bg); bg.connect(c.destination); bs.start(t, Math.random() * 2); bs.stop(t + 0.25); } catch (er) { } } }   // (now and then a little slap of water)
    T0 += dt; var swell = 0.55 + 0.25 * Math.sin(T0 * 0.31) + 0.2 * Math.sin(T0 * 0.83 + 1.7) * (0.4 + gust);   // (the wind rising and falling)
    var lvl = (out ? 0.018 + 0.05 * gust + 0.03 * high : 0.005 + 0.006 * gust) * swell;
    WD.g.gain.setTargetAtTime(lvl, t, 0.4); WD.bp.frequency.setTargetAtTime(300 + 260 * swell + 300 * gust, t, 0.6); WD.lp.frequency.setTargetAtTime(out ? 2600 : 700, t, 0.4);
    // birds: by day, dry, out of doors on the ground - more of them at the start of the day
    var dy = BC.day && BC.day.now ? BC.day.now() : null, m = dy ? dy.m : 720, nightish = BC.day && BC.day.dark && BC.day.dark();
    if (!out || me.fly || rain > 0.08 || (wx && wx.snow > 0.3) || nightish || m < 330 || m > 1170) { nextBird = Math.max(nextBird, t + 2); return; }
    if (t < nextBird) return; var dawn = m < 540 ? 1 : 0;
    var k = Math.floor(Math.random() * SONGS.length), far = Math.random(); SONGS[k](c, t + 0.05, (0.006 + 0.012 * (1 - far)) * (gust > 0.6 ? 0.7 : 1), (Math.random() * 2 - 1) * 0.8);
    nextBird = t + (dawn ? 2.5 + Math.random() * 4 : 5 + Math.random() * 10);
  }
  var R0 = null;
  BC.hooks = BC.hooks || []; BC.hooks.push({ ready: function (rp) { RP = rp; W = rp.W; R0 = rp.R; }, update: update });
})(window.BC = window.BC || {});
