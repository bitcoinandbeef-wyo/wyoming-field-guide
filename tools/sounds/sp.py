import subprocess,sys,numpy as np
from scipy import signal
from PIL import Image,ImageDraw
out,top=sys.argv[1],int(sys.argv[2]);W=880;H=150;fs=sys.argv[3:]
im=Image.new('RGB',(W*2,(H+16)*((len(fs)+1)//2)));d=ImageDraw.Draw(im)
for i,f in enumerate(fs):
    f,*r=f.split('@');c=['ffmpeg','-v','error','-i','/root/snd/raw/'+f];
    if r:a,b=r[0].split('-');c+=['-ss',a,'-t',str(float(b)-float(a))]
    R=22050;x=np.frombuffer(subprocess.run(c+['-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,np.float32)
    N=512 if top>3000 else 1024;hop=max(128,len(x)//W);F,t,S=signal.spectrogram(x,R,nperseg=N,noverlap=max(0,N-hop))
    S=10*np.log10(S[F<=top]+1e-13);m=np.median(S,axis=1,keepdims=True);S=S-m*.8-np.median(S)*.2
    a=np.clip((S+3)/45,0,1)[::-1];p=Image.fromarray((a*255).astype('uint8')).resize((W-4,H),Image.BOX if a.shape[1]>W else Image.NEAREST)
    X=(i%2)*W;Y=(i//2)*(H+16);im.paste(p,(X,Y+14));dur=len(x)/R;off=float(r[0].split('-')[0]) if r else 0
    d.text((X+2,Y+1),f"{f} {dur:.1f}s peak {abs(x).max():.2f} rms {np.sqrt((x**2).mean()):.3f} 0-{top}Hz",fill='yellow')
    st=1 if dur<=16 else 2 if dur<35 else 5 if dur<80 else 20
    for s in np.arange(0,dur,st):d.text((X+s/dur*(W-4),Y+14),f'|{int(s+off)}',fill='red')
im.save(out)
