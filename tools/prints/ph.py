import sys,json,re,glob,io,os
sys.argv=['x'];src=open('/tmp/repack.py').read();exec(src[:src.index("G=open(W+'gallery.js')")])
from PIL import Image
T=glob.glob('/tmp/claude-tool-results/a2acb30a*/')[0]
BC=(0,0,0,0)
# key: (photo id, screenshot suffix, obs, author, licence, caption, crop fractions or None)
N='CC BY-NC 4.0'
R=[
('elk','xpuvqx',167486600,'alexmoore08',N,'Print in mud, Iowa'),
('elk','641w83',289164616,'ghost_spoor',N,'Tule elk prints, California'),
('muledeer','b4rg82',419621590,'Steve',N,'Black-tailed mule deer print, California'),
('muledeer','xhg8zy',99215657,'Fred Watson',N,'Print, California'),
('pronghorn','shzsqb',391976209,'Cody Stricker','CC BY 4.0','Print in mud beside a hand, Yellowstone'),
('pronghorn','n58xxh',339068033,'Kevin Merrell',N,'Print in dried mud, Idaho'),
('moose','vmb4o0',56634640,'Justyn Stahl',N,'Print in sand beside a hand, northern Idaho'),
('moose','z29bwv',249589344,'smor-plants',N,'Print filled with frost, pointing right, Alaska',(.2,.33,.95,.95)),
('bison','92ua31',267102769,'Samuel Davison',N,'Print with a ruler, pointing left, Mammoth, Yellowstone'),
('bison','mcyabd',219081546,'Sage','CC BY 4.0','Prints in damp sand, Yellowstone'),
('bighorn','2r0tp0',67692293,'W. Terry Hunefeld',N,'Desert bighorn print with a ruler, pointing down, California'),
('bighorn','mbhxsm',216449914,'Sage','CC BY 4.0','Print in dried mud, Badlands, South Dakota'),
('mtngoat','awsgde',314258824,'Jenny Feick',N,'Prints in dried mud, British Columbia'),
('mtngoat','i2v4vw',399474870,'Alyx MacLean',N,'Print in wet gravel, pointing right, British Columbia'),
('blackbear','sbl4pv',7527629,'Vulpes',N,'Front print, toes to the right, western Montana'),
('blackbear','ip1b1h',397767418,'Erik Johnson',N,'Front and hind prints, heading right, Louisiana'),
('grizzly','fg7a97',31104654,'Remington Tengs Jackson',N,'Print in mud, long claw marks ahead of the toes, Montana'),
('grizzly','p872ae',321173656,'headthrush',N,'Print beside a fly rod, toes to the left, Teton County',(0,.25,.8,.8)),
('cougar','gcwsad',335238014,'plutony',N,'Print in sand beside a hand, Texas'),
('cougar','zzxnkn',100826791,'pleistocene',N,'Two prints in mud, no claw marks, California'),
('wolf','92rwuy',200036185,'Matt Delheimer',N,'Print in snow, just under 5 inches long, California'),
('wolf','eoubw9',33186112,'Porcherot Bossu',N,'European wolf print in mud, France'),
('coyote','gbsf4t',3295951,'The Outside Professor',N,'Print in mud, Texas'),
('coyote','z247mi',10251657,'Jaime Marcelo Aranda Sánchez',N,'Hind print on top of a front print, with a ruler, Mexico'),
('redfox','v0nrjz',265597835,'Maria Wesserle',N,'Front print of a running fox, dewclaw showing, Minnesota'),
('redfox','ngpdvs',331812024,'jeffreena',N,'Prints in thin snow, Connecticut',(0,.25,1,.85)),
('bobcat','a30t88',59101692,'W. Terry Hunefeld',N,'Front print above, hind below, with a ruler, California'),
('bobcat','exakjy',1334652,'Nate Harvey',N,'Prints in sand beside a penny'),
('hare','hmbhkw',328869511,'andrewm77',N,'Prints in light snow, Alaska'),
('hare','821b48',328775604,'jsmisek',N,'Hopping group in snow, Minnesota'),
('jackrabbit','erhy27',143656668,'Alia Schamehorn',N,'Prints in snow with a 15 cm pencil ruler, Alberta'),
('jackrabbit','d7uvvb',143897871,'DanielR.Koehn',N,'Hopping group in snow, Alberta. The photographer was not sure it was not a snowshoe hare'),
('cottontail','72l0wl',328984238,'Jamie Schultz',N,'Hopping group with a ruler, Montana'),
('cottontail','fchquj',261174460,'dickcannings',N,'Prints in frosty snow, British Columbia',(.15,.25,.85,.8)),
('pika','37sqth',3952174,'Rob Speiden',N,'All four feet, bounding, with a centimeter ruler, Colorado'),
('pika','fhzhb5',3952174,'Rob Speiden',N,'Close-up of the toe pads, Colorado'),
('marmot','o4j7d6',206024086,'Colton Veltkamp',N,'Prints in mud, Oregon'),
('marmot','onlbji',291693045,'jaretcross',N,'Prints in snow beside a hand, California'),
('uintags','1ede2n',352094,'Connor O\'Malley',N,'Hind prints above, front prints below, Sublette County'),
('uintags','ng9f0h',112902374,'Mitch',N,'Wet prints on concrete, Utah'),
('goldengs','q9sx0c',253643689,'iNaturalist contributor','CC0','Faint prints in snow beside a dime, California',(.15,.3,1,.85)),
('goldengs','yj521s',253643689,'iNaturalist contributor','CC0','The same prints, wider view, California'),
('chipmunk','pgznrc',110066619,'W. Terry Hunefeld',N,'Merriam’s chipmunk, a close relative: prints in soft mud, California',(.1,.22,.9,.8)),
('chipmunk','6at8qs',59101419,'W. Terry Hunefeld',N,'Merriam’s chipmunk, a close relative: prints with a ruler, California',(0,.33,1,.95)),
('redsquirrel','zcg732',268384525,'Séraphin Poudrier',N,'Hind prints above, front prints below, Manitoba'),
('redsquirrel','8j0jz7',269990820,'Séraphin Poudrier',N,'Prints set in concrete, Manitoba'),
('beaver','q61j49',256924192,'Chandler Olson',N,'Prints in sand, Alabama'),
('beaver','9fhzpg',351172634,'Mark Dorriesfield',N,'Prints in mud with a centimeter scale, Ontario'),
('muskrat','zoq929',154486458,'Adam M. McCosham',N,'Front print above, hind below, with a ruler, Ohio'),
('muskrat','iba3yh',167371365,'W. Terry Hunefeld',N,'Prints in wet sand, Wisconsin'),
('porcupine','ubmfdg',84613401,'Rusty','CC BY 4.0','Pebbly pads and claw holes, South Dakota'),
('porcupine','yyxixb',221087285,'W. Terry Hunefeld',N,'Pebbled pad beside quill drag marks, New Mexico'),
('deermouse','qolhm4',133552092,'Levi smith',N,'Deer mouse, exact species not given: prints in mud, Vermont',(.15,.36,.85,.9)),
('deermouse','qdhj8m',108554933,'Shirley Zundell','CC BY 4.0','Deer mouse, exact species not given: prints in snow, Vermont'),
('marten','y8qz1p',259862381,'Cole Tomlinson',N,'American marten print in snow, five toes, Saskatchewan',(0,.2,1,.75)),
('marten','nd0ttv',333920154,'Peter Boyer','CC BY 4.0','American marten prints in snow beside a shoe, New Hampshire'),
('badger','wsiqt8',406479063,'osiled',N,'Front and hind prints with a scale card, Utah'),
('badger','h8zpqj',334045183,'Robert',N,'Prints in sand with a scale card, Texas'),
]
assert len(R)==58
W='/root/w/'
s=open('/root/w-bakp/gallery.js').read();a=s.index('=')+1;b=s.index('};',a)+1;G=json.loads(s[a:b])
cur=open(W+'gallery.js').read();ca=cur.index('=')+1;cb=cur.index('};',ca)+1;assert cur[ca:cb]==s[a:b] or '"pr"' in cur
tot=0
for k in dict.fromkeys(r[0] for r in R):
  L=G[k];new=[];enc=[]
  for r in [r for r in R if r[0]==k]:
    f=glob.glob(T+'*'+r[1]+'-*.jpg');assert len(f)==1,(r[1],f)
    im=Image.open(f[0]).convert('RGB').crop((3,2,Image.open(f[0]).width-3,Image.open(f[0]).height-2))
    if len(r)>6:im=im.crop([round(q*z) for q,z in zip(r[6],im.size*2)])
    o=io.BytesIO();im.save(o,'WEBP',quality=80,method=6);enc.append(o.getvalue());tot+=len(o.getvalue())
    new.append({'t':r[5],'f':'iNaturalist observation '+str(r[2]),'u':'https://www.inaturalist.org/observations/'+str(r[2]),'a':r[3],'l':r[4],'w':im.width,'h':im.height,'g':'T','p':1,**({} if r[1] in('z29bwv','d7uvvb','q9sx0c','yj521s') else {'pr':1})})
  at=next((i for i,x in enumerate(L) if x.get('g')=='T'),len(L));at=max(at,1)
  p0='/root/w-bakp/gallery/'+k+'.webp';raw=open(p0,'rb').read() if os.path.exists(p0) else None
  old=[]
  if raw:
    for t,d in ch(raw):
      if t==b'ANMF':old.append(b'RIFF'+struct.pack('<I',4+len(d)-16)+b'WEBP'+d[16:])
  n=sum(1 for x in L[:at] if x.get('p'));assert len(old)==sum(1 for x in L if x.get('p')),k
  open(W+f'gallery/{k}.webp','wb').write(anim(old[:n]+enc+old[n:]))
  if at<len(L):print(k,'existing track pics:',[x['t'] for x in L[at:]])
  G[k]=L[:at]+new+L[at:]
open(W+'gallery.js','w').write(cur[:ca]+json.dumps(G,ensure_ascii=False,separators=(',',':'))+cur[cb:])
print(tot/1e6)
