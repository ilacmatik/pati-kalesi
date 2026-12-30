from yapi import *
L=[]; q=np.random.default_rng(12); BAL=hx(0xffc23a); BAL2=hx(0xf0a024)
# ==== DEV KOVAN ====
g=Ag('arici'); g.torna((0,0,0),[(1.92,0),(1.92,.10),(1.82,.17)],24,doku='tas',ux=8); g.torna((0,.17,0),[(1.82,0),(1.2,.01)],24,doku='parke',ux=8); g.torna((0,.17,0),[(1.50,0),(1.48,.16),(1.40,.18)],24,doku='tahta',ux=6)
R=[1.18,1.27,1.28,1.21,1.08,.90,.66,.38]
for i,r in enumerate(R):
    y=.54+i*.37; pr=[(r-.10,y-.21),(r+.02,y-.13),(r+.06,y),(r+.02,y+.13),(r-.10,y+.21)]; g.torna((0,0,0),pr,26,doku='saman',renk=(BAL if i%2 else hx(0xffd668)),ux=6,keskin=False); g.halka((0,y-.19,0),r-.06,.03,26,4,doku='halat',renk=hx(0xf0c060))
g.torna((0,3.30,0),[(.30,0),(.22,.14),(.08,.22),(.001,.24)],16,doku='saman',renk=BAL,keskin=False)
# altın arı alem
g.silindir((0,3.5,0),(0,3.80,0),.03,n=6,doku='altin'); 
def ari(g,p,a=0,o=1,rx=0):
    with yerde(g,p,a,o,rx):
        top(g,(0,0,-.06),.17,renk=hx(0xffcc30),n=12,m=8,s=(.95,.9,1.25)); [g.halka((0,0,z),.155-.02*abs(z+.05)*4,.035,14,5,rot_=(pi/2,0,0),doku='duz',renk=hx(0x3a2a1c)) for z in(-.16,-.04)]; top(g,(0,.02,.15),.125,renk=hx(0xffd860),n=11,m=8); [top(g,(s*.055,.05,.24),.030,renk=hx(0x201814),n=6,m=4) for s in(-1,1)]; [top(g,(s*.048,.06,.265),.010,renk=BEYAZ,n=4,m=3) for s in(-1,1)]; [top(g,(s*.08,-.01,.235),.022,renk=hx(0xff9aa8),n=5,m=3,s=(1,.7,.5)) for s in(-1,1)]
        for s in(-1,1): g.silindir((s*.03,.12,.17),(s*.09,.24,.22),.008,n=4,doku='duz',renk=hx(0x3a2a1c)); top(g,(s*.09,.25,.22),.02,renk=hx(0x3a2a1c),n=5,m=3); top(g,(s*.20,.17,-.02),.14,renk=hx(0xe8f6ff),n=9,m=5,s=(1.35,.14,.8),R=(0,s*.35,s*.5)); top(g,(s*.15,.14,-.13),.09,renk=hx(0xd8f0ff),n=8,m=4,s=(1.3,.14,.8),R=(0,-s*.4,s*.45))
        g.silindir((0,0,-.26),(0,0,-.33),.03,.003,n=5,doku='duz',renk=hx(0x3a2a1c))
ari(g,(0,3.98,0),0,1.5)
[g.silindir((s*.18,3.42,0),(s*.26,3.70,0),.10,.01,n=5,doku='saman',renk=BAL2) for s in(-1,1)]
kemerK(g,(0,.18,1.24),.72,1.06,k=hx(0xd88a48),cer='boyali',ck=KRM); g.kutu((0,.22,1.62),(1.0,.10,.40),doku='tas',pah=.03)
for s in(-1,1): # altıgen pencereler
    a=s*.50; rr=1.20; p=A(math.sin(a)*rr,1.72,math.cos(a)*rr)
    with yerde(g,p,a,1,-.05): g.torna((0,0,-.05),[(.30,0),(.30,.12),(.21,.12)],6,r=(pi/2,0,0),doku='tahta'); g.torna((0,0,.05),[(.21,0),(.001,.01)],6,r=(pi/2,0,0),doku='duz',renk=hx(0xffe08a),mat=1); [g.silindir((-math.sin(b)*.2,-math.cos(b)*.2,.07),(math.sin(b)*.2,math.cos(b)*.2,.07),.014,n=4,doku='koyu') for b in(0,1.05,2.1)]
g.torna((0,0,0),[(.98,2.46),(1.02,2.55),(.92,2.72),(.74,2.96),(.44,3.22),(.30,3.34)],24,doku='duz',renk=hx(0xffa41e),keskin=False); g.torna((0,0,0),[(1.05,.3),(1.14,1.2),(1.0,2.0),(.7,2.7)],20,doku='saman',renk=BAL2,ux=5,keskin=False)
for a,h in((-.62,.55),(-.34,.95),(-.08,.45),(.18,.80),(.46,.50),(.80,.75),(1.5,.5),(2.4,.7),(-1.3,.6),(-2.2,.5)): # bal akması
    d=A(math.sin(a),0,math.cos(a)); P=[d*.98+A(0,2.52,0),d*(1.06+.05*h)+A(0,2.52-h*.5,0),d*(1.10+.16*h)+A(0,2.52-h,0)]; [g.silindir(u,v,r0,r1,n=8,doku='duz',renk=hx(0xffa41e)) for u,v,r0,r1 in zip(P[:-1],P[1:],(.085,.07),(.07,.08))]; top(g,P[-1],.10,renk=hx(0xffa41e),n=9,m=7)
def kovan(g,x,z,k,a=0): 
    with yerde(g,(x,.17,z),a): [g.silindir((dx,0,dz),(dx,.10,dz),.03,n=5,doku='koyu') for dx in(-.18,.18) for dz in(-.18,.18)]; g.kutu((0,.24,0),(.48,.26,.46),doku='boyali',renk=BEYAZ,pah=.015); g.kutu((0,.49,0),(.48,.22,.46),doku='boyali',renk=k,pah=.015); g.kutu((0,.63,0),(.56,.07,.54),doku='kiremit',renk=hx(0x8fc060),pah=.012); g.kutu((0,.17,.235),(.20,.04,.02),doku='koyu',renk=BEYAZ*.4,pah=0); g.kutu((0,.13,.28),(.30,.025,.12),doku='tahta',pah=0); [g.kutu((0,y,.24),(.12,.03,.03),doku='tahta',pah=0) for y in(.30,.52)]
kovan(g,-1.52,.72,BAL,.4); kovan(g,1.52,.72,hx(0x8fd0ee),-.4); kovan(g,-1.62,-.45,hx(0xff9ab8),.9); kovan(g,1.62,-.45,BAL,-.9)
for i,a in enumerate((.9,2.4,3.6,5.0,5.7)): ari(g,(math.cos(a)*1.65,1.5+.45*(i%3),math.sin(a)*1.55+.2),a*2,.55)
g.torna((.95,.17,1.50),[(.001,0),(.15,0),(.19,.10),(.17,.24),(.13,.28),(.15,.31),(.12,.31),(.12,.26),(.001,.26)],12,doku='siva',renk=hx(0xe09050)); g.torna((.95,.42,1.50),[(.12,0),(.001,.02)],10,doku='duz',renk=hx(0xffa41e)); g.silindir((.97,.40,1.50),(1.10,.66,1.46),.018,n=5,doku='tahta'); g.torna((-.95,.17,1.50),[(.001,0),(.13,0),(.165,.09),(.15,.20),(.11,.24),(.13,.26),(.001,.27)],12,doku='siva',renk=hx(0xe09050)); L.append(g)
# ==== MEYVE BAHÇESİ ====
g=Ag('meyve'); 
def fidan(g,x,z,mk,sd,o=1.):
    q=np.random.default_rng(sd); g.silindir((x,0,z),(x+q.uniform(-.05,.05),.62*o,z),.10,.07,n=7,doku='kabuk'); B=[(0,1.02,0,.44),(.26,.86,.14,.30),(-.26,.88,.12,.30),(.02,.84,-.26,.30),(.02,1.32,0,.28)]
    [yaprakTopu(g,(x+a*o,y*o,z+c*o),r*o,hx(0x3f8a2e),hx(0xa8e058),q,12,n=7,m=5,L=.14) for a,y,c,r in B]
    for i in range(11): a,y,c,r=B[i%5]; d=q.normal(size=3); d[1]=abs(d[1])*.7-.1; d/=np.linalg.norm(d); top(g,(x+(a+d[0]*r*1.04)*o,(y+d[1]*r*.92)*o,z+(c+d[2]*r*1.04)*o),.072,renk=mk,n=7,m=5)
g.kutu((0,.03,0),(3.7,.06,3.2),doku='toprak',renk=BEYAZ*.95,pah=.02,olcek=1.4); ks=[KIR,hx(0xffa030),hx(0xffe04a)]
for i,(x,z) in enumerate(((-1.25,-.95),(0,-1.0),(1.25,-.95),(-1.25,.25),(0,.22),(1.25,.25))): fidan(g,x,z,ks[i%3],30+i,1.12); g.halka((x,.08,z),.26,.05,12,4,doku='kaya',renk=hx(0xe8e0d0))
def kasa(g,x,z,k,a=0,y=.05): 
    with yerde(g,(x,y,z),a): g.kutu((0,.05,0),(.50,.06,.36),doku='tahta',pah=.008); [g.kutu((0,.13+j*.09,s*.18),(.52,.07,.03),doku='tahta',renk=hx(0xffe0b0),pah=.006) for s in(-1,1) for j in(0,1)]; [g.kutu((s*.25,.15,0),(.03,.20,.36),doku='tahta',renk=hx(0xffe0b0),pah=.006) for s in(-1,1)]; [top(g,(-.17+(i%4)*.113,.22+.045*(i//8),-.10+(i//4%2)*.17),.068,renk=k,n=7,m=5) for i in range(12)]
kasa(g,1.35,1.32,KIR,.2); kasa(g,.72,1.38,hx(0xffa030),-.1); kasa(g,1.32,1.30,hx(0xffe04a),.05,.30)
for s in(-.17,.17): g.silindir((-1.15+s,.05,1.25),(-1.25+s*.7,1.25,.62),.026,n=5,doku='tahta')
[g.silindir((-1.15-.17+.0-.02*i,.05+.22*(i+.6),1.25-.115*(i+.6)),(-1.15+.17-.02*i,.05+.22*(i+.6),1.25-.115*(i+.6)),.018,n=4,doku='tahta') for i in range(5)]
for x0,x1,z in((-1.85,-.55,1.62),(.35,1.85,1.62)): # alçak çit
    n=4; [g.kutu((x0+(x1-x0)*i/n,.22,z),(.09,.44,.05),doku='boyali',renk=BEYAZ,pah=.012) for i in range(n+1)]; [g.kutu(((x0+x1)/2,y,z),(x1-x0,.05,.035),doku='boyali',renk=BEYAZ,pah=.008) for y in(.14,.32)]
g.torna((-.10,.05,1.30),[(.15,0),(.20,.18),(.17,.18)],10,doku='orgu'); g.halka((-.10,.23,1.30),.17,.015,10,4,rot_=(pi/2,0,0),doku='orgu',ay=-.5); [top(g,(-.10+math.cos(a)*.08,.25,1.30+math.sin(a)*.08),.065,renk=KIR,n=6,m=4) for a in(0,1.6,3.1,4.7)]; L.append(g)
# ==== ÇAY BAHÇESİ ====
g=Ag('cay')
for r in range(3):
    y=.32*(r+1); z=1.0-r*.95; g.kutu((0,y/2,z-.02),(3.1,y,.96),doku='toprak',pah=.05,olcek=1.2)
    for i in range(9): kaya(g,(-1.42+i*.355,y*.55,z+.47),.17,(1.15,.8*(1+.3*r),.55),hx(0xe4dccd),.5*(i%2),7,4,q)
    for i in range(6): yaprakTopu(g,(-1.25+i*.5,y+.16,z-.05),.27,hx(0x2f7a34),hx(0x8fd84e),q,12,s=(1,.72,.95),n=7,m=5,L=.12)
g.torna((-1.0,.32,1.15),[(.001,0),(.13,0),(.18,.18),(.15,.18)],10,doku='orgu'); top(g,(-1.0,.50,1.15),.13,'yaprak',hx(0xb8ec68),8,5,s=(1,.5,1))
# dev demlik ve bardak
with yerde(g,(1.25,0,1.75),-.5,1.15): g.torna((0,0,0),[(.24,0),(.36,.10),(.40,.24),(.34,.40),(.22,.48)],16,doku='cini',renk=hx(0xf0504a),keskin=False); g.torna((0,.47,0),[(.23,0),(.20,.06),(.08,.11),(.05,.12),(.08,.17),(.001,.21)],14,doku='altin',keskin=False); P=[A(.34,.20,0),A(.52,.26,0),A(.60,.44,0)]; [g.silindir(u,v,r0,r1,n=8,doku='cini',renk=hx(0xf0504a),kapak=False) for u,v,r0,r1 in zip(P[:-1],P[1:],(.09,.06),(.06,.04))]; g.halka((-.40,.26,0),.15,.032,14,6,rot_=(pi/2,0,0),doku='altin'); [top(g,(dx,.26+dy,.385),r,renk=KRM,n=8,m=5,s=(1,1,.35)) for dx,dy,r in((0,-.03,.08),(-.09,.06,.035),(-.03,.09,.035),(.03,.09,.035),(.09,.06,.035))]
with yerde(g,(.45,0,1.95),0,1.0): g.torna((0,0,0),[(.001,0),(.20,0),(.22,.02),(.001,.03)],14,doku='siva',renk=BEYAZ); g.torna((0,.03,0),[(.07,0),(.12,.08),(.09,.18),(.13,.30)],12,doku='duz',renk=hx(0xd85a24),keskin=False); g.torna((0,.30,0),[(.13,0),(.135,.03)],12,doku='altin')
g.kutu((-1.65,.55,1.2),(.08,1.1,.08),doku='koyu',pah=.01); tente(g,-1.65,1.42,.80,1.0,.85,YES,KRM,n=6,dus=.12); [g.silindir((-1.65+s*.42,0,.95),(-1.65+s*.42,1.40,.95),.03,n=5,doku='tahta') for s in(-1,1)]; g.kutu((-1.65,.28,1.35),(.50,.05,.40),doku='tahta',pah=.012); g.kutu((-1.65,.13,1.35),(.10,.26,.10),doku='koyu',pah=.01); L.append(g)
# ==== BAĞ ====
g=Ag('bag')
for r in range(3):
    z=-1.1+r*1.1; g.kutu((0,.04,z),(3.2,.08,.46),doku='toprak',pah=.03,olcek=1.2)
    for x in(-1.45,-.48,.48,1.45): g.silindir((x,0,z),(x,1.12,z),.045,n=6,doku='kabuk'); top(g,(x,1.14,z),.05,'tahta',n=6,m=4)
    for y in(.62,1.02): g.silindir((-1.5,y,z),(1.5,y,z),.016,n=4,doku='halat')
    for i in range(6):
        x=-1.25+i*.5; g.silindir((x,.05,z),(x+.06,.60,z+.02),.035,.022,n=5,doku='kabuk',kapak=False); yaprakTopu(g,(x,.92,z),.27,hx(0x3f8a34),hx(0xa8dc58),q,12,s=(1.1,.72,.8),n=7,m=5,L=.15)
        for s in(-1,1):
            if (i+r+(s>0))%2: continue
            k=[hx(0x8a3ab8),hx(0xa8dc4a),hx(0x7a2f9a)][(i+r)%3]; px,pz=x+.10*s,z+.20*s; [top(g,(px+dx,.70-dy,pz+dz),.042,renk=k*q.uniform(.9,1.15),n=6,m=4) for dx,dy,dz in((-.05,0,0),(.05,0,0),(0,.0,.045),(0,.0,-.045),(-.03,.07,.02),(.035,.07,0),(0,.07,-.03),(0,.13,0))]
g.torna((1.75,0,1.35),[(.001,0),(.36,0),(.42,.34),(.37,.34),(.33,.14),(.001,.14)],14,doku='guverte',ux=4); [g.halka((1.75,y,1.35),.385+.05*(y>.2),.016,16,4,doku='metal') for y in(.08,.27)]; [top(g,(1.75+math.cos(a)*d,.27,1.35+math.sin(a)*d),.07,renk=hx(0x8a3ab8)*q.uniform(.9,1.15),n=6,m=4) for a,d in [(i*1.05,.22) for i in range(6)]+[(i*2.1,.09) for i in range(3)]]
fici(g,1.95,.62,0,1.15,renk=hx(0xe8b0b8)); fici(g,1.90,.05,0,1.05); 
with yerde(g,(-1.85,0,.95),pi/2): g.torna((-.30,.24,0),[(.17,0),(.22,.16),(.225,.30),(.22,.44),(.17,.60)],12,r=(0,0,-pi/2),doku='guverte',ux=3); [g.kutu((s*.18,.05,0),(.08,.12,.42),doku='koyu',pah=.01) for s in(-1,1)]
g.torna((-1.75,0,-.55),[(.13,0),(.17,.17),(.145,.17)],10,doku='orgu'); [top(g,(-1.75+math.cos(a)*.07,.19,-.55+math.sin(a)*.07),.055,renk=hx(0xa8dc4a),n=6,m=4) for a in(0,1.6,3.1,4.7)]; L.append(g)
# ==== KRALİYET AMBARI ====
KZ=hx(0xf0443c)
for ad,lx in(('ambar5',0),('ambar7',1)):
    g=Ag(ad); g.torna((0,0,0),[(1.98,0),(1.98,.10),(1.86,.17)],28,doku='tas',ux=10); g.torna((0,.17,0),[(1.86,0),(1.5,.01)],28,doku='parke',ux=10); g.torna((0,.17,0),[(1.58,0),(1.56,.15),(1.44,.16)],28,doku='tas',ux=8); h=1.35
    g.torna((0,.32,0),[(1.33,0),(1.28,h/2),(1.26,h)],28,doku='siva',renk=hx(0xfff2dc),ux=6,keskin=False); g.torna((0,.32,0),[(1.36,0),(1.36,.30),(1.30,.34)],28,doku='tugla',renk=hx(0xffd8c0),ux=8)
    for i in range(8): a=i/8*2*pi+pi/8; x,z=math.sin(a)*1.36,math.cos(a)*1.36; g.torna((x,.33,z),[(.17,0),(.17,.07),(.115,.10),(.10,h*.55),(.095,h-.14),(.16,h-.05),(.17,h+.02)],10,doku='altin' if lx else 'siva',renk=BEYAZ,ux=1)
    g.torna((0,.32+h,0),[(1.52,0),(1.58,.06),(1.56,.14),(1.46,.16)],28,doku='altin',ux=6)
    Y=.46+h; g.torna((0,Y,0),[(1.62,-.02),(1.50,.10),(1.34,.38),(1.08,.68),(.74,.93),(.36,1.09)],28,doku='kiremit',renk=KZ,ux=8,keskin=False)
    for i in range(8): a=i/8*2*pi; P=[A(math.sin(a)*r,Y+y+.02,math.cos(a)*r) for r,y in((1.54,.08),(1.35,.38),(1.09,.69),(.75,.94),(.38,1.10))]; [g.silindir(u,v,.03,n=5,doku='altin',kapak=False) for u,v in zip(P[:-1],P[1:])]; top(g,P[1]+A(0,.03,0),.07,'altin',n=8,m=5)
    g.torna((0,Y+1.02,0),[(.40,0),(.36,.10),(.34,.44),(.42,.48),(.42,.53)],16,doku='siva',renk=hx(0xfff2dc),ux=3); [pencere(g,(math.sin(a)*.35,Y+1.26,math.cos(a)*.35),a,.17,.24) for a in(0,pi/2,pi,-pi/2)]
    g.torna((0,Y+1.55,0),[(.50,-.02),(.42,.12),(.26,.30),(.06,.42)],16,doku='kiremit',renk=KZ,ux=3,keskin=False); [g.silindir((s*.24,Y+1.72,0),(s*.34,Y+2.06,0),.13,.01,n=5,doku='kiremit',renk=KZ) for s in(-1,1)]; g.torna((0,Y+1.95,0),[(.05,0),(.09,.06),(.05,.13),(.015,.16),(.012,.36),(.001,.40)],9,doku='altin')
    kemerK(g,(0,.33,1.30),.80,1.12,k=hx(0xc87a44),cer='tas',ck=BEYAZ); g.kutu((0,.25,1.70),(1.2,.10,.34),doku='tas',pah=.03)
    [pencere(g,(math.sin(a)*1.29,1.08,math.cos(a)*1.29),a,.30,.44,cicekli=True) for a in(pi/4,-pi/4,3*pi/4,-3*pi/4)] 
    kasa(g,-1.36,1.16,hx(0xffa030),.7,.17); kasa(g,1.36,1.16,hx(0x9ad84a),-.7,.17); T=[(-1.62,.45),(1.62,.45)]; [g.torna((x,.17,z),[(.001,0),(.17,0),(.235,.09),(.22,.24),(.13,.33),(.06,.345),(.085,.41),(.001,.40)],10,doku='cuval',keskin=False) for x,z in T]; fici(g,-1.55,-.1,.17,.9); fici(g,1.55,-.1,.17,.9)
    if lx:
        for i in range(6): a=(i+.5)/6*2*pi; x,z=math.sin(a)*2.18,math.cos(a)*2.18; g.torna((x,0,z),[(.10,0),(.09,.06),(.035,.10),(.03,.72),(.07,.76)],8,doku='altin'); top(g,(x,.90,z),.13,renk=hx(0xffe8a0),n=10,m=7,mat=1); g.silindir((x,1.0,z),(x,1.10,z),.06,.01,n=6,doku='altin')
        [bayrakD(g,math.sin(a)*2.22,math.cos(a)*2.22,0,1.5,k,.4,.26) for a,k in((1.57,hx(0x9a50d0)),(3.14,hx(0x2fb0c0)),(-1.57,KIR))]; g.halka((0,.09,0),2.04,.05,36,5,doku='altin')
    L.append(g)
# ==== TEPE ==== (yerel: tepe merkezi)
g=Ag('tepe'); n,m=40,12; f=q.random(6)*6; V=[];C=[];U=[]
def th(x,z): r=math.hypot(x/5.6,z/4.5); r2=math.hypot((x-1.6)/2.9,(z-1.0)/2.5); return 1.75*max(0,1-r*r)**.9+.95*max(0,1-r2*r2)+.10*math.sin(x*1.7+f[0])*math.sin(z*1.9+f[1])*max(0,1-r)
for i in range(n+1):
    for j in range(m): a=i/n*2*pi; r=(1-j/(m-1))*(1+.035*math.sin(a*5+f[2])+.03*math.sin(a*9+f[3])); x,z=math.cos(a)*r*5.6,math.sin(a)*r*4.5; y=th(x,z)-.04; V.append((x,y,z)); t=min(1,y/2.2); C.append(hx(0x5a9a34)*(1-t)+hx(0xb4e060)*t); U.append((abs((x*.33)%2-1),abs((z*.33)%2-1)))
F=[t for i in range(n) for j in range(m-1) for a in[i*m+j] for t in((a,a+1,a+m+1),(a,a+m+1,a+m))]
def tr(c,nn): t=min(1,c[1]/2.4); k=.5+.5*math.sin(c[0]*1.1+f[0])*math.sin(c[2]*1.3+f[1]); return (hx(0x84ac52)*(1-t)+hx(0xaccb74)*t)*(.88+.22*k),'yosun' if False else 'duz'
yuzey3(g,V,F,tr,'duz',3.,q,.0)
for i in range(90): a=q.random()*6.3; r=math.sqrt(q.random())*.95; x,z=math.cos(a)*r*5.4,math.sin(a)*r*4.3; y=th(x,z)-.03; ot(g,x,z,5,.34,[hx(0x8fd43e),hx(0xa6e24a),hx(0x6fbe34)][i%3],q,y); i%3==0 and cicek(g,x+.15,z,y,.26,[BEYAZ,SARI,hx(0xff8fb8),hx(0xb58cff)][i//3%4])
for x,z,r in((-4.6,1.6,.5),(-3.9,2.5,.36),(4.7,-1.2,.55),(3.6,3.0,.45),(-2.6,-2.9,.42),(4.3,1.9,.3)): kaya(g,(x,th(x,z)+.08,z),r,(1.2,.8,1),hx(0xe4dccd),.9,10,6,q)
T=agacG('x',11,hx(0x4a9430),hx(0xb4e05a),1.05,cicek=hx(0xffa8cc)); y=th(1.9,.7)-.08
for v,nn_,u,c_,f_,m_ in zip(T.V,T.N,T.U,T.C,T.F,T.M): g.V.append(v+A(1.9,y,.7)); g.N.append(nn_); g.U.append(u); g.C.append(c_); g.F.append(f_-0+g.n-0 if False else f_+g.n); g.M.append(m_)
g.n+=T.n
x,z=-.9,1.5; y=th(x,z)+.03 # piknik
with yerde(g,(x,y,z),.3,1,.20): [g.kutu((-.45+.225*i+.11,0,-.33+.22*j+.11),(.225,.02,.22),doku='kumas',renk=KIR if (i+j)%2 else KRM,pah=0) for i in range(4) for j in range(3)]; g.torna((.15,.01,-.05),[(.13,0),(.17,.15),(.145,.15)],10,doku='orgu'); top(g,(-.2,.05,.1),.06,renk=KIR,n=7,m=5); top(g,(-.1,.05,.16),.06,renk=SARI,n=7,m=5)
L.append(tek(g))
# ==== GÖLET SÜSÜ (gölet merkezine göre) ====
g=Ag('goletsus'); 
for i in range(9): a=2.3+i*.30; sazlik(g,math.cos(a)*5.45,math.sin(a)*4.05,q,5,q.uniform(.7,1.0))
for kx,kz,n_ in((-2.0,-.7,3),(1.7,1.0,3),(.6,-1.7,2),(-.8,1.9,2)): [nilufer(g,kx+q.normal()*.45,kz+q.normal()*.35,q.uniform(.24,.42),q,[hx(0xff9fd0),BEYAZ,None][i%3]) for i in range(n_)]
for i in range(16): a=i/16*2*pi+q.uniform(-.1,.1); kaya(g,(math.cos(a)*5.75,.02,math.sin(a)*4.35),q.uniform(.14,.28),(1.2,.75,1),hx(0xe0d8c8),.6*(i%2),8,5,q)
for x,z,a in((.6,.3,.4),(1.15,.05,.9)): # ördekler
    with yerde(g,(x,.05,z),a): top(g,(0,.07,0),.15,'tuy',BEYAZ,10,7,s=(.85,.7,1.3)); top(g,(0,.25,.15),.085,'tuy',BEYAZ,9,6); g.silindir((0,.24,.22),(0,.23,.31),.035,.022,n=6,doku='duz',renk=TUR); g.silindir((0,.10,-.16),(0,.20,-.25),.06,.01,n=5,doku='tuy',renk=BEYAZ); [top(g,(s*.055,.28,.205),.014,renk=BEYAZ*.02,n=5,m=3) for s in(-1,1)]
L.append(tek(g))
cikis(L,'/home/claude/work/liman3d/petek'); L=[]
# ==== KRALİYET AMBARI: arsa ve inşaat aşamaları, GAR arsası (v184) ====
def planS(g,x,z,a=0): # plan sehpası
    with yerde(g,(x,0,z),a):
        for s in(-1,1): g.silindir((s*.30,0,.10),(s*.12,1.05,-.05),.032,n=6,doku='kabuk')
        g.silindir((0,0,-.42),(0,1.05,-.05),.032,n=6,doku='kabuk'); g.kutu((0,.80,.06),(.98,.70,.05),r=(-.28,0,0),doku='boyali',renk=hx(0x2f62b8),pah=.01); g.kutu((0,.45,.17),(1.02,.05,.12),doku='koyu',pah=.01)
        with yerde(g,(0,.80,.092),0,1,-.28): [g.kutu(p+(0,),b+(.008,),doku='duz',renk=BEYAZ,pah=0) for p,b in(((0,-.17),(.56,.025)),((-.27,-.03),(.025,.28)),((.27,-.03),(.025,.28)),((0,-.02),(.025,.28)),((0,.27),(.05,.05)))]; [g.kutu((s*.15,.18,0),(.36,.025,.008),r=(0,0,-s*.5),doku='duz',renk=BEYAZ,pah=0) for s in(-1,1)]
def merdivenT(g,p,a,h): 
    with yerde(g,p,a,1,-.22): [g.silindir((s*.15,0,0),(s*.15,h,0),.028,n=5,doku='kabuk') for s in(-1,1)]; [g.silindir((-.16,y,0),(.16,y,0),.02,n=4,doku='halat') for y in np.arange(.2,h-.05,.24)]
def tasY(g,x,z,a=0,n=6): 
    with yerde(g,(x,0,z),a): [g.kutu(((i%3-1)*.33+(.08 if i>2 else 0),.11+(i//3)*.21,0),(.31,.20,.24),r=(0,(i%2)*.06,0),doku='tas',renk=hx(0xfff2dc),pah=.02) for i in range(n)]
def kalasY(g,x,z,a=0): 
    with yerde(g,(x,0,z),a): [g.kutu((0,.06+.09*(i//3),(i%3-1)*.17),(1.25,.08,.15),r=(0,(i%4-1.5)*.03,0),doku='tahta',pah=.01) for i in range(8)]
def kumY(g,x,z): g.torna((x,0,z),[(.52,0),(.40,.13),(.22,.30),(.06,.42),(.001,.43)],14,doku='kum',keskin=False); g.silindir((x+.18,.18,z+.10),(x+.42,.92,z+.30),.022,n=5,doku='tahta'); g.kutu((x+.13,.12,z+.06),(.17,.20,.03),r=(.3,.7,0),doku='celik',pah=.01)
def iskeleT(g,R0,h,kat): # yuvarlak ahşap iskele
    N=10; P=[(math.sin(i*2*pi/N+.31)*R0,math.cos(i*2*pi/N+.31)*R0) for i in range(N)]; ac=lambda i:i==N-1
    for i,(x,z) in enumerate(P): g.silindir((x,0,z),(x,h+.34,z),.042,n=6,doku='kabuk'); [g.halka((x,y,z),.05,.018,8,4,doku='halat') for y in kat]
    for y in kat:
        for i in range(N):
            if ac(i) and y<1.3: continue
            a,b=A(P[i][0],y,P[i][1]),A(P[(i+1)%N][0],y,P[(i+1)%N][1]); m=(a+b)/2; u=(b-a); an=math.atan2(-u[2],u[0]); g.kutu((m[0]*.955,y,m[2]*.955),(np.linalg.norm(u)*1.02,.05,.30),r=(0,an,0),doku='tahta',pah=.008); g.silindir(a+A(0,.30,0),b+A(0,.30,0),.022,n=5,doku='kabuk',kapak=False)
    for i in(1,4,7): a,b=P[i],P[(i+1)%N]; g.silindir((a[0],.1,a[1]),(b[0],kat[0],b[1]),.022,n=5,doku='kabuk')
g=Ag('ambar0'); g.torna((0,0,0),[(1.98,0),(1.92,.05),(1.2,.06),(.001,.06)],28,doku='toprak',ux=8); [g.kutu((math.sin(a)*1.66,.14,math.cos(a)*1.66),(.46,.20,.27),r=(0,a+.05*(i%3-1),0),doku='tas',renk=hx(0xfff2dc),pah=.03) for i,a in enumerate(np.arange(0,6.2,2*pi/14)) if i not in(0,5)]
for i in range(8): a=i*pi/4+pi/8; x,z=math.sin(a)*1.32,math.cos(a)*1.32; g.silindir((x,0,z),(x,.42,z),.035,.03,n=6,doku='kabuk'); a2=(i+1)*pi/4+pi/8; g.ip((x,.36,z),(math.sin(a2)*1.32,.36,math.cos(a2)*1.32),.04,.010,5)
planS(g,-.1,.45,.12); kumY(g,.72,-.55); tasY(g,-.75,-.55,.5); kalasY(g,.15,-1.0,-.1); fici(g,1.0,.55,.05,.75); g.torna((-.85,.05,.85),[(.13,0),(.17,.20),(.15,.20)],10,doku='metal'); L.append(g)
for ev in(1,2,3,4):
    g=Ag('ambar%d'%ev); h=[.42,.95,1.35,1.35][ev-1]; g.torna((0,0,0),[(1.98,0),(1.98,.10),(1.86,.17)],28,doku='tas',ux=10); g.torna((0,.17,0),[(1.86,0),(1.5,.01)],28,doku='parke',ux=10); g.torna((0,.17,0),[(1.58,0),(1.56,.15),(1.10,.16)],28,doku='tas',ux=8)
    # yükselen duvar: dışı sıva, üst sırası dişli taş, içi boş
    g.torna((0,.32,0),[(1.33,0),(1.28,h/2),(1.27,h),(1.02,h),(1.04,0),(.001,.01)],28,doku='siva',renk=hx(0xfff2dc),ux=6,keskin=False); g.torna((0,.32,0),[(1.36,0),(1.36,.30),(1.30,.34)],28,doku='tugla',renk=hx(0xffd8c0),ux=8)
    if ev<3: [g.kutu((math.sin(a)*1.15,.32+h+.08,math.cos(a)*1.15),(.36,.18,.24),r=(0,a,0),doku='tugla',renk=hx(0xffd8c0),pah=.02) for i,a in enumerate(np.arange(0,6.2,2*pi/16)) if i%3 and i!=0]
    for i in range(8): a=i/8*2*pi+pi/8; x,z=math.sin(a)*1.36,math.cos(a)*1.36; hh=h*[1,.95,1,1][ev-1]; g.torna((x,.33,z),[(.17,0),(.17,.07),(.115,.10),(.105,hh-.06)]+([(.16,hh-.05),(.17,hh+.02),(.001,hh+.02)] if ev>2 else [(.001,hh-.05)]),10,doku='siva',renk=BEYAZ)
    if ev>=2: kemerK(g,(0,.33,1.30),.80,1.12 if ev>2 else .92,k=hx(0xc87a44),cer='tas',ck=BEYAZ); g.kutu((0,.25,1.70),(1.2,.10,.34),doku='tas',pah=.03)
    if ev>=3: [pencere(g,(math.sin(a)*1.29,1.08,math.cos(a)*1.29),a,.30,.44) for a in(pi/4,-pi/4,3*pi/4,-3*pi/4)]; g.torna((0,.32+h,0),[(1.52,0),(1.58,.06),(1.56,.14),(1.30,.16)],28,doku='tahta',ux=8)
    Y=.46+h; K=[(1.56,.02),(1.40,.36),(1.12,.68),(.76,.93),(.34,1.09)]
    if ev==3: # çatı kirişleri açıkta
        for i in range(12): a=i/12*2*pi; P=[A(math.sin(a)*r,Y+y,math.cos(a)*r) for r,y in K]; [g.silindir(u,v,.045,n=6,doku='kabuk',kapak=False) for u,v in zip(P[:-1],P[1:])]
        [g.halka((0,Y+y,0),r,.035,26,5,doku='tahta') for r,y in K[1:]]; g.torna((0,Y+1.04,0),[(.38,0),(.38,.10),(.001,.10)],14,doku='tahta')
    if ev==4: # çatının üçte ikisi kiremitli
        g.torna((0,Y,0),[(1.62,-.02),(1.50,.10),(1.34,.38),(1.10,.66)],28,doku='kiremit',renk=KZ,ux=8,keskin=False)
        for i in range(12): a=i/12*2*pi; P=[A(math.sin(a)*r,Y+y+.0,math.cos(a)*r) for r,y in K[2:]]; [g.silindir(u,v,.045,n=6,doku='kabuk',kapak=False) for u,v in zip(P[:-1],P[1:])]
        [g.halka((0,Y+y,0),r,.035,26,5,doku='tahta') for r,y in K[3:]]; g.torna((0,Y+1.04,0),[(.38,0),(.38,.10),(.001,.10)],14,doku='tahta'); [g.kutu((.95+.05*(i%2),Y+.62+.05*i,.55),(.30,.045,.22),r=(.3,.6,-.55),doku='kiremit',renk=KZ,pah=.01) for i in range(3)]
    iskeleT(g,1.86,[.62,1.15,1.75,2.15][ev-1],[[.55],[.62,1.15],[.80,1.62],[.80,1.62]][ev-1]); merdivenT(g,(-1.30,0,1.86),-.62,[1.0,1.6,2.1,2.1][ev-1])
    tasY(g,-1.95,.35,1.3,5); kalasY(g,1.75,1.15,.95); fici(g,1.95,-.35,0,.7)
    if ev<4: kumY(g,1.35,-1.62)
    g.silindir((.0,0,-1.95),(0,h+1.75,-1.95),.06,n=8,doku='kabuk'); g.silindir((0,h+1.55,-2.25),(0,h+1.75,-.85),.045,n=7,doku='tahta'); g.silindir((0,h+.95,-1.95),(0,h+1.64,-1.35),.03,n=6,doku='tahta'); g.ip((0,h+1.74,-.9),(0,h+.95,-.9),0,.012,4); g.torna((0,h+.72,-.9),[(.13,0),(.16,.22),(.14,.22)],10,doku='tahta',ux=2); g.halka((0,h+1.72,-.9),.07,.022,10,4,rot_=(0,0,pi/2),doku='metal') # makaralı vinç
    L.append(g)
g=Ag('gar0'); [g.kutu(((i-1)*2.12,.03,(j-2)*2.36),(2.13,.07,2.37),doku='toprak',pah=.0,olcek=1.4) for i in range(3) for j in range(5)]
P=[(-3.1,-5.8),(-1.05,-5.8),(1.05,-5.8),(3.1,-5.8),(3.1,-3.5),(3.1,-1.2),(3.1,1.2),(3.1,3.5),(3.1,5.8),(1.05,5.8),(-1.05,5.8),(-3.1,5.8),(-3.1,3.5),(-3.1,1.2),(-3.1,-1.2),(-3.1,-3.5)]
for i,(x,z) in enumerate(P): g.silindir((x,0,z),(x,.62,z),.05,.045,n=6,doku='kabuk'); top(g,(x,.64,z),.065,'altin',n=7,m=5); b=P[(i+1)%len(P)]; i!=9 and g.ip((x,.52,z),(b[0],.52,b[1]),.09,.016,6)
g.silindir((-.62,0,2.0),(-.62,1.35,2.0),.055,n=7,doku='kabuk'); g.silindir((.62,0,2.0),(.62,1.35,2.0),.055,n=7,doku='kabuk'); g.kutu((0,1.30,2.05),(1.85,.92,.09),doku='tahta',pah=.03); g.kutu((0,1.30,2.10),(1.68,.76,.03),doku='siva',renk=KRM,pah=.02); g.kutu((.05,1.24,2.13),(.86,.26,.04),doku='boyali',renk=KIR,pah=.03); g.kutu((-.33,1.40,2.13),(.28,.34,.04),doku='boyali',renk=MAV,pah=.02); g.kutu((.30,1.44,2.13),(.13,.20,.04),doku='boyali',renk=KIR,pah=.02); [g.torna((x,1.04,2.12),[(.10,0),(.10,.04),(.001,.05)],14,r=(pi/2,0,0),doku='metal') for x in(-.32,-.05,.24)]
planS(g,-1.6,3.6,.3); tasY(g,1.6,3.9,-.3); tasY(g,1.7,-2.6,.5); kalasY(g,-1.5,-3.2,.2); kalasY(g,-1.3,-4.0,-.1); kumY(g,1.3,-.4); fici(g,-2.2,.9,.04,.95); [g.kutu((x,.10,-.9),(.12,.10,3.4),r=(0,.04*x,0),doku='celik',pah=.02) for x in(-.55,-.30,-.05)]; [g.kutu((-1.9,.10+.11*(i//3),1.9+(i%3)*.34),(1.5,.10,.24),doku='koyu',pah=.02) for i in range(5)]
L.append(g)
cikis(L,'/home/claude/work/liman3d/insaat')
