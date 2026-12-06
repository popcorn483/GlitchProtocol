# v222: corridors and the doors off them, walked through end to end (tools: /tmp/wa/v222/flood.py - the whole school flooded the way
#  the player walks, the game's own floor and collision rules, store doors shut - and every room it could not reach checked against
#  the architects' vector sheets)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
F = School()
# - Level 00, the corridor east of the ICT Hub (x 16.2-18.1, z -68.8): the pair of cross-corridor doors (corridor_v222.py) - one pair
L = F.lev('nb0', 0.0); n0 = len(L['doors'])
L['doors'] = [d for d in L['doors'] if not (16.1 < (d[0] + d[2]) / 2 < 18.2 and -68.9 < (d[1] + d[3]) / 2 < -68.6)]
F.add('nb0', 0.0, [16.2, -68.834, 18.136, -68.682], 'doors', 'the corridor doors, one pair (%d leaves out)' % (n0 - len(L['doors'])))
# - the staff stair by the main entrance (Level 00 to the Staff Room on Level 01): the line between its two flights ran on across
#   the half landing as a wall - nobody could turn on the landing. The landing is clear, as drawn
F.cut('nb0', 0.0, [-44.0, -29.1, -42.6, -28.74], 'walls', 'staff stair: the half landing')
# - the toilets: their entrances have no doors (the sheets draw each as an opening, the wall's outline carried over it with no
#   hatching), and several had been built shut - by v155 (the Dining Room toilets' lobbies, taken for stores), v176 (the Level 01
#   WCs and the Level 00 Male WC's lobby, taken for walls) and the extraction (the Male WC's way in from its lobby)
for r in ([-46.126, -75.45, -45.872, -74.3], [-42.367, -75.45, -42.113, -74.0], [-46.126, -70.03, -45.872, -68.75], [-42.367, -70.256, -42.113, -68.75]):
    F.drop('nb0', 0.0, r, 'walls', 'Dining Room toilets: lobby opening')
#   (and v155 had cut a doorway for the 'stores' into each lobby's wall with its D.WC - the wall is whole on the sheet)
for old, new in (([-45.21, -73.965, -42.113, -73.711], [-46.126, -73.965, -42.113, -73.711]), ([-45.27, -70.51, -42.367, -70.256], [-46.279, -70.51, -42.367, -70.256]),
                 ([-45.27, -70.25, -42.5, -70.206], [-45.75, -70.25, -42.5, -70.206])):
    if F.drop('nb0', 0.0, old, 'walls'): F.add('nb0', 0.0, new, 'walls', 'Dining Room toilets: the D.WC wall whole again')
F.lev('nb0', 0.0)['walls'] = [w + [0] if len(w) == 4 else w for w in F.lev('nb0', 0.0)['walls']]
F.drop('nb0', 4.15, [13.34, -106.53, 13.56, -105.31], 'walls', 'Level 01 WCs: the north toilet\'s way in')
F.drop('nb0', 4.15, [13.34, -101.18, 13.56, -100.06], 'walls', 'Level 01 WCs: the south toilet\'s way in')
F.drop('nb0', 0.0, [18.15, -58.4, 18.37, -57.25], 'walls', 'Level 00 Male WC: its lobby\'s way in from the corridor')
F.drop('nb0', 0.0, [20.777, -58.65, 20.96, -57.1], 'walls', 'Level 00 Male WC: from its lobby into the toilet')
#   the Level 00 Female WC by the ICT Hub (science wing): open to its lobby between the Hub's corner and the basins - the line there
#   is the change of floor finish, not a wall; and the riser cupboard's solid fill had run out over the lobby in front of its doors
F.cut('nb1', 0.0, [-25.2, -116.2, -23.8, -114.75], 'walls', 'Level 00 Female WC (science wing): its way in')
# - B1, the ICT Hub's circulation under the main stair: the pair of doors in its north screen, into the gym's corridor, had no
#   doorway - the screen (and the science wing's sheet's copy of the same line) ran straight across
X0, X1, Z0, Z1 = -40.43, -38.57, -93.0, -92.6
F.cut('nb0', -4.15, [X0, Z0, X1, Z1], 'walls', 'B1 ICT Hub circulation: the door pair')
F.cut('nb0', -4.15, [X0, Z0, X1, Z1], 'glass')
for key in ('walls', 'glass'):
    L = F.lev('nb1', -4.15); keep = []
    for w in L[key]:
        cx, cz = F.world('nb1', (w[0] + w[2]) / 2, (w[1] + w[3]) / 2)
        if X0 - 0.1 < cx < X1 + 0.1 and Z0 < cz < Z1: continue
        keep.append(w)
    print('nb1 B1', key, '-', len(L[key]) - len(keep)); L[key] = keep
F.add('nb0', -4.15, [X0, -92.9, X1, -92.75], 'doors', 'B1 ICT Hub circulation: the door pair')
F.save()
# - Level 01, Computer Graphics (L01_013): its way in from the corridor. v164 had built the 1 m 'panel' the sheet outlines beside the
#   opening as a wall - it is the end of the computer bench drawn into the doorway's reveal, and with the bench's own furniture in
#   front of what was left, the room could not be entered at all. The opening as the sheet's hatching gives it, 2.3 m
F.drop('nb1', 4.15, [-25.07, -121.06, -24.05, -120.8], 'walls', 'Computer Graphics: its way in')
# - Level 00, the technology workshop's double doors out to its yard (ED00-0007, east wall): the lines the sheet draws out from the
#   wall either side of them (the yard's edge marks) had been built as a box of glass round the doors outside - they opened into it
L = F.lev('nb1', 0.0); n0 = len(L['glass'])
L['glass'] = [g for g in L['glass'] if not (31.12 < (g[0] + g[2]) / 2 < 33.2 and -125.2 < (g[1] + g[3]) / 2 < -121.9)]
print('workshop yard doors: glass box -', n0 - len(L['glass']))
F.save()
# - and the v191 seal pass (data/seal.js) had closed the Level 01 south toilet's way in from its lobby (its two jambs' gap)
import json
SP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'seal.js')
s = open(SP).read(); a = s.index('BC.SEAL = ') + 10; b = s.index(';', a); Q = json.loads(s[a:b]); n0 = len(Q)
Q = [q for q in Q if not (abs(q[0] - 4.15) < 0.01 and 13.3 < q[2] < 13.9 and -101.4 < q[3] < -99.8)]
open(SP, 'w').write(s[:a] + json.dumps(Q, separators=(',', ':')) + s[b:]); print('seal -', n0 - len(Q))
# - Level 00, the sound lobby between the stage's stair and the corridor (by the Desk Store): its east wall (v164) stood 0.3 m inside
#   the lobby, leaving 0.65 m between it and the far jamb - too tight to get through between its two doors. On the sheet's line
F = School()
if F.drop('nb0', 0.0, [-58.2, -62.3, -58.1, -60.95], 'walls'): F.add('nb0', 0.0, [-57.92, -62.3, -57.82, -60.95, 0], 'walls', 'sound lobby: east wall on its line')
F.save()
