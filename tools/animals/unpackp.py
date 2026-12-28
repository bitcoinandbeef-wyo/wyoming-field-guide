import struct,json,io,os,hashlib
from PIL import Image,ImageDraw
b=open('/mnt/user-data/uploads/Downloads/whcphoto-plants3.bin','rb').read();n=struct.unpack('<I',b[:4])[0];J=json.loads(b[4:4+n]);o=4+n;os.makedirs('/root/work/pph',exist_ok=True);out={}
ths=[]
for e in J:
    d=b[o:o+e['s']];o+=e['s'];i=len(out.setdefault(e['k'],[]));p=f"/root/work/pph/{e['k']}-{i}.webp";open(p,'wb').write(d);im=Image.open(io.BytesIO(d)).convert('RGB');out[e['k']].append({x:e[x] for x in e if x not in('k','s','n')});im.thumbnail((230,170));ths.append((e['k'],i,e.get('g'),im))
json.dump(out,open('/root/work/pph.json','w'),ensure_ascii=False)
C=10;R=-(-len(ths)//C);S=Image.new('RGB',(C*234,R*190),'white');D=ImageDraw.Draw(S)
for q,(k,i,g,im) in enumerate(ths):
    x,y=q%C*234,q//C*190;S.paste(im,(x,y));D.text((x+2,y+174),f"{k}-{i} {g or ''}",fill=0)
S.save('/tmp/ms0.jpg',quality=80);print(o,len(b),len(ths))
for k in out:
    for i,e in enumerate(out[k]):print(k,i,e['g'],e['w'],e['h'],e['l'],'|',e['t'][:90],'|',e['a'][:25])
