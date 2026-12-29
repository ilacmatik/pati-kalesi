# v182: canavar avı: eklemli üç dev canavar (sıçan, yaban domuzu, ayı kral) ve inin önündeki savaş alanı
from canli import *
q=np.random.default_rng(23); L=[]
def yeni(ad): g=Ag(ad); L.append(g); return g
KM=hx(0xfff3d9); FIL=hx(0xffeed0)
def kil(a,b,k0,k1,S=5.): # kürk tutamları: iki renk arasında dalgalı geçiş
    return lambda P:sm(a,b,np.sin(P[:,0]*S+np.sin(P[:,1]*S*1.3)*1.7)*np.sin(P[:,2]*S*.8+P[:,1]*S*.6))
def tutam(g,P0,D,k,l,w,n=1): # yere paralel sivri kürk tutamı
    p,d=A(*P0),A(*D); d=d/np.linalg.norm(d); g.silindir(p,p+d*l,w,.004,n=5,doku='tuy',renk=k,kapak=False)
def gozK(g,x,y,z,r,ir,yan=.35,s_=(-1,1),kas=None):
    for s in s_:
        R=(-.05,s*yan,0); c=A(s*x,y,z); top(g,c,1,renk=KOY,n=14,m=9,s=(r*1.16,r*1.12,r*.6),R=R); top(g,c+A(0,0,r*.13),1,renk=hx(0xfff2c0),n=14,m=9,s=(r,r*.96,r*.6),R=R,mat=1); top(g,c+A(-s*r*.10,-r*.05,r*.42),1,renk=ir,n=12,m=8,s=(r*.55,r*.62,r*.36),R=R); top(g,c+A(-s*r*.12,-r*.05,r*.62),1,renk=KOY,n=10,m=6,s=(r*.26,r*.46,r*.24),R=R); top(g,c+A(-s*r*.12+r*.18,r*.22,r*.76),r*.14,renk=BEYAZ,n=6,m=4,mat=1)
        if kas is not None: yont(g,[('k',c+A(-s*r*1.05,r*.62,r*.55),c+A(s*r*1.15,r*1.42,r*.05),r*.34,r*.22)],kas,160,.05,r*.12)
def disU(g,a,b,r): g.silindir(a,b,r,.008,n=7,doku='duz',renk=FIL)
def boynuzE(g,P,R,k=FIL): [g.silindir(P[i],P[i+1],R[i],R[i+1],n=9,doku='duz',renk=k*(.86+.05*i),kapak=False) for i in range(len(P)-1)]
def pence(g,c,r,k=KOY,n=3,z=1): [g.silindir(A(*c)+A(dx*r,0,r*.7*z),A(*c)+A(dx*r*1.15,-r*.42,r*1.5*z),r*.20,.01,n=6,doku='duz',renk=k) for dx in np.linspace(-.62,.62,n)]
# ================= Dev Sıçan
SG,SG2,SG3=hx(0x8a8c9c),hx(0x62647a),hx(0xc8cad6); PB=hx(0xf09aa4)
f_=kil(.2,.9,0,0,6)
def rS(P,N): x,y,z=P.T; return kar(SG,(f_(P)*.45,SG2),(sm(.75,.40,np.abs(x))*sm(.4,1.1,z)*sm(1.9,1.2,y),SG3),(sm(.35,.0,y)*.5,SG2))
g=yeni('av_sican_g'); yont(g,[('e',(0,1.35,-.35),(1.18,1.22,1.35)),('e',(0,1.15,.55),(.92,.95,.75)),('e',(0,1.75,.45),(.66,.60,.62)),('e',(.75,.75,-.55),(.55,.68,.80)),('e',(-.75,.75,-.55),(.55,.68,.80))],rS,3000,.30,.075,S=.7)
for i in range(46): a=q.uniform(-1.3,1.3); z=q.uniform(-1.5,.4); r=math.sqrt(max(.05,1-((z+.35)/1.4)**2)); p=A(math.sin(a)*1.12*r,1.35+math.cos(a)*1.14*r,z); tutam(g,p,(math.sin(a)*.5,math.cos(a)*.35,-1),SG2*q.uniform(.9,1.3),.34,.075)
for t in np.linspace(0,1,17): a=(t-.5)*2.5; g.halka((math.sin(a)*.72,1.62-.42*math.cos(a)-.06,.50+math.cos(a)*.56),.065,.022,9,4,rot_=(pi/2 if int(t*16)%2 else .3,a,0),doku='metal',renk=BEYAZ*1.9)
g.torna((0,1.02,1.10),[(.16,0),(.18,.04),(.001,.05)],14,r=(pi/2-.2,0,0),doku='altin'); top(g,(0,1.02,1.16),.07,'kristal',hx(0x7fdcff),8,6,mat=1)
g=yeni('av_sican_b') # baş ekseni (0,1.9,.75)
BS=[('e',(0,.18,.30),(.66,.58,.62)),('k',(0,.06,.70),(0,-.02,1.18),.42,.18),('e',(.30,-.05,.62),(.28,.24,.32)),('e',(-.30,-.05,.62),(.28,.24,.32)),('e',(0,-.24,.62),(.30,.16,.36))]+[('e',(s*.66,.62,.05),(.36,.38,.10),(0,-s*.35,-s*.35),{'k':.06}) for s in(-1,1)]
yont(g,BS,lambda P,N:kar(SG,(f_(P)*.35,SG2),(sm(.05,-.15,P[:,1])*sm(.2,.5,P[:,2]),SG3),(sm(1.02,1.16,P[:,2]),PB)),2200,.12,.05,S=.6); [top(g,(s*.67,.61,.13),1,renk=PB,n=14,m=8,s=(.26,.28,.05),R=(0,-s*.35,-s*.35)) for s in(-1,1)]
top(g,(0,.0,1.30),.12,renk=PB*.95,n=12,m=8); gozK(g,.27,.30,.80,.145,hx(0xe8a020),.35,(1,),SG2); top(g,(-.28,.30,.82),1,'kabuk',BEYAZ*1.3,14,8,s=(.20,.18,.07),R=(0,-.35,0)); [g.kutu((-.28+dx,.30+dy,.90),(.09,.02,.02),r=(0,-.35,a),doku='duz',renk=hx(0x3a2410),pah=0) for dx,dy,a in((-.05,.05,.8),(-.05,.05,-.8))]; g.silindir((-.10,.40,.86),(.62,.72,.10),.028,n=5,doku='kabuk'); g.silindir((-.46,.26,.74),(-.70,.10,.0),.028,n=5,doku='kabuk')
[g.kutu((s*.065,-.20,1.12),(.115,.24,.05),r=(.15,0,0),doku='duz',renk=hx(0xffd878),pah=.02) for s in(-1,1)]; g.yuzey(lambda u,v:(-.30+.60*u,-.16-.13*math.sin(u*pi)*v,1.02-.55*(u-.5)**2*2+.01),10,2,'duz',hx(0x5a1a20)); [disU(g,(s*.17,-.13,1.02),(s*.18,-.25,1.05),.035) for s in(-1,1)]
[g.ek([(s*.20,.0+w*.5,1.05),(s*.20,.02+w*.5,1.05),(s*.85,.05+w*2,.85)],[(0,0,1)]*3,[(.5,.5)]*3,[(0,1,2)],'duz',KM,2) for s in(-1,1) for w in(-.08,0,.08)]
with yerde(g,(.02,.66,.22),0,1,-.12,-.08): # teneke kutu taç
    g.torna((0,0,0),[(.44,0),(.46,.04),(.43,.07),(.43,.30),(.46,.33)],22,doku='celik',ux=4); g.torna((0,.33,0),[(.44,0),(.001,.005)],20,doku='metal')
    for i in range(9): a=i*2*pi/9; g.ek([(math.sin(a-.33)*.45,.31,math.cos(a-.33)*.45),(math.sin(a+.33)*.45,.31,math.cos(a+.33)*.45),(math.sin(a)*.55,.56+.07*(i%2),math.cos(a)*.55)],[(math.sin(a),.2,math.cos(a))]*3,[(.1,.1),(.9,.1),(.5,.9)],[(0,1,2)],'celik',BEYAZ,2)
    g.halka((.05,.62,.42),.10,.026,14,5,rot_=(.4,0,.2),doku='altin'); [g.torna((math.sin(a)*.44,.18,math.cos(a)*.44),[(.055,0),(.04,.03),(.001,.035)],8,r=(pi/2,0,0) if abs(a)<.01 else (0,0,0),doku='boyali',renk=k) for a,k in((0,KIR),)]
def uzS(ad,P,uc,r,renk,uk,pn=3,hd=500): g=yeni(ad); yont(g,P,renk,hd,.10,.045,S=.6); pence(g,uc,r,uk,pn); return g
uzS('av_sican_o',[('k',(0,.10,0),(0,-.55,.10),.32,.20),('k',(0,-.55,.10),(0,-.82,.24),.19,.14),('e',(0,-.90,.36),(.20,.10,.26))],(0,-.90,.36),.17,lambda P,N:kar(SG,(f_(P)*.4,SG2),(sm(-.66,-.76,P[:,1]),PB)),KM,3)
uzS('av_sican_a',[('e',(0,.0,0),(.42,.50,.58)),('k',(0,-.30,.05),(0,-.50,.35),.24,.16),('e',(0,-.58,.50),(.20,.11,.40))],(0,-.58,.72),.17,lambda P,N:kar(SG,(f_(P)*.4,SG2),(sm(-.42,-.50,P[:,1])*sm(.1,.3,P[:,2]),PB)),KM,3)
g=yeni('av_sican_k'); PK=[(0,0,0),(.05,-.42,-.55),(.35,-.56,-1.15),(.95,-.58,-1.55),(1.60,-.58,-1.45),(1.95,-.56,-.95),(1.75,-.55,-.55)]; RK=[.27,.23,.19,.155,.12,.085,.03]; yont(g,[('k',a,b,r,s) for a,b,r,s in zip(PK[:-1],PK[1:],RK[:-1],RK[1:])],lambda P,N:kar(PB,(sm(.3,.9,np.sin((P[:,0]-P[:,2])*15))*.5,PB*.72)),900,.05,.045,doku='duz')
# ================= Yaban Domuzu
DG,DG2,DG3=hx(0x7a5440),hx(0x3f2a24),hx(0xa87a5a); BUR=hx(0xd8907e); BO=hx(0xd8382a)
f2=kil(.1,.8,0,0,5)
def cizB(P): x,y,z=P.T; return sum(sm(.07,.03,np.abs(z-c+.10*np.sin(y*6+c*3)))*sm(.35,.6,np.sin(y*4.5+c*5)*.5+.5) for c in(-1.15,-.78,.62))*sm(.35,.6,np.abs(x))
def rD(P,N): x,y,z=P.T; return kar(DG,(f2(P)*.6,DG2),(sm(1.05,.6,y)*.45,DG3),(sm(.35,.1,np.abs(x))*sm(1.9,2.3,y),DG2),(np.clip(cizB(P),0,1)*.85,BO))
g=yeni('av_domuz_g'); yont(g,[('e',(0,1.45,-.75),(.88,.90,1.10)),('e',(0,1.62,.35),(1.0,1.05,.95)),('e',(0,1.95,.30),(.62,.60,.85)),('e',(0,1.45,1.0),(.70,.72,.55))],rD,2800,.30,.075,S=.7)
for i in range(74): t=q.random(); z=1.25-2.9*t; h=2.62-.55*abs(t-.32)**1.1*1.6; x=q.normal()*.12; tutam(g,(x,h-.18-abs(x)*.4,z),(x*1.4,1,-.55-.4*t),[DG2,DG2*1.4,hx(0x5a3a2c)][i%3],q.uniform(.38,.62)*(1.15-.5*t),.085)
for z0,rx,ry,cy in((-.32,1.0,1.02,1.55),(.42,1.08,1.12,1.62)): g.yuzey(lambda u,v:(math.sin(u*2*pi)*rx,cy+math.cos(u*2*pi)*ry,z0+(v-.5)*.20+.10*math.cos(u*2*pi)),34,2,'kabuk',BEYAZ*1.7); [g.torna((math.sin(a)*(rx+.0),cy+math.cos(a)*ry,z0+.10*math.cos(a)),[(.055,-.01),(.04,.03),(.001,.045)],7,r=(0,0,-a) if False else (0,0,0),doku='altin') for a in()]; [top(g,(math.sin(a)*rx*1.01,cy+math.cos(a)*ry*1.01,z0+.10*math.cos(a)),.05,'altin',n=7,m=5) for a in np.linspace(-2.2,2.2,13)]
[g.kutu((s*1.02,1.75,.06),(.06,.16,.62),r=(0,0,0),doku='kabuk',renk=BEYAZ*1.7,pah=.02) for s in(-1,1)]; [g.halka((s*1.10,1.75,.42),.14,.035,14,5,rot_=(0,0,pi/2),doku='altin') for s in(-1,1)]
[g.silindir((s*.35,1.95,-1.35),(s*.45,2.75+.15*s,-1.75),.035,.02,n=6,doku='tahta') for s in(-1,1)]; [g.ek([(s*.45,2.75+.15*s,-1.75),(s*.45+.05,2.45+.15*s,-1.72),(s*.45,2.5+.15*s,-1.45)],[(1,0,0)]*3,[(.5,.5)]*3,[(0,1,2)],'kumas',KIR,2) for s in(-1,1)]
g=yeni('av_domuz_b') # eksen (0,1.55,1.25)
BD=[('e',(0,.12,.30),(.62,.62,.62)),('k',(0,-.05,.62),(0,-.22,1.22),.44,.27),('e',(.28,-.12,.55),(.28,.30,.34)),('e',(-.28,-.12,.55),(.28,.30,.34)),('e',(0,-.42,.70),(.26,.17,.42))]+[('k',(s*.40,.52,.18),(s*.74,1.02,.05),.20,.03,.5) for s in(-1,1)]
yont(g,BD,lambda P,N:kar(DG,(f2(P)*.55,DG2),(sm(1.12,1.28,P[:,2]),BUR),(sm(.10,.04,np.abs(np.abs(P[:,0])-.30-.12*np.sin(P[:,1]*5)))*sm(.0,.2,P[:,1])*sm(.55,.75,P[:,2])*.9,BO)),2200,.13,.05,S=.6)
g.torna((0,-.23,1.38),[(.29,0),(.31,.05),(.27,.13),(.001,.14)],20,r=(pi/2+.10,0,0),doku='duz',renk=BUR); [top(g,(s*.11,-.22,1.525),1,renk=hx(0x4a1a18),n=10,m=6,s=(.06,.085,.03)) for s in(-1,1)]; gozK(g,.29,.24,.83,.12,hx(0xe03a20),.38,(-1,1),DG2); [g.ek([(s*.45,.56,.23),(s*.60,.60,.20),(s*.70,.93,.11)],[(0,.1,1)]*3,[(.5,.5)]*3,[(0,1,2)],'duz',BUR*.8,2) for s in(-1,1)]
for s in(-1,1): boynuzE(g,[A(s*.24,-.38,1.05),A(s*.46,-.36,1.22),A(s*.60,-.10,1.34),A(s*.58,.26,1.36)],[.11,.095,.065,.01]); boynuzE(g,[A(s*.16,-.42,1.14),A(s*.26,-.42,1.30),A(s*.31,-.24,1.38)],[.07,.055,.01]); g.halka(A(s*.37,-.375,1.15),.10,.022,12,4,rot_=(.6,0,s*1.2),doku='altin')
for i in range(24): x=q.uniform(-.28,.28); tutam(g,(x,.62-abs(x)*.4,.35-.5*q.random()),(x*1.5,1,-.35),DG2*q.uniform(1,1.5),q.uniform(.28,.45),.07)
g.halka((0,-.38,1.50),.13,.028,16,5,rot_=(pi/2,0,0),doku='altin')
def bcD(ad,k): g=yeni(ad); yont(g,[('e',(0,.05,-.02),(.38,.46,.44)),('k',(0,-.20,0),(0,-.78,.06),.25,.15),('k',(0,-.78,.06),(0,-1.04,.08),.15,.17)],lambda P,N:kar(DG,(f2(P)*.6,DG2),(sm(-.62,-.80,P[:,1])*.7,DG2)),620,.10,.045,S=.6); [g.torna((s*.085,-1.27,.13),[(.095,0),(.10,.10),(.07,.22)],9,doku='duz',renk=hx(0x2a1e1a)) for s in(-1,1)]; g.halka((0,-.72,.06),.17,.045,14,5,doku='kabuk',renk=BEYAZ*1.7) if k else None
bcD('av_domuz_o',1); bcD('av_domuz_a',0)
g=yeni('av_domuz_k'); g.ip((0,0,0),(.05,-.55,-.42),-.12,.035,6,'kabuk'); [tutam(g,(.05,-.52,-.42),(x,-1,-.3),DG2*1.2,.32,.05) for x in(-.3,0,.3)]
# ================= Boz Ayı Kral
AG_,AG2,AG3=hx(0xb87440),hx(0x7e4a26),hx(0xe0ac74); f3=kil(.1,.85,0,0,5)
def rA(P,N): x,y,z=P.T; return kar(AG_,(f3(P)*.5,AG2),(sm(.85,.45,np.abs(x))*sm(.2,.7,z)*sm(2.7,2.2,y),AG3),(sm(.75,.4,y)*.4,AG2))
g=yeni('av_ayi_g'); yont(g,[('e',(0,1.62,0),(1.12,1.05,.95)),('e',(0,2.45,-.02),(1.02,.85,.80)),('e',(0,1.35,.25),(.95,.85,.85)),('e',(.72,2.72,-.02),(.48,.42,.46)),('e',(-.72,2.72,-.02),(.48,.42,.46))],rA,2800,.32,.08,S=.7)
KRB=hx(0xc8283c)
def pel(u,v): a=(u-.5)*3.5; r=.98+.62*v**.8+.07*math.sin(u*34)*v; return math.sin(a)*r*1.08,3.02-2.75*v,-math.cos(a)*r*.92-.02
g.yuzey(pel,30,10,'kumas',KRB); g.yuzey(lambda u,v:tuple(A(*pel(u,.93+.09*v))*A(1.03,1,1.05)),30,2,'tuy',BEYAZ); yont(g,[('k',(math.sin(a)*.92,2.98+.05*math.cos(a*2)-(.42 if math.cos(a)>.2 else 0)*math.cos(a),math.cos(a)*.74),(math.sin(a+.4)*.92,2.98+.05*math.cos(a*2+.8)-(.42 if math.cos(a+.4)>.2 else 0)*math.cos(a+.4),math.cos(a+.4)*.74),.25,.25) for a in np.arange(0,2*pi,.4)],BEYAZ,1300,.12,.06,S=.4)
for i in range(26): a=i*2*pi/26; r=.92; y=2.98+.05*math.cos(a*2)-(.42 if math.cos(a)>.2 else 0)*math.cos(a); p=A(math.sin(a)*r,y,math.cos(a)*.74); d=A(math.sin(a),.35*(1 if i%2 else -.5),math.cos(a)); d/=np.linalg.norm(d); top(g,p+d*.245,1,renk=hx(0x2a2020),n=6,m=4,s=(.05,.07,.05))
g.torna((0,2.42,1.02),[(.20,0),(.22,.05),(.12,.10),(.001,.11)],18,r=(pi/2-.15,0,0),doku='altin'); top(g,(0,2.44,1.13),.095,'kristal',hx(0xff5a6a),9,6,mat=1); g.yuzey(lambda u,v:(math.sin(u*2*pi)*1.13,1.15+.20*v,math.cos(u*2*pi)*(1.06 if math.cos(u*2*pi)>0 else .98)+.12),34,1,'kabuk',BEYAZ*1.8); g.kutu((0,1.25,1.22),(.46,.38,.08),doku='altin',pah=.06); [top(g,(dx,1.25+dy,1.28),1,renk=KRB,n=10,m=6,s=(rx,ry,.02)) for dx,dy,rx,ry in((0,-.05,.09,.075),(-.10,.05,.035,.045),(-.035,.09,.035,.05),(.035,.09,.035,.05),(.10,.05,.035,.045))]
g=yeni('av_ayi_b') # eksen (0,3.05,.12)
yont(g,[('e',(0,.42,.12),(.62,.56,.56)),('e',(0,.24,.52),(.36,.27,.36)),('e',(.30,.22,.36),(.30,.26,.30)),('e',(-.30,.22,.36),(.30,.26,.30)),('e',(0,-.02,.42),(.28,.12,.30))]+[('e',(s*.50,.86,.02),(.20,.20,.12),{'k':.06}) for s in(-1,1)],lambda P,N:kar(AG_,(f3(P)*.35,AG2),(sm(.48,.62,P[:,2])*sm(.50,.36,P[:,1]),AG3)),2000,.12,.05,S=.6); [top(g,(s*.50,.86,.12),1,renk=AG3*.9,n=11,m=7,s=(.12,.12,.05)) for s in(-1,1)]
top(g,(0,.36,.88),1,renk=hx(0x2a1a18),n=13,m=8,s=(.13,.09,.08)); top(g,(.03,.39,.94),.022,renk=BEYAZ,n=6,m=4); g.yuzey(lambda u,v:(-.21+.42*u,.13-.17*math.sin(u*pi)*v,.80-.35*(2*u-1)**2*.6+.03),10,3,'duz',hx(0x6a1420)); top(g,(0,.04,.80),1,renk=hx(0xff7a86),n=10,m=6,s=(.10,.03,.09)); [disU(g,(s*.13,.15,.80),(s*.13,.02,.84),.036) for s in(-1,1)]; [disU(g,(s*.10,-.02,.76),(s*.10,.08,.80),.028) for s in(-1,1)]; gozK(g,.24,.53,.63,.115,hx(0xc85a10),.32,(-1,1),AG2)
g.torna((0,.90,.04),[(.44,0),(.46,.05),(.43,.09),(.44,.22)],24,doku='altin',ux=3); g.torna((0,.92,.04),[(.42,.0),(.30,.22),(.001,.28)],18,doku='kumas',renk=KRB,keskin=False)
for i in range(8): a=i*pi/4; g.ek([(math.sin(a-.36)*.44,1.10,.04+math.cos(a-.36)*.44),(math.sin(a+.36)*.44,1.10,.04+math.cos(a+.36)*.44),(math.sin(a)*.50,1.46,.04+math.cos(a)*.50)],[(math.sin(a),.1,math.cos(a))]*3,[(.1,.1),(.9,.1),(.5,.9)],[(0,1,2)],'altin',BEYAZ,2); top(g,(math.sin(a)*.50,1.48,.04+math.cos(a)*.50),.055,'altin',n=8,m=6); top(g,(math.sin(a)*.455,1.01,.04+math.cos(a)*.455),.048,'kristal',[hx(0xff4a5a),hx(0x5ab0ff)][i%2],8,5,mat=1)
def zK(g,y0,y1,r0,r1): g.torna((0,y1,0),[(r1*1.02,0),(r1*1.08,.05),((r0+r1)/2*1.06,(y0-y1)*.5),(r0*1.08,(y0-y1)-.05),(r0*1.02,(y0-y1))],16,doku='celik',ux=3); [g.halka((0,y,0),r*1.06,.03,16,4,doku='altin') for y,r in((y0,r0),(y1,r1))]
g=yeni('av_ayi_o'); yont(g,[('k',(0,.05,0),(.10,-.72,.10),.40,.31),('k',(.10,-.72,.10),(.06,-1.28,.40),.31,.25),('e',(.05,-1.42,.50),(.30,.27,.30))],lambda P,N:kar(AG_,(f3(P)*.5,AG2),(sm(-1.25,-1.42,P[:,1])*.5,AG2)),1000,.12,.05,S=.6); pence(g,(.05,-1.52,.52),.27,hx(0x2a201c),4)
g.torna((0,-.06,0),[(.50,0),(.54,.06),(.48,.24),(.28,.42),(.001,.47)],18,r=(0,0,.25),doku='celik',ux=3); g.torna((.02,-.24,.02),[(.46,0),(.50,.05),(.44,.22)],18,r=(0,0,.18),doku='celik',ux=3); [g.halka((0,-.05+dy,0),R_,.03,18,4,rot_=(0,0,.25),doku='altin') for dy,R_ in((0,.525),)]
with yerde(g,(.08,-.95,.26),0,1,-.5): zK(g,.22,-.24,.33,.28)
g=yeni('av_ayi_a'); yont(g,[('e',(0,.0,0),(.52,.56,.55)),('k',(0,-.25,.0),(0,-.62,.05),.42,.34),('e',(0,-.76,.22),(.36,.20,.50))],lambda P,N:kar(AG_,(f3(P)*.5,AG2),(sm(-.55,-.72,P[:,1])*.45,AG2)),800,.12,.05,S=.6); pence(g,(0,-.80,.56),.32,hx(0x2a201c),4)
# ================= savaş alanı: inin önündeki açıklık
g=yeni('av_alan'); KY,KY2=hx(0xc8bda8),hx(0xb0a490)
TP,TP2,TP3=hx(0xd2b286),hx(0xa88460),hx(0x86a050); V=[];C=[];U=[]; nr,na=14,72
for i in range(nr+1):
    for j in range(na+1):
        t=j/na*2*pi; R_=10.8+.7*math.sin(t*5+1)+.5*math.sin(t*9)+.35*math.sin(t*17+2); r=(i/nr)**.8*R_; x,z=math.sin(t)*r,math.cos(t)*r; n_=.5+.25*math.sin(x*1.1+math.sin(z*.9)*2)+.25*math.sin(x*2.7+z*2.1+math.sin(x*1.6)*1.5); V.append((x,.045*(1-(r/R_)**6)-.012*(i==nr),z)); u=sm(.72,1.,np.array(r/R_)).item(); C.append((TP*(1-n_*.55)+TP2*n_*.55)*(1-u*.8)+TP3*u*.8); U.append((abs((x*.17)%2-1),abs((z*.17)%2-1)))
F=[f for i in range(nr) for j in range(na) for f in((i*(na+1)+j,(i+1)*(na+1)+j,(i+1)*(na+1)+j+1),(i*(na+1)+j,(i+1)*(na+1)+j+1,i*(na+1)+j+1))]; o=len(g.V); g.ek(V,[(0,1,0)]*len(V),U,F,'duz',BEYAZ,2); g.C[o]=np.array(C)
for i in range(30): a,r=q.random()*6.3,q.uniform(2,10); g.torna((math.sin(a)*r,.0,math.cos(a)*r),[(q.uniform(.2,.5),0),(q.uniform(.1,.2),.045),(.001,.05)],7,doku='kaya',renk=KY*q.uniform(.85,1.1))
# in: camgöbeği karanlık ağız, kemer gibi iri kayalar (arka köşe)
with yerde(g,(-8.6,0,-8.6),pi/4):
    for i in range(13): a=pi*(i/12); R_=3.3; kaya(g,(math.cos(a)*R_*1.12,math.sin(a)*R_+.1,q.uniform(-.3,.3)),q.uniform(1.15,1.55),(1,1,1.2),KY*q.uniform(.85,1.05),.75,11,7,q)
    for i in range(11): a=pi*(i/10); kaya(g,(math.cos(a)*5.2,math.sin(a)*4.4,-1.6),q.uniform(1.7,2.3),(1,1,1),KY2*q.uniform(.85,1.05),.9,11,7,q)
    g.torna((0,0,-.8),[(3.3,0),(.001,.01)],24,r=(pi/2,0,0),doku='duz',renk=hx(0x120c14)); g.torna((0,0,-.4),[(3.4,0),(2.6,-.3)],24,r=(pi/2,0,0),doku='duz',renk=hx(0x2a2030),mat=2); [g.torna((dx,3.0-.18*abs(dx),.1),[(.24,0),(.001,-h)],7,doku='kaya',renk=KY2,mat=2) for dx,h in((-1.8,.8),(-.9,1.2),(.1,.85),(1.0,1.25),(1.8,.7))]
    [top(g,(dx+s*.13,dy,-.7),1,renk=hx(0xffd050),n=8,m=5,mat=1,s=(.07,.045,.02)) for dx,dy in((-1.3,1.2),(1.1,1.7)) for s in(-1,1)]
for a in np.arange(0,6.28,.36):
    x,z=math.sin(a)*12.2,math.cos(a)*12.2
    if x+z<-12 or x+z>13: continue
    kaya(g,(x+q.normal()*.5,.35,z+q.normal()*.5),q.uniform(.8,1.5),(1,.85,1),KY*q.uniform(.85,1.1),.7,10,6,q)
def kemik(g,a,b,r=.09): a,b=A(*a),A(*b); g.silindir(a,b,r,n=8,doku='duz',renk=KM); d=np.cross(b-a,[0,1,0]); d=d/np.linalg.norm(d)*r*.9; [top(g,p+s*d,r*1.35,renk=KM,n=8,m=5) for p in(a,b) for s in(-1,1)]
def balikK(g,x,z,a,o=1): 
    with yerde(g,(x,.12,z),a,o): g.silindir((-.7,0,0),(.6,0,0),.045,n=6,doku='duz',renk=KM); [g.silindir((-.45+i*.2,0,-.30+.02*i),(-.45+i*.2,0,.30-.02*i),.03,n=5,doku='duz',renk=KM) for i in range(5)]; top(g,(.75,0,0),1,renk=KM,n=9,m=6,s=(.24,.12,.22)); top(g,(.80,.10,.06),.05,renk=KOY,n=6,m=4); [g.silindir((-.7,0,0),(-1.0,0,s*.25),.04,.02,n=5,doku='duz',renk=KM) for s in(-1,1)]
kemik(g,(-5.2,.12,-3.2),(-4.3,.12,-4.0)); kemik(g,(-4.0,.12,-6.4),(-3.1,.14,-6.0)); kemik(g,(5.8,.12,-6.6),(6.6,.12,-6.0)); balikK(g,-6.6,-1.6,.7,1.1); balikK(g,-1.0,-8.2,2.3,1.0); balikK(g,7.6,2.0,-.8,.9)
for x,z in((-6.8,-4.4),(-4.4,-7.6)): # meşaleler
    g.silindir((x,0,z),(x+.05,1.9,z),.09,.07,n=7,doku='kabuk'); g.torna((x+.05,1.85,z),[(.10,0),(.20,.18),(.16,.22)],10,doku='metal'); top(g,(x+.05,2.22,z),1,renk=hx(0xffa030),n=9,m=6,mat=1,s=(.15,.30,.15))
def agacK(g,x,z,o,a): # kuru ağaç
    with yerde(g,(x,0,z),a,o): g.silindir((0,-.1,0),(.15,1.6,0),.28,.18,n=9,doku='kabuk'); g.silindir((.15,1.55,0),(-.1,2.9,.1),.18,.08,n=8,doku='kabuk'); [g.silindir(p,u,.09,.02,n=6,doku='kabuk') for p,u in(((.1,1.5,0),(1.0,2.4,.2)),((.0,2.2,.05),(-.9,2.9,-.2)),((.9,2.3,.2),(1.3,3.0,.1)),((-.1,2.8,.1),(.3,3.6,.2)))]
agacK(g,-10.6,-2.6,1.2,.4); agacK(g,-2.2,-11.2,1.3,2.2); agacK(g,10.6,-4.2,1.1,1.2)
tomruk(g,(-9.6,.35,2.6),(-7.8,.35,4.6),.36); tomruk(g,(3.6,.30,-9.8),(5.8,.30,-9.0),.32)
for x,z,r_ in((-6.0,-5.6,.3),(4.9,-7.6,-.5)): kalkanY(g) if False else [g.torna((x,.10,z),[(.001,0),(.62,.03),(.62,.09),(.001,.16)],18,r=(.25,0,.2),doku='tahta'),g.halka((x,.14,z),.60,.05,18,4,rot_=(.25,0,.2),doku='metal'),g.silindir((x+.5,.05,z+.5),(x+1.6,.12,z+.1),.04,n=6,doku='tahta')]
for i in range(16): a=q.random()*6.3; r=q.uniform(10.2,12.5); x,z=math.sin(a)*r,math.cos(a)*r; [(g.torna((x+dx,0,z+dz),[(.05,0),(.045,h)],6,doku='duz',renk=KM),g.torna((x+dx,h-.02,z+dz),[(.17,0),(.15,.07),(.06,.14),(.001,.15)],10,doku='duz',renk=k,mat=1 if i%3==0 else 0)) for dx,dz,h,k in((0,0,.24,[hx(0x6ad8ff),KIR,hx(0xf0a040)][i%3]),(.24,.1,.16,[hx(0x6ad8ff),KIR,hx(0xf0a040)][i%3]))]; ot(g,x-.3,z,7,.4,hx(0x7cb83e),q)
g=yeni('av_e_sican'); [ (g.torna((x,0,z),[(.55,0),(.62,1.1),(.66,1.12),(.64,1.18)],18,doku='celik',ux=5),g.torna((x+.25,1.15,z),[(.68,0),(.60,.10),(.001,.16)],18,r=(0,0,-.35),doku='celik',ux=4)) for x,z in((-7.6,-1.6),(-1.5,-8.0))]
def peynir(x,z,a,o):
    with yerde(g,(x,0,z),a,o): g.ek([(0,0,0),(1.3,0,-.5),(1.3,0,.5),(0,.62,0),(1.3,.62,-.5),(1.3,.62,.5)],[(-.5,.5,0),(.6,.3,-.7),(.6,.3,.7)]*2,[(.5,.5)]*6,[(3,5,4),(0,1,2),(1,4,5),(1,5,2),(0,3,4),(0,4,1),(0,2,5),(0,5,3)],'duz',hx(0xffc83a),2); [top(g,p,r,renk=hx(0xe09a18),n=8,m=5) for p,r in(((1.29,.4,.15),.13),((1.29,.2,-.25),.10),((.8,.61,.0),.12),((.7,.3,.27),.10))]
peynir(-5.4,-6.6,.6,1.1); peynir(-6.6,-6.0,2.4,.9); peynir(-7.8,1.0,1.2,.8)
g=yeni('av_e_domuz'); [ (g.torna((x,.02,z),[(r,0),(r*.86,.03),(.001,.035)],20,doku='duz',renk=hx(0x5a3a24),ux=4),g.torna((x+.1,.055,z),[(r*.6,0),(.001,.004)],16,doku='duz',renk=hx(0x7a5434))) for x,z,r in((-6.4,-2.2,1.5),(-2.4,-7.2,1.8),(6.8,-3.6,1.2))]; [g.silindir((x,-.1,z),(x+math.sin(a)*.5,1.7,z+math.cos(a)*.5),.13,.02,n=7,doku='tahta') for x,z,a in[(-9.4+i*.75,-1.2-i*.9,2.3+.3*(i%2)) for i in range(4)]]; [top(g,(-7.6+q.normal()*.5,.16,1.2+q.normal()*.5),.17,'kabuk',hx(0xd8904a),8,6) for _ in range(12)]
g=yeni('av_e_ayi'); 
with yerde(g,(-5.9,0,-5.9),pi/4): g.kutu((0,.45,0),(1.9,.9,1.3),doku='kaya',renk=KY,pah=.10); g.kutu((0,1.55,-.60),(1.9,2.2,.35),doku='kaya',renk=KY,pah=.10); [g.kutu((s*.95,1.05,.0),(.32,.55,1.2),doku='kaya',renk=KY,pah=.08) for s in(-1,1)]; g.kutu((0,.95,.05),(1.4,.12,1.05),doku='kumas',renk=KRB,pah=.04); [g.torna((dx,2.6,-.6),[(.16,0),(.001,.6)],6,doku='altin') for dx in(-.7,0,.7)]; [top(g,(s*.95,1.38,.55),.15,'altin',n=9,m=6) for s in(-1,1)]
for x,z in((-7.9,-1.4),(-7.2,-.5),(-1.6,-7.8)): g.torna((x,0,z),[(.30,0),(.46,.22),(.46,.55),(.30,.75),(.35,.84)],16,doku='boyali',renk=hx(0xe09a40),keskin=False); g.torna((x,.80,z),[(.31,0),(.001,.05)],14,doku='duz',renk=hx(0xffb020),mat=1); [g.silindir((x+dx,.80,z+.32),(x+dx,.45,z+.45),.05,.03,n=6,doku='duz',renk=hx(0xffb020)) for dx in(-.1,.12)]
cikis(L,'/home/claude/work/liman3d/av')
