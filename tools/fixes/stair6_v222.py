# v222: Staircore 6 (by the lift between the main block and the science wing, B1 to Level 01) as the sheets draw it - square to the
#  world, not to the science wing: from its foot at the north-west, by the lift and the doors, the north flight runs east along
#  the core's north wall, turns round the east end and comes back west along the south side to land at the south-west. The same
#  on both storeys. Measured on the Level 00 sheet (the B1 one agrees within 0.2 m): north flight z -117.2..-115.5 from x 18.1,
#  the turn's outside reaching x 24.4, its inside x 22.75; the south flight's west end at x 18.5. Treads 1.75 m wide
#  (the science wing's frame turned back by its own angle: st.rot, js/world.js)
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
F = School()
A = F.parts['nb1']['ang']
CW = (21.03, -113.79); c = F.local('nb1', *CW); ri, ro = 1.65, 3.4
x0 = c[0] - (CW[0] - 18.1); xb = c[0] - (CW[0] - 18.5)
pts = [F.local('nb1', X, Z) for X in (18.0, 24.6) for Z in (-117.3, -110.3)]
cut = [round(min(p[0] for p in pts), 3), round(min(p[1] for p in pts), 3), round(max(p[0] for p in pts), 3), round(max(p[1] for p in pts), 3)]
n = 0
for st in F.S['stairs']:
    if st['type'] == 'ucurve' and st['part'] == 'nb1' and abs(st['c'][0] + 15.45) < 0.5:
        st.update({'c': [round(c[0], 3), round(c[1], 3)], 'ri': ri, 'ro': ro, 'x0': round(x0, 3), 'xb': round(xb, 3), 'm': 1, 'rot': A, 'cut': cut}); n += 1
        if st['y0'] < -1: st['openFoot'] = 2
print('Staircore 6:', n, 'flights', {'c': c, 'x0': x0, 'xb': xb, 'cut': cut})
F.save()
# the sheets' lines of the south flight where it swings out along the science wing's angle (outside the stair as built square):
#  its treads and outer edge had been built as a block of little walls at the flight's head - taken out
Q = [(18.2, -111.3), (22.2, -112.55), (22.05, -109.95), (18.95, -109.55)]
def inside(x, z):
    n = len(Q); ok = False
    for i in range(n):
        (x1, z1), (x2, z2) = Q[i], Q[(i + 1) % n]
        if (z1 > z) != (z2 > z) and x < x1 + (z - z1) * (x2 - x1) / (z2 - z1): ok = not ok
    return ok
F = School()
for pid in ('nb0', 'nb1'):
    for y in (-4.15, 0.0, 4.15):
        L = F.lev(pid, y); n0 = len(L['walls'])
        L['walls'] = [w for w in L['walls'] if not inside(*F.world(pid, (w[0] + w[2]) / 2, (w[1] + w[3]) / 2))]
        if n0 - len(L['walls']): print('south flight lines', pid, y, '-', n0 - len(L['walls']))
F.save()
