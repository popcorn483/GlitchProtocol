# v267: over the single-storey reception block (General Office, interview rooms: Level 00, x -38..-29.2, z -59.6..-34.6) the Level 01
# sheet draws only the outline of its roof below - a thin line along its east and north edges. That line had been read as Level 01
# glazing (with slivers of floor and roof along it): a 4 m high glass wall standing on the block's roof edge for 21 m, right in front
# of the Staff Room's east windows. Taken out; the Staff Room looks out over the roof to the courtyard again.
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from fixlib import School
S = School()
L = S.lev('nb0', 4.15)
BANDS = [(-29.8, -59.75, -28.9, -37.55), (-37.8, -59.75, -28.9, -59.2)]
def inb(w): return any(w[0] >= b[0] - 1e-6 and w[2] <= b[2] + 1e-6 and w[1] >= b[1] - 1e-6 and w[3] <= b[3] + 1e-6 for b in BANDS)
for key in ('glass', 'floor', 'roof', 'walls', 'parapet'):
    before = len(L.get(key, [])); L[key] = [w for w in L.get(key, []) if not (isinstance(w, list) and len(w) >= 4 and isinstance(w[0], (int, float)) and inb(w))]
    print(key, before, '->', len(L[key]))
S.save()
