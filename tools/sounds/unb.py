import json,struct,os,time,sys
D='/mnt/user-data/uploads/Downloads/'
for n,sz,out in(('whccall-nps.bin',41737009,'raw'),('whccall-inat.bin',148945097,'raw'),('whccall-photos.bin',10443292,'ph')):
    for _ in range(60):
        if os.path.exists(D+n) and os.path.getsize(D+n)==sz:break
        time.sleep(1)
    b=open(D+n,'rb').read();h=struct.unpack('<I',b[:4])[0];ix=json.loads(b[4:4+h]);p=4+h
    for j,e in enumerate(ix):
        s=e[1] if out=='raw' else e[2];f=e[0].replace('yell-YELL','yell-') if out=='raw' else f'{e[0]}-{sum(q[0]==e[0] for q in ix[:j])}.jpg'
        open(f'/root/snd/{out}/{f}','wb').write(b[p:p+s]);p+=s
    print(n,p==len(b),len(ix))
    if out=='ph':json.dump(ix,open('/root/snd/ph/ix.json','w'))
