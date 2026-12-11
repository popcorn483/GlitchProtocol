# v246: the roads keep one width along each stretch. The surfaces raster (data/fine.js, 0.5 m, from the landscape proposals) drew the
# roads' edges a little in and out as the drawing's hatching went - a single road narrowing and bulging along its length. Here each
# stretch of road between junctions (its centre line found by thinning the road) gets the median of its own widths along it, and is
# redrawn at that width: road added where the stretch was narrower, grass put back where it bulged. Junctions, car parks and plazas
# (anything wider than 9 m) are left as drawn. Run from the repo root: python3 tools/fixes/roads_v246.py [--png out.png]
import base64, json, re, sys
import numpy as np
from scipy import ndimage as ndi
from skimage.morphology import skeletonize

SRC = 'data/fine.js'
s = open(SRC).read()
i = s.index('BC.FINE = ') + len('BC.FINE = '); j = s.index('; })', i)
F = json.loads(s[i:j])
raw = base64.b64decode(F['rle']); W, H = F['w'], F['h']
a = np.zeros(W * H, np.uint8); p = 0
for k in range(0, len(raw), 2):
    v, n = raw[k], raw[k + 1]; a[p:p + n] = v; p += n
A = a.reshape(H, W); A0 = A.copy()
ROAD, SOFT = 3, (0, 1, 2)
M = A == ROAD
sk = skeletonize(M)
dist = ndi.distance_transform_edt(M)
# neighbours on the skeleton: junctions have three or more
K = np.array([[1, 1, 1], [1, 0, 1], [1, 1, 1]])
nb = ndi.convolve(sk.astype(np.uint8), K, mode='constant') * sk
junc = sk & (nb >= 3)
# the area round each junction (as wide as the road there, and a little more) is left alone
jr = np.zeros_like(M)
for (y, x) in zip(*np.nonzero(junc)):
    r = int(dist[y, x] * 1.8) + 4
    jr[max(0, y - r):y + r + 1, max(0, x - r):x + r + 1] = True
br = sk & ~jr
lab, nlab = ndi.label(br, structure=np.ones((3, 3)))
print('skeleton px', int(sk.sum()), 'junctions', int(junc.sum()), 'stretches', nlab)
# each road pixel belongs to the stretch of the nearest skeleton pixel
_, (iy, ix) = ndi.distance_transform_edt(~sk, return_indices=True)
own = lab[iy, ix]
own[~M & (ndi.distance_transform_edt(~M) > 12)] = 0
changed_add = changed_del = 0; kept = 0
want = np.zeros((H, W), np.float32); wid = {}
for L in range(1, nlab + 1):
    ys, xs = np.nonzero(lab == L)
    if len(ys) < 20: continue                      # (a stub under 10 m: as drawn)
    hw = np.median(dist[ys, xs])
    if hw < 2.5 or hw > 9: continue                # (paths and car parks, plazas: as drawn)
    wid[L] = hw; kept += 1
# redraw each stretch at its own width: a pixel is road if it is within the stretch's half-width of the stretch's centre line
cl = np.zeros((H, W), bool)
soft = np.where(np.isin(A0, SOFT), A0, 255)
nearsoft = ndi.distance_transform_edt(soft == 255, return_indices=True)[1]
for L, hw in wid.items():
    zone = own == L
    if not zone.any(): continue
    cl[:] = lab == L
    dcl = ndi.distance_transform_edt(~cl)
    # (only a wobble is evened: where the road is steadily wider or narrower than the rest of the stretch - a lay-by, a bus bay, a
    #  passing place - it is what the drawing meant, and stays)
    loc = dist[iy, ix]; wob = np.abs(loc - hw) <= 0.3 * hw + 1.0
    inside = (dcl <= hw) & zone & ~jr & wob
    add = inside & ~M & np.isin(A, SOFT)
    rem = M & zone & ~jr & wob & (dcl > hw + 0.5)
    A[add] = ROAD; changed_add += int(add.sum())
    # (what goes back where it bulged: the soft ground beside it)
    if rem.any():
        A[rem] = A0[nearsoft[0][rem], nearsoft[1][rem]]
        changed_del += int(rem.sum())
print('stretches evened', kept, 'road px added', changed_add, 'removed', changed_del)
# write back
flat = A.reshape(-1); out = bytearray(); k = 0; N = len(flat)
while k < N:
    v = flat[k]; n = 1
    while k + n < N and flat[k + n] == v and n < 255: n += 1
    out += bytes([v, n]); k += n
F['rle'] = base64.b64encode(bytes(out)).decode()
open(SRC, 'w').write(s[:i] + json.dumps(F, separators=(', ', ': ')) + s[j:])
if '--png' in sys.argv:
    import cv2
    img = np.zeros((H, W, 3), np.uint8); img[:] = (60, 120, 60)
    img[A0 == ROAD] = (90, 90, 90)
    img[(A == ROAD) & (A0 != ROAD)] = (0, 0, 255)
    img[(A != ROAD) & (A0 == ROAD)] = (255, 0, 255)
    cv2.imwrite(sys.argv[sys.argv.index('--png') + 1], img)
