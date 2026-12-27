# 4x4 karelik doku: ahşap, taş, sıva, kiremit, yelken, halat, metal...
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter as gf, zoom
N=256; rng=np.random.default_rng(5); Y,X=np.mgrid[0:N,0:N]/N
def gur(sx,sy): g=gf(rng.random((N,N)),(sy,sx),mode='wrap'); return (g-g.mean())/g.std()
O=lambda *c:np.array(c,float)
def boya(c,d): return np.clip(O(*c)[None,None]*(1+d)[...,None],0,255)
def damar(k=1): return .07*gur(22,1.1)*k+.05*gur(40,2.6)*k+.03*gur(3,.6)*k
def tahta(c,n,bos=.35,k=1):
    d=damar(k); i=np.floor(Y*n).astype(int); t=rng.normal(0,.055,n)[i]; f=(Y*n)%1; e=np.minimum(f,1-f); d=d+t-bos*np.exp(-(e/.035)**2)
    for q in range(n*2): cx,cy=rng.random(2); r=np.hypot((X-cx)*1.0,(Y-cy)*2.6); d-=.22*np.exp(-(r/.016)**2)+.07*np.cos(r*190)*np.exp(-(r/.05)**2)
    return boya(c,d)
def tas():
    d=.06*gur(6,6)+.05*gur(1.2,1.2); r=5; j=np.floor(Y*r).astype(int); xs=(X*3.2+(j%2)*.5+j*.13); i=np.floor(xs).astype(int); f=xs%1; g=(Y*r)%1; e=np.minimum(np.minimum(f,1-f)/1.0*.31,np.minimum(g,1-g)*.2); d+=((np.sin(i*12.9+j*78.2)*43758.5)%1-.5)*.24; d-=.5*np.exp(-(e/.014)**2); d+=.10*np.exp(-((g-.16)/.09)**2); return boya((176,168,154),d)
def kiremit():
    r=6; j=np.floor(Y*r).astype(int); xs=X*7+(j%2)*.5; i=np.floor(xs); f=xs%1-.5; g=(Y*r)%1; alt=.62+.36*np.sqrt(np.clip(1-(f/.5)**2,0,1)); d=.05*gur(2,2)+((np.sin(i*41.3+j*17.7)*4375.5)%1-.5)*.20+.22*g-.12; d=np.where(g>alt,-.42,d); d-=.30*np.exp(-((g-alt)/.05)**2); d-=.28*np.exp(-((.5-np.abs(f))/.05)**2)*(g<alt); return boya((226,226,232),d)
def kumas(): d=.035*gur(1,1)+.05*gur(16,16); d-=.10*np.exp(-(((X*3)%1-.02)/.02)**2)+.05*np.sin(Y*np.pi*2*42)*.35; return boya((240,232,214),d)
def halat(): u=(X*10+Y*10)%1; return boya((206,172,112),.35*np.sin(u*np.pi)-.25+.07*gur(1,1))
def metal(): return boya((112,116,128),.05*gur(8,8)+.05*gur(1,1))
def altin(): return boya((244,190,72),.06*gur(8,8)+.04*gur(1,1))
def pencere():
    g=1-np.hypot(X-.5,Y-.55)*.55; c=np.stack([255*np.clip(g+.15,0,1),226*np.clip(g+.05,0,1),140*np.clip(g,0,1)],-1); m=np.minimum(np.abs(X-.5),np.abs(Y-.5))<.035; m|=(np.minimum(np.minimum(X,1-X),np.minimum(Y,1-Y))<.07); c[m]=O(104,66,38)*(1+damar()[m])[:,None]; return np.clip(c,0,255)
def sandik():
    c=tahta((196,142,84),5); m=(np.minimum(np.minimum(X,1-X),np.minimum(Y,1-Y))<.12)|(np.abs(X-Y)<.075); e=boya((158,106,58),damar()); c[m]=e[m]; k=np.abs(np.minimum(np.minimum(X,1-X),np.minimum(Y,1-Y))-.12)<.012; c[k]*=.6
    for a in(.06,.94):
        for b in(.06,.94): c[np.hypot(X-a,Y-b)<.018]=(88,84,86)
    return c
def cuval(): return boya((222,196,146),.07*np.sin(X*np.pi*2*40)*np.sin(Y*np.pi*2*40)+.06*gur(10,10)+.03*gur(1,1))
def duz(): return boya((250,250,250),.02*gur(3,3))
def siva(): return boya((252,246,232),.03*gur(12,12)+.03*gur(1.5,1.5)-.12*np.clip(Y-.8,0,1))
K=[tahta((214,160,100),3),tahta((146,96,58),2),tas(),siva(),kiremit(),tahta((255,252,246),4,.28,.55),kumas(),halat(),metal(),altin(),pencere(),sandik(),cuval(),duz(),tahta((196,140,86),4),tahta((224,222,220),6,.32,.6)]
AD=['tahta','koyu','tas','siva','kiremit','boyali','kumas','halat','metal','altin','pencere','sandik','cuval','duz','guverte','govde']
A=np.zeros((1024,1024,3),np.uint8)
for i,k in enumerate(K): A[(i//4)*256:(i//4)*256+256,(i%4)*256:(i%4)*256+256]=np.clip(k,0,255)
Image.fromarray(A).save('atlas.png'); Image.fromarray(A).save('atlas.jpg',quality=90); print(AD)
