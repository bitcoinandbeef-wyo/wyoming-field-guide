import sys;sys.path.insert(0,'/root/pr')
from spec import F;from mud import render;from feet import *;import json,cv2
def bb(P):A=np.vstack([p[0] for p in P]);return A.min(0),A.max(0)
def plate(k,w=900,h=600,seed=None):
    f,_,_,g,_,_=F[k];f,g=f(),g();(a0,a1),(b0,b1)=bb(f),bb(g);wf,wh=a1[0]-a0[0],b1[0]-b0[0];hh=max(a1[1]-a0[1],b1[1]-b0[1])
    ppi=min((h-120)/hh,(w-170)/(wf+wh));ppi=min(ppi,900/3.0*3)
    gap=(w-(wf+wh)*ppi)/3;xf=gap+wf*ppi/2;xh=w-gap-wh*ppi/2;cy=h/2+4
    A=turn(f,0,(xf)/ppi-(a0[0]+a1[0])/2,-cy/ppi-(a0[1]+a1[1])/2);B=turn(g,0,xh/ppi-(b0[0]+b1[0])/2,-cy/ppi-(b0[1]+b1[1])/2)
    u=np.sqrt(F[k][1]*F[k][2]*.5+F[k][4]*F[k][5]*.5)
    im=render([A,B],w,h,ppi,(0,0),u,seed=seed or sum(map(ord,k)))
    J=lambda P:[round(float(v),1) for v in np.r_[bb(P)[0]*[1,-1],bb(P)[1]*[1,-1]]*ppi]
    return im,dict(ppi=round(ppi,2),f=J(A),h=J(B))
def place(P,x,y,a,flip=0):
    """put a print on a trail that runs to the right; flip for a left foot"""
    Q=turn(P,0,flip=flip);lo,hi=bb(Q);return turn(turn(Q,0,-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2),90+a,x,y)
def trail(k,w=1200,h=300):
    from spec import T,TOE
    f,L1,W1,g,L2,W2=F[k];f,g=f(),g();kind,st,wd=T[k];t=TOE.get(k,0);P=[];span={'walk':4.3,'over':4.6,'waddle':6.2,'drag':6.0,'tail':7.5,'rabbit':2.15,'bound':2.15,'pairs':2.6,'mtail':2.6}[kind]*st
    grp=dict(rabbit=.34,bound=.22,mtail=.26).get(kind,0)*st
    if kind=='rabbit':span=1.05*st+L2*3.4+L1*3
    if kind in('bound','mtail'):span=1.05*st+L2*4.2+L1*3
    ppi=min(w/span,(h-46)/(wd+max(W1,W2)*.25));cy=-h/2/ppi;n=0;dim=None;tail=None;X0=0
    vis=w/ppi
    if kind in('walk','over','waddle','drag','tail'):
        N=int(vis/st)+3;x=(vis-(int(vis/st))*st)/2-st*.0;side=1
        for i in range(-1,N):
            X=x+i*st;s=1 if i%2 else -1;W=max(W1,W2);y=cy-s*max(0,(wd-W)/2)  # right foot is below when walking right
            a=t*(-1 if s>0 else 1)*-1;fl=s<0
            if kind=='walk':P.append(place(f,X,y,a*-1 if 0 else a,fl));P.append(place(g,X-L1*.10,y+s*W1*.04,a,fl))
            elif kind=='over':P.append(place(f,X-L2*.30-L1*.42,y+s*.04*W,a,fl));P.append(place(g,X+L2*.32,y,a,fl))
            elif kind=='drag':P.append(place(f,X-L2*.62,y+s*W2*.12,a,fl));P.append(place(g,X,y,a,fl))
            else:P.append(place(f,X-(L1+L2)*.42,y,a,fl));P.append(place(g,X+L1*.18,y,a,fl))
        i0=1;dim=[x+(i0)*st,x+(i0+1)*st]
        if kind=='over':dim=[d+L2*.32 for d in dim]
    else:
        gl={'rabbit':L2*1.55+L1*2.6,'bound':L2*1.5+L1*2.1,'mtail':L2*1.9+L1*2.4,'pairs':L1*1.8}[kind];N=3 if kind!='pairs' else 4;m=(vis-(N-2)*st-gl)/2 if kind!='pairs' else (vis-2*st-gl)/2
        for i in range(-1,N+1):
            X=m+i*st
            if kind=='rabbit':
                P.append(place(f,X+L1*.5,cy+W1*.28,-2,1));P.append(place(f,X+L1*1.95,cy-W1*.28,2,0));hx=X+gl-L2*.5
                P.append(place(g,hx-L2*.12,cy+(wd-W2)/2,3,1));P.append(place(g,hx,cy-(wd-W2)/2,-3,0))
            elif kind=='pairs':
                P.append(place(f,X+L1*.5,cy+wd*.23,-3,1));P.append(place(f,X+L1*1.25,cy-wd*.23,3,0))
            else:
                d=wd*(.52 if kind=='bound' else .55);P.append(place(f,X+L1*.5,cy+d/2-W1*.32,-3,1));P.append(place(f,X+L1*.72,cy-d/2+W1*.32,3,0));hx=X+gl-L2*.5
                P.append(place(g,hx,cy+(wd-W2)/2,-9,1));P.append(place(g,hx+L2*.06,cy-(wd-W2)/2,9,0))
        dim=[m+gl,m+st+gl] if kind!='pairs' else [m+L1*1.75,m+st+L1*1.75]
        if kind!='pairs' and dim[1]>vis:dim=[m,m+st]
    if kind in('drag','tail','mtail') or k=='porcupine':
        def tail(W,H,S,o):
            z=np.zeros((H,W),np.float32);xs=np.arange(0,W+20,6);c=(-cy*S)+np.sin(xs/S*2*np.pi/(st*2))*(wd*.07*S);wide={'drag':wd*.30,'tail':wd*.055,'mtail':wd*.045}.get(kind,wd*.26)*S
            p=np.c_[xs,c].astype(np.int32)
            if kind in('drag','waddle'):
                r=np.random.default_rng(3)
                for q in np.linspace(-.5,.5,int(26 if k=='porcupine' else 14)):
                    jj=(p+[0,int(q*wide)]).copy();jj[:,1]+=(np.cumsum(r.normal(0,.7,len(jj)))).astype(int);cv2.polylines(z,[jj],False,float(r.uniform(.12,.34)),max(1,int(wide*.035)),cv2.LINE_AA)
                if kind=='drag':b=np.zeros_like(z);cv2.polylines(b,[p],False,.20,int(wide),cv2.LINE_AA);z=np.maximum(z*.8,cv2.GaussianBlur(b,(0,0),wide*.05))
            else:cv2.polylines(z,[p],False,.62,max(2,int(wide)),cv2.LINE_AA);z=cv2.GaussianBlur(z,(0,0),max(1,wide*.25))
            return z
    u=np.sqrt(L1*W1*.5+L2*W2*.5);im=render(P,w,h,ppi,(0,0),u,seed=sum(map(ord,k))+40,tail=tail)
    return im,dict(ppi=round(ppi,2),d=[round(float(d)*ppi,1) for d in dim],y=[round((-cy-wd/2)*ppi,1),round((-cy+wd/2)*ppi,1)])
if __name__=='__main__':
    ks=sys.argv[2:] or list(F);I=[]
    for k in ks:
        if sys.argv[1]=='t':
            im,j=trail(k);print(k,j);d=j['d'];cv2.line(im,(int(d[0]),285),(int(d[1]),285),(0,255,0),3);cv2.putText(im,k,(8,30),0,1,(0,255,255),2);I.append(cv2.resize(im,(900,225),interpolation=cv2.INTER_AREA))
        else:im,j=plate(k);cv2.putText(im,k,(8,30),0,1,(0,255,255),2);I.append(cv2.resize(im,(450,300),interpolation=cv2.INTER_AREA))
    c=2 if sys.argv[1]=='t' else 4
    while len(I)%c:I.append(I[0]*0)
    cv2.imwrite('/tmp/pl.jpg',np.vstack([np.hstack(I[i:i+c]) for i in range(0,len(I),c)]))
