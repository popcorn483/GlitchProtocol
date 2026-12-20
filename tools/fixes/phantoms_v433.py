"""v433: a run over the whole school for walls standing with the outside on both sides (the game's own colliders, every storey),
each checked against the architects' sheets (Level B1 -1400, Level 00 -1401, Level 01 -1402; the B1 sheet registered to the game's
walls by correlation, 12 px across and 296 px down from the Level 00 sheet's frame at 200 dpi).
Found, and not on the sheets:
  1. the square-on wing's east face carried straight across the recess in front of its east stair (x 26.6, z -66 .. -60): on both
     sheets the stair's glazed wall and its outside door stand back in the recess, open to the east - a storey of brick and windows
     on each floor shut the stair's door into a box. Taken out; the classroom blocks' corners either side made flush.
  2. (js/world.js) the first floor's wall over the west entrance's porch (x 7.5 .. 11.6, z -62.5): it stands on the floor's edge
     over the porch, and was carried down to the ground in the porch on Level 00 - the Level 00 sheet has the porch open.
  3. a pane straightened in v431 on Level 01 by Steele Hall (x -62.7, z -41.8), laid as part of the plan, came down to the
     ground with nothing under it: back to a closing piece of its own storey, square to the wing.
The rest the run found are drawn on the sheets: walls of rooms over voids (Steele Hall's hall, the music block's stores), the light
well's walls, outside walls running down a slope, the escape stair's screen, an open door leaf, and the ERGS letters on the plaza.
  python3 tools/fixes/phantoms_v433.py"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
S = School()
n = 0
for y, key, r in ((0.0, 'walls', [26.368, -65.293, 26.825, -62.236]), (0.0, 'glass', [26.368, -66.052, 26.825, -65.293]),
                  (0.0, 'glass', [26.367, -62.236, 26.824, -60.236]), (4.15, 'walls', [26.392, -65.247, 26.798, -62.213]),
                  (4.15, 'glass', [26.391, -65.914, 26.797, -65.247]), (4.15, 'glass', [26.393, -62.213, 26.799, -60.374])):
    n += S.drop('nb0', y, r, key, 'across the east stair\'s recess')
assert n == 6, n
# (the blocks' east walls end at their own corners, not past them into the recess)
for y, old, new in ((0.0, [26.368, -71.776, 26.825, -66.052], -66.243), (4.15, [26.39, -71.339, 26.796, -65.914], -66.294)):
    L = S.lev('nb0', y); w = [q for q in L['walls'] if all(abs(a - b) < 0.006 for a, b in zip(q[:4], old))][0]; w[3] = new
for y, old, new in ((0.0, [26.367, -60.236, 26.824, -58.19], -59.588), (4.15, [26.393, -60.374, 26.799, -58.19], -59.69)):
    L = S.lev('nb0', y); w = [q for q in L['walls'] if all(abs(a - b) < 0.006 for a, b in zip(q[:4], old))][0]; w[1] = new
# 3. the v431 pane back to a closing piece of Level 01 alone
assert S.drop('nb0', 4.15, [-62.717, -42.22, -62.657, -41.283], 'glass', 'pane carried to the ground') == 1
SP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'seal.js')
ss = open(SP).read(); si = ss.index('BC.SEAL = ') + 10; sj = ss.rindex('; })'); SEAL = json.loads(ss[si:sj])
SEAL.append([4.15, 4.0, -62.687, -41.7515, 0.937, 0.06, 1.5708, 1, 1, 'v433'])
S.save(); open(SP, 'w').write(ss[:si] + json.dumps(SEAL, separators=(',', ':')) + ss[sj:]); print('done')
