# v182: Aile Adası: yürünebilir ada zemini, yollar, altı binanın kat kat büyüyen parçaları, iskele, yel değirmeni, balon
from canli import *
q=np.random.default_rng(11); L=[]
def yeni(ad): g=Ag(ad); L.append(g); return g
GUL=hx(0xff7a9a); MOR=hx(0xb48aff); TURU=hx(0xff9a4a); CIC=[GUL,SARI,BEYAZ,MOR,TURU]; SIC=hx(0xffe09a); BEJ=hx(0xfff1da); KH=hx(0xffb47a)
# ---- yükseklik: src/adaOyun.js'teki adaY ile birebir aynı
def kiyiR(x,z): t=np.arctan2(z,x); return 21+1.6*np.sin(2*t+.6)+1.0*np.sin(3*t+1.9)+.6*np.sin(5*t)
def H(x,z):
    x=np.asarray(x,float); z=np.asarray(z,float); d=kiyiR(x,z)-np.hypot(x,z)
    return -1.6+1.9*sm(-3.5,1.2,d)+.75*sm(1.2,4.5,d)+(3.0*(1-sm(5.0,9.6,np.hypot(x+7.5,z+11)))+1.5*(1-sm(3.2,6.2,np.hypot(x-14.5,z+8.5))))*sm(.3,3,d)*sm(6.0,9.0,np.hypot(x,z))
YOL=[[(-2.4,-4.9),(-5.0,-5.6),(-7.2,-5.6),(-7.5,-7.2)],[(5,-2.4),(9,-4.2),(12.4,-5.4),(14.0,-6.6)],[(-5.5,.4),(-8,1.0),(-10.4,2.2)],[(5.5,.9),(8,2.2),(10.2,3.8)],[(-3.1,4.7),(-5.2,7.4),(-6.6,9.6)],[(2.1,5.2),(4.6,9.5),(6,14.5),(6,18.0)]]
def egri(P,n=26):
    P=[np.array(p,float) for p in P]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; o=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for k in range(n//(len(P)-3)): t=k/(n//(len(P)-3)); o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(o+[P[-2]])
EGR=[egri(p) for p in YOL]
# ================= zemin
g=yeni('ad_zemin'); n=100; W=27.
X,Z=np.meshgrid(np.linspace(-W,W,n+1),np.linspace(-W,W,n+1),indexing='ij'); Y=H(X,Z); D=kiyiR(X,Z)-np.hypot(X,Z)
e=.05; NN=np.stack([-(H(X+e,Z)-H(X-e,Z))/(2*e),np.ones_like(X),-(H(X,Z+e)-H(X,Z-e))/(2*e)],-1); eg=1/np.linalg.norm(NN,axis=-1)
nz=.5+.25*np.sin(X*.9+np.sin(Z*.8)*2)+.25*np.sin(X*2.3+Z*1.9+np.sin(X*1.3)*1.5)
KUM,KUM2,CIM,CIM2,KAY=hx(0xffe2a4),hx(0xd8b070),hx(0x86bc4a),hx(0x5e9834),hx(0xc8b898)
C=KUM*np.ones(X.shape+(3,)); w=lambda a:a[...,None]
C=C*(1-w(sm(.4,-1.6,D)))+KUM2*w(sm(.4,-1.6,D)); C=C*(1-w(sm(-1.4,-4,D)))+hx(0x3fa8a0)*w(sm(-1.4,-4,D))
cm=CIM*(1-w(nz)*.7)+CIM2*w(nz)*.7; k=sm(2.6,3.7,D+(nz-.5)*1.3); C=C*(1-w(k))+cm*w(k); k=sm(.86,.76,eg)*k; C=C*(1-w(k)*.55)+hx(0x7aa850)*w(k)*.55; C*=q.uniform(.96,1.04,X.shape)[...,None]
UU=np.stack([np.abs((X*.12)%2-1),np.abs((Z*.12)%2-1)],-1); al=D>-5.2; F=[]
for i in range(n):
    for j in range(n):
        if al[i,j] or al[i+1,j+1]: a=i*(n+1)+j; F+=[(a,a+1,a+n+2),(a,a+n+2,a+n+1)]
g.ek(np.stack([X,Y,Z],-1).reshape(-1,3),NN.reshape(-1,3),UU.reshape(-1,2),F,'duz',BEYAZ); g.C[0]=C.reshape(-1,3)
# ================= yollar ve meydan döşemesi
g=yeni('ad_yol')
for E,en in zip(EGR,(1.5,1.3,1.4,1.4,1.4,1.6)):
    T=np.gradient(E,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; S=np.stack([-T[:,1],T[:,0]],1); V=[];U=[];Cc=[];m=4; l=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(E,axis=0),axis=1))])
    for i,p in enumerate(E):
        for j in range(m+1):
            s=(j/m*2-1)*en/2*(1+.08*math.sin(i*1.9+j)); x,z=p+S[i]*s; V.append((x,float(H(x,z))+(.05 if 0<j<m else -.05),z)); U.append((j/m,abs((l[i]/en*.9)%2-1))); Cc.append(hx(0xf6e2c0)*(1 if 0<j<m else .8)*q.uniform(.94,1.05))
    F=[t for i in range(len(E)-1) for j in range(m) for t in((i*(m+1)+j,(i+1)*(m+1)+j+1,(i+1)*(m+1)+j),(i*(m+1)+j,i*(m+1)+j+1,(i+1)*(m+1)+j+1))]; o=len(g.V); g.ek(V,[(0,1,0)]*len(V),U,F,'tas',BEYAZ,2); g.C[o]=np.array(Cc)
    for i in range(1,len(E)-1,2):
        for s in(-1,1):
            x,z=E[i]+S[i]*s*(en/2+.10); kaya(g,(x,float(H(x,z))+.03,z),.13*q.uniform(.8,1.3),(1,.7,1),hx(0xf0e4cc),.3,6,4,q)
g=yeni('ad_meydan0'); y0=1.05; HK=[(0,1.0,hx(0xffc890)),(1.0,1.9,hx(0xfff0d4)),(1.9,2.25,hx(0x7fb8d8)),(2.25,3.5,hx(0xffe6c0)),(3.5,3.8,hx(0xf09a78)),(3.8,5.35,hx(0xf4e4c8))]
for a,b,k in HK: g.torna((0,y0,0),[(b,.07),(max(a,.001),.075)],48,doku='tas' if b-a>.5 else 'tugla',renk=k,ux=round(b*3.2)//2*2,uy=1)
g.torna((0,y0-.1,0),[(5.75,0),(5.72,.20),(5.62,.24),(5.35,.24),(5.35,.12)],56,doku='tas',renk=hx(0xe6d2b0),ux=30)
for i in range(8):
    a=i*pi/4; P=lambda r,t:(math.sin(t)*r,y0+.082,math.cos(t)*r); g.ek([P(3.35,a),P(1.25,a+pi/8),(0,y0+.082,0),P(1.25,a-pi/8)],[(0,1,0)]*4,[(.2,.2),(.8,.2),(.8,.8),(.2,.8)],[(0,1,2),(0,2,3)],'tas',[hx(0xf08a5a),hx(0x5aa0d0)][i%2],2)
# ================= Panayır Meydanı
def tezgah(g,x,z,a,k,mal=0):
    with yerde(g,(x,y0+.07,z),a):
        g.kutu((0,.38,.12),(1.35,.76,.62),doku='koyu',renk=KH,pah=.03); g.kutu((0,.79,.16),(1.50,.07,.80),doku='tahta',pah=.015); [g.silindir((s*.68,0,zz),(s*.68,y,zz),.04,n=6,doku='tahta') for s in(-1,1) for zz,y in((-.42,1.95),(.50,1.62))]
        tente(g,0,1.98,-.46,1.56,1.10,k,KRM,0,6,.38)
        for i in range(9):
            p=(-.52+.26*(i%5)+(.13 if i>4 else 0),.86+(.0 if i<5 else .10),.28 if i<5 else .16)
            if mal==0: top(g,p,.10,renk=[KIR,TURU,YES,SARI][i%4]*1.05,n=7,m=5)
            elif mal==1: g.torna((p[0],.82,p[2]),[(.07,0),(.10,.08),(.05,.17),(.06,.20)],9,doku='boyali',renk=[MAV,TUR,GUL][i%3])
            elif mal==2: balik(g,(p[0],.86,p[2]),(0,.6,0),[hx(0x8fd0ee),TURU][i%2],.55)
            else: g.kutu((p[0],.88,p[2]),(.16,.12,.14),doku='kumas',renk=CIC[i%5],pah=.03)
        sandikci(g,-.95,.35,.34,a=.3); fici(g,.98,.30,0,.55)
def direkF(g,x,z,h,y): g.torna((x,y,z),[(.16,0),(.16,.12),(.07,.2),(.06,h)],8,doku='boyali',renk=KRM); top(g,(x,y+h+.07,z),.10,'altin',n=8,m=6)
def fenerIp(g,a,b,n=7,sark=.55):
    P=g.ip(a,b,sark,.012,10,'halat')
    for i in range(1,n): t=i/n; p=A(*a)+(A(*b)-A(*a))*t-A(0,sark*4*t*(1-t),0); k=[hx(0xffb0b8),SIC,hx(0xa8d8ff),hx(0xc8f0a0)][i%4]; top(g,p-A(0,.13,0),1,renk=k,n=8,m=6,mat=1,s=(.095,.115,.095)); g.torna(p-A(0,.05,0),[(.05,0),(.05,.03),(.001,.04)],6,doku='altin')
g=yeni('ad_meydan1')
with yerde(g,(0,y0+.06,-4.0)):
    g.kutu((0,.28,0),(3.5,.56,1.9),doku='tahta',pah=.03,olcek=1.2); g.kutu((0,.58,0),(3.7,.07,2.05),doku='tahta',pah=.015,olcek=1.6); [g.kutu((0,.09+.17*i,1.32-.22*i),(1.0,.18,.26),doku='tahta',pah=.02) for i in range(3)]
    for s in(-1,1): [g.torna((s*1.6,.6,zz),[(.11,0),(.07,.1),(.065,1.9),(.10,2.0)],8,doku='boyali',renk=BEYAZ) for zz in(-.8,.85)]
    g.kutu((0,1.55,-.86),(3.2,1.95,.06),doku='kumas',renk=hx(0x3a62b8),pah=.01); [g.yuzey(lambda u,v,s=s:(s*(1.55-.42*u*(1-.35*math.sin(v*pi))),2.55-1.9*v,.80+.05*math.sin(u*14)),7,5,'kumas',KIR) for s in(-1,1)]
    catiP(g,3.9,1.25,2.55,0,3.35,1,'kiremit',MAV,0,0,4,7,.6); catiP(g,3.9,1.25,2.55,0,3.35,-1,'kiremit',MAV,0,0,4,7,.6); g.silindir((-2.0,3.40,0),(2.0,3.40,0),.08,n=7,doku='altin'); [g.kutu((s*1.9,2.86,0),(.08,.62,1.5-.3),doku='siva',renk=BEJ,pah=.01) for s in(-1,1)]
    pati(g,(0,2.92,1.12),.0,hx(0xffd24a)) if False else top(g,(0,2.62,1.30),.17,'altin',n=12,m=8,s=(1,1,.5)); [top(g,(-1.4+i*.47,2.36,.95),.085,renk=[SIC,hx(0xffb0b8),hx(0xa8d8ff)][i%3],n=7,m=5,mat=1) for i in range(7)]
    fici(g,-1.25,-.35,.62,.6); g.torna((.95,.62,-.3),[(.24,0),(.30,.14),(.24,.32),(.26,.34),(.001,.35)],14,doku='boyali',renk=KIR)
g=yeni('ad_meydan2'); tezgah(g,3.75,3.05,-2.25+pi+.35,KIR,0); tezgah(g,-4.25,2.35,2.1,MAV,1)
g=yeni('ad_meydan3'); tezgah(g,-3.95,-2.6,1.0,TURU,2); tezgah(g,4.75,-.75,-1.7,hx(0x2fa890),3)
g=yeni('ad_meydan4'); DP=[(math.sin(a)*5.5,math.cos(a)*5.5) for a in(.95,2.35,3.95,5.35)]; [direkF(g,x,z,3.9,y0+.1) for x,z in DP]; [fenerIp(g,(x,y0+3.95,z),(0,y0+5.0,0),8,.55) for x,z in DP]; direkF(g,0,0,.01,y0+4.9) if False else None; top(g,(0,y0+4.95,0),.16,'altin',n=10,m=7)
def heykel(g,p,o=1,a=0): # oturan altın kedi
    with yerde(g,p,a,o): yont(g,[('e',(0,.36,0),(.24,.34,.26)),('e',(0,.18,.06),(.29,.18,.30)),('e',(0,.78,.06),(.25,.22,.22)),('k',(.10,.45,.16),(.10,.05,.24),.085,.075),('k',(-.10,.45,.16),(-.10,.05,.24),.085,.075),('k',(.13,.90,.05),(.19,1.10,.04),.09,.01),('k',(-.13,.90,.05),(-.19,1.10,.04),.09,.01),('k',(.10,.08,-.24),(.36,.30,-.20),.07,.055),('k',(.36,.30,-.20),(.38,.58,-.16),.055,.05)],BEYAZ*1.05,900,.05,.028,doku='altin'); [top(g,(s*.09,.80,.262),1,renk=hx(0x4a2a10),n=6,m=4,s=(.028,.036,.015)) for s in(-1,1)]
g=yeni('ad_meydan5'); g.torna((0,y0+.07,0),[(1.25,0),(1.30,.10),(1.18,.16),(1.18,.42),(1.28,.48),(1.28,.55),(1.06,.55),(1.04,.36)],28,doku='tas',renk=BEJ,ux=8); g.torna((0,y0+.45,0),[(1.06,0),(.001,.01)],28,doku='cini',renk=hx(0x6fd0f0)); g.torna((0,y0+.4,0),[(.34,0),(.20,.12),(.17,.62),(.30,.72),(.62,.86),(.66,.94),(.55,.94),(.001,.90)],20,doku='tas',renk=BEYAZ,ux=4); heykel(g,(0,y0+1.28,0),.85)
# ================= Yaz Sarayı (tepe üstünde, kendi merkezinde)
SV=hx(0xfff4e2); SM=hx(0x3a6fd0)
def sogan(g,c,r,n=20): g.torna(c,[(r*a,r*b) for a,b in((.80,0),(.97,.18),(1.04,.42),(.98,.68),(.78,.94),(.48,1.16),(.22,1.34),(.08,1.52),(.02,1.62))],n,doku='altin',keskin=False); g.halka(c,r*.84,.05,n,5,doku='altin'); top(g,A(*c)+A(0,r*1.66,0),r*.10,'altin',n=8,m=6)
def mazgal(g,x0,z0,x1,z1,y,b=.24):
    l=math.hypot(x1-x0,z1-z0); m=max(2,int(l/(b*1.7))); a=math.atan2(-(z1-z0),x1-x0); g.kutu(((x0+x1)/2,y+.03,(z0+z1)/2),(l+.1,.10,.34),r=(0,a,0),doku='tas',renk=BEJ,pah=.02); [g.kutu((x0+(x1-x0)*(i+.5)/m,y+.18,z0+(z1-z0)*(i+.5)/m),(b,.24,.26),r=(0,a,0),doku='siva',renk=SV,pah=.03) for i in range(m)]
def kemerP(g,p,a=0,w=.34,h=.72,k=hx(0x6fb8f0)):
    with yerde(g,p,a): r=w/2; g.kutu((0,(h-r)/2,0),(w,h-r,.05),doku='duz',renk=k,pah=0,mat=1); g.torna((0,h-r,-.02),[(r,0),(r,.045),(.001,.045)],12,r=(pi/2,0,0),doku='duz',renk=k,mat=1); g.halka((0,h-r,.03),r+.03,.032,12,4,rot_=(-pi/2,0,0),doku='altin',ay=.5); [g.kutu((s*(r+.03),(h-r)/2,.03),(.06,h-r,.06),doku='altin',pah=0) for s in(-1,1)]; g.kutu((0,-.02,.06),(w+.18,.06,.14),doku='tas',pah=.01); g.kutu((0,h*.4,.035),(.025,h*.8,.02),doku='altin',pah=0)
def kuleS(g,x,z,r,h,dr,y=.3):
    g.torna((x,y,z),[(r*1.16,0),(r*1.16,.18),(r,.26)],18,doku='tas',renk=BEJ,ux=4); g.torna((x,y,z),[(r,.2),(r*.96,h)],18,doku='siva',renk=SV,ux=4,keskin=False); [g.halka((x,y+t,z),r*1.0,.04,18,4,doku='altin') for t in(h*.55,)]
    g.torna((x,y+h,z),[(r*.96,-.12),(r*1.25,.06),(r*1.25,.20),(r*.9,.20)],18,doku='siva',renk=SV,ux=4); [g.kutu((x+math.sin(t)*r*1.16,y+h+.29,z+math.cos(t)*r*1.16),(.17,.20,.12),r=(0,t,0),doku='siva',renk=SV,pah=.02) for t in np.linspace(0,2*pi,9)[:-1]]
    g.torna((x,y+h+.16,z),[(r*.74,0),(r*.72,.62)],16,doku='siva',renk=SV,ux=4); [kemerP(g,(x+math.sin(t)*r*.72,y+h+.24,z+math.cos(t)*r*.72),t,.20,.46,SIC) for t in(0,pi/2,-pi/2)]; sogan(g,(x,y+h+.76,z),dr); kemerP(g,(x,y+h*.30,z+r*.98),0,.24,.56); kemerP(g,(x,y+h*.66,z+r*.97),0,.24,.56)
g=yeni('ad_saray1'); g.torna((0,-.6,0),[(4.35,0),(4.25,.75),(4.05,.86),(.001,.88)],32,doku='tas',renk=BEJ,ux=16); [g.kutu((0,-.02+.10*i,4.42-.24*i),(2.0,.12,.32),doku='tas',renk=BEJ*1.05,pah=.02) for i in range(4)]
g.kutu((0,1.75,-.2),(3.7,3.0,3.5),doku='siva',renk=SV,pah=.05,olcek=2); [g.kutu((s*1.82,1.75,zz),(.34,3.05,.34),doku='tas',renk=BEJ,pah=.04) for s in(-1,1) for zz in(1.52,-1.92)]; [g.kutu((0,y,-.2),(3.86,.10,3.66),doku='altin',pah=.02) for y in(.42,2.15)]
for a in((-1.9,1.6,1.9,1.6),(-1.9,-2.0,1.9,-2.0),(-1.9,-2.0,-1.9,1.6),(1.9,-2.0,1.9,1.6)): mazgal(g,*a,3.26)
g.kutu((0,4.0,-.3),(2.3,1.55,2.2),doku='siva',renk=SV,pah=.04,olcek=2); [mazgal(g,*a,4.78,.20) for a in((-1.18,.83,1.18,.83),(-1.18,-1.43,1.18,-1.43),(-1.18,-1.43,-1.18,.83),(1.18,-1.43,1.18,.83))]
g.torna((0,4.75,-.3),[(1.0,0),(.96,1.15),(1.10,1.22),(1.10,1.32),(.9,1.32)],24,doku='siva',renk=SV,ux=6); [kemerP(g,(math.sin(t)*.97,4.95,-.3+math.cos(t)*.97),t,.28,.74,SIC) for t in np.linspace(0,2*pi,9)[:-1]]; sogan(g,(0,6.05,-.3),1.16,26)
kemerK(g,(0,.26,1.58),1.15,1.75,0,hx(0xe09a62),'altin',BEYAZ); [kemerP(g,(x,2.35,1.57),0,.32,.68) for x in(-1.25,-.5,.5,1.25)]; [kemerP(g,(s*1.30,.75,1.57),0,.36,.95) for s in(-1,1)]; [kemerP(g,(x,3.55,.82),0,.28,.74) for x in(-.7,0,.7)]; [kemerP(g,(s*1.87,y,zz),s*pi/2,.34,.80) for s in(-1,1) for zz in(-1.2,-.2,.8) for y in(.85,2.35)]
g=yeni('ad_saray2'); [kuleS(g,s*2.55,2.0,.66,3.1,.72) for s in(-1,1)]
g=yeni('ad_saray3'); [kuleS(g,s*2.65,-2.2,.74,4.4,.82) for s in(-1,1)]
for s in(-1,1): g.kutu((s*2.62,1.25,-.1),(.42,1.95,3.6),doku='siva',renk=SV,pah=.03,olcek=2); mazgal(g,s*2.62,-1.7,s*2.62,1.5,2.26); [kemerP(g,(s*2.84,.7,zz),s*pi/2,.32,.8) for zz in(-.9,.0,.9)]
g=yeni('ad_saray4')
for s in(-1,1):
    for zz in(.70,-1.30): g.torna((s*1.1,4.6,zz),[(.34,0),(.32,.95),(.40,1.0),(.40,1.08)],12,doku='siva',renk=SV); sogan(g,(s*1.1,5.66,zz),.38,14)
def flama(g,p,a,w,h,k): 
    with yerde(g,p,a): g.silindir((-w/2-.06,0,.10),(w/2+.06,0,.10),.028,n=6,doku='altin'); g.yuzey(lambda u,v:((u-.5)*w,-h*v*(1-.20*abs(u-.5)*2*(v>.95)),.10+.03*math.sin(v*5+u*2)),4,6,'kumas',k); [top(g,A(dx*w,-h*.42+dy*w,.145),1,renk=SARI,n=8,m=5,s=(rx*w,ry*w,.012)) for dx,dy,rx,ry in((0,-.10,.20,.16),(-.22,.10,.07,.09),(-.08,.20,.07,.10),(.08,.20,.07,.10),(.22,.10,.07,.09))]
[flama(g,(s*2.55,2.62,2.74),0,.62,1.35,SM) for s in(-1,1)]; [flama(g,(s*.9,3.05,1.66),0,.0001+.40,.9,SM) for s in()]; [bayrakD(g,s*2.65,-2.2,7.6,1.0,SM,.75,.42) for s in(-1,1)]
g=yeni('ad_saray5'); g.kutu((0,.30,3.1),(1.05,.03,2.9),doku='kumas',renk=KIR,pah=.005); [(g.torna((s*1.45,.24,3.35),[(.36,0),(.36,.10),(.28,.16),(.28,.46),(.36,.52),(.36,.58),(.001,.58)],14,doku='tas',renk=BEYAZ),heykel(g,(s*1.45,.82,3.35),.8)) for s in(-1,1)]
for s in(-1,1): g.torna((s*3.4,.26,.6),[(.62,0),(.66,.30),(.56,.34),(.001,.30)],18,doku='tas',renk=BEJ); yaprakTopu(g,(s*3.4,.85,.6),.50,hx(0x4a9430),hx(0xa8e060),q,12,s=(1,.9,1)); [cicek(g,s*3.4+math.sin(a)*.4,.6+math.cos(a)*.4,.9,.22,CIC[i%5]) for i,a in enumerate(np.linspace(0,6,7))]; g.torna((s*1.0,.26,4.1),[(.10,0),(.05,.1),(.045,1.35),(.10,1.4)],8,doku='altin'); top(g,(s*1.0,1.80,4.1),.15,renk=SIC,n=10,m=7,mat=1); g.torna((s*1.0,1.93,4.1),[(.15,0),(.001,.14)],8,doku='altin')
# ================= Bilge Ağaç
g=yeni('ad_agac1'); KB,KB2=hx(0xf0c090),hx(0xb88858)
KOK=[('k',(0,.2,0),(.1,2.6,0),1.05,.74),('k',(.1,2.4,0),(0,4.4,-.1),.76,.60)]+[('k',(math.sin(a)*.55,.75,math.cos(a)*.55),(math.sin(a+.25)*rr,-.10,math.cos(a+.25)*rr),.42,.13) for a,rr in((.5,2.2),(1.5,2.5),(2.5,2.1),(3.5,2.3),(4.4,2.6),(5.5,2.3))]+[('k',(0,3.6,0),(math.sin(a)*rr,yy,math.cos(a)*rr),.40,.20) for a,rr,yy in((.9,2.2,5.0),(2.4,1.9,5.4),(4.0,2.0,5.1),(5.4,2.3,4.9))]
yont(g,KOK,lambda P,N:kar(KB,(sm(-.1,.5,np.sin(np.arctan2(P[:,0],P[:,2])*13+P[:,1]*2.2)),KB2),(sm(.5,-.1,P[:,1])*.7,hx(0x8fb04a))),3000,.22,.075,doku='kabuk',S=.9)
top(g,(0,1.05,.86),1,renk=hx(0x5a3418),n=14,m=8,s=(.40,.55,.16),mat=0); [top(g,(s*.155,1.18,.99),1,renk=SIC,n=9,m=6,mat=1,s=(.075,.09,.05)) for s in(-1,1)]
YK0,YK1=hx(0x3f8a2e),hx(0xa8de58)
def tac(g,B,yap=44,k0=YK0,k1=YK1): [yaprakTopu(g,(x,y,z),r,k0*(1-t)+k1*t,k1*(1+t*.2),q,yap,L=.24,n=13,m=8) for x,y,z,r,t in B]
tac(g,[(0,6.5,-.2,1.95,.1),(1.9,5.6,.9,1.25,0),(-1.9,5.6,.8,1.25,0),(1.3,5.7,-1.5,1.3,0),(-1.4,5.8,-1.4,1.3,0),(.2,5.7,1.6,1.2,.05),(0,8.0,-.2,1.2,.35)])
g=yeni('ad_agac2'); tac(g,[(3.0,5.1,.1,1.1,.1),(-3.0,5.2,-.1,1.1,.1),(1.0,7.3,.8,1.1,.25),(-1.1,7.3,.7,1.1,.25)],36); [top(g,A(*c)+d*rr,.13,renk=k,n=7,m=5,mat=2) for c,rr,k in(((0,6.5,-.2),1.98,GUL),((1.9,5.6,.9),1.28,BEYAZ),((-1.9,5.6,.8),1.28,GUL),((0,8.0,-.2),1.2,BEYAZ),((3,5.1,.1),1.1,GUL)) for d in [ (lambda d:A(d[0],abs(d[1])*.55,abs(d[2]) if i%3 else d[2])/np.linalg.norm(d))(q.normal(size=3)) for i in range(9)]]
g=yeni('ad_agac3')
with yerde(g,(0,3.05,1.0)): # ağaç evi: dalların önünde balkonlu kulübe
    g.kutu((0,0,.35),(2.7,.13,1.9),doku='tahta',pah=.02,olcek=1.4); [g.silindir((s*1.1,-1.2,-.35),(s*1.2,-.05,1.0),.09,n=7,doku='kabuk') for s in(-1,1)]; ev(g,1.5,1.0,1.0,'tahta',BEYAZ,'kiremit',hx(0xff8a5a),taban=None,c=(0,.10),y0=.07,ry=.62,n=3,m=3,kulak=True); kapiK(g,(-.32,.07,.62),0,.42,.74); pencere(g,(.36,.55,.62),0,.30,.32,KRM,True)
    for a,b in(((-1.3,1.25),(1.3,1.25)),((-1.3,-.5),(-1.3,1.25)),((1.3,-.5),(1.3,1.25))):
        m=6 if a[1]==b[1] else 4; [g.silindir((a[0]+(b[0]-a[0])*i/m,.05,a[1]+(b[1]-a[1])*i/m),(a[0]+(b[0]-a[0])*i/m,.55,a[1]+(b[1]-a[1])*i/m),.035,n=5,doku='tahta') for i in range(m+1)]; g.silindir((a[0],.56,a[1]),(b[0],.56,b[1]),.045,n=6,doku='tahta')
    bayrakD(g,.62,.10,1.55,1.0,SM,.55,.34)
[g.silindir((.95+s*.20,0,3.05),(.95+s*.20,3.35,2.20),.05,n=6,doku='tahta') for s in(-1,1)]; [g.silindir((.75,.35*i+.2,3.05-.85*(.35*i+.2)/3.35),(1.15,.35*i+.2,3.05-.85*(.35*i+.2)/3.35),.035,n=5,doku='tahta') for i in range(9)]
g=yeni('ad_agac4')
for s in(-1,1):
    x,z=s*3.5,1.9; g.silindir((x,-.2,z),(x,2.1,z),.24,.18,n=9,doku='kabuk'); g.torna((x,2.1,z),[(.75,0),(.78,.08),(.001,.09)],10,doku='tahta'); [g.silindir((x+math.sin(t)*.68,2.15,z+math.cos(t)*.68),(x+math.sin(t)*.68,2.6,z+math.cos(t)*.68),.035,n=5,doku='tahta') for t in np.linspace(0,2*pi,7)[:-1]]; g.halka((x,2.6,z),.68,.03,14,4,doku='halat')
    a,b=A(s*1.35,3.08,1.7),A(s*2.85,2.18,1.85); m=9
    for i in range(m): t=(i+.5)/m; p=a+(b-a)*t-A(0,.35*4*t*(1-t),0); g.kutu(p,(.16,.045,.62),r=(0,0,s*(-.55+.0*t)*(.2+t*.0)),doku='tahta',pah=.01)
    [g.ip(a+A(0,.5*k,dz),b+A(0,.45*k,dz),.35,.022,7) for dz in(-.31,.31) for k in(0,1)]
[g.ip((-2.05+dx,4.7,.95),(-2.05+dx,1.05,1.35),0,.022) for dx in(-.28,.28)] ; g.kutu((-2.05,1.02,1.35),(.72,.06,.30),doku='tahta',pah=.015)
g=yeni('ad_agac5')
for x,y,z in((1.7,3.7,2.2),(-1.6,3.9,2.1),(2.9,3.5,.9),(-2.9,3.6,.7),(.2,4.0,2.8),(3.5,2.9,1.9),(-3.5,2.9,1.9)): g.ip((x,y+.9,z),(x,y+.2,z),0,.012); g.torna((x,y-.14,z),[(.07,0),(.12,.05),(.12,.26),(.05,.33)],8,doku='altin'); top(g,(x,y+.0,z),.125,renk=SIC,n=9,m=7,mat=1)
for i in range(26): a=q.random()*6.3; e_=q.uniform(.3,1.25); rr=2.45*math.cos(e_)+.2; top(g,(math.sin(a)*rr,6.1+math.sin(e_)*2.8,math.cos(a)*rr),.10,renk=hx(0xffe27a),n=6,m=4,mat=1)
[ (g.torna((x,0,z),[(.05,0),(.045,.22)],6,doku='duz',renk=BEYAZ),g.torna((x,.20,z),[(.17,0),(.15,.08),(.07,.15),(.001,.17)],10,doku='duz',renk=k)) for x,z,k in((1.6,2.6,KIR),(1.9,2.9,GUL),(-1.8,2.7,KIR),(-2.6,2.3,TURU),(2.8,1.2,KIR))]
# ================= Büyük Fener (katları üst üste biner)
g=yeni('ad_fener0'); g.torna((0,-.5,0),[(2.0,0),(1.85,.55),(1.6,.62),(1.6,.95),(1.45,1.0),(.001,1.0)],20,doku='tas',renk=BEJ,ux=8); [kaya(g,(math.sin(a)*2.0,.05,math.cos(a)*2.0),.45*q.uniform(.7,1.2),(1,.8,1),hx(0xd8ccb8),.6,9,5,q) for a in(1.0,1.9,2.7,3.6,4.5,5.4)]; [g.kutu((0,.05+.13*i,2.05-.2*i),(1.0,.14,.26),doku='tas',renk=BEJ,pah=.02) for i in range(4)]
FR=lambda y:1.28-.082*y
for i in range(5):
    g=yeni('ad_fener%d'%(i+1)); y=.5+1.25*i; g.torna((0,y,0),[(FR(y-.5),0),(FR(y+.75),1.25)],24,doku='siva',renk=[hx(0xf0404a),BEYAZ][i%2],ux=6,keskin=False); g.halka((0,y+1.24,0),FR(y+.75)+.01,.035,24,4,doku='boyali',renk=KRM)
    if i==0: kemerK(g,(0,y,FR(0)-.02),.62,1.05,0)
    else: a=[0,.9,-.5,.5,0][i]; kemerP(g,(math.sin(a)*FR(y)*.985,y+.35,math.cos(a)*FR(y)*.985),a,.26,.56,SIC)
g=yeni('ad_fenert'); g.torna((0,0,0),[(.92,-.05),(1.20,.10),(1.20,.20),(.78,.20)],22,doku='tas',renk=BEJ,ux=6); [g.silindir((math.sin(a)*1.10,.2,math.cos(a)*1.10),(math.sin(a)*1.10,.62,math.cos(a)*1.10),.028,n=5,doku='metal') for a in np.linspace(0,2*pi,13)[:-1]]; g.halka((0,.62,0),1.10,.035,24,4,doku='altin'); g.torna((0,.2,0),[(.62,0),(.62,.22)],14,doku='siva',renk=BEYAZ); top(g,(0,.85,0),.34,renk=hx(0xfff0a8),n=14,m=10,mat=1); [g.silindir((math.sin(a)*.60,.4,math.cos(a)*.60),(math.sin(a)*.60,1.35,math.cos(a)*.60),.035,n=5,doku='altin') for a in np.linspace(0,2*pi,9)[:-1]]; g.torna((0,1.33,0),[(.82,0),(.80,.08),(.50,.38),(.16,.60),(.001,.64)],22,doku='boyali',renk=hx(0xe03a44),ux=3,keskin=False); g.torna((0,1.92,0),[(.05,0),(.09,.07),(.05,.14),(.001,.16)],8,doku='altin')
g=yeni('ad_fenerk'); heykel(g,(0,1.94,0),.95)
# ================= Cam Sera
CB=hx(0xc8ead8)
def sekiz(r,y,k=0): return [A(math.sin(a+k)*r,y,math.cos(a+k)*r) for a in np.arange(8)*pi/4+pi/8]
KB_=[(2.45,2.35),(2.30,3.05),(1.85,3.70),(1.15,4.15),(.45,4.35)]
g=yeni('ad_sera1'); P0,P1=sekiz(2.5,.0),sekiz(2.5,2.35)
g.torna((0,-.25,0),[(2.95,0),(2.95,.32),(2.7,.36),(.001,.36)],8,r=(0,pi/8,0),doku='tas',renk=BEJ,ux=8)
for i in range(8):
    a,b=P0[i],P0[(i+1)%8]; m=(a+b)/2; an=math.atan2(m[0],m[2]); l=np.linalg.norm(b-a)
    if i!=7: g.kutu((m[0],.36,m[2]),(l,.52,.16),r=(0,an,0),doku='tugla',renk=hx(0xffb898),pah=.02)
    g.silindir(P0[i],P1[i],.065,n=6,doku='boyali',renk=CB); g.silindir(P1[i],P1[(i+1)%8],.07,n=6,doku='boyali',renk=CB)
    if i!=7: g.silindir(a*A(1,0,1)+(b-a)*.5+A(0,.6,0),a*A(1,0,1)+(b-a)*.5+A(0,2.35,0),.03,n=4,doku='boyali',renk=CB); g.silindir(a+A(0,1.5,0),b+A(0,1.5,0),.03,n=4,doku='boyali',renk=CB)
    S_=[sekiz(r,y)[i] for r,y in KB_]; [g.silindir(u,v,.045,n=5,doku='boyali',renk=CB,kapak=False) for u,v in zip(S_[:-1],S_[1:])]
[ [g.silindir(sekiz(r,y)[i],sekiz(r,y)[(i+1)%8],.032,n=4,doku='boyali',renk=CB,kapak=False) for i in range(8)] for r,y in KB_[1:]]
g.torna((0,4.32,0),[(.50,0),(.46,.32),(.56,.36),(.40,.60),(.12,.80),(.001,.84)],12,doku='altin',keskin=False); m=(P0[7]+P0[0])/2; an=math.atan2(m[0],m[2])
with yerde(g,(m[0],.1,m[2]),an): [g.kutu((s*.50,.80,.03),(.09,1.6,.10),doku='boyali',renk=BEYAZ,pah=.01) for s in(-1,1)]; g.halka((0,1.6,.03),.50,.05,14,5,rot_=(-pi/2,0,0),doku='boyali',ay=.5); g.kutu((0,.05,.3),(1.2,.12,.5),doku='tas',renk=BEJ,pah=.02); [g.kutu((s*.24,.82,.0),(.05,1.5,.05),doku='boyali',renk=CB,pah=0) for s in(-1,1)]
g=yeni('ad_seracam')
for i in range(8):
    a,b=P0[i],P0[(i+1)%8]; n_=(a+b)/2; 
    if i!=7: g.ek([a+A(0,.6,0),b+A(0,.6,0),b+A(0,2.35,0),a+A(0,2.35,0)],[n_]*4,[(0,0),(1,0),(1,1),(0,1)],[(0,1,2),(0,2,3)],'duz',BEYAZ,2)
    for (r,y),(r2,y2) in zip(KB_[:-1],KB_[1:]): u=[sekiz(r,y)[i],sekiz(r,y)[(i+1)%8],sekiz(r2,y2)[(i+1)%8],sekiz(r2,y2)[i]]; g.ek(u,[n_/2.4+A(0,(y-2)*.8,0)]*4,[(0,0),(1,0),(1,1),(0,1)],[(0,1,2),(0,2,3)],'duz',BEYAZ,2)
def yatak(g,x,z,w,d,a,y=0,n_=9):
    with yerde(g,(x,y,z),a):
        g.kutu((0,.13,0),(w,.26,d),doku='tugla',renk=hx(0xffc0a0),pah=.03); g.kutu((0,.25,0),(w-.16,.06,d-.16),doku='toprak',pah=.01)
        for i in range(n_): xx,zz=(((i+.5)/n_)-.5)*(w-.3),(q.random()-.5)*(d-.35); cicek(g,xx,zz,.26,q.uniform(.25,.5),CIC[(i+int(w*10))%5]); (i%3==0) and ot(g,xx+.1,zz,6,.34,hx(0x7cc23e),q,.26)
def egz(g,x,z,k,o=1,y=.1): # iri tropik çiçek
    for i in range(7): a=i*.9; g.yuzey(lambda u,v:(x+math.sin(a+(u-.5)*.5*(1-v))*(.75*v)*o,y+(.75*math.sin(v*2.0)+.02)*o,z+math.cos(a+(u-.5)*.5*(1-v))*(.75*v)*o),2,4,'yosun',hx(0x4aa04a)*(1+.1*(i%3)))
    top(g,(x,y+.86*o,z),.10*o,renk=SARI,n=7,m=5); [top(g,(x+math.sin(a)*.20*o,y+.86*o,z+math.cos(a)*.20*o),1,renk=k,n=7,m=5,s=(.10*o,.045*o,.17*o),R=(-.35,a,0)) for a in np.arange(6)*pi/3]; g.silindir((x,y,z),(x,y+.85*o,z),.03,n=5,doku='yosun',renk=hx(0x5fae3c))
g=yeni('ad_sera2'); [egz(g,x,z,k,o) for x,z,k,o in((1.2,.9,hx(0xff5a9a),1.25),(-1.3,.8,TURU,1.2),(0,-1.2,MOR,1.5),(1.5,-.7,SARI,1.1),(-1.5,-.8,hx(0xff5a6a),1.3))]; palmiye(g,.1,-.2,.1,2.5,q)
g=yeni('ad_sera3'); yatak(g,2.55,2.35,2.0,.75,.785); yatak(g,-2.55,2.35,2.0,.75,-.785)
g=yeni('ad_sera4'); yatak(g,3.6,-.2,2.2,.8,pi/2); yatak(g,-3.6,-.2,2.2,.8,pi/2); palmiye(g,3.4,-2.2,-.1,2.7,q); [egz(g,s*3.7,1.7,k,.9,0) for s,k in((1,GUL),(-1,MOR))]
g=yeni('ad_sera5'); [ (g.torna((s*1.35,.0,3.55),[(.30,0),(.36,.34),(.30,.36),(.001,.34)],12,doku='altin'),yaprakTopu(g,(s*1.35,.72,3.55),.36,YK0,YK1,q,14,s=(1,1,1),n=10,m=7),yaprakTopu(g,(s*1.35,1.22,3.55),.26,YK0,YK1,q,10,s=(1,1,1)),[yaprakTopu(g,(s*1.35+t*.17,1.48,3.55),.10,YK0,YK1,q,3,s=(1,1.2,.7)) for t in(-1,1)]) for s in(-1,1)]; heykel(g,(0,5.05,0),.42)
# ================= Eski Tersane: karada büyüyen gemi (burnu +x)
def ist(t): a=abs(t); w=1.18*(1-a**2.4)**.62 if t>0 else 1.18*(1-.42*a**3); return w,.62+.95*(a**3.2 if t>0 else .55*a**3),1.95+.62*t*t+(.45*sm(-.45,-.95,A(t)).item() if t<0 else 0)
def nk(t,v,s): w,ky,ty=ist(t); f=math.sin(v*pi/2)**.72; return A(t*3.35+(.55*v if t>.9 else 0)*sm(.9,1,A(t)).item(),ky+(ty-ky)*(1-math.cos(v*pi/2))**.9,s*w*f)
g=yeni('ad_tersane1'); TT=np.linspace(-1,1,13); KOYU=hx(0xe0a070)
P=[nk(t,0,1) for t in TT]; [g.silindir(a,b,.11,n=6,doku='koyu',renk=KOYU) for a,b in zip(P[:-1],P[1:])]
for t in TT[:-1]:
    for s in(-1,1): R_=[nk(t,v,s) for v in np.linspace(0,1,6)]; [g.silindir(a,b,.06,n=5,doku='tahta',kapak=False) for a,b in zip(R_[:-1],R_[1:])]
for x in(-2.2,-.7,.8,2.2): g.kutu((x,.28,0),(.30,.56,2.0),doku='koyu',pah=.03); [g.kutu((x,.75,s*1.05),(.18,1.3,.16),r=(-s*.32,0,0),doku='koyu',pah=.02) for s in(-1,1)]
for i in range(7): tomruk(g,(-1.4+(i%4)*.0-1.2,.14+.24*(i>3)+.0,2.25+.28*(i%4)+(.14 if i>3 else 0)),(1.0-1.2,.14+.24*(i>3),2.25+.28*(i%4)+(.14 if i>3 else 0)),.13)
[g.kutu((2.2,.07+.09*i,2.5),(2.0,.08,.9-.1*(i%2)),r=(0,.12*(i%3)-.1,0),doku='tahta',pah=.01) for i in range(5)]; sandikci(g,3.6,1.9,.55,a=.4); fici(g,-3.5,1.8,0,.9)
with yerde(g,(3.4,0,.9),.5): cekic(g,.4) if False else None
def yuz_(g,v0,v1,doku,k,kal=.05,m=22,nv=5):
    for s in(-1,1): g.yuzey(lambda u,v:tuple(nk(u*2-1,v0+(v1-v0)*v,s)*A(1,1,1+kal)),m,nv,doku,k,2,uv=lambda a,b:(abs((a*6)%2-1),b))
g=yeni('ad_tersane2'); yuz_(g,.02,.62,'tahta',KH)
g=yeni('ad_tersane3'); yuz_(g,.62,1.0,'tahta',hx(0xffca94)); [ [g.silindir(nk(a,1,s)*A(1,1,1.05),nk(b,1,s)*A(1,1,1.05),.075,n=6,doku='koyu',renk=KOYU) for a,b in zip(TT[:-1],TT[1:])] for s in(-1,1)]
g.yuzey(lambda u,v:((u*2-1)*3.2,1.62+.30*(u*2-1)**2,(v*2-1)*ist((u*2-1)*.97)[0]*.90),14,2,'tahta',BEYAZ,2,uv=lambda a,b:(abs((a*4)%2-1),b)); w=ist(-1)[0]; g.kutu((-3.36,1.85,0),(.10,1.9,w*1.75),doku='tahta',pah=.03); [g.torna((-3.42,2.25,s*.32),[(.19,0),(.001,.02)],10,r=(0,0,pi/2),doku='duz',renk=SIC,mat=1) for s in(-1,1)]; g.kutu((-2.55,2.75,0),(1.5,.09,1.75),doku='tahta',pah=.02); g.kutu((-2.45,2.25,0),(1.2,1.0,1.4),doku='tahta',pah=.03); kapiK(g,(-1.84,1.78,0),pi/2,.44,.78)
g=yeni('ad_tersane4'); g.silindir((.3,1.6,0),(.3,6.6,0),.13,.08,n=9,doku='koyu',renk=KOYU); g.silindir((3.2,2.4,0),(4.7,3.3,0),.09,.05,n=7,doku='koyu',renk=KOYU); [g.silindir((.36,y,-w_),(.36,y,w_),.07,n=7,doku='koyu',renk=KOYU) for y,w_ in((5.9,1.35),(3.1,1.75))]
g.yuzey(lambda u,v:(.42+.55*math.sin(v*pi)*(.5+.5*math.sin(u*pi)),5.85-2.7*v,(u*2-1)*(1.28+.38*v)),10,7,'kumas',hx(0xfff2dc)); [g.ip((.3,6.3,0),p,0,.018) for p in((4.6,3.25,0),(-3.0,3.0,.7),(-3.0,3.0,-.7),(.1,2.0,1.15),(.1,2.0,-1.15))]
for dy,dz,ry_,rz_ in((0,0,.30,.36),(.46,-.42,.13,.12),(.60,-.14,.14,.12),(.60,.14,.14,.12),(.46,.42,.13,.12)): top(g,(.97,4.45+dy,dz),1,renk=hx(0xf07a4a),n=12,m=6,s=(.03,ry_,rz_),mat=2)
g=yeni('ad_tersane5'); [g.yuzey(lambda u,v:tuple(nk(u*2-1,.70+.12*v,s)*A(1,1,1.075)),22,1,'boyali',MAV,2) for s in(-1,1)]; [ [g.silindir(nk(a,.83,s)*A(1,1,1.08),nk(b,.83,s)*A(1,1,1.08),.035,n=4,doku='altin',kapak=False) for a,b in zip(TT[:-1],TT[1:])] for s in(-1,1)]; heykel(g,(3.55,2.62,0),.72,pi/2); bayrakD(g,.3,0,6.5,.8,KIR,.8,.45); [ (g.silindir((-3.2,2.8,s*.7),(-3.2,3.35,s*.7),.03,n=5,doku='altin'),top(g,(-3.2,3.45,s*.7),.12,renk=SIC,n=8,m=6,mat=1)) for s in(-1,1)]
# ================= yapım iskelesi (0. seviye)
g=yeni('ad_iskele'); g.torna((0,-.3,0),[(2.2,0),(2.2,.42),(2.05,.48),(.001,.48)],18,doku='tas',renk=BEJ,ux=8); [g.silindir((x,.1,z),(x,2.7,z),.07,n=6,doku='tahta') for x in(-1.5,1.5) for z in(-1.3,1.3)]; [g.kutu((0,y,z),(3.4,.08,.45),doku='tahta',pah=.01) for y,z in((1.35,1.3),(2.45,1.3),(1.35,-1.3))]; [g.silindir((s*1.5,.2,1.32),(-s*1.5,1.3,1.32),.045,n=5,doku='tahta') for s in(-1,1)]; g.kutu((0,.5,-.1),(2.0,.6,1.5),doku='tugla',renk=hx(0xffc8a8),pah=.03); g.kutu((-.5,.95,-.1),(.9,.35,1.5),doku='tugla',renk=hx(0xffc8a8),pah=.03); [g.kutu((2.6+.0*i,.1+.17*(i//3),1.0+.36*(i%3)),(.6,.16,.32),r=(0,.1*(i%2),0),doku='tugla',pah=.02) for i in range(6)]; sandikci(g,-2.6,1.2,.6,a=.3); [g.silindir((-.95,.2,1.75),(-.95,3.05,1.45),.045,n=5,doku='tahta') for _ in(0,)]; [g.silindir((.55+s*.2,.1,1.95),(.55+s*.2,2.6,1.5),.04,n=5,doku='tahta') for s in(-1,1)]; [g.silindir((.35,.3*i+.3,1.95-.18*(.3*i+.3)),(.75,.3*i+.3,1.95-.18*(.3*i+.3)),.03,n=4,doku='tahta') for i in range(7)]
g.kutu((0,2.05,1.60),(1.2,.62,.08),doku='tahta',pah=.03); [top(g,(dx,2.05+dy,1.65),1,renk=KRM,n=9,m=5,s=(rx,ry,.02)) for dx,dy,rx,ry in((0,-.07,.13,.11),(-.15,.08,.05,.065),(-.05,.14,.05,.07),(.05,.14,.05,.07),(.15,.08,.05,.065))]
# ================= iskele, kayık, değirmen, şemsiye, pano, balon, denizkabuğu
g=yeni('ad_dok'); y=.78
for i in range(26): g.kutu((q.uniform(-.03,.03),y,i*.34),(2.1*q.uniform(.96,1.04),.09,.31),doku='tahta',renk=tj(BEYAZ,.08),pah=.015)
for i in range(6):
    for s in(-1,1): g.silindir((s*1.0,-1.8,.2+i*1.65),(s*1.0,y+.45,.2+i*1.65),.11,n=8,doku='kabuk'); g.halka((s*1.0,y+.22,.2+i*1.65),.12,.03,10,4)
for i in range(5):
    for s in(-1,1): g.ip((s*1.0,y+.36,.2+i*1.65),(s*1.0,y+.36,1.85+i*1.65),.10,.02,5)
g.kutu((0,y,9.3),(3.6,.10,1.5),doku='tahta',pah=.02,olcek=1.4); [g.silindir((s*1.65,-1.8,zz),(s*1.65,y+.4,zz),.11,n=8,doku='kabuk') for s in(-1,1) for zz in(8.7,9.95)]; [ (g.torna((s*1.5,y+.05,9.85),[(.10,0),(.05,.1),(.045,1.5),(.09,1.55)],8,doku='metal'),top(g,(s*1.5,y+1.78,9.85),.15,renk=SIC,n=9,m=7,mat=1),g.torna((s*1.5,y+1.9,9.85),[(.16,0),(.001,.14)],8,doku='metal')) for s in(-1,1)]; sandikci(g,1.2,9.0,.42,y+.05,.2); fici(g,-1.3,9.1,y+.05,.75); halkaCan(g,(1.02,y+.2,4.4),pi/2,.2)
g=yeni('ad_kayik')
def kn(t,v,s): a=abs(t); w=.62*(1-a**2.6)**.7+.02; return A(s*w*math.sin(v*pi/2)**.8,.02+.30*a**3+(.52+.20*t*t-.30*a**3)*(1-math.cos(v*pi/2))**.9,t*1.6)
[g.yuzey(lambda u,v,s=s:tuple(kn(u*2-1,v,s)),14,4,'tahta',KH,2) for s in(-1,1)]; T2=np.linspace(-1,1,11); [ [g.silindir(kn(a,1,s),kn(b,1,s),.045,n=5,doku='boyali',renk=MAV) for a,b in zip(T2[:-1],T2[1:])] for s in(-1,1)]; g.yuzey(lambda u,v:((v*2-1)*.5*(1-abs(u*2-1)**3),.20,(u*2-1)*1.3),8,2,'tahta',BEYAZ,2); [g.kutu((0,.42,zz),(1.0,.05,.26),doku='tahta',pah=.01) for zz in(-.7,.55)]; g.silindir((0,.2,.1),(0,3.0,.1),.055,.035,n=7,doku='koyu'); g.silindir((0,.85,.1),(0,.85,-1.45),.035,n=5,doku='koyu'); g.yuzey(lambda u,v:(.22*math.sin(v*pi*.9)*math.sin(u*pi)+.02,.92+1.95*u,.08-1.45*v*(1-u)),8,5,'kumas',hx(0xfff2dc)); bayrakD(g,0,.1,2.95,.35,KIR,.35,.2,pi/2)
g=yeni('ad_degirmen'); g.torna((0,-.3,0),[(1.75,0),(1.7,.5),(1.5,.6)],16,doku='tas',renk=BEJ,ux=8); g.torna((0,.2,0),[(1.42,0),(1.02,3.4)],16,doku='siva',renk=hx(0xfff2dc),ux=6,keskin=False); g.halka((0,3.6,0),1.05,.09,18,5,doku='koyu',renk=KH); g.torna((0,3.6,0),[(1.28,0),(1.10,.35),(.62,.95),(.001,1.35)],16,doku='kiremit',renk=hx(0xd98a50),ux=4,keskin=False); kemerK(g,(0,.25,1.38),.6,1.15,0); kemerP(g,(0,2.2,1.17),0,.30,.62,SIC); g.silindir((0,3.75,.8),(0,3.75,1.75),.12,n=8,doku='koyu'); [cicek(g,s*1.1+dx,1.5,0.05,.3,k) for s in(-1,1) for dx,k in((0,GUL),(.2,SARI),(.4,MOR))]
g=yeni('ad_kanat'); top(g,(0,0,.05),.17,'altin',n=10,m=7)
for i in range(4):
    with yerde(g,(0,0,0),0,1,0,i*pi/2): g.silindir((0,0,0),(0,2.35,0),.05,.035,n=5,doku='koyu'); [g.silindir((-.02,.5+.36*k,.0),(.55,.5+.36*k,.0),.02,n=4,doku='koyu') for k in range(6)]; g.silindir((.55,.5,0),(.55,2.3,0),.025,n=4,doku='koyu'); g.yuzey(lambda u,v:(.03+.50*u,.52+1.75*v,.03+.05*math.sin(u*pi)),3,5,'kumas',[KIR,BEYAZ][i%2])
g=yeni('ad_semsiye'); g.silindir((0,-.1,0),(.12,2.0,0),.035,n=6,doku='boyali')
for i in range(10): a=i*pi/5; g.yuzey(lambda u,v:(.12+math.sin(a+u*pi/5)*1.25*v,2.02-.42*v**1.7,math.cos(a+u*pi/5)*1.25*v),2,5,'kumas',[KIR,BEYAZ][i%2])
g.kutu((.9,.03,.75),(.72,.03,1.5),r=(0,.25,0),doku='kumas',renk=hx(0x5ab8f0),pah=.005); [g.kutu((.9+math.sin(.25)*k,.05,.75+math.cos(.25)*k),(.72,.012,.13),r=(0,.25,0),doku='kumas',renk=BEYAZ,pah=0) for k in(-.5,0,.5)]; top(g,(-.75,.17,.9),.18,renk=TURU,n=12,m=8); g.torna((-1.2,0,.2),[(.30,0),(.22,.28),(.24,.34),(.20,.34),(.001,.33)],10,doku='kum',renk=hx(0xffe0a0)); [g.torna((-1.2+math.sin(a)*.30,.0,.2+math.cos(a)*.30),[(.10,0),(.08,.36),(.001,.50)],7,doku='kum',renk=hx(0xffd890)) for a in(.5,2.1,3.7,5.2)]
g=yeni('ad_pano'); [g.silindir((s*.85,0,0),(s*.85,2.1,0),.08,n=7,doku='koyu',renk=KH) for s in(-1,1)]; g.kutu((0,1.25,0),(1.75,1.15,.10),doku='tahta',pah=.03); catiP(g,2.2,.36,2.0,0,2.35,1,'kiremit',MAV,0,0,2,4,.6); catiP(g,2.2,.36,2.0,0,2.35,-1,'kiremit',MAV,0,0,2,4,.6); [g.kutu((x,yy,.065),(.42,.52,.015),r=(0,0,r_),doku='duz',renk=k,pah=0) for x,yy,r_,k in((-.52,1.32,.06,hx(0xfff6d8)),(0,1.22,-.05,hx(0xe8f6ff)),(.52,1.33,.04,hx(0xffeef0)))]; [top(g,(x,yy,.085),.035,renk=KIR,n=6,m=4) for x,yy in((-.52,1.54),(0,1.44),(.52,1.55))]; [g.kutu((x,yy-.05*k,.078),(.26,.022,.004),doku='duz',renk=hx(0x9a7a5a),pah=0) for x,yy in((-.52,1.36),(0,1.26),(.52,1.37)) for k in range(4)]
g=yeni('ad_balon')
PR=[(.20,0),(.42,.28),(.92,.95),(1.22,1.55),(1.28,2.0),(1.12,2.5),(.72,2.88),(.25,3.04),(.001,3.06)]
def bal(u,v): k=v*(len(PR)-1); i=min(int(k),len(PR)-2); f=k-i; r=PR[i][0]*(1-f)+PR[i+1][0]*f; y=PR[i][1]*(1-f)+PR[i+1][1]*f; return r*(1+.045*math.cos(u*pi)**2),y
for d in range(12):
    if d%2==0: g.yuzey(lambda u,v:(math.sin((d+u)*pi/6)*bal(u,v)[0],bal(u,v)[1],math.cos((d+u)*pi/6)*bal(u,v)[0]),3,16,'kumas',BEYAZ,2)
g=yeni('ad_balon2')
for d in range(12):
    if d%2: g.yuzey(lambda u,v:(math.sin((d+u)*pi/6)*bal(u,v)[0],bal(u,v)[1],math.cos((d+u)*pi/6)*bal(u,v)[0]),3,16,'kumas',hx(0xfff4dc),2)
g.halka((0,0,0),.21,.035,14,4,doku='altin'); [g.ip((math.sin(a)*.2,0,math.cos(a)*.2),(math.sin(a)*.30,-.85,math.cos(a)*.30),0,.014) for a in np.arange(4)*pi/2+pi/4]; g.torna((0,-1.35,0),[(.001,0),(.28,0),(.36,.48),(.30,.48),(.26,.10),(.001,.08)],12,doku='orgu',ux=5); g.halka((0,-.86,0),.35,.045,14,5,doku='halat'); g.torna((0,-.35,0),[(.05,0),(.08,.05),(.05,.16)],7,doku='altin'); top(g,(0,-.12,0),.07,renk=hx(0xffb040),n=7,m=5,mat=1,s=(1,1.7,1))
g=yeni('ad_kabuk')
for i in range(7): a=-1.05+i*.35; g.silindir((0,.05,.0),(math.sin(a)*.26,.12+.02*(i%2),-.0-math.cos(a)*.26+.05),.03,.062,n=6,doku='duz',renk=[hx(0xffb0c0),hx(0xffe0d0)][i%2]); top(g,(math.sin(a)*.27,.12,-math.cos(a)*.27+.05),.062,renk=[hx(0xffb0c0),hx(0xffe0d0)][i%2],n=7,m=5)
top(g,(0,.13,-.02),.07,renk=BEYAZ*1.0,n=9,m=7)
g=yeni('ad_palmiye'); palmiye(g,0,0,-.1,3.3,q); [kaya(g,(math.sin(a)*.38,.02,math.cos(a)*.38),.16,(1,.7,1),hx(0xf0e4cc),.2,6,4,q) for a in(.4,2.5,4.4)]
g=yeni('ad_cicek'); [cicek(g,math.sin(i*2.4)*.16*math.sqrt(i+.3)*1.3,math.cos(i*2.4)*.16*math.sqrt(i+.3)*1.3,0,q.uniform(.22,.40),CIC[i%5]) for i in range(9)]; [ot(g,math.sin(a)*.3,math.cos(a)*.3,5,.24,hx(0x7cc23e),q) for a in(0,2,4)]
cikis(L,'/home/claude/work/liman3d/ada')
