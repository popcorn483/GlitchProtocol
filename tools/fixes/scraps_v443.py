# v443: glass scraps - bits of glass a few centimetres across left over where the drawings' lines were traced (a jamb's return, a
#  fin's tip, the end of a mullion). Each one was built as a pane - and next to a door as a full-height one - so the outside faces
#  showed thin slivers of glass from the floor up. A scrap is a group of touching glass pieces no more than 0.35 m in any direction;
#  each becomes wall, of the kind of the wall it touches (glass and wall both stop you, so nothing about where you can go changes).
import sys, json
from fixlib import School
DRY = '--dry' in sys.argv
S = School(); out = []
def touch(a, b, e=0.012): return a[0] <= b[2] + e and b[0] <= a[2] + e and a[1] <= b[3] + e and b[1] <= a[3] + e
for pid, part in S.parts.items():
    for L in part['levels']:
        G = [w for w in L.get('glass', []) if isinstance(w, list) and len(w) >= 4 and isinstance(w[0], (int, float))]
        small = [w for w in G if w[2] - w[0] <= 0.35 and w[3] - w[1] <= 0.35]
        if not small: continue
        # group the small pieces that touch; a group that touches a bigger pane is part of real glazing - left alone
        big = [w for w in G if not (w[2] - w[0] <= 0.35 and w[3] - w[1] <= 0.35)]
        seen = set(); groups = []
        for i, w in enumerate(small):
            if i in seen: continue
            st = [i]; seen.add(i); grp = []
            while st:
                k = st.pop(); grp.append(small[k])
                for j, v in enumerate(small):
                    if j not in seen and touch(small[k], v): seen.add(j); st.append(j)
            groups.append(grp)
        for grp in groups:
            x0 = min(w[0] for w in grp); z0 = min(w[1] for w in grp); x1 = max(w[2] for w in grp); z1 = max(w[3] for w in grp)
            if x1 - x0 > 0.35 or z1 - z0 > 0.35: continue
            if any(touch(w, b, 0.005) for w in grp for b in big): continue
            walls = [v for v in L.get('walls', []) if isinstance(v, list) and len(v) >= 4 and isinstance(v[0], (int, float)) and any(touch(w, v) for w in grp)]
            if not walls: continue   # (loose in a room: left as it is)
            kind = max(set(v[4] if len(v) > 4 else 0 for v in walls), key=lambda k: sum(1 for v in walls if (v[4] if len(v) > 4 else 0) == k))
            for w in grp:
                L['glass'].remove(w); L['walls'].append([w[0], w[1], w[2], w[3], kind, 'v443'])
            out.append([pid, L['y'], [round(x0, 3), round(z0, 3), round(x1, 3), round(z1, 3)], len(grp), kind])
print(len(out), 'scraps made wall'); [print(o) for o in out]
if not DRY: S.save()
