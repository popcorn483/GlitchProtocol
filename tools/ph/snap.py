import json, sys, numpy as np
sys.path.insert(0,'/home/claude/glitchprotocol/tools/fixes')
from fixlib import School
S=School(); D=json.load(open('doors.json')); res={}
for yk,doors in D.items():
    y=float(yk); L=S.lev('ph',y); W=[w for w in L['walls'] if isinstance(w[0],(int,float))]
    out=[]
    for d in doors:
        a=np.array(d['a']); b=np.array(d['b']); along_x=abs(b[0]-a[0])>=abs(b[1]-a[1])
        if along_x: s0,s1=sorted([a[0],b[0]]); c=(a[1]+b[1])/2
        else: s0,s1=sorted([a[1],b[1]]); c=(a[0]+b[0])/2
        best=None
        for w in W:
            wa=(w[2]-w[0])>=(w[3]-w[1]); 
            if along_x:
                if (w[2]-w[0])<(w[3]-w[1]) and (w[3]-w[1])>0.5 and False: pass
                lo,hi,cl,ch=w[0],w[2],w[1],w[3]
            else: lo,hi,cl,ch=w[1],w[3],w[0],w[2]
            th=ch-cl
            if th<0.03 or th>1.4: continue
            # a jamb: the wall ends at the opening's edge (within 0.35) or runs past it
            near_end=min(abs(hi-s0),abs(lo-s1))<0.45 or (lo<s0+0.1 and hi>s1-0.1)
            if not near_end: continue
            cc=(cl+ch)/2; dist=abs(cc-c)
            if dist>0.8: continue
            if best is None or dist<best[0]: best=(dist,cc,th)
        if best: c=best[1]; th=best[2]
        else: th=0.3
        hw=0.11
        r=[s0,c-hw,s1,c+hw] if along_x else [c-hw,s0,c+hw,s1]
        out.append({'r':[round(v,3) for v in r],'pair':d['pair'],'snapped':bool(best),'th':th})
    res[yk]=out; print(y,len(out),'snapped',sum(o['snapped'] for o in out))
json.dump(res,open('doors_snap.json','w'))
