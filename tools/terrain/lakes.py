import numpy as np,json
from scipy import ndimage as ni
N=json.load(open('named.json'));BOX={"tetons":[512500,4836700],"jackson":[517900,4808900],"squaretop":[586100,4785700],"gannett":[603400,4771500],"cirque":[638800,4729400],"sinks":[668800,4725100],"togwotee":[570900,4838800],"kirwin":[626900,4856400],"northfork":[591400,4915700],"sunlight":[617000,4950600]}
O={'lakes':{},'peaks':[]};seen=[]
for n,e,o,h in sorted(N['peaks'],key=lambda p:-p[3]):
    if any(a==n and abs(e-x)+abs(o-y)<4000 for a,x,y in seen):continue
    seen.append((n,e,o));O['peaks'].append([n,e,o,h])
for k in BOX:
    z=np.load(k+'.npz');H,sd=z['H'],z['sd'];m=(sd<-4)&((ni.maximum_filter(H,3)-ni.minimum_filter(H,3))<.05);l,n=ni.label(m);L=[];b0=float(np.floor(H.min()))
    for i,s in enumerate(ni.find_objects(l)):
        a=(l[s]==i+1).sum()*100
        if a<6000:continue
        c=ni.distance_transform_edt(np.pad(l[s]==i+1,1))[1:-1,1:-1];q=np.unravel_index(np.argmax(c),c.shape);y,x=s[0].start+q[0],s[1].start+q[1];L.append([round(x*10-7995),round(y*10-7995),round(float(c.max())*10),round(float(H[y,x])-b0,2),int(a)])
    L.sort(key=lambda a:-a[4]);O['lakes'][k]=[]
    names=[s for s in N['spots'][k] if s[1] in('Lake','Reservoir')]
    for x,zz,r,y,a in L[:40]:
        nm=min(names,key=lambda s:np.hypot(s[2]-x,s[3]-zz),default=None);nm=nm[0] if nm and np.hypot(nm[2]-x,nm[3]-zz)<max(350,r*2.2) else ''
        O['lakes'][k].append([nm,x,zz,r,y])
    print(k,len(L),O['lakes'][k][:5])
json.dump(O,open('feat.json','w'))
hab={k:(np.load(k+'.npz')['hab'],np.load(k+'.npz')['H']*3.28084) for k in BOX}
import subprocess
sp=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs'),vm=require('vm');for(const f of['species-plants-1','species-plants-2','species-fungi-birds'])vm.runInThisContext(fs.readFileSync('/root/w/'+f+'.js','utf8'));console.log(JSON.stringify(SPECIES.map(s=>({k:s.k,h:s.h,f:s.f,r:s.r}))))"]))
HAB=['none','river','wet','sage','aspen','mont','sub','mead','alp','rock'];RC=dict(tetons='T',jackson='T',squaretop='W',gannett='W',cirque='W',sinks='W',togwotee='A',kirwin='A',northfork='A',sunlight='A')
T={}
for s in sp:
    c={}
    for k,(h,f) in hab.items():
        if RC[k] not in s['r']:continue
        m=np.isin(h,[HAB.index(q) for q in s['h'].split()])&(f>=s['f'][0])&(f<=s['f'][1]);c[k]=int(m.sum())
    T[s['k']]=[k for k,v in sorted(c.items(),key=lambda t:-t[1]) if v>400]
print({k:v for k,v in T.items() if len(v)<2})
json.dump(T,open('areas.json','w'))
