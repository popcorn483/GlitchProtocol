"""Safety signs drawn for the game (v334): flat plates whose faces are pictures made here, packed with the models' textures.

  firesign  the fire-extinguisher sign as UK schools have it (ISO 7010 F001 style): a white extinguisher and flames on safety red, and
            "Fire extinguisher" beneath
  firetype  the extinguisher's identification sign: WATER on a red band, what it is for, and what it must never be used on
Each is make(name) -> (PIL image RGBA, width m, height m)."""
from PIL import Image, ImageDraw, ImageFont
import math

RED = (200, 16, 46, 255); WHITE = (255, 255, 255, 255); BLACK = (20, 20, 20, 255)
FONT = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'


def font(px):
    try: return ImageFont.truetype(FONT, px)
    except Exception: return ImageFont.load_default()


def centred(d, cx, y, text, f, fill):
    w = d.textlength(text, font=f); d.text((cx - w / 2, y), text, font=f, fill=fill)


def extinguisher(d, ox, oy, s, col):
    """An upright extinguisher pictogram: bottle, valve and lever, the hose curving down and round to its nozzle."""
    def P(x, y): return (ox + x * s, oy + y * s)
    d.rounded_rectangle([P(0.36, 0.34), P(0.6, 0.92)], radius=0.07 * s, fill=col)              # (the bottle)
    d.rectangle([P(0.43, 0.25), P(0.53, 0.35)], fill=col)                                        # (the valve)
    d.polygon([P(0.42, 0.22), P(0.66, 0.15), P(0.68, 0.19), P(0.45, 0.27)], fill=col)            # (the lever)
    d.polygon([P(0.4, 0.27), P(0.29, 0.25), P(0.29, 0.3), P(0.4, 0.31)], fill=col)              # (the hose's neck)
    pts = [P(0.29 - 0.12 * math.sin(t), 0.27 + 0.33 * (1 - math.cos(t)) / 2 + 0.25 * t / math.pi) for t in [i * math.pi / 14 for i in range(15)]]
    for a, b in zip(pts, pts[1:]): d.line([a, b], fill=col, width=int(0.045 * s))               # (the hose)
    d.polygon([P(0.29, 0.74), P(0.34, 0.86), P(0.27, 0.88), P(0.24, 0.76)], fill=col)           # (its nozzle)


def flames(d, ox, oy, s, col):
    def P(x, y): return (ox + x * s, oy + y * s)
    for fx, fh, fw in ((0.8, 0.36, 0.085), (0.91, 0.24, 0.06), (0.7, 0.22, 0.055)):
        base = 0.56; tip = base - fh
        d.polygon([P(fx - fw, base), P(fx - fw * 0.9, base - fh * 0.45), P(fx - fw * 0.3, base - fh * 0.7), P(fx - fw * 0.1, tip), P(fx + fw * 0.25, base - fh * 0.62),
                   P(fx + fw * 0.6, base - fh * 0.8), P(fx + fw, base - fh * 0.35), P(fx + fw * 0.8, base)], fill=col)


def make(name):
    if name == 'firesign':
        W, H = 400, 600; im = Image.new('RGBA', (W, H), RED); d = ImageDraw.Draw(im)
        d.rectangle([10, 10, W - 11, H - 11], outline=WHITE, width=6)
        extinguisher(d, 40, 40, 320, WHITE); flames(d, 40, 40, 320, WHITE)
        d.line([(30, 400), (W - 30, 400)], fill=WHITE, width=5)
        centred(d, W / 2, 430, 'Fire', font(64), WHITE); centred(d, W / 2, 500, 'extinguisher', font(56), WHITE)
        return im, 0.2, 0.3
    if name == 'firetype':
        W, H = 400, 300; im = Image.new('RGBA', (W, H), WHITE); d = ImageDraw.Draw(im)
        d.rectangle([0, 0, W - 1, 92], fill=RED); centred(d, W / 2, 14, 'WATER', font(68), WHITE)
        centred(d, W / 2, 110, 'For wood, paper,', font(34), BLACK); centred(d, W / 2, 150, 'textile and solid fires', font(34), BLACK)
        d.rectangle([14, 204, W - 15, 286], outline=RED, width=5); centred(d, W / 2, 214, 'DO NOT USE on', font(32), RED); centred(d, W / 2, 248, 'electrical or fat fires', font(30), RED)
        d.rectangle([3, 3, W - 4, H - 4], outline=(120, 120, 120, 255), width=3)
        return im, 0.2, 0.15
    raise SystemExit('no sign ' + name)


def plate(name):
    """The sign as a model for tools/models/build.py: a plate, its picture on the face towards +x, white edges and back."""
    import numpy as np, gltfload as G
    img, w, h = make(name); t = 0.03   # (deep enough to stand proud of the plaster wherever its face is: the back goes into the wall)
    P, N, UV, IM = [], [], [], []
    def quad(c, n, uv, im):
        for k in (0, 1, 2, 0, 2, 3): P.append(c[k]); N.append(n); UV.append(uv[k]); IM.append(im)
    x0, x1, z0, z1 = -t / 2, t / 2, -w / 2, w / 2
    quad([(x1, 0, z1), (x1, 0, z0), (x1, h, z0), (x1, h, z1)], (1, 0, 0), [(0, 1), (1, 1), (1, 0), (0, 0)], 0)   # (the face: left edge at +z, as seen from +x)
    quad([(x0, 0, z0), (x0, 0, z1), (x0, h, z1), (x0, h, z0)], (-1, 0, 0), [(0, 0)] * 4, -1)
    quad([(x0, h, z0), (x0, h, z1), (x1, h, z1), (x1, h, z0)], (0, 1, 0), [(0, 0)] * 4, -1)
    quad([(x0, 0, z1), (x0, 0, z0), (x1, 0, z0), (x1, 0, z1)], (0, -1, 0), [(0, 0)] * 4, -1)
    quad([(x0, 0, z1), (x1, 0, z1), (x1, h, z1), (x0, h, z1)], (0, 0, 1), [(0, 0)] * 4, -1)
    quad([(x1, 0, z0), (x0, 0, z0), (x0, h, z0), (x1, h, z0)], (0, 0, -1), [(0, 0)] * 4, -1)
    M = G.Model(); n = len(P)
    M.pos = np.array(P, float); M.nrm = np.array(N, float); M.uv = np.array(UV, float); M.img = np.array(IM); M.col = np.tile([0.92, 0.92, 0.9, 1.0], (n, 1))
    M.cut = np.full(n, -1.0); M.idx = np.arange(n).reshape(-1, 3); M.part = np.zeros(n, int); M.parts = ['plate']; M.images = [img]; M.info = ['sign %s %.2f x %.2f m' % (name, w, h)]
    return M
