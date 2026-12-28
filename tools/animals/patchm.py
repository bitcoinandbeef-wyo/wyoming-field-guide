import re
W='/root/w/'
def sub(fn,L):
    s=open(W+fn).read()
    for a,b in L:
        assert s.count(a)>=1,(fn,a[:90]); s=s.replace(a,b,1)
    open(W+fn,'w').write(s)
sub('world.js',[
 ("if(s.g==='bird')continue;","if(s.g==='bird'||s.mam)continue;"),
 (" step&&step(1)}"," placeMams();step&&step(1)}"),
 ("s.g!=='bird'&&s.k!=='sagebrush'","s.g!=='bird'&&!s.mam&&s.k!=='sagebrush'")])
sub('engine.js',[
 ("uniform float uTime,uSway,uH,uFlap,uBank,uBark;out vec3 w;","uniform float uTime,uSway,uH,uFlap,uBank,uBark,uGz;uniform vec4 uGait;out vec3 w;"),
 (" vec3 q=p,m=n;if(part==5"," vec3 q=p,m=n;if(uGait.w>0.){if(part==8&&uGz<0.&&p.y>uGait.w*1.2){gl_Position=vec4(2.,2.,2.,1.);return;}float z=abs(uGz),a=uGait.y*smoothstep(1.,.85,abs(p.z)/z),r=uGait.x+(p.x*p.z>0.?0.:3.1416),h=clamp(1.-p.y/uGait.w,0.,1.);q.z+=a*h*sin(r);q.y+=a*.45*h*max(0.,cos(r));float c=cos(uGait.z),d=sin(uGait.z);q=vec3(q.x,q.y*c+q.z*d,q.z*c-q.y*d);m=vec3(m.x,m.y*c+m.z*d,m.z*c-m.y*d);}\n if(part==5"),
 ("}else gl=prt==9?2.2:.22;}","}else if(prt==11){vec3 a=abs(ln),q=lp/uBS;vec2 f=a.y>.62?q.xz:a.z>.72?q.xy:vec2(q.y,q.z);float t=dot(texture(uMat,vec3(f*vec2(4.6,.75),4.)).rgb,vec3(.33))*2.28,s=dot(texture(uMat,vec3(f*vec2(11.,1.6),1.)).rgb,vec3(.33))*2.28;c0*=clamp(mix(1.,t*s,.62),.45,1.5)*mix(.62,1.,smoothstep(-.95,.15,ln.y));gl=.03+.10*pow(1.-max(0.,dot(n,v)),3.);}else gl=prt==9?2.2:.22;}"),
])
sub('app.js',[
 ("fungi:'Fungi',bird:'Birds',poison:'Poisonous'}","fungi:'Fungi',bird:'Birds',big:'Big game',small:'Small mammals',poison:'Poisonous'}"),
 ("bird:'Bird',poison:'Poisonous plant'}","bird:'Bird',big:'Big game animal',small:'Small mammal',poison:'Poisonous plant'}"),
 ("game:['cool','Game bird: licence and season required']}","game:['cool','Game bird: licence and season required'],biggame:['cool','Big game: watch from 25 yards or more'],trophy:['bad','Dangerous if crowded: keep your distance'],grizzly:['bad','Threatened species: stay 100 yards away'],smallgame:['cool','Small game: licence and season required'],furbearer:['cool','Furbearer: licence and season required'],predatory:['cool','Watch only: do not feed'],protmam:['cool','Watch only: protected by law'],nongame:['cool','Watch only: do not feed']}"),
 ("function birdAt(b,t){const B=BIRD[b.k]","function birdAt(b,t){if(b.mam)return mamAt(b,t);const B=BIRD[b.k]"),
 ("const birdScale=b=>","const lenOf=k=>BIRD[k]?BIRD[k].l:BYM[k].len*.62,birdScale=b=>b.mam?mamScale(b):"),
 ("g.k!=='x'","g.k!=='x'") if False else ("  gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(Q.sh2)sm2=wideShadow(L)}","  mams(u,t,null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(Q.sh2)sm2=wideShadow(L)}"),
 ("if(!mirror)birds(u,t,P)}","if(!mirror){birds(u,t,P);mams(u,t,P)}}"),
 ("/* ---------- close-up window ---------- */","""/* Mammals: P is the view for the main picture, or nothing when drawing their shadows */
function mams(u,t,P){const one=new Float32Array(6);if(P){gl.uniform1f(u.uSnowC,0)}const lim=P?1:0;let n=0;
 for(const b of MAMS){const dx=b.x-S.x,dz=b.z-S.z,I=MAMI[b.k],s=mamScale(b),far=P?Math.min(900,(I[0]>.65?420:60+I[0]*260)*62/S.fov):I[0]>.3?55:18;if(dx*dx+dz*dz>(far+12)*(far+12)||!mamHere(b,S.month))continue;const q=mamAt(b,t);q.d=Math.hypot(q.x-S.x,q.y-S.y,q.z-S.z);if(q.d>far||P&&!inView(P,q.x,q.y+I[0]*.6,q.z,I[0]*2.2))continue;
  const m=mamMesh(b.k,mamCoat(b.k,S.month)||(b.graze&&I[5]?'graze':''),1);if(!m)continue;const A=BYM[b.k].ant;q.bare=A&&(!b.male||!inR(A,S.month));q.b=b;q.s=s;if(P)S.birds.push(q);one.set([q.x,q.y,q.z,s,q.rot,.92+b.seed*.16]);gl.bindBuffer(gl.ARRAY_BUFFER,GL.one);gl.bufferData(gl.ARRAY_BUFFER,one,gl.DYNAMIC_DRAW);bindInst(m,GL.one,0);drawMam(u,m,b.k,q);n++}
 gl.uniform4f(u.uGait,0,0,0,0)}
/* ---------- close-up window ---------- */"""),
 ("const m=getMesh(k,R.tree&&!vw?1:2,vw,true);if(!spin.drag","const M0=BY[k].mam,m=M0?mamMesh(k,v==='graze'||v==='white'?v:'',2):getMesh(k,R.tree&&!vw?1:2,vw,true);if(!m){gl.disable(gl.SCISSOR_TEST);return}if(!spin.drag"),
 ("const wide=BY[k].g==='bird'||","const wide=M0||BY[k].g==='bird'||"),
 ("const fr=v==='fruit',fl=v==='flower',aut=v==='fall',B=BY[k];drawGroup(","const fr=v==='fruit',fl=v==='flower',aut=v==='fall',B=BY[k];if(M0){drawMam(u,m,k,{});gl.uniform4f(u.uGait,0,0,0,0)}else drawGroup("),
 ("{const ok=HOMES[k].filter(a=>!regF||AREAS[a].r===regF),H=ok.length?ok:HOMES[k];","{const HK=s.mam&&s.fw&&(S.month>10||S.month<5)?HOMES_M[k][1]:HOMES[k],ok=HK.filter(a=>!regF||AREAS[a].r===regF),H=ok.length?ok:HK;"),
 ("let L=SITES[k].filter(q=>!regF||q.c===regF);if(!L.length)L=SITES[k];\n let msg='';if(!visible(k,S.month)||(snowHides(s)&&s.g!=='bird'))","let L=SITES[k].filter(q=>!regF||q.c===regF);if(!L.length)L=SITES[k];if(s.mam){const n=L.filter(q=>inYear(q.m,S.month));if(n.length)L=n}\n let msg='';if(!visible(k,S.month)||(snowHides(s)&&s.g!=='bird'&&!s.mam))"),
 ("if(s.g==='bird'){const b=q.b,p=birdAt(b,now),d=b.mode==='soar'","if(s.g==='bird'||s.mam){const b=q.b,p=birdAt(b,now),d=s.mam?Math.max(2.2,3.4+lenOf(k)*(s.g==='big'?8:3.6)):b.mode==='soar'"),
 ("else if(BIRD[k].l<.35)setZoom(30)","else if(lenOf(k)<.35)setZoom(30)"),
 ("S.follow=b;face(p.x,p.y,p.z);{const dd=Math.hypot(p.x-S.x,p.y-S.y,p.z-S.z),fz=2*Math.atan(BIRD[k].l*birdScale(b)*2.6/dd)","S.follow=b;face(p.x,p.y+lenOf(k)*.4*!!s.mam,p.z);{const dd=Math.hypot(p.x-S.x,p.y-S.y,p.z-S.z),fz=2*Math.atan(lenOf(k)*birdScale(b)*(s.mam?2.5:2.6)/dd)"),
 ("dx=q.x-S.x,dz=q.z-S.z,d=Math.hypot(dx,dz),ty=Math.atan2(dx,-dz),tp=Math.atan2(q.y-S.y,d)","dx=q.x-S.x,dz=q.z-S.z,d=Math.hypot(dx,dz),ty=Math.atan2(dx,-dz),tp=Math.atan2(q.y+(S.follow.mam?lenOf(S.follow.k)*.4:0)-S.y,d)"),
 ("h:BIRD[q.b.k].l*q.s,d:q.d,bird:q.b","h:(q.b.mam?MAMI[q.b.k][0]*1.15:BIRD[q.b.k].l)*q.s,d:q.d,bird:q.b"),
 ("function ready(s){return s.g==='bird'?","function ready(s){return s.mam?inR(s.act,S.month):s.g==='bird'?"),
 ("Math.floor(i/12)/11*100","Math.floor(i/12)/13*100"),
 ("s.g==='bird'?(ready(s)?'Here now':'')","s.g==='bird'||s.mam?(ready(s)?'Here now':s.mam&&!visible(s.k,S.month)?'Asleep':'')"),
 ("GROUP[s.g]).toLowerCase()","GROUP[s.g]+(s.mam?' animal mammal '+s.move[0]+' '+s.diet.join(' '):'')).toLowerCase()"),
 ("return[...v,['','3D standing'],['fly','3D in flight']];","return[...v,['','3D standing'],['fly','3D in flight']];if(s.mam){for(const[g,n]of[['W','Winter'],['Y','Young'],['T','Tracks and sign']])if(has(k,g))v.push(['p:'+g,n]);v.push(['','3D standing']);if(MAMI[k][5])v.push(['graze',s.k.endsWith('bear')||s.k==='grizzly'?'3D head down':'3D grazing']);if(s.white)v.push(['white','3D winter coat']);return v}"),
 ("spin.e=s.g==='fungi'?.24:","if(s.mam)spin.a=1.05;spin.e=s.g==='fungi'?.24:"),
 (" sec('How to identify it',s.id);"," if(s.mam){mamCard(s,sec);return done()}\n sec('How to identify it',s.id);"),
 (" $('#learn').textContent=S.learned.has(k)?'Learned':'Mark as learned';$('#learn').setAttribute('aria-pressed',S.learned.has(k));$('#acts').hidden=false;$('#scroll').scrollTop=0;filter();layout()}"," done();function done(){$('#learn').textContent=S.learned.has(k)?'Learned':'Mark as learned';$('#learn').setAttribute('aria-pressed',S.learned.has(k));$('#acts').hidden=false;$('#scroll').scrollTop=0;filter();layout()}}\nlet routeEl=null;\nfunction mamCard(s,sec){sec('Size',s.size);sec('How to identify it',s.id);sec('Do not confuse it with',s.like,'like');const m=sec('How it gets through the year: '+s.move[0].toLowerCase(),s.move[1]);routeEl=null;if(s.route)m.append(routeEl=routeMap(s,S.month,MONTH,el));\n const w=sec('When',s.when);w.append(calendar(s));const d=sec('What it eats','The season you are in is marked.');d.append(dietTable(s,S.month,el));\n sec('Tracks and sign',s.sign);const h=sec('Where',s.where);h.append(elev(s));h.append(el('p','habs',[...new Set((s.h+' '+(s.hw||'')).trim().split(' '))].map(x=>HABNAME[x]).join(', ')));\n sec('Staying safe',s.safe,'warn');sec('What it tells a forager',s.use);sec('The law',s.law)}"),
 ("const rows=s.g==='bird'?","const rows=s.mam?s.cal:s.g==='bird'?"),
 ("function elev(s){const lo=4500","function elev(s){if(s.fw){const w=el('div');for(const[n,f]of[['Summer',s.f],['Winter',s.fw]]){const e=elev({f});e.firstChild.prepend(n+': ');w.append(e)}return w}const lo=4500"),
 ("if(c)c.replaceWith(calendar(BY[S.sel]))}","if(c)c.replaceWith(calendar(BY[S.sel]));const d=document.querySelector('.diet');if(d)d.replaceWith(dietTable(BY[S.sel],m,el));if(routeEl&&routeEl.isConnected)routeEl.month(m)}"),
 ("for(const q of SITES[S.sel]){if(regF&&q.c!==regF)continue;","for(const q of SITES[S.sel]){if(regF&&q.c!==regF||q.m&&!inYear(q.m,S.month))continue;"),
 ("requestAnimationFrame(frame)}\nboot();","requestAnimationFrame(frame);wantMam(1)}\nboot();"),
])
