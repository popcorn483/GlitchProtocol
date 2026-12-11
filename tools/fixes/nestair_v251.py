"""v251: the external escape stair at the north-east corner of the classroom wing's long north side (nb1; Level 00 and 01 sheets,
the wing's frame x -18.0 .. -9.35, z -134.1 .. -129.6). On both sheets but never built - the trace had made bits of its flights
into scraps of wall, glass and floor out in the air at Level 01.
As drawn: a walled cage on the Level 00 podium (west and north walls, a louvred screen across part of the north side and an
opening beside it to come in by, the east wall), three flights with arrows all running one way round:
  north flight  x -16.3 .. -14.5, z -133.85 .. -132.1 - up to the west (8 risers)
  west landing  x -17.8 .. -16.3, z -133.85 .. -129.7
  south flight  x -16.3 .. -14.5, z -131.0 .. -129.7 - up to the east (8 risers)
  half landing  x -14.5 .. -13.0 (a window in the wall beside it)
  east flight   x -13.0 .. -11.0 - up to the east (8 risers) to Level 01 (24 risers of 173 mm)
  top landing   x -11.0 .. -9.6 at Level 01, a door from it into the building; balustrades round it; the roof drawn over the lot
At Level 01 the cage is screened (the thin double lines round it)."""
from fixlib import School
S = School()
Z = [-18.6, -134.3, -8.8, -129.53]   # the stair's zone, outside the building's north face (z -129.6)
# the trace's scraps at Level 01 in the zone: walls, glass, floor, roof and parapet bits that are really the flights
for key in ('walls', 'glass', 'floor', 'roof', 'parapet'):
    L = S.lev('nb1', 4.15); n0 = len(L[key])
    L[key] = [w for w in L[key] if not (w and w[0] >= Z[0] and w[2] <= Z[2] and w[1] >= Z[1] and w[3] <= Z[3] + 0.0)]
    print('L01 scraps dropped', key, n0 - len(L[key]))
S.drop('nb1', 4.15, [-14.641, -131.011, -14.491, -129.461], key='floor', why='a strip of floor over the flight')
R = 4.15 / 24
y1, y2 = round(8 * R, 4), round(16 * R, 4)
# Level 00: the cage
for r, k in (([-18.0, -134.1, -17.8, -129.65, 1], 'walls'), ([-18.0, -134.1, -16.1, -133.85, 1], 'walls'), ([-16.1, -134.05, -13.0, -133.9, 1, 'full'], 'glass'),
             ([-11.0, -134.1, -9.35, -133.85, 1], 'walls'), ([-9.6, -133.85, -9.35, -133.6, 1], 'walls')):
    S.add('nb1', 0.0, r, key=k, why='escape stair cage (Level 00)')
# Level 01: the screens round the stair's void, the top landing (a floor of the storey), the door into the building
for r in ([-18.0, -134.1, -17.8, -129.65, 1, 'full'], [-18.0, -134.1, -11.0, -133.85, 1, 'full'], [-11.1, -133.85, -10.95, -131.0, 1, 'full']):
    S.add('nb1', 4.15, r, key='glass', why='escape stair screen (Level 01)')
S.add('nb1', 4.15, [-11.0, -131.0, -9.6, -129.6], key='floor', why='escape stair top landing')
S.cut('nb1', 4.15, [-10.95, -129.65, -9.95, -129.2], key='glass', why='glass in the doorway')
S.add('nb1', 4.15, [-10.95, -129.65, -9.95, -129.2], key='doors', why='door from the escape stair into Level 01')
L = S.lev('nb1', 4.15); L['roof'].append([-18.2, -134.1, -8.9, -129.6]); print('canopy roof over the stair')
S.S['stairs'] += [
    {'part': 'nb1', 'type': 'straight', 'r': [-16.3, -133.85, -14.5, -132.1], 'side': 'E', 'y0': 0.0, 'y1': y1},
    {'part': 'nb1', 'type': 'flat', 'r': [-17.8, -133.85, -16.3, -129.7], 'y0': round(y1 - 0.3, 4), 'y1': y1},
    {'part': 'nb1', 'type': 'straight', 'r': [-16.3, -131.0, -14.5, -129.7], 'side': 'W', 'y0': y1, 'y1': y2},
    {'part': 'nb1', 'type': 'flat', 'r': [-14.5, -131.0, -13.0, -129.7], 'y0': round(y2 - 0.3, 4), 'y1': y2},
    {'part': 'nb1', 'type': 'straight', 'r': [-13.0, -131.0, -11.0, -129.7], 'side': 'W', 'y0': y2, 'y1': 4.15,
     'rails': [[-11.0, -131.0, -9.6, -131.0], [-9.6, -131.0, -9.6, -129.6]]}]
print('escape stair: 3 flights, 2 landings')
S.save()
