# (v289) Portora House's second floor (PD28): the centre block's top storey - walls (grey on the sheet) as rectangles, the
#  windows in its outside walls, the doors (their swings), the floor and the ceiling - written as a new 'ph' level at 12.18 m
import json, math, sys, numpy as np, cv2
sys.path.insert(0, '/home/claude/glitchprotocol/tools/ph'); sys.path.insert(0, '/home/claude/glitchprotocol/tools/fixes')
from mask import masks
from doors import arcs
REG = json.load(open('/home/claude/glitchprotocol/tools/ph/reg.json')); X0, Z0, s = REG['X0'], REG['Z0'], REG['s']
BB = [-20.83, -20.15, 4.27, -5.85]   # the centre block (world.js CEN, BACKC, FZ)
def px(X, Z): return int(round((X - X0) / s)), int(round((Z - Z0) / s))
def wx(i): return X0 + i * s
def wz(j): return Z0 + j * s
g, l, im = masks('/tmp/ph/hi_pd28_second-1.png')
a = px(BB[0] - 0.4, BB[1] - 0.4); b = px(BB[2] + 0.4, BB[3] + 0.4)
M = np.zeros_like(g); M[a[1]:b[1], a[0]:b[0]] = g[a[1]:b[1], a[0]:b[0]]
n, lab, st, _ = cv2.connectedComponentsWithStats(M, connectivity=4)
for i in range(1, n):
    if st[i, 4] < 40: M[lab == i] = 0
# rectangles: runs along each row, merged down while the run stays the same
rects = []; open_ = {}
for j in range(a[1], b[1] + 1):
    row = M[j, a[0]:b[0]] if j < b[1] else np.zeros(b[0] - a[0], np.uint8)
    runs = []; i = 0; R = row.tolist(); N = len(R)
    while i < N:
        if R[i]:
            k = i
            while k < N and R[k]: k += 1
            runs.append((i + a[0], k + a[0])); i = k
        else: i += 1
    nxt = {}
    for r in runs:
        if r in open_: nxt[r] = open_.pop(r)
        else: nxt[r] = j
    for r, j0 in open_.items(): rects.append((r[0], j0, r[1], j))
    open_ = nxt
walls = []
for x0, y0, x1, y1 in rects:
    w, h = x1 - x0, y1 - y0
    if w * h < 30 or min(w, h) < 2: continue
    X0r, Z0r, X1r, Z1r = wx(x0), wz(y0), wx(x1), wz(y1)
    out = int(X0r < BB[0] + 0.75 or X1r > BB[2] - 0.75 or Z0r < BB[1] + 0.75 or Z1r > BB[3] - 0.75)
    walls.append([round(X0r, 3), round(Z0r, 3), round(X1r, 3), round(Z1r, 3), out])
# windows: gaps along the outside walls' lines - scanned on the band just inside each face
glass = []
def gaps(line, lo, hi, horiz):
    cells = []
    for t in range(lo, hi):
        v = M[line, t] if horiz else M[t, line]
        cells.append(v)
    out = []; t = 0
    while t < len(cells):
        if not cells[t]:
            k = t
            while k < len(cells) and not cells[k]: k += 1
            out.append((lo + t, lo + k)); t = k
        else: t += 1
    return out
fa, fb = px(BB[0], BB[1]), px(BB[2], BB[3])
T = int(round(0.5 / s))
for name, line, horiz, z0w, z1w in (('front', fb[1] - int(0.25 / s), True, BB[3] - 0.55, BB[3]), ('back', fa[1] + int(0.25 / s), True, BB[1], BB[1] + 0.55),
                                     ('west', fa[0] + int(0.25 / s), False, BB[0], BB[0] + 0.55), ('east', fb[0] - int(0.25 / s), False, BB[2] - 0.55, BB[2])):
    lo, hi = (fa[0] + int(0.3 / s), fb[0] - int(0.3 / s)) if horiz else (fa[1] + int(0.3 / s), fb[1] - int(0.3 / s))
    for g0, g1 in gaps(line, lo, hi, horiz):
        L = (g1 - g0) * s
        if not (0.6 <= L <= 2.4): continue
        if horiz: glass.append([round(wx(g0), 3), round(z0w, 3), round(wx(g1), 3), round(z1w, 3), 1, name])
        else: glass.append([round(z0w, 3), round(wz(g0), 3), round(z1w, 3), round(wz(g1), 3), 1, name])
# doors from the swings
doors = []
for A in arcs('/home/claude/vec/lbc/pd28_second.pdf', '/tmp/ph/hi_pd28_second-1.png'):
    H, E = A['H'], A['E']; cx, cz = (H[0] + E[0]) / 2, (H[1] + E[1]) / 2
    if not (BB[0] < cx < BB[2] and BB[1] < cz < BB[3]): continue
    L = math.hypot(E[0] - H[0], E[1] - H[1])
    if not (0.55 < L < 1.4): continue
    alx = abs(E[0] - H[0]) > abs(E[1] - H[1]); t = 0.11
    if alx: doors.append([round(min(H[0], E[0]), 3), round(cz - t, 3), round(max(H[0], E[0]), 3), round(cz + t, 3)])
    else: doors.append([round(cx - t, 3), round(min(H[1], E[1]), 3), round(cx + t, 3), round(max(H[1], E[1]), 3)])
json.dump({'walls': walls, 'glass': glass, 'doors': doors}, open('/tmp/ph2/second.json', 'w'))
print(len(walls), 'walls', len(glass), 'windows', len(doors), 'doors')
for q in glass: print(q)
for d in doors: print(d)
# (doors snapped onto their gaps: an opening of the swing's width in a wall line - grey just beyond both ends, clear between - the
#  nearest to where the swing puts it, in either direction)
def snap(d):
    alx = (d[2] - d[0]) > (d[3] - d[1]); L = (d[2] - d[0]) if alx else (d[3] - d[1]); cx, cz = (d[0] + d[2]) / 2, (d[1] + d[3]) / 2
    best = None; Lp = int(round(L / s)); h = Lp // 2
    for ax in (alx, not alx):
        ci, cj = px(cx, cz)
        for dj in range(-40, 41):
            for di in range(-40, 41):
                i, j = ci + di, cj + dj
                if ax:
                    seg = M[j, i - h + 2:i + h - 2]; e0 = M[j, i - h - 8:i - h].max(); e1 = M[j, i + h:i + h + 8].max()
                    wl = M[j - 1, i - h - 12:i - h].sum() + M[j + 1, i - h - 12:i - h].sum()
                else:
                    seg = M[j - h + 2:j + h - 2, i]; e0 = M[j - h - 8:j - h, i].max(); e1 = M[j + h:j + h + 8, i].max()
                    wl = M[j - h - 12:j - h, i - 1].sum() + M[j - h - 12:j - h, i + 1].sum()
                if seg.size == 0 or seg.max() or not e0 or not e1 or wl < 8: continue
                sc = di * di + dj * dj + (0 if ax == alx else 200)
                if best is None or sc < best[0]: best = (sc, ax, i, j)
    if best is None: return None
    _, ax, i, j = best
    # the wall's thickness here: grey above/below (or left/right) of the gap's ends
    def band(i, j, ax):
        lo = hi = 0
        for t in range(1, 30):
            if (M[j - t, i - h - 6] if ax else M[j - h - 6, i - t]): lo = t
            else: break
        for t in range(1, 30):
            if (M[j + t, i - h - 6] if ax else M[j - h - 6, i + t]): hi = t
            else: break
        return lo, hi
    lo, hi = band(i, j, ax)
    if ax: return [round(wx(i - h), 3), round(wz(j - lo), 3), round(wx(i + h), 3), round(wz(j + hi + 1), 3)]
    return [round(wx(i - lo), 3), round(wz(j - h), 3), round(wx(i + hi + 1), 3), round(wz(j + h), 3)]
D2 = []
for d in doors:
    q = snap(d); print('snap', d, '->', q)
    if q: D2.append(q)
json.dump({'walls': walls, 'glass': glass, 'doors': D2}, open('/tmp/ph2/second.json', 'w'))
