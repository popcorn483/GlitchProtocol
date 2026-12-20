#!/usr/bin/env python3
"""Build the game's models from the free downloads in models/src, as models/models.json lists them (v333).

  python3 tools/models/build.py            (everything)    python3 tools/models/build.py chair desk   (just those; the rest kept)
  python3 tools/models/build.py --info chair                (what a source holds: meshes, animations, size - writes nothing)

Each entry: "src" (a file in models/src), "kind" ("wild": an animal, its colours baked into its vertices, tagged for the wings' beat
and the head's peck - data/wildlife.js; "prop": a piece of furniture, its texture packed into data/props_atlas.png - data/props.js),
how to turn it to face +x with +y up ("yaw", "pitch", "roll", degrees, in that order), its size in metres ("length" along x, or
"height", or "width" along z), "anim"/"t" (a pose from an animation), "float" (a swimmer's waterline, a fraction of its height),
"maxtri" (vertex-clustered down to it if over - animals; v424: props too, keeping their texture seams), "wing"/"glide"/"flutter"/"head" (the motion tags), "tex" (a prop's
texture cell, px - default 256), "finish" (0 matt .. 1 glossy, over 0.5 metal),
"credit" and "url" (the author and licence as the model's page gives them). "gen": a sign drawn by tools/models/signs.py in place of a file.
"""
import sys, os, json, math, base64, struct, re, io
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import gltfload as G
import signs   # (the safety signs drawn here - tools/models/signs.py)

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CFG = json.load(open(os.environ.get('BC_MODELS') or os.path.join(ROOT, 'models', 'models.json')))
OUT = os.environ.get('BC_OUT') or os.path.join(ROOT, 'data')   # (the checks build elsewhere)
args = [a for a in sys.argv[1:] if not a.startswith('--')]; INFO = '--info' in sys.argv
keys = args or [k for k in CFG if not k.startswith('_')]


def placed(M, c):
    """Turn, size and seat the model as its entry says; drop the triangles an alpha mask cuts away (animals)."""
    Rm = G.rot('x', c.get('roll', 0)) @ G.rot('z', c.get('pitch', 0)) @ G.rot('y', c.get('yaw', 0))
    pos = M.pos @ Rm.T; nrm = M.nrm @ Rm.T; idx = M.idx
    # (parts to leave out: by number ("drop"), or any bigger than "maxpart" in the source's units (a skybox); and a crop, as fractions
    #  of the source's own extent along its x and z ("cropx", "cropz") - for a file with two objects side by side)
    keep = np.ones(len(idx), bool); part = M.part[idx[:, 0]]
    if 'framefull' in c:   # (sized and seated as the whole model is, whichever parts are kept - a car's body and its wheels stay in step)
        uf = np.unique(idx); lof, hif = pos[uf].min(0), pos[uf].max(0)
    for d in c.get('drop', []): keep &= part != d
    if 'keep' in c: keep &= np.isin(part, c['keep'])
    if 'maxpart' in c:
        for i in range(len(M.parts)):
            sel = M.part == i
            if sel.any() and (M.pos[sel].max(0) - M.pos[sel].min(0)).max() > c['maxpart']: keep &= part != i
    lo0, hi0 = M.pos[np.unique(idx[keep])].min(0), M.pos[np.unique(idx[keep])].max(0); cen = M.pos[idx].mean(1)
    for ax, kk in ((0, 'cropx'), (2, 'cropz')):
        if kk in c: f = (cen[:, ax] - lo0[ax]) / max(1e-9, hi0[ax] - lo0[ax]); keep &= (f >= c[kk][0]) & (f <= c[kk][1])
    idx = idx[keep]
    used = np.unique(idx); lo, hi = pos[used].min(0), pos[used].max(0)
    if 'framefull' in c: lo, hi = lof, hif
    ext = hi - lo
    s = c['length'] / ext[0] if 'length' in c else c['height'] / ext[1] if 'height' in c else c['width'] / ext[2] if 'width' in c else c.get('scale', 1.0)
    fl = c.get('float', -1); base = lo[1] if fl < 0 else lo[1] + ext[1] * fl
    pos = (pos - np.array([(lo[0] + hi[0]) / 2, base, (lo[2] + hi[2]) / 2])) * s
    return pos, nrm, idx


def weld(cols, idx):
    """One vertex where several agree in every column given; returns the kept rows and the new indices."""
    k = np.concatenate([np.round(c).astype(np.int64) for c in cols], axis=1)
    _, first, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); return first, inv.reshape(-1)[idx]


def build_wild(key, c, M):
    pos, nrm, idx = placed(M, c)
    col = M.col[:, :3].copy(); alpha = M.col[:, 3].copy()
    for i in range(len(M.images)):
        sel = M.img == i
        if sel.any(): t = G.sample(M.images[i], M.uv[sel]); col[sel] *= t[:, :3]; alpha[sel] *= t[:, 3]
    keep = np.ones(len(idx), bool); cut = M.cut[idx[:, 0]]; keep &= ~((cut >= 0) & (alpha[idx].mean(1) < cut)); idx = idx[keep]
    used = np.unique(idx); remap = -np.ones(len(pos), int); remap[used] = np.arange(len(used)); pos, nrm, col, idx = pos[used], nrm[used], col[used], remap[idx]
    mt = c.get('maxtri', 3000)
    if len(idx) > mt:
        g = (pos.max(0) - pos.min(0)).max() / 400.0
        for it in range(80):
            q = np.floor((pos - pos.min(0)) / g).astype(np.int64); kk = (q[:, 0] * 4096 + q[:, 1]) * 4096 + q[:, 2]
            uk, inv = np.unique(kk, return_inverse=True); inv = inv.reshape(-1); t2 = inv[idx]
            ok = (t2[:, 0] != t2[:, 1]) & (t2[:, 1] != t2[:, 2]) & (t2[:, 0] != t2[:, 2]); t2 = t2[ok]
            if len(t2) <= mt: break
            g *= 1.12
        cnt = np.bincount(inv); P2 = np.zeros((len(uk), 3)); C2 = np.zeros((len(uk), 3)); N2 = np.zeros((len(uk), 3))
        np.add.at(P2, inv, pos); np.add.at(C2, inv, col); np.add.at(N2, inv, nrm); P2 /= cnt[:, None]; C2 /= cnt[:, None]
        N2 /= np.maximum(np.linalg.norm(N2, axis=1, keepdims=True), 1e-9); print('  clustered %d -> %d triangles' % (len(idx), len(t2))); pos, col, nrm, idx = P2, C2, N2, t2
    ext = (pos.max(0) - pos.min(0)).max() or 1
    first, idx = weld([pos / ext * 4000, nrm * 40, col * 60], idx); pos, nrm, col = pos[first], nrm[first], col[first]
    lo, hi = pos.min(0), pos.max(0); fl = np.zeros(len(pos), np.uint8); half = max(-lo[2], hi[2])
    if c.get('wing', -1) >= 0: fl[np.abs(pos[:, 2]) > c['wing'] * half] = 4 if c.get('flutter') else 2 if c.get('glide') else 1
    if c.get('head', -1) >= 0: fl[(pos[:, 0] > hi[0] - c['head'] * (hi[0] - lo[0])) & (fl == 0)] = 3
    col = np.clip(col * c.get('shade', 1.0), 0, 1)
    nv = len(pos); span = np.maximum(hi - lo, 1e-6)
    V = np.zeros(nv, dtype=[('p', '<u2', 3), ('n', 'i1', 3), ('c', 'u1', 3), ('f', 'u1')])
    V['p'] = np.round((pos - lo) / span * 65535); V['n'] = np.round(nrm * 127); V['c'] = np.round(col * 255); V['f'] = fl
    body = V.tobytes(); body += b'\0' * ((4 - len(body) % 4) % 4)
    blob = b'BCM2' + struct.pack('<II', nv, idx.size) + struct.pack('<6f', *lo, *hi) + body + idx.astype('<u2' if nv < 65536 else '<u4').tobytes()
    print('  %s: %d triangles, %d vertices, %.2f x %.2f x %.2f m, %d bytes' % (key, len(idx), nv, *(hi - lo), len(blob)))
    return {'credit': c.get('credit', ''), 'url': c.get('url', ''), 'tris': int(len(idx)), 'data': base64.b64encode(blob).decode()}



def decimate(P, N, UV, C, F, idx, target):
    """(v424) A prop simplified to about target triangles: its corners clustered on a grid in space (growing till it is small enough),
    never across a texture seam (the texture co-ordinates clustered with it, at the same scale) or a hard edge (nor across facings)."""
    if len(idx) <= target: return P, N, UV, C, F, idx
    e = np.concatenate([idx[:, [0, 1]], idx[:, [1, 2]], idx[:, [2, 0]]]); dp = np.linalg.norm(P[e[:, 0]] - P[e[:, 1]], axis=1); du = np.linalg.norm(UV[e[:, 0]] - UV[e[:, 1]], axis=1)
    ok = dp > 1e-7; r = float(np.median(du[ok] / dp[ok])) if ok.any() else 0.0
    ext = float((P.max(0) - P.min(0)).max()) or 1.0; g = ext / 400.0; nb = np.round(N * 1.2).astype(np.int64); base = P.min(0)
    for it in range(120):
        q = np.floor((P - base) / g).astype(np.int64); qu = np.floor(UV / max(g * r * 1.5, 1e-7)).astype(np.int64)
        key = np.concatenate([q, qu, nb, F[:, None].astype(np.int64)], axis=1)
        _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.reshape(-1); t2 = inv[idx]
        okt = (t2[:, 0] != t2[:, 1]) & (t2[:, 1] != t2[:, 2]) & (t2[:, 0] != t2[:, 2]); t2 = t2[okt]
        rot = np.argmin(t2, axis=1); t3 = np.stack([t2[np.arange(len(t2)), (rot + k) % 3] for k in range(3)], axis=1)   # (the same triangle twice, the same way round: once)
        _, ui = np.unique(t3, axis=0, return_index=True); t2 = t2[np.sort(ui)]
        if len(t2) <= target or inv.max() + 1 <= target * 0.45: break   # (or few enough corners: a scan's clusters fold over themselves long before the count falls)
        g *= 1.08
    n = int(inv.max()) + 1; cnt = np.bincount(inv, minlength=n).astype(np.float64)
    def avg(A): S = np.zeros((n, A.shape[1])); np.add.at(S, inv, A); return S / np.maximum(cnt[:, None], 1)
    P2, N2, U2, C2 = avg(P), avg(N), avg(UV), avg(C); N2 /= np.maximum(np.linalg.norm(N2, axis=1, keepdims=True), 1e-9); F2 = np.zeros(n, F.dtype); F2[inv] = F
    used = np.unique(t2); rm = -np.ones(n, np.int64); rm[used] = np.arange(len(used))
    print('  simplified %d -> %d triangles' % (len(idx), len(t2)))
    return P2[used], N2[used], U2[used], C2[used], F2[used], rm[t2]

def build_prop(key, c, M, atlas):
    pos, nrm, idx = placed(M, c)
    # (triangles only, each its own corners, so a texture that wraps can be shifted back into 0..1 triangle by triangle)
    T = idx.reshape(-1); P = pos[T]; Nn = nrm[T]; C = M.col[T]; UV = M.uv[T].copy(); IM = M.img[T]; CUT = M.cut[T]; PAINT = np.isin(M.part[T], c.get('paint', {}).get('parts', []))
    if c.get('opaque'): CUT = np.full_like(CUT, -1)   # (a see-through part - a water bottle - drawn solid)
    if c.get('partcol'):   # (a part given a colour of its own - a car's windows, which the original draws as mirror chrome, as dark tinted glass)
        C = C.copy(); PT = M.part[T]
        for pi, hx in c['partcol'].items(): C[PT == int(pi), :3] = hexrgb(hx)
    nt = len(idx); uvt = UV.reshape(nt, 3, 2); sh = np.floor(uvt.min(1) + 1e-6); uvt -= sh[:, None, :]; UV = np.clip(uvt.reshape(-1, 2), 0, 1)
    out_uv = np.zeros((len(T), 2)); tex = IM >= 0
    for i in range(len(M.images)):
        sel = IM == i
        if not sel.any(): continue
        x0, y0, w, h = atlas.place(key, i, M.images[i], c.get('tex', 256), bool((CUT[sel] >= 0).any()))
        out_uv[sel, 0] = (x0 + UV[sel, 0] * w) / atlas.S; out_uv[sel, 1] = (y0 + UV[sel, 1] * h) / atlas.S
    # (the colour for when there is no atlas: the texture's colour where each corner falls)
    col = C[:, :3].copy()
    for i in range(len(M.images)):
        sel = IM == i
        if sel.any(): col[sel] *= G.sample(M.images[i], UV[sel])[:, :3]
    fac = C[:, :3]   # (an untextured part keeps its own colour)
    ext = (P.max(0) - P.min(0)).max() or 1
    fl = np.where(tex, 1, np.where(PAINT, 2, 0))   # (1: its texture; 2: car paint - glossy; 0: its own colour, satin)
    first, idx2 = weld([P / ext * 8000, Nn * 60, out_uv * 32768, col * 60, fl[:, None] * 1], np.arange(len(T)).reshape(-1, 3))
    P, Nn, out_uv, col, fl = P[first], Nn[first], out_uv[first], col[first], fl[first]
    if c.get('maxtri'): P, Nn, out_uv, col, fl, idx2 = decimate(P, Nn, out_uv, col, fl, idx2, c['maxtri'])   # (v424: a heavy scan simplified)
    lo, hi = P.min(0), P.max(0); nv = len(P); span = np.maximum(hi - lo, 1e-6)
    V = np.zeros(nv, dtype=[('p', '<u2', 3), ('n', 'i1', 3), ('t', '<u2', 2), ('c', 'u1', 3), ('f', 'u1')])
    V['p'] = np.round((P - lo) / span * 65535); V['n'] = np.round(Nn * 127); V['t'] = np.round(out_uv * 65535); V['c'] = np.round(np.clip(col, 0, 1) * 255); V['f'] = fl
    body = V.tobytes(); body += b'\0' * ((4 - len(body) % 4) % 4)
    blob = b'BCM3' + struct.pack('<II', nv, idx2.size) + struct.pack('<6f', *lo, *hi) + body + idx2.astype('<u2' if nv < 65536 else '<u4').tobytes()
    print('  %s: %d triangles, %d vertices, %.2f x %.2f x %.2f m, %d bytes, %d textures' % (key, len(idx2), nv, *(hi - lo), len(blob), len(M.images)))
    return {'credit': c.get('credit', ''), 'url': c.get('url', ''), 'tris': int(len(idx2)), 'size': [round(float(x), 3) for x in (hi - lo)], 'lo': [round(float(x), 3) for x in lo],
            'finish': c.get('finish', 0.3), 'blob': blob, **({'preload': 1} if c.get('preload') else {})}


class Atlas:
    """Shelves of texture cells in one 2048 picture; each picture gets a 4 px border of its own edge so the mipmaps don't bleed."""
    def __init__(self, S=4096):
        self.S = S; self.im = Image.new('RGBA', (S, S), (128, 128, 128, 255)); self.x = 0; self.y = 0; self.rowh = 0; self.cells = {}; self.alpha = False
    def place(self, key, i, img, size, cutout=False):
        if (key, i) in self.cells: return self.cells[(key, i)]
        ar = img.width / img.height; w = size if ar >= 1 else max(16, int(size * ar)); h = size if ar <= 1 else max(16, int(size / ar)); G0 = 4
        if self.x + w + 2 * G0 > self.S: self.x = 0; self.y += self.rowh; self.rowh = 0
        if self.y + h + 2 * G0 > self.S: raise SystemExit('the models atlas is full - give some smaller "tex" cells')
        a = np.asarray(img.resize((w, h), Image.LANCZOS)); a = np.pad(a, ((G0, G0), (G0, G0), (0, 0)), mode='edge')
        if cutout and (a[..., 3] < 250).any(): self.alpha = True
        if not cutout: a = a.copy(); a[..., 3] = 255   # (an opaque material keeps none of its picture's transparency)
        self.im.paste(Image.fromarray(a), (self.x, self.y)); cell = (self.x + G0, self.y + G0, w, h)
        self.x += w + 2 * G0; self.rowh = max(self.rowh, h + 2 * G0); self.cells[(key, i)] = cell; return cell


def read_js(path, var):
    if not os.path.exists(path): return {}
    m = re.search(r'BC\.' + var + r' = (\{.*\});', open(path).read(), re.S); return json.loads(m.group(1)) if m else {}


def write_js(path, var, D, head):
    open(path, 'w').write('/* ' + head + ' */\n(function (BC) { BC.' + var + ' = ' + json.dumps(D, separators=(',', ':')) + '; })(window.BC = window.BC || {});\n')


if INFO:
    for k in keys:
        c = CFG[k]; M = G.load(os.path.join(ROOT, c['src'])); print(k + ':'); print('\n'.join('  ' + x for x in M.info))
    sys.exit(0)
WILD = read_js(os.path.join(OUT, 'wildlife.js'), 'WILD'); PROPS = {}
atlas = Atlas(); DONE = {}
# (props always rebuilt together, as they share the atlas)
pk = [k for k in CFG if not k.startswith('_') and CFG[k].get('kind') == 'prop' and (CFG[k].get('gen') or os.path.exists(os.path.join(ROOT, CFG[k]['src'])))]
pk.sort(key=lambda k: -CFG[k].get('tex', 256))   # (the big pictures first: the shelves pack tighter)


def recolour(img, rgb, hue=None, sat=0.22):
    """A car's paint in another colour: the picture's strongly coloured pixels (near the paint's own hue, if given) take the new colour,
    keeping their light and shade; chrome, glass, rubber and lamps (grey or a different hue) left as they are."""
    a = np.asarray(img.convert('RGBA')).astype(np.float64) / 255; rgbv = a[..., :3]; mx = rgbv.max(-1); mn = rgbv.min(-1); S = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    H = np.zeros_like(mx); d = np.maximum(mx - mn, 1e-6); r, g, b = rgbv[..., 0], rgbv[..., 1], rgbv[..., 2]
    H = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    sel = S > sat
    if hue is not None: dh = np.abs((H - hue + 180) % 360 - 180); sel &= dh < 35
    ref = np.median(mx[sel]) if sel.any() else 0.6; tgt = np.array(rgb, float); sh = np.clip(mx / max(ref, 1e-3), 0, 1.6)[..., None]
    out = rgbv.copy(); out[sel] = np.clip(tgt[None, :] * sh[sel] + (sh[sel] - 1).clip(0) * 0.35, 0, 1)
    a2 = a.copy(); a2[..., :3] = out; return Image.fromarray((a2 * 255).round().astype(np.uint8), 'RGBA')


def hexrgb(h): h = h.lstrip('#'); return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
# (each colour a car comes in is a kind of its own: its paint parts recoloured, or its paint picture repainted - another atlas cell)
for k in list(pk):
    c = CFG[k]; V = c.get('variants')
    if not V: continue
    pk.remove(k)
    for vn, vh in V.items():
        CFG[k + '_' + vn] = dict(c, _variant=(vn, vh), _base=k); pk.append(k + '_' + vn)
for k in pk:
    print(k); c = CFG[k]; M = signs.plate(c['gen']) if c.get('gen') else G.load(os.path.join(ROOT, c['src']), c.get('anim'), c.get('t', 0))
    for pa in c.get('patch', []):   # (a maker's badge painted out: copied over from beside it, or filled with the colour round it)
        im = M.images[pa['img']].copy(); W0, H0 = im.size; x0, y0, x1, y1 = [int(round(v * (W0 if i % 2 == 0 else H0))) for i, v in enumerate(pa['box'])]
        if 'from' in pa: dx, dy = int(pa['from'][0] * W0), int(pa['from'][1] * H0); im.paste(im.crop((x0 + dx, y0 + dy, x1 + dx, y1 + dy)), (x0, y0))
        else:
            a = np.asarray(im).copy(); ring = np.concatenate([a[max(0, y0 - 3):y0, x0:x1].reshape(-1, 4), a[y1:y1 + 3, x0:x1].reshape(-1, 4), a[y0:y1, max(0, x0 - 3):x0].reshape(-1, 4), a[y0:y1, x1:x1 + 3].reshape(-1, 4)])
            a[y0:y1, x0:x1] = np.median(ring, axis=0).astype(np.uint8); im = Image.fromarray(a)
        M.images[pa['img']] = im
    if c.get('_variant'):
        vn, vh = c['_variant']; pt = c.get('paint', {}); rgb = hexrgb(vh)
        if vh.lower() != (pt.get('own') or '').lower():
            for pi in pt.get('parts', []): sel = M.part == pi; M.col[sel, :3] = rgb
            for ii in pt.get('img', []): M.images[ii] = recolour(M.images[ii], rgb, pt.get('hue'))
    base = c.get('_base')
    if base and base in DONE:   # (a second colour of a model already built: no second mesh - just which paint, or which picture cells, it swaps)
        b0 = DONE[base]; meta = {'credit': c.get('credit', ''), 'url': c.get('url', ''), 'tris': b0['meta']['tris'], 'size': b0['meta']['size'], 'lo': b0['meta']['lo'], 'finish': c.get('finish', 0.3), 'of': b0['key'], **({'preload': 1} if c.get('preload') else {})}
        if c.get('paint', {}).get('parts'): meta['paint'] = [round(x, 4) for x in hexrgb(c['_variant'][1])]
        sw = []
        for ii in c.get('paint', {}).get('img', []):
            cb = atlas.cells.get((b0['key'], ii)); cn = atlas.place(k, ii, M.images[ii], c.get('tex', 256), False)
            if cb: sw.append([round(v / atlas.S, 6) for v in (cb[0], cb[1], cb[2], cb[3], cn[0], cn[1])])
        if sw: meta['swap'] = sw
        PROPS[k] = meta; continue
    PROPS[k] = build_prop(k, c, M, atlas)
    if base: DONE[base] = {'key': k, 'meta': PROPS[k]}
for k in keys:
    c = CFG.get(k)
    if not c or c.get('kind') != 'wild': continue
    if not os.path.exists(os.path.join(ROOT, c['src'])): print(k, ': no file', c['src']); continue
    print(k); M = G.load(os.path.join(ROOT, c['src']), c.get('anim'), c.get('t', 0)); WILD[k] = build_wild(k, c, M)
WILD = {k: v for k, v in WILD.items() if k in CFG}
write_js(os.path.join(OUT, 'wildlife.js'), 'WILD', WILD, 'Wildlife for js/living.js, from free models (tools/models/build.py, models/models.json). Each "credit": the author and licence.')
if PROPS:
    an = 'props_atlas.png' if atlas.alpha else 'props_atlas.jpg'
    (atlas.im if atlas.alpha else atlas.im.convert('RGB')).save(os.path.join(OUT, an), **({} if atlas.alpha else {'quality': 88}))
    BIN = b''; META = {}
    for k, v in PROPS.items():
        if 'blob' not in v: META[k] = v; continue
        bl = v.pop('blob'); v['off'] = len(BIN); v['len'] = len(bl); BIN += bl + b'\0' * ((4 - len(bl) % 4) % 4); META[k] = v
    open(os.path.join(OUT, 'props.bin'), 'wb').write(BIN)
    write_js(os.path.join(OUT, 'props.js'), 'PROPMODELS', {'_atlas': 'data/' + an, '_bin': 'data/props.bin', **META}, 'Furniture and fittings for js/props.js, from free models (tools/models/build.py, models/models.json). Each "credit": the author and licence.')
print('done')
