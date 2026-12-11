"""v254: Computer Graphics (Level 01, the classroom wing - the IT room by the Sixth Form Annex) had no way in. Its door is on the
Level 01 sheet in the room's south wall, x -23.0 .. -22.05 (the wing's frame), hinged at its west end and opening into the lobby
south of it - but the trace never made it a door: the wall ran on solid across it, and the leaf drawn in it became three thin strips
of wall on the lobby side. (A gap further west, x -26.2 .. -23.6, had let you in until v237 filled it - the sheet draws wall there.)"""
from fixlib import School
S = School(); L = S.lev('nb1', 4.15)
LEAF = ([-23.368, -120.802, -20.93, -120.752], [-23.216, -120.752, -21.946, -120.701], [-23.165, -120.701, -21.996, -120.65])
n0 = len(L['walls']); L['walls'] = [w for w in L['walls'] if w[:4] not in [list(r) for r in LEAF]]; print('leaf strips dropped', n0 - len(L['walls']))
D = [-23.05, -121.15, -22.0, -120.75]
if not any(d[:4] == D for d in L['doors']): L['doors'].append(D); print('door added')
S.save()
