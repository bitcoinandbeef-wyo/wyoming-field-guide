import subprocess,numpy as np,os,json
from scipy import signal
from PIL import Image
RAW='/root/snd/raw/';OUT='/root/snd/out/';os.makedirs(OUT,exist_ok=True);R=44100
G='romo-20170923ROMOMorainParkExerpt-ElkGlug.mp3';G2='romo-20170923ROMOMoraineParkExerpt-'
C={
'elk':(250,[('Bugle',[('1632323.m4a',.7,5.1),('yell-ElkBugle1.mp3',2.2,8.4)]),('Cow mew',[(G2+'ElkMews.mp3',0,4.5)]),('Alarm bark',[(G2+'ElkBark.mp3',1.15,3)]),('Calf',[('yell-MJ23ElkCalf20051116.mp3',0,5.7)]),('Herding glug',[(G,1.9,8.7)])]),
'muledeer':(500,[('Fawn bleat',[('448702.m4a',1.6,10.3)])]),
'pronghorn':(300,[('Alarm sneeze',[('748064.wav',.6,2.1),('748064.wav',13.6,15.1),('748064.wav',23.8,25.3)])]),
'moose':(120,[('Cow call',[('1223583.wav',1.45,2),('1223583.wav',3.45,5.95)]),('Cow grunt',[('1125768.m4a',2.5,4),('1125768.m4a',8.95,10.4)])]),
'bison':(60,[('Bull bellow',[('nri-BisonYELL.mp3',.3,6.2)]),('Herd rumble',[('2125578.m4a',.05,8.8)])]),
'bighorn':(150,[('Rams clash',[('nri-BighornSheepRammingHeadsZION.mp3',4.9,7.9)]),('Rut rattle',[('2232562.m4a',1.95,3.1),('2232562.m4a',10.05,11.25)])]),
'blackbear':(100,[('Huff and moan',[('1097160.wav',.1,2.5)]),('Huffing',[('170419.mp3',.4,6)]),('Cub bawling',[('846793.wav',13.5,17.5),('846793.wav',20,26.8)])]),
'grizzly':(60,[('Warning',[('yell-GrizzlyBearVocalizations20160520Android1.mp3',14.8,20.3),('yell-GrizzlyBearVocalizations20160520Android1.mp3',31,37.3),('yell-GrizzlyBearVocalizations20160520Android1.mp3',50.2,58.8)]),('Roar',[('yell-grizzlyC20160626SM303143.mp3',8.5,14.3),('yell-grizzlyC20160626SM303143.mp3',24.3,32.2)]),('Bear with cubs',[('nri-BearwithCubsDENA.mp3',0,6.2)])]),
'cougar':(250,[('Caterwaul',[('464817.wav',.4,14.8)]),('Scream',[('106462.mp3',.35,1.6)])]),
'wolf':(100,[('Lone howl',[('nri-WolfDENA.mp3',.1,6.9),('1282883.wav',10,14.4),('1282883.wav',16.2,20.4)]),('Pack chorus',[('yell-Wolves20160111T20ms2.mp3',13.8,34)])]),
'coyote':(300,[('Howl and yips',[('yell-Coyotes150315.mp3',2,25)]),('Bark',[('1243653.mpga',3.2,9.6),('1243653.mpga',15.3,21.2)])]),
'redfox':(300,[('Bark-yowl',[('yell-MJ23200837redfox.mp3',.5,8.4)]),('Scream',[('583433.wav',4.4,6.3),('583433.wav',18,20),('123733.m4a',1.6,3.6),('123733.m4a',9.8,12)])]),
'bobcat':(120,[('Yowl',[('1238364.mpga',16.8,29.1)]),('Growl',[('444992.wav',8,13.4),('444992.wav',18,20.5)])]),
'pika':(700,[('Alarm call',[('123679.wav',1.3,2.4),('123679.wav',3.8,6.2),('295315.m4a',2.4,3.3),('295315.m4a',9,9.9)]),('Long call',[('641473.m4a',6,18)])]),
'marmot':(800,[('Whistle',[('1578431.m4a',.6,9.6),('838520.m4a',2.35,7)])]),
'uintags':(1200,[('Trill',[('yell-Uintagroundsquirrel20160601T01.mp3',2.8,7.8),('yell-Uintagroundsquirrel20160601T01.mp3',12.7,16.9)]),('Chirps',[('280901.m4a',3.25,4.9)])]),
'goldengs':(1200,[('Chip',[('1426999.wav',85.9,87.1),('1426999.wav',90.2,91.3),('1426999.wav',94.6,95.8),('1426999.wav',115.5,117.7),('1426999.wav',121.4,122.6)]),('Trill',[('542911.mp3',1.9,4.4)]),('Squeal',[('1426999.wav',154.5,156.5)])]),
'chipmunk':(1500,[('Chipping',[('784365.m4a',8,20)])]),
'redsquirrel':(500,[('Rattle',[('yell-SGYredsquirrel2004320.mp3',2.1,7.4),('yell-SGYredsquirrel2004320.mp3',7.8,11.6)]),('Bark',[('romo-RedSquirrelROMO662017HollowellPark.mp3',0,10)])]),
'beaver':(150,[('Tail slap',[('18046.mp3',.45,2.3)]),('Kits',[('348094.wav',23.9,25.2),('1174586.m4a',2.7,6.7)])]),
'muskrat':(400,[('Squeals',[('662539.m4a',.8,5.5),('662539.m4a',7.1,11.4)])]),
'porcupine':(200,[('Whines',[('182019.mp3',10.6,22)]),('Mother and young',[('1106559.mp3',13.4,21.9)])]),
'deermouse':(150,[('Paw drumming',[('1527815.wav',3.2,12.2)])]),
'marten':(250,[('Chuckle',[('2182237.m4a',45.9,57.8)])]),
}
PK=dict(big1='elk muledeer pronghorn moose bison bighorn',bears='blackbear grizzly cougar',dogs='wolf coyote redfox bobcat',small1='pika marmot uintags goldengs chipmunk redsquirrel',small2='beaver muskrat porcupine deermouse marten')
def load(f,a,b,hp):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',RAW+f,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype('f8')
    x=signal.sosfiltfilt(signal.butter(2,hp,'hp',fs=R,output='sos'),x);s=x[int(a*R):int(b*R)].copy();n=int(.06*R);r=np.sin(np.linspace(0,np.pi/2,n));s[:n]*=r;s[-n:]*=r[::-1];return s
def lev(s,t=.16):
    w=int(.05*R);e=np.sqrt(signal.fftconvolve(s**2,np.ones(w)/w,'same').clip(1e-14));y=s*t/np.percentile(e,94);return np.where(abs(y)>.6,np.sign(y)*(.6+.35*np.tanh((abs(y)-.6)/.35)),y)
gap=np.zeros(int(.35*R));J={}
for k,(hp,parts) in C.items():
    y=[];t=0;P=[]
    for lab,segs in parts:
        s=np.concatenate([np.concatenate([lev(load(f,a,b,hp)),gap[:int(.12*R)]]) for f,a,b in segs]);P.append([lab,round(t/R,2),round((t+len(s))/R,2),[f for f,_,_ in dict.fromkeys((f,0,0) for f,_,_ in segs)]]);y+=[s,gap];t+=len(s)+len(gap)
    y=np.concatenate(y)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','96k','-write_xing','0','-id3v2_version','0','-map_metadata','-1',OUT+k+'.mp3'],input=y.astype(np.float32).tobytes(),check=True)
    small=k in(PK['small1']+' '+PK['small2']).split();top=9500 if small and k not in'beaver marten deermouse' else 4500;z=signal.resample_poly(y,1,2);N=512 if top>5000 else 1024
    F,T,S=signal.spectrogram(z,R/2,nperseg=N,noverlap=int(N*.6));S=10*np.log10(S[F<=top]+1e-14);S-=np.percentile(S,35,axis=1,keepdims=True);q=np.percentile(S,99.6);A=np.clip((S-q+34)/34,0,1)**.9;A=A[::-1]
    a=np.asarray(Image.fromarray((A*255).astype('uint8')).resize((720,120),Image.LANCZOS))[...,None]/255.;Image.fromarray((np.array([43,28,16])*(1-a)+np.array([255,206,96])*a).astype('uint8')).save(OUT+k+'.webp',quality=70)
    J[k]=[round(len(y)/R,2),P]
tot=0
for p,ks in PK.items():
    b=b''
    for k in ks.split():d=open(OUT+k+'.mp3','rb').read();assert d[0]==0xff,k;J[k]+=[p,len(b),len(b)+len(d)];b+=d
    open(OUT+p+'.pack.mp3','wb').write(b);tot+=len(b);print(p,len(b))
json.dump(J,open(OUT+'ix.json','w'));print(tot,len(J));print({k:(v[0],[(p[0],p[1],p[2]) for p in v[1]]) for k,v in J.items()})
I=[Image.open(OUT+k+'.webp') for k in J];M=Image.new('RGB',(1450,130*((len(I)+1)//2)))
for i,m in enumerate(I):M.paste(m,((i%2)*725,(i//2)*130))
M.save('/tmp/pic.png')
