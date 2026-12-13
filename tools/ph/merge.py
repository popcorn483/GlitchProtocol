import json, sys, numpy as np
sys.path.insert(0,'/home/claude/glitchprotocol/tools/fixes')
from fixlib import School
S=School(); D=json.load(open('doors_snap.json'))
ZONE=[-17.3,-31.0,-4.9,-20.1]
def inzone(r): cx=(r[0]+r[2])/2; cz=(r[1]+r[3])/2; return ZONE[0]<cx<ZONE[2] and ZONE[1]<cz<ZONE[3]
def info(r): ax=(r[2]-r[0])>=(r[3]-r[1]); return ax,((r[0]+r[2])/2,(r[1]+r[3])/2)
plan={}
for yk,new in D.items():
    y=float(yk); L=S.lev('ph',y); old=[d for d in L['doors']]
    keep=[d for d in old if inzone(d)]; rest=[d for d in old if not inzone(d)]
    usedold=set(); out=list(keep); log=[]
    for nd in new:
        r=nd['r']
        if inzone(r): continue
        ax,c=info(r); best=None
        for i,od in enumerate(rest):
            oax,oc=info(od)
            if oax!=ax: continue
            dd=np.hypot(oc[0]-c[0],oc[1]-c[1])
            if dd<0.9 and (best is None or dd<best[0]): best=(dd,i)
        if best:
            od=rest[best[1]]; usedold.add(best[1])
            if nd['snapped']: rr=list(r)
            elif ax: rr=[r[0],od[1],r[2],od[3]]
            else: rr=[od[0],r[1],od[2],r[3]]
            out.append([round(v,3) for v in rr]); log.append(('merge',r,od))
        elif nd['snapped']: out.append(r); log.append(('new',r))
        else: log.append(('drop-new',r))
    for i,od in enumerate(rest):
        if i not in usedold: log.append(('drop-old',od))
    plan[yk]={'doors':out,'log':log}
    import collections; print(y, collections.Counter(l[0] for l in log), 'kept zone',len(keep),'total',len(out),'was',len(old))
json.dump(plan,open('doors_plan.json','w'))
