# Flow'dan gelen düz gri zeminli canlıları keser: img/akv/<ad>.webp
import sys, numpy as np
from PIL import Image, ImageOps
from scipy import ndimage as nd
L=dict(vatoz='12fe0caa',kaplumbaga='bc436381',ahtapot='cca826c5',denizana='f2e641ee',manta='ee310ce1',aksolotl='e1988cd2')
for ad,k in L.items():
    im=ImageOps.exif_transpose(Image.open(f'/mnt/user-data/uploads/{k}-image.jpg')).convert('RGB'); a=np.asarray(im).astype(float); H,W=a.shape[:2]
    bg=np.median(np.concatenate([a[:40].reshape(-1,3),a[-40:].reshape(-1,3)]),0)
    s=nd.gaussian_filter(a,(1,1,0)); d=np.abs(s-bg).max(2); yakin=d<13
    lab,n=nd.label(yakin); kenar=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    alan=nd.sum(yakin,lab,range(1,n+1)); std=nd.mean(d,lab,range(1,n+1)); zemin=np.zeros_like(yakin)
    for i in range(1,n+1):
        if i in kenar or (alan[i-1]>(700 if ad in('ahtapot','denizana') else 3000) and std[i-1]<6): zemin|=lab==i
    dolu=~zemin; dolu=nd.binary_erosion(dolu,iterations=2); lb,m=nd.label(dolu); 
    al=nd.sum(dolu,lb,range(1,m+1)); dolu=np.isin(lb,[i+1 for i,v in enumerate(al) if v>(400 if ad=='denizana' else 5000)])
    if ad=='ahtapot':  # soluk çizilmiş arka kol lekeli duruyor, silinir
        b=np.s_[740:850,1540:1890]; c=a[b]; sol=(c[...,0]>195)&(c[...,1]>105)&(c[...,1]<200)&(c[...,2]>90)&(c[...,0]-c[...,1]>14)&(c[...,1]-c[...,2]<26); sol=nd.binary_dilation(nd.binary_opening(sol,iterations=4),iterations=7)&(c.sum(2)>330); dolu[b]&=~sol; dolu=nd.binary_opening(dolu,iterations=2)
    if ad=='aksolotl':  # yüzgeçteki griyi pembeye çek
        g=(a.max(2)-a.min(2)<34)&(a.min(2)>165)&(a.max(2)<232); g=nd.gaussian_filter(g.astype(float),4)[...,None]; a=a*(1-g)+np.clip(bg+(a-bg)*2.1+[14,-8,2],0,255)*g
    if ad=='denizana':  # incecik kollar küçükken kaybolmasın
        y=np.arange(H)[:,None]>500; ix=nd.distance_transform_edt(~dolu,return_distances=False,return_indices=True); gen=nd.binary_dilation(dolu,iterations=5)&y; a=np.where((gen&~dolu)[...,None],a[ix[0],ix[1]],a); dolu|=gen
    if ad!='denizana': ix=nd.distance_transform_edt(~dolu,return_distances=False,return_indices=True)
    renk=np.where(dolu[...,None],a,a[ix[0],ix[1]]); al=nd.gaussian_filter(dolu.astype(float),1.2)*255
    ys,xs=np.where(dolu); B=(xs.min()-6,ys.min()-6,xs.max()+7,ys.max()+7); g=480 if ad=='denizana' else 720; h=round(g*(B[3]-B[1])/(B[2]-B[0]))
    # renk ve saydamlık ayrı küçültülür, saydam yerlerin rengi saklanır: 3B dokuda kenarlar beyazlamaz
    r=Image.fromarray(renk.clip(0,255).astype('uint8')).crop(B).resize((g,h),3); m=Image.fromarray(al.clip(0,255).astype('uint8')).crop(B).resize((g,h),3); r.putalpha(m); r.save(f'img/akv/{ad}.webp',quality=90,method=6,exact=True); print(ad,r.size)
