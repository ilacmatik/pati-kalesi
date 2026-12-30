# v184: kostüm podyumu: tiyatro salonu, perde, seyirci kediler, altı tema dekoru, elde taşınan 15 eşya
from canli import *
q=np.random.default_rng(52); L=[]
def yeni(ad): g=Ag(ad); L.append(g); return g
MOR=hx(0x6a3a9a); KMR=hx(0xc8203a); GUL=hx(0xffb8c8); KRE=hx(0xfff0d8); CEV=hx(0x9a5a30); KOYU=hx(0x2a1a2a); BZ=hx(0xbfe6ff); GMS=hx(0xe8ecf4); YK=.62 # podyum yüksekliği
def pati(g,x,y,z,o,k,doku='duz',dz=.02):
    for dx,dy,rx,ry in((0,-.10,.20,.16),(-.22,.10,.07,.09),(-.08,.21,.07,.10),(.08,.21,.07,.10),(.22,.10,.07,.09)): top(g,(x+dx*o,y+dy*o,z),1,doku,k,9,6,s=(rx*o,ry*o,dz))
def ampul(g,P,r=.055,k=hx(0xffe9a8)): [top(g,p,r,renk=k,n=7,m=5,mat=1) for p in P]
# ---- salon: sahne z -4.6..-.6, yürüme yolu z -.6..5.6, ucu yuvarlak
g=yeni('pd_salon')
g.yuzey(lambda u,v:((u-.5)*20,0,-6+v*24),10,12,'halat',hx(0x7a2a4a)*.75,0,uv=lambda a,b:(a*9,b*11)) # koltuk arası halı
def govde(x0,x1,z0,z1): # parlak ahşap üst, mor etek, altın çıta
    n=max(2,int((x1-x0)/.42)); w=(x1-x0)/n
    for i in range(n): g.kutu((x0+(i+.5)*w,YK-.04,(z0+z1)/2),(w-.012,.08,z1-z0),doku='tahta',renk=hx(0xffdcae)*(1.0 if i%2 else 1.16),pah=.008,olcek=1.0)
govde(-4.6,4.6,-4.7,-.6); govde(-1.15,1.15,-.6,5.0)
g.torna((0,YK-.08,5.0),[(1.75,0),(1.75,.082),(.001,.084)],34,doku='tahta',renk=hx(0xffe0b4),ux=6); g.torna((0,YK+.004,5.0),[(1.52,0),(1.52,.006),(1.40,.006),(1.40,0)],34,doku='altin'); g.torna((0,YK+.004,5.0),[(1.40,.003),(.001,.004)],34,doku='boyali',renk=KMR*.9)
with yerde(g,(0,YK+.012,5.0),0,1,-pi/2,0): pati(g,0,-.05,0,2.6,hx(0xffd070),'altin',.006)
for s in(-1,1): g.kutu((s*2.87,YK/2-.04,-.58),(3.46,YK-.08,.06),doku='boyali',renk=MOR,pah=.01); g.kutu((s*1.13,YK/2-.04,2.0),(.06,YK-.08,5.2),doku='boyali',renk=MOR,pah=.01); g.kutu((s*2.87,YK-.03,-.55),(3.5,.10,.09),doku='altin',pah=.02); g.kutu((s*1.16,YK-.03,1.55),(.09,.10,4.3),doku='altin',pah=.02)
g.torna((0,0,5.0),[(1.70,0),(1.70,YK-.08)],34,doku='boyali',renk=MOR); g.halka((0,YK-.03,5.0),1.76,.05,40,6,doku='altin')
ampul(g,[(s*1.21,YK-.03,z) for s in(-1,1) for z in np.arange(-.2,3.5,.46)]+[(math.sin(a)*1.83,YK-.03,5+math.cos(a)*1.83) for a in np.linspace(-2.2,2.2,17)]+[(s*x,YK-.03,-.49) for s in(-1,1) for x in np.arange(1.6,4.6,.5)])
g.yuzey(lambda u,v:((u-.5)*15,-.1+7.4*v,-4.75),10,6,'siva',hx(0x8a5ab8)*.7,0) # arka duvar
for s in(-1,1): # sahne ağzı sütunları
    g.torna((s*3.75,0,-.75),[(.44,0),(.46,.14),(.36,.22),(.36,.55),(.42,.62),(.42,.74),(.29,.84),(.26,2.6),(.24,4.5),(.36,4.66),(.36,4.8)],20,doku='siva',renk=KRE,ux=3); [g.halka((s*3.75,y,-.75),r,.035,20,5,doku='altin') for y,r in((.84,.29),(4.46,.26),(2.6,.262))]
    [g.silindir((s*3.75+math.sin(a)*.27,.95,-.75+math.cos(a)*.27),(s*3.75+math.sin(a)*.245,4.4,-.75+math.cos(a)*.245),.022,n=4,doku='altin',kapak=False) for a in np.arange(0,2*pi,pi/4)]; pati(g,s*3.75,3.3,-.46,.62,hx(0xffd070),'altin',.03)
    g.yuzey(lambda u,v:(s*(4.0+u*5),7.3*v,-.8),4,5,'siva',hx(0xb06a9a)*.85,2)
g.yuzey(lambda u,v:((u-.5)*8.0,4.72+.95*v+.42*math.sin(u*pi),-.75),14,2,'siva',KRE,2); P=[((u-.5)*7.9,4.76+.40*math.sin(u*pi),-.68) for u in np.linspace(0,1,19)]; [g.silindir(a,b,.06,n=6,doku='altin',kapak=False) for a,b in zip(P[:-1],P[1:])]; ampul(g,[(a[0],a[1]-.02,a[2]+.09) for a in P[1:-1]],.07); g.torna((0,5.42,-.72),[(.001,0),(.58,0),(.62,.05),(.56,.12),(.001,.14)],28,r=(pi/2,0,0),doku='altin'); pati(g,0,5.38,-.56,1.35,KMR,'boyali',.03)
for i in range(9): # üst saçak: kadife kıvrımlar
    x0=-3.5+i*7/9; w=7/9; g.yuzey(lambda u,v,x0=x0,w=w:(x0+u*w,4.98-v*(.35+.42*math.sin(u*pi)),-.95+.07*math.sin(u*pi*4)),8,3,'kumas',KMR*1.15,2); Q=[(x0+u*w,4.63-.42*math.sin(u*pi),-.93) for u in np.linspace(0,1,6)]; [g.silindir(a,b,.028,n=5,doku='altin',kapak=False) for a,b in zip(Q[:-1],Q[1:])]
g.silindir((-3.6,4.55,-1.1),(3.6,4.55,-1.1),.04,n=7,doku='altin')
# ---- perdenin yarısı: x 0..3.6, y 0..3.95, kapanınca ortada birleşir
g=yeni('pd_perde'); g.yuzey(lambda u,v:(u*3.6,3.95*(1-v)+.02,.13*math.sin(u*2*pi*8)*(.6+.4*v)),64,5,'kumas',KMR*1.2,2,uv=lambda a,b:(a*5,b*4)); g.yuzey(lambda u,v:(u*3.6,.22-.17*v,.135*math.sin(u*2*pi*8)+.012),64,1,'altin',BEYAZ,2)
g=yeni('pd_lamba'); g.silindir((0,0,0),(0,-.24,0),.03,n=6,doku='metal'); g.halka((0,-.34,0),.17,.022,16,4,rot_=(0,0,pi/2),doku='metal')
with yerde(g,(0,-.36,0),0,1,.75,0): g.torna((0,-.34,0),[(.20,0),(.21,.04),(.17,.12),(.16,.42),(.10,.52),(.001,.53)],16,doku='metal',renk=hx(0x5a5a70)); top(g,(0,-.33,0),1,renk=hx(0xfff4c8),n=14,m=6,mat=1,s=(.17,.05,.17))
g=yeni('pd_sira'); g.kutu((0,.34,0),(2.0,.12,.52),doku='kumas',renk=KMR*.9,pah=.04); g.kutu((0,.66,-.27),(2.0,.58,.10),r=(-.12,0,0),doku='kumas',renk=KMR*.9,pah=.04); [g.kutu((s*1.02,.34,-.02),(.08,.68,.56),doku='koyu',pah=.02) for s in(-1,1)]; g.kutu((0,.96,-.31),(2.08,.07,.12),doku='altin',pah=.02)
# ---- oturan seyirciler, önü +z
for i,(kr,kk,kn,gz) in enumerate(((hx(0xf0a050),hx(0xb05a20),BEYAZ,PE),(hx(0x9a9aa8),hx(0x55555f),BEYAZ,hx(0xf0c040)),(hx(0x35313c),hx(0x201c26),hx(0xf4f0ea),hx(0x8ae05a)),(hx(0xfff0d8),hx(0xe0b890),BEYAZ,hx(0x5ab0f0)),(hx(0xf6e8d4),hx(0xd8803a),BEYAZ,hx(0x5aa84a)))):
    g=yeni('pd_kedi%d'%i)
    def rb(P,N): c,ku=basRenk(P,1,kr,kn,kk); return c
    yont(g,BAS,rb,900,.06,.034); yont(g,[('e',(0,.62,.06),(.15,.14,.14)),('e',(0,.36,0),(.29,.34,.26)),('k',(.20,.50,.14),(.12,.30,.30),.085,.07),('k',(-.20,.50,.14),(-.12,.30,.30),.085,.07),('k',(.15,.12,.12),(.16,.08,.36),.11,.09),('k',(-.15,.12,.12),(-.16,.08,.36),.11,.09)],lambda P,N:govRenk(P,1,kr,kn,kk),620,.06,.036); yuz(g,gz); kulakIc(g)
    if i==0: g.torna((0,.70,.03),[(.17,0),(.21,.03),(.17,.07)],14,doku='kumas',renk=MAV)
    if i==1: [top(g,(s*.09,.70,.24),1,'kumas',KIR,8,5,s=(.09,.06,.035),R=(0,0,s*.3)) for s in(-1,1)]; top(g,(0,.70,.265),.035,renk=KIR,n=7,m=5)
    if i==3: [top(g,(.22+math.cos(a)*.055,1.27+math.sin(a)*.055,.13),.04,renk=GUL,n=7,m=5) for a in np.arange(0,6.2,1.26)]; top(g,(.22,1.27,.165),.03,renk=SARI,n=6,m=4)
    if i==4: g.torna((0,.69,.02),[(.18,0),(.20,.03),(.16,.06)],14,doku='altin')
# ================= tema dekorları (z=-3.6 arka, yanlar |x|>1.5), tabanı podyum üstü
def yildiz(g,p,r,k=SARI,mat=1,dz=.05):
    V=[(p[0]+math.sin(i*pi/5)*(r if i%2==0 else r*.45),p[1]+math.cos(i*pi/5)*(r if i%2==0 else r*.45),p[2]) for i in range(10)]; g.ek(V+[(p[0],p[1],p[2]+dz)],[(0,0,1)]*11,[(.5,.5)]*11,[(10,(i+1)%10,i) for i in range(10)],'duz',k,2 if mat!=1 else 1)
def cam(g,x,z,o):
    g.silindir((x,0,z),(x,.4*o,z),.09*o,n=7,doku='kabuk')
    for i in range(4): r=(.62-.13*i)*o; y=(.30+.42*i)*o; g.torna((x,y,z),[(.02,.06*o),(r,0),(r*.72,.20*o),(.03 if i==3 else r*.45,.62*o)],12,doku='yaprak',renk=hx(0x3f8a5a)); g.torna((x,y+.03*o,z),[(r*.96,.0),(r*.70,.23*o),(r*.42,.62*o) if i<3 else (.02,.64*o)],12,doku='duz',renk=BEYAZ*.96)
g=yeni('pd_t0') # kış
[cam(g,x,z,o) for x,z,o in((-2.75,-3.6,1.5),(2.75,-3.6,1.5),(-1.75,-4.1,1.05),(1.8,-4.1,1.1),(-3.1,-2.3,.9),(3.1,-2.3,.9))]; [top(g,(x,.0,z),1,'duz',BEYAZ*.96,12,6,s=(sx,.20,.5)) for x,z,sx in((-2.6,-3.0,1.2),(2.6,-3.0,1.2),(0,-4.4,1.6))]
for x,z,o in((-2.1,-2.6,1),(2.2,-2.7,.9),(-1.4,-3.5,.7)): [g.torna((x+math.sin(a)*.12*o,0,z+math.cos(a)*.12*o),[(.10*o,0),(.11*o,h*o),(.001,(h+.18)*o)],6,r=(math.cos(a)*.25,0,-math.sin(a)*.25),doku='kristal',renk=BZ*1.1) for a,h in((0,.7),(2,.5),(4,.42))]
for x,y,r in((0,3.0,.62),(-1.7,3.3,.36),(1.7,3.35,.36),(-2.9,3.2,.28),(2.9,3.2,.28)):
    for i in range(6): a=i*pi/3; d=A(math.sin(a),math.cos(a),0); c=A(x,y,-4.3); g.silindir(c,c+d*r,.035*r/.4,n=5,doku='duz',renk=BEYAZ,mat=1); [g.silindir(c+d*r*.58,c+d*r*.58+A(math.sin(a+s*.8),math.cos(a+s*.8),0)*r*.34,.026*r/.4,n=4,doku='duz',renk=BZ,mat=1) for s in(-1,1)]
g=yeni('pd_t1') # deniz
for j,(z,h,k) in enumerate(((-4.3,1.15,hx(0x2a6ab0)),(-3.8,.80,hx(0x3a8ad0)),(-3.3,.46,hx(0x6ab8f0)))): f=lambda x:h+.16*abs(math.sin(x*1.9+j)); g.yuzey(lambda u,v:((u-.5)*7,f((u-.5)*7)*v,z),28,1,'boyali',k,2); [g.silindir(((u-.5)*7,f((u-.5)*7),z),((u+.0357-.5)*7,f((u+.0357-.5)*7),z),.035,n=5,doku='duz',renk=BEYAZ,kapak=False) for u in np.arange(0,.99,.0357)]
yont(g,[('e',(0,.95,-4.05),(1.35,.45,.30)),('k',(.9,1.0,-4.05),(1.55,1.5,-4.05),.24,.10)],CEV,500,.1,.09,doku='tahta',S=.7); g.silindir((-.1,1.2,-4.05),(-.1,3.7,-4.05),.055,n=7,doku='koyu'); g.yuzey(lambda u,v:(-.1+(.12+u*1.25)*(1-.45*v),1.75+v*1.6,-4.0+.22*math.sin(u*pi)),6,6,'kumas',BEYAZ,2); g.yuzey(lambda u,v:(-.1-(.12+u*.95)*(1-.55*v),1.75+v*1.5,-4.0+.18*math.sin(u*pi)),6,6,'kumas',KMR*1.2,2); bayrakD(g,-.1,-4.05,3.65,.3,KIR,.42)
for s in(-1,1): g.silindir((s*2.5,.25,-2.7),(s*2.5,1.35,-2.7),.07,n=8,doku='altin'); g.halka((s*2.5,1.48,-2.7),.14,.04,14,5,rot_=(pi/2,0,0),doku='altin'); g.kutu((s*2.5,1.18,-2.7),(.62,.08,.08),doku='altin',pah=.02); P=[(s*2.5+math.sin(a)*.58,.72-math.cos(a)*.52,-2.7) for a in np.linspace(-1.35,1.35,9)]; [g.silindir(a,b,.065,n=7,doku='altin',kapak=False) for a,b in zip(P[:-1],P[1:])]; [g.silindir(P[i],A(*P[i])+A(d*.13,.16,0),.13,.005,n=6,doku='altin') for i,d in((0,-1),(8,1))]
[(g.torna((x,0,z),[(.24,0),(.30,.32),(.24,.64),(.001,.64)],14,doku='tahta',ux=3),[g.halka((x,y,z),.28,.025,16,4,doku='metal') for y in(.14,.50)]) for x,z in((-3.2,-1.9),(3.2,-1.9))]; [top(g,(x,y,-4.45),.09,renk=BEYAZ,n=6,m=4,mat=1) for x,y in((-2.6,3.2),(2.5,3.5),(1.8,2.8),(-1.7,3.6))]
g=yeni('pd_t2') # saray balosu
for x in(-2.9,-1.65,1.65,2.9): g.torna((x,0,-4.2),[(.30,0),(.30,.12),(.20,.2),(.18,2.9),(.28,3.05),(.28,3.15)],16,doku='siva',renk=KRE*1.05); g.halka((x,.24,-4.2),.20,.03,16,4,doku='altin'); g.halka((x,2.88,-4.2),.19,.03,16,4,doku='altin')
g.kutu((0,3.28,-4.2),(6.6,.24,.6),doku='siva',renk=KRE,pah=.03); g.kutu((0,3.42,-4.2),(6.7,.06,.66),doku='altin',pah=.02)
for s in(-1,1): g.yuzey(lambda u,v:(s*(2.27+(u-.5)*.85*(1-.45*math.sin(v*pi))),3.1*(1-v)+.05,-4.05+.05*math.sin(u*pi*8)),16,7,'kumas',MOR*1.6,2); g.torna((s*2.7,0,-2.5),[(.26,0),(.20,.08),(.09,.16),(.08,.62),(.24,.80),(.30,1.05),(.26,1.07)],16,doku='altin',keskin=False); yaprakTopu(g,(s*2.7,1.35,-2.5),.36,hx(0x3f8a3a),hx(0x7ac850),q,14); [top(g,(s*2.7+math.sin(a)*.32,1.38+b,-2.5+math.cos(a)*.30),.09,renk=c,n=7,m=5) for a,b,c in((0,.05,KMR*1.3),(1,.22,GUL),(-1,.18,BEYAZ),(2,.0,KMR*1.3),(-2,.05,GUL),(.4,.34,BEYAZ))]
g.silindir((0,3.9,-3.0),(0,3.35,-3.0),.025,n=5,doku='altin'); g.torna((0,2.85,-3.0),[(.001,0),(.10,.04),(.06,.2),(.13,.3),(.05,.5)],12,doku='altin'); [(g.silindir((0,3.0,-3.0),(math.sin(a)*.66,3.02,-3.0+math.cos(a)*.66),.022,n=5,doku='altin'),g.torna((math.sin(a)*.66,3.02,-3+math.cos(a)*.66),[(.02,0),(.09,.05),(.09,.07)],8,doku='altin'),g.silindir((math.sin(a)*.66,3.07,-3+math.cos(a)*.66),(math.sin(a)*.66,3.22,-3+math.cos(a)*.66),.03,n=6,doku='duz',renk=KRE),top(g,(math.sin(a)*.66,3.29,-3+math.cos(a)*.66),1,renk=hx(0xffd070),n=6,m=5,mat=1,s=(.035,.07,.035)),top(g,(math.sin(a)*.66,2.92,-3+math.cos(a)*.66),1,'kristal',BZ,5,4,s=(.03,.07,.03))) for a in np.arange(0,6.2,pi/4)]
g=yeni('pd_t3') # bahar bahçesi: çiçekli kemer
P=[(math.sin(a)*1.55,1.55+math.cos(a)*1.55 if abs(a)<=pi/2 else 0,-3.9) for a in np.linspace(-pi/2,pi/2,13)]; P=[(-1.55,0,-3.9)]+P+[(1.55,0,-3.9)]; [g.silindir(a,b,.07,n=7,doku='kabuk') for a,b in zip(P[:-1],P[1:])]
for i,a in enumerate(np.linspace(0,1,17)): j=a*(len(P)-1.001); b=int(j); c=A(*P[b])*(1-(j-b))+A(*P[b+1])*(j-b); yaprakTopu(g,c,.27,hx(0x4a9a3a),hx(0x9ad85a),q,9,n=7,m=5); [top(g,c+A(q.uniform(-.24,.24),q.uniform(-.2,.24),.24),.075,renk=[GUL,BEYAZ,SARI,hx(0xff7a9a)][(i+t)%4],n=6,m=4) for t in range(3)]
for x,z,r in((-2.7,-3.6,.62),(2.7,-3.6,.62),(-3.1,-2.5,.42),(3.1,-2.5,.42),(-2.2,-2.6,.30),(2.2,-2.6,.30)): yaprakTopu(g,(x,r*.75,z),r,hx(0x3f8a34),hx(0x8ad050),q,18); [top(g,(x+math.sin(a)*r*.7,r*.8+b*r,z+abs(math.cos(a))*r*.86),.085,renk=c,n=7,m=5) for a,b,c in((0,0,GUL),(1,.4,BEYAZ),(-1,.35,SARI),(.5,-.3,hx(0xff7a9a)),(-.6,-.2,BEYAZ),(.1,.6,hx(0xc88af0)))]
for x,y,k in((-.9,3.6,hx(0xff9ac0)),(1.1,3.7,hx(0x8ac8ff)),(2.3,2.4,SARI),(-2.4,2.3,hx(0xc88af0))): [g.ek([(x,y,-3.4),(x+s*.30,y+.22,-3.3),(x+s*.34,y-.02,-3.3),(x+s*.20,y-.22,-3.32)],[(0,0,1)]*4,[(.5,.5)]*4,[(0,2,1),(0,3,2)] if s>0 else [(0,1,2),(0,2,3)],'duz',k,2) for s in(-1,1)]; g.silindir((x,y-.14,-3.39),(x,y+.14,-3.39),.022,n=5,doku='duz',renk=KOYU)
g=yeni('pd_t4') # cesur yürek: kale duvarı, kalkanlar
g.kutu((0,1.35,-4.35),(7.0,2.7,.40),doku='tugla',renk=hx(0xd0ccd8)*1.1,pah=.02,olcek=1.0); [g.kutu((x,2.92,-4.35),(.5,.46,.44),doku='tas',pah=.03) for x in np.arange(-3.2,3.3,.8)]
for x in(-2.35,2.35): g.torna((x,0,-3.9),[(.62,0),(.55,.15),(.55,3.2),(.68,3.35),(.68,3.6),(.001,3.6)],18,doku='tugla',renk=hx(0xd8d4e0)*1.1,ux=3,uy=2); g.torna((x,3.6,-3.9),[(.74,0),(.36,.6),(.001,1.15)],16,doku='kiremit',renk=KMR*1.5,ux=3); g.yuzey(lambda u,v:(x+(u-.5)*.62,2.9-v*1.7-(.18*(1-abs(u-.5)*2) if v>.99 else 0),-3.28+.03*math.sin(v*5)),4,5,'kumas',MAV*1.2 if x<0 else KMR*1.4,2); pati(g,x,2.15,-3.24,.55,hx(0xffd070),'altin',.02)
def kalkan(g,p,r,k): g.torna(p,[(.001,.16),(r*.3,.14),(r*.86,.05),(r*.9,0)],24,r=(pi/2,0,0),doku='boyali',renk=k); g.halka(p,r*.92,r*.09,26,6,rot_=(pi/2,0,0),doku='celik'); pati(g,p[0],p[1],p[2]+.15,r*1.3,hx(0xffd070),'altin',.03)
kalkan(g,(0,1.75,-4.02),.78,KMR*1.4)
for s in(-1,1):
    with yerde(g,(0,1.75,-4.08),0,1.25,0,s*.8): g.kutu((0,.35,0),(.13,1.9,.035),doku='celik',renk=GMS,pah=.015); g.torna((0,1.30,0),[(.075,0),(.001,.2)],4,doku='celik',renk=GMS); g.kutu((0,-.62,0),(.46,.09,.09),doku='altin',pah=.02); g.silindir((0,-.64,0),(0,-.98,0),.045,n=7,doku='kabuk'); top(g,(0,-1.02,0),.075,'altin',n=8,m=5)
    g.silindir((s*3.1,0,-2.3),(s*3.1,1.25,-2.3),.05,n=7,doku='koyu'); g.torna((s*3.1,1.2,-2.3),[(.05,0),(.20,.16),(.22,.24),(.001,.2)],10,doku='metal'); [top(g,(s*3.1,1.52+b,-2.3),1,renk=c,n=9,m=7,mat=1,s=(r,r*1.7,r)) for b,r,c in((0,.17,hx(0xff7a1a)),(.03,.11,hx(0xffc040)))]
g=yeni('pd_t5') # efsaneler gecesi: ay, yıldızlar, ejder yumurtaları
g.yuzey(lambda u,v:((u-.5)*7,.0+4.2*v,-4.6),8,5,'boyali',hx(0x1c1e52),2)
for i in range(18): a=.75+i*(2*pi-1.5)/17; r=.95; a0=a; a=a+pi/3; c=A(math.sin(a)*r+.1,2.85+math.cos(a)*r,-4.2); w=.33*math.sin(i/17*pi)+.02; top(g,c,1,'duz',hx(0xffe6a0),9,7,mat=1,s=(w,w,.16))
[yildiz(g,(x,y,-4.35),r,hx(0xfff0b8)) for x,y,r in((-2.7,3.3,.26),(2.6,3.5,.22),(2.0,2.2,.18),(-2.1,2.1,.20),(-1.5,3.7,.15),(1.6,3.7,.14),(3.0,2.4,.14),(-3.0,1.6,.14),(.55,2.75,.17),(3.0,1.3,.12))]
for x,y,z,s in((-2.4,.15,-3.8,1),(2.4,.15,-3.8,1),(0,.0,-4.1,.8),(-3.2,.1,-2.7,.7),(3.2,.1,-2.7,.7)): [top(g,(x+dx*s,y+dy*s,z),r*s,'tuy',hx(0xb8a0f0)*b,11,7) for dx,dy,r,b in((0,.15,.55,1),(.55,.05,.40,.9),(-.55,.05,.42,.92),(.25,.42,.36,1.15),(-.28,.38,.34,1.1))]
def yumurta(g,c,o,k,k2):
    top(g,A(*c)+A(0,.5*o,0),1,'duz',k,16,11,s=(.36*o,.50*o,.36*o)); 
    for j in range(6):
        for i in range(9): e=-1.0+j*.42; a=(i+.5*(j%2))*2*pi/9; r=math.cos(e); top(g,A(*c)+A(math.sin(a)*r*.36*o,(.5+math.sin(e)*.5)*o,math.cos(a)*r*.36*o),1,'altin',k2,6,4,s=(.115*o*(.4+r*.7),.10*o,.05*o),R=(-e,a,0))
[yumurta(g,p,o,k*.6,k) for p,o,k in(((-2.45,.72,-3.3),1.05,hx(0x4ad08a)),((2.45,.72,-3.3),1.05,hx(0xff8a4a)))]
# ================= eldeki eşyalar: tutma yeri (0,0,0), yüzü +z
def pr(ad): return yeni('pr_'+ad)
g=pr('yb-fener'); BK=hx(0xd88a5a); [g.kutu((0,y,0),(w,.045,w),doku='metal',renk=BK*1.6,pah=.01) for y,w in((-.44,.34),(-.40,.28),(-.10,.30))]; g.torna((0,-.08,0),[(.20,0),(.07,.12),(.05,.15)],4,r=(0,pi/4,0),doku='metal',renk=BK*1.6); [g.silindir((x*.13,-.4,z*.13),(x*.13,-.1,z*.13),.016,n=4,doku='metal',renk=BK*1.6) for x in(-1,1) for z in(-1,1)]; g.silindir((0,-.38,0),(0,-.27,0),.05,n=9,doku='duz',renk=KRE); top(g,(0,-.21,0),1,renk=hx(0xffc040),n=8,m=6,mat=1,s=(.045,.08,.045)); g.halka((0,.09,0),.055,.014,12,4,rot_=(pi/2,0,0),doku='metal',renk=BK*1.6)
g=pr('yb-eldiven'); [ (yont(g,[('e',(s*.17,.18,0),(.13,.17,.075)),('k',(s*.17,.0,0),(s*.17,.12,0),.09,.11),('k',(s*.05,.06,.0),(s*.02,.18,.02),.05,.04)],KIR,240,.03,.03,doku='orgu',S=.4),g.halka((s*.17,-.05,0),.085,.055,14,7,doku='tuy',renk=BEYAZ),pati(g,s*.17,.17,.075,.28,CEV,'duz',.012)) for s in(-1,1)]
def altlik(g,y=0,r=.22,k=BK): g.torna((0,y,0),[(.001,0),(r,0),(r*1.05,.03),(r*.8,.07),(r*.72,.12),(r*.86,.15),(.001,.15)],18,doku='altin',renk=k)
g=pr('yb-kure'); altlik(g,-.02); top(g,(0,.32,0),.225,'kristal',hx(0xbfe0ff),16,11); [g.torna((x,.30,z+.16),[(.035,0),(.035,h),(.045,h),(.001,h+.08)],7,doku='siva',renk=c) for x,z,h,c in((0,.0,.14,KRE),(-.07,-.01,.08,GUL),(.07,-.01,.09,hx(0xa8c8ff)))]; top(g,(0,.24,0),1,'kum',BEYAZ,14,5,s=(.212,.06,.225))
g=pr('is-dumen'); g.halka((0,.26,0),.26,.035,24,6,rot_=(pi/2,0,0),doku='tahta',renk=CEV*2); g.halka((0,.26,0),.20,.012,24,4,rot_=(pi/2,0,0),doku='altin'); top(g,(0,.26,0),1,'altin',BEYAZ,12,6,s=(.075,.075,.05)); [(g.silindir((0,.26,0),(math.sin(a)*.36,.26+math.cos(a)*.36,0),.018,n=5,doku='tahta',renk=CEV*2),top(g,(math.sin(a)*.38,.26+math.cos(a)*.38,0),.033,'tahta',CEV*2,7,5)) for a in np.arange(0,6.2,pi/4)]
g=pr('is-inci'); IN=hx(0xf0a8a0); [g.yuzey(lambda u,v:(math.sin((u-.5)*2.5)*.34*v,yy+s*.0+(math.cos((u-.5)*2.5)*.36*v if s>0 else .03+.05*v*v+.012*math.sin(u*28)*v),(-.16+.05*math.sin(v*2.6)+.014*math.sin(u*28)*v) if s>0 else -.16+math.cos((u-.5)*2.5)*.36*v),22,5,'boyali',IN,2) for s,yy in((1,.04),(-1,-.03))]; top(g,(0,.10,.02),.085,renk=hx(0xfff8f4),n=14,m=10)
g=pr('gu-tuy')
def tuy(g,k,o=1,ky=None): P=lambda t:A(.10*math.sin(t*2.2),-.12+t*.78,0)*o; [g.silindir(P(i/8),P((i+1)/8),.013*o,n=5,doku='duz',renk=ky if ky is not None else k*.7,kapak=False) for i in range(8)]; [g.ek([P(t),P(t+.05)+A(s*w,.10,0)*o,P(t+.10)+A(s*w*.9,.13,.02)*o,P(t+.075)],[(0,.2,1)]*4,[(.5,.5)]*4,[(0,2,1),(0,3,2)] if s<0 else [(0,1,2),(0,2,3)],'duz',k*q.uniform(.86,1.14),2) for s in(-1,1) for t in np.arange(.24,.93,.055) for w in[.17*math.sin((t-.12)*3.3)+.02]]
tuy(g,hx(0xf4b030),1,hx(0xc87a18))
g=pr('ye-tuy'); g.silindir((-.03,-.30,0),(.03,.36,0),.020,.014,n=6,doku='tahta',renk=CEV*2); P=[A(.03,.36,0),A(.16,.46,.02),A(.26,.40,.03),A(.29,.26,.03)]; [g.silindir(a,b,.008,n=4,doku='halat',renk=MAV) for a,b in zip(P[:-1],P[1:])]
with yerde(g,(.29,.24,.03),0,.62,0,pi+.15): tuy(g,BEYAZ,1,MAV)
g=pr('gu-sans'); g.silindir((0,-.18,0),(.0,.16,0),.016,n=5,doku='duz',renk=hx(0x3f9a34)); [top(g,(math.sin(a+d)*.135,.18+math.cos(a+d)*.135,.0),1,'duz',hx(0x4ab83a)*(1 if d>0 else 1.2),12,6,s=(.085,.11,.022),R=(0,0,-a-d*.4)) for a in np.arange(pi/4,6.5,pi/2) for d in(-.30,.30)]
g=pr('is-nal'); P=[(math.sin(a)*.22,.26-math.cos(a)*.24,0) for a in np.linspace(-2.45,2.45,15)]; [g.silindir(a,b,.047,n=8,doku='altin',kapak=False) for a,b in zip(P[:-1],P[1:])]; [top(g,P[i],.056,'altin',n=8,m=6) for i in(0,14)]; [top(g,A(*P[i])+A(0,0,.043),.014,renk=KOYU,n=5,m=4) for i in(2,4,6,8,10,12)]
g=pr('gu-kalkan'); g.torna((0,.10,-.04),[(.001,.10),(.30,.03),(.31,0)],24,r=(pi/2,0,0),doku='tahta',renk=CEV*2); g.halka((0,.10,0),.31,.035,26,6,rot_=(pi/2,0,0),doku='celik'); top(g,(0,.10,.05),1,'celik',BEYAZ,12,6,s=(.10,.10,.06)); [g.silindir((math.sin(a)*.32,.10+math.cos(a)*.32,0),(math.sin(a)*.42,.10+math.cos(a)*.42,0),.032,.004,n=6,doku='celik') for a in np.arange(0,6.2,pi/4)]; g.halka((0,.10,.035),.17,.012,20,4,rot_=(pi/2,0,0),doku='celik')
g=pr('gu-alev'); g.silindir((0,-.16,0),(0,.05,0),.032,n=7,doku='kabuk'); g.kutu((0,.07,0),(.26,.05,.07),doku='altin',pah=.012); g.torna((0,.09,0),[(.06,0),(.07,.46),(.001,.64)],4,r=(0,pi/4,0),doku='duz',renk=hx(0xff7a20),mat=1); [top(g,(math.sin(i*2.4)*.07,.16+i*.055,math.cos(i*2.4)*.05),1,'duz',[hx(0xffb030),hx(0xff5a1a),hx(0xffe070)][i%3],7,6,mat=1,s=(.045,.10,.04),R=(0,0,-math.sin(i*2.4)*.6)) for i in range(8)]
g=pr('is-davul'); g.torna((0,-.12,0),[(.24,0),(.25,.0),(.25,.34),(.24,.34)],20,doku='tahta',renk=hx(0xd86a34)*1.3,ux=3); g.torna((0,.22,0),[(.245,0),(.001,.012)],20,doku='siva',renk=KRE); [g.halka((0,y,0),.255,.022,22,5,doku='altin') for y in(-.11,.21)]; [g.silindir((math.sin(a)*.262,-.10,math.cos(a)*.262),(math.sin(a+d)*.262,.20,math.cos(a+d)*.262),.011,n=4,doku='halat') for a in np.arange(0,6.2,pi/5) for d in(-.314,.314)]
g=pr('gu-kure'); altlik(g,-.02); top(g,(0,.33,0),.235,'kristal',hx(0xd890ff),18,12); top(g,(-.07,.42,.16),1,renk=BEYAZ,n=7,m=5,mat=1,s=(.045,.03,.02))
g=pr('gu-yumurta'); yumurta(g,(0,-.12,0),.58,hx(0x8a4a20),hx(0xe89a50)*1.3)
g=pr('is-kristal'); g.torna((0,-.16,0),[(.001,0),(.15,.18),(.15,.42),(.001,.62)],6,doku='kristal',renk=hx(0x6ab8ff)*1.2,mat=1); g.torna((0,-.16,0),[(.001,-.01),(.155,.175),(.155,.425),(.001,.63)],6,r=(0,.5,0),doku='kristal',renk=hx(0xa8dcff))
cikis(L,'/home/claude/work/liman3d/podyum')
