#!/usr/bin/env python3
"""Packs the photo-scanned surfaces (tools/textures/textures.json, fetched by fetch.sh) into the atlases the main shader reads
(js/engine.js, 'photo surfaces'):
  data/photo_a.jpg   colour, 4 x 4 cells of 512 px: each tile 480 px with a 16 px border copied round from its opposite edge, so
                     a tile repeats without a seam at any filtering the game uses
  data/photo_d.jpg   the same cells: r = relief (displacement, evened out), g = roughness, b = ambient occlusion
  data/photo_*_s.jpg the same at half size, for phones
  data/photos.js     BC.PHOTOS: each surface's cell, the size of ground one tile covers, its relief and roughness range, and its
                     average colour (in the shader's linear light), which the shader divides by - the photograph gives a surface its
                     grain, joints and variation, the building keeps its own colour
usage: python3 tools/textures/build.py [source dir, default /tmp/dl]
"""
import json, os, sys, glob
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/dl'
CFG = json.load(open(os.path.join(HERE, 'textures.json')))['sets']
COLS = 4
ROWS = 4 if sum(1 for v in CFG.values() if 'cellOf' not in v) <= 16 else 8   # (v418: past sixteen photographs the atlases grow to 4 x 8 cells)

def load(rep, asset, kind):
    f = glob.glob(os.path.join(SRC, rep, asset, '1K-JPG', '%s_1K-JPG_%s.jpg' % (asset, kind)))
    return Image.open(f[0]) if f else None

def tile(img, c, mode):   # resample a seamless tile to c x c without breaking the seam: resize it 3 x 3 and keep the middle
    w, h = img.size; big = Image.new(mode, (w * 3, h * 3))
    for j in range(3):
        for i in range(3): big.paste(img.convert(mode), (i * w, j * h))
    big = big.resize((c * 3, c * 3), Image.LANCZOS)
    return np.asarray(big.crop((c, c, 2 * c, 2 * c)), dtype=np.float32)

def build(cell, gut, suffix):
    c = cell - 2 * gut; W, H = COLS * cell, ROWS * cell
    A = np.zeros((H, W, 3), np.float32); D = np.zeros((H, W, 3), np.float32); meta = {}
    k = -1
    for key, s in CFG.items():
        if 'cellOf' in s: continue
        k += 1; rep, asset = s['repo'], s['asset']; ci, cj = k % COLS, k // COLS
        col = tile(load(rep, asset, 'Color'), c, 'RGB')
        dis = load(rep, asset, 'Displacement'); dis = tile(dis, c, 'L') if dis else np.full((c, c), 128.0, np.float32)
        z = (dis - dis.mean()) / max(1e-3, dis.std()); hgt = np.clip(0.5 + 0.18 * z, 0, 1) * 255
        rgh = load(rep, asset, 'Roughness'); rgh = tile(rgh, c, 'L') if rgh else np.full((c, c), 200.0, np.float32)
        ao = load(rep, asset, 'AmbientOcclusion'); ao = tile(ao, c, 'L') if ao else np.clip(255 * (0.75 + 0.25 * np.clip(0.5 + 0.18 * z, 0, 1) * 2 - 0.25), 0, 255)
        dat = np.stack([hgt, rgh, ao], -1)
        pad = lambda a: np.pad(a, ((gut, gut), (gut, gut), (0, 0)), mode='wrap')
        A[cj * cell:(cj + 1) * cell, ci * cell:(ci + 1) * cell] = pad(col); D[cj * cell:(cj + 1) * cell, ci * cell:(ci + 1) * cell] = pad(dat)
        lin = (col / 255.0) ** 2
        meta[key] = { 'cell': [(ci * cell + gut) / W, (cj * cell + gut) / H], 'mean': [round(float(v), 5) for v in lin.reshape(-1, 3).mean(0)], 'src': '%s (ambientCG, CC0)' % asset }
    for key, s in CFG.items():   # every set's own settings; a reused photograph takes its cell and average colour from the set it names
        e = dict(meta[s['cellOf']] if 'cellOf' in s else meta[key]); e.pop('src', None) if 'cellOf' in s else None
        e.update({ 'mat': s['mat'], 'where': s.get('where', ''), 'size': s['size'], 'height': s['height'], 'rough': s['rough'], 'ao': s['ao'], 'mix': s.get('mix', 1.0), 'chroma': s.get('chroma', 0.4) })
        meta[key] = e
    Image.fromarray(np.clip(A, 0, 255).astype(np.uint8)).save(os.path.join(ROOT, 'data', 'photo_a%s.jpg' % suffix), quality=86, optimize=True)
    Image.fromarray(np.clip(D, 0, 255).astype(np.uint8)).save(os.path.join(ROOT, 'data', 'photo_d%s.jpg' % suffix), quality=90, optimize=True)
    return meta, [c / W, c / H], c

m, cs, c = build(512, 16, ''); ms, css, cc = build(256, 8, '_s')
out = { 'A': 'data/photo_a.jpg', 'D': 'data/photo_d.jpg', 'As': 'data/photo_a_s.jpg', 'Ds': 'data/photo_d_s.jpg', 'content': cs, 'contentS': css, 'px': c, 'pxS': cc,
        'sets': m, 'cellS': { k: v['cell'] for k, v in ms.items() } }
open(os.path.join(ROOT, 'data', 'photos.js'), 'w').write('/* Photo-scanned surfaces (ambientCG, CC0 - public domain): built by tools/textures/build.py - do not edit */\nBC.PHOTOS = ' + json.dumps(out, separators=(',', ':')) + ';\n')
for f in ['photo_a.jpg', 'photo_d.jpg', 'photo_a_s.jpg', 'photo_d_s.jpg', 'photos.js']: print(f, os.path.getsize(os.path.join(ROOT, 'data', f)))
