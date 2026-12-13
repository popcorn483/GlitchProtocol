import json, math, sys, numpy as np, cv2
D = json.load(open(sys.argv[1])); Y = float(sys.argv[2]); P = json.loads(sys.argv[3]); out = sys.argv[4]
H = 4.0; ST = 0.04; N = int(2 * H / ST)
tiles = []
for (X, Z) in P:
    X0, Z0 = X - H, Z - H
    def fill(img, c, val=1, grow=0.0):
        k, cx, cz, hw, hd, a = c[:6]; ca, sa = math.cos(a), math.sin(a); hw += grow; hd += grow; Q = []
        for u, v in ((-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)): Q.append(((cx + u * ca + v * sa - X0) / ST, (cz - u * sa + v * ca - Z0) / ST))
        cv2.fillPoly(img, [np.int32(np.round(Q))], val)
    im = np.full((N, N, 3), 255, np.uint8); cvm = np.zeros((N, N), np.uint8); fl = np.zeros((N, N), np.uint8)
    for c in D['L']:
        if abs(c[1] - X) > H + 6 or abs(c[2] - Z) > H + 6: continue
        if c[0] in (3, 4) and Y + 2.2 < c[6] < Y + 12: fill(cvm, c)
        if c[0] in (3, 5) and abs(c[7] - Y) < 0.4: fill(fl, c)
    im[cvm == 0] = (255, 220, 220); im[(cvm == 1) & (fl == 1)] = (215, 225, 245); im[(cvm == 0) & (fl == 1)] = (255, 170, 120)
    for c in D['L']:
        if abs(c[1] - X) > H + 6 or abs(c[2] - Z) > H + 6: continue
        if c[0] in (1, 2, 8) and c[6] <= Y + 1.0 <= c[7]:
            m = np.zeros((N, N), np.uint8); fill(m, c); im[m == 1] = {1: (200, 30, 30), 2: (30, 80, 220), 8: (190, 0, 190)}[c[0]]
    for d in D['D']:
        if abs(d['y'] - Y) < 0.5 and abs(d['x'] - X) < H + 3 and abs(d['z'] - Z) < H + 3:
            m = np.zeros((N, N), np.uint8); fill(m, [0, d['x'], d['z'], d['len'] / 2, 0.08, d['a']]); im[m == 1] = (0, 170, 0)
    cv2.circle(im, (N // 2, N // 2), 5, (255, 0, 255), 2); cv2.putText(im, '%.1f,%.1f' % (X, Z), (3, 14), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 1)
    tiles.append(cv2.resize(im, (260, 260), interpolation=cv2.INTER_AREA))
while len(tiles) % 3: tiles.append(np.full((260, 260, 3), 255, np.uint8))
cv2.imwrite(out, cv2.cvtColor(np.vstack([np.hstack(tiles[i:i + 3]) for i in range(0, len(tiles), 3)]), cv2.COLOR_RGB2BGR))
