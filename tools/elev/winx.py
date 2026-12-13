# windows off an elevation (220 dpi raster of the 1:200 sheet: 43.3 px to the metre): the glass found (its pale blue-grey, or the
# same under a tree's green wash), the lights of a window joined across their mullion, then above it a louvre band if there is one
# (dark blades) and below it a dark panel down to the cill
import sys, json, numpy as np, cv2
from PIL import Image; Image.MAX_IMAGE_PIXELS = None
src, out, vis_out = sys.argv[1], sys.argv[2], sys.argv[3]
rgb = np.array(Image.open(src).convert('RGB')); im = rgb.astype(np.int16); R, G, B = im[:, :, 0], im[:, :, 1], im[:, :, 2]
mx = im.max(2); mn = im.min(2)
glass = ((mx - mn < 16) & (mn > 150) & (mx < 197) & (B >= R + 1)) | ((mx - mn < 5) & (mn >= 186) & (mx <= 196)) | ((G > R + 3) & (G > B + 3) & (mn > 148) & (mx < 200) & (mx - mn < 22))
m = cv2.morphologyEx(glass.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 27), np.uint8))
n, lab, st, cen = cv2.connectedComponentsWithStats(m, connectivity=8)
def row(y, x0, x1): c = np.median(rgb[y, x0:x1], axis=0).astype(int); return c.max(), c.min(), c
W = []
for i in range(1, n):
    x, y, w, h, a = st[i]
    if w < 25 or h < 35 or a < 0.5 * w * h or w > 400: continue
    xc0, xc1 = x + max(2, w // 6), x + w - max(2, w // 6)
    # the louvre over it: dark rows (blades) in a band right above the glass
    lt = y; rows = []
    for yy in range(y - 1, max(0, y - 70), -1):
        M, mn_, c = row(yy, xc0, xc1); rows.append(1 if M < 128 else 0)
    # the blades: going up from the glass, stripes - in every 8 rows between 2 and 6 dark; solid dark (a soffit, the roof) or
    #  plain wall ends it
    top = 0
    for k in range(0, len(rows) - 8):
        d = sum(rows[k:k + 8])
        if d < 2 or d > 6:
            if k > 2: break
        else: top = k + 8
    if top >= 10 and sum(rows[:top]) >= 5: lt = y - top
    # the panel under it: dark grey rows to the cill
    pb = y + h - 1
    for yy in range(y + h, min(rgb.shape[0], y + h + 60)):
        M, mn_, c = row(yy, xc0, xc1)
        if M < 152 and M - mn_ < 22: pb = yy
        elif M < 112: pb = yy
        else:
            if yy - pb > 3: break
    W.append({'x0': int(x), 'x1': int(x + w), 'lt': int(lt), 'gt': int(y), 'gb': int(y + h - 1), 'pb': int(pb)})
W.sort(key=lambda q: (q['x0'], q['gt']))
json.dump(W, open(out, 'w')); print(len(W))
vis = rgb.copy()
for q in W:
    if q['lt'] < q['gt']: cv2.rectangle(vis, (q['x0'], q['lt']), (q['x1'], q['gt']), (255, 0, 0), 3)
    cv2.rectangle(vis, (q['x0'], q['gt']), (q['x1'], q['gb']), (0, 0, 255), 3)
    if q['pb'] > q['gb'] + 2: cv2.rectangle(vis, (q['x0'], q['gb']), (q['x1'], q['pb']), (0, 160, 0), 3)
Image.fromarray(vis).resize((vis.shape[1] // 3, vis.shape[0] // 3)).save(vis_out)
