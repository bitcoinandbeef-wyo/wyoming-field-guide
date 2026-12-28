import cv2,glob,numpy as np,os
fs=sorted(glob.glob('/root/w/photos/*.jpg'));o=[]
for f in fs:
    i=cv2.imread(f);s=min(116/i.shape[1],116/i.shape[0]);i=cv2.resize(i,None,fx=s,fy=s,interpolation=3);c=np.full((134,118,3),255,np.uint8);c[:i.shape[0],:i.shape[1]]=i;cv2.putText(c,os.path.basename(f)[:-4],(0,130),0,.38,(0,0,0),1);o.append(c)
while len(o)%14:o.append(np.full((134,118,3),255,np.uint8))
cv2.imwrite('/tmp/mont.jpg',np.vstack([np.hstack(o[i:i+14]) for i in range(0,len(o),14)]))
