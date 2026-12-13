# the gap seals (data/seal.js) lying in a facade that tools/elev/apply.py has rebuilt. The facade is whole now: a glazed seal in it is
# built as a window (js/world.js) - one the elevation does not have - or a pane through the wall, and a piece of wall where the
# elevation puts a window (or a roller shutter) blocks it. Usage: seals.py <config.json> [--drop]
#  (in a segment's band and span, on that storey: glazed seals and specks go; wall seals go only where they cover one of the
#   rebuilt windows or a shutter - elsewhere they close the joints with the partitions and stay. "sealsegs" adds spans checked
#   for shutters alone)
import json, sys, math
sys.path.insert(0, '/home/claude/glitchprotocol/tools/fixes')
from fixlib import School
C = json.load(open(sys.argv[1])); S = School(); part = C['part']; AZ = C.get('axis', 'x') == 'z'
P = '/home/claude/glitchprotocol/data/seal.js'; src = open(P).read(); i = src.index('BC.SEAL = ') + 10; j = src.index(';', src.index(']]', i))
SE = json.loads(src[i:j]); band = C.get('sealband', 0.5); keep = []; gone = []
def span(r): return (r[1], r[3]) if AZ else (r[0], r[2])
def holes(y, only_shutters):
    L = S.lev(part, y); H = [span(r) for r in L.get('shutters', [])]
    if not only_shutters: H += [span(g) for g in L.get('glass', []) if len(g) > 5 and g[5] == 'el']
    return H
segs = [(s, False) for s in C['segs']] + [(s, True) for s in C.get('sealsegs', [])]
for q in SE:
    F, H, cx, cz, L, T, a = q[:7]; gl = q[7]; lx, lz = S.local(part, cx, cz); al, ac = (lz, lx) if AZ else (lx, lz)
    hit = False
    for (y, xa, xb, zc), sh in segs:
        if not (F > y - 0.05 and F < y + 4.1) or not (abs(ac - zc) <= band and xa - 0.05 <= al <= xb + 0.05): continue
        half = L / 2   # (its reach along the face, near enough for a seal lying along it)
        covers = any(al + half > h0 + 0.05 and al - half < h1 - 0.05 for h0, h1 in holes(y, sh))
        if sh: hit = hit or covers
        else: hit = hit or gl or (L < 0.12 and T < 0.12) or covers
    (gone if hit else keep).append(q)
for q in gone: print('seal', q)
print(len(gone), 'of', len(SE))
if '--drop' in sys.argv: open(P, 'w').write(src[:i] + json.dumps(keep, separators=(',', ':')) + src[j:]); print('dropped')
