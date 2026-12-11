# (v258) the plan sheet each storey of the new build and Portora House was drawn from, and world -> sheet px
# the plan sheet each storey was built from, and world -> sheet px for it
import json, math, numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
RES = 0.0254 / 1.5
REG = json.load(open('/home/claude/plans/ph_reg.json'))
IMG = {'L00': '/home/claude/plans/L00i-1.png', 'L01': '/home/claude/plans/L01i-1.png', 'B1': '/home/claude/vecr/b1v300.png'}
SX, SY, K = -3.854, 105.546, 0.0508 * 100 / 72
def mapping(pid, y):
    y = round(y, 2)
    if pid in ('nb0', 'nb1'):
        if y == -4.15: return 'B1', lambda X, Z: (((X + 133.99) / K - SX) / 0.24, ((Z + 167.96) / K - SY) / 0.24)
        n = {0.0: 'L00', 4.15: 'L01'}[y]; off = {'L00': (0, 0), 'L01': (576, 309)}[n]
        return n, lambda X, Z: ((X + 133.99) / RES - off[0], (Z + 167.96) / RES - off[1])
    if pid == 'ph':
        if y == 0.0: return 'L00', lambda X, Z: ((X + 133.99) / RES, (Z + 167.96) / RES)
        r = REG['PH00' if y == 2.81 else 'PH01']
        return 'L01', lambda X, Z: (r['x0px'] * 1.5 + (X - r['xw']) / RES, r['z0px'] * 1.5 + (Z - r['zw']) / RES)
    return None, None
def school():
    src = open('/home/claude/glitchprotocol/data/school.js').read(); return json.loads(src[src.index('BC.SCHOOL = ') + 12:src.rindex('; })')])
