# sealcap_v229.py caps.json : apply the result of sealcap_v229.js (run in the game) to data/seal.js - every seal piece capped at the top
#  of the walls and panes it closes the gap between (a seal rising past them stood up out of the roofs as posts); a seal touching
#  nothing but other seals, or left under 0.25 m tall, is dropped
import json, sys, os
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'seal.js')
s = open(P).read(); i = s.index('[', s.index('BC.SEAL')); j = s.index(']];', i) + 2
S = json.loads(s[i:j]); D = json.load(open(sys.argv[1])); assert D['n'] == len(S), 'seal.js has changed since the probe ran'
drop = set(); n = 0
for c in D['cap']:
    if c[1] == 'nomatch': continue
    k, top = c[0], c[1]; e = S[k]; h = round(top - e[0], 3)
    if h < 0.25: drop.add(k); continue
    e[1] = h; n += 1
S = [e for k, e in enumerate(S) if k not in drop]
open(P, 'w').write(s[:i] + json.dumps(S, separators=(',', ':')) + s[j:])
print('capped', n, 'dropped', len(drop), 'left', len(S))
