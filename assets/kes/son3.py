from kes import *
for f,n in (('ea128c24','Y05-efsane-kral'),('0a79296f','Y15-ada-simge'),('26168566','Y23-yavru-esya')):
    im=Image.open(U+f+'-image.jpg').convert('RGB'); im.thumbnail((2576,2576),Image.LANCZOS); im.save(H+n+'.jpg',quality=93)
a='is-mermer is-odun is-inci is-kristal is-pano is-kronometre is-defne is-kursu is-bayrak is-nal is-davul is-megafon is-pati is-yapboz is-dumen is-ada'.split()
b='ye-sut ye-mama ye-pasta ye-vitamin ye-yumak ye-fare ye-tuy ye-top ye-yatak ye-kuvet ye-firca ye-havlu ye-canta ye-kilic ye-cekic ye-kese'.split()
sayfa('Y15-ada-simge.jpg',4,4,a,200,isik=('is-pati','is-kristal')); sayfa('Y23-yavru-esya.jpg',4,4,b,200,isik=('ye-pasta',),cam=('ye-kuvet','ye-sut'))
i=Image.open(H+'Y05-efsane-kral.jpg'); w,h=i.size; print(w,h); q=int(h*.80)
for ad,x0,x1 in (('ejder',70,900),('yildiz',975,1665),('anka',1680,2380)):
    k=np.asarray(i.crop((x0,int(h*.10),x1,int(h*.10)+q))).astype(np.float32); sol=k[:,:6].mean(1,keepdims=True); sag=k[:,-6:].mean(1,keepdims=True); n=max(0,q-k.shape[1]); k=np.concatenate([np.repeat(sol,n//2,1),k,np.repeat(sag,n-n//2,1)],1)
    Image.fromarray(k.astype(np.uint8)).resize((256,256),Image.LANCZOS).save(P+f'img/ks-{ad}.jpg',quality=87)
bak(a+b,'/tmp/k5.jpg')
o=Image.open('/tmp/k5.jpg'); n=Image.new('RGB',(o.width,o.height+260),'white'); n.paste(o)
for k,ad in enumerate(('ejder','yildiz','anka')): n.paste(Image.open(P+f'img/ks-{ad}.jpg'),(k*262,o.height))
n.save('/tmp/k5.jpg')
