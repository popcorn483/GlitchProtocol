# elevation F (the east arm's west face, x 7.6): the drawing's windows placed on the model's face - centres mapped from the
#  drawing's ends and its entrance bay onto the model's, widths at the drawing's scale - and each one moved the least it takes to stand
#  clear of the internal walls that meet the face (0.15 m from their faces), never into its neighbour
import json, sys
sys.path.insert(0, '/home/claude/glitchprotocol/tools/fixes')
from fixlib import School
W = json.load(open('/tmp/elev/elF_windows.json'))
S = School()
FFL = {0.0: 740, 4.15: 565}; A = [(3772, -107.5), (5590, -62.155), (6985, -33.8)]
SEGS = {0.0: [(-107.49, -64.67), (-59.64, -33.78)], 4.15: [(-107.54, -62.79), (-59.74, -33.88)]}
def z_of(px):
    for (p0, z0), (p1, z1) in zip(A, A[1:]):
        if px <= p1 or (p1, z1) == A[-1]: return z0 + (px - p0) * (z1 - z0) / (p1 - p0)
def isr(w): return isinstance(w, list) and len(w) >= 4 and isinstance(w[0], (int, float))
def junctions(y):
    L = S.lev('nb0', y); js = []
    for k in ('walls', 'glass', 'doors'):
        for w in L[k]:
            if not isr(w): continue
            if abs((w[0] + w[2]) / 2 - 7.75) <= 0.3 and k != 'doors': continue
            if w[0] <= 9.4 and w[2] > 8.1 and w[3] - w[1] < 0.8: js.append([w[1], w[3]])
    js.sort(); M = []
    for a in js:
        if M and a[0] <= M[-1][1] + 0.06: M[-1][1] = max(M[-1][1], a[1])
        else: M.append(list(a))
    return M
CL, GAP = 0.15, 0.35
out = []; log = []
for y in (0.0, 4.15):
    J = junctions(y); rows = []
    for q in W:
        if q['x1'] < 3772 or q['x0'] > 6985: continue
        st = min((yy for yy in FFL if q['gb'] <= FFL[yy] + 4), key=lambda yy: FFL[yy] - q['gb'])
        if st != y: continue
        c = (q['x0'] + q['x1']) / 2; w = (q['x1'] - q['x0']) / 43.3; zc = z_of(c)
        seg = [s for s in SEGS[y] if s[0] < zc < s[1]]
        if not seg: log.append([y, 'outside the face', round(zc, 2)]); continue
        rows.append([zc - w / 2, zc + w / 2, q, seg[0]])
    rows.sort(key=lambda r: r[0])
    placed = []
    for a, b, q, seg in rows:
        def ok(a2, b2):
            if a2 < seg[0] + 0.5 or b2 > seg[1] - 0.5: return False
            if any(a2 < j[1] + CL and b2 > j[0] - CL for j in J): return False
            if any(a2 < p[1] + GAP and b2 > p[0] - GAP for p in placed): return False
            return True
        best = None
        for k in range(0, 400):
            for d in ((k * 0.01,) if k == 0 else (k * 0.01, -k * 0.01)):
                if ok(a + d, b + d): best = d; break
            if best is not None: break
        if best is None: log.append([y, 'no room', round(a, 2), round(b, 2)]); continue
        placed.append([a + best, b + best]); log.append([y, round(a, 2), round(b, 2), 'moved', round(best, 2)] if abs(best) > 0.005 else [y, round(a, 2), round(b, 2)])
        out.append(dict(q, x0=round((a + best + 107.49) * 43.3, 1), x1=round((b + best + 107.49) * 43.3, 1)))
json.dump(out, open('/home/claude/glitchprotocol/tools/elev/elF_windows.json', 'w'))
json.dump({"windows": "tools/elev/elF_windows.json", "part": "nb0", "axis": "z", "map": [-107.49, 0, 43.3], "dir": 1,
           "ffl": {"0.0": 740, "4.15": 565}, "segs": [[4.15, s[0], s[1], 7.72] for s in SEGS[4.15]] + [[0.0, s[0], s[1], 7.75] for s in SEGS[0.0]], "band": 0.35},
          open('/home/claude/glitchprotocol/tools/elev/elevF.json', 'w'), indent=1)
for l in log: print(l)
print(len(out), 'windows')
