/* Byte City — characters (v2). Five original body styles built from smooth, high-detail
   shapes: capsules, rounded boxes and spheres. Expressive faces (coloured irises, highlights,
   blinking eyelids, eyebrows, cheeks, a mouth that moves when talking), mitt hands, shoes,
   jointed limbs with natural swing, lean into movement, squash and stretch.
   Used for the player and every NPC. */
(function () {
  'use strict';
  var M4 = BC.M4, P = BC.P, hex = BC.hex;

  var OPTIONS = {
    body: [
      { id: 'bot', name: 'Bolt (classic)' }, { id: 'rover', name: 'Rover (wheels)' }, { id: 'drone', name: 'Hover Drone' }, { id: 'tank', name: 'Tank Tracks' }, { id: 'mech', name: 'Tall Mech' }, { id: 'cube', name: 'Cube Bot' }
    ],
    eyes: [{ id: 'two', name: 'Screen eyes' }, { id: 'one', name: 'Big lens' }, { id: 'visor', name: 'Scanner bar' }, { id: 'sleepy', name: 'Sleepy' }, { id: 'happy', name: 'Happy ^^' }, { id: 'cool', name: 'Cool shades', cost: 120 }],
    pattern: [{ id: 'belly', name: 'Chest screen' }, { id: 'none', name: 'Plain' }, { id: 'stripes', name: 'Go-faster stripes' }, { id: 'spots', name: 'Rivets' }, { id: 'overalls', name: 'Power core' }, { id: 'uniform', name: 'ERGS uniform' }],
    hat: [
      { id: 'none', name: 'No hat' }, { id: 'quiff', name: 'Quiff hair' }, { id: 'spikes', name: 'Spiky hair' }, { id: 'bun', name: 'Hair bun' }, { id: 'cap', name: 'Cap' }, { id: 'beanie', name: 'Beanie' }, { id: 'tophat', name: 'Top hat' }, { id: 'antenna', name: 'Antenna' },
      { id: 'headphones', name: 'Headphones' }, { id: 'crown', name: 'Crown', cost: 300 }, { id: 'cone', name: 'Traffic cone', cost: 150 }, { id: 'propeller', name: 'Propeller', cost: 200 },
      { id: 'halo', name: 'Halo', cost: 400 }, { id: 'wizard', name: 'Wizard hat', cost: 250 }, { id: 'grad', name: 'Graduation cap', unlock: 'campus' }
    ],
    back: [{ id: 'none', name: 'Nothing' }, { id: 'pack', name: 'Backpack' }, { id: 'cape', name: 'Cape', cost: 200 }, { id: 'wings', name: 'Wings', cost: 350 }, { id: 'jet', name: 'Jet pack', unlock: 'works' }],
    trail: [{ id: 'none', name: 'No trail' }, { id: 'sparkle', name: 'Sparkles', cost: 100 }, { id: 'binary', name: 'Binary bits', unlock: 'docks' }, { id: 'hearts', name: 'Hearts', cost: 150 }, { id: 'glitch', name: 'Glitch', unlock: 'tower' }],
    colours: ['#ff6b81', '#ff9f43', '#feca57', '#1dd1a1', '#48dbfb', '#54a0ff', '#5f27cd', '#c8a2ff', '#ff9ff3', '#f5f6fa', '#8395a7', '#222f3e', '#10ac84', '#ee5253', '#00d2d3', '#a0522d'],
    irises: ['#4b2e1e', '#2e86de', '#10ac84', '#8e44ad', '#e67e22', '#576574', '#c0392b', '#1e272e']
  };
  function defaultLook() { return { body: 'bot', eyes: 'two', pattern: 'belly', hat: 'none', back: 'none', trail: 'none', c1: '#54a0ff', c2: '#f5f6fa', c3: '#feca57', iris: '#2e86de', scale: 1 }; }

  // ---------- extra smooth meshes ----------
  function capsule(ratio) {   // radius 0.5, total height = ratio (>= 1), centred
    var p = [], n = [], seg = 22, rings = 8, c = Math.max(0, ratio / 2 - 0.5), rows = [];
    for (var h = 0; h < 2; h++) for (var i = 0; i <= rings; i++) {
      var th = h === 0 ? -Math.PI / 2 + i / rings * Math.PI / 2 : i / rings * Math.PI / 2, yc = h === 0 ? -c : c, row = [];
      for (var j = 0; j <= seg; j++) { var ph = j / seg * Math.PI * 2, ct = Math.cos(th); row.push([[Math.cos(ph) * 0.5 * ct, yc + Math.sin(th) * 0.5, Math.sin(ph) * 0.5 * ct], [Math.cos(ph) * ct, Math.sin(th), Math.sin(ph) * ct]]); }
      rows.push(row);
    }
    for (var r = 0; r < rows.length - 1; r++) for (var k = 0; k < seg; k++) {
      var a = rows[r][k], b = rows[r + 1][k], C = rows[r + 1][k + 1], d = rows[r][k + 1];
      p.push(a[0], b[0], C[0], a[0], C[0], d[0]); n.push(a[1], b[1], C[1], a[1], C[1], d[1]);
    }
    return { p: p, n: n };
  }
  function rbox(rad) {   // unit box with rounded edges (corner radius rad, as a fraction of size)
    var p = [], n = [], N = 7, inner = 0.5 - rad;
    var faces = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [0, 0, -1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]];
    function vert(f, s, t) {
      var F = faces[f], q = [F[0][0] * 0.5 + F[1][0] * (s - 0.5) + F[2][0] * (t - 0.5), F[0][1] * 0.5 + F[1][1] * (s - 0.5) + F[2][1] * (t - 0.5), F[0][2] * 0.5 + F[1][2] * (s - 0.5) + F[2][2] * (t - 0.5)];
      var cl = q.map(function (v) { return Math.max(-inner, Math.min(inner, v)); }), d = [q[0] - cl[0], q[1] - cl[1], q[2] - cl[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      var nn = L > 1e-6 ? [d[0] / L, d[1] / L, d[2] / L] : F[0];
      return [[cl[0] + nn[0] * rad, cl[1] + nn[1] * rad, cl[2] + nn[2] * rad], nn];
    }
    for (var f = 0; f < 6; f++) for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) {
      var a = vert(f, i / N, j / N), b = vert(f, (i + 1) / N, j / N), c = vert(f, (i + 1) / N, (j + 1) / N), d = vert(f, i / N, (j + 1) / N);
      p.push(a[0], b[0], c[0], a[0], c[0], d[0]); n.push(a[1], b[1], c[1], a[1], c[1], d[1]);
    }
    return { p: p, n: n };
  }
  function arc(from, to, tube) {   // partial torus in the XY plane (for smiles, eyebrows, happy eyes)
    var p = [], n = [], seg = 14, ts = 8, R = 0.5 - tube;
    function v(i, j) { var u = from + (to - from) * i / seg, w = j / ts * Math.PI * 2; var cu = Math.cos(u), su = Math.sin(u), cw = Math.cos(w), sw = Math.sin(w); return [[(R + tube * cw) * cu, (R + tube * cw) * su, tube * sw], [cw * cu, cw * su, sw]]; }
    for (var i = 0; i < seg; i++) for (var j = 0; j < ts; j++) {
      var a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1);
      p.push(a[0], b[0], c[0], a[0], c[0], d[0]); n.push(a[1], b[1], c[1], a[1], c[1], d[1]);
    }
    return { p: p, n: n };
  }
  var CAPS = [1, 1.25, 1.5, 1.75, 2, 2.5, 3, 3.5, 4, 4.5];
  function capName(ratio) { var best = CAPS[0]; CAPS.forEach(function (c) { if (Math.abs(c - ratio) < Math.abs(best - ratio)) best = c; }); return 'cap' + best; }

  var WHITE = [1, 1, 1, 0], BLACK = hex('#1e272e'), SOLE = hex('#2d3436'), BLUSH = hex('#ff8fa3'), TMP = [1, 1, 1, 1];
  function shade(c, k) { return [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k), 0]; }

  // Build a list of parts: [mesh, localMatrix, colour, glow, material]
  function parts(look, pose) {
    var L = [], t = pose.t || 0, walk = pose.sit ? 0 : pose.walk || 0, air = pose.air || 0, wave = pose.wave || 0, detail = pose.detail !== false;
    // (v249) a robot's limbs set by the caller - pose.legs [[thigh, knee] left, right], pose.arms [[swing, out, elbow] left, right] - for
    //  sitting, pedalling, rowing, lifting; seated with no legs given, the thighs go forward and the shins hang down off the seat
    var LEGS = pose.legs || (pose.sit ? [[-1.45, 1.42], [-1.45, 1.42]] : null), ARMS = pose.arms || null; pose.hands = null;
    // (seated, a hand not waving or talking rests forward - on the desk, the table, the lap - rather than hanging down past the seat)
    if (!ARMS && pose.sit) ARMS = [!pose.talk ? [-0.78, 0.1, -0.75] : null, !(pose.talk || wave) ? [-0.78, 0.1, -0.75] : null];
    var c1 = hex(look.c1), c2 = hex(look.c2), c3 = hex(look.c3), iris = hex(look.iris || '#2e86de');
    // (v199) the ERGS uniform on any robot: a navy blazer over its body and arms, a white shirt front, grey trousers (or a navy skirt and
    //  dark tights), black shoes - the head keeps the robot's own colours
    // (v249) PE kit: a short-sleeved games shirt, navy shorts, white socks and trainers
    var PE = (look.pattern === 'pe'), PEN = hex(look.shortsCol || '#1b2142'), SOCK = hex(look.sockCol || '#f2f2ee');
    var UNI = (look.pattern === 'uniform'), BZ = UNI ? hex(look.blazer || '#1b2142') : PE ? hex(look.shirt || '#c8202f') : c1, SHT = UNI ? hex('#eeeeea') : c2, TRS = UNI ? hex(look.skirt ? '#1c1f30' : (look.trousers || '#55595f')) : null, SHO = UNI ? hex('#16171a') : PE ? hex('#eceef0') : c3;
    var step = t * 10.5, sw = Math.sin(step) * walk, bob = Math.abs(Math.cos(step)) * 0.07 * walk + Math.sin(t * 2.1) * 0.018 * (1 - walk);
    var squash = pose.squash || 0, sy = 1 + squash, sxz = 1 - squash * 0.5;
    var breathe = 1 + Math.sin(t * 2.1) * 0.012 * (1 - walk);
    // (v202) idle life when standing: every few seconds a gesture - a look round, a hand to the chin, a weight shift, a stretch - each
    //  robot on its own clock; talking, the hands move with the words
    var idl = walk > 0.05 || air ? 0 : 1, cyc = (t + (pose.seed || 0) * 3.7) % 11, gk = Math.floor((t + (pose.seed || 0) * 3.7) / 11 + (pose.seed || 0)) % 4,
      gest = idl * Math.max(0, Math.min(1, Math.min(cyc - 6.5, 9.8 - cyc) * 1.6)), lookR = gk === 0 ? gest * 0.75 * (Math.floor(t / 11) % 2 ? 1 : -1) : 0;
    // (v375) a real wave: the arm comes up and out to the side, the forearm upright, and the hand swings from the elbow about twice a
    //  second, the wrist trailing a little behind - eased in and out (pose.wave 0..1) rather than snapping up; the head tips towards
    //  the one waved at
    var wv = Math.max(0, Math.min(1, +wave || 0)), wvE = wv * wv * (3 - 2 * wv), wph = t * 13.5;
    var SCL = !detail && BC.Sculpt && BC.Sculpt.low;   // (v479: further off, the sculpted parts' plainer shapes)
    function add(mesh, m, c, g, mat) { if (SCL && SCL[mesh]) mesh = SCL[mesh]; L.push([mesh, m, c, g || 0, mat === undefined ? 0 : mat]); }
    function mul(a, b) { return M4.mul(a, b); }
    function mix(a, b, k) { return a + (b - a) * k; }
    function neck(ny, yaw, rx, rz) { return M4.mul(M4.trs(0, ny, 0, yaw, 1, 1, 1, rx, rz), M4.trs(0, -ny, 0)); }   // (the head turned and tipped about the neck, not the feet)
    // limb from a pivot: hangs down (-y), swung by rx (forward/back) and rz (out to the side)
    function limb(px, py, pz, rx, rz, len, thick, col) {
      var piv = M4.trs(px, py, pz, 0, 1, 1, 1, rx, rz);
      add(capName(len / thick), mul(piv, M4.trs(0, -len / 2 + thick * 0.3, 0, 0, thick, thick, thick)), col);
      return mul(piv, M4.trs(0, -len + thick * 0.35, 0));   // end of the limb
    }
    function at(m, x, y, z, ry, sx, sy2, sz, rx, rz) { return mul(m, M4.trs(x, y, z, ry || 0, sx, sy2, sz, rx || 0, rz || 0)); }

    var b = look.body, faceZ = 0.36, eyeY = 1.7, head = 2, bodyR = 0.5, midY = 1, legLen = 0.34;
    var legCol = c1, shoeCol = c3, handCol = c1;

    // ---------- legs ----------
    function legsAndShoes(hy, spread) {
      [-1, 1].forEach(function (s) {
        var swing = (s < 0 ? sw : -sw) * 0.75 + air * 0.55 * (s < 0 ? 1 : -0.3);
        var end = limb(s * spread, hy, 0, swing, 0, legLen, 0.23, legCol);
        add('rbox', at(end, 0, -0.02, 0.06, 0, 0.3, 0.17, 0.42), shoeCol, 0, 0);
        if (detail) add('rbox', at(end, 0, -0.1, 0.06, 0, 0.31, 0.05, 0.43), SOLE, 0, 0);
      });
    }
    function armsAndHands(shY, out, len, thick) {
      [-1, 1].forEach(function (s) {
        var hold = pose.hold && s > 0, wk = s > 0 && !hold ? wvE : 0;
        var rx = hold ? pose.hold[0] : mix((s < 0 ? -sw : sw) * 0.62 - air * 0.6, -2.5, wk);
        var rz = hold ? pose.hold[1] : mix((0.22 + air * 0.9 + walk * 0.05) * -s, -(0.35 + Math.sin(wph) * 0.32) * s, wk);
        var end = limb(s * out, shY, 0, rx, rz, len, thick, c1);
        if (hold) pose.handM = end;   // the weapon is drawn in this hand
        add('sph', at(end, 0, -0.02, 0, 0, thick * 1.35, thick * 1.35, thick * 1.35), handCol);
        if (detail) add('sph', at(end, s * -0.07, 0.03, 0.06, 0, thick * 0.55, thick * 0.7, thick * 0.55, 0, s * 0.6), handCol);   // thumb
      });
    }

    var y0 = bob, METAL = hex('#9aa6b2'), DARK = hex('#2a3038'), JOINT = hex('#3d4651'), GLASS = hex('#070b12'), RUBBER = hex('#1c2026');
    var hover = 0, eyeW = 0.15, faceW = 0.7, faceH = 0.42, eyeGap = 0.17, by = 1.0, bz = -0.36;
    var FM = M4.ident(), VIS = null;   // the face's frame (the head's turn) and its glass (an ellipsoid's centre and half-axes, or flat)
    // (v479) the sculpted bodies (js/sculpt.js): SC - their meshes are there; the materials: 48 wool, 49 cotton, 50 leather, 47 rubber,
    //  51 the visor's glass (photo-real; the other looks map them to their own)
    var SC = !!(BC.Sculpt && BC.Sculpt.ok), WOOL = SC ? 48 : 0, COT = SC ? 49 : 0, LEA = SC ? 50 : 0, RUB = SC ? 47 : 0;
    var fine = detail && pose.fine !== false, SEAM = hex('#14181e'), BOLT = hex('#c3ccd5'), LED = [iris[0], iris[1], iris[2], 1], DK = shade(c1, 0.62), LT = shade(c1, 1.18);
    function T(x, y, z, sx, sy, sz, ry, rx, rz) { return M4.trs(x, y, z, ry || 0, sx, sy, sz, rx || 0, rz || 0); }
    // a flat glass screen (cube bots, rovers): eyes drawn on its face
    function screen(cx, cy, cz, w, hgt) {
      faceZ = cz + 0.03; eyeY = cy; faceW = w; faceH = hgt; VIS = null;
      add('rbox', mul(FM, T(cx, cy, cz, w, hgt, 0.06)), GLASS, 0, 10);
    }
    // a curved glass visor: the front of an ellipsoid standing proud of a rounded head
    function visor(cx, cy, cz, w, h, d) {
      add(SC ? 'scVisor' : 'sph', mul(FM, T(cx, cy, cz, w, h, d)), GLASS, 0, SC ? 51 : 10);
      VIS = [cx, cy, cz, w / 2, h / 2, d / 2]; faceZ = cz + d / 2; eyeY = cy; faceW = w; faceH = h;
      if (detail) { var gx = cx - w * 0.2, gy = cy + h * 0.3; add('rbox', mul(FM, M4.trs(gx, gy, onFace(gx, gy), 0, w * 0.3, 0.02, 0.008, 0, 0.32)), [1, 1, 1, 1], 0.3); }   // (the sky caught in the glass)
    }
    function onFace(x, y) { if (!VIS) return faceZ + 0.004; var u = (x - VIS[0]) / VIS[3], v = (y - VIS[1]) / VIS[4]; return VIS[2] + VIS[5] * Math.sqrt(Math.max(0.03, 1 - u * u - v * v)) + 0.004; }
    // a strip of light set into a shell
    function led(m) { if (detail) add('rbox', m, LED, 0.9); }
    // ---- machined detail (close up): panel seams and bolts, vents, a bezel round a flat screen ----
    function seams(x, y, z, w, h, d, back) {
      if (!detail) return;
      (back ? [1, -1] : [1]).forEach(function (f) {
        add('box', T(x, y + h * 0.14, z + f * (d / 2 + 0.003), w * 0.5, 0.012, 0.012), SEAM, 0, 0);
        if (fine) [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sy) { add('sph', T(x + sx * w * 0.32, y + sy * h * 0.3, z + f * (d / 2 + 0.004), 0.03, 0.03, 0.018), BOLT, 0, 9); }); });
      });
      if (fine) [-1, 1].forEach(function (sx) { for (var i = 0; i < 4; i++) add('box', T(x + sx * (w / 2 + 0.004), y - h * 0.1 + i * 0.05, z, 0.012, 0.02, d * 0.4), SEAM, 0, 0); });
    }
    function bezel(cx, cy, cz, w, hgt) {
      if (!detail) return;
      add('rbox', mul(FM, T(cx, cy, cz - 0.012, w + 0.08, hgt + 0.08, 0.05)), DK, 0, 0);
      add('rbox', mul(FM, T(cx - w * 0.26, cy + hgt * 0.34, cz + 0.035, w * 0.26, 0.016, 0.006)), [1, 1, 1, 1], 0.3);
    }
    function hand(m, s, closed, open) {   // a palm, three jointed fingers and a thumb (curled round anything held; spread flat in a wave)
      if (SC) add('scPalm', m, DARK, 0, RUB); else add('rboxP', mul(m, T(0, -0.03, 0, 0.17, 0.14, 0.1)), DARK, 0, 9);
      add('rboxP', mul(m, T(0, 0.01, 0.0, 0.18, 0.07, 0.11)), c1, 0, 0);
      if (!fine) return;
      var curl = closed ? 1.25 : (0.35 + Math.sin(t * 1.3 + s) * 0.05) * (1 - 0.85 * (open || 0));
      [-1, 0, 1].forEach(function (k) {
        var f = mul(m, M4.trs(k * 0.05, -0.09, 0.0, 0, 1, 1, 1, curl * 0.6, 0));
        add(SC ? 'scFingerP' : 'cap2', mul(f, T(0, -0.035, 0, 0.042, 0.085, 0.042)), METAL, 0, 9);
        add('sph', mul(f, T(0, -0.075, 0, 0.044, 0.044, 0.044)), JOINT, 0, 9);
        var g = mul(f, M4.trs(0, -0.075, 0, 0, 1, 1, 1, curl * 0.8, 0)); add(SC ? 'scFingerD' : 'cap2', mul(g, T(0, -0.03, 0, 0.038, 0.07, 0.038)), DARK, 0, SC ? RUB : 9);
      });
      var th = mul(m, M4.trs(s * -0.085, -0.04, 0.03, 0, 1, 1, 1, closed ? 0.9 : 0.4, s * 0.7)); add(SC ? 'scFingerD' : 'cap2', mul(th, T(0, -0.04, 0, 0.045, 0.09, 0.045)), METAL, 0, 9);
    }
    // arms: a ball shoulder under a rounded pauldron; a slim chrome upper arm in a shell; a ringed elbow; a broad forearm gauntlet
    function armsBot(shX, shY, upper, lower, claw) {
      [-1, 1].forEach(function (s) {
        var AR = ARMS ? ARMS[s < 0 ? 0 : 1] : null, hold = pose.hold && s < 0 && !AR, wk = s > 0 && !AR && !hold ? wvE : 0;   // (v481: a weapon in the right hand)
        // (v375: walking, the arms swing less - as a person's do - and the elbow bends more as each comes forward)
        var asw = (s < 0 ? -sw : sw) * 0.62, rx = AR ? AR[0] : hold ? pose.hold[0] + 0.3 : asw - air * 0.6, rz = AR ? AR[1] * s : hold ? pose.hold[1] * s : (0.16 + air * 0.9) * -s;
        var eb = AR ? AR[2] : hold && pose.hold[2] !== undefined ? pose.hold[2] : -0.3 - walk * 0.12 - Math.max(0, -asw) * 0.75, ez = 0;
        if (!pose.hold && !AR && wk < 0.999) {   // (v202: gestures - not with a weapon in hand)
          rx += idl * Math.sin(t * 0.9 + s * 1.3) * 0.05;
          if (pose.talk) { rx += (s > 0 ? -0.75 - 0.35 * Math.sin(t * 3.1) : -0.25 - 0.15 * Math.sin(t * 2.3 + 1)); rz += -s * 0.1 * Math.sin(t * 2.7); }
          else if (gk === 1 && s > 0) { rx -= gest * 1.9; rz += gest * 0.55; }   // (a hand to the chin, thinking)
          else if (gk === 2) { rz += -s * gest * 0.25; rx -= gest * 0.15; }   // (hands out a little: a shrug)
          else if (gk === 3) { rx -= gest * (s > 0 ? 2.9 : 0.2); rz += -s * gest * 0.2; } }   // (a stretch, one arm up)
        if (wk > 0) { var wo = Math.sin(wph);   // (the wave: upper arm raised out to the side and a little forward, the forearm upright and swinging from the elbow)
          rx = mix(rx, -0.38 + 0.04 * wo, wk); rz = mix(rz, s * (1.18 + 0.07 * wo), wk); eb = mix(eb, -0.12, wk); ez = s * (1.86 + 0.36 * wo) * wk; }
        add('sph', T(s * shX, shY, 0, 0.25, 0.25, 0.25), JOINT, 0, 9);
        if (detail) { if (SC && UNI) add('scShoulderU', T(s * (shX - 0.05), shY + 0.07, 0, 0.42, 0.19, 0.31, 0, 0, -s * 0.36), BZ, 0, WOOL);   // (v479: the blazer's shoulder, sloping from the collar to the sleeve head)
          else add(SC ? 'scPauldron' : 'sph', T(s * (shX + 0.02), shY + 0.07, 0, 0.36, 0.24, 0.36, 0, 0, -s * 0.3), BZ, 0, 0);   // (the pauldron, an edge of light round it; on a blazer, its padded shoulder)
          if (!(SC && UNI)) led(T(s * (shX + 0.1), shY + 0.02, 0, 0.012, 0.02, 0.3, 0, 0, -s * 0.3)); }
        var piv = M4.trs(s * shX, shY, 0, 0, 1, 1, 1, rx, rz);
        if (UNI && SC) add('scSleeveU', mul(piv, T(0, 0, 0, 1, (upper + 0.12) / 0.4, 1)), BZ, 0, WOOL);   // (v479: the blazer's sleeve, its folds gathering at the elbow)
        else if (UNI) add(capName((upper + 0.12) / 0.2), mul(piv, T(0, -upper / 2 + 0.02, 0, 0.2, upper + 0.12, 0.2)), BZ, 0, 0);   // (v199: a sleeve, fitted)
        else add('cyl', mul(piv, T(0, -upper / 2, 0, 0.11, upper, 0.11)), METAL, 0, 9);
        if ((detail || SC) && !UNI) { if (SC) add('scBicep', mul(piv, T(s * 0.02, 0, 0, 1, upper / 0.28, 1)), c2, 0, 0); else add(capName(upper * 0.7 / 0.17), mul(piv, T(s * 0.02, -upper * 0.48, 0, 0.17, upper * 0.7, 0.17)), c2, 0, 0); }
        if (PE) add(capName(upper * 0.62 / 0.23), mul(piv, T(0, -upper * 0.22, 0, 0.23, upper * 0.62, 0.23)), BZ, 0, COT);   // (v249: the games shirt's short sleeve)
        var elbow = mul(piv, M4.trs(0, -upper, 0, 0, 1, 1, 1, eb, ez));
        if (AR) (pose.hands = pose.hands || [])[s < 0 ? 0 : 1] = mul(elbow, M4.trs(0, -lower - 0.07, 0));   // (where each hand is: for a bar, a handle, a tray)
        add('sph', mul(elbow, T(0, 0, 0, UNI ? 0.21 : 0.16, UNI ? 0.21 : 0.16, UNI ? 0.21 : 0.16)), UNI ? BZ : JOINT, 0, UNI ? WOOL : 9);
        if (detail && !UNI) add('torus', mul(elbow, T(0, 0, 0, 0.2, 0.2, 0.2, 0, 0, Math.PI / 2)), DARK, 0, 9);
        if (SC) add(UNI ? 'scSleeveL' : 'scForearm', mul(elbow, T(0, 0, 0, 1, lower / 0.28, 1)), BZ, 0, UNI ? WOOL : 0);   // (v479: the sleeve to its cuff; or the gauntlet, a plate along its back)
        else add('tcyl', mul(elbow, T(0, -lower / 2, 0, 0.22, lower, 0.22)), BZ, 0, 0);   // (the gauntlet, broadest at the wrist)
        if (UNI && detail) { add('torus', mul(elbow, T(0, -lower * 0.8, 0, SC ? 0.228 : 0.235, SC ? 0.2 : 0.235, SC ? 0.235 : 0.235)), hex('#c8202f'), 0, COT); add('cyl', mul(elbow, T(0, -lower + 0.005, 0, 0.2, 0.05, 0.2)), SHT, 0, COT); }   // (the red piping at the cuff, the shirt cuff)
        if (detail && !UNI) { add('torus', mul(elbow, T(0, -lower * 0.86, 0, 0.24, 0.24, 0.24)), DK, 0, 0); led(mul(elbow, T(0, -lower * 0.45, 0.106, 0.05, lower * 0.4, 0.012))); }
        if (claw) [-1, 1].forEach(function (k) { add('rboxP', mul(elbow, T(k * 0.07, -lower - 0.09, 0.02, 0.06, 0.2, 0.12, 0, 0, k * 0.25)), c3, 0, 0); });
        else if (detail) { add('cyl', mul(elbow, T(0, -lower - 0.02, 0, 0.12, 0.05, 0.12)), JOINT, 0, 9); hand(mul(elbow, M4.trs(0, -lower - 0.05, 0, 0, 1, 1, 1, 0, wk * s * 0.32 * Math.sin(wph - 0.9))), s, hold, wk); }
        else add('sph', mul(elbow, T(0, -lower - 0.06, 0, 0.2, 0.2, 0.2)), c1, 0, 0);
        if (hold) pose.handM = mul(elbow, M4.trs(0, -lower - 0.06, 0));
      });
    }
    // legs: a ball hip; a chrome thigh in a rounded shell; a knee cap; a shin guard broadening to the ankle; a rounded boot with a sole
    function legsBot(hx, hy, upper, lower, foot) {
      [-1, 1].forEach(function (s) {
        // (v375) a real stride: each leg on its own phase - the knee bending deep just after the toe leaves the ground and swinging
        //  through, near straight as the heel comes down; the foot kept level under the body, rolling up onto its toe to push off and
        //  lifting its toe as the heel strikes
        var LG = LEGS ? LEGS[s < 0 ? 0 : 1] : null, ps = step + (s < 0 ? Math.PI : 0), swing = LG ? LG[0] : -Math.sin(ps) * 0.56 * walk + air * 0.5;
        var kn = LG ? LG[1] : walk * (0.1 + 1.0 * Math.pow(Math.max(0, Math.cos(ps + 0.55)), 2)) + air * 0.4;
        var bmp = function (c, w) { var d = Math.atan2(Math.sin(ps - c), Math.cos(ps - c)) / w; return Math.exp(-d * d); };
        var ank = LG ? 0 : -(swing + kn) * 0.9 + walk * (0.55 * bmp(-1.45, 0.45) - 0.28 * bmp(1.6, 0.4));
        var piv = M4.trs(s * hx, hy, 0, 0, 1, 1, 1, swing, 0);
        add('sph', mul(piv, T(0, 0, 0, 0.22, 0.22, 0.22)), TRS || JOINT, 0, TRS ? WOOL : 9);
        if (TRS && SC) add('scTrouserU', mul(piv, T(0, 0, 0, 1, (upper + 0.1) / 0.39, 1)), TRS, 0, WOOL);   // (v479: the trouser leg, its crease pressed in)
        else if (TRS) add(capName((upper + 0.1) / 0.235), mul(piv, T(0, -upper / 2, 0, 0.235, upper + 0.1, 0.235)), TRS, 0, 0);   // (v199: a trouser leg, fitted)
        else add('cyl', mul(piv, T(0, -upper / 2, 0, 0.13, upper, 0.13)), METAL, 0, 9);
        if ((detail || SC) && !TRS) { if (SC) add('scThighShell', mul(piv, T(0, 0, 0, 1, upper / 0.29, 1)), c2, 0, 0); else add(capName(upper * 0.78 / 0.2), mul(piv, T(0, -upper * 0.46, 0.01, 0.2, upper * 0.78, 0.2)), c2, 0, 0); }
        if (PE) add(capName((upper * 0.62 + 0.1) / 0.27), mul(piv, T(0, -upper * 0.22, 0, 0.27, upper * 0.62 + 0.1, 0.27)), PEN, 0, COT);   // (v249: the shorts)
        var knee = mul(piv, M4.trs(0, -upper, 0, 0, 1, 1, 1, kn, 0)), ft = mul(knee, M4.trs(0, -lower, 0, 0, 1, 1, 1, ank, 0));
        add('sph', mul(knee, T(0, 0, 0, TRS ? 0.225 : 0.18, TRS ? 0.225 : 0.18, TRS ? 0.225 : 0.18)), TRS || JOINT, 0, TRS ? WOOL : 9);
        if (detail && !(SC && TRS)) add('sph', mul(knee, T(0, 0.01, 0.08, 0.17, 0.15, 0.09)), TRS || c1, 0, 0);   // (kneecap)
        if (SC) add(TRS ? 'scTrouserL' : 'scShin', mul(knee, T(0, 0, 0, 1, lower / 0.29, 1)), TRS || c1, 0, TRS ? WOOL : 0);   // (v479: the trouser leg to its break on the shoe; or the shin guard, its keel and calf)
        else add('tcyl', mul(knee, T(0, -lower / 2, 0, TRS ? 0.23 : 0.21, lower, TRS ? 0.23 : 0.21)), TRS || c1, 0, 0);
        if (detail && !TRS) led(mul(knee, T(s * 0.0, -lower * 0.5, SC ? 0.122 : 0.103, SC ? 0.03 : 0.04, lower * 0.45, 0.012)));
        if (fine && !TRS && !SC) add('cyl', mul(knee, T(0, -lower * 0.5, -0.095, 0.04, lower * 0.75, 0.04)), BOLT, 0, 9);
        if (detail) add('cyl', mul(knee, T(0, -lower + 0.01, 0, 0.14, 0.05, 0.14)), JOINT, 0, 9);   // (ankle)
        if (PE && look.long) add('tcyl', mul(knee, T(0, -lower * 0.45, 0, SC ? 0.265 : 0.235, lower * 0.8, SC ? 0.265 : 0.235)), PEN, 0, COT);   // (v250: leggings / track bottoms)
        else if (PE) add('cyl', mul(knee, T(0, -lower * 0.78, 0, SC ? 0.258 : 0.235, lower * 0.32, SC ? 0.258 : 0.235)), SOCK, 0, COT);   // (v249: games socks)
        if (SC) { add('scBoot', mul(ft, T(0, -0.04, 0.07, foot[0], foot[1], foot[2])), SHO, 0, UNI || PE ? LEA : 0);   // (v479: a shoe - its toe box, heel, welt and laces)
          if (detail) add('scSole', mul(ft, T(0, -0.04 - foot[1] / 2 + 0.006, 0.07, foot[0] + 0.012, 0.04, foot[2] + 0.012)), RUBBER, 0, RUB); }
        else { add('rboxP', mul(ft, T(0, -0.04, 0.07, foot[0], foot[1], foot[2])), SHO, 0, 0);
        if (detail) { add('rboxP', mul(ft, T(0, -0.04 - foot[1] / 2, 0.07, foot[0] + 0.01, 0.045, foot[2] + 0.01)), RUBBER, 0, 0);
          add('sph', mul(ft, T(0, -0.02, 0.07 + foot[2] * 0.34, foot[0] * 0.92, foot[1] * 0.9, foot[2] * 0.36)), DK, 0, 0); } }   // (toe cap)
      });
    }
    var bodyType = { bean: 'bot', pill: 'mech', blob: 'drone' }[b] || b;
    if (bodyType === 'rover') {
      // a low chassis on four big tyres on swing arms; a rounded torso on a telescopic column; a wide head with a curved visor
      var spin = (pose.dist || t * walk * 8);
      add('rboxS', T(0, 0.46 + y0 * 0.3, 0, 0.92, 0.26, 1.2), DARK, 0, 9);
      add('rboxP', T(0, 0.6 + y0 * 0.3, 0, 0.8, 0.12, 1.0), c2, 0, 0);
      if (detail) [-1, 1].forEach(function (e) { led(T(0, 0.5 + y0 * 0.3, e * 0.605, 0.6, 0.03, 0.012)); });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (w) {
        var wm = T(w[0] * 0.58, 0.32, w[1] * 0.42, 1, 1, 1, 0, spin * w[0], 0);
        add('cyl', mul(wm, T(0, 0, 0, 0.56, 0.22, 0.56, 0, 0, Math.PI / 2)), RUBBER, 0, 0);
        add('torus', mul(wm, T(w[0] * 0.0, 0, 0, 0.58, 0.58, 0.58, 0, 0, Math.PI / 2)), hex('#15181c'), 0, 0);
        add('cyl', mul(wm, T(w[0] * 0.1, 0, 0, 0.3, 0.04, 0.3, 0, 0, Math.PI / 2)), c3, 0, 9);
        if (detail) for (var sp = 0; sp < 5; sp++) add('box', mul(wm, T(w[0] * 0.112, 0, 0, 0.012, 0.26, 0.04, 0, sp * 1.2566, 0)), JOINT, 0, 9);
        if (detail) add('rboxS', T(w[0] * 0.4, 0.4, w[1] * 0.42, 0.18, 0.06, 0.08), METAL, 0, 9);   // (the swing arm)
      });
      add('rboxP', T(0, 1.0 + y0, 0, 0.8 * breathe, 0.62 * sy, 0.6), BZ, 0, 0);
      if (detail) { add('rboxP', T(0, 1.02 + y0, 0.2, 0.62, 0.42, 0.24), SHT, 0, 0); seams(0, 1.0 + y0, 0, 0.8, 0.62, 0.6, true); }
      add('cyl', T(0, 1.38 + y0, 0, 0.2, 0.22, 0.2), METAL, 0, 9); if (detail) add('cyl', T(0, 1.3 + y0, 0, 0.26, 0.08, 0.26), JOINT, 0, 9);
      add('rboxP', T(0, 1.72 + y0, 0, 0.86, 0.5, 0.6), c1, 0, 0);
      if (detail) { add('rboxP', T(0, 1.95 + y0, -0.02, 0.7, 0.08, 0.5), shade(c1, 0.82), 0, 0); [-1, 1].forEach(function (e) { add('cyl', T(e * 0.45, 1.72 + y0, 0, 0.18, 0.06, 0.18, 0, 0, Math.PI / 2), c3, 0, 9); led(T(e * 0.482, 1.72 + y0, 0, 0.012, 0.08, 0.08)); }); }
      visor(0, 1.71 + y0, 0.12, 0.74, 0.38, 0.4);
      armsBot(0.5, 1.18 + y0, 0.28, 0.26, true);
      head = 2.0 + y0; midY = 1.0 + y0; by = 1.0 + y0; bz = -0.33; bodyR = 0.42;
    } else if (bodyType === 'drone') {
      // a glossy orb hovering under four ducted fans, a band of light round its middle, a curved visor, two little grabber arms
      hover = 0.55 + Math.sin(t * 2.4) * 0.12; var hy = 1.15 + hover;
      add('sph', T(0, hy, 0, 1.08 * breathe, 1.0 * sy, 1.06 * breathe), BZ, 0, 0);
      add('sph', T(0, hy + 0.36, 0, 0.62, 0.3, 0.62), shade(c1, 0.82), 0, 0);   // (the top hatch)
      add('torus', T(0, hy - 0.04, 0, 1.16, 1.0, 1.16), c2, 0, 0);
      if (detail) { add('torus', T(0, hy - 0.04, 0, 1.13, 0.4, 1.13), LED, 0.9); seams(0, hy - 0.35, 0, 0.7, 0.3, 0.9, true); }
      visor(0, hy + 0.06, 0.2, 0.78, 0.46, 0.62);
      [0, 1, 2, 3].forEach(function (k) {
        var a = k * Math.PI / 2 + Math.PI / 4, ax = Math.sin(a), az = Math.cos(a);
        add('rboxS', T(ax * 0.5, hy + 0.36, az * 0.5, 0.08, 0.06, 0.46, a), METAL, 0, 9);
        add('torus', T(ax * 0.78, hy + 0.42, az * 0.78, 0.46, 0.5, 0.46), DARK, 0, 9);   // (the duct)
        add('cyl', T(ax * 0.78, hy + 0.42, az * 0.78, 0.08, 0.1, 0.08), JOINT, 0, 9);
        add('rbox', T(ax * 0.78, hy + 0.44, az * 0.78, 0.38, 0.015, 0.06, t * 30 + k), hex('#dfe6e9', 0.2), 0, 9);
        if (detail) add('sph', T(ax * 0.98, hy + 0.42, az * 0.98, 0.04, 0.04, 0.04), k < 2 ? [1, 0.2, 0.25, 1] : [0.3, 1, 0.5, 1], 1);   // (navigation lights)
      });
      add('cyl', T(0, hy - 0.6, 0, 0.36, 0.2, 0.36, 0, Math.PI), DARK, 0, 9);
      add('sph', T(0, hy - 0.7, 0, 0.24, 0.1, 0.24), [iris[0], iris[1], iris[2], 1], 1);
      [-1, 1].forEach(function (s) {
        var piv = M4.trs(s * 0.48, hy - 0.22, 0.14, 0, 1, 1, 1, mix(-0.3 + Math.sin(t * 3 + s) * 0.15, -2.4 + 0.2 * Math.sin(wph), s > 0 ? wvE : 0), s * -0.4);
        add('sph', mul(piv, T(0, 0, 0, 0.13, 0.13, 0.13)), JOINT, 0, 9);
        add('cap3', mul(piv, T(0, -0.18, 0, 0.08, 0.32, 0.08)), METAL, 0, 9);
        [-1, 1].forEach(function (k) { add('rboxP', mul(piv, T(k * 0.05, -0.42, 0, 0.05, 0.16, 0.08, 0, 0, k * 0.3)), c3, 0, 0); });
      });
      head = hy + 0.6; midY = hy; by = hy; bz = -0.5; bodyR = 0.55;
    } else if (bodyType === 'tank') {
      // two tracked units (road wheels, sprockets, treads that run as it drives) under a sloped hull and a domed turret head
      var tr = (t * walk * 3) % 0.2;
      [-1, 1].forEach(function (s) {
        add('rboxP', T(s * 0.58, 0.32, 0, 0.34, 0.56, 1.3), RUBBER, 0, 0);
        if (detail) for (var q = 0; q < 6; q++) add('box', T(s * 0.58, 0.6, -0.5 + q * 0.2 + tr, 0.35, 0.03, 0.07), hex('#0f1215'), 0, 9);   // (treads running over the top)
        [-0.46, -0.15, 0.15, 0.46].forEach(function (z) { add('cyl', T(s * 0.77, 0.3, z, 0.26, 0.04, 0.26, 0, 0, Math.PI / 2), c3, 0, 9); if (detail) add('cyl', T(s * 0.79, 0.3, z, 0.08, 0.02, 0.08, 0, 0, Math.PI / 2), JOINT, 0, 9); });
        add('rboxS', T(s * 0.58, 0.62, 0, 0.4, 0.06, 1.16), c2, 0, 0);   // (the track guard)
      });
      add('rboxS', T(0, 0.86 + y0, 0, 1.0 * breathe, 0.5 * sy, 1.04), DK, 0, 0);
      add('rboxP', T(0, 1.06 + y0, 0.02, 1.1 * breathe, 0.62 * sy, 0.9, 0, -0.12), BZ, 0, 0);   // (the hull, sloped back)
      if (detail) { led(T(0, 1.2 + y0, 0.47, 0.7, 0.02, 0.012)); seams(0, 1.0 + y0, 0, 1.1, 0.6, 0.9, true); }
      add('sph', T(0, 1.56 + y0, 0, 0.86, 0.66, 0.8), c2, 0, 0);
      add('torus', T(0, 1.4 + y0, 0, 0.88, 0.5, 0.82), JOINT, 0, 9);
      visor(0, 1.6 + y0, 0.14, 0.62, 0.3, 0.56);
      armsBot(0.72, 1.18 + y0, 0.3, 0.32, true);
      head = 1.88 + y0; midY = 1.0 + y0; by = 1.05 + y0; bz = -0.48; bodyR = 0.6;
    } else if (bodyType === 'mech') {
      // tall and slender: long jointed legs, a narrow ringed waist, a broad chest under a white plate, a small round head with a
      //  visor band
      legsBot(0.21, 1.0 + y0, 0.46, 0.46, [0.27, 0.12, 0.44]);
      add('rboxP', T(0, 1.02 + y0, 0, 0.56, 0.18, 0.4), JOINT, 0, 9);
      add('cyl', T(0, 1.2 + y0, 0, 0.2, 0.28, 0.2), METAL, 0, 9);
      if (detail) [1.15, 1.22, 1.29].forEach(function (yy) { add('torus', T(0, yy + y0, 0, 0.28, 0.24, 0.26), RUBBER, 0, RUB); });
      if (SC) { var MT = T(0, 1.58 + y0, 0, 0.87 * breathe * (UNI ? 0.92 : 1), 0.853 * sy, 0.844 * breathe * (UNI ? 0.92 : 1));   // (v479: the sculpted torso, and its chest plate)
        add(UNI || !detail ? 'scTorsoL' : 'scTorso', MT, BZ, 0, 0); if (!UNI) add('scChestPlate', MT, c2, 0, 0); }
      else { add('sph', T(0, 1.58 + y0, 0, 0.8 * breathe, 0.58 * sy, 0.54 * breathe), BZ, 0, 0);
        if (!UNI) add('sph', T(0, 1.62 + y0, 0.1, 0.56, 0.38, 0.38), c2, 0, 0); }
      if (detail && !UNI) { led(T(0, 1.5 + y0, SC ? 0.262 : 0.285, 0.3, 0.018, 0.012)); if (!SC) seams(0, 1.58 + y0, 0, 0.8, 0.5, 0.54, true); }
      add('cyl', T(0, 1.9 + y0, 0, 0.13, 0.14, 0.13), METAL, 0, 9);
      FM = neck(1.9 + y0, Math.sin(t * 1.1) * 0.15 * (1 - wvE) + lookR, (gk === 1 ? gest * 0.12 : 0) + 0.08 * wvE, -0.16 * wvE);
      add(SC ? (detail ? 'scHelmM' : 'scHelmML') : 'sph', mul(FM, T(0, 2.16 + y0, 0, 0.56, 0.5, 0.54)), c1, 0, 0);
      visor(0, 2.15 + y0, 0.08, 0.5, 0.26, 0.46);
      [-1, 1].forEach(function (s) { add('cyl', mul(FM, T(s * 0.28, 2.16 + y0, 0, 0.13, 0.08, 0.13, 0, 0, Math.PI / 2)), c3, 0, 9);
        add('cyl', mul(FM, T(s * 0.3, 2.36 + y0, -0.04, 0.025, 0.36, 0.025, 0, 0, -s * 0.2)), METAL, 0, 9); add('sph', mul(FM, T(s * 0.335, 2.55 + y0, -0.04, 0.07, 0.07, 0.07)), c3, 1); });
      armsBot(0.45, 1.72 + y0, 0.34, 0.32, false);
      head = 2.42 + y0; midY = 1.58 + y0; by = 1.58 + y0; bz = -0.3; bodyR = 0.36;
    } else if (bodyType === 'cube') {
      // a bevelled cube on short legs: a big flat screen set in its face, side panels, a carry handle, lights at the corners
      legsBot(0.26, 0.5 + y0, 0.2, 0.2, [0.3, 0.14, 0.4]);
      add('rboxS', T(0, 1.08 + y0, 0, 1.1 * breathe, 1.06 * sy, 1.0 * breathe), BZ, 0, 0);
      if (detail) { [-1, 1].forEach(function (e) { add('rboxS', T(e * 0.555, 1.06 + y0, 0, 0.03, 0.84, 0.8), c2, 0, 0); led(T(e * 0.556, 1.06 + y0, 0.43, 0.012, 0.8, 0.02)); });
        add('rboxS', T(0, 1.63 + y0, 0, 0.5, 0.06, 0.12), JOINT, 0, 9); [-1, 1].forEach(function (e) { add('cyl', T(e * 0.25, 1.6 + y0, 0, 0.06, 0.08, 0.06), METAL, 0, 9); });
        seams(0, 0.82 + y0, 0, 1.1, 0.3, 1.0, true); }
      screen(0, 1.18 + y0, 0.5, 0.84, 0.56); bezel(0, 1.18 + y0, 0.5, 0.84, 0.56);
      armsBot(0.64, 1.06 + y0, 0.22, 0.22, false);
      head = 1.62 + y0; midY = 0.82 + y0; by = 1.05 + y0; bz = -0.55; bodyR = 0.56; eyeGap = 0.2;
    } else {   // 'bot' - the classic humanoid
      // a rounded egg of a body with a white chest plate and a core light; a ringed rubber waist over a hip block; a round helmet with
      //  a wrap-round visor, ear pods and an aerial
      legsBot(0.21, 0.68 + y0, 0.29, 0.29, [0.28, 0.13, 0.42]);
      add('rboxP', T(0, 0.7 + y0, 0, 0.52, 0.2, 0.38), PE ? PEN : JOINT, 0, PE ? 0 : 9);
      if (detail && !UNI && !PE) { add('rboxP', T(0, 0.76 + y0, 0.01, 0.6, 0.1, 0.42), c2, 0, 0); [0.84, 0.9].forEach(function (yy) { add('torus', T(0, yy + y0, 0, 0.5, 0.5, 0.4), RUBBER, 0, RUB); }); }
      var SL = look.slim ? 0.66 : 1, SZ = look.slim ? 0.88 : 1;   // (v231: a slim build - Mr Butler: a narrow chest, the arms in closer)
      if (SC) { var TT = T(0, 1.1 + y0, -0.01, breathe * SL * (UNI ? 0.92 : 1), sy, breathe * SZ * (UNI ? 0.92 : 1));   // (v479: the sculpted torso - chest plates, sternum, abdomen, spine - and its plate)
        add(UNI || !detail ? 'scTorsoL' : 'scTorso', TT, BZ, 0, PE ? COT : 0); if (!UNI && !PE) add('scChestPlate', TT, c2, 0, 0); }
      else { add('sph', T(0, 1.1 + y0, -0.01, 0.92 * breathe * SL, 0.68 * sy, 0.64 * breathe * SZ), BZ, 0, 0);
        if (!UNI && !PE) add('sph', T(0, 1.14 + y0, 0.12, 0.7 * SL, 0.46, 0.4), c2, 0, 0); }
      var tzF = function (x, yy) { return SC ? -0.01 + BC.Sculpt.tz(x, yy) * breathe * SZ : 0.27 * SZ; };   // (where the torso's front is, for the lights on it)
      if (PE) { add('torus', T(0, 1.4 + y0, 0.0, 0.46, 0.3, 0.4), PEN, 0, 0); if (detail) { add('rbox', T(0.2, 1.2 + y0, 0.29, 0.1, 0.12, 0.02, 0.5), hex('#1b2142'), 0, 0); add('box', T(0.2, 1.21 + y0, 0.3, 0.05, 0.05, 0.01, 0.5), hex('#e2b13c'), 0.2); } }   // (v249: the shirt's navy collar, the crest)
      if (detail) { if ((look.pattern || 'belly') !== 'belly' && !UNI && !PE) { add('torus', T(0, 1.16 + y0, 0.315, 0.2, 0.2, 0.2, 0, Math.PI / 2), DK, 0, 9); add('sph', T(0, 1.16 + y0, 0.31, 0.13, 0.13, 0.05), LED, 1);   // (the core light)
          led(T(-0.24 * SL, 1.0 + y0, SC ? tzF(0.24, -0.1) + 0.004 : 0.27 * (look.slim ? 0.9 : 1), 0.14 * SL, 0.014, 0.012, 0.5)); led(T(0.24 * SL, 1.0 + y0, SC ? tzF(0.24, -0.1) + 0.004 : 0.27 * (look.slim ? 0.9 : 1), 0.14 * SL, 0.014, 0.012, -0.5)); }
        if (SC && UNI) add('torus', T(0, 1.435 + y0, 0.004, 0.4, 0.62, 0.37), SHT, 0, COT); else add('torus', T(0, 1.42 + y0, 0, 0.44, 0.44, 0.44), JOINT, 0, 9); if (!UNI && !PE && !SC) seams(0, 1.1 + y0, 0, 0.9, 0.6, 0.62, false);
        if (look.back === 'none' || !look.back) { add('rboxP', T(0, 1.08 + y0, -0.34, 0.46, 0.46, 0.16), DARK, 0, 9); add('box', T(0, 1.22 + y0, -0.42, 0.26, 0.022, 0.01), LED, 1); } }
      add('cyl', T(0, 1.48 + y0, 0, 0.2, 0.16, 0.2), METAL, 0, 9);
      if (fine) [-1, 1].forEach(function (k) { add('cyl', T(k * 0.07, 1.48 + y0, -0.06, 0.035, 0.2, 0.035, 0, 0, k * 0.15), DARK, 0, 9); });   // (cables up the neck)
      FM = neck(1.48 + y0, Math.sin(t * 1.1) * 0.12 * (1 - wvE) + lookR, (gk === 1 ? gest * 0.12 : 0) + 0.08 * wvE, -0.16 * wvE);
      add(SC ? (detail ? 'scHelm' : 'scHelmL') : 'sph', mul(FM, T(0, 1.8 + y0, 0, 0.84, 0.7, 0.78)), c1, 0, 0);   // (v479: a helmet - its brow, crest, seams, ear flats and vents)
      if (detail && !SC) add('sph', mul(FM, T(0, 1.9 + y0, -0.04, 0.66, 0.44, 0.62)), shade(c1, 0.86), 0, 0);   // (the crown)
      visor(0, 1.78 + y0, 0.1, 0.74, 0.5, 0.62);
      [-1, 1].forEach(function (s) { add('cyl', mul(FM, T(s * 0.42, 1.8 + y0, -0.02, 0.22, 0.08, 0.22, 0, 0, Math.PI / 2)), c3, 0, 9);
        if (detail) { add('torus', mul(FM, T(s * 0.46, 1.8 + y0, -0.02, 0.2, 0.2, 0.2, 0, 0, Math.PI / 2)), DARK, 0, 9); add('sph', mul(FM, T(s * 0.465, 1.8 + y0, -0.02, 0.06, 0.06, 0.06)), LED, 1); } });
      if (fine && (look.hat === 'none' || !look.hat)) { add('cyl', mul(FM, T(0.22, 2.2 + y0, -0.1, 0.022, 0.24, 0.022)), METAL, 0, 9); add('sph', mul(FM, T(0.22, 2.33 + y0, -0.1, 0.045, 0.045, 0.045)), LED, 1); }
      armsBot(look.slim ? 0.4 : 0.56, 1.28 + y0, 0.28, 0.28, false);
      head = 2.1 + y0; midY = 1.08 + y0; by = 1.06 + y0; bz = -0.34; bodyR = 0.48;
    }

    // (v199) the ERGS blazer cut to fit a robot's torso - an ellipsoid at (0, cy, cz) with half-axes ax, ay, az - its hem at hem0..hem1
    function blazerFit(cy, cz, ax, ay, az, hem0, hem1, hemR) {
      var RED = hex('#c8202f'), GOLD = hex('#e2b13c'), NAVY2 = shade(BZ, 0.8);
      function surf(x, y) { var u = x / ax, v = (y - cy) / ay; return cz + az * Math.sqrt(Math.max(0.02, 1 - u * u - v * v)); }
      add('sph', T(0, cy + ay * 0.3, cz + az * 0.3, ax * 0.78, ay * 1.3, az * 1.36), SHT, 0, 0);   // the shirt, showing in the V
      add('sph', T(0, cy + ay * 0.24, cz + az * 0.34, ax * 0.15, ay * 1.22, az * 1.4), BZ, 0, 0);   // the tie, lying on it
      if (detail) { add('sph', T(0, cy + ay * 0.84, surf(0, cy + ay * 0.84) - 0.005, ax * 0.2, ay * 0.16, 0.06), BZ, 0, 0);   // (its knot)
        for (var ts = 0; ts < 3; ts++) { var tyy = cy + ay * (0.55 - ts * 0.27); add('box', T(0, tyy, surf(0, tyy) + 0.012, ax * 0.15, 0.016, 0.008, 0, 0, 0.6), RED, 0.1); } }
      [-1, 1].forEach(function (sd) {   // the lapels: navy, closing over the shirt's edges to a V at the button; a red line of piping down the edge
        add('sph', T(sd * ax * 0.4, cy + ay * 0.12, cz + az * 0.3, ax * 0.52, ay * 1.5, az * 1.36, 0, 0, -sd * 0.42), BZ, 0, 0);
        if (detail) for (var pk = 0; pk < 6; pk++) { var f = pk / 5, py = cy + ay * (0.82 - f * 1.05), pxx = sd * ax * (0.34 - f * 0.3); add('box', T(pxx, py, surf(pxx, py) + 0.008, 0.016, ay * 0.24, 0.01, 0, 0, -sd * 0.42), RED, 0.12); } });
      if (detail) { var cxr = ax * 0.52, cyr = cy + ay * 0.12; add('rbox', T(cxr, cyr, surf(cxr, cyr) + 0.004, ax * 0.22, ay * 0.3, 0.02, Math.atan2(cxr, ax) * 0.9), hex('#7a1428'), 0, 0);   // (the crest on the breast pocket)
        add('box', T(cxr, cyr + 0.01, surf(cxr, cyr) + 0.014, ax * 0.1, ay * 0.13, 0.006, Math.atan2(cxr, ax) * 0.9), GOLD, 0.2);
        [-0.36, -0.62].forEach(function (bv) { var by2 = cy + ay * bv; add('sph', T(-ax * 0.06, by2, surf(-ax * 0.06, by2) + 0.002, 0.045, 0.045, 0.025), GOLD, 0.15, 9); }); }   // (buttons)
      add('tcyl', T(0, (hem0 + hem1) / 2, -0.01, hemR * 2, hem0 - hem1, az * 2.05), BZ, 0, 0);   // the jacket's skirt, flaring over the hips
      if (detail) { add('torus', T(0, hem1 + 0.01, -0.01, hemR * 2.0, 0.04, az * 2.05), RED, 0.1); [-1, 1].forEach(function (sd) {   // (red piping at the hem; pocket flaps)
        add('rbox', T(sd * hemR * 0.55, hem0 - (hem0 - hem1) * 0.25, az * 0.9 + 0.01, hemR * 0.5, 0.05, 0.03, sd * -0.35), NAVY2, 0, 0); }); }
      if (look.skirt) { add('tcyl', T(0, hem1 - 0.1, -0.01, hemR * 2.1, 0.3, az * 2.15), hex('#1d2244'), 0, 0);   // (the skirt, below the jacket)
        if (detail) for (var pl = 0; pl < 10; pl++) { var pa = pl / 10 * 6.283; add('box', T(Math.sin(pa) * hemR * 1.0, hem1 - 0.12, Math.cos(pa) * az * 1.02 - 0.01, 0.01, 0.26, 0.01, pa, 0.15), hex('#151829'), 0, 0); } }
    }
    // (v479) the blazer cut as one garment (js/sculpt.js), in the torso's frame JM: the shirt and tie in its V, the lapels piped in red,
    //  the crest on the breast pocket, the buttons, the pocket flaps, the piping round its hem - and the skirt below it
    function jacket(JM, hem1, hemR, az) {
      var RED = hex('#c8202f'), GOLD = hex('#e2b13c'), NAVY2 = shade(BZ, 0.8), S = BC.Sculpt;
      function J(x, yy, dz, sx, sy2, sz, rz) { var e = 0.012, ry = -Math.atan2(S.jz(x + e, yy) - S.jz(x - e, yy), 2 * e); return mul(JM, M4.trs(x, yy, S.jz(x, yy) + (dz || 0), ry, sx, sy2, sz, 0, rz || 0)); }
      add(detail ? 'scJacket' : 'scJacketL', JM, BZ, 0, WOOL);
      add('scShirtV', JM, SHT, 0, COT);
      if (look.tie !== 'grand') { add('scTie', JM, BZ, 0, COT);
        if (detail) [0.2, 0.1, 0.0, -0.08].forEach(function (yy) { var w = 0.028 + 0.022 * (0.275 - yy) / 0.375; add('box', mul(JM, M4.trs(0, yy, S.jz(0, yy) + 0.004, 0, w * 1.9, 0.014, 0.004, 0, 0.55)), RED, 0.1, COT); }); }
      add('scLapelL', JM, BZ, 0, WOOL); add('scLapelR', JM, BZ, 0, WOOL);
      if (detail) { add('scPipeL', JM, RED, 0.08, COT); add('scPipeR', JM, RED, 0.08, COT); add('scHemPipe', JM, RED, 0.08, COT);
        add('rbox', J(0.24, 0.04, 0.004, 0.1, 0.11, 0.016), hex('#7a1428'), 0, COT); add('box', J(0.24, 0.045, 0.013, 0.046, 0.05, 0.004), GOLD, 0.2, 9);   // (the crest on the breast pocket)
        [S.BTN - 0.012, -0.25].forEach(function (yy) { add('sph', J(0.012, yy, 0.006, 0.042, 0.042, 0.022), GOLD, 0.15, 9); });   // (the buttons)
        [-1, 1].forEach(function (sd) { add('rbox', J(sd * 0.25, -0.24, 0.004, 0.2, 0.045, 0.024), NAVY2, 0, WOOL); }); }   // (the pocket flaps)
      if (look.skirt) add('scSkirt', T(0, hem1 - 0.1, -0.01, hemR * 2.1, 0.3, az * 2.15), hex('#1d2244'), 0, WOOL);   // (the pleated skirt, below the jacket)
    }
    if (UNI && bodyType === 'bot') { if (SC) jacket(T(0, 1.1 + y0, -0.01, breathe * SL, sy, breathe * SZ), 0.62 + y0, 0.45, 0.32); else blazerFit(1.1 + y0, -0.01, 0.46, 0.34, 0.32, 0.98 + y0, 0.62 + y0, 0.45); }
    if (UNI && bodyType === 'mech') { if (SC) jacket(T(0, 1.519 + y0, 0, 0.9 * breathe, sy, 0.9 * breathe), 1.04 + y0, 0.36, 0.27); else blazerFit(1.58 + y0, 0, 0.4, 0.29, 0.27, 1.42 + y0, 1.0 + y0, 0.36); }
    // ---------- patterns (chest designs) ----------
    var pat = look.pattern || 'belly', front = bodyType === 'drone' ? 0.5 : bodyType === 'mech' ? 0.3 : bodyType === 'cube' ? 0.52 : bodyType === 'tank' ? 0.48 : bodyType === 'rover' ? 0.32 : SC ? 0.32 : 0.33;
    var chestY = bodyType === 'cube' ? midY : midY + (bodyType === 'drone' ? -0.3 : -0.02);
    if (pat === 'belly' && detail) {   // chest screen with a live equaliser
      add('rbox', M4.trs(0, chestY, front, 0, 0.46, 0.3, 0.04), GLASS, 0, 10);
      for (var e = 0; e < 4; e++) add('rbox', M4.trs(-0.15 + e * 0.1, chestY - 0.08 + (0.04 + Math.abs(Math.sin(t * (2.3 + e) + e)) * 0.1) / 2, front + 0.025, 0, 0.06, 0.04 + Math.abs(Math.sin(t * (2.3 + e) + e)) * 0.1, 0.02), c2, 1);
    } else if (pat === 'stripes') {
      [-1, 0, 1].forEach(function (k) { add('rbox', M4.trs(k * 0.14, chestY, front + 0.01, 0, 0.07, 0.36, 0.03, 0, 0.5), c2, 0, 0); });
    } else if (pat === 'hoops') {   // rugby jersey hoops, front and back, and a squad number
      [0.15, -0.03, -0.21].forEach(function (yy) { [-1, 1].forEach(function (e) { add('rbox', M4.trs(0, chestY + yy, e * (front + 0.012), 0, 0.6, 0.08, 0.03), c2, 0, 0); }); });
      if (detail) add('rbox', M4.trs(0, chestY + 0.06, -(front + 0.03), 0, 0.2, 0.2, 0.02), c2, 0, 0);
    } else if (pat === 'spots' && detail) {
      [[-0.18, 0.12], [0.18, 0.12], [-0.18, -0.12], [0.18, -0.12], [0, 0]].forEach(function (r) { add('sph', M4.trs(r[0], chestY + r[1], front + 0.005, 0, 0.08, 0.08, 0.05), c2, 0, 9); });
    } else if (pat === 'overalls') {
      add('rbox', M4.trs(0, chestY - 0.05, front - 0.01, 0, 0.5, 0.42, 0.06), c2, 0, 0);
      add('sph', M4.trs(0, chestY + 0.02, front + 0.03, 0, 0.12, 0.12, 0.06), c3, 0.6);
    } else if (UNI && bodyType !== 'bot' && bodyType !== 'mech') {
      var RED = hex('#c8202f'), GOLD = hex('#e2b13c'), uy = chestY + (bodyType === 'cube' ? -0.02 : 0.06), uz = front + 0.012;
      add('rbox', M4.trs(0, uy + 0.06, uz - 0.004, 0, 0.24, 0.3, 0.02), SHT, 0, 0);   // (the shirt in the V)
      add('rbox', M4.trs(0, uy + 0.2, uz + 0.01, 0, 0.075, 0.06, 0.03), BZ, 0, 0);   // the tie: its knot, the blade, red stripes
      add('rbox', M4.trs(0, uy + 0.02, uz + 0.008, 0, 0.065, 0.3, 0.018), BZ, 0, 0);
      if (detail) for (var ts = 0; ts < 4; ts++) add('box', M4.trs(0, uy + 0.13 - ts * 0.065, uz + 0.019, 0, 0.068, 0.014, 0.006, 0, 0.55), RED, 0.1);
      [-1, 1].forEach(function (sd) {   // the lapels closing the V, piped in red down their edges and on down the front
        add('rbox', M4.trs(sd * 0.14, uy + 0.04, uz + 0.002, 0, 0.13, 0.42, 0.03, 0, sd * 0.3), BZ, 0, 0);
        if (detail) { add('box', M4.trs(sd * 0.085, uy + 0.05, uz + 0.02, 0, 0.016, 0.38, 0.008, 0, sd * 0.3), RED, 0.1);
          add('box', M4.trs(sd * 0.03, uy - 0.27, uz + 0.004, 0, 0.014, 0.22, 0.008), RED, 0.1); } });
      if (detail) { add('rbox', M4.trs(0.2, uy + 0.0, uz + 0.022, 0, 0.1, 0.12, 0.012), hex('#7a1428'), 0, 0); add('box', M4.trs(0.2, uy + 0.005, uz + 0.03, 0, 0.05, 0.05, 0.006), GOLD, 0.2);   // (the crest)
        [-0.21, -0.33].forEach(function (yy) { add('sph', M4.trs(-0.06, uy + yy, uz + 0.006, 0, 0.04, 0.04, 0.02), GOLD, 0.15, 9); }); }
      if (look.skirt && (bodyType === 'bot' || bodyType === 'mech')) add('tcyl', M4.trs(0, (bodyType === 'mech' ? 0.92 : 0.6) + y0, 0, 0, 0.66, 0.3, 0.52), hex('#1d2244'), 0, 0);   // (the skirt)
    }
    if (look.tie === 'grand' && detail) {   // (v231) Mr Butler's tie, which is a great deal: a fat gold-edged double knot, a broad blade
      //  widening to a point with gold piping down both edges, gold stripes on the bias, a column of binary lights rippling down it, and a
      //  jewelled gold pin with a glowing amethyst and a little chain
      var K = look.slim ? 1.3 : 1.55, ty = chestY + 0.03, tz = front + 0.03, TP = hex(look.tieCol || '#4b1d8f'), TP2 = hex('#6d2fd0'), TG = hex('#ffd166'), TLon = hex('#39ff9e', 1), TLoff = hex('#1b5e3a');
      function tb(x, y, z, sx, sy, sz, col, g, rz, mesh) { add(mesh || 'rbox', M4.trs(x * K, ty + y * K, tz + z, 0, sx * K, sy * K, sz, 0, rz || 0), col, g || 0, 0); }
      tb(0, 0.255, 0.014, 0.135, 0.09, 0.055, TP); tb(0, 0.215, 0.03, 0.1, 0.05, 0.04, TP2);   // the double knot
      tb(0, 0.255, 0.043, 0.145, 0.016, 0.006, TG, 0.4, 0, 'box'); tb(0, 0.193, 0.05, 0.11, 0.012, 0.006, TG, 0.4, 0, 'box');
      [[0.16, 0.1], [0.07, 0.122], [-0.02, 0.142], [-0.11, 0.158]].forEach(function (b2) { tb(0, b2[0], 0.008, b2[1], 0.1, 0.024, TP);   // the blade
        [-1, 1].forEach(function (sd) { tb(sd * b2[1] / 2, b2[0], 0.022, 0.012, 0.1, 0.006, TG, 0.5, 0, 'box'); }); });   // (gold piping down both edges)
      tb(0, -0.19, 0.008, 0.112, 0.112, 0.024, TP, 0, Math.PI / 4); [-1, 1].forEach(function (sd) { tb(sd * 0.04, -0.23, 0.022, 0.01, 0.11, 0.006, TG, 0.5, sd * Math.PI / 4, 'box'); });   // its point, piped
      for (var tk = 0; tk < 5; tk++) tb(0, 0.17 - tk * 0.075, 0.023, 0.09 + tk * 0.012, 0.014, 0.004, TG, 0.35, 0.55, 'box');   // gold stripes on the bias
      for (var tl = 0; tl < 7; tl++) { var lit = ((Math.floor(t * 5) + tl * 3) % 5) < 2; tb(tl % 2 ? 0.026 : -0.026, 0.15 - tl * 0.045, 0.027, 0.02, 0.02, 0.005, lit ? TLon : TLoff, lit ? 1 : 0, 0, 'box'); }   // binary lights
      tb(0, 0.0, 0.034, 0.21, 0.018, 0.012, TG, 0.5, 0, 'box');   // the pin
      add('octa', M4.trs(0, ty, tz + 0.055, t * 1.5, 0.065, 0.085, 0.065), hex('#c77dff', 1), 1);
      tb(0.06, -0.035, 0.034, 0.012, 0.075, 0.006, TG, 0.45, 0.5, 'box');   // (a little chain from the pin)
    }
    if (look.lanyard && detail && look.tie !== 'grand') {   // (v199) a member of staff: a tie in their colour if they wear one, the school lanyard and an ID badge
      var sy3 = chestY + (bodyType === 'cube' ? -0.02 : 0.08), sz3 = front + 0.014;
      if (look.tieCol) { add('rbox', M4.trs(0, sy3 + 0.2, sz3 + 0.008, 0, 0.07, 0.05, 0.025), hex(look.tieCol), 0, 0); add('rbox', M4.trs(0, sy3 + 0.02, sz3 + 0.006, 0, 0.06, 0.32, 0.016), hex(look.tieCol), 0, 0); }
      [-1, 1].forEach(function (sd) { add('box', M4.trs(sd * 0.075, sy3 + 0.12, sz3 + 0.014, 0, 0.022, 0.3, 0.006, 0, sd * 0.42), hex(look.lanyardCol || '#c8202f'), look.lanyardCol ? 0.5 : 0.15); });
      var bsw = Math.sin(t * 1.7 + (pose.seed || 0)) * 0.05;
      add('rbox', M4.trs(0, sy3 - 0.1, sz3 + 0.03, 0, 0.13, 0.17, 0.012, 0, bsw), [0.97, 0.97, 0.96, 1], 0.2);
      add('box', M4.trs(0, sy3 - 0.05, sz3 + 0.038, 0, 0.11, 0.035, 0.004, 0, bsw), hex(look.badgeCol || '#1b2142'), 0.1); add('box', M4.trs(0, sy3 - 0.12, sz3 + 0.038, 0, 0.05, 0.06, 0.004, 0, bsw), hex('#9aa4b4'), 0.1);
    }

    // ---------- face: glowing eyes on the glass, each with a soft halo and a catch-light; a mouth that lights as it talks ----------
    var blink = (Math.sin(t * 0.83 + (pose.seed || 0) * 2.1) > 0.975) ? 0.1 : 1;
    var lookX = Math.max(-1, Math.min(1, pose.lookX || 0)) * faceW * 0.1, eyes = look.eyes, glow = [iris[0], iris[1], iris[2], 1], halo = [iris[0] * 0.5, iris[1] * 0.5, iris[2] * 0.5, 1], ex = eyeGap * faceW / 0.7;
    function F(x, y, dz, sx, sy, sz, rx, rz) { return mul(FM, M4.trs(x, y, onFace(x, y) + (dz || 0), 0, sx, sy, sz, rx || 0, rz || 0)); }
    if (eyes === 'happy') [-1, 1].forEach(function (s) { add('arc', F(s * ex + lookX, eyeY - 0.05, 0, 0.16, 0.16, 0.16, 0, Math.PI), glow, 1); });
    else if (eyes === 'one') { if (detail) add('sph', F(lookX, eyeY, -0.004, 0.36, 0.36 * blink, 0.03), halo, 0.75); add('sph', F(lookX, eyeY, 0.004, 0.24, 0.24 * blink, 0.05), glow, 1);
      if (detail) { add('sph', F(lookX, eyeY, 0.01, 0.1, 0.1 * blink, 0.03), [1, 1, 1, 1], 1); add('torus', F(lookX, eyeY, -0.01, 0.34, 0.34, 0.34, Math.PI / 2), METAL, 0, 9); } }
    else if (eyes === 'visor') { if (detail) add('rbox', F(0, eyeY, -0.004, faceW * 0.84, 0.17, 0.02), halo, 0.7); add('rbox', F(0, eyeY, 0.002, faceW * 0.76, 0.09 * blink, 0.03), glow, 1); }
    else if (eyes === 'cool') { [-1, 1].forEach(function (s) { add('rbox', F(s * ex, eyeY + 0.02, 0.01, 0.24, 0.12, 0.04), hex('#111418'), 0, 10); add('rbox', F(s * ex + 0.05, eyeY + 0.05, 0.035, 0.05, 0.02, 0.01), [1, 1, 1, 1], 1); });
      add('rbox', F(0, eyeY + 0.04, 0.01, 0.1, 0.025, 0.03), hex('#111418'), 0, 10); }
    else [-1, 1].forEach(function (s) {
      var k = Math.min(1, faceH / 0.42, faceW / 0.62), sl = eyes === 'sleepy', eh = (sl ? 0.055 : 0.17) * blink * k, xx = s * ex + lookX, yy = eyeY + (sl ? -0.03 : 0.01) * k;   // (sized to the face they are on)
      if (detail) add('sph', F(xx, yy, -0.004, 0.2 * k, eh + 0.07 * k, 0.02), halo, 0.75);
      add('sph', F(xx, yy, 0.002, 0.125 * k, eh, 0.035), glow, 1);
      if (detail && blink > 0.5 && !sl) add('sph', F(xx + 0.028 * k, yy + 0.045 * k, 0.012, 0.032 * k, 0.032 * k, 0.012), [1, 1, 1, 1], 1);
    });
    if (detail && faceH > 0.3) {
      if (pose.talk) add('rbox', F(0, eyeY - faceH * 0.3, 0.002, 0.18, 0.025 + Math.abs(Math.sin(t * 14)) * 0.06, 0.02), glow, 1);
      else if (eyes !== 'visor') add('arc', F(0, eyeY - faceH * 0.25, 0, 0.13, 0.09, 0.13), glow, 0.8);
    }

    if (look.robe && (bodyType === 'bot' || bodyType === 'mech')) {   // (v231) a wizard's robe
      var RB = hex(look.robe), rY = (bodyType === 'mech' ? 0.6 : 0.4) + y0;
      add('tcyl', M4.trs(0, rY, 0, 0, 0.86, 0.66, 0.74), RB, 0, 0);
      if (detail) { add('torus', M4.trs(0, rY - 0.31, 0, 0, 0.84, 0.3, 0.72), hex('#ffd166'), 0.25, 9);
        [[0.3, 0.1, 0.5], [-0.28, -0.05, 0.9], [0.05, 0.2, 1.6], [-0.12, -0.15, 2.4], [0.36, -0.12, 3.6]].forEach(function (st) { var a3 = st[2];
          add('octa', M4.trs(Math.sin(a3) * 0.36, rY + st[1], Math.cos(a3) * 0.31, a3, 0.05, 0.05, 0.02), hex('#ffd166', 0.6), 0.6); }); } }
    // ---------- hats & hair ----------
    var h = look.hat, hy = head; function addH(mesh, m, c, g, mat) { add(mesh, mul(FM, m), c, g, mat); }
    if (h === 'quiff') { addH('sph', M4.trs(0, hy - 0.06, -0.05, 0, 0.78, 0.36, 0.76), c3); addH('sph', M4.trs(0, hy + 0.12, 0.2, 0, 0.42, 0.34, 0.5, -0.5), c3); }
    else if (h === 'spikes') { addH('sph', M4.trs(0, hy - 0.08, -0.02, 0, 0.8, 0.32, 0.78), c3); for (var k = 0; k < 6; k++) { var a = (k - 2.5) * 0.36; addH('cone', M4.trs(Math.sin(a) * 0.24, hy + 0.12, Math.cos(a) * 0.1 - 0.05, 0, 0.2, 0.36, 0.2, -0.3, -a * 0.6), c3); } }
    else if (h === 'bun') { addH('sph', M4.trs(0, hy - 0.08, -0.04, 0, 0.82, 0.34, 0.8), c3); addH('sph', M4.trs(0, hy + 0.16, -0.08, 0, 0.34, 0.32, 0.34), c3); addH('torus', M4.trs(0, hy + 0.04, -0.08, 0, 0.3, 0.3, 0.3), hex('#ff6b81')); }
    else if (h === 'cap') { addH('sph', M4.trs(0, hy - 0.08, 0, 0, 0.7, 0.42, 0.7), c3); addH('rbox', M4.trs(0, hy - 0.13, 0.36, 0, 0.52, 0.05, 0.38), c3); if (detail) addH('sph', M4.trs(0, hy + 0.12, 0, 0, 0.08, 0.06, 0.08), shade(c3, 0.7)); }
    else if (h === 'beanie') { addH('sph', M4.trs(0, hy - 0.06, 0, 0, 0.74, 0.52, 0.74), c3); addH('cyl', M4.trs(0, hy - 0.2, 0, 0, 0.76, 0.12, 0.76), shade(c3, 0.8)); addH('sph', M4.trs(0, hy + 0.24, 0, 0, 0.22, 0.22, 0.22), WHITE); }
    else if (h === 'tophat') { addH('cyl', M4.trs(0, hy - 0.08, 0, 0, 0.92, 0.06, 0.92), BLACK); addH('cyl', M4.trs(0, hy + 0.2, 0, 0, 0.56, 0.55, 0.56), BLACK); addH('cyl', M4.trs(0, hy + 0.0, 0, 0, 0.57, 0.1, 0.57), c3); }
    else if (h === 'antenna') { addH('cyl', M4.trs(0, hy + 0.15, 0, 0, 0.05, 0.45, 0.05), hex('#8395a7'), 0, 9); addH('sph', M4.trs(0, hy + 0.42, 0, 0, 0.16, 0.16, 0.16), c3, 1); }
    else if (h === 'headphones') { addH('torus', M4.trs(0, hy - 0.35, 0, 0, 1.0, 1.0, 1.0, 0, Math.PI / 2), BLACK); [-0.5, 0.5].forEach(function (x) { addH('cyl', M4.trs(x, eyeY + 0.05, 0, 0, 0.14, 0.32, 0.32, 0, Math.PI / 2), c3); }); }
    else if (h === 'crown') { addH('cyl', M4.trs(0, hy + 0.05, 0, 0, 0.6, 0.25, 0.6), hex('#feca57', 0.3), 0, 9); for (var q = 0; q < 5; q++) { var aq = q / 5 * Math.PI * 2; addH('cone', M4.trs(Math.sin(aq) * 0.26, hy + 0.28, Math.cos(aq) * 0.26, 0, 0.14, 0.24, 0.14), hex('#feca57', 0.3), 0, 9); addH('sph', M4.trs(Math.sin(aq) * 0.3, hy + 0.06, Math.cos(aq) * 0.3, 0, 0.07, 0.07, 0.07), hex(['#ee5253', '#54a0ff', '#1dd1a1', '#ff9ff3', '#ee5253'][q]), 0.5); } }
    else if (h === 'cone') { addH('cone', M4.trs(0, hy + 0.25, 0, 0, 0.6, 0.8, 0.6), hex('#ff9f43')); addH('cyl', M4.trs(0, hy + 0.2, 0, 0, 0.45, 0.12, 0.45), WHITE); addH('rbox', M4.trs(0, hy - 0.12, 0, 0, 0.7, 0.06, 0.7), hex('#ff9f43')); }
    else if (h === 'propeller') { addH('sph', M4.trs(0, hy - 0.08, 0, 0, 0.68, 0.42, 0.68), c3); addH('cyl', M4.trs(0, hy + 0.18, 0, 0, 0.05, 0.2, 0.05), BLACK); addH('rbox', M4.trs(0, hy + 0.28, 0, t * 18, 0.95, 0.03, 0.14), hex('#ff6b81')); }
    else if (h === 'halo') { addH('torus', M4.trs(0, hy + 0.3 + Math.sin(t * 3) * 0.04, 0, 0, 0.6, 0.6, 0.6), hex('#feca57', 1), 1); }
    if (look.tache && bodyType === 'bot') {   // (v231) a fine silver moustache and a little pointed beard, under the visor
      [-1, 1].forEach(function (sd) { addH('rbox', M4.trs(sd * 0.1, 1.54 + y0, 0.33, 0, 0.17, 0.05, 0.07, 0, -sd * 0.32), hex('#dfe6e9'), 0, 0);
        addH('sph', M4.trs(sd * 0.185, 1.515 + y0, 0.31, 0, 0.05, 0.05, 0.05), hex('#dfe6e9'), 0, 0); });
      addH('cone', M4.trs(0, 1.37 + y0, 0.33, 0, 0.13, 0.2, 0.1, Math.PI - 0.3), hex('#dfe6e9'), 0, 0); }
    if (h === 'wizard' && look.robe) { addH('cone', M4.trs(0, hy + 0.3, -0.02, 0, 0.66, 0.9, 0.66, -0.2), hex('#3b1e8a')); addH('cyl', M4.trs(0, hy - 0.12, 0, 0, 0.98, 0.05, 0.98), hex('#3b1e8a'));
      addH('cyl', M4.trs(0, hy - 0.06, 0, 0, 0.8, 0.08, 0.8), hex('#ffd166', 0.3), 0.3);
      [[0.16, 0.08, 0.28], [-0.17, 0.26, 0.2], [0.06, 0.48, 0.1]].forEach(function (st) { addH('octa', M4.trs(st[0], hy + st[1], st[2] + 0.06, t + st[1] * 4, 0.09, 0.09, 0.03), hex('#ffd166', 1), 1); }); }
    else if (h === 'wizard') { addH('cone', M4.trs(0, hy + 0.35, 0, 0, 0.72, 1.0, 0.72, -0.15), hex('#5f27cd')); addH('cyl', M4.trs(0, hy - 0.12, 0, 0, 1.02, 0.05, 1.02), hex('#5f27cd')); addH('octa', M4.trs(0.1, hy + 0.3, 0.3, t, 0.16, 0.16, 0.16), hex('#feca57', 1), 1); }
    else if (h === 'grad') { addH('sph', M4.trs(0, hy - 0.08, 0, 0, 0.64, 0.36, 0.64), BLACK); addH('rbox', M4.trs(0, hy + 0.06, 0, Math.PI / 4, 0.86, 0.05, 0.86), BLACK); addH('cyl', M4.trs(0.35, hy - 0.08, 0.1, 0, 0.03, 0.3, 0.03), hex('#feca57', 0.5)); }

    // ---------- back items ----------
    var bk = look.back;
    if (bk === 'pack') { add('rbox', M4.trs(0, by, bz - 0.12, 0, 0.58, 0.68, 0.32), c3); add('rbox', M4.trs(0, by - 0.12, bz - 0.29, 0, 0.42, 0.26, 0.08), shade(c3, 0.8)); }
    else if (bk === 'cape') add('rbox', M4.trs(0, by - 0.1, bz - 0.05 - walk * 0.15, 0, 0.86, 1.15, 0.05, 0.15 + walk * 0.5 + air * 0.4), c3);
    else if (bk === 'wings') { [-1, 1].forEach(function (s) { add('sph', M4.trs(s * 0.48, by + 0.2, bz - 0.1, 0, 0.85, 0.45, 0.08, 0, s * (0.4 + Math.sin(t * (air ? 20 : 3)) * 0.25)), hex('#ffffff', 0.4)); }); }
    else if (bk === 'jet') { [-0.18, 0.18].forEach(function (x) { add('cap1.75', M4.trs(x, by, bz - 0.14, 0, 0.26, 0.26, 0.26), hex('#8395a7'), 0, 9); if (air) add('cone', M4.trs(x, by - 0.45, bz - 0.14, 0, 0.22, 0.4 + Math.random() * 0.2, 0.22, Math.PI), hex('#ff9f43', 1), 1); }); }
    return L;
  }

  var CB = { t: -1, cur: [], thr: 1e9, thrF: 1e9 };   // (last frame's robots' distances: the detail budget)
  // ---------- (v197) people: real proportions, faces, hair and clothes - the teachers, pupils, players and crews ----------
  //  look.human = true; h (height, m), skin, hairCol, hair (short | crop | receding | bald | long | bob | ponytail | bun | curly),
  //  beard, glasses, eyes; top (jacket/jumper colour), shirt, tie, trim (piping, as on the ERGS blazer), crest; legs (trousers),
  //  skirt (colour: a skirt instead of trousers), tights, shorts (bare knees), socks, shoes; jacket (lapels and the shirt and tie
  //  showing), cardigan, sleeves ('short' for sports kit)
  function humanParts(look, pose) {
    var L = [], t = pose.t || 0, walk = Math.min(1.6, pose.walk || 0), wave = pose.wave || 0, talk = pose.talk, detail = pose.detail !== false, fine = detail && pose.fine !== false;
    function add(mesh, m, c, g, mat) { L.push([mesh, m, c, g || 0, mat === undefined ? 0 : mat]); }
    function mul(a, b) { return M4.mul(a, b); }
    function T(x, y, z, sx, sy, sz, ry, rx, rz) { return M4.trs(x, y, z, ry || 0, sx, sy, sz, rx || 0, rz || 0); }
    function seg(piv, len, th, col, th2) {   // a limb segment hanging down from a pivot frame: a capsule len long, th thick
      var r = len / th, best = CAPS[0]; CAPS.forEach(function (c) { if (Math.abs(c - r) < Math.abs(best - r)) best = c; });
      add('cap' + best, mul(piv, T(0, -len / 2, 0, th, len / best, th2 || th)), col); return mul(piv, T(0, -len, 0, 1, 1, 1)); }
    var h = look.h || 1.72, k = h / 1.72, fem = !!look.fem;
    var SK = hex(look.skin || '#e3b294'), HR = hex(look.hairCol || '#3b2a1e'), TOP = hex(look.top || '#24305a'), SHIRT = hex(look.shirt || '#f3f3f1'), LEG = hex(look.legs || '#4b4f55'),
      SHOE = hex(look.shoes || '#141416'), TIE = look.tie ? hex(look.tie) : null, TRIM = look.trim ? hex(look.trim) : null, SOCK = hex(look.socks || look.legs || '#2b2e33');
    var SKD = shade(SK, 0.86), LIP = [Math.min(1, SK[0] * 0.86 + 0.06), SK[1] * 0.66, SK[2] * 0.66, 0], TOPD = shade(TOP, 0.8);
    var ph = t * 7.2, sw = Math.sin(ph) * walk, bob = Math.abs(Math.cos(ph)) * 0.03 * walk, br = Math.sin(t * 1.9) * 0.004;
    var sit = !!pose.sit, lift = sit ? 0.47 - 0.53 * h : 0; if (sit) { walk = 0; sw = 0; bob = 0; }   // (seated: hips on a chair seat)
    var hipY = 0.53 * h + bob + lift, shY = 0.815 * h + bob + br + lift, headY = 0.935 * h + bob + br + lift, sh = (fem ? 0.172 : 0.19) * k, hipW = (fem ? 0.088 : 0.082) * k;
    var legTh = 0.165 * k, shinTh = 0.11 * k, thigh = 0.245 * h, shin = 0.245 * h, armTh = (fem ? 0.08 : 0.09) * k, upper = 0.17 * h, fore = 0.155 * h;
    // legs and shoes
    [-1, 1].forEach(function (sd) {
      var a = (sd < 0 ? sw : -sw) * 0.5, kn = Math.max(0, sd < 0 ? -Math.cos(ph) : Math.cos(ph)) * 0.75 * Math.min(1, walk); if (sit) { a = -1.5; kn = 1.5; }
      var P0 = T(sd * hipW, hipY, 0, 1, 1, 1, 0, a), thighCol = look.skirt ? (look.tights ? hex(look.tights) : SK) : look.shorts ? SK : LEG;
      var P1 = seg(P0, thigh, legTh, thighCol, legTh * 1.05);
      if (look.shorts) add('cap1.5', mul(P0, T(0, -thigh * 0.28, 0, legTh * 1.22, thigh * 0.4 / 1.5, legTh * 1.22)), hex(look.shorts));
      var P1b = mul(P1, T(0, 0, 0, 1, 1, 1, 0, kn)), shinCol = look.skirt ? (look.tights ? hex(look.tights) : SK) : look.shorts ? SK : LEG;
      var P2 = seg(P1b, shin, shinTh, shinCol);
      if (look.socks && (look.shorts || (look.skirt && !look.tights))) add('cap2', mul(P1b, T(0, -shin * 0.78, 0, shinTh * 1.06, shin * 0.36 / 2, shinTh * 1.06)), SOCK);
      var P3 = mul(P2, T(0, 0, 0, 1, 1, 1, 0, sit ? 0 : -kn * 0.45 - a * 0.25));
      add('rbox', mul(P3, T(0, -0.035, 0.045 * k, 0.1 * k, 0.075, 0.26 * k)), SHOE, 0, 0);
      if (fine) add('rboxS', mul(P3, T(0, -0.068, 0.045 * k, 0.102 * k, 0.014, 0.262 * k)), [0.08, 0.08, 0.09, 0], 0, 0);
    });
    // hips, then a skirt or the trousers' seat
    if (look.skirt) add('tcyl', T(0, hipY - 0.15 * k, 0, 0.44 * k, 0.4 * k, 0.32 * k), hex(look.skirt));   // (knee length, flared)
    else add('rbox', T(0, hipY + 0.01, 0, (hipW + legTh * 0.55) * 2, 0.16 * k, 0.22 * k), look.shorts ? hex(look.shorts) : LEG);
    // the torso: chest and waist (the jacket or jumper), its hem below the belt
    var chestY = shY - 0.13 * k, waistY = hipY + 0.11 * k;
    add('sph', T(0, chestY + 0.01 * k, 0, sh * 2.1, 0.36 * k, (fem ? 0.22 : 0.235) * k), TOP);   // (the chest - rounded, not boxed)
    add('sph', T(0, (chestY + waistY) / 2 - 0.04 * k, 0, sh * 1.78, 0.34 * k, 0.215 * k), TOP);   // (the middle)
    add('sph', T(0, waistY - 0.01 * k, 0, (hipW + legTh * 0.6) * 2.05, 0.2 * k, 0.205 * k), look.jacket || look.cardigan ? TOP : (look.shorts ? hex(look.shorts) : (look.skirt ? hex(look.skirt) : LEG)));   // (the waist)
    add('sph', T(0, shY - 0.005 * k, -0.012 * k, sh * 1.55, 0.1 * k, 0.15 * k), TOP);   // (the slope of the shoulders up to the neck)
    if (look.jacket || look.cardigan) { var hemL = look.jacket ? 0.24 : 0.16; add('tcyl', T(0, hipY + 0.06 * k - hemL * k / 2, 0, (hipW + legTh * 0.6) * 2.12, hemL * k, 0.235 * k), TOP); }   // (the jacket skirt, down over the seat)
    var fz = 0.113 * k;   // (the front of the chest)
    if (look.jacket || look.cardigan) {   // the V: shirt, tie, lapels (and the blazer's piping)
      add('rbox', T(0, shY - 0.1 * k, fz + 0.004, 0.11 * k, 0.17 * k, 0.012), SHIRT, 0, 0);
      if (TIE) { add('rbox', T(0, shY - 0.12 * k, fz + 0.012, 0.034 * k, 0.17 * k, 0.012), TIE); add('rbox', T(0, shY - 0.03 * k, fz + 0.014, 0.034 * k, 0.03 * k, 0.016), TIE);
        if (fine && look.tieStripe) for (var ts = 0; ts < 4; ts++) add('box', T(0, shY - 0.06 * k - ts * 0.038 * k, fz + 0.02, 0.036 * k, 0.008 * k, 0.004, 0, 0, 0.5), hex(look.tieStripe)); }
      if (look.jacket) [-1, 1].forEach(function (sd) {
        add('rbox', T(sd * 0.055 * k, shY - 0.1 * k, fz + 0.016, 0.05 * k, 0.2 * k, 0.014, 0, 0, sd * 0.35), TOPD);
        if (TRIM) add('box', T(sd * 0.032 * k, shY - 0.115 * k, fz + 0.025, 0.008 * k, 0.21 * k, 0.006, 0, 0, sd * 0.35), TRIM);
        if (TRIM) add('box', T(sd * 0.09 * k, waistY - 0.02 * k, fz + 0.006, 0.006, 0.2 * k, 0.006), TRIM);   // (down the front edges)
      });
      if (look.crest && fine) { add('rbox', T(0.1 * k, chestY + 0.02, fz + 0.008, 0.055 * k, 0.065 * k, 0.008), hex(look.crest)); add('box', T(0.1 * k, chestY + 0.025, fz + 0.014, 0.03 * k, 0.03 * k, 0.004), hex('#f2c94c'), 0.15); }
      if (TRIM) add('box', T(0, hipY - 0.04 * k, fz - 0.01, 0.25 * k, 0.006, 0.006), TRIM);
    } else if (TIE) add('rbox', T(0, shY - 0.13 * k, fz + 0.006, 0.034 * k, 0.2 * k, 0.012), TIE);
    else if (look.vneck) add('rbox', T(0, shY - 0.05 * k, fz + 0.003, 0.08 * k, 0.07 * k, 0.012), look.vneck === 'skin' ? SK : SHIRT);
    if (look.hoops) [0.07, -0.07].forEach(function (dy) { add('rboxP', T(0, chestY + dy * k, 0, sh * 2.07, 0.05 * k, (fem ? 0.215 : 0.235) * k), hex(look.hoops)); });   // (a hooped jersey)
    if (look.stripe) [-1, 1].forEach(function (sd) { add('box', T(sd * sh * 0.98, (chestY + waistY) / 2, 0, 0.012, 0.42 * k, 0.12 * k), hex(look.stripe)); });   // (a side stripe, as on a rowing suit)
    if (look.sash) add('box', T(0, chestY, fz + 0.004, 0.05 * k, 0.32 * k, 0.008, 0, 0, 0.6), hex(look.sash));
    // the arms: sleeves to the wrist (or short), hands
    [-1, 1].forEach(function (sd) {
      var waving = wave && sd > 0, rx = waving ? -2.7 : (sd < 0 ? -sw : sw) * 0.55, rz = waving ? -(0.3 + Math.sin(t * 9) * 0.3) * sd : 0.045 * -sd * (1 + walk * 0.3);
      if (talk && sd > 0 && !waving) { rx = -0.5 + Math.sin(t * 3) * 0.2; }
      if (sit && !waving) { rx = -0.55; rz = 0.05 * -sd; }
      var P0 = T(sd * (sh + armTh * 0.15), shY - 0.03 * k, 0, 1, 1, 1, 0, rx, rz);
      add('sph', T(sd * (sh - 0.02), shY - 0.035 * k, 0, armTh * 1.3, armTh * 1.15, armTh * 1.25), TOP);   // (the shoulder)
      var bare = look.sleeves === 'short' || look.sleeves === 'none', sleeve = bare ? SK : TOP;
      if (look.sleeves === 'short') add('cap1.5', mul(P0, T(0, -upper * 0.3, 0, armTh * 1.15, upper * 0.55 / 1.5, armTh * 1.15)), TOP);
      var P1 = seg(P0, upper, armTh, sleeve), el = waving ? -0.6 : sit ? -0.9 : -0.22 - walk * 0.35 - (talk && sd > 0 ? 0.9 : 0);
      var P1b = mul(P1, T(0, 0, 0, 1, 1, 1, 0, el)), P2 = seg(P1b, fore, armTh * 0.88, sleeve);
      if (TRIM && look.jacket) add('cap1', mul(P1b, T(0, -fore * 0.88, 0, armTh * 0.98, armTh * 0.2, armTh * 0.98)), TRIM);
      if (!bare) add('cap1', mul(P1b, T(0, -fore * 0.97, 0, armTh * 0.8, armTh * 0.25, armTh * 0.8)), look.jacket ? SHIRT : TOP);   // (the shirt cuff)
      add('sph', mul(P2, T(0, -0.04 * k, 0.005, 0.075 * k, 0.1 * k, 0.04 * k)), SK); if (fine) add('sph', mul(P2, T(sd * -0.03 * k, -0.02 * k, 0.025 * k, 0.025 * k, 0.05 * k, 0.025 * k, 0, 0, sd * 0.5)), SK);   // hand, thumb
    });
    // neck and collar
    add('cyl', T(0, shY + 0.03 * k, -0.005, 0.105 * k, 0.1 * k, 0.1 * k), SK);
    if (look.jacket || look.collar || TIE) add('cyl', T(0, shY + 0.008 * k, 0.002, 0.125 * k, 0.03 * k, 0.12 * k), SHIRT);
    // the head: cranium, jaw, ears; turned a little as it talks
    var hr = talk ? Math.sin(t * 2.3) * 0.12 : Math.sin(t * 0.4 + (pose.seed || 0)) * 0.08, nod = talk ? Math.sin(t * 5) * 0.04 : 0, HM = T(0, headY, 0, 1, 1, 1, hr, nod);
    add('sph', mul(HM, T(0, 0.01 * k, -0.005, 0.165 * k, 0.215 * k, 0.195 * k)), SK);
    add('sph', mul(HM, T(0, -0.055 * k, 0.025 * k, (fem ? 0.125 : 0.14) * k, 0.12 * k, 0.15 * k)), SK);   // (the jaw)
    [-1, 1].forEach(function (sd) { add('sph', mul(HM, T(sd * 0.083 * k, 0, -0.005, 0.03 * k, 0.058 * k, 0.04 * k)), SKD); });
    if (detail) {   // the face
      var ez = 0.088 * k, ey = 0.012 * k, blink = (Math.sin(t * 1.3 + (pose.seed || 0) * 3) > 0.985) ? 0.15 : 1, EYE = hex(look.eyes || '#4b3424');
      [-1, 1].forEach(function (sd) {
        add('sph', mul(HM, T(sd * 0.036 * k, ey, ez, 0.03 * k, 0.019 * k * blink, 0.012 * k)), [0.96, 0.95, 0.93, 0]);
        add('sph', mul(HM, T(sd * 0.036 * k, ey, ez + 0.004 * k, 0.015 * k, 0.016 * k * blink, 0.006 * k)), EYE);
        if (fine) add('sph', mul(HM, T(sd * 0.036 * k, ey, ez + 0.007 * k, 0.007 * k, 0.008 * k * blink, 0.003)), [0.03, 0.03, 0.03, 0]);
        add('rboxS', mul(HM, T(sd * 0.037 * k, ey + 0.026 * k, ez + 0.001, 0.038 * k, 0.008 * k, 0.012 * k, 0, 0, sd * -0.12)), shade(HR, 0.8));   // brows
        if (look.glasses) { add('torus', mul(HM, T(sd * 0.036 * k, ey, ez + 0.012 * k, 0.05 * k, 0.05 * k, 0.05 * k, 0, Math.PI / 2)), hex('#1d1f22')); }
      });
      add('rbox', mul(HM, T(0, -0.012 * k, 0.096 * k, 0.026 * k, 0.05 * k, 0.034 * k, 0, -0.25)), SKD);   // the nose
      var mo = talk ? 0.006 + Math.abs(Math.sin(t * 11)) * 0.01 : 0.003;
      add('rboxS', mul(HM, T(0, -0.058 * k, 0.088 * k, 0.046 * k, 0.008 * k + mo, 0.012 * k)), LIP);   // the mouth
      if (talk) add('rboxS', mul(HM, T(0, -0.058 * k, 0.086 * k, 0.04 * k, mo, 0.008 * k)), [0.18, 0.06, 0.06, 0]);
      if (look.beard) add('sph', mul(HM, T(0, -0.075 * k, 0.03 * k, 0.15 * k, 0.11 * k, 0.15 * k)), HR);
    }
    // the hair
    var hs = look.hair || 'short', HMc = HM;
    if (hs !== 'bald') {
      var top = hs === 'receding' ? 0.04 : 0;
      if (hs !== 'receding') add('sph', mul(HMc, T(0, 0.075 * k, -0.028 * k, 0.178 * k, 0.13 * k, 0.2 * k)), HR);   // (the crown)
      add('sph', mul(HMc, T(0, 0.01 * k + top, -0.04 * k, 0.176 * k, 0.2 * k, 0.15 * k)), HR);   // (the back and sides)
      if (hs === 'short' || hs === 'crop') add('sph', mul(HMc, T(0, 0.075 * k, 0.03 * k, 0.16 * k, hs === 'crop' ? 0.05 * k : 0.08 * k, 0.12 * k, 0, -0.3)), HR);   // (the fringe line)
      if (hs === 'curly') for (var cq = 0; cq < 8; cq++) { var ca = cq / 8 * 6.283; add('sph', mul(HMc, T(Math.cos(ca) * 0.075 * k, 0.07 * k + Math.sin(cq * 1.7) * 0.01, Math.sin(ca) * 0.08 * k - 0.01, 0.075 * k, 0.07 * k, 0.075 * k)), HR); }
      if (hs === 'long' || hs === 'bob') {
        var ln = hs === 'long' ? 0.3 * k : 0.15 * k;
        add('rboxP', mul(HMc, T(0, -ln / 2 + 0.03 * k, -0.06 * k, 0.17 * k, ln + 0.05 * k, 0.09 * k)), HR);
        [-1, 1].forEach(function (sd) { add('rboxP', mul(HMc, T(sd * 0.078 * k, -ln / 2 + 0.05 * k, 0.005, 0.03 * k, ln * 0.8 + 0.05 * k, 0.12 * k)), HR); });
        add('sph', mul(HMc, T(0, 0.06 * k, 0.045 * k, 0.17 * k, 0.07 * k, 0.12 * k, 0, -0.4)), HR);   // (a side-swept fringe)
      }
      if (hs === 'ponytail') { add('sph', mul(HMc, T(0, 0.0, -0.11 * k, 0.06 * k, 0.06 * k, 0.06 * k)), HR); add('cap3', mul(HMc, T(0, -0.1 * k, -0.125 * k, 0.055 * k, 0.07 * k, 0.05 * k, 0, 0.25 + Math.sin(t * 6) * 0.08 * walk)), HR); }
      if (hs === 'bun') add('sph', mul(HMc, T(0, 0.085 * k, -0.075 * k, 0.085 * k, 0.08 * k, 0.085 * k)), HR);
    }
    if (look.cap) add('sph', mul(HMc, T(0, 0.07 * k, 0, 0.18 * k, 0.12 * k, 0.21 * k)), hex(look.cap));
    return L;
  }
  function draw(R, look, pose, x, y, z, ry) {
    // (v325: anyone out of the picture - behind you, off to the side, or so far off they would be a couple of pixels - is not drawn
    //  at all: on a phone by the pitches and Portora House a thousand draws a frame went on people who could not be seen)
    // (v480: pose.preM - a matrix put in front of everything: the Wardrobe Mirror draws you in its glass by it, reflected)
    var REF = !!(pose && pose.preM);
    if (!REF && R.pass !== 'shadow' && R.camEye && R.inView && (Math.abs(x - R.camEye[0]) > 190 || Math.abs(z - R.camEye[2]) > 190 || !R.inView(x, y + 0.9 * ((look && look.scale) || 1), z, 1.5 * ((look && look.scale) || 1)))) { pose.handW = null; pose.handMW = null; pose.handsW = null; return; }
    if (look && look.human) {   // (people: no toy shading and no ink line - the realistic look)
      var shP = R.pass === 'shadow', dst = R.camEye ? Math.hypot(x - R.camEye[0], z - R.camEye[2]) : 0;
      pose.detail = !shP && dst < 30; pose.fine = dst < 12;
      var lean2 = Math.min(0.12, (pose.walk || 0) * 0.07), W2 = M4.trs(x, y, z, ry, 1, 1, 1, lean2), H = humanParts(look, pose); if (REF) W2 = M4.mul(pose.preM, W2);
      if (!shP && dst > 38 && H.length > 9) H = H.map(function (q) { var m = q[1]; return [Math.hypot(m[0], m[1], m[2]) * Math.hypot(m[4], m[5], m[6]) * Math.hypot(m[8], m[9], m[10]), q]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 9).map(function (q) { return q[1]; });   // (v325: past 38 m, the nine biggest parts - the rest are a pixel each)
      for (var hi = 0; hi < H.length; hi++) { var hp = H[hi], hm = R.meshCache[hp[0]]; if (!hm) continue; TMP[0] = hp[2][0]; TMP[1] = hp[2][1]; TMP[2] = hp[2][2]; TMP[3] = 1; R.draw(hm, M4.mul(W2, hp[1]), TMP, hp[3], hp[4]); }
      pose.handW = null; pose.handMW = null; return; }
    var s = (look.scale || 1), shadowPass = R.pass === 'shadow', GLOSS = !!(BC.MAT && BC.MAT.gloss), REAL = !!(R.env && R.env.real), TOY = !!(BC.MAT && BC.MAT.toy) && !REAL, PBR = !!(BC.MAT && BC.MAT.botPaint);   // (v265: in the realistic look the robots are real machines - painted metal shells, polished joints, no cartoon outline)
    var dist = R.camEye ? Math.hypot(x - R.camEye[0], z - R.camEye[2]) : 0;
    pose.detail = !shadowPass && dist < 45; pose.fine = dist < 16;   // (the shells and pauldrons are part of the shape now: kept on further out, so nothing pops as you walk up)
    // (a crowd - two rugby squads training, the Boat Club's crew - is drawn in full only for the nearest: the ten nearest robots get
    //  their detail and ink line, the four nearest their fine parts, the rest their plain shape. Two squads in view at once had cost
    //  over a thousand extra draws a frame by the pitches)
    if (!shadowPass && !REF) { if (R.t !== CB.t) { var a0 = CB.cur.sort(function (p1, p2) { return p1 - p2; }); CB.thr = a0.length > 3 ? a0[2] + 0.01 : 1e9; CB.thrF = a0.length > 2 ? a0[1] + 0.01 : 1e9; CB.thrL = a0.length > 6 ? Math.max(5, a0[5] + 0.01) : 1e9; if (a0.length > 12) CB.thr = Math.min(CB.thr, 8); CB.cur = []; CB.t = R.t; }
      CB.cur.push(dist); if (dist > CB.thr) pose.detail = false; if (dist > CB.thrF) pose.fine = false; }
    // (v240: and in a crowd - a class at its desks, the canteen at lunch - those past the eight nearest are drawn as their ten biggest parts)
    var low = !shadowPass && !REF && dist > (CB.thrL || 1e9);
    var lean = Math.min(0.22, (pose.walk || 0) * 0.16) - (pose.air || 0) * 0.04 + Math.max(-0.12, Math.min(0.18, (pose.slope || 0) * 0.35 * Math.min(1, (pose.walk || 0) * 2)));   // lean into hills
    pose.handM = null;
    var L = parts(look, pose);
    // (v249) a seated robot: y is the floor, pose.seat the seat's height above it - the hips set down on the seat, the thighs on it;
    //  lying on a bench (pose.lie, the bench top's height): on its back, the head away from the way it faces; pose.drop lowers it (a squat)
    var bt = { bean: 'bot', pill: 'mech', blob: 'drone' }[look.body] || look.body, yo = -(pose.drop || 0);
    if (pose.sit && pose.seat != null) { yo += pose.seat - ({ bot: 0.58, mech: 0.88, cube: 0.4 }[bt] || 0.3) * s; lean = 0; }
    // (v375) walking, the body turns a little with each stride and sways over the foot it stands on; standing, it shifts its weight
    //  slowly from foot to foot; waving, it leans a touch away from the raised arm
    var wkB = pose.sit || pose.lie != null || pose.legs ? 0 : Math.min(1.2, pose.walk || 0), stB = (pose.t || 0) * 10.5, wvB = Math.max(0, Math.min(1, +pose.wave || 0));
    var yawB = Math.sin(stB) * 0.07 * wkB, rollB = Math.cos(stB) * 0.035 * wkB + (pose.sit || pose.legs || pose.arms ? 0 : (1 - Math.min(1, wkB * 3)) * 0.022 * Math.sin((pose.t || 0) * 0.42 + (pose.seed || 0) * 1.7)) + 0.03 * wvB * wvB * (3 - 2 * wvB);
    var W = pose.lie != null ? M4.mul(M4.trs(x, y + pose.lie + 0.36 * s, z, ry, s, s, s), M4.trs(0, 0, 0, 0, 1, 1, 1, -Math.PI / 2, 0)) : M4.trs(x, y + yo, z, ry + yawB, s, s, s, lean, rollB);
    if (REF) W = M4.mul(pose.preM, W);
    if (pose.hands) pose.handsW = pose.hands.map(function (m) { var w = M4.mul(W, m); return [w[12], w[13], w[14]]; }); else pose.handsW = null;
    // (v479: a sculpted robot keeps the parts that make its shape - jacket, helmet, visor, legs, shoes, arms - its eyes and anything big it
    //  wears or carries; ranked by size alone, the lapels and the piping had won places over the legs)
    var KEEP = BC.Sculpt && BC.Sculpt.ok && BC.Sculpt.keep;
    if (low && KEEP && L.some(function (q) { return KEEP[q[0]]; })) { var hasJ = L.some(function (q) { return q[0] === 'scJacketL'; });
      L = L.filter(function (q) { if (KEEP[q[0]]) return !(hasJ && q[0] === 'scTorsoL'); if (q[0].charAt(0) === 's' && q[0].charAt(1) === 'c') return false; var m = q[1];
        return q[3] > 0.9 || Math.hypot(m[0], m[1], m[2]) * Math.hypot(m[4], m[5], m[6]) * Math.hypot(m[8], m[9], m[10]) > 0.035; }); pose.detail = false; }
    else if (low && L.length > 10) { L = L.map(function (q) { var m = q[1], ms0 = R.meshCache[q[0]]; return [Math.hypot(m[0], m[1], m[2]) * Math.hypot(m[4], m[5], m[6]) * Math.hypot(m[8], m[9], m[10]) * ((ms0 && ms0.vol) || 1), q]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 10).map(function (e) { return e[1]; }); pose.detail = false; }
    if (pose.handM) { var hm = M4.mul(W, pose.handM); pose.handW = [hm[12], hm[13], hm[14]]; pose.handMW = hm; } else { pose.handW = null; pose.handMW = null; }
    for (var i = 0; i < L.length; i++) {
      var p = L[i], mesh = R.meshCache[p[0]];
      if (!mesh) continue;
      var c = p[2], lu = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11), dq = (p[3] > 0 || (c[3] || 0) > 0) ? 0 : (TOY ? -0.12 : 0.14);   // (v181: the toy look - a little richer colour, not less)   // (painted shells a touch less saturated and lighter-handed than toy plastic; lights untouched)
      TMP[0] = Math.max(0, Math.min(1, (c[0] + (lu - c[0]) * dq) * (1 - Math.max(0, dq) * 0.3))); TMP[1] = Math.max(0, Math.min(1, (c[1] + (lu - c[1]) * dq) * (1 - Math.max(0, dq) * 0.3))); TMP[2] = Math.max(0, Math.min(1, (c[2] + (lu - c[2]) * dq) * (1 - Math.max(0, dq) * 0.3)));
      var mt = p[4];   // (polished metal and a gloss shell where the renderer has them; v479, photo-real: painted shells, brushed metal, wool, cotton, leather, rubber and the visor's glass, each shaded as itself)
      if (TOY) mt = mt === 9 ? 29 : mt === 0 ? 28 : mt === 51 ? 10 : mt > 46.5 && mt < 50.5 ? 28 : mt;
      else if (REAL && PBR) mt = mt === 0 ? 45 : mt === 9 ? 46 : mt;
      else if (GLOSS) mt = mt === 9 ? 25 : mt === 0 || (mt > 46.5 && mt < 50.5) ? 26 : mt === 51 ? 10 : mt;
      else if (mt > 46.5 && mt < 50.5) mt = 0; else if (mt === 51) mt = 10;
      R.draw(mesh, M4.mul(W, p[1]), TMP, Math.max(p[3], c[3] || 0), mt);
    }
    // the cartoon ink line round the robot: each body part drawn again a little larger, inside out, in a dark ink
    var inkA = R.env && !REAL ? Math.max(R.env.ink || 0, TOY ? 0.22 : 0) : 0;   // (v181: the characters keep a fine ink line in every style)
    if (!shadowPass && pose.detail && R.cullFront && inkA > 0.05) {
      R.cullFront(true);
      for (var k = 0; k < L.length; k++) { var q = L[k], ms = R.meshCache[q[0]]; if (!ms || q[3] > 0 || (q[2][3] || 0) > 0) continue;
        var m = q[1], sz = Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]), Math.hypot(m[8], m[9], m[10])); if (sz < 0.07) continue;
        var g = 1 + Math.min(0.12, 0.035 / sz) * Math.min(1, inkA / 0.3); R.draw(ms, M4.mul(W, M4.mul(m, M4.trs(0, 0, 0, 0, g, g, g))), INK, 1, q[4] > 44.5 ? 0 : q[4]); }
      R.cullFront(false);
    }
  }
  var INK = [0.09, 0.08, 0.12, 1];
  function init(R) {
    R.prim('box', P.box()); R.prim('sphere', P.sphere(14)); R.prim('cyl', P.cyl(18)); R.prim('cone', P.cone(14)); R.prim('torus', P.torus(22, 0.12)); R.prim('octa', P.octa());
    R.prim('disc', P.cyl(24, 1, 1, true));
    R.prim('sph', P.sphere(26));
    R.prim('rbox', rbox(0.22)); R.prim('rboxS', rbox(0.08)); R.prim('rboxP', rbox(0.42)); R.prim('tcyl', P.cyl(22, 0.74, 1, true));
    R.prim('arc', arc(-Math.PI + 0.55, -0.55, 0.09));
    CAPS.forEach(function (c) { R.prim('cap' + c, capsule(c)); });
    if (BC.Sculpt) BC.Sculpt.build(R);   // (v479: the sculpted bodies, where js/sculpt.js is loaded)
  }

  // (v197) a person's look from a seed: pupils in the ERGS uniform (navy blazer piped in red, white shirt, striped tie, grey trousers or
  //  a navy skirt with navy tights), teachers in their own clothes; skin, hair and build varied
  var SKINS = ['#f2cdb3', '#ecc0a2', '#e3b294', '#d9a283', '#c98d6b', '#a8704f', '#7e4f36'], SKW = [3, 4, 4, 3, 1.2, 0.6, 0.4];
  var HAIRS = ['#1e1612', '#2f2119', '#4a3020', '#6b4a2e', '#8a6239', '#b58a52', '#d4b47a', '#8c3a1e', '#a9a39a', '#d8d4cc'];
  function rng(seed) { var a = seed * 9301 + 49297; return function () { a = (a * 9301 + 49297) % 233280; return a / 233280; }; }
  function pickW(r, arr, w) { var sum = w.reduce(function (p, q) { return p + q; }, 0), u = r() * sum; for (var i = 0; i < arr.length; i++) { u -= w[i]; if (u <= 0) return arr[i]; } return arr[arr.length - 1]; }
  function person(seed, kind, fem) {
    var r = rng(Math.floor(seed * 1000) + 7), L = { human: true, fem: fem, skin: pickW(r, SKINS, SKW), eyes: pickW(r, ['#4b3424', '#2e5d8a', '#3f6b3a', '#6b5a44', '#2a2a2a'], [4, 3, 2, 2, 1]) };
    var adult = kind === 'teacher', grey = adult && r() < 0.22;
    L.hairCol = grey ? pickW(r, HAIRS.slice(8), [1, 1]) : pickW(r, HAIRS.slice(0, 8), [3, 4, 4, 3, 2, 1.5, 1.2, 0.8]);
    L.hair = fem ? pickW(r, ['long', 'bob', 'ponytail', 'bun', 'curly'], adult ? [3, 3, 2, 2, 1] : [4, 1.5, 4, 1.5, 0.8]) : pickW(r, ['short', 'crop', 'receding', 'bald', 'curly'], adult ? [4, 2, 2, 1, 0.6] : [6, 3, 0, 0, 1]);
    L.h = adult ? (fem ? 1.6 + r() * 0.14 : 1.72 + r() * 0.14) : (fem ? 1.52 + r() * 0.16 : 1.55 + r() * 0.24);
    if (kind === 'pupil') { L.jacket = true; L.top = '#1b2142'; L.trim = '#c8202f'; L.crest = '#7a1428'; L.shirt = '#f4f4f2'; L.tie = '#1b2142'; L.tieStripe = '#c8202f'; L.shoes = '#121214';
      if (fem) { L.skirt = '#1d2244'; L.tights = '#1f2440'; } else L.legs = '#5a5e65'; }
    else if (kind === 'teacher') {
      L.glasses = r() < 0.3; L.beard = !fem && r() < 0.25;
      var o = fem ? pickW(r, ['blazer', 'cardigan', 'blouse'], [3, 3, 3]) : pickW(r, ['suit', 'shirtTie', 'jumper'], [3, 4, 2]);
      var JK = ['#2b3442', '#3a3f47', '#1f2a40', '#4a3b33', '#5a5e66', '#283a2f'], SH = ['#f4f4f2', '#dbe7f3', '#e9e1d3', '#c9d7e6', '#f2d6dc'], BL = ['#7b2d3b', '#2f5d7c', '#3d6b5a', '#c58a3e', '#5a4b7a', '#9aa3ad', '#e7e2d6'];
      if (o === 'suit') { L.jacket = true; L.top = JK[Math.floor(r() * JK.length)]; L.legs = L.top; L.shirt = SH[Math.floor(r() * SH.length)]; L.tie = BL[Math.floor(r() * 5)]; }
      else if (o === 'shirtTie') { L.top = SH[Math.floor(r() * SH.length)]; L.tie = BL[Math.floor(r() * 5)]; L.collar = true; L.legs = pickW(r, ['#2b2f36', '#4a4f57', '#6b5a45', '#2f3a4f'], [3, 2, 1, 2]); }
      else if (o === 'jumper') { L.top = pickW(r, ['#2f3a4f', '#5a2f35', '#3d5a46', '#6b6f75', '#2b2b2e'], [2, 1, 1, 1, 1]); L.collar = true; L.vneck = 'shirt'; L.shirt = SH[Math.floor(r() * SH.length)]; L.legs = pickW(r, ['#2b2f36', '#4a4f57', '#6b5a45'], [3, 2, 1]); }
      else if (o === 'blazer') { L.jacket = true; L.top = JK[Math.floor(r() * JK.length)]; L.shirt = BL[Math.floor(r() * BL.length)]; if (r() < 0.45) L.skirt = L.top, L.tights = '#2a2a30'; else L.legs = L.top; }
      else if (o === 'cardigan') { L.cardigan = true; L.top = BL[Math.floor(r() * BL.length)]; L.shirt = SH[Math.floor(r() * SH.length)]; if (r() < 0.5) L.skirt = pickW(r, ['#2b2f36', '#4a3b33', '#2f3a4f'], [1, 1, 1]), L.tights = '#2a2a30'; else L.legs = '#2b2f36'; }
      else { L.top = BL[Math.floor(r() * BL.length)]; L.vneck = 'skin'; if (r() < 0.5) L.skirt = '#2b2f36', L.tights = '#2a2a30'; else L.legs = '#2b2f36'; }
      L.shoes = pickW(r, ['#121214', '#3a2618', '#2b2b2e'], [3, 2, 1]);
    }
    return L;
  }
  // (v249) a robot at a machine in the fitness suite: the pose for each, moving with time t - the caller adds where and which way
  //  tread: running on the belt; cross: the cross-trainer's pedals and handles; bike: pedalling, hands on the bars; bench: on its
  //  back pressing the bar (feet up on the bench's end); curl: seated dumbbell curls; press: the multi-gym's chest press; pull: the
  //  lat pulldown; row: the rowing stroke. 'p' is how far through the lift (0 - 1), for the caller's bar or handles
  function exercise(kind, t, pin) {
    var ph, p, q;
    switch (kind) {
      case 'tread': return { walk: 1.35 };
      case 'cross': ph = t * 5.2; return { walk: 0.55, arms: [[-0.95 + 0.38 * Math.sin(ph), 0.12, -0.9], [-0.95 - 0.38 * Math.sin(ph), 0.12, -0.9]] };
      case 'bike': ph = t * 6.5; return { sit: true, legs: [[-1.2 + 0.32 * Math.sin(ph), 1.05 + 0.5 * Math.cos(ph)], [-1.2 - 0.32 * Math.sin(ph), 1.05 - 0.5 * Math.cos(ph)]], arms: [[-1.15, 0.12, -0.35], [-1.15, 0.12, -0.35]] };
      case 'bench': p = 0.5 + 0.5 * Math.sin(t * 1.9); return { p: p, legs: [[-0.3, 1.87], [-0.3, 1.87]], arms: [[-1.57 + (1 - p) * 0.45, 0.08 + (1 - p) * 0.95, -(1 - p) * 1.45], [-1.57 + (1 - p) * 0.45, 0.08 + (1 - p) * 0.95, -(1 - p) * 1.45]] };
      case 'curl': ph = t * 2.4; q = [0.5 + 0.5 * Math.sin(ph), 0.5 - 0.5 * Math.sin(ph)]; return { sit: true, p: q[0], arms: [[-0.05 - 0.25 * q[0], 0.12, -0.25 - 2.0 * q[0]], [-0.05 - 0.25 * q[1], 0.12, -0.25 - 2.0 * q[1]]] };
      case 'press': p = 0.5 + 0.5 * Math.sin(t * 1.8); return { sit: true, p: p, arms: [[-1.45 + (1 - p) * 0.35, 0.15 + (1 - p) * 0.55, -(1 - p) * 1.4], [-1.45 + (1 - p) * 0.35, 0.15 + (1 - p) * 0.55, -(1 - p) * 1.4]] };
      case 'pull': p = 0.5 + 0.5 * Math.sin(t * 1.7); return { sit: true, p: p, arms: [[-2.95 + p * 1.6, 0.25 + p * 0.35, -0.15 - p * 1.6], [-2.95 + p * 1.6, 0.25 + p * 0.35, -0.15 - p * 1.6]] };
      case 'row': ph = t * 2.6; p = pin != null ? pin : 0.5 + 0.5 * Math.sin(ph); return { sit: true, p: p, legs: [[-1.75 + p * 0.3, 2.1 - p * 2.0], [-1.75 + p * 0.3, 2.1 - p * 2.0]], arms: [[-1.45 + p * 0.95, 0.1, -p * 1.5], [-1.45 + p * 0.95, 0.1, -p * 1.5]] };
    }
    return {};
  }
  BC.Char = { OPTIONS: OPTIONS, defaultLook: defaultLook, draw: draw, init: init, parts: parts, person: person, humanParts: humanParts, exercise: exercise };
})();
