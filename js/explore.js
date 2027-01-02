/* Out and about (v478): places to discover on Portora Hill and things to do, so the grounds are worth exploring.
   - Places (📍): ten real places on the site. Walk near one and it is discovered: a card with a line of its story and XP; the
     whole story is in the journal's Explore tab (read it again, or let the guide arrow take you back), the outdoor ones are on
     the map's grounds tab, and one still to find shows as a ? on the mini map once you are near it.
     The history, as published (checked Dec 2026): Portora Royal School - charter of 1608 (King James I, the Royal Schools of
     Ulster), at Ballybalfour near Lisnaskea about 1618, into Enniskillen 1661, up to Portora Hill 1778; Enniskillen Royal
     Grammar School from 1 September 2016 (with Enniskillen Collegiate Grammar School); motto Omnes Honorate, 'Honour all men'.
     Oscar Wilde a pupil 1864-71 (a scholarship from here to Trinity); Samuel Beckett a boarder 1920-23 - scrum-half, captain of
     rugby in the 1923 Ulster Schools' Cup final against Campbell College, swam in Lough Erne before breakfast; Nobel Prize in
     Literature 1969, the only literature laureate to have played first-class cricket; Henry Francis Lyte, 'Abide with Me'.
     Steele Hall - a Victorian assembly hall with classrooms, c.1859-65, by John McCurdy of Dublin, listed B1 for its rare and
     innovative roof; the Revd Dr William Steele, a 19th-century headmaster, made the name 'Portora' popular. Portora Castle -
     built about 1613 for Sir William Cole (who bought the land in 1612), a three-storey house across a bawn with four round
     flankers at the old crossing where the Erne runs into Lower Lough Erne; an outpost of Enniskillen in 1641 and 1689; partly
     blown up by Portora boys with gunpowder in the 19th century; a State Care monument. The gate screen - the paired Corinthian
     columns of Innismore Hall's bow-fronted portico (1840s), brought here when it was demolished in the 1950s. Rowing at Portora
     since 1858; the Erne Eights Head of the River (since 1957) finishes at the boathouse after four miles downstream. The
     Portora site chosen for the new school building in 2017.
   - Things to do: goal kicking at the posts on the pitch nearest the school (five kicks, two points a conversion); skimming
     stones on the Erne by the boathouse; an orienteering course of six controls round the school, against the clock; and a
     spotter's card for the wildlife (js/living.js's swans, ducks, gulls, rooks, jackdaws, bats and butterflies). Each best is
     kept on this device. And a list of what is already about the school - hoops, the piano, flame tests, the Towpath Run... -
     any of which the guide arrow will take you to (never into a staff-only room). */
(function (BC) {
  'use strict';
  var M4 = BC.M4, RP = null, W = null, R = null, me = null, T = 0, playT = 0, MESH = null, SET = false, IXD = false, dT = 0, sT = 0, RES = -9;
  var BKEY = 'ergs-glitch-explore', BEST = (function () { try { return JSON.parse(localStorage.getItem(BKEY) || 'null') || {}; } catch (e) { return {}; } })();
  function bestSave() { try { localStorage.setItem(BKEY, JSON.stringify(BEST)); } catch (e) { } }
  function G() { return BC.game && BC.game.state ? BC.game.state() : null; }
  function FL() { var g = G(); return g ? (g.flags = g.flags || {}) : {}; }
  function toast(h, ms) { if (BC.game && BC.game.toast) BC.game.toast(h, ms); }
  function reward(x, b, a) { if (BC.game && BC.game.reward) BC.game.reward(x, b, a); }
  function achieve(id) { if (BC.game && BC.game.achieve) BC.game.achieve(id); }
  function save() { if (BC.game && BC.game.save) BC.game.save(); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function busy() { return !!((BC.uiBusy && BC.uiBusy()) || (BC.cine && BC.cine.on) || (BC.game && BC.game.busyNow && BC.game.busyNow())); }
  function fmtT(t) { var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); }
  function gy(x, z) { return W.groundAt(x, z) || 0; }
  function STAFF(x, y, z) { var n = BC.roomAt ? BC.roomAt(x, y, z) : ''; return /Principal|Office\b|Resource Room|Prep Room|Interview Room|Staff|Technician|Store/i.test(n || ''); }
  // ---- sounds: small synthesised effects on the game's own audio context ----
  var AC = null;
  function ac() { if (!AC && BC.Audio && BC.Audio.unlock) { try { AC = BC.Audio.unlock(); } catch (e) { } } return AC && AC.createOscillator ? AC : null; }
  function tone(f, d, type, vol, slide, delay) { var c = ac(); if (!c) return; try { var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(vol || 0.1, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02); } catch (e) { } }
  var SND = { thump: function () { tone(120, 0.14, 'sine', 0.28, 50); tone(320, 0.05, 'triangle', 0.06); }, tick: function (n) { tone(1100 + n * 70, 0.05, 'sine', 0.07, 700); },
    plop: function () { tone(360, 0.28, 'sine', 0.12, 90); }, punch: function () { tone(1568, 0.06, 'square', 0.05); tone(2093, 0.1, 'square', 0.05, 0, 0.07); },
    good: function () { if (BC.Audio) BC.Audio.play('good'); }, bad: function () { if (BC.Audio) BC.Audio.play('bad'); }, win: function () { if (BC.Audio) BC.Audio.play('win'); } };

  // =================================================================================================================================
  // PLACES
  // =================================================================================================================================
  function shCentre() {   // Steele Hall: the middle of its ground storey's floors
    var S = BC.SCHOOL, p = S && (S.parts || []).filter(function (q) { return q.id === 'sh'; })[0]; if (!p || !p.levels || !p.levels[0]) return null;
    var a = p.ang || 0, ca = Math.cos(a), sa = Math.sin(a), x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    (p.levels[0].floor || []).forEach(function (r) { [[r[0], r[1]], [r[2], r[3]], [r[0], r[3]], [r[2], r[1]]].forEach(function (q) { var x = q[0] * ca + q[1] * sa, z = -q[0] * sa + q[1] * ca; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }); });
    if (x0 > x1) return null; return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.max(x1 - x0, z1 - z0) / 2 + 5, y: p.levels[0].y || 0 }; }
  function libSpot() { var L = BC.IX && BC.IX.list ? BC.IX.list() : []; for (var i = 0; i < L.length; i++) if (/^lib\d/.test(String(L[i].id))) return L[i]; return null; }
  function towMid() { var P = BC.GROUNDS2 && BC.GROUNDS2.towpath; if (!P || P.length < 2) return null; var c = [0];
    for (var i = 1; i < P.length; i++) c.push(c[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); var h = c[c.length - 1] / 2;
    for (i = 1; i < P.length; i++) if (c[i] >= h) { var u = (h - c[i - 1]) / ((c[i] - c[i - 1]) || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; } return null; }
  var PLACES = [
    { id: 'hill', nm: 'Portora Hill', ic: '🏫', hint: 'Where every school day begins - out the front.', out: true,
      at: function () { return { x: -7, z: 12, r: 14 }; },
      s: 'Portora Royal School came up this hill in 1778 - and since 2016 it has been Enniskillen Royal Grammar School.',
      t: 'One of the Royal Schools of Ulster set up under King James I’s charter of 1608, the Enniskillen school opened about 1618 at Ballybalfour near Lisnaskea, moved into the town in 1661 and came up to Portora Hill in 1778. On 1 September 2016 Portora Royal School and Enniskillen Collegiate Grammar School became one school: Enniskillen Royal Grammar School. The motto is <i>Omnes Honorate</i> - “Honour all men”.' },
    { id: 'ph', nm: 'Portora House', ic: '🏛️', hint: 'Walk up to the old school’s front door.', out: true, map: true,
      at: function () { return { x: -8.3, z: -3.5, r: 6.5 }; },
      s: 'The old school house: Oscar Wilde and Samuel Beckett went to school here.',
      t: 'The heart of the old Portora Royal School - the house built when the school moved up the hill in the late 1770s, and added to ever since. Oscar Wilde was a pupil here from 1864 to 1871 and won a scholarship from Portora to Trinity College Dublin; Samuel Beckett was a boarder from 1920 to 1923.' },
    { id: 'lib', nm: 'The library', ic: '📚', hint: 'Somewhere quiet in Portora House.', dy: 2.2,
      at: function () { var o = libSpot(); return o ? { x: o.x, z: o.z, y: o.y, r: 5 } : null; },
      s: 'Wilde, Lyte and Beckett - three famous writers are Old Portorans.',
      t: 'Three famous writers went to school at Portora: Oscar Wilde; Henry Francis Lyte, who wrote the hymn “Abide with Me”; and Samuel Beckett, who won the Nobel Prize in Literature in 1969 - and is still the only Nobel literature laureate to have played first-class cricket.' },
    { id: 'steele', nm: 'Steele Hall', ic: '🎭', hint: 'The Victorian hall beside Portora House.', dy: 9,
      at: function () { var c = shCentre(); return c ? { x: c.x, z: c.z, y: c.y, r: c.r } : null; },
      s: 'A Victorian hall with a rare roof, built about 1859-65.',
      t: 'A Victorian assembly hall with classrooms, built about 1859-1865 to the design of John McCurdy of Dublin. It is a listed building (Grade B1), above all for its rare and innovative roof structure. The Revd Dr William Steele, one of Portora’s 19th-century headmasters, was the one who made the name “Portora” popular for the Royal School.' },
    { id: 'court', nm: 'The new school', ic: '🏗️', hint: 'The lower courtyard of the new building.', dy: 3,
      at: function () { return { x: -6, z: -104, y: -4.15, r: 13 }; },
      s: 'In 2017 the Portora site was chosen for the school’s new building.',
      t: 'Enniskillen Royal Grammar School started out on two sites - Portora and the Collegiate’s at Cooper Crescent. In 2017 the Portora site was chosen for the school’s new building: the one round this courtyard.' },
    { id: 'castle', nm: 'Portora Castle', ic: '🏰', hint: 'Far along the river, past the rugby pitches.', out: true,
      at: function () { var c = BC.ESTATE_SITES && BC.ESTATE_SITES.castle; return c ? { x: c.x, z: c.z, r: 26 } : null; },
      s: 'Built about 1613 - and partly blown up by Portora boys with home-made gunpowder.',
      t: 'Built about 1613 for Sir William Cole, who bought the land in 1612: a three-storey house across a walled bawn with four round flanker towers, guarding the old crossing where the River Erne runs into Lower Lough Erne. In the wars of 1641 and 1689 it was an outpost of Enniskillen. In the 19th century Portora boys blew part of it up with gunpowder they had learnt to make in chemistry. Today it is a State Care monument.' },
    { id: 'gates', nm: 'Portora Gates', ic: '⛩️', hint: 'Down the drive at the main road.', out: true,
      at: function () { var c = BC.ESTATE_SITES && BC.ESTATE_SITES.gates; return c ? { x: c.x, z: c.z, r: 14 } : null; },
      s: 'These columns came from Innismore Hall, demolished in the 1950s.',
      t: 'The paired Corinthian columns of the gate screen were once the bow-fronted portico of Innismore Hall, a nearby house of the 1840s. When it was demolished in the 1950s they were brought here and made into the gates - so Wilde and Beckett never walked through them.' },
    { id: 'boat', nm: 'Portora Boathouse', ic: '🚣', hint: 'On the shore of the lough, below the school.', out: true,
      at: function () { return { x: 140.03, z: 40.11, r: 20 }; },
      s: 'Rowing at Portora goes back to 1858.',
      t: 'Rowing at Portora goes back to 1858. Enniskillen Royal Boat Club rows from this boathouse, and the Erne Eights Head of the River - raced since 1957 - finishes here after four miles downstream.' },
    { id: 'pitches', nm: 'The rugby pitches', ic: '🏉', hint: 'Down Castle Lane.', out: true,
      at: function () { var P = BC.PITCHES && BC.PITCHES[2]; return P ? { x: P.x, z: P.z, r: 40 } : null; },
      s: 'Samuel Beckett captained Portora in the 1923 Ulster Schools’ Cup final.',
      t: 'Rugby and rowing are the school’s biggest sports. Samuel Beckett played scrum-half for Portora, and in his last year captained the team in the 1923 Ulster Schools’ Cup final against Campbell College.' },
    { id: 'narrows', nm: 'The Erne narrows', ic: '🌊', hint: 'Halfway along the towpath by the river.', out: true, map: true,
      at: function () { var m = towMid(); return m ? { x: m[0], z: m[1], r: 16 } : null; },
      s: 'Where the Erne opens into Lower Lough Erne - Beckett swam here before breakfast.',
      t: 'Along the narrows the River Erne leaves Enniskillen and opens out into Lower Lough Erne. Samuel Beckett, a boarder at Portora, often swam in Lough Erne before breakfast.' }
  ];
  function plOK(p) { return !!(p.p && FL().xpl && FL().xpl[p.id]); }
  function plCount() { return PLACES.filter(plOK).length; }
  function plReady() { return PLACES.filter(function (p) { return !!p.p; }).length; }
  function resolve() { PLACES.forEach(function (p) { if (p.p) return; var a = null; try { a = p.at(); } catch (e) { } if (!a) return; a.y = a.y != null ? a.y : gy(a.x, a.z); p.p = a; }); }
  function discover(p) {
    var F = FL(); F.xpl = F.xpl || {}; if (F.xpl[p.id]) return; F.xpl[p.id] = 1; var n = plCount(), N = plReady();
    SND.good(); reward(15, 3, n >= 5 ? 'poi5' : null); if (n >= N && N >= PLACES.length - 1) achieve('poiall');
    toast('📍 <b>Discovered: ' + esc(p.nm) + '</b><small>' + esc(p.s) + ' · ' + n + ' of ' + N + ' places · 📱 Phone › Explore</small>', 6500); save(); }
  function discTick() {
    if (me.fly && me.y - gy(me.x, me.z) > 25) return;   // (from high in the drone it doesn't count - come down and look)
    PLACES.forEach(function (p) { if (!p.p || plOK(p)) return; var a = p.p, d = Math.hypot(a.x - me.x, a.z - me.z); if (d < a.r && Math.abs(me.y - a.y) < (p.dy || 6)) discover(p); }); }

  // =================================================================================================================================
  // GOAL KICKING - five kicks at the posts on the pitch nearest the school, from further out and wider each time
  // =================================================================================================================================
  var KP = null, KICK = null;
  function kickSetup() { var P = BC.PITCHES && BC.PITCHES[2]; if (!P) return null; var c = Math.cos(P.a), sn = Math.sin(P.a), Z = P.Z;
    var F = function (lx, lz) { return [P.x + lx * c + lz * sn, P.z - lx * sn + lz * c]; }, L = function (x, z) { var dx = x - P.x, dz = z - P.z; return [dx * c - dz * sn, dx * sn + dz * c]; };
    var spots = [[0, Z - 15], [-9, Z - 22], [11, Z - 20], [0, Z - 32], [-17, Z - 26]].map(function (q) { var w = F(q[0], q[1]); return { lx: q[0], lz: q[1], x: w[0], z: w[1], y: gy(w[0], w[1]) }; });
    var gp = F(0, Z); return { P: P, F: F, L: L, Z: Z, posts: { x: gp[0], z: gp[1], y: gy(gp[0], gp[1]) }, spots: spots }; }
  function kickLabel() { return '🏉 Goal kicking · five kicks at the posts' + (BEST.kick != null ? ' · best ' + BEST.kick + ' pts' : ''); }
  function faceTo(x, z) { me.yaw = Math.atan2(-(x - me.x), -(z - me.z)); }
  function kickStart() {
    if (KICK || SKIM.on || !KP) return;
    if (malNear(25)) { toast('🦠 <b>Malware about</b><small>Clear it before you take a kick.</small>', 3000); return; }
    KICK = { i: 0, pts: 0, made: 0 }; kickSpot(); }
  function kickSpot() { var s = KP.spots[KICK.i]; me.x = s.x; me.z = s.z; me.y = s.y + 0.02; me.vy = 0; faceTo(KP.posts.x, KP.posts.z); me.pitch = -0.06;
    var dx = KP.posts.x - s.x, dz = KP.posts.z - s.z, D = Math.hypot(dx, dz), th = Math.atan2(Math.abs(s.lx), KP.Z - s.lz), half = Math.atan2(2.8 * Math.cos(th) - 0.12, D);
    KICK.s = s; KICK.D = D; KICK.half = half; KICK.ph = 'aim'; KICK.t0 = T; KICK.ball = null;
    var g = Math.max(0.04, Math.min(0.42, half / 1.2)); meter('🏉 Kick ' + (KICK.i + 1) + ' of 5 · <b>Aim</b> - stop it between the posts', 0.5 - g, 0.5, 0.5 + g, lockAim, 3.2); }
  function lockAim(p) { KICK.aim = p - 0.5; KICK.ph = 'power'; KICK.t0 = T; var pi = Math.max(0.42, Math.min(0.8, 0.42 + (KICK.D - 15) / 17 * 0.33)); KICK.pi = pi;
    meter('🏉 Kick ' + (KICK.i + 1) + ' of 5 · <b>Power</b> - stop it in the green', pi - 0.11, pi, pi + 0.11, lockPower, 3.0); }
  function lockPower(p) {
    var s = KICK.s, a0 = Math.atan2(KP.posts.x - s.x, KP.posts.z - s.z), al = 0.55, h0 = 0.15, yt = 5.2, D = KICK.D, pi = KICK.pi;
    var vs = Math.sqrt(9.81 * D * D / (2 * Math.cos(al) * Math.cos(al) * Math.max(1, h0 + D * Math.tan(al) - yt)));
    var v = p < pi ? vs * (0.7 + 0.3 * p / pi) : vs * (1 + 0.3 * (p - pi) / (1 - pi)), hook = p > pi + 0.11 ? (p - pi - 0.11) * 0.55 : 0;
    var ang = a0 - KICK.aim * 1.2 + hook, hv = v * Math.cos(al);
    KICK.ball = { x: s.x + Math.sin(a0) * 0.35, y: s.y + h0, z: s.z + Math.cos(a0) * 0.35, vx: Math.sin(ang) * hv, vy: v * Math.sin(al), vz: Math.cos(ang) * hv, t: 0, spin: 0, res: null, lz: KP.L(s.x, s.z)[1], stop: false };
    KICK.ph = 'fly'; KICK.t0 = T; SND.thump(); }
  function kickRes(res) { var B = KICK.ball; if (B.res) return; B.res = res;
    var msg = { over: ['🏉 <b>Over!</b>', 'Between the posts - two points.'], wl: ['Wide left', 'Aim for the middle of the meter.'], wr: ['Wide right', 'Aim for the middle of the meter.'],
      short: ['Short', 'More power - into the green.'], under: ['Under the bar', 'More power - into the green.'], post: ['<b>Off the post!</b>', 'So close.'], bar: ['<b>Off the crossbar!</b>', 'So close.'] }[res];
    if (res === 'over') { KICK.made++; KICK.pts += 2; SND.good(); var F = FL(); if (!F.xkick1) { F.xkick1 = 1; reward(10, 2, 'kick'); } else reward(3, 0); } else SND.bad();
    toast(msg[0] + '<small>' + msg[1] + ' · ' + KICK.made + ' of ' + (KICK.i + 1) + '</small>', 1900); }
  function kickFly(dt) { var B = KICK.ball; if (!B) return; var n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n;
    for (var k = 0; k < n && !B.stop; k++) { var px = B.x, py = B.y, pz = B.z; B.vy -= 9.81 * h; B.x += B.vx * h; B.y += B.vy * h; B.z += B.vz * h; B.spin += h * 9;
      var l = KP.L(B.x, B.z), lz0 = B.lz; B.lz = l[1];
      if (!B.res && lz0 < KP.Z && B.lz >= KP.Z) {   // crossing the try line: through the posts, off them, under the bar or wide
        var u = (KP.Z - lz0) / ((B.lz - lz0) || 1e-6), yx = py + (B.y - py) * u, lp = KP.L(px, pz), lx = lp[0] + (l[0] - lp[0]) * u, ay = yx - KP.posts.y;
        if (Math.abs(Math.abs(lx) - 2.8) < 0.17 && ay < 12) { kickRes('post'); var cs = KP.P.a; var vl = B.vx * Math.cos(cs) - B.vz * Math.sin(cs), vf = B.vx * Math.sin(cs) + B.vz * Math.cos(cs); vl = -vl * 0.5; vf = -Math.abs(vf) * 0.3; B.vx = vl * Math.cos(cs) + vf * Math.sin(cs); B.vz = -vl * Math.sin(cs) + vf * Math.cos(cs); B.lz = KP.Z - 0.01; }
        else if (Math.abs(lx) < 2.8 && Math.abs(ay - 3.0) < 0.14) { kickRes('bar'); var c2 = KP.P.a, vfx = Math.sin(c2), vfz = Math.cos(c2), dv = B.vx * vfx + B.vz * vfz; B.vx -= 1.6 * dv * vfx; B.vz -= 1.6 * dv * vfz; B.lz = KP.Z - 0.01; }
        else if (Math.abs(lx) < 2.8 && ay > 3.0) kickRes('over');
        else if (Math.abs(lx) < 2.8) kickRes('under'); else kickRes(lx > 0 ? 'wl' : 'wr'); }
      var g0 = gy(B.x, B.z) + 0.15; if (B.y < g0 && B.vy < 0) { if (!B.res) kickRes('short'); B.y = g0; B.vy = -B.vy * 0.35; B.vx *= 0.55; B.vz *= 0.55; if (Math.abs(B.vy) < 0.8 && Math.hypot(B.vx, B.vz) < 0.8) B.stop = true; } }
    if ((B.stop || T - KICK.t0 > 4.2) && T - KICK.t0 > 1.4) { if (!B.res) kickRes('short'); KICK.i++; if (KICK.i < 5) { KICK.ph = 'wait'; KICK.t0 = T; } else kickEnd(); } }
  function kickEnd() { var k = KICK; KICK = null; meter(null); var pb = BEST.kick == null || k.pts > BEST.kick; if (pb) { BEST.kick = k.pts; bestSave(); }
    if (k.made === 5) { reward(25, 5, 'kick5'); SND.win(); } else if (k.made) reward(5, 1);
    toast('🏉 <b>Goal kicking · ' + k.made + ' from 5</b><small>' + k.pts + ' points' + (pb && k.pts ? ' · your best yet!' : ' · best ' + BEST.kick) + (k.made === 5 ? ' · a perfect five!' : '') + '</small>', 4500); }
  function kickStop(why) { if (!KICK) return; KICK = null; meter(null); if (why) toast(why, 2600); }
  function kickTick(dt) { if (!KICK) return;
    if (me.fly) { kickStop('🏉 Goal kicking stopped.'); return; }
    if (KICK.ph === 'aim' || KICK.ph === 'power') { var s = KICK.s; if (Math.hypot(me.x - s.x, me.z - s.z) > 2.5) kickStop('🏉 Goal kicking stopped - you walked off the mark.'); }
    else if (KICK.ph === 'fly') kickFly(dt);
    else if (KICK.ph === 'wait' && T - KICK.t0 > 0.9) kickSpot(); }

  // =================================================================================================================================
  // SKIMMING STONES on the Erne by the boathouse - low and flat for the most skips
  // =================================================================================================================================
  var SK = null, SKIM = { on: false };
  function skimSetup() { if (!W.waterDist) return null; var best = null, bd = 1e9, L = W.lough != null ? W.lough : -26.65;
    for (var x = 112; x <= 176; x += 1.5) for (var z = -10; z <= 110; z += 1.5) { var wd = W.waterDist(x, z); if (!(wd > 0.5 && wd < 2.2)) continue;
      if (W.inFoot && W.inFoot(x, z)) continue; var g = gy(x, z); if (g - L > 2.2 || g - L < 0.15) continue;
      if (Math.abs(gy(x + 0.8, z) - g) > 0.4 || Math.abs(gy(x, z + 0.8) - g) > 0.4 || Math.abs(gy(x - 0.8, z) - g) > 0.4 || Math.abs(gy(x, z - 0.8) - g) > 0.4) continue;
      var gx = W.waterDist(x + 1, z) - W.waterDist(x - 1, z), gz = W.waterDist(x, z + 1) - W.waterDist(x, z - 1), gl = Math.hypot(gx, gz); if (gl < 0.3) continue; var nx = -gx / gl, nz = -gz / gl, ok = true;
      for (var s = 4; s <= 40 && ok; s += 2) if (W.waterDist(x + nx * s, z + nz * s) > -2) ok = false; if (!ok) continue;
      if (RP.nearAll(x, z, 1.2).some(function (c) { if (c.kind === 3 || c.kind === 4) return false; var l = W.cols.local(c, x, z); return c.y1 > g + 0.2 && c.y0 < g + 2 && Math.abs(l[0]) < c.hw + 0.7 && Math.abs(l[1]) < c.hd + 0.7; })) continue;
      var d = Math.hypot(x - 150, z - 55); if (d < bd) { bd = d; best = { x: x, z: z, y: g, nx: nx, nz: nz, L: L }; } }
    return best; }
  function skimLabel() { return '🪨 Skim a stone on the Erne' + (BEST.skim != null ? ' · best ' + BEST.skim + ' skip' + (BEST.skim === 1 ? '' : 's') : ''); }
  function skimStart() { if (SKIM.on || KICK || !SK) return; var fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
    if (fx * SK.nx + fz * SK.nz < 0.5) faceTo(me.x + SK.nx, me.z + SK.nz);
    SKIM = { on: true, ph: 'aim' }; meter('🪨 <b>Throw</b> - low and flat: stop it in the green', 0.42, 0.5, 0.58, skimThrow, 3.6); }
  function water(x, z) { return W.waterDist(x, z) < -0.6; }
  function skimThrow(p) {
    var e = Math.abs(p - 0.5), q = Math.max(0, 1 - e / 0.4), n = e > 0.36 ? 0 : Math.max(0, Math.min(12, Math.round(Math.pow(q, 1.4) * 11 + (Math.random() - 0.5) * 2)));
    var fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw); if (fx * SK.nx + fz * SK.nz < 0.2) { fx = SK.nx; fz = SK.nz; } var fl = Math.hypot(fx, fz); fx /= fl; fz /= fl;
    var x = me.x + fx * 0.5, z = me.z + fz * 0.5, y = me.y + 1.3, L = SK.L, hops = [], len = 4 + 5 * q, bank = false;
    for (var i = 0; i <= n; i++) { var nx = x + fx * len, nz = z + fz * len; if (!water(nx, nz)) { bank = true; hops.push({ a: [x, y, z], b: [nx, gy(nx, nz) + 0.04, nz], h: Math.max(0.15, len * 0.08), dur: 0.2 + len * 0.045, end: 'bank' }); break; }
      hops.push({ a: [x, y, z], b: [nx, L, nz], h: i === 0 ? 0.6 : Math.max(0.05, len * 0.07), dur: (i === 0 ? 0.35 : 0.12) + len * 0.045, end: i === n ? 'sink' : 'skip' }); x = nx; z = nz; y = L; len *= 0.74; }
    SKIM = { on: true, ph: 'fly', hops: hops, k: 0, t0: T, n: bank ? hops.length - 1 : n, cnt: 0 }; meter(null); SND.thump(); }
  function skimTick() { if (!SKIM.on || SKIM.ph !== 'fly') { if (SKIM.on && SKIM.ph === 'aim' && (me.fly || Math.hypot(me.x - SK.x, me.z - SK.z) > 4)) { SKIM = { on: false }; meter(null); } return; }
    var H = SKIM.hops[SKIM.k]; if (!H) return; var u = (T - SKIM.t0) / H.dur;
    if (u >= 1) { var b = H.b; if (H.end === 'skip') { SKIM.cnt++; SND.tick(SKIM.cnt); ripple(b[0], b[2], 0.9); }
      else if (H.end === 'sink') { SND.plop(); ripple(b[0], b[2], 1.4); ripple(b[0], b[2], 0.8, 0.25); }
      if (H.end !== 'skip') { skimEnd(H.end); return; } SKIM.k++; SKIM.t0 = T; } }
  function skimEnd(how) { var n = SKIM.cnt; SKIM = { on: false }; var F = FL(); var pb = BEST.skim == null || n > BEST.skim; if (pb) { BEST.skim = n; bestSave(); }
    if (!F.xskim1) { F.xskim1 = 1; reward(5, 1); } else if (pb && n) reward(3, 0); if (n >= 7) achieve('skim');
    toast('🪨 <b>' + (n ? n + ' skip' + (n === 1 ? '' : 's') + (n >= 9 ? '!!' : n >= 6 ? '!' : '') : 'Plop.') + '</b><small>' + (how === 'bank' ? 'Onto the far bank! ' : n ? '' : 'Straight in - stop it nearer the middle. ') + (pb && n ? 'Your best yet!' : 'Best ' + (BEST.skim || 0)) + (n >= 7 ? '' : ' · 7 for the achievement') + '</small>', 3200); }
  function skimPos() { var H = SKIM.hops && SKIM.hops[SKIM.k]; if (!H) return null; var u = Math.min(1, (T - SKIM.t0) / H.dur), a = H.a, b = H.b;
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4 * H.h * u * (1 - u), a[2] + (b[2] - a[2]) * u]; }
  var RIPS = [];
  function ripple(x, z, r, delay) { RIPS.push({ x: x, z: z, r: r, t0: T + (delay || 0) }); if (RIPS.length > 24) RIPS.shift(); }

  // =================================================================================================================================
  // ORIENTEERING - six controls round the school and back, against the clock
  // =================================================================================================================================
  var OC = null, ORI = null;
  function standable(x, z, y) { if (W.inFoot && W.inFoot(x, z) && y == null) return false; var g = y != null ? RP.floorUnder(x, z, y + 1, 0.05) : gy(x, z); if (y != null && Math.abs(g - y) > 0.6) return false;
    if (W.waterDist && W.waterDist(x, z) < 2.5) return false;
    if (y == null && (Math.abs(gy(x + 0.8, z) - g) > 0.45 || Math.abs(gy(x - 0.8, z) - g) > 0.45 || Math.abs(gy(x, z + 0.8) - g) > 0.45 || Math.abs(gy(x, z - 0.8) - g) > 0.45)) return false;
    if (RP.nearAll(x, z, 1.6).some(function (c) { if ((c.kind === 3 || c.kind === 4) && c.y1 < g + 0.35) return false; var l = W.cols.local(c, x, z); return c.y1 > g + 0.1 && c.y0 < g + 2.2 && Math.abs(l[0]) < c.hw + 1.1 && Math.abs(l[1]) < c.hd + 1.1; })) return false;
    return g; }
  function spotNear(x0, z0, y0, R0) { for (var k = 0; k < 160; k++) { var a = k * 2.399, d = k === 0 ? 0 : Math.sqrt(k / 160) * R0, x = x0 + Math.sin(a) * d, z = z0 + Math.cos(a) * d, g = standable(x, z, y0); if (g !== false) return { x: x, z: z, y: g }; } return null; }
  function oriSetup() { var S = spotNear(-14, 22, null, 8); if (!S) return null;
    var A = [[-35, 160, null, 'by the main gates'], [124, 52, null, 'in the Boat Club yard'], [54.4, -116.2, 4.5, 'on the art terrace'], [66, -205, null, 'on the main sports field'], [-6, -104, -4.15, 'in the lower courtyard'], [-14, -62, null, 'in the upper courtyard']];
    var C = []; A.forEach(function (q) { var p = spotNear(q[0], q[1], q[2], 10); if (p) { p.where = q[3]; C.push(p); } }); if (C.length < 4) return null;
    var tot = 0, prev = S; C.concat([S]).forEach(function (p) { tot += Math.hypot(p.x - prev.x, p.z - prev.z); prev = p; });
    return { S: S, C: C, len: tot, par: Math.round(tot / 4.3 / 5) * 5 }; }
  function oriLabel() { return '🧭 Orienteering · ' + (OC ? OC.C.length : 6) + ' controls round the school' + (BEST.ori != null ? ' · best ' + fmtT(BEST.ori) : ''); }
  function oriStart() { if (ORI || !OC) return; if (me.fly) return; ORI = { t0: T, n: 0, lx: me.x, lz: me.z };
    toast('🧭 <b>Go!</b><small>Punch the ' + OC.C.length + ' controls in order and come back here. The orange marker on the mini map shows the next one. Par ' + fmtT(OC.par) + '.</small>', 5200); SND.punch(); }
  function oriStop(why) { if (!ORI) return; ORI = null; chip(null); if (why) toast(why, 3200); }
  function oriNext() { return ORI ? (ORI.n < OC.C.length ? OC.C[ORI.n] : OC.S) : null; }
  var ARW = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
  function oriTick() { if (!ORI) return;
    if (me.fly) { oriStop('🧭 Orienteering stopped - it’s on foot, no drone.'); return; }
    if (Math.hypot(me.x - ORI.lx, me.z - ORI.lz) > 18) { oriStop('🧭 Orienteering stopped - no fast travel on the course.'); return; }
    ORI.lx = me.x; ORI.lz = me.z; var t = T - ORI.t0; if (t > 1500) { oriStop('🧭 Orienteering timed out.'); return; }
    var c = oriNext(), d = Math.hypot(c.x - me.x, c.z - me.z);
    if (d < 2.6 && Math.abs(c.y - me.y) < 2.5) { SND.punch();
      if (ORI.n < OC.C.length) { ORI.n++; if (ORI.n === OC.C.length) toast('🧭 Last control punched<small>Now back to the start for your time.</small>', 2600); }
      else { var tm = t, pb = BEST.ori == null || tm < BEST.ori; ORI = null; chip(null); if (pb) { BEST.ori = tm; bestSave(); }
        var F = FL(); if (!F.xori1) { F.xori1 = 1; reward(25, 5, 'orient'); } else reward(8, 1, 'orient'); if (tm <= OC.par) achieve('orient2'); SND.win();
        toast('🧭 <b>Finished · ' + fmtT(tm) + '</b><small>' + (pb ? 'Your best yet!' : 'Best ' + fmtT(BEST.ori)) + ' · par ' + fmtT(OC.par) + (tm <= OC.par ? ' · under par!' : '') + '</small>', 5000); return; } }
    var b = Math.atan2(-(c.x - me.x), -(c.z - me.z)) - me.yaw, k = Math.round(((-b / (Math.PI / 4)) % 8 + 8) % 8) % 8, lab = ORI.n < OC.C.length ? 'Control ' + (ORI.n + 1) + '/' + OC.C.length : 'Finish';
    chip('🧭 ' + lab + ' · ' + Math.round(d) + ' m ' + ARW[k] + '<span>' + fmtT(t) + '</span>'); }

  // =================================================================================================================================
  // THE SPOTTER'S CARD - look at each kind of wild creature about the grounds for a moment to tick it off
  // =================================================================================================================================
  var SPEC = [
    { id: 'swan', nm: 'Swan', ic: '🦢', d: 34, t: 'Swans pair for life and bring up their cygnets together.' },
    { id: 'cyg', nm: 'Cygnet', ic: '🦢', d: 30, t: 'A young swan - grey-brown in its first year, turning white as it grows up.' },
    { id: 'drake', nm: 'Mallard drake', ic: '🦆', d: 28, t: 'The male mallard: glossy green head and a white collar. It’s the brown female that gives the loud quack.' },
    { id: 'hen', nm: 'Mallard duck', ic: '🦆', d: 28, t: 'The female mallard: mottled brown, so she is hard to see on her nest.' },
    { id: 'gull', nm: 'Herring gull', ic: '🕊️', d: 95, t: 'Look for the red spot on its yellow bill - a chick pecks at it to ask to be fed.' },
    { id: 'rook', nm: 'Rook', ic: '🐦', d: 120, t: 'A crow with a bare, pale face. Rooks nest together in colonies called rookeries.' },
    { id: 'jack', nm: 'Jackdaw', ic: '🐦', d: 26, t: 'The smallest of our crows: a grey nape, pale eyes and a sharp “tchack” call.' },
    { id: 'bat', nm: 'Pipistrelle bat', ic: '🦇', d: 26, night: true, t: 'It weighs about 5 g - less than a £1 coin - and can eat thousands of tiny insects in a night.' },
    { id: 'fly', nm: 'Butterfly', ic: '🦋', d: 11, t: 'Butterflies taste with their feet.' }];
  var SEEN = {};
  function creatures(id, LV) { var L = W.lough != null ? W.lough : -26.65, out = [];
    if (id === 'swan' || id === 'cyg') LV.swans.forEach(function (o) { if (!!o.young === (id === 'cyg')) out.push([o.x, L + 0.3, o.z]); });
    else if (id === 'drake' || id === 'hen') LV.ducks.forEach(function (o) { if (!!o.drake === (id === 'drake')) out.push([o.x, L + 0.2, o.z]); });
    else if (id === 'gull') LV.gulls.forEach(function (o) { if (o.X != null) out.push([o.X, o.Y, o.Z]); });
    else if (id === 'rook') { if (LV.flock && LV.flock[1]) out.push([LV.flock[0], LV.flock[1], LV.flock[2]]); }
    else if (id === 'jack') LV.ground.forEach(function (o) { out.push([o.x, gy(o.x, o.z) + 0.15, o.z]); });
    else if (id === 'bat') LV.bats.forEach(function (o) { if (o.px != null && o.cx != null) out.push([o.px, gy(o.cx, o.cz) + 5.5, o.pz]); });
    else if (id === 'fly') LV.flies.forEach(function (o) { if (o.px != null && o.cx != null) out.push([o.px, gy(o.px, o.pz) + 0.8, o.pz]); });
    return out; }
  function spotTick(dt) { var LV = BC.__living && BC.__living.live; if (!LV) return; var F = FL(); F.xsp = F.xsp || {};
    var cp = Math.cos(me.pitch), f = [-Math.sin(me.yaw) * cp, -Math.sin(me.pitch), -Math.cos(me.yaw) * cp], ex = me.x, ey = me.y + 1.6, ez = me.z;
    SPEC.forEach(function (S) { if (F.xsp[S.id]) return; var C = creatures(S.id, LV), hit = false;
      for (var i = 0; i < C.length && !hit; i++) { var dx = C[i][0] - ex, dy = C[i][1] - ey, dz = C[i][2] - ez, d = Math.hypot(dx, dy, dz); if (d > S.d || d < 0.5) continue;
        var cs = (dx * f[0] + dy * f[1] + dz * f[2]) / d; if (cs > (S.id === 'rook' ? 0.9 : 0.95)) hit = true; }
      SEEN[S.id] = hit ? (SEEN[S.id] || 0) + dt : 0;
      if (SEEN[S.id] > 0.9) { F.xsp[S.id] = 1; var n = Object.keys(F.xsp).length; SND.good(); reward(5, 1); if (n >= SPEC.length) achieve('birds');
        toast('🔭 <b>Spotted: ' + esc(S.nm) + '</b><small>' + esc(S.t) + ' · ' + n + ' of ' + SPEC.length + ' on your spotter’s card</small>', 5600); save(); } }); }

  // =================================================================================================================================
  // WHAT'S ALREADY ABOUT THE SCHOOL - for the list in the journal, each one the guide can take you to
  // =================================================================================================================================
  var THINGS = [
    { k: 'hoop', ic: '🏀', nm: 'Shoot hoops', sub: 'In the sports hall - five in a row for a bonus.', find: function () { var H = BC.HOOP; return H ? { x: H.x, y: H.y, z: H.z } : null; } },
    { k: 'piano', ic: '🎹', nm: 'Play the piano', sub: 'Music - the piano and the keyboards: play the tune on the board.', ix: /^(piano|keys)\d/ },
    { k: 'fl', ic: '🔥', nm: 'Flame tests', sub: 'The science labs - lithium burns red.', ix: /^fl\d/ },
    { k: 'hob', ic: '🍳', nm: 'Cook at the hobs', sub: 'Home Economics.', ix: /^hob\d/ },
    { k: 'lib', ic: '📚', nm: 'Read in the library', sub: 'Portora House - every book a little XP.', ix: /^lib\d/ },
    { k: 'tro', ic: '🏆', nm: 'The trophy cabinet', sub: 'Your achievements.', ix: /^tro\d/ },
    { k: 'vm', ic: '🥤', nm: 'A fizzy drink', sub: 'Vending machines - a burst of speed.', ix: /^vm\d/ },
    { k: 'board', ic: '🖥️', nm: 'Interactive boards', sub: 'A 45-second quick-fire round in every department.', find: function () { return nearest((BC.BOARDS || []).map(function (o) { return { x: o.x, y: o.y, z: o.z }; })); } },
    { k: 'tow', ic: '🏃', nm: 'The Towpath Run', sub: 'From the castle back to the boathouse along the Erne - on foot.', find: function () { var P = BC.GROUNDS2 && BC.GROUNDS2.towpath; if (!P) return null; var e = P[P.length - 1]; return { x: e[0], y: gy(e[0], e[1]), z: e[1] }; } },
    { k: 'try', ic: '⏱️', nm: 'Try line to try line', sub: 'Sprint the length of a rugby pitch in under 20 s.', find: function () { return KP ? { x: KP.posts.x, y: KP.posts.y, z: KP.posts.z } : null; } }];
  function nearest(L) { var b = null, bd = 1e18; L.forEach(function (o) { if (STAFF(o.x, o.y + 0.5, o.z)) return; var d = Math.hypot(o.x - me.x, o.z - me.z) + Math.abs(o.y - me.y) * 4; if (d < bd) { bd = d; b = o; } }); return b; }
  function thingAt(t) { if (t.find) return t.find(); var L = (BC.IX && BC.IX.list ? BC.IX.list() : []).filter(function (o) { return t.ix.test(String(o.id)); }); return nearest(L); }

  // =================================================================================================================================
  // ON SCREEN: the meter for the kicks and the throw, the chip for the course
  // =================================================================================================================================
  var MT = null, CH = null, WAIT = null, MW = null;
  function css() { if (MT) return; var st = document.createElement('style');
    st.textContent = '#xMeter{position:fixed;left:50%;bottom:max(22%,172px);transform:translateX(-50%);width:min(78vw,360px);z-index:13;background:rgba(12,18,28,.86);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:9px 11px 11px;color:#fff;font:600 13px system-ui;text-align:center;pointer-events:auto;cursor:pointer;touch-action:manipulation;user-select:none}' +
      '#xMeter[hidden]{display:none}#xMeter b{color:#ffd166}#xMeter .trk{position:relative;height:18px;border-radius:9px;background:linear-gradient(90deg,#3a4352 0,#3a4352 var(--a),#2e7d5b var(--a),#39ff9e var(--m),#2e7d5b var(--b),#3a4352 var(--b));margin-top:7px}' +
      '#xMeter .mk{position:absolute;top:-4px;width:6px;height:26px;border-radius:3px;background:#ffd166;box-shadow:0 0 8px #ffd166}#xMeter small{display:block;margin-top:5px;font-weight:500;font-size:11px;color:#9fb3c8}' +
      '#xRun{position:fixed;top:66px;left:50%;transform:translateX(-50%);z-index:6;background:rgba(14,20,30,.85);color:#fff;border:1px solid #ff9f1c;border-radius:12px;padding:7px 14px;font:600 15px system-ui;text-align:center;pointer-events:none}#xRun[hidden]{display:none}#xRun span{font:700 20px ui-monospace,monospace;color:#ffb347;margin-left:8px}';
    document.head.appendChild(st);
    MT = document.createElement('div'); MT.id = 'xMeter'; MT.hidden = true; document.body.appendChild(MT);
    MT.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); fire(); });
    CH = document.createElement('div'); CH.id = 'xRun'; CH.hidden = true; document.body.appendChild(CH); }
  function meter(html, a, m, b, fn, sp) { css(); if (html == null) { MT.hidden = true; WAIT = null; MW = null; return; }
    MW = { t0: T, sp: sp || 3.2 }; WAIT = fn; MT.hidden = false;
    MT.innerHTML = html + '<div class="trk" style="--a:' + (Math.max(0, a) * 100) + '%;--m:' + (m * 100) + '%;--b:' + (Math.min(1, b) * 100) + '%"><div class="mk"></div></div><small>E, or tap here</small>'; }
  function mval() { return MW ? (Math.sin((T - MW.t0) * MW.sp - Math.PI / 2) + 1) / 2 : 0; }
  function fire() { if (!WAIT || !MW || T - MW.t0 < 0.15) return; var f = WAIT, p = mval(); WAIT = null; MW = null; MT.hidden = true; f(p); }
  function chip(html) { css(); if (html == null) { CH.hidden = true; return; } if (busy()) { CH.hidden = true; return; } CH.hidden = false; if (CH._h !== html) { CH._h = html; CH.innerHTML = html; } }
  window.addEventListener('keydown', function (e) { if (e.repeat) return;
    if (WAIT && (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space')) { if (busy()) return; e.preventDefault(); e.stopImmediatePropagation(); fire(); return; }
    if (e.code === 'Escape' && (KICK || (SKIM.on && SKIM.ph === 'aim'))) { e.preventDefault(); e.stopImmediatePropagation(); if (KICK) kickStop('🏉 Goal kicking stopped.'); else { SKIM = { on: false }; meter(null); } } }, true);
  function malNear(r) { var C = BC.Combat; if (!C || !C.enemies) return false; return C.enemies().some(function (e) { return e.alive && !e.hidden && Math.hypot(e.x - me.x, e.z - me.z) < r; }); }

  // =================================================================================================================================
  // SET UP, EACH FRAME, DRAWING
  // =================================================================================================================================
  function setup() { if (!W || !W.groundAt || !RP.nearAll || !W.cols) return; KP = kickSetup(); SK = skimSetup(); OC = oriSetup(); SET = true; }
  function ixAdd() { if (!BC.IX || !BC.IX.add || !BC.IX.list || !BC.IX.list().length) return; IXD = true;
    if (KP) { var s0 = KP.spots[0]; BC.IX.add({ id: 'xkick', x: s0.x, y: s0.y, z: s0.z, r: 2.4, label: kickLabel, act: function () { kickStart(); }, cond: function () { return !KICK && !SKIM.on; } }); }
    if (SK) BC.IX.add({ id: 'xskim', x: SK.x, y: SK.y, z: SK.z, r: 2.6, label: skimLabel, act: function () { skimStart(); }, cond: function () { return !SKIM.on && !KICK; } });
    if (OC) BC.IX.add({ id: 'xori', x: OC.S.x, y: OC.S.y, z: OC.S.z, r: 2.4, label: function () { return ORI ? '🧭 Orienteering · on the course' : oriLabel(); }, act: function () { oriStart(); }, cond: function () { return !ORI; } }); }
  function stopAll() { if (KICK) kickStop(); if (SKIM.on) { SKIM = { on: false }; meter(null); } if (ORI) oriStop(); chip(null); }
  function update(m, dt, t) { T = t; if (!RP && BC.replica && BC.replica.W) { RP = BC.replica; W = RP.W; R = RP.R; me = RP.me; } if (!RP || !me) return;
    if (!BC.gameOn || !G()) { if (KICK || SKIM.on || ORI) stopAll(); return; }
    if (!SET) setup(); if (!SET) return; if (!IXD) ixAdd(); if (T - RES > 2) { RES = T; resolve(); }
    var b = busy(); if (!b) playT += dt;
    if (MT && !MT.hidden) { MT.style.visibility = b ? 'hidden' : ''; var mk = MT.querySelector('.mk'); if (mk && MW) mk.style.left = 'calc(' + (mval() * 100) + '% - 3px)'; }
    if (b) { if (CH && !CH.hidden) CH.hidden = true; return; }
    if (playT > 12) { dT += dt; if (dT > 0.3) { dT = 0; discTick(); } }
    sT += dt; if (sT > 0.2) { spotTick(sT); sT = 0; }
    kickTick(dt); skimTick(); oriTick(); }
  function prims() { if (MESH) return; var P = BC.P; MESH = { box: R.prim('xp_box', P.box()), sph: R.prim('xp_sph', P.sphere(16)), cone: R.prim('xp_cone', P.cone(14)), cyl: R.prim('xp_cyl', P.cyl(12)), ring: R.prim('xp_ring', P.torus(28, 0.035)) }; }
  function ballAt(x, y, z, ry, rx) { R.draw(MESH.sph, M4.trs(x, y, z, ry, 0.19, 0.19, 0.29, rx || 0, 0), [0.95, 0.94, 0.9], 0); R.draw(MESH.sph, M4.trs(x, y, z, ry, 0.192, 0.192, 0.13, rx || 0, 0), [0.11, 0.2, 0.42], 0); }
  function kite(x, y, z, k) { R.draw(MESH.cyl, M4.trs(x, y + 0.5, z, 0, 0.04, 1.0, 0.04), [0.75, 0.75, 0.72], 0);
    var ry = T * 0.4 + k; R.draw(MESH.box, M4.trs(x, y + 1.15, z, ry, 0.3, 0.15, 0.3), [0.97, 0.97, 0.95], 0); R.draw(MESH.box, M4.trs(x, y + 1.0, z, ry, 0.3, 0.15, 0.3), [1, 0.42, 0.08], 0.15); }
  function draw() { if (!SET || !BC.gameOn || !R) return; prims(); var near = function (x, z, r) { return Math.hypot(x - me.x, z - me.z) < r; };
    if (KP) { var s = KICK && KICK.s ? KICK.s : KP.spots[0], ry = Math.atan2(KP.posts.x - s.x, KP.posts.z - s.z);
      if (near(s.x, s.z, 160)) { R.draw(MESH.cone, M4.trs(s.x, s.y + 0.04, s.z, 0, 0.12, 0.08, 0.12), [1, 0.5, 0.08], 0);
        if (!KICK || KICK.ph === 'aim' || KICK.ph === 'power' || KICK.ph === 'wait') ballAt(s.x, s.y + 0.2, s.z, ry, -0.45); }
      var B = KICK && KICK.ball; if (B) ballAt(B.x, B.y, B.z, Math.atan2(B.vx, B.vz), -B.spin); }
    if (SK && near(SK.x, SK.z, 120)) { [[0.25, 0.1, 0.3], [-0.2, 0.25, 1.1], [0.05, -0.28, 2]].forEach(function (q) { R.draw(MESH.sph, M4.trs(SK.x + q[0], SK.y + 0.025, SK.z + q[1], q[2], 0.11, 0.035, 0.08), [0.47, 0.47, 0.45], 0); });
      var p = SKIM.on && SKIM.ph === 'fly' ? skimPos() : null; if (p) R.draw(MESH.sph, M4.trs(p[0], p[1], p[2], T * 20, 0.08, 0.025, 0.065), [0.42, 0.42, 0.4], 0); }
    if (OC) { if (!ORI && near(OC.S.x, OC.S.z, 140)) kite(OC.S.x, OC.S.y, OC.S.z, 0);
      if (ORI) { OC.C.forEach(function (c, i) { if (i >= ORI.n && near(c.x, c.z, 200)) kite(c.x, c.y, c.z, i); }); if (ORI.n >= OC.C.length && near(OC.S.x, OC.S.z, 200)) kite(OC.S.x, OC.S.y, OC.S.z, 0); } } }
  function alpha() { if (!SET || !BC.gameOn || !MESH || !RIPS.length) return; var L = W.lough != null ? W.lough : -26.65;
    for (var i = RIPS.length - 1; i >= 0; i--) { var q = RIPS[i], k = (T - q.t0) / 1.4; if (k < 0) continue; if (k > 1) { RIPS.splice(i, 1); continue; } var r = q.r * (0.3 + k * 1.6);
      R.draw(MESH.ring, M4.trs(q.x, L + 0.03, q.z, 0, r * 2, 0.04, r * 2), [0.92, 0.95, 1, 0.55 * (1 - k)], 0.2); } }
  BC.hooks = BC.hooks || [];
  BC.hooks.push({ update: function (m, dt, t) { try { update(m, dt, t); } catch (e) { if (window.console) console.error('explore', e); } },
    draw: function () { try { draw(); } catch (e) { if (window.console) console.error('explore', e); } },
    alpha: function () { try { alpha(); } catch (e) { if (window.console) console.error('explore', e); } } });

  // =================================================================================================================================
  // FOR THE JOURNAL (its Explore tab), THE MAP (its grounds tab) AND THE MINI MAP
  // =================================================================================================================================
  var JT = [];
  function follow(k) { var it = JT[k]; if (!it || !BC.game || !BC.game.zoneTrack) return; BC.game.zoneTrack({ k: 'xp', id: it.id, x: it.x, y: it.y, z: it.z, name: it.name }); }
  function jr(mark, title, sub, right) { return '<div class="jr"><span class="mk">' + mark + '</span><div class="jt"><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>' + (right ? '<div class="jx-r">' + right + '</div>' : '') + '</div>'; }
  function go(it) { JT.push(it); return '<button class="jb go" data-xg="' + (JT.length - 1) + '">Show me</button>'; }
  BC.Explore = {
    html: function () { if (!SET && RP) setup(); resolve(); JT = []; var F = FL(), xpl = F.xpl || {}, xsp = F.xsp || {}, h = '';
      var ok = '<i class="m ok">✓</i>', on = '<i class="m on">▸</i>', lk = '<i class="m lk">•</i>';
      h += '<h4>Places · ' + plCount() + ' of ' + plReady() + '</h4><p class="jp">Real places round Portora Hill. Walk near one to discover it.</p><div class="jl">';
      PLACES.forEach(function (p) { if (!p.p) return; var got = !!xpl[p.id];
        h += got ? jr('<span style="font-size:18px">' + p.ic + '</span>', esc(p.nm), p.t, go({ id: p.id, x: p.p.x, y: p.p.y, z: p.p.z, name: p.nm })) : jr(lk, 'Not discovered yet', esc(p.hint), ''); });
      h += '</div><h4>Things to do</h4><div class="jl">';
      if (KP) h += jr('<span style="font-size:18px">🏉</span>', 'Goal kicking', 'Five kicks at the posts on the pitch nearest the school, further out and wider each time - two points a conversion.' + (BEST.kick != null ? ' Best: <b>' + BEST.kick + ' pts</b>.' : ''), go({ id: 'kick', x: KP.spots[0].x, y: KP.spots[0].y, z: KP.spots[0].z, name: 'Goal kicking' }));
      if (SK) h += jr('<span style="font-size:18px">🪨</span>', 'Skimming stones', 'On the Erne by the boathouse. Low and flat for the most skips - seven for the achievement.' + (BEST.skim != null ? ' Best: <b>' + BEST.skim + '</b>.' : ''), go({ id: 'skim', x: SK.x, y: SK.y, z: SK.z, name: 'Skimming stones' }));
      if (OC) h += jr(ORI ? on : '<span style="font-size:18px">🧭</span>', 'Orienteering', OC.C.length + ' controls round the school and back, against the clock (par ' + fmtT(OC.par) + ', about ' + Math.round(OC.len / 10) * 10 + ' m). On foot.' + (BEST.ori != null ? ' Best: <b>' + fmtT(BEST.ori) + '</b>.' : '') + (ORI ? ' <b>On the course now.</b>' : ''), ORI ? '<button class="jb" data-xs="1">Stop</button>' : go({ id: 'ori', x: OC.S.x, y: OC.S.y, z: OC.S.z, name: 'Orienteering start' }));
      THINGS.forEach(function (t) { var p = null; try { p = thingAt(t); } catch (e) { } if (!p) return; h += jr('<span style="font-size:18px">' + t.ic + '</span>', esc(t.nm), esc(t.sub), go({ id: 't_' + t.k, x: p.x, y: p.y, z: p.z, name: t.nm })); });
      var n = SPEC.filter(function (s) { return xsp[s.id]; }).length;
      h += '</div><h4>Spotter’s card · ' + n + ' of ' + SPEC.length + '</h4><p class="jp">Look at a creature for a moment to tick it off - on the water, over the lough, on the lawns. Bats come out after dark.</p><div class="jl">';
      SPEC.forEach(function (s) { h += xsp[s.id] ? jr('<span style="font-size:18px">' + s.ic + '</span>', esc(s.nm), esc(s.t), '') : jr(lk, 'Not spotted yet', s.night ? 'Out after dark.' : '', ''); });
      return h + '</div>'; },
    bind: function (pane, close) { if (!pane) return;
      pane.querySelectorAll('button[data-xg]').forEach(function (b) { b.onclick = function () { var k = +b.getAttribute('data-xg'); if (close) close(); follow(k); }; });
      pane.querySelectorAll('button[data-xs]').forEach(function (b) { b.onclick = function () { oriStop('🧭 Orienteering stopped.'); if (BC.game && BC.game.journal) BC.game.journal('explore'); }; }); },
    mapPlaces: function () { var out = [], F = FL(), xpl = F.xpl || {};
      if (KP) out.push({ name: 'Goal kicking', x: KP.spots[0].x, z: KP.spots[0].z, y: KP.spots[0].y, icon: '🏉', outside: true });
      if (SK) out.push({ name: 'Skimming stones', x: SK.x, z: SK.z, y: SK.y, icon: '🪨', outside: true });
      if (OC) out.push({ name: 'Orienteering', x: OC.S.x, z: OC.S.z, y: OC.S.y, icon: '🧭', outside: true });
      PLACES.forEach(function (p) { if (p.p && p.map && xpl[p.id]) out.push({ name: p.nm, x: p.p.x, z: p.p.z, y: p.p.y, icon: p.ic, outside: true }); });   // (only those the map doesn't already name)
      return out; },
    mini: function (g, P, reach, yaw) { if (!SET || !me) return; var F = FL(), xpl = F.xpl || {};
      function mark(x, z, txt, fill, ring) { if (Math.hypot(x - me.x, z - me.z) > reach) return; var c = P(x, z); g.save(); g.translate(c[0], c[1]); g.rotate(-yaw);
        g.beginPath(); g.arc(0, 0, 7, 0, 6.283); g.fillStyle = fill; g.fill(); g.lineWidth = 1.5; g.strokeStyle = ring; g.stroke();
        g.fillStyle = '#fff'; g.font = '800 9px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 0.5); g.restore(); }
      if (ORI) { var c = oriNext(); mark(c.x, c.z, ORI.n < OC.C.length ? String(ORI.n + 1) : '◎', '#ff7a1a', '#fff'); return; }
      PLACES.forEach(function (p) { if (p.p && !xpl[p.id] && p.out) mark(p.p.x, p.p.z, '?', 'rgba(15,22,34,.85)', '#ffd166'); });
      if (KP) mark(KP.spots[0].x, KP.spots[0].z, '🏉', 'rgba(15,22,34,.8)', '#ff9f1c'); if (SK) mark(SK.x, SK.z, '🪨', 'rgba(15,22,34,.8)', '#ff9f1c'); if (OC) mark(OC.S.x, OC.S.z, '🧭', 'rgba(15,22,34,.8)', '#ff9f1c'); },
    state: function () { return { set: SET, kick: KP && { posts: KP.posts, spots: KP.spots }, skim: SK, ori: OC, places: PLACES.map(function (p) { return { id: p.id, p: p.p, got: plOK(p) }; }), best: BEST, on: { kick: !!KICK, skim: SKIM.on, ori: !!ORI } }; },
    test: { kick: function () { kickStart(); }, fire: function (p) { if (WAIT) { var f = WAIT; WAIT = null; MW = null; if (MT) MT.hidden = true; f(p); } }, kickNow: function () { return KICK && { ph: KICK.ph, i: KICK.i, made: KICK.made, pi: KICK.pi, half: KICK.half, ball: KICK.ball && { x: KICK.ball.x, y: KICK.ball.y, z: KICK.ball.z, res: KICK.ball.res } }; },
      skim: function () { skimStart(); }, skimNow: function () { return SKIM; }, ori: function () { oriStart(); }, oriNow: function () { return ORI; }, oriWarp: function (x, z, y) { me.x = x; me.z = z; me.y = y; if (ORI) { ORI.lx = x; ORI.lz = z; } } }
  };
})(window.BC = window.BC || {});
