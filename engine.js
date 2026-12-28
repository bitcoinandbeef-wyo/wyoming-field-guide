/* WebGL2 renderer: terrain, water, sky, instanced plants, birds, and the close-up specimen window. */
var M4={
 mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];return o},
 persp(f,as,n,r){const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/as;o[5]=t;o[10]=(r+n)/(n-r);o[11]=-1;o[14]=2*r*n/(n-r);return o},
 ortho(w,h,n,f){const o=new Float32Array(16);o[0]=1/w;o[5]=1/h;o[10]=-2/(f-n);o[14]=-(f+n)/(f-n);o[15]=1;return o},
 look(e,d,u=[0,1,0]){const z=V.norm(V.mul(d,-1)),x=V.norm(V.cross(u,z)),y=V.cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1])},
 inv(m){const r=new Float32Array(16),a=[...m];const s0=a[0]*a[5]-a[1]*a[4],s1=a[0]*a[6]-a[2]*a[4],s2=a[0]*a[7]-a[3]*a[4],s3=a[1]*a[6]-a[2]*a[5],s4=a[1]*a[7]-a[3]*a[5],s5=a[2]*a[7]-a[3]*a[6],c5=a[10]*a[15]-a[11]*a[14],c4=a[9]*a[15]-a[11]*a[13],c3=a[9]*a[14]-a[10]*a[13],c2=a[8]*a[15]-a[11]*a[12],c1=a[8]*a[14]-a[10]*a[12],c0=a[8]*a[13]-a[9]*a[12],d=1/(s0*c5-s1*c4+s2*c3+s3*c2-s4*c1+s5*c0);
  r[0]=(a[5]*c5-a[6]*c4+a[7]*c3)*d;r[1]=(-a[1]*c5+a[2]*c4-a[3]*c3)*d;r[2]=(a[13]*s5-a[14]*s4+a[15]*s3)*d;r[3]=(-a[9]*s5+a[10]*s4-a[11]*s3)*d;r[4]=(-a[4]*c5+a[6]*c2-a[7]*c1)*d;r[5]=(a[0]*c5-a[2]*c2+a[3]*c1)*d;r[6]=(-a[12]*s5+a[14]*s2-a[15]*s1)*d;r[7]=(a[8]*s5-a[10]*s2+a[11]*s1)*d;r[8]=(a[4]*c4-a[5]*c2+a[7]*c0)*d;r[9]=(-a[0]*c4+a[1]*c2-a[3]*c0)*d;r[10]=(a[12]*s4-a[13]*s2+a[15]*s0)*d;r[11]=(-a[8]*s4+a[9]*s2-a[11]*s0)*d;r[12]=(-a[4]*c3+a[5]*c1-a[6]*c0)*d;r[13]=(a[0]*c3-a[1]*c1+a[2]*c0)*d;r[14]=(-a[12]*s3+a[13]*s1-a[14]*s0)*d;r[15]=(a[8]*s3-a[9]*s1+a[10]*s0)*d;return r}
};
var LIGHT=`
uniform vec3 uSun,uSunC,uSkyC,uGndC,uFogC,uEye;uniform float uFogD;uniform mat4 uSM,uSM2;uniform highp sampler2DShadow uShadow,uShadow2;uniform float uShOn,uClip;
float sh1(highp sampler2DShadow t,vec3 p,float s){float r=0.;for(int i=0;i<5;i++){vec2 o=i==4?vec2(0.):vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*.8;r+=texture(t,vec3(p.xy+o*s,p.z));}return r*.2;}
float shadow(vec3 w,vec3 n){if(uShOn<.5)return 1.;vec4 s=uSM*vec4(w+n*.05,1.);vec3 p=s.xyz*.5+.5;vec2 e=abs(s.xy);float k=smoothstep(.78,.97,max(e.x,e.y));if(p.z>1.)k=1.;float a=1.,b=1.;
 if(k<1.)a=sh1(uShadow,p-vec3(0.,0.,.0009),1./2048.);
 if(k>0.&&uShOn>1.5){vec4 q=uSM2*vec4(w+n*.3,1.);vec3 r=q.xyz*.5+.5;vec2 f=abs(q.xy);float m=smoothstep(.84,.98,max(f.x,f.y));if(m<1.&&r.z<1.)b=mix(sh1(uShadow2,r-vec3(0.,0.,.0012),1./2048.),1.,m);}
 return mix(a,b,k);}
vec3 fog(vec3 c,vec3 w){vec3 d=w-uEye;float l=length(d);float f=1.-exp(-l*uFogD*(.30+.70*exp(-max(0.,(w.y+uEye.y)*.5)*.0009)));f=max(f,smoothstep(43000.,50500.,max(abs(w.x),abs(w.z))));float g=pow(max(0.,dot(d/max(l,.001),uSun)),8.);return mix(c,mix(uFogC,uSkyC*1.5,.35*exp(-l*.00004))+uSunC*g*.08,f);}
vec3 tone(vec3 c){c*=.80;c*=1.12;c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);c=pow(max(c,0.),vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));return mix(vec3(l),c,1.06);}
vec3 bumpN(vec3 p,vec3 n,float h,float s){vec3 dx=dFdx(p),dy=dFdy(p);vec3 r1=cross(dy,n),r2=cross(n,dx);float d=dot(dx,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-s*g+n*1e-9);}
`;
var NOISE=`
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float ns(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 x){return ns(x)*.5+ns(x*2.03+7.)*.27+ns(x*4.1+3.)*.15+ns(x*8.3+1.)*.08;}
`;
/* Sky colour for a direction: a photographed cloudscape, relit for the hour */
var SKYF=`
uniform sampler2D uSky;uniform vec3 uZen;
vec3 skyCol(vec3 d,float soft){float h=max(0.,d.y);vec3 c=mix(uFogC,uZen,1.-exp(-h*3.6));float s=max(0.,dot(d,uSun));c+=uSunC*(pow(s,6.)*.07+pow(s,50.)*.14);
 float az=atan(d.z,d.x)-atan(uSun.z,uSun.x);vec2 u=vec2(.595+az*.1591549,1.-asin(clamp(d.y,0.,1.))*.6366);vec2 q=d.xz/(h+.10);vec2 wob=vec2(fb(q*3.)-.5,fb(q*3.+9.)-.5);
 vec3 t=textureLod(uSky,u+wob*vec2(.006,.012),soft).rgb;float k=t.g+(fb(q*5.5)-.5)*.42*(1.-soft*.3)*smoothstep(0.,.2,h);k=smoothstep(.28,.92,k)*smoothstep(.0,.07,h);float ci=smoothstep(.55,.95,fb(q*vec2(.9,1.5)+3.)*.7+fb(q*vec2(2.6,4.)+11.)*.3)*smoothstep(.12,.5,h)*.16;c=mix(c,uSunC*.22+uSkyC*1.15,ci);float l=smoothstep(.42,.98,t.r+(fb(q*4.+3.)-.5)*.16);
 vec3 cl=uSunC*(.13+.30*l+.22*pow(s,5.)*(1.-k*.6))+uSkyC*(.72+.35*l);cl=mix(cl,c,.12+.5*exp(-h*7.));return mix(c,cl,k*.94);}
`;
var NOSH=LIGHT.replace(/,uShadow2;/,';').replace(/uniform highp sampler2DShadow uShadow;/,'').replace(/float sh1[\s\S]*?return mix\(a,b,k\);\}\n/,'');
var SH={
 terrain:[`#version 300 es
precision highp float;layout(location=0)in vec3 g;layout(location=3)in vec4 iP;uniform mat4 uVP;uniform highp sampler2D uHt,uHf;out vec3 w;
float HD(vec2 x){vec2 g=(x+7995.)/10.;g=clamp(g,vec2(0.),vec2(1598.999));ivec2 i=ivec2(floor(g));vec2 f=fract(g);float a=texelFetch(uHt,i,0).r,b=texelFetch(uHt,i+ivec2(1,0),0).r,c=texelFetch(uHt,i+ivec2(0,1),0).r,d=texelFetch(uHt,i+ivec2(1,1),0).r;return f.x+f.y<1.?a+(b-a)*f.x+(c-a)*f.y:d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);}
float HF(vec2 x){vec2 g=clamp((x+51150.)/100.,vec2(0.),vec2(1022.999));ivec2 i=ivec2(floor(g));vec2 f=fract(g);return mix(mix(texelFetch(uHf,i,0).r,texelFetch(uHf,i+ivec2(1,0),0).r,f.x),mix(texelFetch(uHf,i+ivec2(0,1),0).r,texelFetch(uHf,i+ivec2(1,1),0).r,f.x),f.y);}
void main(){vec2 x=iP.xy+g.xy*iP.z;float k=smoothstep(7600.,7950.,max(abs(x.x),abs(x.y))),y=k>=1.?HF(x):k<=0.?HD(x):mix(HD(x),HF(x),k);w=vec3(x.x,y-g.z*iP.z*.05,x.y);gl_Position=uVP*vec4(w,1.);}`,
`#version 300 es
precision highp float;precision highp sampler2DShadow;precision highp sampler2DArray;in vec3 w;out vec4 o;uniform sampler2D uMapA,uMapN,uFN,uPh,uPf,uRefl;uniform sampler2DArray uMat;uniform float uSnow,uGreen,uTime,uIce,uReflY;uniform vec3 uRes;uniform vec4 uTrk[18],uTrkP[18];uniform int uTrkN;uniform vec3 uTrkB;${LIGHT}${NOISE}${SKYF}
vec3 T(vec2 u,float l){return texture(uMat,vec3(u,l)).rgb*2.28;}
const mat2 RR=mat2(.8,-.6,.6,.8);
vec3 G(float l,float s,float k){vec3 a=T(w.xz/s,l),b=T(RR*w.xz/(s*6.3)+.37,l);return mix(a,b,k)*mix(vec3(1.),mix(b,vec3(1.),k),.55);}
float W(vec2 q,float t){return ns(q+vec2(t,t*.6))+.5*ns(q*2.7-vec2(t*1.3,t))+.22*ns(q*6.1+vec2(t,-t*1.7));}
void main(){if(w.y<uClip)discard;float k0=smoothstep(7600.,7950.,max(abs(w.x),abs(w.z)));float dist=length(w-uEye),near=exp(-dist*.016),k=1.-exp(-dist*.012);
 vec2 uv=(w.xz+8000.)/16000.,uf=(w.xz+51200.)/102400.;vec4 a=vec4(.4,0.,.2,.2),nm=vec4(.5,.5,.5,1.),nf=texture(uFN,uf);vec3 ph;
 if(k0<1.){a=texture(uMapA,uv);nm=texture(uMapN,uv);}
 vec2 nx=mix(nm.rg,nf.rg,k0)*2.-1.;vec3 n=normalize(vec3(nx.x,sqrt(max(.02,1.-dot(nx,nx))),nx.y));
 ph=k0<1.?mix(texture(uPh,uv,-.5).rgb,texture(uPf,uf).rgb,k0):texture(uPf,uf).rgb;ph=pow(ph,vec3(2.2));
 float n1=fb(w.xz*.021),n2=fb(w.xz*.21+4.),slope=1.-n.y;float sd=(nm.a*255.-128.)*.5+(n2-.5)*1.6;if(k0>.5)sd=99.;
 vec3 v=normalize(uEye-w);float sh=shadow(w,n);
 if(sd<0.&&k0<.5){/* lakes and rivers lie on the surveyed surface */
  if(uRes.z<-.5)discard;
  float fl=smoothstep(.010,.045,slope);vec2 q=w.xz*.6;float t=uTime*(.35+fl*1.3),e=.1,A=W(q,t),Bx=W(q+vec2(e,0.),t),Cz=W(q+vec2(0.,e),t),dp=min(9.,-sd*.35);
  float calm=smoothstep(.30,.72,fb(w.xz*.0035+uTime*.006));float rg=mix(.24*mix(.10,1.,calm),.9,fl)/(1.+dist*.010);vec3 N=normalize(vec3((A-Bx)*rg,1.,(A-Cz)*rg));float f=.025+.975*pow(1.-max(0.,dot(N,v)),5.);vec3 r=reflect(-v,N);r.y=abs(r.y)+.01;vec3 sky=skyCol(normalize(r),2.);
  vec3 deep=mix(vec3(.05,.13,.13),vec3(.012,.05,.075),smoothstep(0.,5.,dp));deep=mix(deep,ph*.6+vec3(0.,.008,.012),.45);vec3 bed=vec3(.20,.18,.14)*(.6+.6*fb(w.xz*1.9));vec3 c=mix(bed*(uSunC*.5*sh+uSkyC),deep*(uSunC*.42*sh+uSkyC*1.1),smoothstep(0.,1.4,dp));
  vec3 tr=mix(vec3(.07,.10,.07)*(uSkyC+uSunC*.3),sky,smoothstep(.02,.26,r.y));bool pr=uRes.z>.5&&abs(w.y-uReflY)<2.5;if(!pr)c=mix(c,tr,f);{vec3 Ng=normalize(vec3(N.x*3.,1.,N.z*3.));float sg=max(0.,dot(reflect(-v,Ng),uSun)),sk=step(.72,h2(floor(w.xz*mix(9.,2.,smoothstep(8.,120.,dist)))+floor(uTime*7.)));c+=uSunC*(pow(sg,900.)*9.+pow(sg,140.)*(.5+3.*sk)+pow(sg,24.)*.06)*sh;}
  float foam=fl*(.15+.75*smoothstep(.35,.8,slope*6.))*smoothstep(.35,.75,ns(w.xz*vec2(1.6,1.6)+uTime*vec2(1.1,.7))*.6+.4*ns(w.xz*4.-uTime*2.));c=mix(c,vec3(.75)*(uSunC*.4+uSkyC),clamp(foam,0.,.85));
  c=mix(c,vec3(.72,.80,.87)*(uSunC*.55*sh+uSkyC)*(.85+.25*fb(w.xz*.2)),uIce*(1.-fl*.7));vec3 oc=tone(fog(c,w));
  if(pr){vec2 s=gl_FragCoord.xy/uRes.xy;vec3 m=texture(uRefl,s+N.xz*vec2(.55,.9)*min(1.,14./dist+.03)).rgb;oc=mix(oc,m*.97,clamp(f*1.15,0.,1.)*(1.-uIce*.85));}o=vec4(oc,1.);return;}
 float rl=dot(ph,vec3(.3,.59,.11)),gn=clamp((ph.g*2.-ph.r-ph.b)/(rl+.02)*2.2,0.,1.);
 float rockA=max(a.a*smoothstep(.10,.30,slope+(n2-.5)*.12+rl*.35),smoothstep(.30,.48,slope+(n2-.5)*.10));
 /* the survey photo gives the colour; scanned ground gives the texture under your feet */
 vec3 tw=pow(abs(n),vec3(4.));tw/=tw.x+tw.y+tw.z;float nv=fb(vec2(w.x+w.z,w.y*1.7)*.05);vec3 q=w+vec3(nv*3.);
 vec3 r1=T(q.zy/5.5,4.)*tw.x+T(q.xz/5.5,4.)*tw.y+T(q.xy/5.5,4.)*tw.z,r3=T(q.zy/17.,5.)*tw.x+T(q.xz/15.,3.)*tw.y+T(q.xy/17.+.5,5.)*tw.z,r4=T(q.zy/83.+.2,6.)*tw.x+T(q.xz/90.,6.)*tw.y+T(q.xy/83.,6.)*tw.z;
 float mid=exp(-dist*.0007);vec3 rk=mix(vec3(1.),r1,near)*mix(vec3(1.),pow(r3,vec3(1.35)),.95*mid)*mix(vec3(1.),pow(r4,vec3(1.6)),.9*smoothstep(12000.,500.,dist));
 vec3 tg=G(0.,2.7,k),tf=G(1.,2.2,k),td=G(2.,2.3,k);float wet=smoothstep(.25,.8,a.r+(n1-.5)*.5),fr=smoothstep(.25,.6,a.b);vec3 gd=mix(mix(td,T(w.xz/1.7,2.),.5*near),tg,wet);gd=mix(gd,tf,fr);gd=mix(vec3(1.),pow(gd,vec3(1.3)),.25+.75*exp(-dist*.006));
 vec3 c=ph*(.80-.18*(1.-rockA)*(1.-fr)*exp(-dist*.004))+.004;
 /* season: grass and shrubs cure, evergreens do not */
 float ev=smoothstep(.05,.02,rl)*gn;c=mix(c,vec3(rl)*vec3(1.55,1.22,.70)*1.2,(1.-uGreen)*(.35+.65*gn)*(1.-rockA)*(1.-ev)*.75);c=mix(c,c*vec3(.80,1.10,.66),uGreen*(1.-rockA)*(1.-fr)*wet*.45);
 /* under the trees the photo sees only crowns, so close by the floor shows instead */
 c=mix(c,mix(vec3(.105,.078,.048),vec3(.085,.095,.04),smoothstep(.35,.7,n2))*1.1,fr*(1.-rockA)*exp(-dist*.004)*.85);
 float r0=max(rl,.06);r0=r0/(1.+r0*2.6);vec3 rb=vec3(r0)*mix(vec3(1.),ph/max(rl,.01),.7)*vec3(.98,.97,1.);if(slope>.36&&rockA>.02){float stp=smoothstep(.36,.68,slope),ly=w.y*.21+fb(w.xz*.006)*14.,st=fb(vec2(ly,dot(w.xz,vec2(.013,.009))))*.62+ns(vec2(ly*3.7,w.x*.02))*.38,vs=ns(vec2(dot(w.xz,vec2(.7,-.7))*.9,w.y*.045));
  float crk=smoothstep(.55,.42,ns(vec2(dot(w.xz,vec2(.6,.8))*.11+st*2.,w.y*.012)))*smoothstep(.5,.85,slope);rk*=mix(1.,(.52+.96*st)*(.80+.40*vs)*(1.-.45*crk),stp);{float lg=fract(ly*.9+st*.6),led=smoothstep(0.,.14,lg)*smoothstep(1.,.5,lg),fw=length(fwidth(w));n=bumpN(w,n,(led*.9+vs*.45-crk*.8)*stp,.55*smoothstep(2.5,.25,fw));rk*=mix(1.,.62+.5*led,stp*smoothstep(4.,.5,fw));}rb=mix(rb,rb*mix(vec3(1.16,.98,.80),vec3(.88,.96,1.08),st),stp*.7)*mix(1.,.74,smoothstep(.5,.95,slope));}
 c=mix(c*gd,rb*rk,rockA);
 c=mix(c,vec3(.20,.165,.12)*gd*(.75+.6*n2),.5*smoothstep(.25,.65,near)*(1.-rockA)*(1.-smoothstep(.2,.6,a.g)));
 /* game trails: worn dirt where the animals walk, with their prints pressed into it */
 float trl=0.,prn=0.;if(near>.45&&k0<.5&&distance(w.xz,uTrkB.xy)<uTrkB.z)for(int i=0;i<uTrkN;i++){vec4 sg=uTrk[i],P=uTrkP[i];vec2 ab=sg.zw-sg.xy;float L=length(ab);vec2 dr=ab/max(L,.01),rel=w.xz-sg.xy;float t=dot(rel,dr),x=dot(rel,vec2(-dr.y,dr.x));if(t<-.6||t>L+.6||abs(x)>1.6)continue;
  x-=(ns(vec2(t*.3,float(i)*7.3))-.5)*.7;float e=smoothstep(-.6,.4,t)*smoothstep(L+.6,L-.4,t);trl=max(trl,smoothstep(P.w,P.w*.25,abs(x)+(n2-.5)*.25)*e);
  float kk=t/P.x,sd2=mod(floor(kk),2.)*2.-1.;vec2 q=vec2(x-sd2*P.y*.85,(fract(kk)-.5)*P.x)/P.y;float m;
  if(P.z<.5){vec2 a=vec2(abs(q.x)-.21,q.y);m=smoothstep(0.,-.09,length(a*vec2(2.1,1.))-.5+.22*smoothstep(-.1,.5,q.y));}
  else{float pad=length((q-vec2(0.,-.14))*vec2(1.,1.4))-.30,toe=1e9;for(int j=0;j<4;j++){float an=(float(j)-1.5)*.44;toe=min(toe,length(q-vec2(sin(an)*.36,.16+cos(an)*.25))-.11);}m=smoothstep(0.,-.06,min(pad,toe));}
  prn=max(prn,m*e);}
 if(trl>0.){trl*=(1.-rockA)*smoothstep(.45,.6,near);vec3 dirt=vec3(.21,.165,.118)*T(w.xz/1.3,2.)*(.8+.4*n2);c=mix(c,dirt,trl*.9);c*=1.-.5*prn*trl;n=bumpN(w,n,-prn*trl,.05);}
 if(near>.3){float bl=mix(2.,mix(0.,1.,step(.5,a.b)),step(.45,wet)),e=.012;vec2 u=w.xz/2.3;float h0=T(u,bl).g;vec2 gg=vec2(T(u+vec2(e,0.),bl).g-h0,T(u+vec2(0.,e),bl).g-h0);n=normalize(n-vec3(gg.x,0.,gg.y)*.55*(1.-rockA)*smoothstep(.3,.7,near));}
 if(rockA>.05){vec3 dv=vec3(dot(r3-1.,vec3(.33)),dot(r4-1.,vec3(.33)),dot(r1-1.,vec3(.33)));n=normalize(n+vec3(dv.x,0.,dv.y)*.55*rockA*mid+vec3(dv.z,0.,-dv.x)*.35*rockA*near);}
 float sn=smoothstep(-90.,90.,w.y-uSnow+(n1-.5)*420.+(n2-.5)*90.)*smoothstep(.50,.20,slope+(n2-.5)*.16+(dot(rk,vec3(.33))-1.)*.10);c=mix(c,vec3(.84,.88,.94)*(.94+.06*tf.g),sn);
 float d=max(0.,dot(n,uSun)),ao=mix(1.,mix(.55,1.25,nm.b),1.-k0);d=mix(d,uSun.y*.75+.1,.18);vec3 amb=mix(uGndC,uSkyC,n.y*.5+.5);
 o=vec4(tone(fog(c*(uSunC*d*sh+amb*min(1.1,ao)*1.15)*mix(1.,ao,.25),w)),1.);}`],
 inst:[`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 c;layout(location=3)in vec4 iP;layout(location=4)in vec2 iR;layout(location=5)in vec4 t;
uniform mat4 uVP;uniform vec4 uSea;uniform vec3 uFall;uniform float uTime,uSway,uH,uFlap,uBank,uBark,uGz,uFur0;uniform vec4 uGait,uFur;out float fsh;out float fln;out vec3 w;out vec3 N;out vec3 col;out vec3 lp;out vec3 ln;out vec2 tc;flat out float lay;flat out int prt;out float ao;
void main(){int part=int(c.a*255.+.5);prt=part;lay=floor(t.z+.5);tc=vec2(t.x,255.-t.y)/255.;ao=t.w/255.;lp=p;ln=n;if(part>=7){tc=vec2(t.x*256.+t.y,t.z*256.+t.w)/65535.;lay=0.;ao=1.;}
 if((part==1&&uSea.z<.02)||(part==2&&uSea.x<.5)||(part==3&&uSea.y<.5)){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 q=p,m=n;fsh=0.;fln=1.;
 if(uFur.y>0.){/* fur: the coat is drawn again and again, each layer a little further out, and only the hairs show */
  fsh=(float(gl_InstanceID)+uFur0)/uFur.y;if(part!=11&&part!=7&&fsh>0.){gl_Position=vec4(2.,2.,2.,1.);return;}
  float top=0.;if(part==11){float leg=smoothstep(uGait.w*.45,uGait.w*1.15,p.y),face=smoothstep(abs(uGz)*1.25,abs(uGz)*1.7,p.z);top=smoothstep(.15,.85,n.y)*smoothstep(uGait.w*1.05,uGait.w*1.5,p.y);fln=mix(.28,1.,leg)*(1.+uFur.z*top)*mix(1.,.3,face);}vec3 fl=vec3(0.,-.55,-.8);fl-=n*dot(fl,n);
  q+=(n*fsh*mix(.38,1.,top*min(1.,uFur.z))+fl*fsh*(.35+.65*fsh)*uFur.w)*uFur.x*fln;m=normalize(n+fl*fsh*uFur.w*.6);}
 if(uGait.w>0.){if(part==8&&uGz<0.&&p.y>uGait.w*1.2){gl_Position=vec4(2.,2.,2.,1.);return;}float z=abs(uGz),a=uGait.y*smoothstep(1.,.85,abs(p.z)/z),r=uGait.x+(p.x*p.z>0.?0.:3.1416),h=clamp(1.-p.y/uGait.w,0.,1.);q.z+=a*h*sin(r);q.y+=a*.45*h*max(0.,cos(r));float c=cos(uGait.z),d=sin(uGait.z);q=vec3(q.x,q.y*c+q.z*d,q.z*c-q.y*d);m=vec3(m.x,m.y*c+m.z*d,m.z*c-m.y*d);}
 if(part==5||part==6||part==10){float s=q.x<0.?-1.:1.;float a=uFlap*s*smoothstep(0.,1.,abs(q.x)*3.);float cs=cos(a),sn=sin(a);q=vec3(q.x*cs-0.*sn,q.y+abs(q.x)*sin(uFlap),q.z);}
 float cb=cos(uBank),sb=sin(uBank);q=vec3(q.x*cb-q.y*sb,q.x*sb+q.y*cb,q.z);
 float cs=cos(iR.x),sn=sin(iR.x);q=vec3(q.x*cs+q.z*sn,q.y,-q.x*sn+q.z*cs)*iP.w;N=vec3(m.x*cs+m.z*sn,m.y,-m.x*sn+m.z*cs);
 vec3 W=q+iP.xyz;float k=clamp(p.y/max(uH,.01),0.,1.2);k*=k;float ph=dot(iP.xz,vec2(.13,.17));float gu=.5+.5*sin(dot(iP.xz,vec2(.8,.6))*.045-uTime*.9+sin(dot(iP.xz,vec2(-.6,.8))*.03+uTime*.13)*2.5);gu*=gu;W.xz+=(vec2(sin(uTime*1.3+ph)+.4*sin(uTime*3.1+ph*3.+p.y*4./max(uH,.05)),.6*cos(uTime*1.1+ph))*(.45+.9*gu)+vec2(.8,.6)*gu*1.6)*uSway*k*iP.w;
 if(lay>.5&&lay<32.5)W+=vec3(sin(uTime*2.3+p.x*3.+ph),sin(uTime*2.9+p.z*3.),cos(uTime*2.1+p.y*2.))*uSway*.16*(1.-tc.y);
 w=W;col=c.rgb;if(part==1)col=mix(col,uFall*(.75+.5*dot(c.rgb,vec3(.33))),uSea.w);col=pow(col,vec3(2.2))*iR.y;if(part==2){/* petals: keep their colour in full sun instead of bleaching to white */float pl=dot(col,vec3(.3,.59,.11));col=max(vec3(0.),mix(vec3(pl),col,1.18))*.82;}if(part==1||part==4){float l=dot(col,vec3(.3,.59,.11));col=mix(vec3(l),col,mix(.70,.92,uSea.w))*mix(.50,.82,uSea.w)*(uBark<-1.5?1.35:1.);}gl_Position=uVP*vec4(W,1.);}`,
`#version 300 es
precision highp float;precision highp sampler2DShadow;precision highp sampler2DArray;in vec3 w;in vec3 N;in vec3 col;in vec3 lp;in vec3 ln;in vec2 tc;flat in float lay;flat in int prt;in float ao;in float fsh;in float fln;out vec4 o;uniform sampler2DArray uLeaf,uMat;uniform sampler2D uPlum;uniform float uSnowC,uGlow,uBark,uBS,uAlb;uniform vec4 uFur;
float fh3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
/* one layer of hairs: x is how much of this spot is hair, y a number that differs from hair to hair */
vec2 strand(vec3 g,float s){vec3 i=floor(g),f=fract(g);float r=fh3(i),r2=fh3(i+17.3),r3=fh3(i+41.7);vec2 c=vec2(.3+.4*r,.3+.4*r2);float d=length(f.xy-c),len=.45+.55*r3,wd=.43*(1.-.78*s/len);return vec2(s>len?0.:smoothstep(wd,wd*.5,d),r3);}${LIGHT}
vec2 furS(){vec3 a=abs(ln);vec3 g=a.y>a.x?vec3(lp.x,lp.z*.16,lp.y):vec3(lp.y,lp.z*.16,lp.x);float px=length(fwidth(lp));float dn=1./max(.0016*uBS,px*.9);float lod=log2(dn),l0=floor(lod),lf=lod-l0;
  g.xy+=(texture(uMat,vec3(g.xy*9./uBS,4.)).rg-.2)*.012*uBS;vec3 g1=g*exp2(l0+1.),g2=g*exp2(l0);g1.x+=fh3(vec3(floor(g1.y),7.,floor(g1.z)))*.9;g2.x+=fh3(vec3(floor(g2.y),7.,floor(g2.z)))*.9;g1.y+=fh3(vec3(floor(g1.x),3.,floor(g1.z)))*.9;g2.y+=fh3(vec3(floor(g2.x),3.,floor(g2.z)))*.9;vec2 h0=strand(g1,fsh),h1=strand(g2,fsh);return mix(h1,h0,lf);}
void main(){if(w.y<uClip)discard;vec3 n=normalize(N);vec3 v=normalize(uEye-w);float leafy=prt>=1&&prt<=4?1.:0.,al=1.,gl=0.;vec3 c0=col;
 if(lay>.5){float l=mod(lay-1.,32.);vec4 t=texture(uLeaf,vec3(tc,l),-.7);c0*=l>12.5&&l<13.5?mix(vec3(1.),t.rgb*2.16,.55)*1.12:t.rgb*2.16*(l>8.5&&l<12.5?.80:1.);n=normalize(n+(dot(t.rgb,vec3(.33))-.46)*vec3(uSun.x,.6,uSun.z)*.9);if(lay<32.5){al=uAlb>.5?step(.42,t.a):clamp((t.a-.45)/max(fwidth(t.a),.06)+.5,0.,1.);if(al<.08)discard;}else n=normalize(bumpN(w,n,dot(t.rgb,vec3(.33)),.0009));gl=.10;}
 else if(uBark>=0.&&prt==0){vec3 a=abs(ln);vec3 q=lp/uBS;vec3 t=(a.x>a.z?texture(uMat,vec3(q.zy,uBark)):texture(uMat,vec3(q.xy,uBark))).rgb;if(a.y>.8)t=texture(uMat,vec3(q.xz,uBark)).rgb;t*=2.28;c0*=pow(t,vec3(1.5));n=bumpN(w,n,dot(t,vec3(.33)),.004*uBS);}
 else if(prt>=7){if(prt==7||prt==10){if(prt==10&&dot(n,v)<0.)discard;vec3 t=texture(uPlum,tc,-.6).rgb;c0=pow(t,vec3(2.2))*.46;c0=mix(vec3(dot(c0,vec3(.3,.59,.11))),c0,1.12);n=bumpN(w,n,dot(t,vec3(.3,.59,.11)),.0022);if(prt==7&&uFur.y>0.){vec2 hh=furS();if(fsh>0.){al=hh.x*smoothstep(1.02,.85,fsh);if(al<.06)discard;}c0*=mix(.74,1.04,pow(fsh,.7))*(.94+.12*hh.y);}gl=.07+.09*pow(1.-max(0.,dot(n,v)),3.);}else if(prt==11&&uFur.y>0.){
  /* hairs lie along the body: cells are long from nose to tail and fine across */
  vec2 hh=furS();
  if(fsh>0.){al=hh.x*smoothstep(1.02,.9,fsh);if(al<.06)discard;}
  float clump=dot(texture(uMat,vec3(vec2(lp.x+lp.y,lp.z*.16)*vec2(3.1,2.2)/uBS,4.)).rgb,vec3(.33))*2.28;
  c0*=mix(.5,.92,pow(fsh,.7))*(.9+.2*hh.y)*mix(1.,clamp(clump,.6,1.4),.35);c0=mix(vec3(dot(c0,vec3(.3,.59,.11))),c0,.86);c0*=uGlow>.01?.82:1.;gl=-1.;}
 else if(prt==11){vec3 a=abs(ln),q=lp/uBS;vec2 f=a.y>.62?q.xz:a.z>.72?q.xy:vec2(q.y,q.z);float t=dot(texture(uMat,vec3(f*vec2(4.6,.75),4.)).rgb,vec3(.33))*2.28,s=dot(texture(uMat,vec3(f*vec2(11.,1.6),1.)).rgb,vec3(.33))*2.28;c0*=clamp(mix(1.,t*s,.75),.4,1.6)*mix(.62,1.,smoothstep(-.95,.15,ln.y));c0=mix(vec3(dot(c0,vec3(.3,.59,.11))),c0,.70);c0*=uGlow>.01?.70:1.;gl=.012+.05*pow(1.-max(0.,dot(n,v)),3.);}else gl=prt==9?2.2:.22;}
 else if(lay<.5&&(prt==0||prt==3||prt>4)){vec3 a=abs(ln);vec2 q=a.y>.75?lp.xz:a.x>a.z?lp.zy:lp.xy;float t=dot(texture(uMat,vec3(q*7.,4.)).rgb*texture(uMat,vec3(q*vec2(31.,19.),1.)).rgb,vec3(.33))*5.2;c0*=mix(1.,t,.55);}
 if(!gl_FrontFacing&&leafy<.5&&dot(n,v)<0.)n=-n;if(leafy>.5&&dot(n,v)<-.25)n=normalize(n+v*.6);
 if(uAlb>.5){o=vec4(sqrt(c0*(.35+.65*ao)),1.);return;}
 float d=dot(n,uSun),sh=shadow(w,n);float dif=mix(max(0.,d),max(0.,d*.70+.30),prt>=7?.62:leafy);float tr=leafy*(pow(max(0.,dot(-v,uSun)),3.)*.6+.06);vec3 amb=mix(uGndC,uSkyC,n.y*.5+.5);
 vec3 c=mix(c0,vec3(.84,.89,.95),uSnowC*smoothstep(.15,.7,n.y)*(leafy>.5?smoothstep(.75,1.5,dot(c0,vec3(.33))/max(.02,dot(col,vec3(.33))))*.85+.12:1.));vec3 h=normalize(v+uSun);float sp=pow(max(0.,dot(n,h)),prt==9?180.:prt==7?14.:28.)*gl;
 if(gl<0.){/* hair shines along its length and glows at the edges against the light */
  vec3 T=normalize(cross(n,vec3(1.,0.,0.))+n*.35);float th=dot(T,h),kk=pow(sqrt(max(0.,1.-th*th)),90.)*.05*smoothstep(-.1,.3,d);float rim=pow(1.-max(0.,dot(n,v)),3.)*(.05+.4*pow(max(0.,dot(-v,uSun)),2.));
  dif=max(0.,d*.72+.28)*mix(.62,.86,fsh);sp=kk*(.4+.6*fsh);tr=rim;}
 vec3 L=c*(uSunC*(dif*mix(.55,1.,ao)+tr*(gl<0.?vec3(1.):vec3(.9,1.05,.5)))*sh+amb*ao*1.05)+uSunC*sp*sh*ao*(gl<0.?c*3.+.02:vec3(1.))+c*uGlow;
 o=vec4(tone(fog(L,w)),al);}`],
 imp:[`#version 300 es
precision highp float;layout(location=0)in vec2 p;layout(location=3)in vec4 iP;layout(location=4)in vec2 iR;uniform mat4 uVP;uniform vec3 uEye;uniform vec4 uBox;uniform float uLay;out vec3 w;out vec3 N;out vec3 tc;out float ti;
void main(){vec2 e=normalize(uEye.xz-iP.xz);vec3 r=vec3(-e.y,0.,e.x);float x=(p.x*2.-1.);w=iP.xyz+(r*x*uBox.x+vec3(0.,mix(uBox.y,uBox.z,p.y),0.))*iP.w;N=r*x*1.1+vec3(e.x,.55+.5*p.y,e.y)*.75;tc=vec3(fract(iR.x*.7)>.5?p.x:1.-p.x,p.y,uLay);ti=iR.y;gl_Position=uVP*vec4(w,1.);}`,
`#version 300 es
precision highp float;precision highp sampler2DShadow;precision highp sampler2DArray;in vec3 w;in vec3 N;in vec3 tc;in float ti;out vec4 o;uniform sampler2DArray uImp;uniform float uSnowC;${LIGHT}
void main(){if(w.y<uClip)discard;vec2 s=fwidth(tc.xy)*256.;float lod=max(0.,log2(max(s.x,s.y)));vec4 t=texture(uImp,tc,-.4);float a=clamp((t.a*(1.+lod*.28)-.42)*3.2+.5,0.,1.);if(a<.1)discard;vec3 c=t.rgb*t.rgb*ti,n=normalize(N+(t.g-.35)*.8);
 float d=dot(n,uSun);vec3 v=normalize(uEye-w);c=mix(c,vec3(.84,.89,.95),uSnowC*.5*smoothstep(.45,.95,t.g*2.));vec3 L=c*(uSunC*(max(0.,d*.72+.28)*.92+pow(max(0.,dot(-v,uSun)),3.)*.35)*shadow(w,vec3(0.,1.,0.))+mix(uGndC,uSkyC,.5+.4*n.y)*.85);o=vec4(tone(fog(L,w)),a);}`],
 depth:[null,`#version 300 es
precision highp float;precision highp sampler2DArray;in vec2 tc;flat in float lay;uniform sampler2DArray uLeaf;void main(){if(lay>.5&&lay<32.5&&texture(uLeaf,vec3(tc,lay-1.)).a<.4)discard;}`],
 grass:[`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 uvk;uniform mat4 uVP;uniform highp sampler2D uHt;uniform sampler2D uMapA;uniform vec3 uEye;uniform float uTime,uHalf,uGreen,uSnow,uR,uR0,uBig;uniform vec4 uTgt;uniform int uN;uniform vec4 uTrk[18],uTrkP[18];uniform int uTrkN;uniform vec3 uTrkB;out vec3 w;out vec3 col;out float t;out vec2 tc;flat out float kind;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float H(vec2 x){vec2 g=(x+uHalf)/10.;ivec2 i=ivec2(floor(g));vec2 f=fract(g);float a=texelFetch(uHt,i,0).r,b=texelFetch(uHt,i+ivec2(1,0),0).r,c=texelFetch(uHt,i+ivec2(0,1),0).r,d=texelFetch(uHt,i+ivec2(1,1),0).r;return f.x+f.y<1.?a+(b-a)*f.x+(c-a)*f.y:d+(c-d)*(1.-f.x)+(b-d)*(1.-f.y);}
void main(){float st=2.*uR/float(uN);vec2 g=vec2(gl_InstanceID%uN,gl_InstanceID/uN);vec2 base=floor(uEye.xz/st);vec2 c=(base+g-float(uN)*.5);float r1=h1(c),r2=h1(c+71.3),r3=h1(c+13.7);vec2 x=(c+vec2(r1,r2))*st;kind=uvk.z;tc=uvk.xy;
 vec4 a=texture(uMapA,(x+8000.)/16000.);float dist=length(x-uEye.xz);float y=H(x);float den=a.r*(1.-a.a)*(1.-smoothstep(.75,.95,a.b)*.6);float sz=(.15+.26*r3)*(.45+a.r*.95)*smoothstep(uR,uR*.72,dist)*smoothstep(uR0,uR0*1.25+.01,dist)*uBig;
 if(uTgt.w>0.){vec2 a0=uEye.xz,b0=uTgt.xy,ab=b0-a0;float tt=clamp(dot(x-a0,ab)/max(dot(ab,ab),.01),0.,1.);float q=length(x-a0-ab*tt);sz*=mix(uTgt.z,1.,smoothstep(.35,1.5,q));}
 if(dist<60.&&distance(x,uTrkB.xy)<uTrkB.z)for(int i=0;i<uTrkN;i++){vec4 sg=uTrk[i];vec2 ab=sg.zw-sg.xy,rel=x-sg.xy;float tt=clamp(dot(rel,ab)/max(dot(ab,ab),.01),0.,1.);sz*=smoothstep(uTrkP[i].w*.5,uTrkP[i].w*1.5,length(rel-ab*tt));}
 if(r2>den*1.25+.03||a.g>.9||abs(x.x)>7560.||abs(x.y)>7560.||y>uSnow-6.+r1*20.||sz<.01){gl_Position=vec4(2.,2.,2.,1.);return;}
 float an=r1*6.283;vec3 q=vec3(p.x*cos(an)+p.z*sin(an),p.y,-p.x*sin(an)+p.z*cos(an))*vec3(1.1,1.,1.1);vec2 wd=vec2(.8,.6);float gust=.5+.5*sin(dot(x,wd)*.045-uTime*.9+sin(dot(x,vec2(-.6,.8))*.03+uTime*.13)*2.5);gust*=gust;gust=gust*.75+.25*(.5+.5*sin(dot(x,wd)*.21-uTime*1.9+r1*2.));float wv=(.05+.40*gust)*(1.+.35*sin(uTime*5.+x.x*2.3+x.y*1.7)+.2*sin(uTime*8.3+r1*40.));q.xz+=wd*wv*p.y*p.y;q.y-=wv*wv*.45*p.y*p.y;
 w=vec3(x.x,y-.01,x.y)+q*sz;t=p.y;float gn=clamp(uGreen*(.25+.85*a.r)+(r3-.5)*.55,0.,1.);vec3 gr=mix(vec3(.27,.215,.115),mix(vec3(.072,.105,.028),vec3(.115,.14,.048),r1),gn)*mix(.8,1.2,h1(floor(c*.13)));col=gr*(.72+.5*r2)*(1.+.25*gust*min(1.,p.y));if(uvk.z>1.5)col=mix(col,vec3(.40,.32,.17)*(.8+.5*r2),.85);gl_Position=uVP*vec4(w,1.);}`,
`#version 300 es
precision highp float;precision highp sampler2DShadow;precision highp sampler2DArray;in vec3 w;in vec3 col;in float t;in vec2 tc;flat in float kind;out vec4 o;uniform sampler2DArray uLeaf;${LIGHT}
void main(){vec3 c=col;float al=1.;if(kind>.5&&kind<1.5){vec4 x=texture(uLeaf,vec3(tc.x,1.-tc.y,8.));al=clamp((x.a-.42)/max(fwidth(x.a),.08)+.5,0.,1.);if(al<.1)discard;c*=x.rgb*1.9;}
 float sh=shadow(w,vec3(0,1,0));vec3 v=normalize(uEye-w);float tr=pow(max(0.,dot(-v,uSun)),3.)*.7;float ao=.30+.85*min(1.,t);o=vec4(tone(fog(c*ao*(uSunC*(max(0.,uSun.y)*.80+.12+tr)*sh+uSkyC*.95),w)),al);}`],
 sky:[`#version 300 es
precision highp float;out vec2 u;void main(){u=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(u,.99999,1.);}`,
`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform mat4 uIVP;uniform float uTime;${NOSH}${NOISE}${SKYF}
void main(){vec4 a=uIVP*vec4(u,1.,1.),b=uIVP*vec4(u,-1.,1.);vec3 d=normalize(a.xyz/a.w-b.xyz/b.w);vec3 c=skyCol(d,0.);float s=max(0.,dot(d,uSun));c+=uSunC*smoothstep(.9994,.9998,s)*5.;o=vec4(tone(c),1.);}`],
 bright:[null,`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;
void main(){vec2 t=u*.5+.5;vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=texture(uT,t+vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*uPx).rgb;float l=max(s.r,max(s.g,s.b));c+=s*smoothstep(.80,1.,l);}o=vec4(c*.25,1.);}`],
 blur:[null,`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;
void main(){vec2 t=u*.5+.5;vec3 c=texture(uT,t).rgb*.227;c+=(texture(uT,t+uPx*1.385).rgb+texture(uT,t-uPx*1.385).rgb)*.316;c+=(texture(uT,t+uPx*3.231).rgb+texture(uT,t-uPx*3.231).rgb)*.070;o=vec4(c,1.);}`],
 final:[null,`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT,uB;uniform vec3 uMB;
void main(){vec2 t=u*.5+.5;vec3 c=texture(uT,t).rgb,b=texture(uB,t).rgb;if(dot(uMB,uMB)>1e-7){vec2 d=uMB.xy+(t-.5)*uMB.z;c=(c+texture(uT,t+d*.33).rgb+texture(uT,t-d*.33).rgb+texture(uT,t+d*.66).rgb+texture(uT,t-d*.66).rgb+texture(uT,t+d).rgb+texture(uT,t-d).rgb)/7.;}c=1.-(1.-c)*(1.-b*.75);c=mix(c,c*c*(3.-2.*c),.20);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.07)*mix(vec3(.985,.995,1.02),vec3(1.02,1.,.965),smoothstep(.15,.8,l));
 float v=length((t-.5)*vec2(1.,.82));c*=1.-.20*smoothstep(.38,.98,v);o=vec4(c,1.);}`],
};
for(const k of['bright','blur','final'])SH[k][0]=SH.sky[0];
SH.depth[0]=SH.inst[0];
var GL={};
function initGL(cv){
 const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)return null;GL.gl=gl;GL.P={};
 const comp=(t,s,k)=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(k+': '+gl.getShaderInfoLog(h));return h};
 for(const k in SH){const p=gl.createProgram();gl.attachShader(p,comp(gl.VERTEX_SHADER,SH[k][0],k+' vs'));gl.attachShader(p,comp(gl.FRAGMENT_SHADER,SH[k][1],k+' fs'));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(k+' link: '+gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}GL.P[k]={p,u}}
 gl.enable(gl.DEPTH_TEST);const shm=()=>{const T=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,T);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,2048,2048);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const F=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,F);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,T,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return[T,F]};
 [GL.shT,GL.shF]=shm();[GL.sh2T,GL.sh2F]=shm();
 GL.ib=gl.createBuffer();GL.one=gl.createBuffer();return gl}
/* Pictures: foliage cut-outs, their transparency, ground and bark, sky. If they cannot be read the world still draws, just plainer.
   Built from CC0 scans by Poly Haven (polyhaven.com): fir_tree_01, pine_tree_01, island_tree_01, shrub_02, nettle_plant, grass_medium_01, forrest_ground_01, leafy_grass, forest_ground_04, gray_rocks, rock_boulder_dry, dry_riverbed_rock, aerial_rocks_02, pine_bark, bark_brown_02, dry_ground_rocks, kloofendal_48d_partly_cloudy_puresky. */
async function loadTextures(){
 const gl=GL.gl;
 const px=(i,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,w,h);return x};
 const arr=(n,s,lv)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,lv,gl.RGBA8,s,s,n);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t};
 const an=gl.getExtension('EXT_texture_filter_anisotropic'),big=GL.small?256:512;
 try{const[lf,al,mt,sk]=await webpFrames('textures.webp').then(u=>Promise.all(u.map(loadPic)));
  /* ground: ordinary mip-maps */
  {const x=px(mt,big*4,big*3);GL.mat=arr(12,big,big===512?10:9);for(let i=0;i<12;i++)gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,big,big,1,gl.RGBA,gl.UNSIGNED_BYTE,x.getImageData(i%4*big,(i>>2)*big,big,big));gl.generateMipmap(gl.TEXTURE_2D_ARRAY);if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,6)}
  /* foliage: hand-made mip-maps that keep each cut-out as full in the distance as it is up close */
  {const X=px(lf,big*4,big*4),Y=px(al,big*4,big*4),lv=big===512?9:8;GL.leaf=arr(16,big,lv);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,4);
   for(let i=0;i<16;i++){let s=big,d=X.getImageData(i%4*s,(i>>2)*s,s,s).data;const a=Y.getImageData(i%4*s,(i>>2)*s,s,s).data;let cov=0;for(let k=0;k<d.length;k+=4){d[k+3]=a[k];if(a[k]>115)cov++}cov/=s*s;gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,s,s,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(d.buffer));
    for(let l=1;l<lv;l++){const h=s>>1,e=new Uint8Array(h*h*4),hist=new Uint32Array(256);for(let y=0;y<h;y++)for(let x=0;x<h;x++){const p=(y*2*s+x*2)*4,q=[p,p+4,p+s*4,p+s*4+4],o=(y*h+x)*4;let r=0,g=0,b=0,A=0;for(const z of q){r+=d[z];g+=d[z+1];b+=d[z+2];A+=d[z+3]}e[o]=r>>2;e[o+1]=g>>2;e[o+2]=b>>2;e[o+3]=A>>2;hist[A>>2]++}
     let n=0,t=255;for(;t>8;t--){n+=hist[t];if(n>=cov*h*h)break}const k=Math.min(4,115/Math.max(t,12)),up=new Uint8Array(e);if(k>1)for(let z=3;z<up.length;z+=4)up[z]=Math.min(255,e[z]*k);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,l,0,0,i,h,h,1,gl.RGBA,gl.UNSIGNED_BYTE,up);d=e;s=h}}}
  GL.sky=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,GL.sky);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,sk);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 }catch(e){console.warn('pictures unavailable',e);const u=new Uint8Array(4).fill(255);u.set([112,112,112]);for(const[k,n]of[['mat',12],['leaf',16]]){GL[k]=arr(n,1,1);for(let i=0;i<n;i++)gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,u)}GL.sky=tex(1,1,new Uint8Array([120,0,0,255]))}
 /* far trees are pictures of the near ones, taken here and retaken when the season turns */
 GL.impN=256;GL.imp=arr(18,GL.impN,8);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);GL.impF=gl.createFramebuffer();const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,GL.impN,GL.impN);gl.bindFramebuffer(gl.FRAMEBUFFER,GL.impF);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const q=gl.createBuffer();GL.qv=gl.createVertexArray();gl.bindVertexArray(GL.qv);gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,1,1,0,0,1,1,0,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);for(const a of[3,4]){gl.enableVertexAttribArray(a);gl.vertexAttribDivisor(a,1)}gl.bindVertexArray(null)}
/* Half-size picture of the scene upside down, for still water */
function reflTarget(w,h){const gl=GL.gl;if(GL.rw===w&&GL.rh===h)return;GL.rw=w;GL.rh=h;if(GL.rT){gl.deleteTexture(GL.rT);gl.deleteRenderbuffer(GL.rR);gl.deleteFramebuffer(GL.rF)}GL.rT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,GL.rT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);GL.rR=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,GL.rR);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);GL.rF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,GL.rF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,GL.rT,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,GL.rR);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
/* The view is drawn off screen first, so that bright water and sky can glow a little before it is shown */
function postTarget(w,h){const gl=GL.gl,P=GL.post||(GL.post={});if(P.w===w&&P.h===h)return P;for(const k of['rT','b0','b1'])if(P[k])gl.deleteTexture(P[k]);for(const k of['msC','msD'])if(P[k])gl.deleteRenderbuffer(P[k]);for(const k of['msF','rF','f0','f1'])if(P[k])gl.deleteFramebuffer(P[k]);
 P.w=w;P.h=h;const n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),rb=f=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,f,w,h);return r};
 P.msC=rb(gl.RGBA8);P.msD=rb(gl.DEPTH_COMPONENT24);P.msF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,P.msF);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,P.msC);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,P.msD);P.bad=gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE;
 const T=(w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return[t,f]};
 [P.rT,P.rF]=T(w,h);P.bw=Math.max(2,w>>2);P.bh=Math.max(2,h>>2);[P.b0,P.f0]=T(P.bw,P.bh);[P.b1,P.f1]=T(P.bw,P.bh);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return P}
function postDraw(P,mb){const gl=GL.gl,{w,h,bw,bh}=P;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,P.msF);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.rF);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(GL.sv||(GL.sv=gl.createVertexArray()));
 const run=(k,F,src,vw,vh,px,py,src2)=>{const{p,u}=GL.P[k];gl.useProgram(p);gl.bindFramebuffer(gl.FRAMEBUFFER,F);gl.viewport(0,0,vw,vh);gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D,src);gl.uniform1i(u.uT,14);if(u.uPx)gl.uniform2f(u.uPx,px,py);if(src2){gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,src2);gl.uniform1i(u.uB,15)}gl.drawArrays(gl.TRIANGLES,0,3)};
 run('bright',P.f0,P.rT,bw,bh,1/w,1/h);for(const s of[1,2.2]){run('blur',P.f1,P.b0,bw,bh,s/bw,0);run('blur',P.f0,P.b1,bw,bh,0,s/bh)}gl.useProgram(GL.P.final.p);gl.uniform3fv(GL.P.final.u.uMB,mb||[0,0,0]);run('final',null,P.rT,w,h,0,0,P.b0);gl.enable(gl.DEPTH_TEST)}
function tex(w,h,data,float){const gl=GL.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(float)gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,w,h,0,gl.RED,gl.FLOAT,data);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);const f=float?gl.NEAREST:gl.LINEAR;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
/* Patches of ground: small near you, large far away, all shaped by the height pictures on the graphics card */
function buildPatches(){const gl=GL.gl,n=32,G=[],I=[];const at=(i,j,k)=>{G.push(i/n,j/n,k);return G.length/3-1},g=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)g.push(at(i,j,0));const q=(a,b,c,d)=>I.push(a,c,b,b,c,d);for(let j=0;j<n;j++)for(let i=0;i<n;i++)q(g[j*33+i],g[j*33+i+1],g[j*33+33+i],g[j*33+34+i]);
 for(let i=0;i<n;i++)for(const[a,b]of[[[i,0],[i+1,0]],[[i,n],[i+1,n]],[[0,i],[0,i+1]],[[n,i],[n,i+1]]]){const p=at(...a,1),r=at(...b,1);q(g[a[1]*33+a[0]],g[b[1]*33+b[0]],p,r)}
 GL.pn=I.length;GL.pv=gl.createVertexArray();gl.bindVertexArray(GL.pv);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);GL.pi=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,GL.pi);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.FLOAT,false,16,0);gl.vertexAttribDivisor(3,1);const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null)}
/* Lowest and highest ground in every patch, so hidden ones can be skipped */
function patchRange(x,z,s){const key=x+'|'+z+'|'+s;let r=GL.range.get(key);if(r)return r;r=[1e9,-1e9];if(s<=1280){for(let j=0;j<=8;j++)for(let i=0;i<=8;i++){const h=heightAt(x+i*s/8,z+j*s/8);if(h<r[0])r[0]=h;if(h>r[1])r[1]=h}r[0]-=s*.05;r[1]+=s*.05}else for(let j=0;j<2;j++)for(let i=0;i<2;i++){const q=patchRange(x+i*s/2,z+j*s/2,s/2);r[0]=Math.min(r[0],q[0]);r[1]=Math.max(r[1],q[1])}GL.range.set(key,r);return r}
function pickPatches(E,P,K){const o=[],go=(x,z,s)=>{const r=patchRange(x,z,s),dx=Math.max(x-E[0],0,E[0]-x-s),dz=Math.max(z-E[2],0,E[2]-z-s),dy=Math.max(r[0]-E[1],0,E[1]-r[1]),cy=(r[0]+r[1])/2;if(!inView(P,x+s/2,cy,z+s/2,Math.hypot(s*.71,(r[1]-r[0])/2+s*.05)))return;if(s>320&&Math.hypot(dx,dy,dz)<s*K){const h=s/2;go(x,z,h);go(x+h,z,h);go(x,z+h,h);go(x+h,z+h,h)}else o.push(x,z,s,0)};for(let j=-3;j<3;j++)for(let i=-3;i<3;i++)go(-7995+i*20480+7680,-7995+j*20480+7680,20480);return o}
function drawGround(o){const gl=GL.gl;gl.bindVertexArray(GL.pv);gl.bindBuffer(gl.ARRAY_BUFFER,GL.pi);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.DYNAMIC_DRAW);gl.drawElementsInstanced(gl.TRIANGLES,GL.pn,gl.UNSIGNED_SHORT,0,o.length/4)}
function photoTex(img,max){const gl=GL.gl,t=gl.createTexture();let src=img;if(img.width>max){const c=document.createElement('canvas');c.width=c.height=max;c.getContext('2d').drawImage(img,0,0,max,max);src=c}gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,src);mip(4);return t}
function mip(an){const gl=GL.gl;gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x&&an)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8)}
function buildAreaGL(pics){
 const gl=GL.gl,{N,S,FN,FS}=WORLD,{H,F,D,hab,forest}=GRID,A=new Uint8Array(N*N*4),B=new Uint8Array(N*N*4),C=new Uint8Array(FN*FN*4);
 for(const k of['mapA','mapN','fN','ht','hf','ph','pf'])if(GL[k])gl.deleteTexture(GL[k]);
 /* how high each spot stands above its surroundings, for shading hollows and ridges */
 const q=6,B1=new Float32Array(N*N),B2=new Float32Array(N*N),blur=(X,Y,st,ln)=>{for(let j=0;j<N;j++){let s=0,o=j*ln;for(let i=-q;i<=q;i++)s+=X[o+Math.max(0,i)*st];for(let i=0;i<N;i++){Y[o+i*st]=s/(2*q+1);s+=X[o+Math.min(N-1,i+q+1)*st]-X[o+Math.max(0,i-q)*st]}}};blur(H,B1,1,N);blur(B1,B2,N,1);
 const GR=[0,.8,1,.3,.92,.34,.3,.95,.5,.14];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,t=hab[k],hx=H[k-(i>0?1:0)]-H[k+(i<N-1?1:0)],hz=H[k-(j>0?N:0)]-H[k+(j<N-1?N:0)],l=1/Math.hypot(hx,2*S,hz),o=k*4;
  A[o]=GR[t]*255;A[o+1]=255*smooth(7,0,D[k]);A[o+2]=forest[k]*255;A[o+3]=t===9||t===0&&D[k]>0?255:t===8?90:0;
  B[o]=(hx*l*.5+.5)*255;B[o+1]=(hz*l*.5+.5)*255;B[o+2]=Math.max(0,Math.min(255,128+(H[k]-B2[k])*5));B[o+3]=Math.max(0,Math.min(255,D[k]*2+128))}
 for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){const k=j*FN+i,hx=F[k-(i>0?1:0)]-F[k+(i<FN-1?1:0)],hz=F[k-(j>0?FN:0)]-F[k+(j<FN-1?FN:0)],l=1/Math.hypot(hx,2*FS,hz),o=k*4;C[o]=(hx*l*.5+.5)*255;C[o+1]=(hz*l*.5+.5)*255;C[o+3]=255}
 GL.mapA=tex(N,N,A);mip();GL.mapN=tex(N,N,B);mip();GL.fN=tex(FN,FN,C);mip();GL.ht=tex(N,N,H,1);GL.hf=tex(FN,FN,F,1);GL.ph=photoTex(pics[0],GL.small?2048:3072);GL.pf=photoTex(pics[1],1024);GL.range=new Map()}
/* Sort the standing plants into 64 m squares; trees and ground plants are added square by square as you come near */
function buildCells(){GL.cells=new Map();GL.stat={};for(const k in INST){const a=INST[k];for(let i=0;i<a.length;i+=6){const c=Math.floor(a[i]/64)+','+Math.floor(a[i+2]/64),o=GL.stat[c]=GL.stat[c]||{};(o[k]=o[k]||[]).push(a[i],a[i+1],a[i+2],a[i+3],a[i+4],a[i+5])}}GL.cellList=[];GL.cx=1e9}
function growCells(R,ms,x=S0.x,z=S0.z){const ix=Math.floor(x/64),iz=Math.floor(z/64),moved=GL.cx!==ix||GL.cz!==iz||GL.cr!==R;if(!moved&&!GL.todo.length)return false;
 if(moved){GL.cx=ix;GL.cz=iz;GL.cr=R;const n=Math.ceil(R/64)+1;for(const[k,c]of GL.cells)if(Math.hypot(c.x-x,c.z-z)>R+260)GL.cells.delete(k);GL.todo=[];for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const X=ix+i,Z=iz+j,d=Math.hypot(i,j)*64;if(d>R+64||Math.abs(X*64+32)>7560||Math.abs(Z*64+32)>7560)continue;const c=GL.cells.get(X+','+Z);if(!c||(!c.low&&d<190))GL.todo.push([d,X,Z])}GL.todo.sort((a,b)=>b[0]-a[0])}
 const t=performance.now();while(GL.todo.length&&performance.now()-t<ms){const[d,X,Z]=GL.todo.pop();let c=GL.cells.get(X+','+Z);if(!c){c={ix:X,iz:Z,x:X*64+32,z:Z*64+32,y:heightAt(X*64+32,Z*64+32),k:{}};const s=GL.stat[X+','+Z];if(s)for(const k in s)c.k[k]=s[k].slice();growTrees(c);GL.cells.set(X+','+Z,c)}if(d<190&&!c.low)growPlants(c);c.f={};for(const k in c.k)c.f[k]=new Float32Array(c.k[k])}
 GL.cellList=[...GL.cells.values()];return true}
function buildGrass(){const gl=GL.gl;
 /* grass: blades and photographed clumps near you, clumps alone farther off. Vertex: x y z, u v kind */
 const clump=G=>{for(const a of[0,2.1]){const c=Math.cos(a)*.95,z=Math.sin(a)*.95;for(const[x,y]of[[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]])G.push(x*c,y*1.12,x*z,x*.5+.5,y,1)}};
 const G=[],r=rng(5);clump(G);for(let i=0;i<6;i++){const a=i*2.4+.4,x=Math.cos(a)*.5*r(),z=Math.sin(a)*.5*r(),l=.12+r()*.34,w=.012,h=.8+r()*.75,sx=-Math.sin(a)*w,sz=Math.cos(a)*w,P=t=>[x+Math.cos(a)*l*t*t,h*t*(1-.18*t),z+Math.sin(a)*l*t*t],W=[1,.85,.5];
  for(let k=0;k<3;k++){const p=P(k/3),q=P((k+1)/3),a0=W[k],b0=W[k+1]||0,V4=(o,s,e)=>[o[0]+sx*s*e,o[1],o[2]+sz*s*e,0,0,0];G.push(...V4(p,-1,a0),...V4(p,1,a0),...V4(q,1,b0));if(b0)G.push(...V4(p,-1,a0),...V4(q,1,b0),...V4(q,-1,b0))}
  if(i===0){/* a flowering stalk with a seed head */const hh=h*1.22,S=t=>[x+Math.cos(a)*l*.6*t*t,hh*t,z+Math.sin(a)*l*.6*t*t],e=.006;for(let k=0;k<3;k++){const p=S(k/3),q=S((k+1)/3);G.push(p[0]-sx/w*e,p[1],p[2]-sz/w*e,0,0,2,p[0]+sx/w*e,p[1],p[2]+sz/w*e,0,0,2,q[0],q[1],q[2],0,0,2)}
   for(let k=0;k<5;k++){const t=.72+k*.058,p=S(t),sd=k%2?1:-1,o=.055*(1-k/7);G.push(p[0],p[1],p[2],0,0,2,p[0]+sx/w*o*sd,p[1]+.05,p[2]+sz/w*o*sd,0,0,2,p[0]+sx/w*o*sd*.3,p[1]+.085,p[2]+sz/w*o*sd*.3,0,0,2)}}}
 const gm=G=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);gl.bindVertexArray(null);return v};
 GL.gn=G.length/6;GL.gv=gm(G);const G2=[];clump(G2);GL.gn2=G2.length/6;GL.gv2=gm(G2);
}
/* Upload a model; made the first time it is needed */
GL.mesh={};GL.budget=0;
function getMesh(key,detail,view,force){
 const id=key+'|'+detail+'|'+(view||'');let m=GL.mesh[id];if(m)return m;if(!force&&GL.budget<=0)return null;GL.budget--;
 const gl=GL.gl,p=makeMesh(key,detail,view),n=p.length/14,b=new ArrayBuffer(n*24),f=new Float32Array(b),s=new Int8Array(b),u=new Uint8Array(b);let lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];const pb={2:[[9e9,9e9,9e9],[-9e9,-9e9,-9e9]],3:[[9e9,9e9,9e9],[-9e9,-9e9,-9e9]]};
 for(let i=0;i<n;i++){const q=i*14,o=i*24,B=pb[p[q+9]];for(let j=0;j<3;j++){f[i*6+j]=p[q+j];lo[j]=Math.min(lo[j],p[q+j]);hi[j]=Math.max(hi[j],p[q+j]);if(B){B[0][j]=Math.min(B[0][j],p[q+j]);B[1][j]=Math.max(B[1][j],p[q+j])}s[o+12+j]=Math.max(-127,Math.min(127,p[q+3+j]*127));u[o+16+j]=Math.max(0,Math.min(255,p[q+6+j]))}u[o+19]=p[q+9];u[o+20]=p[q+10]*255;u[o+21]=p[q+11]*255;u[o+22]=p[q+12];u[o+23]=p[q+13]*255}
 const vb=gl.createBuffer(),va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,24,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,24,16);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,false,24,20);
 for(const a of[3,4]){gl.enableVertexAttribArray(a);gl.vertexAttribDivisor(a,1)}gl.bindVertexArray(null);
 for(const k of[2,3]){const B=pb[k];if(B[1][1]<B[0][1]){pb[k]=null;continue}let ty=-9e9,tx=0,tz=0;for(let i=0;i<n;i++){const q=i*14;if(p[q+9]===k&&p[q+1]>ty){ty=p[q+1];tx=p[q];tz=p[q+2]}}const b=[[9e9,9e9,9e9],[-9e9,-9e9,-9e9]];for(let i=0;i<n;i++){const q=i*14;if(p[q+9]!==k||Math.hypot(p[q]-tx,p[q+2]-tz)>.075||p[q+1]<ty-.34)continue;for(let j=0;j<3;j++){b[0][j]=Math.min(b[0][j],p[q+j]);b[1][j]=Math.max(b[1][j],p[q+j])}}pb[k]=b}
 return GL.mesh[id]={va,n,lo,hi,pb}}
function bindInst(m,buf,off){const gl=GL.gl;gl.bindVertexArray(m.va);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.vertexAttribPointer(3,4,gl.FLOAT,false,24,off);gl.vertexAttribPointer(4,2,gl.FLOAT,false,24,off+16)}
function planes(m){const r=[];for(let i=0;i<3;i++)for(const s of[1,-1]){const p=[m[3]+s*m[i],m[7]+s*m[4+i],m[11]+s*m[8+i],m[15]+s*m[12+i]],l=Math.hypot(p[0],p[1],p[2]);r.push(p.map(v=>v/l))}return r}
var inView=(P,x,y,z,r)=>{for(const p of P)if(p[0]*x+p[1]*y+p[2]*z+p[3]<-r)return false;return true};
