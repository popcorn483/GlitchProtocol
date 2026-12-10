# v235: Steele Hall's door into the main reception foyer (ground floor, the hall's east wall at its south end - the L00 sheet
# draws the door swinging into the hall's south room). Steele Hall's own data has the opening; the new build's sheet had traced a
# wall block straight across it. Idempotent: run from the repo root.
import json, re
p = 'data/school.js'; s = open(p).read(); i = s.index('BC.SCHOOL = ') + 12; j = s.rindex('; })'); D = json.loads(s[i:j])
P = {q['id']: q for q in D['parts']}
L0 = [L for L in P['nb0']['levels'] if L['y'] == 0][0]
blk = [-50.698, -34.696, -50.038, -33.426]
n0 = len(L0['walls']); L0['walls'] = [w for w in L0['walls'] if [round(v, 3) for v in w[:4]] != blk]
S0 = [L for L in P['sh']['levels'] if L['y'] == 0][0]
door = [-50.744, -34.358, -50.033, -33.596]
if not any(abs(d[0] - door[0]) < 0.05 and abs(d[1] - door[1]) < 0.05 for d in S0['doors']): S0['doors'].append(door)
s = s[:i] + json.dumps(D, separators=(',', ':')) + s[j:]
open(p, 'w').write(s); print('walls removed', n0 - len(L0['walls']), 'sh doors', len(S0['doors']))

# v235 (2): Portora House doors the plans draw (L01 sheet, PH00 / PH01 insets) that came through as wall:
#  - ground floor: the door across the back corridor (RC-012 to RC-008), which left the back corridor and its office (RC-013)
#    reachable only from the closed stair well behind them;
#  - first floor: the Store/Workroom's door off the small stair landing (a closed 0.9 m panel of wall where the door is);
#  - first floor: the back bedroom's door (RC-209), 0.72 m between a stub and the wall - the plan's 0.85 m;
#  - first floor: the door at the west back (new nibs, a 0.9 m leaf), traced 0.71 m.
def splitx(L, w, x0, x1):
    i = L['walls'].index(w); a = w[:]; b = w[:]; a[2] = x0; b[0] = x1; L['walls'][i:i + 1] = [q for q in (a, b) if q[2] - q[0] > 0.02]
PH = {round(L['y'], 2): L for L in P['ph']['levels']}
def find(L, r): return [w for w in L['walls'] if [round(v, 3) for v in w[:4]] == r]
def adddoor(L, d):
    if not any(abs(q[0] - d[0]) < 0.05 and abs(q[1] - d[1]) < 0.05 and abs(q[2] - d[2]) < 0.05 for q in L['doors']): L['doors'].append(d)
G = PH[0.0]; w = find(G, [11.658, -19.613, 13.318, -18.993])
if w: splitx(G, w[0], 11.95, 12.9)
adddoor(G, [11.95, -19.613, 12.9, -18.993])
F = PH[7.58]
for r in ([-30.024, -11.236, -29.821, -10.322], [18.04, -19.572, 18.236, -19.032]):
    for q in find(F, r): F['walls'].remove(q)
adddoor(F, [-30.329, -11.236, -29.821, -10.322])
for q in F['doors']:
    if [round(v, 3) for v in q] == [17.296, -19.572, 18.04, -19.072]: q[2] = 18.134
for q in find(F, [-28.604, -28.392, -27.664, -27.965]): q[3] = -28.2
for q in find(F, [-28.604, -27.255, -27.664, -26.892]): q[1] = -27.3
for q in F['doors']:
    if [round(v, 3) for v in q] == [-28.164, -27.965, -27.664, -27.255]: q[1] = -28.2; q[3] = -27.3
s = open(p).read(); i = s.index('BC.SCHOOL = ') + 12; j = s.rindex('; })')
s = s[:i] + json.dumps(D, separators=(',', ':')) + s[j:]
open(p, 'w').write(s); print('ph doors', {k: len(v['doors']) for k, v in PH.items()})

# v235 (3): Steele Hall's gallery front. A "door" was read off the L01 sheet in the gallery's balustrade, over the 4 m drop to the
# hall floor - the sheet draws the balustrade unbroken there (its posts every 2 m). The gap is closed: no door, the balustrade's
# three drawn lines carried across.
s = open(p).read(); i = s.index('BC.SCHOOL = ') + 12; j = s.rindex('; })'); D = json.loads(s[i:j]); P = {q['id']: q for q in D['parts']}
SG = [L for L in P['sh']['levels'] if abs(L['y'] - 4.15) < 0.01][0]
SG['doors'] = [d for d in SG['doors'] if [round(v, 3) for v in d] != [-55.8, -27.478, -54.7, -26.678]]
for r in ([-55.8, -27.094, -54.7, -27.043, 0], [-55.8, -27.043, -54.7, -26.992, 0], [-55.8, -26.992, -54.7, -26.942, 0]):
    if r not in SG['walls']: SG['walls'].append(r)
s = s[:i] + json.dumps(D, separators=(',', ':')) + s[j:]
open(p, 'w').write(s); print('sh gallery doors', len(SG['doors']), 'walls', len(SG['walls']))
