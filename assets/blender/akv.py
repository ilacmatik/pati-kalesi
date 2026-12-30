# v184: akvaryumun içi: kum, kedi kalesi, kökler, yosunlar, resif ve 12 süs (taban y=0, yüzü +z)
from canli import *
q=np.random.default_rng(61); L=[]
def yeni(ad): g=Ag(ad); L.append(g); return g
KUMR=hx(0xf0d49a); TAS=hx(0xb8b4a0); TASK=hx(0x9aa08c); YOS=hx(0x6aa83a); YOS2=hx(0x2f7a46); AHS=hx(0x8a5a38); BR=hx(0x5aa890); PAS=hx(0xb87848)
def pati(g,x,y,z,o,k,doku='duz',dz=.02):
    for dx,dy,rx,ry in((0,-.10,.20,.16),(-.22,.10,.07,.09),(-.08,.21,.07,.10),(.08,.21,.07,.10),(.22,.10,.07,.09)): top(g,(x+dx*o,y+dy*o,z),1,doku,k,8,5,s=(rx*o,ry*o,dz))
def tup(g,P,R,n=8,doku='duz',renk=BEYAZ,kap=True):
    P=[A(*p) for p in P]; [g.silindir(a,b,r1,r2,n=n,doku=doku,renk=renk,kapak=False) for a,b,r1,r2 in zip(P[:-1],P[1:],R[:-1],R[1:])]; [top(g,p,r*1.0,doku,renk,n,4) for p,r in zip(P[1:-1],R[1:-1])]
    if kap: top(g,P[-1],R[-1]*1.05,doku,renk,n,5)
# ---- kum
g=yeni('ak_kum'); f=lambda x,z:.07*math.sin(z*3.1+math.sin(x*.9)*1.4)+.05*math.sin(x*1.7+z*.6)+.10*max(0,(-z-3)*.35)
g.yuzey(lambda u,v:((u-.5)*26,f((u-.5)*26,5-14*v)-.05,5-14*v),52,44,'kum',KUMR,0,uv=lambda a,b:((a*9)%1 if False else abs((a*9)%2-1),abs((b*6)%2-1)))
for _ in range(46): x,z=q.uniform(-7,7),q.uniform(-6,3); r=q.uniform(.05,.15); kaya(g,(x,f(x,z)-.02,z),r,(1,.6,1),TAS*q.uniform(.8,1.2),0,7,5,q)
for _ in range(12): x,z=q.uniform(-4,4),q.uniform(-3,2.5); y=f(x,z)-.03; [top(g,(x+math.sin(a)*.09,y+.03,z+math.cos(a)*.09),1,renk=hx(0xf08a5a),n=6,m=4,s=(.045,.028,.10),R=(0,a,0)) for a in np.arange(0,6.2,2*pi/5)] if _%2 else [top(g,(x,y+.05,z),1,renk=hx(0xf6c8b8)*(1 if i%2 else .85),n=6,m=4,s=(.02,.05,.10),R=(0,(i-2)*.32,0)) for i in range(5)]
# ---- kedi kalesi (eski resimdeki gibi)
g=yeni('ak_kale')
def kule(x,z,r,h,kulak=True):
    g.torna((x,0,z),[(r*1.18,0),(r*1.08,.16),(r,.24),(r,h),(r*1.2,h+.10),(r*1.2,h+.34),(r*1.05,h+.34),(r*1.05,h+.2),(.001,h+.2)],18,doku='tas',renk=TAS*1.45,ux=3,uy=2)
    [g.kutu((x+math.sin(a)*r*1.13,h+.42,z+math.cos(a)*r*1.13),(.17,.18,.12),r=(0,a,0),doku='tas',renk=TAS*1.3,pah=.02) for a in np.arange(0,6.2,pi/4)]
    if kulak: [g.torna((x+s*r*.72,h+.42,z+r*.25),[(r*.42,0),(.001,r*1.0)],4,r=(0,pi/4,-s*.18),doku='tas',renk=TAS*1.25) for s in(-1,1)]
    top(g,(x,h+.36,z),1,'yosun',YOS,10,5,s=(r*.95,.12,r*.95))
def pencere(x,y,z,o=1,isik=True): g.kutu((x,y,z),(.24*o,.36*o,.05),doku='duz',renk=hx(0xffb84a) if isik else hx(0x1a2a34),pah=.02,mat=1 if isik else 0); g.halka((x,y+.16*o,z+.01),.13*o,.035*o,12,5,rot_=(pi/2,0,0),doku='tas',renk=TAS*1.4)
kule(-1.05,0,.44,1.75); kule(.95,-.25,.56,3.0); g.kutu((-.05,.72,-.05),(1.7,1.44,.6),doku='tas',renk=TAS*1.35,pah=.02,olcek=1.0); [g.kutu((x,1.54,.18),(.20,.20,.14),doku='tas',renk=TAS*1.3,pah=.02) for x in(-.55,-.2,.15,.5)]; g.kutu((-.1,1.9,-.45),(1.1,1.0,.6),doku='tas',renk=TAS*1.25,pah=.02); [g.kutu((x,2.5,-.2),(.20,.20,.14),doku='tas',renk=TAS*1.3,pah=.02) for x in(-.5,-.1,.3)]
g.kutu((-.1,.42,.27),(.62,.84,.06),doku='duz',renk=hx(0x142028),pah=.02); [g.kutu((-.1+math.sin(a)*.40,.80+math.cos(a)*.40,.30),(.17,.15,.14),r=(0,0,-a),doku='tas',renk=TAS*1.5,pah=.02) for a in np.linspace(-1.57,1.57,8)]; [g.kutu((-.1+s*.40,.38,.30),(.17,.76,.14),doku='tas',renk=TAS*1.45,pah=.02) for s in(-1,1)]; pati(g,-.1,1.32,.27,.42,TAS*1.7,'tas',.03)
for x,y,z,o in((-1.05,1.25,.44,1),(.95,1.05,.32,1),(.95,2.35,.32,1.1),(-.25,2.0,-.13,.9)): pencere(x,y,z,o)
for i in range(8): a=.2+i*.19; g.kutu((1.05+math.sin(a)*.95-.25,.08+i*.13,.75+math.cos(a)*.35-.3),(.52,.16+i*.0,.42),r=(0,a*.7,0),doku='tas',renk=TAS*1.35,pah=.02)
[yaprakTopu(g,(x,y,z),r,YOS2,YOS,q,8,n=7,m=5) for x,y,z,r in((-1.4,.15,.35,.26),(.45,1.52,.2,.16),(1.45,.2,.3,.30),(-.7,1.48,.15,.15),(1.35,1.9,.15,.17),(.5,.1,.45,.2))]
# ---- kök dal (sol taraf, sağ için aynalanır)
g=yeni('ak_kok')
tup(g,[(-.9,-.1,.2),(-.55,.7,0),(-.75,1.7,-.2),(-.45,2.6,-.2),(-.75,3.5,-.3)],[.50,.36,.27,.20,.07],10,'kabuk',AHS*1.5); tup(g,[(-.5,2.45,-.2),(.05,2.9,0),(.55,2.85,.1),(.95,3.1,.1)],[.17,.12,.08,.03],8,'kabuk',AHS*1.5); tup(g,[(-.72,1.6,-.2),(-1.2,2.2,.1),(-1.3,2.9,0)],[.18,.11,.03],8,'kabuk',AHS*1.5)
tup(g,[(-.65,.5,.1),(-.1,.32,.5),(.45,.16,.75),(1.0,-.02,.8)],[.26,.17,.11,.05],8,'kabuk',AHS*1.4); tup(g,[(-.8,.35,.2),(-.6,.16,.9),(-.35,.0,1.3)],[.24,.14,.06],8,'kabuk',AHS*1.4); tup(g,[(-.5,.6,-.1),(.05,.3,-.5),(.5,.0,-.7)],[.2,.13,.05],8,'kabuk',AHS*1.4)
[yaprakTopu(g,(x,y,z),r,YOS2,YOS*1.2,q,12,s=(1.3,.6,1.1),n=8,m=5) for x,y,z,r in((-.6,.85,.1,.36),(-.2,.42,.45,.22),(-.62,1.95,-.1,.24),(-.35,2.72,-.1,.20),(.3,2.98,.05,.15),(-.9,.2,.5,.34),(-1.25,2.35,.1,.15))]
[tup(g,[(x,y,z),(x+.04,y-.25,z+.02),(x-.02,y-.5,z)],[.018,.014,.006],5,'duz',YOS) for x,y,z in((.2,2.85,.05),(.5,2.8,.1),(-.1,2.75,0))]
# ---- yosunlar: hepsi kökten yukarı, sallanma oyunda
def serit(g,x,z,h,w,k0,k1,faz,n=9,a=0): # kıvrımlı uzun yaprak
    o=len(g.V); c,s=math.cos(a),math.sin(a)
    def p(u,v): d=(u-.5)*w*math.sin(min(1,v*1.15+.12)*pi)**.6*2; e=.22*h*.25*math.sin(v*5+faz); return x+c*d+e*c,h*v,z-s*d+e*s+.05*math.sin(v*6+faz)
    g.yuzey(p,2,n,'yaprak',BEYAZ,2); v=np.array(g.V[-1]); t=np.clip(v[:,1]/h,0,1)[:,None]; g.C[o]=k0*(1-t)+k1*t
g=yeni('ak_yosun1'); [serit(g,q.uniform(-.22,.22),q.uniform(-.18,.18),h,.13,YOS2*.8,hx(0xa8e04a),i*1.3,10,i*.9) for i,h in enumerate((2.6,2.1,3.0,1.6,2.35,1.2))]
g=yeni('ak_yosun2')
for i,(x,z,h) in enumerate(((0,0,2.7),(.22,.12,1.9),(-.2,.08,1.4))):
    P=[(x+.10*math.sin(t*3+i),h*t,z+.06*math.sin(t*4+i)) for t in np.linspace(0,1,7)]; tup(g,P,[.028]*6+[.012],5,'duz',YOS2)
    for j in range(int(h*7)): t=(j+1)/(h*7+1); c=A(x+.10*math.sin(t*3+i),h*t,z+.06*math.sin(t*4+i)); l=.27*(1-.5*t); [top(g,c+A(s*l*.55,l*.35,.02),1,'yaprak',YOS2*(1-t)+hx(0xb8dc4a)*t,6,4,s=(l*.55,.055,.018),R=(0,0,s*.6)) for s in(-1,1)]
g=yeni('ak_yosun3'); [serit(g,math.sin(i*2.4)*.05*i**.5,math.cos(i*2.4)*.05*i**.5,.45+.35*q.random(),.055,YOS2,hx(0x9adf50),i,4,i*2.4) for i in range(16)]
g=yeni('ak_yosun4')
for i in range(5):
    a=i*1.26; P=[(math.sin(a)*.32*t**1.3,(.95+.15*(i%3))*t,math.cos(a)*.32*t**1.3) for t in np.linspace(0,1,5)]; tup(g,P,[.03,.025,.02,.016,.01],5,'duz',hx(0x9a2a3a)); [top(g,A(*P[j])+A(math.cos(a+s)*.10,.05,math.sin(a+s)*.10),1,'yaprak',hx(0xe0486a)*(.8+.1*j),6,4,s=(.12,.05,.02),R=(0,-a-s,.5)) for j in range(1,5) for s in(0,pi)]
for i,(r,s) in enumerate(((.62,(1.2,.75,1)),(.42,(1,.8,1.1)),(.30,(1.2,.7,1)))): g=yeni('ak_kaya%d'%(i+1)); kaya(g,(0,r*.35,0),r,s,TAS*1.15,.5,11,7,q); kaya(g,(r*.9,r*.2,r*.3),r*.5,s,TASK*1.2,.6,9,6,q); kaya(g,(-r*.8,r*.14,r*.45),r*.36,s,TAS,.2,8,5,q)
g=yeni('ak_blok'); g.kutu((0,.2,0),(1.0,.36,.55),r=(.1,.3,.12),doku='tas',renk=TAS*1.4,pah=.04); pati(g,.08,.34,.30,.5,TASK*.9,'tas',.03)
# ---- mercanlar
def dalM(g,p,yon,r,l,k,n,uc): # dallanan mercan
    e=A(*p)+A(*yon)*l; g.silindir(p,e,r,r*.72,n=7,doku='kum',renk=k,kapak=False)
    if n==0: top(g,e,r*.95,'duz',uc,7,5); return
    top(g,e,r*.74,'kum',k,7,4)
    for i in range(2 if n<3 else 3): a=q.uniform(0,6.28); d=A(*yon)*.9+A(math.sin(a)*.62,.32,math.cos(a)*.5); dalM(g,e,d/np.linalg.norm(d),r*.72,l*q.uniform(.7,.9),k,n-1,uc)
g=yeni('as_mercan'); TUR_=hx(0xff7a2a); [dalM(g,(x,-.03,z),A(dx,1,dz)/np.linalg.norm(A(dx,1,dz)),.10,.42,TUR_*1.2,3,hx(0xffe0b0)) for x,z,dx,dz in((0,0,0,0),(-.18,.06,-.6,.2),(.18,.0,.6,.1))]; kaya(g,(0,.0,0),.30,(1.2,.5,1),TASK,.3,9,5,q)
g=yeni('as_yelpaze'); KY=hx(0xe8305a)
def yel(p,a,r,l,n):
    e=A(p[0]+math.sin(a)*l,p[1]+math.cos(a)*l,p[2]+q.uniform(-.02,.02)); g.silindir(p,e,r,r*.8,n=5,doku='duz',renk=KY*(.9+.12*n%3),kapak=False)
    if n: [yel(e,a+d*q.uniform(.7,1.2),r*.78,l*.86,n-1) for d in(-.42,.42)]
    else: top(g,e,r*1.1,renk=hx(0xff9ab0),n=5,m=4)
yel((0,.0,0),0,.055,.30,5); yel((-.05,.05,.04),-.75,.045,.26,4); yel((.05,.05,.04),.75,.045,.26,4); kaya(g,(0,.0,0),.24,(1.2,.55,1),TASK,.3,9,5,q)
g=yeni('as_beyin'); SR=hx(0xf6c832)
for x,z,r in((0,0,.52),(.62,.18,.30),(-.52,.24,.25)):
    n,m=30,16; boz=lambda v:1+.045*np.sin(9*v[:,0]+4*np.sin(5*v[:,2]))*np.sin(9*v[:,1]+4*np.sin(5*v[:,0])); o=len(g.V); top(g,(x,r*.42,z),1,'kum',SR,n,m,s=(r,r*.78,r),boz=boz); v=np.array(kure(n,m)); w=np.sin(9*v[:,0]+4*np.sin(5*v[:,2]))*np.sin(9*v[:,1]+4*np.sin(5*v[:,0])); g.C[o]=SR*1.25*(.62+.38*np.clip(w*2+.4,0,1))[:,None]
g=yeni('as_sunger'); MR=hx(0xa85ae0)
for x,z,h,r,dx in((0,0,1.25,.17,0),(-.26,.1,.85,.14,-.12),(.27,.06,.95,.15,.12),(.1,.26,.58,.12,.05),(-.12,-.2,1.0,.13,-.05)): g.torna((x,-.02,z),[(r*.7,0),(r*.9,h*.3),(r,h*.7),(r*1.15,h*.96),(r*1.08,h),(r*.75,h*.98),(r*.6,h*.7),(.001,h*.66)],14,r=(0,0,-dx),doku='kum',renk=MR*1.3,keskin=False); [top(g,(x+dx*h*t*1.0+math.sin(a)*r*.98,h*t,z+math.cos(a)*r*.98),.022,renk=MR*.5,n=5,m=3) for a,t in[(q.uniform(0,6.28),q.uniform(.2,.85)) for _ in range(9)]]
kaya(g,(0,.0,0),.30,(1.4,.45,1.2),TASK,.3,9,5,q)
# ---- süsler
g=yeni('as_gemi') # batık gemi, yana yatmış
with yerde(g,(0,.55,0),.35,1,-.10,.30):
    prof=lambda t:(.92*math.sin(min(1,(t*.95+.05)*1.25)*pi/2)*(1-.25*max(0,t-.75)*4))
    for s in(-1,1):
        for j in range(6):
            for i in range(11):
                if (j,i) in((3,4),(3,5),(2,5),(4,8)) and s>0: continue
                t0,t1=i/11,(i+1)/11; y0,y1=-.55+j*.24,-.55+(j+1)*.24; w=lambda t,y:prof(t)*(.35+.65*math.sin(min(1,(y+.6)/1.1)*pi/2)); X=lambda t:2.3-4.6*t; sh=lambda t:.42*max(0,.35-t)**1.3*3
                P=[(X(t0),y0+sh(t0),s*w(t0,y0)),(X(t1),y0+sh(t1),s*w(t1,y0)),(X(t1),y1-.02+sh(t1),s*w(t1,y1)),(X(t0),y1-.02+sh(t0),s*w(t0,y1))]; g.ek(P,[(0,.2,s)]*4,[(0,0),(1,0),(1,.3),(0,.3)],[(0,2,1),(0,3,2)] if s>0 else [(0,1,2),(0,2,3)],'tahta',AHS*2.1*q.uniform(.8,1.1),2)
    g.yuzey(lambda u,v:(2.0-3.9*u,.62,(v-.5)*1.7*prof(u*.9+.05)),12,3,'tahta',AHS*1.9,2); g.kutu((-1.75,1.05,0),(1.0,.85,1.25),doku='tahta',renk=AHS*1.9,pah=.04); g.kutu((-1.75,1.52,0),(1.15,.09,1.4),doku='tahta',renk=AHS*2.4,pah=.03); [g.kutu((-1.75+x,1.08,.64),(.26,.30,.04),doku='duz',renk=hx(0x9af0d8),mat=1,pah=.02) for x in(-.25,.25)]
    tup(g,[(.55,.6,0),(.55,2.0,0),(.62,2.9,0)],[.10,.085,.06],8,'tahta',AHS*1.9); g.silindir((.55,2.15,-.95),(.58,2.15,.95),.045,n=7,doku='tahta',renk=AHS*2); tup(g,[(-.75,.6,0),(-.75,1.55,0)],[.09,.08],8,'tahta',AHS*1.9); g.torna((-.75,1.52,0),[(.08,0),(.05,.14),(.001,.2)],7,doku='tahta',renk=AHS*1.5)
    g.yuzey(lambda u,v:(.50-.10*math.sin(u*pi)-.12*v,2.12-v*1.05*(1-.35*abs(math.sin(u*9))),(u-.5)*1.7),14,5,'kumas',hx(0xd8d0b8)*.9,2); tup(g,[(2.2,.95,0),(2.95,1.35,0)],[.075,.04],7,'tahta',AHS*1.9); [g.ip((.6,2.75,0),(x,.7,s*.8),.10,.014,6,'halat') for x,s in((1.6,1),(-.4,1),(1.6,-1))]
[yaprakTopu(g,(x,y,z),r,YOS2,YOS,q,12,s=(1.3,.6,1.2),n=8,m=5) for x,y,z,r in((-1.6,.2,.9,.34),(1.2,.15,.85,.30),(.1,1.3,.55,.22))]; [kaya(g,(x,.05,z),r,(1.2,.6,1),TASK*1.1,.4,8,5,q) for x,z,r in((-.4,1.05,.26),(1.9,.7,.22),(-2.3,.7,.3))]
g=yeni('as_sandik'); 
with yerde(g,(0,0,0),-.35,1): g.kutu((0,.26,0),(.92,.50,.58),doku='tahta',renk=AHS*2.2,pah=.03); [g.kutu((x,.26,.0),(.08,.53,.62),doku='altin',pah=.015) for x in(-.36,.36)]; g.kutu((0,.50,.0),(.96,.06,.62),doku='altin',pah=.015); [top(g,(q.uniform(-.36,.36),.54+q.uniform(0,.10),q.uniform(-.2,.2)),1,'altin',BEYAZ,8,4,s=(.075,.028,.075),R=(q.uniform(-.6,.6),0,q.uniform(-.6,.6))) for _ in range(26)]; [top(g,(x,.62,z),.05,'kristal',k,6,4,mat=1) for x,z,k in((-.2,.12,hx(0xff4a6a)),(.18,.1,hx(0x4ad0ff)),(0,-.05,hx(0x6af08a)))]
g=yeni('as_kapak') # sandığın kapağı, menteşesi (0,0,0)
def yarim(u,v): a=u*pi; return ((v-.5)*.92,.30*math.sin(a),.29+.29*math.cos(a))
g.yuzey(yarim,10,1,'tahta',AHS*2.2,2); [g.ek([(s*.46,0,.0)]+[(s*.46,.30*math.sin(t*pi/8),.29+.29*math.cos(t*pi/8)) for t in range(9)],[(s,0,0)]*10,[(.5,.5)]*10,[(0,i,i+1) for i in range(1,9)],'tahta',AHS*2,2) for s in(-1,1)]; [g.yuzey(lambda u,v,x=x:(x+(v-.5)*.09,.312*math.sin(u*pi),.29+.302*math.cos(u*pi)),10,1,'altin',BEYAZ,2) for x in(-.36,.36)]; g.kutu((0,.0,.60),(.18,.20,.05),doku='altin',pah=.02)
g=yeni('as_amfora')
with yerde(g,(0,.30,0),.5,1,0,1.05): g.torna((0,-.72,0),[(.001,0),(.08,.02),(.10,.08),(.24,.34),(.36,.72),(.32,1.02),(.15,1.18),(.14,1.36),(.21,1.42),(.20,1.46),(.13,1.44),(.11,1.2),(.001,1.0)],20,doku='siva',renk=hx(0xe08a54)*1.1,ux=3,keskin=False); [tup(g,[(s*.13,.60,0),(s*.32,.62,0),(s*.36,.42,0),(s*.30,.22,0)],[.04]*4,6,'siva',hx(0xd07a48)) for s in(-1,1)]; [g.halka((0,y,0),r,.018,20,4,rot_=(0,0,0),doku='duz',renk=hx(0x6a3018)) for y,r in((.10,.35),(-.18,.32))]; pati(g,0,-.03,.355,.55,hx(0x6a3018),'duz',.02)
[kaya(g,(x,.0,z),r,(1.2,.5,1),TASK,.3,8,5,q) for x,z,r in((-.4,.25,.16),(.5,-.1,.2))]
g=yeni('as_dalgic'); g.torna((0,-.02,0),[(.44,0),(.52,.05),(.50,.14),(.36,.22),(.33,.26)],24,doku='altin',renk=PAS*1.4,keskin=False); top(g,(0,.62,0),1,'altin',PAS*1.45,24,14,s=(.44,.46,.44)); [ (g.torna(tuple(A(0,.62,0)+d*.38),[(.21,0),(.23,.03),(.23,.10),(.18,.11),(.17,.06),(.001,.05)],18,r=r,doku='altin'),[g.silindir(A(0,.62,0)+d*.47+u*.17,A(0,.62,0)+d*.47-u*.17,.015,n=5,doku='altin') for u in(A(0,1,0),np.cross(d,A(0,1,0)))]) for d,r in((A(0,0,1),(pi/2,0,0)),(A(.94,0,.34),(pi/2,0,-1.22)),(A(-.94,0,.34),(pi/2,0,1.22)))]; g.torna((0,1.05,0),[(.10,0),(.08,.08),(.10,.12),(.001,.13)],12,doku='altin'); [top(g,(math.sin(a)*.47,.10,math.cos(a)*.47),.035,'altin',n=6,m=4) for a in np.arange(0,6.2,pi/5)]; [g.torna((s*.13,1.02,0),[(.12,0),(.001,.24)],4,r=(0,pi/4,-s*.3),doku='altin',renk=PAS*1.4) for s in(-1,1)]; yaprakTopu(g,(.42,.05,.2),.18,YOS2,YOS,q,9,n=7,m=5)
g=yeni('as_heykel'); MR2=hx(0xc8d0c0); g.kutu((0,.12,0),(.95,.26,.85),doku='tas',renk=TAS*1.4,pah=.04); g.kutu((0,.32,0),(.78,.18,.70),doku='tas',renk=TAS*1.5,pah=.03)
with yerde(g,(0,.40,0),0,1.35):
    yont(g,[('e',(0,.36,0),(.24,.34,.26)),('e',(0,.18,.06),(.29,.18,.30)),('e',(0,.80,.06),(.26,.23,.22)),('e',(0,.74,.25),(.11,.08,.08)),('k',(.10,.45,.16),(.10,.05,.26),.085,.08),('k',(-.10,.45,.16),(-.10,.05,.26),.085,.08),('k',(.14,.92,.05),(.20,1.14,.04),.10,.01),('k',(-.14,.92,.05),(-.20,1.14,.04),.10,.01),('k',(.10,.08,-.24),(.36,.20,-.1),.07,.05),('k',(.36,.20,-.1),(.28,.12,.24),.06,.05)],MR2,1500,.05,.03,doku='tas',S=.7); [top(g,(s*.10,.83,.262),1,renk=hx(0x6affe0),n=8,m=5,s=(.034,.045,.016),mat=1) for s in(-1,1)]; g.torna((0,.62,.04),[(.20,0),(.225,.03),(.20,.06)],14,doku='altin')
[yaprakTopu(g,(x,y,z),r,YOS2,YOS,q,9,s=(1.3,.6,1.2),n=7,m=5) for x,y,z,r in((-.42,.3,.3,.18),(.40,.06,.42,.2),(-.05,1.62,-.05,.13))]
g=yeni('as_sutun')
def sutun(x,z,h,kir): g.kutu((x,.09,z),(.62,.18,.62),doku='siva',renk=TAS*1.6,pah=.03); g.torna((x,.16,z),[(.26,0),(.27,.08),(.21,.14),(.19,h)]+([(.001,h+.08)] if kir else [(.27,h+.08),(.27,h+.16),(.001,h+.16)]),16,doku='siva',renk=TAS*1.65,ux=3); [g.silindir((x+math.sin(a)*.205,.32,z+math.cos(a)*.205),(x+math.sin(a)*.19,.14+h,z+math.cos(a)*.19),.02,n=4,doku='siva',renk=TAS*1.35,kapak=False) for a in np.arange(0,6.2,pi/5)]
sutun(-.62,0,2.3,False); sutun(.62,-.1,1.5,True); g.kutu((-.4,2.66,-.02),(1.05,.22,.56),r=(0,0,-.06),doku='siva',renk=TAS*1.6,pah=.03)
with yerde(g,(.35,.20,.62),.5,1,0,pi/2): g.torna((0,-.5,0),[(.001,0),(.19,.0),(.19,.9),(.27,.98),(.001,.99)],14,doku='siva',renk=TAS*1.6,ux=3)
[yaprakTopu(g,(x,y,z),r,YOS2,YOS,q,9,s=(1.3,.6,1.2),n=7,m=5) for x,y,z,r in((-.75,2.8,.1,.22),(.62,1.66,-.1,.18),(-.9,.15,.3,.2))]
g=yeni('as_kemer'); P=[(-.95,.0,0),(-.90,.8,0),(-.55,1.45,0),(0,1.68,0),(.55,1.42,0),(.88,.75,0),(1.0,.0,0)]
for i in range(len(P)-1):
    for t in(0,.5): c=A(*P[i])*(1-t)+A(*P[i+1])*t; kaya(g,c+A(0,.05,q.uniform(-.06,.06)),q.uniform(.34,.44),(1,.95,1),TAS*1.15*q.uniform(.9,1.1),.55,11,7,q)
[yaprakTopu(g,(x,y,z),r,YOS2,YOS*1.1,q,12,s=(1.3,.6,1.2),n=8,m=5) for x,y,z,r in((-.2,1.98,.1,.30),(.6,1.72,.1,.24),(-.9,1.0,.25,.2),(1.0,.4,.3,.24))]
g=yeni('as_capa')
with yerde(g,(0,.75,0),.3,1,-.12,.42): g.silindir((0,-.72,0),(0,.78,0),.075,n=9,doku='metal',renk=PAS*1.6); g.halka((0,.94,0),.16,.042,16,6,rot_=(pi/2,0,0),doku='metal',renk=PAS*1.6); g.kutu((0,.60,0),(.86,.11,.11),doku='metal',renk=PAS*1.6,pah=.02); P=[(math.sin(a)*.72,-.06-math.cos(a)*.68,0) for a in np.linspace(-1.35,1.35,11)]; [g.silindir(a,b,.078,n=8,doku='metal',renk=PAS*1.6,kapak=False) for a,b in zip(P[:-1],P[1:])]; [g.torna(P[i],[(.16,0),(.001,.26)],4,r=(0,0,-d*.35),doku='metal',renk=PAS*1.6) for i,d in((0,-1),(10,1))]
P=[(.35,1.25,.0),(.75,.7,.15),(.9,.15,.3),(.5,.06,.55),(0,.06,.6),(-.5,.06,.5)]; 
for a,b in zip(P[:-1],P[1:]):
    a,b=A(*a),A(*b); n=max(2,int(np.linalg.norm(b-a)/.12)); [top(g,a+(b-a)*i/n,1,'metal',PAS*1.4,7,5,s=(.07,.04,.05) if i%2 else (.05,.05,.03)) for i in range(n)]
# ---- tuzlu su: resif
g=yeni('ak_resif')
for x,y,z,r in((-2.5,.3,-3.6,1.1),(-1.4,.2,-4.6,1.0),(0,.1,-5.2,1.2),(1.5,.25,-4.7,1.1),(2.6,.35,-3.7,1.15),(-3.6,.9,-4.4,1.5),(3.7,1.0,-4.6,1.6),(-2.9,1.4,-4.6,1.0),(2.9,1.6,-4.9,1.05),(-5.5,.8,-4.2,1.8),(5.6,.9,-4.3,1.8)): kaya(g,(x,y,z),r,(1,.85,.9),hx(0xb898b8),.0,13,8,q)
RK=[hx(0xff6a8a),hx(0xffa83a),hx(0xb86af0),hx(0x4ad0c0),hx(0xffe05a),hx(0xff8ac8)]
def tabla(x,y,z,r,k): g.torna((x,y,z),[(r*.16,-.35),(r*.2,-.1),(r,.0),(r*1.04,.05),(r*.9,.08),(.001,.05)],20,doku='kum',renk=k*1.15,keskin=False)
def dugme(x,y,z,r,k): [top(g,(x+math.sin(i*2.4)*r*.35*i**.5*.5,y+q.uniform(0,.05),z+math.cos(i*2.4)*r*.35*i**.5*.5),r*.3,'kum',k*q.uniform(.9,1.25),7,5) for i in range(10)]
for i,(x,y,z,r) in enumerate(((-2.4,1.35,-3.0,.55),(2.5,1.45,-3.1,.6),(-1.2,1.15,-4.0,.45),(1.35,1.3,-4.1,.5),(-3.3,2.3,-4.0,.6),(3.4,2.5,-4.1,.65))): tabla(x,y,z,r,RK[i%6])
for i,(x,y,z,r) in enumerate(((-1.8,.95,-3.4,.4),(1.9,1.0,-3.5,.4),(.1,1.15,-4.4,.5),(-.7,.9,-4.3,.35),(.8,1.0,-4.4,.38),(-2.9,.9,-2.9,.36),(3.0,1.0,-2.9,.4))): dugme(x,y,z,r,RK[(i+2)%6])
for i,(x,y,z) in enumerate(((-2.0,1.05,-3.6),(2.1,1.1,-3.7),(-.2,1.1,-4.9),(3.0,1.7,-4.2),(-3.0,1.7,-4.0))): [dalM(g,(x+dx*.2,y-.05,z),A(dx,1,.1)/np.linalg.norm(A(dx,1,.1)),.075,.34,RK[(i+4)%6]*1.1,2,BEYAZ) for dx in(-.5,0,.5)]
g=yeni('ak_anemon'); kaya(g,(0,.02,0),.34,(1.2,.6,1),hx(0xb898b8),0,10,6,q)
for i in range(34): a=i*2.4; r=.055*i**.5; c=A(math.sin(a)*r,.14,math.cos(a)*r); d=A(math.sin(a)*r*1.3,.46+.1*q.random(),math.cos(a)*r*1.3); m=(c+d)/2+A(0,.03,0); tup(g,[c,m,d],[.036,.034,.030],6,'duz',hx(0xe86ab8)*(.9+.2*q.random()),False); top(g,d,.046,renk=hx(0xffd0f0),n=6,m=5)
# ---- otomatik yemlik
g=yeni('as_yemlik'); g.kutu((0,.16,0),(.86,.30,.60),doku='metal',renk=hx(0xf4f6fa)*1.2,pah=.08); g.kutu((0,.16,.29),(.40,.18,.06),doku='duz',renk=hx(0x1a3040),pah=.03); [g.kutu((x,.16,.325),(.05,.10,.02),doku='duz',renk=hx(0x6affb0),mat=1,pah=.01) for x in(-.10,0,.10)]; g.torna((0,.31,0),[(.30,0),(.33,.05),(.33,.62),(.30,.66),(.001,.66)],20,doku='kristal',renk=hx(0xd8f4ff)); [top(g,(math.sin(i*2.4)*.055*i**.5,.38+.045*(i//5),math.cos(i*2.4)*.055*i**.5),.05,renk=[hx(0xe05a3a),hx(0xf0b030),hx(0x5aa84a)][i%3],n=6,m=4) for i in range(26)]; g.torna((0,.96,0),[(.36,0),(.38,.05),(.30,.14),(.08,.17),(.08,.24),(.001,.26)],20,doku='boyali',renk=hx(0xff8a3a)); pati(g,0,.70,.335,.62,hx(0xff8a3a),'duz',.02); g.silindir((0,.04,.0),(0,-.12,.0),.12,.07,n=12,doku='metal')
cikis(L,'/home/claude/work/liman3d/akv')
