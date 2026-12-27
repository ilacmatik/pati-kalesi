import numpy as np
from yont import *
from PIL import Image
N=2048; d=np.load('g1.npz'); V,F,U=d['V'],d['F'],d['U']; P=np.zeros((N,N,3),np.float32); M=np.zeros((N,N),bool)
# gövde dokunun sol üst 1600'lük kısmını kullanır; kalanı pelerin/taç/kılıç
K=.78
for t,u in zip(F,U*K):
    q=u*N-.5; lo=np.maximum(np.floor(q.min(0)).astype(int)-1,0); hi=np.minimum(np.ceil(q.max(0)).astype(int)+2,N); X,Y=np.meshgrid(np.arange(lo[0],hi[0]),np.arange(lo[1],hi[1])); a,b,c=q; D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(D)<1e-9: continue
    w1=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/D; w2=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/D; w0=1-w1-w2; e=-.12; k=(w0>e)&(w1>e)&(w2>e); y,x=Y[k],X[k]; q3=w0[k][:,None]*V[t[0]]+w1[k][:,None]*V[t[1]]+w2[k][:,None]*V[t[2]]; CAK=globals().get('CAK',0)+int((M[y,x]&(np.abs(P[y,x]-q3).sum(1)>.03)).sum()); P[y,x]=w0[k][:,None]*V[t[0]]+w1[k][:,None]*V[t[1]]+w2[k][:,None]*V[t[2]]; M[y,x]=True
print('üst üste piksel',CAK); p=P[M]; h=.004
def grad(p): return np.stack([alan(p+A(*(h if i==j else 0 for j in range(3))))-alan(p-A(*(h if i==j else 0 for j in range(3)))) for i in range(3)],-1)
n=grad(p); n/=np.maximum(L(n)[:,None],1e-6); p=p-n*np.clip(alan(p),-.02,.02)[:,None]
rng=np.random.default_rng(3); T=rng.random((64,64,64)).astype(np.float32)
def gur(p,f):
    q=p*f; i=np.floor(q).astype(int); t=q-i; t=t*t*(3-2*t); o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1): o=o+T[(i[:,0]+a)%64,(i[:,1]+b)%64,(i[:,2]+c)%64]*np.where(a,t[:,0],1-t[:,0])*np.where(b,t[:,1],1-t[:,1])*np.where(c,t[:,2],1-t[:,2])
    return o
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
s=p.copy(); s[:,0]=np.abs(s[:,0]); x,y,z=s.T
# bölgeler
kd=np.minimum(kap(s,KOL[0],KOL[1],.1,.09),kap(s,KOL[1],KOL[2],.09,.1)); kol=ss(.03,-.0,kd)*ss(.27,.31,x)
KD=np.array([L(p-A(*q)) for q in KE]); ki=KD.argmin(0); kuy=(KD.min(0)<.13)&(z<-.27); kt=(ki+0.)/16
bas=ss(.80,.86,y)*(~kuy)
# kürk yönü
B=A(0,1.0,.33); yon=np.where((bas>.5)[:,None],s-B+A(0,.0,-.02),A(0,-1,0)); yon=np.where((kol>.5)[:,None],A(.6,-.75,.2),yon); tg=np.gradient(KE,axis=0)[ki]; yon=np.where(kuy[:,None],tg,yon); yon=np.where(((x>.1)&(y<.12)&(z>.05))[:,None],A(0,-.3,1),yon)
yon=yon-(yon*n).sum(1)[:,None]*n; yon/=np.maximum(L(yon)[:,None],1e-5); ps=s
def tel(f,uz,k=11): return sum(gur(ps+yon*(uz*(i/(k-1)-.5))[...,None] if 0 else ps+yon*(uz*(i/(k-1)-.5)),f) for i in range(k))/k
t1=tel(260,.050); t2=tel(120,.075); t3=tel(45,.10); tz=lambda t:(t-t.mean())/t.std()
kurk=.55*tz(t1)+.55*tz(t2)+.35*tz(t3); dal=gur(s,9)-.5; dal2=gur(s,26)-.5; tuy=.012*tz(t2)+.008*tz(t1)  # tuy: renk sınırlarını kürk yönünde dağıtır
O=lambda *c:np.array(c,np.float32)/255
TUR=O(233,128,48); KOY=O(190,84,26); KRE=O(255,228,184); ACI=O(249,166,84)
# açık bölgeler
yy=y+tuy+dal*.03; krm=np.zeros(len(p))
agz=ss(.02,-.03,el(s+tuy[:,None]*0,(0,.915,.27),(.155,.085,.16))+tuy*1.2)*bas; cenealt=ss(.03,-.03,el(s,(0,.83,.17),(.17,.09,.2))+tuy)*ss(.05,.12,z)
gob=ss(.035,-.035,el(s,(0,.46,.33),(.215,.30,.26))+tuy*1.3+dal*.03)*(1-kol)
goz=ss(.03,-.02,el(s,(.115,1.155,.22),(.05,.055,.12),rz=.5)+tuy*.8)*.6*bas+ss(.02,-.02,el(s,(.19,.985,.2),(.10,.028,.14))+tuy)*.55*bas
ayak=ss(.115,.07,y+tuy)*(~kuy); elp=ss(.455,.40,y+tuy)*kol; kuc=ss(.80,.90,kt+tuy*2+dal*.1)*kuy
krm=np.max([agz,cenealt,gob,goz,ayak*.75,elp*.8,kuc],0)
# çizgiler
bant=lambda u,k:ss(.35,.8,np.sin(u)*.5+.5+dal2*.35+tuy*8*k)
al=np.zeros(len(p))
for x0,g,y0,eg in((0,.013,1.17,0),(.055,.015,1.15,.18),(.115,.015,1.18,.42)):
    c=x0+eg*np.maximum(y-1.17,0)+.006*np.sin(y*40+x0*30); al=np.maximum(al,ss(g+.012,g-.006,np.abs(x-c)+tuy*.7)*ss(y0,y0+.05,y)*ss(-.33,-.05,z))
yanak=bant((y-.10*np.abs(x-.2)*2+.35*(z))*2*np.pi/.105,1)*ss(.235,.30,x+tuy)*ss(.22,.10,z)*bas*ss(1.24,1.15,y)*ss(.80,.88,y)
arka=bant(y*2*np.pi/.12+1,1)*ss(.02,-.12,z)*bas*ss(1.33,1.25,y)*.8
kolc=bant((x*.6-y*.75)*2*np.pi/.115+.9,1)*kol*(1-elp); govc=bant((y+.25*x+.12*np.abs(z))*2*np.pi/.135,1)*(1-bas)*(1-kol)*(~kuy)*ss(.13,.24,x+np.maximum(-z,0)*2)*ss(.72,.62,y)
kuyc=bant(kt*2*np.pi*4.2+.4,.5)*kuy*(1-kuc)
ciz=np.max([al*bas,yanak,arka,kolc,govc,kuyc],0)*(1-np.clip(krm*1.15,0,1))
C=TUR+(ACI-TUR)*np.clip(.35+dal*1.6,0,1)[:,None]*.45; C=C+(KOY-C)*(ciz*.80)[:,None]; C=C+(KRE-C)*np.clip(krm,0,1)[:,None]
# kürk telleri: açık uç, koyu dip
C=C*(1+(.085-.03*np.clip(krm,0,1))*np.clip(kurk,-2.4,2.4))[:,None]*np.where(kurk[:,None]<0,O(255,246,236)*1.0,1)
# kulak içi, burun, ağız
ic=ss(.026,.012,kulak(s,True))*ss(1.165,1.20,y)*ss(-.05,-.03,z); pem=O(236,140,132)*(1+.03*kurk)[:,None]+(O(196,92,88)-O(236,140,132))*ss(1.33,1.2,y)[:,None]*.6; C=C+(pem-C)*np.clip(ic,0,1)[:,None]
yb=(y-.985); bur=ss(.004,-.004,np.maximum(np.abs(x)-.036*np.clip((yb+.030)/.040,.12,1),np.maximum(yb-.014-.10*x*0,-(yb+.032))))*(z>.25); C=C+(O(226,112,118)*(1+.10*ss(-.02,.012,yb))[:,None]-C)*bur[:,None]
def egriler(Q,k):
    m=np.full(len(p),9.)
    for a,b in zip(Q[:-1],Q[1:]): a,b=np.array(a),np.array(b); q=np.stack([x,y],-1); t=np.clip(((q-a)@(b-a))/((b-a)@(b-a)),0,1); m=np.minimum(m,np.hypot(*(q-a-t[:,None]*(b-a)).T))
    return ss(k,k*.35,m)*(z>.2)
u=np.linspace(0,1,9); ag=np.maximum(egriler([(0,.956),(0,.918)],.0055),egriler([(.108*q,.918-.024*np.sin(q*np.pi*.80)+.012*q**3) for q in u],.0058)); C=C+(O(96,40,26)-C)*(ag*.9)[:,None]
for bx,by in((.052,.958),(.075,.948),(.060,.936),(.092,.962)): C=C+(O(150,84,50)-C)*(ss(.0042,.002,np.hypot(x-bx,y-by))*(z>.2)*.7)[:,None]
# göz kenarı koyu, kendi gölgesi
ge=L(s-A(*GOZ)); C=C*(1-.55*ss(GR+.0105,GR+.001,ge)*(z>.1))[:,None]
ao=np.zeros(len(p)); 
for r,w in((.02,.3),(.05,.35),(.11,.35)): ao+=w*np.clip(alan(s+n*r)/r,0,1)
C=1-(1-np.clip(C,0,1))**1.14; C=C*(.60+.40*ao)[:,None]**np.array([.8,1.,1.15]); C=C*(1+.05*n[:,1])[:,None]
R=np.zeros((N,N,3),np.float32); R[M]=np.clip(C,0,1)
# boşlukları komşudan doldur
from scipy.ndimage import distance_transform_edt
i=distance_transform_edt(~M,return_distances=False,return_indices=True); R=R[i[0],i[1]]

def kutu(u0,u1,v0,v1): X,Y=np.meshgrid(np.arange(int(u0*N),int(u1*N)),np.arange(int(v0*N),int(v1*N))); return X,Y,(X/N-u0)/(u1-u0),(Y/N-v0)/(v1-v0)
g2=lambda X,Y,f:gur(np.stack([X.ravel()*f,Y.ravel()*f,np.zeros(X.size)],-1).astype(np.float32),1).reshape(X.shape)
# pelerin: dikey eksen = omuzdan omuza (0..1), yatay = yakadan eteğe
X,Y,b,a=kutu(.79,1,0,.785); a=a*2-1; dok=g2(X,Y,.9)*.5+g2(X,Y,.35)*.5-.5; kat=np.cos(a*1.75*9)*np.clip(b*1.4,0,1)
Pc=O(30,74,168)*(1+.16*kat+.20*dok)[...,None]*(1-.18*b)[...,None]; kenar=np.minimum((1-np.abs(a))*1.55,(1-b)*.62); ALT=O(238,186,84)
def serit(m): 
    global Pc; Pc=Pc+(ALT*(1+.35*dok)[...,None]-Pc)*np.clip(m,0,1)[...,None]
serit(ss(.006,.003,np.abs(kenar-.026))); serit(ss(.004,.002,np.abs(kenar-.040)))
bo=np.where((1-np.abs(a))*1.55<(1-b)*.62,b*.62,np.abs(a)*1.55); f=bo*2*np.pi/.085; serit(ss(.0052,.0025,np.abs(kenar-.075-.016*np.sin(f)))); 
for sg in(-1,1):
    ce=(np.floor(bo/.085+.25+(.5 if sg>0 else 0))-.25+(0 if sg<0 else 0))*.085+.0425*(1 if sg>0 else 1); dx=bo-ce; dy=kenar-.075-sg*.006; r=np.hypot(dx,dy); serit(ss(.004,.0018,np.abs(r-.0125))*(np.arctan2(dy*sg,dx)>-1.6)); serit(ss(.006,.003,np.hypot(bo-ce-.022,kenar-.075-sg*.030)))
R[Y,X]=np.clip(Pc,0,1)
# göz
X,Y,a,b=kutu(0,.2,.79,.99); a=(a-.5)*2; b=(b-.5)*2; r=np.hypot(a,b); an=np.arctan2(b,a); G=np.ones(X.shape+(3,),np.float32)*O(250,250,246)*(1-.28*ss(.1,.95,b))[...,None]
iris=(O(70,158,44)*(1-r/.78*.0)[...,None]+(O(150,222,92)-O(70,158,44))*ss(.2,-.75,b)[...,None])*(1+.35*(g2(an*40+300,r*6,1.)-.5))[...,None]; iris*=(1-.62*ss(.66,.76,r))[...,None]
G=G+(iris-G)*ss(.77,.74,r)[...,None]; G=G+(O(14,12,14)-G)*ss(.57,.54,r)[...,None]
for hx,hy,hr,op in((.24,.32,.15,1),(-.20,-.26,.07,.65)): G=G+(1-G)*(op*ss(hr+.02,hr-.02,np.hypot(a-hx,b-hy)))[...,None]
R[Y,X]=np.clip(G,0,1)
# ahşap
X,Y,a,b=kutu(.21,.48,.79,.99); q=g2(X*.12,Y*1.0+18*g2(X,Y,.012),.22)*.6+g2(X*.05,Y,.5)*.4; R[Y,X]=np.clip(O(205,140,88)*(.70+.62*q)[...,None],0,1)
# altın ve beyaz renk kutuları
X,Y,a,b=kutu(.49,.70,.79,.99); q=g2(X,Y,.06)*.5+g2(X,Y,.3)*.5; R[Y,X]=np.clip(O(236,178,66)*(.86+.28*q)[...,None],0,1)
X,Y,a,b=kutu(.71,.785,.79,.99); R[Y,X]=O(255,252,244)
np.save('tuval.npy',R); Image.fromarray((R[::-1]*255).astype(np.uint8)).save('govde.png'); print('boyandı',len(p))
