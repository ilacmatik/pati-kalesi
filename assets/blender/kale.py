from yapi import *
L=[]; q=np.random.default_rng(7)
def sira(g,x0,x1,y0,h,z,d,n,kay=0,r=PWW,k=.02): # bir sıra taş blok
    w=(x1-x0)/n; X=[x0]+[x0+w*(i+(.5 if kay else 0)) for i in range(0 if kay else 1,n)]+[x1]
    for a,b in zip(X[:-1],X[1:]): g.kutu(((a+b)/2,y0+h/2,z),(b-a-.008,h-.008,d+q.uniform(-.02,.03)),doku='tas',renk=r*q.uniform(.86,1.0),pah=.028,olcek=1.0)
# --- sur parçaları (çağa göre boyanır) ---
for v in range(3):
    g=Ag('sur%d'%v); sira(g,-.5,.5,0,.30,0,.74,2,v%2); sira(g,-.5,.5,.30,.28,0,.66,2,(v+1)%2); sira(g,-.5,.5,.58,.28,0,.66,2,v%2); sira(g,-.5,.5,.86,.24,0,.66,2,(v+1)%2)
    g.kutu((0,1.12,0),(1.0,.08,.74),doku='tas',renk=PWW,pah=.015,olcek=1.0); [g.kutu((0,1.12,s*.38),(1.0,.12,.08),doku='siva',renk=PT,pah=.018) for s in(-1,1)]; g.kutu((-.25,1.34,0),(.44,.34,.68),doku='tas',renk=PWW,pah=.035,olcek=1.0); g.kutu((-.25,1.53,0),(.50,.07,.74),doku='siva',renk=PT,pah=.018)
    if v==1: [g.kutu((.12,.72,s*.345),(.09,.30,.02),doku='duz',renk=BEYAZ*.05,pah=0) for s in(-1,1)]
    if v==2: [ (g.kutu((.0,.98,s*.40),(.46,.05,.05),doku='altin',pah=.008),g.yuzey(lambda u,w:(-.20+.40*u,.96-(.56+.12*(1-abs(u*2-1)))*w,s*(.40+.015*math.sin(w*5))),4,4,'kumas',PR),top(g,(0,.70,s*.42),.075,'altin',n=8,m=5,s=(1.1,.95,.3))) for s in(-1,1)]
    L.append(g)
def kuleS(g,x,z,r,h,ch,n=18,ust=PWW,pen=True,ux=5): # çağ renkli yuvarlak kule
    g.torna((x,0,z),[(r*1.16,0),(r*1.16,.12),(r*1.04,.20)],n,doku='tas',renk=PWW*.9,ux=ux); k=max(3,round(h/.42)); R=lambda y:r*(1.04-.10*y/h)
    for i in range(k): y0,y1=.2+(h-.2)*i/k,.2+(h-.2)*(i+1)/k; e=.012*(1+(-1)**i); g.torna((x,0,z),[(R(y0)+e,y0),(R(y1)+e,y1-.02),(R(y1)-.01,y1)],n,r=(0,i*.35,0),doku='tas',renk=ust*(1 if i%2 else .93),ux=ux)
    g.halka((x,h*.55,z),R(h*.55)+.02,.035,n,4,doku='siva',renk=PT); g.torna((x,h,z),[(r*.95,-.10),(r*1.20,.04),(r*1.20,.16),(r*1.02,.16)],n,doku='siva',renk=PT)
    m=max(8,n//2); [g.kutu((x+math.sin(a)*r*1.12,h+.24,z+math.cos(a)*r*1.12),(r*.42,.20,r*.22),r=(0,a,0),doku='tas',renk=PWW,pah=.02,olcek=.8) for a in np.arange(m)*2*pi/m]
    c=r*1.30; g.torna((x,h+.30,z),[(r*.9,-.16),(c,0),(c*.80,ch*.16),(c*.52,ch*.45),(c*.24,ch*.76),(.03,ch)],n,doku='kiremit',renk=PR,ux=4,keskin=False); g.halka((x,h+.31,z),c,.035,n,4,doku='altin')
    g.torna((x,h+.28+ch,z),[(.055,0),(.085,.05),(.05,.12),(.015,.14),(.011,.32),(.001,.36)],8,doku='altin')
def isikP(g,p,a,w=.17,h=.34):
    with yerde(g,p,a): g.kutu((0,0,0),(w,h,.05),doku='duz',renk=hx(0xffd868),mat=1,pah=0); g.torna((0,h/2,-.025),[(w/2,0),(w/2,.05),(.001,.05)],10,r=(pi/2,0,0),doku='duz',renk=hx(0xffd868),mat=1); [g.kutu((s*(w/2+.03),0,.01),(.055,h,.08),doku='siva',renk=PT,pah=.01) for s in(-1,1)]; g.halka((0,h/2,.01),w/2+.03,.034,8,4,rot_=(-pi/2,0,0),doku='siva',renk=PT,ay=.5); g.kutu((0,-h/2-.03,.03),(w+.16,.06,.13),doku='siva',renk=PT,pah=.01); g.kutu((0,.03,.03),(.018,h+.08,.012),doku='koyu',pah=0); g.kutu((0,0,.03),(w,.018,.012),doku='koyu',pah=0)
# köşe kuleleri
for ad,h,ch in(('kose0',2.0,1.15),('kose1',2.6,1.5)):
    g=Ag(ad); kuleS(g,0,0,.74,h,ch,20); [isikP(g,(math.sin(a)*.72,h*.76,math.cos(a)*.72),a,.18,.32) for a in np.arange(4)*pi/2+pi/4]; bayrakD(g,0,0,h+.55+ch,.62,PF,.46,.28); L.append(g)
# kapı direği ve kanadı
g=Ag('direk'); [sira(g,-.41+.02*(i>0),.41-.02*(i>0),.42*i,.42,0,.88-.03*(i>0),2 if i%2 else 1) for i in range(5)]; g.kutu((0,2.17,0),(.98,.16,1.02),doku='siva',renk=PT,pah=.03); g.kutu((0,2.30,0),(.82,.12,.86),doku='tas',renk=PWW,pah=.03); [g.kutu((sx*.32,2.45,sz*.34),(.20,.22,.20),doku='tas',renk=PWW,pah=.025) for sx in(-1,1) for sz in(-1,1)]
g.torna((0,2.34,0),[(.34,0),(.30,.10),(.16,.34),(.05,.46)],4,r=(0,pi/4,0),doku='kiremit',renk=PR); g.torna((0,2.76,0),[(.07,0),(.12,.08),(.09,.17),(.02,.21),(.001,.24)],10,doku='altin')
for s in(-1,1): g.kutu((0,1.50,s*.50),(.05,.05,.16),doku='metal',pah=.008); g.kutu((0,1.36,s*.60),(.16,.20,.16),doku='duz',renk=hx(0xffdc7a),mat=1,pah=.02); [g.kutu((sx*.08,1.36,s*.60+sz*.08),(.02,.24,.02),doku='metal',pah=0) for sx in(-1,1) for sz in(-1,1)]; g.torna((0,1.47,s*.60),[(.14,0),(.02,.12)],4,r=(0,pi/4,0),doku='metal')
L.append(g)
for ad,dr in(('kanat1',1),('kanat0',-1)): # yön +1 / -1
    g=Ag(ad); [g.kutu((dr*(.10+i*.19),.80+(.03 if i in(2,3) else 0),0),(.185,1.56+(.06 if i in(2,3) else 0),.10),doku='tahta',renk=PD*(1 if i%2 else .9),pah=.016) for i in range(6)]
    for y in(.34,1.22): g.kutu((dr*.575,y,0),(1.16,.12,.15),doku='boyali',renk=PB_,pah=.02); [top(g,(dr*(.10+i*.19),y,sz*.08),.028,'metal',n=6,m=4) for i in range(6) for sz in(-1,1)]
    g.halka((dr*.98,.78,.09),.085,.02,12,4,rot_=(pi/2,0,0),doku='altin'); top(g,(dr*.98,.87,.08),.04,'altin',n=7,m=5); g.silindir((dr*.02,.05,0),(dr*.02,1.62,0),.045,n=7,doku='metal'); L.append(g)
g=Ag('evkapi'); [g.kutu((s*.68,.52,0),(.20,1.04,.72),doku='tahta',pah=.03) for s in(-1,1)]; g.kutu((0,1.07,0),(1.66,.20,.78),doku='koyu',pah=.03); [g.kutu((s*.42,1.24,0),(.94,.07,.86),r=(0,0,-s*.30),doku='kiremit',renk=KIR,pah=.015) for s in(-1,1)]; g.kutu((0,1.07,.42),(.52,.32,.05),doku='duz',renk=KRM,pah=.02); top(g,(0,1.03,.45),.065,renk=TUR,n=8,m=5,s=(1.15,.9,.4)); [top(g,(dx,1.12+dy,.45),.028,renk=TUR,n=6,m=4,s=(1,1,.5)) for dx,dy in((-.07,0),(0,.03),(.07,0))]; [g.yuzey(lambda u,v:(-.56+.28*i+.28*u,.95-(.34+.05*math.sin(u*pi))*v,.05*math.sin(v*4+i)),3,3,'kumas',[KIR,KRM][i%2]) for i in range(4)]; L.append(g)
# ilk iki kale: karton ve tahta sur
KT=hx(0xf0c078)
def karton(g,c,b,r=(0,0,0)): g.kutu(c,b,r=r,doku='kumas',renk=KT*q.uniform(.94,1.04),pah=.012,olcek=.9)
g=Ag('sura'); karton(g,(0,.38,0),(.97,.76,.60)); [g.kutu((s*.245,.78,0),(.46,.015,.60),r=(0,0,s*.05),doku='kumas',renk=KT*1.08,pah=0) for s in(-1,1)]; g.kutu((0,.79,0),(.12,.02,.62),doku='duz',renk=hx(0xf6e2b8),pah=0); [g.kutu((0,.62,s*.302),(.12,.34,.01),doku='duz',renk=hx(0xf6e2b8),pah=0) for s in(-1,1)]; [top(g,(.26,.36,s*.30),.075,'koyu',n=8,m=5,s=(1.1,.9,.12)) for s in(-1,1)]; L.append(g)
g=Ag('surb'); [ (g.silindir((x,0,0),(x,h,0),.155,.145,n=9,doku='kabuk'),g.silindir((x,h,0),(x,h+.30,0),.15,.01,n=9,doku='halat',renk=hx(0xffe0b0))) for x,h in((-.335,1.32),(0,1.42),(.335,1.26))]; [g.kutu((0,y,s*.15),(1.02,.11,.07),doku='koyu',pah=.015) for y in(.42,1.02) for s in(-1,1)]; [g.halka((0,y,0),.165,.02,10,4,doku='halat') for y in(.42,1.02)]; L.append(g)
g=Ag('kosea'); karton(g,(0,.45,0),(1.1,.9,1.1)); karton(g,(0,1.25,0),(.9,.7,.9),(0,.3,0)); g.kutu((0,1.25,0),(.16,.72,.92),r=(0,.3,0),doku='duz',renk=hx(0xf6e2b8),pah=0); bayrakD(g,0,0,1.6,1.1,MAV,.5,.32); L.append(g)
g=Ag('koseb'); g.silindir((0,0,0),(0,2.0,0),.36,.32,n=11,doku='kabuk'); [g.halka((0,y,0),.36,.035,14,5,doku='halat') for y in(.4,1.6)]; g.torna((0,1.95,0),[(.50,0),(.34,.26),(.03,.72)],10,doku='saman'); bayrakD(g,0,0,2.6,.7,MAV,.46,.28); L.append(g)
g=Ag('direka'); karton(g,(0,.36,0),(.62,.72,.70)); karton(g,(0,1.06,0),(.58,.68,.66),(0,.12,0)); g.kutu((0,1.10,0),(.62,.10,.72),doku='duz',renk=hx(0xf6e2b8),pah=0); L.append(g)
g=Ag('direkb'); g.silindir((0,0,0),(0,1.95,0),.28,.25,n=10,doku='kabuk'); g.silindir((0,1.95,0),(0,2.32,0),.255,.01,n=10,doku='halat',renk=hx(0xffe0b0)); [g.halka((0,y,0),.28,.03,12,4,doku='halat') for y in(.45,1.5)]; L.append(g)
for ad,dr in(('kanata1',1),('kanata0',-1)): g=Ag(ad); karton(g,(dr*.575,.45,0),(1.15,.90,.08)); [g.kutu((dr*.575,.45,0),(1.25,.07,.09),r=(0,0,s*.66),doku='duz',renk=hx(0xf6e2b8),pah=0) for s in(-1,1)]; L.append(g)
for ad,dr in(('kanatb1',1),('kanatb0',-1)): g=Ag(ad); [g.kutu((dr*(.145+i*.287),.65,0),(.275,1.30,.09),doku='tahta',renk=tj(k=.08),pah=.018) for i in range(4)]; [g.kutu((dr*.575,y,-.06),(1.15,.11,.07),doku='koyu',pah=.015) for y in(.35,.98)]; g.kutu((dr*.575,.66,-.06),(1.18,.10,.06),r=(0,0,dr*.55),doku='koyu',pah=.015); top(g,(dr*1.0,.66,.07),.05,'altin',n=7,m=5); L.append(g)
# --- kale: 1 karton, 2 tahta, sonra çağ renkli dört boy ---
def kaleKapi(g,z,w=.80,h=1.22,y=.30,ck=PT,kk=PD):
    with yerde(g,(0,y,z)):
        r=w/2; g.kutu((0,(h-r)/2,0),(w,h-r,.10),doku='tahta',renk=kk,pah=.012); g.torna((0,h-r,-.05),[(r,0),(r,.10),(.001,.10)],18,r=(pi/2,0,0),doku='tahta',renk=kk); g.halka((0,h-r,.04),r+.08,.08,14,6,rot_=(-pi/2,0,0),doku='siva',renk=ck,ay=.5); [g.kutu((s*(r+.08),(h-r)/2,.04),(.17,h-r,.18),doku='siva',renk=ck,pah=.025) for s in(-1,1)]; g.kutu((0,h/2,.06),(.03,h*.94,.02),doku='metal',pah=0); [ (g.kutu((0,yy,.065),(w*.92,.07,.025),doku='boyali',renk=PB_ if ck is PT else hx(0x9aa0b0),pah=.006),[top(g,(dx,yy,.09),.025,'metal',n=5,m=3) for dx in(-.3,-.12,.12,.3)]) for yy in(h*.22,h*.62)]; [top(g,(s*.09,h*.42,.10),.038,'altin',n=7,m=5) for s in(-1,1)]
g=Ag('kale1'); g.torna((0,0,0),[(1.6,0),(1.55,.16),(1.45,.20)],20,doku='kumas',renk=KT*.9); g.torna((0,.2,0),[(1.22,0),(1.12,2.05)],18,doku='kumas',renk=KT,ux=4); [g.kutu((math.sin(a)*1.13,2.36,math.cos(a)*1.13),(.42,.32,.12),r=(0,a,0),doku='kumas',renk=KT*1.05,pah=.02) for a in np.arange(9)*2*pi/9]; [g.kutu((math.sin(a)*1.18,1.2,math.cos(a)*1.18),(.13,1.9,.02),r=(-.045,a,0),doku='duz',renk=hx(0xf6e2b8),pah=0) for a in(1.2,2.8,4.6)]
g.torna((0,2.22,0),[(1.12,0),(.72,.42),(.03,1.2)],16,doku='kumas',renk=hx(0x5a94ff)); [pencere(g,(math.sin(a)*1.17,1.65,math.cos(a)*1.17),a,.30,.36) for a in(-.62,.62,2.2,4.0)]; kemerK(g,(0,.2,1.20),.74,1.10); top(g,(0,1.62,1.20),.17,'koyu',n=10,m=6,s=(1.1,.9,.2)); bayrakD(g,0,0,3.4,.9,SARI,.6,.36); L.append(g)
g=Ag('kale2'); g.torna((0,0,0),[(1.62,0),(1.58,.18),(1.45,.24)],18,doku='tas',ux=8)
for i in range(20): a=i/20*2*pi; h=2.0+.16*(i%2); g.silindir((math.sin(a)*1.17,.2,math.cos(a)*1.17),(math.sin(a)*1.12,h,math.cos(a)*1.12),.19,.18,n=7,doku='kabuk'); g.silindir((math.sin(a)*1.12,h,math.cos(a)*1.12),(math.sin(a)*1.11,h+.26,math.cos(a)*1.11),.18,.01,n=7,doku='halat',renk=hx(0xffe0b0))
[g.halka((0,y,0),1.34,.05,28,5,doku='halat') for y in(.62,1.75)]; g.torna((0,1.6,0),[(.95,0),(.92,.95),(1.02,1.0)],16,doku='tahta',ux=5); g.torna((0,2.6,0),[(1.22,0),(.84,.34),(.42,.86),(.03,1.35)],16,doku='kiremit',renk=hx(0x3f74d8),ux=4,keskin=False); [pencere(g,(math.sin(a)*.95,2.28,math.cos(a)*.95),a,.26,.30) for a in np.arange(6)*pi/3]; kemerK(g,(0,.24,1.36),.78,1.20,k=hx(0xb87a48)); [ (g.kutu((s*.68,1.62,1.32),(.40,.05,.05),doku='altin',pah=.008),g.yuzey(lambda u,v:(s*.68-.17+.34*u,1.60-(.66+.12*(1-abs(u*2-1)))*v,1.36+.02*math.sin(v*5)),4,4,'kumas',KIR)) for s in(-1,1)]; bayrakD(g,0,0,3.9,.9,SARI,.6,.36); L.append(g)
for kat in range(4):
    g=Ag('kale%d'%(kat+3)); H=1.75+kat*.22; T=.30+H
    g.torna((0,0,0),[(1.95,0),(1.92,.16),(1.80,.20)],8,r=(0,pi/8,0),doku='tas',renk=PWW*.88,ux=6); g.torna((0,.18,0),[(1.78,0),(1.76,.13),(1.2,.14)],8,r=(0,pi/8,0),doku='siva',renk=PT)
    k=round((H-.05)/.36)
    for i in range(k): # gövde: taş sıraları
        y0=.30+H*i/k; h=H/k
        for ax in(0,1):
            for s in(-1,1):
                n=5 if i%2 else 4; w=2.1/n
                for j in range(n): u=-1.05+w*(j+.5); g.kutu((u,y0+h/2,s*1.02) if ax==0 else (s*1.02,y0+h/2,u),(w-.012,h-.012,.12+q.uniform(-.015,.02)) if ax==0 else (.12+q.uniform(-.015,.02),h-.012,w-.012),doku='tas',renk=PWW*q.uniform(.86,1.0),pah=.026,olcek=.9)
    g.kutu((0,T+.02,0),(2.32,.12,2.32),doku='siva',renk=PT,pah=.03); g.kutu((0,T-.62,0),(2.18,.08,2.18),doku='siva',renk=PT,pah=.02)
    for i in range(5):
        u=-.84+i*.42
        for s in(-1,1): g.kutu((u,T+.20,s*1.02),(.25,.28,.20),doku='tas',renk=PWW,pah=.03,olcek=.8); g.kutu((s*1.02,T+.20,u),(.20,.28,.25),doku='tas',renk=PWW,pah=.03,olcek=.8)
    for x,z in((1.08,1.08),(-1.08,1.08),(1.08,-1.08),(-1.08,-1.08)): h=T+.25+(.3 if z<0 else 0); kuleS(g,x,z,.36,h,.98,14,ux=3); a=math.atan2(x,z); [isikP(g,(x+math.sin(a+d)*.355,h*.72,z+math.cos(a+d)*.355),a+d,.12,.24) for d in(-.6,.6)]
    h2=H+.95+kat*.3+.28; g.torna((0,T,0),[(.86,-.1),(.80,(h2-T)*.5),(.76,h2-T)],18,doku='tas',renk=PWW,ux=5,keskin=False); [g.halka((0,T+(h2-T)*t,0),.80,.03,18,4,doku='siva',renk=PT) for t in(.35,.7)] if kat>1 else None
    g.torna((0,h2,0),[(.76,-.08),(.95,.06),(.95,.18),(.8,.18)],18,doku='siva',renk=PT); [g.kutu((math.sin(a)*.89,h2+.24,math.cos(a)*.89),(.26,.20,.13),r=(0,a,0),doku='tas',renk=PWW,pah=.02,olcek=.8) for a in np.arange(12)*pi/6]; ch=1.30+kat*.12
    g.torna((0,h2+.30,0),[(.7,-.16),(1.04,0),(.86,ch*.16),(.56,ch*.44),(.26,ch*.76),(.04,ch)],20,doku='kiremit',renk=PR,ux=5,keskin=False); g.halka((0,h2+.31,0),1.04,.045,22,5,doku='altin'); [isikP(g,(math.sin(a)*.80,T+(h2-T)*.52,math.cos(a)*.80),a,.15,.30) for a in np.arange(6)*pi/3]
    # çatı pencereleri
    [ (g.kutu((math.sin(a)*.66,h2+.30+ch*.34,math.cos(a)*.66),(.22,.26,.22),r=(0,a,0),doku='siva',renk=PW,pah=.015),g.kutu((math.sin(a)*.775,h2+.30+ch*.34,math.cos(a)*.775),(.12,.16,.02),r=(0,a,0),doku='duz',renk=hx(0xffd868),mat=1,pah=0),g.torna((math.sin(a)*.68,h2+.42+ch*.34,math.cos(a)*.68),[(.20,0),(.01,.22)],4,r=(0,a+pi/4,0),doku='kiremit',renk=PR)) for a in(0,pi/2,pi,-pi/2)]
    tp=h2+.30+ch; g.torna((0,tp-.04,0),[(.09,0),(.13,.08),(.07,.18),(.03,.22)],10,doku='altin'); bayrakD(g,0,0,tp+.15,.75,PF,.62,.36)
    if kat==3: g.torna((0,tp-.16,0),[(.30,0),(.36,.03),(.40,.24),(.34,.24),(.30,.08)],14,doku='altin'); [ (g.silindir((math.sin(a)*.37,tp+.06,math.cos(a)*.37),(math.sin(a)*.42,tp+.32,math.cos(a)*.42),.07,.01,n=5,doku='altin'),top(g,(math.sin(a)*.42,tp+.34,math.cos(a)*.42),.035,renk=[KIR,MAV][i%2],n=6,m=4)) for i,a in enumerate(np.arange(8)*pi/4)]
    kaleKapi(g,1.10); [g.kutu((0,.27-i*.09,1.30+i*.20),(1.5-i*.12+.24*i,.10,.24),doku='tas',renk=PWW*1.0,pah=.018) for i in range(3)]; g.kutu((0,.335,1.27),(.62,.02,.40),doku='kumas',renk=PR,pah=0); g.kutu((0,.24,1.52),(.62,.02,.22),doku='kumas',renk=PR,pah=0)
    with yerde(g,(0,T-.32,1.12)): g.torna((0,0,-.02),[(.27,0),(.27,.06),(.21,.07),(.001,.05)],20,r=(pi/2,0,0),doku='altin'); top(g,(0,-.04,.05),.10,'koyu',hx(0xc87a44),9,5,s=(1.15,.9,.35)); [top(g,(dx,.08+dy,.05),.04,'koyu',hx(0xc87a44),6,4) for dx,dy in((-.12,-.02),(-.04,.045),(.04,.045),(.12,-.02))]
    for x,z,a in((.62,1.10,0),(-.62,1.10,0),(1.10,.42,pi/2),(1.10,-.42,pi/2),(-1.10,.42,-pi/2),(-1.10,-.42,-pi/2)):
        with yerde(g,(x,T-.10,z),a): g.kutu((0,0,.03),(.36,.05,.06),doku='altin',pah=.008); g.yuzey(lambda u,v:(-.15+.30*u,-.02-(.70+.13*(1-abs(u*2-1)))*v,.04+.02*math.sin(v*5)),4,5,'kumas',PR); top(g,(0,-.34,.065),.065,'altin',n=8,m=5,s=(1.1,.95,.3))
    [isikP(g,(s*1.09,.30+H*.42,0),s*pi/2,.20,.40) for s in(-1,1)]
    if kat>=1:
        for s in(-1,1): g.torna((s*.92,.30,1.55),[(.10,0),(.045,.07),(.04,.55),(.09,.60),(.13,.62)],9,doku='altin'); top(g,(s*.92,1.03,1.55),.13,renk=hx(0xffe28a),n=9,m=6,mat=1); g.torna((s*.92,1.13,1.55),[(.12,0),(.02,.10)],8,doku='altin')
    if kat>=2: [kuleS(g,math.sin(a)*1.34,math.cos(a)*1.34,.27,T+.85,.80,12,ux=3) for a in(pi/2,-pi/2,pi)]
    [ (yaprakTopu(g,(math.sin(a)*1.62,.42,math.cos(a)*1.62),.17,hx(0x3f8a2e),hx(0x9ad452),q,8,n=6,m=4,L=.11),top(g,(math.sin(a)*1.70,.52,math.cos(a)*1.70),.05,renk=KIR,n=5,m=3)) for a in(1.18,-1.18,2.0,-2.0)]
    L.append(g)
# --- yumakçı kulesi (tepesindeki kat 2.0) ---
g=Ag('yumakkule'); [ (g.kutu((math.cos(a)*.60,.12,math.sin(a)*.60),(.24,.24,.42),r=(0,-a,0),doku='tas',renk=hx(0xfff0d8)*q.uniform(.9,1.05),pah=.035,olcek=.8),g.kutu((math.cos(a+.3)*.57,.33,math.sin(a+.3)*.57),(.22,.20,.40),r=(0,-a-.3,0),doku='tas',renk=hx(0xfff0d8)*q.uniform(.9,1.05),pah=.035,olcek=.8)) for a in np.arange(9)*2*pi/9]; g.torna((0,.36,0),[(.62,0),(.60,.06),(.001,.07)],14,doku='parke')
for sx in(-1,1):
    for sz in(-1,1): g.silindir((sx*.40,.35,sz*.40),(sx*.36,1.98,sz*.36),.075,.065,n=8,doku='kabuk'); g.silindir((sx*.36,1.55,sz*.36),(sx*.60,1.94,sz*.60),.04,n=5,doku='koyu')
for a in np.arange(4)*pi/2:
    with yerde(g,(0,0,0),a): [g.kutu((0,y,.38),(.80,.07,.07),doku='koyu',pah=.012) for y in(.85,1.50)]; [g.kutu((0,1.18,.39),(.05,.86,.045),r=(0,0,s*.82),doku='tahta',pah=.01) for s in(-1,1)]; g.kutu((0,2.34,.62),(1.32,.07,.07),doku='boyali',renk=KRM,pah=.014); [g.kutu((u,2.19,.62),(.055,.28,.055),doku='boyali',renk=KRM,pah=.01) for u in(-.42,-.14,.14,.42)]; g.kutu((-.62,2.24,.62),(.10,.46,.10),doku='koyu',pah=.02); top(g,(-.62,2.50,.62),.06,'altin',n=7,m=5); g.yuzey(lambda u,v:(-.44+.88*u,1.93-(.18+.10*abs(math.sin(u*pi*3)))*v,.675),12,2,'kumas',KIR)
g.kutu((0,1.93,0),(1.40,.07,1.40),doku='koyu',pah=.015); [g.kutu((-.57+i*.19,2.01,0),(.185,.08,1.36),doku='tahta',renk=tj(k=.09),pah=.012) for i in range(7)]; [g.kutu((sx*.13,1.15,.60),(.045,1.75,.05),r=(-.10,0,0),doku='tahta',pah=.01) for sx in(-1,1)]; [g.kutu((0,.42+i*.23,.665-i*.0225),(.28,.04,.045),doku='koyu',pah=.008) for i in range(7)]
g.torna((.42,2.05,.42),[(.12,0),(.17,.18),(.15,.18)],11,doku='orgu'); [ (top(g,(.42+dx,2.27+dy,.42+dz),r,renk=k,n=9,m=6),g.halka((.42+dx,2.27+dy,.42+dz),r,.012,9,3,rot_=(.6,0,.4),doku='halat',renk=k*1.1)) for dx,dy,dz,r,k in((-.05,0,-.03,.08,hx(0xff7fb0)),(.06,0,.04,.075,hx(0x5fa0ff)),(0,.09,0,.07,SARI))]; g.kutu((-.42,2.13,.42),(.14,.18,.14),doku='duz',renk=hx(0xffd868),mat=1,pah=.02); g.torna((-.42,2.22,.42),[(.13,0),(.02,.10)],4,r=(0,pi/4,0),doku='metal'); bayrakD(g,-.55,-.55,2.05,1.0,KIR,.38,.24); L.append(g)
# --- tezgâh ---
g=Ag('tezgah'); g.kutu((0,.80,0),(2.2,.10,.92),doku='tahta',pah=.02); [g.kutu((-.92+i*.23,.42,.40),(.22,.70,.05),doku='tahta',renk=tj(k=.1),pah=.01) for i in range(9)]; g.kutu((0,.62,.44),(2.14,.09,.05),doku='koyu',pah=.012); [g.silindir((x,0,z),(x,h,z),.05,n=7,doku='boyali',renk=KRM) for x in(-1.02,1.02) for z,h in((-.4,2.2),(.48,1.80))]; tente(g,0,2.20,-.42,2.36,1.12,KIR,KRM,n=9,dus=.40)
for i,(k,t) in enumerate(((KIR,0),(TUR,0),(hx(0x7fd04a),0),(hx(0xe0a050),1))):
    x=-.75+i*.5; g.kutu((x,.92,.0),(.44,.14,.54),doku='tahta',pah=.012); [g.kutu((x,.97,s*.27),(.46,.12,.03),doku='koyu',pah=.006) for s in(-1,1)]
    for j in range(8): u=x-.13+(j%3)*.13; v=-.15+(j//3)*.15; top(g,(u,1.03+.02*(j%2),v),.078,'cuval' if t else 'duz',k if not t else hx(0xffd890),7,5,s=(1.4,.8,.8) if t else (1,1,1)); t or g.silindir((u,1.09,v),(u+.01,1.14,v),.012,n=4,doku='yosun')
g.kutu((0,1.52,.72),(.76,.32,.05),doku='tahta',pah=.02); top(g,(0,1.50,.75),.085,renk=KIR,n=8,m=5,s=(1.1,.9,.35)); g.silindir((.93,.85,.28),(.93,1.22,.28),.02,n=5,doku='metal'); g.kutu((.93,1.22,.28),(.32,.025,.025),doku='metal',pah=0); [g.torna((.93+s*.15,1.08,.28),[(.001,0),(.08,.03),(.075,.035)],10,doku='altin') for s in(-1,1)]; g.kutu((-1.02,1.55,.60),(.13,.17,.13),doku='duz',renk=hx(0xffd868),mat=1,pah=.02); L.append(g)
# --- çağ süsleri ---
g=Ag('surbayrak'); g.silindir((0,1.1,0),(0,3.7,0),.05,.035,n=7,doku='boyali',renk=KRM); top(g,(0,3.75,0),.085,'altin',n=8,m=6); g.yuzey(lambda u,v:(.05*math.sin(u*6),3.58-.56*v-.05*u,.04+.80*u),7,3,'kumas',PF); L.append(g)
g=Ag('mesale'); g.torna((0,0,0),[(.24,0),(.22,.12),(.10,.18),(.085,.90),(.16,1.02),(.25,1.12),(.26,1.28),(.20,1.28)],11,doku='metal',renk=BEYAZ*1.3); g.halka((0,1.26,0),.25,.03,14,4,doku='altin'); [top(g,(dx,1.40+dy,dz),r,renk=k,n=8,m=6,mat=1,s=(1,1.7,1)) for dx,dy,dz,r,k in((0,0,0,.17,hx(0xff7a20)),(.06,.10,.04,.09,hx(0xffd040)),(-.05,.14,-.02,.08,hx(0xffb030)))]; L.append(g)
g=Ag('heykel'); g.kutu((0,.10,0),(.86,.20,.86),doku='tas',renk=hx(0xfff4e0),pah=.03); g.kutu((0,.38,0),(.68,.40,.68),doku='siva',renk=KRM,pah=.03); g.kutu((0,.60,0),(.80,.08,.80),doku='altin',pah=.02)
o0=len(g.C); kedicik(g,(0,.64,0),0,hx(0xffc040),hx(0xffc040),1.15); [g.C.__setitem__(i,np.broadcast_to(hx(0xffc84a),g.C[i].shape).copy()) for i in range(o0,len(g.C))]; g.torna((0,1.62,0),[(.13,0),(.16,.12),(.14,.12)],9,doku='altin'); L.append(g)
# --- inşaat iskelesi (yarı genişlik 1.2) ---
g=Ag('iskele'); s=1.2; g.kutu((0,.06,0),(2.0,.12,2.0),doku='toprak',pah=.04,olcek=1.2); [g.silindir((sx*s,0,sz*s),(sx*s,2.1,sz*s),.055,n=7,doku='kabuk') for sx in(-1,1) for sz in(-1,1)]
for y in(.62,1.36): [ (g.silindir((-s-.15,y,sz*s),(s+.15,y,sz*s),.04,n=6,doku='tahta'),g.silindir((sz*s,y,-s-.15),(sz*s,y,s+.15),.04,n=6,doku='tahta')) for sz in(-1,1)]; [g.halka((sx*s,y,sz*s),.07,.022,9,4,doku='halat') for sx in(-1,1) for sz in(-1,1)]
[g.kutu((0,1.43,s-.42+i*.20),(2.3,.05,.19),doku='tahta',renk=tj(k=.1),pah=.01) for i in range(3)]; [g.silindir((-s,.05,sz*s),(s,1.30,sz*s),.03,n=5,doku='tahta') for sz in(-1,1)]; [g.silindir((.55+dx,0,1.65),(.55+dx,1.75,1.05),.03,n=5,doku='tahta') for dx in(-.15,.15)]; [g.silindir((.40,.2+i*.24,1.58-i*.083),(.70,.2+i*.24,1.58-i*.083),.022,n=4,doku='koyu') for i in range(6)]
[g.kutu((-.5+(i%3)*.36,.20+.2*(i//3),-.1),(.34,.19,.24),doku='tugla',pah=.02) for i in range(6)]; sandikci(g,1.62,.8,.36); g.kutu((-1.5,.24,1.0),(.52,.30,.44),doku='metal',pah=.05); g.kutu((-1.5,.38,1.0),(.44,.04,.36),doku='kum',pah=.01); g.silindir((-1.5,.4,1.0),(-1.32,.95,1.1),.02,n=5,doku='tahta'); L.append(g)
cikis(L,'/home/claude/work/liman3d/kale')
