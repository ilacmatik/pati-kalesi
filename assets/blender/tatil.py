# v190: Tatil Adası: köprüyle bağlı yuvarlak ada, hilal otel ve lunapark. Eksen: x ekranda sağ, +z oyuncuya bakar (oyunda ada 45 derece döner)
from yapi import *
from parca import palmiye
import json
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
L=[]; q=np.random.default_rng(23)
def yeni(ad): g=Ag(ad); L.append(g); return g
BYZ,KRMZ,LCV,ALTN,TRKZ,PMB,MOR,YSL,SAR,TUR=hx(0xffffff),hx(0xe0343c),hx(0x24468c),hx(0xffd070),hx(0x2fb8c8),hx(0xff86b4),hx(0x8a5ad0),hx(0x58b868),hx(0xffd23e),hx(0xff8a2a)
RNK=[KRMZ,SAR,TRKZ,PMB,YSL,TUR,MOR,hx(0x4a90f0)]
ISIK=[hx(0xfff0b0),hx(0xffb0c8),hx(0xb0e8ff),hx(0xffd080)]
def pati(g,x,y,z,o=1,k=ALTN,d=.05): [top(g,(x+dx*o,y+dy*o,z),1,'altin',k,7,5,s=(rx*o,ry*o,d)) for dx,dy,rx,ry in((0,-.06,.13,.10),(-.15,.08,.047,.062),(-.053,.155,.047,.068),(.053,.155,.047,.068),(.15,.08,.047,.062))]
def bas(g,p,k,o=1,sap=None): # oturan minik kedi (baş ve gövde)
    x,y,z=p; top(g,(x,y+.02*o,z),1,'duz',RNK[int(q.integers(8))],7,5,s=(.13*o,.15*o,.11*o)); top(g,(x,y+.24*o,z),1,'duz',k,9,6,s=(.155*o,.135*o,.14*o)); [g.silindir((x+s*.085*o,y+.32*o,z),(x+s*.12*o,y+.46*o,z),.055*o,.008*o,n=4,doku='duz',renk=k,kapak=False) for s in(-1,1)]
    top(g,(x,y+.21*o,z+.12*o),1,'duz',BYZ,6,4,s=(.07*o,.05*o,.04*o)); [top(g,(x+s*.06*o,y+.265*o,z+.125*o),.018*o,'duz',hx(0x18141a),5,3) for s in(-1,1)]
    if sap is not None: g.torna((x,y+.34*o,z),[(.20*o,0),(.10*o,.03*o),(.09*o,.10*o),(.001,.11*o)],9,doku='halat',renk=sap)
KED=[hx(0xf2963c),hx(0xf2ece4),hx(0x8a8c96),hx(0x3a363e),hx(0xf6d8ae),hx(0xc87a3a)]
# ================= ada
g=yeni('ta_ada'); RA=13.6; YG=.36
def ky(a): return RA+.35*math.sin(3*a+.6)+.22*math.sin(5*a+2)
def hz(r,R): d=R-r; return -1.1+(YG+1.1)*float(sm(-2.2,1.9,d))+.0
CIM,CIM2,KUMR=hx(0x9ccf58),hx(0x7fb845),hx(0xf6dca6)
i0=0
def zem(u,v): a=-u*2*pi; R=ky(a); r=(R+2.3)*v; return (math.sin(a)*r,hz(r,R),math.cos(a)*r)
n0=sum(map(len,g.V)); g.yuzey(zem,72,26,'kum',BEYAZ,0,uv=lambda u,v:(abs((u*24)%2-1),abs((v*7)%2-1))); V=np.concatenate(g.V); a=np.arctan2(V[:,0],V[:,2]); r=np.hypot(V[:,0],V[:,2]); d=np.array([ky(x) for x in a])-r+.35*np.sin(a*9)+.2*np.sin(a*17+1); t=np.clip((d-1.9)/.7,0,1)[:,None]; m=(.5+.5*np.sin(V[:,0]*.9+1)*np.sin(V[:,2]*.8))[:,None]; C=(CIM*m+CIM2*(1-m))*t+KUMR*(1-t); C=C*np.clip(.55+(V[:,1]+.9)/1.0,.45,1)[:,None]; g.C=[C]
def seritY(P,w,y=.018,k=hx(0xf2dcc0)): # döşeli yol
    P=[A(x,0,z) for x,z in P]; S=[]; 
    for i in range(len(P)-1):
        p0,p1,p2,p3=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        for t_ in np.linspace(0,1,7)[:-1]: S.append(.5*(2*p1+(p2-p0)*t_+(2*p0-5*p1+4*p2-p3)*t_**2+(3*p1-p0-3*p2+p3)*t_**3))
    S.append(P[-1]); S=np.array(S); T=np.gradient(S,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N_=np.stack([T[:,2],T[:,1]*0,-T[:,0]],1); l=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(S,axis=0),axis=1))])
    for ww,yy,kk in((w+.16,y-.008,hx(0xc8a07c)),(w,y,k)):
        f=lambda u,v:(lambda c:(c[0],YG+yy,c[2]))(S[min(len(S)-1,round(u*(len(S)-1)))]+N_[min(len(S)-1,round(u*(len(S)-1)))]*(v-.5)*ww); g.yuzey(f,len(S)-1,1,'parke',kk,2,uv=lambda u,v:(abs((l[min(len(S)-1,round(u*(len(S)-1)))]*.5)%2-1),v*.8))
YOLLAR=[([(1,-12.6),(.7,-9),(.2,-5.5),(0,-2.4)],1.7),([(0,-2.4),(3,-2.9),(6.5,-3.3)],1.3),([(0,-2.4),(-3.6,-1.9),(-7.4,-2.4)],1.3),([(0,-2.4),(-.3,.6),(-1.0,3.2),(-1.9,6.4)],1.4),([(.42,1.45),(2.4,1.75),(4.8,2.5)],1.1),([(-1.75,3.3),(-3.2,3.5),(-5.0,3.9)],1.1)]
for P,w in YOLLAR: seritY(P,w)
g.torna((0,YG+.012,-2.4),[(2.05,0),(1.9,.016),(.001,.016)],28,doku='parke',renk=hx(0xf6e2c8))
# meydan süs havuzu
g.torna((0,YG,-2.4),[(.95,0),(.95,.28),(.82,.28),(.80,.16)],20,doku='siva',renk=hx(0xfff4e4)); g.torna((0,YG+.2,-2.4),[(.82,0),(.001,0)],18,doku='duz',renk=hx(0x5ad0f0),mat=1); g.torna((0,YG,-2.4),[(.16,.1),(.10,.55),(.36,.72),(.34,.78),(.001,.74)],14,doku='siva',renk=BYZ); top(g,(0,YG+.95,-2.4),.15,'altin',n=9,m=6); [g.silindir((s*.07,YG+1.03,-2.4),(s*.11,YG+1.22,-2.4),.05,.005,n=4,doku='altin') for s in(-1,1)]
# köprü: kıyıdan adaya
B0,B1=A(-.35,0,-24.4),A(.9,0,-12.2); bd=(B1-B0); BL=np.linalg.norm(bd); bd/=BL; bn=A(bd[2],0,-bd[0]); by=lambda t:.10+(YG-.06)*t+.95*math.sin(pi*t); ba=math.atan2(bd[0],bd[2])
for i in range(34): t=(i+.5)/34; p=B0+bd*BL*t; e=math.atan2(by(t+.02)-by(t-.02),.04*BL); g.kutu((p[0],by(t),p[2]),(1.9,.07,BL/34*.94),r=(-e,ba,0),doku='tahta',renk=tj(hx(0xffe8c8),.09),pah=.012)
for s in(-1,1):
    Q=[B0+bd*BL*t+bn*s*.92+A(0,by(t),0) for t in np.linspace(0,1,12)]
    for i,p in enumerate(Q): g.silindir(p-A(0,.9,0),p+A(0,.55,0),.06,n=6); top(g,p+A(0,.58,0),.075,'duz',KRMZ,6,4)
    for a_,b_ in zip(Q[:-1],Q[1:]): g.ip(a_+A(0,.48,0),b_+A(0,.48,0),.06,.022,4)
# giriş takı: kedi kulaklı
with yerde(g,(.95,YG-.1,-11.3),0):
    for s in(-1,1): g.torna((s*1.25,0,0),[(.24,0),(.24,.25),(.15,.32),(.14,2.2),(.21,2.28),(.21,2.38)],10,doku='siva',renk=BYZ); [g.halka((s*1.25,y,0),.15,.035,12,4,doku='boyali',renk=TRKZ) for y in(.7,1.2,1.7)]; bayrakD(g,s*1.25,0,2.35,.8,[PMB,TRKZ][s>0],.44,.28,.4)
    g.kutu((0,2.52,0),(2.9,.40,.18),doku='boyali',renk=TRKZ,pah=.03); [g.kutu((0,2.52+d,0),(2.96,.05,.22),doku='altin',pah=.01) for d in(-.21,.21)]; [top(g,(x,2.52,zz),.05,'duz',ISIK[0],6,4,mat=1) for x in np.linspace(-1.2,1.2,9) if abs(x)>.35 for zz in(-.10,.10)]
    top(g,(0,2.78,0),1,'duz',hx(0xf2963c),16,9,s=(.46,.38,.20)); [g.silindir((s*.27,3.0,0),(s*.40,3.38,0),.15,.015,n=5,doku='duz',renk=hx(0xf2963c)) for s in(-1,1)]
    for zz in(-1,1): [top(g,(s*.17,2.84,zz*.18),1,'duz',hx(0x1c1820),7,5,s=(.055,.075,.03)) for s in(-1,1)]; top(g,(0,2.68,zz*.19),1,'duz',BYZ,8,5,s=(.17,.10,.05)); top(g,(0,2.73,zz*.235),.035,'duz',PMB,6,4)
# yeşillik: palmiyeler, çiçekler, çalılar, kıyı taşları, şemsiyeler
for x,z,h in((-3.2,-9.6,2.3),(4.9,-9.2,2.2),(-11.3,-1.2,2.3),(11.3,-.4,2.4),(11.4,3.6,2.0),(-10.0,5.6,2.3),(1.4,11.0,2.1),(-7.6,9.0,2.0),(-3.2,-5.6,1.7)): palmiye(g,x,z,YG-.05,h,q)
for x,z in((-1.6,-8.6),(2.3,-8.0),(-2.6,-3.9),(2.4,-4.6),(2.5,-1.0),(-2.7,-.4),(-9.8,1.8),(10.6,1.6),(-3.6,9.4),(1.2,4.4),(-3.0,1.9)):
    top(g,(x,YG+.12,z),1,'yaprak',hx(0x8fd060),9,6,s=(.42,.30,.36)); [top(g,(x+math.cos(b)*.3,YG+.32+.05*math.sin(3*b),z+math.sin(b)*.26),.07,'duz',RNK[int(q.integers(8))],5,4) for b in np.linspace(0,5.4,6)]
for i in range(22): b=i/22*2*pi+q.uniform(-.1,.1); r=ky(b)+q.uniform(-.2,.5); x,z=math.sin(b)*r,math.cos(b)*r; (abs(b-pi)>.35 and i%4!=1) and kaya(g,(x,-.02,z),q.uniform(.28,.6),(1,.7,1),hx(0xf0e4d0),.2,6,4,q)
for x,z,k in((8.6,9.0,KRMZ),(-9.8,8.2,TRKZ),(4.8,11.4,SAR)): g.silindir((x,YG-.2,z),(x+.12,YG+1.25,z),.03,n=5,doku='tahta'); [g.yuzey(lambda u,v,j=j:(x+.12+math.sin((j+u)*pi/4)*.85*v,YG+1.30-.30*v**1.6,z+math.cos((j+u)*pi/4)*.85*v),2,3,'kumas',k if j%2 else BYZ) for j in range(8)]; [g.kutu((x+d,YG-.05,z+.55),(.42,.06,1.05),r=(0,.2,0),doku='kumas',renk=k,pah=.01) for d in(-.45,.45)]
# fenerler
for x,z in((2.1,-10.2),(-.4,-7.2),(1.9,-3.9),(-1.9,-.9),(3.9,-1.9),(-5.4,-1.2),(.8,3.0),(-2.8,5.0),(3.2,.9)): g.silindir((x,YG,z),(x,YG+1.35,z),.035,n=6,doku='metal'); g.torna((x,YG+1.35,z),[(.07,0),(.11,.13),(.07,.23)],8,doku='duz',renk=ISIK[0],mat=1); g.torna((x,YG+1.57,z),[(.14,0),(.05,.10),(.001,.18)],8,doku='metal')
# ================= boş arsa: ne kurulacağını gösteren direkli arsa
g=yeni('ta_arsa'); g.torna((0,.01,0),[(3.0,0),(2.9,.02),(.001,.02)],24,doku='toprak',renk=hx(0xf0d0a0))
for i in range(12): b=i/12*2*pi+.13; p=(math.sin(b)*2.95,0,math.cos(b)*2.95); p2=(math.sin(b+pi/6)*2.95,0,math.cos(b+pi/6)*2.95); g.silindir((p[0],0,p[2]),(p[0],.5,p[2]),.05,n=6); i!=11 and g.ip((p[0],.42,p[2]),(p2[0],.42,p2[2]),.05,.018,5)
[g.kutu((-1.2,.08+.12*i,-.8),(1.6,.10,.22),r=(0,.2+.1*i,0),doku='tahta',pah=.01) for i in range(4)]; [g.kutu((1.3+(i%3)*.32,.12+.2*(i//3),-.7),(.28,.18,.4),doku='tugla',pah=.02) for i in range(6)]; tabela(g,(0,0,1.2),0,1.3,.62)
# ================= hilal otel: iki ucu kedi başlı hilal, balkon katları, altın kenar, uçlar arasında fener ipi
gp=yeni('ta_otelP'); g=yeni('ta_otel'); INCI,CAMK,CAMA=hx(0xfffaf0),hx(0x1f62b0),hx(0x7fd0ff); ALTP=hx(0xffdc80); Ro,Co,Ri,Ci=4.2,4.45,3.42,5.42; CAM=hx(0x3f8fd0); d0=lambda y:2.0-.13*y
def xo(y): return math.sqrt(max(0,Ro**2-(y-Co)**2))
def xi(y): return math.sqrt(max(0,Ri**2-(y-Ci)**2))
yt=(Ro**2-Co**2-(Ri**2-Ci**2))/(2*(Ci-Co))*1; yt=((Ri**2-Ro**2)+Co**2-Ci**2)/(2*(Co-Ci)); print('uç yüksekliği',yt,xo(yt))
gp.kutu((0,.12,.1),(8.2,.24,3.4),doku='duz',renk=INCI,pah=.05); gp.kutu((0,.245,.1),(7.9,.02,3.1),doku='duz',renk=hx(0xf0dcc0),pah=0); [gp.kutu((0,.21,.1+z_),(8.26,.05,.05),doku='altin',renk=ALTP,pah=0) for z_ in(-1.7,1.7)]
KH_=.40; y=.24; k=0
while y+KH_<yt-.12:
    ym=y+KH_/2; a_,b_=xi(y+KH_*.5),xo(ym); w=b_-a_ if a_>0 else b_; D=d0(y)
    if b_-a_>.16:
        for s in(-1,1) if a_>0 else (0,):
            cx=s*(a_+b_)/2; W=(b_-a_) if s else 2*b_
            gp.kutu((cx,ym,0),(W*.97,KH_*.86,D*.93),doku='duz',renk=CAMK*(1.25 if k%2 else 1.0),pah=0); gp.kutu((cx,y+KH_-.03,.03),(W,.085,D+.12),doku='duz',renk=INCI,pah=.015); gp.kutu((cx,y+KH_-.03,D/2+.10),(W,.03,.02),doku='altin',renk=ALTP,pah=0)
            nw=max(1,int(W/.50))
            for i in range(nw):
                x=cx-W*.47+(i+.5)*W*.94/nw
                if q.random()<.34: [g.kutu((x,ym,z_),(W*.94/nw*.80,KH_*.50,.02),doku='duz',renk=ISIK[0],pah=0,mat=1) for z_ in(D*.465+.012,-D*.465-.012)]
                i and gp.kutu((x-W*.47/nw,ym,0),(.03,KH_*.84,D*.96),doku='altin',renk=ALTP,pah=0)
    y+=KH_; k+=1
def kenar(fx,y0,y1,s,ek,ofs,cam,n=30): # hilalin kenarını saran pürüzsüz bant: dışta inci, içte cam teras; iki yanında altın
    def f(u,v): yy=y0+(y1-y0)*(u**2 if cam else u); D=d0(yy)+ek; return (s*max(0,fx(yy)+ofs),yy+(.13*(1-u)**2 if cam else 0),D*(v-.5))
    nl=9 if cam else 1
    for m_ in range(nl):
        a0,a1=m_/nl,(m_+1)/nl; gp.yuzey(lambda u,v:f(a0+(a1-a0)*u,v),max(4,n//nl),3,'duz',(CAMA if m_%2 else CAMA*.82) if cam else INCI,2)
        if cam and m_: a_,b_=A(*f(a0,.02)),A(*f(a0,.98)); gp.silindir(a_,b_,.035,n=5,doku='altin',renk=ALTP,kapak=False)
    for v in(0,1): P=[A(*f(u,v)) for u in np.linspace(0,1,n)]; [gp.silindir(p,r,.085 if not cam else .065,n=7,doku='altin',renk=ALTP,kapak=False) for p,r in zip(P[:-1],P[1:])]
for s in(-1,1): kenar(xo,.30,yt,s,.22,.03,0); kenar(xi,2.001,yt,s,.24,-.05,1)
# uçlarda kedi başlı seyir odaları (birbirine bakar)
xt=xo(yt)
for s in(-1,1):
    with yerde(g,(s*xt,yt+.30,0),-s*.75):
        gp.torna(A(s*xt,yt-.12,0),[(.34,0),(.66,.16),(.66,.26),(.001,.27)],18,doku='altin',renk=ALTP); top(g,(0,.10,0),1,'duz',BYZ if s<0 else hx(0xf6a04a),18,11,s=(.60,.50,.52)); [g.silindir((e*.36,.38,0),(e*.52,.86,0),.20,.015,n=5,doku='duz',renk=BYZ if s<0 else hx(0xf6a04a)) for e in(-1,1)]; [g.silindir((e*.37,.44,.06),(e*.50,.76,.04),.12,.01,n=4,doku='duz',renk=PMB) for e in(-1,1)]
        [top(g,(e*.22,.17,.44),1,'duz',hx(0x2a6fc0),9,6,s=(.115,.13,.06)) for e in(-1,1)]; [top(g,(e*.24,.21,.50),.035,'duz',BYZ,5,3,mat=1) for e in(-1,1)]; top(g,(0,-.06,.47),1,'duz',BYZ,9,6,s=(.20,.13,.09)); top(g,(0,.01,.56),.05,'duz',PMB,6,4); g.halka((0,-.24,0),.50,.05,16,4,doku='altin')
P=g.ip((-xt+.5,yt+.1,0),(xt-.5,yt+.1,0),.42,.014,14,'duz',hx(0x4a4038)); [top(g,p-A(0,.08,0),.075,'duz',ISIK[i%4],7,5,mat=1) for i,p in enumerate(P[1:-1])]
c=P[7]-A(0,.62,0); g.silindir(P[7],c+A(0,.3,0),.014,n=4,doku='altin'); top(g,c,.30,'altin',ALTN,14,9); pati(g,c[0],c[1],c[2]+.26,.9,BYZ,.07); g.torna(c-A(0,.62,0),[(.02,0),(.05,.10),(.02,.34)],6,doku='kumas',renk=KRMZ)
def yildizG(g,c,r): # kabarık altın yıldız
    PP=[(math.sin(i*pi/5)*(r if i%2==0 else r*.44),math.cos(i*pi/5)*(r if i%2==0 else r*.44)) for i in range(10)]; c=A(*c); g.ek([c+A(0,0,r*.35)]+[c+A(x,y,0) for x,y in PP],[(0,.2,1)]*11,[(.5,.5)]*11,[(0,1+(i+1)%10,1+i) for i in range(10)],'altin',hx(0xffe27a),2)
# giriş: saçak, kapı, halı, saksılar, basamak
with yerde(g,(0,.24,1.05)):
    kemerK(g,(0,0,.0),1.1,1.0,0,hx(0x8fd0ff),'altin'); g.yuzey(lambda u,v:((u-.5)*2.5,1.32+.24*math.sin(u*pi)-.12*v,-.05+1.15*v),12,3,'kumas',TRKZ); g.yuzey(lambda u,v:((u-.5)*2.5,1.20+.24*math.sin(u*pi)-v*(.11+.05*abs(math.sin(u*6*pi))),1.10),24,1,'kumas',BYZ); [(gp.silindir((s*1.12,0,2.05),(s*1.12,1.48,2.05),.07,n=10,doku='altin',renk=ALTP),top(gp,(s*1.12,1.55,2.05),.12,'altin',ALTP,9,6),gp.torna((s*1.12,0,2.05),[(.17,0),(.17,.08),(.09,.14)],10,doku='altin',renk=ALTP)) for s in(-1,1)]; pati(g,0,1.40,1.13,1.3); [yildizG(gp,(x_,2.13+.10*math.cos(x_*1.2),2.10),.17) for x_ in np.linspace(-.92,.92,5)]; [(gp.silindir((s*.68,.0,1.35+z_),(s*.68,.42,1.35+z_),.025,n=6,doku='altin',renk=ALTP),top(gp,(s*.68,.45,1.35+z_),.05,'altin',ALTP,6,4)) for s in(-1,1) for z_ in(.2,.8,1.4)]
    g.kutu((0,-.02,1.0),(1.1,.03,2.4),r=(.10,0,0),doku='kumas',renk=KRMZ,pah=.005)
    for s in(-1,1): g.torna((s*1.65,-.02,.75),[(.16,0),(.22,.26),(.18,.26)],10,doku='siva',renk=BYZ); top(g,(s*1.65,.50,.75),1,'yaprak',hx(0x7fc850),9,6,s=(.24,.32,.24)); [top(g,(s*2.6,.45,.62),1,'yaprak',hx(0x8fd060),9,6,s=(.5,.26,.26))]
[bayrakD(g,x,1.5,.2,2.0,k_,.5,.32,.3) for x,k_ in((-3.6,KRMZ),(3.6,TRKZ))]
# havuz (otelin önünde, sağda)
with yerde(g,(2.7,-.0,4.05)):
    f=lambda b,o=1:(math.cos(b)*(1.75+.25*math.cos(2*b))*o,math.sin(b)*(1.0+.12*math.sin(3*b))*o); N=30
    for o0,o1,y0,y1,dk,kk,mt in((1.18,1.0,.05,.11,'siva',hx(0xfff2dc),2),(1.0,.001,.075,.075,'duz',hx(0x44cdf2),1)): g.yuzey(lambda u,v:(lambda p:(p[0],y0+(y1-y0)*v,p[1]))(f(-u*2*pi,o0+(o1-o0)*v)),N,2,dk,kk,mt)
    [g.halka((x,.10,z),.17,.06,12,5,doku='duz',renk=k_) for x,z,k_ in((-.7,.2,KRMZ),(.8,-.25,SAR))]; bas(g,(-.7,.10,.2),KED[0],.9); bas(g,(.35,.02,.45),KED[2],.9)
    for x,z,a_ in((-1.3,-1.45,0),(-.6,-1.5,0),(.8,-1.5,0),(1.5,-1.35,0)): g.kutu((x,.16,z),(.36,.05,.72),doku='kumas',renk=TRKZ,pah=.01); g.kutu((x,.30,z-.42),(.36,.05,.36),r=(.8,0,0),doku='kumas',renk=TRKZ,pah=.01)
    bas(g,(1.5,.26,-1.45),KED[1],.9,hx(0xfff0c8)); g.silindir((.12,.05,-1.5),(.12,1.15,-1.5),.03,n=5,doku='tahta'); [g.yuzey(lambda u,v,j=j:(.12+math.sin((j+u)*pi/4)*.75*v,1.2-.28*v**1.6,-1.5+math.cos((j+u)*pi/4)*.75*v),2,3,'kumas',KRMZ if j%2 else BYZ) for j in range(8)]
# ================= lunapark sabit parçaları. Dönme dolap (-7.5,-5.5), atlıkarınca (-6.6,.9), korsan gemisi (-5.2,6.6), hız treni (4.8,6.1)
g=yeni('ta_park'); DX,DZ,DY,DR=-7.5,-5.5,4.15,3.3
for zz in(-.62,.62):
    for s in(-1,1): g.silindir((DX+s*1.75,0,DZ+zz*1.5),(DX,DY,DZ+zz),.12,.09,n=8,doku='boyali',renk=BYZ); g.kutu((DX+s*1.75,.08,DZ+zz*1.5),(.42,.18,.42),doku='tas',pah=.03)
    g.silindir((DX-.98,DY*.44,DZ+zz*1.28),(DX+.98,DY*.44,DZ+zz*1.28),.06,n=6,doku='boyali',renk=BYZ)
g.silindir((DX,DY,DZ-.85),(DX,DY,DZ+.85),.15,n=10,doku='altin')
g.kutu((DX,.13,DZ+1.05),(2.5,.26,1.3),doku='guverte',pah=.02); [g.silindir((DX+x,.26,DZ+1.65),(DX+x,.70,DZ+1.65),.03,n=5,doku='altin') for x in(-1.2,-.6,.6,1.2)]; [g.silindir((DX+s*.6,.68,DZ+1.65),(DX+s*1.2,.68,DZ+1.65),.025,n=5,doku='altin') for s in(-1,1)]
# atlıkarınca tabanı
KX,KZ=-6.6,.9; g.torna((KX,0,KZ),[(2.05,0),(2.05,.14),(1.95,.16)],26,doku='boyali',renk=KRMZ); g.torna((KX,.16,KZ),[(1.95,0),(.001,0)],26,doku='guverte')
# korsan gemisi ayakları
GX,GZ,GY=-5.2,6.6,3.35
for zz in(-.95,.95):
    for s in(-1,1): g.silindir((GX+s*1.7,0,GZ+zz*1.1),(GX,GY,GZ+zz*.85),.12,.09,n=8,doku='boyali',renk=SAR); g.kutu((GX+s*1.7,.07,GZ+zz*1.1),(.4,.16,.4),doku='tas',pah=.03)
    g.silindir((GX-.85,GY*.5,GZ+zz*.98),(GX+.85,GY*.5,GZ+zz*.98),.06,n=6,doku='boyali',renk=SAR)
g.silindir((GX,GY,GZ-.95),(GX,GY,GZ+.95),.11,n=8,doku='metal')
for zz in(-1,1): # güneş biçimli süs
    g.torna((GX,GY,GZ+zz*.92),[(.36,-.05),(.36,.05),(.001,.07)] if zz>0 else [(.001,-.07),(.36,-.05),(.36,.05)],14,r=(pi/2,0,0),doku='altin'); [g.kutu((GX+math.cos(b)*.55,GY+math.sin(b)*.55,GZ+zz*.92),(.36,.16,.06),r=(0,0,b),doku='duz',renk=[SAR,TUR][i%2],pah=.01) for i,b in enumerate(np.linspace(0,2*pi,11)[:-1])]
g.kutu((GX-2.6,.14,GZ+.1),(.9,.28,1.5),doku='guverte',pah=.02)
# oyun ve yiyecek tezgâhları, bilet kulübesi
def tezgah(x,z,a,k,ne):
    with yerde(g,(x,0,z),a):
        g.kutu((0,.42,0),(1.6,.84,.9),doku='boyali',renk=BYZ,pah=.02); [g.kutu((-.8+.16+i*.32,.42,.456),(.16,.80,.012),doku='duz',renk=k,pah=0) for i in range(5)]; g.kutu((0,.87,.06),(1.72,.07,1.08),doku='tahta',pah=.015); [g.silindir((sx*.76,.88,sz*.42),(sx*.76,1.92,sz*.42),.035,n=6,doku='boyali',renk=BYZ) for sx in(-1,1) for sz in(-1,1)]; g.kutu((0,1.4,-.42),(1.5,1.0,.05),doku='boyali',renk=k,pah=.01)
        for ff in(0,pi): tente(g,0,2.32,0,1.9,.72,k,BYZ,ff,7,.36)
        if ne==0: [top(g,(xx,yy,-.30),1,'duz',RNK[(i*3)%8],8,6,s=(.13,.15,.10)) for i,(xx,yy) in enumerate((x_,y_) for y_ in(1.18,1.55) for x_ in(-.5,-.17,.17,.5))]; [g.silindir((-.5+.33*i-.06,1.30+yy,-.3),(-.5+.33*i-.09,1.42+yy,-.3),.045,.005,n=4,doku='duz',renk=RNK[(i*3)%8]) for i in range(4) for yy in(0,.37)]; [top(g,(xx,.97,.3),.07,'duz',k_,7,5) for xx,k_ in((-.4,SAR),(0,TRKZ),(.4,PMB))]
        elif ne==1: [(g.silindir((xx,.9,.25),(xx,1.25,.25),.018,n=4,doku='tahta'),top(g,(xx,1.42,.25),1,'duz',k_,9,7,s=(.17,.20,.17))) for xx,k_ in((-.45,PMB),(0,hx(0xa8e0ff)),(.45,PMB))]
        else: g.kutu((0,1.12,-.05),(.62,.46,.44),doku='duz',renk=KRMZ,pah=.02); g.kutu((0,1.52,-.05),(.56,.36,.38),doku='duz',renk=hx(0xfff4cc),pah=.02,mat=1); [top(g,(q.uniform(-.24,.24),1.74,-.05+q.uniform(-.14,.14)),.07,'duz',hx(0xfff0b8),5,4) for _ in range(9)]; [g.torna((xx,.9,.35),[(.06,0),(.09,.2)],8,doku='duz',renk=KRMZ) for xx in(-.5,.5)]
        bas(g,(0 if ne else .0,.92,-.16) if ne!=2 else (.52,.92,-.1),KED[ne+1],1.15,None)
tezgah(-1.4,9.4,0,KRMZ,0); tezgah(-9.9,3.6,.9,PMB,1); tezgah(1.0,6.7,-.5,TUR,2)
with yerde(g,(-2.9,0,.55),.35):
    g.torna((0,0,0),[(.55,0),(.55,1.35),(.62,1.38)],8,doku='boyali',renk=SAR); g.torna((0,1.36,0),[(.85,0),(.45,.35),(.10,.80),(.001,.82)],8,doku='kumas',renk=KRMZ,keskin=False); top(g,(0,2.24,0),.09,'altin',n=8,m=5); g.kutu((0,.95,.50),(.56,.44,.06),doku='duz',renk=ISIK[0],pah=0,mat=1); g.kutu((0,.70,.56),(.70,.05,.24),doku='tahta',pah=.01); bas(g,(0,.78,.46),KED[5],.9)
# balon demeti ve bayrak dizileri
bx,bz=-3.9,8.3; [(g.silindir((bx,.7,bz),(bx+dx,1.9+dy,bz+dz),.008,n=3,doku='duz',renk=BYZ,kapak=False),top(g,(bx+dx,2.05+dy,bz+dz),1,'duz',RNK[i],8,7,s=(.16,.20,.16))) for i,(dx,dy,dz) in enumerate(((0,.3,0),(.25,.1,.1),(-.25,.05,.05),(.12,-.1,-.22),(-.14,-.12,.24),(.3,-.2,-.05)))]; bas(g,(bx,.36,bz),KED[3],1.3,hx(0xfff0c8)); g.torna((bx,0,bz),[(.2,0),(.2,.34),(.001,.35)],8,doku='boyali',renk=TRKZ)
def flama(a_,b_,s=.35,n=11):
    P=g.ip(a_,b_,s,.010,n,'duz',BYZ)
    for i,(p,r_) in enumerate(zip(P[:-1],P[1:])): m_=(p+r_)/2; g.ek([p,r_,m_-A(0,.26,0)],[(0,0,1)]*3,[(0,0),(1,0),(.5,1)],[(0,2,1),(0,1,2)],'duz',RNK[i%8],2)
for x,z in((-3.7,-3.6),(-3.9,2.3),(-8.9,-1.9)): g.silindir((x,0,z),(x,2.5,z),.05,n=6,doku='boyali',renk=BYZ); top(g,(x,2.54,z),.08,'altin',n=7,m=5)
flama((-3.7,2.45,-3.6),(-3.9,2.45,2.3)); flama((-3.7,2.45,-3.6),(-8.9,2.45,-1.9)); flama((-3.9,2.45,2.3),(-8.9,2.45,-1.9))
# ================= dönme dolap çarkı ve kabinleri (merkez 0,0,0)
g=yeni('ta_dolap'); NK=10
for zz in(-.42,.42):
    g.halka((0,0,zz),DR,.065,40,5,rot_=(pi/2,0,0),doku='duz',renk=BYZ); g.halka((0,0,zz),DR*.62,.035,30,4,rot_=(pi/2,0,0),doku='duz',renk=TRKZ)
    for i in range(NK): b=i/NK*2*pi; e=A(math.cos(b),math.sin(b),0); g.silindir(e*.2+A(0,0,zz*.6),e*DR+A(0,0,zz),.035,n=4,doku='duz',renk=BYZ,kapak=False); g.silindir(e*DR*.62+A(0,0,zz),A(math.cos(b+pi/NK),math.sin(b+pi/NK),0)*DR+A(0,0,zz),.018,n=3,doku='duz',renk=BYZ,kapak=False)
for i in range(NK*3): b=i/NK/3*2*pi; [top(g,(math.cos(b)*(DR+.02),math.sin(b)*(DR+.02),zz),.06,'duz',ISIK[i%4],5,4,mat=1) for zz in(-.50,.50)]
for i in range(NK): b=i/NK*2*pi; g.silindir((math.cos(b)*DR,math.sin(b)*DR,-.46),(math.cos(b)*DR,math.sin(b)*DR,.46),.04,n=5,doku='altin')
g.torna((0,0,-.55),[(.34,0),(.40,.10),(.40,1.0),(.34,1.1)],14,r=(pi/2,0,0),doku='boyali',renk=KRMZ); [g.torna((0,0,.55),[(.9,0),(.86,.06),(.001,.06)],20,r=(pi/2,0,0),doku='boyali',renk=TRKZ)]; pati(g,0,0,.62,3.2)
for v_ in range(3):
    g=yeni('ta_kabin%d'%v_); k_=[KRMZ,SAR,TRKZ][v_]; g.silindir((0,0,-.30),(0,0,.30),.03,n=5,doku='metal'); [g.silindir((s*.02,0,zz),(s*.34,-.42,zz),.02,n=4,doku='metal') for s in(-1,1) for zz in(-.26,.26)]
    g.torna((0,-.46,0),[(.50,0),(.30,.16),(.06,.26),(.001,.27)],12,doku='duz',renk=k_); [g.silindir((s*.30,-1.0,zz),(s*.34,-.44,zz),.02,n=4,doku='duz',renk=BYZ) for s in(-1,1) for zz in(-.26,.26)]; g.torna((0,-1.28,0),[(.001,0),(.26,.02),(.42,.16),(.42,.40),(.38,.40)],12,doku='duz',renk=k_,keskin=False); g.halka((0,-.89,0),.42,.028,12,4,doku='altin'); bas(g,(-.15,-1.02,.05),KED[v_],1.05); bas(g,(.17,-1.04,.02),KED[v_+3],.95)
# ================= atlıkarınca dönen kısmı
g=yeni('ta_atli'); g.silindir((0,.16,0),(0,2.3,0),.30,.26,n=12,doku='boyali',renk=BYZ); [g.halka((0,y,0),.31,.03,12,4,doku='altin') for y in(.5,1.1,1.7)]
for i in range(16): a0=i/16*2*pi; [g.yuzey(lambda u,v:(math.sin(a0+u*pi/8)*2.1*v,2.95-.85*v**1.15,math.cos(a0+u*pi/8)*2.1*v),2,4,'kumas',[KRMZ,BYZ][i%2]),g.yuzey(lambda u,v:(math.sin(a0+u*pi/8)*2.1,2.10-v*(.14+.10*math.sin(u*pi)),math.cos(a0+u*pi/8)*2.1),3,1,'kumas',[SAR,TRKZ][i%2])]; i%2==0 and top(g,(math.sin(a0)*2.12,2.10,math.cos(a0)*2.12),.06,'duz',ISIK[i//2%4],6,4,mat=1)
g.torna((0,2.9,0),[(.14,0),(.18,.10),(.05,.22),(.001,.42)],8,doku='altin')
for i in range(6): # balık ve fare binekler
    b=i/6*2*pi; yy=.62+.16*(i%2); k_=RNK[i]
    with yerde(g,(math.sin(b)*1.45,0,math.cos(b)*1.45),b+pi/2):
        g.silindir((0,.16,0),(0,2.25,0),.025,n=5,doku='altin')
        if i%2: top(g,(0,yy,0),1,'duz',k_,11,7,s=(.17,.20,.42)); [g.ek([(0,yy,-.36),(0,yy+.24,-.62),(0,yy-.20,-.62)],[(1,0,0)]*3,[(.5,.5)]*3,[(0,1,2),(0,2,1)],'duz',k_,2)]; [top(g,(s*.13,yy+.06,.28),.045,'duz',BYZ,6,4) for s in(-1,1)]
        else: top(g,(0,yy,0),1,'duz',hx(0xc8ccd6),11,7,s=(.19,.19,.36)); top(g,(0,yy+.13,.34),.16,'duz',hx(0xc8ccd6),9,6); [top(g,(s*.13,yy+.27,.32),1,'duz',PMB,7,5,s=(.09,.09,.03)) for s in(-1,1)]; top(g,(0,yy+.10,.50),.04,'duz',PMB,5,4)
        bas(g,(0,yy+.24,-.03),KED[i],1.0)
# ================= korsan gemisi (salınan kısım; mil 0,0,0)
g=yeni('ta_salinan'); 
for zz in(-.62,.62): [g.silindir((0,0,zz*1.1),(s*1.55,-2.05,zz),.055,n=6,doku='boyali',renk=SAR) for s in(-1,1)]
def gv(u,v,s): # tekne: u boy, v küpeşteden omurgaya
    x=-2.15+4.3*u; e=1-abs(2*u-1)**3.2*.86; top_=-1.95+.62*abs(2*u-1)**2.2; dip=-2.95+.95*abs(2*u-1)**2.6; return (x,top_+(dip-top_)*v,s*.62*e*(1-v**2.4*.93))
for s in(-1,1):
    for v0,v1,k_,dk in((0,.16,ALTN,'altin'),(.16,.55,hx(0xe89a5a),'govde'),(.55,.66,KRMZ,'duz'),(.66,1,hx(0xc87840),'govde')): g.yuzey(lambda u,v:gv(u,v0+(v1-v0)*v,s),18,3,dk,k_,2)
g.yuzey(lambda u,v:(lambda p:(p[0],p[1]-.22,p[2]*(1-2*v)))(gv(.03+.94*u,0,1)),14,2,'guverte',BEYAZ,2)
for i,x in enumerate((-1.35,-.80,-.25,.30,.85,1.40)): yy=-1.95+.62*abs(x/2.15)**2.2; g.kutu((x,yy-.02,0),(.10,.34,.98),doku='duz',renk=KRMZ,pah=.02); [bas(g,(x+.16,yy-.06,z_),KED[(i*2+j)%6],1.0,hx(0xfff0c8) if (i+j)%3==0 else None) for j,z_ in enumerate((-.26,.26))]
for s in(-1,1): top(g,(s*2.2,-1.18,0),1,'duz',hx(0xf2963c),11,8,s=(.24,.24,.24)); [g.silindir((s*2.2,-1.02,e*.12),(s*2.2,-.80,e*.18),.08,.008,n=4,doku='duz',renk=hx(0xf2963c)) for e in(-1,1)]; [top(g,(s*2.41,-1.13,e*.09),.04,'duz',hx(0x18141a),5,4) for e in(-1,1)]; pati(g,s*0-.0+s*.9,-2.42,.60,1.1,ALTN,.05)
# ================= hız treni: ray (merkez 4.8,6.1). Yol noktaları JS'ye de yazılır
K=[(2.0,.75,-2.2),(.2,.75,-2.25),(-1.8,.85,-2.2),(-3.7,2.0,-1.9),(-4.8,3.2,-.6),(-4.9,3.95,.9),(-4.0,2.5,2.15),(-2.6,.95,2.5),(-1.1,.62,2.45)]+[(math.sin(f)*1.22,.62+1.28*(1-math.cos(f)),2.40-.75*f/(2*pi)) for f in np.linspace(0,2*pi,9)]+[(1.3,.68,1.6),(2.8,1.25,1.7),(4.2,2.3,1.1),(4.9,2.75,-.2),(4.5,1.9,-1.55),(3.4,.95,-2.15)]
K=np.array(K,float); m=len(K); S=[]
for i in range(m):
    p0,p1,p2,p3=K[i-1],K[i],K[(i+1)%m],K[(i+2)%m]; d1,d2,d3=[max(1e-3,np.linalg.norm(b_-a_)**.5) for a_,b_ in((p0,p1),(p1,p2),(p2,p3))]; t1=(p1-p0)/d1-(p2-p0)/(d1+d2)+(p2-p1)/d2; t2=(p2-p1)/d2-(p3-p1)/(d2+d3)+(p3-p2)/d3; t1*=d2; t2*=d2
    for t_ in np.linspace(0,1,13)[:-1]: S.append((2*t_**3-3*t_**2+1)*p1+(t_**3-2*t_**2+t_)*t1+(-2*t_**3+3*t_**2)*p2+(t_**3-t_**2)*t2)
S=np.array(S); l=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(np.vstack([S,S[:1]]),axis=0),axis=1))]); TL=l[-1]; NS=180; S=np.stack([np.interp(np.arange(NS)/NS*TL,l,np.append(S[:,j],S[0,j])) for j in range(3)],1)
def dai(X,k): 
    for _ in range(k): X=(np.roll(X,1,0)+2*X+np.roll(X,-1,0))/4
    return X
S=dai(S,2); T=np.roll(S,-1,0)-np.roll(S,1,0); T/=np.linalg.norm(T,axis=1)[:,None]; ds=TL/NS; KV=(np.roll(S,-1,0)-2*S+np.roll(S,1,0))/ds**2; v2=np.maximum(2.2,2*9.8*(4.15-S[:,1])*.30); U=dai(KV*v2[:,None],5)+A(0,6.0,0); U-=T*(U*T).sum(1)[:,None]; U/=np.linalg.norm(U,axis=1)[:,None]; U=dai(U,2); U-=T*(U*T).sum(1)[:,None]; U/=np.linalg.norm(U,axis=1)[:,None]; YN=np.cross(U,T)
json.dump(dict(p=[round(float(x),3) for x in S.ravel()],u=[round(float(x),3) for x in U.ravel()],l=round(float(TL),3)),open('/tmp/tren.json','w'))
g=yeni('ta_ray'); MV,MV2=hx(0x2f7af0),hx(0x9cc8ff)
def boru(P,r,n,k_,dk='duz'):
    for i in range(0,NS): g.silindir(P[i],P[(i+1)%NS]+ (P[(i+1)%NS]-P[i])*.08,r,n=n,doku=dk,renk=k_,kapak=False)
boru(S+YN*.20,.040,5,MV); boru(S-YN*.20,.040,5,MV); boru(S-U*.22,.075,6,BYZ)
for i in range(0,NS,3): g.silindir(S[i]-YN[i]*.20,S[i]+YN[i]*.20,.022,n=4,doku='duz',renk=MV2,kapak=False); [g.silindir(S[i]+s*YN[i]*.19,S[i]-U[i]*.20,.018,n=3,doku='duz',renk=MV2,kapak=False) for s in(-1,1)]
for i in range(4,NS,9):
    p=S[i]-U[i]*.25
    if U[i][1]<.45 or p[1]<.5: continue
    if any(np.hypot(S[j,0]-p[0],S[j,2]-p[2])<.38 and S[j,1]<p[1]-.5 for j in range(NS)): continue
    g.silindir((p[0],0,p[2]),p,.075,.06,n=7,doku='duz',renk=BYZ); g.kutu((p[0],.05,p[2]),(.3,.12,.3),doku='tas',pah=.02)
for s in(-1,1): g.silindir((s*2.0,0,2.05-.9*s*0),(s*.0+s*1.45,2.0,2.05),.09,.07,n=7,doku='duz',renk=BYZ); g.kutu((s*2.0,.05,2.05),(.36,.14,.36),doku='tas',pah=.02)
# istasyon
g.kutu((.1,.24,-3.0),(3.6,.48,.95),doku='guverte',pah=.02); [g.silindir((x,.48,z_),(x,2.1,z_),.05,n=6,doku='boyali',renk=BYZ) for x in(-1.55,1.75) for z_ in(-3.35,-1.65)]; g.kutu((.1,2.16,-2.5),(3.9,.10,2.1),doku='boyali',renk=MV,pah=.02); tente(g,.1,2.22,-3.55,3.9,.4,KRMZ,BYZ,pi,9,.25); [top(g,(x,2.26,-1.42),.06,'duz',ISIK[i%4],6,4,mat=1) for i,x in enumerate(np.linspace(-1.7,1.9,10))]; [bas(g,(x,.62,-3.05),KED[i],1.15) for i,x in enumerate((-1.0,-.2,.9))]; g.kutu((-1.9,.16,-3.0),(.5,.32,.9),doku='guverte',pah=.02)
for ad,k_ in(('ta_vagon0',KRMZ),('ta_vagon1',SAR)):
    g=yeni(ad); g.kutu((0,.13,0),(.44,.10,.62),doku='metal',pah=.01); g.yuzey(lambda u,v:((u-.5)*.50*(1+.08*v),.16+.24*v,-.33+0*u),2,2,'duz',k_); [g.yuzey(lambda u,v,s=s:(s*(.25+.03*v),.14+.24*v+.04*math.sin(u*pi),-.33+.66*u),5,2,'duz',k_) for s in(-1,1)]; g.yuzey(lambda u,v:((u-.5)*.56,.14+.26*math.sin(v*pi/2),.33+.20*math.cos(v*pi/2)*(1 if ad[-1]=='0' else .2)),5,4,'duz',k_); g.kutu((0,.36,-.33),(.54,.30,.05),doku='duz',renk=LCV,pah=.02)
    [g.silindir((s*.24,.06,z_),(s*.17,.06,z_),.07,n=8,doku='metal') for s in(-1,1) for z_ in(-.2,.2)]; [bas(g,(s*.12,.30,.0),KED[i+(2 if ad[-1]=='1' else 0)],.85) for i,s in enumerate((-1,1))]; [g.silindir((s*.12+e*.05,.40,.05),(s*.12+e*.16,.62,.08),.025,n=4,doku='duz',renk=BYZ,kapak=False) for s in(-1,1) for e in(-1,1)]
    if ad[-1]=='0': pati(g,0,.27,.50,.55,ALTN,.03)
if __name__=='__main__': cikis(L,'/home/claude/work/liman3d/tatil')
