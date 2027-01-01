# v194: Ejder Yuvası sahnesi: kayalık teras, taş halka, çalı yuva, hazine, mangal, sütunlu kemer
from canli import *
L=[]
def yeni(ad): g=Ag(ad); L.append(g); return g
leke=lambda P,a=.5:np.clip(.5+.5*np.sin(P[:,0]*3.1+np.sin(P[:,1]*4.3)*1.5)*np.sin(P[:,2]*2.7+P[:,1]*3.9),0,1)*a
TAS,TASK,TOP=hx(0xa89c94),hx(0x6e635f),hx(0xb9a48e); AL=hx(0xf2b838); r_=np.random.default_rng(5)
gur=lambda f,a,s=0:(lambda p:a*(np.sin(p[...,0]*f+1.3*np.sin(p[...,2]*f*.7+s))*np.sin(p[...,2]*f*.9+s)+.6*np.sin(p[...,1]*f*1.7+p[...,0]*f)))
# teras: dev yuvarlak kaya ve döşeme
g=yeni('ey_zemin')
yont(g,[('e',(0,-1.05,-.3),(5.4,1.05,5.0)),('e',(-3.9,-1.3,-2.6),(2.2,1.3,2.2)),('e',(4.0,-1.3,-2.2),(2.1,1.35,2.2)),('e',(0,-2.0,1.5),(4.4,1.4,3.6))],lambda P,N:kar(TAS*.9,(leke(P),hx(0xc2b0a0)),(sm(-.25,-1.3,P[:,1]),TASK*.8),(sm(.95,.6,N[:,1])*.5,TASK)),4200,.5,.13,doku='duz',boz=(lambda p:gur(2.1,.06)(p)+gur(6.3,.035,2)(p)),S=1.1)
R_=[.01,.95,1.75,2.55,3.30]; n_=[1,9,15,21]
for k in range(1,4):
    n=n_[k]
    for i in range(n):
        a0=i/n*2*pi+k*.2; a1=(i+1)/n*2*pi+k*.2; d=.022; P=[]
        for rr,a in((R_[k]+.03,a0+d/R_[k]*1.4),(R_[k]+.03,a1-d/R_[k]*1.4),(R_[k+1]-.02,a1-d/R_[k+1]*1.4),(R_[k+1]-.02,a0+d/R_[k+1]*1.4)): P.append(A(math.sin(a)*rr,0,math.cos(a)*rr))
        y=.045+r_.uniform(-.012,.014); q=TOP*r_.uniform(.80,1.08); c=sum(P)/4; T=[p*.0+c+(p-c)*.97+A(0,y,0) for p in P]; B=[p-A(0,.05,0) for p in P]; V=T+B; F=[(0,3,2),(0,2,1)]+[f for a_ in range(4) for f in((a_,(a_+1)%4,(a_+1)%4+4),(a_,(a_+1)%4+4,a_+4))]
        for tri in F: v=[V[t] for t in tri]; nn=np.cross(v[1]-v[0],v[2]-v[0]); nn=nn/np.linalg.norm(nn); ters=(nn[1]<-.5) or (abs(nn[1])<.5 and nn@(sum(v)/3-c)<0); v=[v[0],v[2],v[1]] if ters else v; nn=-nn if ters else nn; g.ek(v,[nn]*3,[(x[0]*.35%1,x[2]*.35%1) for x in v],[(0,1,2)],'duz',q)
g.halka((0,.05,0),.90,.045,40,6,doku='duz',renk=AL*.95); g.halka((0,.05,0),3.34,.055,64,6,doku='duz',renk=AL*.9)
g.torna((0,.02,0),[(.0001,.03),(.86,.03)],30,doku='duz',renk=hx(0x8a1a2c)); 
for v,a,b in(((0,-.20),.40,.30),((-.42,.16),.15,.20),((-.16,.40),.16,.21),((.16,.40),.16,.21),((.42,.16),.15,.20)): top(g,(v[0],.045,-v[1]),1,renk=AL,n=14,m=5,s=(a,.022,b))
# yuva: dal ve saman örgüsü
g=yeni('ey_yuva')
yont(g,[('e',(0,.10,0),(1.18,.34,1.18)),('e',(0,.52,0),(.80,.42,.80),{'neg':1})],lambda P,N:kar(hx(0x8a6236),(sm(.1,.35,P[:,1]),hx(0xc79a52))),900,.1,.06,doku='duz',boz=gur(9,.03),S=.5)
for i in range(210):
    a=r_.uniform(0,2*pi); rr=r_.uniform(.80,1.26); y=.06+.36*math.sin((rr-.78)/.46*pi)**1*r_.uniform(.6,1.1); d=r_.uniform(-.35,.35); l=r_.uniform(.35,.75); t=A(math.cos(a+d),r_.uniform(-.14,.22),-math.sin(a+d)); c=A(math.sin(a)*rr,max(.07,y),math.cos(a)*rr); k=[hx(0x6e4722),hx(0x8f6230),hx(0xd9ae5c),hx(0xe8c878)][i%4]; w=.032 if i%4<2 else .016; g.silindir(c-t*l/2,c+t*l/2,w,w*.55,n=5,doku='duz',renk=k*r_.uniform(.85,1.1),kapak=i%4<2)
for i in range(26): a=r_.uniform(0,2*pi); rr=r_.uniform(0,.62); y=.10+.02*i%.05; t=A(math.cos(i*2.4),.05,math.sin(i*2.4)); c=A(math.sin(a)*rr,.115+rr*.12,math.cos(a)*rr); g.silindir(c-t*.2,c+t*.2,.014,.006,n=4,doku='duz',renk=hx(0xe8c878)*r_.uniform(.85,1.1),kapak=False)
# arka kaya ve kemer
g=yeni('ey_kaya')
for s in(-1,1):
    yont(g,[('e',(s*4.1,1.0,-3.5),(1.5,2.6,1.3)),('e',(s*5.2,2.6,-3.9),(1.5,3.0,1.4)),('e',(s*3.3,-.2,-3.3),(1.3,1.1,1.1)),('e',(s*5.1,.0,-1.9),(1.2,1.4,1.3)),('e',(s*3.0,.05,-2.6),(.55,.5,.5))],lambda P,N:kar(TAS*.85,(leke(P),hx(0xbfae9e)),(sm(.3,.9,N[:,1]),hx(0x8f9a5a)*.9),(sm(.2,-.5,N[:,1]),TASK*.75)),2400,.35,.12,doku='duz',boz=(lambda p,s=s:gur(3.1,.09,s)(p)+gur(7.7,.04,s)(p)),S=1.0)
g=yeni('ey_kemer')
for s in(-1,1):
    x=s*2.35; g.kutu((x,.18,-3.0),(.92,.36,.92),doku='duz',renk=TOP,pah=.05); g.torna((x,.36,-3.0),[(.38,0),(.38,.10),(.30,.18),(.285,2.5),(.34,2.62),(.40,2.72),(.40,2.82)],16,doku='duz',renk=TOP*1.05,ux=3,uy=2); [g.halka((x,y,-3.0),.30,.035,20,5,doku='duz',renk=AL) for y in(.62,2.72)]; g.kutu((x,3.28,-3.0),(.86,.24,.86),doku='duz',renk=TOP,pah=.05)
for i in range(13): # kemer taşları
    a=pi*(i+.5)/13; c=A(-math.cos(a)*2.35,3.42+math.sin(a)*1.75,-3.0); g.kutu(c,(.62,.46,.62),r=(0,0,(pi/2-a)*-1 if False else (a-pi/2)*-1),doku='duz',renk=TOP*r_.uniform(.88,1.08),pah=.04)
top(g,(0,5.20,-2.66),1,renk=hx(0x8a1426),n=22,m=7,s=(.36,.36,.07)); g.halka((0,5.20,-2.66),.36,.045,24,5,rot_=(pi/2,0,0),doku='duz',renk=AL)
for v,a,b in(((0,-.08),.15,.125),((-.155,.07),.055,.075),((-.058,.155),.06,.08),((.058,.155),.06,.08),((.155,.07),.055,.075)): top(g,(v[0],5.20+v[1],-2.58),1,renk=AL,n=10,m=5,s=(a,b,.05))
for s in(-1,1): # flamalar
    V=[];F=[]; W=lambda u,v:A(s*2.35+(u-.5)*.50,2.42-v*1.25-(.16*(1-abs(u-.5)*2) if v>.99 else 0),-2.66+.05*math.sin(v*5+u*2)); g.yuzey(lambda u,v:W(1-u,v),6,8,'kumas',hx(0xb01c30),2); g.silindir((s*2.35-.32,2.46,-2.64),(s*2.35+.32,2.46,-2.64),.030,n=7,doku='duz',renk=AL)
    for v,a,b in(((0,-.06),.11,.09),((-.11,.05),.04,.055),((-.04,.11),.042,.058),((.04,.11),.042,.058),((.11,.05),.04,.055)): top(g,(s*2.35+v[0],1.86+v[1],-2.60),1,renk=AL,n=8,m=4,s=(a,b,.035))
# hazine yığını
g=yeni('ey_altin')
yont(g,[('e',(0,-.05,0),(1.05,.52,.78)),('e',(.45,-.05,.25),(.65,.33,.55))],AL*.72,360,.2,.07,doku='duz',boz=gur(14,.02))
for i in range(120):
    a=r_.uniform(0,2*pi); q=math.sqrt(r_.uniform(0,1)); x,z=math.sin(a)*q*1.02,math.cos(a)*q*.78; y=max(0,(.47*math.sqrt(max(0,1-q*q*.94))))+.01; g.torna((x+.1*q,y,z),[(.0001,0),(.072,0),(.072,.020),(.0001,.020)],9,r=(r_.uniform(-.6,.6),0,r_.uniform(-.6,.6)),doku='duz',renk=AL*r_.uniform(.85,1.25))
for x,z,k in((-.3,.35,0xd81a3a),(.35,.45,0x2a8ae8),(.1,.05,0x2ab860),(-.55,-.05,0xa04ae0)): g.torna((x,.36-abs(x)*.2,z),[(.0001,-.06),(.075,.02),(.05,.06),(.0001,.06)],7,r=(.5,0,.3),doku='duz',renk=hx(k)*1.3)
g.torna((-.62,.18,.30),[(.13,0),(.05,.05),(.035,.16),(.14,.26),(.155,.42),(.13,.42),(.12,.28),(.0001,.2)],12,r=(0,0,.35),doku='duz',renk=AL*1.15)
# mangal
g=yeni('ey_mangal'); g.torna((0,0,0),[(.24,0),(.24,.06),(.09,.14),(.07,.95),(.13,1.02),(.34,1.16),(.38,1.30),(.32,1.30),(.0001,1.18)],14,doku='duz',renk=hx(0x4a3a38)); g.halka((0,1.30,0),.365,.030,20,5,doku='duz',renk=AL); g.halka((0,.56,0),.10,.03,14,5,doku='duz',renk=AL)
for i in range(7): a=i*.9; g.silindir((math.sin(a)*.20,1.20,math.cos(a)*.20),(math.sin(a+2.4)*.10,1.42,math.cos(a+2.4)*.10),.05,.035,n=6,doku='duz',renk=hx(0x3a2218))
cikis(L,'/home/claude/work/liman3d/ejyuva')
