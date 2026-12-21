"""v439: floor-to-ceiling glass checked against the drawings, outside the north-east stair (nestair_v439.py):
  - the Level 00 toilets' outside wall (Male WC, Female WC, on the court between the wings): drawn as a stack of thin parallel strips of
    glass, so the wall came out as one sheet of glass floor to ceiling - over the Female WC's brick pier too - beside the outside door
    ED00-0016, with the cubicles in full view. The Level 00 sheet draws a window to each, the brick pier, then a narrow side light to
    the door: one window per toilet now (js/world.js no longer builds glass to the floor into a toilet, shower or changing room just
    because a door is beside it), the pier in brick, the side light as drawn;
  - the Material Store's east wall: a narrow window 1.4 m from its door was built floor to ceiling as if it were the door's side light;
    a window like the one beside it.
  python3 tools/fixes/glass_v439.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
S = School()
L = S.lev('nb1', 0.0)
# ---- the toilets' outside wall: every strip of glass in the band goes, the windows, pier and side light go in
box = (-30.5, -110.62, -21.7, -109.97)
inb = lambda w: w[0] >= box[0] - 1e-3 and w[2] <= box[2] + 1e-3 and w[1] >= box[1] - 1e-3 and w[3] <= box[3] + 1e-3
n = len(L['glass']); L['glass'] = [g for g in L['glass'] if not inb(g)]; print('toilet wall glass strips out:', n - len(L['glass']))
assert S.drop('nb1', 0.0, [-28.804, -110.592, -26.518, -110.541], 'walls', 'a strip of wall standing inside the Male WC window') == 1
T0, T1 = -110.6, -110.03
L['glass'].append([-30.48, T0, -26.467, T1, 1])                 # the Male WC's window
L['glass'].append([-25.654, T0, -24.26, T1, 1])                 # the Female WC's window
L['walls'].append([-24.26, T0, -22.91, T1, 1, 'v439'])          # the brick pier
L['glass'].append([-22.91, T0, -21.82, T1, 1])                  # the side light to door ED00-0016
# ---- the Material Store's east window
m = [g for g in L['glass'] if g[:4] == [30.836, -120.701, 31.09, -119.888]]
assert len(m) == 1; m[0][:] = m[0][:5] + ['v439', [0.45, 1.1, 3.1, 3.75]]   # (as the window beside it: cill 0.45, panel to 1.1, glass to 3.1, louvre)
S.save(); print('done')
