# leak2.py L00|L01 [model.json] : every room (the plans' room tags) with its doors shut - can you get out of it? If so, the way out:
#  the path from the room's tag to the open air, and where it crosses the line of the building (the gap in the wall)
import json, math, numpy as np, cv2, sys
from scipy import ndimage as ndi
from collections import deque
RES = 0.0254 / 1.5; R2 = RES * 2
name = sys.argv[1]; MJ = sys.argv[2] if len(sys.argv) > 2 else '/tmp/wa/v249/model3.json'
Y = {'B1': -4.15, 'L00': 0.0, 'P0': 2.81, 'L01': 4.15, 'P1': 7.58, 'P2': 12.18}[name]; X0, X1, Z0, Z1 = -90.0, 75.0, -150.0, 0.0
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
rr = int(round(0.27 / R2)); solid = cv2.dilate(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * rr + 1, 2 * rr + 1)))   # (v286: the player's own width - a gap has to let a 0.56 m body through)
src = open('/home/claude/glitchprotocol/data/school.js').read(); S = json.loads(src[src.index('BC.SCHOOL = ') + 12:src.rindex('; })')])
foot = np.zeros((H, W), np.uint8)   # the building's own floors at this storey (any wing): inside the line of the building
for part in S['parts']:
    a = part.get('ang', 0) or 0; ca, sa = math.cos(a), math.sin(a)
    for L in part['levels']:
        if abs(L['y'] - Y) > 0.3: continue
        for f in L.get('floor', []):
            if not f: continue
            P = np.array([p(lx * ca + lz * sa, -lx * sa + lz * ca) for lx, lz in ((f[0], f[1]), (f[2], f[1]), (f[2], f[3]), (f[0], f[3]))]); cv2.fillPoly(foot, [np.round(P * 4).astype(np.int32)], 1, shift=2)
free = solid == 0
lab, n = ndi.label(free)
outl = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
CIRC = ('circ', 'corridor', 'foyer', 'lobby', 'street', 'landing', 'stair', 'concourse', 'atrium', 'entrance', 'canopy', 'courtyard', 'external', 'plant', 'void', 'ramp', 'terrace')
out = []
PHL = json.loads(open('/home/claude/glitchprotocol/data/ph_rooms.js').read().split('BC.PH_LABELS = ')[1].split(';')[0])
for r in S['rooms'] + [[q[0], q[1], q[2], q[4] + ' (PH ' + q[3] + ')'] for q in PHL]:
    if abs(r[2] - Y) > 0.3: continue
    i, j = [int(round(v)) for v in p(r[0], r[1])]
    if not (0 <= i < W and 0 <= j < H): continue
    l = lab[j, i]
    if l == 0:   # (the tag is on something solid: the nearest free cell)
        ys, xs = np.where(free[max(0, j - 15):j + 15, max(0, i - 15):i + 15])
        if not len(ys): continue
        k = np.argmin((ys - 15) ** 2 + (xs - 15) ** 2); j, i = j - 15 + ys[k], i - 15 + xs[k]; l = lab[j, i]
    if l not in outl: continue
    # the way out: BFS from the tag to the border, then the first step off the building's floor
    prev = {(j, i): None}; q = deque([(j, i)]); end = None
    while q:
        c = q.popleft()
        if c[0] in (0, H - 1) or c[1] in (0, W - 1): end = c; break
        for dj, di in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nb = (c[0] + dj, c[1] + di)
            if nb in prev or not free[nb]: continue
            prev[nb] = c; q.append(nb)
    path = []; c = end
    while c: path.append(c); c = prev[c]
    path.reverse(); gap = None
    for c in path:
        if not foot[c]:
            gap = c; break
    gx = X0 + gap[1] * R2 if gap else None; gz = Z0 + gap[0] * R2 if gap else None
    out.append(dict(room=r[3], tag=[r[0], r[1]], x=round(gx, 2) if gap else None, z=round(gz, 2) if gap else None, circ=any(c in r[3].lower() for c in CIRC), path=[[round(X0 + c[1] * R2, 1), round(Z0 + c[0] * R2, 1)] for c in path[::40]]))
json.dump(out, open('/tmp/wa/v285/%s_leak3.json' % name, 'w'), indent=0)
print(name, 'rooms open to the outside with every door shut:', len(out))
for o in out: print(o)
