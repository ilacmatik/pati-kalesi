# v182: Kayıp Zindan: üç salon (taş mahzen, kristal mağara, ateş ocağı), sandık, sunak, kapı. Oyun alanı x -6.5..6.5, z -8..8
from canli import *
q=np.random.default_rng(4); L=[]
MOR=hx(0x4a3f6e); TAS0,TAS1=hx(0xb4accc),hx(0x958db2); ATES=[hx(0xff6a1a),hx(0xffb030),hx(0xffe070)]
def alev(g,p,o=1): [top(g,A(*p)+A(dx,dy,dz)*o,r*o,renk=k,n=8,m=6,mat=1,s=(1,1.8,1)) for dx,dy,dz,r,k in((0,.10,0,.16,ATES[0]),(.05,.17,.05,.10,ATES[1]),(-.04,.24,-.02,.07,ATES[2]))]
def pati(g,x,z,o,k,y=.0,rx=0,doku='altin',kalin=.05):
    with yerde(g,(x,y,z),rx=rx):
        P=[(0,.22,.42,.34)]+[(-.48,-.18,.19,.25),(-.18,-.46,.19,.26),(.18,-.46,.19,.26),(.48,-.18,.19,.25)]
        for px,pz,a,b in P: g.torna((px*o,0,pz*o),[(max(a,b)*o,0),(max(a,b)*o*.86,kalin),(.001,kalin)],16,doku=doku,renk=k)
def mesaleD(g,x,y,z,a): # duvar meşalesi
    with yerde(g,(x,y,z),a): g.kutu((0,0,.03),(.2,.5,.06),doku='metal',pah=.02); g.silindir((0,-.05,.05),(0,.16,.30),.045,n=6,doku='metal'); g.torna((0,.14,.30),[(.06,0),(.16,.20),(.17,.26),(.10,.26)],10,doku='metal',renk=BEYAZ*1.2); alev(g,(0,.40,.30),1.25)
def zemin(g,k0,k1,doku='tas',bos=lambda x,z:False):
    nx,nz=9,17; bx,bz=15/nx,20/12
    for i in range(nx):
        for j in range(nz):
            x=-7.5+(i+.5)*bx; z=-10+(j+.5)*bz
            if bos(x,z): continue
            t=q.random(); g.kutu((x,-.12+q.uniform(-.018,.018),z),(bx-.05,.24,bz-.05),r=(q.normal()*.006,0,q.normal()*.006),doku='siva' if doku=='siva' else 'kaya',renk=(k0*(1-t)+k1*t)*q.uniform(.88,1.08),pah=.045,olcek=2.6)
    g.kutu((0,-.32,4),(15.4,.2,29),doku='duz',renk=k1*.25,pah=0)
def duvarB(g,a,b,h,k,kal=.8,ust=True,n=None): # a-b arasında iri taş bloklu duvar
    a,b=A(a[0],0,a[1]),A(b[0],0,b[1]); d=b-a; Lx=np.linalg.norm(d); e=math.atan2(-d[2],d[0]); sat=max(2,round(h/.72)); hh=h/sat
    with yerde(g,a,e):
        for s in range(sat):
            m=max(1,round(Lx/1.35)); of=.5 if s%2 else 0; xs=[0]+[ (i+of)*Lx/m for i in range(1 if of==0 else 0,m) ]+[Lx]; xs=sorted(set(round(v,3) for v in xs))
            for u,v in zip(xs[:-1],xs[1:]):
                if v-u<.05: continue
                g.kutu(((u+v)/2,(s+.5)*hh,q.uniform(-.03,.03)),(v-u-.03,hh-.03,kal*q.uniform(.94,1.05)),doku='kaya',renk=k*q.uniform(.78,1.08),pah=.05,olcek=2.2)
        if ust: g.kutu((Lx/2,h+.08,0),(Lx+.1,.18,kal+.16),doku='kaya',renk=k*1.15,pah=.05,olcek=2.4)
def sutun(g,x,z,h,k,r=.52,kirik=False):
    g.kutu((x,.14,z),(r*2.7,.28,r*2.7),doku='kaya',renk=k*1.1,pah=.06,olcek=1.8); g.torna((x,.28,z),[(r*1.2,0),(r*1.2,.12),(r*.98,.24)],14,doku='kaya',renk=k*1.05,ux=3)
    n=max(1,round(h/.9)); 
    for i in range(n): g.torna((x+q.normal()*.012,.5+i*(h/n),z+q.normal()*.012),[(r*.96,0),(r,.04),(r*.98,h/n-.05),(r*.92,h/n)],12,r=(0,q.random(),0),doku='kaya',renk=k*q.uniform(.85,1.06),ux=3)
    if kirik: kaya(g,(x,.5+h,z),r*.8,(1,.5,1),k*.9,q=q); [kaya(g,(x+math.cos(a)*r*2.1,.12,z+math.sin(a)*r*2.0),r*q.uniform(.3,.55),(1,.7,1),k*.9,q=q) for a in(.4,2.2,3.6)]
    else: g.torna((x,.5+h,z),[(r*.95,0),(r*1.25,.16)],14,doku='kaya',renk=k*1.1,ux=3); g.kutu((x,.5+h+.27,z),(r*2.6,.24,r*2.6),doku='kaya',renk=k*1.12,pah=.05,olcek=1.8)
def kapiB(g,z,k,kc): # arkadaki büyük mühürlü kapı
    g.torna((0,2.05,z),[(1.75,0),(1.75,.34),(.001,.34)],28,r=(pi/2,0,0),doku='kaya',renk=k*.8,ux=4); g.kutu((0,1.0,z+.20),(3.5,2.1,.38),doku='kaya',renk=k*.8,pah=.03,olcek=2)
    g.halka((0,2.05,z+.30),1.86,.17,28,6,rot_=(-pi/2,0,0),doku='kaya',renk=k*1.3,ay=.5); [g.kutu((s*1.86,1.0,z+.30),(.36,2.1,.36),doku='kaya',renk=k*1.3,pah=.05,olcek=1.6) for s in(-1,1)]
    g.halka((0,1.95,z+.36),1.05,.06,24,5,rot_=(pi/2,0,0),doku='altin'); pati(g,0,z+.35,.95,BEYAZ,1.95,pi/2,'altin',.06); [top(g,(math.cos(a)*1.05,1.95+math.sin(a)*1.05,z+.40),.085,renk=kc,n=8,m=6,mat=1) for a in np.arange(8)/8*2*pi]
def kediHeykel(g,x,z,k,kg,o=1.): # oturan bekçi kedi
    with yerde(g,(x,0,z),0,o):
        g.kutu((0,.35,0),(1.25,.7,1.25),doku='kaya',renk=k*1.1,pah=.07,olcek=1.6); g.kutu((0,.74,0),(1.4,.12,1.4),doku='kaya',renk=k*1.25,pah=.04,olcek=1.6)
        yont(g,[('e',(0,1.15,-.05),(.38,.42,.42)),('k',(0,1.35,.05),(0,1.85,.10),.30,.24),('e',(0,2.18,.14),(.33,.29,.30)),('e',(0,2.08,.36),(.16,.12,.14))]+[('k',(s*.17,2.36,.12),(s*.25,2.70,.10),.11,.02) for s in(-1,1)]+[('k',(s*.17,1.35,.26),(s*.18,.86,.36),.11,.12) for s in(-1,1)]+[('k',(s*.30,1.0,.0),(s*.32,.88,.30),.20,.12) for s in(-1,1)]+[('k',(.30,.90,-.35),(.62,.88,.05),.09,.06)],k*1.35,1500,.07,.05,doku='kaya')
        [top(g,(s*.135,2.21,.405),1,renk=kg,n=9,m=6,mat=1,s=(.062,.045,.03),R=(0,s*.4,0)) for s in(-1,1)]; g.halka((0,1.78,.10),.28,.05,16,5,rot_=(.15,0,0),doku='altin'); top(g,(0,1.70,.40),.08,renk=kg,n=8,m=6,mat=1)
def ortak(g,k,kc,h=4.2):
    duvarB(g,(-7.7,-9.4),(-2.1,-9.4),h,k); duvarB(g,(2.1,-9.4),(7.7,-9.4),h,k); duvarB(g,(-2.2,-9.5),(2.2,-9.5),h+.1,k*.85,.5); kapiB(g,-9.25,k,kc)
    for s in(-1,1): duvarB(g,(s*7.6,-9.0) if s<0 else (7.6,-9.0),(s*7.6,17),2.3,k,.7); kediHeykel(g,s*3.55,-8.35,k,kc,.95)
    for s in(-1,1): sutun(g,s*7.2,-8.9,h-.2,k,.55)
# ---------------- taş mahzen
g=Ag('zn_salon0'); L.append(g); zemin(g,TAS0*.95,TAS1*.85); ortak(g,hx(0x9c94c0),hx(0x5ad0ff))
g.halka((0,.02,0),2.5,.07,40,5,doku='altin',renk=BEYAZ*.8); g.halka((0,.02,0),2.15,.035,36,4,doku='altin',renk=BEYAZ*.7); pati(g,0,0,1.55,BEYAZ*.75,.0,0,'altin',.03)
for s in(-1,1):
    for z in(-4.6,1.2,6.6): mesaleD(g,s*7.22,1.45,z,-s*pi/2)
    mesaleD(g,s*5.6,2.6,-8.98,0)
    for z in(-6.2,4.6): sutun(g,s*6.35,z,1.0 if z>0 else 2.1,hx(0x8a82ac),.42,True)
    g.yuzey(lambda u,v:(s*5.6-.55+1.1*u,3.9-1.9*v,-8.90+.04*math.sin(u*9)),6,4,'kumas',hx(0x7a2f9a)); pati(g,s*5.6,-8.84,.32,BEYAZ,3.1,pi/2,'altin',.02)
for i in range(16): a=q.random()*6.3; x,z=(q.choice([-1,1])*q.uniform(6.2,6.9),q.uniform(-7.5,8)); kaya(g,(x,.05,z),q.uniform(.08,.22),(1,.6,1),TAS0*.9,q=q)
for x,z in((-6.6,-2.2),(6.7,3.0),(6.4,-7.2)): fici(g,x,z,0,1.25); 
sandikci(g,-6.5,7.6,.7); sandikci(g,-5.8,8.0,.55,a=.4)
# ---------------- kristal mağara
g=Ag('zn_salon1'); L.append(g); KM=hx(0x4f6a94); zemin(g,hx(0x93b0dc),hx(0x7590c0)); ortak(g,hx(0x7894c6),hx(0xc08aff))
KR=[hx(0x7fd8ff),hx(0xb48aff),hx(0x7affd8),hx(0xff9ae8)]
def kris(g,x,z,o,k,n=5,y=0):
    for i in range(n): a=q.random()*6.3; e=q.uniform(.1,.42)*(i>0); h=o*q.uniform(.6,1.25)*(1.3 if i==0 else .8); r=h*.17; d=A(math.cos(a)*math.sin(e),math.cos(e),math.sin(a)*math.sin(e)); p=A(x+math.cos(a)*o*.24*(i>0),y-.05,z+math.sin(a)*o*.24*(i>0)); g.silindir(p,p+d*h*.78,r*.8,r,n=6,doku='kristal',renk=k*q.uniform(.85,1.1),mat=1,kapak=False); g.silindir(p+d*h*.78,p+d*h,r,.005,n=6,doku='kristal',renk=k*1.15,mat=1,kapak=False)
for s in(-1,1):
    for z,o,c in((-6.6,1.7,0),(-3.4,1.1,1),(-.6,1.5,3),(2.6,1.2,2),(5.6,1.6,0),(7.8,1.1,1)): kris(g,s*6.95,z+q.normal()*.3,o,KR[(c+(s>0))%4]); kaya(g,(s*6.9,.1,z+.7),q.uniform(.3,.5),(1,.8,1),KM*1.4,q=q)
    kris(g,s*5.7,-8.8,2.0,KR[1 if s>0 else 0],6)
for i in range(10): x=q.uniform(-7,7); kris(g,x,-9.25,q.uniform(.4,.8),KR[i%4],3,4.25)
g.halka((0,.02,0),2.4,.05,36,5,doku='celik',renk=hx(0xa0c8ff)); pati(g,0,0,1.5,hx(0xbfe0ff),.0,0,'celik',.03)
for i in range(22): x,z=q.uniform(-6.6,6.6),q.uniform(-8,8.4); top(g,(x,.0,z),q.uniform(.03,.07),renk=KR[i%4],n=5,m=3,mat=1)
# ---------------- ateş ocağı
g=Ag('zn_salon2'); L.append(g); KA=hx(0x6a4a48); lav=lambda x,z:abs(x)>5.9 and abs(z)<7.4 and (abs(z)>1.3)
zemin(g,hx(0xb08a80),hx(0x8a6660),bos=lav); ortak(g,hx(0xa07a72),hx(0xff8a2a))
for s in(-1,1):
    for z0,z1 in((-7.6,-1.2),(1.2,7.6)):
        n=9; g.yuzey(lambda u,v:(s*5.95+s*1.5*u,-.10+.04*math.sin(u*7+v*20)+.03*math.sin(v*33),z0+(z1-z0)*v),4,18,'kaya',hx(0xff7a1a)*1.25,1)
        for i in range(12): x,z=s*q.uniform(6.1,7.2),q.uniform(z0+.2,z1-.2); g.torna((x,-.09,z),[(q.uniform(.16,.34),0),(q.uniform(.1,.2),.05),(.001,.05)],7,r=(0,q.random()*6,0),doku='kaya',renk=hx(0x4a2a24)); 
        for i in range(8): top(g,(s*q.uniform(6.1,7.2),-.05,q.uniform(z0,z1)),q.uniform(.05,.11),renk=ATES[2],n=6,m=4,mat=1)
        for i in range(7): z=z0+(i+.5)*(z1-z0)/7; g.kutu((s*5.88,.02,z),(.22,.22,(z1-z0)/7-.05),doku='kaya',renk=hx(0x5a4040)*q.uniform(.9,1.2),pah=.04)
    for z in(0,): g.torna((s*6.6,0,z),[(.5,0),(.42,.15),(.26,.25),(.24,.75),(.55,1.0),(.62,1.25),(.5,1.25)],14,doku='metal',renk=BEYAZ*1.1); alev(g,(s*6.6,1.25,z),2.4)
    mesaleD(g,s*5.6,2.6,-8.98,0); g.torna((s*6.3,0,-8.4),[(.45,0),(.40,.6),(.34,.7),(.34,1.0)],12,doku='tugla',ux=3); alev(g,(s*6.3,1.0,-8.4),1.7)
    for y in(1.2,2.2,3.2): g.silindir((s*4.75,y+.3,-8.95),(s*4.75,y-.3,-8.95),.05,n=5,doku='metal'); g.halka((s*4.75,y+.5,-8.93),.11,.03,10,4,rot_=(pi/2,0,0),doku='metal')
g.halka((0,.02,0),2.5,.07,40,5,doku='metal',renk=BEYAZ*1.2); [g.kutu((math.sin(a)*1.75,.005,math.cos(a)*1.75),(.07,.02,1.3),r=(0,a,0),doku='kaya',renk=ATES[0]*1.2,mat=1,pah=0) for a in np.arange(8)/8*2*pi]; pati(g,0,0,1.1,ATES[1]*1.1,.0,0,'duz',.03); g.M[-5*2:]=[np.full(len(m),1) for m in g.M[-5*2:]]
# ---------------- sandık: gövde ve kapak
g=Ag('zn_sandik'); L.append(g); g.kutu((0,.30,0),(1.15,.56,.78),doku='tahta',renk=hx(0xc9803c)*1.5,pah=.04); [g.kutu((x,.30,0),(.12,.60,.84),doku='altin',pah=.02) for x in(-.46,.46)]; g.kutu((0,.06,0),(1.22,.10,.86),doku='altin',pah=.02); g.kutu((0,.56,0),(1.2,.07,.84),doku='altin',pah=.02); g.kutu((0,.585,0),(1.0,.03,.64),doku='altin',renk=BEYAZ*1.2,mat=1,pah=0); [top(g,(q.uniform(-.42,.42),.61,q.uniform(-.25,.25)),q.uniform(.06,.10),'altin',n=7,m=4,s=(1,.5,1)) for _ in range(16)]; [top(g,(x,.66,z),.075,renk=k,n=6,m=4,mat=1) for x,z,k in((-.2,.1,hx(0xff4a6a)),(.22,-.05,hx(0x4ac0ff)),(.02,.18,hx(0x6af08a)))]
g=Ag('zn_kapak'); L.append(g) # menteşe arkada (0,0,0)
for i in range(7): a0,a1=i/7*pi,(i+1)/7*pi; m=(a0+a1)/2; g.kutu((0,math.sin(m)*.36,.39-math.cos(m)*.37),(1.15,.05,.18),r=(-(pi/2-m)+pi,0,0),doku='tahta',renk=hx(0xc9803c)*1.5,pah=.01); [g.kutu((x,math.sin(m)*.385,.39-math.cos(m)*.395),(.12,.05,.20),r=(-(pi/2-m)+pi,0,0),doku='altin',pah=.01) for x in(-.46,.46)]
for s in(-1,1): g.torna((s*.56,0,.39),[(.36,0),(.36,.04),(.001,.04)],14,r=(0,0,-s*pi/2),doku='tahta',renk=hx(0xc9803c)*1.4)
g.kutu((0,.02,.79),(.26,.28,.07),doku='altin',pah=.02); pati(g,0,.82,.10,hx(0xd84a5a),.03,pi/2,'duz',.02)
# ---------------- güç sunağı
g=Ag('zn_sunak'); L.append(g); g.torna((0,0,0),[(.62,0),(.62,.14),(.46,.20),(.30,.32),(.26,.66),(.40,.80),(.50,.92),(.50,1.0),(.36,1.0)],16,doku='kaya',renk=hx(0xa8a0c8),ux=3); g.halka((0,.96,0),.49,.035,20,4,doku='altin'); g.halka((0,.17,0),.55,.03,20,4,doku='altin'); g.torna((0,1.0,0),[(.36,0),(.001,.02)],14,doku='duz',renk=hx(0x9adfff),mat=1)
# ---------------- mermiler ve parçalar
g=Ag('zn_kemik'); L.append(g); balik(g,(0,0,0),(0,pi/2,0),hx(0xe8e0d0),1.6)
g=Ag('zn_kure'); L.append(g); top(g,(0,0,0),.16,renk=BEYAZ*1.2,n=12,m=8,mat=1); g.halka((0,0,0),.22,.02,16,3,rot_=(.6,0,.3),doku='duz',renk=BEYAZ)
cikis(L,'/home/claude/work/liman3d/zindan')
