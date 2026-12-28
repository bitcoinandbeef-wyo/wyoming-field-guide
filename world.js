/* The land: ten real areas, each 16 km square at true scale, inside 100 km of real surrounding country.
   Heights are USGS 3DEP elevation every 10 m (100 m beyond the area). Colour is USGS aerial photography. Habitat comes from the
   National Land Cover Database, slope and elevation. x runs east, z runs south, y is metres above the lowest point of the area. */
var WORLD={N:1600,S:10,HALF:7995,PLAY:7450,FN:1024,FS:100,FH:51150},BASE=0,TOP=0,AREA=null;
var FT=y=>(y+BASE)*3.28084, YY=ft=>ft/3.28084-BASE;
var TERR={};
var AREAS={
 tetons:{n:'Grand Teton and Jenny Lake',r:'T'},jackson:{n:'Jackson Hole and the Elk Refuge',r:'T'},
 squaretop:{n:'Green River Lakes and Squaretop',r:'W'},gannett:{n:'Gannett Peak and Titcomb Basin',r:'W'},cirque:{n:'Cirque of the Towers',r:'W'},sinks:{n:'Sinks Canyon and Lander foothills',r:'W'},
 togwotee:{n:'Togwotee Pass and Brooks Lake',r:'A'},kirwin:{n:'Kirwin and Francs Peak',r:'A'},northfork:{n:'North Fork of the Shoshone',r:'A'},sunlight:{n:'Sunlight Basin and Dead Indian Pass',r:'A'}};
var smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
var lerp=(a,b,t)=>a+(b-a)*t;
var PERM=(()=>{const r=rng(77),p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(r()*(i+1));[p[i],p[j]]=[p[j],p[i]]}return Uint8Array.from([...p,...p])})();
function vnoise(x,z){const xi=Math.floor(x),zi=Math.floor(z),fx=x-xi,fz=z-zi,u=fx*fx*fx*(fx*(fx*6-15)+10),v=fz*fz*fz*(fz*(fz*6-15)+10),g=(a,b)=>PERM[PERM[a&255]+(b&255)]/255;
 return lerp(lerp(g(xi,zi),g(xi+1,zi),u),lerp(g(xi,zi+1),g(xi+1,zi+1),u),v)}
function segDist(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz)));return[Math.hypot(px-ax-dx*t,pz-az-dz*t),t]}

var LAKES=[],GRID={};
/* Undo the packing: each height was stored as its difference from what its neighbours predict */
async function gunz(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
function unpack(b,n,k){const o=new Int32Array(n*n),m=n*n,H=new Float32Array(m);for(let j=0,q=0;j<n;j++)for(let i=0;i<n;i++,q++){const z=b[q]|b[q+m]<<8,r=z&1?-(z+1)/2:z/2;o[q]=r+(i&&j?o[q-1]+o[q-n]-o[q-n-1]:i?o[q-1]:j?o[q-n]:0);H[q]=o[q]*k}return H}
var loadScript=src=>new Promise((y,n)=>{const s=document.createElement('script');s.src=src;s.onload=()=>{s.remove();y()};s.onerror=()=>n(Error('Could not load '+src));document.head.append(s)});
async function loadLand(k,step){
 const maps=webpFrames('terrain/'+k+'.webp').then(u=>Promise.all(u.map(async s=>{const i=await loadPic(s);URL.revokeObjectURL(s);return i})));maps.catch(()=>{});if(!TERR[k])await loadScript('terrain/'+k+'.js');const T=TERR[k],{N,FN}=WORLD;await step(.35);
 const[h,f,c]=await Promise.all([gunz(T.h),gunz(T.f),gunz(T.c)]);await step(.5);
 BASE=T.base;AREA=k;GRID={H:unpack(h,N,.2),F:unpack(f,FN,1),hab:c.slice(0,N*N),forest:new Float32Array(N*N),D:new Float32Array(N*N),reg:new Uint8Array(N*N).fill({W:0,T:1,A:2}[AREAS[k].r]),cells:{},e:T.e,n:T.n};
 const m=N*N;TOP=0;for(let i=0;i<m;i++){GRID.forest[i]=c[m+i]/255;GRID.D[i]=(c[2*m+i]-100)/2;if(GRID.H[i]>TOP)TOP=GRID.H[i];if(GRID.hab[i]===3&&GRID.H[i]>YY(9000))GRID.hab[i]=GRID.H[i]>YY(10300)?8:7}
 /* a sample of the ground, sorted by habitat, for placing plants */
 for(let j=60;j<N-60;j+=3)for(let i=60+j%2;i<N-60;i+=3){const q=j*N+i,t=HAB[GRID.hab[q]];(GRID.cells[t]=GRID.cells[t]||[]).push(q)}
 LAKES=LAKEDATA[k].map(l=>({n:l[0],x:l[1],z:l[2],rx:l[3],rz:l[3],y:l[4]}));
 GRID.peaks=PEAKS.map(p=>({n:p[0],x:p[1]-T.e,z:T.n-p[2],y:p[3]-BASE,ft:Math.round(p[3]*3.28084)})).filter(p=>Math.abs(p.x)<46000&&Math.abs(p.z)<46000);
 const pics=await maps;TERR[k]=null;return pics}
function heightFar(x,z){const{FN,FS,FH}=WORLD,F=GRID.F,u=Math.max(0,Math.min(FN-1.001,(x+FH)/FS)),v=Math.max(0,Math.min(FN-1.001,(z+FH)/FS)),i=u|0,j=v|0,f=u-i,g=v-j,k=j*FN+i;return(F[k]*(1-f)+F[k+1]*f)*(1-g)+(F[k+FN]*(1-f)+F[k+FN+1]*f)*g}
/* Exact height on the triangle mesh near you, smoothly joined to the wider survey at the edge */
function heightAt(x,z){const w=smooth(7600,7950,Math.max(Math.abs(x),Math.abs(z)));if(w>=1)return heightFar(x,z);const{N,S,HALF}=WORLD,H=GRID.H;let u=(x+HALF)/S,v=(z+HALF)/S;u=Math.max(0,Math.min(N-1.001,u));v=Math.max(0,Math.min(N-1.001,v));const i=u|0,j=v|0,f=u-i,g=v-j,a=H[j*N+i],b=H[j*N+i+1],c=H[(j+1)*N+i],d=H[(j+1)*N+i+1],h=f+g<1?a+(b-a)*f+(c-a)*g:d+(c-d)*(1-f)+(b-d)*(1-g);return w>0?lerp(h,heightFar(x,z),w):h}
var gridIx=(x,z)=>{const{N,S,HALF}=WORLD;return Math.max(0,Math.min(N-1,Math.round((z+HALF)/S)))*N+Math.max(0,Math.min(N-1,Math.round((x+HALF)/S)))};
var HAB=['none','river','wet','sage','aspen','mont','sub','mead','alp','rock'];
var HABNAME={river:'Riverbank',wet:'Wet meadow',sage:'Sagebrush steppe',aspen:'Aspen grove',mont:'Montane forest',sub:'Subalpine forest',mead:'Mountain meadow',alp:'Alpine tundra',rock:'Rocky slope',none:'Cliff or water'};
var REGNAME={W:'Wind River Range',T:'Teton Range',A:'Absaroka Range'};
var cellPos=k=>{const{N,S,HALF}=WORLD;return[(k%N)*S-HALF,Math.floor(k/N)*S-HALF]};

/* Placement. INST[key] = flat array: x,y,z,scale,rot,tint */
var INST={},SITES={},BIRDS=[];
var REGCODE={W:0,T:1,A:2};
function candidates(s,loose){if(s.out||s.fish)return[];
 const out=[],R=new Set([...s.r].map(c=>REGCODE[c])),pad=loose?1500:0;
 for(const h of s.h.split(' '))for(const k of GRID.cells[h]||[]){const ft=FT(GRID.H[k]);if(ft>=s.f[0]-pad&&ft<=s.f[1]+pad&&R.has(GRID.reg[k]))out.push(k)}
 return out}
function put(k,x,z,sc,rot,tint,dy=0){(INST[k]=INST[k]||[]).push(x,heightAt(x,z)+dy,z,sc,rot,tint)}
var sizeOf=s=>{const R=REC[s.k];return R.fungi?(R.h>1?1.1:1.9):R.kind==='hrb'||R.kind==='cus'?(R.h<.2?1.9:R.h<.45?1.5:1.18):R.kind==='shr'?(R.h<.3?1.5:1.1):1};
function placeAll(step){
 INST={};SITES={};BIRDS=[];const r=rng(4242+hash(AREA)),{N,S,HALF}=WORLD;
 /* Forest: pick a tree for each spot by habitat, elevation and range */
 /* Everything else grows in patches */
 for(const s of SPECIES){if(s.fish){SITES[s.k]=[];continue}if(s.g==='bird'||s.mam)continue;
  let C=candidates(s);if(C.length<12)C=candidates(s,true);if(!C.length){SITES[s.k]=[];continue}
  s.sites=SITES[s.k]=[];const regs=[...s.r],woody=REC[s.k].kind==='shr'||REC[s.k].kind==='con',big=REC[s.k].h>.9;
  if(s.g==='tree'){ /* sites are existing trees plus a few guaranteed ones */
   for(const c of regs){const CC=C.filter(k=>GRID.reg[k]===REGCODE[c]&&GRID.D[k]>4);for(let i=0;i<4&&CC.length;i++){const k=CC[Math.floor(r()*CC.length)],[x,z]=cellPos(k);SITES[s.k].push({x,z,c});for(let j=0;j<4;j++){const a=j*2.4,d=j?7+r()*6:0;put(s.k,x+Math.cos(a)*d,z+Math.sin(a)*d,.8+r()*.35,r()*TAU,.9+r()*.2,-.12)}}}
   continue}
  const patches=s.g==='fungi'?12:s.k==='sagebrush'?6:woody?24:28,each=s.g==='fungi'?(REC[s.k].h>1?2:4):woody?(REC[s.k].h<.3?10:6):(big?7:13),spread=woody?7:REC[s.k].h<.25?3.2:5.5;
  for(const c of regs){const CC=C.filter(k=>GRID.reg[k]===REGCODE[c]);if(!CC.length)continue;
   for(let i=0;i<patches;i++){let k=CC[Math.floor(r()*CC.length)],[x,z]=cellPos(k);x+=(r()-.5)*S;z+=(r()-.5)*S;if(GRID.D[gridIx(x,z)]<(s.h.startsWith('river')?2:3)){continue}
    SITES[s.k].push({x,z,c});
    for(let j=0;j<each;j++){const a=r()*TAU,d=j?spread*Math.sqrt(r()):0,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(GRID.D[gridIx(px,pz)]<1)continue;put(s.k,px,pz,sizeOf(s)*(.78+r()*.4),r()*TAU,.88+r()*.24)}}}
  if(!SITES[s.k].length){const[x,z]=cellPos(C[0]);SITES[s.k].push({x,z,c:s.r[0]});for(let j=0;j<each;j++)put(s.k,x+(r()-.5)*6,z+(r()-.5)*6,sizeOf(s),r()*TAU,1)}
 }
 step&&step(.8);
 /* Birds: each has a home, three perches and a habit */
 for(const s of SPECIES.filter(s=>s.g==='bird')){const B=BIRD[s.k],C=candidates(s);SITES[s.k]=[];
  const n=B.mode==='soar'?9:16;for(const c of s.r){let CC=C.filter(k=>GRID.reg[k]===REGCODE[c]);if(!CC.length)continue;
   for(let i=0;i<n;i++){let[x,z]=cellPos(CC[Math.floor(r()*CC.length)]);const b={k:s.k,c,ph:r()*60,p:[],mode:B.mode,seed:r()};
    if(B.mode==='swim'){const L=LAKES.filter(l=>GRID.reg[gridIx(l.x,l.z)]===REGCODE[c]&&FT(l.y)<8900&&l.rx>=28);if(!L.length)continue;const l=L[i%L.length];b.lake=l;x=l.x+Math.max(4,l.rx-26)*Math.cos(i*2);z=l.z+Math.max(4,l.rx-26)*Math.sin(i*2);b.cx=x;b.cz=z}
    else if(B.mode==='rock'){const W=(GRID.cells.none||[]).concat(GRID.cells.river||[]).filter(k=>GRID.D[k]<3&&GRID.D[k]>-14&&GRID.hab[k]<2&&(()=>{const p=cellPos(k);return LAKES.every(l=>Math.hypot(l.x-p[0],l.z-p[1])>l.rx*2.4+60)})());if(!W.length)continue;const wp=cellPos(W[Math.floor(r()*W.length)]),q=[wp[0],wp[1]];for(let j=0;j<3;j++){const X=q[0]+(r()-.5)*9,Z=q[1]+(r()-.5)*9,y=heightAt(X,Z)-.05;(INST.rock=INST.rock||[]).push(X,y-.05,Z,.8,r()*TAU,.8);b.p.push([X-.3*.8,y+.33,Z])}x=q[0];z=q[1]}
    else for(let j=0;j<3;j++){const a=j*2.1+r(),d=j?6+r()*7:0,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d,gy=heightAt(X,Z);
     if(B.mode==='perch'){const rot=r()*TAU,sc=.9+r()*.25;put('snag',X,Z,sc,rot,.9+r()*.2,-.05);const px=.62*sc,pz=.12*sc,cs=Math.cos(rot),sn=Math.sin(rot);b.p.push([X+px*cs+pz*sn,gy-.05+1.755*sc,Z-px*sn+pz*cs])}
     else if(B.mode==='post'){const sc=1+r()*.2;put('post',X,Z,sc,r()*TAU,1);b.p.push([X,gy+1.015*sc,Z])}
     else b.p.push([X,gy,Z])}
    b.x=x;b.z=z;b.alt=(B.alt||0)*(.8+r()*.5);b.rad=26+r()*22;BIRDS.push(b);SITES[s.k].push({x,z,c,b})}}}
 placeMams();step&&step(1)}

/* What grows in one 64 m square. Always the same for the same square, made only when you come near. */
var TREEW={lodgepole:5,dougfir:3,subfir:4,engelmann:4,bluespruce:1.6,limber:1.1,whitebark:2.2,rmjuniper:.7,utjuniper:.9,aspen:12,narrowcw:2.4,blackcw:1.3,plainscw:2.4,waterbirch:1.1,alder:1.3,rmmaple:.5,bebbwillow:.7,geyerwillow:2.4},TMEMO={},PMEMO={};
function treePick(h,ft,u){const reg=GRID.reg[0],mk=h+reg+Math.floor(ft/300);let W=TMEMO[mk];if(!W){W=[];let tot=0;for(const s of SPECIES){if(s.g!=='tree'||!s.h.split(' ').includes(h)||ft<s.f[0]-250||ft>s.f[1]+350||![...s.r].some(c=>REGCODE[c]===reg))continue;const mid=(s.f[0]+s.f[1])/2,wd=(s.f[1]-s.f[0])/2,w=TREEW[s.k]*(1.1-.8*Math.min(1,Math.abs(ft-mid)/wd))*(s.k==='aspen'&&h!=='aspen'?.02:1);tot+=w;W.push([tot,s.k])}W.tot=tot;TMEMO[mk]=W}if(!W.length)return null;u*=W.tot;for(const e of W)if(e[0]>=u)return e[1];return W[W.length-1][1]}
function plantPick(h,ft,u){const reg=GRID.reg[0],mk=h+reg+Math.floor(ft/400);let W=PMEMO[mk];if(!W){W=PMEMO[mk]=SPECIES.filter(s=>s.g!=='tree'&&s.g!=='bird'&&!s.mam&&s.k!=='sagebrush'&&!s.out&&!s.fish&&s.h.split(' ').includes(h)&&ft>=s.f[0]&&ft<=s.f[1]&&[...s.r].some(c=>REGCODE[c]===reg)).flatMap(s=>s.g==='fungi'||s.g==='poison'?[s]:[s,s,s])}return W.length?W[Math.floor(u*W.length)]:null}
function growTrees(c){const r=rng(c.ix*73856093^c.iz*19349663^hash(AREA)),{N,S,HALF}=WORLD,add=(k,x,z,sc,rot,t,dy)=>(c.k[k]=c.k[k]||[]).push(x,heightAt(x,z)+dy,z,sc,rot,t);
 for(let i=0;i<150;i++){const x=c.x+(r()-.5)*64,z=c.z+(r()-.5)*64,u=r(),v=r(),w=r(),rt=r()*TAU,tn=.78+r()*.4,k=gridIx(x,z),h=HAB[GRID.hab[k]],f=GRID.forest[k];if(GRID.D[k]<2)continue;
  const p=h==='mont'||h==='sub'?.2+f*.75:h==='aspen'?.75:h==='river'?.10:h==='wet'?.05:h==='sage'?.0012+f*.8:h==='mead'?.004+f*.8:h==='alp'||h==='rock'?.004+f*.7:0;if(v>p)continue;const ft=FT(GRID.H[k]);if(ft>11000)continue;const key=treePick(h==='alp'||h==='rock'||(f>.4&&(h==='sage'||h==='mead'))?(ft<8400?'mont':'sub'):h,ft,u);if(!key)continue;const hi=smooth(9500,10900,ft);add(key,x,z,lerp(.62+w*.62,.24+w*.2,hi),rt,tn,-.12)}
 for(let i=0;i<26;i++){const x=c.x+(r()-.5)*64,z=c.z+(r()-.5)*64,k=gridIx(x,z),h=HAB[GRID.hab[k]],u=r(),w=r(),rt=r()*TAU;if(GRID.D[k]<1)continue;if(h==='rock'&&u<.5||h==='alp'&&u<.22||h==='mead'&&u<.03||h==='river'&&u<.05)add('boulder',x,z,.25+Math.pow(w,3)*2,rt,.85+w*.3,0);else if((h==='mont'||h==='sub')&&u<.07)add('log',x,z,.8+w*.5,rt,1,0)}
 for(const k in c.k)c.n=Math.max(c.n||0,c.k[k].length)}
function growPlants(c){c.low=1;const r=rng(c.ix*83492791^c.iz*2654435761^hash(AREA)+7);
 for(let i=0;i<4;i++){const x=c.x+(r()-.5)*56,z=c.z+(r()-.5)*56,k=gridIx(x,z);if(GRID.D[k]<2.5||GRID.hab[k]===0)continue;const s=plantPick(HAB[GRID.hab[k]],FT(GRID.H[k]),r());if(!s)continue;const R=REC[s.k],woody=R.kind==='shr'||R.kind==='con',n=s.g==='fungi'?3:woody?(R.h<.3?9:5):R.h>.9?6:11,sp=woody?7:R.h<.25?3.2:5.5;for(let j=0;j<n;j++){const a=r()*TAU,d=j?sp*Math.sqrt(r()):0,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;(c.k[s.k]=c.k[s.k]||[]).push(X,heightAt(X,Z),Z,sizeOf(s)*(.78+r()*.4),r()*TAU,.88+r()*.24)}}
 for(let i=0;i<60;i++){const x=c.x+(r()-.5)*64,z=c.z+(r()-.5)*64,k=gridIx(x,z),u=r();if(GRID.hab[k]===3&&GRID.D[k]>2)(c.k.sagebrush=c.k.sagebrush||[]).push(x,heightAt(x,z),z,.5+u*.65,r()*TAU,.85+r()*.3)}}
