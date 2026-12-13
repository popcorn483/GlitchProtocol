import pdfplumber, json, math, numpy as np, sys
from mask import masks
REG=json.load(open('/tmp/ph/w/reg.json')); X0,Z0,s=REG['X0'],REG['Z0'],REG['s']; k=150/72   # pt -> px at 150 dpi
def w_of_pt(x,y): return (X0+x*k*s, Z0+y*k*s)
def arcs(pdfpath, maskpng):
    g,l,_=masks(maskpng); G=(g|l)
    p=pdfplumber.open(pdfpath).pages[0]; out=[]
    for c in p.curves:
        if c.get('fill'): continue
        w=c['x1']-c['x0']; h=c['bottom']-c['top']
        if not (12<max(w,h)<60 and min(w,h)/max(w,h)>0.4): continue
        P=[(q[0],q[1]) for q in c['pts']]; E1,E2=P[0],P[-1]
        if math.hypot(E1[0]-E2[0],E1[1]-E2[1])<10: continue
        mx=sum(q[0] for q in P)/len(P); my=sum(q[1] for q in P)/len(P)
        H1=(E1[0],E2[1]); H2=(E2[0],E1[1]); H=max((H1,H2),key=lambda q:math.hypot(q[0]-mx,q[1]-my))
        r=(math.hypot(H[0]-E1[0],H[1]-E1[1])+math.hypot(H[0]-E2[0],H[1]-E2[1]))/2
        def grey(x,y):
            px,py=int(round(x*k)),int(round(y*k))
            if py<0 or px<0 or py>=G.shape[0] or px>=G.shape[1]: return 0
            return G[max(0,py-2):py+3,max(0,px-2):px+3].max()
        best=None
        for E in (E1,E2):
            ux,uy=(E[0]-H[0])/r,(E[1]-H[1])/r
            sc=grey(E[0]+ux*4,E[1]+uy*4)+grey(H[0]-ux*4,H[1]-uy*4)
            if best is None or sc>best[0]: best=(sc,E)
        E=best[1]; out.append({'H':w_of_pt(*H),'E':w_of_pt(*E),'r':r*0.03528,'sc':int(best[0]),'col':str(c.get('stroking_color'))})
    return out
if __name__=='__main__':
    A=arcs(sys.argv[1],sys.argv[2]); print(len(A)); json.dump(A,open(sys.argv[3],'w'))
