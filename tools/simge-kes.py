# Emoji yerine kullanılan simgeler (Flow 19-21): python3 tools/simge-kes.py → img/sim/*.webp
import importlib.util, numpy as np
from PIL import Image
sp=importlib.util.spec_from_file_location('mk','tools/mo-kes.py'); mk=importlib.util.module_from_spec(sp); sp.loader.exec_module(mk)
mk.O='img/sim/'; mk.F.update({19:'9f627cb5',20:'b095d481',21:'0ae8988e'})
mk.izgara(mk.kes(mk.ac(19),0),4,4,'tas hedef donus ag aslan okyagmur bomba sifa filiz gunes yaprak kar acik yagmur karli ay'.split(),104)
mk.izgara(mk.kes(mk.ac(20),0),4,4,'tac parti kese terazi sandik cekic tezgah deve kupa vinc ferman kep gemi kitap para grafik'.split(),104)
mk.izgara(mk.kes(mk.ac(21),0),4,4,'mutlu ask uzgun kizgin uyku altin gumus bronz ekmek sepet bal iksir mektup canta sargi alet'.split(),104)
# iksir mor: mor rengini koruyarak yeniden
q=mk.kes(mk.ac(21)); H,W=q.shape[:2]; mk.yaz(q[H//2:H*3//4,W*3//4:],'iksir',104)
# para: bozuk kabartma yerine pati
m=Image.open('img/sim/para.webp').convert('RGBA'); a=np.array(m).astype(float); h,w=a.shape[:2]; y,x=np.mgrid[:h,:w]; d=np.hypot(x-w/2+.5,y-h*.485); k=np.clip((w*.335-d)/3,0,1)[...,None]; t=(y/h)[...,None]; a[...,:3]=a[...,:3]*(1-k)+(np.array([250,205,78])*(1-t)+np.array([226,146,38])*t)*k
m=Image.fromarray(a.astype(np.uint8)); p=Image.open('img/mo/i-pati.webp').convert('RGBA'); p.thumbnail((int(w*.62),)*2); r=Image.new('RGBA',p.size,(158,84,14,255)); P=np.array(p).astype(int); r.putalpha(Image.fromarray(((P[...,0]>212)&(P[...,3]>200)).astype(np.uint8)*255)); m.alpha_composite(r,((w-p.width)//2,int(h*.485)-p.height//2)); m.save('img/sim/para.webp',quality=88)
for ad,f in dict(yildiz='mo/i-yildiz.webp',tamam='mo/i-tamam.webp',carpi='mo/i-carpi.webp',saat='mo/i-saat.webp',kilit='mo/i-kilit.webp',kalp='mo/i-kalp.webp',zil='mo/i-zil.webp',harita='mo/i-harita.webp',pati='mo/i-pati.webp',kalkan='mo/i-kalkan.webp',kilic='mo/i-kilic.webp',carki='mo/i-carki.webp',yumak='mo/y1.webp',hediye='i-hediye.png',anahtar='i-anahtar.png',kristal='r-kristal.png',kale='i-kale.png',kule='i-kule.png',olta='mo/olta2.webp').items():
    m=Image.open('img/'+f).convert('RGBA'); m=m.crop(m.getchannel('A').point(lambda v:255*(v>12)).getbbox()); m.thumbnail((104,104),Image.LANCZOS); m.save(f'img/sim/{ad}.webp',quality=88)
