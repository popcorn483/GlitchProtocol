# v222: the Level 00 corridor between the two classrooms east of the ICT Hub (x 16.2-18.1, z about -68.8) was shut off by a wall right
# across it: the sheet's pair of cross-corridor doors - their closed leaves and swing arcs - had been read as wall. Taken out (the
# corridor's clear width, between its side walls), and the pair of doors put in, hung in the opening as drawn.
import json
P = 'data/school.js'
s = open(P).read(); i = s.index('BC.SCHOOL = ') + 12; j = s.rindex('; })'); S = json.loads(s[i:j])
NB0 = [p for p in S['parts'] if p['id'] == 'nb0'][0]; L = [q for q in NB0['levels'] if abs(q['y']) < 0.01][0]
X0, X1, Z0, Z1 = 16.25, 18.1, -69.06, -68.2   # (the corridor's clear width, the band the door line and its swings were read in)
out, n = [], 0
for w in L['walls']:
    if w[2] > X0 and w[0] < X1 and w[3] > Z0 and w[1] < Z1:
        n += 1
        if w[0] < X0 - 0.01: out.append([w[0], w[1], X0, w[3]] + w[4:])
        if w[2] > X1 + 0.01: out.append([X1, w[1], w[2], w[3]] + w[4:])
    else: out.append(w)
L['walls'] = out
NEW = [[16.2, -68.834, 17.17, -68.682], [17.17, -68.834, 18.136, -68.682]]   # (two leaves, meeting in the middle, in the drawn door line)
L['doors'] = [d for d in L['doors'] if not (d[2] > X0 and d[0] < X1 and d[3] > Z0 and d[1] < Z1)] + NEW
s = s[:i] + json.dumps(S, separators=(',', ':')) + s[j:]
open(P, 'w').write(s); print('walls cut', n, 'doors added', len(NEW))
