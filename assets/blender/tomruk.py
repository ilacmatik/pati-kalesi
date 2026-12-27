from yapi import *
L=[]
YS=hx(0x6cae4c)
g=Ag('oduncu')
ev(g,1.6,1.3,.95,'tahta',hx(0xd8a878),'kiremit',YS,ry=.72,sac=hx(0xd8b080),m=4)
for y in np.arange(.28,1.1,.165): [tomruk(g,(-.92,y,s*.68),(.92,y,s*.68),.085) for s in(-1,1)] # kütük duvar
for y in np.arange(.36,1.1,.165): [tomruk(g,(s*.82,y,-.78),(s*.82,y,.78),.085) for s in(-1,1)]
kapiK(g,(-.05,.18,.76),w=.46,h=.74,k=hx(0xc87a44),ck=hx(0xd8b080)); pencere(g,(.52,.72,.77),0,.30,.30,k=hx(0xd8b080),cicekli=True); pencere(g,(.92,.72,0),pi/2,.34,.32,k=hx(0xd8b080)); pencere(g,(-.92,.72,0),-pi/2,.34,.32,k=hx(0xd8b080)); baca(g,-.48,-.28,1.45,.55,.28,'tas')
for s in(-1,1): g.silindir((s*.09-.05,1.40,.80),(-s*.17-.05,1.66,.82),.016,n=5,doku='tahta'); g.kutu((-s*.17-.05,1.66,.82),(.12,.08,.03),r=(0,0,s*.7),doku='celik',renk=hx(0xf0f4ff),pah=.005)
for i,(z,y) in enumerate(((-.42,.13),(-.13,.13),(.16,.13),(.45,.13),(-.28,.37),(.01,.37),(.30,.37),(-.14,.60),(.15,.60))): x=-1.50; tomruk(g,(x-.52+.03*(i%3),y,z),(x+.42,y,z),.135)
for z in(-.62,.66): g.silindir((-1.35,0,z),(-1.35,.62,z),.04,n=6,doku='koyu')
g.silindir((1.28,0,.80),(1.28,.32,.80),.29,.27,n=12,doku='kabuk'); g.silindir((1.28,.32,.80),(1.28,.335,.80),.255,n=12,doku='halat',renk=hx(0xffe6bc)*1.1); g.silindir((1.30,.34,.80),(1.62,.86,.86),.026,n=6,doku='tahta'); g.kutu((1.30,.38,.80),(.24,.14,.05),r=(0,0,1.0),doku='celik',renk=hx(0xf0f4ff),pah=.012)
for i in range(5): a=i*1.3; tomruk(g,(1.28+math.cos(a)*.42-.1,.06,.80+math.sin(a)*.34),(1.28+math.cos(a)*.42+.14,.07,.86+math.sin(a)*.34),.05)
g.torna((1.18,0,-.42),[(.001,0),(.17,0),(.21,.22),(.18,.22)],10,doku='orgu'); [top(g,(1.18+math.cos(a)*.08,.22,-.42+math.sin(a)*.08),.08,renk=hx(0xd84a3a),n=8,m=5,s=(1,.7,1)) for a in(0,2.1,4.2)]; [top(g,(1.18+math.cos(a)*.08,.17,-.42+math.sin(a)*.08),.035,renk=KRM,n=6,m=4) for a in(0,2.1,4.2)]
ot(g,-.95,.95); ot(g,1.0,1.25); cicek(g,.95,1.02,k=SARI); L.append(g)
# ==== KERESTE ATÖLYESİ ====
g=Ag('kereste'); c0=-.1; z0=-.25; g.kutu((0,.08,0),(3.4,.16,2.8),doku='parke',pah=.04,olcek=1.4); g.kutu((c0,.72,z0),(2.3,1.15,1.7),doku='tas',renk=BEYAZ*1.05,pah=.03,olcek=1.6); g.kutu((c0,1.36,z0),(2.58,.15,1.98),doku='koyu',pah=.03)
with yerde(g,(c0,1.43,z0)): ev(g,2.2,1.6,.98,'boyali',hx(0xf0c088),'kiremit',YS,taban=None,y0=0,ry=.92,tas=.24,m=5,n=5,sac=hx(0xf0d8b0),kulak=True)
for i in range(6): g.kutu((-1.15+i*.42,1.92,.57),(.08,.98,.05),doku='koyu',pah=.01)
for s,x in((1,-.72),(-1,.52)): g.kutu((x,1.72,.585),(.08,.62,.05),r=(0,0,s*.7),doku='koyu',pah=.01)
kuleY(g,.98,-.85,.50,3.10,'boyali',hx(0xe8b47c),YS,1.35,14,.16,bant=KRM,ux=3); pencere(g,(.98,2.55,-.38),0,.26,.38); pencere(g,(1.46,1.7,-.85),pi/2,.26,.38); [g.halka((.98,y,-.85),.50,.04,14,4,doku='koyu') for y in(1.1,2.2)]
kemerK(g,(c0,.16,.61),.66,.92,k=hx(0xc87a44)); [pencere(g,(x,.86,.61),0,.34,.42,cicekli=True) for x in(-.88,.68)]; [pencere(g,(x,2.05,.57),0,.32,.40) for x in(-.62,.42)]
# dev testere
with yerde(g,(c0,2.78,.80)):
    g.torna((0,0,0),[(.001,-.03),(.44,-.03),(.44,.03),(.001,.03)],28,r=(pi/2,0,0),doku='celik',renk=hx(0xf4f6ff))
    for i in range(20): a=i/20*2*pi; p=A(math.cos(a)*.42,math.sin(a)*.42,0); q_=A(math.cos(a+.14)*.545,math.sin(a+.14)*.545,0); g.silindir(p,q_,.07,.004,n=4,doku='celik',renk=hx(0xf4f6ff))
    g.torna((0,0,.03),[(.15,0),(.13,.04),(.001,.05)],14,r=(pi/2,0,0),doku='altin'); [top(g,(dx,dy,.09),r,renk=KIR,n=8,m=5,s=(1,1,.4)) for dx,dy,r in((0,-.02,.055),(-.06,.05,.026),(0,.075,.026),(.06,.05,.026))]
g.kutu((c0,2.50,.70),(.12,.5,.24),doku='koyu',pah=.02)
# su çarkı
for x in(-1.42,-1.66): g.halka((x,.95,-.3),.74,.045,22,4,rot_=(0,0,pi/2),doku='koyu')
for i in range(10): a=i/10*2*pi; g.kutu((-1.54,.95+math.sin(a)*.72,-.3+math.cos(a)*.72),(.28,.05,.20),r=(-a,0,0),doku='tahta',pah=.01); (i<5) and [g.silindir((x,.95-math.sin(a)*.72,-.3-math.cos(a)*.72),(x,.95+math.sin(a)*.72,-.3+math.cos(a)*.72),.026,n=4,doku='tahta') for x in(-1.42,-1.66)]
g.silindir((-1.8,.95,-.3),(-1.2,.95,-.3),.08,n=8,doku='metal'); g.kutu((-1.54,.10,-.3),(.42,.10,1.5),doku='tas',pah=.02); g.kutu((-1.54,.145,-.3),(.30,.03,1.38),doku='duz',renk=hx(0x5cc8f4),pah=0)
# kalaslar, tomruklar, tezgâh
for k in range(4):
    for j in range(3): g.kutu((-1.05+rng.uniform(-.03,.03),.21+k*.075,.82+j*.17),(.95,.06,.155),doku='tahta',renk=tj(hx(0xffe0b0),.08),pah=.008)
for x,y in((1.15,.29),(1.42,.29),(1.28,.52)): tomruk(g,(x,y,.35),(x,y,1.20),.135)
g.kutu((.55,.42,1.15),(.66,.07,.30),doku='tahta',pah=.012); [g.silindir((.55+s*.26,.16,1.15+q),(.55+s*.22,.40,1.15+q*.6),.028,n=5,doku='koyu') for s in(-1,1) for q in(-.12,.12)]; g.kutu((.52,.50,1.12),(.5,.09,.14),doku='tahta',renk=hx(0xffe0b0),pah=.008); g.kutu((.62,.62,1.12),(.40,.16,.012),r=(0,0,.35),doku='celik',renk=hx(0xf4f6ff),pah=0); g.kutu((.40,.53,1.12),(.10,.13,.05),r=(0,0,.35),doku='koyu',pah=.02); [top(g,(.35+rng.random()*.6,.165,.95+rng.random()*.45),.05,'saman',n=5,m=3,s=(1,.4,1)) for i in range(8)]
L.append(g)
# ==== ÇAM AĞAÇLARI ====
for i,(h,k0,k1) in enumerate(((1.0,hx(0x1f6a3a),hx(0x5cb85a)),(1.2,hx(0x1a5e3c),hx(0x4aa85c)),(1.45,hx(0x237040),hx(0x6cc262)))):
    g=Ag('cam%d'%i); q=np.random.default_rng(60+i); g.silindir((0,-.05,0),(0,1.0*h,0),.17,.09,n=7,doku='kabuk',kapak=False); kat=5; H=2.75*h
    for j in range(kat):
        t=j/(kat-1); y=.55*h+t*(H-1.15*h); r=(1.02-.72*t)*(.9+.1*h); hh=.86*h*(1-.25*t); n=11; P=[]
        V=[(0,y+hh,0)];N_=[(0,1,0)];U=[(.5,1)];C=[k1]
        ph=q.random()*6
        for m_ in range(2*n):
            a=m_/(2*n)*2*pi+ph; rr=r*(1.06 if m_%2 else .70)*q.uniform(.94,1.05); yy=y-(.13 if m_%2 else -.05)*h; V.append((math.cos(a)*rr,yy,math.sin(a)*rr)); N_.append((math.cos(a)*.8,.65,math.sin(a)*.8)); U.append((.5+.46*math.cos(a),.5+.46*math.sin(a))); C.append((k0*(1-t*.5)+k1*t*.5)*(1.25 if m_%2 else .75))
        F=[(0,1+(m_+1)%(2*n),1+m_) for m_ in range(2*n)]; o=len(V); V.append((0,y+hh*.30,0)); N_.append((0,-1,0)); U.append((.5,.5)); C.append(k0*.4); F+=[(o,1+m_,1+(m_+1)%(2*n)) for m_ in range(2*n)]
        o=len(g.V); g.ek(V,N_,U,F,'yaprak',BEYAZ,2); g.C[o]=np.array(C)
        for s in range(9): a=q.random()*6.3; e=q.uniform(.35,.85); p=A(math.cos(a)*r*e,y+hh*(1-e)*.92+.03,math.sin(a)*r*e); d=A(math.cos(a),-.45,math.sin(a)); w=A(-d[2],0,d[0])*.06; o=len(g.V); g.ek([p-w,p+w,p+d*.20],[(d[0]*.5,1,d[2]*.5)]*3,[(.4,.4),(.5,.4),(.45,.5)],[(0,1,2)],'yosun',k1*1.15,2)
    if i==1: [top(g,(math.cos(a)*.62,.80*h+.1*(j%2),math.sin(a)*.62),.07,'kabuk',hx(0xe0a060),6,4,s=(1,1.5,1)) for j,a in enumerate((.5,2.2,3.9,5.4))]
    L.append(tek(g))
# kütük, mantar öbeği (orman zemini)
g=Ag('kutuk'); g.silindir((0,-.02,0),(0,.30,0),.32,.26,n=10,doku='kabuk'); g.silindir((0,.30,0),(0,.315,0),.245,n=10,doku='halat',renk=hx(0xffe6bc)*1.1); [g.silindir((math.cos(a)*.40,-.02,math.sin(a)*.40),(math.cos(a)*.15,.20,math.sin(a)*.15),.05,.10,n=5,doku='kabuk') for a in(0,1.4,2.9,4.4)]
for x,z,r in((.42,.18,.10),(.52,.02,.07),(.36,.34,.06)): g.silindir((x,0,z),(x,r*1.3,z),r*.35,n=6,doku='duz',renk=KRM); g.torna((x,r*1.1,z),[(r*1.1,0),(r*.9,r*.55),(r*.4,r*.9),(.001,r)],9,doku='duz',renk=hx(0xe8443a),keskin=False); [top(g,(x+math.cos(a)*r*.6,r*1.75,z+math.sin(a)*r*.6),r*.17,renk=BEYAZ,n=5,m=3) for a in(.5,2.6,4.6)]
ot(g,-.35,.2); L.append(tek(g))
# ================= ÇARŞI =================
MEY=lambda g,R,n,dk='parke',k=BEYAZ: (g.torna((0,0,0),[(R+.10,0),(R+.10,.07),(R,.12)],n,doku='tas',ux=8),g.torna((0,.12,0),[(R,0),(R*.62,.004)],n,doku=dk,renk=k,ux=8),g.torna((0,.12,0),[(R*.62,.004),(R*.30,.006)],n,doku=dk,renk=k*hx(0xffe8d0),ux=6),g.torna((0,.12,0),[(R*.30,.006),(.001,.006)],n,doku=dk,renk=k,ux=4))
def meyveK(g,x,y,z,k,w=.26,n=9,a=0,sepet=True):
    with yerde(g,(x,y,z),a):
        g.kutu((0,.05,0),(w,.10,.20),r=(-.18,0,0),doku='tahta',renk=hx(0xffe0b0),pah=.01); [top(g,(-w/2+.05+(i%3)*(w-.1)/2,.12+.03*(i//3)-.02,-.06+(i//3)*.055),.052,renk=k*q_.uniform(.9,1.1),n=6,m=4) for i in range(n)]
q_=np.random.default_rng(8)
for sv in (1,2): # tezgâh sayısı: 3..6
    g=Ag('pazar%d'%sv); nt=2+sv; MEY(g,2.45,16)
    # çeşme
    g.torna((0,.12,0),[(.68,0),(.70,.10),(.60,.14),(.60,.30),(.66,.34),(.66,.38),(.54,.38),(.54,.26)],18,doku='tas',ux=5); g.torna((0,.40,0),[(.55,0),(.001,.01)],16,doku='duz',renk=hx(0x5cc8f4)); g.torna((0,.36,0),[(.14,0),(.09,.10),(.08,.42),(.14,.48),(.30,.54),(.32,.60),(.26,.60),(.05,.56)],14,doku='tas',ux=2); g.torna((0,.92,0),[(.27,0),(.001,.01)],12,doku='duz',renk=hx(0x7fd8f8)); top(g,(0,1.02,0),.12,'altin',n=9,m=6); [g.silindir((s*.06,1.10,0),(s*.09,1.22,0),.045,.006,n=4,doku='altin') for s in(-1,1)]
    for i in range(6): a=i*1.047; P=[A(math.cos(a)*r,y,math.sin(a)*r) for r,y in((.10,1.0),(.22,1.06),(.34,.86),(.42,.44))]; [g.silindir(u,v,.016,n=4,doku='duz',renk=hx(0xc8f0ff),kapak=False) for u,v in zip(P[:-1],P[1:])]
    TK=[(KIR,KRM),(MAV,BEYAZ),(SARI,KRM),(YES,BEYAZ),(hx(0x9a50d0),hx(0xfff0ff)),(TUR,KRM)]; MK=[(hx(0xf08a2c),YES,KIR),(hx(0xe8b870),hx(0xc98a4a),hx(0xfff0d0)),(KRM,hx(0xffe08a),SARI),(hx(0x8fd84a),hx(0xf08a2c),hx(0xb04a8a)),(hx(0xc98a4a),hx(0xe8c07a),hx(0xff9fc0)),(hx(0x7a3a9a),SARI,YES)]
    for k in range(6):
        a=-pi/2+pi/6+k*pi/3; x,z=math.cos(a)*1.78,math.sin(a)*1.78; ry=-a-pi/2
        if k>=nt: sandikci(g,x,z,.32,.12,a); fici(g,x+.3,z+.1,.12,.7); continue
        with yerde(g,(x,.12,z),pi/2-a+pi if False else math.atan2(-x,-z)+pi):
            # yüzü dışa bakar (+z dışarı)
            g.kutu((0,.22,0),(.96,.40,.40),doku='tahta',pah=.02,olcek=.9); g.kutu((0,.44,.0),(1.04,.05,.50),doku='koyu',pah=.012); g.yuzey(lambda u,v:(-.48+.96*u,.42-.16*v-.03*abs(math.sin(u*pi*4)),.265),12,2,'kumas',TK[k][0])
            [g.silindir((sx*.48,0,sz),(sx*.48,1.32 if sz<0 else 1.12,sz),.03,n=6,doku='boyali',renk=KRM) for sx in(-1,1) for sz in(-.24,.30)]
            tente(g,0,1.36,-.28,1.14,.78,TK[k][0],TK[k][1],n=6,dus=.24)
            [meyveK(g,-.31+i*.31,.46,.02,MK[k][i]) for i in range(3)]
            top(g,(.0,.66,-.40),.15,'tuy',[hx(0xf5a550),BEYAZ,hx(0x9a9aa8),hx(0xd89a60)][k%4],10,7); [g.silindir((s*.09,.76,-.40),(s*.14,.90,-.40),.05,.006,n=4,doku='tuy',renk=[hx(0xf5a550),BEYAZ,hx(0x9a9aa8),hx(0xd89a60)][k%4]) for s in(-1,1)]; top(g,(0,.42,-.42),.17,'kumas',TK[k][0],9,6); [top(g,(s*.06,.69,-.27),.022,renk=BEYAZ*.03,n=5,m=3) for s in(-1,1)]; top(g,(0,.65,-.255),.018,renk=hx(0xff8fa0),n=5,m=3)
    for i in range(6):
        a=-pi/2+i*pi/3; x,z=math.cos(a)*2.15,math.sin(a)*2.15; g.silindir((x,.1,z),(x,2.0,z),.04,.03,n=6,doku='boyali',renk=KRM); top(g,(x,2.04,z),.06,'altin',n=7,m=5); a1=a+pi/3; b=(math.cos(a1)*2.15,1.92,math.sin(a1)*2.15); P=g.ip((x,1.92,z),b,sark=.22,r=.01,n=6)
        for j in range(6): c=(P[j]+P[j+1])/2; u=(P[j+1]-P[j])/np.linalg.norm(P[j+1]-P[j])*.09; g.ek([c-u,c+u,c-A(0,.19,0)],[(0,0,1)]*3,[(.3,.3),(.6,.3),(.5,.6)],[(0,1,2)],'kumas',[KIR,SARI,MAV,YES][(i+j)%4],2)
    L.append(g)
# süthane
g=Ag('suthane'); MV=hx(0x5a94ea); ev(g,2.0,1.5,1.05,'siva',BEYAZ,'kiremit',MV,ah='boyali',ar=hx(0x7fb0f0),ry=.80,m=4); kapiK(g,(0,.18,.77),w=.50,h=.80,k=hx(0x6fa8f0)*1.6); [pencere(g,(x,.80,.77),0,.34,.36,k=hx(0x7fb0f0),cicekli=True) for x in(-.62,.62)]; [pencere(g,(s*1.02,.85,0),s*pi/2,.40,.38,k=hx(0x7fb0f0)) for s in(-1,1)]
tente(g,0,1.12,.76,.86,.42,MV,BEYAZ,n=5,dus=.16); baca(g,-.55,-.3,1.65,.45)
with yerde(g,(.62,1.62,.62)): g.kutu((0,0,0),(.62,.50,.55),doku='siva',pah=.02); pencere(g,(0,.0,.28),0,.30,.28,k=hx(0x7fb0f0)); [g.kutu((s*.2,.36,.02),(.50,.05,.66),r=(0,0,-s*.72),doku='kiremit',renk=MV,pah=.012) for s in(-1,1)]
# dev süt güğümü tabela
with yerde(g,(-.55,1.20,.98)): g.kutu((0,.36,-.16),(.05,.05,.40),doku='koyu',pah=.01); g.torna((0,-.16,0),[(.001,0),(.16,0),(.18,.05),(.18,.26),(.09,.36),(.09,.42),(.12,.43),(.12,.48),(.001,.50)],12,doku='duz',renk=hx(0xf4f8ff)); g.halka((0,.02,0),.182,.018,12,4,doku='duz',renk=MV)
gm=lambda x,z,o: (g.torna((x,0,z),[(r_*o,h*o) for r_,h in((.001,0),(.14,0),(.155,.04),(.155,.30),(.085,.38),(.085,.44),(.11,.45),(.11,.50),(.001,.52))],12,doku='celik',renk=hx(0xf2f6ff)),g.halka((x,.29*o,z),.158*o,.012,12,4,doku='metal'))
[gm(1.32+.26*(i%2),-.45+i*.24,.9+.06*(i%3)) for i in range(5)]
for i,(r,k) in enumerate(((.27,SARI),(.23,hx(0xffe08a)),(.17,hx(0xffd060)))): g.torna((-1.38,.16+i*.17,.45),[(.001,0),(r,0),(r+.012,.08),(r,.16),(.001,.16)],16,doku='siva',renk=k)
g.kutu((-1.38,.08,.45),(.62,.16,.62),doku='tahta',pah=.02); [top(g,(-1.38+math.cos(a)*.26,.25,.45+math.sin(a)*.262),.03,renk=hx(0xe0a030),n=5,m=3) for a in(.8,1.6,2.3)]; g.torna((-1.35,0,-.35),[(.001,0),(.20,0),(.24,.45),(.20,.45)],12,doku='guverte',ux=3); [g.halka((-1.35,y,-.35),.215+.02*(y>.2),.014,12,4,doku='metal') for y in(.1,.36)]; g.silindir((-1.35,.4,-.35),(-1.30,.95,-.33),.022,n=5,doku='tahta'); L.append(g)
# fırın
g=Ag('firin'); g.kutu((0,.09,0),(2.3,.18,2.0),doku='parke',pah=.03,olcek=1.4)
with yerde(g,(0,0,-.15)): ev(g,1.8,1.35,1.15,'siva',hx(0xffeccc),'kiremit',hx(0xf08048),taban=None,ry=.78,m=4,tas=.22)
g.torna((-.58,.18,.80),[(.60,0),(.60,.10),(.56,.30),(.44,.48),(.24,.60),(.001,.64)],16,doku='tugla',ux=5,keskin=False); g.halka((-.58,.36,1.34),.21,.06,10,5,rot_=(-pi/2,0,0),doku='tas',ay=.5); g.kutu((-.58,.32,1.32),(.40,.22,.10),doku='duz',renk=BEYAZ*.06,pah=.02); [top(g,(-.68+i*.07,.26,1.37),.05,renk=[hx(0xffb030),hx(0xff6a20)][i%2],n=6,m=4,mat=1,s=(1,1.5,.6)) for i in range(4)]; g.silindir((-.58,.74,.62),(-.58,2.35,.42),.13,.11,n=9,doku='tugla'); g.torna((-.58,2.33,.42),[(.17,0),(.17,.07),(.09,.09)],10,doku='tas')
kapiK(g,(.18,.18,.55),w=.44,h=.76,k=hx(0xd88a50)); tente(g,.60,1.22,.54,1.0,.55,TUR,KRM,n=6,dus=.2,direk=0); g.kutu((.72,.44,.95),(.86,.50,.42),doku='tahta',pah=.02,olcek=.9); g.kutu((.72,.71,.95),(.94,.05,.52),doku='koyu',pah=.012)
def ekmek(g,x,y,z,a=0,o=1): 
    with yerde(g,(x,y,z),a,o): top(g,(0,.05,0),.10,renk=hx(0xe8a050),n=9,m=6,s=(1.7,.7,.9)); [g.kutu((dx,.115,0),(.02,.015,.10),r=(0,.5,0),doku='duz',renk=hx(0xffe0a8),pah=0) for dx in(-.08,0,.08)]
[ekmek(g,.45+.02*i,.735+.06*i,.92+.04*i,.2) for i in range(2)]; ekmek(g,.44,.735,1.08,-.1); g.torna((.86,.735,.95),[(.001,0),(.14,0),(.14,.12),(.001,.12)],14,doku='duz',renk=KRM); g.torna((.86,.855,.95),[(.145,-.03),(.145,.01),(.001,.02)],14,doku='duz',renk=hx(0xff8fb0)); [top(g,(.86+math.cos(a)*.10,.89,.95+math.sin(a)*.10),.028,renk=KIR,n=6,m=4) for a in np.arange(5)*1.257]; [g.halka((1.08,.76+.03*i,.98),.05,.022,10,5,doku='duz',renk=hx(0xd88a40)) for i in range(3)]
with yerde(g,(.62,1.60,.62)): g.silindir((0,.22,-.35),(0,.22,.1),.02,n=5,doku='metal'); ekmek(g,0,-.05,0,0,2.0)
pencere(g,(.92,.85,-.2),pi/2,.36,.36,cicekli=True); pencere(g,(-.92,.85,-.3),-pi/2,.36,.36); T0=g.T; [g.torna((x,0,z),[(.001,0),(.17,0),(.235,.09),(.22,.24),(.13,.33),(.06,.345),(.085,.41),(.001,.40)],10,doku='cuval',keskin=False) for x,z in((1.25,-.25),(1.32,.20))]; L.append(g)
# kasap
g=Ag('kasap'); ev(g,1.9,1.5,1.08,'siva',hx(0xfff0dc),'kiremit',hx(0xd84440),ah='boyali',ar=hx(0xc84a40),ry=.80,m=4,sac=KRM); kapiK(g,(.55,.18,.77),w=.46,h=.78,k=hx(0xd86050)*1.3); g.kutu((-.40,.76,.76),(.92,.56,.05),doku='koyu',renk=BEYAZ*.6,pah=.01); g.kutu((-.40,.42,.88),(1.04,.10,.34),doku='tas',pah=.02); tente(g,-.1,1.24,.76,1.7,.55,KIR,KRM,n=8,dus=.24)
g.silindir((-.86,1.02,.86),(.06,1.02,.86),.016,n=5,doku='metal'); 
def sosis(g,x,y,z,k,n=3): [top(g,(x+.025*math.sin(i*2),y-i*.105,z),.052,renk=k,n=7,m=5,s=(.85,1.25,.85)) for i in range(n)]
[sosis(g,x,.93,.86,hx(0xe06a5a) if i%2 else hx(0xf09080)) for i,x in enumerate((-.80,-.66,-.14,0))]; top(g,(-.40,.80,.86),.13,renk=hx(0xf08a78),n=10,m=7,s=(.9,1.35,.8)); g.silindir((-.40,.62,.86),(-.40,.50,.86),.03,.035,n=6,doku='duz',renk=KRM); [balik(g,(-.72+i*.22,.49,.92),(0,pi/2,0),hx(0x8fd0ee),.9) for i in range(3)]
g.silindir((1.28,0,.88),(1.28,.48,.88),.32,.29,n=12,doku='kabuk'); g.silindir((1.28,.48,.88),(1.28,.495,.88),.28,n=12,doku='halat',renk=hx(0xffe6bc)*1.1); g.kutu((1.22,.58,.88),(.26,.17,.02),r=(.2,.5,0),doku='celik',renk=hx(0xf4f6ff),pah=0); g.kutu((1.40,.62,.78),(.16,.05,.05),r=(.2,.5,0),doku='koyu',pah=.01)
with yerde(g,(.55,1.62,.80)): g.torna((0,.0,-.05),[(.26,0),(.26,.06),(.001,.06)],18,r=(pi/2,0,0),doku='tahta'); g.halka((0,0,.02),.26,.03,18,5,rot_=(pi/2,0,0),doku='altin'); top(g,(0,-.01,.03),.13,renk=hx(0xf08a78),n=10,m=6,s=(1.25,.85,.4)); [g.silindir((s*.13,0,.03),(s*.20,0,.03),.03,n=6,doku='duz',renk=KRM) for s in(-1,1)]
[pencere(g,(s*.97,.85,-.1),s*pi/2,.38,.36,k=hx(0xe87060)) for s in(-1,1)]; baca(g,-.55,-.35,1.62,.45); fici(g,-1.28,.42,0,1.0); sandikci(g,-1.30,-.10,.40); L.append(g)
g=Ag('bolge'); g.silindir((-.45,0,0),(-.45,1.75,0),.07,.06,n=7,doku='kabuk'); g.silindir((.45,0,0),(.45,1.75,0),.07,.06,n=7,doku='kabuk'); g.kutu((0,1.38,.02),(1.25,.62,.09),doku='tahta',pah=.03,olcek=1.0); [g.kutu((0,y,.05),(1.32,.07,.10),doku='koyu',pah=.015) for y in(1.08,1.68)]; [g.kutu((s*.36,1.92,0),(.78,.06,.42),r=(0,0,-s*.42),doku='kiremit',renk=YS,pah=.012) for s in(-1,1)]; top(g,(0,1.33,.08),.14,'altin',n=10,m=6,s=(1.1,.9,.3)); [top(g,(dx,1.50+dy,.08),.055,'altin',n=7,m=4,s=(1,1.2,.4)) for dx,dy in((-.12,-.02),(-.04,.04),(.04,.04),(.12,-.02))]; ot(g,-.55,.15,8,.36); ot(g,.6,.1,7,.3); cicek(g,.3,.2,k=SARI); cicek(g,-.25,.22,k=hx(0xff8fb0)); kaya(g,(.55,.04,-.1),.18,(1.2,.8,1),hx(0xe0d8c8),.6,8,5); L.append(g)
cikis(L,'/home/claude/work/liman3d/tomruk')
