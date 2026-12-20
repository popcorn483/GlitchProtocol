"""v431: the slanted wall pieces that cut across rooms (the user's "juttering walls" - a white wall plane cutting diagonally across a
window and pier in the Biology prep area). v269 laid a fitted straight line through any cluster of small rectangles that looked like a
staircase; where the cluster was really a wall with a few bits along it (a hatch, a reveal, a pier) the fit came out a few degrees off
the wall line and the piece stood skewed across the room. The same for the small gap-closing pieces left at the other wing's angle.

Every seal piece more than 2.5 degrees off its own wing's square is looked at in the wing's frame: where the walls it joins lie on one
straight line (a gap in a straight wall), the skewed piece is taken out and the gap closed with a straight piece on that line, the
thickness of the walls either side, stopping short of any doorway. The splayed music practice-room walls and the wedge where the two
wings meet are drawn at an angle on the plans and are left as they are.

  python3 tools/fixes/straight_v431.py [--dry out.json]"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
S = School()
SP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'seal.js')
ss = open(SP).read(); si = ss.index('BC.SEAL = ') + 10; sj = ss.rindex('; })'); SEAL = json.loads(ss[si:sj])
DRY = '--dry' in sys.argv
TAG = 'v431'
# drawn at an angle on the plans: the music practice rooms' splayed walls, the wedge between the wings, the long glazed junction face
KEEP = {405, 406, 407, 412, 413, 486, 402, 433, 443, 419, 445, 446, 447, 399, 485, 130, 467, 468, 416, 67, 71, 414}
# looked at one by one (tools: plans of each, the walls before v269 dashed in):
MID = {427, 428, 438, 473, 481, 483, 456, 421, 476, 477, 426}   # a partition or pane in a straight run: laid straight where it stands
TURN = {6, 401, 463, 522, 530, 535}                                       # a few degrees out, or a block at a corner: turned where it stands
GONE = {409, 410, 460, 465, 450, 451, 452, 469}                           # a stray across a corner, a doorway or the middle of a room
HAND = {449: [[-60.5, -31.83, -59.786, -31.6, 1, TAG]],                    # Steele Hall's outside wall: the 0.2 m gap in it, filled
        483: [[-28.551, -22.32, -27.637, -22.06, 0, TAG], [-28.551, -21.14, -27.637, -21.09, 0, TAG]],   # Portora House: the door's jambs
        458: [[-70.172, -64.904, -68.868, -64.704, 0, TAG]]}               # the music practice room wall: to the doorway, not past it

def levels_at(y):
    return [(p['id'], L) for p in S.S['parts'] for L in p['levels'] if abs(L['y'] - y) < 0.05]
def part_for(q):
    best = None
    for pid, L in levels_at(q[0]):
        lx, lz = S.local(pid, q[2], q[3])
        if not any(f[0] - 1.5 < lx < f[2] + 1.5 and f[1] - 1.5 < lz < f[3] + 1.5 for f in L['floor']): continue
        a = S.parts[pid].get('ang', 0); off = abs((q[6] - a + math.pi / 4) % (math.pi / 2) - math.pi / 4)
        if best is None or off < best[2]: best = (pid, L, off)
    return best

def touching(L, key, E, axis, other):
    """aligned rects on the line through E: their cross-centre, thickness, the end facing the gap, kind"""
    out = []
    a = 0 if axis == 'x' else 1; c = 1 - a
    for k in (key, other):
        for w in L[k]:
            lo, hi = w[a], w[a + 2]; clo, chi = w[c], w[c + 2]
            if hi - lo < chi - clo - 1e-6 and hi - lo < 0.3: continue   # (a piece across the line: not part of it)
            if not (clo - 0.3 < E[c] < chi + 0.3): continue
            if not (lo - 0.4 < E[a] < hi + 0.4): continue
            out.append(dict(c=(clo + chi) / 2, t=chi - clo, lo=lo, hi=hi, kind=w[4] if len(w) > 4 else 0, key=k))
    return out

def doors_on(L, axis, cpos, lo, hi):
    a = 0 if axis == 'x' else 1; c = 1 - a; iv = []
    for d in L.get('doors', []):
        if d[c] - 0.05 < cpos < d[c + 2] + 0.05 and d[a + 2] > lo and d[a] < hi: iv.append((d[a], d[a + 2]))
    return iv

plan = []; skipped = []; turn = []
for i, q in enumerate(SEAL):
    if i in KEEP: continue
    pf = part_for(q)
    if not pf: continue
    pid, L, off = pf
    if off < math.radians(2.5): continue
    if i in HAND: plan.append(dict(i=i, pid=pid, y=q[0], pieces=HAND[i], key='walls')); continue
    if i in GONE: plan.append(dict(i=i, pid=pid, y=q[0], pieces=[], key='walls')); continue
    if q[4] < 0.6 or i in TURN:   # (a short closer: turned where it stands to its wing's square - it closes the same gap)
        ag = S.parts[pid].get('ang', 0); d = (q[6] - ag + math.pi / 4) % (math.pi / 2) - math.pi / 4
        turn.append((i, round(q[6] - d, 4))); continue
    a = q[6]; dx, dz = math.cos(a), -math.sin(a); h = q[4] / 2
    A = S.local(pid, q[2] - dx * h, q[3] - dz * h); B = S.local(pid, q[2] + dx * h, q[3] + dz * h)
    axis = 'x' if abs(B[0] - A[0]) >= abs(B[1] - A[1]) else 'z'
    ai = 0 if axis == 'x' else 1; ci = 1 - ai
    if A[ai] > B[ai]: A, B = B, A
    gl = q[7] == 1; key, other = ('glass', 'walls') if gl else ('walls', 'glass')
    TA = touching(L, key, A, axis, other); TB = touching(L, key, B, axis, other)
    # the line: where pieces at both ends agree; else the one end's line if the other end is near it
    line = None
    for ta in TA:
        for tb in TB:
            if ta is tb: continue
            if abs(ta['c'] - tb['c']) < 0.14 and (line is None or abs(ta['c'] - tb['c']) < line[2]): line = ((ta['c'] + tb['c']) / 2, min(ta['t'], tb['t']), abs(ta['c'] - tb['c']), ta, tb)
    if line is None:
        one = [(t, E) for t, E in [(t, A) for t in TA] + [(t, B) for t in TB]]
        cand = [(t, E) for t, E in one if abs(t['c'] - (B[ci] if E is A else A[ci])) < 0.45]
        if cand: t, E = min(cand, key=lambda te: abs(te[0]['c'] - (B[ci] if te[1] is A else A[ci]))); line = (t['c'], t['t'], 0, t if E is A else None, t if E is B else None)
    if i in MID:   # (on its own middle line - or the wall it continues, where one is close by)
        cm = (A[ci] + B[ci]) / 2; line = (cm, q[5], 0, None, None)
        for k2 in (key, other):
            for w in L[k2]:
                lo2, hi2, c0, c1 = w[ai], w[ai + 2], w[ci], w[ci + 2]
                if hi2 - lo2 < c1 - c0: continue
                if c0 - 0.4 < cm < c1 + 0.4 and (lo2 - 0.6 < A[ai] < hi2 + 0.6 or lo2 - 0.6 < B[ai] < hi2 + 0.6) and abs((c0 + c1) / 2 - cm) < abs(line[0] - cm) + 0.4 and line[3] is None:
                    line = ((c0 + c1) / 2, c1 - c0, 0, None, None)
        # (its ends carried to the walls across them, up to 0.4 m)
        def hits(pt):
            for k2 in ('walls', 'glass'):
                for w in L[k2]:
                    if w[0] - 0.01 <= pt[0] <= w[2] + 0.01 and w[1] - 0.01 <= pt[1] <= w[3] + 0.01: return True
            return False
        Ae, Be = list(A), list(B); Ae[ci] = Be[ci] = line[0]
        for _ in range(8):
            if hits(Ae): break
            Ae[ai] -= 0.05
        for _ in range(8):
            if hits(Be): break
            Be[ai] += 0.05
        A, B = tuple(Ae), tuple(Be)
    if line is None: skipped.append((i, pid, q)); continue
    cpos, th, _, ta, tb = line
    lo = ta['hi'] - 0.01 if ta and ta['hi'] < B[ai] else A[ai]
    hi = tb['lo'] + 0.01 if tb and tb['lo'] > A[ai] else B[ai]
    if hi - lo < 0.03:
        if abs(cpos - (A[ci] + B[ci]) / 2) < 0.25: plan.append(dict(i=i, pid=pid, y=q[0], pieces=[], key=key))
        else: skipped.append((i, pid, q))
        continue
    th = 0.06 if gl else max(0.1, min(0.3, th))
    kind = (ta or tb)['kind'] if (ta or tb) else q[8]
    # (no closer across a doorway)
    segs = [(lo, hi)]
    # (nor over a wall or pane already on the line: two faces in one plane flicker)
    have = []
    for k in ('walls', 'glass'):
        for w in L[k]:
            if w[ci] < cpos + th / 2 - 0.02 and w[ci + 2] > cpos - th / 2 + 0.02 and w[ai + 2] > lo and w[ai] < hi: have.append((w[ai] + 0.005, w[ai + 2] - 0.005))
    for d0, d1 in doors_on(L, axis, cpos, lo, hi) + have:
        ns = []
        for s0, s1 in segs:
            if d1 <= s0 or d0 >= s1: ns.append((s0, s1)); continue
            if d0 > s0: ns.append((s0, d0))
            if d1 < s1: ns.append((d1, s1))
        segs = ns
    pieces = []
    for s0, s1 in segs:
        if s1 - s0 < 0.04: continue
        r = [0, 0, 0, 0]; r[ai], r[ai + 2] = round(s0, 3), round(s1, 3); r[ci], r[ci + 2] = round(cpos - th / 2, 3), round(cpos + th / 2, 3)
        pieces.append(r + [kind, TAG])
    # (checks: the new line near the old piece's middle; its whole run shut by wall, glass, the new pieces or a doorway)
    mid = (A[ci] + B[ci]) / 2; far = abs(cpos - mid)
    cov = [(p[ai], p[ai + 2]) for p in pieces] + have + doors_on(L, axis, cpos, A[ai], B[ai])
    for t in (ta, tb):
        if t: cov.append((t['lo'], t['hi']))
    n = 40; hit = sum(1 for k in range(n + 1) if any(c0 - 0.03 <= A[ai] + (B[ai] - A[ai]) * k / n <= c1 + 0.03 for c0, c1 in cov))
    if i not in MID and (far > 0.25 or hit / (n + 1) < 0.95): skipped.append((i, pid, q)); continue
    plan.append(dict(i=i, pid=pid, y=q[0], pieces=pieces, key=key, off=round(math.degrees(off), 1), far=round(far, 2), cov=round(hit / (n + 1), 2)))

print('straightened', len(plan), 'turned', len(turn), 'left (no line found)', len(skipped))
for s in skipped: print('  left', s[0], s[1], s[2][:9])
if DRY:
    json.dump(dict(plan=plan, turn=turn, skipped=[s[0] for s in skipped]), open(sys.argv[sys.argv.index('--dry') + 1], 'w')); sys.exit(0)
for i, a in turn: SEAL[i][6] = a
drop = set()
for p in plan:
    L = S.lev(p['pid'], p['y'])
    for r in p['pieces']: L[p['key']].append(r)
    drop.add(p['i'])
SEAL[:] = [q for i, q in enumerate(SEAL) if i not in drop]
S.save()
open(SP, 'w').write(ss[:si] + json.dumps(SEAL, separators=(',', ':')) + ss[sj:])
print('seal pieces now', len(SEAL))
