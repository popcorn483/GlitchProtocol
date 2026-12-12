# v267: the stage in the Multi-Purpose Hall (the room behind the proscenium, 'Stage' on the Level 00 sheet) is raised 0.8 m - its
# deck, steps and curtains are built in js/world.js. Here: the proscenium opening runs up to 4.6 m (its lintel had made a 2.15 m
# doorway of it, 1.35 m clear over the deck); the two doors in the stage's west wall and the door from the lift lobby in its north
# wall stand on the deck (0.8 m up, their heads at 2.95 m), reached by the side steps drawn in the corridor; and the stair arrow
# drawn on the south side steps had been read as a stub of wall standing in the corridor - taken out.
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from fixlib import School
S = School()
L = S.lev('nb0', 0)
def setx(key, r, v):
    n = 0
    for w in L[key]:
        if all(abs(a - b) < 0.006 for a, b in zip(w[:4], r)):
            del w[4:]; w.append(v); n += 1
    print(key, r, '->', v, n); assert n >= 1
setx('lintels', [-56.744, -59.25, -56.439, -52.95], 4.6)
for r in ([-62.738, -55.931, -62.433, -54.779], [-62.738, -60.3, -62.433, -59.267], [-59.1, -61.02, -58.15, -60.88]): setx('lintels', r, 2.95)
for r in ([-62.636, -55.931, -62.45, -54.779], [-62.636, -60.3, -62.45, -59.267], [-59.1, -61.02, -58.15, -60.88]): setx('doors', r, 0.8)
S.cut('nb0', 0, [-63.75, -56.62, -62.74, -55.9], 'walls', 'stair arrow read as wall')
S.save()
