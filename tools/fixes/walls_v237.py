"""v237: holes in the walls. The walls were traced from the plans' hatching, and where something is drawn over a wall - a run of
cupboards, a sink, a desk against it, the WC's basins - the hatching is broken and the trace left a hole: 166 see-through gaps in
the game, between classrooms, between the Dining Room and the WCs, in outside walls. Each was checked against the drawing
(tools/fixes/walls_v237.json, made by /tmp/wa/v237 crops): 'fill' - the drawing has wall there: a wall the full thickness of the
pieces either side; 'door' - the drawing has a door there that had no door record (the gym's double doors, the changing rooms' and
WCs' doors on Level B1, a bi-fold store door): a door record, so it gets its leaf and frame; 'glass' - a window in an outside wall."""
import json, os, collections
HERE = os.path.dirname(os.path.abspath(__file__)); p = os.path.join(HERE, '..', '..', 'data', 'school.js')
SPEC = json.load(open(os.path.join(HERE, 'walls_v237.json')))
s = open(p).read(); i = s.index('BC.SCHOOL = ') + 12; j = s.rindex('; })'); D = json.loads(s[i:j]); P = {q['id']: q for q in D['parts']}
def lvl(pid, y): return [L for L in P[pid]['levels'] if abs(L['y'] - y) < 0.01][0]
def envelope(L, ax, g0, g1, line):
    # the wall pieces either side of the gap, on its line: their thickness, and their face code
    nb = []
    for w in L['walls']:
        if ax == 'x':
            if w[2] - w[0] < w[3] - w[1]: continue
            if abs((w[1] + w[3]) / 2 - line) > 0.5: continue
            if abs(w[2] - g0) < 0.08 or abs(w[0] - g1) < 0.08: nb.append((w[1], w[3], w[4]))
        else:
            if w[3] - w[1] < w[2] - w[0]: continue
            if abs((w[0] + w[2]) / 2 - line) > 0.5: continue
            if abs(w[3] - g0) < 0.08 or abs(w[1] - g1) < 0.08: nb.append((w[0], w[2], w[4]))
    if not nb: return None
    lo = min(n[0] for n in nb); hi = max(n[1] for n in nb); k = collections.Counter(n[2] for n in nb).most_common(1)[0][0]
    return lo, hi, k
def rect(ax, g0, g1, lo, hi): return [round(g0, 3), round(lo, 3), round(g1, 3), round(hi, 3)] if ax == 'x' else [round(lo, 3), round(g0, 3), round(hi, 3), round(g1, 3)]
n = collections.Counter()
for kind in ('fill', 'door', 'glass'):
    for pid, y, ax, g0, g1, line in SPEC[kind]:
        L = lvl(pid, y); e = envelope(L, ax, g0, g1, line)
        if not e: n[kind + '-skip'] += 1; continue
        lo, hi, k = e; r = rect(ax, g0, g1, lo, hi)
        if kind == 'fill':
            if any(abs(w[0] - r[0]) < 0.01 and abs(w[1] - r[1]) < 0.01 and abs(w[2] - r[2]) < 0.01 and abs(w[3] - r[3]) < 0.01 for w in L['walls']): continue
            L['walls'].append(r + [k]); n[kind] += 1
        elif kind == 'door':
            # (the same opening's own small door records - the gym's pair of 0.67 m leaves - give way to the one door)
            L['doors'] = [d for d in L['doors'] if not (d[0] < r[2] - 0.05 and d[2] > r[0] + 0.05 and d[1] < r[3] - 0.05 and d[3] > r[1] + 0.05)]
            L['doors'].append(r); n[kind] += 1
        else:
            if any(g[0] < r[2] - 0.05 and g[2] > r[0] + 0.05 and g[1] < r[3] - 0.05 and g[3] > r[1] + 0.05 for g in L['glass']): continue
            L['glass'].append(r); n[kind] += 1
s = s[:i] + json.dumps(D, separators=(',', ':')) + s[j:]
open(p, 'w').write(s); print(dict(n))
