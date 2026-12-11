# tile.py L00 x0 z0 x1 z1 out.png : the plan (grey) with the model's walls (red edge), glass (blue edge), doorways (green) over it, 1 m grid
import numpy as np, cv2, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
RES = 0.0254 / 1.5 * 2; OFF = {'L00': (0, 0), 'L01': (576, 309), 'B1': (0, 0)}; IMG = {'L00': '/home/claude/plans/L00i-1.png', 'L01': '/home/claude/plans/L01i-1.png', 'B1': '/home/claude/b1/b1i-1.png'}
def tile(name, x0, z0, x1, z1, out, M=None, PL=None):
    off = OFF[name]
    def p(x, z): return int(round(((x + 133.99) / (RES / 2) - off[0]) / 2)), int(round(((z + 167.96) / (RES / 2) - off[1]) / 2))
    (a, b), (c, d) = p(x0, z0), p(x1, z1)
    pl = PL[b:d, a:c].astype(np.float32)
    g = (pl * 0.55 + 115).clip(0, 255)
    rgb = np.stack([g, g, g], -1)
    for key, col in (('door', (40, 200, 60)), ('glass', (30, 90, 255)), ('wall', (230, 20, 20))):
        m = (M[key][b:d, a:c] > 0).astype(np.uint8)
        if key == 'door':
            rgb[m > 0] = rgb[m > 0] * 0.4 + np.array(col) * 0.6
        else:
            e = m - cv2.erode(m, np.ones((3, 3), np.uint8)); rgb[e > 0] = col
            rgb[m > 0] = rgb[m > 0] * 0.8 + np.array(col) * 0.2
    im = Image.fromarray(rgb.astype(np.uint8))
    from PIL import ImageDraw
    dr = ImageDraw.Draw(im)
    for gx in range(int(np.ceil(x0)), int(x1) + 1):
        X = p(gx, z0)[0] - a; dr.line([(X, 0), (X, 6)], fill=(0, 0, 0)); 
        if gx % 2 == 0: dr.text((X + 1, 7), str(gx), fill=(0, 0, 120))
    for gz in range(int(np.ceil(z0)), int(z1) + 1):
        Z = p(x0, gz)[1] - b; dr.line([(0, Z), (6, Z)], fill=(0, 0, 0))
        if gz % 2 == 0: dr.text((8, Z - 5), str(gz), fill=(0, 0, 120))
    im.save(out)
if __name__ == '__main__':
    name = sys.argv[1]; M = np.load('%s_masks.npz' % name)
    pl = Image.open(IMG[name]).convert('L'); W0, H0 = pl.size; PL = np.array(pl.resize((W0 // 2, H0 // 2), Image.BILINEAR))
    x0, z0, x1, z1 = map(float, sys.argv[2:6]); tile(name, x0, z0, x1, z1, sys.argv[6], M, PL)
