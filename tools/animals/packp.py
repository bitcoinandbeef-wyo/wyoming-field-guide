import json,base64,os,io,re
from PIL import Image,ImageOps
W='/root/w/';p=W+'gallery.js';s=open(p).read();a=s.index('=')+1;z=s.index('};\n',a)+1;G=json.loads(s[a:z]);tail=s[z:]
uri=lambda x:'data:image/webp;base64,'+base64.b64encode(x).decode()
M=json.load(open('/root/work/pph.json'))
def au(a):
    a=re.sub(r'\s*https?://\S+','',a);m=re.match(r'This image was created by user (.*?)(?: at Mush.*)?$',a)
    if m:a=re.sub(r' at (M\w*)?$','',m[1])+' (Mushroom Observer)'
    return a.strip() or 'see source'
for L in list(M.values())+list(G.values()):
    for e in L:e['a']=au(e['a'])
first=dict(burdock=1,wyethbiscuit=2,alumroot=3,arrowhead=2)
for k in M:
    L=[dict(e,_=open(f'/root/work/pph/{k}-{i}.webp','rb').read()) for i,e in enumerate(M[k])];i=first.get(k,0);L=[L[i]]+L[:i]+L[i+1:]
    P={}
    for i,e in enumerate(L):
        d=e.pop('_')
        if not e.get('g'):e.pop('g',None)
        if not e.get('a'):e['a']='see source'
        if i==0:open(f'{W}gallery/{k}-0.webp','wb').write(d)
        else:P[i]=uri(d);e['p']=1
    open(f'{W}gallery/{k}.js','w').write(f'GPACK.{k}='+json.dumps(P,separators=(',',':')));G[k]=L
# pack every remaining loose species: frees file slots
n=0
for k in G:
    if k in M or os.path.exists(f'{W}gallery/{k}.js') or 1:continue
    P={}
    for i,e in enumerate(G[k]):
        if i==0:continue
        f=f'{W}gallery/{k}-{i}.webp';P[i]=uri(open(f,'rb').read());os.remove(f);e['p']=1
    if P:open(f'{W}gallery/{k}.js','w').write(f'GPACK.{k}='+json.dumps(P,separators=(',',':')));n+=1
open(p,'w').write(s[:a]+json.dumps(G,ensure_ascii=False,separators=(',',':'))+tail)
# thumbnails: 12 across, now 14 rows
q=W+'photos.js';t=open(q).read();a=t.index('var PHOTOS=')+11;z=t.index('};',a)+1;PH=json.loads(t[a:z]);T=Image.open(W+'photos/thumbs.webp').convert('RGB');c=T.width//12;print(T.size,c,len(PH));N=Image.new('RGB',(T.width,c*17));N.paste(T,(0,0))
crop={}
for k in M:
    if k not in PH:PH[k]={x:G[k][0][x] for x in('f','a','l','w','h')}
    i=list(PH).index(k);im=Image.open(f'{W}gallery/{k}-0.webp').convert('RGB');N.paste(ImageOps.fit(im,(c,c),Image.LANCZOS,centering=crop.get(k,(.5,.45))),(i%12*c,i//12*c))
N.save(W+'photos/thumbs.webp',quality=82,method=6);open(q,'w').write(t[:a]+json.dumps(PH,ensure_ascii=False,separators=(',',':'))+t[z:]);N.save('/tmp/th.jpg');print(n,len(PH),sum(map(len,G.values())))
