# v187: atlas.webp ile aynı düzende kabartma (normal map). Derz, kiremit, tuğla formülle; ahşap, kabuk, yaprak resmin aydınlığından
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
N=256; Y,X=np.mgrid[0:N,0:N]/N; A=np.asarray(Image.open('atlas.png').convert('RGB')).astype(float)/255
AD=['tahta','koyu','tas','siva','kiremit','boyali','kumas','halat','metal','altin','pencere','sandik','cuval','duz','guverte','govde','yaprak','kabuk','kaya','kum','palm','nilufer','yosun','tuy','saman','cini','tugla','parke','toprak','orgu','celik','kristal']
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def lum(i): t=A[(i//4)*N:(i//4)*N+N,(i%4)*N:(i%4)*N+N].mean(-1); return t
def dusuk(h,s): return h-gf(h,s,mode='wrap')
def tas(l): r=5; j=np.floor(Y*r).astype(int); f=(X*3.2+(j%2)*.5+j*.13)%1; g=(Y*r)%1; e=np.minimum(np.minimum(f,1-f)*.31,np.minimum(g,1-g)*.2); return 5.5*sm(.004,.034,e)+6*gf(dusuk(l,5),.8,mode='wrap')*(e>.03)
def kiremit(l): r=6; j=np.floor(Y*r).astype(int); f=(X*7+(j%2)*.5)%1-.5; g=(Y*r)%1; alt=.62+.36*np.sqrt(np.clip(1-(f/.5)**2,0,1)); return gf(np.where(g<alt,2.5+4.2*g+2.6*np.cos(f*np.pi),1.6),1.5,mode='wrap')
def tugla(l): r=8; j=np.floor(Y*r).astype(int); f=(X*4+(j%2)*.5)%1; g=(Y*r)%1; e=np.minimum(np.minimum(f,1-f)*.25,np.minimum(g,1-g)*.125); return 4.0*sm(.006,.022,e)
def parke(l): r=5; j=np.floor(Y*r).astype(int); f=(X*5+(j%2)*.5)%1-.5; g=(Y*r)%1-.5; q=(np.abs(f)**4+np.abs(g)**4)**.25; return 6.0*(1-sm(.25,.47,q))
def cini(l): q=np.maximum(np.abs((X*6)%1-.5),np.abs((Y*6)%1-.5)); return 2.2*(1-sm(.42,.48,q))
def halat(l): return 4.0*np.sin(((X*10+Y*10)%1)*np.pi)
def orgu(l): f=np.sin(X*np.pi*16)*np.sign(np.sin(Y*np.pi*12)); return 2.2*f*np.abs(np.sin(Y*np.pi*12))+3*np.abs(np.sin(Y*np.pi*12))
R={k:(lambda l,b=b,s=s,y=y:b*gf(dusuk(l,s),y,mode='wrap')) for k,b,s,y in(('tahta',14,10,.8),('koyu',18,10,.8),('boyali',11,10,.8),('guverte',14,10,.8),('govde',11,10,.8),('sandik',14,14,1),('kabuk',22,12,1.2),('kaya',20,22,1.6),('yaprak',9,14,1.2),('saman',16,16,1.2),('yosun',9,10,1.6),('toprak',12,10,1.4),('kristal',8,30,1.2),('palm',5,10,1.2),('siva',7,12,2.2),('nilufer',6,14,1.4))}
R.update(tas=tas,kiremit=kiremit,tugla=tugla,parke=parke,cini=cini,halat=halat,orgu=orgu)
O=np.zeros((2048,1024,3),np.uint8)
for i,k in enumerate(AD):
    h=gf(R[k](lum(i)),.6,mode='wrap') if k in R else np.zeros((N,N)); gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2; gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2; n=np.stack([-gx,-gy,np.ones_like(h)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); O[(i//4)*N:(i//4)*N+N,(i%4)*N:(i%4)*N+N]=np.round(n*127.5+127.5)
Image.fromarray(O).save('/home/claude/pati-kalesi/img/3d/kabartma.webp',quality=88,method=6); Image.fromarray(O).resize((600,1200)).save('/tmp/a.jpg')
