/* The school day (v272): Byte City keeps time. A clock runs while you play - Monday to Friday, then round to Monday again - and the
   school lives by it:
   - the timetable: pupils arrive from 8.15, registration at 8.45, six periods (break at 10.45, lunch at 12.45), home time at 3.10,
     clubs and fixtures after school, the building quiet in the evening and empty at night;
   - the bell rings at each change (louder in the building than out in the grounds), and for a few minutes the corridors fill and
     everyone hurries;
   - who is about follows it: a class in each classroom during lessons and the corridors quiet, the dining hall and the courtyard full
     at break and lunch, the gym busy after school, nobody about at night (the staff you work with stay on: since THE GLITCH they work
     late); the football and rugby matches are on from 9 till 6.30;
   - the light follows it: the sun climbs and swings round the sky, a golden evening, then dusk and a moonlit night with the
     windows lit and the stars out - and the night is when NullSec's malware is busiest;
   - the time and what is on show at the top left (the 🕘 pill), and js/messages.js can wait till the evening or the morning.
   The clock is saved with your game. Settings → Look → Time of day: "School day" (the full day and night) or "Always daytime"
   (the day runs 8.15 to 5.30 and starts again; the light stays at midday). */
(function (BC) {
  'use strict';
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  // [start minute, name, kind, period]
  // (v281) the school's own bells: 9:00 the start of the day, 10:45 Break A, 11:00 Break B, 12:25 Lunch A, 1:05 Lunch B, 3:25 the end
  //  of the day. The breaks and lunches are staggered - half the school out while the other half is in class
  var SEG = [[0, 'Night', 'night'], [390, 'Early morning', 'early'], [495, 'Pupils arriving', 'arrive'], [540, 'Start of day', 'reg'],
    [555, 'Period 1', 'lesson', 1], [600, 'Period 2', 'lesson', 2], [645, 'Break A', 'break'], [660, 'Break B', 'break'], [675, 'Period 3', 'lesson', 3],
    [710, 'Period 4', 'lesson', 4], [745, 'Lunch A', 'lunch'], [785, 'Lunch B', 'lunch'], [825, 'Period 5', 'lesson', 5], [875, 'Period 6', 'lesson', 6],
    [925, 'Home time', 'home'], [955, 'After school', 'after'], [1050, 'Evening', 'eve'], [1290, 'Night', 'night']];
  var BELLS = { 540: 'Start of day', 645: 'Break A', 660: 'Break B', 745: 'Lunch A', 785: 'Lunch B', 925: 'End of day' };
  // how many of each kind of pupil are about: [the class in a classroom, the dining hall, the gym, the corridors, outside]
  var SHOW = { night: [0, 0, 0, 0, 0], early: [0, 0, 0.15, 0.06, 0.05], arrive: [0, 0.3, 0.2, 0.85, 1], reg: [1, 0.15, 0.2, 0.3, 0.15],
    lesson: [1, 0.15, 0.6, 0.3, 0.2], move: [0.45, 0.2, 0.4, 1, 0.45], break: [0.5, 0.8, 0.3, 0.8, 0.8], lunch: [0.5, 1, 0.5, 0.8, 0.8],
    home: [0, 0.1, 0.3, 1, 1], after: [0, 0.12, 0.85, 0.4, 0.55], eve: [0, 0, 0.35, 0.08, 0.1] };
  var MODE = 'live'; try { MODE = localStorage.getItem('gp-tod') || 'live'; } catch (e) { }
  var CK = { d: 0, m: 512 }, RP = null, R = null, W = null, me = null, T = 0, loaded = false, lastSeg = -1, lastBell = -1, hudT = 0, maskT = 0, saveT = 0, BASE = null, D0 = null;

  function seg(m) { var k = 0; for (var i = 0; i < SEG.length; i++) if (m >= SEG[i][0]) k = i; return k; }
  function phase(m) { var s = SEG[seg(m)]; if (s[2] === 'lesson' && m - s[0] < 5 && s[3] > 1) return 'move'; if (s[2] === 'lesson' && s[3] === 1 && m - s[0] < 4) return 'move'; return s[2]; }
  function hm(m) { m = Math.floor(m); var h = Math.floor(m / 60), mm = m % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; }
  function rate(m) { return m >= 1290 || m < 390 ? 4 : m >= 1050 ? 1.2 : 0.8; }   // (game minutes a second: a school day ~9 real minutes; night races by)
  function G() { return BC.game && BC.game.state && BC.game.state(); }
  function load() { var g = G(); if (!g) return; loaded = true; var c = g.flags && g.flags.clock; if (c && c.length === 2 && isFinite(c[0]) && isFinite(c[1])) { CK.d = c[0]; CK.m = c[1]; } else { CK.d = 0; CK.m = 512; } lastSeg = seg(CK.m); lastBell = -1; }
  function store(force) { var g = G(); if (!g || !g.flags) return; g.flags.clock = [CK.d, Math.round(CK.m * 10) / 10]; if (force && BC.game.save) BC.game.save(); }
  function nextDay() { CK.d++; }
  function lightMin() { return MODE === 'day' ? 760 : CK.m; }
  function night() { var L = light(lightMin()); return L.night; }

  // ---------------- the sky ----------------
  function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function nrm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  var RISE = 405, SET = 1185;
  function light(m) {
    var df = (m - RISE) / (SET - RISE), sE;
    if (df >= 0 && df <= 1) sE = Math.sin(Math.PI * df) * Math.sin(47 * Math.PI / 180);
    else { var nl = 1440 - (SET - RISE), nf = ((m - SET + 1440) % 1440) / nl; sE = -Math.sin(Math.PI * nf) * 0.5; }
    var nt = sm(0.05, -0.12, sE), dk = (1 - nt) * sm(0.42, 0.04, sE);
    return { sE: sE, night: nt, dusk: dk, df: Math.max(0, Math.min(1, df)) };
  }
  function base() {   // the art style's own daylight (what the renderer was given) - the day and the evening are mixed from it
    var st = (BC.STYLES || []).filter(function (q) { return q.id === R.style; })[0] || {};
    if (!D0) D0 = { sun: R.env.sun.slice(), ground: R.env.ground.slice(), zenith: R.env.zenith.slice(), fog: R.env.fog.slice() };
    return { id: R.style, sky: (st.sky || R.env.sky).slice(), sunCol: (st.sunCol || R.env.sunCol).slice(), zenith: (st.zenith || D0.zenith).slice(), fog: (st.fog || D0.fog).slice(),
      ground: D0.ground.slice(), sun: D0.sun.slice(), fogR: R.styleFog ? R.styleFog.slice() : [420, 2300], real: !!(st.real) }; }
  function sky() {
    var e = R.env; if (!BASE || BASE.id !== R.style) BASE = base();
    if (!BC.gameOn || (BC.cine && BC.cine.on)) return;
    var L = light(lightMin()), nt = L.night, dk = L.dusk, B = BASE;
    if (MODE === 'day') { nt = 0; dk = 0; }
    var phi0 = Math.atan2(B.sun[2], B.sun[0]), phi = phi0 + (L.df - 0.5) * 2.4, ce = Math.sqrt(1 - Math.min(0.99, L.sE * L.sE));
    var sun = nrm([Math.cos(phi) * ce, Math.max(0.1, L.sE), Math.sin(phi) * ce]), moon = nrm([-0.35, 0.72, -0.42]);
    if (MODE === 'day') sun = B.sun.slice();
    function tri(d, u, n) { return mix(mix(d, u, dk), n, nt); }
    e.sun = nt > 0.5 ? moon : sun; e.night = nt;
    e.sunCol = tri(B.sunCol, [1.78, 1.0, 0.55], [0.3, 0.38, 0.62]);
    e.zenith = tri(B.zenith, [0.27, 0.3, 0.56], [0.014, 0.024, 0.07]);
    e.fog = tri(B.fog, [0.98, 0.68, 0.47], [0.06, 0.08, 0.15]);
    e.sky = tri(B.sky, [0.33, 0.27, 0.33], [0.1, 0.125, 0.21]);
    e.ground = tri(B.ground, [0.2, 0.15, 0.11], [0.05, 0.05, 0.075]);
    if (!B.real && me && W && W.inFoot && W.inFoot(me.x, me.z) && nt > 0) { e.sky = mix(e.sky, B.sky, nt * 0.75); e.ground = mix(e.ground, B.ground, nt * 0.75); }   // (indoors, in the art styles: the room lights)
    e.fogR = [B.fogR[0] * (1 - 0.45 * nt), B.fogR[1] * (1 - 0.5 * nt)];
    // (v370) mist on the lough: thick at first light, burning off through the morning, gathering again after sunset and lying all night
    var mm = lightMin(), ss = function (a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    e.mist = B.real && MODE !== 'day' ? Math.max(0.55 * (1 - ss(330, 420, mm)) + 0.75 * ss(330, 420, mm) * (1 - ss(540, 690, mm)), 0.6 * ss(1110, 1260, mm)) : 0;
  }

  // ---------------- the bell ----------------
  var AC = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function bell(vol) {   // an electric school bell: the clapper on the gong about twenty times a second, for three seconds
    var c = ac(); if (!c || vol <= 0) return; var t0 = c.currentTime + 0.02, dur = 3.0, out = c.createGain(); out.gain.value = 0; out.connect(c.destination);
    out.gain.setValueAtTime(0, t0); out.gain.linearRampToValueAtTime(0.11 * vol, t0 + 0.03); out.gain.setValueAtTime(0.11 * vol, t0 + dur - 0.25); out.gain.linearRampToValueAtTime(0, t0 + dur);
    var am = c.createGain(); am.gain.value = 0.5; am.connect(out); var lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 21; lg.gain.value = 0.5; lfo.connect(lg); lg.connect(am.gain);
    [[1180, 'square', 0.35], [1870, 'sine', 0.5], [2630, 'sine', 0.22]].forEach(function (o) { var os = c.createOscillator(), g = c.createGain(), bp = c.createBiquadFilter(); os.type = o[1]; os.frequency.value = o[0];
      bp.type = 'bandpass'; bp.frequency.value = o[0]; bp.Q.value = 6; g.gain.value = o[2]; os.connect(bp); bp.connect(g); g.connect(am); os.start(t0); os.stop(t0 + dur + 0.05); });
    lfo.start(t0); lfo.stop(t0 + dur + 0.05);
  }
  function nearSchool() { if (!me || !W) return 0; if (W.inFoot && W.inFoot(me.x, me.z)) return 1; var d = Math.hypot(me.x - 0, me.z + 85); return d < 140 ? 0.35 : d < 260 ? 0.12 : 0; }

  // ---------------- who is about ----------------
  function cat(p) { if (p.sport) return -1; if (p.lesson) return 0; if (p.dine || p.queue !== undefined || p.tray) return 1; if (p.gym) return 2; if (p.R) return W && W.inFoot && W.inFoot(p.hx, p.hz) ? 3 : 4; return -1; }
  function masks() {
    var L = BC.life && BC.life.list ? BC.life.list() : null; if (!L) return; var ph = phase(CK.m), F = SHOW[ph] || SHOW.lesson;
    for (var i = 0; i < L.length; i++) { var p = L[i], k = p._dc; if (k === undefined) { k = p._dc = cat(p); p._dr = Math.random(); } if (k < 0) continue;
      if (p.chat > T || p.conv) continue; var hide = !(p._dr < F[k]); if (hide !== !!p.hide) { p.hide = hide; if (hide) p.tgt = null; } }
  }

  // ---------------- the 🕘 on screen ----------------
  var EL = null;
  function hud() {
    var h = document.getElementById('gHud'); if (!h || !BC.gameOn) { if (EL) EL.style.display = 'none'; return; }
    if (!EL || !EL.isConnected) { EL = document.createElement('div'); EL.id = 'gClock'; EL.style.cssText = 'align-self:flex-start;background:rgba(14,20,30,.78);border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:3px 9px;color:#fff;font:600 12px/1.3 system-ui,"Segoe UI",Arial,sans-serif;white-space:nowrap';
      h.insertBefore(EL, h.firstChild); }
    EL.style.display = ''; var s = SEG[seg(CK.m)], nt = night() > 0.5, ic = nt ? '🌙' : CK.m < 600 ? '🌅' : CK.m > 1080 ? '🌇' : '🕘';
    var wx = BC.weather ? BC.weather.now() : null; if (wx && wx.kind !== 'clear') ic = nt && wx.rain < 0.2 ? '☁️' : wx.emo;   // (v386: the weather in the corner, when it is not clear)
    EL.innerHTML = ic + (wx && wx.temp != null ? ' ' + Math.round(wx.temp) + '°' : '') + ' ' + DAYS[CK.d % 5] + ' ' + hm(CK.m) + ' <span style="color:#9fb3c8;font-weight:500">· ' + s[1] + '</span>';
  }

  // ---------------- the clock ----------------
  function toast(h, ms) { if (BC.game && BC.game.toast) BC.game.toast(h, ms); }
  function onBell(m) {
    var v = nearSchool(); if (v > 0) bell(v); BC.lifeRush = T + 25;
    var nm = BELLS[m], s = SEG[seg(m)];
    if (v > 0.3 && nm) toast('🔔 <b>' + nm + '</b><small>' + hm(m) + (s[2] === 'lesson' ? ' · to your classes' : s[2] === 'break' ? ' · the dining hall and the courtyard' : s[2] === 'lunch' ? ' · lunch is served in the dining hall' : s[2] === 'home' ? ' · the buses are at the front' : '') + '</small>', 2600);
    if (BC.day.onBell) BC.day.onBell(m, nm);
  }
  function tick(dt) {
    var m0 = CK.m; CK.m += dt * rate(CK.m);
    if (MODE === 'day' && CK.m >= 1050) { CK.m = 495; nextDay(); toast('🌅 <b>' + LONG[CK.d % 5] + ' morning</b><small>A new school day</small>', 2600); lastBell = -1; }
    if (CK.m >= 1440) { CK.m -= 1440; nextDay(); }
    Object.keys(BELLS).forEach(function (k) { k = +k; if (m0 < k && CK.m >= k && lastBell !== k) { lastBell = k; onBell(k); } });
    var sg = seg(CK.m); if (sg !== lastSeg) { var was = lastSeg; lastSeg = sg; if (BC.day.onSeg) BC.day.onSeg(SEG[sg], was >= 0 ? SEG[was] : null); }
  }
  function update(m, dt, t) {
    T = t; if (!RP && BC.replica && BC.replica.W) { RP = BC.replica; W = RP.W; R = RP.R; me = RP.me; }
    if (!RP) return;
    if (!BC.gameOn || !G()) { loaded = false; sky(); if (EL) EL.style.display = 'none'; return; }
    if (!loaded) load();
    var calm = (BC.cine && BC.cine.on) || (BC.game.busyNow && BC.game.busyNow());
    if (!calm) tick(Math.min(dt, 0.25));
    sky();
    if ((hudT -= dt) <= 0) { hudT = 0.5; hud(); }
    if ((maskT -= dt) <= 0) { maskT = 1.5; masks(); }
    if ((saveT -= dt) <= 0) { saveT = 30; store(true); } else store(false);
  }
  // jump the clock on (js/messages.js's "wait"): to a minute of the day, the next day if that is past
  function waitTo(target, label) {
    if (!G()) return; var m0 = CK.m; if (target <= m0 + 1) { CK.m = target; nextDay(); } else CK.m = target; lastSeg = seg(CK.m); lastBell = -1;
    store(true); masks(); hud(); toast('⏩ <b>' + (label || 'Time passes') + '</b><small>' + DAYS[CK.d % 5] + ' ' + hm(CK.m) + ' · ' + SEG[seg(CK.m)][1] + '</small>', 2400);
  }
  function setMode(v) { MODE = v === 'day' ? 'day' : 'live'; try { localStorage.setItem('gp-tod', MODE); } catch (e) { } if (MODE === 'day' && (CK.m >= 1050 || CK.m < 495)) { CK.m = 495; nextDay(); } }
  BC.day = { now: function () { return { d: CK.d, m: CK.m, day: DAYS[CK.d % 5], long: LONG[CK.d % 5], hm: hm(CK.m), seg: SEG[seg(CK.m)][1], kind: phase(CK.m), period: SEG[seg(CK.m)][3] || 0 }; },
    night: function () { return MODE !== 'day' && night() > 0.5; }, dark: function () { return MODE !== 'day' && (CK.m >= 1170 || CK.m < 400); },
    sportOn: function () { return CK.m >= 540 && CK.m < 1110; }, school: function () { return CK.m >= 495 && CK.m < 955; },
    hm: hm, waitTo: waitTo, mode: function () { return MODE; }, setMode: setMode, phase: function () { return phase(CK.m); }, SEG: SEG, bell: function () { bell(1); }, __light: light };
  BC.hooks = BC.hooks || []; BC.hooks.push({ update: update });
})(window.BC = window.BC || {});
