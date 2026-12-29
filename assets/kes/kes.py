# macenta zeminli toplu resimleri tek tek keser: kenarda karışımı çözer, içeriyi (mor nesneler dahil) korur, camda kalan macentayı buza çevirir
import numpy as np, os, sys
from PIL import Image
from scipy import ndimage as nd
P='/home/claude/pati-kalesi/'; H=P+'2/ham/'; U='/mnt/user-data/uploads/'; C=P+'img/y/'; os.makedirs(C,exist_ok=True)
def ac(f): return np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
def anahtar(a,band=7,isik=False,cam=False):
    r,g,b=a[...,0],a[...,1],a[...,2]; H_=a.shape[0]
    bg=np.median(a[4:20].reshape(-1,3),axis=0); kes=(np.abs(a-bg).max(2)<38)&(g<bg[1]+36)
    lab,n=nd.label(kes); say=np.bincount(lab.ravel()); say[0]=0; kes=np.isin(lab,np.nonzero(say>45)[0]) # küçük lekeler nesnenin içindedir
    m=np.clip((np.minimum(r,b)-g)/max(1,min(bg[0],bg[2])-bg[1]),0,1); al=1-m
    if isik: A=al
    else:
        d=nd.distance_transform_edt(~kes); t=np.clip((d-band*.45)/(band*.55),0,1); A=np.where(kes,0,al*(1-t)+t)
        A=np.where((d>0)&(d<1.6),np.minimum(A,.55),A)
    A=np.where(A<.05,0,A); F=(a-bg*(1-A[...,None]))/np.maximum(A[...,None],.08)
    k=np.clip(np.minimum(F[...,0],F[...,2])-F[...,1],0,255)
    if not isik: # kenar bandında macenta kalıntısı
        w=(1-t)*.85; F[...,0]-=k*w; F[...,2]-=k*w
    if cam:
        s=np.clip((k-60)/90,0,1)*(np.abs(F[...,0]-F[...,2])<70); F=F*(1-s[...,None])+(np.array([205,228,246])*(.75+.25*np.clip(F.max(2)/255,0,1))[...,None])*s[...,None]; A=np.where(s>.5,np.minimum(A,.85),A)
    return np.dstack([np.clip(F,0,255),A*255]).astype(np.uint8)
def sayfa(f,sut,sat,adlar,boy,band=7,isik=(),cam=(),kare=True):
    a=ac(H+f); h,w=a.shape[:2]; s=w/2048
    G=anahtar(a,band*s); L,n=nd.label(nd.binary_dilation(G[...,3]>40,iterations=int(6*s))); M=nd.center_of_mass(np.ones_like(L),L,range(1,n+1)); O=nd.find_objects(L); al=np.bincount(L.ravel())[1:]
    ek={i:[] for i in range(sut*sat)}
    for i,(c,o,q) in enumerate(zip(M,O,al)):
        if q<60*s*s: continue
        cy=(o[0].start+o[0].stop)/2;cx=(o[1].start+o[1].stop)/2; ek[min(sat-1,int(cy/h*sat))*sut+min(sut-1,int(cx/w*sut))].append(i)
    K1=anahtar(a,band*s,isik=True) if isik else None; K2=anahtar(a,band*s,cam=True) if cam else None
    for i,ad in enumerate(adlar):
        if not ad: continue
        mask=np.isin(L,[j+1 for j in ek[i]]); ys,xs=np.nonzero(mask); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        S=(K1 if ad in isik else K2 if ad in cam else G); im=S[y0:y1,x0:x1].copy(); im[...,3]=np.where(mask[y0:y1,x0:x1],im[...,3],0); im=Image.fromarray(im)
        if kare: q=int(max(im.size)*1.04); o=Image.new('RGBA',(q,q)); o.paste(im,((q-im.width)//2,(q-im.height)//2)); im=o
        # önceden çarpılmış küçültme: kenarda koyu/macenta iz kalmaz
        v=np.asarray(im).astype(np.float32); al_=v[...,3:]/255; v=np.dstack([v[...,:3]*al_,v[...,3:]]); k=boy/max(im.size); hd=(max(1,round(im.width*k)),max(1,round(im.height*k)))
        ch=[np.asarray(Image.fromarray(v[...,c]).resize(hd,Image.LANCZOS)) for c in range(4)]; A=np.clip(ch[3],0,255); R=np.dstack([np.clip(ch[c]/np.maximum(A/255,.004),0,255) for c in range(3)]+[A]).astype(np.uint8)
        Image.fromarray(R).save(C+ad+'.webp',quality=86,method=6)
def bak(adlar,cikti,sut=8,b=170,renk=((246,236,214),(40,60,40))):
    n=len(adlar); st=-(-n//sut); o=Image.new('RGB',(sut*b,st*b),renk[0])
    for i,ad in enumerate(adlar):
        im=Image.open(C+ad+'.webp').convert('RGBA'); im.thumbnail((b-10,b-10)); x,y=i%sut*b,i//sut*b; o.paste(renk[(i%sut+i//sut)%2],(x,y,x+b,y+b)); o.paste(im,(x+(b-im.width)//2,y+(b-im.height)//2),im)
    o.save(cikti,quality=90)
