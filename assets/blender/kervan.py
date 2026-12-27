from yapi import *
L=[]; q=np.random.default_rng(21); KUM=hx(0xffe2ac); KUM2=hx(0xf0c880); CIN=hx(0x2fa4b8); LCV=hx(0x3a6ab0)
def kemerP(g,p,a=0,w=.36,h=.5,k=KUM2,ic=None):
    with yerde(g,p,a):
        if ic is None: g.kutu((0,0,0),(w,h,.07),doku='pencere',tam=True,mat=1,pah=.01); g.torna((0,h/2,-.035),[(w/2,0),(w/2,.07),(.001,.07)],12,r=(pi/2,0,0),doku='duz',renk=hx(0xffe08a),mat=1)
        else: g.kutu((0,0,0),(w,h,.05),doku='koyu',renk=ic,pah=.005); g.torna((0,h/2,-.025),[(w/2,0),(w/2,.05),(.001,.05)],12,r=(pi/2,0,0),doku='koyu',renk=ic)
        g.halka((0,h/2,.02),w/2+.045,.05,12,5,rot_=(-pi/2,0,0),doku='siva',renk=k,ay=.5); [g.kutu((s*(w/2+.045),0,.02),(.09,h,.10),doku='siva',renk=k,pah=.012) for s in(-1,1)]
def deveD(g,x,z,a,k,y=.18,o=1.,yuk=KIR):
    with yerde(g,(x,y,z),a,o):
        top(g,(0,.62,0),.25,'tuy',k,12,8,s=(.95,1,1.6)); top(g,(0,.90,-.02),.17,'tuy',k*.92,10,7,s=(.9,1.2,1)); P=[A(0,.62,.34),A(0,.62,.52),A(0,.86,.60),A(0,1.06,.62)]; [g.silindir(u,v,r0,r1,n=8,doku='tuy',renk=k,kapak=False) for u,v,r0,r1 in zip(P[:-1],P[1:],(.13,.10,.085),(.10,.085,.075))]; top(g,(0,1.12,.70),.10,'tuy',k,10,7,s=(.85,.85,1.45)); top(g,(0,1.08,.82),.065,'tuy',hx(0xfff0d8),8,5)
        for s in(-1,1): g.silindir((s*.06,1.18,.62),(s*.10,1.28,.60),.035,.008,n=5,doku='tuy',renk=k); top(g,(s*.07,1.15,.76),.022,renk=BEYAZ*.03,n=6,m=4); [(g.silindir((s*.13,.48,z),(s*.13,.04,z),.055,.042,n=7,doku='tuy',renk=k),top(g,(s*.13,.03,z+.02),.06,'tuy',k*.8,7,4,s=(1,.6,1.2))) for z in(.26,-.26)]; g.kutu((s*.27,.62,-.02),(.12,.26,.36),doku='cuval',renk=yuk,pah=.04)
        g.kutu((0,.80,-.02),(.52,.05,.42),doku='kumas',renk=yuk,pah=.02); g.halka((0,.94,.60),.10,.02,10,4,doku='kumas',renk=SARI); g.silindir((0,.66,-.38),(0,.38,-.46),.02,.012,n=4,doku='tuy',renk=k)
# ==== KERVANSARAY ====
g=Ag('kervansaray'); g.kutu((0,.08,0),(5.0,.16,5.0),doku='tas',renk=KUM,pah=.05,olcek=1.6); g.kutu((0,.17,.15),(3.1,.04,3.2),doku='parke',pah=.01,olcek=1.4)
for c,b in(((0,1.1,-1.85),(4.4,1.9,.95)),((-1.95,.78,.1),(.95,1.25,3.4)),((1.95,.78,.1),(.95,1.25,3.4))): g.kutu(c,b,doku='siva',renk=KUM,pah=.03,olcek=1.8); g.kutu((c[0],.32,c[2]),(b[0]+.06,.32,b[2]+.06),doku='tas',renk=KUM,pah=.02,olcek=1.5); y=c[1]+b[1]/2; g.kutu((c[0],y+.04,c[2]),(b[0]+.14,.12,b[2]+.14),doku='siva',renk=KUM2,pah=.02); g.kutu((c[0],y-.14,c[2]),(b[0]+.03,.07,b[2]+.03),doku='cini',renk=CIN,pah=.005)
def dendan(g,x0,x1,y,z,yon='x',n=7):
    for i in range(n):
        t=x0+(x1-x0)*i/(n-1); p=(t,y+.12,z) if yon=='x' else (z,y+.12,t); b=(.26,.22,.14) if yon=='x' else (.14,.22,.26); g.kutu(p,b,doku='siva',renk=KUM,pah=.03); g.kutu((p[0],p[1]+.13,p[2]),(b[0]*.55 if yon=='x' else b[0],.08,b[2]*.55 if yon!='x' else b[2]),doku='siva',renk=KUM2,pah=.02)
dendan(g,-1.5,1.5,2.12,-1.38,n=6); dendan(g,-1.5,1.5,2.12,-2.32,n=6); [dendan(g,-1.2,1.4,1.46,x,'z',5) for x in(-2.40,2.40)]
for x in(-1.05,0,1.05): kemerP(g,(x,.52,-1.36),0,.56,.66,ic=hx(0x7a4a28)); kemerP(g,(x,1.56,-1.36),0,.28,.30)
for z in(-.75,.15,1.05): [kemerP(g,(k*1.465,.48,z),-k*pi/2,.44,.58,ic=hx(0x7a4a28)) or kemerP(g,(k*2.44,.96,z),k*pi/2,.26,.30) for k in(-1,1)]
# taç kapı
for s in(-1,1): g.kutu((s*1.62,.76,2.05),(1.1,1.2,.55),doku='siva',renk=KUM,pah=.03); dendan(g,s*1.25,s*2.0,1.34,2.25,n=3); g.kutu((s*.80,1.22,2.1),(.44,2.15,.80),doku='tas',renk=KUM,pah=.03,olcek=1.0); g.kutu((s*.80,1.70,2.51),(.26,.55,.03),doku='cini',renk=CIN,pah=.005); g.kutu((s*.80,.80,2.51),(.26,.9,.03),doku='cini',renk=LCV,pah=.005); g.kutu((s*.50,.74,2.42),(.50,1.12,.06),r=(0,s*.95,0),doku='koyu',renk=hx(0xe09a62),pah=.02); [g.kutu((s*.50,y,2.44),(.44,.05,.07),r=(0,s*.95,0),doku='altin',pah=0) for y in(.4,1.0)]
g.kutu((0,2.10,2.1),(2.04,.62,.80),doku='siva',renk=KUM,pah=.03); g.kutu((0,2.10,2.51),(1.75,.34,.03),doku='cini',renk=CIN,pah=.005); top(g,(0,2.08,2.53),.12,'altin',n=10,m=6,s=(1.1,.9,.4)); [top(g,(dx,2.21+dy,2.53),.045,'altin',n=7,m=4) for dx,dy in((-.13,-.02),(-.045,.04),(.045,.04),(.13,-.02))]; g.kutu((0,2.46,2.1),(2.24,.13,.98),doku='siva',renk=KUM2,pah=.025); g.halka((0,1.25,2.46),.60,.09,14,6,rot_=(-pi/2,0,0),doku='altin',ay=.5); g.kutu((0,1.88,2.30),(1.2,.20,.5),doku='siva',renk=KUM,pah=.01)
kubbe(g,(0,2.52,2.1),.46,CIN,18,1.05,6); [ (g.silindir((x,1.95,2.56),(x,1.82,2.56),.012,n=4,doku='metal'),g.torna((x,1.60,2.56),[(.05,0),(.09,.10),(.06,.20),(.02,.23)],8,doku='duz',renk=hx(0xffdc80),mat=1)) for x in(-.55,.55)]
for x,z,h in((-2.1,-2.05,2.7),(2.1,-2.05,2.7),(-2.15,2.05,1.85),(2.15,2.05,1.85)): g.torna((x,0,z),[(.58,0),(.58,.16),(.52,.22),(.46,h)],16,doku='siva',renk=KUM,ux=3,keskin=False); g.halka((x,h*.72,z),.485,.035,16,4,doku='cini',renk=CIN); g.torna((x,h,z),[(.46,-.02),(.58,.05),(.58,.13)],16,doku='siva',renk=KUM2); kubbe(g,(x,h+.12,z),.48,CIN if z<0 else hx(0xe8604a),16,1.05,6); kemerP(g,(x,h*.52,z+.49),0,.18,.28)
# avlu: şadırvan, develer, halılar, tezgâh, palmiye
g.torna((-.45,.18,.05),[(.48,0),(.48,.10),(.42,.14),(.42,.26),(.34,.26),(.34,.20)],14,doku='tas',ux=4); g.torna((-.45,.37,.05),[(.35,0),(.001,.01)],12,doku='duz',renk=hx(0x5cc8f4)); g.torna((-.45,.36,.05),[(.08,0),(.06,.30),(.20,.36),(.20,.40),(.05,.38),(.001,.50)],12,doku='tas')
deveD(g,.75,.45,-.5,hx(0xe8b878),yuk=KIR); deveD(g,-.75,1.10,.8,hx(0xd8a464),o=.92,yuk=LCV)
for i,(x,z,a,k,k2) in enumerate(((.95,-.95,.05,KIR,SARI),(-.85,-.95,-.1,LCV,KRM))): 
    with yerde(g,(x,.20,z),a): g.kutu((0,0,0),(.85,.02,.46),doku='kumas',renk=k,pah=0); g.kutu((0,.012,0),(.68,.012,.32),doku='kumas',renk=k2,pah=0); g.kutu((0,.02,0),(.48,.012,.18),doku='kumas',renk=k,pah=0); [g.kutu((s*.46,0,0),(.07,.012,.44),doku='halat',renk=KRM,pah=0) for s in(-1,1)]
for x,z,k in((1.30,1.55,None),(1.05,1.62,None),(-1.32,1.62,None)): g.torna((x,.18,z),[(.001,0),(.17,0),(.235,.09),(.22,.24),(.13,.33),(.06,.345),(.085,.41),(.001,.40)],10,doku='cuval',keskin=False)
palmiye(g,2.72,1.2,0,2.3,q,.45); palmiye(g,-2.75,.2,0,2.0,q,-.4); fici(g,-2.70,1.6,0,1.0); sandikci(g,2.75,-.2,.42); L.append(g)
# ==== POSTANE ====
g=Ag('postane'); OR=hx(0xffb03a); ev(g,1.5,1.2,1.0,'siva',hx(0xfff4d8),'kiremit',OR,ry=.74,m=4); kapiK(g,(-.20,.18,.61),w=.46,h=.78,k=hx(0xf0a848)*1.0); pencere(g,(.40,.76,.61),0,.42,.36,cicekli=True); [pencere(g,(s*.77,.78,0),s*pi/2,.34,.34) for s in(-1,1)]; tente(g,-.20,1.12,.60,.74,.40,KIR,KRM,n=5,dus=.14)
with yerde(g,(.12,1.72,.66)): g.kutu((0,0,0),(.76,.48,.07),doku='duz',renk=BEYAZ,pah=.03); g.kutu((0,0,.03),(.70,.42,.03),doku='duz',renk=hx(0xfff4e0),pah=.02); [g.kutu((s*.17,.07,.05),(.42,.03,.012),r=(0,0,s*.52),doku='duz',renk=KIR,pah=0) for s in(-1,1)]; top(g,(0,-.02,.055),.07,renk=KIR,n=9,m=5,s=(1,1,.3))
g.torna((1.22,0,.92),[(.24,0),(.24,.08),(.20,.10),(.20,.72),(.23,.74),(.23,.80),(.16,.92),(.001,.98)],16,doku='boyali',renk=KIR,ux=2); g.kutu((1.22,.62,1.115),(.24,.045,.03),doku='duz',renk=BEYAZ*.05,pah=0); g.kutu((1.22,.42,1.12),(.18,.14,.012),doku='duz',renk=KRM,pah=0)
sandikci(g,-1.18,.88,.38,0,.2); sandikci(g,-1.20,.86,.30,.38,-.2,hx(0xffe0b8)); g.kutu((-1.05,.05,1.25),(.34,.10,.24),r=(0,.4,0),doku='duz',renk=KRM,pah=.02)
# posta kuşu kafesi ve güvercinler
g.silindir((1.15,0,-.55),(1.15,1.45,-.55),.05,n=6,doku='koyu'); g.kutu((1.15,1.62,-.55),(.50,.36,.42),doku='tahta',pah=.02); g.torna((1.15,1.80,-.55),[(.42,0),(.03,.30)],4,r=(0,pi/4,0),doku='kiremit',renk=OR); [top(g,(1.15+dx,1.62,-.33),.07,renk=BEYAZ*.05,n=8,m=5,s=(1,1,.2)) for dx in(-.12,.12)]
def guvercin(g,p,a): 
    with yerde(g,p,a): top(g,(0,.09,0),.09,'tuy',BEYAZ,9,6,s=(.8,.85,1.35)); top(g,(0,.20,.09),.055,'tuy',BEYAZ,8,5); g.silindir((0,.20,.13),(0,.19,.18),.015,.003,n=4,doku='duz',renk=TUR); g.kutu((0,.10,-.15),(.10,.015,.12),doku='tuy',renk=hx(0xe0e8f8),pah=0); [top(g,(s*.07,.11,-.02),.07,'tuy',hx(0xe0e8f8),7,4,s=(.3,.7,1.4)) for s in(-1,1)]
guvercin(g,(.45,1.98,0),.8); guvercin(g,(1.0,1.80,-.30),.2); guvercin(g,(-.45,1.98,.02),-.6); bayrakD(g,-1.05,-.62,0,2.2,OR); L.append(g)
# ==== BANKA ====
g=Ag('banka'); TS=hx(0xfff6e8); [g.kutu((0,.06+.10*i,.02),(2.55-i*.14,.11,2.05-i*.14),doku='tas',renk=TS,pah=.025,olcek=1.4) for i in range(4)]; g.kutu((0,1.06,-.22),(1.95,1.36,1.22),doku='siva',renk=TS,pah=.03); g.kutu((0,.58,-.22),(2.0,.30,1.28),doku='tas',renk=TS,pah=.02,olcek=1.2)
for x in(-.86,-.32,.32,.86): g.torna((x,.38,.64),[(.17,0),(.17,.06),(.12,.10),(.105,.65),(.095,1.16),(.15,1.22),(.17,1.32)],14,doku='siva',renk=BEYAZ,keskin=False)
g.kutu((0,1.80,.0),(2.22,.18,1.72),doku='siva',renk=TS,pah=.03); g.kutu((0,1.92,.0),(2.34,.08,1.84),doku='altin',pah=.015); g.ek([(-1.1,1.95,.86),(1.1,1.95,.86),(0,2.60,.86)],[(0,0,1)]*3,[(0,0),(1,0),(.5,.6)],[(0,1,2)],'siva',TS); g.ek([(1.1,1.95,-.84),(-1.1,1.95,-.84),(0,2.60,-.84)],[(0,0,-1)]*3,[(0,0),(1,0),(.5,.6)],[(0,1,2)],'siva',TS)
YSB=hx(0x3fa070); l=math.hypot(1.17,.68)
for s in(-1,1): [g.kutu((s*(.15+.29*i),2.61-.17*i,.0),(l/4+.05,.06,1.94),r=(0,0,-s*math.atan2(.68,1.17)),doku='kiremit',renk=YSB,pah=.014,olcek=.8) for i in range(4)]; g.kutu((s*.58,2.32,.90),(l+.06,.09,.09),r=(0,0,-s*math.atan2(.68,1.17)),doku='altin',pah=.015)
with yerde(g,(0,2.16,.90)): g.torna((0,0,-.05),[(.27,0),(.27,.10),(.22,.12),(.22,.09),(.001,.09)],24,r=(pi/2,0,0),doku='altin'); top(g,(0,-.03,.07),.085,'altin',hx(0xfff0b0),n=9,m=5,s=(1.1,.9,.3)); [top(g,(dx,.07+dy,.07),.033,'altin',hx(0xfff0b0),n=6,m=4,s=(1,1,.4)) for dx,dy in((-.09,-.01),(-.03,.03),(.03,.03),(.09,-.01))]
kemerK(g,(0,.38,.40),.52,.98,k=hx(0x58a878)*1.1,cer='altin'); [kemerP(g,(x,.98,.41),0,.24,.44,k=TS) for x in(-.60,.60)]; [kemerP(g,(s*.98,1.02,z),s*pi/2,.28,.50,k=TS) for s in(-1,1) for z in(-.45,.05)]
for x,n in((1.32,5),(-1.32,7),(1.05,3)): z=1.0 if abs(x)>1.1 else 1.32; [g.torna((x+q.uniform(-.015,.015),.05*i,z),[(.001,0),(.15,0),(.155,.02),(.15,.045),(.001,.045)],14,doku='altin') for i in range(n)]
g.torna((-1.05,0,1.30),[(.001,0),(.14,0),(.20,.10),(.17,.24),(.09,.29),(.13,.35),(.001,.33)],10,doku='cuval',renk=hx(0xc8f0b0),keskin=False); [top(g,(-1.05+.1*math.cos(a),.03,1.55+.1*math.sin(a)),.05,'altin',n=7,m=3,s=(1,.35,1)) for a in(0,1.5,3,4.5)]; L.append(g)
# ==== VERGİ DAİRESİ ====
g=Ag('vergid'); MV=hx(0x4a80e8); [g.kutu((0,.05+.09*i,0),(2.3-i*.12,.10,1.95-i*.12),doku='tas',pah=.02,olcek=1.4) for i in range(2)]; g.kutu((0,.86,-.1),(1.9,1.34,1.4),doku='siva',renk=hx(0xfff2dc),pah=.03); g.kutu((0,.34,-.1),(1.95,.28,1.45),doku='tas',pah=.02,olcek=1.2); g.kutu((0,1.56,-.1),(2.10,.14,1.60),doku='boyali',renk=KRM,pah=.02)
for s in(-1,1): catiP(g,2.24,.86,1.60,0,2.30,s,'kiremit',MV,0,-.1,4,5)
g.silindir((-1.16,2.36,-.1),(1.16,2.36,-.1),.07,n=7,doku='boyali',renk=KRM)
for s in(-1,1): g.kutu((s*1.02,1.84,-.1),(.08,.50,1.0),doku='siva',renk=hx(0xfff2dc),pah=.01)
g.kutu((0,2.34,-.1),(.56,.42,.50),doku='siva',renk=hx(0xfff2dc),pah=.02); g.torna((0,2.55,-.1),[(.48,0),(.36,.14),(.05,.42)],4,r=(0,pi/4,0),doku='kiremit',renk=MV); g.torna((0,2.95,-.1),[(.05,0),(.08,.05),(.02,.12),(.001,.30)],8,doku='altin')
with yerde(g,(0,2.35,.16)): g.torna((0,0,-.02),[(.17,0),(.17,.04),(.001,.045)],20,r=(pi/2,0,0),doku='duz',renk=BEYAZ); g.halka((0,0,.02),.17,.025,18,4,rot_=(pi/2,0,0),doku='altin'); g.kutu((0,.05,.035),(.02,.11,.01),doku='koyu',pah=0); g.kutu((.035,0,.035),(.08,.02,.01),doku='koyu',pah=0)
for x in(-.68,-.24,.24,.68): g.torna((x,.19,.78),[(.12,0),(.12,.05),(.08,.08),(.07,1.16),(.12,1.22),(.13,1.30)],12,doku='siva',renk=BEYAZ,keskin=False)
g.kutu((0,1.52,.70),(1.75,.12,.44),doku='siva',renk=TS,pah=.02); kemerK(g,(0,.19,.62),.50,.94,k=hx(0x7090d8)*1.1,cer='siva',ck=TS); [kemerP(g,(x,.92,.61),0,.26,.42,k=TS) for x in(-.55,.55)]; [kemerP(g,(s*.96,.92,-.1),s*pi/2,.34,.46,k=TS) for s in(-1,1)]
with yerde(g,(0,1.74,.92)): g.torna((0,0,-.03),[(.25,0),(.25,.06),(.20,.07),(.001,.05)],20,r=(pi/2,0,0),doku='altin'); g.kutu((0,.0,.05),(.025,.22,.015),doku='koyu',pah=0); g.kutu((0,.08,.05),(.24,.02,.015),doku='koyu',pah=0); [ (g.torna((s*.11,-.03,.05),[(.05,0),(.04,-.03),(.001,-.04)],8,doku='koyu'),g.ip((s*.11,.08,.05),(s*.11,-.02,.05),r=.004,doku='koyu')) for s in(-1,1)]
g.kutu((1.32,.20,.75),(.62,.40,.44),doku='tahta',pah=.02); [g.kutu((1.32+.03*(i%2),.43+i*.05,.75),(.32,.045,.40),r=(0,i*.35,0),doku='duz',renk=[BEYAZ,KRM][i%2],pah=.005) for i in range(5)]; g.torna((1.55,.40,.62),[(.05,0),(.06,.08),(.03,.10)],8,doku='duz',renk=LAC); g.silindir((1.55,.46,.62),(1.62,.72,.56),.012,.03,n=5,doku='tuy',renk=BEYAZ); fici(g,-1.32,.70,0,1.0,ic=SARI); [top(g,(-1.32+math.cos(a)*.08,.52,.70+math.sin(a)*.08),.05,'altin',n=7,m=3,s=(1,.4,1)) for a in(0,2,4)]; bayrakD(g,-1.05,-.85,0,2.5,MV); bayrakD(g,1.05,-.85,0,2.5,KIR); L.append(g)
# ==== HAMAM ====
g=Ag('hamam'); MR=hx(0xfffaf0); GK=hx(0x68c8d8); g.kutu((0,.10,0),(2.4,.20,2.2),doku='tas',renk=MR,pah=.04,olcek=1.5); g.kutu((0,.76,0),(1.95,1.14,1.75),doku='siva',renk=MR,pah=.03); g.kutu((0,.36,0),(2.0,.30,1.8),doku='cini',renk=GK,pah=.015,olcek=1.0); g.kutu((0,1.36,0),(2.12,.12,1.92),doku='siva',renk=hx(0xf4e4c8),pah=.02); g.torna((0,1.42,0),[(.98,0),(.94,.12),(.90,.22)],20,doku='siva',renk=MR,ux=4)
kubbe(g,(0,1.62,0),.90,GK,24,.92,8,'cini'); [kubbe(g,(x,1.42,z),.27,GK,12,1.0,0,'cini') for x in(-.80,.80) for z in(-.70,.70)]; [top(g,(math.sin(a)*.72,1.62+.52,math.cos(a)*.72),.07,renk=hx(0xfff0a8),n=7,m=5,mat=1) for a in np.arange(8)*pi/4+.2]
kemerK(g,(0,.20,.89),.54,.96,k=hx(0xc88048),cer='cini',ck=GK); [kemerP(g,(x,.86,.88),0,.26,.36,k=hx(0xf4e4c8)) for x in(-.66,.66)]; [kemerP(g,(s*.99,.86,z),s*pi/2,.26,.36,k=hx(0xf4e4c8)) for s in(-1,1) for z in(-.4,.4)]
g.torna((1.42,0,1.05),[(.52,0),(.52,.08),(.46,.12),(.46,.30),(.50,.33),(.38,.33),(.38,.22)],16,doku='cini',renk=GK,ux=4); g.torna((1.42,.28,1.05),[(.39,0),(.001,.01)],14,doku='duz',renk=hx(0x7fdcff)); [top(g,(1.42+math.cos(a)*r,.32,1.05+math.sin(a)*r),.075*o,renk=BEYAZ,n=8,m=5) for a,r,o in((0,.2,1),(1.5,.22,1.2),(2.8,.18,.9),(4.0,.24,1.1),(5.1,.12,.8))]; top(g,(1.36,.36,1.08),.10,renk=hx(0xffd23a),n=9,m=6,s=(.8,.7,1.2)); top(g,(1.36,.46,1.15),.06,renk=hx(0xffd23a),n=8,m=5); g.silindir((1.36,.45,1.20),(1.36,.45,1.25),.025,.01,n=5,doku='duz',renk=TUR)
for i,k in enumerate((KIR,BEYAZ,GK)): g.silindir((-1.55,.10+.11*i,.95),(-1.05,.10+.11*i,.95),.065,n=8,doku='kumas',renk=k)
g.kutu((-1.30,.03,.95),(.66,.05,.34),doku='tahta',pah=.01); g.silindir((-1.62,0,.35),(-1.62,.95,.35),.03,n=5,doku='tahta'); g.silindir((-1.62,0,-.45),(-1.62,.95,-.45),.03,n=5,doku='tahta'); g.silindir((-1.62,.92,.35),(-1.62,.92,-.45),.018,n=5,doku='tahta'); [g.yuzey(lambda u,v,z=z:(-1.60+.05*math.sin(v*5),.92-.5*v,z-.28*u),3,4,'kumas',k) for z,k in((.28,KIR),(-.08,BEYAZ))]; g.torna((-.75,1.42,-.45),[(.12,0),(.11,.7),(.15,.74),(.15,.82),(.09,.82)],10,doku='tugla') if False else None; g.torna((0,1.62+.82,0),[(.0,0)],3) if False else None; L.append(g)
# ==== TERZİ ====
g=Ag('terzi'); LL=hx(0xc07ae8); PM=hx(0xff8fc0); ev(g,1.6,1.3,1.1,'siva',hx(0xffe4f2),'kiremit',LL,ah='boyali',ar=PM,ry=.78,m=4,sac=BEYAZ); kapiK(g,(.42,.18,.67),w=.46,h=.80,k=hx(0xf090c0)*1.0,ck=BEYAZ); g.kutu((-.34,.72,.665),(.78,.64,.06),doku='pencere',tam=True,mat=1,pah=.01); g.kutu((-.34,.38,.74),(.90,.08,.24),doku='boyali',renk=BEYAZ,pah=.015); tente(g,0,1.24,.66,1.62,.46,PM,BEYAZ,n=8,dus=.17)
def manken(g,x,z,k,k2,y=0): g.torna((x,y,z),[(.18,0),(.16,.04),(.03,.07),(.025,.46)],8,doku='koyu'); g.torna((x,y+.44,z),[(.26,0),(.20,.12),(.11,.26),(.145,.42),(.12,.52),(.05,.56),(.04,.62)],14,doku='kumas',renk=k,keskin=False); g.halka((x,y+.70,z),.115,.025,12,4,doku='kumas',renk=k2); top(g,(x,y+1.10,z),.05,'altin',n=7,m=5)
manken(g,1.25,.90,MAV*1.2,SARI); manken(g,-1.28,.10,KIR,BEYAZ)
for i,k in enumerate((KIR,SARI,YES,MAV,hx(0xa060e0))): x,y=-1.38+(i%3)*.25+.12*(i//3),.115+.20*(i//3); g.torna((x,y,.78),[(.105,0),(.11,.02),(.105,.36)],10,r=(pi/2,0,0),doku='kumas',renk=k); g.silindir((x,y,.74),(x,y,1.18),.03,n=6,doku='tahta')
with yerde(g,(-.42,1.74,.70)): g.torna((0,-.22,0),[(.19,0),(.19,.05),(.09,.07),(.09,.36),(.19,.38),(.19,.43)],12,doku='tahta',renk=hx(0xffe0b0)); g.torna((0,-.15,0),[(.10,0),(.15,.02),(.15,.27),(.10,.29)],12,doku='halat',renk=PM); g.silindir((-.32,-.30,.16),(.30,.34,.16),.014,.022,n=5,doku='celik'); g.halka((.32,.36,.16),.035,.010,8,3,rot_=(pi/2,0,0),doku='celik')
[pencere(g,(s*.82,.82,0),s*pi/2,.36,.38,k=BEYAZ,cicekli=(s>0)) for s in(-1,1)]; L.append(g)
# ==== İKSİRHANE ====
g=Ag('iksir'); MR2=hx(0x8a4ad0); g.torna((0,0,0),[(1.25,0),(1.25,.10),(1.18,.16)],18,doku='tas',renk=hx(0xe0d8f0),ux=6); g.torna((0,.14,-.1),[(.94,0),(.90,.5),(.88,1.0),(.94,1.5)],18,doku='siva',renk=hx(0xe8d4ff),ux=4,keskin=False); g.torna((0,.14,-.1),[(.98,0),(.95,.32)],18,doku='tas',renk=hx(0xe0d8f0),ux=4); [ [g.silindir(u,v,.045,n=5,doku='koyu',kapak=False) for u,v in zip(P[:-1],P[1:])] for P in [[A(math.sin(a)*r,.14+y,-.1+math.cos(a)*r) for y,r in((0,.95),(.5,.92),(1.0,.90),(1.5,.95))] for a in np.arange(6)*1.047+.5]]
P=[(0,1.60,-.1,1.24),(.02,1.95,-.1,.92),(.06,2.35,-.08,.62),(.16,2.80,-.02,.36),(.34,3.20,.08,.17),(.58,3.42,.20,.05)] # eğri cadı külahı
for (x0,y0,z0,r0),(x1,y1,z1,r1) in zip(P[:-1],P[1:]): g.silindir((x0,y0,z0),(x1,y1,z1),r0,r1,n=18,doku='kiremit',renk=MR2)
g.torna((0,1.60,-.1),[(1.24,.0),(1.20,-.08),(.9,-.08)],18,doku='boyali',renk=hx(0xf0c860)); g.halka((.03,2.05,-.1),.83,.07,20,5,doku='altin'); top(g,(.62,3.40,.22),.10,renk=hx(0xffe88a),n=9,m=6,mat=1); [top(g,(math.sin(a)*r+dx,y,math.cos(a)*r-.1),.07,renk=hx(0xffe88a),n=5,m=4,mat=1) for a,r,y,dx in((.5,.98,1.95,0),(-.4,.88,2.12,.03),(1.3,.80,2.25,.03),(-.1,.60,2.55,.08),(-1.2,.9,2.0,0))]
kemerK(g,(0,.16,.80),.54,.96,k=hx(0xa070e0)*1.1,cer='tas',ck=hx(0xe0d8f0)); [ (g.torna((math.sin(a)*.89,1.12,-.1+math.cos(a)*.89),[(.17,-.03),(.17,.03),(.001,.03)],14,r=(pi/2,0,0) if abs(a)<.1 else (pi/2,0,0),doku='duz',renk=hx(0x9ff0ff),mat=1) if False else top(g,(math.sin(a)*.88,1.12,-.1+math.cos(a)*.88),.17,renk=hx(0x9ff0ff),n=12,m=7,mat=1,s=(1,1,.35),R=(0,a,0)),g.halka((math.sin(a)*.90,1.12,-.1+math.cos(a)*.90),.18,.035,14,5,rot_=(pi/2,0,0) if abs(a)<.01 else (pi/2,0,a),doku='koyu')) for a in(.75,-.75)]
g.torna((1.22,.10,.95),[(.001,.0),(.22,.02),(.36,.14),(.38,.30),(.31,.46),(.35,.52),(.29,.52)],16,doku='metal',keskin=False); g.torna((1.22,.55,.95),[(.31,0),(.001,.02)],14,doku='duz',renk=hx(0x7aff5a),mat=1); [top(g,(1.22+math.cos(a)*r,.60+.05*i,.95+math.sin(a)*r),.05+.012*(i%3),renk=hx(0xa8ff80),n=7,m=5,mat=1) for i,(a,r) in enumerate(((0,.12),(2,.18),(4,.14),(1,.05),(3,.1)))]; [g.silindir((1.22+math.cos(a)*.3,0,.95+math.sin(a)*.3),(1.22+math.cos(a)*.26,.18,.95+math.sin(a)*.26),.035,n=5,doku='metal') for a in(.5,2.6,4.7)]; [top(g,(1.22+math.cos(a)*.14,.04,.95+math.sin(a)*.14),.08,renk=[hx(0xff7a20),hx(0xffc040)][i%2],n=6,m=4,mat=1) for i,a in enumerate((0,1.6,3.1,4.7))]
g.kutu((-1.20,.36,.72),(.80,.06,.40),doku='tahta',pah=.012); [g.silindir((-1.20+sx*.34,0,.72+sz*.14),(-1.20+sx*.34,.34,.72+sz*.14),.03,n=5,doku='koyu') for sx in(-1,1) for sz in(-1,1)]
for i,k in enumerate((hx(0xff5a8a),hx(0x5ae0ff),hx(0xffd23a),hx(0x7aff6a))): x=-1.48+i*.19; g.torna((x,.39,.72+.05*(-1)**i),[(.001,0),(.075,.02),(.085,.09),(.03,.17),(.03,.22),(.04,.23)],10,doku='duz',renk=k,mat=1,keskin=False); g.silindir((x,.61,.72+.05*(-1)**i),(x,.66,.72+.05*(-1)**i),.026,n=6,doku='tahta')
for x,z,r in((-1.05,-.75,.14),(-1.22,-.60,.10),(1.10,-.70,.13)): g.silindir((x,0,z),(x,r*1.6,z),r*.4,n=7,doku='duz',renk=KRM); g.torna((x,r*1.4,z),[(r*1.3,0),(r*1.1,r*.6),(r*.5,r*1.05),(.001,r*1.2)],11,doku='duz',renk=hx(0xb060f0),keskin=False); [top(g,(x+math.cos(a)*r*.75,r*2.1,z+math.sin(a)*r*.75),r*.18,renk=KRM,n=5,m=3) for a in(.5,2.0,3.6,5.1)]
g.silindir((-.72,.2,1.02),(-.92,1.15,.86),.025,n=5,doku='tahta'); g.silindir((-.72,.22,1.02),(-.68,.0,1.05),.05,.11,n=8,doku='saman'); L.append(g)
# ==== GAR ====
g=Ag('gar'); TU=hx(0xffffff); MG=hx(0x3f78d0); g.kutu((0,.12,0),(6.1,.24,11.5),doku='tas',pah=.04,olcek=1.8); g.kutu((3.55,.15,.6),(1.9,.30,17.4),doku='parke',pah=.03,olcek=1.6); g.kutu((4.44,.16,.6),(.17,.32,17.4),doku='boyali',renk=SARI,pah=.02)
for i in range(4): # tuğla gövde parça parça: doku uzamasın
    for s in(-1,1): g.kutu((s*2.24,1.50,-3.9+i*2.4+.1),(.14,2.4,2.4),doku='tugla',pah=.01,olcek=2.4)
g.kutu((0,1.50,4.55),(4.6,2.4,.14),doku='tugla',pah=.01,olcek=2.4) if False else [g.kutu((x,1.50,4.52),(1.55,2.4,.16),doku='tugla',pah=.01,olcek=1.6) for x in(-1.52,0,1.52)]; [g.kutu((x,1.50,-4.92),(1.55,2.4,.16),doku='tugla',pah=.01,olcek=1.6) for x in(-1.52,0,1.52)]
g.kutu((0,.40,-.2),(4.74,.26,9.75),doku='tas',pah=.03,olcek=1.6); g.kutu((0,2.72,-.2),(4.86,.20,9.86),doku='boyali',renk=KRM,pah=.03); [g.kutu((sx*2.30,1.5,z),(.24,2.45,.30),doku='siva',renk=KRM,pah=.02) for sx in(-1,1) for z in(-4.85,-2.6,-.3,2.0,4.45)]
e=.62; ry=1.85; 
for s in(-1,1): # çatı: kiremit ve cam bölmeler
    for i in range(7):
        z=-4.42+i*1.42; cam_=i%2==1
        for k in range(5):
            t=(k+.5)/5; x=s*(2.72-2.35*t); y=2.72+1.62*t+.06; g.kutu((x,y,z),(2.88/5+.05,.07,1.42 if not cam_ else 1.42),r=(0,0,-s*(e-.02)),doku='kiremit',renk=MG if not cam_ or k in(0,4) else hx(0xbfeaff),pah=.012,olcek=.8) if not cam_ or k in(0,4) else g.kutu((x,y-.01,z),(2.88/5+.02,.05,1.36),r=(0,0,-s*(e-.02)),doku='duz',renk=hx(0xaee6fa),pah=0,mat=1)
        if i: g.kutu((s*1.54,3.58,z-.71),(2.95,.12,.10),r=(0,0,-s*(e-.02)),doku='boyali',renk=KRM,pah=.012)
    [g.kutu((s*1.54,3.58,z),(3.0,.14,.14),r=(0,0,-s*(e-.02)),doku='boyali',renk=KRM,pah=.015) for z in(-5.15,4.82)]; g.kutu((s*2.78,2.76,-.2),(.10,.12,10.1),doku='altin',pah=.015)
g.kutu((0,4.45,-.2),(.95,.46,7.6),doku='duz',renk=hx(0xffe8a0),pah=.01,mat=1); [g.kutu((0,4.45,-3.95+i*.94),(1.0,.48,.08),doku='boyali',renk=KRM,pah=.01) for i in range(9)]; [g.kutu((s*.36,4.80,-3.65+j*.99),(.80,.07,1.0),r=(0,0,-s*.35),doku='kiremit',renk=MG,pah=.012,olcek=1.0) for s in(-1,1) for j in range(8)]; g.silindir((0,4.94,-4.2),(0,4.94,3.8),.06,n=7,doku='altin')
for z,s in((4.60,1),(-4.98,-1)): g.ek([(-2.4,2.8,z),(2.4,2.8,z),(0,4.42,z)] if s>0 else [(2.4,2.8,z),(-2.4,2.8,z),(0,4.42,z)],[(0,0,s)]*3,[(0,0),(1,0),(.5,.65)],[(0,1,2)],'tugla',TU)
with yerde(g,(0,3.42,4.64)): g.torna((0,0,-.02),[(.60,0),(.60,.10),(.46,.10),(.46,.06),(.001,.06)],24,r=(pi/2,0,0),doku='siva',renk=KRM); g.torna((0,0,.04),[(.45,0),(.001,.02)],20,r=(pi/2,0,0),doku='duz',renk=hx(0xffe28a),mat=1); [g.kutu((0,0,.07),(.04,.9,.03),r=(0,0,a),doku='koyu',pah=0) for a in(0,1.047,2.094)]; top(g,(0,-.02,.10),.12,'altin',n=10,m=6,s=(1.1,.9,.4)); [top(g,(dx,.11+dy,.10),.045,'altin',n=6,m=4) for dx,dy in((-.13,-.02),(-.045,.04),(.045,.04),(.13,-.02))]
[kemerP(g,(s*2.33,1.45,-3.75+i*1.72*1.0),s*pi/2,.52,.95,k=KRM) for s in(-1,1) for i in range(5)]; [kemerP(g,(x,1.45,4.62),0,.62,.95,k=KRM) for x in(-1.45,1.45)]; kemerK(g,(0,.24,4.62),1.15,2.05,k=hx(0xd88a50),cer='siva',ck=KRM); [g.kutu((0,.05+i*.08,6.3-i*.32),(2.7-i*.3,.09,.36),doku='tas',pah=.015) for i in range(3)]; tente(g,0,2.62,4.62,1.9,.75,KIR,KRM,n=8,dus=.25)
for x,z in((-1.5,-3.3),(1.55,1.0)): baca(g,x,z,3.3,1.15,.42)
# saat kulesi
X,Z=-2.35,3.7; [g.kutu((X,.95+1.75*i+.05,Z),(1.70,1.76,1.70),doku='tugla',pah=.03,olcek=1.7) for i in range(3)]; g.kutu((X,.30,Z),(1.92,.5,1.92),doku='tas',pah=.04,olcek=1.2); [g.kutu((X+sx*.82,2.85,Z+sz*.82),(.22,5.2,.22),doku='siva',renk=KRM,pah=.02) for sx in(-1,1) for sz in(-1,1)]; [g.kutu((X,y,Z),(1.96,.18,1.96),doku='boyali',renk=KRM,pah=.025) for y in(2.75,5.48)]; g.kutu((X,6.25,Z),(1.62,1.42,1.62),doku='siva',renk=hx(0xfff4dc),pah=.04); g.kutu((X,7.0,Z),(2.04,.18,2.04),doku='altin',pah=.03)
for k in range(5):
    t0,t1=k/5,(k+1)/5; r0,r1=1.08*(1-t0*.94),1.08*(1-t1*.94)
    for a in np.arange(4)*pi/2:
        with yerde(g,(X,7.05,Z),a): e2=math.atan2(1.55/5,1.08*.94/5); g.kutu((0,(t0+t1)/2*1.55+.03,(r0+r1)/2),(r0*2+.02,.06,.40),r=(e2,0,0),doku='kiremit',renk=MG,pah=.012,olcek=.8)
g.torna((X,8.55,Z),[(.12,0),(.18,.08),(.10,.20),(.03,.26),(.02,.62),(.001,.68)],10,doku='altin'); [g.silindir((X+s*.62,7.10,Z+.78),(X+s*.70,7.62,Z+.74),.22,.015,n=5,doku='kiremit',renk=MG) for s in(-1,1)]; [g.silindir((X+s*.62,7.12,Z+.92),(X+s*.69,7.48,Z+.86),.12,.01,n=4,doku='duz',renk=hx(0xffb8b8)) for s in(-1,1)]
for a in np.arange(4)*pi/2:
    with yerde(g,(X,6.25,Z),a): g.torna((0,0,.80),[(.60,0),(.60,.08),(.52,.10),(.52,.06),(.001,.06)],26,r=(pi/2,0,0),doku='altin'); g.torna((0,0,.86),[(.52,0),(.001,.01)],22,r=(pi/2,0,0),doku='duz',renk=BEYAZ,mat=0); [g.kutu((math.sin(b)*.42,math.cos(b)*.42,.885),(.035,.09,.015),r=(0,0,-b),doku='koyu',pah=0) for b in np.arange(12)*pi/6]; g.kutu((0,.14,.90),(.05,.34,.02),doku='koyu',pah=0); g.kutu((.11,0,.90),(.25,.05,.02),doku='koyu',pah=0); top(g,(0,0,.90),.05,'altin',n=7,m=4)
    with yerde(g,(X,1.0,Z),a): [kemerP(g,(0,y,.87),0,.34,.62,k=KRM) for y in(.6,2.8)]
# peron saçağı
for i in range(7): z=-6.6+i*2.4; g.torna((3.95,.30,z),[(.15,0),(.13,.10),(.065,.16),(.055,2.1),(.11,2.2),(.12,2.28)],10,doku='metal'); g.kutu((3.35,2.58,z),(1.65,.09,.09),doku='metal',pah=.015); g.silindir((3.95,2.05,z),(3.50,2.55,z),.03,n=5,doku='metal'); (i%2) and (g.silindir((3.95,2.5,z+.35),(3.95,2.34,z+.35),.012,n=4,doku='metal'),top(g,(3.95,2.24,z+.35),.14,renk=hx(0xffe9a0),n=9,m=6,mat=1))
for i in range(13): z=-6.6+i*1.2; g.kutu((3.46,2.76,z),(2.08,.07,1.2),r=(0,0,-.10),doku='kiremit' if i%2==0 else 'duz',renk=hx(0xe8504a) if i%2==0 else hx(0xaee6fa),pah=.01,olcek=.9,mat=0 if i%2==0 else 1)
[g.ek([(4.50,2.64,z),(4.50,2.64,z+.58),(4.50,2.36,z+.29)],[(1,0,0)]*3,[(.3,.3),(.6,.3),(.5,.6)],[(0,1,2)],'kumas',KRM if i%2 else KIR,2) for i,z in enumerate(np.arange(-7.15,8.3,.6))]
[sandikci(g,x,z,h,.30,x*z) for x,z,h in((3.1,6.6,.58),(3.75,7.2,.50),(3.15,7.45,.44),(3.1,-7.2,.54))]; [g.torna((x,.30,z),[(.001,0),(.20,0),(.28,.11),(.26,.29),(.15,.40),(.07,.42),(.10,.50),(.001,.48)],10,doku='cuval',keskin=False) for x,z in((2.75,5.8),(3.9,-7.1),(3.4,-6.5))]
for z in(-1,2.4): [g.kutu((2.75+dx,.70,z),(.13,.05,1.5),doku='tahta',pah=.01) for dx in(-.15,0,.15)]; g.kutu((2.55,1.0,z),(.05,.30,1.5),doku='tahta',pah=.01); [g.kutu((2.72,.50,z+d),(.40,.38,.07),doku='metal',pah=.01) for d in(-.6,.6)]
g.torna((2.85,.30,4.4),[(.20,0),(.26,.30),(.22,.30)],10,doku='siva',renk=hx(0x3f78d0)); yaprakTopu(g,(2.85,.80,4.4),.30,hx(0x3f8a2e),hx(0x9ad452),q,12,n=8,m=6); [top(g,(2.85+math.cos(a)*.24,.95,4.4+math.sin(a)*.24),.06,renk=KIR,n=6,m=4) for a in(0,1.3,2.5,3.8,5)]; L.append(g)
# ==== LOKOMOTİF, VAGONLAR ==== (yüzü +z)
tekm=lambda g:tek(g)
g=Ag('loko'); KR=hx(0xf0443c); g.kutu((0,.55,0),(1.2,.22,3.3),doku='metal',pah=.04); g.torna((0,1.15,-.40),[(.50,0),(.54,.06),(.54,1.84),(.50,1.90)],22,r=(pi/2,0,0),doku='boyali',renk=KR,ux=4); [g.halka((0,1.15,z),.55,.035,22,5,rot_=(pi/2,0,0),doku='altin') for z in(-.1,.5,1.1)]
g.torna((0,1.15,1.46),[(.56,0),(.58,.06),(.56,.14),(.44,.16)],22,r=(pi/2,0,0),doku='metal'); g.torna((0,1.15,1.60),[(.45,0),(.42,.05),(.001,.10)],20,r=(pi/2,0,0),doku='duz',renk=hx(0xfff6e4))
for s in(-1,1): g.silindir((s*.30,1.62,1.28),(s*.42,2.02,1.28),.18,.012,n=8,doku='boyali',renk=KR); g.silindir((s*.30,1.66,1.38),(s*.405,1.92,1.36),.10,.01,n=6,doku='duz',renk=hx(0xffb0b8)); top(g,(s*.17,1.24,1.66),.10,renk=BEYAZ,n=10,m=7,s=(.9,1.1,.5)); top(g,(s*.165,1.23,1.70),.065,renk=hx(0x2a2420),n=9,m=6,s=(.9,1.1,.5)); top(g,(s*.14,1.27,1.735),.02,renk=BEYAZ,n=5,m=3); top(g,(s*.29,1.06,1.63),.05,renk=hx(0xff9aa8),n=7,m=4,s=(1,.7,.4)); [g.silindir((s*.13,1.07+dy,1.70),(s*.50,1.06+dy*2,1.66),.008,n=4,doku='koyu') for dy in(-.02,.03)]
top(g,(0,1.10,1.71),.045,renk=hx(0xff7a92),n=7,m=5,s=(1.2,.8,.7)); [g.halka((s*.05,1.05,1.70),.05,.010,7,3,rot_=(pi/2,0,0),doku='koyu',ay=.5) for s in(-1,1)]
g.torna((0,1.62,.95),[(.20,0),(.17,.10),(.15,.45),(.18,.55),(.29,.72),(.29,.82),(.22,.82)],16,doku='metal',keskin=False); g.halka((0,2.42,.95),.285,.035,18,5,doku='altin'); kubbe(g,(0,1.66,.30),.20,BEYAZ,12,1.0,0,'altin',alem=False); g.torna((0,1.66,-.05),[(.06,0),(.05,.22),(.10,.28),(.03,.36)],9,doku='altin')
g.kutu((0,1.30,-1.0),(1.32,1.28,1.18),doku='boyali',renk=MG,pah=.05,olcek=1.2); g.kutu((0,2.02,-1.0),(1.60,.12,1.50),doku='boyali',renk=KR,pah=.05); g.kutu((0,2.12,-1.0),(1.25,.10,1.20),doku='boyali',renk=KR,pah=.04); [g.kutu((s*.665,1.55,-1.0),(.03,.50,.70),doku='pencere',tam=True,mat=1,pah=.01) for s in(-1,1)]; [g.kutu((s*.36,1.62,-.40),(.40,.42,.03),doku='pencere',tam=True,mat=1,pah=.01) for s in(-1,1)]; g.kutu((0,1.12,-1.0),(1.36,.09,1.21),doku='altin',pah=.015); [top(g,(s*.68,.92,-1.0),.10,'altin',n=8,m=5,s=(.3,.9,1.1)) for s in(-1,1)]
g.torna((0,.18,1.75),[(.72,0),(.42,.24),(.12,.42)],4,r=(0,pi/4,0),doku='altin'); [g.kutu((s*.72,.46,.10),(.05,.09,1.75),doku='celik',pah=.01) for s in(-1,1)]; g.torna((0,1.62,1.42),[(.10,0),(.13,.14),(.001,.16)],10,r=(pi/2,0,0),doku='altin') ; top(g,(0,1.62,1.58),.10,renk=hx(0xfff0a0),n=9,m=5,mat=1,s=(1,1,.4)); L.append(g)
VR=[hx(0x5fb86a),hx(0xf5a03a),hx(0x9a64d8),hx(0x3fb4c8),hx(0xe8688a),hx(0xb88a50)]
for i,k in enumerate(VR):
    g=Ag('vagon%d'%i); g.kutu((0,.48,0),(1.15,.16,2.3),doku='metal',pah=.03); g.kutu((0,.61,0),(1.30,.10,2.38),doku='tahta',pah=.02,olcek=1.2)
    for s in(-1,1): g.kutu((s*.62,.95,0),(.10,.62,2.38),doku='boyali',renk=k,pah=.02,olcek=1.0); g.kutu((0,.95,s*1.15),(1.30,.62,.10),doku='boyali',renk=k,pah=.02); g.kutu((s*.62,1.28,0),(.15,.08,2.44),doku='altin',pah=.015); g.kutu((0,1.28,s*1.15),(1.38,.08,.15),doku='altin',pah=.015); [g.kutu((s*.68,.95,-.85+j*.57),(.05,.58,.09),doku='boyali',renk=KRM,pah=.01) for j in range(4)]; top(g,(s*.70,.96,.0),.10,renk=KRM,n=9,m=5,s=(.25,.9,1.1)); [top(g,(s*.70,1.07,dz),.035,renk=KRM,n=6,m=4,s=(.4,1.1,1)) for dz in(-.10,-.035,.035,.10)]
    g.kutu((0,.48,1.4),(.12,.10,.5),doku='metal',pah=.01); L.append(tek(g))
g=Ag('vagonyuk')
for j,(x,z,t) in enumerate(((-.28,.7,0),(.28,.62,1),(-.26,.05,1),(.3,-.02,0),(-.28,-.62,0),(.27,-.68,1))): (sandikci(g,x,z,.50,.95,j*.3) if t else g.torna((x,.88,z),[(.001,0),(.22,0),(.31,.12),(.29,.34),(.17,.46),(.08,.48),(.11,.57),(.001,.55)],10,doku='cuval',keskin=False))
L.append(tek(g))
for ad,r in(('teker42',.42),('teker27',.27)):
    g=Ag(ad)
    for s in(-1,1): g.halka((s*.62,0,0),r-.05,.05,18,5,rot_=(0,0,pi/2),doku='metal'); g.halka((s*.62,0,0),r-.10,.022,18,4,rot_=(0,0,pi/2),doku='boyali',renk=KR); g.silindir((s*.56,0,0),(s*.69,0,0),r*.24,n=10,doku='altin'); [g.silindir((s*.62,math.sin(a)*(r-.08),math.cos(a)*(r-.08)),(s*.62,-math.sin(a)*(r-.08),-math.cos(a)*(r-.08)),.028,n=5,doku='boyali',renk=KRM) for a in np.arange(4)*pi/4]
    L.append(tek(g))
# ray: RAY noktalarından CatmullRom yerine oyundaki düz çizgi hattı birebir: gar.js verisi json
import json
H=json.load(open('/home/claude/work/liman3d/hat.json')); g=Ag('ray'); cum=[0]
for a,b in zip(H[:-1],H[1:]): cum.append(cum[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
def hatta(u): i=max(0,min(len(H)-2,int(np.searchsorted(cum,u)-1))); f=(u-cum[i])/max(1e-6,cum[i+1]-cum[i]); (x,z),(x2,z2)=H[i],H[i+1]; return x+(x2-x)*f,z+(z2-z)*f,math.atan2(x2-x,z2-z)
u=.4
while u<cum[-1]: x,z,a=hatta(u); g.kutu((x,.05,z),(2.1+rng.uniform(-.06,.06),.10,.30),r=(0,a,0),doku='koyu',renk=tj(hx(0xffe0c0),.12),pah=0); u+=1.0
for s in(-1,1):
    for i in range(0,len(H)-1,2): j=min(i+2,len(H)-1); x,z,a=hatta(cum[i]); x2,z2,a2=hatta(cum[j]-1e-4); p=(x+math.cos(a)*s*.62,.16,z-math.sin(a)*s*.62); q2=(x2+math.cos(a2)*s*.62,.16,z2-math.sin(a2)*s*.62); d=math.hypot(q2[0]-p[0],q2[2]-p[2]); g.kutu(((p[0]+q2[0])/2,.155,(p[2]+q2[2])/2),(.09,.12,d+.02),r=(0,math.atan2(q2[0]-p[0],q2[2]-p[2]),0),doku='celik',pah=0)
L.append(tek(g))
cikis(L,'/home/claude/work/liman3d/kervan')
