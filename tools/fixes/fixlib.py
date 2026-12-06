# helpers for data/school.js fixes (v222+): load/save, levels, world<->part coords, and taking a rectangle out of walls
import json, math, os
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'school.js')
class School:
    def __init__(self):
        self.s = open(P).read(); self.i = self.s.index('BC.SCHOOL = ') + 12; self.j = self.s.rindex('; })'); self.S = json.loads(self.s[self.i:self.j])
        self.parts = {p['id']: p for p in self.S['parts']}
    def save(self): open(P, 'w').write(self.s[:self.i] + json.dumps(self.S, separators=(',', ':')) + self.s[self.j:])
    def lev(self, pid, y): return [L for L in self.parts[pid]['levels'] if abs(L['y'] - y) < 0.01][0]
    def local(self, pid, X, Z):   # world -> the part's own frame (W(x,z) = [x ca + z sa, -x sa + z ca])
        a = self.parts[pid].get('ang', 0); ca, sa = math.cos(a), math.sin(a); return (X * ca - Z * sa, X * sa + Z * ca)
    def world(self, pid, x, z):
        a = self.parts[pid].get('ang', 0); ca, sa = math.cos(a), math.sin(a); return (x * ca + z * sa, -x * sa + z * ca)
    def cut(self, pid, y, r, key='walls', why=''):
        # take the rectangle r = [x0, z0, x1, z1] (the part's frame) out of every rect in L[key]: what lies outside it is kept
        L = self.lev(pid, y); out = []; n = 0; x0, z0, x1, z1 = r
        for w in L.get(key, []):
            if not (w[2] > x0 + 1e-4 and w[0] < x1 - 1e-4 and w[3] > z0 + 1e-4 and w[1] < z1 - 1e-4): out.append(w); continue
            n += 1; rest = w[4:]
            if w[0] < x0: out.append([w[0], w[1], x0, w[3]] + rest)
            if w[2] > x1: out.append([x1, w[1], w[2], w[3]] + rest)
            ax0, ax1 = max(w[0], x0), min(w[2], x1)
            if w[1] < z0: out.append([ax0, w[1], ax1, z0] + rest)
            if w[3] > z1: out.append([ax0, z1, ax1, w[3]] + rest)
        out = [w for w in out if w[2] - w[0] > 0.02 and w[3] - w[1] > 0.02]
        L[key] = out; print('cut', pid, y, key, [round(v, 3) for v in r], n, 'pieces', why); return n
    def cut_world(self, pid, y, X, Z, half_along, half_across, ang_world=None, key='walls', why=''):
        lx, lz = self.local(pid, X, Z); return self.cut(pid, y, [lx - half_along, lz - half_across, lx + half_along, lz + half_across], key, why)
    def drop(self, pid, y, r, key='walls', why=''):
        L = self.lev(pid, y); m = [w for w in L[key] if all(abs(a - b) < 0.006 for a, b in zip(w[:4], r))]
        for w in m: L[key].remove(w)
        print('drop', pid, y, key, r, len(m), why); return len(m)
    def add(self, pid, y, r, key='doors', why=''):
        L = self.lev(pid, y)
        if any(all(abs(a - b) < 0.006 for a, b in zip(w[:4], r)) for w in L[key]): print('have', pid, y, key, r); return
        L[key].append(list(r)); print('add', pid, y, key, r, why)
