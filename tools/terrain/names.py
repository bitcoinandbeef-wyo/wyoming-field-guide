import json,numpy as np,cv2
exec(open('prep.py').read().split("def photo")[0])
exec("import re")
R=None
reg=[tifffile.imread(f'{D}dem-region{i}.tif').astype(np.float32) for i in range(4)];R=np.vstack([np.hstack([reg[2],reg[3]]),np.hstack([reg[0],reg[1]])])
def utm(la,lo):
    a=6378137.;f=1/298.257223563;e2=f*(2-f);k=.9996;p=np.radians(la);l=np.radians(lo+111);ep=e2/(1-e2);N=a/np.sqrt(1-e2*np.sin(p)**2);T=np.tan(p)**2;C=ep*np.cos(p)**2;x=l*np.cos(p);M=a*((1-e2/4-3*e2*e2/64-5*e2**3/256)*p-(3*e2/8+3*e2*e2/32)*np.sin(2*p)+(15*e2*e2/256)*np.sin(4*p));return 500000+k*N*(x+(1-T+C)*x**3/6),k*(M+N*np.tan(p)*(x*x/2+(5-T+9*C)*x**4/24))
nm=json.load(open(D+'names.json'));seen=set();P=[]
for n,c,lo,la in nm:
    e,o=utm(la,lo);P.append((n,c,e,o))
Z={k:np.load(k+'.npz')['H'] for k in BOX};out={'peaks':[],'spots':{}}
for n,c,e,o in P:
    if c not in('Summit','Ridge','Pillar','Cliff','Range') or c!='Summit':continue
    if (n,round(e/500))in seen:continue
    seen.add((n,round(e/500)));h=None;hi=0
    for k,(x,y) in BOX.items():
        if x+100<e<x+15900 and y+100<o<y+15900:
            j,i=int((y+16000-o)/10),int((e-x)/10);w=Z[k][max(0,j-20):j+21,max(0,i-20):i+21];q=np.unravel_index(np.argmax(w),w.shape);h=float(w.max());e=x+(max(0,i-20)+q[1]+.5)*10;o=y+16000-(max(0,j-20)+q[0]+.5)*10;hi=1;break
    if h is None:
        j,i=int((4990000-o)/100),int((e-488000)/100)
        if not(3<i<2276 and 3<j<3096):continue
        w=R[j-3:j+4,i-3:i+4];q=np.unravel_index(np.argmax(w),w.shape);h=float(w.max());e=488000+(i-3+q[1]+.5)*100;o=4990000-(j-3+q[0]+.5)*100
    if h>2600 or hi: out['peaks'].append([n,round(e),round(o),round(h)])
for k,(x,y) in BOX.items():
    out['spots'][k]=[(n,c,round(e-x-8000),round(y+8000-o)) for n,c,e,o in P if x+400<e<x+15600 and y+400<o<y+15600 and c in('Lake','Summit','Basin','Falls','Valley','Gap','Glacier','Bend','Flat','Reservoir')]
print(len(out['peaks']));json.dump(out,open('named.json','w'))
for k,v in out['spots'].items(): print(k,'; '.join(f'{a[0]}/{a[1][0]}' for a in v if a[1]!='Valley')[:900])
for n in ['Grand Teton','Gannett Peak','Squaretop Mountain','Pilot Peak','Francs Peak','Fremont Peak','Pingora Peak','Mount Moran']:
    print([p for p in out['peaks'] if p[0]==n])
