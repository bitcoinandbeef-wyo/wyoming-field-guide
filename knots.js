/* Knots drawn from one line each. p: points the rope runs through [x,y,front]; front -1 = behind the pole.
   x: over (o) or under (u) at each crossing, in the order the rope meets them, checked when drawn.
   at: how much of the rope is tied at each step (0 to 1 along each rope). */
var KNOTS=[
{id:'eight',t:'Figure eight loop',use:'A strong fixed loop you can check at a glance: bear hangs, tying in, hauling.',w:15,box:[400,420],
 ropes:[{c:0,p:[[200,418],[200,350],[196,260],[232,205],[262,150],[200,78],[138,140],[190,215],[258,285],[205,338],[140,290],[165,215],[196,150],[200,90],[200,6]],x:'uouououo'}],at:[.12,.52,.74,1],
 st:['Leave a long tail.','Make a loop, passing the end behind the long rope.','Bring the end back across the front of the long rope.','Take the end up through the first loop from behind. It now looks like an 8. Tie it with a doubled rope for a fixed loop, or follow the same path back with the end after passing it round a tree.'],
 chk:'Two strands lie side by side the whole way with no crossing between them. Leave a tail as long as your hand.'},
{id:'bowline',t:'Bowline',use:'A loop that will not slip and still unties after a load: ridge line to tree, bear bag, rescue loop.',w:15,box:[400,440],
 ropes:[{c:0,p:[[200,4],[200,64],[206,118],[250,176],[202,232],[148,180],[200,112],[270,130],[330,240],[270,392],[150,404],[96,330],[140,268],[186,222],[176,140],[150,78],[200,44],[246,74],[232,150],[218,236],[218,318]],x:'ouuoououuouoou'}],at:[.12,.36,.72,.86,1],
 st:['Hold the long rope in one hand.','Make a small loop with the end side lying on top. This is the rabbit hole.','Pass the end round the tree or ring and up through the hole from below.','Take it round behind the long rope. The rabbit runs round the tree.','Send it back down the hole. Hold the end with the loop and pull the long rope tight.'],
 chk:'The short end finishes inside the big loop. Leave a tail of ten rope widths and add a stopper knot if it will flap.'},
{id:'clove',t:'Clove hitch',use:'Quick grip on a pole: start of a lashing, trekking pole tarps.',w:16,box:[400,340],pole:'h',py:[95,215],
 ropes:[{c:0,p:[[205,338],[202,260],[194,155],[176,92],[168,84,-1],[142,155,-1],[118,220,-1],[126,226],[205,155],[270,96],[280,88,-1],[266,155,-1],[250,216,-1],[243,224],[228,155],[214,92],[208,4]],x:'uoou'}],at:[.22,.62,1],
 st:['Take the end up across the front of the pole and down behind.','Cross over the first turn, up the front again, and down behind.','Tuck the end under the crossing strand and pull both ends.'],
 chk:'Two turns lie side by side under one diagonal. It can roll on a smooth pole, so finish with a half hitch on anything that matters.'},
{id:'halfh',t:'Round turn and two half hitches',use:'Tie off to a tree or ring, even while the rope is pulling.',w:15,box:[400,440],pole:'h',py:[60,140],
 ropes:[{c:0,p:[[165,438],[165,330],[165,220],[165,150],[168,100],[172,56],[178,54,-1],[190,100,-1],[202,142,-1],[208,146],[214,100],[220,56],[226,54,-1],[238,100,-1],[250,142,-1],[266,180],[256,238],[165,262],[112,276],[92,246],[120,218],[165,214],[206,206],[222,226],[200,262],[165,290],[112,330],[96,356],[124,374],[165,366],[214,352],[228,326],[204,312],[165,312],[60,298]],x:'ouuuououooouou'}],at:[.42,.66,.86,1],
 st:['Wrap the rope twice round the tree. The turns hold the load while you tie.','Pass the end over the long rope, round behind it, and out through the gap above.','Cross down over that turn, go round again, and tuck the end under.','Snug the two hitches against each other.'],
 chk:'Both half hitches run the same way, so together they look like a clove hitch on the rope.'},
{id:'taut',t:'Taut-line hitch',use:'A loop you can slide to tighten a tent or tarp line.',w:13,box:[440,330],peg:[388,150],
 ropes:[{c:0,p:[[4,150],[120,150],[300,150],[356,136],[390,110],[428,150],[390,192],[300,240],[222,244],[202,205],[210,150],[218,104],[222,100,-1],[230,150,-1],[240,200,-1],[246,204],[252,150],[258,104],[262,100,-1],[270,150,-1],[280,200,-1],[276,214],[214,170],[150,104],[138,106,-1],[132,150,-1],[136,198,-1],[146,202],[170,150],[186,104],[196,50]],x:'uuuuuouoooooou'}],at:[.4,.58,.72,.9,1],
 st:['Take the line round the peg and back beside itself.','Wrap the end round the long line once, inside the loop.','Wrap a second time, moving toward the peg.','Bring the end back over both wraps and pass it round the line outside the loop.','Tuck it under itself and snug it up. Slide the knot to tighten the line.'],
 chk:'Two wraps inside the loop, one outside. It slips on very slick cord: add a third wrap.'},
{id:'trucker',t:'Trucker’s hitch',use:'Pull a ridge line or a load really tight.',w:13,box:[400,470],peg:[256,388],
 ropes:[{c:0,p:[[200,4],[196,50],[212,82],[258,128],[206,186],[146,134],[200,76],[272,70],[338,104],[326,146],[284,148],[238,140],[202,162],[172,208],[142,270],[176,326],[220,302],[230,250],[222,200],[232,166],[272,170],[330,186],[336,280],[304,372],[256,432],[208,398],[202,340],[194,290],[160,250],[104,262],[74,340],[66,464]],x:'uoouuououoouuo'}],at:[.24,.6,.82,1],
 st:['In the long line, make a small loop.','Push a fold of the rope through it to make a slip loop.','Take the end round the peg or tree and up through the slip loop from behind.','Pull down hard. Pinch the bend and finish with two half hitches.'],
 chk:'The slip loop must be made on the load side so it tightens under pull and falls apart when you are done.'},
{id:'sheet',t:'Sheet bend',use:'Join two ropes, even of different thickness, or tie a line to a tarp corner with no grommet.',w:16,box:[440,300],
 ropes:[{c:0,p:[[70,92],[150,96],[230,98],[292,122],[292,176],[230,200],[150,202],[4,204]],x:'ouuouo'},{c:1,p:[[436,150],[340,150],[262,146],[212,104],[180,54],[140,60],[122,150],[142,248],[180,246],[206,196],[236,140],[256,92],[270,40]],x:'uoouuouo'}],at:[.45,.62,.86,1],
 st:['Fold the end of the thicker rope into a U.','Bring the other rope up through the U from below.','Take it round behind both legs of the U.','Tuck it under itself, on top of the U, and pull tight.'],
 chk:'Both short ends come out on the same side. Leave long tails: it can work loose with no load on it.'},
{id:'timber',t:'Timber hitch',use:'Drag a log or start a lashing. It grips harder the more you pull.',w:13,box:[420,400],pole:'h',py:[90,232],
 ropes:[{c:0,p:[[10,396],[60,340],[104,290],[140,236],[150,214,-1],[205,150,-1],[250,100,-1],[262,96],[274,104],[242,150],[208,208],[172,262],[116,302],[62,300],[58,262],[104,254],[162,244],[172,222],[206,232],[208,190],[242,184],[238,142],[272,136],[262,98],[304,70]],x:'uoouououoouuououou'}],at:[.45,.66,.82,1],
 st:['Pass the rope round the log.','Take the end round the long rope to make a small eye.','Twist the end round its own part.','Twist three or four times along the log and pull the long rope to lock it.'],
 chk:'At least three twists, all lying against the log. It holds only while there is a pull on it.'},
{id:'reef',t:'Square knot',use:'Tie a bandage or a bundle. Never to join ropes that hold a load.',w:16,box:[440,300],
 ropes:[{c:0,p:[[4,118],[90,122],[160,128],[220,104],[270,96],[304,150],[270,204],[220,196],[160,172],[90,178],[4,182]],x:'uouuou'},{c:1,p:[[436,118],[350,122],[280,128],[220,104],[170,96],[136,150],[170,204],[220,196],[280,172],[350,178],[436,182]],x:'ouoouo'}],at:[1,1],
 st:['Right over left and under.','Left over right and under. Pull both sides evenly.'],
 chk:'Two folds lock together with both strands of each side lying together. If they stick out at right angles you have a granny knot: do it again.'},
{id:'clinch',t:'Improved clinch knot',use:'Tie fishing line to a fly, lure or hook.',w:7,box:[440,300],hook:[352,150],
 ropes:[{c:0,p:[[4,150],[90,150],[240,150],[330,148],[360,152],[348,176],[318,180],[300,166],[290,134],[276,134,-1],[264,150,-1],[258,168],[246,150],[238,132],[226,132,-1],[212,150,-1],[206,168],[194,150],[186,132],[174,132,-1],[160,150,-1],[154,168],[142,150],[134,132],[122,130,-1],[110,150,-1],[104,168],[92,150],[88,100],[150,56],[270,54],[326,96],[334,142,-1],[332,154,-1],[324,164],[312,150],[292,90],[268,16]],x:'uuuuuuooooooou'}],at:[.36,.7,.9,1],
 st:['Thread the line through the eye of the hook.','Wrap the end five times round the line.','Pass the end back through the small gap beside the eye.','Then tuck it through the big loop you just made. Wet it, pull slowly until the wraps seat, and trim.'],
 chk:'The wraps lie in neat coils with none crossing. If it squeaks or curls, cut it and tie again.'}
];
/* smooth curve through the points; front/behind is held from point to point */
function ropeLine(p,q=14){const P=[],n=p.length-1,g=i=>p[Math.max(0,Math.min(n,i))];for(let i=0;i<n;i++)for(let j=0;j<q;j++){const t=j/q,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),h=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);P.push([h(0),h(1),b[2]||1])}P.push([p[n][0],p[n][1],p[n][2]||1]);return P}
/* every place two strands cross: [rope, position, rope, position] with a rule for which is on top */
function knotData(K){if(K.data)return K.data;const L=K.ropes.map(r=>ropeLine(r.p)),X=[];
 const seg=(a,b,c,d)=>{const rx=b[0]-a[0],ry=b[1]-a[1],sx=d[0]-c[0],sy=d[1]-c[1],m=rx*sy-ry*sx;if(Math.abs(m)<1e-9)return null;const t=((c[0]-a[0])*sy-(c[1]-a[1])*sx)/m,u=((c[0]-a[0])*ry-(c[1]-a[1])*rx)/m;return t>=0&&t<1&&u>=0&&u<1?[t,u]:null};
 for(let r=0;r<L.length;r++)for(let s=r;s<L.length;s++)for(let i=0;i<L[r].length-1;i++)for(let j=s===r?i+2:0;j<L[s].length-1;j++){const h=seg(L[r][i],L[r][i+1],L[s][j],L[s][j+1]);if(h)X.push({r,a:i+h[0],s,b:j+h[1],za:L[r][i][2],zb:L[s][j][2]})}
 const V=[];X.forEach((x,i)=>{V.push({r:x.r,t:x.a,x:i,e:0},{r:x.s,t:x.b,x:i,e:1})});V.sort((a,b)=>a.r-b.r||a.t-b.t);
 const err=[];const cur=K.ropes.map(()=>0);for(const v of V){const x=X[v.x],own=v.e?x.zb:x.za,oth=v.e?x.za:x.zb;const S=K.ropes[v.r].x;let o=null;if(own!==oth)o=own>oth;else if(S&&S!=='?')o=S[cur[v.r]++]==='o';else if(S==='?'&&K.ov)o=K.ov[v.x]==null?null:(K.ov[v.x]===v.e);if(o!=null){const top=o?v.e:1-v.e;if(x.top!=null&&x.top!==top)err.push(v.x);x.top=top}}
 X.forEach((x,i)=>{if(x.top==null){x.top=1;err.push('?'+i)}});return K.data={L,X,V,err,used:cur}}
/* draw a knot with the first part f (0 to 1) of its rope tied */
function knotSVG(K,f,id){const D=knotData(K),W=K.w,N='http://www.w3.org/2000/svg',mk=(t,a)=>{const e=document.createElementNS(N,t);for(const k in a)e.setAttribute(k,a[k]);return e};
 const g=mk('svg',{viewBox:'0 0 '+K.box.join(' '),role:'img','aria-label':K.t+', how the rope runs',class:'knot'}),COL=[['#5b2f12','#e0a24a','#f6d394'],['#17394a','#5fa9c4','#b5dfec']];
 const cut=D.L.map((l,i)=>{const n=l.length-1;if(D.L.length===1)return n*f;const a=i===0?Math.min(1,f/.45):Math.max(0,(f-.45)/.55);return K.id==='reef'?n:n*a});
 const pts=(r,a,b)=>{const L=D.L[r],o=[],at=t=>{const i=Math.min(L.length-2,Math.floor(t)),u=t-i;return[(L[i][0]+(L[i+1][0]-L[i][0])*u).toFixed(1),(L[i][1]+(L[i+1][1]-L[i][1])*u).toFixed(1)]};if(b<=a)return null;o.push(at(a));for(let i=Math.floor(a)+1;i<b;i++)o.push([L[i][0].toFixed(1),L[i][1].toFixed(1)]);o.push(at(b));return'M'+o.map(p=>p.join(' ')).join('L')};
 const draw=(r,a,b,round)=>{const d=pts(r,Math.max(0,a),Math.min(cut[r],b));if(!d)return;const c=COL[K.ropes[r].c];for(const[w,s]of[[W+5,c[0]],[W,c[1]],[W*.28,c[2]]])g.append(mk('path',{d,fill:'none',stroke:s,'stroke-width':w,'stroke-linecap':round?'round':'butt','stroke-linejoin':'round',...(w<W?{'stroke-dasharray':(W*.55)+' '+(W*.5),opacity:.75}:{})}))};
 const runs=z=>D.L.forEach((L,r)=>{let s=-1;for(let i=0;i<=L.length;i++){const m=i<L.length&&(L[i][2]>0)===(z>0);if(m&&s<0)s=i;if(!m&&s>=0){draw(r,s,Math.min(i,L.length-1),true);s=-1}}});
 runs(-1);
 if(K.pole)g.append(mk('rect',{x:-10,y:K.py[0],width:K.box[0]+20,height:K.py[1]-K.py[0],rx:10,fill:'#7d6347',stroke:'#3c2a18','stroke-width':3}),mk('path',{d:`M0 ${K.py[0]+22}H${K.box[0]}M0 ${K.py[1]-26}H${K.box[0]}`,stroke:'#5f4932','stroke-width':3,fill:'none','stroke-dasharray':'60 22 26 14'}));
 if(K.peg)g.append(mk('circle',{cx:K.peg[0],cy:K.peg[1],r:20,fill:'#8a6b4a',stroke:'#3c2a18','stroke-width':3}));
 if(K.hook)g.append(mk('path',{d:`M${K.hook[0]+6} 150H430`,stroke:'#c9d2d6','stroke-width':8,fill:'none'}),mk('ellipse',{cx:K.hook[0]-4,cy:150,rx:17,ry:13,fill:'none',stroke:'#c9d2d6','stroke-width':7}));
  runs(1);const B=W*.95,ln=(r,t)=>{const L=D.L[r],i=Math.min(L.length-2,Math.floor(t));return Math.max(.6,Math.hypot(L[i+1][0]-L[i][0],L[i+1][1]-L[i][1]))};
 
 for(const x of D.X){if(x.za<0||x.zb<0)continue;const[r,t]=x.top?[x.s,x.b]:[x.r,x.a],[r2,t2]=x.top?[x.r,x.a]:[x.s,x.b];if(t>cut[r]||t2>cut[r2])continue;const h=B/ln(r,t);draw(r,t-h,t+h,false)}
 D.L.forEach((L,r)=>{const i=Math.floor(cut[r]);if(cut[r]>0&&i<L.length){const p=L[Math.min(L.length-1,i)];g.append(mk('circle',{cx:p[0],cy:p[1],r:W*.62,fill:'#fff4dc',stroke:COL[K.ropes[r].c][0],'stroke-width':2.5}))}});
 return g}
