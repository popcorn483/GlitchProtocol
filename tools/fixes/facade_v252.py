"""v252: the new build's façades, window by window, from the plan sheets.
The trace had read the long lines of the outside walls (their faces, the windows' frames) as glass, so whole classroom fronts stood
as one band of glass 9-17 m long where the Level 00 / 01 sheets draw a window ~2.3-3.4 m wide in each bay with hatched brick
between (the architects' elevations agree: punched windows).
  1. tools/audit/facade_audit.py reads every run of outside glass against its sheet (facade_class.py: hatch = brick, the window's
     drawn lines = glass) and picks the runs where the sheet has brick under the game's glass.
  2. Each picked run becomes a wall line: its outside face as read off the sheet, its thickness to the sheet's inside face; lines
     in the same band merge, and each is followed along its band to its ends (the trace's leftover strips of wall and glass, older
     relaid pieces) up to the corners.
  3. The whole line is read off the sheet again (from that face) and laid as drawn - brick panels and windows, tagged 'v252f';
     where the sheet is unclear (a door's opening, a corner) the line keeps what the game had there, and a door in it stands in wall.
  4. Cleared: the small squares of glass just outside each line (the rainwater pipes' recesses at the piers - the sheets' square
     notches - traced as glass) and short pieces of glass standing square to it (window reveals traced as glass).
Run nestair_v252.py first."""
import sys
sys.path.insert(0, '/home/claude/glitchprotocol/tools/audit'); sys.path.insert(0, '/home/claude/glitchprotocol/tools/fixes')
import numpy as np
import facade_class as F, facade_audit as A
from fixlib import School
S = School(); TAG = 'v252f'; KEEP = {'full', 'env', 'corr', 'v171'}
def al(r, ax): return (r[0], r[2]) if ax == 'x' else (r[1], r[3])
def la(r, ax): return (r[1], r[3]) if ax == 'x' else (r[0], r[2])
def merge_short(pcs, m=0.15):
    k = 0
    while k < len(pcs):
        if pcs[k][2] - pcs[k][1] < m and len(pcs) > 1:
            if k > 0: pcs[k - 1][2] = pcs[k][2]
            else: pcs[k + 1][1] = pcs[k][1]
            pcs.pop(k); out = []
            for s in pcs:
                if out and out[-1][0] == s[0]: out[-1][2] = s[2]
                else: out.append(s)
            pcs[:] = out; k = 0; continue
        k += 1
    return pcs
nlines = nnotch = nfin = 0
for pid in ('nb0', 'nb1'):
    P = [p for p in S.S['parts'] if p['id'] == pid][0]; ang = P.get('ang', 0) or 0
    for y, sh in ((0.0, 'L00'), (4.15, 'L01')):
        L = S.lev(pid, y); lines = []
        # 1-2: the runs to rebuild, as wall lines
        for R, info, why in A.audit(S, pid, y, sh):
            if info is None: continue
            cov = A.glass_cover(R); over = 0
            for l, a, b in info['seg']:
                if l == 'h':
                    for c, d in cov: over += max(0, min(b, d) - max(a, c))
            if over < 0.5: continue
            ax, a0, a1, osg, outer = R['ax'], R['a0'], R['a1'], info['osg'], info['outer']
            c0 = outer - 0.7; im = F.warp(sh, ang, ax, a0, a1, c0, outer + 0.7); o = int(round((outer - c0) / F.PX))
            cols = np.zeros(im.shape[1], bool)
            for l, a, b in info['seg']:
                if l == 'h': cols[max(0, int((a - a0) / F.PX)):max(0, int((b - a0) / F.PX))] = True
            th = 0.3
            if cols.sum() > 20:
                prof = (im[:, cols] < 140).mean(1); rng = range(o + 15, o + 56) if osg < 0 else range(o - 55, o - 14)
                rows = [r for r in rng if 0 < r < len(prof) - 1 and prof[r] > 0.4 and prof[r] >= prof[r - 1] and prof[r] >= prof[r + 1] and abs(r - o) <= 48]
                if rows: th = abs((max(rows) if osg < 0 else min(rows)) - o) * F.PX   # (the inside face: the farthest line - past the hatch's own edge, the inner leaf)
            l0, l1 = (outer, outer + th) if osg < 0 else (outer - th, outer)
            for Ln in lines:
                if Ln['ax'] == ax and abs(Ln['outer'] - outer) < 0.1 and a0 < Ln['a1'] + 0.3 and a1 > Ln['a0'] - 0.3:
                    Ln['a0'] = min(Ln['a0'], a0); Ln['a1'] = max(Ln['a1'], a1); break
            else: lines.append({'ax': ax, 'osg': osg, 'outer': outer, 'l0': l0, 'l1': l1, 'a0': a0, 'a1': a1})
        def mkband(Ln):
            ax, l0, l1 = Ln['ax'], Ln['l0'], Ln['l1']
            def bandpiece(r):
                if len(r) > 5 and r[5] in KEEP: return False
                e_al = al(r, ax)[1] - al(r, ax)[0]; e_la = la(r, ax)[1] - la(r, ax)[0]
                if e_la > e_al and e_la >= 0.25: return False   # (a wall meeting the line end-on - a partition, a corner - stays)
                c = sum(la(r, ax)) / 2
                return min(l0, l1) - 0.12 < c < max(l0, l1) + 0.15
            return bandpiece
        for Ln in lines:   # (each followed along its band to its ends)
            bandpiece = mkband(Ln); ax = Ln['ax']; ch = True
            while ch:
                ch = False
                for r in L['walls'] + L['glass']:
                    if not bandpiece(r): continue
                    lo, hi = al(r, ax)
                    if lo < Ln['a0'] - 0.01 and hi > Ln['a0'] - 0.15 and Ln['a0'] - lo < 6: Ln['a0'] = lo; ch = True
                    if hi > Ln['a1'] + 0.01 and lo < Ln['a1'] + 0.15 and hi - Ln['a1'] < 6: Ln['a1'] = hi; ch = True
        merged = []   # (lines that now overlap in the same band are one)
        for Ln in sorted(lines, key=lambda t: (t['ax'], t['a0'])):
            for M in merged:
                if M['ax'] == Ln['ax'] and abs(M['outer'] - Ln['outer']) < 0.15 and Ln['a0'] < M['a1'] + 3.0 and Ln['a1'] > M['a0'] - 3.0:   # (and across a gap of up to 3 m: the sheet says what fills it)
                    M['a0'] = min(M['a0'], Ln['a0']); M['a1'] = max(M['a1'], Ln['a1']); break
            else: merged.append(dict(Ln))
        for Ln in merged:
            ax, osg, outer, l0, l1 = Ln['ax'], Ln['osg'], Ln['outer'], Ln['l0'], Ln['l1']; th = abs(l1 - l0)
            face = (3 if osg < 0 else 4) if ax == 'x' else (1 if osg < 0 else 2)
            bandpiece = mkband(Ln); a0, a1 = Ln['a0'], Ln['a1']
            # 3: what the game has along it now (walls vs glass, doors), then the sheet read from the known face
            n = int(round((a1 - a0) / F.PX)) + 1; cw = np.zeros(n); cg = np.zeros(n)
            for r in L['walls'] + L['glass']:
                if not bandpiece(r): continue
                lo, hi = al(r, ax); i0, i1 = max(0, int((lo - a0) / F.PX)), max(0, min(n, int((hi - a0) / F.PX)))
                if i1 <= i0: continue
                if r in L['walls']: cw[i0:i1] = np.maximum(cw[i0:i1], 1)
                else: cg[i0:i1] = 1
            for d in L.get('doors', []):
                lo, hi = al(d, ax); c = sum(la(d, ax)) / 2
                if min(l0, l1) - 0.3 < c < max(l0, l1) + 0.3:
                    i0, i1 = max(0, int((lo - a0) / F.PX)), max(0, min(n, int((hi - a0) / F.PX)))   # (clamped: a door past the line's end touches none of it)
                    if i1 > i0: cw[i0:i1] = 2
            # (read in chunks of ~4 m, each from its own face found within 0.15 m: the façade drifts a few cm along its length, and a
            #  read from the wrong depth would take the line between the outer and inner leaves for glass)
            chunks = []; x = a0
            while x < a1 - 1e-6:
                x1 = min(a1, x + 4.0)
                if a1 - x1 < 1.0: x1 = a1
                c0 = outer - 0.5; im = F.warp(sh, ang, ax, x - 0.2, x1 + 0.2, c0, outer + 0.5)
                o = F.outer_face(im, c0, outer, osg, reach=0.15)
                chunks.append([x, x1, c0, im, None if o is None else c0 + o * F.PX]); x = x1
            # (the faces should lie on a straight line: a chunk whose face strays more than 3 cm from the trend of the others took
            #  some other line - a stair's edge, a canopy's - for it, and is read from the trend instead)
            pts = [((c[0] + c[1]) / 2, c[4]) for c in chunks if c[4] is not None]
            fit = None
            if pts:
                X = np.array([p[0] for p in pts]); Y = np.array([p[1] for p in pts]); keep = np.ones(len(X), bool)
                if len(X) >= 4:   # (each face judged against the trend of the others)
                    for k in range(len(X)):
                        o_ = np.arange(len(X)) != k; mm, bb = np.polyfit(X[o_], Y[o_], 1)
                        keep[k] = abs(Y[k] - (mm * X[k] + bb)) <= 0.03
                if keep.sum() >= 2 and np.ptp(X[keep]) > 0.5: m_, b_ = np.polyfit(X[keep], Y[keep], 1)
                else: m_, b_ = 0.0, float(np.median(Y[keep] if keep.any() else Y))
                fit = (m_, b_)
            labs = []; locf = []
            for x, x1, c0, im, fo in chunks:
                xm = (x + x1) / 2; ft = fit[0] * xm + fit[1] if fit else outer
                if fo is None or abs(fo - ft) > 0.03: fo = ft
                o = int(round((fo - c0) / F.PX))
                i, j = (o + 3, o + 17) if osg < 0 else (o - 16, o - 2)
                lb = F.classify(im, i, j); k0 = int(round(0.2 / F.PX / 5)); kn = int(round((x1 - x) / F.PX / 5))
                labs += lb[k0:k0 + kn]; locf.append((x, x1, c0 + o * F.PX))
            def face_at(a):
                for f0, f1, fo in locf:
                    if f0 - 1e-6 <= a <= f1 + 1e-6: return fo
                return outer
            pcs = []; sg = F.segments(labs, a0); nog = not any(l == 'g' for l, _, _ in sg)   # (no window anywhere on the line: all brick)
            for l, s0, s1 in sg:
                s0, s1 = max(s0, a0), min(s1, a1)
                if s1 - s0 < 0.01: continue
                i0 = int((s0 - a0) / F.PX); i1 = max(i0 + 1, int((s1 - a0) / F.PX))
                if (cw[i0:i1] > 1).mean() > 0.5: k = 'w'   # (a door: wall, for it to be cut from)
                elif l == 'h' or nog: k = 'w'
                elif l == 'g': k = 'g'
                else: k = 'w' if cw[i0:i1].sum() >= cg[i0:i1].sum() else 'g'
                if pcs and pcs[-1][0] == k: pcs[-1][2] = s1
                else: pcs.append([k, s0, s1])
            merge_short(pcs)
            def inspan(r): lo, hi = al(r, ax); return lo > a0 - 0.02 and hi < a1 + 0.02
            n0 = len(L['walls']) + len(L['glass'])
            L['walls'] = [r for r in L['walls'] if not (bandpiece(r) and inspan(r))]
            L['glass'] = [r for r in L['glass'] if not (bandpiece(r) and inspan(r))]
            for k, s0, s1 in pcs:
                fo = face_at((s0 + s1) / 2); q0, q1 = (fo, fo + th) if osg < 0 else (fo - th, fo)
                r = [round(s0, 3), round(q0, 3), round(s1, 3), round(q1, 3)] if ax == 'x' else [round(q0, 3), round(s0, 3), round(q1, 3), round(s1, 3)]
                if k == 'w': L['walls'].append(r + [face, TAG])
                else: L['glass'].append(r + [1, TAG])
            # 4: the notches outside it, the fins square to it
            def notch(g):   # (glass just outside the face - none of it is a window: the windows are in the wall's band)
                if len(g) > 5 and g[5] in KEEP | {TAG}: return False
                if (la(g, ax)[1] - la(g, ax)[0]) > (al(g, ax)[1] - al(g, ax)[0]) and (la(g, ax)[1] - la(g, ax)[0]) >= 1.0: return False   # (the building's outline turning away from the line)
                lo, hi = al(g, ax); c = sum(la(g, ax)) / 2
                if not (lo > a0 - 0.1 and hi < a1 + 0.1): return False
                return (outer - 0.6 < c < outer + 0.02) if osg < 0 else (outer - 0.02 < c < outer + 0.6)
            def fin(g):
                if len(g) > 5 and g[5] in (TAG, 'full', 'corr'): return False   # ('env' slivers included)
                e_al = al(g, ax)[1] - al(g, ax)[0]; e_la = la(g, ax)[1] - la(g, ax)[0]
                if not (e_la > e_al and e_la < 1.0): return False
                c = sum(al(g, ax)) / 2; lo, hi = la(g, ax)
                return a0 - 0.3 < c < a1 + 0.3 and hi > min(l0, l1) - 0.7 and lo < max(l0, l1) + 0.7
            m0 = len(L['glass']); L['glass'] = [g for g in L['glass'] if not notch(g)]; nnotch += m0 - len(L['glass'])
            def scrap(f):   # (scraps of floor traced in those recesses, outside the wall's face)
                if (f[2] - f[0]) * (f[3] - f[1]) > 0.8 or max(f[2] - f[0], f[3] - f[1]) > 1.3: return False
                lo, hi = al(f, ax); q0, q1 = la(f, ax)
                if not (lo > a0 - 0.1 and hi < a1 + 0.1): return False
                return (q1 < outer + 0.02 and q1 > outer - 1.3) if osg < 0 else (q0 > outer - 0.02 and q0 < outer + 1.3)
            m0 = len(L['floor']); L['floor'] = [f for f in L['floor'] if not scrap(f)]; nnotch += m0 - len(L['floor'])
            def outside(r, depth):   # (wholly outside the face, within depth of it, along the line)
                lo, hi = al(r, ax); q0, q1 = la(r, ax)
                if not (lo > a0 - 0.1 and hi < a1 + 0.1): return False
                return (q1 < outer + 0.02 and q0 > outer - depth) if osg < 0 else (q0 > outer - 0.02 and q1 < outer + depth)
            def stub(w):   # (the notches' thin side walls, standing out from the face)
                if len(w) > 5 and w[5] in KEEP | {TAG}: return False
                return max(w[2] - w[0], w[3] - w[1]) < 0.5 and min(w[2] - w[0], w[3] - w[1]) < 0.2 and outside(w, 0.6)
            m0 = len(L['walls']); L['walls'] = [w for w in L['walls'] if not stub(w)]; nnotch += m0 - len(L['walls'])
            if y > 0.1:   # (ledges of floor traced in front of the windows, up a storey; on the ground floor the ground may be lower)
                m0 = len(L['floor']); L['floor'] = [f for f in L['floor'] if not outside(f, 0.5)]; nnotch += m0 - len(L['floor'])
            m0 = len(L['glass']); L['glass'] = [g for g in L['glass'] if not fin(g)]; nfin += m0 - len(L['glass'])
            nlines += 1
            print(pid, sh, ax, 'faces ' + '/'.join('%.2f' % f[2] for f in locf), 'th %.2f' % th, 'line %.2f..%.2f' % (a0, a1), '-%d +%d' % (n0 - len(L['walls']) - len(L['glass']) + len(pcs), len(pcs)),
                  ' '.join('%s%.2f..%.2f' % (k, s0, s1) for k, s0, s1 in pcs))
# (the north-west stair's outside wall, v251, ran 0.3 m on past the start of the wing's north wall line as rebuilt: it stops there)
for y in (0.0, 4.15):
    for w in S.lev('nb1', y)['walls']:
        if w[:4] == [-71.45, -129.7, -64.8, -129.4]: w[2] = -65.1
S.save(); print('lines', nlines, 'notches', nnotch, 'fins', nfin)
