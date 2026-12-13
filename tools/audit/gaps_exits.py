# the way out: from a point inside, the shortest walk to the open (not through a wall, glazing, rail or door) - where it crosses the outline
import json, math, sys, numpy as np, cv2
from collections import deque
D = json.load(open(sys.argv[1])); Y = float(sys.argv[2]); seeds = json.loads(sys.argv[3])
X0, Z0, ST, NX, NZ = -92.0, -190.0, 0.1, 1800, 1800
def fill(img, c, grow=0.0):
    k, cx, cz, hw, hd, a = c[:6]; ca, sa = math.cos(a), math.sin(a); hw += grow; hd += grow; P = []
    for u, v in ((-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)): P.append(((cx + u * ca + v * sa - X0) / ST, (cz - u * sa + v * ca - Z0) / ST))
    cv2.fillPoly(img, [np.int32(np.round(P))], 1)
B = np.zeros((NZ, NX), np.uint8)
for c in D['L']:
    if c[0] in (1, 2, 8) and c[6] <= Y + 1.0 <= c[7]: fill(B, c, 0.03)
    if c[0] == 6 and c[6] <= Y + 1.0 <= c[7] and c[3] < 1.6 and c[4] < 1.6: fill(B, c)
for d in D['D']:
    if abs(d['y'] - Y) < 0.5: fill(B, [0, d['x'], d['z'], d['len'] / 2 + 0.06, 0.25, d['a']])
CV = np.zeros((NZ, NX), np.uint8)
for c in D['L']:
    if c[0] in (3, 4) and Y + 2.2 < c[6] < Y + 12: fill(CV, c, 0.1)
fo = D['foot']; FT = np.zeros((NZ, NX), np.uint8)
for j, row in enumerate(fo['rows']):
    z = fo['z0'] + j * fo['st']
    for i, ch in enumerate(row):
        if ch == '1': a0 = int((fo['x0'] + i * fo['st'] - X0) / ST); b0 = int((z - Z0) / ST); FT[max(0, b0):b0 + 3, max(0, a0):a0 + 3] = 1
FTe = cv2.erode(FT, np.ones((3, 3), np.uint8))
free = (1 - B).astype(bool)
for sx, sz in seeds:
    si, sj = int((sx - X0) / ST), int((sz - Z0) / ST); prev = -np.ones((NZ, NX), np.int32); prev[sj, si] = sj * NX + si; q = deque([(sj, si)]); end = None
    while q:
        j, i = q.popleft()
        if not CV[j, i] and (abs(j - sj) + abs(i - si)) > 5:
            end = (j, i); break
        for dj, di in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            jj, ii = j + dj, i + di
            if 0 <= jj < NZ and 0 <= ii < NX and free[jj, ii] and prev[jj, ii] < 0: prev[jj, ii] = j * NX + i; q.append((jj, ii))
    if not end: print('seed', sx, sz, 'sealed'); continue
    path = []; cur = end
    while True:
        path.append(cur); p = prev[cur[0], cur[1]]; pj, pi = divmod(int(p), NX)
        if (pj, pi) == cur: break
        cur = (pj, pi)
    path = path[::-1]; ex = path[-1]
    # the last point inside the outline before the walk leaves it
    li = path[-2] if len(path) > 1 else ex
    if len(sys.argv) > 4: print('   path tail', [(round(X0 + p[1] * ST, 2), round(Z0 + p[0] * ST, 2)) for p in path[-int(sys.argv[4]):]])
    print('seed', sx, sz, 'exit at', round(X0 + li[1] * ST, 2), round(Z0 + li[0] * ST, 2), 'out', round(X0 + ex[1] * ST, 2), round(Z0 + ex[0] * ST, 2), 'len', len(path))
