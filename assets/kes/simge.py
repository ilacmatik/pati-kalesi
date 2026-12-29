from kes import *
A=[]
def s(f,c,r,ad,boy,**k): sayfa(f,c,r,ad,boy,**k); A.extend([x for x in ad if x])
s('Y02-simge.jpg',4,4,'yb-cam yb-top yb-kirmizi yb-yesil yb-kardan yb-corap yb-kure yb-can yb-cikolata yb-kurabiye yb-eldiven yb-kizak yb-torba yb-pul yb-fisek yb-fener'.split(),200,isik=('yb-fisek','yb-fener','yb-kizak','yb-top'),cam=('yb-kure',))
s('Y04-arma.jpg',4,4,[f'arma-{i}' for i in range(1,17)],220)
s('Y06-dost.jpg',3,2,'dost-ejder dost-anka dost-baykus dost-ayi dost-boynuz dost-kaplumbaga'.split(),320,isik=('dost-kaplumbaga',))
s('Y07-canavar.jpg',2,2,'cv-mamut cv-ahtapot cv-golem cv-lav'.split(),620,isik=('cv-lav',))
s('Y09-cerceve.jpg',4,1,[f'cer-{i}' for i in range(1,5)],560,kare=False,isik=('cer-2',))
s('Y10-album.jpg',3,3,'al-paket al-acik al-mor al-arka al-yelpaze al-album al-takas al-yildiz al-buyutec'.split(),240,isik=('al-acik',),cam=('al-buyutec',))
s('Y14-ada-yapi.jpg',3,2,'ad-saray ad-meydan ad-agac ad-sera ad-fener ad-tersane'.split(),420,isik=('ad-meydan','ad-agac'))
s('Y16-balon.jpg',3,2,[f'balon-{i}' for i in range(1,7)],380,kare=False)
s('Y19-guc.jpg',4,4,'gu-alev gu-buz gu-simsek gu-kalkan gu-can gu-hiz gu-sans gu-zaman gu-miknatis gu-zehir gu-hancer gu-boru gu-tuy gu-kure gu-yumruk gu-yumurta'.split(),200,cam=('gu-zaman',))
s('Y20-eser.jpg',4,4,'mu-vazo mu-sikke mu-idol mu-maske mu-kilic mu-tablet mu-yuzuk mu-kandil mu-balik mu-pusula mu-bust mu-bilezik mu-fosil mu-tac mu-satranc mu-kadeh'.split(),220,isik=('mu-bilezik',))
for f,n in (('bf46176a','Y22-yavru'),('57c5d419','Y24-tombala'),('8164dca5','Y25-sahne')):
    im=Image.open(U+f+'-image.jpg').convert('RGB'); im.thumbnail((2048,2048),Image.LANCZOS); im.save(H+n+'.jpg',quality=93)
s('Y22-yavru.jpg',4,1,[f'yavru-{i}' for i in range(1,5)],420,kare=False,isik=('yavru-1','yavru-2'))
bak([x for x in 'yb-top yb-kizak yb-fener yb-kure yb-fisek dost-kaplumbaga dost-ejder cv-lav cer-2 al-acik ad-meydan ad-agac yavru-1 yavru-2 yavru-3 yavru-4 mu-bilezik balon-1'.split()],'/tmp/k3.jpg',6,230)
bak(A[:48],'/tmp/k1.jpg'); bak(A[48:],'/tmp/k2.jpg'); print(len(A))
