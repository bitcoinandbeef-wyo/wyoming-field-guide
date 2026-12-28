const fs=require('fs'),zlib=require('zlib'),{A}=require('./animals.js');fs.mkdirSync('/root/w/mammals',{recursive:true});
const pack=M=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of M.P)for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],p[a]);hi[a]=Math.max(hi[a],p[a])}
 /* order vertices by first use, then drop hidden or degenerate faces */
 const map=new Map(),O=[],I=[];for(let i=0;i<M.I.length;i+=3){const t=[M.I[i],M.I[i+1],M.I[i+2]];if(t[0]===t[1]||t[1]===t[2]||t[0]===t[2])continue;for(const v of t){let q=map.get(v);if(q===undefined){q=O.length;map.set(v,q);O.push(v)}I.push(q)}}
 const n=O.length,w=n>65535?4:2,cols=[];/* planes compress better */const f=new Uint8Array(n*12);for(let a=0;a<3;a++){let pv=0;for(let i=0;i<n;i++){const q=Math.round((M.P[O[i]][a]-lo[a])/(hi[a]-lo[a]||1)*4095),d=(q-pv)&65535;pv=q;f[a*2*n+i]=d&255;f[(a*2+1)*n+i]=d>>8}}
 for(let a=0;a<2;a++)for(let i=0;i<n;i++){let[x,y,z]=M.N[O[i]];const s=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=s;y/=s;if(z<0){const X=(1-Math.abs(y))*(x>=0?1:-1),Y=(1-Math.abs(x))*(y>=0?1:-1);x=X;y=Y}f[(6+a)*n+i]=Math.round(((a?y:x)*.5+.5)*62)*4}
 for(let a=0;a<3;a++){let pv=0;for(let i=0;i<n;i++){const q=Math.round(M.C[O[i]][a]/4);f[(8+a)*n+i]=(q-pv)&255;pv=q}}for(let i=0;i<n;i++)f[11*n+i]=M.part[O[i]];
 const J=new Uint8Array(I.length*2);let hw=0;for(let i=0;i<I.length;i++){const d=hw-I[i];if(d===0)hw++;J[i]=d&255;J[I.length+i]=d>>8}
 return{b:zlib.gzipSync(Buffer.concat([Buffer.from(f),Buffer.from(J)]),{level:9}),n,t:I.length,lo,hi}};
const J=[];for(const k in A){J.push([k,'stand','']);if(['elk','muledeer','pronghorn','moose','bison','bighorn','mtngoat','blackbear','grizzly'].includes(k))J.push([k,'graze','graze']);if(k==='hare'||k==='jackrabbit')J.push([k,'white','white'])}
const LOW={},HI={};let sz=[0,0];const r3=a=>a.map(x=>+x.toFixed(5));
for(const[k,p,v]of J)for(const d of[1,2]){const small=!A[k]||A[k](p,1).L<.7,L=A[k](p,1).L,res=d===2?(v==='graze'?56:k==='porcupine'?64:72):(small?34:38),c=L/res,M=A[k](p,c).build(c),q=pack(M);sz[d-1]+=q.b.length;(d===1?LOW:(HI[k]||(HI[k]={})))[d===1?k+(v?'_'+v:''):v]=[q.n,q.t,r3(q.lo),r3(q.hi),q.b.toString('base64')]}
fs.writeFileSync('/root/w/mammals/low.js','MAMMESH('+JSON.stringify(LOW)+',1)');const ks=Object.keys(HI),G=[ks.slice(0,4),ks.slice(4,7),ks.slice(7,10),ks.slice(10,18),ks.slice(18)];const idx={};G.forEach((g,i)=>{const o={};for(const k of g){idx[k]=i;for(const v in HI[k])o[k+(v?'_'+v:'')]=HI[k][v]}fs.writeFileSync('/root/w/mammals/high'+i+'.js','MAMMESH('+JSON.stringify(o)+',2)')});console.log(sz,JSON.stringify(idx));
