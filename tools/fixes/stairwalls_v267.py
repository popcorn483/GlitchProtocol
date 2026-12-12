# v267: Staircore at the end of the corridor past the Fitness Room (Stair L00_060 / Staircore LB1_001, wing frame about x -71..-65,
# z -131..-124): at Level B1 its lobby stood open to the outside in two places - at its north-west corner (between the west wall's
# end at z -125.5 and the core wall at z -124, where only a glass fin stuck out west) and at its north-east corner (between the core
# wall's end at x -67 and the door's west jamb) - the user saw the stair from the grounds. Both closed in brick; the stray glass fin
# taken out.
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from fixlib import School
S = School()
L = S.lev('nb1', -4.15)
for g in ([-72.441, -126.035, -71.425, -125.628], [-72.39, -125.628, -71.425, -125.476], [-72.39, -125.476, -71.2, -125.374],
          [-71.425, -125.374, -71.2, -125.273], [-71.374, -125.527, -71.2, -125.476]):
    S.drop('nb1', -4.15, g, 'glass', 'stray glass fin at the lobby corner')
S.add('nb1', -4.15, [-71.425, -125.55, -71.2, -123.85, 1, 'v267'], 'walls', 'NW corner closed')
S.add('nb1', -4.15, [-67.25, -125.52, -67.0, -123.85, 1, 'v267'], 'walls', 'NE corner closed')
S.save()
