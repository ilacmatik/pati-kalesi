# v182: Aile tombalası: sıcak kış odası, yuvarlak masa, kadife torba, fıçı taşlar, sandalye, kart
from canli import *
q=np.random.default_rng(5); L=[]
def yeni(ad): g=Ag(ad); L.append(g); return g
SIC=hx(0xffd890); BORD=hx(0xa8283a); YESK=hx(0x2f7a5a); KH=hx(0xffb47a); KOY=hx(0xc88a5c)
g=yeni('tm_oda')
for i in range(16): g.kutu((-5.6+i*.75,-.05,-.6),(.73,.10,9.4),doku='tahta',renk=hx(0xd8945c)*q.uniform(.86,1.08),pah=.012,olcek=1.5)
g.torna((0,.0,.1),[(3.7,.0),(3.7,.035),(.001,.036)],44,doku='kumas',renk=BORD,ux=20); g.torna((0,.037,.1),[(3.35,.0),(3.0,.001)],44,doku='kumas',renk=hx(0xf0cc80),ux=20); g.torna((0,.038,.1),[(2.5,.0),(2.3,.001)],44,doku='kumas',renk=hx(0xf0cc80),ux=20)
[g.silindir((math.sin(a)*3.66,.02,.1+math.cos(a)*3.66),(math.sin(a)*3.92,.015,.1+math.cos(a)*3.92),.03,.015,n=4,doku='halat') for a in np.linspace(0,2*pi,61)[:-1]]
ZD=-5.0; DV=hx(0xf2d8a8)
g.kutu((0,2.9,ZD),(12.4,5.9,.2),doku='siva',renk=DV,pah=0,olcek=3); [g.kutu((s*6.1,2.9,-.8),(.2,5.9,8.6),doku='siva',renk=DV*.94,pah=0,olcek=3) for s in(-1,1)]
for i in range(16): x=-6+i*.8; g.kutu((x,.75,ZD+.13),(.70,1.35,.07),doku='koyu',renk=KH,pah=.025)
g.kutu((0,1.48,ZD+.16),(12.2,.12,.16),doku='koyu',renk=KH*1.05,pah=.02); g.kutu((0,.09,ZD+.16),(12.2,.18,.14),doku='koyu',renk=KH,pah=.02); g.kutu((0,5.55,ZD+.15),(12.2,.24,.22),doku='koyu',renk=KH,pah=.03)
for i in range(12):
    for j in range(5): x,y=-5.6+i*1.02+(j%2)*.5,1.95+j*.75; top(g,(x,y,ZD+.105),1,renk=DV*.86,n=6,m=4,s=(.05,.045,.012)); [top(g,(x+dx,y+dy,ZD+.105),1,renk=DV*.86,n=5,m=3,s=(.02,.026,.01)) for dx,dy in((-.05,.05),(-.017,.075),(.017,.075),(.05,.05))]
# şömine
def tasD(x0,x1,y0,y1,z,dz):
    y=y0; k=0
    while y<y1-.02:
        h=min(.30,y1-y); x=x0-(.22 if k%2 else 0)
        while x<x1-.02: w=.52*q.uniform(.85,1.1); a,b=max(x,x0),min(x+w,x1); (b-a>.06) and g.kutu(((a+b)/2,y+h/2,z),(b-a-.02,h-.02,dz*q.uniform(.94,1.06)),doku='kaya',renk=hx(0xead8bc)*q.uniform(.85,1.1),pah=.035); x+=w
        y+=h; k+=1
tasD(-1.55,-.85,.0,2.1,-4.45,.8); tasD(.85,1.55,.0,2.1,-4.45,.8); tasD(-1.55,1.55,1.45,2.1,-4.45,.8); tasD(-1.15,1.15,2.35,5.5,-4.62,.55); g.kutu((0,.75,-4.78),(1.8,1.5,.1),doku='kaya',renk=hx(0x5a4238),pah=0); g.kutu((0,.06,-4.0),(3.6,.14,1.2),doku='tas',renk=hx(0xead8bc),pah=.03)
g.kutu((0,2.22,-4.35),(3.6,.20,1.05),doku='koyu',renk=KH*1.05,pah=.04); [tomruk(g,(a,.22+h,-4.40+z),(b,.22+h,-4.40-z),.11) for a,b,h,z in((-.5,.5,0,.1),(-.45,.5,0,-.18),(-.35,.42,.2,.06))]; [top(g,(q.uniform(-.55,.55),.15,-4.3+q.uniform(-.2,.2)),.07,renk=hx(0xff7a2a),n=6,m=4,mat=1) for _ in range(12)]
for x,k,h in((-1.4,KIR,.34),(1.35,hx(0x3a7ad0),.30)): g.torna((x,2.32,-4.35),[(.10,0),(.16,.12),(.10,.26),(.12,.32)],12,doku='boyali',renk=k,keskin=False); [cicek(g,x+dx,-4.35+dz,2.6,.26,c) for dx,dz,c in((-.06,0,SARI),(.06,.03,hx(0xff8ab0)),(0,-.05,BEYAZ))]
g.kutu((0,2.62,-4.40),(.62,.56,.16),doku='koyu',renk=KOY,pah=.05); g.torna((0,2.64,-4.31),[(.20,0),(.001,.01)],18,r=(pi/2,0,0),doku='duz',renk=BEYAZ); g.halka((0,2.64,-4.30),.20,.022,18,4,rot_=(pi/2,0,0),doku='altin'); [g.silindir((0,2.64,-4.28),(math.sin(a)*l,2.64+math.cos(a)*l,-4.28),.012,n=4,doku='duz',renk=hx(0x3a2410)) for a,l in((.9,.10),(-.3,.15))]
[ (g.silindir((x,2.3,-4.15),(x,2.52,-4.15),.045,n=8,doku='duz',renk=KRM),top(g,(x,2.60,-4.15),1,renk=hx(0xffc040),n=7,m=5,mat=1,s=(.03,.06,.03)),g.torna((x,2.31,-4.15),[(.11,0),(.12,.03),(.001,.03)],12,doku='altin')) for x in(-.85,-.62,.62,.85)]
def cerceve(x,y,w,h,k,ne):
    g.kutu((x,y,-4.32 if abs(x)<1 else ZD+.16),(w+.18,h+.18,.10),doku='altin',pah=.03); z=(-4.32 if abs(x)<1 else ZD+.16)+.055; g.kutu((x,y,z),(w,h,.02),doku='duz',renk=k,pah=0); z+=.015
    top(g,(x,y-h*.18,z),1,renk=ne*.9,n=12,m=6,s=(w*.27,h*.30,.012)); top(g,(x,y+h*.12,z),1,renk=ne,n=12,m=6,s=(w*.24,h*.20,.02)); [g.silindir((x+s*w*.13,y+h*.24,z),(x+s*w*.18,y+h*.40,z),w*.08,.006,n=5,doku='duz',renk=ne) for s in(-1,1)]; [top(g,(x+s*w*.09,y+h*.14,z+.02),.022,renk=hx(0x2a1a10),n=6,m=4) for s in(-1,1)]
cerceve(0,3.65,.95,1.05,hx(0x8fc0d8),hx(0xe08a3a)); cerceve(-2.75,2.65,.62,.72,hx(0xd8a8b8),hx(0xf4ece0)); cerceve(-3.65,3.15,.55,.62,hx(0xa8d0a0),hx(0x8a8a94)); cerceve(-2.8,3.75,.60,.60,hx(0xf0d088),hx(0x6a4a3a))
# pencere: dışarıda kar
g.kutu((3.4,3.05,ZD+.12),(1.9,2.1,.06),doku='duz',renk=hx(0x3a5a9a),pah=0,mat=1); [top(g,(2.5+q.random()*1.8,2.05+q.random()*2.0,ZD+.16),.03,renk=BEYAZ,n=5,m=3,mat=1) for _ in range(34)]; top(g,(3.95,3.75,ZD+.15),1,renk=hx(0xfff0b0),n=14,m=8,mat=1,s=(.22,.22,.02)); g.yuzey(lambda u,v:(2.45+1.9*u,2.0+(.32+.10*math.sin(u*7))*v,ZD+.165),10,1,'duz',hx(0xe8f2ff))
[g.kutu((3.4+dx,3.05,ZD+.18),(.10,2.25,.10),doku='boyali',pah=.02) for dx in(-.97,0,.97)]; [g.kutu((3.4,3.05+dy,ZD+.18),(2.05,.10,.10),doku='boyali',pah=.02) for dy in(-1.05,0,1.05)]; g.kutu((3.4,1.93,ZD+.30),(2.4,.10,.42),doku='boyali',pah=.03)
[g.yuzey(lambda u,v,s=s:(3.4+s*(1.35-.62*u*(1-.45*math.sin(min(1,v*1.35)*pi*.62))),4.42-2.95*v,ZD+.36+.06*math.sin(u*16)),14,8,'kumas',BORD) for s in(-1,1)]; g.silindir((1.9,4.48,ZD+.36),(4.9,4.48,ZD+.36),.05,n=8,doku='altin'); [top(g,(x,4.48,ZD+.36),.09,'altin',n=8,m=6) for x in(1.9,4.9)]
# kitaplık
g.kutu((-4.95,1.75,-4.62),(1.5,3.5,.10),doku='koyu',renk=KOY,pah=.01); [g.kutu((-4.95+s*.75,1.75,-4.45),(.10,3.5,.50),doku='koyu',renk=KH,pah=.02) for s in(-1,1)]; [g.kutu((-4.95,y,-4.45),(1.5,.09,.50),doku='koyu',renk=KH,pah=.02) for y in(.1,.95,1.8,2.65,3.48)]
for y in(.15,1.0,1.85,2.70):
    x=-5.6
    while x<-4.4: w=q.uniform(.07,.13); h=q.uniform(.48,.66); q.random()<.88 and g.kutu((x+w/2,y+h/2,-4.42),(w-.01,h,.34),r=(0,0,.12 if q.random()<.12 else 0),doku='kumas',renk=[KIR,MAV,YESK,SARI,hx(0x8a4ab0),KRM,hx(0xe07a3a)][q.integers(7)]*.9,pah=.012); x+=w
# yan koltuk, saksı, sepet
for s,x in((1,4.7),): g.kutu((x,.45,-2.9),(1.5,.5,1.3),doku='kumas',renk=YESK,pah=.12); g.kutu((x,1.15,-3.45),(1.5,1.3,.32),r=(-.12,0,0),doku='kumas',renk=YESK,pah=.14); [g.kutu((x+t*.72,.75,-2.9),(.26,.62,1.3),doku='kumas',renk=YESK*.92,pah=.11) for t in(-1,1)]; g.kutu((x-.1,.92,-3.1),(.62,.52,.20),r=(-.25,.1,.12),doku='kumas',renk=SARI,pah=.09)
g.torna((-4.6,0,-2.7),[(.34,0),(.46,.55),(.50,.60),(.42,.60),(.001,.55)],16,doku='orgu',ux=5); [top(g,(-4.6+dx,.62+dy,-2.7+dz),.22,renk=k,n=11,m=8) for dx,dy,dz,k in((-.15,.05,.05,KIR),(.18,.05,.0,hx(0x4a90e8)),(0,.12,-.15,SARI),(.02,.2,.08,hx(0xf08ab0)))]
# avize + süs ipleri
g.silindir((0,5.9,0),(0,5.15,0),.03,n=6,doku='altin'); g.torna((0,4.6,0),[(.95,0),(.80,.30),(.30,.58),(.06,.64)],26,doku='kumas',renk=hx(0xffdca0),mat=2,keskin=False); g.torna((0,4.59,0),[(.92,0),(.001,.02)],24,r=(0,0,0),doku='duz',renk=SIC,mat=1); g.halka((0,4.6,0),.95,.03,26,4,doku='altin'); top(g,(0,4.52,0),.17,renk=hx(0xfff0c0),n=12,m=8,mat=1)
for a,b in(((-5.9,5.2,ZD+.4),(-1.6,5.2,ZD+.4)),((1.6,5.2,ZD+.4),(5.9,5.2,ZD+.4))):
    g.ip(a,b,.45,.014,14); 
    for i in range(1,10): t=i/10; p=A(*a)+(A(*b)-A(*a))*t-A(0,.45*4*t*(1-t),0); k=CK=[KIR,SARI,hx(0x4aa0e0),YES,hx(0xf08ab0)][i%5]; g.ek([p+A(-.15,0,.01),p+A(.15,0,.01),p+A(0,-.32,.03)],[(0,0,1)]*3,[(.2,.2),(.8,.2),(.5,.9)],[(0,2,1)],'kumas',k,2)
# ---- masa
g=yeni('tm_masa'); R=2.05
g.torna((0,0,0),[(.70,0),(.62,.12),(.22,.25),(.20,.85),(.5,.95)],18,doku='koyu',renk=KH); g.torna((0,.92,0),[(R,0),(R+.03,.05),(R,.10),(.001,.10)],44,doku='tahta',ux=8)
def ortu(u,v):
    a=u*2*pi; 
    if v<.7: r=v/.7*(R+.03); return math.sin(a)*r,1.035,math.cos(a)*r
    t=(v-.7)/.3; r=R+.05+.05*math.sin(a*14)*t; return math.sin(a)*r,1.035-.50*t-.05*math.sin(a*8)**2*t,math.cos(a)*r
g.yuzey(ortu,84,10,'kumas',YESK,2,uv=lambda a,b:(abs((a*16)%2-1),abs((b*3)%2-1))); g.torna((0,1.037,0),[(R-.14,0),(R-.26,.001)],50,doku='duz',renk=hx(0xf0cc70)); g.torna((0,1.038,0),[(.98,0),(.92,.001)],40,doku='duz',renk=hx(0xf0cc70))
for i in range(16): a=i*pi/8; top(g,(math.sin(a)*1.42,1.04,math.cos(a)*1.42),1,renk=hx(0xf0cc70),n=6,m=3,s=(.05,.008,.05))
def cay(x,z): g.torna((x,1.045,z),[(.14,0),(.19,.025),(.001,.025)],14,doku='boyali',renk=BEYAZ); g.torna((x,1.07,z),[(.055,0),(.075,.05),(.05,.11),(.07,.18)],12,doku='duz',renk=hx(0xc8401a),mat=1,keskin=False); g.torna((x,1.235,z),[(.07,0),(.001,.004)],12,doku='duz',renk=hx(0xe06028)); g.silindir((x+.12,1.075,z+.05),(x+.02,1.30,z),.010,n=4,doku='metal')
cay(-1.60,-.35); cay(1.62,-.30); cay(-.62,-1.55)
g.torna((1.05,1.04,-1.0),[(.12,0),(.30,.12),(.33,.18),(.28,.17),(.001,.09)],18,doku='boyali',renk=hx(0x3a7ad0),keskin=False); [top(g,(1.05+q.uniform(-.17,.17),1.20+q.uniform(0,.07),-1.0+q.uniform(-.17,.17)),.075,'kabuk',hx(0xf0c088),7,5) for _ in range(14)]
g.torna((-1.15,1.04,-.95),[(.34,0),(.38,.03),(.001,.03)],20,doku='boyali',renk=BEYAZ); [(g.torna((-1.15+math.sin(i*1.1)*(.2 if i<6 else .06),1.075+(.05 if i>5 else 0),-.95+math.cos(i*1.1)*(.2 if i<6 else .06)),[(.10,0),(.10,.04),(.001,.055)],10,doku='duz',renk=hx(0xe8b06a)),[top(g,(-1.15+math.sin(i*1.1)*(.2 if i<6 else .06)+dx,1.125+(.05 if i>5 else 0),-.95+math.cos(i*1.1)*(.2 if i<6 else .06)+dz),.018,renk=hx(0x5a3018),n=5,m=3) for dx,dz in((.03,.02),(-.04,.01),(.0,-.045))]) for i in range(8)]
# ---- torba, taş, tepsi, kart, sandalye, ceviz
g=yeni('tm_torba')
def tb(u,v): a=u*2*pi; P=[(.02,0),(.42,.02),(.56,.22),(.52,.46),(.30,.66),(.20,.73),(.27,.84),(.36,.94)]; k=v*(len(P)-1); i=min(int(k),len(P)-2); f=k-i; f=f*f*(3-2*f); r=P[i][0]*(1-f)+P[i+1][0]*f; y=P[i][1]*(1-f)+P[i+1][1]*f; kv=1+.09*math.sin(a*9)*sm(.45,.75,A(v)).item()+.03*math.sin(a*5+v*6); return math.sin(a)*r*kv,y,math.cos(a)*r*kv
g.yuzey(tb,48,18,'kumas',BORD,2,uv=lambda a,b:(abs((a*8)%2-1),abs((b*3)%2-1))); g.halka((0,.73,0),.215,.032,22,5,doku='altin'); [ (g.ip((.12*s,.73,.20),(.24*s,.42,.40),.02,.018,4,'altin'),top(g,(.24*s,.38,.41),1,'altin',n=8,m=5,s=(.035,.07,.035))) for s in(-1,1)]; [top(g,A(0,.33,.535)+A(dx,dy,-abs(dx)*.12),1,renk=hx(0xf6cc5a),n=9,m=5,s=(rx,ry,.02)) for dx,dy,rx,ry in((0,-.05,.10,.08),(-.11,.05,.035,.05),(-.04,.10,.035,.055),(.04,.10,.035,.055),(.11,.05,.035,.05))]
g=yeni('tm_tas'); g.torna((0,-.14,0),[(.001,0),(.13,0),(.165,.03),(.18,.14),(.165,.25),(.13,.28),(.001,.28)],22,doku='tahta',renk=hx(0xffe0a8),ux=3,keskin=False); [g.halka((0,y,0),.172,.014,22,4,doku='koyu',renk=KH) for y in(-.075,.075)]; g.torna((0,.139,0),[(.118,0),(.001,.004)],22,doku='duz',renk=hx(0xfffaf0)); g.halka((0,.142,0),.122,.010,22,3,doku='boyali',renk=KIR)
g=yeni('tm_tepsi'); g.torna((0,0,0),[(.001,.0),(.88,.0),(.94,.05),(.98,.10),(.94,.10),(.88,.035),(.001,.03)],36,doku='koyu',renk=KH,ux=8); g.torna((0,.036,0),[(.86,0),(.001,.001)],30,doku='kumas',renk=hx(0xf4e2bc)); g.halka((0,.10,0),.96,.018,34,4,doku='altin')
g=yeni('tm_kart'); g.kutu((0,.012,0),(.92,.024,.42),doku='boyali',renk=KIR,pah=.008); [ [g.kutu((-.40+c*.10,.027,-.125+r*.125),(.088,.008,.112),doku='duz',renk=BEYAZ if (c*3+r*5)%7<4 else hx(0xf0b0a8),pah=0) for c in range(9)] for r in range(3)]; [top(g,(-.40+c*.10,.045,-.125+r*.125),.034,'kabuk',hx(0xf0c088),6,4) for c,r in((0,0),(2,1),(5,0),(7,2),(4,2))]
g=yeni('tm_sandalye'); g.torna((0,.42,0),[(.40,0),(.42,.05),(.40,.10),(.001,.10)],18,doku='tahta'); g.torna((0,.52,0),[(.37,0),(.38,.05),(.30,.09),(.001,.10)],18,doku='kumas',renk=BORD,keskin=False); [g.silindir((math.sin(a)*.36,0,math.cos(a)*.36),(math.sin(a)*.28,.45,math.cos(a)*.28),.045,n=7,doku='koyu',renk=KH) for a in np.arange(4)*pi/2+pi/4]; [g.silindir((s*.33,.45,-.30),(s*.36,1.65,-.44),.045,n=7,doku='koyu',renk=KH) for s in(-1,1)]; [g.silindir((-.36,y,-.38-.05*(y-1)),(.36,y,-.38-.05*(y-1)),.04,n=6,doku='koyu',renk=KH) for y in(.95,1.6)]; [g.silindir((x,.95,-.38),(x,1.6,-.42),.025,n=5,doku='koyu',renk=KH) for x in(-.18,0,.18)]
cikis(L,'/home/claude/work/liman3d/tombala')
