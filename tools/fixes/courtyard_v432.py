"""v432: the wall that does not exist (the user's report, by the technology rooms: standing on the grass under the soffit, a long brick
wall with windows and the paving through them). The angled wing's south face is set back here round a grassed court between the
corridor's glazing, the glazed end wall to the west and the Technology block to the east - but the plan carried the face's line straight
on across the open side of the court on Level 00, a storey of brick and windows standing out on the grass with the outside on both sides.
Its piers and windows are taken out; the face's own corner piers at either end stay, the corner at the Technology block closed solid.
Level 01 over the court (its floor, the soffit under it, its face) is as it was.
  python3 tools/fixes/courtyard_v432.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
S = School()
GONE = {'walls': [[-30.72, -129.401, -29.001, -128.981], [-28.119, -129.399, -26.005, -128.979], [-25.123, -129.398, -23.985, -128.978],
                  [-22.15, -129.396, -19.944, -128.976]],
        'glass': [[-32.368, -129.402, -30.72, -128.982], [-29.001, -129.4, -28.119, -128.98], [-26.005, -129.398, -25.123, -128.978],
                  [-23.985, -129.397, -22.15, -128.977], [-19.944, -129.394, -18.156, -128.974]]}
n = 0
for key, rs in GONE.items():
    for r in rs: n += S.drop('nb1', 0.0, r, key, 'the court\'s phantom face')
assert n == 9, n
L = S.lev('nb1', 0.0)
L['walls'].append([-18.288, -129.394, -18.156, -128.93, 1, 'v432'])   # (the Technology block's corner pier, solid to the face's line)
S.save(); print('done')
