# v260: wall faces made straight. Walls were read off the drawings as strips, and where one strip ran a little proud of the next, or
# a piece of one wall was traced a few centimetres off the line of the rest, a face that should run flat stepped in and out by 1-6 cm -
# a jutting ledge down the wall, or a row of teeth along it. Each storey's walls are traced in the part's own frame at 1 cm; wherever a
# face runs 30 cm or more, steps sideways by 1-6 cm and carries on the same way, the shorter of the two runs is brought onto the line
# of the longer: trimmed back if it stood proud (only where at least 4 cm of wall stays behind it), built out if it stood back (only
# into open space, with the finish of the wall it belongs to). Steps at a doorway are left; steps of 7 cm and more are kept (walls of
# different thickness meeting, as drawn). Repeated until no face changes.
import json, math, os, sys
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from fixlib import School
S = School(); PX = 0.01; MAXS = 6; tot_c = tot_a = 0
def drect(d): return d['r'] if isinstance(d, dict) else d
for pid, p in S.parts.items():
    for L in p['levels']:
        y = L['y']
        for it in range(6):
            R = L.get('walls', [])
            if not R: break
            X0 = min(r[0] for r in R) - 0.5; Z0 = min(r[1] for r in R) - 0.5; X1 = max(r[2] for r in R) + 0.5; Z1 = max(r[3] for r in R) + 0.5
            Wd, H = int((X1 - X0) / PX) + 1, int((Z1 - Z0) / PX) + 1
            def ij(x, z): return int(round((x - X0) / PX)), int(round((z - Z0) / PX))
            wm = np.zeros((H, Wd), np.uint8)
            for r in R: i0, j0 = ij(r[0], r[1]); i1, j1 = ij(r[2], r[3]); wm[j0:j1, i0:i1] = 1
            m = wm.copy(); DR = [drect(d) for d in L.get('doors', [])]
            for r in DR: i0, j0 = ij(r[0], r[1]); i1, j1 = ij(r[2], r[3]); m[j0:j1, i0:i1] = 1
            cs, _ = cv2.findContours(m, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
            acts = {}
            for c in cs:
                P = c[:, 0, :].astype(int)
                if len(P) < 4: continue
                n = len(P); E = [P[(k + 1) % n] - P[k] for k in range(n)]
                LONG = [k for k in range(n) if (E[k][0] == 0 or E[k][1] == 0) and abs(E[k]).sum() >= 30]
                for t, k in enumerate(LONG):
                    k2 = LONG[(t + 1) % len(LONG)]; btw = (k2 - k - 1) % n
                    if btw < 1 or btw > 8: continue
                    A, C = E[k], E[k2]
                    if int(np.dot(A, C)) <= 0 or (A[0] != 0) != (C[0] != 0): continue
                    ax = 0 if A[0] != 0 else 1; D = P[k2] - P[(k + 1) % n]
                    across, along = abs(int(D[1 - ax])), abs(int(D[ax]))
                    if not (1 <= across <= MAXS) or along > 3: continue
                    la, lc = abs(A).sum(), abs(C).sum()
                    # the shorter run (its two ends, its line) and the longer run's line
                    if la <= lc: s0, s1, line, tgt = P[k][ax], P[(k + 1) % n][ax], P[k][1 - ax], P[k2][1 - ax]
                    else: s0, s1, line, tgt = P[k2][ax], P[(k2 + 1) % n][ax], P[k2][1 - ax], P[k][1 - ax]
                    s0, s1 = min(s0, s1), max(s0, s1)
                    if s1 - s0 < 5: continue
                    # which side of the short run's face the wall is on: the contour pixel is the wall's own edge pixel
                    mid = (s0 + s1) // 2
                    def at(a, b): return m[b, a] if ax == 0 else m[a, b]
                    sol = 1 if at(mid, line + 1) and not at(mid, line - 1) else (-1 if at(mid, line - 1) and not at(mid, line + 1) else 0)
                    if sol == 0: continue
                    # face pixel rows: the wall occupies 'line' itself; its face is the boundary between line and line - sol
                    if (tgt - line) * sol > 0:   # the target lies inside the wall: the short run stands proud - trim it back
                        lo, hi = sorted((line, tgt - sol)); kind = 'cut'
                        chk = [at(a, tgt + sol * q) for a in range(s0, s1 + 1, 3) for q in range(0, 4)]
                        if not all(chk): continue   # (less than 4 cm of wall would be left behind)
                    else:                         # the target lies out in the room: the short run stands back - build it out
                        lo, hi = sorted((line - sol, tgt)); kind = 'add'
                        rng = [(a, b) for a in range(s0, s1 + 1) for b in range(lo, hi + 1)]
                        if any(at(a, b) for a, b in rng): continue   # (only into open space)
                    if ax == 0: r = [X0 + s0 * PX, Z0 + lo * PX, X0 + (s1 + 1) * PX, Z0 + (hi + 1) * PX]
                    else: r = [X0 + lo * PX, Z0 + s0 * PX, X0 + (hi + 1) * PX, Z0 + (s1 + 1) * PX]
                    r = [round(v, 3) for v in r]
                    if any(r[0] < d[2] + 0.05 and d[0] - 0.05 < r[2] and r[1] < d[3] + 0.05 and d[1] - 0.05 < r[3] for d in DR): continue   # (at a doorway: left)
                    # the finish: that of the wall piece whose face it is
                    if kind == 'add':
                        fx, fz = ((r[0] + r[2]) / 2, (r[1] - 0.01 if sol < 0 else r[3] + 0.01)) if ax == 0 else ((r[0] - 0.01 if sol < 0 else r[2] + 0.01), (r[1] + r[3]) / 2)
                        own = [w for w in R if w[0] - 0.005 <= fx <= w[2] + 0.005 and w[1] - 0.005 <= fz <= w[3] + 0.005]
                        if not own: continue
                        r = r + list(own[0][4:])
                    acts[tuple(r[:4])] = (kind, r)
            if not acts: break
            nc = na = 0
            for kind, r in acts.values():
                if kind == 'cut': S.cut(pid, y, r[:4], why='(v260 face trimmed)'); nc += 1
                else: L['walls'].append(r); na += 1
            tot_c += nc; tot_a += na
            print(pid, y, 'pass', it, 'trimmed', nc, 'built out', na)
print('faces trimmed', tot_c, 'built out', tot_a); S.save()
