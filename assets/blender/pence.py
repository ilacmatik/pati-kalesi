from yapi import *
L=[]; q=np.random.default_rng(31); LC=hx(0x4a78d8); TS=hx(0xfff2d8)
def kemerP(g,p,a=0,w=.30,h=.44,k=KRM):
    with yerde(g,p,a): g.kutu((0,0,0),(w,h,.07),doku='pencere',tam=True,mat=1,pah=.01); g.torna((0,h/2,-.035),[(w/2,0),(w/2,.07),(.001,.07)],12,r=(pi/2,0,0),doku='duz',renk=hx(0xffe08a),mat=1); g.halka((0,h/2,.02),w/2+.045,.045,10,5,rot_=(-pi/2,0,0),doku='siva',renk=k,ay=.5); [g.kutu((s*(w/2+.045),0,.02),(.09,h,.10),doku='siva',renk=k,pah=.012) for s in(-1,1)]; g.kutu((0,-h/2-.04,.04),(w+.18,.07,.14),doku='siva',renk=k,pah=.012)
def burc(g,x0,x1,y,z,yon='x',n=5,k=BEYAZ,b=.26):
    for i in range(n): t=x0+(x1-x0)*i/max(1,n-1); p=(t,y+.12,z) if yon=='x' else (z,y+.12,t); g.kutu(p,(b,.25,.2) if yon=='x' else (.2,.25,b),doku='tas',renk=k,pah=.03,olcek=.9)
def kukla(g,x,z,k=KIR,a=0): # talim kuklası
    with yerde(g,(x,0,z),a): g.silindir((0,0,0),(0,.95,0),.05,n=6,doku='kabuk'); g.silindir((-.42,.98,0),(.42,.98,0),.045,n=6,doku='kabuk'); g.torna((0,.55,0),[(.001,0),(.17,.02),(.21,.22),(.19,.44),(.08,.52)],10,doku='cuval',keskin=False); top(g,(0,1.28,0),.18,'cuval',BEYAZ,10,7); [g.silindir((s*.10,1.40,0),(s*.15,1.56,0),.055,.008,n=5,doku='cuval') for s in(-1,1)]; g.halka((0,1.30,0),.185,.022,12,4,doku='kumas',renk=k); [g.kutu((0,.82,.20),(.20,.035,.01),r=(0,0,r_),doku='duz',renk=k,pah=0) for r_ in(.78,-.78)]; g.halka((0,.60,0),.20,.018,12,4)
def hedef(g,x,z,y=.78,a=0,R=.38):
    with yerde(g,(x,0,z),a): [g.silindir((s*.26,0,-.02),(s*.10,y+.3,-.10),.03,n=5,doku='koyu') for s in(-1,1)]; g.silindir((0,0,-.42),(0,y+.2,-.12),.03,n=5,doku='koyu'); [g.torna((0,y,-.05+.012*i),[(r,0),(r,.08),(.001,.085)],22,r=(pi/2,0,0),doku='saman' if i==0 else 'duz',renk=k) for i,(r,k) in enumerate(((R,BEYAZ),(R*.86,BEYAZ),(R*.66,KIR),(R*.44,BEYAZ),(R*.22,KIR)))]; [ (g.silindir((dx,y+dy,.04),(dx*1.3,y+dy+.06,.46),.010,n=4,doku='tahta'),g.kutu((dx*1.3,y+dy+.06,.44),(.06,.06,.10),doku='tuy',renk=SARI,pah=0)) for dx,dy in((.06,.08),(-.10,-.04))]
def silahlik(g,x,z,a=0):
    with yerde(g,(x,0,z),a): [g.silindir((s*.55,0,0),(s*.55,.95,0),.04,n=6,doku='koyu') for s in(-1,1)]; [g.silindir((-.6,y,0),(.6,y,0),.035,n=6,doku='tahta') for y in(.42,.86)]; [ (g.kutu((dx,.72,.06),(.055,.62,.02),doku='celik',pah=.006),g.kutu((dx,.38,.06),(.18,.04,.05),doku='altin',pah=.008),g.silindir((dx,.36,.06),(dx,.20,.06),.022,n=5,doku='koyu')) for dx in(-.38,-.14,.10)]; g.silindir((.36,.05,.07),(.36,1.35,.02),.02,n=5,doku='tahta'); g.silindir((.36,1.33,.02),(.36,1.58,.01),.05,.004,n=4,doku='celik')
def kalkan(g,p,a=0,k=LC,R=.24):
    with yerde(g,p,a): g.torna((0,0,-.02),[(R,0),(R,.03),(R*.5,.07),(.001,.08)],18,r=(pi/2,0,0),doku='boyali',renk=k); g.halka((0,0,.01),R,.026,18,5,rot_=(pi/2,0,0),doku='altin'); top(g,(0,0,.065),.06,'altin',n=8,m=5)
# SALON
g=Ag('salon'); KB=hx(0xf0443c); g.kutu((0,.10,0),(3.6,.20,3.0),doku='tas',renk=TS,pah=.04,olcek=1.6); g.kutu((0,.30,0),(3.2,.20,2.65),doku='parke',pah=.03,olcek=1.4); g.kutu((0,1.2,-.2),(2.45,1.62,1.75),doku='siva',renk=TS,pah=.03); g.kutu((0,.58,-.2),(2.52,.36,1.82),doku='tas',renk=TS,pah=.02,olcek=1.3); g.kutu((0,2.10,-.05),(2.95,.18,2.25),doku='altin',pah=.03); g.kutu((0,2.02,-.05),(2.85,.08,2.16),doku='boyali',renk=KRM,pah=.01); g.kutu((0,2.70,-.2),(1.75,1.04,1.30),doku='siva',renk=TS,pah=.03); g.kutu((0,3.26,-.2),(2.0,.14,1.55),doku='altin',pah=.03)
g.torna((0,3.32,-.2),[(.86,0),(.84,.26),(.90,.32)],22,doku='siva',renk=TS,ux=4); kubbe(g,(0,3.64,-.2),.86,KB,22,1.0,8)
for x in(-1.22,-.74,.74,1.22): g.torna((x,.38,.90),[(.20,0),(.20,.07),(.14,.11),(.125,.8),(.11,1.40),(.17,1.46),(.20,1.58)],14,doku='siva',renk=BEYAZ,keskin=False); g.halka((x,1.86,.90),.17,.03,12,4,doku='altin')
kemerK(g,(0,.40,.70),.78,1.24,k=hx(0xc87a44),cer='altin'); [kemerP(g,(s*.52,2.68,.46),0,.26,.44) for s in(-1,1)]; [kemerP(g,(s*1.24,1.25,z),s*pi/2,.30,.50) for s in(-1,1) for z in(-.5,.1)]
for s in(-1,1): kuleY(g,s*1.38,-.88,.46,2.95,'siva',TS,KB,1.05,14,.0,bant=SARI,ux=3); g.yuzey(lambda u,v:(s*.98-.18+.36*u,1.82-(.95+.14*(1-abs(u*2-1)))*v,.76+.03*math.sin(v*4)),4,5,'kumas',KIR); g.kutu((s*.98,1.84,.77),(.44,.05,.05),doku='altin',pah=.01); top(g,(s*.98,1.40,.80),.075,'altin',n=8,m=5,s=(1.1,.9,.3))
with yerde(g,(0,2.36,1.08)):
    for s in(-1,1): g.kutu((0,.02,-.05),(.07,1.15,.04),r=(0,0,s*.8),doku='celik',pah=.01); u=A(-s*math.sin(.8),math.cos(.8),0)*-.42; g.kutu((u[0],u[1]+.02,-.03),(.28,.06,.07),r=(0,0,s*.8),doku='altin',pah=.012)
    kalkan(g,(0,0,.02),0,hx(0x3a6ae0),.38); [top(g,(dx,.13+dy,.10),.045,'altin',n=6,m=4) for dx,dy in((-.12,-.02),(0,.03),(.12,-.02))]
g.kutu((0,.42,1.05),(1.05,.03,.85),doku='kumas',renk=KIR,pah=0); [g.kutu((0,.05+i*.1,1.78-i*.16),(1.7,.10,.30),doku='tas',renk=TS,pah=.015) for i in range(3)]; [ (g.torna((x,.2,1.35),[(.13,0),(.05,.08),(.04,.62),(.16,.72),(.18,.82)],9,doku='altin'),[top(g,(x+dx,1.05+dy,1.35),r,renk=k,n=8,m=6,mat=1,s=(1,1.4,1)) for dx,dy,r,k in((0,0,.12,hx(0xff8a20)),(.03,.08,.07,hx(0xffd040)))]) for x in(-1.5,1.5)]; L.append(g)
# KIŞLA
g=Ag('kisla'); ev(g,2.4,1.6,1.15,'tas',TS,'kiremit',LC,ry=.88,m=5,n=5); kemerK(g,(0,.18,.82),.66,.98,k=hx(0xc87a44)); [kemerP(g,(x,.80,.82),0,.28,.36) for x in(-.78,.78)]; [kemerP(g,(s*1.22,.82,0),s*pi/2,.30,.36) for s in(-1,1)]; burc(g,-.62,.62,1.36,.92,n=0) if False else None
with yerde(g,(0,1.92,.72)): [g.kutu((0,0,-.02),(.06,.95,.03),r=(0,0,s*.78),doku='celik',pah=.008) for s in(-1,1)]; kalkan(g,(0,0,.02),0,KIR,.30)
kukla(g,1.68,1.15,KIR,-.2); kukla(g,2.35,1.05,LC,.2); silahlik(g,-1.62,1.15,.25); baca(g,-.75,-.4,1.8,.5); bayrakD(g,1.45,-.9,0,2.9,LC,.55,.36); fici(g,-1.55,-.2,0,1.0); L.append(g)
# OKÇU
g=Ag('okcu'); YO=hx(0x68b04a)
for x,z in((-1.42,-.92),(.22,-.92),(-1.42,.12),(.22,.12)): g.silindir((x,0,z),(x,1.75 if z<0 else 1.55,z),.07,n=7,doku='kabuk'); top(g,(x,.02,z),.13,'kaya',n=7,m=4,s=(1,.6,1))
[g.kutu((-.6,.92,-.98+i*.194),(1.95,.06,.18),doku='tahta',renk=tj(k=.1),pah=.012) for i in range(7)]; [g.kutu((-.6,y,.18),(1.8,.05,.05),doku='tahta',pah=.01) for y in(1.12,1.28)]; [g.kutu((s*.84-.6,y,-.4),(.05,.05,1.1),doku='tahta',pah=.01) for s in(-1,1) for y in(1.12,1.28)]; 
for s in(-1,1): catiP(g,2.25,.82,1.55,0,2.10,s,'kiremit',YO,-.6,-.4,3,4)
g.silindir((-1.76,2.17,-.4),(.56,2.17,-.4),.06,n=7,doku='boyali',renk=KRM); [g.silindir((-1.15+s*.17,0,.62),(-1.15+s*.17,1.05,.22),.03,n=5,doku='tahta') for s in(-1,1)]; [g.silindir((-1.32,.18+i*.2,.55-i*.075),(-.98,.18+i*.2,.55-i*.075),.02,n=4,doku='tahta') for i in range(5)]
hedef(g,1.15,.35,.80,.0); hedef(g,2.0,.25,.72,-.15); g.torna((-.05,.95,-.3),[(.10,0),(.12,.32),(.10,.32)],9,doku='orgu'); [g.silindir((-.05+math.cos(a)*.05,1.0,-.3+math.sin(a)*.05),(-.05+math.cos(a)*.09,1.45,-.3+math.sin(a)*.09),.010,n=4,doku='tahta') for a in range(5)]; [top(g,(-.05+math.cos(a)*.09,1.45,-.3+math.sin(a)*.09),.03,'tuy',[KIR,SARI][a%2],5,4) for a in range(5)]
P=[A(-.6+.02,1.32+.40*math.sin(t),.24+.16*math.cos(t)-.16) for t in np.linspace(-1.2,1.2,7)]; [g.silindir(u,v,.022,n=5,doku='tahta',kapak=False) for u,v in zip(P[:-1],P[1:])]; g.ip(P[0],P[-1],r=.006)
g.kutu((-1.2,.18,1.05),(.62,.34,.42),doku='saman',pah=.05,olcek=.8); g.kutu((-.48,.18,1.08),(.62,.34,.42),r=(0,.2,0),doku='saman',pah=.05,olcek=.8); g.kutu((-.85,.50,1.05),(.62,.32,.42),r=(0,-.1,0),doku='saman',pah=.05,olcek=.8); bayrakD(g,-1.95,.95,0,1.9,YO); L.append(g)
# REVİR (çadır)
g=Ag('revir'); g.kutu((0,.05,0),(3.1,.10,2.4),doku='tahta',pah=.02,olcek=1.4); W,D,H=1.35,1.05,1.95; 
for s in(-1,1): 
    for i in range(4): x0=-W+i*W/2; g.yuzey(lambda u,v:(x0+u*W/2,.75+(H-.75)*(1-v)**1.0-.04*math.sin(v*pi)+0*u,s*(D+.12)*v),2,5,'kumas',BEYAZ if i%2 else hx(0xffd8d8)); g.yuzey(lambda u,v:(x0+u*W/2,.76-.68*v,s*(D+.0+.06*math.sin(u*pi)*.5)),2,2,'kumas',BEYAZ); g.yuzey(lambda u,v:(x0+u*W/2,.76-(.08+.07*math.sin(u*pi*2)**2)*v,s*(D+.13)),6,1,'kumas',KIR)
for s in(-1,1): g.ek([(s*W,.08,-D),(s*W,.08,D),(s*W,.75,D),(s*W,H,0),(s*W,.75,-D)],[(s,0,0)]*5,[(0,0),(1,0),(1,.4),(.5,1),(0,.4)],[(0,1,2),(0,2,4),(4,2,3)],'kumas',BEYAZ,2)
g.silindir((-W-.1,H+.02,0),(W+.1,H+.02,0),.045,n=6,doku='koyu'); [g.silindir((s*W,0,z),(s*W,.78,z),.04,n=6,doku='koyu') for s in(-1,1) for z in(-D,D)]; [g.ip((s*W,.76,z),(s*(W+.55),.03,z*1.35),r=.012) for s in(-1,1) for z in(-D,D)]
g.yuzey(lambda u,v:(-.42+.84*u,.98-.90*v,D+.03),2,2,'duz',hx(0x6a4a5a)); [g.yuzey(lambda u,v:(s*(.44-(.10+.22*v**1.5)*u),.98-.90*v,D+.06+.03*math.sin(u*9)),6,4,'kumas',hx(0xffd8d8)) for s in(-1,1)]
with yerde(g,(0,1.38,.76),0,1,-.82): g.torna((0,0,0),[(.36,0),(.36,.05),(.001,.055)],22,r=(pi/2,0,0),doku='duz',renk=BEYAZ); g.kutu((0,0,.07),(.13,.48,.04),doku='duz',renk=KIR,pah=.01); g.kutu((0,0,.07),(.48,.13,.04),doku='duz',renk=KIR,pah=.01)
for z in(.62,-.22): g.kutu((1.95,.30,z),(1.0,.08,.50),doku='tahta',pah=.02); [g.silindir((1.95+sx*.42,0,z+sz*.18),(1.95+sx*.42,.30,z+sz*.18),.03,n=5,doku='koyu') for sx in(-1,1) for sz in(-1,1)]; g.kutu((1.95,.38,z),(.94,.10,.46),doku='kumas',renk=hx(0xb8dcff),pah=.04); g.kutu((1.62,.47,z),(.24,.10,.34),doku='kumas',renk=BEYAZ,pah=.045); g.kutu((2.15,.44,z),(.52,.05,.50),doku='kumas',renk=KIR if z>0 else hx(0x68c878),pah=.02)
for i,(x,z,k) in enumerate(((-1.75,.75,hx(0x7ae08a)),(-1.55,.92,hx(0xff8fc0)),(-1.92,.98,hx(0x6fd0ff)))): g.torna((x,.10,z),[(.001,0),(.08,.01),(.09,.10),(.035,.17),(.035,.23)],10,doku='duz',renk=k,mat=1,keskin=False); g.silindir((x,.32,z),(x,.38,z),.032,n=6,doku='tahta')
g.kutu((-1.75,.05,.88),(.66,.10,.50),doku='tahta',pah=.015); bayrakD(g,-1.55,-.95,0,2.4,KIR); L.append(g)
# TOPÇU
g=Ag('topcu'); TK=hx(0xb87a48); ev(g,1.8,1.4,1.05,'tahta',hx(0xf0c898),'kiremit',hx(0xc86a3c),ry=.80,m=4); kemerK(g,(-.05,.18,.72),.62,.90,k=hx(0xb87a48)); kemerP(g,(.60,.80,.72),0,.26,.32); [kemerP(g,(s*.92,.80,0),s*pi/2,.30,.34) for s in(-1,1)]; bayrakD(g,-1.05,-.80,0,2.4,hx(0xf08a2c)); baca(g,.5,-.35,1.62,.45)
def yumakG(g,p,r,k,sd=1): 
    top(g,p,r,renk=k,n=14,m=9); q=np.random.default_rng(sd); [g.halka(p,r*.985,r*.065,16,4,rot_=tuple(q.uniform(-3,3,3)),doku='halat',renk=k*1.15) for i in range(6)]
def mancinik(g,p,a,o=1.):
    with yerde(g,p,a,o):
        [g.kutu((s*.36,.30,0),(.10,.14,1.35),doku='tahta',pah=.02) for s in(-1,1)]; [g.kutu((0,.30,z),(.74,.10,.10),doku='tahta',pah=.02) for z in(-.55,.0,.55)]
        for s in(-1,1): g.silindir((s*.34,.34,.35),(s*.32,1.0,.02),.05,n=6,doku='koyu'); g.silindir((s*.34,.34,-.32),(s*.32,1.0,.02),.05,n=6,doku='koyu'); [ (g.halka((s*.47,.22,z),.18,.04,14,5,rot_=(0,0,pi/2),doku='koyu'),[g.silindir((s*.47,.22-math.sin(b)*.17,z-math.cos(b)*.17),(s*.47,.22+math.sin(b)*.17,z+math.cos(b)*.17),.018,n=4,doku='tahta') for b in(0,.78,1.57,2.36)],top(g,(s*.52,.22,z),.05,'altin',n=6,m=4)) for z in(-.45,.45)]
        g.silindir((-.40,1.0,.02),(.40,1.0,.02),.055,n=7,doku='metal'); g.silindir((0,.62,.52),(0,1.62,-.70),.055,.045,n=7,doku='tahta'); g.torna((0,1.66,-.78),[(.001,-.06),(.17,-.02),(.20,.09),(.17,.09)],12,doku='koyu'); yumakG(g,(0,1.80,-.78),.17,MAV,3); g.kutu((0,.55,.60),(.32,.30,.26),doku='metal',pah=.03); g.halka((0,1.0,.02),.10,.03,10,4,rot_=(0,0,pi/2))
mancinik(g,(1.62,0,.55),.35,.88); [yumakG(g,(x,y,z),.21,k,i) for i,(x,y,z,k) in enumerate(((-1.45,.21,.80,MAV),(-1.03,.21,.90,KIR),(-1.40,.21,1.22,SARI),(-1.0,.21,1.30,MAV),(-1.22,.54,1.04,KIR)))]; g.kutu((-1.22,.02,1.05),(.95,.04,.85),doku='tahta',pah=.01); L.append(g)
# SURLAR (sur ustası)
g=Ag('surlar'); T1,T2=hx(0xfff2dc),hx(0xe8dcc4); g.kutu((0,.05,0),(3.1,.10,2.8),doku='parke',pah=.02,olcek=1.4); g.kutu((-1.12,.95,-.85),(.66,1.75,.72),doku='tas',renk=T1,pah=.03,olcek=1.1); g.kutu((-.10,.80,-.85),(.66,1.45,.64),doku='tas',renk=T1,pah=.03,olcek=1.1); g.kutu((-.60,1.30,-.85),(.52,.46,.62),doku='tas',renk=T1,pah=.02,olcek=1.0); g.kutu((-.60,.55,-.90),(.46,.95,.40),doku='koyu',renk=BEYAZ*.5,pah=0); g.halka((-.60,1.02,-.52),.25,.07,12,5,rot_=(-pi/2,0,0),doku='tas',renk=T2,ay=.5); burc(g,-1.34,-.90,1.80,-.85,n=2,k=T1); burc(g,-.52,.08,1.50,-.85,n=3,k=T1,b=.2); [g.kutu((.40,.24+j*.29,-.85),(.36,.27,.52),r=(0,.05*(-1)**j,0),doku='kaya',renk=T1,pah=.03) for j in range(2)]
with yerde(g,(.92,0,.12)): ev(g,1.05,.95,.80,'siva',hx(0xffe4b8),'kiremit',hx(0xf08a34),taban=None,y0=.10,ry=.58,tas=.16,m=3,n=3); kapiK(g,(-.14,.10,.48),w=.36,h=.60); pencere(g,(.32,.56,.48),0,.24,.24)
g.kutu((-1.2,1.32,.55),(.14,2.5,.14),doku='koyu',pah=.02); g.silindir((-1.35,2.52,.55),(.02,2.56,.55),.06,n=6,doku='koyu'); g.silindir((-1.18,1.85,.55),(-.62,2.50,.55),.04,n=5,doku='koyu'); [g.silindir((-1.2+dx,.1,.55+dz),(-1.2,.72,.55),.035,n=5,doku='koyu') for dx,dz in((-.32,0),(.32,0),(0,.32),(0,-.32))]; g.ip((-.10,2.52,.55),(-.10,1.70,.55),r=.014); g.kutu((-.10,1.50,.55),(.40,.30,.34),r=(0,.3,0),doku='kaya',renk=T1,pah=.03); [g.ip((-.10,1.72,.55),(-.10+dx,1.62,.55+dz),r=.009) for dx,dz in((.16,.1),(-.16,-.1))]; g.halka((-1.2,.92,.66),.15,.03,14,5,rot_=(pi/2,0,0),doku='metal')
[g.kutu((x,y,z),(.33,.20,.26),r=(0,r_,0),doku='kaya',renk=[T1,T2][i%2],pah=.025) for i,(x,y,z,r_) in enumerate(((-.78,.20,1.05,0),(-.42,.20,1.05,.1),(-.05,.20,1.05,0),(-.60,.41,1.05,.05),(-.24,.41,1.05,0),(-.42,.62,1.05,.1),(.32,.20,1.10,.2)))]; g.kutu((1.18,.18,1.12),(.52,.16,.38),doku='tahta',pah=.02); g.kutu((1.18,.27,1.12),(.44,.04,.30),doku='kum',renk=BEYAZ,pah=.01); g.silindir((1.25,.28,1.12),(1.42,.62,1.16),.02,n=5,doku='tahta'); bayrakD(g,1.42,-.78,.1,1.9,hx(0xf08a34)); L.append(g)
# TALİMHANE
g=Ag('talimhane'); g.torna((0,0,0),[(1.72,0),(1.70,.06),(1.55,.08)],28,doku='tas',ux=8); g.torna((0,.03,0),[(1.56,.04),(.001,.05)],24,doku='kum',ux=6)
P=[(math.cos(a)*1.66,0,math.sin(a)*1.66) for a in np.linspace(pi/2+.42,pi/2+2*pi-.42,15)]
for i,p in enumerate(P): p=A(*p); g.silindir(p,p+A(0,.58,0),.055,.045,n=6,doku='kabuk'); top(g,p+A(0,.60,0),.055,'tahta',n=6,m=4); i and [g.silindir(A(*P[i-1])+A(0,y,0),p+A(0,y,0),.026,n=5,doku='tahta') for y in(.24,.46)]
with yerde(g,(0,.07,0)): kukla(g,-.72,-.35,KIR,.2); kukla(g,.72,-.35,LC,-.2); hedef(g,0,-.95,.80,0,.34); silahlik(g,1.02,.62,-.9); [kalkan(g,(-1.05,.26,.72),.7,KIR,.24)]; g.halka((0,.02,.35),.52,.018,26,4,doku='duz',renk=KRM)
for x in(-.62,.62): g.torna((x,0,1.66),[(.10,0),(.09,.10),(.06,.14),(.055,1.35)],8,doku='boyali',renk=KIR); top(g,(x,1.42,1.66),.09,'altin',n=8,m=6)
g.kutu((0,1.30,1.66),(1.40,.24,.07),doku='tahta',pah=.02); [g.kutu((0,1.30,1.70),(.05,.30,.02),r=(0,0,s*.9),doku='celik',pah=0) for s in(-1,1)]; bayrakD(g,-1.45,.95,0,2.2,KIR); bayrakD(g,1.45,-.95,0,2.2,LC); L.append(g)
# KUŞATMA
g=Ag('kusatma'); g.kutu((0,.07,0),(2.7,.14,2.1),doku='tahta',pah=.02,olcek=1.4); [ (g.silindir((x,.1,z),(x,1.85,z),.10,n=7,doku='kabuk'),g.silindir((x,1.25,z),(x*.68,1.80,z),.045,n=5,doku='koyu')) for x in(-1.15,1.15) for z in(-.85,.85)]; [g.kutu((0,1.84,z),(2.6,.14,.12),doku='koyu',pah=.02) for z in(-.85,.85)]
for s in(-1,1): catiP(g,3.0,1.25,1.72,0,2.62,s,'kiremit',hx(0x8088a0),0,0,4,5); g.kutu((s*1.30,2.18,0),(.06,.55,1.1),doku='tahta',pah=.01)
g.silindir((-1.55,2.70,0),(1.55,2.70,0),.075,n=7,doku='boyali',renk=KRM); mancinik(g,(-.1,.14,.05),-pi/2,.92); 
with yerde(g,(1.65,.0,.95),-.2): tomruk(g,(-.75,.30,0),(.55,.30,0),.17); g.silindir((.55,.30,0),(.95,.30,0),.22,.05,n=9,doku='celik',renk=hx(0xa8b0c4)); [g.halka((x,.30,0),.18,.022,14,4,rot_=(0,0,pi/2),doku='metal') for x in(-.4,.0,.4)]; [g.kutu((x,.07,0),(.10,.14,.55),doku='koyu',pah=.015) for x in(-.5,.35)]
g.halka((-1.62,.36,.55),.32,.06,16,5,rot_=(0,0,pi/2-.25),doku='koyu'); [g.silindir((-1.62-.0,.36-math.sin(b)*.3,.55-math.cos(b)*.3),(-1.62,.36+math.sin(b)*.3,.55+math.cos(b)*.3),.026,n=4,doku='tahta') for b in(0,.78,1.57,2.36)]; sandikci(g,-1.60,-.35,.42); bayrakD(g,-1.45,-1.02,0,2.9,hx(0x8088a0)); L.append(g)
# ZİNDAN
g=Ag('zindan'); ZD=hx(0xc8c0bc); g.torna((0,0,0),[(1.35,0),(1.28,.18),(1.15,.32),(1.06,.45),(.94,3.2)],20,doku='tas',renk=ZD,ux=5,uy=1,keskin=False)
for k in range(5): y0,y1=.3+k*.6,.3+(k+1)*.6; r=lambda y:1.10-.055*y; g.torna((0,0,0),[(r(y0)+.01,y0),(r(y1)+.01,y1)],20,doku='tas',renk=ZD*(1 if k%2 else .94),ux=5)
g.halka((0,1.95,0),1.02,.09,20,5,doku='tas',renk=ZD); g.torna((0,3.22,0),[(.92,0),(1.18,.16),(1.18,.42),(1.0,.42),(1.0,.30)],20,doku='tas',renk=ZD,ux=5); [g.kutu((math.sin(a)*1.08,3.80,math.cos(a)*1.08),(.36,.36,.24),r=(0,a,0),doku='tas',renk=ZD,pah=.04,olcek=.8) for a in np.arange(8)*pi/4]; [g.kutu((math.sin(a)*1.04,3.22,math.cos(a)*1.04),(.16,.24,.26),r=(0,a,0),doku='tas',renk=ZD*.9,pah=.03) for a in np.arange(12)*pi/6]
kemerK(g,(0,.10,1.10),.66,1.20,k=hx(0x9a6a44),cer='tas',ck=ZD); g.kutu((.12,.60,1.20),(.15,.18,.08),doku='altin',pah=.02); [g.kutu((0,y,1.185),(.62,.06,.03),doku='metal',pah=0) for y in(.35,.85)]
for y,LL in((1.50,(.9,-.9,2.4,-2.4)),(2.65,(0,1.25,-1.25,pi))):
    for a in LL:
        r=1.10-.055*y
        with yerde(g,(math.sin(a)*r,y,math.cos(a)*r),a): g.kutu((0,0,0),(.36,.36,.06),doku='duz',renk=BEYAZ*.05,pah=0); [g.kutu((0,s*.21,.02),(.50,.08,.12),doku='tas',renk=ZD,pah=.012) for s in(-1,1)]; [g.silindir((dx,-.18,.04),(dx,.18,.04),.018,n=5,doku='celik') for dx in(-.11,0,.11)]
top(g,(0,2.64,1.03),.09,'tuy',hx(0x9a9aa8),8,6); [top(g,(s*.035,2.66,1.10),.018,renk=hx(0xfff080),n=5,m=3,mat=1) for s in(-1,1)]
for x in(-.62,.62): g.silindir((x,1.10,1.02),(x*1.05,1.38,1.20),.03,.04,n=6,doku='koyu'); [top(g,(x*1.05,1.48+dy,1.20),r,renk=k,n=7,m=5,mat=1,s=(1,1.4,1)) for dy,r,k in((0,.09,hx(0xff7a20)),(.06,.055,hx(0xffd040)))]
bayrakD(g,0,0,3.4,1.5,hx(0x4a4a5a),.6,.4); [kaya(g,(math.cos(a)*1.45,.04,math.sin(a)*1.4),.2,(1.2,.7,1),ZD,.4,8,5,q) for a in(.3,2.6,3.6,5.6)]; L.append(g)
# GÖZCÜ KULESİ (nöbetçi 4.98'de durur)
g=Ag('gozcu'); H=4.9
for sx in(-1,1):
    for sz in(-1,1): kaya(g,(sx*.72,.06,sz*.72),.24,(1,.7,1),hx(0xe0d8c8),.3,8,5,q); g.silindir((sx*.72,0,sz*.72),(sx*.58,H,sz*.58),.11,.085,n=8,doku='kabuk'); g.silindir((sx*.60,H,sz*.60),(sx*.60,H+1.35,sz*.60),.055,n=6,doku='boyali',renk=KRM)
for y in(1.55,3.2):
    r=.72-.14*y/H; [g.silindir((-r,y,s*r),(r,y,s*r),.05,n=6,doku='koyu') for s in(-1,1)]; [g.silindir((s*r,y,-r),(s*r,y,r),.05,n=6,doku='koyu') for s in(-1,1)]
for y0,y1,s in((.1,1.55,1),(1.55,3.2,-1),(3.2,4.8,1)): r0,r1=.72-.14*y0/H,.72-.14*y1/H; g.silindir((-r0*s,y0,-r0),(r1*s,y1,-r1),.035,n=5,doku='tahta'); g.silindir((-r0,y0,-r0*s),(-r1,y1,r1*s),.035,n=5,doku='tahta'); g.silindir((r0,y0,r0*s),(r1,y1,-r1*s),.035,n=5,doku='tahta')
[g.kutu((-.72+i*.205,H,0),(.195,.10,1.68),doku='tahta',renk=tj(k=.1),pah=.012) for i in range(8)]; [ (g.silindir((-.78,y,s*.78),(.78,y,s*.78),.035,n=5,doku='tahta'),g.silindir((s*.78,y,-.78),(s*.78,y,.78),.035,n=5,doku='tahta')) for s in(-1,1) for y in(H+.22,H+.42)]
for a in np.arange(4)*pi/2:
    with yerde(g,(0,H+1.35,0),a):
        for k in range(3): t0,t1=k/3,(k+1)/3; r=1.02*(1-(t0+t1)/2*.92); g.kutu((0,.05+(t0+t1)/2*.78,r),(2*1.02*(1-t0*.92)+.02,.05,.44),r=(math.atan2(.78,.94),0,0),doku='kiremit',renk=YO,pah=.012,olcek=.8)
g.torna((0,H+2.10,0),[(.08,0),(.05,.1)],8,doku='altin'); bayrakD(g,0,0,H+2.1,.95,KIR,.46,.28); [g.silindir((s*.20,0,.98),(s*.20,H,.74),.035,n=5,doku='tahta') for s in(-1,1)]; [g.silindir((-.21,.35+i*.39,.97-i*.0195),(.21,.35+i*.39,.97-i*.0195),.026,n=5,doku='tahta') for i in range(12)]
g.torna((1.15,0,.65),[(.24,0),(.24,.10),(.06,.14),(.05,.55),(.16,.66),(.18,.76)],10,doku='metal'); [top(g,(1.15,.88+dy,.65),r,renk=k,n=8,m=6,mat=1,s=(1,1.4,1)) for dy,r,k in((0,.13,hx(0xff7a20)),(.09,.08,hx(0xffd040)))]; g.torna((-.45,H+.05,.45),[(.12,0),(.12,.04),(.07,.06),(.07,.24),(.12,.36),(.02,.36)],10,r=(0,0,0),doku='altin'); L.append(g)
# YARDIMCI
g=Ag('yardimci'); PB=hx(0xff8fc0); ev(g,1.9,1.5,1.1,'siva',hx(0xf0ffe0),'kiremit',YO,ry=.82,m=4); kapiK(g,(-.32,.18,.77),w=.50,h=.80,k=hx(0xf08ab8)*1.0); pencere(g,(.48,.80,.77),0,.40,.36,cicekli=True); [pencere(g,(s*.97,.82,0),s*pi/2,.36,.36) for s in(-1,1)]; tente(g,-.32,1.16,.76,.80,.40,PB,BEYAZ,n=5,dus=.14)
with yerde(g,(.28,1.66,.86)): g.torna((0,0,-.03),[(.36,0),(.36,.06),(.001,.065)],24,r=(pi/2,0,0),doku='duz',renk=BEYAZ); g.halka((0,0,.02),.36,.03,22,5,rot_=(pi/2,0,0),doku='altin'); top(g,(0,-.06,.05),.14,renk=PB,n=10,m=6,s=(1.15,.9,.35)); [top(g,(dx,.10+dy,.05),.055,renk=PB,n=7,m=5,s=(1,1.1,.5)) for dx,dy in((-.17,-.02),(-.06,.06),(.06,.06),(.17,-.02))]
[g.torna((x,0,z),[(.001,0),(.17,0),(.235,.09),(.22,.24),(.13,.33),(.06,.345),(.085,.41),(.001,.40)],10,doku='cuval',keskin=False) for x,z in((-1.30,.62),(-1.42,.22))]; g.silindir((1.18,0,.72),(1.10,1.05,.60),.022,n=5,doku='tahta'); g.silindir((1.19,.22,.73),(1.20,0,.75),.05,.11,n=8,doku='saman'); g.torna((1.35,0,1.0),[(.14,0),(.17,.24),(.15,.24)],10,doku='metal',renk=hx(0xa8d8ff)); g.torna((1.35,.20,1.0),[(.14,0),(.001,.01)],10,doku='duz',renk=hx(0x5cc8f4)); bayrakD(g,1.30,-.75,0,2.0,PB); L.append(g)
# KEDİ EVLERİ (5 aşama; .8 ölçekli çizilir)
for s_ in range(5):
    g=Ag('kedievi%d'%s_); wall=[hx(0xffecd0),hx(0xffe8bc),hx(0xfffaf0),hx(0xffeaf2),hx(0xfff8e0)][s_]; rc=[hx(0xf5b04a),hx(0xf0684a),hx(0x3fb4c8),hx(0x9a5ce0),hx(0x35b87a)][s_]; w=1.75+min(s_,3)*.12; h=[1.05,1.15,1.6,1.65,1.75][s_]; d=1.45
    with yerde(g,(0,0,0),0,.8):
        ev(g,w,d,h,'siva',wall,'kiremit' if s_ else 'saman',rc if s_ else BEYAZ,ah='koyu' if s_<3 else 'boyali',ar=BEYAZ if s_<3 else [None,None,None,hx(0xffd0e8),hx(0xf8d878)][s_],ry=.86,m=4,taban='tas' if s_ else 'tahta',sac=KRM if s_<4 else hx(0xffd860)); kapiK(g,(-.30,.18,.74),w=.48,h=.78,k=[hx(0xc87a44),hx(0x6fae5a),hx(0xf08a5a),hx(0x7a9af0),hx(0xf0c040)][s_]); top(g,(-.30,.36,.80),.10,'koyu',BEYAZ*.6,8,5,s=(1,1,.2)); pencere(g,(.42,.74,.74),0,.38,.36,cicekli=s_>0); [pencere(g,(sx*(w/2+.02),.76,0),sx*pi/2,.36,.36) for sx in(-1,1)]; baca(g,.48,-.38,h+.35,.52,.26)
        with yerde(g,(-.30,1.12,.80)): top(g,(0,0,0),.10,renk=TUR,n=9,m=6,s=(1,.9,.4)); [g.silindir((sx*.05,.06,0),(sx*.08,.15,0),.035,.005,n=4,doku='duz',renk=TUR) for sx in(-1,1)]
        if s_>=1: tente(g,-.30,1.10,.73,.78,.36,rc,KRM,n=5,dus=.12); [yaprakTopu(g,(x,.16,1.02),.17,hx(0x3f8a2e),hx(0x9ad452),q,4,n=5,m=3,L=.11) for x in(.25,.62)]; [top(g,(.18+i*.13,.32,1.05),.05,renk=[KIR,SARI,BEYAZ,hx(0xff8fc0)][i%4],n=6,m=4) for i in range(5)]
        if s_>=2:
            y=.18+h*.55; g.kutu((0,y,.92),(w*.92,.08,.42),doku='tahta',pah=.015); g.kutu((0,y+.32,1.10),(w*.92,.05,.05),doku='boyali',renk=KRM,pah=.01); [g.kutu((-w*.44+i*w*.88/8,y+.18,1.10),(.045,.26,.045),doku='boyali',renk=KRM,pah=.008) for i in range(9)]; [g.silindir((sx*w*.42,.18,1.05),(sx*w*.42,y,1.05),.04,n=6,doku='boyali',renk=KRM) for sx in(-1,1)]; [pencere(g,(x,y+.36,.74),0,.32,.40) for x in(-.45,.45)]
        if s_>=3: kuleY(g,w/2+.12,-.25,.42,h+.55,'siva',wall,rc,.95,14,0,bant=SARI,ux=3); pencere(g,(w/2+.12,h*.85,.16),0,.22,.32)
        if s_>=4: g.silindir((-w/2-.25,.18+h+.02,.98),(w/2+.25,.18+h+.02,.98),.04,n=6,doku='altin'); g.torna((0,.18+h+.90,0),[(.08,0),(.12,.07),(.06,.15),(.015,.18),(.012,.40),(.001,.44)],9,doku='altin'); [ (g.torna((x,0,1.15),[(.09,0),(.03,.06),(.028,.62),(.08,.66)],7,doku='altin'),top(g,(x,.76,1.15),.10,renk=hx(0xffe28a),n=8,m=6,mat=1)) for x in(-.95,.98)]
        bayrakD(g,-w/2-.28,.62,0,1.35,rc,.32,.22)
        if s_<2: g.halka((w/2+.35,.22,.5),.20,.05,14,5,rot_=(pi/2-.3,0,.3)) if False else top(g,(w/2+.30,.16,.65),.16,renk=PB,n=11,m=7); [g.halka((w/2+.30,.16,.65),.158,.012,12,3,rot_=(r1,r2,0),doku='halat',renk=PB*1.1) for r1,r2 in((.4,0),(1.2,.5),(2.2,.3))]
    L.append(g)
# DEPO
def dkapi(g,x,z,w=1.0,y0=.18):
    with yerde(g,(x,y0,z)): g.kutu((0,.50,.02),(w+.14,1.10,.06),doku='boyali',renk=KRM,pah=.015); [ (g.kutu((s*w/4,.49,.05),(w/2-.02,1.0,.06),doku='tahta',pah=.012),[g.kutu((s*w/4,y,.09),(w/2-.04,.07,.03),doku='koyu',pah=.006) for y in(.10,.88)],g.kutu((s*w/4,.49,.09),(.06,.92,.025),r=(0,0,s*math.atan2(w/2-.1,.78)),doku='koyu',pah=.005)) for s in(-1,1)]; [top(g,(s*.05,.5,.11),.03,'altin',n=6,m=4) for s in(-1,1)]
g=Ag('depo'); ev(g,2.5,1.95,1.35,'tahta',hx(0xffd8a0),'kiremit',hx(0xc87a48),ry=1.0,m=5,n=4); dkapi(g,0,1.0,1.1); sandikci(g,1.65,.55,.42); sandikci(g,1.62,.52,.34,.42,.3); fici(g,1.60,-.2,0,1.0); [g.torna((x,0,z),[(.001,0),(.17,0),(.235,.09),(.22,.24),(.13,.33),(.06,.345),(.085,.41),(.001,.40)],10,doku='cuval',keskin=False) for x,z in((-1.6,.55),(-1.68,.10))]; L.append(g)
for ad,wl,rc,hh in(('depob0',hx(0xffe0b0),hx(0x5a94f0),1.62),('depob1',hx(0xfff4dc),hx(0x4a7ce8),1.90)):
    g=Ag(ad); g.kutu((0,.05,.1),(8.4,.10,3.7),doku='parke',pah=.03,olcek=1.6) if False else [g.kutu((-3.5+i*1.4,.05,.1),(1.39,.10,3.7),doku='parke',pah=.015,olcek=1.4) for i in range(6)]
    ev(g,3.0,2.2,hh+.35,'siva',wl,'kiremit',rc,ry=1.25,m=5,n=5,tas=.24); dkapi(g,0,1.12,1.35)
    for s in(-1,1): ev(g,2.1,1.8,hh-.15,'siva',wl,'kiremit',rc,c=(s*2.55,-.15),ry=.95,m=4,n=4,kulak=False); dkapi(g,s*2.55,.78,1.0); pencere(g,(s*3.62,.95,-.15),s*pi/2,.40,.40)
    [pencere(g,(s*1.08,1.05,1.12),0,.30,.36,cicekli=True) for s in(-1,1)]; tente(g,0,hh+.02,1.12,1.6,.48,rc,KRM,n=8,dus=.18)
    with yerde(g,(0,hh+.62,1.28)): g.torna((0,0,-.02),[(.34,0),(.34,.06),(.28,.07),(.001,.05)],22,r=(pi/2,0,0),doku='altin'); top(g,(0,-.05,.05),.13,'koyu',hx(0xc87a44),9,5,s=(1.15,.9,.35)); [top(g,(dx,.10+dy,.05),.05,'koyu',hx(0xc87a44),7,4) for dx,dy in((-.15,-.02),(-.05,.05),(.05,.05),(.15,-.02))]
    [bayrakD(g,x,1.45,.1,1.6,SARI) for x in(-1.75,1.75)]
    sandikci(g,-3.75,1.25,.44,.1); sandikci(g,-3.30,1.32,.36,.1,.3); sandikci(g,-3.72,1.24,.34,.54,.2,hx(0xffe0b0)); fici(g,3.75,.80,.1,1.0); fici(g,1.30,1.58,.1,.95,hx(0x9ad0f0)); [g.torna((x,.1,z),[(.001,0),(.17,0),(.235,.09),(.22,.24),(.13,.33),(.06,.345),(.085,.41),(.001,.40)],10,doku='cuval',keskin=False) for x,z in((3.25,1.40),(3.62,1.25),(3.45,1.62),(-1.32,1.55))]
    if ad=='depob1': g.torna((0,.18+hh+.35+1.30,0),[(.10,0),(.15,.09),(.07,.18),(.02,.22),(.015,.48),(.001,.52)],9,doku='altin'); [ (g.torna((x,.1,1.72),[(.10,0),(.035,.08),(.03,.72),(.09,.78)],8,doku='altin'),top(g,(x,1.0,1.72),.13,renk=hx(0xffe28a),n=9,m=6,mat=1)) for x in(-.95,.95)]; [g.torna((x,.12,1.55),[(.001,0),(.24,0),(.28,.16),(.24,.16)],12,doku='tahta') for x in(-2.55,2.55)]; [top(g,(x+q.uniform(-.16,.16),.30+.03*(i%2),1.55+q.uniform(-.14,.14)),.07,'altin' if x>0 else 'celik',n=6,m=4,s=(1,.6,1)) for x in(-2.55,2.55) for i in range(9)]
    L.append(g)
cikis(L,'/home/claude/work/liman3d/pence')
