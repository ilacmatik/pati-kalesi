from yapi import *
q=np.random.default_rng(5); CIC=[hx(0xff6f9f),hx(0xffd84a),hx(0xffffff),hx(0xb77cff),hx(0xff8a4a)]; Y0,Y1=hx(0x3f8a2e),hx(0x9ad452); TS=hx(0xfff4e0); KU=hx(0xfff0d0)
g=Ag('meydan')
def cic(x,y,z,k,r=.085): # yassı taç yapraklar ve göbek
    k=k*q.uniform(.92,1.05); a0=q.random()*2; V=[(x,y+.01,z)]; [V.append((x+math.sin(a0+i*pi/5)*r*(1.12 if i%2 else .62),y+(.035 if i%2 else .0),z+math.cos(a0+i*pi/5)*r*(1.12 if i%2 else .62))) for i in range(10)]
    g.ek(V,[(0,1,0)]*11,[(.5,.5)]*11,[(0,1+i,1+(i+1)%10) for i in range(10)],'duz',k,2); top(g,(x,y+r*.18,z),r*.38,renk=SARI if k[1]<.6 or k[2]>.3 else hx(0xb8651c),n=5,m=3)
def bordur(KS,ara=(),az=0):
    n=0
    for (ax,az_),(bx,bz) in zip(KS[:-1],KS[1:]):
        l=math.hypot(bx-ax,bz-az_); m=max(1,round(l/.46))
        for i in range(m):
            t=(i+.5)/m; x,z=ax+(bx-ax)*t,az_+(bz-az_)*t
            if any(math.hypot(a[0]-x,a[1]-z)<a[2] for a in ara): continue
            n+=1; yaprakTopu(g,(x+q.uniform(-.02,.02),.15,z+q.uniform(-.02,.02)),.27*q.uniform(.93,1.08),Y0,Y1*.92,q,4,s=(1,.80,1),n=6,m=3,L=.10)
            if az and n%2: continue
            cic(x+q.uniform(-.08,.08),.37,z+q.uniform(-.08,.08),CIC[(n//2)%5],.10)
def cesme(x,z,b):
    with yerde(g,(x,0,z),0,b):
        g.torna((0,0,0),[(1.46,0),(1.44,.10),(1.34,.14)],26,doku='tas',renk=TS,ux=8); g.torna((0,.12,0),[(1.18,0),(1.16,.34),(1.24,.40),(1.24,.48),(1.05,.48),(1.05,.36)],26,doku='siva',renk=TS,ux=6); [g.kutu((math.sin(a)*1.20,.30,math.cos(a)*1.20),(.10,.34,.08),r=(0,a,0),doku='siva',renk=KRM,pah=.02) for a in np.arange(10)*pi/5]
        g.torna((0,.50,0),[(1.06,0),(.70,.012),(.40,.0),(.001,.02)],26,doku='duz',renk=hx(0x56c8f2)); [g.halka((0,.512,0),r,.012,24,3,doku='duz',renk=hx(0xd8f6ff)) for r in(.52,.80)]
        g.torna((0,.40,0),[(.30,0),(.26,.10),(.14,.18),(.12,.48),(.18,.60),(.34,.70),(.60,.78),(.64,.86),(.54,.86),(.50,.80)],18,doku='siva',renk=TS,ux=3,keskin=False); g.torna((0,1.22,0),[(.55,0),(.001,.015)],18,doku='duz',renk=hx(0x6fd8f8)); g.torna((0,1.20,0),[(.12,0),(.08,.12),(.10,.20)],10,doku='altin')
        top(g,(0,1.50,0),.17,'altin',n=12,m=8); top(g,(0,1.69,.03),.12,'altin',n=10,m=7); [g.silindir((s*.07,1.76,.02),(s*.10,1.88,.01),.045,.006,n=5,doku='altin') for s in(-1,1)]
        for i in range(8): # su perdeleri
            a=i/8*2*pi; P=[A(math.sin(a)*(.60+.34*t),1.23-.72*t*t,math.cos(a)*(.60+.34*t)) for t in np.linspace(0,1,5)]; [g.silindir(u,v,.035,.03,n=5,doku='duz',renk=hx(0xc8f1ff),kapak=False) for u,v in zip(P[:-1],P[1:])]; top(g,P[-1],.07,renk=BEYAZ,n=6,m=4,s=(1,.35,1))
def fener(x,z): g.torna((x,0,z),[(.15,0),(.13,.10),(.06,.16),(.045,.8),(.06,.85),(.04,.9),(.038,1.45),(.10,1.50)],9,doku='metal',renk=BEYAZ*1.4); g.torna((x,1.50,z),[(.09,0),(.15,.26),(.001,.27)],6,doku='duz',renk=hx(0xffe28a),mat=1); [g.silindir((x+math.cos(a)*.095,1.5,z+math.sin(a)*.095),(x+math.cos(a)*.155,1.77,z+math.sin(a)*.155),.013,n=4,doku='metal') for a in np.arange(6)*pi/3]; g.torna((x,1.76,z),[(.21,0),(.09,.13),(.03,.17),(.02,.24)],6,doku='metal',renk=BEYAZ*1.4)
def bank(x,z,a):
    with yerde(g,(x,0,z),a): [g.kutu((0,.38,dz),(1.2,.05,.11),doku='tahta',renk=tj(k=.06),pah=.012) for dz in(-.13,0,.13)]; [g.kutu((0,.54+i*.13,-.21-i*.025),(1.2,.10,.045),r=(-.18,0,0),doku='tahta',renk=tj(k=.06),pah=.012) for i in(0,1)]; [ (g.kutu((s*.48,.19,0),(.06,.38,.36),doku='metal',pah=.012),g.kutu((s*.48,.56,-.23),(.05,.42,.05),r=(-.18,0,0),doku='metal',pah=.01),g.kutu((s*.56,.52,.0),(.05,.04,.36),doku='koyu',pah=.01)) for s in(-1,1)]
def tarh(x,z,w,d,k):
    g.kutu((x,.07,z),(w,.12,d),doku='toprak',pah=.02,olcek=1.0)
    for s in(-1,1): n=round(w/.42); [g.kutu((x-w/2+w*(i+.5)/n,.09,z+s*(d/2+.04)),(w/n-.02,.18,.13),doku='tas',renk=TS,pah=.03,olcek=.7) for i in range(n)]; n=round((d+.2)/.42); [g.kutu((x+s*(w/2+.04),.09,z-d/2-.1+(d+.2)*(i+.5)/n),(.13,.18,(d+.2)/n-.02),doku='tas',renk=TS,pah=.03,olcek=.7) for i in range(n)]
    a,b=int(w/.46),int(d/.46)
    for i in range(a):
        for j in range(b): c=CIC[(j+k)%5]; u=x+(i-(a-1)/2)*(w/a)+q.uniform(-.03,.03); v=z+(j-(b-1)/2)*(d/b)+q.uniform(-.03,.03); yaprakTopu(g,(u,.19,v),.13,Y0,Y1,q,4,n=5,m=3,L=.09); cic(u,.36,v,c,.125)
def agacT(x,z,k): # budanmış süs ağacı
    g.torna((x,0,z),[(.24*k,0),(.28*k,.22),(.24*k,.22)],10,doku='siva',renk=hx(0xd87850)); g.silindir((x,.2,z),(x,.75*k,z),.06,n=6,doku='kabuk'); yaprakTopu(g,(x,.92*k,z),.44*k,Y0,Y1,q,20,n=9,m=6,L=.14); yaprakTopu(g,(x,1.42*k,z),.29*k,Y0*1.1,Y1*1.1,q,14,n=8,m=5,L=.12); top(g,(x,1.74*k,z),.05,renk=KIR,n=6,m=4)
def yol(x,z,w,d): # kum yol, taş kenarlı
    g.kutu((x,.018,z),(w,.03,d),doku='kum',renk=KU*1.0,pah=0,olcek=2.2)
def cevre(X,Z,w,d,s): k=-s; f=lambda u,v:(X+u*k,Z+v); return [f(-w,-d),f(w-1.4,-d),f(w,-d+1.5),f(w,.1),f(w-3.5,d),f(-w+1.5,d),f(-w,d-2.6),f(-w,-d)]
# Kraliyet Bahçesi
X,Z,w,d=-7,-11.4,6,5.1; bordur(cevre(X,Z,w,d,-1),[(X,Z+d,1.05),(X+w,Z-1.2,1.05)])
yol(X,Z-1.2,w*2-1.4,1.3); yol(X,Z+d/2+.1,1.3,d+1.6); yol(X,Z-d/2-.4,1.3,d-2.2); yol(X+w+.7,Z-1.2,2.6,1.3)
g.torna((X,.0,Z-1.2),[(2.35,.0),(2.33,.05),(2.15,.055)],30,doku='tas',renk=TS,ux=12); g.torna((X,.052,Z-1.2),[(2.16,0),(.001,.005)],28,doku='kum',renk=KU,ux=8); cesme(X,Z-1.2,1.12)
tarh(X-3.75,Z-3.5,3.1,1.9,0); tarh(X+3.35,Z-3.5,2.6,1.9,2); tarh(X-3.35,Z+1.35,2.7,2.2,1); tarh(X+2.95,Z+.75,2.3,1.5,3); tarh(X-2.5,Z+3.75,2.3,1.1,4)
for x,z,k in((-5.35,-4.35,1.1),(4.1,-4.45,1),(-5.3,1.6,1.05),(-1.35,-4.4,.85),(1.35,-4.4,.85),(1.45,3.9,.95),(-1.45,3.0,.85),(2.2,2.75,.9),(-4.3,4.2,.9)): agacT(X+x,Z+z,k)
for x,z in((-1.05,1.75),(1.05,1.75),(w-.8,-2.15),(w-.8,-.25),(-w+1,-1.2)): fener(X+x,Z+z)
bank(X-3.1,Z-2.1,0); bank(X+3.1,Z-2.1,0); bank(X-3.1,Z-.3,pi); bank(X+3.1,Z-.35,pi); bank(X+1.0,Z+2.9,-pi/2)
for s in(-1,1): g.torna((X+s*.85,0,Z+d-.1),[(.14,0),(.12,.10),(.06,.14),(.055,1.6),(.10,1.66),(.10,1.72)],9,doku='siva',renk=KRM)
for i in range(13): a=i/12*pi; p=(X+math.cos(a)*.86,1.72+math.sin(a)*.86,Z+d-.1); yaprakTopu(g,p,.15,Y0,Y1,q,5,n=6,m=4,L=.10); i%2==0 and top(g,(p[0]+math.cos(a)*.06,p[1]+math.sin(a)*.06,p[2]+.13),.085,renk=[CIC[0],CIC[2]][i//2%2],n=7,m=5)
# Tören Meydanı
X,Z,w,d=10.45,-11.4,5.85,5.1; bordur(cevre(X,Z,w,d,1),[(X,Z+d,1.15),(X-w,Z-1.2,1.05)])
pw,pd,PZ=w-1.0,d-.75,Z-.1; yol(X,Z+d,1.5,1.2); yol(X-w-.4,Z-1.2,3.4,1.3)
n=10;a=pw*2/n;m=round(pd*2/a);b=pd*2/m
for i in range(n):
    for j in range(m):
        x,z=X-pw+a*(i+.5),PZ-pd+b*(j+.5)
        if (x-a/2-X+w)*(d-.1)+(Z+.1-z-b/2)*3.5<1.6 and z>Z: continue
        g.kutu((x,.04,z),(a-.03,.085,b-.03),doku='siva',renk=(hx(0xfff6e4) if (i+j)%2 else hx(0xe6d8ba))*q.uniform(.94,1.0),pah=.022,olcek=1.4)
l=pd*2-1.4; g.kutu((X,.094,PZ+.7),(1.72,.022,l+.1),doku='altin',pah=0,olcek=2); g.kutu((X,.104,PZ+.7),(1.5,.022,l),doku='kumas',renk=MAV,pah=0,olcek=2); top(g,(X,.112,PZ+2.9),.36,'altin',n=14,m=4,s=(1.15,.06,.9)); [top(g,(X+math.sin(t)*.56,.112,PZ+2.82-math.cos(t)*.5),.14,'altin',n=10,m=4,s=(1,.14,1)) for t in(-.75,-.25,.25,.75)]
K0=PZ-pd
for i,(ww,yy,dd,zz) in enumerate(((3.8,.10,1.7,1.0),(3.3,.27,1.35,.92),(2.8,.44,1.05,.85))): g.kutu((X,yy+.06,K0+zz),(ww,.18,dd),doku='siva',renk=TS,pah=.03); g.kutu((X,yy+.145,K0+zz+dd/2),(ww,.03,.04),doku='altin',pah=0)
g.kutu((X,.12,K0+1.98),(1.3,.16,.4),doku='siva',renk=TS,pah=.02); g.kutu((X,.215,K0+1.85),(1.0,.02,.7),doku='kumas',renk=MAV,pah=0)
g.kutu((X,.78,K0+.82),(.80,.42,.62),doku='altin',pah=.04); g.kutu((X,1.01,K0+.84),(.66,.10,.52),doku='kumas',renk=KIR,pah=.04); g.kutu((X,1.36,K0+.52),(.84,1.10,.14),doku='altin',pah=.05); g.kutu((X,1.34,K0+.60),(.62,.78,.07),doku='kumas',renk=KIR,pah=.03); g.torna((X,1.88,K0+.45),[(.36,0),(.36,.14),(.001,.14)],16,r=(pi/2,0,0),doku='altin'); top(g,(X,1.92,K0+.62),.10,renk=MAV,n=9,m=6,s=(1.1,.95,.4))
for s in(-1,1): g.kutu((X+s*.40,1.12,K0+.84),(.12,.10,.56),doku='altin',pah=.03); g.kutu((X+s*.40,1.98,K0+.52),(.09,.12,.12),doku='altin',pah=.02); top(g,(X+s*.40,2.09,K0+.52),.08,'altin',n=8,m=6); g.torna((X+s*1.12,.58,K0+.85),[(.18,0),(.26,.30),(.22,.30)],11,doku='siva',renk=hx(0xd87850)); yaprakTopu(g,(X+s*1.12,1.05,K0+.85),.28,Y0,Y1,q,12,n=8,m=5,L=.12); [cic(X+s*1.12+dx,1.24,K0+.95+dz,CIC[0],.08) for dx,dz in((-.1,0),(.1,.05),(0,.12))]
for s in(-1,1):
    for k in(-1,0,1):
        x=X-2.55 if s<0 and k>0 else X+s*(pw-.05); z=PZ+k*(pd-.1); c=MAV if k else KIR; g.torna((x,.06,z),[(.28,0),(.26,.10),(.18,.16),(.17,.26),(.08,.32)],11,doku='siva',renk=TS); g.silindir((x,.3,z),(x,3.3,z),.055,.045,n=8,doku='boyali',renk=KRM); top(g,(x,3.40,z),.12,'altin',n=9,m=6); g.silindir((x+s*.05,3.16,z),(x-s*.82,3.16,z),.025,n=5,doku='altin')
        g.yuzey(lambda u,v:(x-s*(.06+.70*u),3.13-(1.05+.20*(1-abs(u*2-1)))*v,z+.05*math.sin(v*5+u*2)*v),5,6,'kumas',c); [top(g,(x-s*.41,2.62,z+f*.045+.02),.13,'altin',n=9,m=5,s=(1.1,.95,.25)) for f in(-1,1)]
for s in(-1,1):
    x,z=X+s*(pw-1.0),K0+1.0; g.kutu((x,.90,z),(1.2,.08,.10),doku='tahta',pah=.015); g.kutu((x,.14,z),(1.2,.08,.34),doku='tahta',pah=.015); [g.kutu((x+u,.48,z),(.10,.95,.12),doku='koyu',pah=.02) for u in(-.56,.56)]
    for i in range(4): u=x-.36+i*.24; g.silindir((u,.16,z+.13),(u,1.45,z+.02),.022,n=5,doku='tahta'); g.silindir((u,1.44,z+.02),(u,1.72,z),.06,.004,n=4,doku='celik'); g.halka((u,1.44,z+.02),.035,.014,7,3,doku='altin')
# depo koruması
D=(10,1.7)
for s in(-1,1):
    x,z=D[0]+s*5.35,D[1]+.1; g.kutu((x,.06,z),(1.1,.12,1.1),doku='tas',renk=TS,pah=.03)
    for i in range(4): c=[MAV,KRM][i%2]; g.kutu((x-.32+i*.213,.85,z-.42),(.205,1.5,.08),doku='boyali',renk=c,pah=.01); [g.kutu((x+u*.42,.85,z-.30+i*.2),(.08,1.5,.195),doku='boyali',renk=c,pah=.01) for u in(-1,1)]
    g.torna((x,1.60,z),[(.80,0),(.44,.36),(.02,.72)],4,r=(0,pi/4,0),doku='kiremit',renk=KIR); top(g,(x,2.36,z),.09,'altin',n=8,m=6); g.torna((x,1.62,z+.50),[(.16,0),(.16,.04),(.001,.045)],14,r=(pi/2,0,0),doku='altin'); g.kutu((x,1.60,z+.44),(.92,.10,.08),doku='boyali',renk=KRM,pah=.015)
    for u in(-1,1):
        mz=z+u*2.55; mx=x+s*.35; [g.silindir((mx+math.cos(a)*.18,0,mz+math.sin(a)*.18),(mx+math.cos(a)*.06,.74,mz+math.sin(a)*.06),.022,n=5,doku='metal') for a in(0,2.1,4.2)]; g.torna((mx,.68,mz),[(.06,0),(.24,.10),(.28,.24),(.24,.24)],11,doku='metal',renk=BEYAZ*1.3); [top(g,(mx+dx,1.02+dy,mz),r,renk=k,n=7,m=5,mat=1,s=(1,1.6,1)) for dx,dy,r,k in((0,0,.16,hx(0xff7a20)),(.05,.10,.09,hx(0xffd040)))]
# yol kenarları ve köy çeşmesi
for P in([(-11.9,-3.75),(-3.4,-3.75)],[(-.35,.9),(-.75,5.2)],[(7,-3.75),(15.3,-3.75)],[(2.75,-.7),(2.35,2.3)],[(2.05,4.6),(1.95,5.6)]): bordur(P,(),1)
g.torna((-2.5,0,-.5),[(1.55,0),(1.53,.04),(.9,.045)],26,doku='kum',renk=KU,ux=8); cesme(-2.5,-.5,.72)
cikis([g],'/home/claude/work/liman3d/meydan')
