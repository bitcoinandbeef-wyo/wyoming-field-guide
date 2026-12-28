const fs=require('fs'),vm=require('vm');const W='/root/w/';
vm.runInThisContext("var REC={};");for(const f of['models.js','birds.js','plumage-spec.js'])vm.runInThisContext(fs.readFileSync(W+f,'utf8').replace(/^class Mesh/m,'var Mesh=class Mesh'),f);
vm.runInThisContext(fs.readFileSync('/root/work/colours.js','utf8'),'colours');
const N=1024,h2=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
global.vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(h2(i,j)*(1-u)+h2(i+1,j)*u)*(1-v)+(h2(i,j+1)*(1-u)+h2(i+1,j+1)*u)*v};
/* Which overlapping feather is on top here? X counts feathers across, Y rows along, tips point to +Y. Returns [id, x -1..1, distance back from tip] */
const scal=(X,Y,o={})=>{const wd=o.w||1.2,ln=o.len||.62;for(let j=Math.floor(Y)-0;j<Y+4;j++){const off=(j&1)*.5,c=Math.round(X-off);let best=null;for(const q of[c,c-1,c+1]){const r=h2(q*7+3,j*13+5),r2=h2(q*3+11,j*5+1),x=(X-off-q-(r-.5)*.18)/(wd*.5),y=(j+(r2-.5)*.30)-Y;if(y<0||Math.abs(x)>=1)continue;const w=Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,1-y/ln),2)));if(Math.abs(x)<w&&(!best||y<best[2]))best=[q*911+j*37,x,y,r,1-Math.abs(x)/w]}if(best)return best}return[0,0,1,.5,.5]};
function paint(k){const B=BIRD[k],P=PL[k],S=birdSolid(B,false),nt=128,na=48,G=bodyGrid(S,nt,na),buf=new Float32Array(N*N*3).fill(128),set=(x,y,c,s=1)=>{const o=(y*N+x)*3;for(let q=0;q<3;q++)buf[o+q]=Math.max(0,Math.min(255,c[q]*s))};
 /* --- body --- */
 const H=512,s0=P.feather||1,ctx=(u,v)=>{const a=u*nt,b=v*na,i=Math.min(nt-1,a|0),j=Math.min(na-1,b|0),f=a-i,g=b-j,p=[0,1,2].map(q=>(G[i][j][q]*(1-f)+G[i+1][j][q]*f)*(1-g)+(G[i][j+1][q]*(1-f)+G[i+1][j+1][q]*f)*g),d=V.sub(p,S.H),q=[d[0]/S.hr,V.dot(d,S.fu)/S.hr,V.dot(d,S.face)/S.hr],e=V.sub(p,S.C);return{p,q,t:u,th:v,b:V.dot(e,S.ax)/S.bl,h:V.dot(e,S.up)/S.r,x:p[0]/S.r,hd:u>.62?1-sst(1.05,1.75,Math.hypot(...q)):0,hh:u>.62?1-sst(.9,2.6,Math.hypot(...q)):0}};
 /* rows of feathers keep their proportions as the body narrows */
 const NC=P.nc||26,rows=[0];const cen=G.map(r=>{let L=0;for(let j=1;j<=na;j++)L+=Math.hypot(...V.sub(r[j],r[j-1]));return L}),mid=G.map(r=>r[na>>1]);for(let i=1;i<=nt;i++){const ds=Math.hypot(...V.sub(mid[i],mid[i-1])),w=Math.max(cen[i]/NC,S.r*.035);rows.push(rows[i-1]+ds/(w*1.05))}
 const rowAt=u=>{const a=u*nt,i=Math.min(nt-1,a|0);return rows[i]+(rows[i+1]-rows[i])*(a-i)},tAt=r=>{let lo=0,hi=nt;while(hi-lo>1){const m=(lo+hi)>>1;rows[m]<r?lo=m:hi=m}return(lo+(r-rows[lo])/(rows[hi]-rows[lo]||1))/nt};
 for(let x=0;x<N;x++){const u=(x+.5)/N,R=rowAt(u);for(let y=0;y<H;y++){const v=(y+.5)/H,X=v*NC,F=scal(X,-R),c=ctx(u,v),mixf=P.rag??.7;
   const tu=Math.max(0,Math.min(1,tAt(R-F[2]*mixf))),tv=Math.max(.002,Math.min(.998,v-F[1]*.5*mixf/NC)),cf=ctx(tu,tv);cf.id=F[3];cf.fx=F[1];cf.fy=F[2];cf.n=vn(u*60,v*30);cf.fine=vn(u*340,v*150);c.id=F[3];c.fx=F[1];c.fy=F[2];c.n=cf.n;c.fine=cf.fine;
   const hd=c.hd,use=hd>.5?c:cf;let col=P.body(use,c);
   const hair=vn(u*150,v*420)*.6+vn(u*330,v*900)*.4,st=(P.relief??1)*mix1(1,.25,hd),rim=sst(.0,.10,F[4]),dep=clamp01(F[2]/1.15);
   let s=1+st*(.13-.30*dep)+(F[3]-.5)*.10*st;s*=1-(1-rim)*.10*st;s*=mix1(1,1-.10*Math.exp(-Math.pow(F[1]*14,2)),st*sst(.05,.3,F[2]));s*=1+(hair-.5)*(P.hair??.22)*(1+hd*.4);s*=1-.16*sst(.72,1,v)*(P.shade??1);
   /* eye ring shadow and gape */
   const e=eyeDir(B),qe=Math.hypot(c.q[0]/Math.hypot(...c.q)-e[0],c.q[1]/Math.hypot(...c.q)-e[1],c.q[2]/Math.hypot(...c.q)-e[2]);if(u>.75){const er=(B.er||.15)*1.05;if(P.ring)col=mixc(P.ring,col,sst(er*1.15,er*1.55,qe));s*=mix1(.35,1,sst(er*.8,er*1.2,qe))}
   set(x,y,col,s)}}
 /* --- closed wing --- */
 {const w=640,h=320,F=P.fold,nf=12;for(let x=0;x<w;x++)for(let y=0;y<h;y++){const a=(x+.5)/w,b=(y+.5)/h,fine=vn(x*.9,y*2.2),fine2=vn(x*.12,y*1.6);let col,s=1;const bend=.05*Math.sin(b*3),gc=.43+.09*b+bend,mc=.27+.05*b+bend;const E=(o)=>Object.assign({a,b,fine,n:vn(a*30,b*16)},o);
   const sc=b<.30&&a<.62-b*.4;
   if(sc||a<mc){const S1=scal(b*(sc?9:12),a*(sc?15:26)+(sc?0:.4));col=F.cov(E({id:S1[3],fx:S1[1],fy:S1[2],scap:sc,edge:S1[4]}));s*=1.10-.30*clamp01(S1[2]/1.1);s*=1-.12*Math.exp(-Math.pow(S1[1]*12,2));if(!sc&&a>mc-.035&&F.bar1)col=mixc(col,F.bar1,.95)}
   else if(a<gc){const X=b*15+a*2,i=Math.floor(X),f=X-i,r=h2(i,7),en=gc-(r-.5)*.015;col=F.gcov(E({id:r,fx:f*2-1,edge:f}));s*=1.12-.32*sst(0,.10,en-a)*1;s*=.86+.2*sst(0,.18,f);if(F.bar2&&a>en-.045)col=mixc(col,F.bar2,.95);s*=mix1(.72,1,sst(0,.03,a-mc))}
   else{let i=Math.floor(b*nf);const ends=j=>j<4?.60+.035*j:j<7?.72+.03*(j-4):.80+.045*(j-6.5);let up=0;while(i<nf-1&&a>ends(i)+(h2(i,3)-.5)*.02){i++;up++}const f=up?Math.max(0,1-(ends(i-1)+.02<a?1:.2)):b*nf-i,r=h2(i,19);col=F.flight(E({i,id:r,fx:f,pr:i>6,end:ends(i),tipd:ends(i)-a}));const ed=up?0:sst(.78,.9,f);if(F.edge&&ed>0)col=mixc(col,F.edge,ed*(F.edgeA??.7));s*=mix1(.62,1.06,sst(0,.16,f));s*=1-.14*Math.exp(-Math.pow((f-.55)*16,2));s*=mix1(.7,1,sst(0,.04,a-gc))}
   s*=1+(fine-.5)*.16+(fine2-.5)*.16;s*=mix1(.78,1,sst(0,.03,b))*mix1(.72,1,sst(0,.05,1-b));set(x,512+y,col,s)}}
 /* --- tail: six feathers, middle to outer --- */
 for(let i=0;i<6;i++)for(let x=0;x<64;x++)for(let y=0;y<320;y++){const f=(x+.5)/64*2-1,t=(y+.5)/320;let col=P.tail({i,x:f,t,out:i/5,n:vn(t*30+i*9,f*3),id:h2(i,41)});let s=1-.22*Math.exp(-Math.pow(f*16,2));s*=1+(vn(y*1.1+x*.8*Math.sign(f),x*.12)-.5)*.16;s*=.86+.16*sst(0,.5,1-Math.abs(f));set(640+i*64+x,512+y,col,s)}
 /* --- open wing, above and below --- */
 {const O=openWing(B),w=512,h=192;for(const under of[0,1])for(let x=0;x<w;x++)for(let y=0;y<h;y++){const px=(x+.5)/w*O.X,pz=O.z0+(y+.5)/h*(O.z1-O.z0),xs=px/O.S;let hit=null;const n=O.fe.length;for(let q=0;q<n&&!hit;q++){const f=O.fe[under?n-1-q:q],d=[f.t[0]-f.r[0],f.t[1]-f.r[1]],l=Math.hypot(...d),u=[d[0]/l,d[1]/l],e=[px-f.r[0],pz-f.r[1]],t=(e[0]*u[0]+e[1]*u[1])/l;if(t<-.05||t>1)continue;const cv=(f.pr?-.05:-.02)*l*Math.sin(clamp01(t)*Math.PI),X=(-e[0]*u[1]+e[1]*u[0]-cv)/(f.w*.5);if(Math.abs(X)<=1.02)hit={f,t,X}}
   let best=hit;if(!best){let bd=9;for(const f of O.fe){const d=Math.hypot(px-f.t[0],pz-f.t[1]);if(d<bd){bd=d;best={f,t:.97,X:0}}}}
   const arm=O.arm(Math.min(.72,clamp01(xs/1))),dz=(arm[1]+O.c*.05-pz)/O.c,cw=(B.wing.cov||.52)*curve([[0,1.15],[.5,1],[.85,.55],[1,.08]],clamp01(xs/.72)),k=dz/cw,E=Object.assign({xs,k,under,t:best.t,X:best.X,i:best.f.i,pr:best.f.pr,fk:best.f.k,id:h2(best.f.i,5),n:vn(xs*40,dz*20)});let col,s;
   if(k<1.0&&xs<.74){const big=k>.62,S1=big?null:scal(xs*46,k*9);if(big){const X=xs*34,i=Math.floor(X),f=X-i;col=P.wing.cov(Object.assign(E,{row:2,id:h2(i,9)}));s=(.86+.2*sst(0,.2,f))*(1.08-.12*sst(.02,.2,1-k))}else{col=P.wing.cov(Object.assign(E,{row:k>.35?1:0,id:S1[3],fy:S1[2]}));s=1.08-.28*clamp01(S1[2]/1.1)}s*=1+(vn(x*.7,y*1.6)-.5)*.14}
   else{col=P.wing.flight(E);s=mix1(.70,1.05,sst(-1,-.55,best.X*(under?-1:1)))*(1-.20*Math.exp(-Math.pow(best.X*13,2)));s*=1+(vn(x*1.3+y*.4,y*.9)-.5)*.14;if(k<1.12&&xs<.74)s*=mix1(.7,1,(k-1)/.12)}
   set((under?512:0)+x,832+y,col,s)}}
 const o=Buffer.alloc(N*N*3);for(let i=0;i<buf.length;i++)o[i]=buf[i]+.5;return o}
module.exports={paint};
if(require.main===module){const only=process.argv.slice(2),ks=only.length?only:Object.keys(BIRD),{execFileSync}=require('child_process');for(const k of ks){const b=paint(k);fs.writeFileSync('/root/work/pl/'+k+'.rgb',b)}}
