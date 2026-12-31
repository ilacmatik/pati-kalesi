# v190: turist gemisi (kedi krallığının kendi gemisi), turist iskelesi, gemi merdiveni ve turist kediler
import kedi
from kedi import *
L=kedi.L; L.clear(); KUC[0]=.72; q=np.random.default_rng(19)
BYZ,LCV,KRMZ,TRNC,CAMR,ALTN,TEAK=hx(0xffffff),hx(0x1d3f7a),hx(0xd9343c),hx(0xff8a1e),hx(0x2a4a72),hx(0xffd070),hx(0xe8b070)
def yeni(ad): g=Ag(ad); L.append(g); return g
# ================= gemi: burnu +z, boyu 17, su çizgisi y=0
g=yeni('cruise'); LB,W=17.0,4.3; Z0=-LB/2
def en(t): return 1.0 if t<.62 else max(.02,math.cos((t-.62)/.38*pi/2)**.62) if t<1 else .02
def ark(t): return .93+.07*min(1,t/.08)
def bor(t,v): # borda: t boy, v yükseklik (0 su altı, 1 güverte)
    y=-.45+(2.35+.75*max(0,(t-.62)/.38)**2)*v; dar=.80+.20*min(1,v*1.4)**.8 if t<.62 else (.80-.42*(t-.62)/.38)+(.20+.42*(t-.62)/.38)*v**.9; return en(t)*ark(t)*W/2*dar,y,Z0+LB*t*(1 if v>=1 else 1-.045*(1-v)*max(0,(t-.6)/.4))
N=30
for s in(-1,1):
    for v0,v1,c in((0,.26,KRMZ),(.26,.33,BYZ),(.33,.74,LCV),(.74,.79,ALTN),(.79,1.0,BYZ)):
        f=lambda u,v,s=s,v0=v0,v1=v1:(lambda p:(s*p[0],p[1],p[2]))(bor(u if s>0 else 1-u,v0+(v1-v0)*v))
        p=A(*f(.5,.5)); n=np.cross(A(*f(.501,.5))-p,A(*f(.5,.501))-p); ff=f if n[0]*s>0 else (lambda u,v:f(1-u,v)); g.yuzey(ff,N,2,'duz',c,0)
    # lombozlar ve altın pati
    for i in range(20): t=.05+i*.036; x,y,z=bor(t,.60); g.torna((s*(x+.005),y,z),[(.075,0),(.075,.02),(.001,.022)],8,r=(0,0,-s*pi/2),doku='duz',renk=hx(0xffe6a0),mat=1)
    for dy,dz,ry,rz in((-.05,0,.15,.19),(.14,-.18,.085,.06),(.22,-.065,.09,.06),(.22,.065,.09,.06),(.14,.18,.085,.06)): x,y,z=bor(.835,.60); top(g,(s*(x+.06-.0*dz),y+dy*.95,z+dz*1.0),1,'altin',ALTN*1.1,8,5,s=(.05,ry*.95,rz),R=(0,-s*.42,0))
g.yuzey(lambda u,v:((u*2-1)*bor(0,v)[0],bor(0,v)[1],Z0),6,4,'duz',LCV,2) # kıç aynası
def guv(t0,t1,y,c,doku='guverte',ic=.97): g.yuzey(lambda u,v:((v*2-1)*en(t0+(t1-t0)*u)*ark(t0+(t1-t0)*u)*W/2*ic,y+.75*max(0,(t0+(t1-t0)*u-.62)/.38)**2,Z0+LB*(t0+(t1-t0)*u)),14,3,doku,c,2)
guv(0,.99,1.88,TEAK)
# üst katlar: önü yuvarlak döşemeler, camlar ve balkonlar
def levha(z0,z1,w,y,h,c,doku='duz',on=1.0,ark_=.25,mat=0): # önü yarım elips döşeme
    P=[(-w/2+ark_*.6,z0),(-w/2,z0+ark_)]+[(-w/2*math.cos(a),z1-on+math.sin(a)*on) for a in np.linspace(0,pi,13)]+[(w/2,z0+ark_),(w/2-ark_*.6,z0)]; m=len(P); V=[];Nn=[];F=[]
    for i in range(m):
        a,b=A(*P[i]),A(*P[(i+1)%m]); d=b-a; n=A(-d[1],0,d[0]); n/=np.linalg.norm(n); k=len(V); V+=[(a[0],y,a[1]),(b[0],y,b[1]),(b[0],y+h,b[1]),(a[0],y+h,a[1])]; Nn+=[n]*4; F+=[(k,k+1,k+2),(k,k+2,k+3)]
    cen=A(0,y,(z0+z1)/2); 
    for t in F[:]:
        pass
    V2=np.array(V); F2=[]
    for t in F: nn=np.cross(V2[t[1]]-V2[t[0]],V2[t[2]]-V2[t[0]]); o=V2[list(t)].mean(0)-cen; o[1]=0; F2.append(t if nn@o>0 else (t[0],t[2],t[1]))
    Nn=[x if x@(V2[i]-cen)>0 else -x for i,x in enumerate(Nn)]; g.ek(V,Nn,[(.5,.5)]*len(V),F2,doku,c,mat)
    T=[(x,y+h,z) for x,z in P]+[(0,y+h,(z0+z1)/2)]; g.ek(T,[(0,1,0)]*len(T),[(.5+x/w*.9,.5+(z-(z0+z1)/2)/(z1-z0)*.9) for x,_,z in T],[(len(P),i,(i+1)%m) for i in range(m)] if np.cross(A(*T[0])-A(*T[-1]),A(*T[1])-A(*T[-1]))[1]>0 else [(len(P),(i+1)%m,i) for i in range(m)],doku,c,mat)
KAT=[]
for k in range(5):
    y=1.92+k*.56; z0=-7.7+k*.32; z1=4.6-k*.62; w=3.86-k*.05; KAT.append((y,z0,z1,w))
    levha(z0+.08,z1-.10,w-.26,y,.50,CAMR if k in(0,4) else BYZ*.93,on=1.5-.1*k); levha(z0,z1,w,y+.46,.10,BYZ,on=1.6-.1*k)
    M=20-k; a,b=z0+.55,z1-1.75
    for s in(-1,1):
        if k==0: # cankurtaran katı: geniş cam şerit
            g.kutu((s*(w/2-.12),y+.25,(a+b)/2),(.03,.26,b-a),doku='duz',renk=hx(0xffdf9a),pah=0,mat=1); continue
        for i in range(M):
            zz=a+(i+.5)*(b-a)/M; ac=(i*7+k*5)%6; c=[hx(0xffdc92),hx(0xffe9bc),hx(0xffcf7a),hx(0x86a8d0),hx(0xffdc92),hx(0xa9c6e8)][ac]; g.kutu((s*(w/2-.125),y+.24,zz),(.03,.32,(b-a)/M*.72),doku='duz',renk=c,pah=0,mat=1 if ac not in(3,5) else 0)
        g.kutu((s*(w/2-.01),y+.08,(a+b)/2),(.025,.15,b-a+.3),doku='duz',renk=hx(0xbfe2f6),pah=0) # cam korkuluk
        for i in range(0,M+1,2): zz=a+i*(b-a)/M; g.kutu((s*(w/2-.07),y+.23,zz),(.13,.46,.035),doku='duz',renk=BYZ,pah=0)
    # ön camlar
    for i in range(9): t=pi*(.16+.68*(i+.5)/9); on=1.5-.1*k; ww=(w-.26)/2; g.kutu((-ww*math.cos(t)*1.005,y+.26,z1-.10-on+math.sin(t)*on*1.01),(.20,.26,.03),r=(0,math.atan2(-math.cos(t)*on,math.sin(t)*ww),0),doku='duz',renk=hx(0xffdf9a) if k else hx(0x9fd0f0),pah=0,mat=1)
# cankurtaran filikaları
for s in(-1,1):
    for i in range(6):
        z=-6.1+i*1.35; top(g,(s*2.12,2.02,z),1,'duz',TRNC,9,6,s=(.20,.17,.50)); top(g,(s*2.12,2.12,z),1,'duz',BYZ,8,5,s=(.17,.12,.40)); [g.silindir((s*1.86,2.42,z+d),(s*2.14,2.30,z+d),.02,n=4,doku='duz',renk=BYZ*.9,kapak=False) for d in(-.3,.3)]
Y=1.92+5*.56 # üst güverte
levha(-6.35,1.55,3.55,Y-.02,.07,TEAK*.95,'guverte',on=1.2)
# cam kubbe: kedi kulaklı seyir salonu
kz,kr=.35,1.42; top(g,(0,Y+.02,kz),1,'duz',hx(0x3f86c8),20,10,s=(kr,1.05,kr*.98))
for i in range(10): a=i*pi/5; P_=[A(math.sin(a)*math.cos(e)*kr*1.012,Y+.02+math.sin(e)*1.065,kz+math.cos(a)*math.cos(e)*kr*.992) for e in np.linspace(.02,1.5,6)]; [g.silindir(u,v,.022,n=4,doku='duz',renk=ALTN,kapak=False) for u,v in zip(P_[:-1],P_[1:])]
for e in(.35,.8): g.halka((0,Y+.02+math.sin(e)*1.06,kz),math.cos(e)*kr*1.005,.02,20,4,doku='duz',renk=ALTN)
for i in range(18): a=i*pi/9+.17; e=.18+.42*(i%3)/2; g.kutu((math.sin(a)*math.cos(e)*kr*1.0,Y+.02+math.sin(e)*1.05,kz+math.cos(a)*math.cos(e)*kr*.985),(.26,.20,.03),r=(-e*.0,a,0),doku='duz',renk=[hx(0xff9ad0),hx(0xb89aff),hx(0x8fe8ff)][i%3],pah=0,mat=1)
for s in(-1,1): g.silindir((s*.72,Y+.66,kz),(s*1.02,Y+1.50,kz),.36,.02,n=5,doku='duz',renk=ALTN); g.silindir((s*.74,Y+.74,kz+.12),(s*1.00,Y+1.34,kz+.06),.22,.01,n=4,doku='duz',renk=hx(0xff9ab4))
top(g,(0,Y+1.12,kz),.09,'altin',n=8,m=6)
# havuz, şezlong, şemsiye
hz=-1.95; g.kutu((0,Y+.10,hz),(1.75,.14,1.75),doku='duz',renk=BYZ,pah=.04); g.kutu((0,Y+.18,hz),(1.50,.02,1.50),doku='duz',renk=hx(0x38c4ee),pah=0,mat=1); [g.halka((x,Y+.20,z),.11,.04,10,4,doku='duz',renk=c) for x,z,c in((-.35,hz+.3,KRMZ),(.4,hz-.35,ALTN))]
for s in(-1,1):
    for i in range(5): z=hz-.95+i*.46; g.kutu((s*1.28,Y+.13,z),(.44,.04,.17),doku='duz',renk=[KRMZ,hx(0x3b8fd8)][i%2],pah=0); g.kutu((s*1.50,Y+.20,z),(.14,.04,.17),r=(0,0,s*.8),doku='duz',renk=[KRMZ,hx(0x3b8fd8)][i%2],pah=0)
    for z in(hz-.7,hz+.72): g.silindir((s*1.05,Y+.05,z),(s*1.05,Y+.60,z),.018,n=4,doku='duz',renk=BYZ,kapak=False); g.torna((s*1.05,Y+.52,z),[(.30,0),(.16,.09),(.001,.13)],8,doku='duz',renk=ALTN if s*z>0 else KRMZ)
# su kaydırağı
P_=[A(math.sin(a)*(.42),Y+1.55-1.25*i/22,-3.55+math.cos(a)*.42) for i,a in enumerate(np.linspace(0,4.6*pi/1.3,23))]; [g.silindir(u,v,.10,n=6,doku='duz',renk=ALTN*1.05 if j%4<2 else TRNC,kapak=False) for j,(u,v) in enumerate(zip(P_[:-1],P_[1:]))]; g.silindir((0,Y,-3.55),(0,Y+1.75,-3.55),.07,n=6,doku='duz',renk=BYZ); g.torna((0,Y+1.72,-3.55),[(.30,0),(.30,.05),(.05,.24),(.001,.25)],10,doku='duz',renk=KRMZ)
# bacalar: kedi kulaklı, altın bantlı
for z in(-4.65,-5.70):
    with yerde(g,(0,Y,z),0,1,-.16):
        g.torna((0,0,0),[(.46,0),(.42,.75),(.40,1.15)],14,doku='duz',renk=KRMZ,keskin=False); g.halka((0,.80,0),.425,.05,14,4,doku='duz',renk=ALTN); g.torna((0,1.12,0),[(.42,0),(.42,.12),(.30,.12),(.28,-.1),(.001,-.1)],14,doku='duz',renk=KOYU_ if 'KOYU_' in globals() else hx(0x2b2a33)); [g.silindir((s*.26,1.18,0),(s*.33,1.52,0),.13,.01,n=4,doku='duz',renk=KRMZ) for s in(-1,1)]
        for s in(-1,1): [top(g,(s*.43,.42+dy,dz),1,'duz',ALTN,7,5,s=(.03,ry,rz)) for dy,dz,ry,rz in((-.05,0,.09,.11),(.08,-.10,.05,.035),(.13,-.035,.05,.035),(.13,.035,.05,.035),(.08,.10,.05,.035))]
# direk, radar, bayraklar, ışık dizisi
g.silindir((0,Y+1.05,kz-1.1),(0,Y+2.15,kz-1.1),.04,n=5,doku='duz',renk=BYZ); g.kutu((0,Y+1.85,kz-1.1),(.8,.05,.05),doku='duz',renk=BYZ,pah=0); [top(g,(s*.55,Y+.42,-3.0),.20,'duz',BYZ,9,6) for s in(-1,1)]
bayrakD(g,0,Z0+.25,1.9,1.15,KRMZ,.62,.40,pi/2)
def dizi(a,b,sark,n):
    P_=g.ip(a,b,sark,.008,n,'duz',hx(0x4a4038))
    for i,p in enumerate(P_[1:-1]): top(g,p-A(0,.05,0),.05,'duz',[hx(0xfff0b0),hx(0xffb0c8),hx(0xb0e8ff)][i%3],5,3,mat=1)
dizi((0,Y+2.1,kz-1.1),(0,Y+1.75,-3.55),.35,10); dizi((0,Y+1.75,-3.55),(0,2.95,Z0+.25),.5,14); dizi((0,Y+2.1,kz-1.1),(0,3.0,8.15),.9,16)
# baş güverte: helikopter dairesi yerine altın pati, küçük havuz, korkuluk
yb=1.90+.75*((.80-.62)/.38)**2; g.torna((0,2.12,5.30),[(.62,0),(.62,.03),(.001,.03)],16,r=(-.10,0,0),doku='duz',renk=LCV); [top(g,(dx,2.165-dz*.10*-1*-1,5.30-dz),1,'duz',ALTN,7,4,s=(rx,.012,rz)) for dx,dz,rx,rz in((0,-.09,.19,.15),(-.24,.10,.07,.09),(-.085,.22,.07,.10),(.085,.22,.07,.10),(.24,.10,.07,.09))]
for s in(-1,1):
    for i in range(12):
        t=.72+i*.0225; t2=t+.0225; p=(s*en(t)*W/2*.95,1.90+.75*((t-.62)/.38)**2,Z0+LB*t); r_=(s*en(t2)*W/2*.95,1.90+.75*((t2-.62)/.38)**2,Z0+LB*t2); g.silindir((p[0],p[1],p[2]),(p[0],p[1]+.20,p[2]),.012,n=3,doku='duz',renk=BYZ,kapak=False); g.silindir((p[0],p[1]+.20,p[2]),(r_[0],r_[1]+.20,r_[2]),.014,n=3,doku='duz',renk=BYZ,kapak=False)
for s in(-1,1): x,y,z=bor(.355,.86); g.kutu((s*(x+.005),y,z),(.04,.52,.62),doku='duz',renk=hx(0xffe6a8),pah=0,mat=1); g.kutu((s*(x+.02),y+.29,z),(.05,.05,.74),doku='duz',renk=ALTN,pah=0) # yolcu kapısı
# ================= iskele: kıyıdan (z=0) denize (z=13)
g=yeni('turiskele'); r=np.random.default_rng(5)
n=37
for i in range(n): z=-.6+i*.435; g.kutu((r.uniform(-.015,.015),.27+r.uniform(-.006,.006),z),(2.1,.07,.41),r=(0,r.uniform(-.01,.01),0),doku='tahta',renk=tj(hx(0xffe8c8),.10),pah=.012)
g.kutu((0,.315,7.1),(.92,.012,15.2),doku='kumas',renk=hx(0xc8323c),pah=0,olcek=1.2); [g.kutu((s*.43,.324,7.1),(.05,.008,15.2),doku='altin',pah=0) for s in(-1,1)] # kırmızı halı
for s in(-1,1):
    g.kutu((s*.80,.16,7.1),(.12,.13,15.4),doku='koyu',pah=.01)
    for i in range(9):
        z=.2+i*1.72; g.silindir((s*1.02,-.6,z),(s*1.02,.66,z),.08,.075,n=8); g.torna((s*1.02,.66,z),[(.09,0),(.09,.04),(.045,.08),(.001,.085)],8,doku='duz',renk=KRM)
        if i<8 and not(s<0 and i==7): g.ip((s*1.02,.58,z),(s*1.02,.58,z+1.72),.13,.022,6)
        if i%2==1 and not(s<0 and i==7): g.silindir((s*1.02,.7,z),(s*1.02,1.65,z),.028,n=5,doku='metal'); g.torna((s*1.02,1.65,z),[(.07,0),(.10,.12),(.07,.21)],8,doku='duz',renk=hx(0xffdc86),mat=1); g.torna((s*1.02,1.86,z),[(.14,0),(.08,.07),(.001,.15)],8,doku='metal')
# karşılama takı
for s in(-1,1): g.torna((s*1.22,.0,-.35),[(.24,0),(.24,.30),(.15,.36),(.13,2.35),(.20,2.42),(.20,2.52)],10,doku='siva',renk=hx(0xfff6e8)); g.halka((s*1.22,.9,-.35),.145,.03,12,4,doku='altin'); g.halka((s*1.22,1.9,-.35),.14,.03,12,4,doku='altin'); bayrakD(g,s*1.22,-.35,2.5,.75,[KIR,hx(0x2f6fd6)][s>0],.46,.30,.6)
g.kutu((0,2.68,-.35),(2.9,.42,.20),doku='boyali',renk=hx(0x3f86d8),pah=.03); [g.kutu((0,2.68+dy,-.35),(2.98,.06,.24),doku='altin',pah=.01) for dy in(-.22,.22)]
g.halka((0,2.90,-.35),.46,.06,14,4,rot_=(-pi/2,0,0),doku='altin',ay=.5); g.torna((0,2.90,-.43),[(.45,0),(.45,.16),(.001,.16)],20,r=(pi/2,0,0),doku='boyali',renk=hx(0x3f86d8))
for yz in(-1,1): [top(g,(dx,2.98+dy,-.35+yz*.105),1,'altin',ALTN*1.1,7,5,s=(rx,ry,.03)) for dx,dy,rx,ry in((0,-.02,.12,.095),(-.15,.11,.045,.06),(-.052,.18,.045,.065),(.052,.18,.045,.065),(.15,.11,.045,.06))]; [top(g,(x,2.68,-.35+yz*.10),.055,'duz',hx(0xfff0b0),6,4,mat=1) for x in np.linspace(-1.2,1.2,9) if abs(x)>.1]
# bavullar ve danışma tezgâhı
for x,z,w,h,d,c,a in((.62,1.3,.42,.34,.20,hx(0x8a4a2a),.2),(.66,1.62,.34,.46,.18,hx(0x2f7a8a),-.1),(.60,1.30,.30,.22,.18,hx(0xd0a040),.5)): y0=.31+(.34 if d==.18 and h==.22 else 0); g.kutu((x,y0+h/2,z),(w,h,d),r=(0,a,0),doku='kumas',renk=c,pah=.03); g.kutu((x,y0+h+.03,z),(.12,.04,.03),r=(0,a,0),doku='koyu',pah=.01)
# ================= gemi merdiveni: iskeleden (x=0) gemiye (x=-1.4)
g=yeni('gmerdiven'); g.kutu((-.72,.82,0),(1.75,.06,.72),r=(0,0,-.60),doku='boyali',renk=BYZ,pah=.01)
for i in range(7): u=i/6; g.kutu((-.06-1.32*u,.42+.90*u,0),(.05,.05,.70),r=(0,0,-.60),doku='altin',pah=0)
for s in(-1,1): g.silindir((0,.78,s*.34),(-1.40,1.74,s*.34),.022,n=5,doku='altin'); [g.silindir((-1.4*u,.34+.96*u,s*.34),(-1.4*u,.78+.96*u,s*.34),.016,n=4,doku='altin') for u in(0,.33,.66,1)]
g.kutu((-.72,1.05,0),(1.6,.02,.60),r=(0,0,-.60),doku='kumas',renk=hx(0xc8323c),pah=0) if 0 else None
# ================= turist kediler
def fotoM(g,k=hx(0x2a2c34)): # boyunda fotoğraf makinesi
    g.halka((0,.56,.10),.20,.014,16,4,rot_=(.62,0,0),doku='koyu'); g.kutu((0,.46,.315),(.17,.115,.075),doku='duz',renk=k,pah=.015); g.torna((0,.455,.35),[(.048,0),(.045,.05),(.001,.05)],10,r=(pi/2,0,0),doku='metal'); g.torna((0,.455,.402),[(.030,0),(.001,.002)],8,r=(pi/2,0,0),doku='duz',renk=hx(0x6fc8ff),mat=1); g.kutu((.05,.53,.315),(.04,.03,.04),doku='duz',renk=KIR,pah=0)
def gunesG(g,k=hx(0x18181e)): # güneş gözlüğü
    for s in(-1,1): top(g,(s*.142,.995,.335),1,'duz',k,10,6,s=(.108,.092,.035),R=(-.08,s*.34,0)); g.kutu((s*.30,1.01,.17),(.02,.03,.26),r=(0,s*.12,0),doku='duz',renk=k,pah=0)
    g.kutu((0,1.01,.365),(.09,.025,.02),doku='duz',renk=k,pah=0)
def hasirT(g,k,bant,R=.50): g.torna((0,1.19,-.01),[(.001,-.005),(R,-.05),(R,-.03),(.27,.03),(.25,.17),(.16,.23),(.001,.24)],18,doku='halat',renk=k,keskin=False); g.halka((0,1.235,-.01),.262,.035,16,4,doku='kumas',renk=bant)
def cicekG(g,k=hx(0xffffff)): # gömlek çiçekleri
    for a,y in((.5,.52),(-.55,.42),(1.35,.44),(-1.4,.54),(2.3,.50),(-2.4,.42),(3.0,.55)): r_=.272+.03*(.6-y); [top(g,(math.sin(a+dx)*r_,y+dy,math.cos(a+dx)*r_*.95),1,'duz',k,5,3,s=(.030,.030,.022)) for dx,dy in((.09,0),(-.09,0),(0,.028),(0,-.028))]
def sirtC(g): g.kutu((0,.56,-.32),(.36,.40,.20),doku='kumas',renk=hx(0xe8843a),pah=.06); g.kutu((0,.46,-.43),(.26,.16,.06),doku='kumas',renk=hx(0xb85a20),pah=.02); g.silindir((-.18,.80,-.32),(.18,.80,-.32),.065,n=8,doku='kumas',renk=hx(0x4a9a6a))
TT=dict(
 tr0=dict(f=0xf2963c,k=0xb9591a,yelek=0xe04458,b=lambda g:(hasirT(g,hx(0xfff0c8),KIR),fotoM(g),cicekG(g)),el='mektup'),
 tr1=dict(f=0xf6f2ec,k=0xd0c8c0,yelek=0xff8ab8,b=lambda g:(hasirT(g,hx(0xffc8dc),hx(0xffffff),.56),gunesG(g,hx(0x5a2a5a)),top(g,(.22,1.27,.14),.07,'duz',hx(0xff5a8a),8,5)),el='durbun'),
 tr2=dict(f=0xa8aab2,k=0x62656e,yelek=0x3aa0c8,b=lambda g:(kasketH(g,hx(0xffd84a),hx(0xe0862a),False),sirtC(g)),el='mektup'),
 tr3=dict(f=0x4a4650,k=0x26242c,c=0xffffff,yelek=0xf2c14e,b=lambda g:(hasirT(g,hx(0xffffff),hx(0x2a4a8a),.44),gunesG(g),fotoM(g,hx(0x8a3a2a)),cicekG(g,hx(0xe8603a))),el='defter'),
 tr4=dict(f=0xfbe6c8,k=0xe0a860,yelek=0x7a5ac8,b=lambda g:(bereH(g,hx(0xe84a5a)),fotoM(g),gunesG(g,hx(0x2a3a6a))),el='kitap'))
for ad,o in TT.items(): kisi(ad,o)
g=yeni('tr_poset') # alışveriş poşeti
for x,z,h,c,k in((0,0,.30,hx(0xffd84a),KIR),(.15,.07,.24,hx(0x5ac8e8),BYZ)): g.kutu((x,h/2,z),(.20,h,.12),r=(0,x*2,0),doku='duz',renk=c,pah=.01); g.halka((x,h,z),.05,.010,8,3,rot_=(-pi/2,x*2,0),doku='duz',renk=k,ay=.5); g.kutu((x,h*.5,z+.062),(.10,.08,.008),r=(0,x*2,0),doku='duz',renk=k,pah=0)
if __name__=='__main__': cikis(L,'/home/claude/work/liman3d/turist')
