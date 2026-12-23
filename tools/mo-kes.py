# Flow'dan gelen 18 mini oyun görselini keser: python3 tools/mo-kes.py  →  img/mo/*.webp
import numpy as np, cv2
from PIL import Image
U='/mnt/user-data/uploads/'; F=dict(zip(range(18,0,-1),'c82f1684 2d481326 bf2c49d8 35431c0a d06ace41 ba4ea222 c391166a df6c552b 6d043e3c 390abcc3 19e23415 e267fd45 7419f6d8 9b547601 6a65f73d 6de99381 0618067f 8590f72f'.split()))
O='img/mo/'
def ac(n): return np.array(Image.open(f'{U}{F[n]}-image.jpg').convert('RGB'))
def kes(a,lim0=.10):
    f=a.astype(np.float32); R,G,B=f[...,0],f[...,1],f[...,2]; m=np.minimum(R,B)-G; mx=np.maximum(np.maximum(R,B),1); s=m/mx
    al=1-np.clip((s-.58)/(.93-.58),0,1); al[(mx<26)]=1
    bg=np.stack([np.full_like(R,250),np.zeros_like(R),np.full_like(R,245)],-1); c=np.where(al[...,None]>.05,(f-(1-al[...,None])*bg)/np.maximum(al[...,None],.05),0)
    kenar=cv2.dilate((al<.98).astype(np.uint8),np.ones((9,9) if lim0 else (25,25),np.uint8))>0; c=np.clip(c,0,255); m2=np.minimum(c[...,0],c[...,2])-c[...,1]; lim=lim0*c.max(-1); ek=np.where(kenar,np.maximum(m2-lim,0),0); c[...,0]-=ek; c[...,2]-=ek
    if not lim0: al=np.where((s>.42)&(al<1)&(c[...,0]<200)&(mx>60)&(R-B<40),al*.55,al)
    return np.dstack([np.clip(c,0,255),al*255]).astype(np.uint8)
def beyaz(a):
    g=a.min(-1); w=(g>226).astype(np.uint8); n,l=cv2.connectedComponents(w); al=(l!=l[2,2]).astype(np.uint8)*255; al=cv2.erode(al,np.ones((5,5),np.uint8)); al=cv2.GaussianBlur(al,(5,5),0); return np.dstack([a,al])
def parca(q,esik=.0004,buyut=9):
    M=cv2.dilate((q[...,3]>90).astype(np.uint8),np.ones((buyut,buyut),np.uint8)); n,l,st,ce=cv2.connectedComponentsWithStats(M); return l,[(i,*st[i][:4]) for i in range(1,n) if st[i][4]>esik*M.size]
def yaz(q,ad,b,pay=6):
    al=q[...,3]; ys,xs=np.where(al>20); q=q[max(0,ys.min()-pay):ys.max()+pay,max(0,xs.min()-pay):xs.max()+pay]; m=Image.fromarray(q); k=b/max(m.size); m=m.resize((round(m.width*k),round(m.height*k)),Image.LANCZOS) if k<1 else m; m.save(f'{O}{ad}.webp',quality=86,method=6,alpha_quality=90); return m.size
def izgara(q,c,r,adlar,b,cevir=()):
    H,W=q.shape[:2]
    for i,ad in enumerate(adlar):
        x,y=i%c,i//c; h=q[y*H//r:(y+1)*H//r,x*W//c:(x+1)*W//c].copy()
        l,L=parca(h,.0002); kn=np.zeros(l.shape,bool); hh,ww=l.shape
        for (j,a,bb,w,g) in L:
            if (a<=1 or a+w>=ww-1) and w<ww*.15: continue
            if (bb<=1 or bb+g>=hh-1) and g<hh*.12: continue
            kn|=l==j
        h[...,3]=np.where(kn,h[...,3],0)
        if ad in cevir: h=h[:,::-1]
        print(ad,yaz(h,ad,b),end=' ')
def arka(n,ad,w=900):
    m=Image.fromarray(ac(n)); m.resize((w,round(m.height*w/m.width)),Image.LANCZOS).save(f'{O}{ad}.webp',quality=82,method=6)
if __name__=='__main__':
    arka(1,'gol'); arka(11,'mutfak')
    a=ac(8).astype(np.float32); H,W=a.shape[:2]; y0,y1=int(H*.2865),int(H*.7475)  # ortadaki beyaz bant: yumuşak duvar
    t=np.linspace(0,1,y1-y0)[:,None,None]; b=np.array([233,186,130])*(1-t)+np.array([196,140,96])*t; b=np.repeat(b,W,1); xs=np.linspace(-1,1,W)[None,:,None]; b*=1-.16*xs**2; a2=a.copy(); a2[y0:y1]=b*.9+a[y0:y1]*.1
    k=int(H*.05); r=np.linspace(0,1,k)[:,None,None]; ust=a[y0-k:y0][::-1]; a2[y0:y0+k]=ust*(1-r)+a2[y0:y0+k]*r
    s=slice(int(W*.84),W); m=(np.abs(a[int(H*.67):y1,s]-np.array([236,226,208])).max(-1)>34)[...,None]; a2[int(H*.67):y1,s]=np.where(m,a[int(H*.67):y1,s],a2[int(H*.67):y1,s])
    m=Image.fromarray(a2.clip(0,255).astype(np.uint8)); m.resize((900,round(H*900/W)),Image.LANCZOS).save(O+'oda.webp',quality=82,method=6)
    a=ac(18); H=a.shape[0]
    for ad,(p,q) in dict(balik=(0,.327),yumak=(.341,.659),yemek=(.674,1)).items(): h=a[int(H*p):int(H*q)]; h=h[:,int(h.shape[1]*.30):]; Image.fromarray(h).resize((900,round(h.shape[0]*900/h.shape[1])),Image.LANCZOS).save(f'{O}kapak-{ad}.webp',quality=82,method=6)
    izgara(kes(ac(3)),3,2,['hamsi','sazan','alabalik','levrek','yilan','turna'],300,('yilan',)); izgara(kes(ac(4),0),3,2,['yayin','altin','ay','sandik','cizme','samandira'],300,('ay',))
    izgara(kes(ac(5),0),3,2,[f'olta{i}' for i in range(6)],220); izgara(beyaz(ac(6)),3,2,['y0','y1','y2','y3','y4','dugum'],180); izgara(kes(ac(7),0),3,2,['bomba','_','altinyumak','__','saat','sis'],200); izgara(kes(ac(7)),3,2,['_','gokkusagi','_','patlama','_','_'],200)
    izgara(kes(ac(12)),3,2,['f-salata','f-izgara','f-baliksalata','f-havucbalik','f-corba','f-peynirsalata'],240); izgara(kes(ac(13)),3,2,['f-omlet','f-peynirekmek','f-balikekmek','f-durum','f-krep','f-kahvalti'],240); izgara(kes(ac(14),0),3,2,['f-misir','f-turta','f-cilekkek','f-guvec','f-altincorba','f-padisah'],240)
    izgara(kes(ac(15),0),3,2,['tava','tavaates','yanik','tahta','cop','kapak'],260)
    izgara(kes(ac(17)),4,4,['i-yildiz','i-yildizbos','i-tamam','i-carpi','i-saat','i-kilit','i-kalp','i-zil','i-rozet','i-ok','i-carki','i-soru','i-harita','i-pati','i-kalkan','i-kilic'],112)
    q=kes(ac(9),0); l,L=parca(q,.05,3); q[...,3]=np.where(l==L[0][0],q[...,3],0); print(yaz(q,'cerceve',900))
    q=kes(ac(10),0); l,L=parca(q,.004,3); L=sorted(L,key=lambda z:z[1]); print('yavru',len(L))
    for i,z in enumerate(L[:3]): h=q.copy(); h[...,3]=np.where(l==z[0],h[...,3],0); print(yaz(h,f'yavru{i}',360))
    q=kes(ac(16)); l,L=parca(q,.002,3); L=sorted(L,key=lambda z:(z[1]>q.shape[1]*.5,z[2])); print('arayuz',len(L))
    for ad,z in zip(['b-sari','b-yesil','b-mavi','b-gri','serit','kart','yuvarlak','bar'],L): h=q.copy(); h[...,3]=np.where(l==z[0],h[...,3],0); print(ad,yaz(h,ad,460,0))
    a=ac(2); K=a.shape[1]/1932; q=kes(a,0); q[int(712*K):,int(621*K):int(660*K),3]=0; q[int(712*K):int(1045*K),int(1275*K):int(1345*K),3]=0  # sarkan misina oyunda çizilir
    l,L=parca(q,.004,3); L=sorted(L,key=lambda z:z[1]); print('kral',[(z[1]/K,z[2]/K,z[3]/K,z[4]/K) for z in L])
    for i,z in enumerate(L[:3]): h=q.copy(); h[...,3]=np.where(l==z[0],h[...,3],0); print(yaz(h,f'kral{i}',480,0))
    import os; [os.remove(O+x) for x in ('_.webp','__.webp')]
    m=Image.open(O+'yanik.webp').convert('RGBA'); m.crop((0,int(m.height*.4),m.width,m.height)).save(O+'yanik.webp',quality=86)  # mor dumanı at
    from PIL import ImageEnhance
    for n,b in (('y0',1.22),('y1',1.12),('y2',1.12),('y3',1.28),('y4',1.2)):
        f=f'{O}{n}.webp'; m=Image.open(f).convert('RGBA'); a=m.getchannel('A'); r=ImageEnhance.Color(ImageEnhance.Brightness(m.convert('RGB')).enhance(b)).enhance(1.12); r.putalpha(a); r.save(f,quality=88)
