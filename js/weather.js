/* Weather (v386): the sky over the school changes - clear spells, fair-weather cloud, grey overcast, passing showers and, now and then,
   proper Fermanagh rain. Or, chosen in Settings, the weather really outside in Enniskillen now (Open-Meteo, no key, nothing about
   you sent), or always fine. It works through what the day already sets (js/day.js): more cloud in the sky and its shadows, the sun
   dimmed behind it, the sky and the haze greyed and drawn in; in rain, rain - streaks falling round you, slanted by the wind, only out
   of doors - and the ground wet (js/engine.js: dark, glossy tarmac and paving with the sky in them, puddles in the dips). */
(function (BC) {
  'use strict';
  var KINDS = {   // cloud in the sky, overcast (the light greyed), rain
    clear: { cloud: 0.35, ovc: 0, rain: 0, name: 'Clear', emo: '☀️' }, fair: { cloud: 0.7, ovc: 0.12, rain: 0, name: 'Fair', emo: '🌤️' },
    cloudy: { cloud: 1.15, ovc: 0.5, rain: 0, name: 'Cloudy', emo: '☁️' }, showers: { cloud: 1.25, ovc: 0.55, rain: 0.55, name: 'Showers', emo: '🌦️', gusty: 1 },
    rain: { cloud: 1.6, ovc: 0.82, rain: 1, name: 'Rain', emo: '🌧️' }, drizzle: { cloud: 1.45, ovc: 0.7, rain: 0.3, name: 'Drizzle', emo: '🌫️' },
    fog: { cloud: 1.4, ovc: 0.75, rain: 0, fog: 1, name: 'Fog', emo: '🌫️' } };
  var MODE = 'changing'; try { MODE = localStorage.getItem('mbctf-weather') || 'changing'; } catch (e) { }
  var cur = { cloud: 0.35, ovc: 0, rain: 0, fog: 0 }, tgt = KINDS.clear, kind = 'clear', until = 0, wet = 0, R = null, RP = null, live = null, liveT = -1e9;
  function pick() {   // (changing: mostly fine, sometimes grey, a shower now and then - each spell 5 to 12 minutes)
    var r = Math.random(), k = r < 0.34 ? 'clear' : r < 0.62 ? 'fair' : r < 0.78 ? 'cloudy' : r < 0.92 ? 'showers' : r < 0.97 ? 'rain' : 'drizzle';
    if (k === kind && Math.random() < 0.6) return pick(); return k; }
  function wmo(c, cc) {   // Open-Meteo's weather code to ours
    if (c >= 95 || (c >= 61 && c <= 67) || (c >= 80 && c <= 82 && c > 80)) return c === 80 ? 'showers' : 'rain';
    if (c >= 80 && c <= 82) return 'showers'; if (c >= 51 && c <= 57) return 'drizzle'; if (c === 45 || c === 48) return 'fog';
    if (c === 3 || cc > 85) return 'cloudy'; if (c === 2 || cc > 40) return 'fair'; return 'clear'; }
  function fetchLive() { liveT = performance.now();
    try { fetch('https://api.open-meteo.com/v1/forecast?latitude=54.344&longitude=-7.639&current=weather_code,cloud_cover,precipitation,wind_speed_10m&timezone=Europe%2FLondon', { cache: 'no-store', credentials: 'omit' })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { var c = j && j.current; if (!c) return; live = { k: wmo(c.weather_code, c.cloud_cover || 0), wind: c.wind_speed_10m || 10 }; }).catch(function () { live = live || { k: null }; }); } catch (e) { } }
  function choose(now) {
    if (MODE === 'clear') { kind = 'clear'; tgt = KINDS.clear; return; }
    if (MODE === 'live') { if (now - liveT > 15 * 60e3) fetchLive(); if (live && live.k) { kind = live.k; tgt = KINDS[kind]; return; } }
    if (!until) { until = now + (3 + Math.random() * 3) * 60e3; return; }   // (a game starts in fine weather)
    if (now > until) { kind = pick(); tgt = KINDS[kind]; until = now + (5 + Math.random() * 7) * 60e3; }
  }
  function grey(c, k) { var l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; return [c[0] + (l * 1.02 - c[0]) * k, c[1] + (l * 1.02 - c[1]) * k, c[2] + (l * 1.06 - c[2]) * k]; }
  function indoors() { var me = RP && RP.me, W = RP && RP.W; return !!(me && W && W.inFoot && W.inFoot(me.x, me.z) && me.y < W.groundAt(me.x, me.z) + 14); }
  function update(me, dt) {
    if (!R || !BC.gameOn || (BC.cine && BC.cine.on)) return;   // (the films and the drone tour keep their own fine day)
    var now = performance.now(); choose(now); var k = Math.min(1, dt * 0.05);   // (a change of weather takes about half a minute to come over)
    ['cloud', 'ovc', 'rain'].forEach(function (q) { cur[q] += ((tgt[q] || 0) - cur[q]) * k; }); cur.fog += ((tgt.fog || 0) - cur.fog) * k;
    wet += ((cur.rain > 0.08 ? Math.min(1, 0.45 + cur.rain) : 0) - wet) * Math.min(1, dt * (cur.rain > 0.08 ? 0.04 : 0.008));   // (wet quickly once it rains; dries slowly)
    var e = R.env, o = cur.ovc; if (!e.sunCol) return;
    e.cloud = Math.max(e.cloud || 0, cur.cloud); e.wet = wet * (e.real ? 1 : 0.6);
    if (o > 0.001) { var sk = 1 - 0.78 * o; e.sunCol = e.sunCol.map(function (v) { return v * sk; });   // (behind the cloud the sun is dim - the light is the sky's, even and grey)
      e.sky = grey(e.sky, 0.8 * o).map(function (v) { return v * (1 + 0.1 * o); }); e.zenith = grey(e.zenith, 0.9 * o).map(function (v) { return v * (1 - 0.32 * o) + 0.04 * o; });
      e.fog = grey(e.fog, 0.75 * o).map(function (v) { return v * (1 - 0.22 * o); }); e.ground = grey(e.ground, 0.35 * o); }
    var ff = Math.max(o * 0.45, cur.fog * 0.85, cur.rain * 0.4); if (e.fogR && ff > 0.001) e.fogR = [e.fogR[0] * (1 - 0.55 * ff), e.fogR[1] * (1 - 0.6 * ff)];
  }
  // ---- the rain: streaks in a box 24 m across round you, a few tiles of it, falling and wrapping round ----
  var MESH = null, TILE = 24, HGT = 22;
  function mesh(R2) { if (MESH) return MESH; var B = new BC.Builder(), M4 = BC.M4, s = 99173, n = 1500;
    function rnd() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
    for (var i = 0; i < n; i++) B.add(BC.P.box(), M4.trs(rnd() * TILE, rnd() * HGT, rnd() * TILE, 0, 0.0065, 0.34 + rnd() * 0.3, 0.0065, 0.1, -0.16), [0.8, 0.84, 0.9, 0.15], BC.MAT.paint);   // (slanted a little by the wind)
    B._unf = true; MESH = R2.upload(B); return MESH; }
  function alpha(R2, cam) {
    var a = cur.rain; if (a < 0.03 || !BC.gameOn || (BC.cine && BC.cine.on) || !RP) return; var e = cam && cam.eye ? cam.eye : (RP.cam && RP.cam.eye); if (!e) return;
    if (indoors()) return;   // (inside, it rains outside - not on you)
    var m = mesh(R2), M4 = BC.M4, t = performance.now() / 1000, fall = (t * 11) % HGT;
    var x0 = Math.floor(e[0] / TILE) * TILE, z0 = Math.floor(e[2] / TILE) * TILE, col = [0.8, 0.84, 0.9, Math.min(0.45, 0.18 + 0.27 * a)];
    for (var gx = -1; gx <= 1; gx++) for (var gz = -1; gz <= 1; gz++) { var bx = x0 + gx * TILE, bz = z0 + gz * TILE;
      if (Math.max(Math.abs(bx + TILE / 2 - e[0]), Math.abs(bz + TILE / 2 - e[2])) > TILE * (a > 0.5 ? 1.5 : 1.1)) continue;
      for (var lv = 0; lv < 2; lv++) { var y = e[1] - 8 - fall + lv * HGT; if (lv === 0 && a < 0.4 && (gx || gz)) continue;
        R2.draw(m, M4.trs(bx, y, bz, 0, 1, 1, 1), col, 0); } }
  }
  BC.weather = { kinds: KINDS, now: function () { return { kind: kind, name: KINDS[kind].name, emo: KINDS[kind].emo, rain: cur.rain, wet: wet, mode: MODE }; },
    mode: function () { return MODE; }, setMode: function (m) { MODE = m; try { localStorage.setItem('mbctf-weather', m); } catch (e) { } until = performance.now() + 1; liveT = -1e9; },
    set: function (k, now) { if (KINDS[k]) { kind = k; tgt = KINDS[k]; until = performance.now() + 10 * 60e3; if (now) { cur = { cloud: tgt.cloud, ovc: tgt.ovc, rain: tgt.rain, fog: tgt.fog || 0 }; wet = tgt.rain > 0.08 ? Math.min(1, 0.45 + tgt.rain) : 0; } } } };
  BC.hooks = BC.hooks || []; BC.hooks.push({ ready: function (rp) { RP = rp; R = rp.R; }, update: update, alpha: alpha });
})(window.BC = window.BC || {});
