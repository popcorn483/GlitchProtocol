"""v270: the user's reports - doors that should not be there, a cupboard-width exit that led into the wall, the Ensemble room's
stepped diagonal wall, the Manufacture Room's south face (stacked panes, gaps, a pier where the curtain wall runs on), the cross of
walls standing in the middle of the east Manufacture Room (the drawing's symbol for the extract unit overhead), and the stepped,
finned east face of the Languages block with a pane sticking out of it into the grounds.
Run once on the v269 data (data/school.js, data/seal.js)."""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
S = School()
SP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'seal.js')
ss = open(SP).read(); si = ss.index('BC.SEAL = ') + 10; sj = ss.rindex('; })'); SEAL = json.loads(ss[si:sj])
TAG = 'u270'

def find_door(pid, y, X, Z, tol=0.35):
    L = S.lev(pid, y); out = []
    for d in L['doors']:
        wx, wz = S.world(pid, (d[0] + d[2]) / 2, (d[1] + d[3]) / 2)
        if math.hypot(wx - X, wz - Z) < tol: out.append(d)
    return out

def drop_door_fill(pid, y, X, Z, why):
    L = S.lev(pid, y); m = find_door(pid, y, X, Z)
    for d in m:
        L['doors'].remove(d); L['walls'].append([d[0], d[1], d[2], d[3], 0])
    print('door removed and walled', pid, y, (X, Z), len(m), why)

def inside(w, box): return w[0] >= box[0] - 0.01 and w[2] <= box[2] + 0.01 and w[1] >= box[1] - 0.01 and w[3] <= box[3] + 0.01

def clear(pid, y, key, box, thin=None, why=''):
    L = S.lev(pid, y); n0 = len(L[key])
    L[key] = [w for w in L[key] if not (inside(w, box) and (thin is None or min(w[2] - w[0], w[3] - w[1]) <= thin))]
    print('cleared', pid, y, key, box, n0 - len(L[key]), why)

# ---------------------------------------------------------------- 1. doors the school does not have
drop_door_fill('nb1', 4.15, -2.17, -124.09, 'the Level 01 small store\'s second door, into the Home Economics classroom')
drop_door_fill('nb0', 4.15, 15.21, -44.15, 'the extra door from the lobby into the Level 01 ICT classroom')

# ---------------------------------------------------------------- 2. the stage lobby's door out to the north yard
# the drawing's leaf stands between two deep jamb blocks with the outer skin of the wall carried on across it: a 0.63 m door into
# the wall. The opening is now 1.0 m and goes right through, the leaf a pair in it.
nb0 = S.lev('nb0', 0)
XA, XB = -58.13, -57.13
for w in nb0['walls']:
    if w[1] >= -47.76 and w[3] <= -47.03:   # the two jamb blocks, inside the lobby's end
        if abs(w[2] + 57.906) < 0.06 or abs(w[2] + 57.963) < 0.06 or abs(w[2] + 57.912) < 0.06: w[2] = XA
        if abs(w[0] + 57.359) < 0.06 or abs(w[0] + 57.302) < 0.06 or abs(w[0] + 57.353) < 0.06: w[0] = XB
new = []
for w in nb0['walls']:   # the outer wall: the opening through all of it
    if w[1] >= -47.06 and w[3] <= -46.6 and w[0] < XA and w[2] > XB:
        new.append([w[0], w[1], XA, w[3]] + w[4:]); new.append([XB, w[1], w[2], w[3]] + w[4:]); continue
    if w[1] >= -47.06 and w[3] <= -46.6 and abs(w[2] + 57.906) < 0.01: w = [w[0], w[1], XA, w[3]] + w[4:]
    if w[1] >= -47.06 and w[3] <= -46.6 and abs(w[0] + 57.359) < 0.01: w = [XB, w[1], w[2], w[3]] + w[4:]
    new.append(w)
nb0['walls'] = new
for d in find_door('nb0', 0, -57.63, -47.39): nb0['doors'].remove(d)
nb0['doors'].append([XA, -47.75, XB, -46.634]); print('stage lobby exit: 1.0 m, through the wall')

# ---------------------------------------------------------------- 3. the Ensemble Practice Room's diagonal wall: one straight wall
box = [-68.9, -50.46, -64.15, -49.72]
strips = [w for w in nb0['walls'] if inside(w, box) and (w[3] - w[1]) <= 0.06]
pts = []
for xs in [x / 20.0 for x in range(int(-68.55 * 20), int(-64.2 * 20))]:
    cov = [w for w in strips if w[0] <= xs <= w[2]]
    if cov: pts.append((xs, (min(w[1] for w in cov) + max(w[3] for w in cov)) / 2, max(w[3] for w in cov) - min(w[1] for w in cov)))
n = len(pts); mx = sum(p[0] for p in pts) / n; mz = sum(p[1] for p in pts) / n
k = sum((p[0] - mx) * (p[1] - mz) for p in pts) / sum((p[0] - mx) ** 2 for p in pts); th = sorted(p[2] for p in pts)[n // 2]
x0, x1 = -68.58, -64.465; z0, z1 = mz + k * (x0 - mx), mz + k * (x1 - mx)
nb0['walls'] = [w for w in nb0['walls'] if w not in strips]
SEAL[:] = [q for q in SEAL if not (len(q) > 9 and q[9] == 'j269' and abs(q[2] + 68.154) < 0.01 and abs(q[3] + 49.697) < 0.01)]
L0 = math.hypot(x1 - x0, z1 - z0); a = math.atan2(-(z1 - z0), x1 - x0)
SEAL.append([0.0, 4.15, round((x0 + x1) / 2, 3), round((z0 + z1) / 2, 3), round(L0 + 0.06, 3), round(max(0.2, min(th, 0.3)), 3), round(a, 4), 0, 0, TAG])
print('ensemble wall: %d strips -> one wall, slope %.3f, %.2f m' % (len(strips), k, L0))

# ---------------------------------------------------------------- 4. the Manufacture Room's south face: one straight curtain wall
nb1 = S.lev('nb1', 0)
LX0, LX1, FZ0, FZ1 = 2.44, 21.13, -134.1, -133.4
for key in ('walls', 'glass'):
    n0 = len(nb1[key]); nb1[key] = [w for w in nb1[key] if not (w[0] >= LX0 - 0.6 and w[2] <= LX1 + 0.01 and w[1] >= FZ0 and w[3] <= FZ1 and not (len(w) > 5 and w[5] == 'corr'))]
    print('south face', key, n0 - len(nb1[key]), 'strips out')
nb1['glass'].append([LX0, -134.0, LX1, -133.88, 1]); nb1['walls'].append([LX1 - 0.04, -134.06, LX1 + 0.31, -133.5, 1])
def line_z(x): return (-134.0 + 0.309017 * x) / 0.951057 + 0.0
n0 = len(SEAL)
SEAL[:] = [q for q in SEAL if not (abs(q[0]) < 0.1 and 44.0 < q[2] < 61.5 and abs((q[2] * -0.309017 + q[3] * 0.951057) - (-133.95)) < 0.7)]
print('south face seal pieces out', n0 - len(SEAL))

# ---------------------------------------------------------------- 5. the cross in the east Manufacture Room (an overhead unit drawn on the plan)
for r in ([27.686, -117.907, 31.14, -117.805], [28.956, -117.805, 29.058, -115.468], [28.956, -115.468, 29.007, -115.418]): S.drop('nb1', 0, r, 'walls', 'the drawing\'s cross')

# ---------------------------------------------------------------- 6. the Languages block's east face (x 26.4): piers, panes between, no fins
for y in (0.0, 4.15):
    L = S.lev('nb0', y); box = [26.3, -59.2, 27.2, -49.85]
    for key in ('walls', 'glass'):
        n0 = len(L[key]); L[key] = [w for w in L[key] if not (inside(w, box) and not (len(w) > 5 and w[5] in ('corr',)))]; print('east face', y, key, n0 - len(L[key]))
    n0 = len(L['glass']); L['glass'] = [w for w in L['glass'] if not (w[0] >= 26.8 and w[2] <= 28.6 and w[1] >= -59.75 and w[3] <= -59.1)]; print('the pane standing out into the grounds', y, n0 - len(L['glass']))
    for z0, z1 in ((-59.2, -58.064), (-58.064, -57.556), (-55.321, -54.813), (-54.813, -53.086), (-53.086, -52.578), (-50.394, -49.886)):
        L['walls'].append([26.365, z0, 26.822, z1, 1])
    for z0, z1 in ((-57.556, -55.321), (-52.578, -50.394)):
        L['glass'].append([26.52, z0, 26.66, z1, 1])
n0 = len(SEAL); SEAL[:] = [q for q in SEAL if not (26.2 < q[2] < 27.3 and -59.3 < q[3] < -49.8)]; print('east face seal pieces out', n0 - len(SEAL))

S.save()
open(SP, 'w').write(ss[:si] + json.dumps(SEAL, separators=(',', ':')) + ss[sj:])
print('saved')
