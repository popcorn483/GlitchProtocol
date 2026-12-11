"""v251: the north-west stair (nb1, the core at the north-west corner of the classroom wing) re-laid exactly as the Level 00 / 01
sheets draw it. It had been fitted into a 3.4 m strip with 1.8 m flights (about 39 degrees) and 1.6 m landings, a stand-in wall
0.5 m inside the real west wall, and floor running out past it to the open air. As drawn (wing frame, metres):
  core inside  x -71.2 .. -67.0, z -129.4 .. -124.1 (open to the landing east of x -67.0 on every storey)
  north flight x -69.5 .. -67.0, z -129.4 .. -127.9 - up from the east (10 risers)
  NW landing   x -71.2 .. -69.5, z -129.4 .. -127.4
  short flight x -71.2 .. -69.5, z -127.4 .. -126.4 - up to the south (4 risers)
  SW landing   x -71.2 .. -69.5, z -126.4 .. -124.1
  south flight x -69.5 .. -67.0, z -126.1 .. -124.1 - up to the east (10 risers)
  the well between the long flights, x -69.5 .. -67.0, z -127.9 .. -126.1, open from B1 to the roof
  walls: north z -129.7 .. -129.4; west x -71.45 .. -71.2, glazed from z -128.6 to -126.1 (its mullions drawn)
24 risers of 173 mm a storey (4.15 m), treads about 275 mm. B1 to 00 and 00 to 01 the same, one above the other."""
from fixlib import School
S = School()
CORE = [-71.2, -129.4, -67.0, -124.1]
# the old stair (flights 1.8 m, landings 1.6 m)
n0 = len(S.S['stairs'])
S.S['stairs'] = [s for s in S.S['stairs'] if not (s['part'] == 'nb1' and (s.get('r') or [0])[0] < -66.9 and (s.get('r') or [0])[0] > -71 and (s.get('r') or [0, 0])[1] > -129.5 and (s.get('r') or [0, 0, 0, 0])[3] < -124.0)]
print('old stair entries dropped', n0 - len(S.S['stairs']))
# everything standing inside the core, on every storey; the floors inside it on 00 and 01 (the basement floor is the stair's foot)
for y in (-4.15, 0.0, 4.15):
    for key in ('walls', 'glass', 'lintels'): S.cut('nb1', y, CORE, key=key, why='inside the stair core')
    L = S.lev('nb1', y); n1 = len(L['walls'])
    L['walls'] = [w for w in L['walls'] if not (len(w) > 5 and w[5] == 'corr' and w[0] > -71 and w[2] < -64.9 and w[1] > -129.5 and w[3] < -124.2)]
    print('stand-in walls dropped', y, n1 - len(L['walls']))
for y in (0.0, 4.15):
    S.cut('nb1', y, CORE, key='floor', why='the stairwell')
    S.cut('nb1', y, [-72.95, -129.75, -71.2, -124.0], key='floor', why='floor out past the core wall into the open air')
    # the core's north and west walls as drawn (the west one glazed between its solid ends)
    S.add('nb1', y, [-71.45, -129.7, -64.8, -129.4, 1], key='walls', why='core north wall')
    S.add('nb1', y, [-71.45, -129.7, -71.2, -128.6, 1], key='walls', why='core west wall, north end')
    S.add('nb1', y, [-71.4, -128.6, -71.25, -126.1, 1], key='glass', why='core west window')
    S.add('nb1', y, [-71.45, -126.1, -71.2, -124.0, 1], key='walls', why='core west wall, south end')
S.add('nb1', -4.15, [-71.2, -129.7, -67.0, -129.4, 1], key='walls', why='core north wall (basement)')
S.add('nb1', -4.15, [-71.2, -124.1, -67.0, -123.85, 1], key='walls', why='core south wall (basement)')
S.add('nb1', 0.0, [-71.2, -124.1, -67.0, -123.95, 0], key='walls', why='core south wall (00, the cut left a gap)')
S.add('nb1', 4.15, [-71.2, -124.1, -67.0, -123.95, 0], key='walls', why='core south wall (01)')
R = 4.15 / 24
for Y in (-4.15, 0.0):
    a1, a2 = round(Y + 10 * R, 4), round(Y + 14 * R, 4)
    S.S['stairs'] += [
        {'part': 'nb1', 'type': 'straight', 'r': [-69.5, -129.4, -67.0, -127.9], 'side': 'E', 'y0': Y, 'y1': a1},
        {'part': 'nb1', 'type': 'flat', 'r': [-71.2, -129.4, -69.5, -127.4], 'y0': round(a1 - 0.3, 4), 'y1': a1},
        {'part': 'nb1', 'type': 'straight', 'r': [-71.2, -127.4, -69.5, -126.4], 'side': 'N', 'y0': a1, 'y1': a2},
        {'part': 'nb1', 'type': 'flat', 'r': [-71.2, -126.4, -69.5, -124.1], 'y0': round(a2 - 0.3, 4), 'y1': a2},
        {'part': 'nb1', 'type': 'straight', 'r': [-69.5, -126.1, -67.0, -124.1], 'side': 'W', 'y0': a2, 'y1': round(Y + 4.15, 4),
         # (balustrades on the storey it arrives at: round the well's edge; on 01 the flight below too)
         'rails': [[-67.0, -127.9, -67.0, -126.1]] if Y < -1 else [[-67.0, -129.4, -67.0, -126.1]]}]
print('new stair entries', 10)
S.save()
