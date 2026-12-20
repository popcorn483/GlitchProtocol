"""v435: doors checked against the architects' plans. Every door the game has on Level 00 and Level 01 was matched with the door tags
the plans write beside each door (ID00-nnnn, ED00-nnnn, ID01-nnnn; read from the PDFs, upright and turned text both); doors with no
tag near them, and tags with no door, were then looked at one by one on the sheets (untagged doors - the cross-corridor pairs, the door
in the Manufacture Rooms' glazed screen - are drawn with their swings and stay; the doors the user had taken out in v269 stay out).
Not on the plans, taken out:
  - the glazed double doors in the ICT room's north face beside the escape stair (the user's report): full-height glazing, as the
    panes either side of it
  - a pair of doors in the Plan Store's outside wall at the east end: wall, as either side of it
On the plans but missing:
  - the door from Classroom 03 (Level 01) into its cloakroom, L01_030 (ID01-0081): the cloakroom was walled in
  - the door from the circulation space into Manufacture Room 01 (ID00-0111): an opening with no leaf
(The service cupboards' bi-fold doors - ID00-0084, ID00-0087, ID00-0157, ID01-0008 - stay flush wall: the cupboards are solid.)
And a 0.6 m2 strip of floor missing at the foot of the main stair by the lift (Level 00).
  python3 tools/fixes/doors_v435.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
S = School()
n = 0
n += S.drop('nb1', 0.0, [-9.28, -133.86, -7.43, -133.68], 'doors', 'glazed pair beside the escape stair')
S.lev('nb1', 0.0)['glass'].append([-9.28, -133.959, -7.43, -133.578, 1, 'el', [0.05, 0.05, 3.0, 3.0]])
n += S.drop('nb1', 0.0, [18.7, -133.86, 20.534, -133.68], 'doors', 'pair in the Plan Store wall')
S.lev('nb1', 0.0)['walls'].append([18.7, -133.959, 20.534, -133.578, 1, 'v435'])
assert n == 2, n
assert S.drop('nb1', 4.15, [-40.555, -117.856, -40.267, -116.84], 'walls', 'wall across the cloakroom door') == 1
S.add('nb1', 4.15, [-40.555, -117.856, -40.267, -116.84], 'doors', 'cloakroom door ID01-0081')
S.add('nb1', 0.0, [8.58, -109.06, 8.8, -108.0], 'doors', 'Manufacture Room 01 door ID00-0111 (the opening had no leaf)')
F = S.lev('nb1', 0.0)['floor']
F.append([-17.932, -112.014, -15.494, -111.506]); F.append([-17.932, -111.506, -16.002, -111.404])
S.save(); print('done')
