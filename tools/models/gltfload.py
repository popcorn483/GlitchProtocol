"""Read a glTF model (a .glb, a .gltf with its files, a Sketchfab or Poly Haven .zip, or a folder) into flat arrays (v333).

load(path, anim=None, t=0) -> Model with
  pos (n,3), nrm (n,3), col (n,3) base colour x factor x vertex colour (the texture NOT applied), uv (n,2) or zeros, img (n,) index
  into .images or -1, idx (m,3), alpha_cut per vertex (n,) (-1 opaque), images [PIL RGBA], info text.
Skinned meshes are posed at rest, or t seconds into the animation 'anim' (a name or an index). Compressed meshes are refused.
"""
import os, io, re, json, struct, zipfile, base64
from urllib.parse import unquote
import numpy as np
from PIL import Image

NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
DT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}


class Model:
    pass


def _files(src):
    F = {}
    if src.lower().endswith('.zip'):
        z = zipfile.ZipFile(src)
        for n in z.namelist():
            if not n.endswith('/'): F[n] = z.read(n)
    elif os.path.isdir(src):
        for r, _, fs in os.walk(src):
            for f in fs: F[os.path.relpath(os.path.join(r, f), src).replace(os.sep, '/')] = open(os.path.join(r, f), 'rb').read()
    else:
        F[os.path.basename(src)] = open(src, 'rb').read()
        d = os.path.dirname(os.path.abspath(src))
        for f in os.listdir(d):
            p = os.path.join(d, f)
            if os.path.isfile(p) and f not in F and not re.search(r'\.(glb|zip)$', f, re.I): F[f] = None
        for sub in ('textures', 'Textures', 'tex'):
            sd = os.path.join(d, sub)
            if os.path.isdir(sd):
                for f in os.listdir(sd): F[sub + '/' + f] = None
        F['__dir'] = d
    return F


def load(src, anim=None, t=0.0):
    F = _files(src)

    def getf(name):
        name = name.replace('\\', '/')
        for c in (name, unquote(name)):
            for k in F:
                if k == '__dir': continue
                if k == c or k.endswith('/' + c) or k.split('/')[-1] == c.split('/')[-1]:
                    if F[k] is None: F[k] = open(os.path.join(F['__dir'], k), 'rb').read()
                    return F[k]
        raise SystemExit('missing file in the model: ' + name)
    main = [k for k in F if k != '__dir' and re.search(r'\.(glb|gltf)$', k, re.I)]
    if not main: raise SystemExit('no .glb or .gltf in ' + src)
    main.sort(key=lambda k: (k.count('/'), not k.lower().endswith('.glb')))
    data = getf(main[0]); BIN = None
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

    def acc(i):
        a = J['accessors'][i]; n = NC[a['type']]; cnt = a['count']
        if 'bufferView' not in a: return np.zeros((cnt, n), np.float64)
        v = J['bufferViews'][a['bufferView']]; dt = np.dtype(DT[a['componentType']]).newbyteorder('<'); cs = dt.itemsize
        st = v.get('byteStride') or cs * n; o0 = v.get('byteOffset', 0) + a.get('byteOffset', 0); buf = bufs[v['buffer']]
        raw = bytes(buf[o0: o0 + st * (cnt - 1) + cs * n]) + b'\0' * 16
        out = np.lib.stride_tricks.as_strided(np.frombuffer(raw, dt), shape=(cnt, n), strides=(st, cs)).astype(np.float64)
        if a.get('normalized'):
            mx = {5120: 127, 5121: 255, 5122: 32767, 5123: 65535}.get(a['componentType'], 1); out = np.maximum(out / mx, -1)
        return out
    images = []; imgmap = {}

    def image(i):
        if i in imgmap: return imgmap[i]
        im = J['images'][i]
        if 'bufferView' in im:
            v = J['bufferViews'][im['bufferView']]; b = bufs[v['buffer']][v.get('byteOffset', 0): v.get('byteOffset', 0) + v['byteLength']]
        else: b = getf(im['uri'])
        img = Image.open(io.BytesIO(bytes(b))).convert('RGBA')
        if max(img.size) > 1024: s = 1024 / max(img.size); img = img.resize((max(1, int(img.width * s)), max(1, int(img.height * s))), Image.LANCZOS)
        images.append(img); imgmap[i] = len(images) - 1; return imgmap[i]

    def trs(tr, q, s):
        x, y, z, w = q; sx, sy, sz = s
        Rm = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
        M = np.eye(4); M[:3, :3] = Rm * np.array([sx, sy, sz]); M[:3, 3] = tr; return M
    N = J.get('nodes', [])
    P = [{'t': n.get('translation', [0, 0, 0]), 'r': n.get('rotation', [0, 0, 0, 1]), 's': n.get('scale', [1, 1, 1]), 'm': n.get('matrix')} for n in N]
    AN = J.get('animations', [])
    info = ['file %s: %d nodes, %d meshes, %d skins' % (main[0], len(N), len(J.get('meshes', [])), len(J.get('skins', [])))]
    for k, a in enumerate(AN):
        ln = max(float(acc(a['samplers'][c['sampler']]['input']).max()) for c in a['channels']) if a['channels'] else 0
        info.append(' anim %d %s %.2fs' % (k, a.get('name'), ln))
    ai = None
    if anim is not None:
        ai = int(anim) if str(anim).isdigit() else next((k for k, a in enumerate(AN) if a.get('name') == anim), None)
        if ai is None: raise SystemExit('no animation %s (has: %s)' % (anim, ', '.join(str(a.get('name')) for a in AN)))
        an = AN[ai]
        for ch in an['channels']:
            sm = an['samplers'][ch['sampler']]; ti = acc(sm['input'])[:, 0]; vo = acc(sm['output']); path = ch['target'].get('path'); nd = ch['target'].get('node')
            if nd is None or path not in ('translation', 'rotation', 'scale'): continue
            if sm.get('interpolation') == 'CUBICSPLINE': vo = vo.reshape(-1, 3, vo.shape[1])[:, 1, :]
            tt = min(max(t, ti[0]), ti[-1]); k = int(np.searchsorted(ti, tt, side='right') - 1); k = max(0, min(k, len(ti) - 1)); k1 = min(k + 1, len(ti) - 1)
            f = (tt - ti[k]) / (ti[k1] - ti[k]) if k1 > k else 0; a, b = vo[k], vo[k1]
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
    POS, NRM, COL, UV, IMG, CUT, IDX, PART = [], [], [], [], [], [], [], []; nv0 = 0; names = []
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
            pos = acc(at['POSITION']); n = len(pos)
            nrm = acc(at['NORMAL']) if 'NORMAL' in at else np.tile([0.0, 1.0, 0.0], (n, 1))
            mat = J['materials'][pr['material']] if 'material' in pr else {}; pbr = mat.get('pbrMetallicRoughness', {}); fac = np.array(pbr.get('baseColorFactor', [1, 1, 1, 1]), float)
            sg = mat.get('extensions', {}).get('KHR_materials_pbrSpecularGlossiness')
            if sg:
                fac = np.array(sg.get('diffuseFactor', fac), float)
                if 'diffuseTexture' in sg: pbr = {'baseColorTexture': sg['diffuseTexture']}
            cut = mat.get('alphaCutoff', 0.5) if mat.get('alphaMode') == 'MASK' else 0.35 if mat.get('alphaMode') == 'BLEND' else -1
            c = np.tile(fac, (n, 1)); uv = np.zeros((n, 2)); im = -1
            if 'baseColorTexture' in pbr:
                tx = J['textures'][pbr['baseColorTexture']['index']]; si = tx.get('source')
                if si is None: si = (tx.get('extensions', {}).get('EXT_texture_webp') or {}).get('source')
                tc = 'TEXCOORD_%d' % pbr['baseColorTexture'].get('texCoord', 0)
                if si is not None and tc in at:
                    try: im = image(si); uv = acc(at[tc])
                    except Exception as e: info.append('texture skipped: %s' % e)
            if 'COLOR_0' in at:
                vc = acc(at['COLOR_0']); c[:, :3] *= vc[:, :3]
                if vc.shape[1] > 3: c[:, 3] *= vc[:, 3]
            if skin and 'JOINTS_0' in at:
                Jn = acc(at['JOINTS_0']).astype(int); Wt = acc(at['WEIGHTS_0']); Mv = np.einsum('vk,vkij->vij', Wt, JM[Jn])
            else: Mv = np.broadcast_to(WM[ni], (n, 4, 4))
            wp = np.einsum('vij,vj->vi', Mv, np.c_[pos, np.ones(n)])[:, :3]; wn = np.einsum('vij,vj->vi', Mv[:, :3, :3], nrm)
            wn /= np.maximum(np.linalg.norm(wn, axis=1, keepdims=True), 1e-9)
            ix = acc(pr['indices'])[:, 0].astype(int).reshape(-1, 3) if 'indices' in pr else np.arange(n).reshape(-1, 3)
            POS.append(wp); NRM.append(wn); COL.append(c); UV.append(uv); IMG.append(np.full(n, im)); CUT.append(np.full(n, cut)); IDX.append(ix + nv0); PART.append(np.full(n, len(names))); nv0 += n
            ext = wp.max(0) - wp.min(0); names.append('%s/%s %s' % (node.get('name', ni), mesh.get('name', ''), np.round(ext, 2)))
    M = Model()
    M.pos = np.concatenate(POS); M.nrm = np.concatenate(NRM); M.col = np.concatenate(COL); M.uv = np.concatenate(UV); M.img = np.concatenate(IMG)
    M.cut = np.concatenate(CUT); M.idx = np.concatenate(IDX); M.part = np.concatenate(PART); M.parts = names; info += ['  part %d: %s' % (i, n) for i, n in enumerate(names)]; M.images = images; M.info = info + ['%d triangles, %d vertices, %d textures, size %s m' % (len(M.idx), len(M.pos), len(images), np.round(M.pos.max(0) - M.pos.min(0), 3))]
    return M


def sample(img, uv):
    """The colour (RGBA, 0..1) of an image at uv (wrapping)."""
    a = np.asarray(img).astype(np.float64) / 255; h, w = a.shape[:2]; x = np.mod(uv[:, 0], 1); y = np.mod(uv[:, 1], 1)
    return a[np.minimum(h - 1, (y * h).astype(int)), np.minimum(w - 1, (x * w).astype(int))]


def rot(axis, deg):
    import math
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return {'y': np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]), 'z': np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]]), 'x': np.array([[1, 0, 0], [0, c, -s], [0, s, c]])}[axis]
