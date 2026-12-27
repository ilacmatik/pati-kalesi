# kıyafet, şapka ve el eşyaları: gövde eksenine göre (baş ortası y .985, yarıçap .365)
from canli import *
ALTR=BEYAZ
@contextmanager
def boyut(g,sx=1,sy=1,sz=1,p=(0,0,0)):
    T0=g.T; g.T=(T0[0]@np.diag([sx,sy,sz]),T0[0]@A(*p)+T0[1])
    try: yield
    finally: g.T=T0
def pati(g,p,o=1,k=None,doku='altin',R=(0,0,0)):
    k=BEYAZ if k is None else k
    with yerde(g,p,R[1],o,R[0],R[2]): top(g,(0,-.012,0),.040,doku,k,8,5,s=(1.15,.9,.35)); [top(g,(dx,.030+dy,0),.016,doku,k,6,4,s=(1,1.1,.5)) for dx,dy in((-.046,-.006),(-.016,.014),(.016,.014),(.046,-.006))]
YP=[(.300,.245),(.322,.27),(.326,.36),(.312,.46),(.282,.57),(.232,.665),(.175,.715),(.150,.725)]
def yelek(g,k,ser=None,dugme=True):
    ser=SARI if ser is None else ser
    with boyut(g,1,1,.95): g.torna((0,0,0),YP,20,doku='kumas',renk=k,ux=4,keskin=False); g.halka((0,.258,0),.318,.020,20,5,doku='altin'); g.halka((0,.715,0),.168,.026,16,5,doku='altin')
    g.yuzey(lambda u,v:(-.045+.09*u,.71-.44*v,(.190+.125*math.sin(min(1,v*1.25)*pi/2))+.004),1,7,'altin' if ser is SARI else 'kumas',BEYAZ if ser is SARI else ser)
    if dugme: [top(g,(0,y,z),.017,'celik',n=6,m=4) for y,z in((.60,.268),(.50,.300),(.40,.316))]
def kemer(g,k=None,y=.375):
    with boyut(g,1,1,.95): g.torna((0,0,0),[(.328,y-.032),(.336,y-.025),(.334,y+.025),(.322,y+.032)],20,doku='kabuk',renk=hx(0xffc890)*1.0 if k is None else k,ux=4)
    g.kutu((0,y,.322),(.11,.085,.03),doku='altin',pah=.012); g.kutu((0,y,.336),(.055,.036,.02),doku='koyu',pah=.004)
def zirh(g,k=BEYAZ,om=None,arma=True,doku='celik'):
    om=k if om is None else om
    with boyut(g,1,1,.95): g.torna((0,0,0),[(.330,.40),(.326,.47),(.296,.58),(.244,.675),(.185,.728),(.15,.735)],20,doku=doku,renk=k,ux=3,keskin=False); g.halka((0,.728,0),.168,.024,16,5,doku='altin')
    for s in(-1,1): top(g,(s*.265,.665,0),1,doku,om,11,7,s=(.125,.085,.125),R=(0,0,-s*.55)); g.halka((s*.275,.640,0),.120,.016,14,4,rot_=(0,0,-s*.55),doku='altin'); top(g,(s*.285,.735,0),.022,'altin',n=6,m=4)
    arma and pati(g,(0,.555,.305),1.15,R=(-.32,0,0)); kemer(g)
def etek(g,k,ser): # uzun cüppe
    n=30; P=[(.200,.700),(.262,.62),(.300,.50),(.325,.38),(.362,.22),(.415,.06)]; V=[];N=[];U=[];F=[]
    for j in range(n+1):
        a=j/n*2*pi
        for i,(r,y) in enumerate(P): kv=1+.045*math.sin(a*9)*(max(0,.5-y)/.45)**1.2; V.append((math.sin(a)*r*kv,y,math.cos(a)*r*kv*.95)); N.append((math.sin(a+.35*math.cos(a*9)*max(0,.5-y)),.28,math.cos(a+.35*math.cos(a*9)*max(0,.5-y)))); U.append((abs((j/n*6)%2-1),i/5))
    m=len(P); [F.extend([(j*m+i,j*m+i+1,(j+1)*m+i+1),(j*m+i,(j+1)*m+i+1,(j+1)*m+i)]) for j in range(n) for i in range(m-1)]; g.ek(V,N,U,F,'kumas',k,2)
    with boyut(g,1,1,.95): g.halka((0,.065,0),.415,.018,26,4,doku='duz',renk=ser); g.halka((0,.700,0),.195,.030,16,5,doku='duz',renk=ser)
    g.yuzey(lambda u,v:(-.042+.084*u,.69-.63*v,.200+.205*v**.8+.012),1,7,'duz',ser)
def pelerin(g,k,uz=.80,ser='altin',y=.74,yaka=True):
    f=lambda u,v:(math.sin((u-.5)*2.5)*(.19+.26*v)*(1+.05*math.sin(u*19)*v),y-uz*v,-math.cos((u-.5)*2.5)*(.17+.27*v+.05*v*v)*(1+.06*math.sin(u*19)*v)-.01); g.yuzey(f,16,7,'kumas',k); g.yuzey(lambda u,v:tuple(A(*f(u,.93+.07*v))*A(1.015,1,1.02)),16,1,'altin' if ser=='altin' else 'duz',BEYAZ if ser=='altin' else ser)
    yaka and g.halka((0,y-.005,0),.185,.038,18,6,doku='altin'); yaka and [top(g,(s*.13,y-.02,.13),.034,'altin',n=8,m=5) for s in(-1,1)]
# --- başlıklar ---
def kubbeB(g,r,h,y,k,doku,n=20,m=7,ux=3,mat=0,z=-.01,kes=0): g.torna((0,y,z),[(r*math.cos(a),h*math.sin(a)) for a in np.linspace(kes,pi/2-.01,m)],n,doku=doku,renk=k,ux=ux,keskin=False,mat=mat)
def migfer(g,k=BEYAZ,doku='celik',sor=None,siper=True,ser=True):
    with boyut(g,1,1,.95): kubbeB(g,.392,.318,1.065,k,doku); g.halka((0,1.072,-.01),.392,.024,22,5,doku='altin' if ser else 'celik'); [g.silindir(A(0,1.065+.318*math.sin(a),math.cos(a)*.392-.01),A(0,1.065+.318*math.sin(b),math.cos(b)*.392-.01),.020,n=5,doku='altin') for a,b in zip(np.linspace(.05,pi/2,5)[:-1],np.linspace(.05,pi/2,5)[1:])]
    if siper: [g.yuzey(lambda u,v:(s*(.372-.03*v),1.07-.20*v,-.10+.20*u+.03*v),3,3,doku,k) for s in(-1,1)]
    if sor is not None: tuylu(g,sor,1.36)
    else: g.torna((0,1.375,-.01),[(.05,0),(.055,.03),(.02,.07),(.001,.12)],8,doku='altin')
def tuylu(g,k,y,n=7):
    g.torna((0,y,-.01),[(.05,0),(.045,.06),(.03,.07)],8,doku='altin')
    for i in range(n): t=i/(n-1); top(g,(0,y+.10+.13*math.sin(.6+t*2.2),.10-.44*t),1,'tuy',k*(.85+.3*(i%2)),7,5,s=(.055,.10,.075),R=(-.9*t,0,0))
def kepH(g): 
    with boyut(g,1,1,.95): g.torna((0,1.17,0),[(.335,0),(.325,.10),(.30,.14),(.001,.145)],18,doku='kumas',renk=hx(0x232a55))
    g.kutu((0,1.385,0),(.74,.035,.74),r=(0,.5,0),doku='kumas',renk=hx(0x232a55),pah=.01); g.torna((0,1.30,0),[(.27,0),(.27,.08)],16,doku='kumas',renk=hx(0x232a55)); top(g,(0,1.41,0),.03,'altin',n=7,m=4); g.ip((0,1.41,0),(.30,1.40,.17),r=.010,doku='altin'); g.ip((.30,1.40,.17),(.31,1.20,.19),r=.010,doku='altin'); g.torna((.31,1.09,.19),[(.045,0),(.03,.09),(.02,.12)],7,doku='duz',renk=SARI)
def haclı(g,p,o=1): 
    with yerde(g,p,0,o): g.kutu((0,0,0),(.05,.15,.02),doku='duz',renk=KIR,pah=.005); g.kutu((0,0,0),(.15,.05,.021),doku='duz',renk=KIR,pah=.005)
def doktorH(g):
    with boyut(g,1,1,.95): g.torna((0,1.15,-.01),[(.335,0),(.345,.05),(.36,.16),(.30,.21),(.001,.22)],20,doku='kumas',renk=BEYAZ*1.0,keskin=False); g.halka((0,1.165,-.01),.345,.018,20,4,doku='duz',renk=KIR)
    haclı(g,(0,1.255,.335),.95)
def baret(g,k=SARI):
    with boyut(g,1,1,.97): kubbeB(g,.375,.29,1.10,k,'duz'); g.torna((0,1.10,.02),[(.36,-.012),(.455,-.02),(.46,.01),(.37,.03)],22,doku='duz',renk=k*.92); [g.silindir(A(dx,1.10+.292*math.sin(a),math.cos(a)*.375),A(dx,1.10+.292*math.sin(b),math.cos(b)*.375),.022,n=5,doku='duz',renk=k*1.1) for dx in(-.07,.07) for a,b in zip(np.linspace(.2,pi-.2,7)[:-1],np.linspace(.2,pi-.2,7)[1:])]
def silindirH(g,k=hx(0x20202a)):
    g.torna((0,1.215,-.01),[(.27,-.01),(.43,.0),(.44,.025),(.27,.03)],22,doku='kumas',renk=k); g.torna((0,1.23,-.01),[(.265,0),(.25,.18),(.285,.36),(.001,.365)],20,doku='kumas',renk=k); g.torna((0,1.24,-.01),[(.270,0),(.262,.07)],20,doku='duz',renk=KIR); g.kutu((0,1.275,.255),(.07,.06,.02),doku='altin',pah=.008)
def havluH(g):
    with boyut(g,1,1,.96): g.halka((0,1.215,0),.255,.10,18,8,doku='kumas',renk=BEYAZ); top(g,(0,1.30,-.02),1,'kumas',BEYAZ,12,7,s=(.22,.15,.21)); g.halka((.02,1.25,0),.262,.062,16,6,rot_=(.18,0,.12),doku='kumas',renk=hx(0xffe0e6))
def sarikH(g,k=hx(0xe07a2e)):
    top(g,(0,1.31,-.01),1,'kumas',k,13,8,s=(.245,.19,.235)); [g.halka((0,1.20+i*.055,0),.285-.028*i,.072,18,6,rot_=(.10*(-1)**i,0,.12*(-1)**i),doku='kumas',renk=hx(0xfff3da)*(1-.05*i)) for i in range(3)]; top(g,(0,1.255,.345),.052,'kristal',hx(0x2fb8e0),9,6); g.halka((0,1.255,.350),.056,.014,12,4,rot_=(pi/2,0,0),doku='altin'); top(g,(0,1.42,.24),1,'tuy',BEYAZ,8,6,s=(.05,.13,.03),R=(-.2,0,0))
def bereH(g,k): top(g,(.05,1.265,-.01),1,'kumas',k,18,8,s=(.385,.115,.36),R=(0,0,-.20)); g.torna((0,1.15,-.01),[(.330,0),(.335,.05),(.32,.08)],20,doku='kumas',renk=k*.75); g.silindir((.09,1.37,-.01),(.10,1.43,-.01),.022,.015,n=6,doku='kumas',renk=k)
def kasketH(g,k,k2,ser=True):
    with boyut(g,1,1,.96): g.torna((0,1.13,-.01),[(.345,0),(.345,.075),(.41,.15),(.385,.20),(.001,.225)],22,doku='kumas',renk=k); g.torna((0,1.135,-.01),[(.352,.0),(.352,.055)],22,doku='duz',renk=k2)
    g.yuzey(lambda u,v:(math.sin((u-.5)*2.3)*(.33+.15*v),1.135-.045*v,math.cos((u-.5)*2.3)*(.31+.17*v)),10,3,'duz',k2*.8); ser and (g.torna((0,1.24,.365),[(.062,0),(.062,.02),(.001,.024)],12,r=(pi/2,0,0),doku='altin'),pati(g,(0,1.245,.392),.75,k=KIR,doku='duz'))
def topuzH(g,k=hx(0x2a2430)): top(g,(0,1.13,-.065),1,'tuy',k,16,10,s=(.392,.245,.345)); top(g,(0,1.39,-.12),.135,'tuy',k,11,8); g.halka((0,1.315,-.11),.075,.022,12,4,doku='duz',renk=KIR); [top(g,(s*.20,1.175,.215),1,'tuy',k,9,6,s=(.15,.075,.09),R=(0,0,s*.5)) for s in(-1,1)]
def cadiH(g,k=hx(0x5e34b0)):
    g.torna((0,1.17,0),[(.30,-.005),(.50,-.035),(.515,-.01),(.30,.035)],24,doku='kumas',renk=k*.85); yont(g,[('k',(0,1.19,0),(0,1.42,-.01),.285,.185),('k',(0,1.42,-.01),(.03,1.62,-.05),.185,.10),('k',(.03,1.62,-.05),(.13,1.77,-.13),.10,.028)],k,300,.05,.03,doku='kumas'); g.torna((0,1.19,0),[(.318,0),(.300,.08)],20,doku='altin'); g.kutu((0,1.23,.312),(.09,.08,.03),doku='kristal',renk=hx(0x5ff0b0),pah=.02); [top(g,(math.sin(a)*r,y,math.cos(a)*r),.026,'altin',n=5,m=3) for a,r,y in((.7,.27,1.35),(-.6,.21,1.47),(.2,.16,1.56))]
def asciH(g): 
    with boyut(g,1,1,.96): g.torna((0,1.15,-.01),[(.325,0),(.33,.16),(.30,.17)],20,doku='kumas',renk=BEYAZ); [top(g,(math.sin(a)*.21,1.40,math.cos(a)*.21-.01),.150,'kumas',BEYAZ,9,7) for a in np.arange(6)*pi/3]; top(g,(0,1.47,-.01),.20,'kumas',BEYAZ,11,7)
def hasirH(g,k=KIR,kr=BEYAZ): g.torna((0,1.185,-.01),[(.26,.03),(.44,.0),(.535,-.045),(.54,-.02),(.44,.03),(.29,.06),(.275,.19),(.20,.25),(.001,.265)],24,doku='saman',renk=kr,ux=6,keskin=False); g.torna((0,1.235,-.01),[(.296,0),(.288,.065)],22,doku='kumas',renk=k)
def taç(g): 
    g.torna((0,1.25,-.01),[(.215,0),(.235,.02),(.235,.10),(.20,.10)],16,doku='altin'); [ (g.silindir((math.sin(a)*.225,1.33,math.cos(a)*.225-.01),(math.sin(a)*.25,1.47,math.cos(a)*.25-.01),.05,.008,n=5,doku='altin'),top(g,(math.sin(a)*.25,1.48,math.cos(a)*.25-.01),.022,'kristal',[KIR,MAV][i%2],6,4)) for i,a in enumerate(np.arange(7)*2*pi/7)]
def gozluk(g,k=hx(0x3a2a20)): [g.halka((s*.142,.992,.338),.104,.013,16,4,rot_=(pi/2,s*.20,0),doku='metal') for s in(-1,1)]; g.kutu((0,1.0,.352),(.07,.014,.014),doku='metal',pah=0)
# --- el eşyaları: tutacak yer başlangıçta, eşya +y yönünde ---
def kilic(g,b=.62,o=1.,tas=KIR): g.silindir((0,-.09,0),(0,.05,0),.024,n=7,doku='kabuk'); top(g,(0,-.11,0),.036,'altin',n=8,m=5); g.kutu((0,.065,0),(.21*o,.042,.06),doku='altin',pah=.014); top(g,(0,.065,.034),.022,'kristal',tas,6,4); V=[(-.042*o,.08,0),(.042*o,.08,0),(.036*o,b-.02,0),(0,b+.08,0),(-.036*o,b-.02,0),(0,.08,.016),(0,b-.02,.014),(0,.08,-.016),(0,b-.02,-.014)]; [g.ek([V[i] for i in F],[n_]*len(F),[(.5+V[i][0]*4,V[i][1]) for i in F],[(0,1,2)]+([(0,2,3)] if len(F)==4 else []),'celik',BEYAZ,2) for F,n_ in(((0,5,6,4),(-.5,0,1)),((5,1,2,6),(.5,0,1)),((4,6,3),(-.3,.3,1)),((6,2,3),(.3,.3,1)),((7,0,4,8),(-.5,0,-1)),((1,7,8,2),(.5,0,-1)),((8,4,3),(-.3,.3,-1)),((2,8,3),(.3,.3,-1)))]
def mizrak(g,alt=-.55,ust=1.15,fl=KIR): g.silindir((0,alt,0),(0,ust,0),.022,n=7,doku='tahta'); g.torna((0,ust-.02,0),[(.035,0),(.045,.03),(.028,.06)],8,doku='altin'); g.torna((0,ust+.03,0),[(.025,0),(.062,.07),(.001,.26)],4,doku='celik'); fl is not None and g.yuzey(lambda u,v:(.02+.27*u,ust-.06-.17*v*(1-.35*u),.025*math.sin(u*6)),6,3,'kumas',fl); top(g,(0,alt,0),.032,'altin',n=6,m=4)
def yay(g,r=.40,k=None,doku='tahta',ok=True):
    P=[A(0,math.sin(a)*r*1.05,math.cos(a)*r*.62-r*.30) for a in np.linspace(-1.35,1.35,9)]; [g.silindir(P[i],P[i+1],.014+.012*(1-abs(i-3.5)/4),n=6,doku=doku,renk=BEYAZ if k is None else k,kapak=False) for i in range(8)]; g.ip(P[0],P[-1],r=.006,renk=BEYAZ); g.silindir((0,-.06,r*.32),(0,.06,r*.32),.030,n=7,doku='kabuk'); [top(g,p,.024,'altin',n=6,m=4) for p in(P[0],P[-1])]
def cekic(g,b=.40): g.silindir((0,-.10,0),(0,b,0),.024,n=7,doku='tahta'); g.kutu((0,b,0),(.27,.14,.14),doku='celik',pah=.025); g.kutu((0,b,0),(.07,.16,.16),doku='altin',pah=.012)
def kazma(g,b=.45): g.silindir((0,-.10,0),(0,b+.05,0),.024,n=7,doku='tahta'); P=[A(0,b-.09*(t*2)**2,t*.52) for t in(-.5,-.25,0,.25,.5)]; [g.silindir(P[i],P[i+1],[.012,.035,.038,.035][i],[.035,.038,.035,.012][i],n=6,doku='celik') for i in range(4)]; g.kutu((0,b,0),(.07,.08,.08),doku='metal',pah=.012)
def balta(g,b=.42): g.silindir((0,-.10,0),(0,b+.06,0),.024,n=7,doku='tahta'); g.ek([(s*.022,b+.05,.0) for s in(-1,1)]+[(s*.022,b-.07,.0) for s in(-1,1)]+[(0,b+.13,.20),(0,b-.13,.20)],[(-1,0,0),(1,0,0)]*2+[(0,0,1)]*2,[(.2,.8),(.2,.8),(.2,.2),(.2,.2),(.9,1),(.9,0)],[(0,2,5),(0,5,4),(1,5,3),(1,4,5),(0,4,1),(2,3,5)],'celik',BEYAZ,2); g.kutu((0,b-.01,-.02),(.055,.13,.07),doku='metal',pah=.012)
def olta(g): P=[A(0,t*1.25,.10*t*t) for t in np.linspace(0,1,5)]; [g.silindir(P[i],P[i+1],.022-.004*i,.018-.004*i,n=6,doku='tahta',kapak=False) for i in range(4)]; g.torna((.03,.10,0),[(.05,-.02),(.05,.02),(.001,.021)],10,r=(0,0,-pi/2),doku='metal'); g.ip(P[-1],P[-1]+A(0,-.35,.18),r=.005,renk=BEYAZ); top(g,P[-1]+A(0,-.36,.18),.032,renk=KIR,n=7,m=5)
def capa(g): g.silindir((0,-.10,0),(0,.52,0),.024,n=7,doku='tahta'); g.kutu((0,.50,.07),(.20,.035,.16),r=(.25,0,0),doku='celik',pah=.008)
def kova(g): g.torna((0,-.02,0),[(.001,0),(.085,0),(.115,.17),(.105,.17),(.10,.13)],14,doku='celik'); g.torna((0,.12,0),[(.10,0),(.001,.008)],12,doku='duz',renk=BEYAZ); g.halka((0,.15,0),.112,.012,14,4,rot_=(-pi/2,0,0),doku='metal',ay=.5); g.halka((0,.09,0),.103,.010,14,4,doku='metal')
def asaB(g,alt=-.45,ust=.85,k=hx(0x7fdcff)): g.silindir((0,alt,0),(0,ust,0),.024,n=7,doku='kabuk'); [g.silindir((0,ust,0),(math.sin(a)*.10,ust+.11,math.cos(a)*.10),.018,.012,n=5,doku='altin') for a in(0,2.1,4.2)]; [g.silindir((math.sin(a)*.10,ust+.11,math.cos(a)*.10),(math.sin(a)*.07,ust+.24,math.cos(a)*.07),.012,.006,n=5,doku='altin') for a in(0,2.1,4.2)]; g.torna((0,ust+.05,0),[(.001,0),(.075,.09),(.05,.17),(.001,.24)],6,doku='kristal',renk=k,mat=1)
def asaG(g): g.silindir((0,-.45,0),(0,.62,0),.026,.024,n=7,doku='kabuk'); g.torna((0,.60,0),[(.03,0),(.05,.03),(.03,.05)],8,doku='altin'); top(g,(0,.71,0),.065,'altin',n=9,m=7)
def durbun(g): g.torna((0,0,0),[(.055,0),(.055,.20),(.066,.21),(.066,.40),(.076,.41),(.076,.46),(.05,.46)],12,r=(pi/2,0,0),doku='altin'); g.torna((0,0,.44),[(.066,0),(.001,.006)],12,r=(pi/2,0,0),doku='duz',renk=hx(0x8fd8ff)); g.torna((0,0,.10),[(.058,0),(.058,.08)],12,r=(pi/2,0,0),doku='kabuk')
def kitap(g,k=KIR): [ (g.kutu((s*.105,.02,0),(.21,.022,.27),r=(0,0,s*.20),doku='kumas',renk=k,pah=.006),g.kutu((s*.10,.045,0),(.185,.030,.24),r=(0,0,s*.20),doku='duz',renk=KRM,pah=.008)) for s in(-1,1)]; [g.kutu((s*.10,.064+abs(0),-.07+i*.045),(.12,.004,.010),r=(0,0,s*.20),doku='duz',renk=hx(0x9a8a78),pah=0) for s in(-1,1) for i in range(4)]
def canta(g): g.kutu((0,-.15,0),(.32,.22,.14),doku='kabuk',renk=hx(0xffc8a0),pah=.035); g.halka((0,-.045,0),.065,.014,10,4,rot_=(-pi/2,0,0),doku='koyu',ay=.5); haclı(g,(0,-.15,.075),.9); [g.kutu((s*.10,-.09,.074),(.04,.05,.012),doku='altin',pah=.004) for s in(-1,1)]
def para(g,r=.16): g.torna((0,0,-.025),[(r*.8,0),(r,.008),(r,.042),(r*.8,.05),(r*.78,.040),(.001,.040)],18,r=(pi/2,0,0),doku='altin'); pati(g,(0,0,.022),1.5)
def tasH(g): g.torna((0,0,0),[(.001,0),(.07,0),(.13,.08),(.14,.10),(.125,.10),(.11,.08)],14,doku='altin'); g.torna((0,.08,0),[(.115,0),(.001,.008)],12,doku='duz',renk=hx(0x6fd0f8)); [top(g,(dx,.10,dz),.035,renk=BEYAZ,n=6,m=4) for dx,dz in((-.04,.02),(.05,.0),(.0,-.05))]
def kumasT(g,k=hx(0x3fa8e8)): g.torna((-.23,0,0),[(.001,0),(.085,0),(.088,.02),(.088,.44),(.085,.46),(.001,.46)],14,r=(0,0,-pi/2),doku='kumas',renk=k); g.silindir((-.27,0,0),(.27,0,0),.022,n=6,doku='tahta'); g.yuzey(lambda u,v:(-.20+.40*u,-.02-.24*v,.087+.02*math.sin(v*4)),4,4,'kumas',k)
def mektup(g): g.kutu((0,.05,0),(.30,.20,.022),doku='duz',renk=KRM,pah=.006); [g.silindir((s*.145,.145,.014),(0,.045,.016),.006,n=4,doku='duz',renk=hx(0xc8a878)) for s in(-1,1)]; g.torna((0,.045,.012),[(.036,0),(.032,.012),(.001,.014)],10,r=(pi/2,0,0),doku='duz',renk=KIR)
def defter(g): g.kutu((0,.05,0),(.25,.33,.022),doku='tahta',pah=.012); g.kutu((0,.04,.016),(.21,.27,.012),doku='duz',renk=BEYAZ,pah=.004); [g.kutu((-.01,.13-i*.045,.024),(.14,.010,.003),doku='duz',renk=hx(0x6a7a9a),pah=0) for i in range(5)]; g.kutu((0,.205,.02),(.09,.035,.025),doku='celik',pah=.008)
def sise(g,k=hx(0x4fe08a)): g.torna((0,-.02,0),[(.001,0),(.085,.01),(.115,.08),(.095,.16),(.036,.21),(.036,.27),(.05,.28)],14,doku='duz',renk=k,mat=1,keskin=False); g.silindir((0,.27,0),(0,.33,0),.038,.032,n=8,doku='halat'); [top(g,(dx,y,.09),.016,renk=BEYAZ,n=5,m=4,mat=1) for dx,y in((-.03,.07),(.02,.11),(.03,.05))]
def firca(g,k=TUR): g.silindir((0,-.12,0),(0,.36,0),.020,.026,n=7,doku='tahta'); g.torna((0,.35,0),[(.030,0),(.040,.03),(.040,.09)],9,doku='celik'); g.torna((0,.43,0),[(.040,0),(.062,.06),(.045,.14),(.001,.23)],9,doku='tuy',renk=k,keskin=False)
def tepsi(g): g.torna((0,0,0),[(.001,0),(.22,.01),(.245,.035),(.235,.035),(.21,.02),(.001,.018)],18,doku='celik'); g.torna((-.07,.018,-.02),[(.07,0),(.09,.08),(.001,.08)],10,doku='halat'); top(g,(-.07,.115,-.02),1,renk=hx(0xffb8d0),n=10,m=6,s=(.10,.055,.10)); top(g,(-.07,.175,-.02),.025,renk=KIR,n=6,m=4); [top(g,(dx,.045,dz),1,'cuval',hx(0xffd890),8,5,s=(.065,.04,.05)) for dx,dz in((.10,.04),(.08,-.08))]
def gulle(g,k=hx(0x3a3d48)): top(g,(0,.05,0),.165,'metal',BEYAZ*1.5,13,9); g.torna((0,.20,0),[(.045,0),(.04,.035),(.001,.036)],8,doku='altin'); g.ip((0,.23,0),(.03,.32,.02),r=.012); top(g,(.03,.33,.02),.028,renk=hx(0xffb030),n=6,m=4,mat=1)
def kalkanY(g,R=.30,k=KIR): g.torna((0,0,-.03),[(.001,0),(R,.01),(R,.035),(R*.55,.075),(.001,.085)],20,r=(pi/2,0,0),doku='boyali',renk=k); g.halka((0,0,.005),R,.028,20,5,rot_=(pi/2,0,0),doku='altin'); g.torna((0,0,.04),[(.10,0),(.085,.04),(.001,.06)],12,r=(pi/2,0,0),doku='altin'); [top(g,(math.cos(a)*R*.72,math.sin(a)*R*.72,.045),.020,'altin',n=5,m=4) for a in np.arange(8)*pi/4]
def kalkanS(g,k=MAV): # şövalye kalkanı
    P=[(-.25,.30),(0,.34),(.25,.30),(.255,.02),(.17,-.24),(0,-.42),(-.17,-.24),(-.255,.02)]; V=[(0,0,.075)]+[(x,y,.02-abs(x)*.16+.03) for x,y in P]; g.ek(V,[(0,0,1)]+[(x*1.4,y*.5,1) for x,y in P],[(.5,.5)]+[(.5+x*1.8,.5+y*1.2) for x,y in P],[(0,1+i,1+(i+1)%8) for i in range(8)],'boyali',k,2); g.ek([(v[0],v[1],v[2]-.045) for v in V],[(0,0,-1)]*9,[(.5,.5)]*9,[(0,1+i,1+(i+1)%8) for i in range(8)],'tahta',BEYAZ,2); [g.silindir(V[1+i],V[1+(i+1)%8],.022,n=5,doku='altin') for i in range(8)]; g.kutu((0,-.03,.066),(.055,.66,.025),doku='altin',pah=.008); g.kutu((0,.10,.066),(.42,.055,.025),doku='altin',pah=.008); pati(g,(0,.10,.092),1.3,k=KIR,doku='duz')
def mancinikK(g): # topçunun küçük mancınığı (kök ekseninde)
    [g.kutu((s*.20,.14,0),(.06,.08,.52),doku='tahta',pah=.012) for s in(-1,1)]; [g.kutu((0,.14,z),(.42,.06,.06),doku='tahta',pah=.012) for z in(-.2,.2)]; [ (g.halka((s*.27,.10,z),.085,.022,12,4,rot_=(0,0,pi/2),doku='koyu'),top(g,(s*.28,.10,z),.03,'altin',n=6,m=4)) for s in(-1,1) for z in(-.18,.18)]; [g.silindir((s*.19,.16,.12),(s*.17,.42,0),.028,n=6,doku='koyu') for s in(-1,1)]; [g.silindir((s*.19,.16,-.12),(s*.17,.42,0),.028,n=6,doku='koyu') for s in(-1,1)]; g.silindir((-.2,.42,0),(.2,.42,0),.028,n=6,doku='metal'); g.silindir((0,.28,.20),(0,.66,-.26),.030,n=6,doku='tahta'); g.torna((0,.66,-.29),[(.001,0),(.08,.02),(.10,.07)],10,doku='koyu'); yumak(g,(0,.76,-.29),.105,MAV)
def yumak(g,p,r,k=hx(0x4f86ee),n=5,sd=2,k_=18):
    k=np.asarray(k); top(g,p,r*.97,'halat' if False else 'orgu',k*1.6 if False else k,13,9); w=np.random.default_rng(sd)
    for i in range(n):
        R=tuple(w.uniform(-3,3,3)); [g.halka(A(*p)+rot(*R)@A(0,d*r,0),r*math.sqrt(1-d*d)*1.0,r*.085,k_,3,rot_=R,doku='duz',renk=k*(1.15-.1*(i%3))) for d in(-.22,0,.22)]
