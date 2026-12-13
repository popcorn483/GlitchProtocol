# v273: the user's reports - run once on v272's data
#  x -37.95 z -84.93: the corner of the corridor by the dining hall, where the building turns to the angle of the north block. The
#  drawings have a slanted glazed wall there and an entrance - a glazed screen with a pair of doors out to the paving; the model had
#  a heap of little stepped wall and glass pieces and two loose glass "seals" instead. Taken out and built as drawn, square to the block.
import json, math
from fixlib import School
S = School()
def wc(pid, w): return S.world(pid, (w[0] + w[2]) / 2, (w[1] + w[3]) / 2)
L = S.lev('nb0', 0)
for key in ('walls', 'glass'):
    keep = []
    for w in L[key]:
        X, Z = wc('nb0', w)
        if -37.5 < X < -34.0 and -88.0 < Z < -86.3: print('out nb0', key, w[:5]); continue
        keep.append(w)
    L[key] = keep
N = S.lev('nb1', 0)
S.add('nb1', 0, [-62.14, -72.42, -61.94, -68.19, 1], 'glass', 'the slanted glazed wall')
S.add('nb1', 0, [-62.26, -72.47, -61.94, -72.15, 1], 'walls', 'the pier at its corner')
S.add('nb1', 0, [-61.94, -72.47, -61.0, -72.13], 'doors', 'the entrance: left leaf')
S.add('nb1', 0, [-61.0, -72.47, -60.06, -72.13], 'doors', 'the entrance: right leaf')
S.add('nb1', 0, [-60.06, -72.38, -59.75, -72.22, 1], 'glass', 'the side light')
S.save()
p = '../../data/seal.js'; s = open(p).read(); i = s.index('BC.SEAL = ') + 10; j = s.index('];', i) + 1; A = json.loads(s[i:j])
B = [q for q in A if not (abs(q[0]) < 0.01 and -37.8 < q[2] < -34.4 and -87.8 < q[3] < -84.3)]
print('seals out', len(A) - len(B)); open(p, 'w').write(s[:i] + json.dumps(B, separators=(',', ':')) + s[j:])
