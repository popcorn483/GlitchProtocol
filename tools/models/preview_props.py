#!/usr/bin/env python3
"""Draw the props in data/props.js with their atlas textures, from the front (+x towards you), the top and the side (v333)."""
import sys, re, json, base64, struct
import numpy as np
from PIL import Image, ImageDraw
D = json.loads(re.search(r'BC\.PROPMODELS = (\{.*\});', open('data/props.js').read(), re.S).group(1)); A = np.asarray(Image.open(D['_atlas']).convert('RGB')).astype(float) / 255
keys = [k for k in (sys.argv[2:] or D) if not k.startswith('_')]; out = sys.argv[1] if len(sys.argv) > 1 else '/tmp/props.png'; S = 220
img = Image.new('RGB', (S * 3, S * len(keys)), (40, 44, 52)); dr = ImageDraw.Draw(img); L = np.array([0.5, 0.75, 0.4]); L /= np.linalg.norm(L)
for r, k in enumerate(keys):
    b = base64.b64decode(D[k]['data']); nv, ni = struct.unpack_from('<II', b, 4); bb = np.array(struct.unpack_from('<6f', b, 12))
    V = np.frombuffer(b, dtype=[('p', '<u2', 3), ('n', 'i1', 3), ('t', '<u2', 2), ('c', 'u1', 3), ('f', 'u1')], count=nv, offset=36); o = 36 + nv * 17; o += (4 - o % 4) % 4
    I = np.frombuffer(b, '<u2' if nv < 65536 else '<u4', count=ni, offset=o).astype(int).reshape(-1, 3)
    P = bb[:3] + V['p'] / 65535 * (bb[3:] - bb[:3]); Nn = V['n'] / 127; T = V['t'] / 65535; C = V['c'] / 255; F = V['f']
    H = A.shape[0]; col = np.where(F[:, None] > 0, A[np.minimum(H - 1, (T[:, 1] * H).astype(int)), np.minimum(H - 1, (T[:, 0] * H).astype(int))], C)
    ext = (P.max(0) - P.min(0)).max(); c0 = (P.max(0) + P.min(0)) / 2
    for v, (ax, ay, dep, sx, sy) in enumerate([(2, 1, 0, -1, -1), (0, 2, 1, 1, 1), (0, 1, 2, 1, -1)]):   # front: from +x (z to the left); top; side: from +z
        tri = P[I]; d = tri[:, :, dep].mean(1)
        for t in np.argsort(d):
            pts = [(sx * (tri[t, j, ax] - c0[ax]) / ext * S * 0.85 + S / 2 + v * S, sy * (tri[t, j, ay] - c0[ay]) / ext * S * 0.85 + S / 2 + r * S) for j in range(3)]
            n = Nn[I[t]].mean(0); sh = 0.45 + 0.55 * max(0.0, float(n @ L)); cc = col[I[t]].mean(0) * sh
            dr.polygon(pts, fill=tuple(int(min(255, x * 255)) for x in cc))
    dr.text((4, r * S + 4), '%s %d tris %.2fx%.2fx%.2f' % (k, len(I), *(P.max(0) - P.min(0))), fill=(255, 255, 255))
img.save(out); print(out)
