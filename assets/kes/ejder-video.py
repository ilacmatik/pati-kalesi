# yumurtadan çıkış videosu: kırmızı yavru ve kabuk, buz mavisine ve mora boyanır (mağara ve alevler aynı kalır)
import numpy as np,subprocess,sys
from matplotlib.colors import rgb_to_hsv,hsv_to_rgb
W,H=360,640; src='/mnt/user-data/uploads/40f6decc-36031.mp4'; d=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout,np.uint8).reshape(-1,H,W,3)
yy,xx=np.mgrid[0:H,0:W]; orta=np.clip(1.25-np.hypot((xx-180)/255,(yy-385)/190)**6,0,1)
for ad,h1,sk,vk in(('buz',.555,.62,1.18),('simsek',.765,.85,1.0)):
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-an','-c:v','libx264','-crf','25','-preset','slow','-pix_fmt','yuv420p','-movflags','+faststart',f'vid/ej-dogum-{ad}.mp4'],stdin=subprocess.PIPE)
    for f in d:
        a=f/255.; q=rgb_to_hsv(a); hh=(q[...,0]+.5)%1-.5; m=np.clip((.072-hh)/.022,0,1)*np.clip((hh+.10)/.03,0,1)*np.clip((q[...,1]-.42)/.16,0,1)*orta; r=q.copy(); r[...,0]=(h1+hh*.35)%1; r[...,1]=q[...,1]*sk; r[...,2]=np.clip(q[...,2]*vk*(1.1 if ad=='buz' else 1),0,1); c=hsv_to_rgb(r); p.stdin.write(((a*(1-m[...,None])+c*m[...,None])*255).astype(np.uint8).tobytes())
    p.stdin.close(); p.wait()
