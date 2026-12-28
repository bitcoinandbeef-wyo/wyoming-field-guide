import cv2,glob,os,numpy as np,base64
D=glob.glob('/tmp/claude-tool-results/*/')[0];F=os.listdir(D)
def rd(tag):
    f=[x for x in F if tag in x][0];im=cv2.imread(D+f);g=im.mean(2)
    # browser shows the 1024 square centred on #0e0e0e at x 242..1124
    return cv2.resize(im[:,242:1124],(1024,1024),interpolation=cv2.INTER_CUBIC)
def pair(a,b): 
    c=rd(a).astype(np.float32);m=rd(b)[...,1].astype(np.float32)/255
    return c,m
rs=np.random.RandomState(3)
fir=pair('ld8j2l','yrs4zd');pine=pair('0u6uky','5mge9m');isl=pair('ej392i','ddpd2n');gra=pair('78oftr','36viv9');shr=pair('2c1xai','b3j7tl');net=pair('7o6kzr','zdere9')
def spr(p,box,rot=0,keep=True):
    """cut a sprite; box in screenshot coords (1366 space) x0,y0,x1,y1; keep largest component; returns premult rgba upright (base at bottom)"""
    k=1024/882.;x0,y0,x1,y1=[int((v-(242 if i%2==0 else 0))*k) for i,v in enumerate(box)]
    x0=max(0,x0);y0=max(0,y0);c=p[0][y0:y1,x0:x1].copy();m=p[1][y0:y1,x0:x1].copy();m=np.clip((m-.15)/.7,0,1)
    if keep:
        n,l,s,_=cv2.connectedComponentsWithStats((m>.35).astype(np.uint8));b=1+np.argmax(s[1:,4]);k2=cv2.dilate((l==b).astype(np.uint8),np.ones((5,5)));m=m*k2
    if rot:
        c=np.rot90(c,rot).copy();m=np.rot90(m,rot).copy()
    ys,xs=np.where(m>.3);c=c[ys.min():ys.max()+1,xs.min():xs.max()+1];m=m[ys.min():ys.max()+1,xs.min():xs.max()+1]
    return np.dstack([c*m[...,None],m])
FIR=[spr(fir,b) for b in[(510,350,812,686),(800,395,1090,733),(815,30,1072,328),(405,38,625,276),(715,85,762,203)]]
PINE=[spr(pine,(270,35,440,300)),spr(pine,(812,296,1072,460),1)]
OV=[spr(isl,b) for b in[(386,15,542,348),(697,40,816,322),(852,15,964,366),(255,15,372,352),(612,528,740,868),(430,506,556,868)]]
LA=[spr(shr,b) for b in[(392,252,512,740),(700,276,790,742),(845,358,944,726),(975,350,1075,722)]]
NE=[spr(net,(560,548,765,742)),spr(net,(256,50,400,220),3),spr(net,(540,135,712,305),3),spr(net,(270,262,440,416),3),spr(net,(680,335,822,510),2)]
GR=[spr(gra,b,keep=False) for b in[(425,655,680,778),(765,665,965,758),(270,765,418,862),(455,785,682,868),(752,762,940,878)]]
BL=[spr(gra,(880,185,896,522)),spr(gra,(900,180,918,505)),spr(gra,(1000,170,1066,512))]
SEED=[spr(gra,(1070,195,1118,492)),spr(gra,(676,270,756,530))]
def fill(s): return s
N=512
class Lay:
    def __init__(s): s.c=np.zeros((N,N,4),np.float32)
    def put(s,sp,x,y,size,ang,br=1.,wid=1.,tint=None):
        """anchor = sprite bottom centre at x,y; size=height px; ang deg clockwise from up"""
        h,w=sp.shape[:2];k=size/h;kx=k*wid
        if k<.5:
            f=max(k*1.3,.05);sp=cv2.resize(sp,None,fx=min(1,max(kx*1.3,.05)),fy=f,interpolation=cv2.INTER_AREA);h2,w2=sp.shape[:2];kx=kx*w/w2;k=k*h/h2;h,w=h2,w2
        a=np.deg2rad(ang);ca,sa=np.cos(a),np.sin(a)
        M=np.float32([[ca*kx,-sa*k,x-ca*kx*w/2+sa*k*h],[sa*kx,ca*k,y-sa*kx*w/2-ca*k*h]])
        o=cv2.warpAffine(sp,M,(N,N),flags=cv2.INTER_LINEAR);b=np.float32(br if tint is None else np.array(tint)*br)
        o[...,:3]*=b;s.c=o+s.c*(1-o[...,3:])
    def line(s,p,q,w,col):
        t=np.zeros((N,N),np.uint8);cv2.line(t,tuple(int(v*8) for v in p),tuple(int(v*8) for v in q),255,max(1,int(w)),cv2.LINE_AA,3);a=(t/255.)[...,None].astype(np.float32);s.c=np.dstack([np.float32(col)*a,a])+s.c*(1-a)
def R(a,b):return rs.uniform(a,b)
L=[]
# 0 fir bough: separate flat twigs with daylight between them
l=Lay()
l.line((256,511),(256,60),7,(38,52,72))
for ps in range(2):
    for i in range(6):
        t=i/5.
        for s in(-1,1):
            y=478-t*350+R(-14,14)+ps*20;ln=(262-165*t)*R(.8,1.12);an=s*(66-22*t)+R(-9,9);l.put(FIR[[0,1,2,0][rs.randint(0,4)]],256+s*3,y,ln,an,[.5,1.08][ps]*R(.85,1.15),R(.8,.98))
l.put(FIR[2],256,190,185,2,1.12)
L.append(l)
# 1 pine: a few open, bristly shoots at the end of a branch
l=Lay()
l.line((256,511),(256,250),9,(50,68,92))
P2=PINE
for (x,y,s,a,b) in [(256,430,250,-62,.6),(256,420,240,58,.65),(256,330,250,-38,.8),(256,320,250,40,.9),(252,400,215,-88,1.),(260,385,215,84,1.05),(256,270,250,-14,1.0),(256,262,250,17,1.15)]:
    l.put(P2[rs.randint(0,2)],x,y,s*R(.92,1.06),a+R(-5,5),b*1.05,1.15)
L.append(l)
# 2 juniper
l=Lay()
for ps in range(2):
    for i in range(9):
        t=i/8
        for s in(-1,1): l.put(FIR[rs.randint(0,5)],256+s*R(10,60*(1-t)+14),500-t*330,R(95,165),s*R(8,60)+R(-10,10),[.5,1.1][ps]*R(.8,1.2),R(.7,.95))
L.append(l)
def cluster(SP,n,size,wid,spread=205,tw=(48,70,74),ang=75):
    l=Lay();c=(256,262)
    for i in range(7):
        a=i/7*6.28+.3;l.line((256,505),(256+np.cos(a)*150,270+np.sin(a)*150),4,tw)
    for i in range(n):
        t=i/n;r=spread*R(.05,1)**.62;a=R(0,6.283);x=c[0]+np.cos(a)*r;y=c[1]+np.sin(a)*r*.98;ou=np.rad2deg(np.arctan2(x-c[0],c[1]-y+60))
        s=size*R(.75,1.15);an=ou*.55+R(-ang,ang);x2=x-np.sin(np.deg2rad(an))*s*.5;y2=y+np.cos(np.deg2rad(an))*s*.5
        l.put(SP[rs.randint(len(SP))],x2,y2,s,an,(.30+.88*t**.8)*R(.82,1.2),wid*R(.75,1.05))
    return l
L.append(cluster(OV[:2]+OV[3:4],88,54,2.05,spread=222))      #3 aspen/cottonwood
L.append(cluster(LA,95,100,.8,spread=222))                  #4 willow
L.append(cluster(OV,88,68,1.2,spread=222))                   #5 oval shrub
L.append(cluster(NE,58,78,1.0,spread=222))                    #6 toothed / lobed
L.append(cluster(LA,250,46,.95,spread=225,ang=40,tw=(80,98,100))) #7 sagebrush
# 8 grass clump
l=Lay()
for b,(i,x,s,w) in zip([.55,.6,.7,.8,.95,1.05,1.1],[(2,190,360,.6),(4,330,380,.62),(2,256,480,.62),(4,205,440,.6),(2,310,430,.6),(4,262,505,.62),(2,250,300,.8)]): l.put(GR[i],x,512,s,R(-4,4),b,w)
L.append(l)
def single(sp,wid=1.,op=0):
    l=Lay();
    if op:
        k=cv2.morphologyEx((sp[...,3]>.4).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9)));k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((op,op)));k=(cv2.dilate(k,np.ones((3,3)))&(sp[...,3]>.4)).astype(np.uint8);k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((3,3)));f=np.maximum(sp[...,3],.0);sp=sp.copy();a=k.astype(np.float32);c=sp[...,:3]/np.maximum(f,.05)[...,None];sp=np.dstack([c*a[...,None],a]);ys,xs=np.where(a>.5);sp=sp[ys.min():ys.max()+1,xs.min():xs.max()+1]
    h,w=sp.shape[:2];s=cv2.resize(sp,(int(N*wid),N),interpolation=cv2.INTER_CUBIC);x=(N-s.shape[1])//2;l.c[:,x:x+s.shape[1]]=np.clip(s,0,255);return l
L.append(single(OV[1]))      #9 single oval
L.append(single(LA[1],1,9))      #10 single lance
L.append(single(NE[0],1,3))      #11 single toothed
l=Lay();yy,xx=np.mgrid[0:N,0:N]/N;v=1-yy;u=xx*2-1;w=np.minimum(1,.72+v*1.2)*np.clip((1-v),0,1)**.42;m=np.clip((w-np.abs(u))*70,0,1);cc=120*(.8+.25*v+.10*np.sin(u*46)+.10*(np.abs(u)<.05)-.1*np.abs(u));l.c=np.dstack([cc*m]*3+[m]).astype(np.float32);L.append(l) #12 blade
# 13 petal: pale, streaked, rounded
l=Lay();yy,xx=np.mgrid[0:N,0:N]/N;v=1-yy;u=xx*2-1;w=np.sqrt(np.clip(np.sin(np.pi*np.clip(v*.86+.1,0,1)),0,1))*.98;m=np.clip((w-np.abs(u))*60,0,1)*np.clip(v*40,0,1)
st=np.sin((u/np.maximum(w,.2))*34+np.sin(v*9)*.6)*.5+.5;cc=150*(.80+.12*st+.16*v-.12*np.abs(u/np.maximum(w,.2))**2);l.c=np.dstack([cc*m]*3+[m]).astype(np.float32);L.append(l)
L.append(single(SEED[0],.5)) #14 seed head
L.append(cluster(OV[:2],46,118,1.7,spread=170)) #15 big leaves (balsamroot etc)
rgb=[];al=[]
for i,l in enumerate(L):
    c=l.c;a=np.clip(c[...,3],0,1);a=np.clip((a-.12)/.8,0,1)
    if i==8:
        yy,xx=np.mgrid[0:N,0:N]/N;v=1-yy;a=a*np.clip((.13+.62*v**.75-np.abs(xx-.5))*14,0,1)
    col=c[...,:3]/np.maximum(a,.02)[...,None]
    if i in(10,11): a=np.clip((cv2.GaussianBlur(a,(0,0),2.5)-.5)*3+.5,0,1)
    # bleed colour outwards
    k=(a>.3).astype(np.float32);f=col*k[...,None];w=k.copy();acc=f.copy();
    for s in(3,9,27,81):
        bf=cv2.blur(f,(s*2+1,s*2+1));bw=cv2.blur(w,(s*2+1,s*2+1))[...,None];e=bf/np.maximum(bw,1e-4);z=(w<.5)&(bw[...,0]>.002);f[z]=e[z];w[z]=1
    col=f;lum=(col*[.114,.587,.299]).sum(2);mean=lum[a>.5].mean();mc=col[a>.5].mean(0);col=col/mc*.28+ (lum/mean)[...,None]*.72
    if i in(9,10,11): q=cv2.GaussianBlur(col,(0,0),7);d=(col-q);col=q*.5+.5+np.clip(d,-.06,.5)*(.55 if i==10 else .9)
    col=np.clip(col,0,4)**(1.35 if i<9 or i==15 else 1.);col=col/col[a>.5].mean();g=np.clip(col*118,0,255);
    if i in(5,3,9,15):pass
    rgb.append(g.astype(np.uint8));al.append((a*255).astype(np.uint8));print(i,'cover',round(float((a>.5).mean()),2),mc.round())
at=np.vstack([np.hstack(rgb[i:i+4]) for i in range(0,16,4)]);aa=np.vstack([np.hstack(al[i:i+4]) for i in range(0,16,4)])
cv2.imwrite('/root/work/leaf.webp',at,[cv2.IMWRITE_WEBP_QUALITY,78]);cv2.imwrite('/root/work/alpha.webp',aa,[cv2.IMWRITE_WEBP_QUALITY,70])
prev=(at*(aa[...,None]/255.)+230*(1-aa[...,None]/255.)).astype(np.uint8);cv2.imwrite('/tmp/atlas.jpg',cv2.resize(prev,(1400,1400),interpolation=3))
# materials
T=np.load('/root/work/T.npy',allow_pickle=True).item();T['firb']=rd('d40ail')
def mat(im,sat=.7,con=1.,clip=2.2):
    im=cv2.resize(im,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)
    low=cv2.GaussianBlur(np.tile(im,(3,3,1)),(0,0),90)[N:2*N,N:2*N];im=im*(im.mean((0,1))/low)**.75
    lum=(im*[.114,.587,.299]).sum(2,keepdims=True);r=(im/im.mean((0,1)))*sat*.6+(lum/lum.mean())*(1-sat*.6);r=1+(r-1)*con
    return np.clip(np.clip(r,0,clip)*112,0,255).astype(np.uint8)
asp=T['rock'].astype(np.float32);g=asp.mean(2,keepdims=True);asp=200+(g-g.mean())*.35+np.float32([-14,0,4]);asp=cv2.resize(asp,(N,N))
for i in range(60):
    x,y=rs.randint(0,N),rs.randint(0,N);w=int(R(5,40));h=int(R(1,4))
    for dx in(-N,0,N): cv2.ellipse(asp,(x+dx,y),(w,h),R(-4,4),0,360,(52,58,64) if R(0,1)<.5 else (120,128,134),-1,cv2.LINE_AA)
for i in range(2):
    x,y=rs.randint(60,N-60),rs.randint(60,N-60);cv2.ellipse(asp,(x,y),(26,14),0,0,360,(30,34,38),-1,cv2.LINE_AA);cv2.ellipse(asp,(x,y-14),(44,10),0,180,360,(48,52,56),5,cv2.LINE_AA)
M=[mat(T['grassA'],.6,.9,1.7),mat(T['leafy'],.8,1.05),mat(T['forest'],.8,1.),mat(T['talus'],.6,1.05),mat(T['rock'],.6,1.05),mat(T['granite'],.5,1.1),mat(T['aerial'],.45,.9),mat(T['pine'],.75,1.15),mat(T['bark'],.35,1.2),mat(asp,.8,1.),mat(T['firb'],.4,1.5),mat(T['dry'],.6,1.)]
ma=np.vstack([np.hstack(M[i:i+4]) for i in range(0,12,4)]);cv2.imwrite('/root/work/mat.webp',ma,[cv2.IMWRITE_WEBP_QUALITY,80]);cv2.imwrite('/tmp/mat.jpg',cv2.resize(ma,(1200,900),interpolation=3))
# sky: cloud brightness (R) and cloudiness (G), upper half only
s=cv2.imread('/root/work/sky.png').astype(np.float32);s=s[:s.shape[0]//2+4];b,gc,r=cv2.split(s);sat=1-np.minimum(r,b)/np.maximum(np.maximum(b,r),1)
cl=np.clip((.42-sat)/.32,0,1);lum=(s*[.114,.587,.299]).sum(2)
o=np.dstack([np.zeros_like(cl),cl*255,np.clip(lum,0,255)]);o=cv2.resize(o,(2048,512),interpolation=cv2.INTER_CUBIC);cv2.imwrite('/root/work/sky.webp',np.clip(o,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86]);cv2.imwrite('/tmp/sky.jpg',cv2.resize(np.clip(o,0,255).astype(np.uint8),(1200,300)))
js='/* Picture data for the 3D world. Built from CC0 scans by Poly Haven (polyhaven.com): fir_tree_01, pine_tree_01, island_tree_01, shrub_02, nettle_plant, grass_medium_01, forrest_ground_01, leafy_grass, forest_ground_04, gray_rocks, rock_boulder_dry, dry_riverbed_rock, aerial_rocks_02, pine_bark, bark_brown_02, dry_ground_rocks, kloofendal_48d_partly_cloudy_puresky. */\nvar TEXDATA={\n'
for k in('leaf','alpha','mat','sky'):
    b=open(f'/root/work/{k}.webp','rb').read();print(k,len(b)//1024,'KB');js+=f'{k}:"data:image/webp;base64,{base64.b64encode(b).decode()}",\n'
open('/root/w/textures.js','w').write(js+'};\n')
