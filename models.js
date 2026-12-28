/* Procedural plant, fungus and bird models. Units are metres, y is up.
   Each vertex: position, normal, colour, part, then picture u, v, layer and shade. Layer 0 is plain, 1-16 is a
   cut-out picture from textures.js, 33-48 the same picture used only for its veins. Parts let the season switch pieces on and off. */
/* Part numbers on each model: 0 wood, 1 leaf, 2 flower, 3 fruit, 4 evergreen, 5 left wing, 6 right wing */
var V={
 add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
 mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s], mad:(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],
 dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}
};
var hex=h=>typeof h==='string'?[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]:h;
var shade=(c,s)=>{c=hex(c);return[Math.min(255,c[0]*s),Math.min(255,c[1]*s),Math.min(255,c[2]*s)]};
var mixc=(a,b,t)=>{a=hex(a);b=hex(b);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
function rng(seed){let s=seed>>>0||1;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
var TAU=Math.PI*2;

class Mesh{
 constructor(seed,detail){this.p=[];this.r=rng(seed);this.d=detail}
 R(a,b){return a+(b-a)*this.r()}
 v(p,n,c,part,u=0,v=0,l=0,ao=1){this.p.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],part,u,v,l,ao)}
 /* A picture card. a = middle of its foot, along = direction, across = unit vector; bends down by sag; n may be a normal or a function of the point */
 card(a,along,across,L,W,col,part,layer,n,sag=0,seg=1,a0=1,a1=1,flip=0){col=hex(col);let P=null;const N=typeof n==='function'?n:()=>n;
  for(let i=0;i<=seg;i++){const t=i/seg,q=V.add(V.mad(a,along,L*t),[0,-sag*L*t*t,0]),l=V.mad(q,across,-W/2),r=V.mad(q,across,W/2),s=a0+(a1-a0)*t,C=[l,r,t,s];
   if(P){const u0=flip?1:0,u1=1-u0,A=[P[0],u0,P[2],P[3]],B=[P[1],u1,P[2],P[3]],D=[l,u0,t,s],E=[r,u1,t,s];for(const z of[A,B,E,A,E,D])this.v(z[0],N(z[0]),col,part,z[1],z[2],layer,z[3])}P=C}}
 tri(a,b,c,col,part,n){col=hex(col);n=n||V.norm(V.cross(V.sub(b,a),V.sub(c,a)));this.v(a,n,col,part);this.v(b,n,col,part);this.v(c,n,col,part)}
 quad(a,b,c,d,col,part,n){col=hex(col);this.tri(a,b,c,col,part,n);this.tri(a,c,d,col,part,n)}
 frame(d){d=V.norm(d);const u=Math.abs(d[1])>.95?[1,0,0]:[0,1,0];const s=V.norm(V.cross(d,u));return[d,s,V.cross(s,d)]}
 tube(a,b,r0,r1,col,part=0,seg=this.d>1?8:4){
  const[,s,u]=this.frame(V.sub(b,a));col=hex(col);
  for(let i=0;i<seg;i++){const t0=i/seg*TAU,t1=(i+1)/seg*TAU;
   const n0=V.add(V.mul(s,Math.cos(t0)),V.mul(u,Math.sin(t0))),n1=V.add(V.mul(s,Math.cos(t1)),V.mul(u,Math.sin(t1)));
   const A=V.mad(a,n0,r0),B=V.mad(a,n1,r0),C=V.mad(b,n1,r1),D=V.mad(b,n0,r1);
   this.v(A,n0,col,part);this.v(B,n1,col,part);this.v(C,n1,col,part);
   if(r1>0){this.v(A,n0,col,part);this.v(C,n1,col,part);this.v(D,n0,col,part)}}}
 ball(c,rx,ry,rz,col,part=0,seg=this.d>1?10:5,fn){
  const m=Math.max(3,Math.round(seg*.7)),P=(i,j)=>{const a=j/m*Math.PI,b=i/seg*TAU;return[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)]};
  const base=hex(col||'#fff');
  const put=q=>{const cc=fn?hex(fn(q)):base;this.v([c[0]+q[0]*rx,c[1]+q[1]*ry,c[2]+q[2]*rz],V.norm([q[0]/rx,q[1]/ry,q[2]/rz]),cc,part)};
  for(let j=0;j<m;j++)for(let i=0;i<seg;i++){const a=P(i,j),b=P(i+1,j),d=P(i+1,j+1),e=P(i,j+1);
   if(j>0){put(a);put(b);put(d)} if(j<m-1){put(a);put(d);put(e)}}}
 /* Close up, turned shapes are smoothed: the outline is a spline and the light runs across it without facets */
 lathe(o,prof,seg,colf,part=3,wob=0){if(this.d>1&&part===3)return this.turned(o,prof,seg,colf,wob);return this.latheFlat(o,prof,seg,colf,part,wob)}
 turned(o,prof,seg,colf,wob){
  const K=prof.length-1,SUB=K>1?5:2,g=(i,q)=>prof[Math.max(0,Math.min(K,i))][q],F=typeof colf==='function',f1=this.r()*6,f2=this.r()*6,P=[],sg=Math.max(seg,F?seg:32);
  for(let k=0;k<K;k++)for(let s=0;s<SUB+(k===K-1?1:0);s++){const t=s/SUB,h=q=>{const a=g(k-1,q),b=g(k,q),c=g(k+1,q),d=g(k+2,q),lo=Math.min(b,c),hi=Math.max(b,c),v=.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),m=(hi-lo)*.12;return Math.max(lo-m,Math.min(hi+m,v))};P.push([Math.max(0,h(0)),h(1),k,(k+t)/K])}
  const W=a=>1+wob*.5*(Math.sin(a*3+f1)*.6+Math.sin(a*5+f2)*.4),n=P.length-1;
  const nr=j=>{const a=P[Math.max(0,j-1)],b=P[Math.min(n,j+1)];return[-(b[1]-a[1]),b[0]-a[0]]},N=P.map((_,j)=>nr(j));if(P[0][0]<1e-6)N[0]=[0,1];if(P[n][0]<1e-6)N[n]=[0,-1];
  const pt=(j,i)=>{const a=i/sg*TAU,r=P[j][0]*W(a);return[o[0]+Math.cos(a)*r,o[1]+P[j][1],o[2]+Math.sin(a)*r]},nn=(j,i)=>{const a=i/sg*TAU;return V.norm([Math.cos(a)*N[j][0],N[j][1],Math.sin(a)*N[j][0]])};
  const col=F?(j,i)=>{const p=P[Math.min(n,j)],k=Math.min(K-1,p[2]);return hex(colf(Math.min(1,p[3]*K/Math.max(1,K-1)*(K-1)/K),i/sg,k,i))}:()=>hex(colf);
  for(let j=0;j<n;j++)for(let i=0;i<sg;i++){const c=col(j,i),e=F?col(j+1,i):c;for(const[a,b,z]of[[j,i,c],[j,i+1,c],[j+1,i+1,e],[j,i,c],[j+1,i+1,e],[j+1,i,e]])this.v(pt(a,b),nn(a,b),z,3)}}
 latheFlat(o,prof,seg,colf,part=3,wob=0){ /* prof: [[r,y],...] top to bottom */
  const W=[];for(let i=0;i<seg;i++)W.push(1+wob*(this.r()-.5));
  const pt=(k,i)=>{i%=seg;const a=i/seg*TAU,r=prof[k][0]*W[i];return[o[0]+Math.cos(a)*r,o[1]+prof[k][1],o[2]+Math.sin(a)*r]};
  for(let k=0;k<prof.length-1;k++){const dr=prof[k+1][0]-prof[k][0],dy=prof[k+1][1]-prof[k][1];
   for(let i=0;i<seg;i++){const c=hex(typeof colf==='function'?colf(k/(prof.length-1),i/seg,k,i):colf);
    const nn=j=>{const a=(j%seg)/seg*TAU;return V.norm([Math.cos(a)*-dy,dr,Math.sin(a)*-dy])};
    const A=pt(k,i),B=pt(k,i+1),C=pt(k+1,i+1),D=pt(k+1,i),n0=nn(i),n1=nn(i+1);
    this.v(A,n0,c,part);this.v(B,n1,c,part);this.v(C,n1,c,part);this.v(A,n0,c,part);this.v(C,n1,c,part);this.v(D,n0,c,part)}}}
}
var PROFILE={
 lance:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,.75)),.9), oval:t=>Math.sqrt(Math.max(0,Math.sin(Math.PI*t))),
 heart:t=>t<.04?.55:Math.pow(1-t,.62)*1.12, round:t=>Math.sqrt(Math.max(0,1-(2*t-1)**2)),
 spoon:t=>Math.pow(t,1.3)*Math.sqrt(Math.max(0,1-Math.pow(t,7)))*1.05, linear:t=>t<.1?.7+t*3:Math.pow(1-t,.35),
 arrow:t=>t<.05?1:Math.pow(1-t,.8), petal:t=>.35+.65*Math.sin(Math.PI*Math.min(1,t*.72+.02))*(t>.93?.75:1),
 wedge:t=>.18+t*.82, needle:t=>t>.92?.4:1
};
/* One leaf. spec: {s shape, l length, w width, c colour, teeth, droop, fold, k compound type, n leaflets} */
function leaf(m,o,dir,spec,scale=1,part){
 const c0=shade(spec.c,m.R(.86,1.12)),L=spec.l*scale,W=(spec.w||spec.l*.4)*scale;part=part??(spec.ever?4:1);
 dir=V.norm(dir);let side=V.cross(dir,[0,1,0]);side=Math.hypot(...side)<.05?[1,0,0]:V.norm(side);const up=V.norm(V.cross(side,dir));
 const k=spec.k;
 if(k){
  const sub={...spec,k:null},n=spec.n||5;
  if(k==='pal'||k==='lobe'){ /* fingers or lobes from one point */
   const st=k==='pal'?0:L*.0,span=(spec.span||(k==='lobe'?2.5:3.6));
   for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*span,ll=L*(1-.35*Math.abs(a)/(span/2));
    const d=V.norm(V.add(V.mul(dir,Math.cos(a)),V.mul(side,Math.sin(a))));
    blade(m,V.mad(o,dir,st),d,up,ll,W,c0,sub,part)}
   return}
  if(k==='pin'||k==='fern'||k==='tern'){
   const pairs=k==='tern'?1:(m.d>1||k==='pin'?n:Math.ceil(n*.6)),e=V.mad(V.mad(o,dir,L),[0,-1,0],L*(spec.droop||0)*.6);
   m.tube(o,V.mad(o,dir,L*.8),L*.012+.0006,L*.006,shade(spec.c,.85),part,3);
   const ll=spec.ll?spec.ll*scale:L*(k==='tern'?.55:.36);
   for(let i=0;i<pairs;i++){const t=k==='tern'?.5:.18+.72*i/pairs,q=V.mad(V.mad(o,dir,L*t),[0,-1,0],L*(spec.droop||0)*.6*t*t);
    const f=k==='fern'?Math.sin(Math.PI*(.2+.75*i/pairs))+.1:1;
    for(const s of[-1,1]){const d=V.norm(V.add(V.mul(dir,k==='tern'?.35:.45),V.mul(side,s)));
     if(k==='fern'&&m.d>1){const l2=ll*f;for(let j=0;j<5;j++){const q2=V.mad(q,d,l2*j/5);for(const s2 of[-1,1])blade(m,q2,V.norm(V.add(d,V.mul(V.cross(d,up),s2*.9))),up,l2*.3*(1-j*.14),W*.26,c0,sub,part,2)}blade(m,q,d,up,l2,W*.24,c0,sub,part,2)}
     else blade(m,q,d,up,ll*f,W*(k==='fern'?1.3:1),c0,sub,part)}}
   blade(m,k==='tern'?V.mad(o,dir,L*.55):V.mad(o,dir,L*.78),dir,up,ll*(k==='fern'?.5:1),W,c0,sub,part);return}
 }
 blade(m,o,dir,up,L,W,c0,spec,part)}
var LEAFPIC={round:10,heart:10,oval:10,spoon:10,lance:11,arrow:11,linear:13,needle:13,petal:14,wedge:12};
function blade(m,o,dir,up,L,W,c,spec,part,segs){
 const pic=part===2?14:part===3?0:(spec.teeth&&(spec.s==='oval'||spec.s==='heart')&&W>L*.6?12:LEAFPIC[spec.s||'lance']||11);
 if(m.lite&&pic){const z=V.norm(V.cross(dir,up)),k=spec.s==='petal'||part===2?1.1:1.12;m.card(o,dir,z,L*1.02,W*k*(spec.s==='lance'||!spec.s?1.15:1),shade(c,1.04),part,pic,up,spec.droop||0,spec.droop&&L>.05?2:1,.72,1,m.r()<.5);return}
 if(m.lite){const z=V.norm(V.cross(dir,up)),f=PROFILE[spec.s||'lance'],w=W*.5*Math.max(f(.5),f(.2)),q=V.mad(o,dir,L*(spec.s==='wedge'?.8:.42)),e=V.mad(V.mad(o,dir,L),[0,-1,0],(spec.droop||0)*L);
  m.tri(o,V.mad(q,z,-w),e,c,part,up);m.tri(o,e,V.mad(q,z,w),shade(c,.88),part,up);return}
 const teeth=spec.teeth&&m.d>1,seg=segs||(m.d>1?(teeth?12:7):(L>.12?3:2)),f=PROFILE[spec.s||'lance'];
 const side=V.norm(V.cross(dir,up)),dr=spec.droop||0,fold=spec.fold??.25,c2=shade(c,.88),under=spec.under;
 const G=spec.grad,cf=(cc,tt)=>{if(!G)return cc;let x=shade(cc,G[0]+(G[1]-G[0])*tt);if(spec.gc)x=mixc(spec.gc,x,Math.min(1,tt/(spec.gl||.45)));return x};
 let P=null;
 for(let i=0;i<=seg;i++){const t=i/seg;let w=f(Math.min(1,t))*W/2;if(teeth&&i>0&&i<seg)w*=i%2?1.08:.86;
  if(spec.wave)w*=1+.18*Math.sin(t*22);
  let q=V.mad(V.mad(o,dir,L*t),[0,-1,0],dr*L*t*t);if(spec.arch||spec.rec)q=V.mad(q,up,L*((spec.arch||0)*Math.sin(Math.PI*t)-(spec.rec||0)*t*t*t));const l=V.mad(V.mad(q,side,-w),up,w*fold),r=V.mad(V.mad(q,side,w),up,w*fold);
  if(P){const nl=V.norm(V.add(up,V.mul(side,fold*.9))),nr=V.norm(V.add(up,V.mul(side,-fold*.9))),t0=(i-1)/seg,Ly=pic?pic+32:0,k=x=>.5+(x-.5)*.88,hw=(a,b)=>Math.min(.5,Math.hypot(...V.sub(a,b))/Math.max(W,1e-6)),q4=(A,B,C,D,cc,n,s)=>{const h0=.5+s*hw(A,B),h1=.5+s*hw(C,D);const e=[[A,s<0?h0:.5,t0],[B,s<0?.5:h0,t0],[C,s<0?.5:h1,t],[D,s<0?h1:.5,t]];for(const z of[0,1,2,0,2,3])m.v(e[z][0],n,cf(cc,z<2?t0:t),part,k(e[z][1]),k(e[z][2]),Ly,1)};
   q4(P[0],P[1],q,l,c,nl,-1);q4(P[1],P[2],r,q,c2,nr,1)}
  P=[l,q,r]}
 if(spec.tip3){for(const s of[-1,0,1]){const q=V.mad(V.mad(o,dir,L),side,s*W*.33);m.tri(V.mad(q,side,-W*.16),V.mad(q,side,W*.16),V.mad(q,dir,L*.16),c,part,up)}}
}
/* One flower. f: {c petal colour, n petals, l length, w width, s shape, cup 0 flat..1 closed, cc centre colour, cr centre radius} */
function flower(m,o,dir,f,scale=1,part=2){
 const[d,s,u]=m.frame(dir),n=f.n||5,L=f.l*scale,W=(f.w||f.l*.6)*scale,cup=f.cup??.25,a0=m.r()*TAU;
 if((m.d<2&&L<.011&&!f.keep)||(L<.0046&&!f.keep)||m.lite){if(f.cc&&f.cr>.005)m.ball(V.mad(o,d,f.cr*(f.ch||.3)*scale),f.cr*scale,f.cr*(f.cy||.7)*scale,f.cr*scale,f.cc,part,4); /* tiny flowers: a few triangles */
  const c=hex(f.c),q=m.lite?(L<.008?2:Math.min(n,5)):Math.min(n,m.d>1?5:4);for(let i=0;i<q;i++){const a=a0+i/q*TAU,b=a+TAU/q*.8;const e=x=>V.mad(V.mad(V.mad(o,s,Math.cos(x)*L*1.15),u,Math.sin(x)*L*1.15),d,L*.4);m.tri(o,e(a),e(b),shade(c,m.R(.9,1.1)),part,V.norm(V.add(d,[0,.6,0])))}return}
 for(let i=0;i<n;i++){const a=a0+i/n*TAU+m.R(-.05,.05),out=V.add(V.mul(s,Math.cos(a)),V.mul(u,Math.sin(a)));
  const pd=V.norm(V.add(V.mul(out,Math.cos(cup*1.5)),V.mul(d,Math.sin(cup*1.5)))),pu=V.norm(V.sub(d,V.mul(pd,V.dot(d,pd)-.001)));
  const sp={s:f.s||'petal',fold:f.fold??.15,droop:0,arch:(f.arch??.10)*m.R(.6,1.4),rec:(f.rec??.12)*m.R(.5,1.5),grad:f.grad||[.78,1.07],gc:f.gc,gl:f.gl};
  blade(m,V.mad(o,out,(f.cr||0)*scale*.7),pd,pu,L*m.R(.93,1.06),W,shade(f.c2&&i%2?f.c2:f.c,m.R(.94,1.06)),sp,part,m.d>1?6:3);
  if(f.base)blade(m,V.mad(V.mad(o,out,(f.cr||0)*scale*.7),pu,.0015*scale),pd,pu,L*.38,W*.62,hex(f.base),sp,part,2);}
 if(f.cc)m.ball(V.mad(o,d,(f.ch||.3)*(f.cr||L*.25)*scale),(f.cr||f.l*.22)*scale,(f.cr||f.l*.22)*scale*(f.cy||.7),(f.cr||f.l*.22)*scale,f.cc,part,m.d>1?9:5);
 if(m.d>1){
  if(f.cc&&(f.cr||0)>=.007){const R=f.cr*scale,c0=V.mad(o,d,(f.ch||.3)*R),q=Math.min(60,Math.round(R*3200));for(let i=0;i<q;i++){const y=(i+.5)/q,a=i*2.4,k=Math.sqrt(1-y*y*.7),p=V.mad(V.mad(V.mad(c0,s,Math.cos(a)*k*R*.95),u,Math.sin(a)*k*R*.95),d,y*R*(f.cy||.7)*.95);m.ball(p,R*.13,R*.13,R*.13,shade(f.cc,m.R(.72,1.2)),part,4)}}
  if(!f.nocal&&L>.006){const head=n>=11,ns=head?Math.min(16,n):Math.min(5,n),sl=head?(f.cr||L*.3)*scale*1.5:L*.36,sc=f.calc||'#6f8f4a',o2=head?V.mad(o,d,-(f.cr||L*.3)*scale*.35):o;for(let i=0;i<ns;i++){const a=a0+(i+.5)/ns*TAU,out=V.add(V.mul(s,Math.cos(a)),V.mul(u,Math.sin(a))),pd=V.norm(V.add(V.mul(out,head?.75:.85),V.mul(d,head?.55:-.3-cup*.5))),pu=V.norm(V.sub(V.mul(d,-1),V.mul(pd,V.dot(V.mul(d,-1),pd)-.001)));blade(m,o2,pd,pu,sl,sl*(head?.38:.42),shade(sc,m.R(.85,1.1)),{s:'lance',fold:.25},part,2)}}}
 if(f.st){for(let i=0;i<f.st;i++){const a=m.r()*TAU,e=V.mad(V.mad(V.mad(o,d,L*(f.stl||.7)),s,Math.cos(a)*L*.25),u,Math.sin(a)*L*.25);m.tube(o,e,L*.015,L*.012,f.stc||'#e8d27a',part,3);if(m.d>1)m.ball(e,L*.05,L*.05,L*.05,shade(f.stc||'#d9b23a',.85),part,4)}}
}
/* A fruit. f: {t type, r radius, c colour, cal calyx colour} */
function fruit(m,o,dir,f,scale=1){
 const r=f.r*scale,c=shade(f.c,m.R(.88,1.1)),d=V.norm(dir);
 if(f.t==='pod'){leaf(m,o,V.add(dir,[m.R(-.4,.4),m.R(0,.5),m.R(-.4,.4)]),{s:'lance',l:r*6,w:r*1.6,c:f.c},1,3);return}
 if(f.t==='fluff'){m.ball(V.mad(o,d,r*.2),r*.16,r*.16,r*.16,'#7b6a4a',3,4);const n=m.d>1?70:18;for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.4,q=Math.sqrt(1-y*y),e=[o[0]+Math.cos(a)*q*r,o[1]+y*r+r*.2,o[2]+Math.sin(a)*q*r];m.tri(V.mad(o,d,r*.2),V.add(e,[r*.09,0,0]),V.add(e,[-r*.09,r*.05,r*.05]),shade(f.c,m.R(.9,1.05)),3,[0,1,0])}return}
 if(f.t==='plume'){for(let i=0;i<(m.d>1?16:7);i++)leaf(m,o,V.add(dir,[m.R(-.6,.6),m.R(.1,.8),m.R(-.6,.6)]),{s:'linear',l:r*6,w:r*.35,c:f.c,droop:.2},1,3);return}
 if(f.t==='seg'&&!m.lite){for(let i=0;i<(m.d>1?22:7);i++){const y=1-1.8*(i+.5)/(m.d>1?22:7),a=i*2.4,q=Math.sqrt(1-y*y);m.ball([o[0]+Math.cos(a)*q*r*.75,o[1]+y*r*.7*(f.flat||1),o[2]+Math.sin(a)*q*r*.75],r*.36,r*.36,r*.36,c,3,m.d>1?6:4)}return}
 if(f.t==='key'){for(const s of[-1,1])leaf(m,o,[s*.8,-.6,m.R(-.2,.2)],{s:'spoon',l:r*4,w:r*1.5,c:f.c},1,3);return}
 if(m.lite){const a=V.add(o,[0,r,0]),b=V.add(o,[0,-r,0]),k=[[r,0,0],[-r*.5,0,r*.87],[-r*.5,0,-r*.87]].map(x=>V.add(o,x));for(let i=0;i<3;i++){const p=k[i],q=k[(i+1)%3],nn=V.norm(V.sub(V.add(p,q),V.mul(o,2)));m.tri(a,p,q,c,3,V.norm(V.add(nn,[0,.8,0])));m.tri(b,p,q,shade(c,.8),3,V.norm(V.add(nn,[0,-.6,0])))}return}
 m.ball(o,r,r*(f.tall||1),r,c,3,m.d>1?10:5,f.bloom&&m.d>1?q=>mixc(c,f.bloom,Math.max(0,q[1])*.45):null);
 if(f.cal){const e=V.mad(o,f.up?[0,1,0]:[0,-1,0],r*(f.tall||1)*.92);for(let i=0;i<5;i++){const a=i/5*TAU;m.tri(e,V.add(e,[Math.cos(a)*r*.6,(f.up?1:-1)*r*(f.call||.4),Math.sin(a)*r*.6]),V.add(e,[Math.cos(a+.7)*r*.4,0,Math.sin(a+.7)*r*.4]),hex(f.cal),3)}}
}
/* Place items in a flower-head layout. I: {in layout, q count, L length, r radius, sub, st stalk colour} */
function inflo(m,o,dir,I,item,part){
 const[d,s,u]=m.frame(dir),q=m.d>1?I.q:Math.ceil((I.q||1)*(I.q>14?.55:.8)),st=I.st||'#6f8a4a',L=I.L||.05,R=I.r||.02,th=I.th||.0012;
 const off=(a,r,h)=>V.mad(V.mad(V.mad(o,s,Math.cos(a)*r),u,Math.sin(a)*r),d,h);
 switch(I.in){
 case'spike':m.tube(o,V.mad(o,d,L),th*1.6,th,st,part,4);for(let i=0;i<q;i++){const t=i/q,a=i*2.4,r=R*(I.taper?1-t*.75:1),p=off(a,r*.55,L*t);item(p,V.norm(V.add(V.sub(off(a,1,0),off(0,0,0)),V.mul(d,I.lift??.35))),(I.taper?1-t*.55:1))}break;
 case'raceme':{let e=V.add(V.mad(o,d,L*.25),[0,-L*.75,0]);if(I.up)e=V.mad(o,d,L);m.tube(o,e,th,th*.7,st,part,3);for(let i=0;i<q;i++){const t=.15+.85*i/q,a=i*2.4,b=V.add(o,V.mul(V.sub(e,o),t)),p=V.add(b,[Math.cos(a)*R,I.up?R*.2:-R*.3,Math.sin(a)*R]);m.tube(b,p,th*.5,th*.5,st,part,3);item(p,[Math.cos(a),I.up?.3:-.5,Math.sin(a)],1)}break}
 case'umbel':for(let i=0;i<q;i++){const f=Math.sqrt((i+.4)/q),a=i*2.4,p=off(a,R*f,L*(1-.35*f*f));m.tube(o,p,th*.8,th*.5,st,part,3);
   if(I.sub){const sr=I.sr||R*.2,n=m.d>1?I.sub:Math.ceil(I.sub*.5);for(let j=0;j<n;j++){const g=Math.sqrt((j+.3)/n),b=j*2.4;item(V.mad(V.mad(V.mad(p,s,Math.cos(b)*sr*g),u,Math.sin(b)*sr*g),d,sr*.4*(1-g*g*(I.balls?1.8:.4))),d,1)}}else item(p,V.norm(V.add(V.sub(p,o),V.mul(d,.02))),1)}break;
 case'ball':for(let i=0;i<q;i++){const y=1-(I.half?1.1:1.75)*(i+.5)/q,a=i*2.4,k=Math.sqrt(Math.max(0,1-y*y)),p=off(a,k*R,(y+1)*R*(I.tall||1));if(I.stalk)m.tube(V.mad(o,d,R*.4),p,th*.6,th*.5,st,part,3);item(p,V.norm(V.sub(p,V.mad(o,d,R))),1)}break;
 case'whorls':for(let k=0;k<(I.lv||4);k++)for(let i=0;i<q;i++){const a=i/q*TAU+k;item(off(a,R,-L*k),V.norm(V.sub(off(a,1,.2),off(0,0,0))),1-k*.02)}break;
 case'plume':m.tube(o,V.mad(o,d,L),th*2,th,st,part,4);for(let i=0;i<q;i++){const t=.08+.9*i/q,a=i*2.4,b=V.mad(o,d,L*t),r=R*(1-t*.75),e=off(a,r,L*t+r*.5);m.tube(b,e,th*.7,th*.5,st,part,3);const n=m.d>1?6:3;for(let j=1;j<=n;j++)item(V.add(V.add(b,V.mul(V.sub(e,b),j/n)),[m.R(-1,1)*r*.12,m.R(0,1)*r*.12,m.R(-1,1)*r*.12]),d,1)}break;
 default:item(o,dir,1)}
}
/* Curved stem; returns points along it */
function stem(m,o,h,lean,r,col,part=1,bow=.3,n=4){
 const a=m.r()*TAU,pts=[o];for(let i=1;i<=n;i++){const t=i/n,k=lean*h*(t*(1-bow)+t*t*bow);pts.push([o[0]+Math.cos(a)*k,o[1]+h*t,o[2]+Math.sin(a)*k])}
 for(let i=0;i<n;i++)m.tube(pts[i],pts[i+1],r*(1-i/n*.45),r*(1-(i+1)/n*.45),col,part,m.d>1?7:3);return pts}
var along=(p,t)=>{const n=p.length-1,x=Math.min(n-1e-6,t*n),i=Math.floor(x),f=x-i;return V.add(p[i],V.mul(V.sub(p[i+1],p[i]),f))};
var dirAt=(p,t)=>{const n=p.length-1,i=Math.min(n-1,Math.floor(t*n));return V.norm(V.sub(p[i+1],p[i]))};

function herb(m,S){
 m.lite=m.d===0;
 const N=m.d>1?(S.n1||S.n||1):(S.n||1),sc=S.sc||'#6f8a48',sp=S.sp??.03,r=S.sr||.003,sPart=S.ever?4:1;
 if(S.bas){const B=S.bas,q=m.d>1?B.q:Math.ceil(B.q*.8);for(let i=0;i<q;i++){const a=i*2.4+m.r()*.5,up=B.up??.6,rr=B.rr??sp;
   /* each leaf grows from the foot of a stem, so nothing floats */const w=i%N,wk=sp*Math.sqrt(w/N),o=[Math.cos(w*2.4)*wk+Math.cos(a)*rr*.12*m.r(),0,Math.sin(w*2.4)*wk+Math.sin(a)*rr*.12*m.r()],d=[Math.cos(a),up*m.R(.7,1.3),Math.sin(a)];
   let e=o;if(B.st){e=V.mad(o,V.norm(d),B.st*m.R(.7,1.1));m.tube(o,e,r*.7,r*.6,sc,sPart,3)}leaf(m,e,B.st?[d[0],d[1]*.35,d[2]]:d,B.leaf,m.R(.75,1.1))}}
 if(S.run)for(let i=0;i<4;i++){const a=i*1.7+1,e=[Math.cos(a)*S.run,.008,Math.sin(a)*S.run];m.tube([0,.012,0],e,.0013,.001,'#94584a',1,3)}
 for(let i=0;i<N;i++){const a=i*2.4,k=sp*Math.sqrt(i/N),o=[Math.cos(a)*k,0,Math.sin(a)*k],h=S.h*(N>1?m.R(.75,1.05):1),pts=stem(m,o,h,(S.lean??.1)*m.R(.4,1.2),r,sc,S.wood?0:sPart,S.bow??.3);
  for(const C of S.cau?(Array.isArray(S.cau)?S.cau:[S.cau]):[]){const lv=C.q;for(let j=0;j<lv;j++){const t=(C.a??.1)+((C.b??.85)-(C.a??.1))*j/Math.max(1,lv-1),p=along(pts,t),w=C.arr==='opp'?2:C.arr>0?C.arr:1,b0=C.arr==='opp'?j*Math.PI/2:j*2.4;
    for(let g=0;g<w;g++){const b=b0+g/w*TAU,y=C.up??.4;leaf(m,p,[Math.cos(b),y,Math.sin(b)],C.leaf,(C.grow?1-t*C.grow:1)*m.R(.85,1.1))}}}
  const top=pts[pts.length-1],td=dirAt(pts,1);
  const heads=S.br?[[top,td]]:[[top,td]];
  if(S.br)for(let j=0;j<S.br;j++){const t=.55+.4*j/S.br,p=along(pts,t),b=j*2.4+1,e=V.add(p,[Math.cos(b)*h*.16,h*.2,Math.sin(b)*h*.16]);m.tube(p,e,r*.6,r*.45,sc,sPart,3);heads.push([e,V.norm(V.add(V.sub(e,p),[0,h*.1,0]))])}
  for(const[p,d]of heads){let q=p,e=d;
   if(S.nod){const b=m.r()*TAU,x=[Math.cos(b),0,Math.sin(b)],L=S.nod;const c1=V.add(p,V.add(V.mul(x,L*.5),[0,L*.35,0]));q=V.add(p,V.add(V.mul(x,L),[0,-L*.1,0]));m.tube(p,c1,r*.6,r*.5,sc,sPart,4);m.tube(c1,q,r*.5,r*.45,sc,sPart,4);e=V.norm([x[0]*.4,-1,x[2]*.4])}
   if(S.brc)for(let g=0;g<S.brc.q;g++){const b=g/S.brc.q*TAU;leaf(m,q,V.add(V.mul(e,S.brc.up??.2),[Math.cos(b),0,Math.sin(b)]),S.brc.leaf)}
   if(S.fl)inflo(m,q,S.face?V.norm([m.R(-1,1),.6,m.R(-1,1)]):e,S.fl,(o,dd,s)=>flower(m,o,dd,S.fl.f,s),2);
   if(S.fr)inflo(m,q,S.nod&&S.fr.lift?[0,1,0]:e,S.fr,(o,dd,s)=>fruit(m,o,dd,S.fr.f,s),3);
   if(S.top)S.top(m,q,e);}
 }}
function shrub(m,S){
 const lf=S.leaf,pic=S.pic||(lf.k==='lobe'||lf.k==='pal'?7:lf.s==='wedge'||(lf.ever&&lf.l<.03&&lf.s!=='oval')?8:lf.s==='lance'||lf.s==='linear'||lf.s==='needle'?5:lf.s==='round'||lf.s==='heart'?4:6);
 const puff=(n,sz,k0)=>{const H=S.h,W=(S.w||H*.8)/2,c=hex(lf.c),k=lf.ever?4:1;for(let i=0;i<n;i++){const a=i*2.4,y=Math.pow((i+.5)/n,.8)*.92+.02,pr=W*Math.sqrt(Math.max(.05,1-Math.pow(Math.abs(y-.42)/.62,2.2))),r=pr*Math.sqrt(m.R(.12,1)),p=[Math.cos(a)*r,H*y,Math.sin(a)*r],out=V.norm([p[0]/W,(y-.25)*1.2,p[2]/W]),d=V.norm(V.add(out,[m.R(-.5,.5),m.R(.1,.9),m.R(-.5,.5)])),s=V.norm(V.cross(d,[m.R(-1,1),m.R(-.3,1),m.R(-1,1)])),L=sz*m.R(.8,1.2),q=V.mad(p,d,-L*.55);if(q[1]<-.02*H)q[1]=0;const ao=k0+(1-k0)*Math.min(1,y*.75+.45*r/W);m.card(q,d,s,L,L,shade(c,m.R(.84,1.14)),k,pic,z=>V.norm([z[0]/W,.5+z[1]/H*.6,z[2]/W]),0,1,ao*.75,ao,i&1)}};
 if(m.d===0){const H=S.h,W=(S.w||H*.8)/2;puff(20,Math.min(H,W*1.6)*.62,.35);
  if(S.fl&&lf.l<.2)for(let i=0;i<22;i++){const a=i*2.4,r=W*m.R(.3,.95),z=H*.042;m.card([Math.cos(a)*r,H*m.R(.5,1),Math.sin(a)*r],[0,1,0],[Math.cos(a*3),0,Math.sin(a*3)],z,z*1.2,S.fl.f.c,2,14,[0,1,0])}
  for(let i=0;i<4;i++){const a=i*1.6;m.tube([0,0,0],[Math.cos(a)*W*.6,H*.7,Math.sin(a)*W*.6],H*.012,H*.005,S.sc||'#6b5747',0,3)}return}
 m.lite=true;const world=m.d<2;
 const H=S.h,W=S.w||H*.8,ns=S.ns||9,tw=S.tw||5,lp=Math.round((S.lp||6)*(world?1:1.35)),col=S.sc||'#6b5747',LS=(S.ls||1.35)*(world?(S.h>.4?1.75:1.35):1.1);
 for(let i=0;i<ns;i++){const a=i*2.4,k=W*.5*Math.sqrt((i+.5)/ns),b=[Math.cos(a)*k*.22,0,Math.sin(a)*k*.22],h=H*m.R(.72,1)*(1-.25*(i/ns)),e=[Math.cos(a)*k,h,Math.sin(a)*k],mid=[(b[0]+e[0])*.42,h*.55,(b[2]+e[2])*.42],r=S.r||H*.007;
  m.tube(b,mid,r,r*.7,col,0,m.d>1?6:3);m.tube(mid,e,r*.7,r*.3,col,0,m.d>1?5:3);
  for(let j=0;j<tw;j++){const t=.25+.75*(j+.5)/tw,p=t<.5?V.add(b,V.mul(V.sub(mid,b),t*2)):V.add(mid,V.mul(V.sub(e,mid),t*2-1)),c=a+m.R(-1.6,1.6)+j*2.4,L=H*(S.tl||.24)*m.R(.7,1.2),q=V.add(p,[Math.cos(c)*L*.8,L*m.R(.25,.9),Math.sin(c)*L*.8]);
   twig(m,p,q,S,LS,lp,r*.35);
  }}
 /* leafy sprays so the crown reads as full, as in life */
 if(S.fill!==0)puff(world?46:60,Math.min(H,W)*(world?.36:.30),.3);
}
function twig(m,p,q,S,LS,lp,r){
 const col=S.tc||S.sc||'#6b5747',d=V.norm(V.sub(q,p));m.tube(p,q,r,r*.6,col,0,m.d>1?6:3);
 for(let g=0;g<lp;g++){const t=(g+.7)/lp,o=V.add(p,V.mul(V.sub(q,p),t)),opp=S.arr==='opp',b=opp?(g%2)*1.57:g*2.4;
  for(const s of opp?[0,Math.PI]:[0]){const x=V.norm(V.add(V.mul(d,.6),[Math.cos(b+s),.35,Math.sin(b+s)]));const ps=(S.leaf.ps||.12)*S.leaf.l*LS;const oo=V.mad(o,x,ps);if(m.d>1)m.tube(o,oo,r*.35,r*.3,S.psc||shade(S.leaf.c,.8),S.leaf.ever?4:1,4);leaf(m,oo,x,S.leaf,LS*m.R(.8,1.1))}
  if(S.thorn&&(m.d>1||g%3===0)){const x=V.norm([Math.cos(b+1.5),.25,Math.sin(b+1.5)]);m.tube(o,V.mad(o,x,S.thorn*(m.d>1?1:1.3)),r*.4,0,S.thc||'#7a4a34',0,4)}
  if(S.brist&&m.d>1)for(let z=0;z<9;z++){const a=m.r()*TAU,oo=V.add(o,V.mul(V.sub(q,p),m.r()*.12));m.tube(oo,V.mad(oo,[Math.cos(a),0,Math.sin(a)],S.brist),r*.15,0,'#c9a65a',0,3)}
  if(S.ax&&g%(S.ax)===0){if(S.fl)inflo(m,o,S.fl.hang?[0,-1,0]:[Math.cos(b),.7,Math.sin(b)],S.fl,(z,dd,s)=>flower(m,z,dd,S.fl.f,s*(m.d>1?1:S.fs||1.3)),2);
   if(S.fr)inflo(m,o,S.fr.hang?[Math.cos(b)*.4,-1,Math.sin(b)*.4]:[Math.cos(b),.2,Math.sin(b)],S.fr,(z,dd,s)=>fruit(m,V.add(z,S.fr.hang?[0,-S.fr.f.r*1.5,0]:V.mul([Math.cos(b),0,Math.sin(b)],S.fr.f.r*1.2)),dd,S.fr.f,s*(m.d>1?1:S.fs||1.3)),3)}}
 if(!S.ax){if(S.fl)inflo(m,q,S.fl.hang?[.2,-1,0]:V.norm(V.add(d,[0,.5,0])),S.fl,(z,dd,s)=>flower(m,z,dd,S.fl.f,s*(m.d>1?1:S.fs||1.3)),2);
  if(S.fr)inflo(m,q,S.fr.hang?[.2,-1,0]:V.norm(V.add(d,[0,.4,0])),S.fr,(z,dd,s)=>fruit(m,z,dd,S.fr.f,s*(m.d>1?1:S.fs||1.3)),3)}
}
/* Conifers. crown: function t(0 base..1 top) -> relative radius */
var CROWN={spire:t=>Math.pow(1-t,.8)*.95+.05,cone:t=>Math.pow(1-t,.72)+.03,pole:t=>Math.sqrt(Math.max(0,1-Math.pow(Math.abs(t-.28)/.74,1.8)))+.04,broad:t=>Math.sqrt(Math.max(0,1-Math.pow(Math.abs(t-.45)/.6,2.2)))+.05,round:t=>Math.sqrt(Math.max(0,1-(2*t-.9)**2*.8))+.05};
function conifer(m,S){
 const H=S.h,bare=S.bare||.08,cr=CROWN[S.crown||'cone'],W=S.w/2,c=hex(S.c),bark=S.bark||'#6a5546',trunks=S.trunks||1,far=m.d===0,jun=!!(S.twig&&S.twig.scale),small=H<1.5;
 for(let T=0;T<trunks;T++){const ta=T*2.3+.4,tx=trunks>1?Math.cos(ta)*W*.45:0,tz=trunks>1?Math.sin(ta)*W*.45:0,h=H*(T?m.R(.65,.9):1),R=S.tr||H*.016,kw=trunks>1?1.35:1;
 const ax=t=>[tx*t,h*t,tz*t];
 const ts=far?2:6;for(let i=0;i<ts;i++)m.tube(ax(i/ts*.97),ax((i+1)/ts*.97),R*(1.25-i/ts*1.12)*(i?1:1.12),R*(1.25-(i+1)/ts*1.12),bark,0,far?4:9);
 const wh=Math.round((S.wh||20)*(far?.5:S.pine?1:1.05)),per=S.per||8;
 /* light falls on the outside of the crown, so normals point out from the trunk */
 const nrm=y=>p=>{const o=ax(Math.min(1,y)),x=p[0]-o[0],z=p[2]-o[2],l=Math.hypot(x,z)||1;return V.norm([x/l,.62+(p[1]-o[1])*.12,z/l])};
 for(let i=0;i<wh;i++){const t=(i+.3)/wh,y=bare+(1-bare)*t,r=W*cr(t)/kw,n=Math.max(far?4:5,Math.round(per*(.62+.38*(1-t))*(far?.7:1)));
  for(let j=0;j<n;j++){const a=i*.7+j/n*TAU+m.R(-.22,.22),l=r*m.R(.74,1.14),o=ax(y+m.R(-.012,.012)),N=nrm(y),cc=shade(c,m.R(.86,1.14)*(.86+.24*t));
   if(S.pine){pineBranch(m,o,V.norm([Math.cos(a),(S.droop??-.25)*.6+t*.8+.12,Math.sin(a)]),l,cc,bark,S,N,far);continue}
   const dy=jun?m.R(.7,1.5):(S.droop??-.25)*.9+t*.62+m.R(-.08,.08),d=V.norm([Math.cos(a),dy,Math.sin(a)]),roll=far?(j&1?.75:-.1)+m.R(-.3,.3):m.R(-.35,.35),s=V.norm([-Math.sin(a),roll,Math.cos(a)]),L=Math.max(l*(jun?1.05:1.1),H*.045),w=L*(jun?.95:far?1.15:.98)*(S.full||1);
   m.card(o,d,s,L,w,cc,4,jun?3:1,N,jun?-.05:.16-.1*t,far?1:2,.34,1,j&1);
   if(!far&&!jun)m.card(V.mad(o,d,L*.05),V.norm(V.add(d,[0,-.22,0])),V.norm([-Math.sin(a)*(j&2?.5:-.5),1,Math.cos(a)*(j&2?.5:-.5)]),L*.98,w*.8,shade(cc,.9),4,1,N,.12,2,.3,.95,j&1)}
  /* short inner growth hides the trunk */
  if(!S.pine&&(!far||i%2===0))for(let j=0;j<(far?2:3);j++){const a=m.r()*TAU,o=ax(y),d=V.norm([Math.cos(a)*.7,.75,Math.sin(a)*.7]);m.card(o,d,[-Math.sin(a),0,Math.cos(a)],Math.max(r*.62,H*.05),Math.max(r*.62,H*.045),shade(c,.72),4,jun?3:1,nrm(y),0,1,.3,.62)}}
 for(let j=0;j<(far?1:3);j++){const a=j*1.05;m.card(ax(.90),[0,1,0],[Math.cos(a),0,Math.sin(a)],h*.115,Math.max(W*.24,h*.05),shade(c,1.1),4,S.pine?2:jun?3:1,V.norm([Math.sin(a)*.5,1,-Math.cos(a)*.5]),0,1,.6,1)}
 if(S.cone&&!far){const q=S.cone;for(let i=0;i<q.q;i++){const t=q.up?m.R(.86,.97):m.R(.55,.92),r=W*cr(t)*(q.up?.45:.8)*(trunks>1?.55:.85),a=i*2.4,o=ax(bare+(1-bare)*t),p=[o[0]+Math.cos(a)*r,o[1]+(q.up?.08:-.1),o[2]+Math.sin(a)*r];m.ball(p,q.r*1.2,q.l*.8,q.r*1.2,shade(q.c,.8),3,6)}}
 if(S.berry&&!far)for(let i=0;i<S.berry.q;i++){const t=m.R(.1,.85),r=W*cr(t)*m.R(.5,.78)*(trunks>1?.62:1),a=m.r()*TAU,o=ax(bare+(1-bare)*t);m.ball([o[0]+Math.cos(a)*r,o[1]+.05,o[2]+Math.sin(a)*r],.014,.014,.014,S.berry.c,3,5)}
 }}
/* one flat evergreen spray, for low junipers */
function spray(m,o,d,l,c,S){const dd=V.norm(d),s=V.norm(V.cross(dd,[0,1,0])),n=V.norm([dd[0]*.6,.9,dd[2]*.6]);for(const k of m.d===0?[0]:[-1,1]){m.card(o,V.norm(V.add(dd,[0,k*.18,0])),V.norm(V.add(s,[0,k*.4,0])),l*1.15,l*.95,shade(c,m.R(.85,1.12)),4,3,n,0,1,.4,1,m.r()<.5)}}
function pineBranch(m,o,d,l,c,bark,S,N,far){
 const e=V.add(V.mad(o,d,l),[0,l*.14,0]),nl=(S.nl||.34)*(far?4.1:2.75);m.tube(o,e,.014+l*.010,.007,bark,0,far?3:4);const k=far?2:(S.tufts||4)+1;
 for(let i=0;i<k;i++){const t=1-i*(far?.42:.17),b=V.add(o,V.mul(V.sub(e,o),t)),s=V.norm(V.cross(d,[0,1,0])),off=i?m.R(-.34,.34)*l:0,p=V.add(V.mad(b,s,off),[0,m.R(-.02,.1)*l,0]);
  const v=V.norm(V.add(V.add(d,V.mul(s,off/l*1.6)),[m.R(-.2,.2),m.R(.15,.75),m.R(-.2,.2)])),L=nl*m.R(.85,1.2),cc=shade(c,m.R(.82,1.14)*(i?.94:1.06)),q=V.mad(p,v,-L*.32);
  const s1=V.norm(V.cross(v,[m.R(-.3,.3),1,m.R(-.3,.3)]));m.card(q,v,s1,L,L*.92,cc,4,2,N,0,1,.42,1,i&1);if(!far)m.card(q,v,V.norm(V.cross(v,s1)),L*.95,L*.85,shade(cc,.9),4,2,N,0,1,.36,.95)}}
/* Broadleaf trees */
function broadleaf(m,S){
 const H=S.h,W=S.w/2,tk=S.trunks||1,c=hex(S.c),bark=S.bark,by=S.by||.38;
 const far=m.d===0,pic=S.pic||4;
 const ends=[];
 for(let T=0;T<tk;T++){const a=T*2.4+1,q=tk>1?W*.4*Math.sqrt((T+1)/tk):0,h=H*(tk>1?m.R(.75,.95):.92),R=(S.tr||H*.017)/(tk>1?1.5:1),b=[Math.cos(a)*q*.25,0,Math.sin(a)*q*.25],ax=t=>[b[0]+Math.cos(a)*q*t+Math.sin(t*5+T)*H*.012,h*t,b[2]+Math.sin(a)*q*t+Math.cos(t*4+T)*H*.012];
  for(let i=0;i<6;i++){m.tube(ax(i/6),ax((i+1)/6),R*(1.15-i*.17),R*(1.15-(i+1)*.17),bark,0,far?4:10);
   if(S.scar&&!far&&0)for(let z=0;z<3;z++){const an=m.r()*TAU,o=ax((i+m.r())/6),rr=R*(1.15-i*.17);m.ball([o[0]+Math.cos(an)*rr*.92,o[1],o[2]+Math.sin(an)*rr*.92],rr*.28,rr*.12,rr*.28,'#2f2a26',0,5)}}
  const nb=Math.round((S.nb||18)*(far?.6:1)/Math.sqrt(tk));for(let i=0;i<nb;i++){const t=by+(.98-by)*(i+.5)/nb,o=ax(t),an=i*2.4+T,l=W*(tk>1?.7:1)*Math.sin(Math.PI*Math.min(.93,(t-by)/(1-by)*.75+.25))*m.R(.75,1.1),e=[o[0]+Math.cos(an)*l,o[1]+l*(S.rise??.55),o[2]+Math.sin(an)*l];m.tube(o,e,R*.32,R*.08,bark,0,far?3:5);ends.push([o,e])}}
 const ctr=[0,H*(by+.95)/2,0],n0=Math.round((S.nl||900)*(far?.075:.36)),L=Math.min(W*.62,H*.15)*(far?1.75:1)*(S.cs||1);
 for(let i=0;i<n0;i++){const[o,e]=ends[i%ends.length],t=m.R(.42,1.1),g=W*.2,p=[o[0]+(e[0]-o[0])*t+m.R(-g,g),o[1]+(e[1]-o[1])*t+m.R(-g,g)*.9,o[2]+(e[2]-o[2])*t+m.R(-g,g)];
  const out=V.norm([(p[0]-ctr[0])/W,(p[1]-ctr[1])/(H*.4),(p[2]-ctr[2])/W]),rr=Math.min(1,Math.hypot((p[0])/W,(p[1]-ctr[1])/(H*(1-by)*.5),p[2]/W)),d=V.norm(V.add(out,[m.R(-.9,.9),m.R(-.5,.8),m.R(-.9,.9)])),s=V.norm(V.cross(d,[m.R(-1,1),m.R(-.4,1),m.R(-1,1)])),sz=L*m.R(.75,1.2),q=V.mad(p,d,-sz*.45),N=z=>V.norm(V.add(V.norm([(z[0]-ctr[0])/W,(z[1]-ctr[1])/(H*.4),(z[2]-ctr[2])/W]),[0,.35,0]));
  const cc=shade(c,m.R(.86,1.12)),ao=.30+.70*rr*rr;m.card(q,d,s,sz,sz,cc,1,pic,N,0,1,ao*.92,ao,i&1)}
 if(S.fr&&!far)for(let i=0;i<60;i++){const[o,e]=ends[i%ends.length],t=m.R(.5,1);m.ball(V.add(V.add(o,V.mul(V.sub(e,o),t)),[m.R(-.2,.2),m.R(-.2,.1),m.R(-.2,.2)]),.03,.05,.03,S.fr,3,4)}
}
/* Close-up twig for conifers */
function coneTwig(m,S){
 const T=S.twig,n=T.n,L=T.l,bark=T.tc||'#8a6a4e',pts=[[-.16,.0,0],[-.06,.02,0],[.05,.03,.01],[.15,.025,0]],c=hex(S.c);
 for(let i=0;i<3;i++)m.tube(pts[i],pts[i+1],.0055-.001*i,.0045-.001*i,bark,0,8);
 const side=[[pts[1],[-.0,.05,.11]],[pts[2],[.12,.05,-.1]]];for(const[a,b]of side)m.tube(a,b,.0035,.0025,bark,0,7);
 const segs=[[pts[0],pts[3]],...side];
 for(const[a,b]of segs){const len=Math.hypot(...V.sub(b,a)),d=V.norm(V.sub(b,a));
  if(T.scale){for(let i=0;i<34;i++){const t=i/34,p=V.add(a,V.mul(V.sub(b,a),t)),an=i*1.57,v=V.norm(V.add(V.mul(d,1.2),[0,Math.sin(an),Math.cos(an)]));m.tube(p,V.mad(p,v,.012),.0035,.0012,shade(c,m.R(.85,1.15)),4,5)}
   for(let i=0;i<9;i++){const p=V.add(a,V.mul(V.sub(b,a),m.R(.2,1))),an=i*2.4,v=V.norm(V.add(V.mul(d,.8),[0,Math.sin(an),Math.cos(an)])),e=V.mad(p,v,m.R(.03,.055));for(let z=0;z<10;z++){const q=V.add(p,V.mul(V.sub(e,p),z/10));m.tube(q,V.mad(q,V.norm(V.add(v,[Math.cos(z*2.1)*.6,Math.sin(z*2.1)*.6,0])),.008),.0028,.0009,shade(c,m.R(.85,1.15)),4,4)}}
   for(let i=0;i<7;i++){const p=V.add(a,V.mul(V.sub(b,a),m.R(.15,1))),an=i*2.4+1,v=V.norm(V.add(V.mul(d,.6),[0,Math.sin(an),Math.cos(an)])),e=V.mad(p,v,m.R(.025,.045)),[, sx,ux]=m.frame(v);m.tube(p,e,.0012,.0008,shade(c,.8),4,4);for(let z=0;z<7;z++){const q=V.add(p,V.mul(V.sub(e,p),(z+.5)/7));for(let w=0;w<3;w++){const ang=w*2.094+z*1.05,o=V.add(V.mul(sx,Math.cos(ang)),V.mul(ux,Math.sin(ang))),nd=V.norm(V.add(V.mul(v,.55),o)),tip=V.mad(q,nd,.0075);m.tube(q,tip,.0009,.0001,shade(mixc(c,'#9fb7b0',.45),m.R(.9,1.2)),4,3)}}}continue}
  const q=Math.round(len/(T.gap||.006));for(let i=0;i<q;i++){const t=T.tufted?1-Math.pow(m.r(),2)*.55:(i+.5)/q,p=V.add(a,V.mul(V.sub(b,a),t)),an=i*2.4;let o=[0,Math.sin(an),Math.cos(an)];if(T.flat)o=[0,Math.sin(an)*.35+.25,Math.cos(an)>0?1:-1];if(T.wh3){const w3=i%3*2.094+Math.floor(i/3)*1.047;o=[0,Math.sin(w3),Math.cos(w3)]}if(T.up)o=[0,Math.abs(Math.sin(an))*.7+.45,Math.cos(an)*.8];
   const v=V.norm(V.add(V.mul(d,T.fwd??.7),o));
   if(n>1){for(let z=0;z<n;z++){const w=V.norm(V.add(v,[Math.sin(z*TAU/n+an)*.13,Math.cos(z*TAU/n+an)*.13,Math.sin(z*2+an)*.1]));const mid=V.mad(p,w,L*.55),e=V.add(V.mad(mid,w,L*.45),[0,(T.twist?m.R(-1,1):m.R(0,1))*L*.08,0]);const cc=shade(c,m.R(.85,1.2));m.tube(p,mid,.0012,.0011,cc,4,4);m.tube(mid,e,.0011,.0003,cc,4,4)}m.tube(p,V.mad(p,v,.006),.0021,.0017,shade('#7a5a3c',m.R(.8,1.15)),0,5)}
   else{const cc=shade(c,m.R(.85,1.2));if(T.sharp){const e=V.mad(p,v,L*.82);m.tube(p,e,.0014,.0012,cc,4,4);m.tube(e,V.mad(p,v,L),.0012,.0001,shade(cc,1.15),4,4)}else blade(m,p,v,[0,1,0],L,.0031,cc,{s:'needle',fold:0},4,2)}}}
 if(T.cone){const K=T.cone,at=K.up?[.02,.045,.01]:[.03,-.012,.03],h=K.l,r=K.r,rows=K.rows||9;
  for(let i=0;i<rows;i++){const t=(i+.5)/rows,y=K.up?at[1]+h*t:at[1]-h*(t),R=r*Math.pow(Math.sin(Math.PI*(K.up?.12+.8*t:.16+.76*t)),.7);
   m.ball([at[0],y,at[2]],R*.72,h/rows*.8,R*.72,shade(K.c,.6),3,8);
   const per=Math.max(6,Math.round(R*(K.den||420)));for(let j=0;j<per;j++){const a=(j+(i%2)*.5)/per*TAU,x=[Math.cos(a),K.up?.25:-.35,Math.sin(a)],p=[at[0]+Math.cos(a)*R*.45,y,at[2]+Math.sin(a)*R*.45];blade(m,p,V.norm(x),V.norm([Math.cos(a)*.3,1,Math.sin(a)*.3]),R*(K.open||.75),h/rows*2.1,shade(K.c,m.R(.85,1.15)),{s:'spoon',fold:.1},3,3);
    if(K.prick)m.tube(V.mad(p,V.norm(x),R*.7),V.mad(p,V.norm([x[0],x[1]+.7,x[2]]),R*1.02),.0007,0,'#d8c8a8',3,3);
    if(K.bract){const e=V.mad(p,V.norm(x),R*.7);for(const z of[-.3,0,.3])m.tube(e,V.add(e,[Math.cos(a+z)*R*.4,-h/rows*(z?.8:1.5),Math.sin(a+z)*R*.4]),.0007,.0002,'#caa56a',3,3)}}}
  if(!K.up)m.tube([at[0],.026,at[2]*.5],at,.003,.003,bark,0,5)}
 if(T.berry){for(let i=0;i<12;i++){const s=segs[i%3],p=V.add(s[0],V.mul(V.sub(s[1],s[0]),m.R(.2,.95))),a=m.r()*TAU;fruit(m,V.add(p,[0,Math.sin(a)*.014,Math.cos(a)*.014]),[0,1,0],T.berry)}}
}
/* Fungi */
function cap(m,o,prof,f,part=3){m.lathe(o,prof,m.d>1?28:12,f,part,.04)}
function gills(m,o,r0,r1,y0,y1,c,n){n=m.d>1?n:Math.ceil(n/3);for(let i=0;i<n;i++){const a=i/n*TAU,x=Math.cos(a),z=Math.sin(a),s=[-z*.0006,0,x*.0006];m.quad([o[0]+x*r0,o[1]+y0,o[2]+z*r0],[o[0]+x*r1,o[1]+y1,o[2]+z*r1],[o[0]+x*r1*.98,o[1]+y1+.003,o[2]+z*r1*.98],[o[0]+x*r0,o[1]+y0+.012,o[2]+z*r0],shade(c,i%2?.92:1.05),3,[-z,.2,x])}}
var troop=(m,n,sp,fn)=>{for(let i=0;i<n;i++){const a=i*2.4,k=sp*Math.sqrt(i);fn([Math.cos(a)*k,0,Math.sin(a)*k],i?m.R(.55,.95):1,i)}};
