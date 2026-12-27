# v173: akvaryum görselleri (Flow) → img/akv/*.webp. Balıklar düz açık gri zeminden ayrılır, yarı saydam yüzgeçler korunur.
import numpy as np, cv2, os
from PIL import Image
U='/mnt/user-data/uploads/'; os.makedirs('img/akv',exist_ok=True)
Image.open(U+'193eecc6-image.jpg').convert('RGB').resize((1080,1920),Image.LANCZOS).save('img/akv/zemin.webp',quality=84,method=6)
a=cv2.imread(U+'3814f11f-image.jpg'); H,W=a.shape[:2]
AD=['lepistes','neon','kilic','copcu','melek','beta','diskus','japon','arowana']; X=[(0,478),(486,963),(971,1449)]; Y=[(0,853),(861,1715),(1723,2576)]
for i,ad in enumerate(AD):
    x0,x1=X[i%3]; y0,y1=Y[i//3]; c=a[y0+4:y1-4,x0+3:x1-3].astype(np.float32); bg=np.median(np.concatenate([c[:60].reshape(-1,3),c[-60:].reshape(-1,3)]),0)
    d=np.abs(c-bg).max(2); esik=16 if ad in('neon','melek','japon') else 26; m=(d>esik).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
    n,l,s,_=cv2.connectedComponentsWithStats(m); k=1+int(np.argmax(s[1:,4])); m=(l==k).astype(np.uint8)
    f=m.copy(); ff=np.zeros((f.shape[0]+2,f.shape[1]+2),np.uint8); cv2.floodFill(f,ff,(0,0),1); ic=((f==0)|(m==1)).astype(np.uint8)
    if ad in('beta','copcu','arowana','diskus','lepistes'): # yüzgeç arasındaki zemin delikleri
        nn,ll,ss,_=cv2.connectedComponentsWithStats(((d<9)&(ic==1)).astype(np.uint8),connectivity=4)
        for q in range(1,nn):
            if ss[q,4]>22: ic[cv2.dilate((ll==q).astype(np.uint8),np.ones((3,3),np.uint8))==1]=0
    ic=cv2.erode(ic,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(4,4))); al=cv2.GaussianBlur(ic.astype(np.float32),(0,0),.9)
    uz=cv2.distanceTransform(ic,cv2.DIST_L2,3); al*=np.where(uz<7,np.clip((d-10)/45,0,1),1) # kenarda kalan zemin beyazı
    # zemin rengine yakın yerler (cam gibi yüzgeç) yarı saydam
    yak=cv2.GaussianBlur(np.clip(1-d/70,0,1),(0,0),2); gri=cv2.GaussianBlur((c.max(2)-c.min(2)),(0,0),2); par=((c.mean(2)>150)&(gri<34)).astype(np.float32); par=cv2.GaussianBlur(par,(0,0),2)*yak
    if ad in('neon','melek','lepistes','kilic'): al=al*(1-.45*par)
    ys,xs=np.where(ic>0); p=6; b=(max(0,xs.min()-p),max(0,ys.min()-p),xs.max()+p,ys.max()+p)
    o=np.dstack([c[:,:,::-1],al*255]).clip(0,255).astype(np.uint8)[b[1]:b[3],b[0]:b[2]]
    Image.fromarray(o,'RGBA').save(f'img/akv/{ad}.webp',quality=90,method=6); print(ad,o.shape)
# ekipman
a=cv2.imread(U+'e78d26f4-image.jpg')
for i,ad in enumerate(['motor','isitici','isik','sepet','yem','ilac','sunger','dip','kabuk']):
    x0,x1=X[i%3]; y0,y1=Y[i//3]; c=a[y0+4:y1-4,x0+3:x1-3].astype(np.float32); bg=np.median(np.concatenate([c[:60].reshape(-1,3),c[-60:].reshape(-1,3)]),0); d=np.abs(c-bg).max(2)
    m=cv2.morphologyEx((d>(9 if ad=='sepet' else 14)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)); n,l,s,_=cv2.connectedComponentsWithStats(m)
    m=np.isin(l,[k for k in range(1,n) if s[k,4]>(2500 if ad!='sunger' else 60)]).astype(np.uint8); f=m.copy(); ff=np.zeros((f.shape[0]+2,f.shape[1]+2),np.uint8); cv2.floodFill(f,ff,(0,0),1); ic=((f==0)|(m==1)).astype(np.uint8)
    if ad in('motor','isik','dip','isitici'): # hortum ve ayak aralarındaki zemin
        nn,ll,ss,_=cv2.connectedComponentsWithStats(((d<7)&(ic==1)).astype(np.uint8),connectivity=4)
        for q in range(1,nn):
            if ss[q,4]>260: ic[cv2.dilate((ll==q).astype(np.uint8),np.ones((3,3),np.uint8))==1]=0
    ic=cv2.erode(ic,np.ones((3,3),np.uint8)); al=cv2.GaussianBlur(ic.astype(np.float32),(0,0),.8); uz=cv2.distanceTransform(ic,cv2.DIST_L2,3); al*=np.where(uz<6,np.clip((d-8)/40,0,1),1)
    if ad=='isik': yel=(c[:,:,2]-c[:,:,0]>14)&(c.mean(2)>170); al=np.where(yel,np.clip((d-8)/110,0,.8),al)
    if ad=='sepet': al*=np.clip(.3+(d-10)/60,.3,1)
    if ad=='dip': al*=np.where(c.min(2)>150,.72,1)
    ys,xs=np.where(al>.05); b=(max(0,xs.min()-4),max(0,ys.min()-4),xs.max()+4,ys.max()+4); o=np.dstack([c[:,:,::-1],al*255]).clip(0,255).astype(np.uint8)[b[1]:b[3],b[0]:b[2]]; im=Image.fromarray(o,'RGBA')
    if ad=='isitici': im=im.rotate(31,Image.BICUBIC,expand=True); im=im.crop(im.getbbox())
    im.thumbnail((300,300),Image.LANCZOS); im.save(f'img/akv/i-{ad}.webp',quality=90,method=6); print(ad,im.size)
# inci: kabuğun içindeki inci
R=64; p=Image.fromarray(a[2200-R:2200+R,1209-R:1209+R,::-1].copy()).convert('RGBA'); k=np.zeros((2*R,2*R),np.uint8); cv2.circle(k,(R,R),R-1,255,-1,cv2.LINE_AA); p.putalpha(Image.fromarray(k)); p.save('img/akv/i-inci.webp',quality=92)
# kalan küçük çizimler
a=cv2.imread(U+'4250c772-image.jpg'); s0=a.shape[1]/1932
for i,ad in enumerate(['i-su','i-tank','i-kalp','p-0','p-1','p-2','yosun','kir','kabarcik']):
    q=[int(v*s0) for v in (44+i%3*631,44+i//3*631,626+i%3*631,626+i//3*631)]; c=a[q[1]:q[3],q[0]:q[2]].astype(np.float32); bg=np.median(np.concatenate([c[:30].reshape(-1,3),c[-30:].reshape(-1,3)]),0); d=np.abs(c-bg).max(2)
    m=(d>(16 if ad!='yosun' else 34)).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(m); m=np.isin(l,[k for k in range(1,n) if s[k,4]>(25 if ad=='kir' else 900)]).astype(np.uint8); f=m.copy(); ff=np.zeros((f.shape[0]+2,f.shape[1]+2),np.uint8); cv2.floodFill(f,ff,(0,0),1); ic=((f==0)|(m==1)).astype(np.uint8); al=cv2.GaussianBlur(cv2.erode(ic,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),.9)
    uz=cv2.distanceTransform(ic,cv2.DIST_L2,3); al*=np.where(uz<5,np.clip((d-10)/40,0,1),1)
    if ad=='kabarcik': al*=np.clip(.1+d/55,.1,1)
    if ad=='i-tank': al*=np.clip(.45+d/60,.45,1)
    ys,xs=np.where(al>.04); b=(max(0,xs.min()-3),max(0,ys.min()-3),xs.max()+3,ys.max()+3); im=Image.fromarray(np.dstack([c[:,:,::-1],al*255]).clip(0,255).astype(np.uint8)[b[1]:b[3],b[0]:b[2]],'RGBA'); t={'p':64,'k':150,'y':300}.get(ad[0],200); im.thumbnail((t,t),Image.LANCZOS); im.save(f'img/akv/{ad}.webp',quality=90,method=6); print(ad,im.size)
