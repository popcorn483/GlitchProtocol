import json, numpy as np, sys
from mask import masks
REG=json.load(open('reg.json')); X0,Z0,s=REG['X0'],REG['Z0'],REG['s']
SHEETS={'0.0':'pd25_basement','2.81':'pd26_ground','7.58':'pd27_first'}
ZONE=[-17.3,-31.0,-4.9,-20.1]
P=json.load(open('doors_plan.json')); FIN={}; ARC=json.load(open('doors_snap.json'))
for yk,pl in P.items():
    g,l,im=masks('/tmp/ph/hi_%s-1.png'%SHEETS[yk]); dark=(im.max(2)<110).astype(np.uint8); blue=((im[:,:,2]>200)&(im[:,:,0]<90)&(im[:,:,1]<90)).astype(np.uint8)
    G=(g|l|dark|blue)
    def wall(x,z):
        px=int((x-X0)/s); pz=int((z-Z0)/s); return G[pz-3:pz+4,px-3:px+4].max()>0
    out=[]; seen=[]
    for r in pl['doors']:
        cx=(r[0]+r[2])/2; cz=(r[1]+r[3])/2
        if ZONE[0]<cx<ZONE[2] and ZONE[1]<cz<ZONE[3]: out.append(r); continue
        ax=(r[2]-r[0])>=(r[3]-r[1]); a0,a1=(r[0],r[2]) if ax else (r[1],r[3])
        def pt(t): return (t,cz) if ax else (cx,t)
        j0=any(wall(*pt(a0-d)) for d in (0.05,0.12,0.2,0.3)); j1=any(wall(*pt(a1+d)) for d in (0.05,0.12,0.2,0.3))
        # the opening itself must be clear on the sheet (a door drawn in solid wall is no door)
        clear=sum(not g[int((pt(t)[1]-Z0)/s), int((pt(t)[0]-X0)/s)] for t in np.linspace(a0+0.15*(a1-a0),a1-0.15*(a1-a0),5))>=3
        dup=any(abs(cx-q[0])<0.6 and abs(cz-q[1])<0.6 for q in seen)
        arc=any(abs(cx-(q['r'][0]+q['r'][2])/2)<0.6 and abs(cz-(q['r'][1]+q['r'][3])/2)<0.6 for q in ARC[yk])
        ok=(j0 and j1 or (arc and (j0 or j1))) and clear and not dup
        if ok: out.append(r); seen.append((cx,cz))
        else: print(yk,'reject',[round(v,2) for v in r],'jambs',j0,j1,'clear',clear,'dup',dup)
    FIN[yk]=out; print(yk,'final',len(out))
json.dump(FIN,open('doors_final.json','w'))
