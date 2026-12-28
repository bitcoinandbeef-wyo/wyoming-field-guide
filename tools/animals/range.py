import re,json,base64,gzip,numpy as np,cv2
W='/root/w/terrain/';E0,E1,N0,N1=470000,690000,4590000,4985000;R=250;w,h=(E1-E0)//R,(N1-N0)//R;H=np.zeros((h,w),np.float32);C=np.zeros((h,w),np.float32)
for k in 'tetons jackson squaretop gannett cirque sinks togwotee kirwin northfork sunlight'.split():
    s=open(W+k+'.js').read();g=lambda p:re.search(p,s).group(1);j=dict(base=float(g(r'base:(-?[\d.]+)')),e=float(g(r'[,{]e:(-?[\d.]+)')),n=float(g(r',n:(-?[\d.]+)')),f=g(r",f:'([^']*)'"))
    b=np.frombuffer(gzip.decompress(base64.b64decode(j['f'])),np.uint8);n=1024;m=n*n;z=b[:m].astype(np.int64)|b[m:2*m].astype(np.int64)<<8;r=np.where(z&1,-(z+1)//2,z//2).reshape(n,n);F=np.cumsum(np.cumsum(r,0),1).astype(np.float32)+j['base']
    e,nn=j['e']-51150,j['n']+51150
    M=np.float32([[R/100,0,(E0-e)/100],[0,R/100,(nn-N1)/100]]);X=cv2.warpAffine(F,M,(w,h),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP,borderValue=-1);yy,xx=np.mgrid[0:h,0:w];cx,cy=(j['e']-E0)/R,(N1-j['n'])/R;wt=np.clip(200-np.maximum(abs(xx-cx),abs(yy-cy)),0,60)/60*(X>0);H+=X*wt;C+=wt;print(k,j['e'],j['n'],F.min(),F.max())
C[:,:84]=0;ok=C>0;H=np.where(ok,H/np.maximum(C,1e-6),2050);cov=cv2.erode(np.uint8(ok)*255,np.ones((61,61)));cov=cv2.GaussianBlur(cov.astype(np.float32)/255,(0,0),14)*ok;H=H*1
hs=cv2.GaussianBlur(H,(0,0),.7);gx=cv2.Sobel(hs,cv2.CV_32F,1,0)/8/R*3;gy=cv2.Sobel(hs,cv2.CV_32F,0,1)/8/R*3;nz=1/np.sqrt(gx*gx+gy*gy+1);sh=(gx*.55+gy*.55+.62)*nz/ .62
st=np.array([1300,1900,2300,2800,3200,3700]);col=np.array([[146,140,102],[176,163,122],[150,150,104],[96,118,78],[150,142,126],[238,238,236]],np.float32)
I=np.stack([np.interp(H,st,col[:,c]) for c in range(3)],-1)*np.clip(sh,.45,1.35)[...,None];base=np.array([168,156,118],np.float32);I=I*cov[...,None]+base*(1-cov[...,None])
cv2.imwrite('/root/w/mammals/range.webp',np.clip(I[...,::-1],0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,78]);cv2.imwrite('/tmp/range.jpg',np.clip(I[...,::-1],0,255).astype(np.uint8));print(w,h)
