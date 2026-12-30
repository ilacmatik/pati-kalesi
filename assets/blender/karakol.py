# v186: İleri Karakol: kütük palanga, gözcü kulesi, sancaklı çadır, erzak yığını, kamp ateşi. karakol2 (10. seviye): taş kule, ikinci çadır
from yapi import *
L=[]; q=np.random.default_rng(86); LC=hx(0x4a78d8); TS=hx(0xfff2d8); KD=hx(0xf0443c); BJ=hx(0xffe8bc)
def kemerP(g,p,a=0,w=.30,h=.44,k=KRM):
    with yerde(g,p,a): g.kutu((0,0,0),(w,h,.07),doku='pencere',tam=True,mat=1,pah=.01); g.torna((0,h/2,-.035),[(w/2,0),(w/2,.07),(.001,.07)],12,r=(pi/2,0,0),doku='duz',renk=hx(0xffe08a),mat=1); g.halka((0,h/2,.02),w/2+.045,.045,10,5,rot_=(-pi/2,0,0),doku='siva',renk=k,ay=.5); [g.kutu((s*(w/2+.045),0,.02),(.09,h,.10),doku='siva',renk=k,pah=.012) for s in(-1,1)]; g.kutu((0,-h/2-.04,.04),(w+.18,.07,.14),doku='siva',renk=k,pah=.012)
def burc(g,x0,x1,y,z,yon='x',n=5,k=BEYAZ,b=.26):
    for i in range(n): t=x0+(x1-x0)*i/max(1,n-1); p=(t,y+.12,z) if yon=='x' else (z,y+.12,t); g.kutu(p,(b,.25,.2) if yon=='x' else (.2,.25,b),doku='tas',renk=k,pah=.03,olcek=.9)
def kukla(g,x,z,k=KIR,a=0): # talim kuklası
    with yerde(g,(x,0,z),a): g.silindir((0,0,0),(0,.95,0),.05,n=6,doku='kabuk'); g.silindir((-.42,.98,0),(.42,.98,0),.045,n=6,doku='kabuk'); g.torna((0,.55,0),[(.001,0),(.17,.02),(.21,.22),(.19,.44),(.08,.52)],10,doku='cuval',keskin=False); top(g,(0,1.28,0),.18,'cuval',BEYAZ,10,7); [g.silindir((s*.10,1.40,0),(s*.15,1.56,0),.055,.008,n=5,doku='cuval') for s in(-1,1)]; g.halka((0,1.30,0),.185,.022,12,4,doku='kumas',renk=k); [g.kutu((0,.82,.20),(.20,.035,.01),r=(0,0,r_),doku='duz',renk=k,pah=0) for r_ in(.78,-.78)]; g.halka((0,.60,0),.20,.018,12,4)
def hedef(g,x,z,y=.78,a=0,R=.38):
    with yerde(g,(x,0,z),a): [g.silindir((s*.26,0,-.02),(s*.10,y+.3,-.10),.03,n=5,doku='koyu') for s in(-1,1)]; g.silindir((0,0,-.42),(0,y+.2,-.12),.03,n=5,doku='koyu'); [g.torna((0,y,-.05+.012*i),[(r,0),(r,.08),(.001,.085)],22,r=(pi/2,0,0),doku='saman' if i==0 else 'duz',renk=k) for i,(r,k) in enumerate(((R,BEYAZ),(R*.86,BEYAZ),(R*.66,KIR),(R*.44,BEYAZ),(R*.22,KIR)))]; [ (g.silindir((dx,y+dy,.04),(dx*1.3,y+dy+.06,.46),.010,n=4,doku='tahta'),g.kutu((dx*1.3,y+dy+.06,.44),(.06,.06,.10),doku='tuy',renk=SARI,pah=0)) for dx,dy in((.06,.08),(-.10,-.04))]
def silahlik(g,x,z,a=0):
    with yerde(g,(x,0,z),a): [g.silindir((s*.55,0,0),(s*.55,.95,0),.04,n=6,doku='koyu') for s in(-1,1)]; [g.silindir((-.6,y,0),(.6,y,0),.035,n=6,doku='tahta') for y in(.42,.86)]; [ (g.kutu((dx,.72,.06),(.055,.62,.02),doku='celik',pah=.006),g.kutu((dx,.38,.06),(.18,.04,.05),doku='altin',pah=.008),g.silindir((dx,.36,.06),(dx,.20,.06),.022,n=5,doku='koyu')) for dx in(-.38,-.14,.10)]; g.silindir((.36,.05,.07),(.36,1.35,.02),.02,n=5,doku='tahta'); g.silindir((.36,1.33,.02),(.36,1.58,.01),.05,.004,n=4,doku='celik')
def kalkan(g,p,a=0,k=LC,R=.24):
    with yerde(g,p,a): g.torna((0,0,-.02),[(R,0),(R,.03),(R*.5,.07),(.001,.08)],18,r=(pi/2,0,0),doku='boyali',renk=k); g.halka((0,0,.01),R,.026,18,5,rot_=(pi/2,0,0),doku='altin'); top(g,(0,0,.065),.06,'altin',n=8,m=5)

def cuv(g,x,z,o=1,y=0): g.torna((x,y,z),[(r_*o,h*o) for r_,h in((.001,0),(.17,0),(.235,.09),(.22,.24),(.13,.33),(.06,.345),(.085,.41),(.001,.40))],10,doku='cuval',keskin=False)
def palanga(g,a0,a1,R=1.62,h=.62): # sivri uçlu kütük duvar
    n=int((a1-a0)*R/.20)
    for i in range(n+1):
        a=a0+(a1-a0)*i/n; x,z=math.sin(a)*R,math.cos(a)*R; H=h*q.uniform(.93,1.10)*(.72 if z>.55 else 1); g.silindir((x,0,z),(x,H,z),.098,.092,n=7,doku='kabuk'); g.silindir((x,H,z),(x,H+.17,z),.092,.006,n=7,doku='tahta',renk=hx(0xffdca0))
    for y in(.18,.36):
        P=[(math.sin(a)*(R-.10),y,math.cos(a)*(R-.10)) for a in np.linspace(a0,a1,max(4,n//2))]; [g.silindir(u,v,.032,n=5,doku='halat' if y>.3 else 'tahta',kapak=False) for u,v in zip(P[:-1],P[1:])]
def cadir(g,x,z,o,k,a=0): # çizgili sivri çadır, önü açık
    with yerde(g,(x,.10,z),a,o):
        N=12
        for i in range(N):
            a0,a1=-pi+i*2*pi/N,-pi+(i+1)*2*pi/N; am=(a0+a1)/2; kk=k if i%2 else BJ
            if abs(am)<.45: continue
            f=lambda u,v,a0=a0,a1=a1:((lambda t,r,y:(math.sin(t)*r,y,math.cos(t)*r))(a0+(a1-a0)*u,.62-.05*v,.62*v)); g.yuzey(f,2,3,'kumas',kk,2)
            f=lambda u,v,a0=a0,a1=a1:((lambda t,r,y:(math.sin(t)*r,y,math.cos(t)*r))(a0+(a1-a0)*u,.70*(1-v)**.85+.02,.60+.72*v)); g.yuzey(f,2,5,'kumas',kk,2)
        for s in(-1,1): f=lambda u,v:((lambda t,r,y:(math.sin(t)*r,y,math.cos(t)*r))(s*(.02+.50*u),.70*(1-v)**.85+.02,.60+.72*v)); g.yuzey(f,2,5,'kumas',k if s>0 else BJ,2); g.yuzey(lambda u,v:(s*(.22+.10*u),.62*(1-v),.60+.10*u-.03*v),2,3,'kumas',KRM,2)
        P=[(math.sin(t)*.71,.60,math.cos(t)*.71) for t in np.linspace(0,2*pi,25)]; [g.silindir(u,v,.028,n=5,doku='altin',kapak=False) for u,v in zip(P[:-1],P[1:])]; g.kutu((0,.30,-.30),(.8,.6,.3),doku='koyu',renk=hx(0x6a4a3a),pah=0); top(g,(0,1.36,0),.06,'altin',n=9,m=6); bayrakD(g,0,0,1.34,.42,LC,.34,.20)
def ates(g,x,z):
    [kaya(g,(x+math.sin(a)*.22,.03,z+math.cos(a)*.22),.075,(1,.8,1),hx(0xd8d0c4),0,6,4,q) for a in np.arange(0,6.2,.9)]; [g.silindir((x+math.sin(a)*.17,.03,z+math.cos(a)*.17),(x-math.sin(a)*.04,.24,z-math.cos(a)*.04),.03,n=5,doku='kabuk') for a in(0,2.1,4.2)]
    for r,h,k in((.13,.36,hx(0xff7a20)),(.085,.30,hx(0xffb030)),(.045,.22,hx(0xfff0a0))): g.torna((x,.05,z),[(.001,0),(r,.07),(r*.8,h*.45),(.001,h)],8,doku='duz',renk=k,mat=1,keskin=False)
def kule(g,x,z,H,tas):
    if tas:
        g.torna((x,0,z),[(.56,0),(.56,.12),(.46,.2),(.42,H-.12),(.54,H),(.54,H+.10),(.001,.10+H)],18,doku='tas',renk=TS,ux=4); [kemerP(g,(x+math.sin(a)*.435,H*.55,z+math.cos(a)*.435),a,.20,.34) for a in(.2,1.8)]; [g.kutu((x+math.sin(a)*.50,H+.2,z+math.cos(a)*.50),(.18,.24,.12),r=(0,a,0),doku='tas',renk=TS,pah=.02) for a in np.arange(0,6.2,2*pi/9)]
    else:
        for sx in(-1,1):
            for sz in(-1,1): g.silindir((x+sx*.46,0,z+sz*.46),(x+sx*.38,H,z+sz*.38),.085,.07,n=7,doku='kabuk')
        for y in(H*.33,H*.7): r=.45-.06*y/H; [(g.silindir((x-r,y,z+s*r),(x+r,y,z+s*r),.04,n=5,doku='koyu'),g.silindir((x+s*r,y,z-r),(x+s*r,y,z+r),.04,n=5,doku='koyu')) for s in(-1,1)]
        [(g.silindir((x-.44,.1,z+s*.45),(x+.40,H-.1,z+s*.40),.03,n=5,doku='tahta'),g.silindir((x+s*.45,.1,z+.44),(x+s*.40,H-.1,z-.40),.03,n=5,doku='tahta')) for s in(-1,1)]
        [g.kutu((x-.45+i*.18,H,z),(.17,.09,1.10),doku='tahta',renk=tj(k=.1),pah=.012) for i in range(6)]; [(g.kutu((x,H+.24,z+s*.52),(1.12,.30,.05),doku='tahta',renk=hx(0xffc890),pah=.012),g.kutu((x+s*.52,H+.24,z),(.05,.30,1.12),doku='tahta',renk=hx(0xffc890),pah=.012)) for s in(-1,1)]
        [g.silindir((x+s*.13,0,z+.66),(x+s*.13,H+.1,z+.50),.026,n=5,doku='tahta') for s in(-1,1)]; [g.silindir((x-.14,.25+i*.28,z+.645-i*.018),(x+.14,.25+i*.28,z+.645-i*.018),.02,n=5,doku='tahta') for i in range(int(H/.28))]
    [g.silindir((x+sx*.40,H+.1,z+sz*.40),(x+sx*.40,H+.98,z+sz*.40),.045,n=6,doku='boyali',renk=KRM) for sx in(-1,1) for sz in(-1,1)]
    g.torna((x,H+.96,z),[(.74,0),(.76,.05),(.40,.42),(.05,.82),(.001,.84)],8 if not tas else 18,doku='kiremit',renk=KD,ux=4); g.torna((x,H+.95,z),[(.77,0),(.78,.03),(.74,.06)],18 if tas else 8,doku='altin'); top(g,(x,H+1.82,z),.06,'altin',n=9,m=6); bayrakD(g,x,z,H+1.78,.55,LC,.44,.26)
    g.torna((x+.30,H+.1,z+.30),[(.10,0),(.13,.02),(.16,.30),(.18,.32)],10,doku='altin') # çan
def kapi(g): # iki direk, üstte tahta levha ve pati
    for s in(-1,1): g.silindir((s*.46,0,1.60),(s*.46,1.34,1.60),.11,.10,n=8,doku='kabuk'); g.silindir((s*.46,1.34,1.60),(s*.46,1.56,1.60),.10,.006,n=8,doku='tahta',renk=hx(0xffdca0)); kalkan(g,(s*.46,.86,1.72),0,LC if s<0 else KIR,.17)
    g.kutu((0,1.18,1.62),(1.16,.26,.09),doku='tahta',renk=hx(0xffc078),pah=.025); [top(g,(dx,1.18+dy,1.675),1,'altin',n=8,m=5,s=(rx,ry,.02)) for dx,dy,rx,ry in((0,-.03,.055,.045),(-.075,.025,.022,.028),(-.026,.055,.022,.03),(.026,.055,.022,.03),(.075,.025,.022,.028))]
def zemin(g): g.torna((0,-.02,0),[(1.72,0),(1.72,.05),(1.60,.10),(.001,.11)],30,doku='toprak',renk=hx(0xffe8c8),ux=7)
g=Ag('karakol'); zemin(g); palanga(g,.36,2*pi-.36); kapi(g); kule(g,-.72,-.62,1.95,False); cadir(g,.66,-.50,.92,KD,.25); ates(g,.10,.62); sandikci(g,.98,.62,.34,.08,.2); sandikci(g,.78,.92,.26,.08,.5); cuv(g,1.12,.98,.72,.08); fici(g,-1.08,.52,.08,.62); silahlik(g,-.62,.62,.25) ; L.append(g)
g=Ag('karakol2'); zemin(g); palanga(g,.36,2*pi-.36,h=.70); kapi(g); kule(g,-.74,-.60,2.35,True); cadir(g,.60,-.68,1.0,KD,.22); cadir(g,1.02,.34,.66,LC*1.1,-.35); ates(g,.05,.55); sandikci(g,.52,.98,.30,.08,.2); cuv(g,.90,1.06,.66,.08); fici(g,-1.10,.42,.08,.62); fici(g,-1.12,.10,.08,.60,hx(0x9ad0f0)); silahlik(g,-.66,.72,.25); [(g.silindir((s*.80,0,1.70),(s*.80,1.0,1.70),.03,n=6,doku='metal'),top(g,(s*.80,1.10,1.70),.10,renk=hx(0xffd880),n=9,m=6,mat=1)) for s in(-1,1)]; L.append(g)
g=Ag('kr_sancak')
for s_ in(-1,1): # çapraz iki mızrak ve flama, önde patili büyük kalkan
    g.silindir((-s_*.62,-.80,-.04*s_),(s_*.62,.72,-.04*s_),.05,n=8,doku='tahta'); g.silindir((s_*.62,.72,-.04*s_),(s_*.80,.94,-.04*s_),.10,.004,n=6,doku='celik'); g.yuzey(lambda u,v:(s_*(.56-.50*u*(1-.0*v)),.66+.10*u-.34*v*(1-.55*u),-.10+.05*math.sin(u*pi*2)),8,4,'kumas',KIR*1.15,2)
g.torna((0,-.12,.02),[(.70,0),(.70,.08),(.36,.16),(.001,.18)],30,r=(pi/2,0,0),doku='boyali',renk=LC*1.1); g.halka((0,-.12,.08),.70,.075,30,7,rot_=(pi/2,0,0),doku='altin'); [top(g,(dx,-.14+dy,.21),1,'altin',n=11,m=6,s=(rx,ry,.04)) for dx,dy,rx,ry in((0,-.12,.20,.16),(-.26,.09,.08,.10),(-.09,.20,.08,.11),(.09,.20,.08,.11),(.26,.09,.08,.10))]; L.append(g)
cikis(L,'/home/claude/work/liman3d/karakol')
