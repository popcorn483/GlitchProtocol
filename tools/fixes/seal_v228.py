# seal228.py dump.json out.json : the gaps left in the walls, glazing and round the doors, closed (v228), as the v191 pass did:
#  storey by storey, the game's own walls, glass and shut doors cut at 0.9 m, 1.6 m (sealed full height) and 2.3 m (over the door
#  heads: sealed from 2.15 m up), rasterised at 3 cm; a closing with a 0.3 m square fills every gap narrower than that (a square
#  keeps right-angled corners as they are); a fill is kept where it joins two separate pieces, or where it lets the outside in.
import json, sys, math
import numpy as np, cv2
from scipy import ndimage
D = json.load(open(sys.argv[1])); OUT = sys.argv[2]; PASS2 = len(sys.argv) > 3 and sys.argv[3] == '2'
RES = 0.03
cols = [c for c in D['cols'] if not c[10]]
PHB = (-38.5, -37.5, 23.5, -4.0)   # (Portora House)
# storeys: (y, height, region) - region 'ph' = inside PHB only, 'nb' = outside it
STOREYS = [(-4.15, 4.15, 'nb'), (0.0, 4.15, 'nb'), (4.15, 4.15, 'nb'), (0.0, 2.81, 'ph'), (2.81, 4.77, 'ph'), (7.58, 4.6, 'ph')]
def raster(rects, M, X0, Z0, NX, NZ, lab=None, val=1):
    for (cx, cz, hw, hd, ca, sa) in rects:
        ex = abs(hw * ca) + abs(hd * sa) + RES; ez = abs(hw * sa) + abs(hd * ca) + RES
        i0 = max(0, int((cx - ex - X0) / RES)); i1 = min(NX, int((cx + ex - X0) / RES) + 2)
        j0 = max(0, int((cz - ez - Z0) / RES)); j1 = min(NZ, int((cz + ez - Z0) / RES) + 2)
        if i0 >= i1 or j0 >= j1: continue
        xs = X0 + (np.arange(i0, i1) + 0.5) * RES; zs = Z0 + (np.arange(j0, j1) + 0.5) * RES
        dx = xs[:, None] - cx; dz = zs[None, :] - cz
        lx = dx * ca - dz * sa; lz = dx * sa + dz * ca
        m = (np.abs(lx) <= hw + 1e-3) & (np.abs(lz) <= hd + 1e-3)
        if lab is None: M[i0:i1, j0:j1] |= m
        else: sub = M[i0:i1, j0:j1]; sub[m] = val
seals = []; report = []
for (Y, Hs, reg) in STOREYS:
    if reg == 'ph': X0, X1, Z0, Z1 = PHB[0] - 3, PHB[2] + 3, PHB[1] - 3, PHB[3] + 3
    else: X0, X1, Z0, Z1 = -96.0, 76.0, -156.0, 3.0
    NX, NZ = int((X1 - X0) / RES), int((Z1 - Z0) / RES)
    inreg = np.zeros((NX, NZ), bool); xs = X0 + (np.arange(NX) + 0.5) * RES; zs = Z0 + (np.arange(NZ) + 0.5) * RES
    inph = (xs[:, None] > PHB[0]) & (xs[:, None] < PHB[2]) & (zs[None, :] > PHB[1]) & (zs[None, :] < PHB[3])
    inreg = inph if reg == 'ph' else ~inph
    full = []
    for hh, kind in (((0.3, 'full'), (0.9, 'full'), (1.6, 'full'), (2.3, 'head')) if PASS2 else ((0.9, 'full'), (1.6, 'full'), (2.3, 'head'))):
        H = Y + hh
        Wm = np.zeros((NX, NZ), bool); Gm = np.zeros((NX, NZ), bool)
        wr = [(c[0], c[1], c[2], c[3], c[4], c[5]) for c in cols if c[8] == 1 and c[6] < H < c[7]]
        gr = [(c[0], c[1], c[2], c[3], c[4], c[5]) for c in cols if c[8] == 2 and c[6] < H < c[7]]
        raster(wr, Wm, X0, Z0, NX, NZ); raster(gr, Gm, X0, Z0, NX, NZ)
        Dm = np.zeros((NX, NZ), bool)
        dr = [(d[0], d[1], d[4] / 2 + 0.02, 0.07, math.cos(d[3]), math.sin(d[3])) for d in D['doors'] if abs(d[2] - Y) < 0.5 and H < d[2] + 2.3]
        raster(dr, Dm, X0, Z0, NX, NZ)
        A = (Wm | Gm | Dm) & inreg
        RF = np.zeros((NX, NZ), bool)
        raster([(c[0], c[1], c[2], c[3], c[4], c[5]) for c in cols if c[8] in (1, 3, 4, 5) and Y + 2.0 < c[6] < Y + 7.5 and c[2] > 0.4 and c[3] > 0.4], RF, X0, Z0, NX, NZ)
        k = 5; SQ = np.ones((2 * k + 1, 2 * k + 1), bool)   # (0.33 m square)
        if PASS2: st = ndimage.generate_binary_structure(2, 1); C = ndimage.binary_erosion(ndimage.binary_dilation(A, structure=st, iterations=k), structure=st, iterations=k, border_value=0) | A   # (pass 2: a diamond - the diagonal gaps)
        else: C = ndimage.binary_closing(A, structure=SQ) | A
        fill = C & ~A & inreg
        if not fill.any(): continue
        F0 = ~A; lab, _ = ndimage.label(F0); o0 = lab[1, 1]
        Fc = ~C; lab3, _ = ndimage.label(Fc); o3 = lab3[1, 1]
        leaked = RF & (lab == o0) & (lab3 != o3) & Fc
        comps = set(np.unique(lab3[leaked]).tolist()) - {0}
        pieces, npc = ndimage.label(A, structure=np.ones((3, 3), bool))
        fl, fn = ndimage.label(fill, structure=np.ones((3, 3), bool))
        objs = ndimage.find_objects(fl)
        for g in range(1, fn + 1):
            sl = objs[g - 1]; s0 = slice(max(0, sl[0].start - 2), sl[0].stop + 2); s1 = slice(max(0, sl[1].start - 2), sl[1].stop + 2)
            m = fl[s0, s1] == g
            if m.sum() < 3: continue
            ring = ndimage.binary_dilation(m, structure=np.ones((3, 3), bool)) & ~m
            touch = set(np.unique(pieces[s0, s1][ring]).tolist()) - {0}
            l3 = lab3[s0, s1][ring]; isleak = (o3 in set(l3.tolist())) and bool(comps & set(l3.tolist()))
            if (len(touch) < 2 and not isleak) or (PASS2 and not isleak): continue
            ii, jj = np.where(m); pts = np.stack([X0 + (ii + s0.start + 0.5) * RES, Z0 + (jj + s1.start + 0.5) * RES], 1).astype(np.float32)
            (cx, cz), (w, h), ang = cv2.minAreaRect(pts)
            if w < h: w, h = h, w; ang += 90
            L = w + RES; T = h + RES
            if L > 8 or m.sum() * RES * RES > 2.0: report.append(('skip big', Y, hh, round(float(cx), 2), round(float(cz), 2), round(L, 2), round(T, 2))); continue
            th = math.radians(ang); dxu, dzu = math.cos(th), math.sin(th); a = math.atan2(-dzu, dxu)
            gl = int(Gm[s0, s1][ring].sum() > Wm[s0, s1][ring].sum())
            rec = [Y, Hs, round(float(cx), 3), round(float(cz), 3), round(L, 3), round(T, 3), round(a, 4), gl, 0]
            if kind == 'head':
                if any(abs(f[2] - rec[2]) < 0.2 and abs(f[3] - rec[3]) < 0.2 for f in full): continue
                rec[0] = round(Y + 2.15, 3); rec[1] = round(Hs - 2.15, 3)
            else:
                if any(abs(f[2] - rec[2]) < 0.15 and abs(f[3] - rec[3]) < 0.15 for f in full): continue
                full.append(rec)
            seals.append(rec); report.append(('seal', kind, Y, hh, rec[2], rec[3], 'L %.2f T %.2f' % (L, T), 'glass' if gl else 'wall', 'LEAK' if isleak else ''))
        print(Y, reg, hh, 'fills', fn, file=sys.stderr)
json.dump(seals, open(OUT, 'w'))
for r in report: print(r)
print(len(seals), 'seals', sum(1 for r in report if r[0] == 'seal' and r[-1] == 'LEAK'), 'of them leaks')
