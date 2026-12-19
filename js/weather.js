/* Weather (v386): the sky over the school changes - clear spells, fair-weather cloud, grey overcast, passing showers and, now and then,
   proper Fermanagh rain. Or, chosen in Settings, the weather really outside in Enniskillen now (Open-Meteo, no key, nothing about
   you sent), or always fine. It works through what the day already sets (js/day.js): more cloud in the sky and its shadows, the sun
   dimmed behind it, the sky and the haze greyed and drawn in; in rain, rain - streaks falling round you, slanted by the wind, only out
   of doors - and the ground wet (js/engine.js: dark, glossy tarmac and paving with the sky in them, puddles in the dips). */
(function (BC) {
  'use strict';
  var KINDS = {   // cloud in the sky, overcast (the light greyed), rain
    clear: { cloud: 0.35, ovc: 0, rain: 0, name: 'Clear', emo: '☀️' }, fair: { cloud: 0.7, ovc: 0.12, rain: 0, name: 'Fair', emo: '🌤️' },
    cloudy: { cloud: 1.15, ovc: 0.5, rain: 0, gust: 0.35, name: 'Cloudy', emo: '☁️' }, showers: { cloud: 1.25, ovc: 0.55, rain: 0.55, gust: 1, name: 'Showers', emo: '🌦️' },
    rain: { cloud: 1.6, ovc: 0.82, rain: 1, gust: 0.7, name: 'Rain', emo: '🌧️' }, drizzle: { cloud: 1.45, ovc: 0.7, rain: 0.3, name: 'Drizzle', emo: '🌫️' },
    fog: { cloud: 1.4, ovc: 0.75, rain: 0, fog: 1, name: 'Fog', emo: '🌫️' },
    snow: { cloud: 1.5, ovc: 0.72, rain: 0, snow: 1, gust: 0.25, name: 'Snow', emo: '🌨️' } };   // (v397)
  var MODE = 'changing'; try { MODE = localStorage.getItem('mbctf-weather') || 'changing'; } catch (e) { }
  var snapF = false, frost = 0, lie = 0, BASEC = null, liveSeen = false, lastRain = 0, bow = 0, bowTold = false, snapBow = false, cur = { cloud: 0.35, ovc: 0, rain: 0, fog: 0, snow: 0 }, tgt = KINDS.clear, kind = 'clear', until = 0, wet = 0, R = null, RP = null, live = null, liveT = -1e9;
  function pick() {   // (changing: mostly fine, sometimes grey, a shower now and then - each spell 5 to 12 minutes)
    var mo = new Date().getMonth(); if ((mo === 11 || mo <= 1) && kind !== 'snow' && Math.random() < 0.07) return 'snow';
    var dmP = BC.day && BC.day.now ? BC.day.now().m : 720; if ((mo >= 9 || mo <= 2) && dmP < 600 && kind !== 'fog' && Math.random() < 0.1) return 'fog';   // (v403: and on an autumn or winter morning, now and then, fog)   // (v397: in the winter months, now and then a snow shower)
    var r = Math.random(), k = r < 0.34 ? 'clear' : r < 0.62 ? 'fair' : r < 0.78 ? 'cloudy' : r < 0.92 ? 'showers' : r < 0.97 ? 'rain' : 'drizzle';
    if (k === kind && Math.random() < 0.6) return pick(); return k; }
  function wmo(c, cc) {   // Open-Meteo's weather code to ours
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
    if (c >= 95 || (c >= 61 && c <= 67) || (c >= 80 && c <= 82 && c > 80)) return c === 80 ? 'showers' : 'rain';
    if (c >= 80 && c <= 82) return 'showers'; if (c >= 51 && c <= 57) return 'drizzle'; if (c === 45 || c === 48) return 'fog';
    if (c === 3 || cc > 85) return 'cloudy'; if (c === 2 || cc > 40) return 'fair'; return 'clear'; }
  function fetchLive() { liveT = performance.now();
    try { fetch('https://api.open-meteo.com/v1/forecast?latitude=54.344&longitude=-7.639&current=weather_code,cloud_cover,precipitation,wind_speed_10m,temperature_2m&timezone=Europe%2FLondon', { cache: 'no-store', credentials: 'omit' })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { var c = j && j.current; if (!c) return; live = { k: wmo(c.weather_code, c.cloud_cover || 0), wind: c.wind_speed_10m || 10, temp: typeof c.temperature_2m === 'number' ? c.temperature_2m : null }; }).catch(function () { live = live || { k: null }; }); } catch (e) { } }
  // (v389) a word when the weather turns - a shower coming over, the sun coming out - in the corner, quietly
  var TELL = { showers: ['🌦️', 'A shower coming over', 'Grab an umbrella - or run for the door'], rain: ['🌧️', 'Rain setting in', 'Proper Fermanagh weather'],
    drizzle: ['🌫️', 'Drizzle', 'Fine, soft rain'], cloudy: ['☁️', 'Clouding over', null], clear: ['☀️', 'The sun is coming out', null], fair: ['🌤️', 'Brightening up', null], snow: ['🌨️', 'Snow!', 'Watch it settle on the grass and the roofs'], fog: ['🌫️', 'Fog coming in', 'Keep your eyes open'] };
  var MSGT = {};   // (v412: a text on the phone when the weather turns - once a game day each, once the Cadet has arrived)
  function text(id) { try { var G = BC.game && BC.game.state ? BC.game.state() : null, d = BC.day && BC.day.now ? BC.day.now().d : 0; if (!G || !G.q || !G.q.p_arrive || !G.q.p_arrive.done || MSGT[id] === d) return;
      MSGT[id] = d; if (BC.messages && BC.messages.send) BC.messages.send(id); } catch (e) { } }
  function tell(was, k) { if (was === k || !BC.game || !BC.game.toast || !TELL[k]) return; var wet0 = KINDS[was] && KINDS[was].rain > 0, t = TELL[k];
    if ((k === 'clear' || k === 'fair') && !wet0 && was !== 'cloudy') return;   // (fine weather after fine weather: nothing to say)
    if (k === 'cloudy' && wet0) t = ['☁️', 'The rain is easing off', null];
    try { BC.game.toast(t[0] + ' <b>' + t[1] + '</b>' + (t[2] ? '<small>' + t[2] + '</small>' : ''), 2600); } catch (e) { }
    if (k === 'snow') text('wx_snow'); else if (k === 'rain') text('wx_rain'); else if (k === 'fog') text('wx_fog'); }
  function choose(now) {
    if (MODE === 'clear') { kind = 'clear'; tgt = KINDS.clear; return; }
    if (MODE === 'live') { if (now - liveT > 15 * 60e3) fetchLive(); if (live && live.k) { if (live.k !== kind && liveSeen) tell(kind, live.k); liveSeen = true; kind = live.k; tgt = Object.assign({}, KINDS[kind], { gust: Math.max(KINDS[kind].gust || 0, Math.min(1, Math.max(0, (live.wind - 12) / 30))) }); return; } }   // (v405: the real wind, too)
    if (!until) { until = now + (3 + Math.random() * 3) * 60e3; return; }   // (a game starts in fine weather)
    if (now > until) { var was = kind; kind = pick(); tgt = KINDS[kind]; until = now + (5 + Math.random() * 7) * 60e3; tell(was, kind); }
  }
  function grey(c, k) { var l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; return [c[0] + (l * 1.02 - c[0]) * k, c[1] + (l * 1.02 - c[1]) * k, c[2] + (l * 1.06 - c[2]) * k]; }
  function indoors() { var me = RP && RP.me, W = RP && RP.W; return !!(me && W && W.inFoot && W.inFoot(me.x, me.z) && me.y < W.groundAt(me.x, me.z) + 14); }
  function update(me, dt) {
    if (!R || !BC.gameOn || (BC.cine && BC.cine.on)) { if (R && R.env) { if (R.env.ct != null) R.env.ct += dt; R.env.wet = 0; R.env.rain = 0; R.env.gust = 0; R.env.bow = 0; R.env.snow = 0; R.env.flakes = 0; R.env.frost = 0; if (BASEC !== null) R.env.cloud = BASEC; } sound(0, false); return; }   // (the films and the drone tour keep their own fine day)
    var now = performance.now(); choose(now); var k = Math.min(1, dt * 0.05);   // (a change of weather takes about half a minute to come over)
    ['cloud', 'ovc', 'rain', 'gust', 'snow'].forEach(function (q) { cur[q] = (cur[q] || 0) + ((tgt[q] || 0) - (cur[q] || 0)) * k; }); cur.fog += ((tgt.fog || 0) - cur.fog) * k;
    wet += ((cur.rain > 0.08 ? Math.min(1, 0.45 + cur.rain) : 0) - wet) * Math.min(1, dt * (cur.rain > 0.08 ? 0.04 : 0.008));   // (wet quickly once it rains; dries slowly)
    lie += ((cur.snow > 0.2 ? 0.85 : 0) - lie) * Math.min(1, dt * (cur.snow > 0.2 ? 0.012 : cur.rain > 0.1 ? 0.015 : 0.0035));   // (rain washes it away quicker)
    // (v402) frost: in the winter months, on a clear or fair night and into the morning, thawing between about half nine and eleven
    var dm = BC.day && BC.day.now ? BC.day.now().m : 720, mo = new Date().getMonth(), win = mo === 11 || mo <= 1;
    var wantF = win && (kind === 'clear' || kind === 'fair') && lie < 0.2 && cur.rain < 0.05 ? (dm > 1200 ? 1 : 1 - Math.min(1, Math.max(0, (dm - 570) / 90))) : 0;
    frost = snapF ? wantF : frost + (wantF - frost) * Math.min(1, dt * (wantF > frost ? 0.01 : 0.03)); snapF = false;   // (v397: snow settles over a minute or two, and takes a good while to melt)
    var e = R.env, o = cur.ovc; if (!e.sunCol) return;
    if (BASEC === null) BASEC = e.cloud || 0.5; e.cloud = Math.max(BASEC, cur.cloud); e.wet = wet * (e.real ? 1 : 0.6); e.rain = cur.rain; e.gust = cur.gust; e.snow = lie; e.flakes = cur.snow; e.frost = frost; if (e.ct == null) e.ct = R.t || 0; e.ct += dt * (1 + 1.8 * (cur.gust || 0));   // (v412: the clouds' own clock - they race over in a wind)   // (v394: the cloud from the sky's own cover each time - it had been kept at its greatest, so after the first rain the sky never cleared)
    if (o > 0.001) { var sk = 1 - 0.78 * o; e.sunCol = e.sunCol.map(function (v) { return v * sk; });   // (behind the cloud the sun is dim - the light is the sky's, even and grey)
      e.sky = grey(e.sky, 0.8 * o).map(function (v) { return v * (1 + 0.1 * o); }); e.zenith = grey(e.zenith, 0.9 * o).map(function (v) { return v * (1 - 0.32 * o) + 0.04 * o; });
      e.fog = grey(e.fog, 0.75 * o).map(function (v) { return v * (1 - 0.22 * o); }); e.ground = grey(e.ground, 0.35 * o); }
    sound(cur.rain, indoors());
    // (v391) a rainbow: in the first couple of minutes after a shower, once the rain has stopped and the cloud has broken, with the sun
    //  up but low (under 38 degrees - in a Fermanagh winter, nearly always)
    if (cur.rain > 0.25) { lastRain = now; bowTold = false; }
    var wantBow = e.sun && e.sun[1] > 0.04 && e.sun[1] < 0.62 && !(e.night > 0.3) && lastRain > 0 && now - lastRain < 160e3 && cur.rain < 0.1 && o < 0.4 ? 1 : 0;
    bow = snapBow ? wantBow : bow + (wantBow - bow) * Math.min(1, dt * (wantBow ? 0.12 : 0.06)); snapBow = false; e.bow = bow;
    if (bow > 0.45 && !bowTold) { bowTold = true; try { if (BC.game && BC.game.toast) BC.game.toast('🌈 <b>A rainbow</b><small>Turn your back to the sun</small>', 3200); } catch (er) { } text('wx_bow'); }
    if (frost > 0.6 && BC.gameOn) text('wx_frost');
    var ff = Math.max(o * 0.45, cur.rain * 0.4, cur.snow * 0.5); if (e.fogR && ff > 0.001) e.fogR = [e.fogR[0] * (1 - 0.55 * ff), e.fogR[1] * (1 - 0.6 * ff)];
    if (e.fogR && cur.fog > 0.001) e.fogR = [e.fogR[0] * (1 - 0.8 * cur.fog), e.fogR[1] * (1 - 0.85 * cur.fog)];   // (v403: fog is fog - the far side of the lawn going grey, the lough lost)
  }
  // ---- (v387) the sound of it: a hiss of rain with the patter of drops in it, muffled to a drum on the roof indoors ----
  var AU = null;
  function sound(r, ind) {
    var want = r > 0.03 && !document.hidden ? Math.min(1, r) * (ind ? 0.45 : 1) : 0;
    if (!AU) { if (want <= 0) return; var c = BC.Audio && BC.Audio.unlock ? BC.Audio.unlock() : null; if (!c || !c.createBuffer) return;
      try { var len = c.sampleRate * 3, buf = c.createBuffer(2, len, c.sampleRate);
        for (var ch = 0; ch < 2; ch++) { var d = buf.getChannelData(ch), pv = 0; for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; pv = pv * 0.35 + w * 0.65;
          d[i] = pv * 0.55 + (Math.random() < 0.0011 ? (Math.random() * 2 - 1) * 2.4 : 0); } }   // (a soft hiss, and a drop landing now and then)
        var src = c.createBufferSource(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), g = c.createGain(); src.buffer = buf; src.loop = true;
        hp.type = 'highpass'; hp.frequency.value = 320; lp.type = 'lowpass'; lp.frequency.value = 5200; g.gain.value = 0;
        src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(c.destination); src.start(); AU = { c: c, g: g, lp: lp, v: -1, ind: null }; } catch (e) { AU = { c: null }; return; } }
    if (!AU.c) return; var t = AU.c.currentTime;
    if (Math.abs(want - AU.v) > 0.01) { AU.v = want; AU.g.gain.setTargetAtTime(0.075 * want, t, want ? 0.9 : 0.25); }
    if (ind !== AU.ind) { AU.ind = ind; AU.lp.frequency.setTargetAtTime(ind ? 650 : 5200, t, 0.35); }
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) sound(0, false); });
  // ---- the rain: streaks in a box 24 m across round you, a few tiles of it, falling and wrapping round ----
  var MESH = null, TILE = 24, HGT = 22;
  // (v387: each streak two thin crossed cards, front and back - 24 corners, not a box's 36 - and fewer of them on a phone)
  var XQ = (function () { var p = [], n = [];
    [[1, 0], [0, 1]].forEach(function (d) { var a = [-0.5 * d[0], -0.5, -0.5 * d[1]], b = [0.5 * d[0], -0.5, 0.5 * d[1]], c = [0.5 * d[0], 0.5, 0.5 * d[1]], e = [-0.5 * d[0], 0.5, -0.5 * d[1]];
      [a, b, c, a, c, e, a, c, b, a, e, c].forEach(function (v) { p.push(v); n.push([0, 1, 0]); }); }); return { p: p, n: n }; })();
  var LITE = !!(window.matchMedia && window.matchMedia('(hover: none)').matches);
  function mesh(R2) { if (MESH) return MESH; var B = new BC.Builder(), M4 = BC.M4, s = 99173, n = LITE ? 950 : 1500;
    function rnd() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    for (var i = 0; i < n; i++) B.add(XQ, M4.trs(rnd() * TILE, rnd() * HGT, rnd() * TILE, rnd() * 3, 0.0075, 0.34 + rnd() * 0.3, 0.0075, 0.1, -0.16), [0.8, 0.84, 0.9, 0.15], BC.MAT.paint);   // (slanted a little by the wind)
    B._unf = true; MESH = R2.upload(B); return MESH; }
  // (v397) snowflakes: small white flecks drifting down slowly, swaying as they fall
  var FMESH = null, FT = 20, FH = 16;
  function fmesh(R2) { if (FMESH) return FMESH; var B = new BC.Builder(), M4 = BC.M4, s = 5521, n = LITE ? 850 : 1900;
    function rnd() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    var OC = BC.P.octa(); for (var i = 0; i < n; i++) { var z = 0.034 + rnd() * 0.04; B.add(OC, M4.trs(rnd() * FT, rnd() * FH, rnd() * FT, rnd() * 3, z, z, z, rnd(), rnd()), [0.95, 0.96, 1.0, 0.35], BC.MAT.paint); }
    B._unf = true; FMESH = R2.upload(B); return FMESH; }
  function flakes(R2, e) {
    var a = cur.snow; if (a < 0.03) return; var m = fmesh(R2), M4 = BC.M4, t = performance.now() / 1000, fall = (t * 1.15) % FH, nk = 1 - 0.55 * ((R2.env && R2.env.night) || 0);
    var x0 = Math.floor(e[0] / FT) * FT, z0 = Math.floor(e[2] / FT) * FT, col = [0.95 * nk, 0.96 * nk, 1.0 * nk, Math.min(0.9, 0.3 + 0.6 * a)];
    for (var gx = -1; gx <= 1; gx++) for (var gz = -1; gz <= 1; gz++) { var bx = x0 + gx * FT, bz = z0 + gz * FT;
      if (Math.max(Math.abs(bx + FT / 2 - e[0]), Math.abs(bz + FT / 2 - e[2])) > FT * (LITE ? 1.05 : 1.3)) continue;
      for (var lv = 0; lv < 2; lv++) { var y = e[1] - 6 - fall + lv * FH, sw = Math.sin(t * 0.6 + gx * 1.7 + gz * 2.3 + lv) * 0.6;   // (the whole layer swaying a little in the air)
        R2.nearF = 1.3; R2.draw(m, M4.trs(bx + sw, y, bz + sw * 0.6, 0, 1, 1, 1), col, 0.15); R2.nearF = 0; } }
  }
  function alpha(R2, cam) {
    if (cur.snow > 0.03 && BC.gameOn && !(BC.cine && BC.cine.on) && RP && !indoors()) { var ee = cam && cam.eye ? cam.eye : (RP.cam && RP.cam.eye); if (ee) flakes(R2, ee); }
    var a = cur.rain; if (a < 0.03 || !BC.gameOn || (BC.cine && BC.cine.on) || !RP) return; var e = cam && cam.eye ? cam.eye : (RP.cam && RP.cam.eye); if (!e) return;
    if (indoors()) return;   // (inside, it rains outside - not on you)
    var m = mesh(R2), M4 = BC.M4, t = performance.now() / 1000, fall = (t * 11) % HGT;
    var x0 = Math.floor(e[0] / TILE) * TILE, z0 = Math.floor(e[2] / TILE) * TILE, nk = 1 - 0.6 * ((R2.env && R2.env.night) || 0), col = [0.8 * nk, 0.84 * nk, 0.9 * nk, Math.min(0.45, 0.18 + 0.27 * a)];   // (v394: at night the rain only catches a little light)
    for (var gx = -1; gx <= 1; gx++) for (var gz = -1; gz <= 1; gz++) { var bx = x0 + gx * TILE, bz = z0 + gz * TILE;
      if (Math.max(Math.abs(bx + TILE / 2 - e[0]), Math.abs(bz + TILE / 2 - e[2])) > TILE * (a > 0.5 ? 1.5 : 1.1)) continue;
      for (var lv = 0; lv < 2; lv++) { var y = e[1] - 8 - fall + lv * HGT; if (lv === 0 && a < 0.4 && (gx || gz)) continue;
        R2.nearF = 0.7; R2.draw(m, M4.trs(bx, y, bz, 0, 1, 1, 1), col, 0); R2.nearF = 0; } }
  }
  BC.weather = { kinds: KINDS, now: function () { return { kind: kind, name: KINDS[kind].name, emo: KINDS[kind].emo, rain: cur.rain, wet: wet, bow: bow, snow: cur.snow, lie: lie, frost: frost, mode: MODE, temp: MODE === 'live' && live && live.k ? live.temp : null }; },
    mode: function () { return MODE; }, setMode: function (m) { MODE = m; try { localStorage.setItem('mbctf-weather', m); } catch (e) { } until = performance.now() + 1; liveT = -1e9;
      if (m === 'clear') { kind = 'clear'; tgt = KINDS.clear; cur = { cloud: tgt.cloud, ovc: 0, rain: 0, fog: 0, snow: 0, gust: 0 }; wet = 0; lie = 0; } },   // (v415: chosen in Settings, fine weather at once)
    set: function (k, now) { if (KINDS[k]) { if (now && cur.rain > 0.25 && !(KINDS[k].rain > 0)) { lastRain = performance.now(); snapBow = true; } kind = k; tgt = KINDS[k]; until = performance.now() + 10 * 60e3; if (now) { cur = { cloud: tgt.cloud, ovc: tgt.ovc, rain: tgt.rain, fog: tgt.fog || 0, gust: tgt.gust || 0, snow: tgt.snow || 0 }; lie = tgt.snow ? 0.85 : lie; snapF = true; wet = tgt.rain > 0.08 ? Math.min(1, 0.45 + tgt.rain) : 0; } } } };
  BC.hooks = BC.hooks || []; BC.hooks.push({ ready: function (rp) { RP = rp; R = rp.R; }, update: update, alpha: alpha });
})(window.BC = window.BC || {});
