"""v250: walls and doors checked against the Level 00 / 01 drawings again (built model vs sheet overlays, and every door tag on the
sheets against the model's doors). Fixed here:
 - the Fitness Suite's north glazed screen was a scatter of glass slivers from both wings' traces: one clean pane, as drawn
 - a stray pane of glass standing in the service yard north of the sports hall (the yard's fence line traced as glazing): gone
 - the Technology workshop: two machines' hatched safety zones had been traced as walls (blocks of wall in the room): gone
 - doors on the drawings with no door in the model: the double doors at the east end of the corridor by the hall (ID00-0044),
   the double fire doors across the corridor between the Fitness Suite and the classroom (by its north door), the Level 01
   double doors from the corridor into the lift lobby (ID01-0014)"""
from fixlib import School
S = School()
def wbox(pid, w):
    pts = [S.world(pid, w[0], w[1]), S.world(pid, w[2], w[1]), S.world(pid, w[2], w[3]), S.world(pid, w[0], w[3])]
    return min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts)
def drop_in(pid, y, key, X0, Z0, X1, Z1, keep=lambda w, b: False, why=''):
    L = S.lev(pid, y); n0 = len(L[key])
    L[key] = [w for w in L[key] if keep(w, wbox(pid, w)) or not (lambda b: b[0] >= X0 and b[2] <= X1 and b[1] >= Z0 and b[3] <= Z1)(wbox(pid, w))]
    print('dropped', pid, y, key, n0 - len(L[key]), why)
# the Fitness Suite's north screen
drop_in('nb0', 0.0, 'glass', -42.3, -113.85, -39.8, -112.95, why='gym screen slivers')
drop_in('nb1', 0.0, 'glass', -42.3, -113.85, -39.8, -112.95, why='gym screen slivers (other wing)')
drop_in('nb1', 0.0, 'walls', -42.6, -113.7, -41.0, -112.7, why='wall slivers in the gym corner')
S.add('nb0', 0.0, [-42.11, -113.2, -39.9, -113.05, 1], key='glass', why='the gym north screen, one pane')
# the service yard's stray pane
drop_in('nb0', 0.0, 'glass', -44.7, -115.6, -44.0, -113.7, why='yard fence traced as glass')
# the workshop's machine zones
L = S.lev('nb1', 0.0); n0 = len(L['walls'])
L['walls'] = [w for w in L['walls'] if not (w[0] >= 10.6 and w[2] <= 13.6 and w[1] >= -133.51 and w[3] <= -131.5)]   # (the band along the facade, z < -133.5, stays)
print('dropped nb1 workshop machine walls', n0 - len(L['walls']))
# doors
S.add('nb0', 0.0, [-42.42, -67.85, -42.11, -65.94], key='doors', why='ID00-0044 corridor end double doors')
lx, lz = S.local('nb1', -34.12, -99.75); S.add('nb1', 0.0, [-64.3, round(lz - 0.1, 3), -62.43, round(lz + 0.1, 3)], key='doors', why='fire doors across the corridor by the gym')
S.add('nb0', 4.15, [17.97, -61.5, 18.2, -60.25], key='doors', why='ID01-0014 lift lobby double doors')
S.add('nb0', 4.15, [17.97, -61.95, 18.2, -61.5, 0], key='walls', why='the corridor wall up to the lift corner: the lobby door jamb (as drawn)')
S.save()
# Portora House, Level 01: the wide door from the landing into the west room - its open leaf had been traced as a wall standing in
#  the room, and a line across the doorway as another
S = School()
S.drop('ph', 7.58, [-29.923, -21.752, -28.602, -21.65], key='walls', why="the door's open leaf, traced as a wall")
S.drop('ph', 7.58, [-27.85, -22.5, -27.75, -20.2], key='walls', why='a line across the doorway')
S.add('ph', 7.58, [-28.55, -21.72, -27.7, -20.28], key='doors', why='the wide door from the landing into the west room (Level 01)')
S.save()
# open door leaves drawn on the Level 00 sheet and traced as thin walls standing a metre into the room beside their doors (each
#  checked on the sheet: a dashed swing from the stub's end to the doorway) - the game hangs its own leaf in every doorway
S = School()
for r in ([-66.751, -85.903, -66.7, -84.988], [-43.332, -70.663, -42.164, -70.612], [-32.969, -48.158, -31.75, -48.108], [-37.744, -46.584, -37.694, -45.669]):
    S.drop('nb0', 0.0, r, key='walls', why='a traced open door leaf')
S.save()
# the east front of the wing by the staff WCs (Level 00, x -29.3, z -48..-40, facing the courtyard): the curtain wall has two solid
#  panels in it (drawn as white outlined boxes between the glazing) - the trace took them for openings: a 2 m hole straight into the
#  building, the other filled by a sliver of glass set 0.4 m back. Both are panels of wall now, in the line of the glazing
S = School()
for r in ([-29.6, -48.08, -29.0, -45.99], [-29.6, -42.83, -29.0, -40.74]):
    S.cut('nb0', 0.0, r, key='glass', why='glass in the solid panel')
    S.cut('nb0', 0.0, r, key='walls', why='(re-laid)')
L = S.lev('nb0', 0.0); n0 = len(L['glass'])
L['glass'] = [g for g in L['glass'] if not (len(g) > 5 and g[5] == 'env' and g[0] >= -30.0 and g[2] <= -29.1 and g[1] >= -43.15 and g[3] <= -40.8)]
print('dropped the set-back glass slivers', n0 - len(L['glass']))
S.add('nb0', 0.0, [-29.52, -48.08, -29.09, -45.99, 3], key='walls', why='solid panel in the curtain wall')
S.add('nb0', 0.0, [-29.52, -42.83, -29.09, -40.74, 3], key='walls', why='solid panel in the curtain wall')
S.save()
# the north-west stair (Level B1 to 00): a Level B1 wall (the basement drawing's own stair layout) ran right across the half
#  landing into the middle flight - you could get down one flight and no further; and a stub of the basement core wall stood in
#  the top of the flight up to Level 00. The wall is cut back to the well's edge, the stub taken out
S = School()
S.drop('nb1', -4.15, [-70.83, -125.75, -67.26, -125.26], key='walls', why='B1 wall across the half landing')
S.add('nb1', -4.15, [-68.8, -125.75, -67.26, -125.6, 0], key='walls', why='(kept: the well side under the flight)')
S.drop('nb1', -4.15, [-67.25, -125.6, -67.0, -124.1], key='walls', why='core stub in the top of the flight')
S.save()
# Portora House's east stair tower (Level 00 to 01): its first flight began inside the thickness of the wall it is entered through,
#  so you climbed into the wall over the doorway and stuck on the third step. The flight now starts at the wall's inner face
S = School()
for s in S.S['stairs']:
    if s['part'] == 'ph' and s.get('type') == 'switch' and s.get('r') and abs(s['r'][0] - 13.7) < 0.01 and abs(s['y0'] - 2.81) < 0.01:
        s['r'][0] = 14.0; print('PH east stair now starts at x 14.0')
S.save()
S = School()
S.add('nb0', 0.0, [-30.5, -47.1, -29.3, -45.4], key='floor', why='the floor out to the new panel (the trace had notched it round the opening)')
S.save()
