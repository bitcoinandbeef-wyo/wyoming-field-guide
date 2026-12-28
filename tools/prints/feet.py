"""Feet as lists of parts, in inches, toes pointing up (+y), a RIGHT foot. part=(polygon Nx2, depth 0..1, roundness, kind)"""
import numpy as np
from scipy.interpolate import splprep,splev
R=np.array
def spl(P,n=140):
    P=R(P,float);P=np.vstack([P,P[:1]]);t,_=splprep(P.T,s=0,per=1);return R(splev(np.linspace(0,1,n),t)).T
def ell(x,y,w,h,a=0,p=2.2,taper=0):
    """w,h full size; a degrees clockwise; taper>0 narrows the front"""
    t=np.linspace(0,2*np.pi,90,endpoint=False);c,s=np.cos(t),np.sin(t);X=np.sign(c)*abs(c)**(2/p)*w/2;Y=np.sign(s)*abs(s)**(2/p)*h/2;X=X*(1-taper*Y/(h/2));r=np.radians(-a);return np.c_[x+X*np.cos(r)-Y*np.sin(r),y+X*np.sin(r)+Y*np.cos(r)]
def cap(x0,y0,x1,y1,r0,r1):
    d=R([x1-x0,y1-y0],float);L=np.hypot(*d);d/=L or 1;n=R([-d[1],d[0]]);A=np.linspace(np.pi/2,3*np.pi/2,14);B=np.linspace(-np.pi/2,np.pi/2,14)
    f=lambda c,r,T:[R(c)+r*(np.cos(t)*d+np.sin(t)*n) for t in T];return R(f((x0,y0),r0,A)+f((x1,y1),r1,B))
def mir(P):Q=R(P).copy();Q[:,0]*=-1;return Q[::-1]
def turn(parts,a,dx=0,dy=0,s=1,flip=0):
    r=np.radians(-a);M=R([[np.cos(r),-np.sin(r)],[np.sin(r),np.cos(r)]]);o=[]
    for P,*k in parts:
        Q=P*[-1,1] if flip else P;o.append((Q*s@M.T+[dx,dy],*k))
    return o
def fit(parts,L,W,body=None):
    """scale so that all parts (or the first `body` of them) measure L by W"""
    A=np.vstack([p[0] for p in parts[:body]]);lo,hi=A.min(0),A.max(0);S=R([W/(hi[0]-lo[0]),L/(hi[1]-lo[1])]);c=(lo+hi)/2;return [((p[0]-c)*S,*p[1:]) for p in parts]
# ---- hooves: half outline given as (outer, inner) at heights 0 heel .. 1 tip, in units of half width / length
HOOF=dict(
 deer=([(.0,.55),(.10,.86),(.30,1),(.50,.97),(.70,.80),(.87,.50),(1,.17)],[(1,.07),(.8,.10),(.5,.07),(.2,.10),(.0,.24)]),
 elk=([(.0,.55),(.08,.86),(.28,1),(.55,.99),(.76,.84),(.92,.55),(1,.28)],[(1,.17),(.82,.12),(.5,.09),(.2,.12),(.0,.25)]),
 moose=([(.0,.50),(.08,.80),(.28,.98),(.48,1),(.68,.86),(.86,.56),(1,.24)],[(1,.13),(.8,.15),(.5,.10),(.2,.14),(.0,.24)]),
 bison=([(.0,.52),(.06,.80),(.25,.98),(.50,1),(.74,.92),(.92,.68),(1,.38)],[(1,.20),(.85,.10),(.5,.075),(.2,.10),(.0,.22)]),
 bighorn=([(.0,.62),(.06,.88),(.20,.98),(.45,1),(.70,.93),(.90,.76),(1,.52)],[(1,.30),(.82,.19),(.5,.11),(.2,.10),(.0,.22)]),
 mtngoat=([(.0,.60),(.05,.82),(.20,.92),(.45,.97),(.70,1),(.90,.93),(1,.70)],[(1,.36),(.86,.23),(.5,.11),(.2,.09),(.0,.24)]),
 pronghorn=([(.0,.62),(.07,.94),(.18,1),(.38,.91),(.60,.78),(.82,.55),(1,.20)],[(1,.07),(.8,.10),(.5,.075),(.2,.12),(.0,.28)]))
def hoof(k,L,W,dew=0,pad=.3):
    o,i=HOOF[k];H=spl([(x*W/2,(t-.5)*L) for t,x in o]+[(x*W/2,(t-.5)*L) for t,x in i]);P=[]
    for Q,s in((H,1),(mir(H),-1)):
        P.append((Q,.86,.10,'hoof'));cx=s*W*.29
        P.append((ell(cx*.98,(-.5+pad*.60)*L,W*.34,L*pad*1.15,0,2.2),.17,1,'bulge'));P.append((ell(s*W*.17,L*.36,W*.22,L*.34,s*-10),.10,1,'bulge'))
        if dew:P.append((ell(s*W*.33,-L*.5-dew*L,W*.17,L*.12,s*24,2.0),.62,.3,'dew'))
    return P
# ---- dogs
def canid(L,W,hind=0,fox=0,claw=1,coy=0):
    P=[];q=1-.0*hind;ti=.225;to=.335
    T=[(-.170,.300,.265,.355,-4),(.170,.300,.265,.355,4),(-.372,.060,.250,.340,-13),(.372,.060,.250,.340,13)]
    for x,y,w,h,a in T:P+=([(ell(x*W,y*L,w*W*1.12,h*L*1.05,a,2.1,.10),.45,.4,'fur')] if fox else [])+[(ell(x*W,y*L,w*W*(.74 if fox else .93-.06*coy),h*L*(.76 if fox else .97),a,2.15,.17),1,.42,'toe')]
    if fox:P.append((spl([(-.33*W,-.40*L),(-.28*W,-.25*L),(-.15*W,-.09*L),(0,-.045*L),(.15*W,-.09*L),(.28*W,-.25*L),(.33*W,-.40*L),(.20*W,-.47*L),(0,-.42*L),(-.20*W,-.47*L)]),.52,.3,'fur'));P.append((spl([(-.20*W,-.30*L),(-.10*W,-.21*L),(0,-.165*L),(.10*W,-.21*L),(.20*W,-.30*L),(.165*W,-.335*L),(.075*W,-.262*L),(0,-.232*L),(-.075*W,-.262*L),(-.165*W,-.335*L)]),1,.2,'pad'))
    else:
        k=.86 if hind else 1
        P.append((spl([(-.345*W*k,-.40*L),(-.31*W*k,-.27*L),(-.17*W,-.09*L),(0,-.025*L),(.17*W,-.09*L),(.31*W*k,-.27*L),(.345*W*k,-.40*L),(.235*W*k,-.485*L),(.11*W,-.425*L),(0,-.405*L),(-.11*W,-.425*L),(-.235*W*k,-.485*L)]),.95,.34,'pad'))
    if claw:
        for x,y,w,h,a in T:
            r=np.radians(a);tx,ty=x*W+np.sin(r)*h*L*.55,y*L+np.cos(r)*h*L*.55;d=.075*L if abs(a)<10 else .055*L;P.append((cap(tx,ty,tx+np.sin(r)*d-np.sign(x)*.02*W,ty+np.cos(r)*d,.024*W,.008*W),.8,.2,'claw'))
    return P
# ---- cats: round, one leading toe, three lobes behind
def cat(L,W,hind=0):
    P=[];k=.93 if hind else 1
    for x,y,w,h,a in[(-.175,.345,.225,.31,-6),(.135,.290,.225,.31,8),(-.385,.085,.215,.29,-20),(.375,.015,.215,.29,22)]:P.append((ell(x*W,y*L,w*W,h*L*k,a,2.0,.20),1,.45,'toe'))
    P.append((spl([(-.335*W*k,-.36*L),(-.325*W*k,-.24*L),(-.20*W,-.07*L),(-.085*W,-.005*L),(0,-.035*L),(.085*W,-.005*L),(.20*W,-.07*L),(.325*W*k,-.24*L),(.335*W*k,-.36*L),(.225*W*k,-.445*L),(.115*W,-.385*L),(0,-.445*L),(-.115*W,-.385*L),(-.225*W*k,-.445*L)]),.97,.33,'pad'));return P
# ---- bears. right foot: the big toe is on the outside
def bear(L,W,hind,griz):
    P=[];arc=[-.050,.008,.026,.010,-.034] if griz else [-.205,-.040,.045,.035,-.070]  # inner..outer
    xs=[-.395,-.215,-.01,.200,.395];ws=[.155,.178,.188,.198,.210] if griz else [.140,.165,.178,.190,.205];top=(.34 if not hind else .40)*L;U=W
    if hind:arc=[a*.8 for a in arc];arc[0]*=1 if griz else .72
    for x,a,w in zip(xs,arc,ws):
        P.append((ell(x*W,top+a*U,w*W,w*W*1.28,x*22,2.1),1,.45,'toe'));cl=(.115 if griz else .085)*U*(.8 if hind else 1);r0=.030*W;y0=top+a*U+w*W*.64+((.13 if griz else .03) if hind else (.33 if griz else .13))*U
        P.append((cap(x*W*1.02,y0,x*W*1.05-(.02*W if griz else 0),y0+cl*.55,r0,r0*.35),.85,.2,'claw'))
    b=top-.215*U
    if not hind:
        o=(lambda x:x)
        P.append((spl([(-(.44 if griz else .435)*W,b-(.16 if griz else .245)*U),(-.40*W,b-.045*U-(0 if griz else .115*U)),(-.20*W,b-(0 if griz else .025*U)),(.05*W,b+.03*U),(.28*W,b+.015*U),(.45*W,b-.06*U),(.47*W,b-.20*U),(.36*W,b-.315*U),(.12*W,b-.285*U),(-.12*W,b-(.27 if griz else .295)*U),(-.33*W,b-(.27 if griz else .335)*U)]),.9,.25,'pad'));P.append((ell(.31*W,b-.52*U,.17*W,.15*W,0),.7,.4,'pad'))
    else:
        e=-L*.5+.0
        P.append((spl([(-.43*W,b-.12*U),(-.38*W,b-.02*U),(-.15*W,b+.02*U),(.15*W,b+.035*U),(.40*W,b-.01*U),(.47*W,b-.14*U),(.43*W,b-.34*U),(.34*W,(b+e)/2-.05*L),(.27*W,e+.12*L),(.13*W,e+.01*L),(-.06*W,e),(-.17*W,e+.09*L),(-.20*W,(b+e)/2-.03*L),(-.31*W,b-.36*U)]),.88,.22,'pad'))
    return P
# ---- rabbits and hares: fur, pointed toes, no clean pads
def harefoot(L,W,hind,spread=0,pads=0):
    P=[]
    if hind:
        P.append((spl([(-.20*W,-.49*L),(0,-.51*L),(.20*W,-.49*L),(.31*W,-.30*L),(.37*W*(1+spread*.12),0),(.40*W*(1+spread*.12),.18*L),(.22*W,.33*L),(0,.37*L),(-.24*W,.33*L),(-.40*W*(1+spread*.12),.16*L),(-.35*W,0),(-.28*W,-.30*L)]),.62,.32,'fur'))
        T=[(-.30-.10*spread,.20,-16-14*spread),(-.105-.03*spread,.34,-4-4*spread),(.115+.03*spread,.335,5+5*spread),(.30+.10*spread,.19,17+14*spread)]
    else:
        P.append((spl([(-.22*W,-.45*L),(0,-.5*L),(.22*W,-.45*L),(.42*W,-.18*L),(.44*W,.08*L),(.25*W,.27*L),(0,.32*L),(-.27*W,.26*L),(-.44*W,.06*L),(-.40*W,-.18*L)]),.62,.34,'fur'))
        T=[(-.33,.10,-18),(-.13,.28,-5),(.10,.29,5),(.32,.13,18)]
    for x,y,a in T:
        P.append((ell(x*W,y*L,(.20 if hind else .24)*W,(.17 if hind else .26)*L,a,2.0,.35),.95,.45,'fur'));r=np.radians(a);h=(.10 if hind else .15)*L
        P.append((cap(x*W+np.sin(r)*h,y*L+np.cos(r)*h,x*W+np.sin(r)*(h+.055*L),y*L+np.cos(r)*(h+.055*L),.022*W,.008*W),.85,.2,'claw'))
        if pads:P.append((ell(x*W,(y+.02)*L,.115*W,.10*L,a),1,.45,'toe'))
    return P
# ---- rodents: long toes with bulb tips; n=4 front, 5 hind. tl toe length, cl claw length, heel 0..1
def rodent(L,W,hind,cl=.10,fat=1,tl=1,heel=0,splay=1,furry=0,thumb=0,cd=.8):
    """drawn in a unit box (front palm centre at 0,0) then fitted without claws"""
    P=[];C=[]
    if hind:B=[(-.33,.02,-52),(-.175,.20,-9),(0,.235,0),(.175,.20,9),(.33,.02,52)];ln=[.17,.225,.245,.225,.17]
    else:B=[(-.27,.10,-34),(-.10,.215,-9),(.10,.215,9),(.27,.10,34)];ln=[.18,.225,.225,.18]
    for (x,y,a),l in zip(B,ln):
        a*=splay;l*=tl;r=np.radians(a);dx,dy=np.sin(r),np.cos(r);tx,ty=x+dx*l,y+dy*l
        P.append((cap(x,y,tx,ty,.050*fat,.036*fat),.42,.5,'toe'));P.append((ell(tx,ty,.122*fat,.150*fat,a,2.0,.12),1,.45,'toe'));C.append((cap(tx+dx*(.10*fat+cl*.35),ty+dy*(.10*fat+cl*.35),tx+dx*(.10*fat+cl),ty+dy*(.10*fat+cl),.017,.006),cd,.2,'claw'))
    if hind:
        for x,y,w,h in[(-.225,-.045,.15,.17),(-.080,.050,.15,.17),(.080,.050,.15,.17),(.225,-.045,.15,.17)]:P.append((ell(x,y,w*fat**.5,h*fat**.5),1,.42,'pad'))
        P.append((spl([(-.27,-.05),(-.15,.10),(0,.14),(.15,.10),(.27,-.05),(.20,-.19),(0,-.23),(-.20,-.19)]),.45,.3,'fur' if furry else 'sole'))
        if heel:
            P.append((spl([(-.20,-.12),(0,-.08),(.20,-.12),(.17,-.30),(.115,-.30-.30*heel),(0,-.34-.32*heel),(-.115,-.30-.30*heel),(-.17,-.30)]),.55,.3,'fur' if furry else 'sole'))
            if not furry:P.append((ell(-.07,-.30-.12*heel,.10,.15),.85,.4,'pad'));P.append((ell(.085,-.27-.05*heel,.09,.12),.8,.4,'pad'))
    else:
        for x,y in[(-.15,.0),(0,.085),(.15,.0)]:P.append((ell(x,y,.155*fat**.5,.155*fat**.5),1,.42,'pad'))
        for x in(-.115,.115):P.append((ell(x,-.215,.155*fat**.5,.18*fat**.5,x*60),.95,.42,'pad'))
        P.append((spl([(-.20,.05),(0,.16),(.20,.05),(.20,-.20),(.10,-.30),(-.10,-.30),(-.20,-.20)]),.42,.3,'fur' if furry else 'sole'))
        if thumb:P.append((ell(-.235,-.12,.05,.07,-40),.6,.4,'toe'))
    n=len(P);return fit(P+C,L,W,n)
def beaver(L,W,hind):
    P=[]
    if not hind:
        p=rodent(L,W,0,cl=.12,fat=1.05,splay=1.15);return p+[(cap(-.24*W,-.10*L,-.36*W,.02*L,.03*W,.03*W),.7,.4,'toe')]
    T=[(-.24,-.05,-34,.34),(-.13,.02,-17,.44),(0,.045,-1,.47),(.135,.02,14,.44),(.25,-.05,30,.34)];tips=[]
    for x,y,a,l in T:
        r=np.radians(a);tx,ty=x+np.sin(r)*l,y+np.cos(r)*l;tips.append((tx,ty));P.append((cap(x,y,tx,ty,.050,.045),.72,.4,'toe'));P.append((ell(tx,ty,.11,.15,a,2,.1),1,.45,'toe'));P.append((cap(tx+np.sin(r)*.09,ty+np.cos(r)*.09,tx+np.sin(r)*.145,ty+np.cos(r)*.145,.024,.012),.85,.2,'claw'))
        P.append((ell(x+np.sin(r)*l*.5,y+np.cos(r)*l*.5,.085,.12,a),.88,.4,'toe'))
    web=[(-.26,-.12)]
    for i,(tx,ty) in enumerate(tips):
        web.append((tx*.94,ty*.90))
        if i<4:mx,my=(tx+tips[i+1][0])/2,(ty+tips[i+1][1])/2;web.append((mx*.86,my*.80))
    web+=[(.27,-.12),(.15,-.40),(0,-.47),(-.15,-.40)];W0=[R(web,float)]
    P.append((spl(web,200),.40,.12,'web'));P.append((spl([(-.24,-.06),(0,.06),(.25,-.06),(.18,-.30),(.10,-.44),(0,-.47),(-.10,-.44),(-.18,-.30)]),.66,.5,'sole'));return fit(P,L,W)
def porky(L,W,hind):
    P=[(spl([(-.40*W,-.05*L),(-.36*W,.14*L),(-.12*W,.20*L),(.14*W,.20*L),(.38*W,.13*L),(.42*W,-.06*L),(.34*W,-.30*L),(.12*W,-.49*L),(-.12*W,-.49*L),(-.34*W,-.30*L)]),.85,.2,'pebble')];n=5 if hind else 4
    for x in np.linspace(-.40,.40,n):
        y=.43*L-abs(x)*.22*L;P.append((cap(x*W,y-.055*L,x*W*1.05,y+.06*L,.040*W,.018*W),.95,.3,'claw'));P.append((ell(x*W*.9,y-.17*L,.14*W,.10*L,x*20),.38,.5,'pebble'))
    return P
def marten(L,W,hind):
    P=[]
    for x,y,a in[(-.41,-.02,-36),(-.255,.235,-17),(-.015,.325,0),(.235,.255,16),(.405,.03,34)]:
        P.append((ell(x*W,y*L,.27*W,.27*L,a,2),.55,.5,'fur'));P.append((ell(x*W,y*L,.135*W,.15*L,a,2,.1),1,.45,'toe'));r=np.radians(a);P.append((cap(x*W+np.sin(r)*.115*L,y*L+np.cos(r)*.115*L,x*W+np.sin(r)*.165*L,y*L+np.cos(r)*.165*L,.018*W,.007*W),.8,.2,'claw'))
    P.append((spl([(-.36*W,-.22*L),(-.20*W,.02*L),(0,.09*L),(.20*W,.02*L),(.36*W,-.20*L),(.22*W,-.40*L),(0,-.47*L),(-.22*W,-.40*L)]),.55,.3,'fur'))
    for x,y,w,h,a in[(-.17,-.085,.16,.15,30),(0,-.02,.17,.15,0),(.17,-.085,.16,.15,-30)]+([] if hind else[(.17,-.34,.12,.11,0)]):P.append((ell(x*W,y*L,w*W,h*L,a),1,.42,'pad'))
    return P
def badger(L,W,hind):
    P=[];C=[];cl=.20 if not hind else .10
    for x,y,a,w in[(-.385,.045,-20,.15),(-.215,.20,-9,.18),(-.01,.255,0,.19),(.205,.215,9,.18),(.385,.075,20,.155)]:
        P.append((ell(x,y,w,w*1.25,a),1,.45,'toe'));r=np.radians(a*.6);y0=.16+(.09 if not hind else .02)
        C.append((cap(x+np.sin(r)*y0,y+np.cos(r)*y0,x+np.sin(r)*(y0+cl),y+np.cos(r)*(y0+cl),.030,.010),.9,.2,'claw'))
    P.append((spl([(-.37,-.10),(-.24,.05),(0,.11),(.24,.055),(.37,-.09),(.30,-.27),(.10,-.255),(0,-.235),(-.10,-.255),(-.30,-.27)]),.95,.3,'pad'))
    if not hind:P.append((ell(.17,-.42,.16,.15),.75,.4,'pad'))
    return fit(P+C,L,W)
def mus(L,W,hind):
    if not hind:return rodent(L,W,0,cl=.15,fat=.85,tl=1.15,splay=1.25,thumb=1)
    P=[];T=[(-.17,-.10,-46,.30),(-.10,.0,-20,.45),(0,.03,-2,.50),(.10,.0,16,.45),(.17,-.10,40,.30)]
    for x,y,a,l in T:
        r=np.radians(a);tx,ty=x+np.sin(r)*l,y+np.cos(r)*l;P.append((cap(x,y,tx,ty,.066,.050),.34,.5,'fur'));P.append((cap(x,y,tx,ty,.030,.026),.9,.4,'toe'));P.append((ell(tx,ty,.065,.09,a,2,.1),1,.45,'toe'));P.append((cap(tx+np.sin(r)*.06,ty+np.cos(r)*.06,tx+np.sin(r)*.12,ty+np.cos(r)*.12,.013,.006),.85,.2,'claw'))
    P.append((spl([(-.20,-.12),(0,.02),(.20,-.12),(.15,-.28),(.07,-.44),(-.07,-.44),(-.15,-.28)]),.62,.3,'sole'))
    for x,y in[(-.13,-.12),(-.02,-.05),(.11,-.11),(-.03,-.27)]:P.append((ell(x,y,.085,.095),.95,.42,'pad'))
    return fit(P,L,W)
