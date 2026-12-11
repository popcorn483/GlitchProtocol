/* The Glitch Protocol (replica) — The Bit Shifters (v256): the school band rehearsing in the Ensemble Practice Room, playing.
   Riff-Bot on lead guitar, Bass-Bot on bass, Kick-Bot on the drums and Echo-Bot at the mic play an original rock number (js/music.js,
   'rock': E minor at 120 - their drummer's tempo, exactly), and play it with their hands: the guitarist strums - palm-muted eighths in
   the verse, big ringing chords in the chorus - and moves up and down the neck with the chords; the bassist plucks with the root; the
   drummer, sat behind the kit (js/furnish.js puts it facing the front), keeps time on the hats, cracks the snare on two and four,
   hits the crash at the top of the chorus and rolls round the toms in the fill, the right foot on the kick; the singer holds the
   mic stand and punches the air on the beat; and they all nod along. Every movement is timed by the audio clock while the band can be
   heard, so the hands land with the sound.
   Arms: the robots' arms are short (0.28 + 0.26 m from shoulders 0.5 out and 1.18 up), so each place a hand must be - a fret, the
   strings, a drum, the mic - is solved once (BC.M4, the same transforms js/game/char.js draws with) for the arm's three angles, and
   the poses blend between those solutions with the beat.
   Sound: loud in their room, muffled through its walls and fading with distance, silent beyond 34 m; in their room the soundtrack
   steps aside (BC.Music.band / focus). */
(function (BC) {
  'use strict';
  var M4 = BC.M4, BPM = 120;
  var SH = { x: 0.5, y: 1.18, up: 0.28, lo: 0.26 };   // (the 'bot' body: js/game/char.js, armsBot)
  // ---------------- the arms: where a hand ends up, and the angles that put it somewhere ----------------
  function hand(s, a) { var m = M4.mul(M4.mul(M4.trs(s * SH.x, SH.y, 0, 0, 1, 1, 1, a[0], a[1] * s), M4.trs(0, -SH.up, 0, 0, 1, 1, 1, a[2], 0)), M4.trs(0, -SH.lo - 0.07, 0)); return [m[12], m[13], m[14]]; }
  var SOL = {};
  function solve(key, s, tgt) {
    if (SOL[key]) return SOL[key];
    function cost(a) { var h = hand(s, a), d = (h[0] - tgt[0]) * (h[0] - tgt[0]) + (h[1] - tgt[1]) * (h[1] - tgt[1]) + (h[2] - tgt[2]) * (h[2] - tgt[2]);
      return d + 0.002 * (a[1] * a[1] + (a[2] + 0.8) * (a[2] + 0.8)); }   // (a natural arm: not flung out, the elbow a little bent)
    var best = null, bc = 1e9;
    for (var i = 0; i <= 18; i++) for (var j = 0; j <= 12; j++) for (var k = 0; k <= 10; k++) {
      var a = [-3.1 + i * 0.2, -0.9 + j * 0.2, -2.6 + k * 0.26], c = cost(a); if (c < bc) { bc = c; best = a; } }
    var st = 0.1;
    for (var it = 0; it < 60; it++) { var moved = false;
      for (var q = 0; q < 3; q++) [-1, 1].forEach(function (e) { var b = best.slice(); b[q] += e * st; var c = cost(b); if (c < bc) { bc = c; best = b; moved = true; } });
      if (!moved) { st *= 0.5; if (st < 0.004) break; } }
    best[2] = Math.min(0, best[2]); return (SOL[key] = best);
  }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function pulse(x, k) { return Math.exp(-(x - Math.floor(x)) * (k || 6)); }   // (1 on the beat, falling away)
  // ---------------- where the instruments are, in the player's own frame (x to their left is -x: s = -1 is the left arm) ----------------
  var GTR = { c: [0.14, 0.84, 0.44], rz: 1.13, neck: 0.62, k: 1.35 }, BASS = { c: [0.12, 0.82, 0.44], rz: 1.2, neck: 0.8, k: 1.35 };   // (k: drawn a size up, for these chunky robots)
  function along(I, u, out) { var ca = Math.cos(I.rz), sa = Math.sin(I.rz); u *= I.k; return [I.c[0] - sa * u, I.c[1] + ca * u, I.c[2] + (out || 0.07)]; }   // (a point up the instrument's neck)
  // the chords' places on the neck (how far up it the hand sits) - the guitar's verse E E C D, chorus G D A C, the fill's D
  var FRET = { 40: 0.78, 36: 0.66, 38: 0.7, 43: 0.6, 45: 0.74 };
  function chordAt(bar, s16) { var V = [40, 40, 36, 38], C = [43, 38, 45, 36]; return bar < 4 ? V[bar] : (bar === 7 && s16 >= 8 ? 38 : C[bar - 4]); }
  // ---------------- the poses ----------------
  function beatNow(T) { var b = BC.Music && BC.Music.bandBeat ? BC.Music.bandBeat() : null; return b != null && b >= 0 ? b : T * BPM / 60; }
  function pose(role, T, seed) {
    var b = beatNow(T), bar = Math.floor(b / 4) % 8, s16 = Math.floor((b % 4) * 4), ch = bar >= 4, e8 = b * 2, nod = pulse(b, 5);
    var P = { t: T + seed, seed: seed, walk: 0 };
    if (role === 'guitar' || role === 'bass') {
      var I = role === 'guitar' ? GTR : BASS, key = role + chordAt(bar, s16), fr = I.neck * (FRET[chordAt(bar, s16)] || 0.7);
      var fret = solve(key, -1, along(I, fr, 0.08)), fret2 = solve(key + 'b', -1, along(I, fr - 0.04, 0.12));
      var up = solve(role + 'up', 1, along(I, 0.06, 0.2)), dn = solve(role + 'dn', 1, along(I, -0.12, 0.12));
      var st;
      if (role === 'guitar') st = !ch ? pulse(e8, 9) : (s16 === 0 || s16 === 6 ? pulse(b * 4, 2.2) : 0.35 * pulse(e8, 8));
      else st = pulse(e8, 7) * (ch ? 1 : 0.8);
      P.arms = [mix(fret, fret2, 0.5 + 0.5 * Math.sin(b * Math.PI)), mix(up, dn, st)];
      P.drop = 0.03 * nod * (ch ? 1.4 : 1);
    } else if (role === 'drums') {
      P.sit = true; P.seat = 0.53;
      // (the drummer's frame: the kit in front, +z; js/furnish.js drums() - snare, toms, the floor tom, two cymbals on stands)
      var K = BC.Band.kitLocal; if (!K) return P;
      var fill = bar === 7 && s16 >= 8, kick = (s16 === 0 || s16 === 8 || (!ch && s16 === 10) || (ch && (s16 === 6 || s16 === 10))) && !fill;
      var R = solve('dR', 1, [K.snare[0], K.snare[1] + 0.05, K.snare[2]]), Rup = solve('dRu', 1, [K.snare[0], K.snare[1] + 0.32, K.snare[2] - 0.06]);
      var Rc = solve('dRc', 1, [K.cymR[0], K.cymR[1] + 0.02, K.cymR[2]]), Rcu = solve('dRcu', 1, [K.cymR[0], K.cymR[1] + 0.25, K.cymR[2] - 0.08]);
      var L = solve('dL', -1, [K.tom1[0], K.tom1[1] + 0.05, K.tom1[2]]), Lup = solve('dLu', -1, [K.tom1[0], K.tom1[1] + 0.3, K.tom1[2] - 0.06]);
      var Lf = solve('dLf', -1, [K.floor[0], K.floor[1] + 0.06, K.floor[2]]), Lfu = solve('dLfu', -1, [K.floor[0], K.floor[1] + 0.3, K.floor[2] - 0.05]);
      var Lc = solve('dLc', -1, [K.cymL[0], K.cymL[1] + 0.02, K.cymL[2]]), Lcu = solve('dLcu', -1, [K.cymL[0], K.cymL[1] + 0.25, K.cymL[2] - 0.08]);
      var h8 = 1 - pulse(e8, 10), h4 = 1 - pulse(b, 8), h16 = 1 - pulse(b * 4, 10), crash = (bar === 4 || bar === 0) && s16 < 2;
      var right = fill ? mix(R, Rup, h16) : crash ? mix(Rc, Rcu, h4) : ((s16 >> 2) % 2 === 1 ? mix(R, Rup, h4) : mix(Rc, Rcu, h8 * 0.7));   // (two and four on the snare; between, on the cymbal)
      var left = fill ? (s16 >= 12 ? mix(Lf, Lfu, h16) : mix(L, Lup, h16)) : crash ? mix(Lc, Lcu, h4) : mix(L, Lup, h8);   // (the hats' eighths - the high tom stands in for them)
      P.arms = [left, right];
      var kk = kick ? pulse(b * 4, 9) : 0; P.legs = [[-1.45, 1.42], [-1.45 + 0.22 * kk, 1.42 - 0.18 * kk]];
    } else if (role === 'vocals') {
      var K2 = BC.Band.micLocal || [0, 1.62, 0.4], mic = solve('vm', 1, [K2[0] + 0.06, K2[1] - 0.1, K2[2] - 0.04]);
      var fist = solve('vf', -1, [-0.62, 1.55, 0.3]), up2 = solve('vfu', -1, [-0.55, 2.05, 0.25]), side = solve('vs', -1, [-0.58, 0.82, 0.12]);
      P.arms = [ch ? mix(fist, up2, pulse(b, 5)) : mix(side, fist, 0.35 + 0.35 * Math.sin(b * Math.PI * 0.5)), mic];
      P.drop = 0.035 * nod; P.talk = true;
    }
    return P;
  }
  // ---------------- what they hold: the guitar and the bass, the drumsticks ----------------
  function bodyM(n, P, sc) { var yo = -(P.drop || 0); if (P.sit && P.seat != null) yo += P.seat - 0.58 * sc; return M4.trs(n.x, n.y + yo, n.z, n.ry0, sc, sc, sc); }
  function held(R, n, P) {
    var C = R.meshCache, box = C.rbox || C.box, cyl = C.cyl; if (!box) return;
    var sc = (n.look && n.look.scale) || 1, Wb = bodyM(n, P, sc);
    function part(F, x, y, z, sx, sy, sz, col, rx, rz) { R.draw(box, M4.mul(F, M4.trs(x, y, z, 0, sx, sy, sz, rx || 0, rz || 0)), col); }
    if (n.band === 'guitar' || n.band === 'bass') {
      var I = n.band === 'guitar' ? GTR : BASS, F = M4.mul(Wb, M4.trs(I.c[0], I.c[1], I.c[2], 0, I.k, I.k, I.k, 0, I.rz)), g = n.band === 'guitar';
      var BODY = g ? [0.94, 0.93, 0.9] : [0.78, 0.5, 0.24], DK = [0.09, 0.08, 0.08], NECK = [0.42, 0.28, 0.17], LT = [0.85, 0.85, 0.82];   // (a white guitar, a natural-wood bass: not lost against their red and blue)
      part(F, 0, -0.02, 0, g ? 0.36 : 0.4, g ? 0.4 : 0.46, 0.07, BODY);                      // the body
      part(F, g ? -0.1 : -0.11, 0.2, 0, 0.13, 0.16, 0.069, BODY);                             // its horn
      part(F, 0.02, -0.04, 0.038, g ? 0.2 : 0.22, g ? 0.22 : 0.26, 0.01, g ? [0.1, 0.1, 0.11] : DK);   // the scratchplate
      part(F, 0, 0.17 + I.neck / 2, 0.005, g ? 0.055 : 0.06, I.neck, 0.035, NECK);           // the neck
      part(F, 0, 0.2 + I.neck + 0.07, 0, 0.09, 0.15, 0.04, DK);                              // the head
      part(F, 0, 0.08 + I.neck / 2, 0.026, 0.03, I.neck + 0.2, 0.004, LT);                   // the strings
      part(F, 0, -0.1, 0.04, 0.12, 0.03, 0.012, [0.7, 0.7, 0.72]);                           // the bridge
      if (cyl) R.draw(cyl, M4.mul(Wb, M4.trs(I.c[0] + 0.05, I.c[1] + 0.48, I.c[2] - 0.16, 0, 0.025, 0.82, 0.025, 0.25, -0.75)), [0.1, 0.1, 0.1]);   // the strap, over the shoulder
      return; }
    if (n.band === 'drums' && P.hands && cyl) P.hands.forEach(function (h) { if (!h) return;   // (a stick in each fist, pointing on at what it strikes)
      R.draw(cyl, M4.mul(M4.mul(Wb, h), M4.trs(0, -0.02, 0.14, 0, 0.03, 0.46, 0.03, 1.25, 0)), [0.9, 0.76, 0.52]); });
  }
  // ---------------- the band, placed by js/play.js (placeExtras) at their instruments ----------------
  var KIT = null;
  function setKit(B, ry0) {   // (the kit's pieces in the drummer's own frame, js/furnish.js drums(): f along the kit's axis, s across)
    var a = B.ka, stool = B.stool, sc = 0.9, seatY = 0.53 - 0.58 * sc;
    function loc(f, s2, h) { var wx = B.kit[0] + Math.sin(a) * f + Math.cos(a) * s2, wz = B.kit[1] + Math.cos(a) * f - Math.sin(a) * s2, dx = wx - stool[0], dz = wz - stool[1];
      var c = Math.cos(ry0), s = Math.sin(ry0); return [(dx * c - dz * s) / sc, (h - seatY) / sc, (dx * s + dz * c) / sc]; }
    var sn = loc(0.45, -0.35, 0.72), t1 = loc(0.3, 0.12, 0.92), t2 = loc(0.3, -0.18, 0.92), fl = loc(0.55, 0.45, 0.68), c1 = loc(0.1, -0.6, 1.25), c2 = loc(0.15, 0.55, 1.35);
    // (each hand takes what is on its own side - the right, +x, the snare or the tom there and that side's cymbal; the left the other)
    var R0 = sn[0] > 0 ? sn : (t1[0] > t2[0] ? t1 : t2), L0 = sn[0] > 0 ? (t1[0] < t2[0] ? t1 : t2) : sn;
    KIT = { snare: R0, tom1: L0, floor: fl[0] < 0 ? fl : (sn[0] > 0 ? (t1[0] < t2[0] ? t1 : t2) : fl), cymR: c1[0] > c2[0] ? c1 : c2, cymL: c1[0] > c2[0] ? c2 : c1 };
    BC.Band.kitLocal = KIT; SOL = {}; }
  // ---------------- the sound: where you are against where they play ----------------
  var BANDP = null, inRoomPrev = false;
  function update(me) {
    if (!BC.Music || !BC.Music.band || !BANDP) return;
    var playing = BC.gameOn && me && !(BC.cine && BC.cine.on);
    if (!playing) { BC.Music.band(0); if (inRoomPrev) { BC.Music.focus(false); inRoomPrev = false; } return; }
    var B = BANDP.B, dx = me.x - B.front[0], dz = me.z - B.front[1], u = dx * B.f[0] + dz * B.f[1], v = dx * B.s[0] + dz * B.s[1], dy = Math.abs(me.y - B.y);
    var inRoom = u > -0.1 && u < B.Lr + 0.1 && Math.abs(v) < B.Wd / 2 + 0.1 && dy < 2.5;
    var d = Math.hypot(me.x - BANDP.c[0], me.z - BANDP.c[1]), lvl, cut;
    if (inRoom) { lvl = 1; cut = 16000; }
    else { var k = Math.max(0, 1 - Math.max(0, d - 2.5) / 31); lvl = 0.5 * k * k * (dy > 3 ? 0.35 : 1); cut = dy > 3 ? 380 : 650 + 900 * Math.max(0, 1 - d / 8); }
    BC.Music.band(lvl, cut);
    if (inRoom !== inRoomPrev) { BC.Music.focus(inRoom); inRoomPrev = inRoom; }
  }
  BC.Band = { pose: pose, held: held, beat: beatNow, setKit: setKit, kitLocal: null, micLocal: null,
    place: function (B, c) { BANDP = { B: B, c: c }; },
    setMic: function (B, x, z, ry0) { var sc = 0.9, dx = B.mic[0] - x, dz = B.mic[1] - z, c = Math.cos(ry0), s = Math.sin(ry0); this.micLocal = [(dx * c - dz * s) / sc, 1.52 / sc, (dx * s + dz * c) / sc]; } };
  BC.hooks = BC.hooks || []; BC.hooks.push({ update: function (me) { update(me); } });
})(window.BC = window.BC || {});
