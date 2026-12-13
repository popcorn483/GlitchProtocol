# the windows of one elevation put on the model's facades, exactly as drawn (v278). Usage: apply.py <config.json>
#  config: { "windows": windows json (tools/elev/winx.py), "part": "nb1", "map": [lx0, px0, pxPerM] (local x = lx0 - (px - px0) / pxPerM,
#            or with "dir": 1, lx0 + ...), "ffl": {"0.0": px, "4.15": px}, "segs": [[y, xa, xb, zc]], "pxm": 43.3 (vertical) }
import json, sys, math, numpy as np
sys.path.insert(0, '/home/claude/glitchprotocol/tools/fixes')
from fixlib import School
C = json.load(open(sys.argv[1])); W = json.load(open(C['windows'])); S = School(); part = C['part']; AZ = C.get('axis', 'x') == 'z'
def SW(w): return [w[1], w[0], w[3], w[2]] + list(w[4:]) if AZ else list(w)   # (to along/across, and back: the same swap)
lx0, px0, k = C['map']; sgn = -1 if C.get('dir', -1) < 0 else 1
def lx(px): return lx0 + sgn * (px - px0) / k
FFL = {float(y): v for y, v in C['ffl'].items()}; pxm = C.get('pxm', 43.3)
def r5(v): return round(round(v / 0.05) * 0.05, 2)
win = {y: [] for y in FFL}
for q in W:
    ys = sorted(FFL, key=lambda y: FFL[y]); st = None
    for y in sorted(FFL):   # the storey whose floor is the first under the glass
        if q['gb'] <= FFL[y] + 4: st = y if st is None or FFL[y] < FFL[st] else st
    st = min((y for y in FFL if q['gb'] <= FFL[y] + 4), key=lambda y: FFL[y] - q['gb'], default=None)
    if st is None: continue
    f = FFL[st]; gb, gt, pb, lt = q['gb'], q['gt'], q['pb'], q['lt']
    sp = [r5((f - (pb if pb > gb + 3 else gb)) / pxm), r5((f - gb) / pxm), r5((f - gt) / pxm), r5((f - (lt if lt < gt - 5 else gt)) / pxm)]
    sp[0] = max(0.05, sp[0]); sp[1] = max(sp[0], sp[1])
    a, b = sorted((lx(q['x0']), lx(q['x1'])))
    if sp[0] < 0.2 and b - a > 2.4: continue   # (a glazed screen with doors in it: the plans' doors stand)
    win[st].append([round(a, 3), round(b, 3), sp])
log = []
for y, r in C.get('dropdoors', []):   # (doorways the elevation does not have - out of the face onto nothing: it draws a window there)
    L_ = S.lev(part, y); n0 = len(L_['doors']); L_['doors'] = [d for d in L_['doors'] if not all(abs(a - b) < 0.02 for a, b in zip(d[:4], r))]; log.append(['dropped door', y, r, n0 - len(L_['doors'])])
for y, xa, xb, zc in C['segs']:
    L0_ = S.lev(part, y); L = {k: [SW(w) if isinstance(w, list) and len(w) >= 4 and isinstance(w[0], (int, float)) else w for w in L0_.get(k, [])] for k in ('walls', 'glass', 'doors')}
    def horiz(w): return len(w) >= 4 and isinstance(w[0], (int, float)) and (w[2] - w[0]) >= (w[3] - w[1])
    inb = lambda w: abs((w[1] + w[3]) / 2 - zc) <= C.get('band', 0.35) and (w[0] + w[2]) / 2 > xa - 0.01 and (w[0] + w[2]) / 2 < xb + 0.01
    thick = [w for w in L['walls'] + L['glass'] if horiz(w) and inb(w) and 0.28 <= w[3] - w[1] <= 0.6]
    if len(thick) >= 2:
        X = np.array([(w[0] + w[2]) / 2 for w in thick]); Z0 = np.array([w[1] for w in thick]); A = np.polyfit(X, Z0, 1) if np.ptp(X) > 5 else [0, np.median(Z0)]
        T = float(np.median([w[3] - w[1] for w in thick]))
    else: A = [0, zc - 0.2]; T = 0.4
    if C.get('z0'): A = [0, C['z0']]; T = C.get('t', T)
    z0 = lambda x: float(np.polyval(A, x))
    doors = [d for d in L['doors'] if inb(d)]
    nW = len(L['walls']); nG = len(L['glass'])
    L['walls'] = [w for w in L['walls'] if not (horiz(w) and inb(w))]; L['glass'] = [w for w in L['glass'] if not (horiz(w) and inb(w))]
    # (v280) and the scraps lying across the face inside the new wall's own thickness - the old glazing's mullions and stubs, glass
    #  or plaster in the face's plane, showed as patches on it
    def inslab(w):
        if not (isinstance(w, list) and len(w) >= 4 and isinstance(w[0], (int, float))) or horiz(w): return False
        m = (w[0] + w[2]) / 2; return xa - 0.05 < m < xb + 0.05 and w[1] >= z0(m) - 0.06 and w[3] <= z0(m) + T + 0.06
    nS = len(L['walls']) + len(L['glass'])
    L['walls'] = [w for w in L['walls'] if not inslab(w)]; L['glass'] = [w for w in L['glass'] if not inslab(w)]
    nS -= len(L['walls']) + len(L['glass'])
    holes = sorted([[d[0], d[2], 'door'] for d in doors] + [[w[0], w[1], w[2]] for w in win[y] if w[0] >= xa - 0.05 and w[1] <= xb + 0.05 and not any(w[0] < d[2] and w[1] > d[0] for d in doors)])
    pos = xa; nw = 0
    for h in holes:
        if h[0] > pos + 0.01: L['walls'].append([round(pos, 3), round(z0((pos + h[0]) / 2), 3), round(h[0], 3), round(z0((pos + h[0]) / 2) + T, 3), 1])
        if h[2] != 'door': zz = z0((h[0] + h[1]) / 2); L['glass'].append([h[0], round(zz, 3), h[1], round(zz + T, 3), 1, 'el', h[2]]); nw += 1
        pos = max(pos, h[1])
    if pos < xb - 0.01: L['walls'].append([round(pos, 3), round(z0((pos + xb) / 2), 3), round(xb, 3), round(z0((pos + xb) / 2) + T, 3), 1])
    for k in ('walls', 'glass', 'doors'): L0_[k] = [SW(w) if isinstance(w, list) and len(w) >= 4 and isinstance(w[0], (int, float)) else w for w in L[k]]
    log.append([y, xa, xb, zc, 'removed walls', nW - len([w for w in L['walls']]), 'glass', nG - len(L['glass']), 'windows', nw, 'doors kept', len(doors), 'T', round(T, 2), 'scraps', nS])
S.save()
for l in log: print(l)
print({y: len(v) for y, v in win.items()})
