import numpy as np,cv2,base64,glob,os
for f in glob.glob('/root/work/pl/*.rgb'):
    k=os.path.basename(f)[:-4];im=np.fromfile(f,np.uint8).reshape(1024,1024,3)[:,:,::-1]
    b=cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,82])[1].tobytes()
    open(f'/root/w/plumage/{k}.js','w').write(f"PLUM.{k}='data:image/webp;base64,"+base64.b64encode(b).decode()+"'")
