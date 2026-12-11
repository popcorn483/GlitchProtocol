"""v252: the north-east escape stair has no door into Level 01. The Level 01 sheet draws the wall beside its top landing as hatched
brick from x -12.2 to -9.1 (the wing's frame) - the door v251 put there was a guess, not the drawing - and the opening beside its
half landing (x -14.65 .. -13.0) is a window, drawn like every other. The door comes out and that stretch is laid as one brick wall."""
from fixlib import School
S = School(); L = S.lev('nb1', 4.15)
n0 = len(L['doors']); L['doors'] = [d for d in L['doors'] if d[:4] != [-10.95, -129.65, -9.95, -129.2]]; print('door dropped', n0 - len(L['doors']))
B = [-12.2, -129.47, -9.95, -129.06]
def crumb(r):   # (strips of the traced wall lying along this stretch of the band - partitions meeting it end-on stay)
    if (r[3] - r[1]) > (r[2] - r[0]) and (r[3] - r[1]) >= 0.25: return False
    return r[0] > B[0] - 0.08 and r[2] < B[2] + 0.1 and B[1] - 0.12 < (r[1] + r[3]) / 2 < B[3] + 0.15
n1 = len(L['walls']) + len(L['glass'])
L['walls'] = [w for w in L['walls'] if not (crumb(w) and not (len(w) > 5 and w[5] in ('v252f', 'corr')))]
L['glass'] = [g for g in L['glass'] if not (crumb(g) and not (len(g) > 5 and g[5] in ('v252f', 'full')))]
print('crumbs dropped', n1 - len(L['walls']) - len(L['glass']))
if not any(w[:4] == B for w in L['walls']): L['walls'].append(B + [3, 'v252f'])
S.save()
