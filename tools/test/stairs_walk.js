(function(){ var S=BC.SCHOOL, P={}, out=[]; S.parts.forEach(function(q){P[q.id]=q.ang||0;});
 var LV=[-4.15,0,2.81,4.15,7.58]; function isLv(y){ return LV.some(function(v){return Math.abs(v-y)<0.06;}); }
 var ST=(S.stairs||[]).filter(function(s){return s.r||s.cut;});
 function rectW(st){ var r=st.r||st.cut, a=P[st.part]||0, ca=Math.cos(a), sa=Math.sin(a); return [[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]].map(function(p){return [p[0]*ca+p[1]*sa, -p[0]*sa+p[1]*ca];}); }
 function near(a,b){ var ra=a.r||a.cut, rb=b.r||b.cut; return a.part===b.part && ra[0]<rb[2]+0.5 && rb[0]<ra[2]+0.5 && ra[1]<rb[3]+0.5 && rb[1]<ra[3]+0.5; }
 // chains of flights and landings from one storey to the next
 var chains=[]; ST.forEach(function(s){ if(!isLv(s.y0)) return; var ch=[s], cur=s, guard=0;
   while(!isLv(cur.y1) && guard++<8){ var nx=ST.filter(function(o){return o!==cur && ch.indexOf(o)<0 && near(cur,o) && Math.abs(o.y0-cur.y1)<0.35 && o.y1>cur.y1+0.01;})[0] || ST.filter(function(o){return o!==cur && ch.indexOf(o)<0 && near(cur,o) && o.type==='flat' && Math.abs(o.y1-cur.y1)<0.05;})[0]; if(!nx) break; ch.push(nx); cur=nx; if(nx.type==='flat'){ var nx2=ST.filter(function(o){return ch.indexOf(o)<0 && near(nx,o) && Math.abs(o.y0-nx.y1)<0.05;})[0]; if(nx2){ch.push(nx2); cur=nx2;} } }
   if (isLv(cur.y1)) chains.push(ch); });
 chains.forEach(function(ch){ var pts=[]; ch.forEach(function(s){ pts=pts.concat(rectW(s)); });
   var x0=Math.min.apply(null,pts.map(function(p){return p[0];}))-1.3, x1=Math.max.apply(null,pts.map(function(p){return p[0];}))+1.3, z0=Math.min.apply(null,pts.map(function(p){return p[1];}))-1.3, z1=Math.max.apply(null,pts.map(function(p){return p[1];}))+1.3;
   var y0=ch[0].y0, y1=ch[ch.length-1].y1, G=0.15, nx=Math.ceil((x1-x0)/G), nz=Math.ceil((z1-z0)/G), SEEN={}, q=[], seeds=0;
   function ok(x,z,y){ return blk(x,z,y).length===0; }
   for(var i=0;i<nx;i++) for(var k=0;k<nz;k++){ var x=x0+i*G, z=z0+k*G, f=fu(x,z,y0+0.4); if(Math.abs(f-y0)<0.1 && ok(x,z,f)){ SEEN[(i*nz+k)+':'+Math.round(f/0.25)]=1; q.push([i*nz+k,f]); seeds++; } }
   var best=y0, reached=false, hi=null;
   var qi=0; while(qi<q.length){ var cc=q[qi++], c=cc[0], ci=Math.floor(c/nz), ck=c%nz, h=cc[1];
     if(h>best){best=h; hi=[+(x0+ci*G).toFixed(2),+(z0+ck*G).toFixed(2),+h.toFixed(2)];}
     if(Math.abs(h-y1)<0.1){ reached=true; break; }
     [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ var ni=ci+d[0], nk=ck+d[1]; if(ni<0||nk<0||ni>=nx||nk>=nz) return; var id=ni*nz+nk;
       var x=x0+ni*G, z=z0+nk*G, f=fu(x,z,h+0.45); if(!(f>h-3)) return; var key=id+':'+Math.round(f/0.25); if(SEEN[key]) return; SEEN[key]=1; if(!ok(x,z,f)) return; q.push([id,f]); }); }
   out.push({part:ch[0].part, from:y0, to:y1, n:ch.length, types:ch.map(function(s){return s.type;}).join(','), seeds:seeds, reached:reached, highest:hi}); });
 return JSON.stringify(out); })()
