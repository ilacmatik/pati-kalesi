# canavar videolarının ilk kareleri: arena + canavar + yer gölgesi
import kes; from kes import *
from PIL import ImageFilter, ImageEnhance
kes.C='/home/claude/work/kare/'
sayfa('Y07-canavar.jpg',2,2,['cv-mamut','cv-ahtapot','cv-golem','cv-lav'],1000,isik=('cv-lav',),kare=False)
a=Image.open(H+'Y08-arena.jpg').convert('RGB'); W=a.width; W2,H2=1920,1080
for ad,(x,y),b,t in (('mamut',(0,0),860,(.93,1.0,1.08)),('ahtapot',(1,0),900,(.86,.93,1.0)),('golem',(0,1),880,(.95,1.02,.88)),('lav',(1,1),850,(1.05,.93,.88))):
    g=W//2; k=a.crop((x*g+12,y*g+12,(x+1)*g-12,(y+1)*g-12)); s=W2/k.width; k=k.resize((W2,int(k.height*s)),Image.LANCZOS); ust=int((k.height-H2)*.82); k=k.crop((0,ust,W2,ust+H2)).filter(ImageFilter.UnsharpMask(2,60,2))
    m=Image.open(f'/home/claude/work/kare/cv-{ad}.webp').convert('RGBA'); q=b/m.height; m=m.resize((int(m.width*q),b),Image.LANCZOS); v=np.asarray(m).astype(np.float32); v[...,:3]=np.clip(v[...,:3]*np.array(t),0,255); m=Image.fromarray(v.astype(np.uint8)); X,Y=int(W2*.60-m.width/2),H2-b-60
    sh=Image.new('L',(W2,H2),0); from PIL import ImageDraw; ImageDraw.Draw(sh).ellipse((X+m.width*.04,H2-150,X+m.width*.98,H2-30),fill=150); sh=sh.filter(ImageFilter.GaussianBlur(26)); k.paste((12,14,24),(0,0),sh); k.paste(m,(X,Y),m); k.save(f'/home/claude/work/kare/kare-{ad}.jpg',quality=93)
i=Image.open(H+'Y01-yilbasi.jpg'); h=int(i.width*9/16); i.crop((0,0,i.width,min(h,i.height))).resize((1920,1080),Image.LANCZOS).save('/home/claude/work/kare/kare-yilbasi.jpg',quality=93)
Image.open(H+'Y18-zindan.jpg').resize((1080,1920),Image.LANCZOS).save('/home/claude/work/kare/kare-zindan.jpg',quality=93)
o=Image.new('RGB',(1280,720))
for n,ad in enumerate(('mamut','ahtapot','golem','lav')): o.paste(Image.open(f'/home/claude/work/kare/kare-{ad}.jpg').resize((640,360)),(n%2*640,n//2*360))
o.save('/tmp/kr4.jpg')
