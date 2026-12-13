import json, math, sys, numpy as np, cv2
D = json.load(open(sys.argv[1])); Y = float(sys.argv[2]); PTS = json.loads(sys.argv[3])
X0, Z0, ST, NX, NZ = -92.0, -190.0, 0.05, 3600, 3600
def fill(img, c):
    k, cx, cz, hw, hd, a = c[:6]; ca, sa = math.cos(a), math.sin(a); P = []
    for u, v in ((-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)): P.append(((cx + u * ca + v * sa - X0) / ST, (cz - u * sa + v * ca - Z0) / ST))
    cv2.fillPoly(img, [np.int32(np.round(P))], 1)
B = np.zeros((NZ, NX), np.uint8); F = B.copy(); C = B.copy(); FU = B.copy()
for c in D['L']:
    k, y0, y1 = c[0], c[6], c[7]
    if k in (1, 2, 8) and y0 <= Y + 1.6 <= y1: fill(B, c)
    if k in (3, 5) and abs(y1 - Y) < 0.35: fill(F, c)
    if k in (3, 4) and Y + 2.2 < y0 < Y + 9: fill(C, c)
    if k == 3 and abs(y1 - (Y + 4.15)) < 0.35: fill(FU, c)
BB = cv2.dilate(B, np.ones((3, 3), np.uint8))
pk = ((1 - BB) & (1 - F) & (1 - C)).astype(np.uint8)
n, lab, st, cen = cv2.connectedComponentsWithStats(pk, connectivity=4)
out = []; done = set()
for X, Z in PTS:
    l = lab[int((Z - Z0) / ST), int((X - X0) / ST)]
    if not l or l in done or st[l, 4] > 20 / (ST * ST): print('skip', X, Z, l, st[l, 4] if l else 0); continue
    done.add(l); m = (lab == l).astype(np.uint8); m = cv2.dilate(m, np.ones((5, 5), np.uint8)) & (1 - B)   # (out under the walls' faces)
    ys, xs = np.nonzero(m); stack = [np.float32(np.stack([xs, ys], 1))]
    while stack:
        P2 = stack.pop(); (cx2, cz2), (w2, h2), a2 = cv2.minAreaRect(P2)
        if len(P2) >= 0.6 * (w2 + 1) * (h2 + 1) or max(w2, h2) < 6:
            if len(P2) >= 4:
                rf = int(FU[int(cz2), int(cx2)] == 0); r = [round(X0 + cx2 * ST, 3), round(Z0 + cz2 * ST, 3), round((w2 + 1) * ST + 0.04, 3), round((h2 + 1) * ST + 0.04, 3), round(-math.radians(a2), 4)]
                out.append([Y] + r + [0]); out.append([round(Y + 4.15, 2)] + r + [2 if rf else 0])
            continue
        t = math.radians(a2 if w2 >= h2 else a2 + 90); u = (P2[:, 0] - cx2) * math.cos(t) + (P2[:, 1] - cz2) * math.sin(t)
        for half in (P2[u < 0], P2[u >= 0]):
            if len(half) >= 4: stack.append(half)
    print('notch', X, Z, 'cells', int(st[l, 4]))
p = '/home/claude/glitchprotocol/data/patch.js'; t = open(p).read(); i = t.index('BC.PATCH = ') + 11; j = t.index('; })'); A = json.loads(t[i:j])
open(p, 'w').write(t[:i] + json.dumps(A + out, separators=(',', ':')) + t[j:]); print('patches +', len(out), '=', len(A) + len(out))
