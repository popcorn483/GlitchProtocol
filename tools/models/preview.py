#!/usr/bin/env python3
"""Draw the meshes in data/wildlife.js (or another file) from the side, the top and the front - to check a conversion's turn and colours.
   python3 tools/models/preview.py [data/wildlife.js] [out.png]"""
import sys, re, json, base64, struct
import numpy as np
from PIL import Image, ImageDraw
src = sys.argv[1] if len(sys.argv) > 1 else 'data/wildlife.js'; out = sys.argv[2] if len(sys.argv) > 2 else '/tmp/wild_preview.png'
D = json.loads(re.search(r'BC\.WILD = (\{.*\});', open(src).read(), re.S).group(1))
def load(b64):
    b = base64.b64decode(b64); nv, ni = struct.unpack_from('<II', b, 4); bb = np.array(struct.unpack_from('<6f', b, 12)); o = 36
    V = np.frombuffer(b, dtype=[('p', '<u2', 3), ('n', 'i1', 3), ('c', 'u1', 3), ('f', 'u1')], count=nv, offset=o); o += nv * 13; o += (4 - o % 4) % 4
    I = np.frombuffer(b, '<u2' if nv < 65536 else '<u4', count=ni, offset=o).astype(int).reshape(-1, 3)
    P = bb[:3] + V['p'] / 65535 * (bb[3:] - bb[:3]); return P, V['n'] / 127, V['c'] / 255, V['f'], I
S = 260; keys = list(D); img = Image.new('RGB', (S * 3, S * len(keys)), (40, 44, 52)); dr = ImageDraw.Draw(img)
L = np.array([0.4, 0.8, 0.45]); L /= np.linalg.norm(L)
for r, k in enumerate(keys):
    P, Nn, C, F, I = load(D[k]['data']); ext = (P.max(0) - P.min(0)).max(); c0 = (P.max(0) + P.min(0)) / 2
    for v, (ax, ay, depth, sgn) in enumerate([(0, 1, 2, 1), (0, 2, 1, -1), (2, 1, 0, -1)]):   # side (from +z), top (from +y), front (from +x)
        tri = P[I]; d = tri[:, :, depth].mean(1) * sgn; order = np.argsort(d)
        for t in order:
            pts = [((tri[t, j, ax] - c0[ax]) / ext * S * 0.85 + S / 2 + v * S, S / 2 - (tri[t, j, ay] - c0[ay]) / ext * S * 0.85 * (1 if ay == 1 else -1) + r * S) for j in range(3)]
            n = Nn[I[t]].mean(0); sh = 0.45 + 0.55 * max(0, float(n @ L)); col = C[I[t]].mean(0) * sh
            if F[I[t]].max() in (1, 2, 4): col = col * 0.8 + np.array([0.2, 0, 0])
            if F[I[t]].max() == 3: col = col * 0.8 + np.array([0, 0, 0.2])
            dr.polygon(pts, fill=tuple(int(min(255, x * 255)) for x in col))
    dr.text((6, r * S + 6), '%s  %d tris  %.2fx%.2fx%.2f m' % (k, len(I), *(P.max(0) - P.min(0))), fill=(255, 255, 255))
img.save(out); print(out)
