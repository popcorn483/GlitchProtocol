import json, numpy as np, sys
from mask import masks
REG=json.load(open('reg.json')); X0,Z0,s=REG['X0'],REG['Z0'],REG['s']
SHEETS={'0.0':'pd25_basement','2.81':'pd26_ground','7.58':'pd27_first'}
P=json.load(open('doors_plan.json'))
for yk,pl in P.items():
    g,l,_=masks('/tmp/ph/hi_%s-1.png'%SHEETS[yk]); G=g|l
    keep=[]; 
    for e in pl['log']:
        if e[0]!='drop-old': continue
        r=e[1]; ax=(r[2]-r[0])>=(r[3]-r[1]); n=0; k=0
        for t in np.linspace(0.15,0.85,8):
            x=r[0]+(r[2]-r[0])*t if ax else (r[0]+r[2])/2; z=(r[1]+r[3])/2 if ax else r[1]+(r[3]-r[1])*t
            px=int((x-X0)/s); pz=int((z-Z0)/s); n+=1; k+=int(G[pz-2:pz+3,px-2:px+3].mean()>0.5)
        f=k/n
        if f<0.6: keep.append(r)
        print(yk,'old',[round(v,2) for v in r],'solid',round(f,2),'KEEP' if f<0.6 else 'drop')
    pl['doors']+= [[round(v,3) for v in r] for r in keep]; print(yk,'restored',len(keep),'total',len(pl['doors']))
json.dump(P,open('doors_plan.json','w'))
