# v169: Kraliyet Ocağı ikonları (Flow, gri zemin): python3 tools/ocak-kes.py → img/ocak/*.webp, img/ocak/sahne.webp, vid/ocak.*
import numpy as np, cv2, os, subprocess
from PIL import Image
U='/mnt/user-data/uploads/'; os.makedirs('img/ocak',exist_ok=True)
a=np.array(Image.open(U+'0862f633-image.jpg').convert('RGB')); H,W=a.shape[:2]
for i,ad in enumerate('ocak altin pence kurk usta kilit sur yigin hirsiz'.split()):
    y,x=divmod(i,3); q=a[y*H//3:(y+1)*H//3,x*W//3:(x+1)*W//3]; f=q.astype(np.float32); bg=np.median(np.concatenate([f[:12].reshape(-1,3),f[-12:].reshape(-1,3),f[:,:12].reshape(-1,3)]),0); d=np.abs(f-bg).max(-1)
    ac=(d<(60 if ad=='ocak' else 20)).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(ac,connectivity=4); z=l==l[2,2]
    n,l,st,_=cv2.connectedComponentsWithStats(((d<9)&~z).astype(np.uint8),connectivity=4)
    if ad in('kilit','usta','pence','sur'):
        for j in range(1,n):
            if st[j][4]>900 and ad!='sur': z|=cv2.dilate((l==j).astype(np.uint8),np.ones((5,5),np.uint8))>0
    on=(~z).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(on); on=np.isin(l,[j for j in range(1,n) if st[j][4]>(on.sum()*.5 if ad!='ocak' else 60)]).astype(np.uint8)
    if ad=='altin': on=cv2.circle(np.zeros(on.shape,np.uint8),(322,347),195,1,-1) # parlak hale yerine tam daire
    al=cv2.GaussianBlur(cv2.erode(on*255,np.ones((3,3),np.uint8)),(5,5),0); ys,xs=np.where(al>20); r=np.dstack([q,al])[ys.min():ys.max()+1,xs.min():xs.max()+1]; m=Image.fromarray(r); m.thumbnail((204,204),Image.LANCZOS); m.save(f'img/ocak/{ad}.webp',quality=88,method=6,alpha_quality=92); print(ad,m.size)
m=Image.open(U+'5d123493-image.jpg').convert('RGB'); m.resize((900,round(m.height*900/m.width)),Image.LANCZOS).save('img/ocak/sahne.webp',quality=80,method=6)
subprocess.run(['ffmpeg','-v','error','-y','-i',U+'1a6cc73a-35093.mp4','-an','-c:v','libx264','-crf','27','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart','vid/ocak.mp4'],check=True)
