# v228: the wall carried on above every door. 39 doors had nothing over their heads - no lintel on the plans' list and no wall
#  through them to cut (doors added since: the cross-corridor pair east of the ICT Hub, the B1 ICT Hub's pair, the forced store
#  doors; and doors the extraction left without one) - so above each, from the door head to the ceiling, the building stood open:
#  a gap round the door, and outside doors left the inside open to the weather. Each gets its lintel (js/world.js builds the wall
#  from the door head, 2.15 m, to the ceiling over it)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
F = School()
def ovl(a, b, m=0.02): return a[0] < b[2] - m and a[2] > b[0] + m and a[1] < b[3] - m and a[3] > b[1] + m
n = 0
for p in F.S['parts']:
    for L in p['levels']:
        ln = L.setdefault('lintels', [])
        for d in L['doors']:
            cx, cz = (d[0] + d[2]) / 2, (d[1] + d[3]) / 2
            if any(ovl(d, l) for l in ln): continue
            if any(w[0] - 0.05 <= cx <= w[2] + 0.05 and w[1] - 0.05 <= cz <= w[3] + 0.05 for w in L['walls']): continue
            ln.append([round(v, 3) for v in d[:4]]); n += 1
print('lintels added', n)
F.save()
