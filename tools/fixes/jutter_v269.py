"""v269: no more juttering walls. Three kinds of trace left the walls and windows stepped and broken up:
  1. walls and glazing drawn at an angle on the sheets (the music block's splayed practice-room walls, the angled wing's junctions)
     were traced as staircases of little rectangles - each run is now one straight wall (or pane) at its true angle, laid as a
     'seal' piece (data/seal.js: world frame, any angle) and its staircase taken out;
  2. a window or a wall drawn with several close parallel lines (frame, glass, sill) came through as a stack of strips of different
     lengths, their ends stepping in and out - each stack is now one piece: a wall its full thickness, a pane on the stack's middle line;
  3. the v191 gap-closing pieces cut at odd angles (a few degrees off the wall they close) stood out of the walls - each is turned to
     the wall line it closes (its wing's square: 0/90 degrees, or the angled wing's 18 degrees).
Plus the user's reports: the doors to go, the window gap to glaze, the recesses to make flat."""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
S = School()
SP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'seal.js')
ss = open(SP).read(); si = ss.index('BC.SEAL = ') + 10; sj = ss.rindex('; })'); SEAL = json.loads(ss[si:sj])
TAG = 'j269'

def W(pid, x, z): return S.world(pid, x, z)
def floors_at(y):
    out = []
    for p in S.S['parts']:
        for L in p['levels']:
            if abs(L['y'] - y) < 0.05: out.append((p['id'], L))
    return out
def on_floor(X, Z, y):
    for pid, L in floors_at(y):
        lx, lz = S.local(pid, X, Z)
        if any(f[0] < lx < f[2] and f[1] < lz < f[3] for f in L['floor']): return True
    return False
STAIRS = S.S.get('stairs', [])
def near_stair(pid, y, lx, lz):
    for st in STAIRS:
        if st.get('part') != pid or not st.get('r'): continue
        if not (min(st.get('y0', 0), st.get('y1', 0)) - 0.2 <= y <= max(st.get('y0', 0), st.get('y1', 0)) + 0.2): continue
        r = st['r']
        if r[0] - 0.6 < lx < r[2] + 0.6 and r[1] - 0.6 < lz < r[3] + 0.6: return True
    return False

# ---------------------------------------------------------------- 4. the user's reports
nb0 = S.lev('nb0', 0); nb1 = S.lev('nb1', 0)
def drop_door(L, r, fill=None):
    m = [d for d in L['doors'] if all(abs(a - b) < 0.01 for a, b in zip(d[:4], r))]
    for d in m: L['doors'].remove(d)
    if fill: L['walls'].append(fill)
    print('door removed', r, len(m), 'filled' if fill else '')
drop_door(nb0, [-62.095, -51.054, -60.841, -50.783], [-62.13, -51.26, -60.88, -50.85, 0])     # the chair store's bi-fold onto the stage
drop_door(nb0, [-72.29, -76.454, -71.02, -76.403], [-72.29, -76.454, -71.02, -76.352, 0])     # the green door by the south practice rooms
drop_door(nb1, [-64.12, -109.5, -62.29, -109.3])                                              # the corridor's double doors by the labs
for q in SEAL:   # the gap in the angled wing's east face by the Technician's room: glazed, not walled
    if abs(q[2] - 7.437) < 0.01 and abs(q[3] + 128.675) < 0.01: q[7] = 1; print('seal glazed', q)
def drop_box(L, key, box, only_env=False, why=''):   # (only what lies wholly inside the box: a long pane reaching into it stays)
    n0 = len(L[key]); L[key] = [w for w in L[key] if not (w[0] >= box[0] - 0.02 and w[2] <= box[2] + 0.02 and w[1] >= box[1] - 0.02 and w[3] <= box[3] + 0.02 and (not only_env or (len(w) > 5 and w[5] == 'env')))]
    print('cleared', key, box, n0 - len(L[key]), why)
drop_box(nb1, 'glass', [-33.6, -125.5, -33.4, -123.8], True, 'the broken window set back behind the glazed gap')
drop_box(nb1, 'glass', [-32.6, -125.84, -32.45, -125.72], False, 'its reveal bits'); drop_box(nb1, 'glass', [-32.6, -123.6, -32.45, -123.49], False, '')
# the two recesses in the angled wing's south face: flat walls on the face line
drop_box(nb1, 'glass', [-9.2, -133.6, -5.3, -132.65], True, 'recess by the ICT room'); nb1['walls'].append([-9.35, -133.86, -5.44, -133.71, 1])
drop_box(nb1, 'glass', [3.1, -133.6, 5.3, -132.9], True, 'recess by Systems and Design'); nb1['walls'].append([2.94, -133.86, 5.18, -133.71, 1])
# the east exit: the door stands in the face, no box of glass round it
drop_box(nb1, 'glass', [30.6, -112.0, 33.1, -109.8], False, 'the glazed box round the east exit')
for q in list(SEAL):
    if len(q) < 10 and q[0] == 0 and math.hypot(q[2] - 65.655, q[3] + 96.18) < 0.05: SEAL.remove(q); print('seal removed (east exit)', q)


# the angled wing's north face east of the stair (x 39-48 in the world): a jumble of slivers, reveal bits and three layers of glass and
#  gap pieces one behind the other - cleared and laid again as the sheet draws it: one glazed line on the face, a brick pier every bay
def clear_local(L, box):
    for k in ('walls', 'glass'):
        L[k] = [w for w in L[k] if not (box[0] < (w[0] + w[2]) / 2 < box[2] and box[1] < (w[1] + w[3]) / 2 < box[3] and max(w[2] - w[0], w[3] - w[1]) < 1.6)]
clear_local(nb1, (8.0, -103.2, 16.85, -100.2))
nb1['glass'].append([8.0, -100.66, 16.85, -100.6, 1, 'j269f'])
for px in (8.05, 10.5, 12.95, 15.4): nb1['walls'].append([round(px - 0.15, 3), -100.95, round(px + 0.15, 3), -100.45, 1, 'j269f'])
for q in list(SEAL):
    if q[0] != 0: continue
    lx, lz = S.local('nb1', q[2], q[3])
    if 7.9 < lx < 16.95 and -103.3 < lz < -100.1: SEAL.remove(q)
print('north face rebuilt (x 39-48)')
# ---------------------------------------------------------------- 1. staircases -> straight pieces at their true angle
def comps(R):
    n = len(R); par = list(range(n))
    def f(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    order = sorted(range(n), key=lambda i: R[i][0])
    for ii, i in enumerate(order):
        a = R[i]
        for j in order[ii + 1:]:
            b = R[j]
            if b[0] - 0.03 > a[2]: break
            if a[0] - 0.03 <= b[2] and a[1] - 0.03 <= b[3] and b[1] - 0.03 <= a[3]: par[f(i)] = f(j)
    g = {}
    for i in range(n): g.setdefault(f(i), []).append(i)
    return list(g.values())
def fit(R, c):
    pts = [((R[k][0] + R[k][2]) / 2, (R[k][1] + R[k][3]) / 2) for k in c]
    mx = sum(p[0] for p in pts) / len(pts); mz = sum(p[1] for p in pts) / len(pts)
    sxx = sum((p[0] - mx) ** 2 for p in pts); szz = sum((p[1] - mz) ** 2 for p in pts); sxz = sum((p[0] - mx) * (p[1] - mz) for p in pts)
    th = 0.5 * math.atan2(2 * sxz, sxx - szz); d = (math.cos(th), math.sin(th)); nrm = (-d[1], d[0])
    perp = [(p[0] - mx) * nrm[0] + (p[1] - mz) * nrm[1] for p in pts]; rms = math.sqrt(sum(q * q for q in perp) / len(perp))
    deg = abs(math.degrees(th)) % 90; off = min(deg, 90 - deg)
    cp = []; ext = []
    for k in c:
        r = R[k]; cs = [(r[0], r[1]), (r[2], r[1]), (r[2], r[3]), (r[0], r[3])]
        cp += [(x - mx) * d[0] + (z - mz) * d[1] for x, z in cs]
        pn = [(x - mx) * nrm[0] + (z - mz) * nrm[1] for x, z in cs]; ext.append(max(pn) - min(pn))
    ext.sort()
    return dict(mx=mx, mz=mz, d=d, n=nrm, rms=rms, off=off, a=min(cp), b=max(cp), L=max(cp) - min(cp), t=ext[len(ext) // 2])
nsl = {'walls': 0, 'glass': 0}; removed = set()
for p in S.S['parts']:
    pid = p['id']
    for L in p['levels']:
        y = L['y']; h = L.get('h', 4.15)
        for key in ('walls', 'glass'):
            idx = [i for i, w in enumerate(L[key]) if max(w[2] - w[0], w[3] - w[1]) < 1.2]
            R = [L[key][i] for i in idx]; drop = set()
            for c in comps(R):
                if len(c) < 5: continue
                q = fit(R, c)
                if q['off'] < 4.5 or q['L'] < 1.0 or q['rms'] > 0.1: continue
                if near_stair(pid, y, q['mx'], q['mz']): continue
                # (each rectangle must be a step of it: none much longer than the run's own steps, all on the line)
                A = (q['mx'] + q['d'][0] * q['a'], q['mz'] + q['d'][1] * q['a']); B = (q['mx'] + q['d'][0] * q['b'], q['mz'] + q['d'][1] * q['b'])
                wa, wb = W(pid, *A), W(pid, *B); dx, dz = wb[0] - wa[0], wb[1] - wa[1]; Ln = math.hypot(dx, dz)
                cx, cz = (wa[0] + wb[0]) / 2, (wa[1] + wb[1]) / 2; ang = math.atan2(-dz, dx)
                gl = 1 if key == 'glass' else 0
                nx, nz = -dz / Ln, dx / Ln
                out = 0 if (on_floor(cx + nx * 0.6, cz + nz * 0.6, y) and on_floor(cx - nx * 0.6, cz - nz * 0.6, y)) else 1
                T = 0.06 if gl else max(0.1, min(0.3 if out else 0.2, q['t'] * 0.8))   # (a partition 100-200 mm, an outside wall up to 300)
                SEAL.append([y, h, round(cx, 3), round(cz, 3), round(Ln, 3), round(T, 3), round(ang, 4), gl, out, TAG])
                for k in c: drop.add(idx[k])
                nsl[key] += 1
                print('slant', pid, y, key, 'n', len(c), 'at', round(cx, 2), round(cz, 2), 'L', round(Ln, 2), 'off', round(q['off'], 1), 'T', round(T, 2), 'out', out)
            L[key] = [w for i, w in enumerate(L[key]) if i not in drop]

# ---------------------------------------------------------------- 1b. the shorter runs: three or more pieces the straight line passes
#  through, the run no thicker than a wall. A run within 8 degrees of square is a wall traced slightly askew: laid square; else at its angle
def through(R, c, q):
    lo, hi = 1e9, -1e9
    for k in c:
        r = R[k]; cs = [(r[0], r[1]), (r[2], r[1]), (r[2], r[3]), (r[0], r[3])]
        pn = [(x - q['mx']) * q['n'][0] + (z - q['mz']) * q['n'][1] for x, z in cs]; lo = min(lo, min(pn)); hi = max(hi, max(pn))
        cp = ((r[0] + r[2]) / 2 - q['mx']) * q['n'][0] + ((r[1] + r[3]) / 2 - q['mz']) * q['n'][1]
        if abs(cp) > (max(pn) - min(pn)) / 2 + 0.03: return None
    return hi - lo
for p in S.S['parts']:
    pid = p['id']
    for L in p['levels']:
        y = L['y']; h = L.get('h', 4.15)
        for key in ('walls', 'glass'):
            idx = [i for i, w in enumerate(L[key]) if max(w[2] - w[0], w[3] - w[1]) < 1.6 and (len(w) < 6 or w[5] in ('env',))]
            R = [L[key][i] for i in idx]; drop = set(); add = []
            for c in comps(R):
                if len(c) < 3: continue
                q = fit(R, c)
                if q['off'] < 4 or q['L'] < 0.6: continue
                sp = through(R, c, q)
                if sp is None or sp > 0.55 or near_stair(pid, y, q['mx'], q['mz']): continue
                gl = 1 if key == 'glass' else 0
                if q['off'] < 8:   # (square it up: one rect on the part's own axes)
                    th = math.atan2(q['d'][1], q['d'][0]); ax = 'x' if abs(math.cos(th)) > abs(math.sin(th)) else 'z'
                    t = 0.06 if gl else max(0.1, min(0.25, q['t'] * 0.8))
                    xs = [R[k][0] for k in c] + [R[k][2] for k in c]; zs = [R[k][1] for k in c] + [R[k][3] for k in c]
                    extra = R[c[0]][4:5] if len(R[c[0]]) > 4 else [0]
                    if ax == 'x': add.append([round(min(xs), 3), round(q['mz'] - t / 2, 3), round(max(xs), 3), round(q['mz'] + t / 2, 3)] + extra)
                    else: add.append([round(q['mx'] - t / 2, 3), round(min(zs), 3), round(q['mx'] + t / 2, 3), round(max(zs), 3)] + extra)
                    for k in c: drop.add(idx[k])
                    nsl[key] += 1; print('squared', pid, y, key, 'n', len(c), 'L', round(q['L'], 2), 'off', round(q['off'], 1)); continue
                A = (q['mx'] + q['d'][0] * q['a'], q['mz'] + q['d'][1] * q['a']); B = (q['mx'] + q['d'][0] * q['b'], q['mz'] + q['d'][1] * q['b'])
                wa, wb = W(pid, *A), W(pid, *B); dx, dz = wb[0] - wa[0], wb[1] - wa[1]; Ln = math.hypot(dx, dz)
                cx, cz = (wa[0] + wb[0]) / 2, (wa[1] + wb[1]) / 2; ang = math.atan2(-dz, dx); nx, nz = -dz / Ln, dx / Ln
                out = 0 if (on_floor(cx + nx * 0.6, cz + nz * 0.6, y) and on_floor(cx - nx * 0.6, cz - nz * 0.6, y)) else 1
                T = 0.06 if gl else max(0.1, min(0.3 if out else 0.2, q['t'] * 0.8))
                SEAL.append([y, h, round(cx, 3), round(cz, 3), round(Ln, 3), round(T, 3), round(ang, 4), gl, out, TAG])
                for k in c: drop.add(idx[k])
                nsl[key] += 1; print('slant2', pid, y, key, 'n', len(c), 'at', round(cx, 2), round(cz, 2), 'L', round(Ln, 2), 'off', round(q['off'], 1))
            L[key] = [w for i, w in enumerate(L[key]) if i not in drop] + add

# ---------------------------------------------------------------- 2. stacks of parallel strips -> one piece
nst = {'walls': 0, 'glass': 0}
for p in S.S['parts']:
    for L in p['levels']:
        for key in ('walls', 'glass'):
            Wl = L[key]; n = len(Wl)
            thin = [i for i, w in enumerate(Wl) if min(w[2] - w[0], w[3] - w[1]) <= 0.13 and max(w[2] - w[0], w[3] - w[1]) >= 0.25 and (len(w) < 6 or w[5] in ('env',))]
            par = {i: i for i in thin}
            def f(a):
                while par[a] != a: par[a] = par[par[a]]; a = par[a]
                return a
            for ii, i in enumerate(thin):
                a = Wl[i]; hz = (a[2] - a[0]) >= (a[3] - a[1])
                for j in thin[ii + 1:]:
                    b = Wl[j]
                    if ((b[2] - b[0]) >= (b[3] - b[1])) != hz: continue
                    if hz: ov = min(a[2], b[2]) - max(a[0], b[0]); la, lb = a[2] - a[0], b[2] - b[0]; gap = max(a[1], b[1]) - min(a[3], b[3])
                    else: ov = min(a[3], b[3]) - max(a[1], b[1]); la, lb = a[3] - a[1], b[3] - b[1]; gap = max(a[0], b[0]) - min(a[2], b[2])
                    if gap <= 0.02 and ov >= 0.6 * min(la, lb): par[f(i)] = f(j)
            G = {}
            for i in thin: G.setdefault(f(i), []).append(i)
            drop = set(); add = []
            for g in G.values():
                if len(g) < 2: continue
                rs = [Wl[i] for i in g]; hz = (rs[0][2] - rs[0][0]) >= (rs[0][3] - rs[0][1])
                ac = [((r[0] + r[2]) / 2 if hz else (r[1] + r[3]) / 2) for r in rs]
                if max(ac) - min(ac) > 0.6: continue   # (a diagonal run: left to step 1's kind of fix)
                x0 = min(r[0] for r in rs); z0 = min(r[1] for r in rs); x1 = max(r[2] for r in rs); z1 = max(r[3] for r in rs)
                if key == 'glass':
                    if hz: m = (z0 + z1) / 2; z0, z1 = m - 0.03, m + 0.03
                    else: m = (x0 + x1) / 2; x0, x1 = m - 0.03, m + 0.03
                elif (z1 - z0 if hz else x1 - x0) > 0.45: continue
                extra = rs[0][4:5] if len(rs[0]) > 4 else [0]
                add.append([round(x0, 3), round(z0, 3), round(x1, 3), round(z1, 3)] + extra); drop |= set(g); nst[key] += 1
            L[key] = [w for i, w in enumerate(Wl) if i not in drop] + add

# ---------------------------------------------------------------- 3. gap-closing pieces turned to their wall line
FAM = [0.0, math.pi / 2, -math.pi / 10, math.pi / 2 - math.pi / 10]
nsn = 0
for q in SEAL:
    if len(q) > 9: continue
    a = q[6]; best = None
    for f in FAM:
        d = (a - f + math.pi / 2) % math.pi - math.pi / 2
        if best is None or abs(d) < abs(best[0]): best = (d, f)
    if 0.02 < abs(best[0]) < 0.79:
        q[6] = round(a - best[0], 4); nsn += 1

# ---------------------------------------------------------------- 5. gap-closing pieces the plans' own walls and glass now cover
#  (the façades re-laid since v191 - v252's window-by-window fronts - stand where the seal pieces were put: two or three layers of
#  glass and wall one behind the other). A piece is dropped where the drawing's own walls or glass cover 85% of its length
def covered(X, Z, y):
    for p in S.S['parts']:
        for L in p['levels']:
            if abs(L['y'] - y) > 0.05: continue
            lx, lz = S.local(p['id'], X, Z)
            for k in ('walls', 'glass'):
                for w in L[k]:
                    if w[0] - 0.06 <= lx <= w[2] + 0.06 and w[1] - 0.06 <= lz <= w[3] + 0.06: return True
    return False
nred = 0; keep = []
for q in SEAL:
    if len(q) > 9: keep.append(q); continue
    F, Hh, cx, cz, Ln, T, a = q[0], q[1], q[2], q[3], q[4], q[5], q[6]
    dx, dz = math.cos(a), -math.sin(a); n = max(2, int(Ln / 0.2)); hit = 0
    for i in range(n + 1):
        u = -Ln / 2 + Ln * i / n
        if covered(cx + dx * u, cz + dz * u, F): hit += 1
    if hit >= 0.85 * (n + 1) and Ln < 3.5: nred += 1; continue
    keep.append(q)
SEAL[:] = keep
# ---------------------------------------------------------------- 6. the reveal slivers: small 'env' glass pieces left in the window reveals
nenv = 0
for p in S.S['parts']:
    for L in p['levels']:
        n0 = len(L['glass']); L['glass'] = [w for w in L['glass'] if not (len(w) > 5 and w[5] == 'env' and max(w[2] - w[0], w[3] - w[1]) < 0.6)]; nenv += n0 - len(L['glass'])
print('redundant seal pieces dropped', nred, 'reveal slivers dropped', nenv)
print('slants', nsl, 'stacks merged', nst, 'seals turned', nsn)
S.save()
open(SP, 'w').write(ss[:si] + json.dumps(SEAL, separators=(',', ':')) + ss[sj:])
