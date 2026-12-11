# masks of the built model (the game's own colliders and door list, /tmp/wa/v249/model.json) in the sheet frame at 1/2 resolution
import json, math, numpy as np, cv2, sys
RES = 0.0254 / 1.5; D = 2; OFF = {'L00': ((0, 0), 0.0), 'L01': ((576, 309), 4.15), 'B1': ((0, 0), -4.15)}
M = json.load(open(sys.argv[2] if len(sys.argv) > 2 else '/tmp/wa/v249/model.json'))
name = sys.argv[1]; off, Y = OFF[name]; W, H = 14042 // D, 9934 // D
def p(x, z): return [((x + 133.99) / RES - off[0]) / D, ((z + 167.96) / RES - off[1]) / D]
wall = np.zeros((H, W), np.uint8); glass = np.zeros((H, W), np.uint8); door = np.zeros((H, W), np.uint8)
for k, cx, cz, hw, hd, a, y0, y1 in M['cols']:
    if not (y0 <= Y + 1.0 <= y1): continue
    ca, sa = math.cos(a), math.sin(a); ux, uz = ca, -sa; vx, vz = sa, ca
    P = np.array([p(cx + sx * hw * ux + sz * hd * vx, cz + sx * hw * uz + sz * hd * vz) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    cv2.fillPoly(wall if k == 1 else glass, [np.round(P * 4).astype(np.int32)], 1, shift=2)
for d in M['doors']:
    x, z, y, a, ln = d[:5]
    if abs(y - Y) > 0.5: continue
    dx, dz = math.cos(a) * ln / 2, -math.sin(a) * ln / 2; nx, nz = math.sin(a) * 0.12, math.cos(a) * 0.12
    P = np.array([p(x - dx - nx, z - dz - nz), p(x + dx - nx, z + dz - nz), p(x + dx + nx, z + dz + nz), p(x - dx + nx, z - dz + nz)])
    cv2.fillPoly(door, [np.round(P * 4).astype(np.int32)], 1, shift=2)
np.savez_compressed('%s_masks.npz' % name, wall=wall, glass=glass, door=door, hatch=np.zeros((1, 1), bool))
print(name, wall.sum(), glass.sum(), door.sum())
