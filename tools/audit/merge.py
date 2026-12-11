# merge.py L00|L01|B1 model.json : with every door shut, which rooms (plan tags) share one open space - written as a set of pairs
import json, math, numpy as np, cv2, sys
from scipy import ndimage as ndi
RES = 0.0254 / 1.5; R2 = RES * 2
name = sys.argv[1]; MJ = sys.argv[2]
Y = {'L00': 0.0, 'L01': 4.15, 'B1': -4.15, 'P1': 2.81, 'P2': 7.58}[name]; X0, X1, Z0, Z1 = -90.0, 75.0, -150.0, 0.0
W, H = int((X1 - X0) / R2), int((Z1 - Z0) / R2)
def p(x, z): return [(x - X0) / R2, (z - Z0) / R2]
M = json.load(open(MJ)); solid = np.zeros((H, W), np.uint8)
for k, cx, cz, hw, hd, a, y0, y1 in M['cols']:
    if not (y0 <= Y + 1.0 <= y1): continue
    ca, sa = math.cos(a), math.sin(a); P = np.array([p(cx + sx * hw * ca + sz * hd * sa, cz - sx * hw * sa + sz * hd * ca) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    cv2.fillPoly(solid, [np.round(P * 4).astype(np.int32)], 1, shift=2)
for d in M['doors']:
    x, z, y, a, ln = d[:5]
    if abs(y - Y) > 0.5: continue
    dx, dz = math.cos(a) * (ln / 2 + 0.12), -math.sin(a) * (ln / 2 + 0.12); nx, nz = math.sin(a) * 0.12, math.cos(a) * 0.12
    P = np.array([p(x - dx - nx, z - dz - nz), p(x + dx - nx, z + dz - nz), p(x + dx + nx, z + dz + nz), p(x - dx + nx, z - dz + nz)])
    cv2.fillPoly(solid, [np.round(P * 4).astype(np.int32)], 1, shift=2)
solid = cv2.dilate(solid, np.ones((3, 3), np.uint8))
src = open('/home/claude/glitchprotocol/data/school.js').read(); S = json.loads(src[src.index('BC.SCHOOL = ') + 12:src.rindex('; })')])
free = solid == 0; lab, n = ndi.label(free)
comp = {}
for r in S['rooms']:
    if abs(r[2] - Y) > 0.3: continue
    i, j = [int(round(v)) for v in p(r[0], r[1])]
    if not (0 <= i < W and 0 <= j < H): continue
    l = lab[j, i]
    if l == 0:
        ys, xs = np.where(free[max(0, j - 15):j + 15, max(0, i - 15):i + 15])
        if not len(ys): continue
        k = np.argmin((ys - 15) ** 2 + (xs - 15) ** 2); l = lab[j - 15 + ys[k], i - 15 + xs[k]]
    comp.setdefault(int(l), []).append('%s@%.1f,%.1f' % (r[3], r[0], r[1]))
pairs = sorted(set((a, b) for v in comp.values() for a in v for b in v if a < b))
json.dump(pairs, open('/tmp/%s_pairs_%s.json' % (name, sys.argv[3] if len(sys.argv) > 3 else 'x'), 'w'))
print(name, 'room pairs sharing a space:', len(pairs))
