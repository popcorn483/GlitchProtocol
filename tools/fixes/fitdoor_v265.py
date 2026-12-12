# v265: the cross-corridor double doors on Level 00 beside the Fitness Room's north-east corner (world about -34.2, -99.8: between
# the corridor's glazing to the light well and the pier opposite) taken out - the user asked for them gone; the corridor runs on open
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from fixlib import School
S = School()
L = S.lev('nb1', 0)
before = len(L['doors'])
L['doors'] = [d for d in L['doors'] if not (abs(d[0] + 64.3) < 0.01 and abs(d[1] + 84.424) < 0.01 and abs(d[2] + 62.43) < 0.01 and abs(d[3] + 84.224) < 0.01)]
print('doors', before, '->', len(L['doors']))
assert len(L['doors']) == before - 1
S.save()
