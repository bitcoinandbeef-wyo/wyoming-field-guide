import re,glob,base64,json,os,struct
W='/root/w/'
def ch(b):
  p=12;o=[]
  while p+8<=len(b):
    n=struct.unpack('<I',b[p+4:p+8])[0];o.append((b[p:p+4],b[p+8:p+8+n]));p+=8+n+(n&1)
  return o
def c(t,d):return t+struct.pack('<I',len(d))+d+(b'\0' if len(d)&1 else b'')
u24=lambda n:struct.pack('<I',n)[:3]
def anim(L):
  V=[]
  for b in L:
    v=[d for t,d in ch(b) if t==b'VP8 '];assert len(v)==1;v=v[0];assert v[3:6]==b'\x9d\x01\x2a'
    w,h=(x&16383 for x in struct.unpack('<HH',v[6:10]));V.append((v,w,h))
  X=b'\x02\0\0\0'+u24(max(v[1] for v in V)-1)+u24(max(v[2] for v in V)-1)
  o=b'WEBP'+c(b'VP8X',X)+c(b'ANIM',b'\xff\xff\xff\xff\0\0')
  for v,w,h in V:o+=c(b'ANMF',u24(0)+u24(0)+u24(w-1)+u24(h-1)+u24(1500)+b'\x02'+c(b'VP8 ',v))
  return b'RIFF'+struct.pack('<I',len(o))+o
dec=lambda u:base64.b64decode(u.split(',')[1])
G=open(W+'gallery.js').read();a=G.index('=')+1;G=json.loads(G[a:G.index('};\n',a)+1])
for f in glob.glob(W+'gallery/*.js'):
  k=os.path.basename(f)[:-3];P={m[1]:json.loads(m[2]) for m in re.finditer(r'GPACK\.(\w+)=(\{.*?\});?',open(f).read())}
  want=[(q,i) for q in G for i,e in enumerate(G[q]) if e.get('p') and (('fish' if e['p']=='fish' else q)==k)]
  assert sorted(want)==sorted((q,int(i)) for q in P for i in P[q]),(k,want,[(q,list(P[q])) for q in P])
  open(W+f'gallery/{k}.webp','wb').write(anim([dec(P[q][str(i)]) for q,i in want]));os.remove(f)
for f in glob.glob(W+'terrain/*.js'):
  s=open(f).read();m=re.search(r",p:'([^']+)',q:'([^']+)'\}",s);assert m
  open(f[:-3]+'.webp','wb').write(anim([dec(m[1]),dec(m[2])]));open(f,'w').write(s[:m.start()]+'}'+s[m.end():])
for f in glob.glob(W+'plumage/*.js'):
  s=open(f).read();open(f[:-3]+'.webp','wb').write(dec(re.search(r"[\"'](data:[^\"']+)",s)[1]));os.remove(f)
s=open(W+'textures.js').read();print(re.sub(r'[A-Za-z0-9+/=]{200,}','#',s))
L=[dec(re.search(k+r"\"?\s*:\s*[\"'](data:[^\"']+)",s)[1]) for k in('leaf','alpha','mat','sky')]
open(W+'textures.webp','wb').write(anim(L));os.remove(W+'textures.js')
