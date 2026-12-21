"""v436: where the north-east stair goes (the external stair by the ICT room, under the art rooms, facing the pitch).
The Level 00 and Level 01 sheets draw it as the art department's way down from the ART TERRACE (the flat roof over the ground floor
round the art rooms, which the 3D Classroom's east doors open onto) to the ground outside:
  - Level 00: the cage's north side is brick at its west end (x -18.0 .. -16.0, the wing's frame), a louvred screen (-16.0 .. -12.85),
    the way in from outside (-12.85 .. -10.7 - a pair of doors on the elevation) and brick again to the ICT room (-10.7 .. -9.35).
    The game had it shut all along: brick and two windows (the v269 straightening had laid the ICT room's window pattern across it),
    so the stair could not be reached from outside at all;
  - Level 01: the top landing opens east onto the terrace. The game had a balustrade across it, and (v271) a door through the
    2D Classroom's north wall - hatched brick on the sheet - as its only way off. The balustrade and that door come out: the stair now
    goes from the ground to the terrace, and the terrace to the 3D Classroom, as drawn.
  - the terrace runs on to the stair's screen as drawn: its slab over the east end of the stair's lobby, and over the ICT room's north
    strip (the recess there was flattened in v269 but left unroofed, with a parapet standing across the terrace) - both roofed, the
    parapets that stood on the terrace taken out.
  python3 tools/fixes/nestair_v436.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
S = School()
Z0, Z1 = -133.959, -133.578   # (the north face's thickness, as the pieces either side)
# ---- Level 00: the cage's north side
for r, k in (([-18.0, Z0, -16.391, Z1], 'walls'), ([-16.391, Z0, -15.648, Z1], 'glass'), ([-15.648, Z0, -13.418, Z1], 'walls'),
             ([-13.418, Z0, -11.584, Z1], 'glass'), ([-11.58, Z0, -10.1, Z1], 'walls'), ([-10.1, Z0, -9.28, Z1], 'glass'), ([-9.28, Z0, -7.43, Z1], 'glass')):
    assert S.drop('nb1', 0.0, r, k, 'the north face as it was') == 1, r
L0 = S.lev('nb1', 0.0)
L0['walls'].append([-18.0, Z0, -16.0, Z1, 1, 'v436'])                       # brick, the west end
L0['glass'].append([-16.0, Z0 + 0.1, -12.85, Z1 - 0.1, 1, 'full'])           # the louvred screen (a screen floor to head, as the cage's screens over it)
L0['doors'].append([-12.85, -133.86, -10.7, -133.68])                         # the way in: a pair of doors
L0['walls'].append([-10.7, Z0, -9.35, Z1, 1, 'v436'])                         # brick, to the ICT room
L0['glass'].append([-9.35, Z0, -7.43, Z1, 1, 'el', [0.05, 0.05, 3.0, 3.0]])   # the ICT room's glazing (v435), from its own corner
# ---- the top landing onto the terrace: no balustrades round it
st = [s for s in S.S['stairs'] if s.get('part') == 'nb1' and s.get('r') == [-13.0, -131.0, -11.0, -129.7]][0]
assert st['rails'] == [[-11.0, -131.0, -9.6, -131.0], [-9.6, -131.0, -9.6, -129.6]]; st['rails'] = []   # (north of it the terrace's slab now, east the terrace)
# ---- the door through the 2D Classroom's north wall (v271): brick, as drawn
assert S.drop('nb1', 4.15, [-10.9, -129.453, -9.85, -129.053], 'doors', 'the 2D Classroom door off the stair (v271)') == 1
S.lev('nb1', 4.15)['walls'].append([-10.9, -129.453, -9.85, -129.053, 1, 'v436'])
# ---- the terrace's slab: over the east end of the lobby, and over the ICT room's north strip
L0['roof'].append([-10.95, -133.85, -9.689, -130.962])
L0['roof'].append([-9.689, -133.959, -5.489, -132.861])
for r in ([-9.652, -132.791, -5.182, -132.537], [-9.652, -132.537, -9.398, -130.962], [-10.566, -130.962, -9.398, -130.708]):
    assert S.drop('nb1', 0.0, r, 'parapet', 'a parapet standing on the terrace') == 1, r
S.save(); print('done')
