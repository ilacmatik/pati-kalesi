# v195: Flow'dan gelen ejder portreleri, yumurtalar ve rünler (düz gri zemin) kesilir; gök, mağara ve manzara küçültülür
import numpy as np
from PIL import Image
from scipy import ndimage as nd
U='/mnt/user-data/uploads/'; Y='img/y/'
def kes(f,bol,adlar,gen):
    a=np.asarray(Image.open(U+f).convert('RGB')).astype(float); H,W=a.shape[:2]
    for i,ad in enumerate(adlar):
        x,y=i%bol[0],i//bol[0]; b=a[y*H//bol[1]:(y+1)*H//bol[1],x*W//bol[0]:(x+1)*W//bol[0]]; bg=np.median(b[:30].reshape(-1,3),0); d=np.abs(nd.gaussian_filter(b,(1,1,0))-bg).max(2); yak=d<11
        lb,n=nd.label(yak); kn=set(np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])))-{0}; zm=np.isin(lb,list(kn)); al=nd.sum(yak,lb,range(1,n+1)); sd=nd.mean(d,lb,range(1,n+1)); zm|=np.isin(lb,[k+1 for k in range(n) if al[k]>500 and sd[k]<5]) if 'run' not in ad else zm
        dl=nd.binary_erosion(~zm,iterations=2); l2,m=nd.label(dl); al=nd.sum(dl,l2,range(1,m+1)); dl=np.isin(l2,[k+1 for k,v in enumerate(al) if v>350]); ix=nd.distance_transform_edt(~dl,return_distances=False,return_indices=True); rk=b[ix[0],ix[1]]; rk=np.where(dl[...,None],b,rk); A=nd.gaussian_filter(dl.astype(float),1.1)*255
        ys,xs=np.where(dl); B=(max(0,xs.min()-5),max(0,ys.min()-5),xs.max()+6,ys.max()+6); w,h=B[2]-B[0],B[3]-B[1]; k=gen/max(w,h); s=(round(w*k),round(h*k)); r=Image.fromarray(rk.clip(0,255).astype('uint8')).crop(B).resize(s,3); r.putalpha(Image.fromarray(A.clip(0,255).astype('uint8')).crop(B).resize(s,3)); r.save(Y+ad+'.webp',quality=90,method=6)
kes('f53d15bc-image.jpg',(3,1),['ej-ates','ej-buz','ej-simsek'],300); kes('4aacd332-image.jpg',(3,1),['ej-yum-ates','ej-yum-buz','ej-yum-simsek'],200); kes('14d6bd6c-image.jpg',(2,2),['run-kilic','run-kalkan','run-pati','run-yildiz'],160); kes('6abaf195-image.jpg',(1,1),['ej-ucan'],640)
g=Image.open(U+'1b445755-image.jpg').convert('RGB'); a=np.asarray(g).astype(float)/255; Image.fromarray((np.clip(a**.72*1.08,0,1)*255).astype('uint8')).crop((0,950,1438,2500)).resize((720,776),3).save(Y+'gok-harita.jpg',quality=82)
Image.open(U+'4704bbe9-image.jpg').convert('RGB').resize((720,1290),3).save(Y+'ej-magara.jpg',quality=78)
