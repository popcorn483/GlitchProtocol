# wallplan2.py : each wall / glass piece against its sheet. Every 0.1 m along it, the section across it is read:
#   'room'  - at least 70% of it is a room's flat colour (the sheet's room fills: no wall is drawn there)
#   'drawn' - a drawn line or hatch lies within 8 cm of it
#   'blank' - neither (plain paper: outside, unexcavated ground, or an unfilled room)
import json, math, sys, numpy as np, cv2
from PIL import Image
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from sheets import *
S = school(); cache = {}
def sheet(n):
    if n not in cache:
        rgb = np.array(Image.open(IMG[n]).convert('RGB')); g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
        ink = g < 120
        try: ink |= np.array(Image.open(IMG[n] + '.hatch.png')) > 0
        except Exception: pass
        if n == 'B1':   # (the Stage 4 basement drawing fills its walls' build-up pale green: that is a wall drawn, not a room)
            mat = cv2.inRange(rgb, np.array([220, 235, 210], np.uint8), np.array([236, 251, 226], np.uint8))
            ink |= cv2.morphologyEx(mat, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0; del mat
        fl = ((g >= 120) & (g < 244) & ~ink).astype(np.uint8)
        fl = cv2.morphologyEx(fl, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)) > 0   # (flat colour over 12 cm - not a hatch line)
        inkd = cv2.dilate(ink.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0     # (a line within ~8 cm)
        del rgb, g, ink; cache.clear(); cache[n] = (fl, inkd)
    return cache[n]
out = []
for p in S['parts']:
    a = p.get('ang', 0) or 0; ca, sa = math.cos(a), math.sin(a)
    for L in p['levels']:
        n, f = mapping(p['id'], L['y'])
        if not n: continue
        FL, INK = sheet(n); H, Wd = FL.shape
        for key in ('walls', 'glass'):
            for i, w in enumerate(L.get(key, [])):
                x0, z0, x1, z1 = w[:4]; along = (x1 - x0) >= (z1 - z0)
                Ln, Wid = (x1 - x0, z1 - z0) if along else (z1 - z0, x1 - x0)
                ns = max(1, int(round(Ln / 0.1)))
                ts = (np.arange(ns) + 0.5) / ns * Ln
                m = min(0.01, Wid / 4); cs = np.linspace(m, Wid - m, max(2, int(Wid / 0.012) + 1))
                T, C = np.meshgrid(ts, cs, indexing='ij')
                lx, lz = (x0 + T, z0 + C) if along else (x0 + C, z0 + T)
                X = lx * ca + lz * sa; Z = -lx * sa + lz * ca
                px, py = f(X, Z); px = np.clip(np.round(px).astype(int), 0, Wd - 1); py = np.clip(np.round(py).astype(int), 0, H - 1)
                room = FL[py, px].mean(axis=1) >= 0.7; drawn = INK[py, px].any(axis=1) & ~room
                cls = np.where(room, 2, np.where(drawn, 1, 0))   # 2 room, 1 drawn, 0 blank
                runs = []; s0 = None
                for j, c in enumerate(list(cls) + [-1]):
                    if c == 2 and s0 is None: s0 = j
                    if c != 2 and s0 is not None: runs.append((s0, j)); s0 = None
                cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
                out.append(dict(part=p['id'], y=L['y'], key=key, i=i, r=w[:4], tag=w[5] if len(w) > 5 else None, along=along,
                                len=round(Ln, 3), wid=round(Wid, 3), room=round(float((cls == 2).mean()), 3), drawn=round(float((cls == 1).mean()), 3),
                                runs=[[round(r0 * Ln / ns, 3), round(r1 * Ln / ns, 3)] for r0, r1 in runs if (r1 - r0) * Ln / ns >= 0.3],
                                wx=round(cx * ca + cz * sa, 2), wz=round(-cx * sa + cz * ca, 2)))
json.dump(out, open('/tmp/wallplan2.json', 'w'))
import collections
full = [o for o in out if o['room'] >= 0.7]; part = [o for o in out if o['room'] < 0.7 and o['runs']]
blank = [o for o in out if o['room'] < 0.7 and not o['runs'] and o['drawn'] < 0.3]
print(len(out), 'pieces | standing in a room:', len(full), '| part in a room (>=0.3 m):', len(part), '| on blank paper:', len(blank))
for nm, A in (('full', full), ('part', part), ('blank', blank)):
    c = collections.Counter((o['part'], o['y'], o['key']) for o in A); print(nm, sorted(c.items()))
