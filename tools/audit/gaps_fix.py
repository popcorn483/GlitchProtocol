# turn the audit into fixes: wall/glazing fillers for the slits (data/seal.js, tag a273) and floor patches (data/patch.js)
import json, math, sys, numpy as np, cv2
sys.path.insert(0, '/home/claude/glitchprotocol/tools/fixes')
from fixlib import School
A = json.load(open(sys.argv[1])); TAG = sys.argv[2] if len(sys.argv) > 2 else 'a273'
S = School()
def bbox(pid):
    xs, zs = [], []
    for L in S.parts[pid]['levels']:
        for r in L.get('extent', []): xs += [r[0], r[2]]; zs += [r[1], r[3]]
    return (min(xs), min(zs), max(xs), max(zs))
PH, SH = bbox('ph'), bbox('sh')
def timber(x, z): return any(b[0] - 0.3 <= x <= b[2] + 0.3 and b[1] - 0.3 <= z <= b[3] + 0.3 for b in (PH, SH))
X0, Z0, ST = -92.0, -190.0, 0.05
seals, patches = [], []
for ys, R in A.items():
    Y = float(ys)
    for q in R['slits']:
        x, z, n, w, h, ang, gl = q[:7]; L, T = max(w, h), min(w, h); th = math.radians(ang) if w >= h else math.radians(ang + 90)
        if L > 3.6 or n < 4: continue
        seals.append([Y, 4.15, round(x, 3), round(z, 3), round(L + 0.06, 3), round(max(T, 0.08) + 0.02, 3), round(-th, 4), int(gl), int(q[7]) if len(q) > 7 else 0, TAG])
    for q in R.get('frects', []):
        x, z, w, h, ang = q; patches.append([Y, round(x, 3), round(z, 3), round(w + 0.04, 3), round(h + 0.04, 3), round(-math.radians(ang), 4), int(timber(x, z))])
    for q in R.get('prects', []):
        x, z, w, h, ang, rf = q; patches.append([Y, round(x, 3), round(z, 3), round(w + 0.06, 3), round(h + 0.06, 3), round(-math.radians(ang), 4), int(timber(x, z))])
        if Y < 2: patches.append([round(Y + 4.15, 2), round(x, 3), round(z, 3), round(w + 0.06, 3), round(h + 0.06, 3), round(-math.radians(ang), 4), 2 if rf else int(timber(x, z))])
    for q in R.get('crects', []):
        x, z, w, h, ang, rf = q; patches.append([round(Y + 4.15, 2), round(x, 3), round(z, 3), round(w + 0.06, 3), round(h + 0.06, 3), round(-math.radians(ang), 4), 2 if rf else int(timber(x, z))])
p = '/home/claude/glitchprotocol/data/seal.js'; s = open(p).read(); i = s.index('BC.SEAL = ') + 10; j = s.index('];', i) + 1; SE = json.loads(s[i:j])
SE = [e for e in SE if not (len(e) > 9 and e[9] == TAG)] + seals
open(p, 'w').write(s[:i] + json.dumps(SE, separators=(',', ':')) + s[j:])
import re
OLD = []
try:
    t = open('/home/claude/glitchprotocol/data/patch.js').read(); OLD = json.loads(t[t.index('BC.PATCH = ') + 11:t.index('; })')])
except Exception: pass
if '--append' in sys.argv: patches = OLD + patches
open('/home/claude/glitchprotocol/data/patch.js', 'w').write('/* v273: the floor patches - strips left open between a floor\'s edge and its walls, found storey by storey on the game\'s own colliders\n   (tools: the gap audit). [storey y, x, z, length, width, angle, timber] */\n(function (BC) { BC.PATCH = ' + json.dumps(patches, separators=(',', ':')) + '; })(window.BC = window.BC || {});\n')
print('seals', len(seals), 'patches', len(patches), 'patch area', round(sum(q[3] * q[4] for q in patches), 2))
