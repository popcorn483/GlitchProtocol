import numpy as np, cv2, json, sys
sys.path.insert(0,'/home/claude/glitchprotocol/tools/fixes')
from fixlib import School
from mask import masks
REG=json.load(open('reg.json')); X0,Z0,s=REG['X0'],REG['Z0'],REG['s']
S=School()
for y,f in ((0.0,'pd25_basement'),(2.81,'pd26_ground'),(7.58,'pd27_first')):
    g,l,im=masks('/tmp/ph/hi_%s-1.png'%f); g[:, 4000:]=0; g[:1300,:]=0
    L=S.lev('ph',y); m=np.zeros(g.shape,np.uint8)
    for w in L['walls']:
        if not isinstance(w[0],(int,float)): continue
        cv2.rectangle(m,(int((w[0]-X0)/s),int((w[1]-Z0)/s)),(int((w[2]-X0)/s),int((w[3]-Z0)/s)),1,-1)
    best=None
    for dx in range(-30,31,5):
        for dy in range(-30,31,5):
            M=np.roll(np.roll(m,dy,0),dx,1); sc=(M&g).sum()/max(1,(M|g).sum())
            if best is None or sc>best[0]: best=(sc,dx,dy)
    print(y,f,'iou at reg',round((m&g).sum()/max(1,(m|g).sum()),3),'best shift px',best)
    ov=np.dstack([g*255,m*255,np.zeros_like(g)]).astype(np.uint8)[1450:3450,0:4000]
    cv2.imwrite('ov_%s.png'%f,cv2.resize(ov,(ov.shape[1]//3,ov.shape[0]//3)))
