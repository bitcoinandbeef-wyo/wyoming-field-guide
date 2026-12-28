# usage: gal.py [packdir]  builds gallery.js, gallery/*.webp, photos/*.jpg, thumbs
import json,struct,sys,glob,os,io,re
from PIL import Image,ImageOps
C=json.load(open('/mnt/user-data/uploads/Downloads/whcphoto-cand.json'));P=json.load(open('/root/work/picks.json'))
W='/root/w/';os.makedirs(W+'gallery',exist_ok=True);dim={};real=len(sys.argv)>1
if real:
    for f in sorted(glob.glob(sys.argv[1]+'/whcphoto-pack*.bin')):
        d=open(f,'rb').read();n=struct.unpack('<I',d[:4])[0];b=4+n
        for k,i,o,s,w,h in json.loads(d[4:b]):
            assert k in P and 0<=i<len(P[k]); open(f'{W}gallery/{k}-{i}.webp','wb').write(d[b+o:b+o+s]);dim[k,i]=(w,h)
else:
    import colorsys
    for a,(k,v) in enumerate(P.items()):
        for i,_ in enumerate(v):
            p=C[k][v[i][0]];s=1600/max(p['w'],p['h']);z=(round(p['w']*s),round(p['h']*s))
            im=Image.new('RGB',(z[0]//4,z[1]//4),tuple(int(255*x) for x in colorsys.hsv_to_rgb((a*.13+i*.2)%1,.4,.6)));im.resize(z).save(f'{W}gallery/{k}-{i}.webp',quality=30);dim[k,i]=z
G={k:[dict(f=C[k][i]['t'],a=C[k][i]['a'],l=C[k][i]['l'],t=t,w=dim[k,n][0],h=dim[k,n][1]) for n,(i,t) in enumerate(v)] for k,v in P.items()}
open(W+'gallery.js','w').write('/* Two to four openly licensed photos of each plant, tree and fungus: f file on Wikimedia Commons, a author, l licence, t what it shows. */\nconst GALLERY='+json.dumps(G,ensure_ascii=False,separators=(',',':'))+';\n')
print(sum(map(len,G.values())),'photos; no author:',[(k,i) for k in G for i,x in enumerate(G[k]) if not x['a']],set(x['l'] for v in G.values() for x in v))
if real:
    import subprocess;s=open(W+'photos.js').read();PH=json.loads(subprocess.check_output(['node','-e',s+';process.stdout.write(JSON.stringify(PHOTOS))']))
    th=Image.open(W+'photos/thumbs.webp').convert('RGB');c=th.width//12
    for n,k in enumerate(PH):
        if k not in G: continue
        im=Image.open(f'{W}gallery/{k}-0.webp').convert('RGB');t=im.copy();t.thumbnail((900,900),Image.LANCZOS);t.save(f'{W}photos/{k}.jpg',quality=82)
        th.paste(ImageOps.fit(im,(c,c),Image.LANCZOS),((n%12)*c,(n//12)*c))
        PH[k].update({x:G[k][0][x] for x in 'fal'},w=t.width,h=t.height)
    th.save(W+'photos/thumbs.webp',quality=82)
    open(W+'photos.js','w').write(s[:s.index('{')]+json.dumps(PH,ensure_ascii=False,separators=(',',':'))+s[s.rindex('}')+1:])
