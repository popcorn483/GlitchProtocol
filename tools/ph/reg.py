import numpy as np, cv2, json, sys
sys.path.insert(0,'/home/claude/glitchprotocol/tools/fixes')
from fixlib import School
from mask import masks
S=School(); s=0.0254/150*100   # m per px at 150 dpi, 1:100
g,l,im=masks('/tmp/ph/hi_pd26_ground-1.png')
g[:, 4000:]=0; g[:1300,:]=0
ys,xs=np.nonzero(g); print('sheet bbox px', xs.min(), ys.min(), xs.max(), ys.max())
L=S.lev('ph',2.81); W=[w for w in L['walls'] if isinstance(w[0],(int,float))]
x0=min(w[0] for w in W); x1=max(w[2] for w in W); z0=min(w[1] for w in W); z1=max(w[3] for w in W); print('game bbox', x0,z0,x1,z1)
X0=x0-xs.min()*s; Z0=z0-ys.min()*s; print('init', X0, Z0, 'scale check', (xs.max()-xs.min())*s, x1-x0, (ys.max()-ys.min())*s, z1-z0)
# game walls raster in sheet px
def gr(X0,Z0):
    m=np.zeros(g.shape,np.uint8)
    for w in W:
        a=int((w[0]-X0)/s); b=int((w[1]-Z0)/s); c=int((w[2]-X0)/s); d=int((w[3]-Z0)/s); cv2.rectangle(m,(a,b),(c,d),1,-1)
    return m
best=None
gs=cv2.resize(g,(g.shape[1]//4,g.shape[0]//4),interpolation=cv2.INTER_AREA)>0
for dx in np.arange(-10.0,-5.0,0.1):
    for dz in np.arange(-1.5,1.51,0.1):
        m=gr(X0+dx,Z0+dz); ms=cv2.resize(m,(m.shape[1]//4,m.shape[0]//4),interpolation=cv2.INTER_AREA)>0
        sc=(ms&gs).sum()/max(1,(ms|gs).sum())
        if best is None or sc>best[0]: best=(sc,dx,dz)
print('best', best); X0+=best[1]; Z0+=best[2]
json.dump({'X0':X0,'Z0':Z0,'s':s},open('reg.json','w')); print(X0,Z0)
m=gr(X0,Z0); ov=np.dstack([g*255, m*255, np.zeros_like(g)]).astype(np.uint8)
ys2,xs2=np.nonzero(g|m); ov=ov[ys2.min()-20:ys2.max()+20, xs2.min()-20:xs2.max()+20]
cv2.imwrite('/tmp/ph/w/reg_ov.png', cv2.resize(ov,(ov.shape[1]//3,ov.shape[0]//3)))
