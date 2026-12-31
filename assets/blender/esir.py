# v188: Zindanın içi (esir odası): taş duvarda kemerli hücre, dönen parmaklık kapı, patili kilit, meşaleler, saman yatak, gardiyan masası, fidye çuvalı
from canli import *
q=np.random.default_rng(88); L=[]
TS=hx(0xb8aca6); KY=hx(0x8a7f86); ATES=[hx(0xff6a1a),hx(0xffb030),hx(0xffe070)]; DM=hx(0xa8a4b4); AH=hx(0xffb878); KOY=hx(0x5a4a58)
def alev(g,p,o=1): [top(g,A(*p)+A(dx,dy,dz)*o,r*o,renk=k,n=8,m=6,mat=1,s=(1,1.8,1)) for dx,dy,dz,r,k in((0,.10,0,.16,ATES[0]),(.05,.17,.05,.10,ATES[1]),(-.04,.24,-.02,.07,ATES[2]))]
def pati(g,x,z,o,k,y=.0,rx=0,doku='altin',kalin=.05):
    with yerde(g,(x,y,z),rx=rx):
        P=[(0,.22,.42,.34)]+[(-.48,-.18,.19,.25),(-.18,-.46,.19,.26),(.18,-.46,.19,.26),(.48,-.18,.19,.25)]
        for px,pz,a,b in P: g.torna((px*o,0,pz*o),[(max(a,b)*o,0),(max(a,b)*o*.86,kalin),(.001,kalin)],16,doku=doku,renk=k)
def mesaleD(g,x,y,z,a): # duvar meşalesi
    with yerde(g,(x,y,z),a): g.kutu((0,0,.03),(.2,.5,.06),doku='metal',pah=.02); g.silindir((0,-.05,.05),(0,.16,.30),.045,n=6,doku='metal'); g.torna((0,.14,.30),[(.06,0),(.16,.20),(.17,.26),(.10,.26)],10,doku='metal',renk=BEYAZ*1.2); alev(g,(0,.40,.30),1.25)
def duvarB(g,a,b,h,k,kal=.8,ust=True,n=None): # a-b arasında iri taş bloklu duvar
    a,b=A(a[0],0,a[1]),A(b[0],0,b[1]); d=b-a; Lx=np.linalg.norm(d); e=math.atan2(-d[2],d[0]); sat=max(2,round(h/.72)); hh=h/sat
    with yerde(g,a,e):
        for s in range(sat):
            m=max(1,round(Lx/1.35)); of=.5 if s%2 else 0; xs=[0]+[ (i+of)*Lx/m for i in range(1 if of==0 else 0,m) ]+[Lx]; xs=sorted(set(round(v,3) for v in xs))
            for u,v in zip(xs[:-1],xs[1:]):
                if v-u<.05: continue
                g.kutu(((u+v)/2,(s+.5)*hh,q.uniform(-.03,.03)),(v-u-.03,hh-.03,kal*q.uniform(.94,1.05)),doku='kaya',renk=k*q.uniform(.78,1.08),pah=.05,olcek=2.2)
        if ust: g.kutu((Lx/2,h+.08,0),(Lx+.1,.18,kal+.16),doku='kaya',renk=k*1.15,pah=.05,olcek=2.4)

W,H=1.45,2.75 # hücre ağzı: x -W..W, kemer tepesi H+.55
def yeni(ad): g=Ag(ad); L.append(g); return g
g=yeni('es_oda')
nx,nz=8,13 # yer taşları
for i in range(nx):
    for j in range(nz): x=-3.5+(i+.5)*7/nx; z=-1.0+(j+.5)*9.1/nz; t=q.random(); g.kutu((x,-.12+q.uniform(-.012,.012),z),(7/nx-.04,.24,9.1/nz-.04),doku='kaya',renk=(TS*(1-t)+KY*1.25*t)*q.uniform(.9,1.08),pah=.04,olcek=2.4)
g.kutu((0,-.30,3.5),(7.4,.2,10),doku='duz',renk=KOY*.4,pah=0)
for i in range(4):
    for j in range(3): g.kutu((-1.5+(i+.5)*.75,-.10,-3.6+(j+.5)*.85),(.72,.22,.82),doku='kaya',renk=KY*q.uniform(.75,.95),pah=.03,olcek=2.2) # hücre yeri
# ön duvar: hücrenin iki yanı ve üstü
hh=.62
for s_ in range(11):
    y=(s_+.5)*hh; of=.5 if s_%2 else 0; xs=[-3.6]+[-3.6+(i+of)*.9 for i in range(1 if of==0 else 0,9)]+[3.6]; xs=sorted(set(round(v,3) for v in xs if -3.6<=v<=3.6))
    for u,v in zip(xs[:-1],xs[1:]):
        if v-u<.06: continue
        def ic(x): return abs(x)<W+.18 and y<H-.1+(math.sqrt(max(0,1-(x/(W+.2))**2))*.75)
        if ic(u+.02) and ic(v-.02) and ic((u+v)/2): continue
        a,b=u,v
        if ic((u+v)/2) or ic(u+.05) or ic(v-.05): # hücre ağzına taşan taşı kısalt
            if u<-W-.18<v: b=-W-.18
            elif u<W+.18<v: a=W+.18
            elif y<H: continue
        if b-a<.08: continue
        g.kutu(((a+b)/2,y,-1.0+q.uniform(-.03,.03)),(b-a-.03,hh-.03,.62*q.uniform(.95,1.05)),doku='kaya',renk=TS*q.uniform(.74,1.02)*(1-.035*s_),pah=.05,olcek=2)
for s in(-1,1): # kemer ayakları ve kemer taşları
    for i in range(4): g.kutu((s*(W+.14),(i+.5)*H/4,-.80),(.42,H/4-.03,.66),doku='kaya',renk=hx(0xe0d2c4)*q.uniform(.85,1.02),pah=.05,olcek=1.6)
    g.kutu((s*(W+.14),.10,-.74),(.60,.22,.86),doku='kaya',renk=hx(0xe0d2c4),pah=.05,olcek=1.6)
A_,B_=W+.16,.80; aa=np.linspace(0,pi,400); PP=np.stack([np.cos(aa)*A_,np.sin(aa)*B_],1); cu=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(PP,axis=0),axis=1))]); N=11
for i in range(N):
    a=float(np.interp(cu[-1]*(i+.5)/N,cu,aa)); w=cu[-1]/N; t=i==N//2; g.kutu((math.cos(a)*A_,H+math.sin(a)*B_,-.80),(.50 if not t else .62,w-.02,.68 if not t else .82),r=(0,0,math.atan2(math.sin(a)/B_,math.cos(a)/A_)),doku='kaya',renk=hx(0xe0d2c4)*q.uniform(.85,1.05),pah=.05,olcek=1.6)
[g.kutu((s_*2.66,3.2,-1.06),(2.0,6.9,.40),doku='duz',renk=KOY*.55,pah=0) for s_ in(-1,1)]; g.kutu((0,5.30,-1.06),(3.6,2.7,.40),doku='duz',renk=KOY*.55,pah=0)
[g.kutu((s_*(1.25-i*.24),3.42+i*.13,-1.06),(.95,1.2-i*.0,.38),doku='duz',renk=KOY*.55,pah=0) for s_ in(-1,1) for i in range(0)]
[g.kutu((s_*1.85,1.9,-2.35),(.2,3.9,2.6),doku='duz',renk=KOY*.5,pah=0) for s_ in(-1,1)]; g.kutu((0,1.9,-3.72),(3.8,3.9,.2),doku='duz',renk=KOY*.5,pah=0); [g.kutu((s_*3.95,3.2,2.2),(.2,7,6.6),r=(0,s_*.09,0),doku='duz',renk=KOY*.55,pah=0) for s_ in(-1,1)]
pati(g,0,-.36,.24,BEYAZ,H+.80,pi/2,'altin',.04)
# hücrenin içi: yan ve arka duvar, tavan, ay ışıklı küçük pencere
for s in(-1,1): duvarB(g,(s*1.75,-1.2) if s<0 else (1.75,-3.5),(s*1.75,-3.5) if s<0 else (1.75,-1.2),3.7,KY*1.15,.4,False)
duvarB(g,(-1.8,-3.6),(1.8,-3.6),3.7,KY*1.15,.4,False); g.kutu((0,3.78,-2.3),(4.0,.2,3.0),doku='duz',renk=KOY*.45,pah=0)
g.kutu((.55,2.55,-3.37),(.92,.92,.10),doku='kaya',renk=TS,pah=.04); g.kutu((.55,2.55,-3.31),(.68,.68,.02),doku='duz',renk=hx(0x9cc4ff),pah=0,mat=1) if 'mat' in g.kutu.__code__.co_varnames else top(g,(.55,2.55,-3.33),1,renk=hx(0x9cc4ff),n=14,m=8,mat=1,s=(.36,.36,.03)); [g.silindir((.55+x,2.2,-3.27),(.55+x,2.9,-3.27),.028,n=6,doku='metal',renk=DM) for x in(-.2,0,.2)]
# saman yatak, battaniye, su kabı, zincirler
g.kutu((-.95,.16,-2.75),(1.05,.30,1.25),doku='saman',renk=hx(0xffe2a0),pah=.08); [g.silindir((-.95+q.uniform(-.6,.6),.30+q.random()*.05,-2.75+q.uniform(-.7,.7)),(-.95+q.uniform(-.7,.7),.33,-2.75+q.uniform(-.8,.8)),.012,n=4,doku='duz',renk=hx(0xf0cc70)) for _ in range(26)]; g.kutu((-.95,.33,-2.45),(1.08,.07,.62),doku='kumas',renk=hx(0x7a4a8a),pah=.03); g.kutu((-.95,.38,-3.15),(.62,.16,.32),doku='kumas',renk=KRM,pah=.07)
g.torna((1.15,0,-1.75),[(.16,0),(.24,.14),(.26,.16),(.22,.15),(.15,.05),(.001,.05)],16,doku='metal'); g.torna((1.15,.11,-1.75),[(.20,0),(.001,.002)],14,doku='duz',renk=hx(0x5ab8f0))
def zincir(p0,p1,n):
    p0,p1=A(*p0),A(*p1)
    for i in range(n): t=(i+.5)/n; g.halka(tuple(p0+(p1-p0)*t),.055,.016,8,4,rot_=(pi/2 if i%2 else 0,0,pi/2 if i%2==0 else 0),doku='metal',renk=DM)
for x in(-.35,1.35): g.halka((x,2.0,-3.33),.09,.03,12,5,rot_=(pi/2,0,0),doku='metal'); zincir((x,1.92,-3.30),(x,1.15,-3.28),8); g.halka((x,1.02,-3.27),.12,.035,14,5,rot_=(pi/2,0,0),doku='metal',renk=DM)
# meşaleler, bayraklar, yazısız levha yerine pati armaları
for s in(-1,1):
    mesaleD(g,s*2.35,2.25,-.66,0)
    g.yuzey(lambda u,v:(s*2.42-.42+.84*u,5.55-1.65*v-.22*math.sin(u*pi)*v,-.60+.05*math.sin(u*7+v*2)),7,6,'kumas',KIR*1.05,2); g.silindir((s*2.42-.52,5.58,-.58),(s*2.42+.52,5.58,-.58),.045,n=7,doku='altin'); pati(g,s*2.42,-.52,.24,BEYAZ,4.85,pi/2,'altin',.02)
g.torna((0,4.72,-.62),[(.60,0),(.64,.05),(.52,.12),(.001,.14)],28,r=(pi/2,0,0),doku='tahta',renk=AH); g.halka((0,4.72,-.54),.58,.05,28,6,rot_=(pi/2,0,0),doku='altin'); [g.silindir((-s*.52,4.25,-.44),(s*.52,5.2,-.44),.035,n=6,doku='celik') for s in(-1,1)]; [top(g,(s*.55,5.25,-.44),.06,'altin',n=8,m=6) for s in(-1,1)]
# yan duvarlar (öne doğru açılır)
for s in(-1,1): duvarB(g,(s*3.55,-.8) if s<0 else (4.1,5.2),(s*4.1,5.2) if s<0 else (3.55,-.8),6.6,TS*.8,.5,False)
# sağda gardiyan masası: defter, mum, anahtar halkası; solda fıçı ve sandık
g.kutu((2.45,.80,.55),(.95,.09,.72),r=(0,-.25,0),doku='tahta',renk=AH,pah=.02); [g.kutu((2.45+x*math.cos(.25)-z*math.sin(.25)*-1,.38,.55+x*math.sin(.25)+z),(.09,.78,.09),doku='koyu',pah=.015) for x in(-.38,.38) for z in(-.26,.26)]
g.kutu((2.35,.87,.60),(.42,.06,.32),r=(0,-.1,0),doku='sandik',renk=hx(0xc05a4a),pah=.015); g.kutu((2.35,.905,.60),(.38,.02,.28),r=(0,-.1,0),doku='duz',renk=KRE if 'KRE' in globals() else BEYAZ,pah=0); g.torna((2.76,.845,.42),[(.10,0),(.11,.03),(.045,.04),(.045,.22),(.001,.23)],10,doku='duz',renk=hx(0xfff4dc)); top(g,(2.76,1.14,.42),1,renk=ATES[2],n=8,m=6,mat=1,s=(.03,.07,.03)); g.halka((2.62,.86,.80),.09,.014,14,5,doku='altin')
fici(g,-2.75,.05,0,1.15); fici(g,-2.95,.95,0,.95); sandikci(g,2.85,1.7,.6,a=.3)
[kaya(g,(q.choice([-1,1])*q.uniform(2.2,3.2),.03,q.uniform(-.5,3)),q.uniform(.04,.10),(1,.6,1),TS*.9,q=q) for _ in range(12)]
# ---- parmaklık kapı: menteşesi solda (x=0), sağa doğru 2W uzunlukta, önü +z
g=yeni('es_kapi'); G=2*W-.06; tepe=lambda x:H-.02+math.sqrt(max(0,1-((x-W)/(W+.02))**2))*.52
n=9
for i in range(n): x=.10+(G-.20)*i/(n-1); g.silindir((x,.06,0),(x,tepe(x),0),.052,n=8,doku='metal',renk=DM); top(g,(x,1.38,0),1,'metal',DM*1.15,8,6,s=(.082,.07,.082))
for y in(.12,1.05,2.55): g.kutu((G/2,y,0),(G,.11,.10),doku='metal',renk=DM*1.1,pah=.02); [top(g,(.10+(G-.20)*i/(n-1),y,.055),1,'altin',n=6,m=4,s=(.028,.028,.02)) for i in range(n)]
P=[(x,tepe(x)+.01,0) for x in np.linspace(.03,G-.03,15)]; [g.silindir(a,b,.055,n=7,doku='metal',renk=DM*1.1,kapak=False) for a,b in zip(P[:-1],P[1:])]
for x in(.03,G-.03): g.kutu((x,H/2,0),(.12,H-.05,.12),doku='metal',renk=DM*1.1,pah=.02)
for y in(.5,2.2): g.silindir((0,y-.12,.02),(0,y+.12,.02),.085,n=10,doku='altin')
g.kutu((G-.10,1.38,.04),(.30,.42,.10),doku='celik',pah=.03)
# ---- kilit: pati deliği, asma halkası (merkez askı noktası)
g=yeni('es_kilit'); g.halka((0,-.06,0),.13,.04,18,7,rot_=(pi/2,0,0),doku='celik'); g.torna((0,-.36,-.08),[(.001,0),(.21,0),(.24,.03),(.24,.13),(.21,.16),(.001,.16)],24,r=(pi/2,0,0),doku='altin'); [top(g,(dx,-.37+dy,.085),1,'duz',hx(0x4a2a12),9,5,s=(rx,ry,.012)) for dx,dy,rx,ry in((0,-.045,.07,.055),(-.095,.035,.028,.036),(-.033,.075,.028,.038),(.033,.075,.028,.038),(.095,.035,.028,.036))]
# ---- fidye çuvalı
g=yeni('es_cuval'); g.torna((0,0,0),[(.001,0),(.30,0),(.40,.14),(.38,.36),(.22,.52),(.11,.56),(.17,.68),(.001,.66)],16,doku='cuval',keskin=False); g.halka((0,.56,0),.125,.03,14,5,doku='halat',renk=KIR); pati(g,0,.385,.13,BEYAZ,.26,pi/2,'altin',.02); [g.torna((q.uniform(-.45,.45),.01,.40+q.uniform(-.05,.2)),[(.075,0),(.075,.02),(.001,.022)],12,r=(q.uniform(-.2,.2),0,q.uniform(-.2,.2)),doku='altin') for _ in range(7)]
cikis(L,'/home/claude/work/liman3d/esir')
