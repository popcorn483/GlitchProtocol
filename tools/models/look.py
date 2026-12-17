#!/usr/bin/env python3
"""Draw source models as they come (their own axes) from three sides, to work out how to turn them (v333).
   python3 tools/models/look.py out.png file1 [file2 ...]   (file may be file@anim@t for a pose)
   Panels: looking down -z (x right, y up) | looking down -y from above (x right, z down) | looking down -x (z left, y up)."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
import gltfload as G
out = sys.argv[1]; srcs = sys.argv[2:]; S = 240
img = Image.new('RGB', (S * 3, S * len(srcs)), (36, 40, 48)); dr = ImageDraw.Draw(img); L = np.array([0.35, 0.8, 0.5]); L /= np.linalg.norm(L)
for r, spec in enumerate(srcs):
    parts = spec.split('@'); M = G.load(parts[0], parts[1] if len(parts) > 1 else None, float(parts[2]) if len(parts) > 2 else 0)
    col = M.col[:, :3].copy()
    for i in range(len(M.images)):
        sel = M.img == i
        if sel.any(): col[sel] *= G.sample(M.images[i], M.uv[sel])[:, :3]
    P = M.pos; I = M.idx; used = np.unique(I); lo, hi = P[used].min(0), P[used].max(0); c0 = (lo + hi) / 2; ext = (hi - lo).max() or 1
    for v, (ax, ay, dep, sx, sy) in enumerate([(0, 1, 2, 1, 1), (0, 2, 1, 1, 1), (2, 1, 0, -1, 1)]):
        tri = P[I]; d = tri[:, :, dep].mean(1) * (1 if v != 1 else 1)
        for t in np.argsort(d):
            pts = [(sx * (tri[t, j, ax] - c0[ax]) / ext * S * 0.85 + S / 2 + v * S, (-(tri[t, j, ay] - c0[ay]) if v != 1 else (tri[t, j, ay] - c0[ay])) / ext * S * 0.85 * sy + S / 2 + r * S) for j in range(3)]
            n = M.nrm[I[t]].mean(0); sh = 0.45 + 0.55 * max(0.0, float(n @ L)); cc = col[I[t]].mean(0) * sh
            dr.polygon(pts, fill=tuple(int(min(255, x * 255)) for x in cc))
        dr.text((v * S + 4, r * S + S - 14), ['front: x right, y up', 'top: x right, z down', 'side: z left, y up'][v], fill=(200, 200, 200))
    dr.text((4, r * S + 4), os.path.basename(spec)[:40], fill=(255, 255, 255))
img.save(out); print(out)
