import sys;sys.path.insert(0,'/root/pr')
from plates import *;from concurrent.futures import ProcessPoolExecutor as X;from PIL import Image;import os
os.makedirs('/root/pr/o',exist_ok=True)
def one(k):
    a,j=plate(k);b,t=trail(k)
    Image.fromarray(a[...,::-1]).save(f'o/{k}-p.webp',quality=86,method=6);Image.fromarray(b[...,::-1]).save(f'o/{k}-t.webp',quality=80,method=6);return k,j,t
def chart():
    """every front print at one scale"""
    rows=['grizzly blackbear moose bison elk','wolf cougar badger pronghorn mtngoat muledeer bighorn beaver porcupine jackrabbit','coyote redfox hare marmot bobcat marten cottontail muskrat uintags redsquirrel goldengs pika chipmunk deermouse']
    w=1500;ppi=42;P=[];pos={};y=0
    for r in rows:
        ks=r.split();B=[(k,F[k][0]()) for k in ks];s=[bb(p) for _,p in B];W=sum(b[0]-a[0] for a,b in s);H=max(b[1]-a[1] for a,b in s);gap=(w/ppi-W)/(len(ks)+1);x=gap;y+=.55
        for (k,p),(a,b) in zip(B,s):
            P.append(turn(p,0,x-a[0],-(y+H)-a[1]));pos[k]=[round((x+(b[0]-a[0])/2)*ppi),round((y+H)*ppi)+4];x+=b[0]-a[0]+gap
        y+=H+1.05
    h=int(y*ppi);im=render(P,w,h,ppi,(0,0),2.2,seed=77);Image.fromarray(im[...,::-1]).save('o/chart.webp',quality=86,method=6);return dict(w=w,h=h,ppi=ppi,pos=pos)
if __name__=='__main__':
    with X(2) as e:R=list(e.map(one,F))
    J={k:dict(p=j,t=t) for k,j,t in R};J['_chart']=chart();json.dump(J,open('o/ix.json','w'))
    print(sum(os.path.getsize('o/'+f) for f in os.listdir('o'))/1e6,J['_chart']['h'])
