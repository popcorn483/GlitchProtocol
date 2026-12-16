#!/usr/bin/env python3
"""Turn a downloaded glTF model into a mesh the game can draw (v332).

  python3 tools/models/glb2bc.py models/src/swan.glb --key swan --length 1.5 [--yaw 90] [--pitch 0] [--roll 0]
         [--anim Swim --t 0.4] [--maxtri 3000] [--wing 0.18] [--head 0.3] [--credit "Swan by X (CC BY 4.0)"] [--url ...]

Reads a .glb, a .gltf (with its files beside it) or a Sketchfab .zip. Every texture is sampled at each vertex (the base colour x its
factor x any vertex colour), so the game needs no textures; triangles an alpha mask cuts away are dropped. A skinned model is posed at
its rest pose, or --t seconds into --anim. It is then turned so that it faces +x with +y up (--yaw/--pitch/--roll, degrees, applied
in that order after the model's own axes), set on y = 0 at its lowest point (--float: its waterline, as a fraction of its height,
for a swimmer), scaled to --length metres nose to tail, and cut to --maxtri triangles if it has more (vertex clustering).
Each vertex is tagged for the game's own motion: |z| beyond --wing (a fraction of the half-span) flaps; x beyond --head (a fraction
of the length from the front) pecks. The result goes into data/wildlife.js under --key, with its credit line.
"""
import sys, os, json, struct, zipfile, io, math, base64, argparse, re
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('--key', required=True); ap.add_argument('--length', type=float, required=True)
ap.add_argument('--yaw', type=float, default=0); ap.add_argument('--pitch', type=float, default=0); ap.add_argument('--roll', type=float, default=0)
ap.add_argument('--anim', default=None); ap.add_argument('--t', type=float, default=0); ap.add_argument('--maxtri', type=int, default=3000)
ap.add_argument('--wing', type=float, default=-1); ap.add_argument('--glide', action='store_true'); ap.add_argument('--flutter', action='store_true')
ap.add_argument('--head', type=float, default=-1); ap.add_argument('--float', type=float, default=-1)
ap.add_argument('--credit', default=''); ap.add_argument('--url', default=''); ap.add_argument('--out', default='data/wildlife.js')
ap.add_argument('--info', action='store_true', help='print the model\'s nodes, animations and size, write nothing')
ap.add_argument('--shade', type=float, default=1.0, help='scale the baked colours')
A = ap.parse_args()

# ---- read the files ----
files = {}
if A.src.lower().endswith('.zip'):
    z = zipfile.ZipFile(A.src)
    for n in z.namelist():
        if not n.endswith('/'): files[n] = z.read(n)
elif os.path.isdir(A.src):
    for r, _, fs in os.walk(A.src):
        for f in fs: files[os.path.relpath(os.path.join(r, f), A.src).replace(os.sep, '/')] = open(os.path.join(r, f), 'rb').read()
else:
    files[os.path.basename(A.src)] = open(A.src, 'rb').read()
    d = os.path.dirname(os.path.abspath(A.src))
    for r, _, fs in os.walk(d):
        for f in fs:
            k = os.path.relpath(os.path.join(r, f), d).replace(os.sep, '/')
            if k not in files and os.path.getsize(os.path.join(r, f)) < 64 << 20: files[k] = None   # (read on demand)
    files['__dir'] = d
def getf(name):
    name = name.replace('\\', '/'); from urllib.parse import unquote; cands = [name, unquote(name)]
    for c in cands:
        for k in files:
            if k == '__dir': continue
            if k == c or k.endswith('/' + c):
                if files[k] is None: files[k] = open(os.path.join(files['__dir'], k), 'rb').read()
                return files[k]
    raise SystemExit('missing file in the model: ' + name)
main = [k for k in files if k != '__dir' and re.search(r'\.(glb|gltf)$', k, re.I)]
if not main: raise SystemExit('no .glb or .gltf found')
main.sort(key=lambda k: (k.count('/'), not k.lower().endswith('.glb')))
mname = main[0]; data = getf(mname); BIN = None
if data[:4] == b'glTF':
    off = 12; J = None
    while off < len(data):
        ln, ty = struct.unpack_from('<II', data, off)
        if ty == 0x4E4F534A: J = json.loads(data[off + 8: off + 8 + ln])
        elif ty == 0x004E4942: BIN = data[off + 8: off + 8 + ln]
        off += 8 + ln
else:
    J = json.loads(data)
req = J.get('extensionsRequired', [])
if 'KHR_draco_mesh_compression' in req or 'EXT_meshopt_compression' in req: raise SystemExit('compressed meshes are not supported: ' + ','.join(req))
bufs = []
for b in J.get('buffers', []):
    if 'uri' not in b: bufs.append(BIN)
    elif b['uri'].startswith('data:'): bufs.append(base64.b64decode(b['uri'].split(',', 1)[1]))
    else: bufs.append(getf(b['uri']))
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
DT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
def acc(i):
    a = J['accessors'][i]; n = NC[a['type']]; cnt = a['count']
    if 'bufferView' not in a: return np.zeros((cnt, n), np.float32)
    v = J['bufferViews'][a['bufferView']]; dt = np.dtype(DT[a['componentType']]); cs = dt.itemsize
    st = v.get('byteStride') or cs * n; o0 = v.get('byteOffset', 0) + a.get('byteOffset', 0); buf = bufs[v['buffer']]
    raw = np.frombuffer(buf, np.uint8, count=st * (cnt - 1) + cs * n, offset=o0) if cnt else np.zeros(0, np.uint8)
    out = np.lib.stride_tricks.as_strided(np.frombuffer(raw.tobytes() + b'\0' * 8, dt), shape=(cnt, n), strides=(st, cs)).astype(np.float64)
    if a.get('normalized'):
        mx = {5120: 127, 5121: 255, 5122: 32767, 5123: 65535}[a['componentType']]; out = np.maximum(out / mx, -1)
    return out
IMC = {}
def image(i):
    if i in IMC: return IMC[i]
    im = J['images'][i]
    if 'bufferView' in im:
        v = J['bufferViews'][im['bufferView']]; b = bufs[v['buffer']][v.get('byteOffset', 0): v.get('byteOffset', 0) + v['byteLength']]
    else: b = getf(im['uri'])
    img = Image.open(io.BytesIO(b)).convert('RGBA'); s = min(1, 512 / max(img.size)); img = img.resize((max(1, int(img.width * s)), max(1, int(img.height * s))), Image.BILINEAR)
    IMC[i] = np.asarray(img).astype(np.float64) / 255; return IMC[i]
def samp(T, uv):
    h, w = T.shape[:2]; x = np.mod(uv[:, 0], 1); y = np.mod(uv[:, 1], 1)
    return T[np.minimum(h - 1, (y * h).astype(int)), np.minimum(w - 1, (x * w).astype(int))]
def trs(t, q, s):
    x, y, z, w = q; sx, sy, sz = s
    R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    M = np.eye(4); M[:3, :3] = R * np.array([sx, sy, sz]); M[:3, 3] = t; return M
N = J.get('nodes', []); P = [{'t': n.get('translation', [0, 0, 0]), 'r': n.get('rotation', [0, 0, 0, 1]), 's': n.get('scale', [1, 1, 1]), 'm': n.get('matrix')} for n in N]
AN = J.get('animations', [])
if A.info:
    print('file', mname, 'nodes', len(N), 'meshes', len(J.get('meshes', [])), 'skins', len(J.get('skins', [])))
    for k, a in enumerate(AN):
        ts = [acc(a['samplers'][c['sampler']]['input']) for c in a['channels']]; print(' anim', k, a.get('name'), 'len %.2fs' % max(float(t.max()) for t in ts))
ai = None
if A.anim is not None:
    ai = int(A.anim) if A.anim.isdigit() else next((k for k, a in enumerate(AN) if a.get('name') == A.anim), None)
    if ai is None: raise SystemExit('no animation ' + A.anim + ' (has: ' + ', '.join(str(a.get('name')) for a in AN) + ')')
if ai is not None:
    an = AN[ai]
    for ch in an['channels']:
        sm = an['samplers'][ch['sampler']]; ti = acc(sm['input'])[:, 0]; vo = acc(sm['output']); path = ch['target'].get('path'); nd = ch['target'].get('node')
        if nd is None or path not in ('translation', 'rotation', 'scale'): continue
        cub = sm.get('interpolation') == 'CUBICSPLINE'
        if cub: vo = vo.reshape(-1, 3, vo.shape[1])[:, 1, :]
        t = min(max(A.t, ti[0]), ti[-1]); k = int(np.searchsorted(ti, t, side='right') - 1); k = max(0, min(k, len(ti) - 1)); k1 = min(k + 1, len(ti) - 1)
        f = (t - ti[k]) / (ti[k1] - ti[k]) if k1 > k else 0; a, b = vo[k], vo[k1]
        if sm.get('interpolation') == 'STEP': r = a
        elif path == 'rotation':
            if np.dot(a, b) < 0: b = -b
            r = a + (b - a) * f; r = r / (np.linalg.norm(r) or 1)
        else: r = a + (b - a) * f
        P[nd]['m'] = None; P[nd]['t' if path == 'translation' else 'r' if path == 'rotation' else 's'] = list(r)
WM = {}
def walk(i, pm):
    p = P[i]; l = np.array(p['m'], float).reshape(4, 4).T if p['m'] else trs(p['t'], p['r'], p['s']); m = pm @ l if pm is not None else l; WM[i] = m
    for c in N[i].get('children', []): walk(c, m)
sc = J['scenes'][J.get('scene', 0)] if J.get('scenes') else {'nodes': list(range(len(N)))}
for r in sc['nodes']: walk(r, None)
POS, NRM, COL, IDX = [], [], [], []; nv0 = 0; dropped = 0
for ni, node in enumerate(N):
    if 'mesh' not in node or ni not in WM: continue
    mesh = J['meshes'][node['mesh']]; skin = J['skins'][node['skin']] if 'skin' in node else None; JM = None
    if skin:
        ib = acc(skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1) if 'inverseBindMatrices' in skin else None
        JM = np.array([WM[j] @ (ib[k] if ib is not None else np.eye(4)) for k, j in enumerate(skin['joints'])])
    for pr in mesh['primitives']:
        if pr.get('mode', 4) != 4: continue
        at = pr['attributes']
        if 'POSITION' not in at: continue
        pos = acc(at['POSITION']); n = len(pos); nrm = acc(at['NORMAL']) if 'NORMAL' in at else np.tile([0, 1, 0], (n, 1)).astype(float)
        mat = J['materials'][pr['material']] if 'material' in pr else {}; pbr = mat.get('pbrMetallicRoughness', {}); fac = np.array(pbr.get('baseColorFactor', [1, 1, 1, 1]), float)
        sg = mat.get('extensions', {}).get('KHR_materials_pbrSpecularGlossiness')
        if sg:
            fac = np.array(sg.get('diffuseFactor', fac), float)
            if 'diffuseTexture' in sg: pbr = {'baseColorTexture': sg['diffuseTexture']}
        cut = mat.get('alphaCutoff', 0.5) if mat.get('alphaMode') == 'MASK' else 0.35 if mat.get('alphaMode') == 'BLEND' else -1
        c = np.tile(fac, (n, 1))
        if 'baseColorTexture' in pbr:
            tx = J['textures'][pbr['baseColorTexture']['index']]; si = tx.get('source')
            if si is None: si = (tx.get('extensions', {}).get('EXT_texture_webp') or {}).get('source')
            tc = 'TEXCOORD_%d' % pbr['baseColorTexture'].get('texCoord', 0)
            if si is not None and tc in at:
                try: c = c * samp(image(si), acc(at[tc]))
                except Exception as e: print('texture skipped:', e)
        if 'COLOR_0' in at:
            vc = acc(at['COLOR_0']); c[:, :3] *= vc[:, :3]
            if vc.shape[1] > 3: c[:, 3] *= vc[:, 3]
        if skin and 'JOINTS_0' in at:
            Jn = acc(at['JOINTS_0']).astype(int); Wt = acc(at['WEIGHTS_0']); Mv = np.einsum('vk,vkij->vij', Wt, JM[Jn])
        else: Mv = np.broadcast_to(WM[ni], (n, 4, 4))
        ph = np.c_[pos, np.ones(n)]; wp = np.einsum('vij,vj->vi', Mv, ph)[:, :3]; wn = np.einsum('vij,vj->vi', Mv[:, :3, :3], nrm)
        wn /= np.maximum(np.linalg.norm(wn, axis=1, keepdims=True), 1e-9)
        ix = acc(pr['indices'])[:, 0].astype(int).reshape(-1, 3) if 'indices' in pr else np.arange(n).reshape(-1, 3)
        if cut >= 0:
            keep = c[ix, 3].mean(axis=1) >= cut; dropped += int((~keep).sum()); ix = ix[keep]
        POS.append(wp); NRM.append(wn); COL.append(c[:, :3]); IDX.append(ix + nv0); nv0 += n
pos = np.concatenate(POS); nrm = np.concatenate(NRM); col = np.concatenate(COL); idx = np.concatenate(IDX)
if A.info:
    print('tris', len(idx), 'verts', len(pos), 'alpha-dropped', dropped, 'bbox', pos.min(0).round(3), pos.max(0).round(3)); sys.exit(0)
# ---- face it along +x, +y up ----
def rot(axis, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return {'y': np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]), 'z': np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]]), 'x': np.array([[1, 0, 0], [0, c, -s], [0, s, c]])}[axis]
Rm = rot('x', A.roll) @ rot('z', A.pitch) @ rot('y', A.yaw)
pos = pos @ Rm.T; nrm = nrm @ Rm.T
# only the triangles in use
used = np.unique(idx); remap = -np.ones(len(pos), int); remap[used] = np.arange(len(used)); pos, nrm, col, idx = pos[used], nrm[used], col[used], remap[idx]
lo, hi = pos.min(0), pos.max(0); L = hi[0] - lo[0]; s = A.length / L
pos = (pos - np.array([(lo[0] + hi[0]) / 2, lo[1] if A.float < 0 else lo[1] + (hi[1] - lo[1]) * A.float, (lo[2] + hi[2]) / 2])) * s
# ---- fewer triangles, if need be: vertices clustered on a grid, finer until under the limit's reach ----
if len(idx) > A.maxtri:
    ext = pos.max(0) - pos.min(0); g = max(ext) / 20.0
    for it in range(40):
        q = np.floor((pos - pos.min(0)) / g).astype(np.int64); key = (q[:, 0] * 4096 + q[:, 1]) * 4096 + q[:, 2]
        uk, inv = np.unique(key, return_inverse=True); t2 = inv[idx]; ok = (t2[:, 0] != t2[:, 1]) & (t2[:, 1] != t2[:, 2]) & (t2[:, 0] != t2[:, 2])
        t2 = np.unique(np.sort(t2[ok], axis=1), axis=0) if False else t2[ok]
        if len(t2) <= A.maxtri: break
        g *= 1.12
    cnt = np.bincount(inv); P2 = np.zeros((len(uk), 3)); C2 = np.zeros((len(uk), 3)); N2 = np.zeros((len(uk), 3))
    np.add.at(P2, inv, pos); np.add.at(C2, inv, col); np.add.at(N2, inv, nrm); P2 /= cnt[:, None]; C2 /= cnt[:, None]; N2 /= np.maximum(np.linalg.norm(N2, axis=1, keepdims=True), 1e-9)
    print('clustered %d -> %d triangles (grid %.3f m)' % (len(idx), len(t2), g)); pos, col, nrm, idx = P2, C2, N2, t2
# ---- one vertex where several share a place, a normal and a colour ----
kq = np.c_[np.round(pos / max(1e-6, (pos.max(0) - pos.min(0)).max()) * 4000), np.round(nrm * 40), np.round(col * 60)].astype(np.int64)
_, first, inv = np.unique(kq, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
if len(first) < len(pos): pos, nrm, col, idx = pos[first], nrm[first], col[first], inv[idx]
# ---- the motion tags ----
lo, hi = pos.min(0), pos.max(0); fl = np.zeros(len(pos), np.uint8); half = max(-lo[2], hi[2])
if A.wing >= 0: fl[np.abs(pos[:, 2]) > A.wing * half] = 4 if A.flutter else 2 if A.glide else 1
if A.head >= 0: fl[(pos[:, 0] > hi[0] - A.head * (hi[0] - lo[0])) & (fl == 0)] = 3
col = np.clip(col * A.shade, 0, 1)
# ---- pack: 'BCM2', nv, ni, bbox, then per vertex u16 x3, i8 x3, u8 x3 colour, u8 tag; then u16 or u32 indices ----
nv = len(pos); ni = idx.size; span = np.maximum(hi - lo, 1e-6)
q = np.round((pos - lo) / span * 65535).astype('<u2'); nq = np.round(nrm * 127).astype('i1'); cq = np.round(col * 255).astype('u1')
V = np.zeros(nv, dtype=[('p', '<u2', 3), ('n', 'i1', 3), ('c', 'u1', 3), ('f', 'u1')]); V['p'] = q; V['n'] = nq; V['c'] = cq; V['f'] = fl
head = b'BCM2' + struct.pack('<II', nv, ni) + struct.pack('<6f', *lo, *hi)
body = V.tobytes(); body += b'\0' * ((4 - len(body) % 4) % 4)
ib = idx.astype('<u2' if nv < 65536 else '<u4').tobytes()
blob = head + body + ib; b64 = base64.b64encode(blob).decode()
print('%s: %d triangles, %d vertices, %.2f x %.2f x %.2f m, %d bytes (%d base64), wing %d head %d' % (A.key, ni // 3, nv, *(hi - lo), len(blob), len(b64), int((fl == 1).sum() + (fl == 2).sum() + (fl == 4).sum()), int((fl == 3).sum())))
# ---- into data/wildlife.js ----
out = A.out; D = {}
if os.path.exists(out):
    m = re.search(r'BC\.WILD = (\{.*\});', open(out).read(), re.S)
    if m: D = json.loads(m.group(1))
D[A.key] = {'credit': A.credit, 'url': A.url, 'tris': int(ni // 3), 'data': b64}
txt = ('/* Wildlife meshes for js/living.js, converted from free models by tools/models/glb2bc.py (v332). Each "credit" is the model\'s\n'
       '   author and licence, as its page gives them - shown in the game\'s credits. */\n(function (BC) { BC.WILD = ' + json.dumps(D, separators=(',', ':')) + '; })(window.BC = window.BC || {});\n')
open(out, 'w').write(txt); print('wrote', out, len(txt), 'bytes')
