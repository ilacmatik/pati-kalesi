from yapi import *
L=[]; q=np.random.default_rng(3)
def heykel(g,y,o=1.,dk='altin',k=BEYAZ,k2=hx(0xffffff)):
    with yerde(g,(0,y,0),0,o):
        top(g,(0,.42,0),.42,dk,k,16,12,s=(1,1.12,.9)); top(g,(0,1.12,.04),.40,dk,k,18,12,s=(1.08,.95,.98)); top(g,(0,.98,.34),.15,dk,k,12,8,s=(1.35,.85,.8)); top(g,(0,1.06,.47),.045,dk,k*.8,8,5)
        for s in(-1,1):
            g.silindir((s*.20,1.36,0),(s*.31,1.74,0),.16,.012,n=8,doku=dk,renk=k); top(g,(s*.16,1.17,.36),.065,'duz',hx(0x46c86a),10,7); top(g,(s*.16,1.17,.405),.03,renk=hx(0x201810),n=7,m=5); top(g,(s*.20,.04,.22),.17,dk,k,9,6,s=(1,.6,1.4))
            for dy in(-.03,.04): g.silindir((s*.14,.99+dy,.40),(s*.48,.98+dy*2.2,.34),.008,n=4,doku=dk,renk=k)
        g.silindir((-.34,.62,.05),(-.52,.52,.30),.11,.10,n=8,doku=dk,renk=k); g.silindir((.34,.64,.05),(.56,.80,.16),.11,.10,n=8,doku=dk,renk=k); top(g,(.58,.84,.18),.12,dk,k,9,6); top(g,(-.54,.50,.32),.12,dk,k,9,6)
        g.silindir((.58,.45,.20),(.58,2.05,.12),.035,.02,n=7,doku='celik'); g.silindir((.58,1.95,.125),(.58,2.25,.11),.06,.004,n=4,doku='celik'); g.kutu((.58,.98,.18),(.30,.05,.08),doku='altin',pah=.01)
        g.torna((0,1.44,0),[(.24,0),(.25,.10),(.23,.10)],16,doku='altin'); 
        for i in range(8): a=i/8*2*pi; g.silindir((math.sin(a)*.24,1.52,math.cos(a)*.24),(math.sin(a)*.30,1.74,math.cos(a)*.30),.06,.006,n=4,doku='altin'); top(g,(math.sin(a)*.305,1.75,math.cos(a)*.305),.03,renk=[KIR,MAV][i%2],n=6,m=4)
        g.torna((0,.68,0),[(.34,0),(.44,-.12),(.58,-.45),(.62,-.70)],16,doku='kumas',renk=hx(0x3a78e8),keskin=False) if False else None
        g.yuzey(lambda u,v:((math.sin(pi*.5+pi*u)*(.40+.26*v)),.80-.78*v,(math.cos(pi*.5+pi*u))*(.36+.30*v)-.02),12,5,'kumas',hx(0x3a78e8)); g.halka((0,.80,.0),.36,.055,16,5,rot_=(.15,0,0),doku='kumas',renk=KRM); top(g,(0,.76,.36),.07,'altin',n=8,m=6)
g=Ag('anit'); W=3.3
for i,(w,y0,h,dk,k) in enumerate(((3.45,0,.18,'tas',BEYAZ),(2.95,.18,.22,'parke',BEYAZ),(2.35,.40,.30,'tas',hx(0xfff4e0)))): g.kutu((0,y0+h/2,0),(w,h,w),doku=dk,pah=.05,olcek=1.4,renk=k)
g.kutu((0,1.15,0),(1.55,.95,1.55),doku='siva',renk=hx(0xfff4e2),pah=.05); [g.kutu((0,y,0),(1.75,.12,1.75),doku='altin',pah=.03) for y in(.76,1.62)]
for a in np.arange(4)*pi/2:
    with yerde(g,(0,0,0),a): g.kutu((0,1.18,.79),(1.05,.55,.05),doku='boyali',renk=hx(0x2f5fc0),pah=.02); g.halka((0,1.18,.81),.20,.03,16,5,rot_=(pi/2,0,0),doku='altin'); top(g,(0,1.15,.82),.09,'altin',n=9,m=6,s=(1.1,.9,.4)); [top(g,(dx,1.26+dy,.82),.035,'altin',n=6,m=4) for dx,dy in((-.08,-.01),(0,.03),(.08,-.01))]; g.kutu((0,.62,1.33),(1.5,.16,.24),doku='tas',pah=.03); [yaprakTopu(g,(-.6+i*.24,.74,1.33),.12,hx(0x3f8a2e),hx(0x9ad452),q,6,n=6,m=4,L=.1) for i in range(6)]; [top(g,(-.6+i*.15,.84,1.33+.05*(-1)**i),.05,renk=[KIR,SARI,BEYAZ][i%3],n=6,m=4) for i in range(9)]
heykel(g,1.68,1.18)
for x in(-1.45,1.45):
    for z in(-1.45,1.45): g.torna((x,.18,z),[(.16,0),(.16,.12),(.07,.18),(.055,1.05),(.12,1.10),(.15,1.16)],10,doku='altin'); top(g,(x,1.46,z),.16,renk=hx(0xffe28a),n=10,m=7,mat=1); g.torna((x,1.58,z),[(.12,0),(.04,.06),(.001,.12)],8,doku='altin')
[g.kutu((0,.05+.10*i,2.02-.16*i),(1.2,.10,.34),doku='tas',pah=.02) for i in range(4)]; L.append(g)
# demirci
g=Ag('demirci'); GRC=hx(0x7c8298); ev(g,1.6,1.3,1.0,'tas',hx(0xfff4e4),'kiremit',GRC,ry=.76,m=4,sac=hx(0xd0b090)); 
g.kutu((-.52,1.35,-.28),(.62,2.5,.62),doku='tugla',pah=.03,olcek=1.0); g.kutu((-.52,2.64,-.28),(.74,.12,.74),doku='tas',pah=.02); g.kutu((-.52,2.76,-.28),(.44,.14,.44),doku='tugla',pah=.02); g.kutu((-.52,2.84,-.28),(.34,.02,.34),doku='duz',renk=hx(0xff8a2a),pah=0,mat=1)
kapiK(g,(.05,.18,.68),w=.50,h=.80,k=hx(0xc87a44),ck=hx(0xd0b090)); pencere(g,(.56,.78,.67),0,.30,.32,k=hx(0xd0b090)); pencere(g,(.82,.80,-.1),pi/2,.36,.34,k=hx(0xd0b090))
g.kutu((-.62,.40,.92),(.70,.80,.52),doku='tugla',pah=.03,olcek=.9); g.kutu((-.62,.42,1.19),(.42,.36,.04),doku='duz',renk=hx(0xff7a1e),pah=.01,mat=1); g.halka((-.62,.58,1.19),.22,.05,10,5,rot_=(-pi/2,0,0),doku='tas',ay=.5); g.kutu((-.62,.84,.92),(.80,.09,.62),doku='tas',pah=.02); [top(g,(-.8+i*.12,.90,.90+.08*(i%2)),.07,renk=[hx(0x3a3234),hx(0xff6a20)][i%2],n=6,m=4,mat=i%2) for i in range(4)]
g.silindir((1.18,0,.95),(1.18,.36,.95),.27,.24,n=10,doku='kabuk'); g.kutu((1.18,.44,.95),(.30,.14,.24),doku='metal',pah=.03); g.kutu((1.18,.57,.95),(.62,.14,.28),doku='celik',renk=hx(0xb0b8cc),pah=.03); g.silindir((1.48,.57,.95),(1.72,.58,.95),.10,.01,n=8,doku='celik',renk=hx(0xb0b8cc)); g.kutu((1.08,.665,.95),(.40,.04,.07),doku='duz',renk=hx(0xff8a3a),pah=0,mat=1); g.silindir((1.22,.72,1.02),(1.42,1.05,1.18),.022,n=5,doku='tahta'); g.kutu((1.22,.72,1.02),(.20,.12,.12),r=(0,.5,.4),doku='metal',pah=.015)
fici(g,1.28,.32,0,.95,ic=hx(0x5cc8f4)); 
g.kutu((-1.22,.50,.15),(.06,1.0,.9),doku='koyu',pah=.01) # silah rafı
for i,z in enumerate((-.15,.12,.40)): g.kutu((-1.29,.72,z),(.03,.66,.09),doku='celik',pah=.01); g.kutu((-1.29,.36,z),(.05,.05,.22),doku='altin',pah=.01); g.silindir((-1.29,.34,z),(-1.29,.18,z),.028,n=5,doku='koyu')
g.torna((-1.30,.24,.82),[(.24,-.03),(.22,.03),(.06,.06),(.001,.08)],16,r=(0,0,pi/2),doku='boyali',renk=hx(0x3a78e8)); 
with yerde(g,(.1,1.66,.76)): g.halka((0,0,0),.20,.05,14,6,rot_=(pi/2,0,2.4),doku='celik',ay=.8)
L.append(g)
# tuğla ocağı
g=Ag('tugla'); g.torna((0,0,0),[(1.32,0),(1.32,.10),(1.24,.14)],20,doku='tas',ux=6); g.torna((0,.12,0),[(1.14,0),(1.12,.35),(1.02,.85),(.82,1.35),(.60,1.72),(.54,1.80)],20,doku='tugla',ux=7,uy=1,keskin=False); [g.halka((0,y,0),r,.035,20,4,doku='metal') for y,r in((.55,1.10),(1.15,.95))]
g.torna((0,1.90,0),[(.60,0),(.62,.08),(.46,.14),(.40,.80),(.50,.86),(.50,.98),(.34,.98)],16,doku='tugla',ux=3); g.torna((0,2.80,0),[(.36,0),(.001,.03)],12,doku='duz',renk=hx(0xff8a2a),mat=1)
g.kutu((0,.50,1.02),(.92,.92,.34),doku='tugla',pah=.03,olcek=.9); g.kutu((0,.40,1.20),(.52,.52,.03),doku='duz',renk=hx(0xff7a1e),pah=0,mat=1); g.halka((0,.64,1.19),.27,.06,12,5,rot_=(-pi/2,0,0),doku='tas',ay=.5); [g.kutu((s*.30,.40,1.19),(.10,.56,.10),doku='tas',pah=.02) for s in(-1,1)]; [top(g,(-.15+i*.1,.26,1.22),.07,renk=[hx(0xffc040),hx(0xff6a20)][i%2],n=7,m=5,mat=1,s=(1,1.6,.6)) for i in range(4)]
T_=lambda i:[hx(0xf0805a),hx(0xd86848),hx(0xffa07a)][i%3]
for k in range(4):
    for j in range(4-(k>2)):
        for z in(0,1): g.kutu((1.35+j*.25+.06*(k%2)-.1,.07+k*.125,.45+z*.36),(.23,.11,.33),doku='kaya',renk=T_(j+k+z),pah=.015)
g.kutu((1.42,.03,-.45),(.9,.06,.7),doku='tahta',pah=.01); [g.kutu((1.15+j*.27,.13,-.62+i*.36),(.22,.10,.30),doku='kaya',renk=T_(i+j),pah=.012) for i in range(2) for j in range(3)]
g.torna((-1.35,0,.55),[(.42,0),(.30,.18),(.10,.32),(.001,.34)],10,doku='toprak',renk=hx(0xffc8a8),keskin=False); g.silindir((-1.30,.2,.55),(-1.10,.85,.75),.022,n=5,doku='tahta'); g.kutu((-1.37,.18,.48),(.18,.02,.22),r=(.5,.3,.3),doku='celik',pah=0); g.kutu((-1.35,.17,-.35),(.52,.30,.40),doku='tahta',pah=.02); g.kutu((-1.35,.33,-.35),(.44,.02,.32),doku='toprak',renk=hx(0xffb898),pah=0)
bayrakD(g,-.95,-.85,0,2.3,hx(0xf08048)); L.append(g)
# cam atölyesi
CR=[hx(0x4fd0f8),hx(0xff6a9a),hx(0x7fe07a),hx(0xffd24a),hx(0xb07af0)]
g=Ag('cam'); g.torna((0,0,0),[(1.30,0),(1.30,.10),(1.22,.15)],20,doku='parke',ux=6); g.torna((0,.14,0),[(1.06,0),(1.0,.55),(.92,.95),(.70,1.28),(.42,1.48),(.30,1.55)],20,doku='siva',renk=hx(0xc8e4f0),ux=5,keskin=False); g.torna((0,.14,0),[(1.10,0),(1.08,.30)],20,doku='tas',ux=5)
for i in range(6): a=i/6*2*pi+.5; P=[A(math.sin(a)*r,.14+y,math.cos(a)*r) for r,y in((1.02,.55),(.94,.95),(.72,1.29),(.44,1.49))]; [g.silindir(u,v,.03,n=5,doku='altin',kapak=False) for u,v in zip(P[:-1],P[1:])]
g.torna((0,1.66,0),[(.34,0),(.26,.10),(.22,.85),(.32,.90),(.32,1.02),(.2,1.02)],14,doku='tugla',renk=hx(0xf0d8d0),ux=2)
g.kutu((0,.50,1.0),(.86,.80,.30),doku='tas',pah=.03); g.kutu((0,.48,1.155),(.52,.46,.03),doku='duz',renk=hx(0xff8a2a),pah=0,mat=1); g.halka((0,.68,1.15),.27,.055,12,5,rot_=(-pi/2,0,0),doku='altin',ay=.5); g.silindir((.10,.50,1.15),(.72,.86,1.75),.022,n=6,doku='celik'); top(g,(.06,.48,1.12),.10,renk=hx(0xffb040),n=9,m=6,mat=1)
[top(g,(math.sin(a)*.93,1.02,math.cos(a)*.93),.13,renk=k,n=9,m=6,mat=1,s=(1,1,.6),R=(0,a,0)) for a,k in((.62,CR[0]),(-.62,CR[1]),(1.5,CR[3]),(-1.5,CR[2]))]
for i in range(5): # vitray pano
    x,z=1.42,-.80+i*.40; g.kutu((x,.10,z),(.30,.08,.06),doku='koyu',pah=.01); g.kutu((x,.62,z),(.05,.92,.34),doku='koyu',pah=.012); [g.kutu((x,.40+.22*j,z+.075*s),(.07,.19,.13),doku='duz',renk=CR[(i+j+(s>0))%5],pah=.005,mat=1) for j in range(3) for s in(-1,1)]; g.torna((x+.035,1.08,z),[(.17,-.07),(.17,0),(.001,0)],10,r=(0,0,-pi/2),doku='duz',renk=CR[(i+2)%5],mat=1)
g.kutu((-1.30,.34,.45),(.44,.07,1.05),doku='tahta',pah=.012); [g.silindir((-1.30+sx*.16,0,.45+sz*.42),(-1.30+sx*.16,.32,.45+sz*.42),.03,n=5,doku='koyu') for sx in(-1,1) for sz in(-1,1)]
def vazo(g,x,y,z,k,o=1,t=0): P=[[(.001,0),(.07,0),(.12,.10),(.09,.22),(.05,.30),(.08,.36)],[(.001,0),(.10,0),(.12,.14),(.04,.24),(.04,.36),(.06,.38)],[(.001,0),(.06,0),(.02,.05),(.02,.14),(.10,.20),(.12,.32)]][t]; g.torna((x,y,z),[(a*o,b*o) for a,b in P],12,doku='duz',renk=k,mat=1,keskin=False)
[vazo(g,-1.30+.10*(i%2)-.05,.375,.05+i*.22,CR[i%5],.95,i%3) for i in range(5)]; L.append(g)
# kuyumcu
def elmas(g,p,r,k,a=0): 
    with yerde(g,p,a): g.torna((0,0,0),[(.001,-r),(r*.95,r*.15),(r*.62,r*.55),(.001,r*.57)],8,doku='kristal',renk=k,mat=1)
g=Ag('kuyumcu'); MO=hx(0x9a58d8); ev(g,1.6,1.3,1.05,'siva',hx(0xfff0f8),'kiremit',MO,ah='boyali',ar=hx(0xf0c860),ry=.78,m=4); kapiK(g,(-.18,.18,.67),w=.48,h=.82,k=hx(0xb080e8)*1.1,ck=hx(0xf8d878)); pencere(g,(.48,.82,.67),0,.40,.42,k=hx(0xf8d878)); [elmas(g,(.36+i*.12,.64,.80),.05,k) for i,k in enumerate((CR[0],CR[1],CR[2]))]; tente(g,.48,1.22,.66,.66,.36,MO,KRM,n=5,dus=.14); [pencere(g,(s*.82,.84,-.1),s*pi/2,.34,.40,k=hx(0xf8d878)) for s in(-1,1)]
g.torna((0,2.22,.0),[(.14,0),(.20,.10),(.10,.16)],10,doku='altin'); elmas(g,(0,2.78,0),.40,hx(0x7fe4ff)); [g.silindir((math.sin(a)*.12,2.36,math.cos(a)*.12),(math.sin(a)*.27,2.66,math.cos(a)*.27),.025,n=5,doku='altin') for a in np.arange(4)*pi/2+.4]
g.kutu((1.22,.24,.78),(.90,.46,.44),doku='boyali',renk=hx(0xc89af0),pah=.03); g.kutu((1.22,.49,.78),(.98,.05,.52),doku='altin',pah=.012); [ (g.torna((.92+i*.30,.515,.78),[(.09,0),(.10,.03),(.05,.05)],10,doku='kumas',renk=KIR),elmas(g,(.92+i*.30,.64,.78),.085,CR[(1,2,3)[i]])) for i in range(3)]
for x in(-.95,.72): g.torna((x,0,1.12),[(.10,0),(.09,.06),(.04,.10),(.035,.86),(.09,.92)],8,doku='altin'); elmas(g,(x,1.10,1.12),.14,CR[1] if x>0 else CR[2])
g.kutu((-1.25,.17,.55),(.52,.30,.36),doku='tahta',pah=.02); [g.kutu((-1.25+s*.17,.18,.55),(.05,.33,.39),doku='altin',pah=.01) for s in(-1,1)]; g.kutu((-1.25,.44,.36),(.52,.28,.07),r=(-.5,0,0),doku='tahta',pah=.02); [top(g,(-1.25+q.uniform(-.18,.18),.34+.03*(i%2),.55+q.uniform(-.10,.12)),.055,'altin',n=7,m=4,s=(1,.45,1)) for i in range(14)]; elmas(g,(-1.2,.44,.55),.09,CR[0]); L.append(g)
# çini
CM=hx(0x2f78d8); CT=hx(0x3cc0b8); g=Ag('cini'); ev(g,1.7,1.35,1.1,'siva',BEYAZ,'kiremit',hx(0x3a90d0),ah='boyali',ar=CM,ry=.80,m=4); kapiK(g,(-.10,.18,.70),w=.48,h=.82,k=hx(0x60a0f0)*1.1,ck=BEYAZ); pencere(g,(.52,.76,.69),0,.32,.36,k=CM,cicekli=True)
def karo(g,p,o,k,k2,a=0,rx=0):
    with yerde(g,p,a,o,rx): g.kutu((0,0,0),(.24,.24,.035),doku='duz',renk=k,pah=.012); [top(g,(math.cos(b)*.055,math.sin(b)*.055,.018),.035,renk=k2,n=6,m=3,s=(1,1,.3)) for b in np.arange(4)*pi/2]; top(g,(0,0,.022),.028,renk=KIR,n=6,m=3,s=(1,1,.4)); [g.torna((sx*.12,sy*.12,.017),[(.05,0),(.001,.003)],8,r=(pi/2,0,0),doku='duz',renk=k2) for sx in(-1,1) for sy in(-1,1)]
[karo(g,(-.75+i*.25,1.17,.69),.98,BEYAZ if i%2 else CM,CT if i%2 else BEYAZ) for i in range(7)]; [karo(g,(-.72,.38+j*.25,.69),.95,CT if j%2 else BEYAZ,BEYAZ if j%2 else CM) for j in range(3)]; [pencere(g,(s*.87,.84,0),s*pi/2,.36,.40,k=CM) for s in(-1,1)]
g.torna((-1.36,0,.10),[(.50,0),(.48,.35),(.42,.70),(.26,.96),(.16,1.02)],14,doku='tugla',ux=4,keskin=False); g.silindir((-1.36,1.0,.10),(-1.36,1.62,.10),.14,.11,n=10,doku='tugla'); g.torna((-1.36,1.60,.10),[(.17,0),(.17,.08),(.09,.08)],10,doku='tas'); g.kutu((-1.36,.32,.56),(.30,.32,.08),doku='duz',renk=hx(0xff7a1e),pah=0,mat=1); g.halka((-1.36,.46,.57),.17,.045,10,5,rot_=(-pi/2,0,0),doku='tas',ay=.5)
def cvazo(g,x,z,o,k,k2): g.torna((x,0,z),[(r*o,h*o) for r,h in((.001,0),(.10,0),(.17,.12),(.17,.24),(.08,.38),(.07,.44),(.11,.50))],14,doku='duz',renk=k,keskin=False); [g.halka((x,y*o,z),r*o,.012,14,4,doku='duz',renk=k2) for y,r in((.12,.172),(.24,.172),(.42,.075))]; [top(g,(x+math.sin(a)*.172*o,.18*o,z+math.cos(a)*.172*o),.032*o,renk=k2,n=6,m=4,s=(1,1,.4),R=(0,a,0)) for a in np.arange(6)*1.047]
[cvazo(g,x,z,o,k,k2) for x,z,o,k,k2 in((.85,1.10,1.0,CM,BEYAZ),(1.22,1.16,1.2,BEYAZ,CM),(1.58,1.02,.95,CT,BEYAZ),(1.05,1.45,.75,KIR,BEYAZ))]
with yerde(g,(1.42,.86,.15),-.25,1,-.12): g.torna((0,0,0),[(.46,0),(.44,.04),(.001,.045)],24,r=(pi/2,0,0),doku='duz',renk=BEYAZ); g.halka((0,0,.03),.42,.028,24,4,rot_=(pi/2,0,0),doku='duz',renk=CM); [top(g,(math.cos(a)*.24,math.sin(a)*.24,.045),.075,renk=[CM,CT][i%2],n=8,m=4,s=(1.4,.8,.15),R=(0,0,a)) for i,a in enumerate(np.arange(8)*pi/4)]; top(g,(0,0,.05),.10,renk=KIR,n=10,m=4,s=(1,1,.2)); [g.silindir((s*.2,-.42,-.02),(s*.30,-.86,.05),.025,n=5,doku='tahta') for s in(-1,1)]
L.append(g)
# ==== AKADEMİ ====
g=Ag('akademi'); TS=hx(0xfff4e0); MA=hx(0x4a7ce8); g.kutu((0,.08,-.25),(5.0,.16,4.0),doku='parke',pah=.05,olcek=1.6); g.kutu((0,.23,-.25),(4.65,.16,3.65),doku='tas',renk=TS,pah=.04,olcek=1.5)
def kemerP(g,p,a,w=.42,h=.72): # kemerli pencere
    with yerde(g,p,a): g.kutu((0,0,0),(w,h,.07),doku='pencere',tam=True,mat=1,pah=.01); g.torna((0,h/2,-.035),[(w/2,0),(w/2,.07),(.001,.07)],14,r=(pi/2,0,0),doku='duz',renk=hx(0xffe08a),mat=1); g.halka((0,h/2,.02),w/2+.04,.045,12,5,rot_=(-pi/2,0,0),doku='siva',renk=TS,ay=.5); [g.kutu((s*(w/2+.04),0,.02),(.08,h,.09),doku='siva',renk=TS,pah=.012) for s in(-1,1)]; g.kutu((0,-h/2-.04,.05),(w+.2,.08,.16),doku='altin',pah=.015)
for k in(-1,1):
    x=k*1.5; g.kutu((x,.97,-.35),(1.35,1.36,2.2),doku='siva',renk=TS,pah=.03); g.kutu((x,.44,-.35),(1.42,.28,2.28),doku='tas',pah=.03,olcek=1.4); g.kutu((x,1.70,-.35),(1.56,.14,2.42),doku='boyali',renk=KRM,pah=.025)
    for s in(-1,1): catiP(g,1.70,1.32,1.72,.0,2.52,s,'kiremit',MA,x,-.35,4,3)
    g.silindir((x-.88,2.58,-.35),(x+.88,2.58,-.35),.075,n=8,doku='boyali',renk=KRM); [[g.kutu((x+s*.70,1.80+j*.18,-.35),(.10,.19,2.0-j*.5),doku='siva',renk=TS,pah=.01) for j in range(4)] for s in(-1,1)]; g.torna((x,2.44,-.35),[(.10,0),(.14,.08),(.06,.18),(.015,.22),(.012,.42),(.001,.46)],9,doku='altin')
    kemerP(g,(x,.98,.78),0); [kemerP(g,(k*2.19,1.0,z),k*pi/2,.36,.62) for z in(-1.0,-.2)]; [g.kutu((x+s*.62,.97,.76),(.14,1.3,.10),doku='siva',renk=hx(0xf0dcb8),pah=.015) for s in(-1,1)]
    bayrakD(g,k*2.1,.72,1.7,.95,KIR if k<0 else SARI,.38,.26)
g.kutu((0,1.33,-.4),(1.95,2.05,2.5),doku='siva',renk=TS,pah=.03); g.kutu((0,2.38,-.4),(2.18,.16,2.75),doku='boyali',renk=KRM,pah=.03); g.torna((0,2.44,-.45),[(1.08,0),(1.05,.08),(1.0,.12),(.98,.60),(1.12,.66),(1.12,.74)],24,doku='siva',renk=TS,ux=5)
for i in range(10): a=i/10*2*pi; kemerP(g,(math.sin(a)*.99,2.74,-.45+math.cos(a)*.99),a,.18,.26) if i%1==0 and math.cos(a)>-.4 else None
kubbe(g,(0,3.16,-.45),1.06,MA,26,1.08,8,alem=False); g.torna((0,4.26,-.45),[(.26,0),(.24,.18),(.30,.22),(.28,.30),(.12,.44),(.04,.48),(.03,.62)],14,doku='altin'); top(g,(0,5.10,-.45),.17,renk=hx(0x6fd4ff),n=12,m=8,mat=1); [g.halka((0,5.10,-.45),.32,.022,22,5,rot_=r,doku='altin') for r in((1.17,0,0),(.3,.7,0),(0,0,1.2))]
# sütunlu giriş
g.kutu((0,1.88,1.10),(2.10,.18,.86),doku='siva',renk=TS,pah=.03); V=[(-1.12,1.97,1.55),(1.12,1.97,1.55),(0,2.62,1.55),(-1.12,1.97,.62),(1.12,1.97,.62),(0,2.62,.62)]; g.ek([V[0],V[1],V[2]],[(0,0,1)]*3,[(0,0),(1,0),(.5,.6)],[(0,1,2)],'siva',TS)
for s in(-1,1): l=math.hypot(1.2,.68); g.kutu((s*.58,2.34,1.10),(l+.12,.09,1.05),r=(0,0,-s*math.atan2(.65,1.12)),doku='kiremit',renk=MA,pah=.02,olcek=.7); g.kutu((s*.58,2.30,1.60),(l+.10,.10,.08),r=(0,0,-s*math.atan2(.65,1.12)),doku='altin',pah=.015)
for x in(-.86,-.34,.34,.86): g.torna((x,.31,1.36),[(.19,0),(.19,.07),(.135,.11),(.12,.75),(.11,1.32),(.17,1.39),(.19,1.48)],14,doku='siva',renk=BEYAZ,keskin=False)
top(g,(0,2.17,1.57),.13,'altin',n=11,m=7,s=(1.15,.9,.4)); [top(g,(dx,2.30+dy,1.57),.05,'altin',n=7,m=5,s=(1,1.1,.5)) for dx,dy in((-.15,-.02),(-.05,.05),(.05,.05),(.15,-.02))]
kemerK(g,(0,.31,.88),.74,1.36,k=hx(0xd07a40),cer='altin'); [g.kutu((0,.27-i*.09,1.80+i*.22),(2.3+i*.24,.10,.30),doku='tas',renk=TS,pah=.02) for i in range(3)]; g.kutu((0,.325,1.50),(.62,.02,.98),doku='kumas',renk=KIR,pah=0); [g.kutu((0,.33-i*.09,1.80+i*.22),(.62,.02,.31),doku='kumas',renk=KIR,pah=0) for i in range(3)]
# gözlem kulesi
g.torna((1.72,.16,-1.55),[(.66,0),(.62,.12),(.56,.20),(.50,3.05)],18,doku='siva',renk=TS,ux=3,keskin=False); [g.halka((1.72,y,-1.55),r,.05,18,5,doku='altin') for y,r in((2.05,.55),(1.05,.58))]; g.torna((1.72,3.20,-1.55),[(.50,0),(.70,.08),(.70,.18),(.60,.18)],18,doku='boyali',renk=KRM); kubbe(g,(1.72,3.38,-1.55),.60,hx(0x3a64d0),18,1,6,alem=False); g.kutu((1.72,3.66,-1.12),(.26,.50,.50),r=(-.55,0,0),doku='koyu',renk=BEYAZ*.5,pah=.02); u=A(0,.60,.80); p=A(1.72,3.72,-1.25); g.silindir(p,p+u*.85,.12,.14,n=12,doku='altin'); g.silindir(p+u*.85,p+u*1.0,.19,n=12,doku='altin'); g.silindir(p+u*1.0,p+u*1.01,.165,n=12,doku='duz',renk=hx(0x9fe6ff),mat=1); [kemerP(g,(1.72,y,-1.55+r),0,.22,.42) for y,r in((2.62,.52),(1.50,.58))]
# kitap anıtı, küre, kitaplar, fenerler
g.torna((-1.72,.0,1.85),[(.42,0),(.40,.10),(.28,.16),(.26,.34),(.36,.40)],12,doku='tas')
for s in(-1,1): g.kutu((-1.72+s*.23,.50,1.85),(.48,.05,.66),r=(-0,0,s*.28),doku='boyali',renk=MA,pah=.01); g.kutu((-1.72+s*.22,.55,1.85),(.44,.07,.60),r=(0,0,s*.28),doku='duz',renk=hx(0xfff8e8),pah=.015); [g.kutu((-1.72+s*.23,.592+0*s,1.65+i*.10),(.30,.008,.03),r=(0,0,s*.28),doku='duz',renk=hx(0x9a8a70),pah=0) for i in range(5)]
g.torna((1.72,0,1.85),[(.34,0),(.32,.10),(.12,.16),(.10,.30)],12,doku='koyu'); top(g,(1.72,.64,1.85),.29,renk=hx(0x4ab4f0),n=16,m=11); [top(g,(1.72+x*.24,.64+y*.24,1.85+z*.24),r,'yosun',hx(0x7ccc50),8,5) for x,y,z,r in((-.35,.3,.88,.12),(.5,-.2,.82,.10),(-.1,-.5,.85,.08),(.85,.4,.3,.11),(0,.95,.2,.11),(-.9,-.1,.4,.10))]; g.halka((1.72,.64,1.85),.35,.024,20,5,rot_=(pi/2-.4,0,.2),doku='altin')
for i,k in enumerate((KIR,YES,TUR,hx(0x9a50d0))): 
    with yerde(g,(-2.25,.35+i*.13,1.05),.3-i*.3): g.kutu((0,0,0),(.46-.03*i,.12,.34),doku='boyali',renk=k,pah=.012); g.kutu((.02,0,.01),(.45-.03*i,.08,.34),doku='duz',renk=hx(0xfff8e8),pah=0)
for x in(-1.2,1.2): g.torna((x,0,2.28),[(.14,0),(.12,.08),(.045,.12),(.04,1.0),(.10,1.05)],8,doku='metal'); g.torna((x,1.06,2.28),[(.08,0),(.13,.22),(.11,.26)],6,doku='duz',renk=hx(0xffe28a),mat=1); g.torna((x,1.31,2.28),[(.18,0),(.06,.12),(.001,.20)],8,doku='metal')
L.append(g); cikis(L,'/home/claude/work/liman3d/ocak')
