from parca import *
def tek(g): g.M=[np.full(len(m),2) for m in g.M]; return g
AH0=hx(0xd98a52)
def balyaY(g,x,z,r=.36,w=.62,y=0,a=0): # yuvarlak saman balyası
    T0=g.T; M=rot(0,a,0); g.T=(T0[0]@M,T0[0]@A(x,y+r,z)+T0[1]); g.torna((-w/2,0,0),[(r,0),(r,w)],16,r=(0,0,-pi/2),doku='saman',ux=4)
    for s in(-1,1): g.torna((s*w/2,0,0),[(r,0),(r*.66,.015),(r*.33,.0),(.001,.02)],16,r=(0,0,-s*pi/2),doku='saman',renk=hx(0xf0d090),ux=2); g.halka((s*w*.25,0,0),r+.005,.016,16,4,rot_=(0,0,pi/2),doku='halat')
    g.T=T0
def balyaK(g,x,z,y=0,a=0,b=(.78,.34,.42)): g.kutu((x,y+b[1]/2,z),b,r=(0,a,0),doku='saman',renk=tj(k=.06),pah=.05,olcek=.8); T0=g.T; M=rot(0,a,0); [g.kutu(A(x,y+b[1]/2,z)+M@A(d,0,0),(.03,b[1]+.012,b[2]+.012),r=(0,a,0),doku='halat',pah=0) for d in(-.2,.2)]
def basaklar(g,x,z,y=0,n=9,h=.62,q=rng,k=hx(0xf0c850),s=.0):
    for i in range(n): a=q.random()*6.3; d=q.uniform(0,.07); e=q.uniform(.02,.11); p=A(x+math.cos(a)*d,y,z+math.sin(a)*d); t=p+A(math.cos(a)*e,h*q.uniform(.85,1.1),math.sin(a)*e); g.silindir(p,t,.012,n=3,doku='saman',renk=k,kapak=False); u=(t-p)/np.linalg.norm(t-p); g.silindir(t-u*.02,t+u*.075,.022,.034,n=5,doku='saman',renk=k*1.15,kapak=False); g.silindir(t+u*.075,t+u*.17,.034,.004,n=5,doku='saman',renk=k*1.15,kapak=False)
def cuvalD(g,x,z,o=1,y=0,a=0,ic=None): g.torna((x,y,z),[(r_*o,h*o) for r_,h in((.001,0),(.17,0),(.235,.09),(.22,.24),(.13,.33),(.06,.345),(.085,.41),(.001,.40))] if ic is None else [(r_*o,h*o) for r_,h in((.001,0),(.17,0),(.235,.09),(.225,.26),(.21,.32),(.17,.32))],10,r=(0,a,0),doku='cuval',renk=tj(k=.06),keskin=False); ic is not None and g.torna((x,y+.30*o,z),[(.20*o,0),(.001,.09*o)],10,doku='kum',renk=ic)
def gugum(g,x,z,o=1,y=0): g.torna((x,y,z),[(r_*o,h*o) for r_,h in((.001,0),(.13,0),(.145,.04),(.145,.28),(.08,.36),(.08,.42),(.10,.43),(.10,.47),(.001,.49))],12,doku='metal',renk=hx(0xf2f6ff)*1.4); g.halka((x,y+.27*o,z),.148*o,.01,12,4,doku='metal')
def citP(g,P,h=.62,ar=True): # ahşap çit
    for i,p in enumerate(P):
        p=A(*p); g.silindir(p,p+A(rng.uniform(-.02,.02),h,rng.uniform(-.02,.02)),.062,.05,n=6,doku='kabuk',renk=hx(0xf0c8a0)*1.15); g.silindir(p+A(0,h,0),p+A(0,h+.06,0),.055,.012,n=6,doku='tahta')
        if i: 
            o=A(*P[i-1])
            for y in(.42,.78): g.silindir(o+A(0,h*y+rng.uniform(-.015,.015),0),p+A(0,h*y+rng.uniform(-.015,.015),0),.032,.028,n=5,doku='tahta',renk=tj(k=.08))
L=[]
# ================= YEL DEĞİRMENİ =================
g=Ag('degirmen'); q=np.random.default_rng(3); g.torna((0,0,0),[(1.70,0),(1.70,.10),(1.60,.17)],24,doku='tas',ux=8); g.torna((0,.17,0),[(1.60,0),(1.0,.01)],24,doku='parke',ux=8)
g.torna((0,.16,0),[(1.30,0),(1.20,.45),(1.08,1.0),(1.02,1.50)],22,doku='tas',ux=5,keskin=False); g.halka((0,.24,0),1.30,.08,22,5,doku='tas')
R0=lambda y:.95-.30*((y-1.66)/2.14)**.85
g.torna((0,0,0),[(R0(y),y) for y in(1.66,2.2,2.8,3.4,3.8)],22,doku='siva',renk=hx(0xfff6e4),ux=4,keskin=False)
for i in range(8): # dış ahşap dikmeler
    a=i/8*2*pi+pi/8; P=[A(math.sin(a)*(R0(y)+.015),y,math.cos(a)*(R0(y)+.015)) for y in(1.7,2.7,3.78)]; [g.silindir(u,v,.05,n=5,doku='koyu',kapak=False) for u,v in zip(P[:-1],P[1:])]
for y in(2.62,3.74): g.halka((0,y,0),R0(y)+.02,.05,22,5,doku='koyu')
for i in range(28): a=i/28*2*pi; g.kutu((math.sin(a)*1.16,1.70,math.cos(a)*1.16),(.265,.07,.74),r=(0,a,0),doku='tahta',renk=tj(k=.12),pah=.012)
for i in range(10): a=i/10*2*pi+.2; g.silindir((math.sin(a)*1.06,1.22,math.cos(a)*1.06),(math.sin(a)*1.45,1.66,math.cos(a)*1.45),.045,n=5,doku='koyu')
for i in range(16): a=i/16*2*pi; g.kutu((math.sin(a)*1.46,1.95,math.cos(a)*1.46),(.055,.46,.055),r=(0,a,0),doku='boyali',renk=KRM,pah=.01)
for y in(2.18,1.96): g.halka((0,y,0),1.46,.03,32,5,doku='boyali',renk=KRM)
for a in(.35,-.35,1.5,-1.5,2.7): cicek_=[hx(0xff6f91),SARI,BEYAZ,hx(0xb58cff)]; d=A(math.sin(a),0,math.cos(a)); s=A(d[2],0,-d[0]); g.kutu(d*1.55+A(0,1.86,0),(.46,.13,.15),r=(0,a,0),doku='koyu',pah=.015); [top(g,d*1.55+s*((i-1.5)*.11)+A(0,1.96,0),.062,renk=cicek_[(i+int(a*3))%4],n=6,m=4) for i in range(4)]
g.torna((0,3.78,0),[(.70,0),(.88,.04),(.88,.12)],20,doku='boyali',renk=KRM)
g.torna((0,3.90,0),[(.96,0),(.86,.10),(.66,.34),(.44,.66),(.22,.94),(.07,1.10)],22,doku='kiremit',renk=hx(0xf04a50),ux=4,keskin=False); g.torna((0,4.98,0),[(.08,0),(.12,.05),(.07,.12),(.02,.15),(.016,.36),(.001,.40)],10,doku='altin'); balik(g,(0,5.40,0),(0,pi/2,0),SARI,1.6)
for s in(-1,1): g.silindir((s*.38,4.50,.10),(s*.50,5.0,.10),.20,.012,n=5,doku='kiremit',renk=hx(0xf04a50)); g.silindir((s*.385,4.53,.19),(s*.48,4.88,.16),.12,.01,n=5,doku='duz',renk=hx(0xffb8b0))
# kapı, pencereler
kapiK(g,(0,.17,1.17),w=.56,h=.80,k=hx(0xc8743a)*1.5,cer='tas',ck=BEYAZ); g.halka((0,.98,1.17),.31,.07,12,5,rot_=(-pi/2,0,0),doku='tas',ay=.5); g.torna((0,.98,1.12),[(.28,0),(.28,.05),(.001,.05)],14,r=(pi/2,0,0),doku='koyu',renk=hx(0xc8743a)*1.5); g.kutu((0,.21,1.48),(.8,.10,.34),doku='tas',pah=.03)
g.kutu((0,2.35,.93),(.44,.62,.06),doku='koyu',pah=.015); pencere(g,(0,2.40,.93),0,.30,.40,cicekli=False)
for a in(1.35,-1.35,2.5): pencere(g,(math.sin(a)*(R0(2.35)+.01),2.35,math.cos(a)*(R0(2.35)+.01)),a,.28,.36); pencere(g,(math.sin(a+.4)*1.12,.95,math.cos(a+.4)*1.12),a+.4,.28,.34)
g.kutu((0,3.35,.55),(.34,.34,.62),doku='koyu',pah=.03); g.silindir((0,3.35,.80),(0,3.35,1.06),.10,n=10,doku='metal')
# un çuvalları, değirmen taşı, başak demeti
cuvalD(g,1.18,.92,1.05,.17); cuvalD(g,1.46,.55,.95,.12,1); cuvalD(g,1.30,.74,.85,.52,2); cuvalD(g,1.05,1.32,.95,.05,.5,ic=hx(0xfffaf0)*1.1)
g.torna((-1.42,.52,.72),[(.001,-.09),(.42,-.09),(.44,0),(.42,.09),(.12,.09),(.12,.0),(.001,0)],18,r=(pi/2-.35,-.5,0),doku='tas',ux=3); g.torna((-1.05,.17,1.22),[(.16,0),(.20,.22),(.17,.22)],10,doku='orgu'); basaklar(g,-1.05,1.22,.30,12,.55,q)
fici(g,-1.5,.15,.1,1.0); L.append(g)
g=Ag('kanat') # merkez (0,0,0): oyunda döner
g.torna((0,0,-.10),[(.20,0),(.24,.08),(.18,.24),(.06,.30),(.001,.31)],14,r=(pi/2,0,0),doku='altin')
for i in range(4):
    a=i*pi/2+.45; u=A(math.sin(a),math.cos(a),0); v=A(math.cos(a),-math.sin(a),0); z=A(0,0,1); g.silindir(u*.1,u*2.02,.058,.034,n=6,doku='koyu')
    for d in(.10,.52): g.silindir(u*.42+v*d+z*(.02-.05*d),u*1.96+v*d+z*(.02-.05*d),.018,n=4,doku='tahta')
    for k in range(8): t=.42+k*.22; g.silindir(u*t+v*-.05+z*.02,u*t+v*.54-z*.01,.017,n=4,doku='tahta')
    g.yuzey(lambda s,t:u*(.44+1.50*s)+v*(.09+.42*t)+z*(.055+.07*math.sin(t*pi)-.03*t),6,3,'kumas',KRM); g.yuzey(lambda s,t:u*(1.62+.20*s)+v*(.09+.42*t)+z*(.062+.07*math.sin(t*pi)-.03*t),1,3,'kumas',hx(0xe8453a))
L.append(g)
# ================= AHIR =================
g=Ag('ahir'); w,d_=2.4,1.8; KR=hx(0xe04436)
g.kutu((0,.09,0),(w+.30,.20,d_+.30),doku='tas',pah=.04,olcek=1.5); g.kutu((0,.82,0),(w,1.32,d_),doku='boyali',renk=KR,pah=.02,olcek=1.2)
for x in(-w/2,w/2):
    for z in(-d_/2,d_/2): g.kutu((x,.82,z),(.14,1.34,.14),doku='boyali',renk=KRM,pah=.02)
for s in(-1,1): g.kutu((0,1.44,s*d_/2),(w+.1,.11,.13),doku='boyali',renk=KRM,pah=.015)
PR=[(1.10,1.40),(.80,2.10),(0,2.62)]
for s in(-1,1): # kırık çatının yan alınları
    x=s*w/2; P=[(-z,y) for z,y in PR]+[(z,y) for z,y in PR[::-1][1:]]; V=[(x,1.44,0)]+[(x,y-.03,z*.95) for z,y in P]; F=[(0,i+1,i+2) for i in range(len(P)-1)]; F=F if s<0 else [(a,c,b) for a,b,c in F]; nn=np.cross(A(*V[F[0][1]])-A(*V[F[0][0]]),A(*V[F[0][2]])-A(*V[F[0][0]])); F=F if nn[0]*s>0 else [(a,c,b) for a,b,c in F]; g.ek(V,[(s,0,0)]*len(V),[(.5+v[2]/2.4,(v[1]-1.4)/1.3) for v in V],F,'boyali',KR)
    for (z0,y0),(z1,y1) in zip(P[:-1],P[1:]): c=A(x+s*.17,(y0+y1)/2,(z0+z1)/2); l=math.hypot(z1-z0,y1-y0); g.kutu(c,(.08,.12,l+.06),r=(-math.atan2(y1-y0,z1-z0),0,0),doku='boyali',renk=KRM,pah=.015)
    pencere(g,(x,.95,0),s*pi/2,.42,.40); g.torna((x-s*.02,2.02,0),[(.24,0),(.24,.05),(.18,.05)],16,r=(0,0,-s*pi/2),doku='boyali',renk=KRM); g.torna((x-s*.02,2.02,0),[(.18,.03),(.001,.04)],16,r=(0,0,-s*pi/2),doku='duz',renk=hx(0xffe08a),mat=1)
for s in(-1,1):
    for (z0,y0),(z1,y1),n in((PR[0],PR[1],3),(PR[1],PR[2],3)):
        l=math.hypot(z1-z0,y1-y0); e=math.atan2(y1-y0,z0-z1)
        for k in range(n):
            t=(k+.5)/n
            for h in range(4): g.kutu((-1.42+(h+.5)*2.84/4,y0+(y1-y0)*t+.03,s*(z0+(z1-z0)*t+.03)),(2.84/4+.012,.055,l/n+.07),r=(s*(e+.05),0,0),doku='kiremit',renk=tj(hx(0xc8543e),.07),pah=.014,olcek=.72)
    g.silindir((-1.44,2.10,s*.81),(1.44,2.10,s*.81),.035,n=5,doku='boyali',renk=KRM)
g.silindir((-1.46,2.66,0),(1.46,2.66,0),.08,n=8,doku='boyali',renk=KRM)
for s in(-1,1): g.silindir((s*.82,2.60,0),(s*.92,3.02,0),.19,.012,n=4,doku='kiremit',renk=hx(0xd86048)); g.silindir((s*.82,2.62,.08),(s*.905,2.93,.06),.11,.01,n=4,doku='duz',renk=hx(0xffb0a8))
# samanlık kapağı (ön çatıda), makara
g.kutu((0,2.02,.86),(.84,.74,.52),doku='boyali',renk=KR,pah=.02); g.kutu((0,2.0,1.125),(.60,.52,.03),doku='koyu',renk=BEYAZ*.6,pah=.005); 
for s in(-1,1): g.kutu((s*.36,2.02,1.13),(.09,.72,.07),doku='boyali',renk=KRM,pah=.012); g.kutu((s*.27,2.52,.80),(.66,.06,.84),r=(0,0,-s*.62),doku='kiremit',renk=hx(0xc8543e),pah=.015); g.kutu((s*.56,1.98,1.16),(.34,.54,.05),r=(0,-s*.25,0),doku='boyali',renk=KR*1.05,pah=.012)
g.kutu((0,1.72,1.13),(.80,.08,.10),doku='boyali',renk=KRM,pah=.012); top(g,(0,1.80,1.06),.30,'saman',n=10,m=7,s=(.95,.80,.42)); top(g,(-.12,1.92,1.04),.17,'saman',n=8,m=5,s=(1,.9,.5)); top(g,(.14,1.89,1.05),.18,'saman',n=8,m=5,s=(1,.9,.5))
g.kutu((0,2.66,1.05),(.08,.08,.6),doku='koyu',pah=.012); g.ip((0,2.62,1.30),(0,2.24,1.30),r=.012); g.torna((0,2.58,1.30),[(.07,-.03),(.08,0),(.07,.03)],9,r=(0,0,pi/2),doku='metal')
# büyük çapraz kapılar (yarı açık), at nalı
g.kutu((.30,.72,d_/2+.01),(1.10,1.06,.05),doku='koyu',renk=BEYAZ*.55,pah=.005); g.kutu((.30,1.30,d_/2+.06),(1.5,.08,.07),doku='metal',pah=.01)
for x,sx in((-.02,.52),(.72,.52)):
    z=d_/2+.07; g.kutu((x,.70,z),(sx,1.04,.055),doku='boyali',renk=KR*1.06,pah=.012,olcek=1.0)
    for y in(.24,1.16): g.kutu((x,y,z+.035),(sx,.09,.03),doku='boyali',renk=KRM,pah=.008)
    for s in(-1,1): g.kutu((x+s*(sx/2-.04),.70,z+.035),(.08,1.02,.03),doku='boyali',renk=KRM,pah=.008); g.kutu((x,.70,z+.036),(.08,1.0,.025),r=(0,0,s*.44),doku='boyali',renk=KRM,pah=.006)
pencere(g,(-.80,.86,d_/2+.01),0,.38,.38,cicekli=True); g.halka((.35,1.52,d_/2+.10),.10,.026,10,5,rot_=(pi/2,0,0),doku='altin',ay=.72)
# kubbecik ve rüzgâr gülü
g.kutu((-.0,2.80,-.06),(.40,.34,.40),doku='boyali',renk=KRM,pah=.02); g.torna((0,2.96,-.06),[(.36,0),(.16,.16),(.03,.34)],4,r=(0,pi/4,0),doku='kiremit',renk=hx(0xc8543e)); g.silindir((0,3.28,-.06),(0,3.66,-.06),.018,n=5,doku='metal'); g.kutu((0,3.52,-.06),(.40,.022,.022),doku='metal',pah=0); top(g,(.0,3.72,-.06),.075,'altin',n=8,m=5,s=(1.5,.8,.5)); top(g,(.13,3.79,-.06),.055,'altin',n=7,m=5); g.silindir((-.10,3.74,-.06),(-.22,3.88,-.06),.018,n=4,doku='altin')
# saman balyaları, süt güğümleri, yalak, dirgen, çit
balyaK(g,-1.62,.50,0,.08); balyaK(g,-1.60,.05,0,-.06); balyaK(g,-1.60,.28,.34,.5); balyaY(g,-1.70,-.65,.40,.56,0,.2)
gugum(g,1.02,1.18,.95); gugum(g,1.30,1.05,1.05); 
g.silindir((-1.18,.12,1.22),(-1.32,1.12,.98),.018,n=5,doku='tahta'); [g.silindir((-1.335+dx,1.12,.98),(-1.35+dx,1.32,.95),.010,n=4,doku='metal') for dx in(-.06,0,.06)]; g.kutu((-1.335,1.12,.98),(.15,.02,.02),doku='metal',pah=0)
citP(g,[(1.52,0,.98),(2.15,0,1.18),(2.78,0,1.24),(3.36,0,1.20)]); ot(g,-1.9,1.0); ot(g,1.55,-.9); cicek(g,1.65,1.2,k=SARI); cicek(g,-1.05,1.42,k=hx(0xff8fb0)); L.append(g)
# ================= HAYVANLAR (yüzleri +z) =================
def goz(g,x,y,z,r=.045,a=0):
    for s in(-1,1): top(g,(s*x,y,z),r,renk=BEYAZ,n=8,m=6); top(g,(s*(x+.006),y,z+r*.42),r*.74,renk=hx(0x241a14),n=8,m=6); top(g,(s*(x-.006)+r*.2,y+r*.35,z+r*1.05),r*.20,renk=BEYAZ,n=4,m=3)
def inek(ad,k,ben,bur):
    g=Ag(ad+'_govde'); q=np.random.default_rng(5); g.torna((0,.66,-.62),[(.001,0),(.20,.03),(.33,.16),(.355,.40),(.34,.70),(.35,.95),(.27,1.12),(.10,1.20),(.001,1.21)],16,r=(pi/2,0,0),doku='tuy',renk=k,keskin=False,ux=2)
    for x,y,z,r,sx,sy,sz in((.24,.80,.12,.20,.7,1,1.25),(-.25,.74,-.30,.19,.7,1,1.1),(.08,.95,-.34,.17,1.4,.55,1.1),(-.20,.90,.32,.13,.8,.8,1.1),(.27,.62,-.42,.13,.6,1,1)): top(g,(x,y,z),r,'tuy',ben,10,7,s=(sx,sy,sz))
    for x in(-.2,.2):
        for z in(.36,-.42): g.silindir((x,.52,z),(x,.10,z),.105,.078,n=8,doku='tuy',renk=k); g.silindir((x,.11,z+.01),(x,0,z+.02),.082,.092,n=8,doku='duz',renk=hx(0x4a3a32))
    top(g,(0,.36,-.28),.15,renk=hx(0xffb8bc),n=10,m=7,s=(1,.75,1.1)); [g.silindir((x,.28,z),(x,.20,z),.026,.02,n=5,doku='duz',renk=hx(0xff9aa4)) for x in(-.06,.06) for z in(-.22,-.35)]; L.append(tek(g))
    g=Ag(ad+'_bas'); g.silindir((0,-.10,-.14),(0,.02,.12),.22,.17,n=10,doku='tuy',renk=k,kapak=False); top(g,(0,.06,.20),.24,'tuy',k,14,10,s=(.92,.98,1.05)); top(g,(0,-.04,.40),.175,renk=bur,n=12,m=8,s=(1.12,.80,.85)); [top(g,(s*.07,-.01,.535),.024,renk=hx(0x9a5a5c),n=6,m=4,s=(1,1.3,.6)) for s in(-1,1)]; g.halka((0,-.075,.42),.115,.008,8,3,rot_=(0,0,0),doku='duz',renk=hx(0xb87074),ay=.5)
    for s in(-1,1): g.silindir((s*.12,.24,.14),(s*.19,.40,.15),.045,.012,n=7,doku='duz',renk=hx(0xf6ead0)); top(g,(s*.30,.13,.12),.095,'tuy',ben if s>0 else k,8,6,s=(1.45,.5,.85),R=(0,0,-s*.25)); top(g,(s*.30,.125,.155),.06,renk=hx(0xffb8bc),n=7,m=5,s=(1.4,.4,.6),R=(0,0,-s*.25))
    top(g,(.13,.16,.28),.105,'tuy',ben,9,6,s=(1,1.1,.75)); top(g,(0,.29,.16),.085,'tuy',ben,8,6,s=(1.2,.8,1)); goz(g,.112,.115,.395,.048); g.halka((0,-.13,.0),.215,.032,16,5,rot_=(.95,0,0),doku='duz',renk=hx(0xe0343a)); g.torna((0,-.40,.16),[(.075,0),(.065,.03),(.05,.09),(.02,.12),(.001,.125)],10,doku='altin'); top(g,(0,-.40,.16),.025,'metal',n=5,m=4); L.append(tek(g))
    g=Ag(ad+'_kuyruk'); g.silindir((0,0,0),(0,-.40,0),.024,.018,n=5,doku='tuy',renk=k); top(g,(0,-.47,0),.062,'tuy',ben,7,5,s=(1,1.5,1)); L.append(tek(g))
inek('inek',BEYAZ,hx(0x3a322e),hx(0xffb4ba)); inek('sari',hx(0xe0975a),hx(0xfff0dc),hx(0xffc8b8))
KUC[0]=.68
for ad,k,kn,ibik in(('tavuk0',BEYAZ,hx(0xf0e6d8),1),('tavuk1',hx(0xc87840),hx(0xa05a2c),1),('tavuk2',hx(0xf8cc66),hx(0xe0a844),1)):
    g=Ag(ad); top(g,(0,.23,-.01),.16,'tuy',k,12,8,s=(.95,.95,1.2)); top(g,(0,.35,.09),.10,'tuy',k,9,6,s=(.9,1.3,.9)); top(g,(0,.45,.13),.092,'tuy',k,11,8)
    for i in range(5): a=(i-2)*.32; g.silindir((0,.27,-.14),(math.sin(a)*.10,.27+.24*math.cos(a),-.30-.03*math.cos(a)),.045,.018,n=5,doku='tuy',renk=kn)
    for s in(-1,1): top(g,(s*.135,.25,-.02),.10,'tuy',kn,8,6,s=(.42,.8,1.3),R=(.2,0,0)); g.silindir((s*.05,.12,.01),(s*.05,.01,.02),.014,n=5,doku='duz',renk=hx(0xf5a020)); [g.kutu((s*.05+dx,.01,.05-abs(dx)*.4),(.018,.015,.08),r=(0,dx*9,0),doku='duz',renk=hx(0xf5a020),pah=0) for dx in(-.03,0,.03)]
    g.silindir((0,.44,.20),(0,.43,.285),.034,.004,n=5,doku='duz',renk=hx(0xf5a020)); [top(g,(0,.54-abs(z-.13)*.35,z),.032,renk=hx(0xe8323a),n=6,m=4,s=(.55,1.15,.9)) for z in(.07,.115,.16)]; top(g,(0,.375,.205),.03,renk=hx(0xe8323a),n=6,m=4,s=(.8,1.3,.7)); goz(g,.062,.475,.185,.022); L.append(tek(g))
for ad,k in(('tavsan0',BEYAZ),('tavsan1',hx(0xc09a74)),('tavsan2',hx(0xa8a8b4))):
    g=Ag(ad); top(g,(0,.16,-.04),.155,'tuy',k,11,8,s=(.95,1,1.2)); top(g,(0,.29,.12),.125,'tuy',k,12,8); top(g,(0,.20,-.24),.06,'tuy',BEYAZ,8,6); top(g,(0,.255,.215),.05,'tuy',BEYAZ,8,5,s=(1.3,.8,.7)); top(g,(0,.28,.255),.018,renk=hx(0xff8fa6),n=6,m=4)
    for s in(-1,1): top(g,(s*.062,.50,.07),.05,'tuy',k,8,7,s=(.75,2.7,.45),R=(-.18,0,-s*.16)); top(g,(s*.062,.50,.095),.032,renk=hx(0xffb7c4),n=7,m=6,s=(.7,2.8,.3),R=(-.18,0,-s*.16)); top(g,(s*.10,.09,-.10),.08,'tuy',k,8,6,s=(.7,.85,1.4)); top(g,(s*.065,.035,.12),.045,'tuy',BEYAZ,7,5,s=(1,.7,1.5))
    goz(g,.062,.325,.215,.026); L.append(tek(g))
g=Ag('koyun'); q=np.random.default_rng(2); yy=hx(0xfff8ec); F0=hx(0x4a3e38); top(g,(0,.48,-.02),.27,'tuy',yy,12,8,s=(1,.92,1.3))
for i in range(22): v=q.normal(size=3); v[1]=abs(v[1])*.9-.15; v/=np.linalg.norm(v); top(g,A(0,.48,-.02)+v*A(.24,.22,.33),q.uniform(.095,.13),'tuy',yy*q.uniform(.95,1.03),7,5)
top(g,(0,.70,.42),.135,'tuy',F0,11,8,s=(.88,.98,1.25),R=(.25,0,0)); top(g,(0,.645,.555),.06,renk=hx(0x6a5a50),n=7,m=5,s=(1.1,.8,.8))
for i in range(6): a=i*1.05; top(g,(math.cos(a)*.075,.845,.33+math.sin(a)*.07),.075,'tuy',yy,7,5)
for s in(-1,1): top(g,(s*.175,.73,.38),.06,'tuy',F0,7,5,s=(1.5,.5,.8),R=(0,0,-s*.45)); [(g.silindir((s*.13,.30,z),(s*.13,.05,z),.045,.038,n=6,doku='tuy',renk=F0),g.silindir((s*.13,.06,z),(s*.13,0,z),.042,.048,n=6,doku='duz',renk=hx(0x2a2220))) for z in(.20,-.22)]
goz(g,.075,.745,.505,.035); g.halka((0,.55,.36),.13,.022,12,4,rot_=(1.1,0,0),doku='duz',renk=hx(0x3a8fe0)); top(g,(0,.44,.46),.035,'altin',n=7,m=5); L.append(tek(g))
g=Ag('keci'); k=hx(0xdcb488); top(g,(0,.47,-.02),.215,'tuy',k,12,8,s=(1,1,1.65)); top(g,(.09,.50,-.12),.16,'tuy',BEYAZ,9,6,s=(.8,.9,1.2)); g.silindir((0,.52,.22),(0,.68,.38),.13,.10,n=9,doku='tuy',renk=k); top(g,(0,.72,.42),.13,'tuy',k,11,8,s=(.88,.95,1.3),R=(.3,0,0)); top(g,(0,.655,.555),.062,'tuy',hx(0xfff0dc),8,5,s=(1.1,.85,.9)); top(g,(0,.67,.605),.02,renk=hx(0x8a5a50),n=5,m=4); g.silindir((0,.62,.52),(0,.46,.55),.04,.006,n=5,doku='tuy',renk=BEYAZ); g.silindir((0,.58,-.34),(0,.74,-.44),.05,.01,n=5,doku='tuy',renk=k)
for s in(-1,1):
    P=[A(s*.06,.82,.38),A(s*.09,.96,.34),A(s*.12,1.04,.24),A(s*.14,1.04,.14)]; [g.silindir(u,v,r0,r1,n=6,doku='halat',renk=hx(0xf6e8cc),kapak=False) for u,v,r0,r1 in zip(P[:-1],P[1:],(.038,.030,.020),(.030,.020,.004))]; top(g,(s*.17,.76,.36),.055,'tuy',k*.9,7,5,s=(1.6,.45,.8),R=(0,0,-s*.2))
    for z in(.20,-.24): g.silindir((s*.12,.36,z),(s*.12,.05,z),.05,.038,n=6,doku='tuy',renk=k*.85); g.silindir((s*.12,.06,z),(s*.12,0,z),.042,.048,n=6,doku='duz',renk=hx(0x4a3428))
goz(g,.078,.755,.505,.034); L.append(tek(g))
KUC[0]=.85 # at ve araba
g=Ag('at_govde'); k=hx(0xc98a54); ye=hx(0x5a3620); g.torna((0,.74,-.50),[(.001,0),(.18,.03),(.255,.16),(.25,.42),(.24,.66),(.255,.86),(.16,1.0),(.001,1.04)],14,r=(pi/2,0,0),doku='tuy',renk=k,keskin=False,ux=2); g.silindir((0,.80,.38),(0,1.20,.60),.19,.125,n=10,doku='tuy',renk=k,kapak=False); top(g,(0,1.26,.66),.165,'tuy',k,12,9,s=(.86,.92,1.15)); top(g,(0,1.17,.84),.115,'tuy',k*1.12,10,7,s=(.95,.88,1.15)); top(g,(0,1.33,.79),.05,renk=BEYAZ,n=7,m=5,s=(.6,1.6,.6)); [top(g,(s*.05,1.18,.955),.018,renk=hx(0x5a3428),n=5,m=4) for s in(-1,1)]
for i in range(8): t=i/7; top(g,(0,1.46-.52*t**1.1,.60-.32*t),.085-.012*t,'tuy',ye,7,5,s=(.55,1.15,1.1))
top(g,(0,1.42,.70),.06,'tuy',ye,7,5,s=(.8,1.2,1.2)); P=[A(0,.86,-.48),A(0,.80,-.62),A(0,.55,-.70),A(0,.32,-.68)]; [g.silindir(u,v,r0,r1,n=7,doku='tuy',renk=ye,kapak=False) for u,v,r0,r1 in zip(P[:-1],P[1:],(.045,.075,.07),(.075,.07,.012))]
for s in(-1,1): g.silindir((s*.075,1.38,.60),(s*.095,1.54,.60),.045,.008,n=6,doku='tuy',renk=k)
goz(g,.095,1.29,.79,.036); g.halka((0,1.17,.83),.118,.014,12,4,rot_=(pi/2-.1,0,0),doku='koyu',renk=hx(0xd0563a)*1.4); g.halka((0,.94,.45),.215,.042,16,5,rot_=(.95,0,0),doku='koyu',renk=hx(0xd0453a)*1.6); [top(g,(math.sin(a)*.21,.80+.0*a,.55),.032,'altin',n=6,m=4) for a in(-.5,0,.5)]; g.torna((0,.74,-.02),[(.262,-.13),(.268,.13)],14,r=(pi/2,0,0),doku='kumas',renk=hx(0x3a7fd6)); L.append(tek(g))
g=Ag('at_bacak'); g.silindir((0,.06,0),(0,-.24,0),.078,.055,n=8,doku='tuy',renk=k); g.silindir((0,-.22,0),(0,-.42,0),.052,.058,n=8,doku='tuy',renk=BEYAZ); g.silindir((0,-.41,.01),(0,-.50,.02),.062,.072,n=8,doku='duz',renk=hx(0x4a3428)); L.append(tek(g))
g=Ag('araba')
for i in range(4): g.kutu((-.345+i*.23,.50,0),(.22,.06,1.14),doku='tahta',renk=tj(k=.1),pah=.012)
for s in(-1,1):
    for y in(.60,.74): g.kutu((s*.46,y,0),(.05,.125,1.14),doku='tahta',renk=tj(k=.1),pah=.012)
    for z in(-.5,0,.5): g.kutu((s*.492,.66,z),(.045,.36,.07),doku='koyu',pah=.01)
    for y in(.60,.74): g.kutu((0,y,s*.56),(.90,.125,.05),doku='tahta',renk=tj(k=.1),pah=.012)
    g.silindir((s*.24,.52,.5),(s*.24,.62,1.28),.028,n=6,doku='koyu')
g.silindir((-.52,.32,0),(.52,.32,0),.035,n=6,doku='metal'); L.append(tek(g))
g=Ag('teker'); g.halka((0,0,0),.285,.036,18,5,rot_=(0,0,pi/2),doku='koyu'); g.halka((0,0,0),.315,.014,18,4,rot_=(0,0,pi/2),doku='metal'); g.silindir((-.07,0,0),(.07,0,0),.07,n=8,doku='koyu'); [g.silindir((0,-math.sin(a)*.27,-math.cos(a)*.27),(0,math.sin(a)*.27,math.cos(a)*.27),.020,n=4,doku='tahta') for a in(0,pi/4,pi/2,3*pi/4)]; L.append(tek(g))
g=Ag('yuk'); cuvalD(g,-.22,-.24,.95,.52); cuvalD(g,.05,-.38,.8,.52,1); g.torna((.24,.53,.22),[(.17,0),(.21,.22),(.18,.22)],10,doku='orgu'); [top(g,(.24+math.cos(a)*.10,.78,.22+math.sin(a)*.10),.075,renk=hx(0xf08a2c),n=7,m=5) for a in(0,1.6,3.1,4.7)]; sandikci(g,.24,-.18,.34,.53,.1); g.torna((-.20,.53,.24),[(.17,0),(.21,.20),(.18,.20)],10,doku='orgu'); [top(g,(-.20+math.cos(a)*.09,.76,.24+math.sin(a)*.09),.095,'yaprak',hx(0xa8e05a),8,6) for a in(0,2.1,4.2)]; L.append(tek(g))
# traktör (önü +z)
g=Ag('traktor'); K=hx(0xf0403a); g.kutu((0,.50,.30),(.42,.34,.78),doku='boyali',renk=K,pah=.07); g.kutu((0,.70,.30),(.36,.09,.72),doku='boyali',renk=K*1.05,pah=.04); g.kutu((0,.46,.70),(.34,.30,.04),doku='metal',pah=.01); [g.kutu((0,.38+i*.07,.725),(.28,.025,.02),doku='altin',pah=0) for i in range(3)]; [top(g,(s*.14,.62,.70),.055,renk=hx(0xfff0b0),n=8,m=5,s=(1,1,.6)) for s in(-1,1)]
g.kutu((0,.36,-.05),(.36,.16,1.0),doku='metal',pah=.02); g.kutu((0,.44,-.30),(.62,.10,.50),doku='boyali',renk=K,pah=.03); g.kutu((0,.56,-.42),(.36,.10,.30),doku='koyu',pah=.04); g.kutu((0,.74,-.57),(.36,.30,.08),r=(-.15,0,0),doku='koyu',pah=.03); g.silindir((0,.62,.0),(0,.80,-.16),.02,n=5,doku='metal'); g.halka((0,.81,-.17),.11,.018,12,4,rot_=(-.75,0,0),doku='koyu')
g.silindir((.15,.72,.42),(.15,1.08,.42),.03,n=6,doku='metal'); g.silindir((.15,1.08,.42),(.15,1.13,.39),.032,.036,n=6,doku='metal')
def tekerT(p,R,w):
    g.torna((p[0]-w/2,p[1],p[2]),[(R*.62,0),(R*.95,0),(R,w*.25),(R,w*.75),(R*.95,w),(R*.62,w)],16,r=(0,0,-pi/2),doku='duz',renk=hx(0x3a3634)); [g.torna((p[0]+s*w*.42,p[1],p[2]),[(R*.64,0),(R*.30,.02),(.001,.05)],12,r=(0,0,-s*pi/2),doku='boyali',renk=SARI) for s in(-1,1)]; [g.kutu((p[0],p[1]+math.sin(a)*R,p[2]+math.cos(a)*R),(w*.95,R*.12,R*.14),r=(-a,0,0),doku='duz',renk=hx(0x3a3634),pah=.01) for a in np.arange(12)*pi/6]
for s in(-1,1): tekerT((s*.36,.36,-.34),.34,.18); tekerT((s*.27,.21,.50),.20,.12); g.yuzey(lambda u,v,s=s:(s*(.27+.20*v),.36+.40*math.sin(.5+2.3*u),-.34+.40*math.cos(.5+2.3*u)),6,1,'boyali',K)
kedicik(g,(0,.60,-.38),0,hx(0xf5a550),hx(0x3f8a4e),1.05); g.yer((0,0,-1.02)); [g.kutu((-.24+i*.16,.38,0),(.15,.05,.86),doku='tahta',renk=tj(k=.1),pah=.01) for i in range(4)]; [g.kutu((s*.33,.50,0),(.04,.20,.86),doku='tahta',renk=tj(k=.1),pah=.01) for s in(-1,1)]; [g.kutu((0,.50,s*.42),(.66,.20,.04),doku='tahta',renk=tj(k=.1),pah=.01) for s in(-1,1)]; [tekerT((s*.38,.19,-.05),.19,.10) for s in(-1,1)]; g.silindir((0,.34,.42),(0,.36,.74),.025,n=5,doku='metal'); g.yer(); L.append(tek(g))
g=Ag('yuk_sut'); [gugum(g,x,z,.85,.41) for x,z in((-.16,-.86),(.16,-.86),(0,-1.16))]; L.append(tek(g))
g=Ag('yuk_uzum')
for x,z in((-.15,-.84),(.15,-.90),(0,-1.18)): g.torna((x,.41,z),[(.13,0),(.17,.20),(.15,.20)],9,doku='orgu'); [top(g,(x+math.cos(a)*.08,.63+.03*(i%2),z+math.sin(a)*.08),.055,renk=hx(0x8a4ac0),n=6,m=4) for i,a in enumerate(np.arange(6)*1.05)]
L.append(tek(g))
# ================= KÜMES =================
KUC[0]=.75
def tavukK(g,p,a,k,o=1,yat=False): T0=g.T; M=rot(0,a,0); g.T=(T0[0]@M*o,T0[0]@A(*p)+T0[1]); y=-.10 if yat else 0; top(g,(0,.23+y,-.01),.16,'tuy',k,9,6,s=(.95,.95,1.2)); top(g,(0,.42+y,.12),.10,'tuy',k,9,6,s=(.9,1.1,.95)); g.silindir((0,.30+y,-.14),(0,.50+y,-.28),.09,.03,n=6,doku='tuy',renk=k*.92); g.silindir((0,.43+y,.20),(0,.42+y,.285),.034,.004,n=5,doku='duz',renk=hx(0xf5a020)); [top(g,(0,.53+y-abs(z-.13)*.35,z),.032,renk=hx(0xe8323a),n=6,m=4,s=(.55,1.15,.9)) for z in(.08,.12,.16)]; [top(g,(s*.07,.46+y,.18),.014,renk=hx(0x201814),n=5,m=3) for s in(-1,1)]; [top(g,(s*.135,.24+y,-.02),.09,'tuy',k*.93,7,5,s=(.42,.8,1.3)) for s in(-1,1)]; g.T=T0
g=Ag('kumes'); w,d_=1.3,1.0
for x in(-.56,.56):
    for z in(-.40,.40): g.silindir((x,0,z),(x,.42,z),.06,n=6,doku='koyu')
g.kutu((0,.40,0),(1.46,.09,1.16),doku='koyu',pah=.02); g.kutu((0,.80,0),(w,.74,d_),doku='boyali',renk=hx(0xffd98a),pah=.02,olcek=.9)
for x in(-w/2,w/2):
    for z in(-d_/2,d_/2): g.kutu((x,.80,z),(.10,.76,.10),doku='boyali',renk=BEYAZ,pah=.015)
for s in(-1,1):
    for k in range(4): ww=d_*(1-k/4); g.kutu((s*.625,1.21+k*.125,0),(.07,.13,max(ww,.12)),doku='boyali',renk=hx(0xffd98a),pah=.008)
    E=.78; Lc=.92
    for k in range(4):
        d=.03+k*Lc/4
        for h in range(3): g.kutu((-.84+(h+.5)*1.68/3,1.82-math.sin(E)*(d+Lc/8)+.014*(3-k),s*math.cos(E)*(d+Lc/8)),(1.68/3+.01,.055,Lc/4+.05),r=(s*(E+.05),0,0),doku='kiremit',renk=tj(hx(0xf0565a),.06),pah=.014,olcek=.6)
    g.kutu((s*.84,1.48,.33),(.06,.11,.98),r=(E,0,0),doku='boyali',renk=BEYAZ,pah=.012); g.kutu((s*.84,1.48,-.33),(.06,.11,.98),r=(-E,0,0),doku='boyali',renk=BEYAZ,pah=.012)
    g.silindir((s*.42,1.76,0),(s*.50,2.14,0),.16,.012,n=4,doku='kiremit',renk=hx(0xf0565a)); g.silindir((s*.42,1.78,.07),(s*.49,2.06,.05),.09,.01,n=4,doku='duz',renk=hx(0xffc0bc))
g.silindir((-.90,1.83,0),(.90,1.83,0),.065,n=8,doku='boyali',renk=BEYAZ)
g.kutu((.18,.74,d_/2+.01),(.40,.56,.05),doku='koyu',renk=BEYAZ*.5,pah=.005); g.halka((.18,1.0,d_/2+.03),.205,.035,10,5,rot_=(-pi/2,0,0),doku='boyali',ay=.5); [g.kutu((.18+s*.205,.74,d_/2+.03),(.06,.54,.05),doku='boyali',pah=.01) for s in(-1,1)]
for i in range(7): t=i/6; g.kutu((.18,.44-.42*t,d_/2+.14+.52*t),(.40,.03,.10),r=(.68,0,0),doku='tahta',renk=tj(k=.1),pah=.008); 
[g.kutu((.18+s*.20,.23,d_/2+.40),(.035,.05,.82),r=(.68,0,0),doku='koyu',pah=.008) for s in(-1,1)]
pencere(g,(-.34,.86,d_/2+.01),0,.30,.30,cicekli=True); tavukK(g,(.18,.46,.36),0,BEYAZ,.95)
# folluk ve yumurtalar
g.kutu((-.80,.66,0),(.34,.36,.92),doku='tahta',pah=.02); g.kutu((-.84,.88,0),(.44,.05,1.0),r=(0,0,.30),doku='kiremit',renk=hx(0xf0565a),pah=.012); [top(g,(-.93,.60+.0,z),.075,'saman',n=7,m=5,s=(.8,.6,1)) for z in(-.28,0,.28)]; [top(g,(-.96,.66,z),.045,renk=KRM,n=7,m=5,s=(.8,1.1,.8)) for z in(-.28,.0,.05,.28)]
# bahçe: çit, yem kabı, yumurta sepeti, tavuklar
citP(g,[(-1.42,0,.55),(-1.42,0,1.18),(-.85,0,1.50),(-.25,0,1.52)],.48); citP(g,[(.72,0,1.50),(1.22,0,1.36),(1.52,0,.90),(1.55,0,.35)],.48)
g.torna((-.80,0,.92),[(.001,0),(.17,0),(.24,.10),(.22,.10),(.16,.05),(.001,.05)],12,doku='metal'); g.torna((-.80,.05,.92),[(.18,0),(.001,.04)],10,doku='kum',renk=SARI); g.torna((.98,0,.62),[(.15,0),(.20,.18),(.17,.18)],10,doku='orgu'); [top(g,(.98+math.cos(a)*.08,.20,.62+math.sin(a)*.08),.062,renk=[KRM,hx(0xf0c8a0),BEYAZ][i%3],n=7,m=5,s=(.85,1.1,.85)) for i,a in enumerate((0,1.3,2.5,3.8,5))]; g.halka((.98,.18,.62),.17,.015,10,4,rot_=(pi/2,0,0),doku='orgu',ay=-.5)
tavukK(g,(-.55,0,1.12),-1.0,hx(0xc87840)); tavukK(g,(1.12,0,1.02),2.4,hx(0xf8cc66),.95); [tavukK(g,(x,0,z),a,hx(0xffe070),.42) for x,z,a in((.62,1.08,.5),(.78,1.22,-.8),(.55,1.28,2))]
balyaK(g,1.05,-.30,0,1.4,(.7,.32,.40)); ot(g,-1.2,-.5); ot(g,1.3,-.7); cicek(g,-1.62,.9,k=hx(0xff8fb0)); L.append(g)
KUC[0]=1.
# ================= TARLA =================
def korkuluk(g,x,z):
    g.silindir((x,0,z),(x,1.12,z),.042,n=6,doku='kabuk'); g.silindir((x-.46,.86,z),(x+.46,.88,z),.032,n=6,doku='kabuk'); g.torna((x,.42,z),[(.24,0),(.20,.14),(.17,.40),(.15,.50),(.05,.54)],10,doku='kumas',renk=hx(0x4a8fe0),keskin=False); g.kutu((x,.72,z+.165),(.14,.14,.02),doku='kumas',renk=SARI,pah=0)
    for s in(-1,1): g.silindir((x+s*.12,.86,z),(x+s*.40,.87,z),.085,.095,n=7,doku='kumas',renk=hx(0x4a8fe0)); [g.ip((x+s*.40,.87,z),(x+s*(.52+.02*j),.80+.05*j,z+(j-1)*.05),r=.012,doku='saman') for j in range(3)]
    top(g,(x,1.22,z),.20,'cuval',hx(0xffe8c0),12,8,s=(1.05,.95,1)); [g.silindir((x+s*.12,1.34,z),(x+s*.185,1.54,z),.065,.008,n=5,doku='cuval',renk=hx(0xffe8c0)) for s in(-1,1)]; [top(g,(x+s*.075,1.25,z+.175),.028,renk=hx(0x2a2018),n=6,m=4) for s in(-1,1)]; top(g,(x,1.19,z+.20),.024,renk=hx(0xff8fa0),n=5,m=4); [g.ip((x+s*.06,1.18,z+.19),(x+s*.24,1.17+dy,z+.17),r=.005,doku='koyu') for s in(-1,1) for dy in(-.02,.04)]
    g.torna((x,1.33,z),[(.32,-.02),(.34,0),(.19,.03),(.165,.14),(.10,.19),(.001,.20)],14,doku='saman',ux=2,keskin=False); g.halka((x,1.365,z),.185,.022,14,4,doku='duz',renk=KIR)
for lv in(1,2,3):
    g=Ag('tarla%d'%lv); w=3+lv*.3; d_=2.6; nx,nz=14,41; rng=np.random.default_rng(lv); sira=[-d_/2+.35+i*(d_-.7)/4 for i in range(5)]
    f=rng.random(4)*6
    yk=lambda x,z:.055+.105*max(math.exp(-((z-s)/.135)**2) for s in sira)*(1 if abs(x)<w/2-.18 else max(0,(w/2-abs(x))/.18))+.012*math.sin(x*9+z*13+f[0])
    V=[];C=[];U=[]
    for i in range(nx+1):
        for j in range(nz): x=-w/2+i*w/nx; z=-d_/2+j*d_/(nz-1); y=yk(x,z); V.append((x,y,z)); t=min(1,(y-.05)/.11); C.append(hx(0x8a5a40)*(1-t)+BEYAZ*1.0*t); U.append((abs((x/1.5)%2-1),abs((z/1.5)%2-1)))
    V=np.array(V); M3=V.reshape(nx+1,nz,3); nn=np.cross(np.gradient(M3,axis=1),np.gradient(M3,axis=0)); o=len(g.V); F=[t for i in range(nx) for j in range(nz-1) for a in[i*nz+j] for t in((a,a+1,a+nz+1),(a,a+nz+1,a+nz))]; g.ek(V,nn.reshape(-1,3),U,F,'toprak',BEYAZ,2); g.C[o]=np.array(C)
    for s in(-1,1): g.silindir((-w/2-.04,.05,s*(d_/2+.02)),(w/2+.04,.05,s*(d_/2+.02)),.075,n=6,doku='kabuk'); g.silindir((s*(w/2+.02),.05,-d_/2),(s*(w/2+.02),.05,d_/2),.075,n=6,doku='kabuk')
    n=5
    for s in(-1,1):
        for i in range(n+1): x=-w/2+i*w/n; h=.40+rng.uniform(-.02,.02); g.silindir((x,0,s*(d_/2+.10)),(x+rng.uniform(-.02,.02),h,s*(d_/2+.10)),.045,.035,n=5,doku='kabuk',renk=hx(0xf0c8a0)*1.15)
        for i in range(n): x0,x1=-w/2+i*w/n,-w/2+(i+1)*w/n; g.silindir((x0,.29+rng.uniform(-.02,.02),s*(d_/2+.10)),(x1,.29+rng.uniform(-.02,.02),s*(d_/2+.10)),.024,n=4,doku='tahta')
    korkuluk(g,w/2+.35,-.9); 
    g.torna((-w/2-.28,0,.95),[(.13,0),(.17,.17),(.145,.17)],10,doku='orgu'); [top(g,(-w/2-.28+math.cos(a)*.06,.19,.95+math.sin(a)*.06),.05,renk=hx(0xf08a2c) if lv<3 else KIR,n=6,m=4) for a in(0,2,4)]
    g.torna((-w/2-.30,0,-.85),[(.001,0),(.11,0),(.12,.22),(.10,.22),(.09,.18),(.001,.18)],10,doku='metal',renk=hx(0x9fd0f0)*1.3); g.silindir((-w/2-.20,.10,-.85),(-w/2-.02,.24,-.85),.022,.03,n=5,doku='metal',renk=hx(0x9fd0f0)*1.3); ot(g,w/2+.3,.6,6,.28); cicek(g,-w/2-.25,.25,k=[SARI,hx(0xff8fb0),BEYAZ][lv-1],b=.24); L.append(tek(g))
rng=np.random.default_rng(1)
# ================= EKİNLER (dip 0) =================
def yp(g,x,z,a,L_,w,h,k,q_=0,y=0): # kavisli yaprak
    d=A(math.cos(a),0,math.sin(a)); s=A(-d[2],0,d[0]); P=[(0,.35,0),(.35,1,.62),(.72,.8,1.0),(1,.0,.92)]; V=[];
    for t,ww,hh in P: c=A(x,y,z)+d*L_*t+A(0,h*hh,0); V+=[c-s*w*ww,c+s*w*ww]
    o=len(g.V); g.ek(V,[A(0,1,0)-d*.25]*8,[(t,.5+.42*(1 if j else -1)*ww) for t,ww,hh in P for j in(0,1)],[(0,1,3),(0,3,2),(2,3,5),(2,5,4),(4,5,7)],'palm',k,2); g.C[o]=k*np.repeat([.6,.85,1.05,1.2],2)[:,None]
g=Ag('havuc'); g.torna((0,0,0),[(.045,-.02),(.075,.045),(.05,.085),(.001,.09)],8,doku='duz',renk=hx(0xff8a28),keskin=False); q=np.random.default_rng(1); [yp(g,0,0,i*.9+q.random()*.3,.15+.03*(i%3),.032,.30-.03*(i%3),hx(0x6fc23a),y=.07) for i in range(8)]; L.append(tek(g))
g=Ag('marul')
for kat,(n,L_,w_,h,k,y) in enumerate(((7,.19,.085,.10,hx(0x5fb83a),.01),(6,.14,.075,.17,hx(0x86d44a),.02),(4,.09,.06,.21,hx(0xc0f07a),.03))): [yp(g,0,0,i/n*2*pi+kat*.5,L_,w_,h,k,y=y) for i in range(n)]
top(g,(0,.13,0),.07,'yaprak',hx(0xd0f890),7,5); L.append(tek(g))
g=Ag('bugday'); q=np.random.default_rng(4); basaklar(g,0,0,0,7,.44,q,hx(0xf2c84e)); L.append(tek(g))
g=Ag('misir'); g.silindir((0,0,0),(.01,.66,0),.028,.014,n=6,doku='yosun',renk=hx(0x78b83e)); [yp(g,0,0,i*2.4,.24,.036,.16,hx(0x6cbc3c),y=.08+i*.085) for i in range(6)]
for a,y in((.4,.30),(3.4,.40)): d=A(math.cos(a),0,math.sin(a)); p=A(0,y,0)+d*.05; g.silindir(p,p+d*.05+A(0,.20,0),.045,.022,n=7,doku='cini',renk=hx(0xffd23a)); yp(g,*(p-A(0,0,0))[[0,2]],a,.10,.045,.14,hx(0x8fd04a),y=y-.03)
[g.ip((.01,.66,0),(.01+math.cos(a)*.07,.78,math.sin(a)*.07),r=.008,doku='saman') for a in range(5)]; L.append(tek(g))
g=Ag('cilek'); [yp(g,0,0,i/8*2*pi,.17,.062,.10+.05*(i%2),hx(0x4fa838) if i%2 else hx(0x6fc048),y=.01) for i in range(8)]; [(g.silindir((math.cos(a)*r,.10,math.sin(a)*r),(math.cos(a)*r*1.15,.02,math.sin(a)*r*1.15),.048,.008,n=7,doku='duz',renk=hx(0xf0303c)),g.torna((math.cos(a)*r,.10,math.sin(a)*r),[(.05,0),(.001,.02)],5,doku='yosun',renk=hx(0x6fc048))) for a,r in((.4,.14),(1.9,.16),(3.3,.13),(4.8,.16))]; [top(g,(math.cos(a)*.08,.17,math.sin(a)*.08),.03,renk=BEYAZ,n=6,m=3,s=(1,.5,1)) for a in(1.1,4.0)]; L.append(tek(g))
# ================= OTLAK (dünya koordinatı) =================
g=Ag('mera'); MX,MZ,RX,RZ=-31.6,46.2,5.6,4.1; q=np.random.default_rng(9); g0=math.atan2((43.9-MZ)/RZ,(-26.7-MX)/RX); n=30
P=[(MX+math.cos(a)*(RX+.35),0,MZ+math.sin(a)*(RZ+.35)) for a in[g0+.24+i/n*(2*pi-.48) for i in range(n+1)]]; citP(g,P,.80)
for p in(P[0],P[-1]): g.silindir(p,(p[0],1.35,p[2]),.10,.085,n=8,doku='kabuk',renk=hx(0xf0c8a0)*1.1); top(g,(p[0],1.40,p[2]),.12,'altin',n=8,m=6)
for i in range(150): a=q.random()*6.283; e=math.sqrt(q.random())*.97; x,z=MX+math.cos(a)*e*RX,MZ+math.sin(a)*e*RZ; ot(g,x,z,4,.27,[hx(0x8fd43e),hx(0xa6e24a),hx(0x6fbe34)][i%3],q); i%6==0 and cicek(g,x+.12,z,b=.22,k=[BEYAZ,SARI,hx(0xff9ec4)][i//6%3])
x,z=MX-1.2,MZ-2.4 # yalak ve tulumba
g.kutu((x,.10,z),(1.75,.12,.62),doku='tas',pah=.03); [g.kutu((x,.30,z+s*.29),(1.75,.34,.09),doku='tahta',pah=.02) for s in(-1,1)]; [g.kutu((x+s*.84,.30,z),(.09,.34,.62),doku='tahta',pah=.02) for s in(-1,1)]; [g.kutu((x+d,.30,z),(.06,.37,.68),doku='metal',pah=.01) for d in(-.55,.55)]; g.kutu((x,.39,z),(1.62,.02,.50),doku='duz',renk=hx(0x5cc8f4),pah=0)
g.silindir((x-1.05,0,z),(x-1.05,.85,z),.07,n=8,doku='metal',renk=hx(0x6fa8d8)*1.6); g.silindir((x-1.05,.68,z),(x-.78,.62,z),.035,n=6,doku='metal',renk=hx(0x6fa8d8)*1.6); g.silindir((x-1.08,.88,z),(x-1.42,.66,z),.022,n=5,doku='metal'); top(g,(x-1.05,.90,z),.08,'metal',hx(0x6fa8d8)*1.6,8,6)
balyaY(g,MX+2.5,MZ-2.3,.42,.62,0,.3); balyaY(g,MX+3.35,MZ-1.75,.42,.62,0,1.2); balyaY(g,MX+2.75,MZ-1.55,.40,.60,0,.7)
g.torna((MX-3.6,0,MZ+.9),[(.52,0),(.50,.10),(.34,.34),(.10,.52),(.001,.55)],14,doku='saman',ux=3,keskin=False); g.silindir((MX-3.6,.3,MZ+.9),(MX-3.4,1.05,MZ+1.1),.02,n=5,doku='tahta'); g.kutu((MX+.6,.16,MZ+2.4),(.26,.26,.26),doku='kaya',renk=hx(0xfff0f0),pah=.05) # yalama taşı
for a,r in((2.2,.30),(4.1,.24)): kaya(g,(MX+math.cos(a)*RX*.75,.05,MZ+math.sin(a)*RZ*.75),r,(1.2,.8,1),hx(0xe0d8c8),.6,9,5,q)
L.append(tek(g))
# ================= RÜTBE SÜSLERİ =================
for i,k in((1,hx(0x3a8cf0)),(2,hx(0xa050e0)),(3,hx(0xffc02e))):
    g=Ag('sancak%d'%i); g.torna((0,0,0),[(.13,0),(.13,.06),(.07,.10)],8,doku='tas'); g.silindir((0,.05,0),(0,1.58,0),.034,.026,n=7,doku='altin' if i==3 else 'boyali',renk=BEYAZ if i==3 else KRM); top(g,(0,1.63,0),.065,'altin',n=8,m=6); g.silindir((0,1.50,0),(.42,1.50,0),.018,n=5,doku='altin')
    g.yuzey(lambda u,v:(.04+.36*u,1.49-(.62+.0*u)*v-(.14*(1-abs(u*2-1))*v),.02+.05*math.sin(v*4+u*2)*v),6,6,'kumas',k); g.yuzey(lambda u,v:(.04+.36*u,1.47-.05*v,.03),1,1,'kumas',KRM); top(g,(.22,1.14,.075),.062,renk=KRM if i<3 else KIR,n=8,m=5,s=(1.1,.9,.3)); [top(g,(.22+dx,1.225+dy,.08),.024,renk=KRM if i<3 else KIR,n=6,m=4,s=(1,1.2,.4)) for dx,dy in((-.055,0),(0,.022),(.055,0))]
    if i>1: g.torna((0,.50,.13),[(.06,0),(.09,.16),(.08,.18)],6,doku='duz',renk=hx(0xffe29a)); g.torna((0,.67,.13),[(.12,0),(.05,.08),(.001,.11)],6,doku='metal'); g.silindir((0,.72,0),(0,.74,.13),.014,n=4,doku='metal')
    L.append(tek(g))
g=Ag('saksi'); g.kutu((0,.10,0),(.54,.18,.24),doku='koyu',renk=hx(0xf0b080)*1.2,pah=.02); g.kutu((0,.195,0),(.48,.03,.18),doku='toprak',pah=0); q=np.random.default_rng(6)
for i in range(3): yaprakTopu(g,(-.16+i*.16,.24,0),.10,hx(0x3f8a2e),hx(0x9ad452),q,6,n=6,m=4,L=.10)
for i in range(6): k=[hx(0xff6f9f),SARI,BEYAZ,hx(0xb58cff)][i%4]; x,z=-.20+i*.08,.05*(1 if i%2 else -1); [top(g,(x+math.cos(t)*.034,.34,z+math.sin(t)*.034),.032,renk=k,n=5,m=3) for t in(0,1.57,3.14,4.71)]; top(g,(x,.36,z),.022,renk=hx(0xffb020),n=5,m=3)
L.append(tek(g))
cikis(L,'/home/claude/work/liman3d/basak')
