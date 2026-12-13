"""v271: the user's reports - the hub's curved stair had pieces of wall and glass standing on its treads (the v269 straightening had
read its stepped outline as a wall) and duplicate glazing along its second leg where the stair draws its own; the Level 01 corridor
by Geography had a slanted wall across the cupboard there, leaving gaps; the north-east stair arrived at Level 01 with no way off it.
Run once on the v270 data (data/school.js, data/seal.js)."""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
S = School()
SP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'seal.js')
ss = open(SP).read(); si = ss.index('BC.SEAL = ') + 10; sj = ss.rindex('; })'); SEAL = json.loads(ss[si:sj])

# ---------------------------------------------------------------- 1. the curved stair in the hub
st = [s for s in S.S['stairs'] if s.get('type') == 'ucurve' and abs(s['y0']) < 0.1 and s['part'] == 'nb1'][0]
c = st['c']; rot = st.get('rot', 0); m = st.get('m', 0); ri, ro = st['ri'], st['ro']; x0, xb = st['x0'], st.get('xb', st['x0'])
def inv(px, pz):   # the part's frame -> the stair's own
    dx, dz = px - c[0], pz - c[1]; cr, sr = math.cos(rot), math.sin(rot); t = dx * cr + dz * sr; dz = -dx * sr + dz * cr; dx = t
    return (c[0] + dx, c[1] + dz * (-1 if m else 1))
def on_treads(px, pz, M=0.15):
    x, z = inv(px, pz); dz = z - c[1]
    if x > c[0]: return ri + M < math.hypot(x - c[0], dz) < ro - M
    if dz > 0: return x >= x0 - 0.05 and ri + M < dz < ro - M
    return x >= xb - 0.05 and ri + M < -dz < ro - M
def by_edge(px, pz):   # along the outside of the turn and of the legs, where the stair draws its own string and balustrade
    x, z = inv(px, pz); dz = z - c[1]
    if x > c[0]: return ro - 0.25 < math.hypot(x - c[0], dz) < ro + 0.5
    return dz < 0 and x >= xb - 0.3 and ro - 0.25 < -dz < ro + 0.5   # (only the second leg's side - the first runs along the hall's north wall)
n = 0
for y in (0.0, 4.15):
    L = S.lev('nb1', y)
    for key in ('walls', 'glass'):
        keep = []
        for w in L[key]:
            cx, cz = (w[0] + w[2]) / 2, (w[1] + w[3]) / 2
            if on_treads(cx, cz) or (y == 0.0 and key == 'glass' and by_edge(cx, cz)): n += 1; continue
            keep.append(w)
        L[key] = keep
print('stair: data pieces on its treads', n)
n0 = len(SEAL); out = []
for q in SEAL:
    if abs(q[0]) < 0.1 or abs(q[0] - 4.15) < 0.1:
        a = S.parts['nb1'].get('ang', 0); lx, lz = S.local('nb1', q[2], q[3])
        if on_treads(lx, lz) or (abs(q[0]) < 0.1 and by_edge(lx, lz) and q[4] < 2.0): print('  seal out', q); continue
    out.append(q)
SEAL[:] = out; print('stair: seal pieces out', n0 - len(SEAL))

# ---------------------------------------------------------------- 2. the Level 01 corridor by Geography: the cupboard's front straight
n0 = len(SEAL); SEAL[:] = [q for q in SEAL if not (abs(q[0] - 4.15) < 0.1 and abs(q[2] - 18.333) < 0.01 and abs(q[3] + 48.924) < 0.01)]; print('corridor slant out', n0 - len(SEAL))
L1 = S.lev('nb0', 4.15)
for d in [d for d in L1['doors'] if abs(d[0] - 18.186) < 0.01 and abs(d[1] + 48.226) < 0.01]: L1['doors'].remove(d); print('cupboard door out', d)
L1['walls'].append([18.136, -49.835, 18.44, -47.193, 0]); print('corridor wall straight, x 18.14-18.44')

# ---------------------------------------------------------------- 3. the north-east stair: a door from its head into the 2D Classroom
S.cut('nb1', 4.15, [-10.9, -129.5, -9.85, -129.0], 'walls', 'the stair head\'s wall')
S.add('nb1', 4.15, [-10.9, -129.453, -9.85, -129.053], 'doors', 'the way off the stair into the 2D Classroom')

S.save()
open(SP, 'w').write(ss[:si] + json.dumps(SEAL, separators=(',', ':')) + ss[sj:])
print('saved')

# ---------------------------------------------------------------- 1b. (the same for the flight below, lower ground to ground floor)
S = School(); ss = open(SP).read(); si = ss.index('BC.SEAL = ') + 10; sj = ss.rindex('; })'); SEAL = json.loads(ss[si:sj])
n0 = len(SEAL); out = []
for q in SEAL:
    if abs(q[0] + 4.15) < 0.1:
        lx, lz = S.local('nb1', q[2], q[3])
        if on_treads(lx, lz): print('  seal out (B1)', q); continue
    out.append(q)
SEAL[:] = out; print('B1 stair: seal pieces out', n0 - len(SEAL))
L = S.lev('nb1', -4.15); nn = 0
for key in ('walls', 'glass'):
    keep = [w for w in L[key] if not on_treads((w[0] + w[2]) / 2, (w[1] + w[3]) / 2)]; nn += len(L[key]) - len(keep); L[key] = keep
print('B1 stair: data pieces out', nn)
S.save(); open(SP, 'w').write(ss[:si] + json.dumps(SEAL, separators=(',', ':')) + ss[sj:])

# ---------------------------------------------------------------- 4. the design classroom's west face: one straight glazed line, no gaps,
#  no stray brick pier standing in it
S = School(); ss = open(SP).read(); si = ss.index('BC.SEAL = ') + 10; sj = ss.rindex('; })'); SEAL = json.loads(ss[si:sj])
L = S.lev('nb1', 0.0)
for key in ('walls', 'glass'):
    n0 = len(L[key]); L[key] = [w for w in L[key] if not (w[0] >= 3.85 and w[2] <= 4.15 and w[1] >= -110.2 and w[3] <= -100.95)]; print('design room west face', key, n0 - len(L[key]))
L['glass'].append([3.96, -110.15, 4.06, -100.99, 1])
n0 = len(SEAL); out = []
for q in SEAL:
    if abs(q[0]) < 0.1:
        lx, lz = S.local('nb1', q[2], q[3])
        if 3.55 < lx < 4.45 and -109.9 < lz < -101.2: print('  seal out', q); continue
    out.append(q)
SEAL[:] = out; print('design room west face seal pieces out', n0 - len(SEAL))
S.save(); open(SP, 'w').write(ss[:si] + json.dumps(SEAL, separators=(',', ':')) + ss[sj:])

# ---------------------------------------------------------------- 5. the music corridor beside the hall: the hall's timber floor and its
#  7.5 m height had run on over it (the hall's zone began 1.3 m inside the corridor) - the hall's zone now stops at its own west wall
S = School()
for t in S.S.get('tall', []):
    if t[0] == 'nb0' and abs(t[1]) < 0.01 and abs(t[2] + 63.9) < 0.01: t[2] = -62.6; print('hall zone now from x -62.6')
S.save()

# ---------------------------------------------------------------- 6. the parapet round the General Office's roof: no gap where the face steps
S = School(); L0 = S.lev('nb0', 0.0)
L0['parapet'].append([-29.515, -40.437, -29.26, -37.236]); L0['parapet'].append([-30.074, -40.69, -29.26, -40.437]); print('parapet gap closed')
S.save()
