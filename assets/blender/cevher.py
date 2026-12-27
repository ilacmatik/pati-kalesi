from yapi import *
L=[]; q=np.random.default_rng(5); GR=[hx(0xe8e2d8),hx(0xd0cac0),hx(0xf4ece0)]
def ray(g,a,b,en=.42):
    a,b=A(*a),A(*b); d=b-a; l=np.linalg.norm(d); u=d/l; s=A(u[2],0,-u[0])
    [g.silindir(a+s*k*en/2+A(0,.09,0),b+s*k*en/2+A(0,.09,0),.022,n=4,doku='celik',renk=hx(0xb0a8a0)) for k in(-1,1)]
    n=int(l/.24); [g.kutu(a+u*(l*(i+.5)/n)+A(0,.04,0),(en+.18,.05,.10),r=(0,math.atan2(u[0],u[2]),0),doku='koyu',pah=.008) for i in range(n)]
def vagon(g,p,a,yuk,k=hx(0x8a94a8)):
    with yerde(g,p,a):
        V=[(-.26,.24,-.32),(.26,.24,-.32),(.26,.24,.32),(-.26,.24,.32)]; g.kutu((0,.22,0),(.46,.08,.62),doku='metal',pah=.015)
        for s in(-1,1): g.kutu((s*.285,.42,0),(.05,.38,.72),r=(0,0,-s*.16),doku='boyali',renk=k,pah=.012); g.kutu((0,.42,s*.36),(.56,.38,.05),r=(s*.12,0,0),doku='boyali',renk=k,pah=.012); [g.silindir((s*.20,.12,z),(s*.27,.12,z),.115,n=10,doku='metal') for z in(-.2,.2)]
        for y in(.30,.58): g.kutu((0,y,.385+.02*(y>.4)),(.60,.04,.02),doku='metal',pah=0)
        yuk(g)
# taş ocağı
g=Ag('tasocagi')
for x,z,r,s in((-.55,-1.0,.95,(1.1,1.05,.8)),(.55,-1.05,.85,(1,1.25,.8)),(-1.25,-.55,.62,(1,.9,1)),(1.3,-.65,.58,(1,.85,1)),(0,-.6,.6,(1.1,.7,.9)),(-1.35,.35,.36,(1,.8,1))): kaya(g,(x,r*.42,z),r,s,GR[int(abs(x*3))%3],.55,14,8,q)
for x,y,z,a in((-.55,.16,.35,.2),(-.05,.16,.42,-.1),(-.32,.46,.38,.1),(.45,.14,.10,.4)): g.kutu((x,y,z),(.46,.29,.36),r=(0,a,0),doku='kaya',renk=hx(0xfff4e6),pah=.03)
ray(g,(1.35,0,1.65),(.95,0,-.1)); vagon(g,(1.24,.02,1.15),.225,lambda g:[kaya(g,(q.uniform(-.13,.13),.62+.06*(i%2),q.uniform(-.2,.2)),.14,(1,.9,1),GR[i%3],0,7,4,q) for i in range(6)])
g.silindir((-1.1,0,.75),(-1.1,1.75,.60),.06,n=6,doku='koyu'); g.silindir((-1.15,1.72,.35),(-.40,1.95,.75),.045,n=6,doku='koyu'); g.silindir((-1.1,1.1,.68),(-.65,1.85,.62),.03,n=5,doku='koyu'); g.ip((-.42,1.93,.74),(-.42,1.05,.74),r=.012); g.kutu((-.42,.90,.74),(.34,.24,.28),r=(0,.3,0),doku='kaya',renk=hx(0xfff4e6),pah=.03); g.ip((-.42,1.07,.74),(-.56,1.0,.80),r=.01)
def kazma(g,p,a,o=1): 
    with yerde(g,p,0,o,0,a): g.silindir((0,0,0),(0,.75,0),.026,n=6,doku='tahta'); P=[A(-.24,.66,0),A(0,.76,0),A(.24,.66,0)]; [g.silindir(u,v,r0,r1,n=5,doku='celik') for u,v,r0,r1 in((P[0],P[1],.012,.045),(P[1],P[2],.045,.012))]
kazma(g,(-1.25,0,1.15),-.35); kazma(g,(.15,.55,.12),2.6,.9); [kaya(g,(q.uniform(-1.4,.8),.03,q.uniform(.6,1.4)),q.uniform(.06,.13),(1,.8,1),GR[i%3],0,7,4,q) for i in range(9)]; ot(g,-1.6,.8); ot(g,1.7,.2); L.append(tek(g))
# maden girişi ortak
def giris(g,k,lam,kr=None,ic=BEYAZ*.05):
    g.kutu((0,.62,-.62),(1.05,1.10,.10),doku='duz',renk=ic,pah=0)
    for s in(-1,1): g.silindir((s*.60,0,-.50),(s*.52,1.22,-.50),.10,.09,n=8,doku='kabuk',renk=k); g.silindir((s*.60,.86,-.50),(s*.30,1.22,-.50),.05,n=6,doku='koyu')
    g.silindir((-.78,1.26,-.50),(.78,1.26,-.50),.11,n=8,doku='kabuk',renk=k); g.silindir((-.42,1.12,-.38),(-.42,.98,-.38),.012,n=4,doku='metal'); g.torna((-.42,.78,-.38),[(.06,0),(.08,.10),(.06,.18)],8,doku='duz',renk=lam,mat=1); g.torna((-.42,.95,-.38),[(.09,0),(.03,.06)],8,doku='metal')
g=Ag('demir'); DM=[hx(0xa8a6b0),hx(0x8e8c98),hx(0xc0b8b4)]
for x,z,r,s in((-.95,-1.05,.90,(1,1.1,.8)),(.95,-1.05,.88,(1,1.15,.8)),(0,-1.35,1.05,(1.15,1.35,.7)),(-1.35,-.40,.50,(1,.9,1)),(1.40,-.45,.46,(1,.85,1))): kaya(g,(x,r*.42,z),r,s,DM[int(abs(x*2))%3],.25,14,8,q)
kaya(g,(0,1.62,-.85),.62,(1.4,.62,.8),DM[2],.3,12,6,q); giris(g,hx(0xe8c0a0),hx(0xffe08a)); ray(g,(0,0,-.55),(.0,0,.55)); ray(g,(0,0,.5),(.95,0,1.35)); vagon(g,(.80,.02,1.18),.84,lambda g:[g.kutu((q.uniform(-.12,.12),.62+.05*(i%3),q.uniform(-.2,.2)),(.24,.08,.12),r=(0,q.random()*3,0),doku='celik',pah=.015) for i in range(7)],hx(0xd8603a))
g.torna((-1.15,0,.55),[(.48,0),(.44,.35),(.34,.80),(.30,1.15),(.36,1.20),(.36,1.28),(.26,1.28)],14,doku='tugla',ux=4,keskin=False); g.torna((-1.15,1.24,.55),[(.28,0),(.001,.02)],12,doku='duz',renk=hx(0xff8a2a),mat=1); g.kutu((-1.15,.26,.98),(.34,.36,.10),doku='tas',pah=.02); g.kutu((-1.15,.25,1.02),(.22,.24,.08),doku='duz',renk=hx(0xff7a20),pah=0,mat=1); [g.halka((-1.15,y,.55),r,.022,14,4,doku='metal') for y,r in((.35,.45),(.85,.345))]
for i in range(5): g.kutu((-.42+.0*i+(i%2)*.0,.05+.0,1.0),(.01,.01,.01),pah=0) if False else g.kutu((-.45+(i%3)*.0+.17*(i%3)-.1,.06+.10*(i//3),1.25),(.15,.09,.38),doku='celik',pah=.02)
[top(g,(x,y,z),.06,'celik',hx(0xffb890),n=6,m=4) for x,y,z in((-.6,.75,-.5),(.72,.95,-.52),(1.1,.6,-.55),(-1.0,.95,-.6))]; kazma(g,(1.35,0,.15),-.4); L.append(g)
KS=[hx(0x7fe8ff),hx(0xc4a4ff),hx(0xa0f6ff),hx(0xff9ae8)]
def kristal(g,p,h,r,k,rx=0,rz=0,a=0,n=6): 
    with yerde(g,p,a,1,rx,rz): g.torna((0,0,0),[(r*.72,-.05),(r,h*.25),(r*.86,h*.72),(.001,h)],n,doku='kristal',renk=k,mat=1,ux=2)
def obek(g,x,z,o,sd,n=6):
    q=np.random.default_rng(sd); kaya(g,(x,.08*o,z),.42*o,(1.2,.5,1.05),hx(0x9088b0),0,9,5,q)
    for i in range(n): a=i/n*2*pi+q.random(); d=(0 if i==0 else .24)*o; h=(1.25 if i==0 else q.uniform(.45,.85))*o; kristal(g,(x+math.cos(a)*d,.10*o,z+math.sin(a)*d),h,(.17 if i==0 else .11)*o,KS[(sd+i)%3 if i%3 else (sd%2)],math.sin(a)*(.0 if i==0 else .38),-math.cos(a)*(.0 if i==0 else .38),a)
g=Ag('kmaden'); KM=[hx(0x8a84ac),hx(0x746e9a),hx(0x9c94c0)]
for x,z,r,s in((-.95,-1.05,.92,(1,1.1,.8)),(.95,-1.05,.90,(1,1.2,.8)),(0,-1.35,1.08,(1.15,1.35,.7)),(-1.4,-.40,.48,(1,.9,1)),(1.42,-.45,.48,(1,.85,1))): kaya(g,(x,r*.42,z),r,s,KM[int(abs(x*2))%3],0,14,8,q)
kaya(g,(0,1.62,-.85),.62,(1.4,.62,.8),KM[2],0,12,6,q); giris(g,hx(0xd0b0e8),hx(0x9ff0ff),ic=hx(0x3a2a70)*.6); ray(g,(0,0,-.55),(0,0,.95)); vagon(g,(0,.02,.72),0,lambda g:[kristal(g,(dx,.50,dz),h,.09,KS[i%4],rx,rz) for i,(dx,dz,h,rx,rz) in enumerate(((-.12,-.12,.34,-.2,.3),(.12,-.05,.42,.1,-.25),(-.05,.14,.38,.3,.1),(.10,.18,.30,.3,-.3),(0,0,.48,0,0)))],hx(0x9a80d8))
obek(g,1.12,.55,.85,1); obek(g,-1.18,.62,.8,2); [kristal(g,(x,y,z),h,r,KS[i%3],rx,rz) for i,(x,y,z,h,r,rx,rz) in enumerate(((-.85,1.25,-.75,.75,.13,.3,.35),(-1.15,1.0,-.60,.5,.10,.4,.5),(.92,1.35,-.75,.8,.14,.3,-.3),(1.2,1.05,-.6,.5,.1,.4,-.5),(.15,1.92,-.75,.6,.12,.2,-.1),(-.18,1.90,-.72,.45,.09,.25,.25)))]; kazma(g,(-.62,0,1.15),.35); L.append(g)
for i in range(3): g=Ag('kristal%d'%i); obek(g,0,0,1.25,10+i,7); g.M=[np.full(len(m),1) for m in g.M]; L.append(g)
# ==== DAĞLAR ====
from scipy.spatial import HalfspaceIntersection,ConvexHull
def blok(HS,ic,esik): # yarı uzaylardan dışbükey kaya: (üçgenler, normaller), kenarı esikten kısa parçalar
    P=HalfspaceIntersection(np.array(HS),np.array(ic,float)).intersections; h=ConvexHull(P); T=[]
    for s,e in zip(h.simplices,h.equations): t=P[s]; T.append(t if np.cross(t[1]-t[0],t[2]-t[0])@e[:3]>0 else t[::-1])
    out=[]; Q=list(T)
    while Q:
        t=Q.pop(); L=[np.linalg.norm(t[(i+1)%3]-t[i]) for i in range(3)]; i=int(np.argmax(L))
        if L[i]<esik: out.append(t); continue
        m=(t[i]+t[(i+1)%3])/2; Q+=[np.array([t[i],m,t[(i+2)%3]]),np.array([m,t[(i+1)%3],t[(i+2)%3]])]
    return np.array(out)
def dag(g,x0,z0,R,H,sd,k0,k1,kar):
    q=np.random.default_rng(sd); f=q.random(6)*6; T=[]
    def tepe_(dx,dz,h,r):
        HS=[(0,-1,0,-.15)]
        for e0,e1,n_,hh in((40,50,5,1.0),(30,38,7,1.10)):
            for j in range(n_): a=j/n_*2*pi+q.random()*.6; e=math.radians(q.uniform(e0,e1)); n=A(math.cos(a)*math.cos(e),math.sin(e),math.sin(a)*math.cos(e)); HS.append((*n,-(n@A(dx,h*hh*q.uniform(.97,1.06),dz))))
        for j in range(8): a=j/8*2*pi+q.random()*.5; e=math.radians(q.uniform(10,20)); n=A(math.cos(a)*math.cos(e),math.sin(e),math.sin(a)*math.cos(e)); HS.append((*n,-(n@A(dx+math.cos(a)*r*q.uniform(.82,1.0),0,dz+math.sin(a)*r*q.uniform(.82,1.0)))))
        T.append(blok(HS,(dx,h*.25,dz),1.55))
    tepe_(0,0,H,R*.92); a0=q.random()*6
    for i in range(6): a=a0+i*1.05+q.uniform(-.2,.2); d=R*q.uniform(.45,.66); tepe_(math.cos(a)*d,math.sin(a)*d,H*q.uniform(.34,.66),R*q.uniform(.36,.52))
    t=np.concatenate(T); nn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); nn/=np.linalg.norm(nn,axis=1)[:,None]; v=t.reshape(-1,3); y=v[:,1]/H; an=np.arctan2(v[:,2],v[:,0]); sn=.60+.05*np.sin(an*5+f[0])+.04*np.sin(an*9+f[1]); c0=t.mean(1); cy=c0[:,1]/H; ca=np.arctan2(c0[:,2],c0[:,0]); kr=(cy>.56+.05*np.sin(ca*5+f[0])+.05*np.sin(ca*11+f[1]))
    pn=np.repeat(np.round(nn*8).sum(1)*37.7,3); ton=(.93+.10*np.sin(pn))[:,None]; C=(k0*(1-np.clip(y,0,1))[:,None]+k1*np.clip(y,0,1)[:,None])*ton; yo=np.clip((.13-y+.04*np.sin(an*7+f[2]))/.07,0,1)[:,None]*np.clip(np.repeat(nn[:,1],3)*2.4-.2,0,1)[:,None]; C=C*(1-yo)+hx(0x86bc42)*yo
    T0=g.T; g.yer((x0,0,z0)); uv=yuzUV(t,nn,3.4,q); m3=np.repeat(kr,3)
    for sec_,dk,col in((~kr,'kaya',C),(kr,'duz',np.broadcast_to(kar,C.shape)*ton**.4)):
        ii=np.repeat(sec_,3); o=len(g.V)
        if ii.any(): g.ek(v[ii],np.repeat(nn,3,0)[ii],uv[ii],np.arange(ii.sum()).reshape(-1,3),dk,BEYAZ,0); g.C[o]=np.array(col)[ii]
    g.T=T0
g=Ag('daglar'); K0,K1=hx(0xc8b8a4),hx(0xe4dcd4)
for i,(x,z,r,h) in enumerate(((43,51,6.6,9.4),(36,53,5.6,7.3),(46.5,43.5,4.7,6.8),(31,54,4.5,5.2),(40.2,54.5,4.6,6.2))): dag(g,x,z,r,h,40+i,K0,K1,hx(0xf8fcff))
for i in range(22): a=q.random()*6.3; x,z,r=((43,51,6.4),(36,53,5.4),(46.5,43.5,4.5),(31,54,4.3))[i%4]; kaya(g,(x+math.cos(a)*r,.12,z+math.sin(a)*r),q.uniform(.3,.75),(1.1,.85,1),hx(0xd8ccba),.8*(i%2),10,6,q)
with yerde(g,(36,0,46.9),pi): 
    kaya(g,(-1.7,.7,.5),1.25,(1,1.1,.8),K1,.3,12,7,q); kaya(g,(1.7,.7,.5),1.2,(1,1.15,.8),K1,.3,12,7,q); kaya(g,(0,2.1,.7),1.2,(1.5,.6,.8),K1,.5,12,7,q); g.kutu((0,.85,-.05),(1.7,1.6,.1),doku='duz',renk=BEYAZ*.05,pah=0)
    for s in(-1,1): g.silindir((s*.95,0,-.18),(s*.85,1.75,-.18),.13,.12,n=8,doku='kabuk'); 
    g.silindir((-1.2,1.78,-.18),(1.2,1.78,-.18),.14,n=8,doku='kabuk'); g.kutu((0,2.02,-.30),(1.0,.34,.07),doku='tahta',pah=.02); [g.torna((s*.6,1.25,-.35),[(.07,0),(.09,.12),(.07,.2)],8,doku='duz',renk=hx(0xffe08a),mat=1) for s in(-1,1)]; ray(g,(0,0,-.1),(0,0,-2.6),.6)
L.append(g)
g=Ag('kristaldag')
for i,(x,z,r,h) in enumerate(((60,50.5,5.6,7.0),(55.6,54,3.9,5.1),(64,44.5,4.6,6.0))): dag(g,x,z,r,h,60+i,hx(0x7a70a4),hx(0xa89ad8),hx(0xc8f0ff)); [kristal(g,(x+math.cos(a)*r*.86,h*.04,z+math.sin(a)*r*.86),h*.36*q.uniform(.7,1.1),.34*q.uniform(.8,1.1),KS[(i+j)%3],math.sin(a)*.5,-math.cos(a)*.5,a) for j,a in enumerate((.6,2.0,3.3,4.6,5.5))]
with yerde(g,(56,0,46.8),pi):
    kaya(g,(-1.9,.8,.5),1.35,(1,1.1,.8),hx(0x9088c0),0,12,7,q); kaya(g,(1.9,.8,.5),1.3,(1,1.15,.8),hx(0x9088c0),0,12,7,q); kaya(g,(0,2.3,.7),1.3,(1.5,.6,.8),hx(0x9088c0),0,12,7,q); g.kutu((0,.95,-.05),(2.0,1.8,.1),doku='duz',renk=hx(0x5a40a8),pah=0,mat=1); [g.silindir((s*1.05,0,-.18),(s*.95,1.95,-.18),.14,.12,n=8,doku='kabuk',renk=hx(0xd0b0e8)) for s in(-1,1)]; g.silindir((-1.35,1.98,-.18),(1.35,1.98,-.18),.15,n=8,doku='kabuk',renk=hx(0xd0b0e8)); obek(g,-1.9,-.8,1.1,5); obek(g,1.9,-.7,1.0,6)
L.append(g)
cikis(L,'/home/claude/work/liman3d/cevher')
