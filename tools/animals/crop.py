import cv2,glob,json,numpy as np,os
D=glob.glob('/tmp/claude-tool-results/*/')[0]
F=[os.path.basename(f) for f in glob.glob(D+'*blob*')]
def fn(s):
    r=[f for f in F if s in f]; assert len(r)==1,(s,r); return D+r[0]
W='Walter Siegmund';S3='CC BY-SA 3.0';S4='CC BY-SA 4.0';B2='CC BY 2.0';B25='CC BY 2.5';S2='CC BY-SA 2.0';B4='CC BY 4.0';PD='Public domain';ML='Matt Lavin';TT='Thayne Tuason';IL='Ivar Leidus'
SH={
'wzyuz3':[('subfir','Abies lasiocarpa 26008.JPG',W,B25),('bluespruce','Blue Spruce (15905530369).jpg','Chris M Morris',B2),('limber','2013-06-27 10 20 11 Limber Pine on Spruce Mountain, Nevada.jpg','Famartin',S3),('whitebark','Whitebark pine group.jpg','Richard Sniezko, US Forest Service',PD),('rmjuniper','Juniperus scopulorum, Badlands National Park, South Dakota 01.jpg','John Brew',B4),('utjuniper','Juniperus osteosperma 1.jpg','Fcb981',S3)],
'wrt8kn':[0,('dougfir','Pseudotsuga menziesii glauca cones 2.jpg','Crusier',S3),('engelmann','Picea engelmannii foliage cones.jpg','Chrysaora on Flickr',B2),('aspen','2013-10-06 15 04 21 Aspens during autumn along the Changing Canyon Nature Trail in Lamoille Canyon, Nevada.jpg','Famartin',S3),('narrowcw','Populus angustifolia 1.jpg','Stan Shebs',S3),('blackcw','Populus trichocarpa 05897.JPG',W,B25)],
's0rl0c':[('plainscw','Peuplier deltoïde feuillage.jpg','Laurent Bélanger',S4),('waterbirch','Betula occidentalis water birch leaves.jpg','Dcrjsr',B4),('alder','Alnus incana rugosa leaves.jpg','Quadell',S3),('rmmaple','Acer glabrum 4809.JPG',W,S3),0,('geyerwillow','Salixgeyeriana.jpg',ML,S2)],
'vuw99h':[0,0,('huckleberry','Mountain Huckleberry (14891540149).jpg','Katja Schulz',B2),('whortleberry','Vaccinium scoparium 16883.JPG',W,B25),('bilberry','Vaccinium cespitosum 0806025.jpg','Dave Powell, USDA Forest Service, Bugwood.org',PD),('raspberry','Wild Rubus idaeus.jpg','mako',B2)],
'br3v6f':[('thimbleberry','Rubus parviflorus 9481.JPG',W,S3),('strawberry','Fragaria virginiana 2427.JPG',W,S3),('goldencurrant','Ribes aureum var aureum 4.jpg','Stan Shebs',S3),('waxcurrant','Ribes cereum var cereum 2.jpg','Stan Shebs',S3),('pricklycurrant','Ribes lacustre 5047.JPG',W,S3),('gooseberry','Ribesinerme.jpg','Dave Powell, USDA Forest Service, Bugwood.org',PD)],
'hw556u':[('silverbuffalo','SilverBuffaloberry-SK..jpg','SriMesh',S3),('rose','Rosawoodsii.jpg','dougwaylett',B2),('oregongrape','Berberis repens- Anders Hastings 01.jpg','Anders Hastings',B4),0,('balsamroot','Balsamorhiza sagittata 10.jpg',TT,S4),('bitterroot','Lewisia rediviva 9789.JPG',W,S3)],
'macgt9':[('nineleaf','Lomatium triternatum var. triternatum 4.jpg',TT,S4),('cous','Lomatium cous (3532512548).jpg',ML,S2),('yampah','Perideridiamontana.jpg','J Schmidt',PD),('segolily','Sego lily cm.jpg','',S3),('camas','Camassia quamash (Pursh) Greene.jpg','William & Wilma Follette, USDA-NRCS',PD),('springbeauty','Claytonia lanceolata at Leavenworth Ski Hill 2.jpg',TT,S4)],
'86dx8l':[('glacierlily','Erythronium grandiflorum 5077.JPG',W,S3),('yellowbell','Fritillaria pudica 001 — Matt Lavin.jpg',ML,S2),('noddingonion','Allium cernuum 1.jpg','ghislain118',S3),('chives','Allium schoenoprasum - Bombus lapidarius - Tootsi.jpg',IL,S4),('swamponion','2016.07.02 09.38.48 IMG 6985 - Flickr - andrey zharkikh.jpg','Andrey Zharkikh',B2),('bistort','American Bistort - Bistorta bistortoides (42307104431).jpg','Yellowstone National Park',PD)],
'lu2795':[('cowparsnip','Heracleum lanatum from High Trail.jpg','Dcrjsr',S3),('fireweed','Maitohorsma (Epilobium angustifolium).JPG','kallerna',S3),('cattail','Bulrush (Typha latifolia) (8139113636).jpg','Peter O’Connor',S2),('elkthistle','Cirsiumscariosum.jpg','J Schmidt',PD),('sorrel','Alpine or Mountain Sorrel in Glacier National Park.jpg','Dani.j.lombardi',S4),('salsify','Goats beard Tragopogon dubius close.jpg','Dcrjsr','CC BY 3.0')],
'i5by25':[('dandelion','Taraxacum officinale - whole plant, flowers, leaves (18444031003).jpg','NY State IPM Program at Cornell University',B2),('lambsquarters','Melganzenvoet bloeiwijze Chenopodium album.jpg','Rasbak',S3),('stonecrop','Sedum lanceolatum - Stephen Hornbeck 01.jpg','Stephen Hornbeck',B4),('yarrow','Achillea millefolium (bright).jpg','SAplants',S4),0],
'nr88n1':[('arnica','Arnica cordifolia 4631.JPG',W,S3),('sagebrush','Sagebrushsjc.jpg','Peemus',S3),('russetbuffalo','Shepherdia canadensis 2 RF.jpg','Robert Flogaus-Faust',B4),('kinnikinnick','Arctostaphylos uva-ursi 25924.JPG',W,B25),0,('horsetail','Equisetum arvense foliage.jpg','MPF',S3)],
'hr1wus':[('pipsissewa','Chimaphila2.jpg','Christian Fischer',S3),('valerian','Valerianaoccidentalis.jpg','Sheri Hagwood',PD),('monument','Frasera speciosa - Kate Manning 01.jpg','Kate Manning','CC0'),('mullein','Starr 040723-0030 Verbascum thapsus.jpg','Forest & Kim Starr','CC BY 3.0'),('gumweed','Curlycup Gumweed.jpg','',S3),('coneflower','Rudbeckia occidentalis 3627.JPG',W,S3)],
'cl772f':[('geranium','Geraniumviscosissimum.jpg','RG Johnsson, National Park Service',PD),('smoke','Geum triflorum 4879.JPG',W,S3),('pussytoes','Antennaria rosea 6.jpg','Stan Shebs',S3),('goldenrod','Solidagomultiradiata.jpg','Dave Powell, USDA Forest Service, Bugwood.org',PD),('curlydock','Rumex crispus vallee-de-grace-amiens 80 12062007 3.jpg','Olivier Pichard',S3),('plantain','Grote weegbree bloeiwijze Plantago major subsp. major.jpg','Rasbak',S3)],
'9gfbfy':[('buckwheat','Eriogonum umbellatum 4672.JPG',W,S3),('flax','Linum lewisii, blue flax, Albuquerque.JPG','Skoch3',S3),('bitterbrush','Purshia tridentata 9732.JPG',W,S3),('rabbitbrush','Chrysothamnus nauseosus 7991.jpg',W,B25),('selfheal','Prunella vulgaris - harilik käbihein.jpg',IL,S3),('snowbrush','Ceanothus velutinus 4687.JPG',W,S3)],
'82nk64':[('elephanthead','Pedicularis groenlandica - Flickr - aspidoscelis (1).jpg','Patrick Alexander','CC0'),('paintbrush','Castilleja miniata 4898.JPG',W,S3),('mint','Mentha arvensis - põldmünt Keila.jpg',IL,S3),('beebalm','Monarda fistulosa Arkansas.jpg','Eric Hunt',S4),('hyssop','Giant hyssop Agastache urticifolia.jpg','Dcrjsr',S3),('monardella','Monardella odoratissima California.jpg','Eric Hunt',S4)],
'82dr43':[('sweetgrass','Hierochloe odorata kz08.jpg','Krzysztof Ziarnek, Kenraiz',S4),('fringedsage','Artemisia frigida NPS-1.jpg','Jim Pisarowicz, National Park Service',PD),('whitesage','Gardenology.org-IMG 2731 rbgs11jan.jpg','Raffi Kojian',S3),('commonjuniper','Juniperus communis cones.jpg','MPF',B25),('pineappleweed','Matricaria discoidea - lõhnav kummel Keilas.jpg',IL,S3),('cinquefoil','Dasiphora fruticosa 5698.jpg',W,S3)],
'fneirt':[('skullcap','Scutellaria galericulata 2.jpg','b.gliwa','CC BY-SA 2.5'),('redclover','Trifolium pratense - Keila2.jpg',IL,S4),('sweetcicely','Osmorhiza occidentalis 15382.JPG',W,B25),0,('deathcamas','Toxicoscordion venenosum - Craig Martin 01.jpg','Craig Martin','CC0')],
'y2f5mo':[('monkshood','Aconitum columbianum 6017.JPG',W,S3),('hellebore','Veratrum californicum habitus1.jpg','JerryFriedman',S3),('baneberry','Actaea rubra fruit.jpg','Dan McKay',B2),('larkspur','Delphinium nuttallianum 9179.JPG',W,S3),('elderberry','Sambucus racemosa var. melanocarpa 1.jpg',TT,S4),('lupine','Lupinus argenteus - Sarah Allen 01.jpg','Sarah Allen','CC0')],
'3asl39':[('morel','Morchella conica 1 beentree.jpg','Beentree',S4),('kingbolete','Boletus edulis 2020 G3.jpg','George Chernilevsky',S4),('chanterelle','Cantharellus roseocanus (Redhead, Norvell & Danell) Redhead, Norvell & Moncalvo 260832.jpg','Sava Krstic, Mushroom Observer',S3),('shaggymane','Coprinus comatus, the shaggy ink cap, lawyer\'s wig, or shaggy mane mushroom.jpg','Bigredwine1',S4),('puffball','Western giant puffball (4683895515).jpg','Peter Stevens',B2),('oyster','Pleurotus populinus 13996.jpg','Jim Tunney, Mushroom Observer',S3)],
'z1kav6':[('hawkswing','Habichtspilz-Sarcodon-imbricatus.jpg','Holger Krisp','CC BY 3.0'),('milkcap','Lactarius deliciosus.jpg','',S3),('flyagaric','Amanita muscaria Aberystwyth 2023.jpg','Kieran Roy Powell',B4),('conk','Fomitopsis mounceae.jpg','davidbroadland, iNaturalist','CC0'),('nutcracker','Clark\'s Nutcracker Rocky Mountain National Park-1.jpg','Polinova',S4),('canadajay','Perisoreus canadensis mercier2.jpg','Cephas',S3)],
'nfcz57':[('magpie','BlackBilledMagpie.jpg','Polinova',S4),('raven','Corvus corax clarionensis, Point Reyes National Seashore.jpg','Frank Schulenburg',S4),('chickadee','Mountain Chickadee Sandia Mountains.jpg','Polinova',S4),('bluebird','Mountain Bluebird.jpg','Elaine R. Wilson','CC BY-SA 2.5'),('robin','American robin (71307).jpg','Rhododendrites',S4),('yrwarbler','Audubon\'s Warbler (Setophaga auduboni) - Washington State.jpg','Francesco Veronesi',S2)],
'mjsla1':[('tanager','Western Tanager (male).jpg','naturespicsonline.com',S3),('junco','Dark-eyed Junco, Oregon Subspecies.jpg','DKRKaynor',S4),('whitecrown','White-crowned-Sparrow.jpg','Wolfgang Wander',S3),('dipper','AmericanDipper.jpg','Polinova',S4),('osprey','Osprey Perched Snag Heislerville.jpg','Chuck Homler / Focus On Wildlife',S4),('baldeagle','Bald eagle about to fly in Alaska (2016).jpg','Andy Morffew',B2)],
'bpx832':[('redtail','Red-tailed Hawk (45812546121).jpg','Becky Matsubara',B2),('crane','Sandhill Crane JG.jpg','JeffreyGammon',B4),('swan','Trumpeter swans in winter.jpg','Jakub Fryš',S4),('meadowlark','Sturnella neglecta GNP 02.jpg','Cephas',S4),('grouse','Dendragapus obscurus USNPS.jpg','National Park Service',PD)],
'uoq192':[('lodgepole','Pinus contorta var. latifolia 3.jpg',TT,S4),0,0,('silverweed','Potentilla anserina RF.jpg','Robert Flogaus-Faust',B4)],
'qy17kx':[0,('bedstraw','Galium boreale (9175174016).jpg','Aaron Carlson',S2),('waterhemlock','Cicuta douglasii.jpg','',PD)],
'9tim7e':[0,('bebbwillow','Salix bebbiana (5002978978).jpg',ML,S2),('hawthorn','Crataegus douglasii kz4.jpg','Krzysztof Ziarnek, Kenraiz',S4),0,('lovage','Ligusticum filicinum (6121009860).jpg',ML,S2)],
'lk8ihi':[('serviceberry','Amelanchier alnifolia var. semiintegrifolia 4.jpg',TT,S4),('chokecherry','Prunus virginiana flowers.jpg','Nadiatalent',PD),0,0,0],
'2988bg':[('nettle','Urtica dioica ssp. gracilis - stinging nettles.jpg',ML,S2),0,('flicker','Northern Flicker (Red-shafted).jpg','Dominic Sherony',S2),0],
}
out={}
for s,items in SH.items():
    im=cv2.imread(fn(s)); b,g,r=cv2.split(im.astype(int))
    m=(~((r>200)&(b>200)&(g<75))).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5)))
    n,_,st,_=cv2.connectedComponentsWithStats(m)
    c=[st[i] for i in range(1,n) if st[i][2]>120 and st[i][3]>120]
    top=[x for x in c if x[1]<60]; bot=[x for x in c if x[1]>=60]
    c=sorted(top,key=lambda x:x[0])+sorted(bot,key=lambda x:x[0])
    if len(c)!=len(items): print('MISMATCH',s,len(c),len(items),[tuple(map(int,x[:4])) for x in c])
    for x,it in zip(c,items):
        if not it: continue
        x0,y0,w,h=x[:4]; p=im[y0+3:y0+h-3,x0+3:x0+w-3]
        k,f,a,l=it
        if k in('gooseberry','goldenrod'): p=p[:-18]
        assert k not in out,k
        cv2.imwrite(f'/root/w/photos/{k}.jpg',p,[1,88]); out[k]=dict(f=f,a=a,l=l,w=p.shape[1],h=p.shape[0])
js='/* Real photographs, one per species, from Wikimedia Commons. f = Commons file name, a = photographer, l = licence. Cropped and resized. */\nvar PHOTOS={\n'+',\n'.join(f'{k}:{json.dumps(v,ensure_ascii=False)}' for k,v in out.items())+'\n};\n'
open('/root/w/photos.js','w').write(js); print(len(out))
# textures
def sq(tag,name,size=512):
    im=cv2.imread(fn(tag)); H,Wd=im.shape[:2]; x=(Wd-H)//2; g=im.mean(2).mean(0); a=np.where(g[:Wd//2]<25)[0].max()+2 ; b_=Wd//2+np.where(g[Wd//2:]<25)[0].min()-2
    p=im[:,a:b_]; print(name,p.shape,p.mean((0,1)).round()); return p
T={n:sq(t,n) for t,n in [('7txnxb','grassA'),('ylav8t','leafy'),('69e68u','sparse'),('2zcubh','dry'),('ioc0nh','forest'),('c0fbf9','talus'),('dekl4s','rock'),('upfvza','granite'),('3xr7r0','aerial'),('wwd4lg','pine'),('ghk925','bark')]}
np.save('/root/work/T.npy',T,allow_pickle=True)
sky=cv2.imread(fn('ucu585')); g=sky.mean(2).mean(1); r=np.where(g>25)[0]; sky=sky[r.min():r.max()+1]; print('sky',sky.shape); cv2.imwrite('/root/work/sky.png',sky)
