# fclass.py: read a façade band on the plan sheet - brick (hatched), window (glass lines / vent), or blank - along its length
import json, math, numpy as np, cv2
RES = 0.0254 / 1.5; PX = 0.01
OFF = {'L00': (0, 0), 'L01': (576, 309), 'B1': (0, 0)}
IMG = {'L00': '/home/claude/plans/L00i-1.png', 'L01': '/home/claude/plans/L01i-1.png', 'B1': '/home/claude/b1/b1i-1.png'}
_G = {}
def sheet(name):
    if name not in _G: _G[name] = cv2.imread(IMG[name], cv2.IMREAD_GRAYSCALE)
    return _G[name]
def warp(name, ang, axis, a0, a1, c0, c1):
    """the sheet in the wing's frame: rows = lateral (c0..c1), cols = along (a0..a1)"""
    ca, sa = math.cos(ang), math.sin(ang); off = OFF[name]
    def S_(lx, lz): wx = lx * ca + lz * sa; wz = -lx * sa + lz * ca; return np.array(((wx + 133.99) / RES - off[0], (wz + 167.96) / RES - off[1]))
    P = (lambda al, lat: S_(al, lat)) if axis == 'x' else (lambda al, lat: S_(lat, al))
    s00 = P(a0, c0); su = P(a0 + PX, c0) - s00; sv = P(a0, c0 + PX) - s00
    A = np.array([[su[0], sv[0], s00[0]], [su[1], sv[1], s00[1]]])
    W, H = int(round((a1 - a0) / PX)), int(round((c1 - c0) / PX))
    return cv2.warpAffine(sheet(name), A, (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderValue=255)
def faces(img, c0, guess):
    """the band's two face lines: the darkest rows (long continuous lines), 0.2..0.55 m apart, nearest the guess"""
    prof = (img < 140).mean(1); n = len(prof); best = None
    for i in range(n):
        for j in range(i + 20, min(n, i + 56)):
            sc = prof[i] + prof[j]; mid = c0 + (i + j) / 2 * PX
            sc -= 0.5 * abs(mid - guess)
            if best is None or sc > best[0]: best = (sc, i, j)
    return best
def outer_face(img, c0, guess, out_sign, reach=0.35):
    """the outside face: the outermost line within reach of the guess (a line is a row dark over at least 30% of the run - the
    face is broken wherever a window is, so it is often weaker than the glass's own lines just inside it)"""
    prof = (img < 140).mean(1); n = len(prof); cand = []
    for i in range(1, n - 1):
        lat = c0 + i * PX
        if abs(lat - guess) > reach or prof[i] < 0.3 or prof[i] < prof[i - 1] or prof[i] < prof[i + 1]: continue
        cand.append(i)
    if not cand: return None
    return min(cand) if out_sign < 0 else max(cand)
def classify(img, i, j, step=5):
    band = img[i:j].astype(int); d = band < 140; g = (band >= 140) & (band < 228)
    # columns crossed by a long line (>= 0.3 m) in any row: the glass's drawn lines; a hatch's diagonals never make one
    lng = np.zeros(band.shape[1], bool)
    for r in d:
        x = 0; n = len(r)
        while x < n:
            if r[x]:
                e = x
                while e < n and r[e]: e += 1
                if e - x >= 30: lng[x:e] = True
                x = e
            else: x += 1
    # brick is drawn hatched: the only marks whose edges run across the wall's line at a slant (glass lines, mullion boxes and
    # frames are drawn square to it). Per column window: the share of edge pixels that are oblique
    bf = band.astype(np.float32); gx = cv2.Sobel(bf, cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(bf, cv2.CV_32F, 0, 1, ksize=3)
    mag = np.hypot(gx, gy); edge = mag > 120; ax_, ay_ = np.abs(gx), np.abs(gy)
    obl = edge & (np.minimum(ax_, ay_) > 0.35 * np.maximum(ax_, ay_))
    out = []
    for x in range(0, band.shape[1], step):
        sl = slice(max(0, x - 8), x + step + 8); e = edge[:, sl].sum(); o = obl[:, sl].sum(); n = edge[:, sl].size
        if lng[x:x + step].mean() >= 0.5: lab = 'g'
        elif e < 0.03 * n: lab = 'b'
        elif o >= 0.45 * e and e >= 0.08 * n: lab = 'h'
        else: lab = 'u'
        out.append(lab)
    return out
def segments(labs, a0, step=5, minlen=0.2):
    segs = []
    for k, l in enumerate(labs):
        a = a0 + k * step * PX
        if segs and segs[-1][0] == l: segs[-1][2] = a + step * PX
        else: segs.append([l, a, a + step * PX])
    # merge short ones into the neighbour
    changed = True
    while changed and len(segs) > 1:
        changed = False
        for k, s in enumerate(segs):
            if s[2] - s[1] < minlen:
                if k > 0: segs[k - 1][2] = s[2]
                else: segs[k + 1][1] = s[1]
                segs.pop(k); changed = True; break
        m = []
        for s in segs:
            if m and m[-1][0] == s[0]: m[-1][2] = s[2]
            else: m.append(s)
        segs = m
    return [[s[0], round(s[1], 2), round(s[2], 2)] for s in segs]
if __name__ == '__main__':
    import sys
    name, ang, axis, a0, a1, guess = sys.argv[1], float(sys.argv[2]), sys.argv[3], float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6])
    out_sign = int(sys.argv[7]); c0, c1 = guess - 0.5, guess + 0.5
    im = warp(name, ang, axis, a0, a1, c0, c1); o = outer_face(im, c0, guess, out_sign)
    print('outer face', round(c0 + o * PX, 3))
    i, j = (o + 3, o + 17) if out_sign < 0 else (o - 16, o - 2)
    print(segments(classify(im, i, j), a0))
