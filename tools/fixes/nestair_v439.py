"""v439: the north-east stair's glass, checked against the drawings (the elevations are the later design: their note, item 7, cut back
the curtain walling for "a more rhythmic strategy of windows").
  - Level 00, its north face: Elevation C draws brick and fins with a window at -16.39 .. -15.65 (cill 0.62, glass 1.06 to 2.75) - not
    the floor-to-ceiling screen v436 put there (the Level 00 sheet's ticks are the fins). Back to the wall and that window, as the
    v278 elevation pass had them. (The doors in from outside, v436, stay: the stair's only way in from the ground.)
  - Level 01: v251 had boxed the stairwell in floor-to-ceiling glass, 4 m high, with a roof over it. Neither drawing has that: the
    Level 01 sheet draws a balustrade round the stairwell (thin double lines) and Elevation C shows the 2D Classroom's windows over the
    stair with nothing in front of them. So: a glass balustrade on the stair's walls (as round its landing), open to the sky; and the
    three panes of glass a storey high standing over the flights (seals) taken out.
  python3 tools/fixes/nestair_v439.py"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
S = School()
Z0, Z1 = -133.959, -133.578
# ---- Level 00: the north face west of the doors
assert S.drop('nb1', 0.0, [-16.0, Z0 + 0.1, -12.85, Z1 - 0.1], 'glass', 'the floor-to-ceiling screen (v436)') == 1
assert S.drop('nb1', 0.0, [-18.0, Z0, -16.0, Z1], 'walls', 'v436 wall') == 1
L0 = S.lev('nb1', 0.0)
L0['walls'].append([-18.0, Z0, -16.391, Z1, 1, 'v439'])
L0['glass'].append([-16.391, Z0, -15.648, Z1, 1, 'el', [0.6, 1.05, 2.75, 2.75]])
L0['walls'].append([-15.648, Z0, -12.85, Z1, 1, 'v439'])
# ---- Level 01: no glass box, no roof; a balustrade round the stairwell on its walls
L1 = S.lev('nb1', 4.15)
for r in ([-18.0, -134.1, -17.8, -129.65], [-18.0, -134.1, -11.0, -133.85], [-11.1, -133.85, -10.95, -131.0]):
    assert S.drop('nb1', 4.15, r, 'glass', 'the stairwell glass box (v251)') == 1, r
assert S.drop('nb1', 4.15, [-18.2, -134.1, -8.9, -129.6], 'roof', 'the roof over the stairwell (v251)') == 1
st = [s for s in S.S['stairs'] if s.get('part') == 'nb1' and s.get('r') == [-13.0, -131.0, -11.0, -129.7]][0]
assert st.get('rails') == []
st['rails'] = [[-17.9, -133.77, -11.0, -133.77], [-17.9, -133.77, -17.9, -129.65], [-11.0, -133.77, -11.0, -131.0]]
# ---- the storey-high glass seals over the flights
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'seal.js'); s = open(p).read()
i = s.index('BC.SEAL = ') + 10; j = s.index(';', i); SEAL = json.loads(s[i:j]); n0 = len(SEAL)
GONE = ([4.15, 4.0, 23.73, -129.99], [4.15, 4.0, 26.685, -129.015], [4.15, 4.0, 27.535, -128.642])
SEAL = [q for q in SEAL if not (q[7] == 1 and any(all(abs(a - b) < 0.002 for a, b in zip(q[:4], g)) for g in GONE))]
assert n0 - len(SEAL) == 3, n0 - len(SEAL)
open(p, 'w').write(s[:i] + json.dumps(SEAL, separators=(',', ':')) + s[j:])
S.save(); print('done')
