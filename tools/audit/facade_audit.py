# faudit.py: every run of outside glass in the new build against the plan's façade band (brick hatch vs window)
import json, math, sys
sys.path.insert(0, '/home/claude/glitchprotocol/tools/audit'); sys.path.insert(0, '/home/claude/glitchprotocol/tools/fixes')
import facade_class as F
from fixlib import School
SKIP = {'full', 'env', 'corr', 'v171'}
def runs_of(L):
    gl = [g for g in L['glass'] if len(g) > 4 and g[4] == 1 and not (len(g) > 5 and g[5] in SKIP) and max(g[2] - g[0], g[3] - g[1]) >= 0.3]
    items = []
    for g in gl:
        ax = 'x' if g[2] - g[0] >= g[3] - g[1] else 'z'
        a0, a1, lat = (g[0], g[2], (g[1] + g[3]) / 2) if ax == 'x' else (g[1], g[3], (g[0] + g[2]) / 2)
        items.append([ax, a0, a1, lat, g])
    runs = []
    for it in sorted(items, key=lambda t: (t[0], round(t[3] * 2), t[1])):
        for R in runs:
            if R['ax'] == it[0] and abs(R['lat'] - it[3]) < 0.35 and it[1] < R['a1'] + 0.6 and it[2] > R['a0'] - 0.6:
                R['a0'] = min(R['a0'], it[1]); R['a1'] = max(R['a1'], it[2]); R['gs'].append(it); R['lat'] = sum(t[3] for t in R['gs']) / len(R['gs']); break
        else: runs.append({'ax': it[0], 'a0': it[1], 'a1': it[2], 'lat': it[3], 'gs': [it]})
    return runs
def onfloor(L, x, z): return any(f[0] < x < f[2] and f[1] < z < f[3] for f in L['floor'])
def audit(S, pid, y, sheet):
    P = [p for p in S.S['parts'] if p['id'] == pid][0]; ang = P.get('ang', 0) or 0; L = S.lev(pid, y)
    out = []
    for R in runs_of(L):
        if R['a1'] - R['a0'] < 0.8: continue
        ax, lat = R['ax'], R['lat']
        # the outside: the side with no floor
        def pt(al, la): return (al, la) if ax == 'x' else (la, al)
        sides = []
        for sgn in (-1, 1):
            n = sum(onfloor(L, *pt(R['a0'] + (R['a1'] - R['a0']) * k / 6, lat + sgn * 0.8)) for k in range(1, 6)); sides.append(n)
        if sides[0] == sides[1]: out.append((R, None, 'no outside side')); continue
        osg = -1 if sides[0] < sides[1] else 1
        c0 = lat - 0.5
        im = F.warp(sheet, ang, ax, R['a0'] - 0.2, R['a1'] + 0.2, c0, lat + 0.5)
        o = F.outer_face(im, c0, lat, osg)
        if o is None: out.append((R, None, 'no face')); continue
        i, j = (o + 3, o + 17) if osg < 0 else (o - 16, o - 2)
        seg = F.segments(F.classify(im, i, j), R['a0'] - 0.2)
        out.append((R, {'osg': osg, 'outer': round(c0 + o * F.PX, 3), 'seg': seg}, ''))
    return out
def glass_cover(R):
    iv = sorted((t[1], t[2]) for t in R['gs']); m = []
    for a, b in iv:
        if m and a <= m[-1][1] + 0.05: m[-1][1] = max(m[-1][1], b)
        else: m.append([a, b])
    return m
if __name__ == '__main__':
    S = School(); bad = 0
    for pid in ('nb0', 'nb1'):
        for y, sh in ((0.0, 'L00'), (4.15, 'L01')):
            for R, info, why in audit(S, pid, y, sh):
                if info is None: print(pid, y, R['ax'], round(R['a0'], 2), round(R['a1'], 2), round(R['lat'], 2), '--', why); continue
                cov = glass_cover(R)
                # brick on the plan where the game has glass
                over = 0
                for l, a, b in info['seg']:
                    if l != 'h': continue
                    for c, d in cov: over += max(0, min(b, d) - max(a, c))
                tot = sum(d - c for c, d in cov)
                flag = over >= 0.5
                bad += flag
                print(('!! ' if flag else '   ') + pid, y, R['ax'], round(R['a0'], 2), round(R['a1'], 2), 'lat', round(R['lat'], 2), 'outer', info['outer'], 'glass', round(tot, 2), 'brick-under-glass', round(over, 2))
                if flag: print('      plan:', info['seg'])
    print('runs with brick drawn where the game has glass:', bad)
