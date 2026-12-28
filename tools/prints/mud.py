import numpy as np,cv2
from feet import turn
rng=np.random.default_rng(4)
def noise(h,w,s,seed,o=4):
    r=np.random.default_rng(seed);z=np.zeros((h,w),np.float32);a=1;t=0
    for i in range(o):
        m=max(2,int(h/s*2**i)+2),max(2,int(w/s*2**i)+2);z+=a*cv2.resize(r.standard_normal(m).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);t+=a*a;a*=.55
    return z/np.sqrt(t)
def render(prints,w,h,ppi,org,unit,seed=1,tail=None,ss=2,drag=None):
    """prints: list of part lists in inches; org: pixel of (0,0); unit: depth reference in inches"""
    W,H=w*ss,h*ss;S=ppi*ss;Z=np.zeros((H,W),np.float32);rim=np.zeros((H,W),np.float32);fur=np.zeros((H,W),np.float32);peb=np.zeros((H,W),np.float32)
    U=unit*S
    for parts in prints:
        A=np.vstack([p[0] for p in parts])*[S,-S]+[org[0]*ss,org[1]*ss];m=int(U*.35)+8;x0,y0=np.maximum(0,np.floor(A.min(0)).astype(int)-m);x1,y1=np.minimum([W,H],np.ceil(A.max(0)).astype(int)+m)
        if x1<=x0 or y1<=y0:continue
        z=np.zeros((y1-y0,x1-x0),np.float32);un=np.zeros_like(z,np.uint8)
        for P,d,r,kind in parts:
            q=P*[S,-S]+[org[0]*ss-x0,org[1]*ss-y0];M=np.zeros_like(un);cv2.fillPoly(M,[np.round(q*16).astype(np.int32)],255,cv2.LINE_AA,4);b=(M>127).astype(np.uint8)
            if not b.any():continue
            D=cv2.distanceTransform(b,cv2.DIST_L2,5);R=max(1.5,r*2*np.sqrt(b.sum()/np.pi)*.5);t=np.clip(D/R,0,1);p=np.sqrt(1-(1-t)**2)
            if kind=='bulge':z+=(d*t*t*(3-2*t)*(z>.3)).astype(np.float32);continue
            if kind=='hoof':p=np.clip(D/max(1.5,U*.018),0,1)*(1-.24*np.clip((D-U*.02)/(U*.12),0,1)**.7)   # a hard edge with a slightly raised sole
            z=np.maximum(z,d*p)
            if kind!='web':un|=b
            if kind in('fur','web'):fur[y0:y1,x0:x1]=np.maximum(fur[y0:y1,x0:x1],(M/255.)*(1 if kind=='fur' else .35))
            if kind=='pebble':peb[y0:y1,x0:x1]=np.maximum(peb[y0:y1,x0:x1],M/255.*np.clip(D/(U*.03),0,1))
        o=cv2.distanceTransform(1-un,cv2.DIST_L2,5);t=o/(U*.055);rr=np.where(o>0,t*np.exp(1-t),0)*.20
        Z[y0:y1,x0:x1]=np.maximum(Z[y0:y1,x0:x1]*(un==0)+Z[y0:y1,x0:x1]*(un>0),z);rim[y0:y1,x0:x1]=np.maximum(rim[y0:y1,x0:x1],rr)
    if tail is not None:Z=np.maximum(Z,tail(W,H,S,[org[0]*ss,org[1]*ss]))
    hgt=-Z+rim*(Z<.04)*(.75+.35*noise(H,W,U*.10,seed+5,3))
    hgt=cv2.GaussianBlur(hgt.astype(np.float32),(0,0),max(.6,U*.0055))
    # ground: broad swells, grit, a few pebbles; pressed ground is smoother
    pr=np.clip(Z*1.6,0,1);g=noise(H,W,H*.5,seed,3)*.045+noise(H,W,46*ss,seed+1,4)*.020*(1-.65*pr)+noise(H,W,7*ss,seed+2,3)*.013*(1-.6*pr)
    if fur.any():
        n=noise(H,W,5*ss,seed+3,2);K=np.zeros((int(U*.06)|1,)*2,np.float32);K[:,K.shape[1]//2]=1;K/=K.sum();fl=cv2.filter2D(n,-1,K);g+=fur*fl*.10
        hgt=hgt*(1-fur*.6)+cv2.GaussianBlur(hgt,(0,0),U*.016)*fur*.6
    if peb.any():
        s=U*.036;r=np.random.default_rng(seed+20);ny,nx=int(H/s)+2,int(W/s)+2;q=np.ones((H,W),np.uint8);jx=(np.arange(nx)[None]+.5*(np.arange(ny)[:,None]%2)+r.uniform(-.27,.27,(ny,nx)))*s;jy=(np.arange(ny)[:,None]+r.uniform(-.27,.27,(ny,nx)))*s
        ok=(jx>=0)&(jx<W)&(jy>=0)&(jy<H);q[jy[ok].astype(int),jx[ok].astype(int)]=0;D=cv2.distanceTransform(q,cv2.DIST_L2,5)/s;g+=peb*-.13*np.sqrt(np.clip(1-(D/.52)**2,0,1))
    r=np.random.default_rng(seed+9);X=np.zeros((H,W),np.float32)
    for _ in range(int(34*w*h/576000)):
        x,y=r.integers(0,W),r.integers(0,H);q=r.uniform(2,6.5)*ss*(.7+.3*r.random())
        if Z[max(0,y-9):y+9,max(0,x-9):x+9].max(initial=0)>.02:continue
        e=np.zeros((H,W),np.uint8);cv2.ellipse(e,(int(x),int(y)),(int(q),int(q*r.uniform(.55,.9))),r.uniform(0,180),0,360,255,-1);D=cv2.distanceTransform((e>0).astype(np.uint8),cv2.DIST_L2,3);X=np.maximum(X,np.sqrt(np.clip(1-(1-np.clip(D/(q*.7),0,1))**2,0,1))*q)
    z=(hgt+g)*U*.115+X*.55
    z=z.astype(np.float32);gx=cv2.Sobel(z,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(z,cv2.CV_32F,0,1,ksize=3)/8
    L=np.array([-.62,-.55,.56]);L/=np.linalg.norm(L);n=np.sqrt(gx*gx+gy*gy+1);dif=np.clip((-gx*L[0]-gy*L[1]+L[2])/n,0,None)
    # cast shadow: march toward the light
    sh=np.zeros_like(z);st=max(1,U*.012);sl=L[2]/np.hypot(L[0],L[1])
    for i in range(1,15):
        d=i*st;M=np.float32([[1,0,-L[0]/np.hypot(L[0],L[1])*d],[0,1,-L[1]/np.hypot(L[0],L[1])*d]]);u=cv2.warpAffine(z,M,(W,H),borderMode=cv2.BORDER_REPLICATE);sh=np.maximum(sh,u-z-d*sl)
    sh=cv2.GaussianBlur(np.clip(sh/(U*.012),0,1),(0,0),max(.8,U*.004));ao=np.clip((cv2.GaussianBlur(z,(0,0),U*.05)-z)/(U*.10),0,1)
    I=dif*(1-.72*sh)*1.12+.30*(1-.75*ao)
    tone=1+.06*noise(H,W,160*ss,seed+7,3)+.05*noise(H,W,3*ss,seed+8,2);base=np.array([168,139,108],np.float32);wet=np.array([118,92,68],np.float32);k=np.clip(Z*1.1,0,1)[...,None]
    c=(base*(1-k*.75)+wet*k*.75)*(I*tone)[...,None];st=(X>0)[...,None];c=np.where(st,np.array([160,152,142],np.float32)*I[...,None],c)
    hv=np.array([-.45,-.4,.8]);hv/=np.linalg.norm(hv);sp=np.clip((-gx*hv[0]-gy*hv[1]+hv[2])/n,0,1)**60;c+=(sp*k[...,0]*(1-sh)*34)[...,None]
    return cv2.resize(np.clip(c,0,255).astype(np.uint8),(w,h),interpolation=cv2.INTER_AREA)[...,::-1].copy()
