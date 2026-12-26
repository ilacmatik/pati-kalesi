# v171: esnaf ve kalfa portreleri (Flow, 3x3 açık yeşil zemin) → img/kisi/*.webp, img/kalfa.webp, img/kisi/kalfa-sahne.webp, vid/kalfa.mp4
import os, subprocess
from PIL import Image
U='/mnt/user-data/uploads/'; os.makedirs('img/kisi',exist_ok=True)
a=Image.open(U+'97e7a380-image.jpg').convert('RGB'); s=a.width/2048; print(a.size)
# hücre içi kare: sol, üst, kenar (hücre 662 birim, ilk hücre 16'dan başlar). Kervancı kral tacıyla çıktığı için alınmadı
K={'firinci':(0,0,52,20,600),'zanaat':(1,0,90,82,570),'hoca':(2,0,68,62,585),'doktor':(0,1,70,80,570),'tasci':(1,1,90,80,570),'banker':(0,2,52,30,600),'cinici':(1,2,100,100,555),'iksirci':(2,2,62,30,592)}
for ad,(x,y,l,t,k) in K.items():
    ox,oy=16+x*677,16+y*677; m=a.crop([round(v*s) for v in (ox+l,oy+t,ox+l+k,oy+t+k)]).resize((256,256),Image.LANCZOS)
    m.save('img/kalfa.webp' if ad=='firinci' else f'img/kisi/{ad}.webp',quality=86,method=6)
V=U+'bf5538a6-35108.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',V,'-frames:v','1','/tmp/ks.png'],check=True); Image.open('/tmp/ks.png').convert('RGB').save('img/kisi/kalfa-sahne.webp',quality=86,method=6)
subprocess.run(['ffmpeg','-v','error','-y','-i',V,'-an','-c:v','libx264','-crf','27','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart','vid/kalfa.mp4'],check=True)
