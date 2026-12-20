/* Furniture and fittings from free model libraries (v333): school chairs, desks, computers, lockers, bins, a water cooler, extinguishers ...
   The models are packed by tools/models/build.py into data/props.js (their meshes) and data/props_atlas.* (their textures, drawn by the
   engine's "model" material from a third atlas). Each kind is drawn in one instanced call per 16 m square of the school: near you the
   model, further off the game's own simpler shape (where it has one) - the switch made square by square, so the two never overlap.
   The rest of the game asks: BC.PROPSYS.has(key) - is there a model; .put(key, x, y, z, a, scale, far) - one here (a: M4.trs's turn,
   the model's +x facing (cos a, -sin a)); .far(name, builder) - the simpler shape for further off. */
(function (BC) {
  'use strict';
  var Q = {}, FAR = {}, FQ = {}, MESH = {}, INST = {}, FINST = {}, R = null, ready = false, atlasOK = false, CELL = 16;
  var TOUCH = !!(window.matchMedia && window.matchMedia('(hover: none)').matches), NEAR = TOUCH ? 10 : 24, OUTK = { bench: 1, picnic: 1, wheelies: 1, bikerack: 1, picnic2: 1, lifebuoy: 1, tyre: 1, lpg: 1, trashbag: 1, cctv: 1, aircon: 1, utilbox: 1, manhole: 1, walllamp: 1, hosereel: 1, boulder: 1, chalkboard: 1, streetbench: 1 }, NEARK = {};
  function isOut(k) { return OUTK[k] || /^(car|van|coach)/.test(k); }
  function LVL(o) { return Math.max(0, Math.min(6, Math.floor((o[1] + 4.36) / 4.15))); }   // (v375: an indoor piece's storey - the walls and floors hide it: js/engine.js occHid)   // (outside: seen from further off, and casting shadows)
  // (vehicles come in many colours, each its own mesh: they are sorted into 32 m squares rather than 16 m ones, near and far alike, so a car
  //  park costs a few draw calls a colour, not one for every little square it covers)
  function cellOf(k) { return /^(car|van|coach)/.test(k) ? 32 : CELL; }
  BC.PROPSYS = {
    has: function (key) { var P = BC.PROPMODELS && BC.PROPMODELS[key]; return !!(P && (P.len || (P.of && BC.PROPMODELS[P.of] && BC.PROPMODELS[P.of].len))); },
    put: function (key, x, y, z, a, s, far) { (Q[key] = Q[key] || []).push([x, y, z, s || 1, a || 0, 1, 2]); if (far) (FQ[far] = FQ[far] || []).push([x, y, z, s || 1, a || 0, 1, 2]); },
    far: function (name, b) { if (!FAR[name]) FAR[name] = b; },
    size: function (key) { var P = BC.PROPMODELS && BC.PROPMODELS[key]; return P ? P.size : null; },
    count: function () { var o = {}; for (var k in Q) o[k] = Q[k].length; return o; },
    list: function (key) { return Q[key] || []; },
    mesh: function (key) { return MESH[key] || null; },   // (a model's own mesh, once loaded - for things drawn one at a time, like the cars on the drive)
    near: function (key, touch, desk) { NEARK[key] = TOUCH ? touch : desk; },   // (how near a kind shows its model rather than its simpler shape)
    load: function (key) { if (!(key in Q)) Q[key] = []; }   // (load a model with none placed - drawn by whoever asks for its mesh)
  };
  function decode(P0, textured, BIN) {
    // (a second colour of a model shares its mesh: its paint recoloured, or its paint's picture cells swapped for its own)
    var P = P0.of ? BC.PROPMODELS[P0.of] : P0, PAINT = P0.paint, SW = P0.swap || [];
    var u8 = new Uint8Array(BIN, P.off, P.len), i;
    var dv = new DataView(BIN, P.off, P.len), nv = dv.getUint32(4, true), ni = dv.getUint32(8, true), bb = [], o = 12; for (i = 0; i < 6; i++) { bb.push(dv.getFloat32(o, true)); o += 4; }
    var ST = 17, vo = o; o += nv * ST; o += (4 - o % 4) % 4; var big = nv >= 65536, fin = P.finish == null ? 0.3 : P.finish;
    var p = new Float32Array(ni * 3), n = new Float32Array(ni * 3), c = new Float32Array(ni * 4), m = new Float32Array(ni);
    for (var k = 0; k < ni; k++) { var v = big ? dv.getUint32(o + k * 4, true) : dv.getUint16(o + k * 2, true), b = vo + v * ST;
      for (var a = 0; a < 3; a++) { p[k * 3 + a] = bb[a] + dv.getUint16(b + a * 2, true) / 65535 * (bb[a + 3] - bb[a]); n[k * 3 + a] = dv.getInt8(b + 6 + a) / 127; }
      var fl = u8[b + 16];   // (1: its own texture; 2: car paint, glossy; 0: plain, satin)
      if (textured && fl === 1) { var tu = dv.getUint16(b + 9, true) / 65535, tv = dv.getUint16(b + 11, true) / 65535;
        for (var q = 0; q < SW.length; q++) { var w = SW[q]; if (tu >= w[0] - 1e-4 && tu <= w[0] + w[2] + 1e-4 && tv >= w[1] - 1e-4 && tv <= w[1] + w[3] + 1e-4) { tu += w[4] - w[0]; tv += w[5] - w[1]; break; } }
        c[k * 4] = tu; c[k * 4 + 1] = tv; c[k * 4 + 2] = fin; m[k] = 39; }
      else if (fl === 2 && PAINT) { c[k * 4] = PAINT[0]; c[k * 4 + 1] = PAINT[1]; c[k * 4 + 2] = PAINT[2]; m[k] = BC.MAT.gloss || 33; }
      else { c[k * 4] = u8[b + 13] / 255; c[k * 4 + 1] = u8[b + 14] / 255; c[k * 4 + 2] = u8[b + 15] / 255; m[k] = fl === 2 ? (BC.MAT.gloss || 33) : fl === 1 ? (fin > 0.5 ? 9 : 33) : 33; }
      c[k * 4 + 3] = 0; }
    return { p: p, n: n, c: c, m: m, count: ni }; }
  // (v333) outside: by the doors out of the school, benches with a bin beside them on the paving, two rows of Sheffield cycle stands,
  //  a set of wheelie bins against a back wall, and picnic tables out on the lawns - each only on open, level ground of the right kind,
  //  clear of the doorway's approach, of anything standing there and of the water; each gets its own collider
  function outdoor(W) {
    var PS = BC.PROPSYS, cols = W.cols, D = (W.doors && W.doors.list) || [], placed = [], n = {};
    if (!cols || !W.groundAt || !W.inFoot) return n;
    function g(x, z) { return W.groundAt(x, z); }
    function clear(x, z, r, y) { if (W.inFoot(x, z) || (W.waterDist && W.waterDist(x, z) < 1.5)) return false; var g0 = g(x, z);
      for (var k = 0; k < 4; k++) { var ax = x + Math.cos(k * 1.5708) * r, az = z + Math.sin(k * 1.5708) * r; if (W.inFoot(ax, az) || Math.abs(g(ax, az) - g0) > 0.12) return false; }
      for (var dx = -1; dx <= 1; dx++) for (var dz = -1; dz <= 1; dz++) { var L = cols.near(x + dx * r, z + dz * r);
        for (var i = 0; i < L.length; i++) { var c = L[i]; if (c.kind === 3 || c.kind === 5 || c.kind === 6 || c.y1 < g0 + 0.05 || c.y0 > g0 + 1.8) continue; var l = cols.local(c, x, z); if (Math.abs(l[0]) <= c.hw + r && Math.abs(l[1]) <= c.hd + r) return false; } }
      if (BC.PITCHES && BC.PITCHES.some(function (p) { return Math.hypot(x - p.x, z - p.z) < Math.max(p.X || 0, p.Z || 0) + 3; })) return false;
      return !placed.some(function (q) { return Math.hypot(q[0] - x, q[1] - z) < q[2] + r; }); }
    function put(key, x, z, a, r, hw, hd, h, s) { var y = g(x, z); PS.put(key, x, y, z, a, s || 1); cols.add(x, z, hw, hd, a, y, y + h, 7); placed.push([x, z, r]); n[key] = (n[key] || 0) + 1; }
    var EXT = [];
    D.forEach(function (d) { var nx = Math.sin(d.a), nz = Math.cos(d.a), i1 = W.inFoot(d.x + nx * 1.5, d.z + nz * 1.5), i2 = W.inFoot(d.x - nx * 1.5, d.z - nz * 1.5); if (i1 === i2) return;
      if (i1) { nx = -nx; nz = -nz; } if (Math.abs(d.y - g(d.x + nx * 2, d.z + nz * 2)) > 1.2) return;
      EXT.push({ x: d.x, z: d.z, nx: nx, nz: nz, ux: nz, uz: -nx, c: BC.clsAt ? BC.clsAt(d.x + nx * 2.5, d.z + nz * 2.5) : 6, ds: Math.hypot(d.x + 7.5, d.z - 12) }); });
    EXT.sort(function (a, b) { return a.ds - b.ds; });
    // (no two doors of one pair - a double door - counted twice)
    EXT = EXT.filter(function (e, i) { return !EXT.slice(0, i).some(function (f) { return Math.hypot(f.x - e.x, f.z - e.z) < 3; }); });
    function along(e, t, out) { return [e.x + e.ux * t + e.nx * out, e.z + e.uz * t + e.nz * out]; }
    var racks = 0, wheel = 0;
    EXT.forEach(function (e, k) { var aOut = Math.atan2(-e.nz, e.nx), paved = e.c !== 0 && e.c !== 3;
      if (paved && racks < 2 && PS.has('bikerack')) {   // a row of five Sheffield stands, at right angles to the wall
        [1, -1].some(function (sd) { var spots = [0, 1, 2, 3, 4].map(function (i) { return along(e, sd * (3.2 + i * 0.85), 1.3); });
          if (!spots.every(function (p) { return clear(p[0], p[1], 0.45) && clear(p[0] + e.nx * 0.8, p[1] + e.nz * 0.8, 0.4); })) return false;
          spots.forEach(function (p) { put('bikerack', p[0], p[1], aOut, 0.45, 0.24, 0.08, 0.9); }); racks++; return true; }); return; }
      if (paved && wheel < 1 && k > EXT.length / 2 && PS.has('wheelies')) {   // the wheelie bins, at a door well away from the front
        if ([1, -1].some(function (sd) { var p = along(e, sd * 3.6, 0.55); if (![-0.9, 0, 0.9].every(function (w) { return clear(p[0] + e.ux * w + e.nx * 0.1, p[1] + e.uz * w + e.nz * 0.1, 0.38); })) return false; put('wheelies', p[0], p[1], aOut, 1.3, 0.3, 1.25, 1.07); return true; })) { wheel++; return; } }
      if (k % 2 === 0 && PS.has('bench')) {   // a bench against the wall, facing out, and a bin beside it
        [1, -1].some(function (sd) { var p = along(e, sd * 2.9, 0.62), q = along(e, sd * 2.9 - 1.05, 0.62);
          if (!clear(p[0], p[1], 0.5) || !clear(p[0] + e.ux * 0.75, p[1] + e.uz * 0.75, 0.3) || !clear(p[0] - e.ux * 0.75, p[1] - e.uz * 0.75, 0.3)) return false;
          put('bench', p[0], p[1], aOut, 0.95, 0.22, 0.9, 0.55);
          if (PS.has('bin') && clear(q[0] + e.ux * sd * 2.25, q[1] + e.uz * sd * 2.25, 0.25)) { var b = along(e, sd * (2.9 + 1.2), 0.45); if (clear(b[0], b[1], 0.25)) put('bin', b[0], b[1], aOut, 0.25, 0.16, 0.16, 0.6, 1); }
          return true; }); } });
    // (picnic tables out on the grass in front of the doors, well apart)
    var PK = PS.has('picnic2') ? 'picnic2' : 'picnic', PR2 = PK === 'picnic2' ? 1.9 : 1.4;   // (v427: the timber picnic table with its benches, from Poly Haven, for the old low-poly one)
    if (PS.has(PK)) { var tries = 0, R0 = mulberry(333);
      EXT.forEach(function (e) { if ((n.picnic || 0) + (n.picnic2 || 0) >= 8) return; for (var t = 0; t < 14; t++) { tries++; var p = along(e, (R0() - 0.5) * 12, 7 + R0() * 9);
        if (BC.clsAt && BC.clsAt(p[0], p[1]) !== 0) continue; if (!clear(p[0], p[1], PR2)) continue; if (placed.some(function (q) { return Math.hypot(q[0] - p[0], q[1] - p[1]) < 14; })) continue;
        if (PK === 'picnic2') put('picnic2', p[0], p[1], Math.atan2(-e.nz, e.nx) + (R0() - 0.5) * 0.5, PR2, 1.52, 1.13, 0.8);
        else put('picnic', p[0], p[1], Math.atan2(-e.nz, e.nx) + (R0() - 0.5) * 0.5, 1.4, 0.92, 0.92, 0.9); break; } }); }
    // (v426) the courtyards: timber-and-steel benches round the open paving, each with its back to the nearer wall and facing in,
    //  well apart, clear of the ways to the doors - and a bin by every other one
    if (PS.has('streetbench')) [[-6, -104, 18], [-14, -62, 16]].forEach(function (C) {
      var cand = [], got = [];
      for (var gx = -C[2]; gx <= C[2]; gx += 1.5) for (var gz = -C[2]; gz <= C[2]; gz += 1.5) { var x = C[0] + gx, z = C[1] + gz, cl = BC.clsAt ? BC.clsAt(x, z) : 6;
        if (cl === 0 || cl === 3 || !clear(x, z, 1.7)) continue;
        if (EXT.some(function (e) { return Math.hypot(e.x - x, e.z - z) < 6.5; })) continue;
        var best = null; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { for (var t = 1; t <= 7; t += 0.5) if (W.inFoot(x + d[0] * t, z + d[1] * t)) { if (!best || t < best.t) best = { t: t, d: d }; break; } });
        if (!best || best.t < 2.0 || best.t > 4.5) continue;
        cand.push({ x: x, z: z, d: best.d, s: Math.abs(best.t - 2.6) + Math.hypot(gx, gz) * 0.02 }); }
      cand.sort(function (a, b) { return a.s - b.s; });
      cand.forEach(function (c) { if (got.length >= 4 || got.some(function (q) { return Math.hypot(q[0] - c.x, q[1] - c.z) < 9; })) return;
        var a = Math.atan2(c.d[1], -c.d[0]);   // (its seat to the room: +x away from the wall)
        put('streetbench', c.x, c.z, a, 1.7, 0.34, 1.23, 0.9); got.push([c.x, c.z]);
        if (got.length % 2 === 1 && PS.has('bin')) { var bx = c.x + c.d[1] * 1.75, bz = c.z - c.d[0] * 1.75; if (clear(bx, bz, 0.3)) put('bin', bx, bz, a, 0.3, 0.16, 0.16, 0.6, 1); } }); });
    return n; }
  function mulberry(s) { return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  BC.hooks = BC.hooks || [];
  BC.hooks.push({
    ready: function (rp) { try { R = rp.R; if (!R || !R.drawInst || !R.instX) return;
      // (the far shapes go up at once; the models when their pictures have loaded - or, if they can't, in their own colours)
      for (var f in FQ) if (FAR[f] && FQ[f].length) { FAR[f] = R.upload(FAR[f]); FINST[f] = R.uploadInst(FQ[f], cellOf(f.split('#')[0]), isOut(f.split('#')[0]) ? null : LVL); FINST[f].occ = !isOut(f.split('#')[0]); FINST[f].band = [0, 1e9]; FINST[f].maxD = TOUCH ? 90 : 160; }
      var BINB = null, imgDone = false;
      // (a kind with no simpler shape for further off: the model itself, out to 32 m on a phone, 64 m otherwise)
      function done() { if (!BINB || !imgDone) return; for (var k in Q) { var P = BC.PROPMODELS && BC.PROPMODELS[k]; if (!BC.PROPSYS.has(k)) continue; try { MESH[k] = R.upload(decode(P, atlasOK, BINB)); if (!Q[k].length) continue; var nk = NEARK[k] || NEAR, hf = Object.keys(FINST).some(function (f) { return f.split('#')[0] === k; }); INST[k] = R.uploadInst(Q[k], cellOf(k), isOut(k) ? null : LVL); INST[k].occ = !isOut(k); INST[k].band = hf ? [0, nk] : [0, 1e9]; INST[k].maxD = hf ? nk + cellOf(k) : isOut(k) ? (TOUCH ? 60 : 110) : (TOUCH ? 32 : 64); } catch (e) { if (window.console) console.error('props', k, e); } }
        for (var pk in BC.PROPMODELS) { var PP = BC.PROPMODELS[pk]; if (PP && PP.preload && !MESH[pk] && BC.PROPSYS.has(pk)) try { MESH[pk] = R.upload(decode(PP, atlasOK, BINB)); } catch (e) { } }   // (models drawn one at a time - the cars on the drive)
        for (var f in FINST) { var fk = f.split('#')[0]; FINST[f].band = [MESH[fk] ? (NEARK[fk] || NEAR) : 0, 1e9]; }
        BC.__props = { kinds: Object.keys(MESH), far: Object.keys(FINST), atlas: atlasOK, near: NEAR, count: BC.PROPSYS.count() }; }
      var PM = BC.PROPMODELS, A = PM && PM._atlas; ready = true; if (!PM || !PM._bin) return;
      try { BC.__outdoor = outdoor(rp.W || BC.replica.W); } catch (e) { if (window.console) console.error('props outdoor', e); }
      fetch(PM._bin).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(function (b) { BINB = b; done(); }).catch(function (e) { if (window.console) console.error('props', e); });
      if (!A) { imgDone = true; done(); return; }
      var img = new Image(), As = TOUCH && /\.jpg$/.test(A) ? A.replace(/\.jpg$/, '_s.jpg') : null;   // (v389: on a phone the atlas at half size, 2048 - a quarter of the download and of the memory to open it)
      img.onload = function () { try { var src = img; if (TOUCH && img.width > 2048) { var cv = document.createElement('canvas'); cv.width = cv.height = img.width / 2; cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); src = cv; }
          var mts = R.gl.getParameter(R.gl.MAX_TEXTURE_SIZE); if (src.width > mts) { var cv2 = document.createElement('canvas'); cv2.width = cv2.height = mts; cv2.getContext('2d').drawImage(src, 0, 0, mts, mts); src = cv2; }
          atlasOK = R.setAtlas(2, src); } catch (e) { atlasOK = false; } imgDone = true; done(); };
      img.onerror = function () { if (As && img.src.indexOf(As) >= 0) { img.src = A; return; } atlasOK = false; imgDone = true; done(); }; img.src = As || A;
    } catch (e) { if (window.console) console.error('props', e); } },
    // (indoor pieces go no further than the game's own furniture does - on a phone out in the grounds that is 30 m - and, like it, cast no
    //  shadows; the things outside are seen from further off and do)
    draw: function () { try { if (!ready) return; var fd = BC.__furnD || 75;
        for (var k in INST) { var I = INST[k]; if (!isOut(k)) I.maxD = I.band[1] > 1e8 ? Math.min(64, fd) : Math.min(I.band[1] + CELL, fd + CELL); R.drawInst(MESH[k], I); }
        for (var f in FINST) { var fk2 = f.split('#')[0]; FINST[f].maxD = isOut(fk2) ? (TOUCH ? 140 : 260) : fd; R.drawInst(FAR[f], FINST[f]); } } catch (e) { if (window.console) console.error('props', e); ready = false; } },
    shadow: function () { try { if (!ready) return; for (var k in INST) if (isOut(k)) R.drawInst(MESH[k], INST[k]); } catch (e) { ready = false; } } });
})(window.BC = window.BC || {});
