/* Birds. One continuous sculpted body for each species, projected from a smooth solid, with separate flight feathers,
   shaped bills, eyes and gripping feet. The plumage is a picture painted feather by feather (plumage.webp, one frame per bird).
   Lengths are in metres; shape numbers are fractions of total length L. Facing +z, feet at y = 0. */
var BP={body:7,horn:8,eye:9,fan:10};
var ATLAS={body:[0,0,1,.5],fold:[0,.5,.625,.3125],tail:[.625,.5,.375,.3125],top:[0,.8125,.5,.1875],under:[.5,.8125,.5,.1875]};
var smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
var clamp01=t=>t<0?0:t>1?1:t,sst=(a,b,x)=>{const t=clamp01((x-a)/(b-a));return t*t*(3-2*t)},mix1=(a,b,t)=>a+(b-a)*t;
/* piecewise curve through [[x,y],...] */
var curve=(P,x)=>{if(x<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(x<=P[i][0]){const a=P[i-1],b=P[i],t=(x-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*(t*t*(3-2*t))}return P[P.length-1][1]};
/* The solid: body, breast, rump, neck, head, brow and thighs melted together */
/* In flight a bird is stretched out: slimmer body, neck reaching forward so the head clears the shoulders */
function flightShape(B){if(B.fhead)return B;const bl=B.bl*.90,r=B.r*.84,hr=B.hr*.94,F=B.fl||{};return Object.assign({},B,{bl,r,hr,nr:[r*.80,hr*.90],nk:.75,fhead:[bl*1.0+hr*(F.reach??1.05),r*(F.up??.34)],hk:.55,bill:B.bill},F.over||{})}
function birdSolid(B,fly){const B0=B;if(fly)B=flightShape(B);
 const L=B.l,tilt=fly?(B.flyTilt||.04):B.tilt,ax=[0,Math.sin(tilt),Math.cos(tilt)],up=[0,Math.cos(tilt),-Math.sin(tilt)],r=B.r*L,bl=B.bl*L,at=(c,f,u,x=0)=>[c[0]+x,c[1]+ax[1]*f+up[1]*u,c[2]+ax[2]*f+up[2]*u];
 const leg=fly?0:B.leg*L,C=[0,B.swim?r*.42:leg+r*.82+Math.max(0,Math.sin(tilt)*bl*.18),0],hr=B.hr*L;
 const base=at(C,bl*.72,r*.28),hd=fly?B.fhead||[B.head[0]*1.12+.02,B.head[1]*.35]:B.head,H=fly?at(C,hd[0]*L,hd[1]*L):[0,C[1]+hd[1]*L,hd[0]*L];
 /* neck: a bent tube of balls */
 const NK=[],nr=B.nr||[r*.72/L,hr*.86/L],n=B.neck?14:5,bend=fly?0:(B.neck||0)*L;
 for(let i=0;i<=n;i++){const t=i/n,b=Math.sin(t*Math.PI)*bend,s=Math.sin(t*Math.PI*2)*bend*(B.ess||0),p=V.add(V.mul(base,1-t),V.mul(H,t));NK.push([[0,p[1]-s*.3,p[2]+b*(B.bendz??.4)-s],mix1(nr[0],nr[1],Math.pow(t,B.np||.8))*L])}
 const face=fly?V.norm([0,ax[1]*.4,1]):V.norm([0,B.look||0,1]),fu=[0,face[2],-face[1]],hl=B.hl||1.12,snout=V.mad(H,face,hr*(hl*.62));
 const tail0=at(C,-bl*.98,r*(B.rumpUp??.12)),vent=at(C,-bl*.62,-r*.12),thigh=B.thigh??.42;
 const ell=(p,c,rx,ry,rz,f,u)=>{const d=[p[0]-c[0],p[1]-c[1],p[2]-c[2]],x=d[0]/rx,y=(d[1]*u[1]+d[2]*u[2])/ry,z=(d[1]*f[1]+d[2]*f[2])/rz,k=Math.hypot(x,y,z),g=Math.hypot(x/rx,y/ry,z/rz)||1e-9;return k<.35?(k-1)*Math.min(rx,ry,rz):mix1((k-1)*Math.min(rx,ry,rz),k*(k-1)/g,sst(.35,.8,k))};
 const ball=(p,c,q)=>Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])-q,rw=B.rw||.92,k=B.blend||.6,br=at(C,bl*.34,-r*(B.keel??.12)),hipz=B.hipz??-.12;
 const hip=s=>at(C,bl*hipz,-r*.62,s*r*.46),kn=s=>[s*r*.5,C[1]-r*1.02,at(C,bl*(hipz+.16),0)[2]];
 const sd=p0=>{const p=[Math.abs(p0[0]),p0[1],p0[2]];
  let d=ell(p,C,r*rw,r,bl,ax,up);d=smin(d,ell(p,br,r*.9*rw,r*.92,bl*.52,ax,up),r*k);d=smin(d,ell(p,vent,r*.52*rw,r*.5,bl*.55,ax,up),r*k);d=smin(d,ell(p,tail0,r*.27,r*.17,bl*.34,ax,up),r*.35);
  let q=1e9;for(let i=1;i<NK.length;i++){const[a,wa]=NK[i-1],[b,wb]=NK[i],ab=V.sub(b,a),ap=V.sub(p,a),f=clamp01(V.dot(ap,ab)/V.dot(ab,ab));q=smin(q,ball(p,V.mad(a,ab,f),mix1(wa,wb,f)),wb*.12)}d=smin(d,q,r*(B.nk||.55));
  if(!fly&&leg&&!B.swim&&thigh)d=smin(d,smin(ball(p,hip(1),r*thigh),ball(p,kn(1),r*thigh*.52),r*.5),r*.3);
  let h=ell(p,H,hr*(B.hw||.88),hr*(B.hh||.95),hr*hl,face,fu);h=smin(h,ell(p,snout,hr*.42,hr*.4,hr*(B.snout||.55),face,fu),hr*.38);
  if(B.brow)h=smin(h,ell(p,V.add(V.mad(V.mad(H,face,hr*.42),fu,hr*.42),[hr*.52,0,0]),hr*.26,hr*.13,hr*.45,face,fu),hr*.12);
  if(B.crest)h=smin(h,ell(p,V.mad(V.mad(H,face,-hr*.62),fu,hr*.3),hr*.4,hr*.45,hr*.6,face,fu),hr*.3);
  return smin(d,h,hr*(B.hk||.45))};
 /* spine for the rays: tail root, belly, breast, neck, head */
 const sp=[at(C,-bl*1.02,r*.1),at(C,-bl*.5,0),at(C,0,0),at(C,bl*.42,r*.06),...NK.slice(1,-1).map(x=>x[0]),H];
 return{B,B0,L,C,H,ax,up,r,bl,hr,face,fu,sd,sp,at,tilt,tail0,leg,fly,hip,kn,hl}}
/* March out from inside until the skin */
function skin(S,o,d,max){let t=0;const e=S.r*.012;for(let i=0;i<60;i++){const q=S.sd(V.mad(o,d,t));if(q>-e*.25)break;t+=Math.max(-q*.85,e*.5);if(t>max)return max}return t}
/* Which way the neck meets the head when standing, carried over into the flight pose */
var BIRD_LONG=B=>B.neck>.04;
function headAxis(S){const Q=birdSolid(S.B0,false),P=Q.sp,n=P.length,a=V.norm(V.sub(P[n-1],P[n-3])),an=Math.min(.62,Math.max(-.3,Math.atan2(V.dot(a,Q.fu),V.dot(a,Q.face)))),f=Math.cos(an),u=Math.sin(an);return V.norm(V.add(V.mul(S.face,f),V.mul(S.fu,u)))}
/* Rows run tail to bill, columns from back (0) to belly (1), one side; the other side is its mirror image */
function bodyGrid(S,nt,na){
 const P=S.sp,seg=[0];for(let i=1;i<P.length;i++)seg.push(seg[i-1]+Math.hypot(...V.sub(P[i],P[i-1])));const T=seg[seg.length-1],pt=s=>{let i=1;while(i<P.length-1&&seg[i]<s)i++;const f=(s-seg[i-1])/(seg[i]-seg[i-1]||1);return V.add(V.mul(P[i-1],1-f),V.mul(P[i],f))};
 const w=S.r*.55,dir=s=>V.norm(V.sub(pt(Math.min(T,s+w)),pt(Math.max(0,s-w)))),e0=.055,e1=B=>B,he=.80,G=[],tw=S.fly&&!BIRD_LONG(S.B),hd0=tw?headAxis(S):dir(T);
 for(let i=0;i<=nt;i++){const t=i/nt;let o,ax,ph=Math.PI/2;if(t<e0){o=P[0];ax=dir(0);ph=Math.PI/2+(1-t/e0)*Math.PI/2}else if(t>he){o=S.H;const f=(t-he)/(1-he);ax=V.norm(V.add(V.mul(hd0,Math.max(0,1-f*2.2)),V.mul(S.face,f*2.2)));ph=Math.PI/2*(1-f)}else{const s=T*(t-e0)/(he-e0);o=pt(s);ax=dir(s);if(tw)ax=V.norm(V.add(V.mul(ax,1-sst(.60,he,t)),V.mul(hd0,sst(.60,he,t))))}
  const u=[0,ax[2],-ax[1]],row=[];for(let j=0;j<=na;j++){const a=j/na*Math.PI,sn=Math.sin(ph),d=[Math.sin(a)*sn,ax[1]*Math.cos(ph)+u[1]*Math.cos(a)*sn,ax[2]*Math.cos(ph)+u[2]*Math.cos(a)*sn];row.push(V.mad(o,d,skin(S,o,d,S.r*3.2)))}G.push(row)}
 /* ease out creases where rays cross */
 for(let k=0;k<2;k++)for(let i=1;i<nt;i++)for(let j=0;j<=na;j++){const a=G[i-1][j],b=G[i+1][j],c=G[i][j];for(let q=0;q<3;q++)c[q]=c[q]*.5+(a[q]+b[q])*.25;if(j===0||j===na)c[0]=0}
 return G}
var gradN=(S,p)=>{const e=S.r*.02,f=S.sd;return V.norm([f([p[0]+e,p[1],p[2]])-f([p[0]-e,p[1],p[2]]),f([p[0],p[1]+e,p[2]])-f([p[0],p[1]-e,p[2]]),f([p[0],p[1],p[2]+e])-f([p[0],p[1],p[2]-e])])};
/* Closed wing: a shell that hugs the body from wrist to tip. a runs wrist to tip, b from back to flank */
function foldGrid(S,na,nb){const B=S.B,F=Object.assign({z0:.6,z1:-1.28,top:58,bot:-30,lift:.09,drop:0},B.fold||{}),G=[];
 for(let i=0;i<=na;i++){const a=i/na,z=mix1(F.z0,F.z1,a)*S.bl,row=[],pinch=curve([[0,.25],[.12,.8],[.3,1],[.55,.86],[.8,.42],[1,.05]],a),mid=curve([[0,.1],[.4,.0],[.75,.45],[1,.62]],a),c=mix1(F.bot,F.top,.5)+(F.top-F.bot)*.5*(mid*(F.mid??1)),o=S.at(S.C,Math.max(z,-S.bl*1.0),S.r*mix1(.06,.16+F.drop,sst(.4,1,a)));
  for(let j=0;j<=nb;j++){const b=j/nb,ps=(c+(F.top-F.bot)*.5*pinch*(1-2*b))*Math.PI/180,d=[Math.cos(ps),S.up[1]*Math.sin(ps),S.up[2]*Math.sin(ps)];let q=skin(S,o,d,S.r*1.6);q=Math.max(q,S.r*mix1(.5,.2,sst(.5,1,a)));
   const ed=Math.min(1,Math.min(b*7,(1-b)*9,a*7+.02));const p=V.mad(o,d,q+S.r*(F.lift*Math.sqrt(ed)-.025));if(z<-S.bl)p[1]+=S.ax[1]*(z+S.bl),p[2]+=S.ax[2]*(z+S.bl);row.push(p)}G.push(row)}return G}
/* Open wing seen from above, for the right-hand side: x out along the wing, z forward. Shared by the model and its painter */
function openWing(B){const Q=B.wing,S=B.span*.5,c=Q.chord*B.l,fe=[];
 const arm=t=>[S*t,c*curve(Q.lead||[[0,.42],[.38,.62],[.6,.5],[1,-.05]],t)],np=Q.np||10,ns=Q.ns||11;
 for(let i=0;i<ns+np;i++){const pr=i>=ns,k=pr?(i-ns)/(np-1):i/ns;let r,t,w;
  if(!pr){const x=mix1(.05,Q.wrist||.42,k);r=arm(x);r=[r[0],r[1]-c*.10];const w0=arm(Q.wrist||.42)[1]-c*.06-Math.sin(80*Math.PI/180)*c*curve(Q.pl||[[0,.92],[1,1.16]],0)*(Q.hand||1),zi=c*(.42-mix1(Q.inner||1,Q.mid||1,k)),near=sst(0,.32,k);t=[S*mix1(.07,(Q.wrist||.42)+.05,k),mix1(mix1(zi*.80,zi,near),Math.max(zi,w0+c*.03),Math.pow(k,2.2))];w=c*(Q.sw||.2)}
  else{const x=mix1(Q.wrist||.42,.62,k);r=arm(x);r=[r[0],r[1]-c*.06];const an=mix1(-80,Q.tipA??-8,Math.pow(k,.8))*Math.PI/180,len=curve(Q.pl||[[0,.92],[.5,1.2],[.8,1.3],[1,1.16]],k)*c*(Q.hand||1);t=[r[0]+Math.cos(an)*len,r[1]+Math.sin(an)*len];w=c*(Q.pw||.17)*(1-.25*k)}
  fe.push({r,t,w,pr,k,i})}
 /* scale so the longest feather reaches the true half span */
 const mx=Math.max(...fe.map(f=>f.t[0])),sc=S/mx;for(const f of fe){f.r[0]*=sc;f.t[0]*=sc}
 const X=S*1.02,z0=-c*1.5,z1=c*1.0;return{S,c,fe,arm:t=>{const a=arm(t);return[a[0]*sc,a[1]]},uv:p=>[clamp01(p[0]/X),clamp01((p[1]-z0)/(z1-z0))],X,z0,z1,np,ns,sc}}
/* outline half-width of a flight feather, 0 root to 1 tip */
var vane=(t,slot)=>(t<.15?mix1(.35,.9,t/.15):1)*(slot&&t>.55?mix1(1,.58,sst(.55,.72,t)):1)*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(t-.86)/.14),2.2)));
function birdModel(m,key,fly){
 const S=birdSolid(BIRD[key],fly),B=S.B,L=S.L,hi=m.d>1,put=(p,n,u,v,part)=>{const a=Math.round(clamp01(u)*65535),b=Math.round(clamp01(v)*65535);m.p.push(p[0],p[1],p[2],n[0],n[1],n[2],255,255,255,part,((a>>8)+.02)/255,((a&255)+.02)/255,b>>8,((b&255)+.02)/255)};
 const uvA=(R,u,v)=>[R[0]+R[2]*(.004+u*.992),R[1]+R[3]*(.008+v*.984)];
 const sheet=(G,NN,R,part,mirror)=>{const I=G.length-1,J=G[0].length-1,q=(i,j)=>{const p=G[i][j],n=NN[i][j],t=uvA(R,i/I,j/J);put(mirror?[-p[0],p[1],p[2]]:p,mirror?[-n[0],n[1],n[2]]:n,t[0],t[1],part)};for(let i=0;i<I;i++)for(let j=0;j<J;j++){for(const[a,b]of[[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]])q(a,b)}};
 {const G=bodyGrid(S,hi?110:44,hi?40:15),N=G.map(r=>r.map((p,j)=>{const n=gradN(S,p);if(j===0||j===r.length-1)n[0]=0;return V.norm(n)}));sheet(G,N,ATLAS.body,BP.body,false);sheet(G,N,ATLAS.body,BP.body,true)}
 const fdN=(G,out)=>G.map((r,i)=>r.map((p,j)=>{const a=G[Math.max(0,i-1)][j],b=G[Math.min(G.length-1,i+1)][j],c=r[Math.max(0,j-1)],d=r[Math.min(r.length-1,j+1)];let n=V.norm(V.cross(V.sub(b,a),V.sub(d,c)));if(V.dot(n,out(p))<0)n=V.mul(n,-1);return n}));
 /* tail: twelve feathers, the middle pair on top */
 {const T=B.tail,len=T.len*L,w=T.w*L,sp0=(fly?T.fan||.5:T.shut||.13),o=S.at(S.tail0,-S.bl*.02+(T.in||0)*S.bl,S.r*.03),down=fly?0:(T.down||0),ax=V.norm([0,S.ax[1]*Math.cos(down)+S.up[1]*Math.sin(down),S.ax[2]*Math.cos(down)+S.up[2]*Math.sin(down)]),up=[0,ax[2],-ax[1]],n=6,seg=hi?10:4;
  for(let i=n-1;i>=0;i--)for(const s of[-1,1]){const k=i/(n-1),an=s*(k*sp0+.012),dl=1-(T.fork?-T.fork*k+T.fork:T.grad?T.grad*k*k:.05*k*k),d=[Math.sin(an),-ax[1]*Math.cos(an),-ax[2]*Math.cos(an)],sd=[Math.cos(an),ax[1]*Math.sin(an),ax[2]*Math.sin(an)],o2=V.mad(V.add(o,[s*k*w*.45,0,0]),up,-(i*.0035+(s>0?.0012:0))*L),R=ATLAS.tail;
   const pt=(t,x)=>{const l=len*dl*t,hw=w*mix1(.55,1,sst(0,.5,t))*vane(t)*x,cam=-Math.abs(an)*0-len*.05*t*t;return V.add(V.mad(V.mad(o2,d,l),sd,hw),V.mul(up,cam-Math.abs(x)*w*.10))};
   for(let q=0;q<seg;q++)for(const[h0,h1]of[[-1,0],[0,1]]){const t0=q/seg,t1=(q+1)/seg,V4=(t,x)=>{const nn=V.norm(V.add(up,V.mul(sd,x*.25))),u=uvA([R[0]+R[2]*i/6,R[1],R[2]/6,R[3]],.5+.48*x*s,t);put(pt(t,x),nn,u[0],u[1],BP.body)};V4(t0,h0);V4(t1,h0);V4(t1,h1);V4(t0,h0);V4(t1,h1);V4(t0,h1)}}}
 if(!fly){const G=foldGrid(S,hi?56:22,hi?22:9),N=fdN(G,p=>[p[0]*1.2,(p[1]-S.C[1])*.5,0]);sheet(G,N,ATLAS.fold,BP.body,false);sheet(G,N,ATLAS.fold,BP.body,true)}
 else{const W=openWing(B),O=S.at(S.C,S.bl*.12,S.r*.42),dih=B.wing.dihed||.05,rx=S.r*.45,lift=x=>x*dih+Math.sin(clamp01(x/W.S)*Math.PI)*W.S*.03,cam=(x,z)=>-.10*W.c*Math.pow((z/W.c-.05),2);
  const P3=(p,y=0)=>[p[0]+rx,O[1]+lift(p[0])+cam(p[0],p[1])+y,O[2]+p[1]];
  const tri=(ps,ys,thin)=>{for(const s of[-1,1])for(const[side,R,dy]of[[1,ATLAS.top,0],[-1,ATLAS.under,-thin]]){for(let q=0;q<3;q++){const p=P3(ps[q],ys[q]*1+dy),t=W.uv(ps[q]),u=uvA(R,t[0],t[1]);const n=V.norm([-s*.12,side,(ps[q][1]/W.c-.05)*.35*side]);put([p[0]*s,p[1],p[2]],n,u[0],u[1],BP.fan)}}};
  const e=W.c*.004;for(const f of W.fe){const d=[f.t[0]-f.r[0],f.t[1]-f.r[1]],l=Math.hypot(...d),u=[d[0]/l,d[1]/l],v=[-u[1],u[0]],sg=hi?9:4,cv=f.pr?-.05*l:-.02*l,slot=B.wing.slot&&f.pr&&f.k>.35,pt=(t,x)=>{const h=f.w*.5*vane(t,slot),b=cv*Math.sin(t*Math.PI)*1;return[f.r[0]+u[0]*l*t+v[0]*(h*x+b),f.r[1]+u[1]*l*t+v[1]*(h*x+b)]},y=t=>(f.i%2?e:0)-f.i*e*.25+(slot?sst(.5,1,t)*l*.10*f.k:0);
   for(let q=0;q<sg;q++){const a=q/sg,b=(q+1)/sg,A=pt(a,-1),Bq=pt(b,-1),C=pt(b,1),D=pt(a,1);tri([A,Bq,C],[y(a),y(b),y(b)],e*.5);tri([A,C,D],[y(a),y(b),y(a)],e*.5)}}
  /* coverts and arm: a thin aerofoil over the feather roots */
  const nx=hi?26:12,nz=hi?8:4,cz=B.wing.cov||.52,C=(i,j)=>{const t=i/nx*.72,a=W.arm(t),b=j/nz,w=W.c*cz*curve([[0,1.15],[.5,1],[.85,.55],[1,.08]],i/nx);return[i===0?-rx*.8:a[0],a[1]+W.c*.05-w*b]},th=(i,j)=>W.c*.055*Math.sqrt(Math.sin(Math.PI*Math.min(.98,j/nz*.93+.03)))*(1-.7*i/nx);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const q=[C(i,j),C(i+1,j),C(i+1,j+1),C(i,j+1)],y=[th(i,j),th(i+1,j),th(i+1,j+1),th(i,j+1)];for(const s of[-1,1])for(const[side,R]of[[1,ATLAS.top],[-1,ATLAS.under]])for(const k of[0,1,2,0,2,3]){const p=P3(q[k],side>0?y[k]+e*1.5:-y[k]*.6-e*3),t=W.uv(q[k]),u=uvA(R,t[0],t[1]);const jz=k>1?j+1:j;put([p[0]*s,p[1],p[2]],V.norm([-s*.1,side,(.5-jz/nz)*1.3+(jz===0?.6:0)]),u[0],u[1],BP.fan)}}}
 birdBill(m,B,S);birdEyes(m,B,S);if(!B.swim)birdLegs(m,B,S)}
function birdBill(m,B,S){const b=B.bill,L=S.L,len=b.l*L,f=S.face,u=S.fu,o=V.mad(V.mad(S.H,f,S.hr*(S.hl*.62+(B.snout||.55)*.62)),u,S.hr*(b.y||-.06)),n=m.d>1?14:7,sg=m.d>1?9:5,dep=b.d*L,wid=(b.w||b.d*.8)*L,hook=b.hook||0,cur=b.cur||.04,cu=hex(b.c),cl=hex(b.lo||b.c),tip=hex(b.tip||b.c),cere=b.cere&&hex(b.cere);
 const part=(sgn)=>{const G=[],dd=sgn>0?dep*.58:dep*.42,ln=sgn>0?len:len*(hook?.86:.965);for(let i=0;i<=n;i++){const t=i/n,sh=Math.pow(1-t,b.pw||.75)*(1-(b.bulge?0:.0))+.015,h=dd*(sh+(b.bulge||0)*Math.sin(t*Math.PI)*.6),w=wid*.5*(Math.pow(1-t,b.wpw||.8)+.02),droop=-(cur*t*t+hook*Math.pow(t,5))*len,c=V.mad(V.mad(o,f,ln*t-len*.12*(1-t)),u,droop),r=[];for(let j=0;j<=sg;j++){const a=j/sg*Math.PI;r.push(V.add(V.mad(c,u,sgn*Math.pow(Math.sin(a),.8)*h),[Math.cos(a)*w,0,0]))}G.push(r)}
  for(let i=0;i<n;i++)for(let j=0;j<sg;j++){const q=(a,e)=>{const t=a/n,p=G[a][e],an=e/sg*Math.PI,nn=V.norm(V.add(V.add(V.mul(u,sgn*Math.sin(an)*wid/dep*1.1),[Math.cos(an),0,0]),V.mul(f,.25)));let c=sgn>0?cu:cl;if(cere&&t<.24)c=mixc(cere,c,sst(.14,.24,t));if(b.tip)c=mixc(c,tip,sst(b.tf||.55,(b.tf||.55)+.25,t));if(Math.sin(an)<.12)c=shade(c,.6);if(sgn>0&&t>.1&&t<.26&&Math.abs(an-(an<1.57?.75:2.39))<.32)c=shade(c,b.nos||.45);m.v(p,nn,c,BP.horn,0,0,0,1)};for(const[a,e]of[[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]])q(a,e)}};part(1);part(-1)}
var eyeDir=B=>V.norm([1,B.ey??.24,B.ez??.62]);
function birdEyes(m,B,S){const e=eyeDir(B),r=(B.er||.15)*S.hr,d=V.norm(V.add(V.add([e[0],0,0],V.mul(S.fu,e[1])),V.mul(S.face,e[2]))),q=skin(S,S.H,d,S.hr*2),c=V.mad(S.H,d,q-r*.42),iris=hex(B.eye||'#2a1a12');for(const s of[-1,1]){const D=[d[0]*s,d[1],d[2]],C=[c[0]*s,c[1],c[2]],look=V.norm(V.add(D,V.mul([s,0,0],.6)));m.ball(C,r,r,r,'#000000',BP.eye,m.d>1?16:7,p=>{const k=V.dot(p,look);return k>(B.pupil||.72)?'#050404':k>.12?iris:'#15100d'})}}
function birdLegs(m,B,S){const L=S.L,c=hex(B.legc||'#3a332e'),q=(B.legw||.011)*L,H=m.d>1,claw=hex(B.claw||'#1c1917');
 for(const s of[-1,1]){let kn=S.kn(s);if(S.fly){const a=S.at(S.C,-S.bl*.45,-S.r*.74,s*S.r*.3),b=B.trail?S.at(S.C,-S.bl*1-B.leg*L*1.0,-S.r*.1,s*S.r*.2):S.at(S.C,-S.bl*.85,-S.r*.55,s*S.r*.24);m.tube(a,b,q*1.1,q*.8,c,BP.horn,H?8:4);for(const k of[-.12,0,.12])m.tube(b,V.add(b,[k*L*.1,-.006*L,-(B.toe||.075)*L*(B.trail?1:.6)]),q*.6,q*.25,c,BP.horn,H?6:3);continue}
  const foot=[s*S.r*(B.stance||.5),q*.9,(B.footz??.02)*L+S.kn(1)[2]*.55],an=[mix1(kn[0],foot[0],.4),mix1(kn[1],foot[1],B.hock??.12),kn[2]-(B.back??.03)*L];kn=V.add(kn,[0,S.r*.12,0]);
  m.tube(kn,an,(B.shin||1.35)*q,q*1.05,B.boots?hex(B.boots):c,B.boots?BP.horn:BP.horn,H?10:5);m.ball(an,q*1.12,q*1.12,q*1.12,c,BP.horn,H?8:4);m.tube(an,foot,q,q*.92,c,BP.horn,H?10:5);m.ball(foot,q*1.15,q,q*1.25,c,BP.horn,H?8:4);
  const tl=(B.toe||.085)*L;for(const[a,l]of[[-.5,.86],[0,1],[.5,.86],[Math.PI+.1*s,.72]]){const d=[Math.sin(a),0,Math.cos(a)],k1=V.add(V.mad(foot,d,tl*.5*l),[0,q*.25,0]),k2=V.add(V.mad(foot,d,tl*l),[0,-q*.25,0]),cl=V.add(V.mad(foot,d,tl*l*(1+(B.talon||.28))),[0,-q*.75,0]);m.tube(foot,k1,q*.72,q*.66,c,BP.horn,H?7:3);m.ball(k1,q*.7,q*.66,q*.7,c,BP.horn,H?6:3);m.tube(k1,k2,q*.62,q*.46,c,BP.horn,H?7:3);m.tube(V.add(k2,[0,q*.12,0]),cl,q*.4,0,claw,BP.horn,H?6:3)}}}

/* Plumage pictures: fetched the first time a bird is drawn, with a plain colour until they arrive */
var plumPics,PLUMS='baldeagle bluebird canadajay chickadee crane dipper flicker grouse junco magpie meadowlark nutcracker osprey raven redtail robin swan tanager whitecrown yrwarbler'.split(' ');
function plumage(k){const gl=GL.gl,T=GL.plum||(GL.plum={});if(T[k])return T[k];const t=T[k]=gl.createTexture(),c=hex(BIRD[k].base||'#8a8580');gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([c[0],c[1],c[2],255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 (plumPics||=webpFrames('plumage.webp').catch(e=>{plumPics=null;throw e})).then(u=>loadPic(u[PLUMS.indexOf(k)])).then(i=>{gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4)}).catch(()=>console.warn('no plumage for '+k));return t}
function bindPlum(u,k){const gl=GL.gl,t=plumage(k);gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u.uPlum,9)}
