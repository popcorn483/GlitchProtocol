# the gap audit: on the game's own colliders, storey by storey
import json, math, sys, numpy as np, cv2
D = json.load(open(sys.argv[1])); OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/wa/v273/audit.json'
X0, Z0, ST, NX, NZ = -92.0, -190.0, 0.05, 3600, 3600
def poly(c, grow=0.0):
    k, cx, cz, hw, hd, a, y0, y1 = c[:8]; ca, sa = math.cos(a), math.sin(a); hw += grow; hd += grow; P = []
    for u, v in ((-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)):
        dx = u * ca + v * sa; dz = -u * sa + v * ca; P.append(((cx + dx - X0) / ST, (cz + dz - Z0) / ST))
    return np.int32(np.round(P))
def fill(img, c, grow=0.0):
    p = poly(c, grow)
    if p[:, 0].max() < 0 or p[:, 1].max() < 0 or p[:, 0].min() >= NX or p[:, 1].min() >= NZ: return
    cv2.fillPoly(img, [p], 1)
fo = D['foot']; FT = np.zeros((NZ, NX), np.uint8)
for j, row in enumerate(fo['rows']):
    z = fo['z0'] + j * fo['st']
    for i, ch in enumerate(row):
        if ch == '1':
            x = fo['x0'] + i * fo['st']; a0 = int((x - X0) / ST); b0 = int((z - Z0) / ST)
            FT[max(0, b0):b0 + 6, max(0, a0):a0 + 6] = 1
res = {}
for Y in (-4.15, 0.0, 4.15):
    B = np.zeros((NZ, NX), np.uint8); F = np.zeros_like(B); C = np.zeros_like(B); DR = np.zeros_like(B); BV = np.zeros_like(B)
    for c in D['L']:
        k, y0, y1 = c[0], c[6], c[7]
        if k in (1, 2, 8) and y0 <= Y + 1.0 <= y1: fill(B, c)
        if k in (1, 2) and y0 <= Y + 1.6 <= y1: fill(BV, c)
        if k == 6 and y0 <= Y + 1.0 <= y1 and c[3] < 1.6 and c[4] < 1.6: fill(B, c)
        if k == 3 and abs(y1 - Y) < 0.35: fill(F, c)
        if k == 5 and y0 < Y + 0.5 and y1 > Y - 4.5: fill(F, c)
        if k in (3, 4) and Y + 2.2 < y0 < Y + 9: fill(C, c)
    for d in D['D']:
        if abs(d['y'] - Y) > 0.5: continue
        L = d['len'] / 2 + 0.05; fill(DR, [0, d['x'], d['z'], L, 0.25, -d['a'] if False else d['a'], 0, 0])
    I = F & C & FT
    # (a) leaks: from the outside (the edge of the grid) through anything that is not wall, glazing, a rail or a door
    bar = (B | DR).astype(np.uint8); free = (1 - bar).astype(np.uint8)
    n, lab = cv2.connectedComponents(free, connectivity=4)
    outl = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    flood = np.isin(lab, list(outl)).astype(np.uint8)
    Ie = cv2.erode(I, np.ones((13, 13), np.uint8))
    leak = flood & Ie
    # the openings: close the walls, glazing and doors by k; where that shuts the outside out, the cells it added between the
    #  outside and the inside are the gaps
    leaks = []; lk = {}
    for kk in (9, 17, 25):
        barK = cv2.morphologyEx(bar, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (kk, kk)))
        nK, labK = cv2.connectedComponents((1 - barK).astype(np.uint8), connectivity=4)
        oK = set(np.unique(np.concatenate([labK[0], labK[-1], labK[:, 0], labK[:, -1]]))) - {0}
        fK = np.isin(labK, list(oK)).astype(np.uint8); lk[kk] = int((fK & Ie).sum())
        if lk[kk] < 50:
            inK = ((1 - barK) & (1 - fK) & FT).astype(np.uint8)
            Gk = (barK & (1 - bar) & cv2.dilate(fK, np.ones((3, 3), np.uint8)) & cv2.dilate(inK, np.ones((3, 3), np.uint8))).astype(np.uint8)
            m2, lab2, st2, cen2 = cv2.connectedComponentsWithStats(cv2.dilate(Gk, np.ones((5, 5), np.uint8)), connectivity=8)
            leaks = [[round(X0 + cen2[i][0] * ST, 2), round(Z0 + cen2[i][1] * ST, 2), int(st2[i, 4]), kk] for i in range(1, m2)]
            break
    print('  closing ->', lk)
    if lk[kk] >= 50:
        Ex = (fK & FT & cv2.dilate((1 - FT).astype(np.uint8), np.ones((5, 5), np.uint8)) & (1 - cv2.dilate(bar, np.ones((5, 5), np.uint8)))).astype(np.uint8)
        mE, lE, sE, cE = cv2.connectedComponentsWithStats(cv2.dilate(Ex, np.ones((9, 9), np.uint8)), connectivity=8)
        leaks = [[round(X0 + cE[i][0] * ST, 2), round(Z0 + cE[i][1] * ST, 2), int(sE[i, 4])] for i in range(1, mE) if sE[i, 4] > 150]
    if lk[kk] >= 50: cv2.imwrite('/tmp/wa/v273/lk31_%s.png' % str(Y), np.dstack([B * 255 | DR * 0, FT * 50 + DR * 255, (fK & FT) * 230 | B * 255]).astype(np.uint8))
    # (b) slits: what a 0.4 m closing of the walls and glazing fills, that is not a doorway - inside the building's outline
    K = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    cl = cv2.morphologyEx(BV, cv2.MORPH_CLOSE, K) & (1 - BV) & (1 - cv2.dilate(DR, np.ones((9, 9), np.uint8))) & cv2.dilate(FT, np.ones((17, 17), np.uint8))
    m3, lab3, st3, cen3 = cv2.connectedComponentsWithStats(cl, connectivity=8)
    CLB = cv2.morphologyEx(BV, cv2.MORPH_CLOSE, K) | cv2.dilate(DR, np.ones((9, 9), np.uint8))
    nfr, lfr = cv2.connectedComponents((1 - CLB).astype(np.uint8), connectivity=4)
    GL = np.zeros_like(B)
    for c in D['L']:
        if c[0] == 2 and c[6] <= Y + 1.6 <= c[7]: fill(GL, c)
    slits = []; FTE = cv2.erode(FT, np.ones((21, 21), np.uint8))
    for i in range(1, m3):
        if st3[i, 4] < 4: continue
        x0, y0, w, h = st3[i, 0], st3[i, 1], st3[i, 2], st3[i, 3]; pad = 3
        sub = (lab3[max(0, y0 - pad):y0 + h + pad, max(0, x0 - pad):x0 + w + pad] == i).astype(np.uint8)
        ring = cv2.dilate(sub, np.ones((5, 5), np.uint8)) & (1 - sub)
        labs = set(np.unique(lfr[max(0, y0 - pad):y0 + h + pad, max(0, x0 - pad):x0 + w + pad][ring > 0]).tolist()) - {0}
        if len(labs) < 2: continue
        bv = BV[max(0, y0 - pad):y0 + h + pad, max(0, x0 - pad):x0 + w + pad][ring > 0].sum(); gl = GL[max(0, y0 - pad):y0 + h + pad, max(0, x0 - pad):x0 + w + pad][ring > 0].sum()
        ys, xs = np.nonzero(sub); pts = np.float32(np.stack([xs + max(0, x0 - pad), ys + max(0, y0 - pad)], 1)); (rx, rz), (rw, rh), ra = cv2.minAreaRect(pts)
        ext = int(FT[int(rz), int(rx)] == 0 or cv2.erode(FT, np.ones((25, 25), np.uint8))[int(rz), int(rx)] == 0) if False else 0
        ex = int(FTE[min(NZ - 1, int(rz)), min(NX - 1, int(rx))] == 0)
        slits.append([round(X0 + rx * ST, 3), round(Z0 + rz * ST, 3), int(st3[i, 4]), round((rw + 1) * ST, 3), round((rh + 1) * ST, 3), round(ra, 2), int(gl > 0.6 * max(bv, 1)), ex])
    # (c) floor gaps: inside a room (under a ceiling, within the outline), next to a wall, with no floor
    Fd = F.copy()
    for it in range(5): Fd = cv2.dilate(Fd, np.ones((3, 3), np.uint8)) & (1 - B) & (1 - BV)
    nf = (Fd & (1 - F) & C & FT & cv2.dilate(B | BV, np.ones((5, 5), np.uint8))).astype(np.uint8)
    m4, lab4, st4, cen4 = cv2.connectedComponentsWithStats(nf, connectivity=8)
    fgaps = []; frects = []
    for i in range(1, m4):
        if st4[i, 4] < 8: continue
        x0, y0, w, h = st4[i, 0], st4[i, 1], st4[i, 2], st4[i, 3]; ys, xs = np.nonzero(lab4[y0:y0 + h, x0:x0 + w] == i)
        pts = np.float32(np.stack([xs + x0, ys + y0], 1)); (rx, rz), (rw, rh), ra = cv2.minAreaRect(pts)
        fgaps.append([round(X0 + rx * ST, 3), round(Z0 + rz * ST, 3), int(st4[i, 4]), round((rw + 1) * ST, 3), round((rh + 1) * ST, 3), round(ra, 2)])
        stack = [pts]
        while stack:
            P2 = stack.pop(); (cx2, cz2), (w2, h2), a2 = cv2.minAreaRect(P2); area = (w2 + 1) * (h2 + 1)
            if len(P2) >= 0.55 * area or max(w2, h2) < 5:
                if len(P2) >= 4: frects.append([round(X0 + cx2 * ST, 3), round(Z0 + cz2 * ST, 3), round((w2 + 1) * ST, 3), round((h2 + 1) * ST, 3), round(a2, 2)])
                continue
            t = math.radians(a2 if w2 >= h2 else a2 + 90); u = (P2[:, 0] - cx2) * math.cos(t) + (P2[:, 1] - cz2) * math.sin(t)
            for half in (P2[u < 0], P2[u >= 0]):
                if len(half) < 4: continue
                mk = np.zeros((int(half[:, 1].max() - half[:, 1].min()) + 3, int(half[:, 0].max() - half[:, 0].min()) + 3), np.uint8); ox, oz = half[:, 0].min() - 1, half[:, 1].min() - 1
                mk[(half[:, 1] - oz).astype(int), (half[:, 0] - ox).astype(int)] = 1; mm, ll = cv2.connectedComponents(mk, connectivity=8)
                for k2 in range(1, mm): yy, xx = np.nonzero(ll == k2); stack.append(np.float32(np.stack([xx + ox, yy + oz], 1)))
    FU = np.zeros_like(B)
    for c in D['L']:
        if c[0] == 3 and abs(c[7] - (Y + 4.15)) < 0.35: fill(FU, c)
    FUd = cv2.dilate(FU, np.ones((9, 9), np.uint8))
    # (d) ceiling gaps: a floor with open sky over it, just inside the walls from a covered room (the slab above stopping short of the facade)
    crects = []
    if Y < 2:
        Cd = C.copy()
        for it in range(7): Cd = cv2.dilate(Cd, np.ones((3, 3), np.uint8)) & (1 - B) & (1 - BV)
        cg = (Cd & (1 - C) & F & cv2.dilate(B | BV, np.ones((7, 7), np.uint8))).astype(np.uint8)
        m5, lab5, st5, cen5 = cv2.connectedComponentsWithStats(cg, connectivity=8)
        for i in range(1, m5):
            if st5[i, 4] < 8: continue
            x0, y0, w, h = st5[i, 0], st5[i, 1], st5[i, 2], st5[i, 3]; ys, xs = np.nonzero(lab5[y0:y0 + h, x0:x0 + w] == i)
            P2 = np.float32(np.stack([xs + x0, ys + y0], 1)); (cx2, cz2), (w2, h2), a2 = cv2.minAreaRect(P2)
            if min(w2, h2) <= 9: crects.append([round(X0 + cx2 * ST, 3), round(Z0 + cz2 * ST, 3), round((w2 + 1) * ST, 3), round((h2 + 1) * ST, 3), round(a2, 2), int(FUd[int(cz2), int(cx2)] == 0)])
    # (e) pockets: a notch in a room with neither floor nor ceiling (a bay, a recess the slabs missed) - small, open to the room
    prects = []
    Fk = F.copy()
    for c in D['L']:
        if c[0] == 5 and c[6] < Y + 1.5 and c[7] > Y - 4.5: fill(Fk, c)
    BB = cv2.dilate((B | BV).astype(np.uint8), np.ones((3, 3), np.uint8))
    pk = ((1 - BB) & (1 - Fk) & (1 - C)).astype(np.uint8)
    m6, lab6, st6, cen6 = cv2.connectedComponentsWithStats(pk, connectivity=4)
    room = ((1 - B) & F & C).astype(np.uint8)
    for i in range(1, m6):
        if st6[i, 4] < 12 or st6[i, 4] > 20 / (ST * ST): continue
        x0, y0, w, h = st6[i, 0], st6[i, 1], st6[i, 2], st6[i, 3]; pad = 3
        if x0 < pad or y0 < pad or x0 + w + pad >= NX or y0 + h + pad >= NZ: continue
        sub = (lab6[y0 - pad:y0 + h + pad, x0 - pad:x0 + w + pad] == i).astype(np.uint8); ring = cv2.dilate(sub, np.ones((3, 3), np.uint8)) & (1 - sub)
        nb_ = ring & (1 - BB[y0 - pad:y0 + h + pad, x0 - pad:x0 + w + pad]); rr = room[y0 - pad:y0 + h + pad, x0 - pad:x0 + w + pad][nb_ > 0]
        if rr.size == 0: continue
        if rr.mean() < 0.3: continue
        ys, xs = np.nonzero(sub); stack = [np.float32(np.stack([xs + x0 - pad, ys + y0 - pad], 1))]
        while stack:
            P2 = stack.pop(); (cx2, cz2), (w2, h2), a2 = cv2.minAreaRect(P2); area = (w2 + 1) * (h2 + 1)
            if len(P2) >= 0.6 * area or max(w2, h2) < 6:
                if len(P2) >= 4: prects.append([round(X0 + cx2 * ST, 3), round(Z0 + cz2 * ST, 3), round((w2 + 1) * ST, 3), round((h2 + 1) * ST, 3), round(a2, 2), int(FUd[min(NZ - 1, int(cz2)), min(NX - 1, int(cx2))] == 0)])
                continue
            t = math.radians(a2 if w2 >= h2 else a2 + 90); u = (P2[:, 0] - cx2) * math.cos(t) + (P2[:, 1] - cz2) * math.sin(t)
            for half in (P2[u < 0], P2[u >= 0]):
                if len(half) >= 4: stack.append(half)
    # (f) wide strips: up to 1.25 m between a floor's edge and a full-height wall or glazing, with nothing under foot (and often open
    #  sky over it) - the slabs stopping short of a facade
    wrects = []
    G2 = Fk.copy()
    for it in range(25): G2 = cv2.dilate(G2, np.ones((3, 3), np.uint8)) & (1 - B) & (1 - BV)
    Gs = (G2 & (1 - Fk)).astype(np.uint8)
    m7, lab7, st7, cen7 = cv2.connectedComponentsWithStats(Gs, connectivity=8)
    for i in range(1, m7):
        if st7[i, 4] < 30 or st7[i, 4] > 25 / (ST * ST): continue
        x0, y0, w, h = st7[i, 0], st7[i, 1], st7[i, 2], st7[i, 3]; pad = 3
        if x0 < pad or y0 < pad or x0 + w + pad >= NX or y0 + h + pad >= NZ: continue
        sub = (lab7[y0 - pad:y0 + h + pad, x0 - pad:x0 + w + pad] == i).astype(np.uint8); ring = cv2.dilate(sub, np.ones((3, 3), np.uint8)) & (1 - sub)
        bvr = BV[y0 - pad:y0 + h + pad, x0 - pad:x0 + w + pad][ring > 0].mean(); fr = Fk[y0 - pad:y0 + h + pad, x0 - pad:x0 + w + pad][ring > 0].mean()
        rl = (B & (1 - BV))[y0 - pad:y0 + h + pad, x0 - pad:x0 + w + pad][ring > 0].mean()
        if bvr < 0.12 or fr < 0.12 or rl > 0.05: continue
        ys, xs = np.nonzero(sub); P0 = np.float32(np.stack([xs + x0 - pad, ys + y0 - pad], 1)); (cxa, cza), (wa, ha), aa = cv2.minAreaRect(P0)
        if min(wa, ha) > 26: continue
        stack = [P0]
        while stack:
            P2 = stack.pop(); (cx2, cz2), (w2, h2), a2 = cv2.minAreaRect(P2); area = (w2 + 1) * (h2 + 1)
            if len(P2) >= 0.6 * area or max(w2, h2) < 6:
                if len(P2) >= 4:
                    cov = C[np.clip(P2[:, 1].astype(int), 0, NZ - 1), np.clip(P2[:, 0].astype(int), 0, NX - 1)].mean()
                    wrects.append([round(X0 + cx2 * ST, 3), round(Z0 + cz2 * ST, 3), round((w2 + 1) * ST, 3), round((h2 + 1) * ST, 3), round(a2, 2), round(float(cov), 2)])
                continue
            t = math.radians(a2 if w2 >= h2 else a2 + 90); u = (P2[:, 0] - cx2) * math.cos(t) + (P2[:, 1] - cz2) * math.sin(t)
            for half in (P2[u < 0], P2[u >= 0]):
                if len(half) >= 4: stack.append(half)
    res[str(Y)] = {'wrects': wrects, 'prects': prects, 'crects': crects, 'leakcells': int(leak.sum()), 'leaks': leaks, 'slits': slits, 'fgaps': fgaps, 'frects': frects}
    print(Y, 'interior', int(I.sum()), 'leak cells', int(leak.sum()), 'entries', len(leaks), 'slits', len(slits), 'floor gaps', len(fgaps))
    vis = np.dstack([I * 60 + B * 120, flood * 90 + F * 40, leak * 255]).astype(np.uint8)
    for s in slits: cv2.circle(vis, (int((s[0] - X0) / ST), int((s[1] - Z0) / ST)), 4, (0, 255, 255), 1)
    for s in fgaps: cv2.circle(vis, (int((s[0] - X0) / ST), int((s[1] - Z0) / ST)), 5, (255, 0, 255), 1)
    for s in leaks: cv2.circle(vis, (int((s[0] - X0) / ST), int((s[1] - Z0) / ST)), 9, (0, 0, 255), 2)
    cv2.imwrite('/tmp/wa/v273/aud_%s.png' % str(Y), vis[::-1, :, ::-1][::-1])
json.dump(res, open(OUT, 'w'))
