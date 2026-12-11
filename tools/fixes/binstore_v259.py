# v259: the Bin Store west of the sports hall (B1 sheet LB1_049) is fenced, not walled: the five thin brick walls laid round it at
# Level -01 taken out - its green weld-mesh fence (built in world.js, as round the hockey pitch) is all that encloses it
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from fixlib import School
S = School(); lev = S.lev('nb0', -4.15)
R = [[-86.056, -107.326, -78.356, -107.276], [-86.106, -107.276, -78.356, -107.226], [-86.106, -107.226, -85.956, -107.176],
     [-86.106, -107.176, -86.006, -97.576], [-86.106, -97.576, -78.356, -97.476]]
n = 0
for r in R:
    m = [w for w in lev['walls'] if all(abs(a - b) < 0.0005 for a, b in zip(w[:4], r))]
    if len(m) == 1: lev['walls'].remove(m[0]); n += 1
    else: print('not found', r, len(m))
print('removed', n); S.save()
