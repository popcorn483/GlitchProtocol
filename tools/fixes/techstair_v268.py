# v268: the technology area's curved stair (Level 00 to 01, in the open Systems and Design hall): it stands open in the hall on the plans -
# glass balustrades, no walls round its turn (the curved wall is Level B1's only). Marked open; js/world.js builds it so.
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from fixlib import School
S = School()
n = 0
for st in S.S['stairs']:
    if st.get('type') == 'ucurve' and st.get('part') == 'nb1' and abs(st.get('y0', 9) - 0.0) < 0.01 and abs(st['c'][0] + 15.162) < 0.01:
        st['open'] = 1; n += 1
print('open', n); assert n == 1
S.save()
