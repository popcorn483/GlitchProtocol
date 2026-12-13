import json, sys, math, numpy as np, cv2
sys.path.insert(0, '/tmp/wa/v267')
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
R = 0.0254 / 1.5
SHEETS = {'L00': ('/home/claude/plans/L00i-1.png', (0, 0)), 'L01': ('/home/claude/plans/L01i-1.png', (576, 309)), 'B1': ('/home/claude/b1/b1i-1.png', (0, 0))}
IM = {}
def tile(lev, X, Z, half, D, Y, mark, sc=0.5):
    fn, off = SHEETS[lev]
    if fn not in IM: IM[fn] = Image.open(fn)
    im = IM[fn]; x0, z0, x1, z1 = X - half, Z - half, X + half, Z + half
    b = (int((x0 + 133.99) / R - off[0]), int((z0 + 167.96) / R - off[1]), int((x1 + 133.99) / R - off[0]), int((z1 + 167.96) / R - off[1]))
    c = np.array(im.crop(b).convert('RGB')); c = cv2.resize(c, (int(c.shape[1] * sc), int(c.shape[0] * sc)), interpolation=cv2.INTER_AREA)
    c = (c * 0.55 + 255 * 0.45).astype(np.uint8); lay = c.copy(); s = sc / R
    col = {1: (220, 30, 30), 2: (30, 90, 230), 6: (20, 170, 40), 8: (200, 0, 200), 7: (240, 200, 0)}
    for q in D['L']:
        k, cx, cz, hw, hd, a, y0, y1 = q[:8]
        if k not in col or not (y0 <= Y + 1.0 <= y1) or abs(cx - X) > half + 3 or abs(cz - Z) > half + 3: continue
        ca, sa = math.cos(a), math.sin(a); pts = []
        for u, v in ((-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)): pts.append(((cx + u * ca + v * sa - x0) * s, (cz - u * sa + v * ca - z0) * s))
        cv2.fillPoly(lay, [np.int32(np.round(pts))], col[k])
    for d in D['D']:
        if abs(d['y'] - Y) > 0.5 or abs(d['x'] - X) > half + 2 or abs(d['z'] - Z) > half + 2: continue
        a = d['a']; ca, sa = math.cos(a), math.sin(a); hw = d['len'] / 2; pts = []
        for u, v in ((-hw, -0.25), (hw, -0.25), (hw, 0.25), (-hw, 0.25)): pts.append(((d['x'] + u * ca + v * sa - x0) * s, (d['z'] - u * sa + v * ca - z0) * s))
        cv2.polylines(lay, [np.int32(np.round(pts))], True, (0, 160, 0), 2)
    out = cv2.addWeighted(lay, 0.7, c, 0.3, 0)
    cv2.circle(out, (int((mark[0] - x0) * s), int((mark[1] - z0) * s)), 6, (255, 0, 255), 2)
    cv2.putText(out, '%.1f,%.1f' % (mark[0], mark[1]), (3, 14), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 1)
    return out
if __name__ == '__main__':
    D = json.load(open(sys.argv[1])); A = json.load(open(sys.argv[2])); Y = float(sys.argv[3]); lev = sys.argv[4]; kind = sys.argv[5]; n0 = int(sys.argv[6]); n = int(sys.argv[7]); out = sys.argv[8]
    L = sorted(A[str(Y)][kind], key=lambda q: -q[2])[n0:n0 + n]
    T = [cv2.resize(tile(lev, q[0], q[1], 4.0, D, Y, q), (220, 220)) for q in L]
    while len(T) % 4: T.append(np.full((220, 220, 3), 255, np.uint8))
    rows = [np.hstack(T[i:i + 4]) for i in range(0, len(T), 4)]
    cv2.imwrite(out, cv2.cvtColor(np.vstack(rows), cv2.COLOR_RGB2BGR)); print(len(L))
