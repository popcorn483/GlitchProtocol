# wallplan_ph.py : Portora House pieces against its sheets - there the walls are drawn as a grey fill (and black lines), the rooms left
# white: a piece standing on plain white (70% of its sections) has no wall drawn under it
import json, math, sys, numpy as np, cv2
from PIL import Image
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from sheets import *
S = school(); out = []
p = [q for q in S['parts'] if q['id'] == 'ph'][0]; a = p.get('ang', 0) or 0; ca, sa = math.cos(a), math.sin(a)
cur = None
for L in p['levels']:
    n, f = mapping('ph', L['y'])
    if n != cur:
        g = np.array(Image.open(IMG[n]).convert('L')); wh = (g >= 236).astype(np.uint8)
        WH = cv2.morphologyEx(wh, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)) > 0; del g, wh; cur = n
    H, Wd = WH.shape
    for key in ('walls', 'glass'):
        for i, w in enumerate(L.get(key, [])):
            x0, z0, x1, z1 = w[:4]; along = (x1 - x0) >= (z1 - z0)
            Ln, Wid = (x1 - x0, z1 - z0) if along else (z1 - z0, x1 - x0)
            ns = max(1, int(round(Ln / 0.1))); ts = (np.arange(ns) + 0.5) / ns * Ln
            m = min(0.01, Wid / 4); cs = np.linspace(m, Wid - m, max(2, int(Wid / 0.012) + 1))
            T, C = np.meshgrid(ts, cs, indexing='ij'); lx, lz = (x0 + T, z0 + C) if along else (x0 + C, z0 + T)
            X = lx * ca + lz * sa; Z = -lx * sa + lz * ca; px, py = f(X, Z)
            px = np.clip(np.round(px).astype(int), 0, Wd - 1); py = np.clip(np.round(py).astype(int), 0, H - 1)
            white = WH[py, px].mean(axis=1) >= 0.7
            cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
            out.append(dict(part='ph', y=L['y'], key=key, i=i, r=w[:4], len=round(Ln, 3), wid=round(Wid, 3), room=round(float(white.mean()), 3),
                            wx=round(cx * ca + cz * sa, 2), wz=round(-cx * sa + cz * ca, 2)))
sel = [o for o in out if o['room'] >= 0.7]; sel.sort(key=lambda o: (o['y'], o['key'], o['wz'], o['wx']))
json.dump(sel, open('/tmp/ph_cand.json', 'w')); print(len(out), 'PH pieces;', len(sel), 'on plain white')
import collections; print(collections.Counter((o['y'], o['key']) for o in sel))
