"""v431: the hole in the floor at the top of the curved stair by the Foyer (the user's report: a jagged hole by the stair and the
brick piers, the lockers on Level B1 showing through). The landing where the stair arrives on Level 00 - between the stair's end and
the angled wall of the square-on wing - had no floor drawn on either wing's plan, and the v416 fills closed only its edges. Closed here
with the Foyer's own terrazzo (floor-fill palette 2), cell by cell off the game's colliders, kept clear of the stair's treads.
  python3 tools/fixes/foyer_floor_v431.py"""
import os
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'floorfill.js')
ADD = [2357,1368,4,3,2,2357,1369,4,3,2,2357,1371,4,3,2,2355,1373,6,3,2,2355,1375,6,3,2,2355,1378,6,3,2,2353,1379,8,3,2,2353,1381,8,3,2,2353,1383,8,3,2,2351,1388,4,3,2,2351,1389,4,3,2,2347,1399,4,3,2,2347,1401,4,3,2,2347,1403,4,3,2,2345,1405,6,3,2,2345,1408,6,3,2,2345,1409,8,3,2,2343,1411,10,3,2,2343,1413,10,3,2,2343,1415,10,3,2,2341,1418,12,3,2,2341,1419,12,3,2,2341,1421,12,3,2,2339,1423,14,3,2,2339,1425,14,3,2,2339,1428,14,3,2,2337,1429,16,3,2,2337,1431,16,3,2,2337,1433,16,3,2,2335,1435,18,3,2,2335,1438,18,3,2,2335,1439,18,3,2,2333,1441,20,3,2,2333,1443,20,3,2,2333,1445,20,3,2,2331,1448,22,3,2,2331,1449,22,3,2,2331,1451,22,3,2,2329,1453,24,3,2,2329,1455,24,3,2,2329,1458,32,3,2,2327,1459,34,3,2,2327,1461,34,3,2,2331,1463,30,3,2,2337,1465,24,3,2,2343,1468,18,3,2,2347,1469,14,3,2,2345,1471,16,3,2,2345,1473,16,3,2,2345,1475,16,3,2,2343,1478,18,3,2,2343,1479,18,3,2,2347,1481,14,3,2,2353,1483,8,3,2]   # [i, j, w, d, palette] in 0.05 m cells from (-100, -185)
s = open(P).read(); k = s.index('"0":[') + 5
s = s[:k] + ','.join(str(v) for v in ADD) + ',' + s[k:]
open(P, 'w').write(s); print('fills added', len(ADD) // 5)
