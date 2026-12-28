import numpy as np,cv2,tifffile,ctypes,glob,json,gzip,base64,re,sys,os
from scipy import ndimage as ni
D='/mnt/user-data/uploads/Downloads/whcterrain-';L=ctypes.CDLL('./flow.so')
def flow(H,a0):
    h=np.ascontiguousarray(H,np.float32);a=np.ascontiguousarray(a0,np.float64).copy();t=np.zeros(h.shape,np.int32)
    L.flow(h.ctypes.data_as(ctypes.c_void_p),h.shape[1],h.shape[0],a.ctypes.data_as(ctypes.c_void_p),t.ctypes.data_as(ctypes.c_void_p));return a,t
BOX={"tetons":[512500,4836700],"jackson":[517900,4808900],"squaretop":[586100,4785700],"gannett":[603400,4771500],"cirque":[638800,4729400],"sinks":[668800,4725100],"togwotee":[570900,4838800],"kirwin":[626900,4856400],"northfork":[591400,4915700],"sunlight":[617000,4950600]}
def inv(E,N):
    a=6378137.;f=1/298.257223563;e2=f*(2-f);k=.9996;ep=e2/(1-e2);M=N/k;mu=M/(a*(1-e2/4-3*e2**2/64-5*e2**3/256));e1=(1-np.sqrt(1-e2))/(1+np.sqrt(1-e2))
    p=mu+(3*e1/2-27*e1**3/32)*np.sin(2*mu)+(21*e1**2/16)*np.sin(4*mu)+(151*e1**3/96)*np.sin(6*mu);C=ep*np.cos(p)**2;T=np.tan(p)**2;n=a/np.sqrt(1-e2*np.sin(p)**2);R=a*(1-e2)/(1-e2*np.sin(p)**2)**1.5;d=(E-500000)/(n*k)
    la=p-(n*np.tan(p)/R)*(d**2/2-(5+3*T+10*C-4*C**2-9*ep)*d**4/24);lo=(d-(1+2*T+C)*d**3/6)/np.cos(p);return np.degrees(la),np.degrees(lo)-111
def photo(path,x0,y0,size,px):
    m=re.search(r'_z(\d+)_x(\d+)_y(\d+)',path);z,tx,ty=map(int,m.groups());im=cv2.imread(path)
    g=np.linspace(0,1,65);X,Y=np.meshgrid(x0+g*size,y0+size-g*size);la,lo=inv(X,Y);u=((lo+180)/360*2**z-tx)*256;p=np.radians(la);v=((1-np.log(np.tan(p)+1/np.cos(p))/np.pi)/2*2**z-ty)*256
    q=(np.arange(px)+.5)/px*64;MX,MY=np.meshgrid(q.astype(np.float32),q.astype(np.float32));U=cv2.remap(u.astype(np.float32),MX,MY,cv2.INTER_LINEAR);V=cv2.remap(v.astype(np.float32),MX,MY,cv2.INTER_LINEAR)
    sc=(u[0,-1]-u[0,0])/px
    if sc>1.3: im=cv2.GaussianBlur(im,(0,0),sc*.42)
    return cv2.remap(im,U,V,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def pack(a):
    a=a.astype(np.int32);r=a.copy();r[1:,1:]=a[1:,1:]-a[1:,:-1]-a[:-1,1:]+a[:-1,:-1];r[0,1:]=a[0,1:]-a[0,:-1];r[1:,0]=a[1:,0]-a[:-1,0];z=np.where(r>=0,2*r,-2*r-1).astype(np.uint32)
    assert z.max()<65536;return gzip.compress((z&255).astype(np.uint8).tobytes()+(z>>8).astype(np.uint8).tobytes(),9)
reg=[tifffile.imread(f'{D}dem-region{i}.tif').astype(np.float32) for i in range(4)];R=np.vstack([np.hstack([reg[2],reg[3]]),np.hstack([reg[0],reg[1]])]) # rows go north to south
RX,RY=488000,4990000;print('region',R.shape,R.min(),R.max())
bad=(R<500)|~np.isfinite(R)
if bad.any(): R[bad]=np.median(R)
ra,_=flow(R,np.full(R.shape,.01));np.save('ra.npy',ra) # km2
RIMG=glob.glob(D+'img-region*')[0]
def nl(k): return cv2.imread(f'{D}nlcd-{k}.png')[:,:,::-1]
PALL={11:(70,107,159),12:(209,222,248),21:(222,197,197),22:(217,146,130),23:(235,0,0),24:(171,0,0),31:(179,172,159),41:(104,171,95),42:(28,95,44),43:(181,197,143),52:(204,184,121),71:(223,223,194),81:(220,217,57),82:(171,108,40),90:(184,217,235),95:(108,159,184)}
ids=np.array(list(PALL));cols=np.array([PALL[i] for i in ids],float)
out={}
for k in (sys.argv[1:] or BOX):
    x0,y0=BOX[k];H=tifffile.imread(f'{D}dem-{k}.tif').astype(np.float32);N=H.shape[0]
    im=nl(k).astype(float);c=ids[np.argmin(((im[:,:,None]-cols)**2).sum(-1),-1)].astype(np.uint8);C=cv2.resize(c,(N,N),interpolation=cv2.INTER_NEAREST)
    # ---- water
    mx,mn=ni.maximum_filter(H,3),ni.minimum_filter(H,3);flat=(mx-mn)<.015;lab,n=ni.label(flat);sz=np.bincount(lab.ravel());wn=np.bincount(lab.ravel(),weights=(C==11).ravel());lake=np.zeros_like(flat)
    keep=(sz>30)&((wn/np.maximum(sz,1)>.25)|(sz>400));keep[0]=False;lake=keep[lab];lake=ni.binary_dilation(lake,iterations=1)
    lake|=ni.binary_opening(C==11,iterations=2)&(ni.gaussian_filter((C==11).astype(np.float32),2)>.55)
    a0=np.full(H.shape,1e-4);i0=(x0-RX)/100;j0=(RY-(y0+16000))/100
    for side in range(4):
        for s in range(0,160):
            i,j=[(s,0),(s,159),(0,s),(159,s)][side];oi,oj=[(s,-1),(s,160),(-1,s),(160,s)][side];A=ra[int(j0+j),int(i0+i)];B=ra[int(j0+oj),int(i0+oi)]
            if A>25 and B<A and B>.8*A:
                seg=H[0 if side==0 else -1,s*10:s*10+10] if side<2 else H[s*10:s*10+10,0 if side==2 else -1];q=int(np.argmin(seg))+s*10;y,x=[(1,q),(N-2,q),(q,1),(q,N-2)][side];a0[min(max(y,1),N-2),min(max(x,1),N-2)]+=B
    acc,_=flow(H,a0);W=1.1*np.power(np.maximum(acc,0),.5) # half width m grows with drainage area
    st=(acc>2.2)&~lake;half=np.where(acc>1500,24,np.minimum(W*.9,16))
    ds=np.full(H.shape,1e3,np.float32)
    for lo,hi,w in[(2.2,8,1.6),(8,30,2.6),(30,100,4.5),(100,400,8),(400,1500,13),(1500,1e9,26)]:
        m=(acc>lo)&(acc<=hi)&~lake
        if m.any():
            d=ni.distance_transform_edt(~m).astype(np.float32)*10;d=ni.gaussian_filter(d,.8);ds=np.minimum(ds,d-w-2)
    dl=np.where(lake,-ni.distance_transform_edt(lake),ni.distance_transform_edt(~lake)).astype(np.float32)*10;dl=ni.gaussian_filter(dl,.9);sd=np.minimum(ds,dl)
    # ---- photo
    P=photo(glob.glob(f'{D}img-{k}_*')[0],x0,y0,16000,3072);cv2.imwrite(f'/root/geo/{k}.png',P)
    p1=cv2.resize(P,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32);b,g,r=p1[...,0],p1[...,1],p1[...,2];lum=(r+g+b)/3;gr=(2*g-r-b)/(lum+20)
    # ---- habitat
    gy,gx=np.gradient(ni.gaussian_filter(H,.8),10);sl=np.hypot(gx,gy);ft=H*3.28084;dk=ni.gaussian_filter(lum,1.2);warm=(r-b)/(lum+20)
    con=np.isin(C,[42,43]);dec=(C==41);wetw=(C==90);tex=ni.gaussian_filter(lum**2,1.5)-ni.gaussian_filter(lum,1.5)**2
    med=np.median(dk[con]) if con.any() else 70;tr=con&(dk<med*1.45)|((dk<med*.9)&(gr>-.04)&(ft>6000)&(ft<10900)&(sl<1.1)&~(sd<0)&np.isin(C,[52,71,31]))
    hab=np.full(H.shape,3,np.uint8);hab[np.isin(C,[71,81,82])]=np.where(ft[np.isin(C,[71,81,82])]>7300,7,3);hab[(C==52)&(ft>8300)]=7;hab[tr&(ft<8400)]=5;hab[tr&(ft>=8400)]=6;hab[dec|(tr&(gr>.075)&(ft<9000)&(dk>med*.95))]=4;hab[np.isin(C,[90,95])]=2
    grass=(gr>.02);hab[(hab==7)&(ft<7300)]=3;treeline=ft>10300;hab[treeline&~tr]=8;hab[(C==31)|((dk>150)&(sl>.35))|((sl>.95)&~tr)]=9;hab[(sl>1.05)&(C!=42)]=9;hab[(C==12)]=9
    hab[(sd<28)&(sd>0)&(sl<.4)&(hab!=9)&(ft<9600)]=1;hab[sl>1.7]=0;hab[sd<=0]=0
    fo=np.where(tr,1.,np.where(dec,.8,np.where(wetw,.35,0)));fo=fo*np.clip((med*1.75-dk)/(med*.9),.25,1);fo=ni.gaussian_filter(fo.astype(np.float32),.6)
    base=float(np.floor(H.min()));q=np.round((H-base)/.2).astype(np.int32)
    # ---- the wider country, 102.4 km at 100 m
    F=1024;cx,cy=x0+8000,y0+8000;ii=np.arange(F);X=(cx-51200+50+ii*100-RX)/100-.5;Y=(RY-(cy+51200-50-ii*100))/100-.5;MX,MY=np.meshgrid(X.astype(np.float32),Y.astype(np.float32));far=cv2.remap(R,MX,MY,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    fp=photo(RIMG,cx-51200,cy-51200,102400,1024)
    e=lambda b:base64.b64encode(b).decode();webp=lambda i,q:cv2.imencode('.webp',i,[cv2.IMWRITE_WEBP_QUALITY,q])[1].tobytes()
    parts={'h':pack(q),'f':pack(np.round(far-base).astype(np.int32)),'c':gzip.compress(hab.tobytes()+np.clip(fo*255,0,255).astype(np.uint8).tobytes()+np.clip(sd*2+100,0,255).astype(np.uint8).tobytes(),9),'p':webp(P,72),'q':webp(fp,74)}
    open(f'/root/w/terrain/{k}.js','w').write("TERR."+k+"={base:%g,e:%d,n:%d,h:'%s',f:'%s',c:'%s',p:'data:image/webp;base64,%s',q:'data:image/webp;base64,%s'};"%(base,cx,cy,e(parts['h']),e(parts['f']),e(parts['c']),e(parts['p']),e(parts['q'])))
    print(k,'elev %.0f-%.0f m'%(H.min(),H.max()),{a:round(len(b)/1e6,2) for a,b in parts.items()},'water %.1f%%'%(100*(sd<0).mean()),'hab',np.round(np.bincount(hab.ravel(),minlength=10)/N/N*100).astype(int),flush=True)
    np.savez_compressed(f'/root/geo/{k}.npz',H=H,hab=hab,sd=sd,fo=fo)
