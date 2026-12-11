# v260: stairs whose footprint ran out through the wall beside them - the flight's treads and the slab under them showed through the
# far face of that wall as a row of grey teeth stepping up it (the Modern Languages room's wall against the north-east stair; a wall
# in Portora House). Each footprint is brought back to 3 cm inside the wall's far face.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from fixlib import School
S = School()
FIX = [('nb0', 'switch', [20.9, -37.0, 26.5, -33.985], 1, -36.952),    # (wall face z -36.982)
       ('ph', 'switch', [-17.1, -25.3, -14.2, -21.9], 2, -14.38),      # (wall face x -14.35)
       ('ph', 'switch', [14.0, -26.1, 18.388, -23.174], 3, -23.205)]   # (wall face z -23.174, flush)
for pid, ty, r, k, v in FIX:
    m = [s for s in S.S['stairs'] if s['part'] == pid and s['type'] == ty and 'r' in s and all(abs(a - b) < 1e-3 for a, b in zip(s['r'], r))]
    for s in m: s['r'][k] = v
    print(pid, ty, r, '->', [s['r'] for s in m])
S.save()
