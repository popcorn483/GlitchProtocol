# skin.py L00|L01 [model.json] : the edge of each storey's floor with no wall, glass or (shut) door along it - a hole in the outside wall
import json, math, numpy as np, cv2, sys
from scipy import ndimage as ndi
exec(open('leak2.py').read().split("free = solid == 0")[0].replace("name = sys.argv[1]; MJ", "name = sys.argv[1]; MJ"))
edge = foot.astype(bool) & ~(cv2.erode(foot, np.ones((3, 3), np.uint8)) > 0)
near = cv2.dilate(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))) > 0   # (0.42 m round)
gap = edge & ~near
L2, n2 = ndi.label(cv2.dilate(gap.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0)
out = []
for i, sl in enumerate(ndi.find_objects(L2)):
    m = (L2[sl] == i + 1) & gap[sl]; c = int(m.sum())
    if c < 8: continue
    ys, xs = np.where(m); x = X0 + (xs.mean() + sl[1].start) * R2; z = Z0 + (ys.mean() + sl[0].start) * R2
    out.append(dict(x=round(float(x), 2), z=round(float(z), 2), n=c, len=round(c * R2, 2)))
out.sort(key=lambda r: -r['n']); json.dump(out, open('%s_skin.json' % name, 'w'), indent=0)
print(name, 'gaps', len(out), 'total length m', round(sum(o['len'] for o in out), 1))
for o in out[:30]: print(o)
