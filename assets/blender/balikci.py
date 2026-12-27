from parca import *
# ---- balıkçı kulübesi ----
g=Ag('kulube')
for i in range(6): g.kutu((rng.uniform(-.01,.01),.325,.2+i*.335),(1.26,.07,.31),r=(0,rng.uniform(-.012,.012),0),doku='tahta',renk=tj(k=.13),pah=.014)
for x in(-.44,.44): g.kutu((x,.24,1.05),(.10,.10,2.1),doku='koyu',renk=BEYAZ*.8,pah=.015)
for x,z,h in((-.6,.15,.72),(.6,.15,.72),(-.6,2.0,.78),(.6,2.0,.78)): g.silindir((x,-.35,z),(x,h,z),.075,n=8); g.torna((x,h,z),[(.088,0),(.088,.04),(.045,.08),(.001,.085)],8,doku='duz',renk=KRM); g.halka((x,h-.13,z),.082,.022,10,4)
for s in(-1,1): g.ip((s*.6,.64,.15),(s*.6,.68,2.0),sark=.12,r=.02)
g.kutu((0,.20,-1),(1.62,.40,1.18),doku='tas',pah=.04,olcek=1.5); g.kutu((0,.42,-1),(1.70,.08,1.26),doku='koyu',pah=.02)
g.kutu((0,.86,-1),(1.36,.86,.94),doku='boyali',renk=hx(0x8fd0ee),pah=.02,olcek=.9)
for x in(-.68,.68):
    for z in(-1.47,-.53): g.kutu((x,.86,z),(.11,.90,.11),doku='boyali',renk=KRM,pah=.02)
for s in(-1,1):
    for k in range(5): w=.94*(1-k/5); g.kutu((s*.655,1.36+k*.125,-1),(.07,.13,max(w,.1)),doku='boyali',renk=hx(0x8fd0ee),pah=.008)
    E=.74; Lc=.92
    for k in range(4):
        d=.03+k*Lc/4
        for h in range(3): g.kutu((-.88+(h+.5)*1.76/3,2.05-math.sin(E)*(d+Lc/8)+.014*(3-k),-1+s*math.cos(E)*(d+Lc/8)),(1.76/3+.01,.06,Lc/4+.05),r=(s*(E+.05),0,0),doku='saman',renk=tj(hx(0xfff0d0),.07),pah=.015,olcek=.75)
    g.kutu((s*.88,1.72,-1+.33),(.06,.11,.98),r=(E,0,0),doku='boyali',renk=KRM,pah=.012); g.kutu((s*.88,1.72,-1-.33),(.06,.11,.98),r=(-E,0,0),doku='boyali',renk=KRM,pah=.012)
    g.silindir((s*.45,1.98,-1),(s*.53,2.42,-1),.17,.012,n=4,doku='saman',renk=hx(0xffe0b0)); g.silindir((s*.45,2.0,-.93),(s*.52,2.33,-.95),.09,.01,n=4,doku='duz',renk=hx(0xffa0a8))
g.silindir((-.94,2.05,-1),(.94,2.05,-1),.075,n=8,doku='halat')
kapiK(g,(.18,.45,-.53),w=.42,h=.72); pencere(g,(-.36,.90,-.52),w=.34,h=.34,cicekli=True); pencere(g,(.69,.92,-1),pi/2,.36,.34); pencere(g,(-.69,.92,-1),-pi/2,.36,.34)
g.kutu((.18,1.42,-.46),(.62,.26,.05),doku='tahta',pah=.02); balik(g,(.18,1.42,-.40),(0,pi/2,0),hx(0x3f8fe0),.95); halkaCan(g,(.55,.90,-.50),R=.11)
g.kutu((.42,1.98,-1.30),(.26,.56,.26),doku='tugla',pah=.02); g.kutu((.42,2.27,-1.30),(.33,.07,.33),doku='tas',pah=.015)
for i in range(5): g.kutu((.18,.38-.09*(i>2),-.36+i*.09),(.5,.05,.085),doku='tahta',pah=.01) if i<3 else None
# balık askısı, sepet, fıçı
for x in(-.95,-.95): pass
for z in(-.42,.36): g.silindir((-1.02,0,z),(-1.02,1.02,z),.035,n=6)
g.silindir((-1.02,.98,-.50),(-1.02,.98,.44),.03,n=6)
for i in range(5): z=-.32+i*.15; g.ip((-1.02,.96,z),(-1.02,.80,z),r=.007); balik(g,(-1.02,.66,z),(-pi/2,0,0),[hx(0x8fd0ee),hx(0xffb27a),hx(0x7fb8e0)][i%3],.72)
fici(g,1.02,-.45,0,.95,ic=hx(0x6fb8dc)); balik(g,(1.02,.50,-.45),(-.9,.6,0),o=.8); balik(g,(1.10,.48,-.42),(-1.0,2.6,0),hx(0xffb27a),.7); fici(g,.98,-.95,0,.85); g.halka((-.98,.06,-.9),.19,.05,16,5); g.halka((-.98,.14,-.9),.17,.05,16,5)
ot(g,1.15,-1.5);ot(g,-.95,-1.55);cicek(g,.9,-1.6,b=.28,k=hx(0xff8fb0));cicek(g,-1.2,-1.35,b=.25)
# bağlı kayık
def kayik(g,L_,W,H,dis,ic='guverte',ser=KRM,z0=0):
    T=np.linspace(0,1,13); en=lambda t:W/2*(.72+.28*math.sin(min(t,.45)/.45*pi/2) if t<.45 else max(.03,1-((t-.45)/.55)**2.1)); ust=lambda t:H*(1+.45*max(0,(t-.5)/.5)**2+.08*max(0,(.2-t)/.2))
    PR=[(0,-.10),(.52,.02),(.84,.42),(1.0,1.0)]
    for s in(-1,1):
        for kat,(k0,k1,rn) in enumerate(((0,2,dis),(2,3,ser))):
            G=np.array([[A(s*en(t)*PR[k][0],ust(t)*PR[k][1],z0-L_/2+t*L_*(.93+.07*PR[k][1])) for k in range(k0,k1+1)] for t in T]); du=np.gradient(G,axis=0);dv=np.gradient(G,axis=1) if k1-k0>1 else np.repeat(G[:,1:]-G[:,:1],2,1); n_=np.cross(du,dv); n_*=np.sign((n_*A(s,0,0)).sum(-1).mean()) or 1; m=k1-k0+1; F=[]
            for i in range(12):
                for j in range(m-1): a=i*m+j; F+=[(a,a+m,a+m+1),(a,a+m+1,a+1)]
            g.ek(G.reshape(-1,3),n_.reshape(-1,3),[(t,(j+kat)/4) for t in T for j in range(m)],F,'govde',rn,2)
        for a,b in zip(T[:-1],T[1:]): g.silindir((s*en(a),ust(a)+.01,z0-L_/2+a*L_),(s*en(b),ust(b)+.01,z0-L_/2+b*L_),.032,n=6,doku='boyali',renk=KRM,kapak=False)
    V=[];F=[]
    for t in T: V+=[(-en(t)*.88,H*.42,z0-L_/2+t*L_*.98),(en(t)*.88,H*.42,z0-L_/2+t*L_*.98)]
    for i in range(12): a=2*i; F+=[(a,a+2,a+3),(a,a+3,a+1)]
    g.ek(V,[(0,1,0)]*26,[(t,s) for t in T for s in(0,1)],F,ic,BEYAZ,2); g.kutu((0,H*.55,z0-L_/2+.02),(en(0)*2,H*1.0,.05),doku='govde',renk=dis,pah=.01)
    for t in(.28,.62): g.kutu((0,H*.78,z0-L_/2+t*L_),(en(t)*1.9,.045,.18),doku='tahta',pah=.012)
T0=g.T; g.yer((1.12,.02,1.45),(0,.06,0)); kayik(g,1.55,.62,.30,hx(0xc9503a)); g.silindir((-.2,.34,-.5),(.12,.30,.62),.018,n=5,doku='tahta'); g.kutu((.13,.29,.68),(.10,.02,.22),doku='tahta',pah=0); g.T=T0; g.ip((.6,.52,2.0),(1.12,.40,2.2),sark=.06,r=.014)
L=[g]
# ---- gözlemevi ----
g=Ag('gozlem'); q=np.random.default_rng(8); g.torna((0,-.4,0),[(2.95,0),(2.75,.45),(2.35,.80),(1.9,.92),(.001,.94)],22,doku='kum',ux=6,keskin=False)
for i in range(13):
    a=i/13*2*pi+.12
    if math.cos(a)<-.90: continue
    r=.50+(i%3)*.17; kaya(g,(math.sin(a)*2.62,.06,math.cos(a)*2.5),r,(1.15,.95,1),[hx(0xd8cfc0),hx(0xbdb4a6),hx(0xe8dfcf)][i%3],.75 if i%2 else 0,12,7,q)
for i in range(8): a=i*.8+.4; kaya(g,(math.sin(a)*3.2,-.02,math.cos(a)*3.0),.22,(1,.8,1),hx(0xcbc2b4),0,8,5,q)
g.torna((0,.50,0),[(1.62,0),(1.62,.10),(1.50,.16),(1.42,.17)],20,doku='parke',ux=6); g.torna((0,.50,0),[(1.42,.17),(.001,.18)],20,doku='parke')
R0=lambda y:1.18-.25*(y/2.75)**.8
for i,(y0,y1,k) in enumerate(((0,.75,BEYAZ),(.75,1.25,MAV*1.15),(1.25,2.0,BEYAZ),(2.0,2.4,MAV*1.15),(2.4,2.75,BEYAZ))): g.torna((0,.68,0),[(R0(y0),y0),(R0(y1),y1)],24,doku='siva',renk=k,ux=4,uy=(y1-y0)); g.halka((0,.68+y1,0),R0(y1)+.005,.02,24,4,doku='boyali',renk=KRM)
g.halka((0,.74,0),1.19,.06,24,5,doku='tas'); g.torna((0,3.38,0),[(.95,0),(1.40,.12),(1.46,.16),(1.46,.26),(1.05,.27)],24,doku='altin',ux=3)
for i in range(14): a=i/14*2*pi; g.silindir((math.sin(a)*1.38,3.64,math.cos(a)*1.38),(math.sin(a)*1.38,4.02,math.cos(a)*1.38),.024,n=5,doku='duz',renk=KRM)
g.halka((0,4.03,0),1.38,.034,28,5,doku='duz',renk=KRM); g.halka((0,3.84,0),1.38,.02,28,4,doku='duz',renk=KRM)
top_=[(1.08*math.cos(a),1.04*math.sin(a)) for a in np.linspace(0,pi/2-.02,9)]; g.torna((0,3.62,0),top_,24,doku='kiremit',renk=hx(0x4a68d8),ux=5,keskin=False); g.halka((0,3.66,0),1.09,.05,26,5,doku='altin')
for i in range(8): # kubbe kaburgaları
    a=i/8*2*pi+.2; P=[A(math.sin(a)*1.10*math.cos(e),3.62+1.06*math.sin(e),math.cos(a)*1.10*math.cos(e)) for e in np.linspace(.05,1.45,6)]
    for u,v in zip(P[:-1],P[1:]): g.silindir(u,v,.026,n=5,doku='altin',kapak=False)
top(g,(0,4.72,0),.13,'altin',n=10,m=7); g.silindir((0,4.8,0),(0,5.12,0),.02,n=5,doku='altin'); top(g,(0,5.16,0),.06,'altin',n=7,m=5)
for i in range(9): a=i*2.4; e=.35+(i%3)*.3; top(g,(math.sin(a)*1.09*math.cos(e),3.62+1.05*math.sin(e),math.cos(a)*1.09*math.cos(e)),.055,renk=hx(0xffe88a),n=6,m=4,mat=1)
d=A(.10,.46,.88); d/=np.linalg.norm(d); b=A(.16,4.12,.42); g.kutu(b+A(0,-.05,.1),(.62,.62,.55),r=(-.4,.1,0),doku='koyu',pah=.05)
for a0,a1,r0,r1,dk,rn in((0,.75,.24,.24,'altin',BEYAZ),(.72,.84,.30,.30,'metal',BEYAZ),(.84,1.55,.27,.29,'boyali',LAC*1.6),(1.52,1.72,.36,.38,'altin',BEYAZ)): g.silindir(b+d*a0,b+d*a1,r0,r1,n=14,doku=dk,renk=rn)
g.silindir(b+d*1.722,b+d*1.735,.31,n=14,doku='duz',renk=hx(0x9fe6ff),mat=1)
for a in(0,pi/2): g.halka(b+d*1.2,.295,.02,16,4,rot_=(pi/2-.48,0,.1),doku='altin')
kapiK(g,(0,.68,1.12),w=.56,h=.86,k=hx(0xd88a50),cer='tas',ck=BEYAZ); g.halka((0,1.54,1.14),.30,.055,12,5,rot_=(-pi/2,0,0),doku='tas',ay=.5); top(g,(0,1.60,1.13),.10,'altin',n=8,m=6); g.kutu((0,.60,1.42),(.8,.14,.34),doku='tas',pah=.03)
for y,a in((2.35,0),(1.9,1.4),(2.35,2.6),(1.9,-1.4),(3.05,.8),(3.05,-.8)): r=R0(y-.68); pencere(g,(math.sin(a)*(r+.0),y,math.cos(a)*(r+.0)),a,.28,.38,cicekli=(a==0))
# yer küresi ve sandık
g.torna((1.15,.66,1.0),[(.16,0),(.16,.05),(.04,.08),(.04,.26)],10,doku='koyu'); top(g,(1.15,1.10,1.0),.21,renk=hx(0x4aa8e8),n=14,m=9); g.halka((1.15,1.10,1.0),.25,.018,18,4,rot_=(pi/2-.35,0,0),doku='altin'); [top(g,(1.15+.19*x,1.10+.19*y,1.0+.19*z),.075,'yosun',hx(0x6fbf4a),7,5) for x,y,z in((.5,.4,.75),(-.6,.1,.75),(.1,-.5,.85),(.8,.6,0),(0,.95,.2))]
sandikci(g,-1.15,.95,.32,.67,.4); fici(g,-1.32,.55,.66,.7)
for i in range(15): g.kutu((rng.uniform(-.015,.015),.50,-2.05-i*.385),(1.28,.065,.355),r=(0,rng.uniform(-.012,.012),0),doku='tahta',renk=tj(k=.13),pah=.014)
for s in(-1,1):
    g.kutu((s*.46,.41,-4.75),(.11,.12,5.7),doku='koyu',renk=BEYAZ*.8,pah=.015)
    for i in range(4):
        z=-2.35-i*1.6; g.silindir((s*.66,-.4,z),(s*.66,1.06,z),.075,n=8); g.torna((s*.66,1.06,z),[(.09,0),(.09,.04),(.05,.08),(.001,.085)],8,doku='altin')
        if i<3: g.ip((s*.66,.98,z),(s*.66,.98,z-1.6),sark=.16,r=.022); g.ip((s*.66,.72,z),(s*.66,.72,z-1.6),sark=.10,r=.016)
    x=s*.66; g.torna((x,1.14,-2.35),[(.03,0),(.028,.30),(.09,.34),(.11,.36)],8,doku='metal'); g.torna((x,1.50,-2.35),[(.07,0),(.10,.12),(.08,.22)],8,doku='duz',renk=hx(0xffd97a),mat=1); g.torna((x,1.72,-2.35),[(.14,0),(.07,.08),(.001,.16)],8,doku='metal')
L.append(g)
# ---- oyun evi ----
g=Ag('oyunevi'); N=16; R=1.3; H=1.22; g.torna((0,0,0),[(1.88,0),(1.88,.12),(1.80,.17)],24,doku='tas',ux=8); g.torna((0,.17,0),[(1.80,0),(1.2,.012),(1.2,.012)],24,doku='parke',ux=8); g.torna((0,.17,0),[(1.25,.012),(.001,.013)],12,doku='tahta')
KC=[hx(0xf0453a),hx(0xfff4de)]; te=lambda t:.10+(R+.36-.10)*(t**.80)  # çatının içbükey eğrisi
for i in range(N):
    a0,a1=i/N*2*pi,(i+1)/N*2*pi; k=KC[i%2]; g.yuzey(lambda u,v:(math.sin(a0+(a1-a0)*u)*(R+.03*math.sin(u*pi)),.18+H*(1-v),math.cos(a0+(a1-a0)*u)*(R+.03*math.sin(u*pi))),2,2,'kumas',k)
    def cat(u,v): t=v; r=te(t)+.05*math.sin(u*pi)*t; a=a0+(a1-a0)*u; return (math.sin(a)*r,.18+H+1.38*(1-t)**1.25-.02+.10*math.sin(u*pi)*t*0,math.cos(a)*r)
    g.yuzey(cat,3,7,'kumas',k); r=te(1); g.yuzey(lambda u,v:(math.sin(a0+(a1-a0)*u)*(r+.05*math.sin(u*pi)+.02*v),.18+H-.02-v*(.10+.15*math.sin(u*pi)),math.cos(a0+(a1-a0)*u)*(r+.05*math.sin(u*pi)+.02*v)),4,2,'kumas',KC[(i+1)%2])
    P=[A(*cat(0,v)) for v in np.linspace(0,1,6)]; [g.silindir(p+A(0,.012,0),q_+A(0,.012,0),.017,n=4,doku='altin',kapak=False) for p,q_ in zip(P[:-1],P[1:])]; top(g,(math.sin(a0)*(r+.03),.18+H-.12,math.cos(a0)*(r+.03)),.075,'altin' if i%2 else 'duz',BEYAZ if i%2 else hx(0x35b3c6),8,6)
yk=2.98; top(g,(0,yk,0),.36,renk=hx(0xff77b6),n=16,m=11)
for i in range(11): v=q.normal(size=3); g.halka((0,yk,0),.352,.022,18,4,rot_=(v[0]*2,v[1]*2,v[2]*2),doku='halat',renk=hx(0xff8cc4)*1.15)
for s in(-1,1): g.silindir((s*.20,yk+.26,0),(s*.30,yk+.56,0),.13,.01,n=5,doku='tuy',renk=hx(0xff77b6)); g.silindir((s*.20,yk+.27,.05),(s*.285,yk+.48,.04),.075,.008,n=4,doku='duz',renk=hx(0xffc0dc))
g.ip((.3,yk-.2,.2),(.72,2.05,.62),sark=.05,r=.022,renk=hx(0xff9ccc)*1.2)
# kapı: kemer ve bağlı perdeler
g.kutu((0,.72,R-.02),(.96,1.08,.10),doku='koyu',renk=hx(0x6a3a80),pah=.02); g.halka((0,1.20,R+.05),.48,.06,14,6,rot_=(-pi/2,0,0),doku='altin',ay=.5)
for s in(-1,1): g.silindir((s*.48,.18,R+.05),(s*.48,1.22,R+.05),.055,n=8,doku='altin'); g.yuzey(lambda u,v:(s*(.46-(.40*(1-v)**1.5+.12*max(0,(v-.55))*1.6)*u),1.22-1.0*v,R+.08+.035*math.sin(u*14)),10,6,'kumas',hx(0xffb92e)); g.halka((s*.40,.68,R+.09),.075,.022,10,4,doku='duz',renk=KIR)
top(g,(0,1.70,R+.12),.10,'altin',n=8,m=6)
for i in range(6): a=(i-2.5)*.33; top(g,(math.sin(a)*.56,1.20+math.cos(a)*.56-.04,R+.10),.042,renk=hx(0xffe28a),n=6,m=4,mat=1)
# balık havuzu
hx0,hz=-1.36,1.02; g.torna((hx0,.10,hz),[(.50,0),(.54,.14),(.52,.30),(.45,.30),(.43,.24)],16,doku='guverte',ux=4); g.torna((hx0,.36,hz),[(.45,0),(.001,.005)],16,doku='duz',renk=hx(0x4cc4f0)); [g.halka((hx0,y,hz),.545,.018,18,4,doku='metal') for y in(.18,.33)]; balik(g,(hx0+.08,.42,hz+.08),(.15,1.2,0),hx(0xff9a2e),1.05); balik(g,(hx0-.18,.40,hz-.12),(-.35,-2,0),hx(0x5fb8f0),.8); g.silindir((hx0-.42,.2,hz+.1),(hx0-.12,1.32,hz+.25),.026,.012,n=6,doku='tahta'); g.ip((hx0-.12,1.31,hz+.25),(hx0+.05,.45,hz+.2),r=.006); top(g,(hx0+.05,.46,hz+.2),.035,renk=KIR,n=6,m=4)
# aşçı tezgâhı
tx,tz=1.36,1.04; g.kutu((tx,.44,tz),(.82,.54,.46),doku='tahta',pah=.02,olcek=.9); g.kutu((tx,.735,tz),(.94,.07,.58),doku='cini',pah=.015); g.yuzey(lambda u,v:(tx-.46+.92*u,.70-.20*v-.05*abs(math.sin(u*pi*4)),tz+.30),16,2,'kumas',KIR)
g.torna((tx-.18,.77,tz),[(.001,0),(.14,0),(.19,.13),(.17,.13),(.13,.06),(.001,.06)],12,doku='metal'); g.torna((tx-.18,.86,tz),[(.165,0),(.001,.03)],12,doku='duz',renk=hx(0xff8a3a)); [top(g,(tx-.18+math.cos(a)*.08,.90,tz+math.sin(a)*.08),.035,renk=k,n=6,m=4) for a,k in((0,YES),(2,SARI),(4,KRM))]; g.torna((tx+.24,.77,tz),[(.11,0),(.115,.14)],12,doku='kumas'); [top(g,(tx+.24+math.cos(a)*.07,.98,tz+math.sin(a)*.07),.10,'kumas',n=8,m=6) for a in(0,1.6,3.1,4.7)]; top(g,(tx+.24,1.05,tz),.10,'kumas',n=8,m=6)
# yanlarda bayraklı direkler
for s in(-1,1):
    x,z=s*1.68,.18; g.silindir((x,.1,z),(x,2.1,z),.035,.025,n=6,doku='boyali',renk=KRM); top(g,(x,2.14,z),.06,'altin',n=7,m=5); P=g.ip((x,2.05,z),(s*.35,2.55,.35),sark=.10,r=.01,n=6)
    for i in range(6): c=(P[i]+P[i+1])/2; g.ek([c-A(.09,0,0),c+A(.09,0,0),c-A(0,.2,0)],[(0,0,1)]*3,[(.3,.3),(.6,.3),(.5,.6)],[(0,1,2)],'kumas',[SARI,MAV,YES,KIR][i%4],2)
for x,z,k in((-.75,1.72,SARI),(.72,1.74,hx(0xff8fb0)),(1.75,-.7,BEYAZ),(-1.8,-.4,hx(0xc090ff))): cicek(g,x,z,.05,.26,k); ot(g,x+.12,z+.03,5,.22)
L.append(g)
# ---- akvaryum ----
g=Ag('akvaryum'); N=8; R=1.42; y0=.5; Hh=1.0; g.torna((0,0,0),[(1.98,0),(1.98,.13),(1.90,.18)],26,doku='tas',ux=8); g.torna((0,.18,0),[(1.90,0),(1.5,.01)],26,doku='parke',ux=10)
g.torna((0,.18,0),[(1.66,0),(1.66,.06),(1.58,.10),(1.56,.30),(1.62,.34)],26,doku='cini',renk=hx(0x5fb4dc),ux=8); g.halka((0,y0+.03,0),1.54,.075,28,6,doku='altin'); g.torna((0,y0,0),[(1.46,.04),(1.36,.08),(.8,.14),(.3,.10),(.001,.12)],22,doku='kum',keskin=False)
g.halka((0,y0+Hh,0),R,.085,30,7,doku='altin')
for i in range(N): a=i/N*2*pi+.39; g.silindir((math.sin(a)*R,y0,math.cos(a)*R),(math.sin(a)*R,y0+Hh,math.cos(a)*R),.045,n=7,doku='altin'); top(g,(math.sin(a)*R,y0+Hh+.09,math.cos(a)*R),.075,renk=hx(0xfff6fa),n=8,m=6)
for x,z,h,k in((-1.0,.1,.8,hx(0x4fc84a)),(-.80,-.5,.9,hx(0x9ae05a)),(1.0,.0,.8,hx(0x4fc84a)),(.82,-.55,.92,hx(0x9ae05a)),(-.95,.55,.55,hx(0x35b08a)),(1.0,.5,.6,hx(0x35b08a)),(0,-1.0,.85,hx(0x4fc84a))): ot(g,x,z,9,h*.95,k,q,y0+.08)
for x,z,k in((.55,.85,hx(0xff6f5e)),(-.35,-.9,hx(0xff8fd0)),(-.62,.92,hx(0xffa040))): # mercan
    for i in range(6): a=i*1.05; d=A(math.cos(a)*.13,.22+.08*(i%2),math.sin(a)*.13); p=A(x,y0+.08,z); g.silindir(p,p+d,.045,.03,n=5,doku='duz',renk=k); top(g,p+d,.045,renk=k*1.1,n=6,m=4)
for x,z,r in((.2,.95,.14),(-.15,.75,.10),(.9,-.2,.16),(-.5,-.75,.15)): kaya(g,(x,y0+.12,z),r,(1,.8,1),hx(0xc8d4e0),0,8,5,q)
# küçük batık kale
for x,h,r in((-.12,.42,.13),(.14,.30,.10)): g.torna((x,y0+.10,-.35),[(r,0),(r*.9,h),(r*1.15,h+.03),(r*1.15,h+.08)],10,doku='tas',renk=hx(0xf0e0ff)); g.torna((x,y0+.18+h,-.35),[(r*1.2,0),(.001,.2)],10,doku='kiremit',renk=hx(0xb080e8))
# istiridye: oluklu yelpaze ve inci
sy,sz=y0+Hh+.02,-1.44; n=9
def kabukY(u,v): a=(u-.5)*2.75; rr=1.34*v*(1-.10*abs(u-.5)*2+.035*math.cos(u*n*2*pi)*v); return (math.sin(a)*rr,sy+math.cos(a)*rr*.98,sz-.10+.26*v**2*(1-.2)+.05*math.cos(u*n*2*pi)*v)
G=36; Vv=[];Cc=[]
for i in range(G+1):
    for j in range(7): Vv.append(kabukY(i/G,j/6)); t=.5+.5*math.cos(i/G*n*2*pi); Cc.append((hx(0xff8fb0)*(1-t)+hx(0xffd6e2)*t)*(.85+.2*j/6))
Vv=np.array(Vv); M3=Vv.reshape(G+1,7,3); nn=np.cross(np.gradient(M3,axis=1),np.gradient(M3,axis=0)); nn*=np.sign(nn[...,2].mean()); o=len(g.V); F=[]
for i in range(G):
    for j in range(6): a=i*7+j; F+=[(a,a+7,a+8),(a,a+8,a+1)]
g.ek(Vv,nn.reshape(-1,3),[(i/G,j/6) for i in range(G+1) for j in range(7)],F,'duz',BEYAZ,2); g.C[o]=np.array(Cc)
for i in range(n): p=A(*kabukY((i+.5)/n if False else i/(n-1),1)); top(g,p,.085,renk=hx(0xffe6ee),n=8,m=6)
top(g,(0,sy+.36,sz+.24),.27,renk=hx(0xfffafc)*1.1,n=16,m=11); g.kutu((0,sy-.03,sz+.0),(1.2,.18,.40),doku='altin',pah=.04); g.kutu((0,.76,sz-.10),(.96,1.36,.24),doku='cini',renk=hx(0x5fb4dc),pah=.03); [g.kutu((s*.52,.76,sz-.10),(.10,1.4,.28),doku='altin',pah=.02) for s in(-1,1)]
# motor, hortum, yem fıçısı
g.kutu((1.72,.48,.62),(.42,.60,.36),doku='metal',renk=hx(0x8fb4e0)*1.3,pah=.04); g.kutu((1.72,.60,.81),(.28,.18,.03),doku='duz',renk=hx(0x7ff0ff),mat=1,pah=.005); [top(g,(1.62+i*.10,.36,.81),.028,renk=[KIR,SARI,YES][i],n=6,m=4) for i in range(3)]; g.halka((1.58,.94,.55),.26,.045,14,6,rot_=(-pi/2,0,.5),doku='duz',renk=hx(0xe8f6ff),ay=.5)
fici(g,-1.72,.80,.17,1.15,ic=hx(0xff9a4a)); [top(g,(-1.72+math.cos(a)*.08,.74,.80+math.sin(a)*.08),.05,renk=hx(0xffb060),n=6,m=4) for a in(0,2,4)]; L.append(g)
g=Ag('akvbalik') # y merkezi .62 + y0
for a,y,k,o,r in((0,.10,hx(0xff7a10),1.7,.82),(2.1,-.12,hx(0x2f6ff0),1.45,.78),(4.1,.16,hx(0xffd02a),1.5,.85),(5.3,-.05,hx(0xff4f8a),1.1,.45),(1.1,.22,hx(0x9a6af0),1.0,.5)): balik(g,(math.cos(a)*r,y,math.sin(a)*r),(0,-a,0),k,o)
L.append(g)
# ---- adalar (dünya koordinatı) ----
g=Ag('adalar'); Y=.55
for id_,(X_,Z_) in dict(balik=(-28,73),baharat=(-2,79),hazine=(24,85)).items():
    q=np.random.default_rng(int(X_+99)); r=4.4 if id_=='hazine' else 3.6; f=q.random(4)*6; n=30; rr=lambda a:1+.07*math.sin(a*3+f[0])+.05*math.sin(a*5+f[1])
    for P,dk,rn in(([(1.16,-.30),(1.05,.06),(.93,.24),(.78,.40)],'kum',BEYAZ),([(.80,.36),(.72,.56),(.55,.66),(.28,.74),(.0,.76)],'yosun',hx(0x86cc48))):
        V=[];N_=[];U=[]
        for i in range(n+1):
            a=i/n*2*pi
            for k,(e,y) in enumerate(P): j=1+(.05*math.sin(a*11+f[2])+.04*math.sin(a*17+f[3]) if dk=='yosun' and k<2 else 0); R_=e*r*rr(a)*j; V.append((X_+math.cos(a)*R_,y,Z_+math.sin(a)*R_)); N_.append((math.cos(a)*.35,1,math.sin(a)*.35)); U.append((abs((i/n*8)%2-1),k/(len(P)-1)))
        m=len(P); F=[t for i in range(n) for k in range(m-1) for t in((i*m+k,i*m+k+1,(i+1)*m+k+1),(i*m+k,(i+1)*m+k+1,(i+1)*m+k))]; g.ek(V,N_,U,F,dk,rn,0)
    for x,z,h,e in((-1.2,-.7,2.5,.6),(1.3,.3,2.1,.7),(.1,1.35,1.75,.5)): palmiye(g,X_+x,Z_+z,Y,h,q,e)
    for i in range(6): a=q.random()*6.3; d=r*q.uniform(.88,1.0); kaya(g,(X_+math.cos(a)*d,.14,Z_+math.sin(a)*d),q.uniform(.2,.48),(1.1,.85,1),hx(0xd8cfc0),.6*(i%2),10,6,q)
    for i in range(9): a=q.random()*6.3; d=r*q.uniform(.15,.62); ot(g,X_+math.cos(a)*d,Z_+math.sin(a)*d,7,.38,q=q,y=Y+.08); cicek(g,X_+math.cos(a+1)*d,Z_+math.sin(a+1)*d,Y+.08,.26,[SARI,hx(0xff8fb0),BEYAZ][i%3])
    for i in range(3): a=q.random()*6.3; yaprakTopu(g,(X_+math.cos(a)*r*.6,Y+.18,Z_+math.sin(a)*r*.6),.34,hx(0x3f8a2e),hx(0xa5dd55),q,14,n=8,m=5)
    if id_=='balik':
        g.silindir((X_+1.9,.4,Z_-1.3),(X_+1.9,2.0,Z_-1.3),.05,n=7); g.kutu((X_+1.9,1.72,Z_-1.2),(1.0,.5,.07),doku='tahta',pah=.02); balik(g,(X_+1.9,1.72,Z_-1.13),(0,pi/2,0),hx(0x3f8fe0),1.7); sandikci(g,X_-.2,Z_-1.9,.5,.55,.3); fici(g,X_+.5,Z_-1.9,.5); balik(g,(X_-.2,1.12,Z_-1.9),(0,1,0)); balik(g,(X_-.05,1.12,Z_-1.75),(0,2.2,0),hx(0xffb27a))
    if id_=='baharat':
        for i,k in enumerate((hx(0xe8343c),hx(0xf5841e),hx(0xf2c12e))): x=X_-.95+i*.95; g.torna((x,.62,Z_-1.75),[(.001,0),(.32,0),(.42,.18),(.40,.42),(.44,.46),(.36,.46)],14,doku='cuval',ux=2); g.torna((x,1.04,Z_-1.75),[(.37,0),(.18,.20),(.001,.30)],14,doku='kum',renk=k*1.15)
    if id_=='hazine':
        x,z=X_-1.2,Z_-1.7; g.kutu((x,.92,z),(1.2,.6,.76),doku='tahta',pah=.03,olcek=1.2); g.torna((x-.61,1.22,z-.02),[(.38,0),(.38,1.22)],14,r=(0,0,-pi/2),doku='tahta'); [g.kutu((x+d,1.02,z),(.11,.86,.80),doku='altin',pah=.02) for d in(-.45,.45)]; g.kutu((x,1.18,z+.40),(.24,.28,.06),doku='altin',pah=.02); [top(g,(x+q.uniform(-.8,.8),.66,z+.5+q.random()*.3),.06,'altin',n=6,m=4,s=(1,.4,1)) for i in range(16)]
        for a in(.78,-.78): g.kutu((X_+1.6,.92,Z_+1.7),(1.1,.05,.2),r=(0,a,0),doku='duz',renk=KIR,pah=.01)
L.append(g)
# ---- göl süsü ve sahil eşyası (dünya koordinatı) ----
g=Ag('golsus'); q=np.random.default_rng(31); cx,cz=1.,50.5
for i in range(26):
    a=i/26*2*pi+q.uniform(-.08,.08); x,z=cx+math.cos(a)*11.45,cz+math.sin(a)*6.75
    if math.hypot(x+6,z-45.5)<2.6: continue
    if i%2==0: sazlik(g,x,z,q,6,q.uniform(.75,1.05)); sazlik(g,x+q.uniform(-.4,.4),z+q.uniform(-.25,.25),q,4,.7)
    else: kaya(g,(x,.02,z),q.uniform(.16,.34),(1.2,.75,1),hx(0xe0d8c8),.7*(i%3==0),9,5,q); kaya(g,(x+.35,.0,z+.12),q.uniform(.10,.18),(1.1,.7,1),hx(0xcfc6b6),0,8,5,q)
for kx,kz,n in((-3.4,47.6,5),(5.6,49.2,6),(-1.6,53.6,5),(8.2,52.4,3)):
    for i in range(n): nilufer(g,kx+q.normal()*.75,kz+q.normal()*.5,q.uniform(.24,.46),q,[hx(0xff9fd0),BEYAZ,None][i%3])
L.append(g)
g=Ag('sahil'); q=np.random.default_rng(77); ky=lambda x:60.6+math.sin(x*.23)*.7+math.sin(x*.07+1)*1.1
def bos(x): return not(-21.4<x<-7.6 or 6.4<x<9.6)
for i in range(46):
    x=-44+i*2+q.uniform(-.7,.7)
    if not bos(x): continue
    z=ky(x)-q.uniform(.1,1.9)
    if i%3==0: kaya(g,(x,.03,z),q.uniform(.18,.42),(1.2,.75,1),hx(0xded5c5),.5*(i%2),10,6,q); kaya(g,(x+.45,.0,z+.2),.16,(1.1,.7,1),hx(0xcfc6b6),0,8,5,q)
    elif i%3==1: ot(g,x,ky(x)-2.3-q.random()*.5,9,.5,hx(0xa8c456),q); ot(g,x+.3,ky(x)-2.5,6,.4,hx(0x8fbf4a),q)
    else: # deniz yıldızı
        k=[hx(0xff8a4a),hx(0xff6f8a)][i%2]; [g.silindir((x,.04,z),(x+math.cos(a)*.17,.02,z+math.sin(a)*.17),.05,.015,n=5,doku='duz',renk=k) for a in np.arange(5)*1.257+i]
def semsiye(x,z,k,eg=.25):
    u=A(math.sin(eg),math.cos(eg),0); p=A(x,0,z); g.silindir(p,p+u*1.75,.03,n=6,doku='boyali'); T=p+u*1.78; X1=A(math.cos(eg),-math.sin(eg),0); Z1=A(0,0,1)
    for i in range(10): a0,a1=i/10*2*pi,(i+1)/10*2*pi; g.yuzey(lambda s,v:T+(X1*math.cos(a0+(a1-a0)*s)+Z1*math.sin(a0+(a1-a0)*s))*.98*v-u*(.42*v**1.7),2,4,'kumas',k if i%2 else KRM)
    top(g,T+u*.03,.05,'altin',n=6,m=4)
def havlu(x,z,a,k): T0=g.T; g.yer((x,.03,z),(0,a,0)); [g.kutu((-.30+(i+.5)*.12,0,0),(.12,.025,1.25),doku='kumas',renk=k if i%2 else KRM,pah=0) for i in range(5)]; g.torna((-.30,.06,-.5),[(.08,0),(.08,.6)],8,r=(0,0,-pi/2),doku='kumas',renk=k); g.T=T0
for x,k,s in((-3.6,KIR,1),(15.6,MAV*1.2,-1),(-26.5,hx(0x2fb0a0),1)): z=ky(x)-1.35; semsiye(x,z,k,.22*s); havlu(x+.75*s,z+.15,.2*s,k)
x=-1.2;z=ky(x)-1.0; g.torna((x,0,z),[(.55,0),(.42,.22),(.40,.22)],14,doku='kum'); [g.torna((x+math.cos(a)*.28,.18,z+math.sin(a)*.28),[(.12,0),(.10,.26),(.13,.28),(.13,.33),(.001,.34)],8,doku='kum',renk=BEYAZ*1.08) for a in(.6,2.2,3.8,5.4)]; g.torna((x,.2,z),[(.16,0),(.13,.36),(.17,.38),(.001,.62)],9,doku='kum',renk=BEYAZ*1.08); g.ip((x,.75,z),(x,1.05,z),r=.012,doku='koyu'); g.kutu((x+.1,1.0,z),(.18,.11,.01),doku='duz',renk=KIR,pah=0); g.torna((x+.75,0,z+.25),[(.10,0),(.14,.22),(.12,.22)],10,doku='duz',renk=hx(0x3fb0f0)); g.halka((x+.75,.22,z+.25),.13,.014,10,4,rot_=(pi/2.6,0,0),doku='duz',ay=.5)
for x,a in((12.2,.5),(-24.2,-1.0)): z=ky(x)-1.1; T0=g.T; g.yer((x,.05,z),(.0,a,.16)); kayik(g,1.9,.74,.34,hx(0x2f9fb4) if x>0 else hx(0xe0a030)); g.T=T0
for x,z,a in((3.2,ky(3.2)-.8,.5),(-30.5,ky(-30.5)-.9,2.4),(21.5,ky(21.5)-.7,-.6)): p=A(x,.12,z); d=A(math.cos(a),0,math.sin(a)); g.silindir(p-d*.8,p+d*.8,.14,.10,n=8,doku='kabuk',renk=hx(0xe8d8c0)*1.2); g.silindir(p+d*.2,p+d*.45+A(-d[2]*.3,.32,d[0]*.3),.06,.03,n=6,doku='kabuk',renk=hx(0xe8d8c0)*1.2)
for x in(-34,-23.2,17.8,27.5): palmiye(g,x,ky(x)-2.0,0,q.uniform(2.3,2.9),q,.8)
L.append(g)
# ---- açıktaki sandallar ----
for i,(k,kd) in enumerate(((hx(0xd9404a),hx(0xf5a550)),(hx(0x3a8fe0),BEYAZ),(hx(0x44b06a),hx(0xb4b4bc)))):
    g=Ag('sandal%d'%i); kayik(g,2.1,.80,.34,k); kedicik(g,(0,.24,-.35),0,kd)
    for s in(-1,1): g.silindir((s*.18,.42,-.12),(s*1.02,.03,-.10),.022,n=5,doku='tahta'); g.kutu((s*1.06,.02,-.10),(.28,.025,.13),r=(0,0,-s*.42),doku='tahta',pah=0)
    g.silindir((.12,.40,-.1),(.10,1.02,1.15),.018,.008,n=5,doku='tahta'); g.ip((.10,1.02,1.15),(.12,.04,1.32),r=.006); top(g,(.12,.05,1.32),.05,renk=KIR,n=7,m=5); g.torna((0,.17,.42),[(.001,0),(.13,0),(.17,.14),(.14,.14),(.13,.08),(.001,.08)],10,doku='cuval'); balik(g,(.02,.30,.42),(0,.7,0),o=.75); L.append(g)
cikis(L,'/home/claude/work/liman3d/balikci')
