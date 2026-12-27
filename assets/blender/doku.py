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

def yaprakd():
    c=np.zeros((N,N)); z=np.full((N,N),-9.); r=np.random.default_rng(3)
    for q in range(420):
        cx,cy=r.random(2); a=r.normal(0,.7)+np.pi/2; L=.075+r.random()*.035; W=L*.52; h=q/420
        for ox in(-1,0,1):
            for oy in(-1,0,1):
                dx,dy=X-cx-ox,Y-cy-oy
                if abs(cx+ox-.5)>.65 or abs(cy+oy-.5)>.65: continue
                u=(dx*np.cos(a)+dy*np.sin(a))/L; w=(-dx*np.sin(a)+dy*np.cos(a))/W; e=1-np.abs(u)**1.7-np.abs(w)*1.05; m=e>0; k=.62+.30*h+.10*(w>0)+.12*u-.22*np.exp(-(w/.09)**2)*.6; k=np.where(e<.16,k*.72,k); c=np.where(m,k,c)
    return boya((236,246,214),np.clip(c,.3,1.1)-1)
def kabuk(): d=.13*gur(2,20)+.06*gur(1,3); d-=.30*(gur(3,26)>1.1); return boya((150,108,74),d)
def kayad(): d=.10*gur(18,14)+.06*gur(4,4)+.05*gur(1,1); q=np.abs(gur(16,16)); d-=.22*np.exp(-(q/.05)**2); return boya((188,182,172),d)
def kumd(): return boya((238,208,150),.05*gur(1,1)+.05*gur(14,14)+.04*np.sin((Y*7+.05*gur(14,14))*2*np.pi))
def palm(): d=.05*gur(1,1)-.25*np.exp(-((Y-.5)/.02)**2)+.14*np.sin((X*18+np.abs(Y-.5)*6)*2*np.pi)*.6; return boya((214,236,170),d)
def nil():
    R=np.hypot(X-.5,Y-.5); a=np.arctan2(Y-.5,X-.5); return boya((214,240,170),-.20*np.exp(-(np.abs((a*9/np.pi+.5)%1-.5)/.07)**2)*(R>.05)+.05*gur(6,6)-.22*(R>.44)+.10*(R<.3))
def yosun(): return boya((214,236,160),.16*gur(3,3)+.08*gur(1,1))
def tuy(): return boya((250,246,240),.030*gur(1.2,7)+.013*gur(8,8))
def saman(): d=.12*gur(1.2,24)+.05*gur(1,4); d-=.32*np.exp(-(((Y*4)%1)/.10)**2); return boya((236,200,128),d)
def cini(): d=.03*gur(8,8); e=np.minimum(np.abs((X*6)%1-.5),np.abs((Y*6)%1-.5)); d-=.25*(np.maximum(np.abs((X*6)%1-.5),np.abs((Y*6)%1-.5))>.46); return boya((246,246,250),d)
def tugla():
    r=8; j=np.floor(Y*r).astype(int); xs=X*4+(j%2)*.5; i=np.floor(xs).astype(int); f=xs%1; g=(Y*r)%1; e=np.minimum(np.minimum(f,1-f)*.25,np.minimum(g,1-g)*.125); d=.05*gur(2,2)+((np.sin(i*12.9+j*78.2)*43758.5)%1-.5)*.24; c=boya((206,112,78),d); m=e<.011; c[m]=boya((214,200,178),.05*gur(1,1))[m]; return c
def parke():
    r=5; j=np.floor(Y*r).astype(int); xs=X*5+(j%2)*.5; i=np.floor(xs).astype(int); f=xs%1-.5; g=(Y*r)%1-.5; q=(np.abs(f)**4+np.abs(g)**4)**.25; d=.05*gur(3,3)+((np.sin(i*3.9+j*18.2)*43758.5)%1-.5)*.22-.5*(1/(1+np.exp(-(q-.44)/.014))); return boya((214,202,180),d)
K=[tahta((214,160,100),3),tahta((146,96,58),2),tas(),siva(),kiremit(),tahta((255,252,246),4,.28,.55),kumas(),halat(),metal(),altin(),pencere(),sandik(),cuval(),duz(),tahta((196,140,86),4),tahta((224,222,220),6,.32,.6)]
def toprakd():
    d=.12*gur(5,5)+.09*gur(1.4,1.4)
    for q in range(60): cx,cy=rng.random(2); r=.008+rng.random()*.016; R=np.hypot(X-cx,Y-cy); d+=np.where(R<r,.16*(1-(X-cx+Y-cy)/r),0)-.12*np.exp(-((R-r*1.25)/.006)**2)*(R>=r)
    return boya((168,108,66),d)
def celikd(): return boya((216,222,234),.04*gur(26,1.2)+.05*gur(20,20))
def kristald():
    d=np.zeros((N,N)); r=np.random.default_rng(4); P=r.random((26,2)); T_=r.normal(0,.13,26); D=np.stack([np.hypot(X-p[0],Y-p[1]) for p in P]); i=np.argsort(D,0); d=T_[i[0]]; e=np.take_along_axis(D,i[1:2],0)[0]-np.take_along_axis(D,i[:1],0)[0]; return boya((236,240,255),d+.22*np.exp(-(e/.012)**2)+.12*(1-Y))
def orgu(): f=np.sin(X*np.pi*16)*np.sign(np.sin(Y*np.pi*12)); return boya((206,152,92),.20*f*np.abs(np.sin(Y*np.pi*12))-.30*np.exp(-(np.sin(Y*np.pi*12)/.25)**2)+.05*gur(6,1))
K+=[yaprakd(),kabuk(),kayad(),kumd(),palm(),nil(),yosun(),tuy(),saman(),cini(),tugla(),parke(),toprakd(),orgu(),celikd(),kristald()]
AD=['tahta','koyu','tas','siva','kiremit','boyali','kumas','halat','metal','altin','pencere','sandik','cuval','duz','guverte','govde','yaprak','kabuk','kaya','kum','palm','nilufer','yosun','tuy','saman','cini','tugla','parke','toprak','orgu','celik','kristal']
A=np.zeros((2048,1024,3),np.uint8)
for i,k in enumerate(K): A[(i//4)*256:(i//4)*256+256,(i%4)*256:(i%4)*256+256]=np.clip(k,0,255)
Image.fromarray(A).save('atlas.png'); Image.fromarray(A).save('atlas.jpg',quality=90); Image.fromarray(A).save('atlas.webp',quality=86); print(AD)
