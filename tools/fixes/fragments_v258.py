# v258: wall and glass fragments that are on no plan, taken out (226). Every wall and glass piece of the new build (nb0, nb1: Level -01
# from the Stage 4 basement drawing, Level 00 / 01 from the Stage 3 sheets) and Portora House was read against its sheet every 0.1 m
# (tools/audit/wallplan2.py, wallplan_ph.py): pieces standing on a room's flat colour or on blank paper, with no wall drawn under them, were reviewed tile by tile
# against the sheet. Taken out: skins laid along a wall's face inside the room, slivers in lift shafts and stairwells, rows of glass
# bits left inside the facade, glass boxes outside doors and walls left standing outside the building. Kept: bay windows, a pier in
# a glazed screen, a stair newel, pieces along drawn partitions, the bin store's enclosure, and every piece whose loss opened a room
# to another or to the outside (tools/audit/merge.py and leak2.py before / after: no change). fragments_v258.json: [part, y, key, rect, x, z, length]
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from fixlib import School
S = School(); L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fragments_v258.json'))); n = 0
for pid, y, key, r, x, z, ln in L:
    lev = S.lev(pid, y); m = [w for w in lev[key] if all(abs(a - b) < 0.0005 for a, b in zip(w[:4], r))]
    if len(m) != 1: print('not found / ambiguous', pid, y, key, r, len(m)); continue
    lev[key].remove(m[0]); n += 1
print('removed', n, 'of', len(L)); S.save()
