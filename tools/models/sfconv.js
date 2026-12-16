/* In-browser model converter (v332): run in a page that may fetch the model's files (Sketchfab, while signed in; Poly Haven).
   window.__cv(src, opt) -> { tris, verts, bbox, b64 }   (b64: gzip of the packed mesh, base64)
   src: { glb: url } or { gltf: url, files: { 'relative/path': url } }
   opt: { anim: index or name (optional), t: seconds into it, maxTex: 512 }
   The packed mesh: 'BCM1', nv (u32), ni (u32), bbox 6 x f32, then nv x (u16 x3 position in the bbox, i8 x3 normal, u8 x3 colour sRGB),
   padded to 4, then ni x u32 index. Textures are sampled at each vertex (the model's base colour x its factor x its vertex colour);
   triangles cut out by an alpha mask are dropped. Skinned meshes are posed at their rest pose, or at opt.t into opt.anim. */
window.__cv = async function (src, opt) {
  opt = opt || {};
  var json, BIN = [], base = src.gltf || src.glb;
  function rel(u) { if (src.files && src.files[u]) return src.files[u]; if (src.files && src.files[decodeURIComponent(u)]) return src.files[decodeURIComponent(u)]; return new URL(u, base).href; }
  if (src.glb) {
    var ab = await (await fetch(src.glb)).arrayBuffer(), dv = new DataView(ab);
    if (dv.getUint32(0, true) !== 0x46546C67) throw new Error('not a GLB');
    var off = 12; while (off < ab.byteLength) { var len = dv.getUint32(off, true), ty = dv.getUint32(off + 4, true);
      if (ty === 0x4E4F534A) json = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, off + 8, len))); else if (ty === 0x004E4942) BIN.push(ab.slice(off + 8, off + 8 + len));
      off += 8 + len; }
  } else json = await (await fetch(src.gltf)).json();
  var ext = (json.extensionsRequired || []); if (ext.indexOf('KHR_draco_mesh_compression') >= 0 || ext.indexOf('EXT_meshopt_compression') >= 0) throw new Error('compressed mesh: ' + ext.join(','));
  var bufs = []; for (var i = 0; i < (json.buffers || []).length; i++) { var b = json.buffers[i]; bufs.push(b.uri ? (b.uri.indexOf('data:') === 0 ? await (await fetch(b.uri)).arrayBuffer() : await (await fetch(rel(b.uri))).arrayBuffer()) : BIN[0]); }
  function bview(i) { var v = json.bufferViews[i]; return { buf: bufs[v.buffer], off: v.byteOffset || 0, len: v.byteLength, stride: v.byteStride || 0 }; }
  var NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }, CS = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
  function acc(i) { var a = json.accessors[i], n = NC[a.type], cnt = a.count, out = new Float32Array(cnt * n); if (a.bufferView === undefined) return { a: out, n: n, cnt: cnt };
    var v = bview(a.bufferView), dv = new DataView(v.buf), cs = CS[a.componentType], st = v.stride || cs * n, o0 = v.off + (a.byteOffset || 0);
    for (var k = 0; k < cnt; k++) for (var c = 0; c < n; c++) { var o = o0 + k * st + c * cs, x;
      switch (a.componentType) { case 5126: x = dv.getFloat32(o, true); break; case 5125: x = dv.getUint32(o, true); break; case 5123: x = dv.getUint16(o, true); if (a.normalized) x /= 65535; break;
        case 5122: x = dv.getInt16(o, true); if (a.normalized) x = Math.max(x / 32767, -1); break; case 5121: x = dv.getUint8(o); if (a.normalized) x /= 255; break; case 5120: x = dv.getInt8(o); if (a.normalized) x = Math.max(x / 127, -1); break; }
      out[k * n + c] = x; }
    return { a: out, n: n, cnt: cnt }; }
  // images: decoded once, kept small for sampling
  var IM = []; async function img(i) { if (IM[i]) return IM[i]; var im = json.images[i], blob;
    if (im.bufferView !== undefined) { var v = bview(im.bufferView); blob = new Blob([new Uint8Array(v.buf, v.off, v.len)], { type: im.mimeType || 'image/png' }); } else blob = await (await fetch(rel(im.uri))).blob();
    var bm = await createImageBitmap(blob), M = opt.maxTex || 512, s = Math.min(1, M / Math.max(bm.width, bm.height)), w = Math.max(1, Math.round(bm.width * s)), h = Math.max(1, Math.round(bm.height * s));
    var cv = new OffscreenCanvas(w, h), cx = cv.getContext('2d'); cx.drawImage(bm, 0, 0, w, h); IM[i] = { w: w, h: h, d: cx.getImageData(0, 0, w, h).data }; return IM[i]; }
  function samp(T, u, v) { var x = ((u % 1) + 1) % 1, y = ((v % 1) + 1) % 1, i = (Math.min(T.h - 1, Math.floor(y * T.h)) * T.w + Math.min(T.w - 1, Math.floor(x * T.w))) * 4; return [T.d[i] / 255, T.d[i + 1] / 255, T.d[i + 2] / 255, T.d[i + 3] / 255]; }
  // matrices (column-major 4x4)
  function mul(a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
  function trs(t, q, s) { var x = q[0], y = q[1], z = q[2], w = q[3], sx = s[0], sy = s[1], sz = s[2];
    return new Float32Array([(1 - 2 * (y * y + z * z)) * sx, (2 * (x * y + z * w)) * sx, (2 * (x * z - y * w)) * sx, 0, (2 * (x * y - z * w)) * sy, (1 - 2 * (x * x + z * z)) * sy, (2 * (y * z + x * w)) * sy, 0,
      (2 * (x * z + y * w)) * sz, (2 * (y * z - x * w)) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, t[0], t[1], t[2], 1]); }
  var N = json.nodes || [], P = N.map(function (n) { return { t: (n.translation || [0, 0, 0]).slice(), r: (n.rotation || [0, 0, 0, 1]).slice(), s: (n.scale || [1, 1, 1]).slice(), m: n.matrix }; });
  // a pose from an animation, if asked for
  var AN = json.animations || [], ai = typeof opt.anim === 'string' ? AN.findIndex(function (a) { return a.name === opt.anim; }) : opt.anim;
  if (ai != null && ai >= 0 && AN[ai]) { var A = AN[ai];
    A.channels.forEach(function (ch) { var sm = A.samplers[ch.sampler], ti = acc(sm.input).a, vo = acc(sm.output), p = P[ch.target.node]; if (!p || !/translation|rotation|scale/.test(ch.target.path)) return;
      var t = Math.max(ti[0], Math.min(ti[ti.length - 1], opt.t || 0)), k = 0; while (k + 1 < ti.length && ti[k + 1] < t) k++; var k1 = Math.min(k + 1, ti.length - 1), f = k1 > k ? (t - ti[k]) / (ti[k1] - ti[k]) : 0;
      var n = vo.n, cub = sm.interpolation === 'CUBICSPLINE', g = function (j) { var o = cub ? (j * 3 + 1) * n : j * n; return Array.prototype.slice.call(vo.a, o, o + n); }, a = g(k), b = g(k1), r;
      if (sm.interpolation === 'STEP') r = a; else if (ch.target.path === 'rotation') { var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; if (d < 0) b = b.map(function (x) { return -x; }); r = a.map(function (x, i) { return x + (b[i] - x) * f; }); var l = Math.hypot(r[0], r[1], r[2], r[3]) || 1; r = r.map(function (x) { return x / l; }); }
      else r = a.map(function (x, i) { return x + (b[i] - x) * f; });
      p.m = null; p[ch.target.path === 'translation' ? 't' : ch.target.path === 'rotation' ? 'r' : 's'] = r; }); }
  var WM = []; function walk(i, pm) { var p = P[i], l = p.m ? new Float32Array(p.m) : trs(p.t, p.r, p.s), m = pm ? mul(pm, l) : l; WM[i] = m; (N[i].children || []).forEach(function (c) { walk(c, m); }); }
  var sc = json.scenes ? json.scenes[json.scene || 0] : { nodes: N.map(function (_, i) { return i; }) }; sc.nodes.forEach(function (r) { walk(r, null); });
  var POS = [], NRM = [], COL = [], IDX = [], tris = 0, dropped = 0;
  for (var ni = 0; ni < N.length; ni++) { var node = N[ni]; if (node.mesh === undefined || !WM[ni]) continue; var mesh = json.meshes[node.mesh], skin = node.skin !== undefined ? json.skins[node.skin] : null, JM = null;
    if (skin) { var ib = skin.inverseBindMatrices !== undefined ? acc(skin.inverseBindMatrices).a : null; JM = skin.joints.map(function (j, k) { return ib ? mul(WM[j], ib.subarray(k * 16, k * 16 + 16)) : WM[j]; }); }
    for (var pi = 0; pi < mesh.primitives.length; pi++) { var pr = mesh.primitives[pi]; if (pr.mode !== undefined && pr.mode !== 4) continue; var at = pr.attributes; if (at.POSITION === undefined) continue;
      var pos = acc(at.POSITION), nrm = at.NORMAL !== undefined ? acc(at.NORMAL) : null, uv = null, col = at.COLOR_0 !== undefined ? acc(at.COLOR_0) : null, J = null, Wt = null;
      var mat = pr.material !== undefined ? json.materials[pr.material] : {}, pbr = mat.pbrMetallicRoughness || {}, fac = pbr.baseColorFactor || [1, 1, 1, 1], tex = null, cut = mat.alphaMode === 'MASK' ? (mat.alphaCutoff != null ? mat.alphaCutoff : 0.5) : mat.alphaMode === 'BLEND' ? 0.35 : -1;
      var sg = mat.extensions && mat.extensions.KHR_materials_pbrSpecularGlossiness; if (sg) { fac = sg.diffuseFactor || fac; if (sg.diffuseTexture) pbr = { baseColorTexture: sg.diffuseTexture }; }
      if (pbr.baseColorTexture) { var tx = json.textures[pbr.baseColorTexture.index], si = tx.source !== undefined ? tx.source : (tx.extensions && (tx.extensions.EXT_texture_webp || tx.extensions.KHR_texture_basisu || {}).source);
        if (si !== undefined) { try { tex = await img(si); } catch (e) { tex = null; } } var tcs = pbr.baseColorTexture.texCoord || 0; if (at['TEXCOORD_' + tcs] !== undefined) uv = acc(at['TEXCOORD_' + tcs]); }
      if (skin && at.JOINTS_0 !== undefined) { J = acc(at.JOINTS_0); Wt = acc(at.WEIGHTS_0); }
      var M = WM[ni], v0 = POS.length / 3, nv = pos.cnt, alpha = new Float32Array(nv);
      for (var k = 0; k < nv; k++) { var x = pos.a[k * 3], y = pos.a[k * 3 + 1], z = pos.a[k * 3 + 2], nx = nrm ? nrm.a[k * 3] : 0, ny = nrm ? nrm.a[k * 3 + 1] : 1, nz = nrm ? nrm.a[k * 3 + 2] : 0, m = M;
        if (J) { m = new Float32Array(16); for (var q = 0; q < 4; q++) { var w = Wt.a[k * 4 + q]; if (!w) continue; var jm = JM[J.a[k * 4 + q]]; for (var e = 0; e < 16; e++) m[e] += jm[e] * w; } }
        POS.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
        var tnx = m[0] * nx + m[4] * ny + m[8] * nz, tny = m[1] * nx + m[5] * ny + m[9] * nz, tnz = m[2] * nx + m[6] * ny + m[10] * nz, nl = Math.hypot(tnx, tny, tnz) || 1; NRM.push(tnx / nl, tny / nl, tnz / nl);
        var c = [fac[0], fac[1], fac[2], fac[3]]; if (tex && uv) { var s = samp(tex, uv.a[k * 2], uv.a[k * 2 + 1]); c = [c[0] * s[0], c[1] * s[1], c[2] * s[2], c[3] * s[3]]; }
        if (col) { c[0] *= col.a[k * col.n]; c[1] *= col.a[k * col.n + 1]; c[2] *= col.a[k * col.n + 2]; if (col.n > 3) c[3] *= col.a[k * col.n + 3]; }
        alpha[k] = c[3]; COL.push(Math.round(Math.min(1, c[0]) * 255), Math.round(Math.min(1, c[1]) * 255), Math.round(Math.min(1, c[2]) * 255)); }
      var ix = pr.indices !== undefined ? acc(pr.indices).a : null, nt = ix ? ix.length / 3 : nv / 3;
      for (var t = 0; t < nt; t++) { var a0 = ix ? ix[t * 3] : t * 3, a1 = ix ? ix[t * 3 + 1] : t * 3 + 1, a2 = ix ? ix[t * 3 + 2] : t * 3 + 2;
        if (cut >= 0 && (alpha[a0] + alpha[a1] + alpha[a2]) / 3 < cut) { dropped++; continue; } IDX.push(v0 + a0, v0 + a1, v0 + a2); tris++; } } }
  var nvT = POS.length / 3, bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (var k = 0; k < nvT; k++) for (var c = 0; c < 3; c++) { bb[c] = Math.min(bb[c], POS[k * 3 + c]); bb[c + 3] = Math.max(bb[c + 3], POS[k * 3 + c]); }
  var stride = 12, vb = nvT * stride, pad = (4 - (vb % 4)) % 4, out = new ArrayBuffer(4 + 8 + 24 + vb + pad + IDX.length * 4), dv = new DataView(out), o = 0;
  [66, 67, 77, 49].forEach(function (ch) { dv.setUint8(o++, ch); }); dv.setUint32(o, nvT, true); o += 4; dv.setUint32(o, IDX.length, true); o += 4; bb.forEach(function (x) { dv.setFloat32(o, x, true); o += 4; });
  for (var k = 0; k < nvT; k++) { for (var c = 0; c < 3; c++) { var span = bb[c + 3] - bb[c] || 1; dv.setUint16(o, Math.round((POS[k * 3 + c] - bb[c]) / span * 65535), true); o += 2; }
    for (c = 0; c < 3; c++) dv.setInt8(o++, Math.round(NRM[k * 3 + c] * 127)); for (c = 0; c < 3; c++) dv.setUint8(o++, COL[k * 3 + c]); }
  o += pad; IDX.forEach(function (x) { dv.setUint32(o, x, true); o += 4; });
  var gz = await new Response(new Blob([out]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(), u8 = new Uint8Array(gz), bs = '';
  for (var k = 0; k < u8.length; k += 0x8000) bs += String.fromCharCode.apply(null, u8.subarray(k, k + 0x8000));
  window.__cvOut = btoa(bs);
  return { tris: tris, verts: nvT, dropped: dropped, bbox: bb.map(function (x) { return +x.toFixed(3); }), bytes: out.byteLength, gz: u8.length, b64: window.__cvOut.length, anims: AN.map(function (a) { return a.name; }) };
};
'ok'
