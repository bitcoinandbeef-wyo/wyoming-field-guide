import subprocess,numpy as np,os,sys
from scipy import signal
from PIL import Image
D='/mnt/user-data/uploads/Downloads/whcbird-';OUT='/root/w/sounds';os.makedirs(OUT,exist_ok=True)
C={ # key:(file, highpass Hz, [(start,end)...])
'nutcracker':('nutcracker.mp3',300,[(1.6,12)]),'bluebird':('bluebird.mp3',900,[(8.8,20)]),'raven':('raven.mp3',200,[(3.4,12.5)]),
'baldeagle':('baldeagle.mp3',500,[(3.6,8),(24,28),(70.6,74.6)]),'robin':('robin.mp3',900,[(7.3,14.3),(25.8,34.4)]),'magpie':('magpie.mp3',300,[(2.8,13.2)]),
'crane':('crane.mp3',200,[(1.8,17)]),'dipper':('dipper.mp3',1000,[(22,42.4)]),'canadajay':('canadajay.mp3',600,[(3,24)]),
'chickadee':('chickadee.mp3',1200,[(.4,2.4),(5.8,8),(10.4,12.4),(14.8,17),(29.2,32),(34.8,37)]),'yrwarbler':('audubon2.mp3',1200,[(1.9,5),(17,20.2),(27.4,30.8)]),
'tanager':('tanager.mp3',1000,[(1,5.4),(12.4,16.2)]),'junco':('junco.mp3',1000,[(0,12.1)]),'whitecrown':('whitecrown.mp3',1300,[(1.3,4.2),(10,13.1)]),
'osprey':('osprey.ogg',700,[(6.6,22)]),'redtail':('redtail.mp3',500,[(0,2.1)]),'swan':('swan.mp3',250,[(0,3)]),'flicker':('flicker.mp3',500,[(0,16.4)]),
'meadowlark':('meadowlark.mp3',700,[(.3,3),(8.8,11.6),(18.1,20.8)])}
C.update(eval(open('/root/snd/extra.txt').read()) if os.path.exists('/root/snd/extra.txt') else {})
R=44100;only=sys.argv[1:]
for k,(f,hp,segs) in C.items():
    if only and k not in only: continue
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',D+f,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype('f8')
    x=signal.sosfiltfilt(signal.butter(2,hp,'hp',fs=R,output='sos'),x)
    n=int(.22*R);out=None
    for a,b in segs:
        s=x[int(a*R):int(b*R)].copy();r=np.sin(np.linspace(0,np.pi/2,n));s[:n]*=r;s[-n:]*=r[::-1]
        if out is None: out=s
        else: out=np.concatenate([out[:-n],out[-n:]+s[:n],s[n:]])
    w=int(.05*R);e=np.sqrt(signal.fftconvolve(out**2,np.ones(w)/w,'same').clip(1e-14))
    g=.16/np.percentile(e,95);y=out*g;y=np.where(abs(y)>.6,np.sign(y)*(.6+.35*np.tanh((abs(y)-.6)/.35)),y)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','96k','-map_metadata','-1',f'{OUT}/{k}.mp3'],input=y.astype(np.float32).tobytes(),check=True)
    # sound picture
    top=9500 if k!='grouse' else 600
    z=signal.resample_poly(y,1,2) if top>1000 else signal.resample_poly(y,1,20);fs=R/2 if top>1000 else R/20
    N=512 if top>1000 else 256;F,T,S=signal.spectrogram(z,fs,nperseg=N,noverlap=int(N*.6))
    S=10*np.log10(S[F<=top]+1e-14);S-=np.median(S,axis=1,keepdims=True);A=np.clip((S-5)/32,0,1)**.8;A=A[::-1]
    im=Image.fromarray((A*255).astype('uint8')).resize((720,120),Image.LANCZOS);a=np.asarray(im)[...,None]/255.
    im=Image.fromarray((np.array([43,28,16])*(1-a)+np.array([255,206,96])*a).astype('uint8'));im.save(f'{OUT}/{k}.webp',quality=70)
    print(k,f'{len(y)/R:.1f}s gain {20*np.log10(g):.0f}dB',os.path.getsize(f'{OUT}/{k}.mp3')//1024,'KB',os.path.getsize(f'{OUT}/{k}.webp')//1024,'KB')
