import json, sys, numpy as np
sys.path.insert(0,'/home/claude/glitchprotocol/tools/fixes')
from fixlib import School
S=School(); F=json.load(open('doors_final.json')); OUT={}
for yk,doors in F.items():
    L=S.lev('ph',float(yk)); W=[w for w in L['walls']+L['glass'] if isinstance(w[0],(int,float))]
    def solid(x,z): return any(w[0]-0.02<=x<=w[2]+0.02 and w[1]-0.02<=z<=w[3]+0.02 for w in W)
    out=[]; moved=0; bad=0
    for r in doors:
        ax=(r[2]-r[0])>=(r[3]-r[1]); a0,a1=(r[0],r[2]) if ax else (r[1],r[3]); c=(r[1]+r[3])/2 if ax else (r[0]+r[2])/2
        def ok(cc):
            P=lambda t:(t,cc) if ax else (cc,t)
            e0=any(solid(*P(a0-d)) for d in (0.05,0.12,0.2)); e1=any(solid(*P(a1+d)) for d in (0.05,0.12,0.2))
            return e0 and e1
        if ok(c): out.append(r); continue
        found=None
        for dd in sorted(np.arange(-0.7,0.71,0.05),key=abs):
            if ok(c+dd): found=c+dd; break
        if found is None: out.append(r+['nj']); bad+=1; continue
        moved+=1; hw=(r[3]-r[1])/2 if ax else (r[2]-r[0])/2
        out.append([r[0],found-hw,r[2],found+hw] if ax else [found-hw,r[1],found+hw,r[3]])
    good=[q for q in out if q[-1]!='nj']; res=list(good); dropped=0
    for q in out:
        if q[-1]!='nj': continue
        cx=(q[0]+q[2])/2; cz=(q[1]+q[3])/2
        if any(abs(cx-(g[0]+g[2])/2)<1.3 and abs(cz-(g[1]+g[3])/2)<1.3 for g in good): dropped+=1; print(yk,'drop stray',[round(v,2) for v in q[:4]]); continue
        res.append(q[:4])
    OUT[yk]=[[round(v,3) for v in q[:4]] for q in res]; print(yk,'moved',moved,'unplaced',bad,'dropped',dropped,'final',len(res))
json.dump(OUT,open('doors_final2.json','w'))
