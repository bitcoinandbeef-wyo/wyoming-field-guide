import subprocess,sys,numpy as np,glob,os
from scipy import signal
from PIL import Image,ImageDraw
fs=sorted(sys.argv[2:]);W=900;H=170
im=Image.new('RGB',(W*2,(H+16)*((len(fs)+1)//2)))
d=ImageDraw.Draw(im)
for i,f in enumerate(fs):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout,np.float32)
    fr,t,S=signal.spectrogram(x,22050,nperseg=512,noverlap=0)
    S=10*np.log10(S[:230]+1e-13);S-=np.median(S,axis=1,keepdims=True)*.7+np.median(S)*.3
    a=np.clip(S/45,0,1)[::-1]
    p=Image.fromarray((a*255).astype('uint8')).resize((W-4,H),Image.BOX if a.shape[1]>W else Image.NEAREST)
    X=(i%2)*W;Y=(i//2)*(H+16);im.paste(p,(X,Y+14));dur=len(x)/22050
    d.text((X+2,Y+1),f"{os.path.basename(f)} {dur:.1f}s peak {abs(x).max():.2f}",fill='yellow')
    st=5 if dur>12 else 1
    for s in range(0,int(dur),st): d.text((X+s/dur*(W-4),Y+14),'|'+str(s),fill='red')
im.save(sys.argv[1])
