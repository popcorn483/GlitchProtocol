"""v438: the ICT Classroom's (Mr Glass's room, ground floor) north windows at its west end - glass floor to ceiling since v435/v436
(where the glazed double doors and their side panes were) - are windows like the rest of the room's: wall to the cill, a lower pane,
the window, a louvre over (the elevation spec the room's other windows carry).
  python3 tools/fixes/ictwin_v438.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
S = School()
n = 0
for g in S.lev('nb1', 0.0)['glass']:
    if g[:4] in ([-9.35, -133.959, -7.43, -133.578], [-7.43, -133.959, -6.5, -133.578]) and g[6] == [0.05, 0.05, 3.0, 3.0]:
        g[6] = [0.3, 1.0, 2.8, 3.1]; n += 1
assert n == 2, n
S.save(); print('done')
