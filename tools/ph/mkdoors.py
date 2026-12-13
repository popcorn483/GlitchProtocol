import json, math, numpy as np, cv2, sys
from doors import arcs
from mask import masks
REG=json.load(open('reg.json')); X0,Z0,s=REG['X0'],REG['Z0'],REG['s']
SHEETS={0.0:'pd25_basement',2.81:'pd26_ground',7.58:'pd27_first'}
def px(X,Z): return (int(round((X-X0)/s)), int(round((Z-Z0)/s)))
out={}
for y,f in SHEETS.items():
    A=arcs('/home/claude/vec/lbc/%s.pdf'%f,'/tmp/ph/hi_%s-1.png'%f)
    g,l,_=masks('/tmp/ph/hi_%s-1.png'%f); G=g|l
    # thin lines (black/blue) count as walls for the band search too
    D=[]
    for a in A:
        H=np.array(a['H']); E=np.array(a['E']); r=np.linalg.norm(E-H)
        if r<0.45 or r>1.6: continue
        u=(E-H)/r; n=np.array([-u[1],u[0]])
        # the wall band across the opening: at the jamb just beyond the hinge, how far the wall runs each way along n
        jam=H-u*0.12
        def band(p):
            lo=hi=0
            for t in np.arange(0,1.2,0.02):
                q=p+n*t; x,z=px(*q)
                if 0<=z<G.shape[0] and 0<=x<G.shape[1] and G[z,x]: hi=t
                else:
                    if t>0.06: break
            for t in np.arange(0,1.2,0.02):
                q=p-n*t; x,z=px(*q)
                if 0<=z<G.shape[0] and 0<=x<G.shape[1] and G[z,x]: lo=t
                else:
                    if t>0.06: break
            return lo,hi
        lo,hi=band(jam)
        if lo+hi<0.08:   # (no wall at the hinge end: try beyond the tip)
            lo,hi=band(E+u*0.12)
        c=(hi-lo)/2   # centre offset along n
        P0=H+n*c; P1=E+n*c
        D.append({'P0':P0.tolist(),'P1':P1.tolist(),'w':float(r),'th':float(lo+hi),'H':a['H'],'E':a['E']})
    # pairs: two leaves meeting in one opening
    used=set(); doors=[]
    for i,d in enumerate(D):
        if i in used: continue
        m=None
        for j,e in enumerate(D):
            if j<=i or j in used: continue
            if np.linalg.norm(np.array(d['P1'])-np.array(e['P1']))<0.25: m=j; break
        if m is not None:
            used.add(m); e=D[m]; doors.append({'a':d['P0'],'b':e['P0'],'pair':1,'th':max(d['th'],e['th'])})
        else: doors.append({'a':d['P0'],'b':d['P1'],'pair':0,'th':d['th']})
        used.add(i)
    out[str(y)]=doors; print(y,f,len(A),'arcs',len(D),'leaves',len(doors),'doors')
    im=cv2.imread('/tmp/ph/hi_%s-1.png'%f)
    for d in doors: cv2.line(im,px(*d['a']),px(*d['b']),(0,0,255) if d['pair'] else (0,170,0),10)
    c=im[1450:3450,0:4000]; cv2.imwrite('dov_%s.png'%f,cv2.resize(c,(c.shape[1]//3,c.shape[0]//3)))
json.dump(out,open('doors.json','w'))
