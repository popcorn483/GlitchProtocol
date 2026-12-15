// records every box-like piece added to any Builder during the world's build: an OBB per piece, its colour, material, faces
document.addEventListener('DOMContentLoaded', function () {
  var BP = BC.Builder.prototype, add0 = BP.add, PI = new WeakMap(), nB = 0;
  var R = window.__REC = { on: true, n: 0, cap: 1 << 20, d: new Float32Array((1 << 20) * 22), src: {} };
  function primInfo(prim) { var q = PI.get(prim); if (q) return q; var p = prim.p, n = prim.n, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], boxy = p.length >= 6;
    for (var i = 0; i < p.length; i++) for (var k = 0; k < 3; k++) { var v = p[i][k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; if (Math.abs(Math.abs(v) - 0.5) > 1e-6) boxy = false; }
    var mask = 0; if (boxy) for (i = 0; i < n.length; i++) { var a = n[i]; if (a[0] > 0.99) mask |= 1; else if (a[0] < -0.99) mask |= 2; else if (a[1] > 0.99) mask |= 4; else if (a[1] < -0.99) mask |= 8; else if (a[2] > 0.99) mask |= 16; else if (a[2] < -0.99) mask |= 32; else boxy = false; }
    q = { lo: lo, hi: hi, boxy: boxy, mask: boxy ? mask : 0 }; try { PI.set(prim, q); } catch (e) { } return q; }
  BP.add = function (prim, m, col, mat) {
    if (R.on && !R.depth && prim && prim.p && prim.p.length) {
      var own = this._parent || this; if (!own._id) { own._id = ++nB; var st = (new Error().stack || '').split('\n').slice(2, 5).map(function (s) { return s.replace(/.*\/js\//, '').replace(/\)$/, ''); }).join(' < '); R.src[own._id] = st; }
      // (the fine builder's own adds come through here again from the parent's add: count each piece once - at the builder it lands in)
      {
        var q = primInfo(prim), cx = (q.lo[0] + q.hi[0]) / 2, cy = (q.lo[1] + q.hi[1]) / 2, cz = (q.lo[2] + q.hi[2]) / 2;
        var a0 = Math.hypot(m[0], m[1], m[2]), a1 = Math.hypot(m[4], m[5], m[6]), a2 = Math.hypot(m[8], m[9], m[10]);
        if (a0 > 1e-9 && a1 > 1e-9 && a2 > 1e-9) {
          var orth = Math.abs((m[0] * m[4] + m[1] * m[5] + m[2] * m[6]) / (a0 * a1)) < 1e-3 && Math.abs((m[0] * m[8] + m[1] * m[9] + m[2] * m[10]) / (a0 * a2)) < 1e-3 && Math.abs((m[4] * m[8] + m[5] * m[9] + m[6] * m[10]) / (a1 * a2)) < 1e-3;
          if (R.n >= R.cap) { var nd = new Float32Array(R.cap * 2 * 22); nd.set(R.d); R.d = nd; R.cap *= 2; }
          var o = R.n * 22, D = R.d;
          D[o] = m[0] * cx + m[4] * cy + m[8] * cz + m[12]; D[o + 1] = m[1] * cx + m[5] * cy + m[9] * cz + m[13]; D[o + 2] = m[2] * cx + m[6] * cy + m[10] * cz + m[14];
          D[o + 3] = m[0] / a0; D[o + 4] = m[1] / a0; D[o + 5] = m[2] / a0; D[o + 6] = m[4] / a1; D[o + 7] = m[5] / a1; D[o + 8] = m[6] / a1; D[o + 9] = m[8] / a2; D[o + 10] = m[9] / a2; D[o + 11] = m[10] / a2;
          D[o + 12] = a0 * (q.hi[0] - q.lo[0]) / 2; D[o + 13] = a1 * (q.hi[1] - q.lo[1]) / 2; D[o + 14] = a2 * (q.hi[2] - q.lo[2]) / 2;
          D[o + 15] = col ? col[0] : 0; D[o + 16] = col ? col[1] : 0; D[o + 17] = col ? col[2] : 0; D[o + 18] = mat === undefined ? this.mat : mat;
          D[o + 19] = own._id; D[o + 20] = (q.boxy && orth) ? q.mask : 0; D[o + 21] = (this === own ? 0 : 1) + (orth ? 0 : 2) + (q.boxy ? 0 : 4);
          R.n++;
        }
      }
    }
    R.depth = (R.depth || 0) + 1; try { return add0.call(this, prim, m, col, mat); } finally { R.depth--; }
  };
});
