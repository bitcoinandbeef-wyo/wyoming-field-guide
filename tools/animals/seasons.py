import struct,json,base64,os
from PIL import Image,ImageDraw,ImageOps
import io
W='/root/w/';d=open('/mnt/user-data/uploads/Downloads/whcphoto-seasons.bin','rb').read();n=struct.unpack('<I',d[:4])[0];I=json.loads(d[4:4+n]);b=4+n
p=W+'gallery.js';s=open(p).read();a=s.index('=')+1;z=s.index('};\n',a)+1;G=json.loads(s[a:z]);tail=s[z:]
uri=lambda x:'data:image/webp;base64,'+base64.b64encode(x).decode()
ks=[];o=Image.new('RGB',(8*240,6*210));dr=ImageDraw.Draw(o)
for j,x in enumerate(sorted(I,key=lambda x:x['i'])):
    data=d[b+x['o']:b+x['o']+x['s']];k=x['k']
    G[k].append(dict(f=x['f'],a=x['a'],l=x['l'],t=x['t'],w=x['w'],h=x['h'],g=x['g'],_=data));ks.append(k)
    im=ImageOps.contain(Image.open(io.BytesIO(data)).convert('RGB'),(236,186));o.paste(im,(j%8*240,j//8*210));dr.text((j%8*240+2,j//8*210+188),f"{k} {x['g']} {x['t']}"[:40],fill='white')
o.save('/tmp/se.jpg')
for k in set(ks):
    P={}
    for i,x in enumerate(G[k]):
        if i==0: x.pop('p',None);continue
        raw=x.pop('_',None)
        if raw is None: f=f'{W}gallery/{k}-{i}.webp';raw=open(f,'rb').read();os.remove(f)
        P[i]=uri(raw);x['p']=1
    open(f'{W}gallery/{k}.js','w').write(f'GPACK.{k}='+json.dumps(P,separators=(',',':')))
open(p,'w').write(s[:a]+json.dumps(G,ensure_ascii=False,separators=(',',':'))+tail)
print(len(set(ks)),sum(map(len,G.values())),sorted(set(ks)))
