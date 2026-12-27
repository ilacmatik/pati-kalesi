from kedi import *
import kedi; L=[]
SIL=1.3
def D_(ad,f): g=Ag(ad); f(g); L.append(g)
def el(g): return yerde(g,(0,-.16,0),0,1,SIL)
def gozD(g,x,y,z,r,ir=KOY,kz=.45,ak=BEYAZ,yan=.35,parla=0): # kızgın göz
    for s in(-1,1): R=(-.08,s*yan,0); c=A(s*x,y,z); top(g,c,1,renk=KOY,n=11,m=7,s=(r*1.12,r*1.16,r*.55),R=R); top(g,c+A(0,0,r*.14),1,renk=ak,n=11,m=7,s=(r*.98,r*1.0,r*.55),R=R,mat=1 if parla else 0); top(g,c+A(-s*r*.12,-r*.06,r*.36),1,renk=ir,n=9,m=6,s=(r*.56,r*.62,r*.40),R=R); top(g,c+A(-s*r*.12,-r*.06,r*.50),1,renk=KOY,n=7,m=5,s=(r*.30,r*.36,r*.32),R=R); top(g,c+A(-r*.18,r*.26,r*.72),r*.17,renk=BEYAZ,n=5,m=4,mat=1); g.kutu(tuple(c+A(-s*r*.05,r*.92,r*.35)),(r*2.3,r*.42,r*.6),r=(0,s*yan,s*kz),doku='duz',renk=KOY,pah=r*.12)
def kuyrukS(g,P,Rr,renk,hedef=220,doku='tuy'): yont(g,[('k',a,b,r,s) for a,b,r,s in zip(P[:-1],P[1:],Rr[:-1],Rr[1:])],renk,hedef,.03,.016,doku=doku)
def uzuv(ad,f0,uc,r=.062,rb=.068,tirnak=None,silah=None,kolR=None,bacak=True,koly=None,doku='tuy'): # bacak, sol ve sağ kol
    ky=f0 if koly is None else koly
    def bc(g): yont(g,[('k',(0,.05,0),(0,-.10,.0),rb*1.25,rb),('e',(0,-.155,.035),(rb*1.12,rb*.68,rb*1.5))],lambda P,N:kar(f0,(sm(-.09,-.125,P[:,1]),uc)),190,.04,.014,doku=doku); tirnak is not None and [g.torna((dx,-.165,.035+rb*1.35),[(.016,0),(.001,.05)],5,r=(pi/2,0,0),doku='duz',renk=tirnak) for dx in(-rb*.55,0,rb*.55)]
    def kol(g,sg): 
        yont(g,[('k',(0,.03,0),(0,-.11,0),r*1.2,r),('e',(0,-.165,.005),(r*1.22,r*1.15,r*1.25))],lambda P,N:kar(ky,(sm(-.115,-.14,P[:,1]),uc)),170,.04,.014,doku=doku)
        tirnak is not None and [g.torna((dx,-.20,.05),[(.014,0),(.001,.055)],5,r=(2.2,0,0),doku='duz',renk=tirnak) for dx in(-r*.6,0,r*.6)]
        if sg and silah:
            with el(g): silah(g)
    D_(ad+'_bacak',bc); D_(ad+'_kolL',lambda g:kol(g,0)); D_(ad+'_kolR',lambda g:kol(g,1))
# ============ fareler ============
GR,GRL,PP=hx(0xa2a4b2),hx(0xdcdde6),hx(0xffa0ac)
FB=[('e',(0,.70,-.01),(.250,.232,.235)),('k',(0,.665,.14),(0,.645,.325),.135,.048),('e',(.10,.655,.12),(.10,.085,.10)),('e',(-.10,.655,.12),(.10,.085,.10))]+[('e',(s*.262,.875,-.03),(.150,.158,.040),(0,-s*.25,-s*.35),{'k':.03}) for s in(-1,1)]
def fareBas(g,cap=0):
    yont(g,FB,lambda P,N:kar(GR,(sm(.60,.52,P[:,1]+np.maximum(0,.18-P[:,2])*1.5),GRL),(sm(.27,.33,P[:,2])*.6,PP),(sm(.03,.05,np.abs(np.abs(P[:,0])-.262)+9)*0,PP)),900,.05,.02)
    [top(g,(s*.265,.872,.004),1,renk=PP,n=11,m=6,s=(.108,.115,.022),R=(0,-s*.25,-s*.35)) for s in(-1,1)]; top(g,(0,.655,.365),.042,renk=hx(0xff7f92),n=9,m=6); [g.kutu((s*.017,.575,.325),(.030,.058,.016),doku='duz',renk=KRM,pah=.005) for s in(-1,1)]
    [g.ek([(s*.06,.635+q_*.5,.30),(s*.06,.641+q_*.5,.30),(s*.27,.63+q_*1.7,.24)],[(0,0,1)]*3,[(.5,.5)]*3,[(0,1,2)],'duz',KOY,2) for s in(-1,1) for q_ in(-.03,.0,.03)]
    gozD(g,.098,.722,.185,.056,hx(0xd8402a))
    if cap: top(g,(-.10,.722,.225),1,'kabuk',BEYAZ*.7,10,6,s=(.075,.068,.03),R=(0,-.35,0)); g.silindir((-.04,.76,.245),(.22,.86,.08),.012,n=4,doku='kabuk',renk=BEYAZ*.7); g.silindir((-.16,.70,.20),(-.24,.68,.02),.012,n=4,doku='kabuk',renk=BEYAZ*.7)
def fareGov(g): yont(g,[('e',(0,.32,0),(.232,.248,.222)),('e',(0,.47,0),(.17,.14,.16))],lambda P,N:kar(GR,(sm(.17,.11,np.abs(P[:,0]))*sm(.05,.12,P[:,2]),GRL)),380,.06,.022); kuyrukS(g,[(0,.18,-.18),(0,.10,-.40),(.10,.08,-.58),(.24,.17,-.70)],[.040,.034,.026,.014],PP,120)
def faremigfer(g,k=BEYAZ,tuy=KIR,y=0):
    with boyut(g,1,1,.96,(0,y,-.0)): kubbeB(g,.272,.235,.775,k,'celik',16,6,z=-.01); g.halka((0,.782,-.01),.272,.024,18,5,doku='metal',renk=BEYAZ*1.8); g.kutu((0,.735,.262),(.045,.13,.03),doku='metal',renk=BEYAZ*1.8,pah=.008); [top(g,(math.sin(a)*.274,.782,math.cos(a)*.274-.01),.018,'altin',n=5,m=3) for a in np.arange(8)*pi/4+.4]
    if tuy is not None: [top(g,(0,y+1.02+.10*math.sin(.5+t*2.2),.15-.40*t),1,'tuy',tuy*(.8+.35*(i%2)),7,5,s=(.045,.115,.070),R=(-.2-1.1*t,0,0)) for i,t in enumerate(np.linspace(0,1,7))]
def kabukY(g,k,alt=.17,ust=.50,r=.255,doku='kabuk',ser=None): # deri yelek
    with boyut(g,1,1,.95): g.torna((0,0,0),[(r*1.02,alt),(r*1.05,alt+.02),(r*1.03,.30),(r*1.0,.42),(r*.86,ust),(r*.74,ust+.012)],16,doku=doku,renk=k,ux=4,keskin=False); g.halka((0,.30,0),r*1.04,.020,18,4,doku='koyu' if ser is None else ser)
    g.kutu((0,.30,r*1.02),(.075,.065,.025),doku='altin',pah=.008)
DER=BEYAZ*2.0
def f_miz(g): fareGov(g); fareBas(g); kabukY(g,DER); faremigfer(g)
D_('mizrakci',f_miz); D_('kilicli',lambda g:(fareGov(g),fareBas(g),kabukY(g,hx(0x6a86d8),doku='kumas'),faremigfer(g,hx(0xd8e0f4),hx(0x3f6ae8))))
def bandana(g,k,y=.80): 
    with boyut(g,1,1,.96): kubbeB(g,.268,.205,y,k,'kumas',16,5); g.halka((0,y+.005,-.01),.268,.026,16,4,doku='kumas',renk=k*.8)
    [top(g,(.05+.03*i,y-.02-.05*i,-.29-.03*i),1,'kumas',k,6,4,s=(.045,.03,.06),R=(.5,0,0)) for i in(0,1)]
def f_sap(g): fareGov(g); fareBas(g); kabukY(g,hx(0x5aa04a),doku='kumas'); bandana(g,hx(0x5aa04a)); [top(g,(s*.2,.27,.14),.05,'kaya',n=7,m=5) for s in(-1,1)]; g.kutu((-.23,.28,.02),(.08,.13,.14),doku='kabuk',renk=DER,pah=.02)
D_('sapanci',f_sap)
def f_dav(g):
    fareGov(g); fareBas(g); kabukY(g,hx(0xe8a83a),doku='kumas'); bandana(g,KIR)
    with yerde(g,(0,.33,.30),0,1,pi/2-.35): g.torna((0,-.10,0),[(.001,0),(.165,0),(.185,.05),(.185,.13),(.165,.18),(.001,.185)],16,doku='boyali',renk=KIR); [g.halka((0,y,0),.178,.018,16,4,doku='altin') for y in(-.09,.075)]; g.torna((0,.082,0),[(.160,0),(.001,.004)],16,doku='cuval',renk=KRM*1.2); [g.ip((math.sin(a)*.18,-.09,math.cos(a)*.18),(math.sin(a+.4)*.18,.075,math.cos(a+.4)*.18),r=.008) for a in np.arange(8)*pi/4]
    g.halka((0,.44,.05),.21,.016,16,4,rot_=(.7,0,0),doku='koyu')
D_('davulcu',f_dav)
def f_kap(g):
    fareGov(g); fareBas(g,1); kabukY(g,hx(0x34487a),doku='kumas',ser='altin'); pelerinD(g,hx(0xc03230),.46)
    # iki uçlu kaptan şapkası
    g.torna((0,.80,-.01),[(.27,0),(.262,.06),(.20,.16),(.001,.20)],16,doku='kumas',renk=hx(0x2a3458)); g.yuzey(lambda u,v:(-.40+.80*u,.80+(.10+.20*math.sin(u*pi)**1.4)*v,.24-.30*(2*u-1)**2+.05*v),12,2,'kumas',hx(0x2a3458)); g.yuzey(lambda u,v:(-.41+.82*u,.80+(.10+.20*math.sin(u*pi)**1.4)*(.86+.18*v),.245-.30*(2*u-1)**2+.055),12,1,'altin',BEYAZ); g.yuzey(lambda u,v:(-.36+.72*u,.80+(.08+.16*math.sin(u*pi)**1.4)*v,-.24+.26*(2*u-1)**2-.03*v),10,2,'kumas',hx(0x232c4c)); pati(g,(0,.95,.30),1.5,k=BEYAZ,doku='duz'); [top(g,(.10+.05*i,1.06+.03*math.sin(i),.12-.08*i),1,'tuy',KIR*(.85+.3*(i%2)),7,5,s=(.045,.11,.06),R=(-.6,0,-.3)) for i in range(4)]
def pelerinD(g,k,uz,y=.52,r=.17,ser='altin'):
    f=lambda u,v:(math.sin((u-.5)*2.7)*(r+.26*v)*(1+.05*math.sin(u*19)*v),y-uz*v,-math.cos((u-.5)*2.7)*(r+.20*v)*(1+.06*math.sin(u*19)*v)-.01); g.yuzey(f,14,6,'kumas',k); g.yuzey(lambda u,v:tuple(A(*f(u,.92+.08*v))*A(1.02,1,1.03)),14,1,ser,BEYAZ); g.halka((0,y,0),r+.005,.030,16,5,doku=ser)
D_('kaptan',f_kap)
def catal(g): g.silindir((0,-.18,0),(0,.62,0),.024,n=7,doku='celik'); g.torna((0,.60,0),[(.03,0),(.045,.04),(.03,.07)],8,doku='altin'); g.kutu((0,.69,0),(.20,.05,.035),doku='celik',pah=.012); [g.silindir((dx,.69,0),(dx,.97,0),.018,.006,n=6,doku='celik') for dx in(-.085,0,.085)]
def sapan(g): g.silindir((0,-.06,0),(0,.16,0),.022,n=6,doku='kabuk'); [g.silindir((0,.15,0),(s*.09,.30,0),.018,n=6,doku='kabuk') for s in(-1,1)]; [g.ip((s*.09,.30,0),(0,.20,-.16),r=.008,renk=KIR) for s in(-1,1)]; top(g,(0,.20,-.17),.045,'kaya',n=7,m=5)
def tokmak(g): g.silindir((0,-.05,0),(0,.30,0),.015,n=6,doku='tahta'); top(g,(0,.32,0),.048,renk=KIR,n=8,m=6)
F_=(GR,PP)
uzuv('fare',*F_,r=.048,rb=.052); 
for a,s_ in(('mizrakci',lambda g:mizrak(g,-.30,.82,None)),('kilicli',lambda g:kilic(g,.46,.9,hx(0x3f6ae8))),('kaptan',catal),('sapanci',sapan),('davulcu',tokmak)):
    def kr(g,s_=s_):
        yont(g,[('k',(0,.03,0),(0,-.11,0),.058,.048),('e',(0,-.165,.005),(.058,.055,.06))],lambda P,N:kar(GR,(sm(-.115,-.14,P[:,1]),PP)),170,.04,.014)
        with el(g): s_(g)
    D_(a+'_kolR',kr)
for a,f in(('mizrakci',lambda g:faremigfer(g,y=-.78)),('kilicli',lambda g:faremigfer(g,hx(0xd8e0f4),hx(0x3f6ae8),-.78)),('sapanci',lambda g:bandana(g,hx(0x5aa04a),0)),('davulcu',lambda g:bandana(g,KIR,0))): D_('dk_'+a,f)
# ============ köpekler ve ötekiler: ortak kurucu ============
def govdeB(g,f0,f1,s=(1,1,1),bel=1): yont(g,[('e',(0,.34,0),(.285*s[0],.272*s[1],.258*s[2])),('e',(0,.50,0),(.20*s[0],.15,.18))],lambda P,N:kar(f0,(sm(.20,.13,np.abs(P[:,0]))*sm(.05,.13,P[:,2])*bel,f1)),440,.06,.022)
def basB(g,Q,renk,h=1000,k=.05,doku='tuy'): yont(g,Q,renk,h,k,.02,doku=doku)
def disler(g,p,o=1,asagi=True,k=KRM): x,y,z=p; [g.torna((s*x,y,z),[(.020*o,0),(.001,.065*o)],6,r=(pi if asagi else 0,0,0),doku='duz',renk=k) for s in(-1,1)]
def tasma(g,k=KIR,y=.535,r=.205,diken=True): g.halka((0,y,.01),r,.036,18,6,doku='kabuk' if k is None else 'kumas',renk=BEYAZ if k is None else k); diken and [g.torna((math.sin(a)*(r+.025),y,math.cos(a)*(r+.025)+.01),[(.022,0),(.001,.055)],5,r=(pi/2,a,0),doku='celik') for a in np.arange(-3,4)*.42]; top(g,(0,y-.055,r+.03),.040,'altin',n=8,m=6)
# --- sokak köpeği
f0,f1,f2=hx(0xc8824a),hx(0xf6dcb4),hx(0x744826)
def b(g):
    govdeB(g,f0,f1); basB(g,[('e',(0,.76,-.01),(.265,.245,.245)),('k',(0,.69,.13),(0,.685,.30),.135,.095)]+[('k',(s*.215,.90,-.02),(s*.315,.68,.0),.075,.085,.5,{'k':.03}) for s in(-1,1)],lambda P,N:kar(f0,(sm(.74,.66,P[:,1])*sm(.10,.18,P[:,2]),f1),(sm(.045,.02,np.abs(P[:,0]))*sm(.10,.2,P[:,2])*sm(.68,.74,P[:,1]),f1),(sm(.215,.245,np.abs(P[:,0])+(.86-P[:,1])*.12),f2),(sm(.115,.085,np.linalg.norm(P-A(.115,.81,.20),axis=1)),f2)))
    top(g,(0,.745,.385),1,renk=KOY,n=10,m=7,s=(.058,.044,.04)); gozD(g,.108,.812,.198,.060,hx(0x8a4a1a),.32); disler(g,(.045,.655,.355),.8); tasma(g); g.kutu((0,.625,.395),(.05,.075,.03),doku='duz',renk=hx(0xff7f92),pah=.014); kuyrukS(g,[(0,.27,-.20),(0,.38,-.36),(.02,.55,-.40)],[.055,.05,.03],lambda P,N:kar(f0,(sm(.47,.52,P[:,1]),f1)),140); g.kutu((0,.47,.24),(.20,.13,.02),r=(.35,0,.785),doku='kumas',renk=KIR,pah=.006)
D_('kopek',b); uzuv('kopek',f0,f1,silah=lambda g:(g.silindir((0,-.10,0),(0,.52,0),.032,.075,n=8,doku='kabuk'),[g.torna((math.sin(a)*.06,.30+.06*i,math.cos(a)*.06),[(.018,0),(.001,.055)],5,r=(pi/2,a,0),doku='celik') for i,a in enumerate((0,1.6,3.1,4.6))])); D_('dk_kopek',lambda g:(g.halka((0,0,.01),.205,.036,16,5,doku='kumas',renk=KIR)))
# --- buldoklar
def buldok(kral):
    f0,f1,f2=(hx(0xd8a878),hx(0xf8e8d0),hx(0x7a5236)) if kral else (hx(0xc8b49c),hx(0xf4ead8),hx(0x6a5646))
    def b(g):
        govdeB(g,f0,f1,(1.12,1.02,1.05)); basB(g,[('e',(0,.76,-.01),(.300,.232,.245)),('e',(.095,.655,.195),(.125,.098,.115)),('e',(-.095,.655,.195),(.125,.098,.115)),('e',(0,.615,.175),(.15,.07,.12)),('e',(0,.80,.17),(.14,.05,.08))]+[('k',(s*.235,.92,-.01),(s*.325,.90,.06),.075,.045,.6,{'k':.03}) for s in(-1,1)],lambda P,N:kar(f0,(sm(.72,.64,P[:,1])*sm(.08,.16,P[:,2]),f1),(sm(.25,.29,np.abs(P[:,0]))*sm(.85,.89,P[:,1]),f2),(sm(.125,.09,np.linalg.norm(P-A(-.13,.83,.17),axis=1)),f2)),1100,.045)
        top(g,(0,.725,.325),1,renk=KOY,n=10,m=7,s=(.068,.048,.045)); gozD(g,.128,.815,.205,.058,hx(0xb0401a),.5); disler(g,(.085,.625,.285),1.1,False); [g.halka((0,y,.17),.10,.010,10,3,rot_=(-.3,0,0),doku='duz',renk=f0*.55,ay=.0001) for y in()]; kuyrukS(g,[(0,.27,-.22),(0,.36,-.32)],[.055,.035],f0,60)
        if kral: pelerinD(g,hx(0xc02a34),.50,.54,.20); tasma(g,hx(0xffd040),diken=False); kabukY(g,hx(0xb02a3a),r=.30,doku='kumas',ser='altin')
        else: tasma(g,None); g.torna((0,0,0),[(.325,.20),(.335,.24),(.322,.38),(.26,.49),(.20,.52)],16,doku='celik',keskin=False); g.halka((0,.22,0),.325,.02,18,4,doku='metal',renk=BEYAZ*1.7); [top(g,(math.sin(a)*.325,.30,math.cos(a)*.325),.022,'altin',n=5,m=3) for a in np.arange(-3,4)*.35]
    ad='kralbuldok' if kral else 'buldok'; D_(ad,b)
    def topuz(g): g.silindir((0,-.12,0),(0,.50 if not kral else .66,0),.030,n=7,doku='altin' if kral else 'tahta'); y=.55 if not kral else .74; top(g,(0,y,0),.125 if not kral else .155,'altin' if kral else 'metal',BEYAZ*(1 if kral else 1.6),11,8); [g.torna(tuple(A(0,y,0)+A(math.sin(a)*math.cos(e),math.sin(e),math.cos(a)*math.cos(e))*(.115 if not kral else .145)),[(.030,0),(.001,.08)],5,r=(pi/2-e,a,0),doku='celik') for a,e in[(i*1.257,0) for i in range(5)]+[(i*1.257+.6,.8) for i in range(5)]+[(0,pi/2)]]
    uzuv(ad,f0,f1,.066,.072,silah=topuz)
buldok(0); buldok(1)
def migB(g,y=0): 
    with boyut(g,1.02,1,.94): kubbeB(g,.312,.25,y-.03,BEYAZ,'celik',16,6); g.halka((0,y-.025,-.01),.312,.026,18,5,doku='metal',renk=BEYAZ*1.8)
    g.torna((0,y+.21,-.01),[(.06,0),(.03,.06),(.001,.20)],7,doku='metal',renk=BEYAZ*1.8); [g.torna((s*.27,y+.07,-.01),[(.055,0),(.04,.07),(.001,.17)],7,r=(0,0,-s*1.0),doku='duz',renk=KRM) for s in(-1,1)]
def tacK(g,y=0,o=1.,k='altin',tas=KIR,n=7): g.torna((0,y-.05,-.01),[(.205*o,0),(.225*o,.02),(.225*o,.10),(.19*o,.10)],16,doku=k); [ (g.silindir((math.sin(a)*.215*o,y+.04,math.cos(a)*.215*o-.01),(math.sin(a)*.245*o,y+.19,math.cos(a)*.245*o-.01),.05,.006,n=5,doku=k),top(g,(math.sin(a)*.228*o,y+.0,math.cos(a)*.228*o-.01),.022,'kristal',tas,6,4)) for a in np.arange(n)*2*pi/n]
D_('dt_buldok',migB); D_('dt_kralbuldok',tacK); D_('dk_buldok',migB); D_('dk_kralbuldok',tacK)
# --- kurt kral
f0,f1,f2=hx(0x8a93a6),hx(0xe4e8f0),hx(0x454c5c)
def b(g):
    govdeB(g,f0,f1); basB(g,[('e',(0,.77,-.01),(.262,.238,.245)),('k',(0,.71,.13),(0,.685,.39),.135,.062),('e',(.17,.70,.02),(.12,.13,.12)),('e',(-.17,.70,.02),(.12,.13,.12))]+[('k',(s*.150,.93,-.02),(s*.205,1.17,-.05),.105,.014,.5,{'k':.03}) for s in(-1,1)],lambda P,N:kar(f0,(sm(.735,.66,P[:,1])*sm(-.02,.10,P[:,2]),f1),(sm(.06,.02,np.abs(P[:,0]))*sm(.80,.86,P[:,1])*.9,f2),(sm(1.02,1.08,P[:,1]),f2)),1150,.045)
    top(g,(0,.725,.445),1,renk=KOY,n=10,m=7,s=(.050,.040,.038)); gozD(g,.112,.835,.195,.052,KOY,.5,hx(0xffc83a),parla=1); disler(g,(.038,.655,.405),1.0); disler(g,(.060,.655,.34),.8); g.torna((0,0,0),[(.305,.18),(.315,.22),(.305,.37),(.25,.48),(.19,.52)],16,doku='metal',renk=BEYAZ*1.9,keskin=False); [ (top(g,(s*.27,.575,0),1,'metal',BEYAZ*2.0,9,6,s=(.125,.085,.125)),g.torna((s*.29,.63,0),[(.03,0),(.001,.12)],6,r=(0,0,-s*.5),doku='celik')) for s in(-1,1)]; pati(g,(0,.36,.312),1.8,k=hx(0xb06aff),doku='kristal'); pelerinD(g,hx(0x6a34a8),.50,.545,.19,'celik'); [top(g,(math.sin(a)*.20,.56,math.cos(a)*.17-.02),1,'tuy',f1,6,4,s=(.075,.06,.07)) for a in np.linspace(1.3,2*pi-1.3,8)]; kuyrukS(g,[(0,.26,-.20),(0,.28,-.40),(0,.42,-.58)],[.065,.085,.035],lambda P,N:kar(f0,(sm(-.47,-.53,P[:,2]),f1)),180)
D_('kurtkral',b)
def topuzK(g): g.silindir((0,-.16,0),(0,.72,0),.036,n=7,doku='kabuk'); top(g,(0,.80,0),.17,'metal',BEYAZ*1.9,11,8); [g.torna(tuple(A(0,.80,0)+A(math.sin(a)*math.cos(e),math.sin(e),math.cos(a)*math.cos(e))*.155),[(.036,0),(.001,.12)],5,r=(pi/2-e,a,0),doku='celik') for a,e in[(i*1.257,-.1) for i in range(5)]+[(i*1.257+.6,.8) for i in range(5)]+[(0,pi/2)]]
uzuv('kurtkral',f0,f2,.066,.072,tirnak=KRM,silah=topuzK); D_('dt_kurtkral',lambda g:tacK(g,0,.98,'metal',hx(0xb06aff),6)); D_('dk_kurtkral',lambda g:tacK(g,0,.98,'metal',hx(0xb06aff),6))
# --- rakun
f0,f1,f2=hx(0x9a9eaa),hx(0xf0f1f4),hx(0x34363f)
def b(g):
    govdeB(g,f0,f1); basB(g,[('e',(0,.76,0),(.275,.225,.235)),('k',(0,.70,.13),(0,.685,.29),.12,.055),('e',(.18,.70,.06),(.11,.09,.10)),('e',(-.18,.70,.06),(.11,.09,.10))]+[('k',(s*.175,.92,-.01),(s*.220,1.04,-.02),.085,.045,.5,{'k':.03}) for s in(-1,1)],lambda P,N:kar(f0,(sm(.74,.67,P[:,1])*sm(.02,.12,P[:,2]),f1),(sm(.055,.03,np.abs(P[:,1]-.785+np.maximum(0,np.abs(P[:,0])-.10)*.55))*sm(.03,.06,np.abs(P[:,0]))*sm(.03,.10,P[:,2]),f2),(sm(.025,.012,np.abs(P[:,1]-.875+np.abs(P[:,0])*.3))*sm(.05,.12,P[:,2]),f1),(sm(1.0,1.04,P[:,1]),f1)),1100,.04)
    top(g,(0,.715,.335),1,renk=KOY,n=9,m=6,s=(.045,.036,.034)); gozD(g,.112,.795,.205,.052,hx(0x3f8a3a),.4); g.torna((.03,.36,-.32),[(.001,0),(.16,.01),(.215,.10),(.20,.24),(.10,.33),(.06,.345),(.09,.41),(.001,.40)],12,r=(-.25,0,0),doku='cuval',keskin=False); g.halka((.03,.68,-.41),.065,.018,10,4,rot_=(-.25,0,0),doku='halat'); para2=[top(g,(.03+dx,.75,-.42+dz),.045,'altin',n=7,m=5) for dx,dz in((-.03,0),(.04,.02))]; g.silindir((-.16,.60,.16),(.10,.68,-.30),.016,n=5,doku='halat'); kuyrukS(g,[(-.05,.22,-.20),(-.18,.20,-.42),(-.26,.34,-.58)],[.065,.095,.05],lambda P,N:kar(f0,(sm(-.1,.35,np.sin(P[:,2]*38)),f2)),220)
D_('rakun',b); uzuv('rakun',f0,f2,silah=lambda g:(g.torna((0,-.02,.05),[(.001,0),(.08,.01),(.105,.08),(.05,.15),(.03,.16),(.05,.20)],9,doku='cuval',keskin=False),g.halka((0,.135,.05),.035,.012,8,3)))
# --- tilki
f0,f1,f2=hx(0xf08434),hx(0xfff4e8),hx(0x4a2a1c)
def b(g):
    govdeB(g,f0,f1,(.92,1,.95)); basB(g,[('e',(0,.76,0),(.245,.215,.23)),('k',(0,.71,.12),(0,.68,.40),.125,.036),('k',(s_:=.16,.71,.05),(.25,.66,.02),.10,.03),('k',(-.16,.71,.05),(-.25,.66,.02),.10,.03)]+[('k',(s*.145,.90,-.01),(s*.205,1.15,-.03),.100,.012,.5,{'k':.03}) for s in(-1,1)],lambda P,N:kar(f0,(sm(.735,.665,P[:,1]-np.maximum(0,np.abs(P[:,0])-.12)*.2)*sm(-.02,.08,P[:,2]),f1),(sm(1.03,1.08,P[:,1]),f2)),1100,.04)
    top(g,(0,.705,.435),1,renk=KOY,n=9,m=6,s=(.040,.032,.032)); gozD(g,.105,.80,.190,.050,hx(0x3f9a3a),.55); [g.ek([(s*.105,.95,.048),(s*.190,.95,.040),(s*.195,1.10,.0)],[(0,.1,1)]*3,[(.5,.5)]*3,[(0,1,2)] if s>0 else [(0,2,1)],'duz',PP,2) for s in(-1,1)]; g.halka((0,.545,0),.185,.045,16,5,doku='kumas',renk=hx(0x3f9a4a)); [g.yuzey(lambda u,v:(.08+.10*u+.05*v,.53-.24*v,.19+.03*math.sin(v*3)),2,3,'kumas',hx(0x3f9a4a))]; kabukY(g,DER,r=.262,ust=.46); kuyrukS(g,[(0,.25,-.20),(.02,.26,-.42),(.05,.42,-.64),(.05,.64,-.70)],[.06,.13,.135,.03],lambda P,N:kar(f0,(sm(.48,.54,P[:,1]),f1)),320)
D_('tilki',b); uzuv('tilki',f0,f2,.055,.062,silah=lambda g:kilic(g,.34,.8))
# --- ejderler
def ejder(ad,f0,f1,sirt,kanat,firt):
    def b(g):
        govdeB(g,f0,f1,(1.05,1.02,1.12)); y=lambda P,N:kar(f0,(sm(.70,.63,P[:,1])*sm(.0,.12,P[:,2]),f1),(sm(.35,.9,np.sin(P[:,0]*42)*np.sin(P[:,1]*42)*np.sin(P[:,2]*42+1))*.35,f0*.7))
        basB(g,[('e',(0,.77,-.02),(.262,.222,.25)),('k',(0,.715,.15),(0,.70,.40),.155,.105),('e',(.075,.785,.40),(.05,.045,.055)),('e',(-.075,.785,.40),(.05,.045,.055)),('e',(.13,.865,.15),(.09,.06,.10)),('e',(-.13,.865,.15),(.09,.06,.10)),('k',(0,.625,.12),(0,.61,.34),.10,.075)],y,1250,.045,doku='duz')
        [top(g,(s*.075,.80,.448),.018,renk=KOY,n=6,m=4) for s in(-1,1)]; gozD(g,.138,.835,.238,.060,KOY,.5,hx(0xffd83a),.5,1); [g.torna((s*x,.665,z),[(.018,0),(.001,.06)],5,r=(pi,0,0),doku='duz',renk=KRM) for s in(-1,1) for x,z in((.05,.485),(.095,.42),(.12,.34))]
        for s in(-1,1):
            P=[A(s*.13,.93,-.06),A(s*.20,1.08,-.16),A(s*.22,1.22,-.20)]; g.silindir(P[0],P[1],.055,.038,n=7,doku='duz',renk=hx(0xffe2a0)); g.silindir(P[1],P[2],.038,.004,n=7,doku='duz',renk=hx(0xffe2a0)); top(g,(s*.245,.72,.0),1,'duz',kanat,7,5,s=(.03,.10,.09),R=(0,0,-s*.6))
            K=[A(s*.14,.52,-.16),A(s*.46,.98 if firt else .88,-.26),A(s*.86 if firt else s*.74,.86 if firt else .74,-.36),A(s*.74 if firt else s*.62,.50,-.30),A(s*.46,.40,-.24),A(s*.20,.36,-.18)]; g.ek(K,[(0,.2,1)]*6,[(.1,.1),(.5,.95),(.95,.8),(.8,.3),(.5,.15),(.2,.1)],[(0,1,3),(1,2,3),(0,3,4),(0,4,5)],'kumas',kanat,2); [g.silindir(K[i],K[j],.026,.010,n=5,doku='duz',renk=f0*.8) for i,j in((0,1),(1,2),(1,3),(1,4))]; g.torna(tuple(K[1]),[(.025,0),(.001,.09)],5,doku='duz',renk=KRM)
        SR=[(0,.985,-.10),(0,.90,-.24),(0,.72,-.27),(0,.55,-.25),(0,.40,-.29),(0,.30,-.40),(0,.27,-.54),(0,.30,-.68)]; [ (yildirim if firt and i%2==0 else dik)(g,p,.13-.010*i,sirt) for i,p in enumerate(SR)]
        kuyrukS(g,[(0,.24,-.18),(0,.18,-.42),(.05,.20,-.66),(.14,.32,-.84)],[.12,.095,.06,.03],lambda P,N:kar(f0,(sm(.16,.12,P[:,1]),f1)),220,'duz'); g.torna((.15,.33,-.86),[(.001,-.03),(.075,.04),(.001,.15)],4,r=(-.7,0,-.3),doku='duz',renk=sirt)
        [g.halka((0,y,.0),r,.012,14,3,rot_=(.25,0,0),doku='duz',renk=f1*.72,ay=.0001) for y,r in()]
        if firt: [yildirim(g,(s*.30,.62,.02),.13,hx(0xffe860)) for s in(-1,1)]
    D_(ad,b); uzuv(ad,f0,f1,.070,.078,tirnak=KRM,doku='duz')
def dik(g,p,h,k): g.ek([(p[0]-.018,p[1]-.02,p[2]+h*.55),(p[0]+.018,p[1]-.02,p[2]+h*.55),(p[0]+.018,p[1]-.02,p[2]-h*.45),(p[0]-.018,p[1]-.02,p[2]-h*.45),(p[0],p[1]+h,p[2]-h*.55)],[(-.5,.3,1),(.5,.3,1),(.5,.3,-1),(-.5,.3,-1),(0,1,0)],[(.5,.5)]*5,[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],'duz',k,2)
def yildirim(g,p,h,k): x,y,z=p; P=[(0,0),(.35,.45),(.12,.50),(.42,1.25),(-.18,.62),(.05,.55),(-.25,.05)]; g.ek([(x+a*h*.0+.01,y+b*h,z-a*h) for a,b in P],[(1,.2,0)]*7,[(.5,.5)]*7,[(0,1,2),(0,2,5),(0,5,6),(2,3,4),(2,4,5)],'duz',k,1)
ejder('ejder',hx(0x57b45c),hx(0xe4f09a),hx(0xf0603a),hx(0x3f9a54),0); ejder('firtina',hx(0x4a80f0),hx(0xd0ecff),hx(0xffe04a),hx(0x8ac8ff),1)
# --- kirpi
f0,f1,f2=hx(0xb08c68),hx(0xf8e6c8),hx(0x5a4030)
def b(g):
    govdeB(g,f1,f1); basB(g,[('e',(0,.75,.0),(.25,.225,.23)),('k',(0,.70,.13),(0,.675,.34),.115,.042)]+[('e',(s*.20,.90,.03),(.062,.066,.03),(0,-s*.3,0),{'k':.02}) for s in(-1,1)],lambda P,N:kar(f1,(sm(.80,.86,P[:,1]+np.maximum(0,-P[:,2])),f0)),850,.05); top(g,(0,.69,.375),.046,renk=KOY,n=9,m=6); gozD(g,.10,.775,.195,.052,hx(0x8a4a1a),.42)
    yont(g,[('e',(0,.52,-.14),(.31,.36,.22)),('e',(0,.86,-.08),(.25,.17,.20))],f2,420,.08,.028); w=np.random.default_rng(3)
    for i in range(74):
        d=w.normal(size=3); d[2]=-abs(d[2])*.9-.05; d/=np.linalg.norm(d); ust=i%5<2; c=A(0,.86,-.08) if ust else A(0,.50,-.14); R=A(.25,.17,.20) if ust else A(.31,.36,.22); 
        if ust: d[1]=abs(d[1]); 
        p=c+d*R*.93; e=d+A(0,.15,-.35); e/=np.linalg.norm(e); l=w.uniform(.17,.25); g.silindir(p,p+e*l*.7,.026,.020,n=5,doku='duz',renk=f2*1.3,kapak=False); g.silindir(p+e*l*.7,p+e*l,.020,.002,n=5,doku='duz',renk=KRM,kapak=False)
D_('kirpi',b); uzuv('kirpi',f1,f0*.8,silah=lambda g:None)
# --- boz ayı
f0,f1,f2=hx(0x8a5a34),hx(0xe0b484),hx(0x4a2e1c)
def b(g):
    govdeB(g,f0,f1,(1.14,1.05,1.1)); basB(g,[('e',(0,.77,-.01),(.285,.245,.25)),('k',(0,.70,.14),(0,.69,.29),.135,.098)]+[('e',(s*.205,.965,-.02),(.090,.090,.05),(0,0,0),{'k':.03}) for s in(-1,1)],lambda P,N:kar(f0,(sm(.145,.10,np.linalg.norm((P-A(0,.70,.32))*A(1,1.1,.8),axis=1)),f1)),1050,.05); [top(g,(s*.208,.965,.022),1,renk=f1,n=9,m=5,s=(.055,.055,.02)) for s in(-1,1)]
    top(g,(0,.755,.375),1,renk=KOY,n=10,m=7,s=(.062,.046,.042)); gozD(g,.112,.835,.205,.052,hx(0xb0401a),.5); disler(g,(.045,.655,.355),1.0); g.silindir((.06,.90,.215),(.19,.76,.21),.010,n=4,doku='duz',renk=PP); g.torna((0,0,0),[(.335,.19),(.345,.23),(.335,.38),(.27,.49),(.205,.53)],16,doku='metal',renk=BEYAZ*2.0,keskin=False); g.halka((0,.21,0),.338,.022,18,4,doku='altin'); [ (top(g,(s*.295,.575,0),1,'metal',BEYAZ*2.1,9,6,s=(.135,.09,.135)),[g.torna((s*(.27+dx),.64,dz),[(.028,0),(.001,.10)],6,r=(0,0,-s*.5),doku='celik') for dx,dz in((0,.05),(.04,-.05))]) for s in(-1,1)]; [top(g,(math.sin(a)*.345,.31,math.cos(a)*.345),.025,'altin',n=5,m=3) for a in np.arange(-3,4)*.35]; g.halka((0,.565,.01),.20,.05,16,5,doku='tuy',renk=f2); top(g,(0,.26,-.28),.075,'tuy',f0,8,6)
D_('ayi',b); uzuv('ayi',f0,f2,.078,.085,tirnak=KRM)
# --- kaplumbağa
f0,f1=hx(0x9ad06a),hx(0xf0f4b8); kb=hx(0x6a9a44)
def b(g):
    govdeB(g,f0,f1); basB(g,[('e',(0,.77,.03),(.235,.225,.235)),('k',(0,.72,.15),(0,.71,.29),.13,.085),('k',(0,.50,0),(0,.66,.02),.12,.13)],lambda P,N:kar(f0,(sm(.70,.63,P[:,1])*sm(.0,.1,P[:,2]),f1),(sm(.45,.9,np.sin(P[:,0]*30)*np.sin(P[:,1]*30))*sm(.8,.86,P[:,1])*.7,kb)),850,.05,'duz'); [top(g,(s*.03,.745,.372),.010,renk=KOY,n=5,m=3) for s in(-1,1)]; gozD(g,.105,.82,.205,.055,hx(0x8a4a1a),.45); g.kutu((0,.665,.345),(.13,.012,.02),doku='duz',renk=KOY,pah=0)
    yont(g,[('e',(0,.44,-.17),(.44,.42,.31))],kb,520,.05,.03,doku='duz',boz=lambda p:.028*np.exp(-((np.abs(np.sin(p[...,0]*8.2)*np.cos(p[...,1]*7.2+.5)))/.10)**2)); yont(g,[('e',(0,.42,-.05),(.40,.36,.12))],f1*.9,260,.05,.03,doku='duz') if False else None
    for i,(x,y) in enumerate([(0,.46)]+[(math.sin(a)*.235,.46+math.cos(a)*.22) for a in np.arange(6)*pi/3]): z=-.17-.31*math.sqrt(max(0,1-(x/.44)**2-((y-.44)/.42)**2)); n_=A(x/.19,(y-.44)/.18,(z+.17)/.096); n_/=np.linalg.norm(n_); g.silindir(A(x,y,z)-n_*.02,A(x,y,z)+n_*.035,.115,.085,n=6,doku='duz',renk=hx(0xb8d86a) if i else hx(0xf0d060))
    g.halka((0,.44,-.13),.425,.042,22,5,rot_=(pi/2,0,0),doku='duz',renk=hx(0xf0e0a0)); [g.silindir((s*.18,.62,.13),(s*.20,.22,.22),.03,n=5,doku='kabuk') for s in(-1,1)]; bandD=migB
D_('kaplumbaga',b); uzuv('kaplumbaga',f0,f0*.85,.066,.075,tirnak=KRM,doku='duz')
# --- mamut
f0,f1,f2=hx(0x9a6a48),hx(0x6e4630),hx(0xb8ecff)
def b(g):
    yont(g,[('e',(0,.40,-.05),(.37,.35,.38))],lambda P,N:kar(f0,(sm(.32,.16,P[:,1]),f1)),620,.05,.028); basB(g,[('e',(0,.84,.04),(.30,.29,.28)),('e',(0,1.07,.02),(.20,.15,.19)),('k',(0,.80,.28),(0,.56,.44),.105,.075),('k',(0,.56,.44),(0,.34,.50),.075,.058),('k',(0,.34,.50),(0,.31,.66),.058,.045)]+[('e',(s*.33,.84,-.03),(.055,.20,.155),(0,s*.35,s*.18),{'k':.03}) for s in(-1,1)],lambda P,N:kar(f0,(sm(1.02,1.10,P[:,1]),f1),(sm(.29,.34,np.abs(P[:,0]))*.6,f1)),1500,.05)
    [g.halka((0,y,z),r,.010,10,3,rot_=(rx,0,0),doku='duz',renk=f1) for y,z,r,rx in((.62,.405,.082,.9),(.52,.452,.072,.4),(.42,.48,.066,.2))]; gozD(g,.135,.93,.268,.052,hx(0x2a8ae0),.45)
    for s in(-1,1): P=[A(s*.13,.70,.28),A(s*.21,.50,.46),A(s*.24,.43,.66),A(s*.17,.54,.84)]; [g.silindir(P[i],P[i+1],[.046,.040,.030][i],[.040,.030,.006][i],n=8,doku='duz',renk=KRM) for i in range(3)]; g.halka(tuple((P[0]+P[1])/2),.050,.014,10,3,rot_=(1.0,0,0),doku='altin')
    w=np.random.default_rng(4); [g.silindir(p:=A(math.sin(a)*.34,.30+.05*(i%2),math.cos(a)*.35-.05),p+A(math.sin(a)*.03,-.20,math.cos(a)*.03),.055,.008,n=5,doku='tuy',renk=f1*w.uniform(.9,1.2)) for i,a in enumerate(np.arange(20)*pi/10)]; [g.silindir(p:=A(w.uniform(-.13,.13),1.16,w.uniform(-.05,.14)),p+A(w.uniform(-.08,.08),.05,.14),.05,.008,n=5,doku='tuy',renk=f1*w.uniform(.9,1.2)) for i in range(8)]
    for i in range(9): x,y=w.uniform(-.22,.22),w.uniform(.45,.80); z=-.05-.38*math.sqrt(max(.1,1-(x/.37)**2-((y-.40)/.36)**2 if y<.72 else .25)); d=A(x*1.2,.55,-.7); d/=np.linalg.norm(d); h=w.uniform(.18,.34); g.silindir(A(x,y,z),A(x,y,z)+d*h,.055,.045,n=6,doku='kristal',renk=f2,kapak=False,mat=1); g.silindir(A(x,y,z)+d*h,A(x,y,z)+d*(h+.09),.045,.002,n=6,doku='kristal',renk=f2,kapak=False,mat=1)
    g.halka((0,.60,.0),.31,.03,20,4,rot_=(.35,0,0),doku='halat')
D_('mamut',b); uzuv('mamut',f1*1.25,f1,.095,.105,tirnak=KRM)
# --- köstebek
f0,f1=hx(0x8a6448),hx(0xe0b890)
def b(g):
    govdeB(g,f0,f1); basB(g,[('e',(0,.73,.0),(.265,.225,.245)),('k',(0,.68,.13),(0,.67,.31),.125,.060)],lambda P,N:kar(f0,(sm(.13,.09,np.linalg.norm((P-A(0,.66,.32))*A(1,1.1,.7),axis=1)),f1)),800,.05); top(g,(0,.685,.365),1,renk=hx(0xff8fa3),n=10,m=7,s=(.062,.050,.045)); gozD(g,.095,.765,.215,.036,KOY,.4); [g.kutu((s*.018,.60,.345),(.032,.055,.016),doku='duz',renk=KRM,pah=.005) for s in(-1,1)]; [g.ek([(s*.07,.655+q_,.29),(s*.07,.661+q_,.29),(s*.25,.65+q_*3,.25)],[(0,0,1)]*3,[(.5,.5)]*3,[(0,1,2)],'duz',KOY,2) for s in(-1,1) for q_ in(-.02,.02)]; kabukY(g,DER,r=.285,ust=.46); kaskL(g,.80); g.kutu((0,.36,-.29),(.26,.26,.13),doku='kabuk',renk=DER,pah=.04); g.silindir((-.16,.34,-.36),(.16,.58,-.36),.018,n=5,doku='tahta'); kuyrukS(g,[(0,.2,-.2),(0,.16,-.34)],[.04,.02],hx(0xff8fa3),50)
def kaskL(g,y):
    with boyut(g,1,1,.97): kubbeB(g,.285,.215,y,SARI,'duz',16,6); g.torna((0,y,.02),[(.275,-.01),(.345,-.015),(.35,.01),(.28,.025)],18,doku='duz',renk=SARI*.92)
    g.torna((0,y+.10,.245),[(.06,0),(.065,.045),(.001,.05)],12,r=(pi/2-.25,0,0),doku='duz',renk=hx(0xfff2b0),mat=1); g.halka((0,y+.105,.285),.064,.013,12,4,rot_=(pi/2-.25,0,0),doku='metal')
D_('kostebek',b); D_('dk_kostebek',lambda g:kaskL(g,0))
def pence(g): yont(g,[('k',(0,.03,0),(0,-.09,0),.075,.062),('e',(0,-.165,.02),(.095,.060,.085))],lambda P,N:kar(f0,(sm(-.10,-.13,P[:,1]),hx(0xff8fa3))),180,.04,.015); [g.torna((dx,-.19,.075),[(.024,0),(.001,.13)],5,r=(2.0,0,0),doku='duz',renk=KRM) for dx in(-.065,-.022,.022,.065)]
D_('kostebek_kol',pence); D_('kostebek_bacak',lambda g:yont(g,[('k',(0,.05,0),(0,-.09,0),.080,.062),('e',(0,-.155,.035),(.075,.042,.10))],lambda P,N:kar(f0,(sm(-.09,-.12,P[:,1]),hx(0xff8fa3))),180,.04,.015))
# ============ uçanlar ============
def tuyK(g,p,d,l,w,k,n=(0,1,0)): d=A(*d)/np.linalg.norm(d); s=np.cross(d,A(*n)); s/=np.linalg.norm(s); p=A(*p); g.ek([p,p+d*l*.5+s*w,p+d*l,p+d*l*.5-s*w,p+d*l*.5+A(*n)*.012],[n]*5,[(.5,.0),(.9,.5),(.5,1),(.1,.5),(.5,.5)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],'tuy',k,2)
def ucan(ad,f0,f1,bas,gaga,goz,bat=0):
    def b(g):
        yont(g,[('e',(0,.36,-.01),(.215,.215,.30),(.25,0,0)),('e',(0,.50,.06),(.16,.15,.15))],lambda P,N:kar(f0,(sm(.36,.24,P[:,1])*sm(-.10,.05,P[:,2]),f1)),480,.06,.022)
        if bat:
            basB(g,[('e',(0,.70,.11),(.205,.19,.185)),('e',(0,.655,.25),(.085,.065,.06))]+[('k',(s*.115,.84,.10),(s*.205,1.09,.07),.095,.012,.45,{'k':.03}) for s in(-1,1)],f0,760,.04); [g.ek([(s*.085,.87,.155),(s*.165,.87,.15),(s*.193,1.04,.105)],[(0,.1,1)]*3,[(.5,.5)]*3,[(0,1,2)] if s>0 else [(0,2,1)],'duz',hx(0xff8fb0),2) for s in(-1,1)]; top(g,(0,.685,.305),1,renk=hx(0xff8fb0),n=8,m=5,s=(.032,.024,.022)); disler(g,(.035,.622,.285),.95,k=BEYAZ); gozD(g,.082,.745,.245,.046,KOY,.5,hx(0xff4a5a),parla=1); [top(g,(math.sin(a)*.17,.52,.06+math.cos(a)*.16),1,'tuy',f1,6,4,s=(.07,.06,.06)) for a in np.arange(9)*.698]
        else:
            basB(g,[('e',(0,.69,.11),(.195,.19,.19))],bas,420,.04); [g.silindir(P0,P1,r0,r1,n=8,doku='duz',renk=gaga*c) for P0,P1,r0,r1,c in((A(0,.665,.26),A(0,.655,.385),.066,.045,1),(A(0,.655,.385),A(0,.60,.455),.045,.004,1),(A(0,.625,.255),A(0,.615,.37),.045,.012,.8))]; gozD(g,.092,.735,.262,.048,goz,.45,yan=.42)
            [tuyK(g,(.045*(i-1),.83,.02-.02*abs(i-1)),(.25*(i-1),.8,-.75),.20,.035,bas*(.9+.1*(i%2)),(0,.7,.7)) for i in range(3)]
        [tuyK(g,(.05*(i-2),.32,-.26),(.16*(i-2),.05,-1),.34-.03*abs(i-2),.055,f0*(1.15 if i%2 else .9)) for i in range(5)] if not bat else None
        g.torna((0,.13,.02),[(.001,0),(.09,.01),(.12,.08),(.05,.15),(.03,.16),(.055,.20)],10,doku='cuval',keskin=False); g.halka((0,.265,.02),.036,.012,8,3)
        if ad=='kuzgun':
            with boyut(g,1,1,.97,(0,0,.10)): kubbeB(g,.212,.165,.755,BEYAZ,'celik',14,5); g.halka((0,.76,-.01),.212,.020,16,4,doku='altin')
            [g.torna((s*.19,.83,.09),[(.036,0),(.028,.05),(.001,.13)],6,r=(0,0,-s*.9),doku='duz',renk=KRM) for s in(-1,1)]
        if ad=='kartal': g.halka((0,.545,.07),.150,.038,16,5,rot_=(.3,0,0),doku='tuy',renk=BEYAZ); g.halka((0,.50,.07),.165,.016,16,4,rot_=(.3,0,0),doku='altin')
    D_(ad,b)
    def kn(g): # sağ kanat, +x yönünde
        if bat:
            K=[A(0,.02,.04),A(.30,.10,.10),A(.72,.02,-.02),A(.62,-.02,-.16),A(.50,-.0,-.10),A(.42,-.03,-.24),A(.28,0,-.14),A(.18,-.03,-.24),A(0,0,-.12)]; g.ek(K,[(0,1,.1)]*9,[(.1,.8),(.5,.95),(.95,.7),(.85,.3),(.7,.5),(.6,.2),(.4,.45),(.3,.2),(.05,.4)],[(0,1,8),(1,6,8),(6,7,8),(1,4,6),(4,5,6),(1,2,4),(2,3,4)],'kumas',f1,2); [g.silindir(K[i],K[j],.022,.008,n=5,doku='duz',renk=f0) for i,j in((0,1),(1,2),(1,3),(1,5),(1,7))]; g.torna(tuple(K[1]),[(.02,0),(.001,.07)],5,doku='duz',renk=KRM)
        else:
            yont(g,[('k',(0,.01,.03),(.30,.03,.05),.060,.045,1),('k',(.30,.03,.05),(.50,.02,.0),.045,.025,1)],f0,150,.04,.018); [tuyK(g,(.06+.075*i,.012,.02-.004*i),(.10+.16*i,-.05,-1+.09*i),.26+.022*i,.050,f0*(1.25 if i%2 else .95)) for i in range(8)]; [tuyK(g,(.08+.08*i,.035,.045),(.12+.10*i,-.05,-1),.16,.045,f1) for i in range(6)]
    D_(ad+'_kanat',kn)
    D_(ad+'_ayak',lambda g:(g.silindir((0,0,0),(0,-.12,.01),.018,n=5,doku='duz',renk=gaga),[g.silindir((0,-.12,.01),(dx,-.145,dz),.014,.005,n=4,doku='duz',renk=gaga) for dx,dz in((-.04,.08),(0,.095),(.04,.08),(0,-.05))]))
ucan('kuzgun',hx(0x3a3d52),hx(0x5a6080),hx(0x3a3d52),hx(0xf6a83a),KOY); ucan('kartal',hx(0x8a5a34),hx(0xc08a54),BEYAZ,hx(0xffc83a),hx(0xd88a1a)); ucan('yarasa',hx(0x5e4478),hx(0x9a6ab0),hx(0x5e4478),hx(0x9a6ab0),KOY,1)
def kg(g): 
    kubbeB(g,.212,.165,-.02,BEYAZ,'celik',14,5); g.halka((0,-.015,-.01),.212,.020,16,4,doku='altin')
D_('dk_kuzgun',kg)
# ============ kuşatma araçları ============
def minifare(g,p,a=0,o=.62):
    with yerde(g,p,a,o,0): 
        with yerde(g,(0,-.70,0)): fareBas(g); bandana(g,KIR); yont(g,[('e',(0,.40,0),(.20,.18,.18))],GR,140,.05,.03)
def sasi(g):
    [g.kutu((s*.42,.38,0),(.13,.15,1.85),doku='koyu',pah=.025) for s in(-1,1)]; [g.kutu((0,.47,-.72+i*.24),(.96,.06,.225),doku='tahta',renk=tj(k=.09),pah=.012) for i in range(7)]; [g.silindir((-.62,.30,z),(.62,.30,z),.045,n=7,doku='metal',renk=BEYAZ*1.6) for z in(-.55,.55)]; [top(g,(s*.49,.38,z),.026,'metal',BEYAZ*1.8,6,4) for s in(-1,1) for z in(-.8,-.25,.25,.8)]
def koc(g):
    sasi(g); [g.silindir((x,.46,z),(x*.92,1.24,z),.055,n=7,doku='kabuk') for x in(-.42,.42) for z in(-.70,.60)]; [catiP(g,1.75,.52,1.12,0,1.46,s,'tahta',hx(0xffe0c0),0,0,3,5) for s in()]
    with yerde(g,(0,0,-.05),pi/2): [catiP(g,1.75,.56,1.12,0,1.50,s,'tahta',hx(0xffd8b0)*1.0,0,0,3,6) for s in(-1,1)]
    g.silindir((0,1.55,-.98),(0,1.55,.88),.05,n=7,doku='metal',renk=BEYAZ*1.7); [g.torna((s*.30,1.36,z),[(.03,0),(.001,.13)],5,r=(0,0,-s*.55),doku='celik') for s in(-1,1) for z in(-.7,-.25,.2,.65)]
    g.silindir((0,.80,-.85),(0,.80,1.02),.155,n=12,doku='kabuk'); [g.halka((0,.80,z),.160,.026,14,4,rot_=(pi/2,0,0),doku='metal',renk=BEYAZ*1.7) for z in(-.6,-.1,.4,.85)]; [g.ip((dx,1.20,z),(dx*.8,.92,z),r=.018) for z in(-.45,.45) for dx in(-.12,.12)]
    yont(g,[('e',(0,.82,1.12),(.20,.20,.20)),('k',(0,.80,1.18),(0,.72,1.38),.16,.10)],BEYAZ*1.0,520,.05,.024,doku='celik'); gozD(g,.10,.875,1.27,.036,KOY,.5,hx(0xff6a3a),parla=1)
    for s in(-1,1): P=[A(s*(.17+.10*math.sin(t)+.02*t),.92-.13*math.cos(t)*1.0+.02,1.05+.14*math.sin(t*1.0)-.05*t) for t in np.linspace(-.6,3.9,9)]; [g.silindir(P[i],P[i+1],.062-.006*i,.056-.006*i,n=7,doku='halat',renk=hx(0xffe8c0)) for i in range(8)]
    bayrakD(g,.34,-.80,1.2,.85,hx(0x8a3a3a),.42,.28,-pi/2); minifare(g,(.20,.70,-.55),0); minifare(g,(-.22,.70,-.30),.2)
D_('koc',koc); D_('koc_kol',lambda g:g.kutu((0,-.5,0),(.02,.02,.02),doku='koyu',pah=0))
def teker(g): g.torna((-.05,0,0),[(.21,0),(.275,0),(.275,.10),(.21,.10),(.21,0)],16,r=(0,0,-pi/2),doku='koyu'); g.torna((-.056,0,0),[(.262,0),(.285,0),(.285,.112),(.262,.112)],16,r=(0,0,-pi/2),doku='metal',renk=BEYAZ*1.7); [g.kutu((0,0,0),(.065,.46,.055),r=(a,0,0),doku='tahta',pah=.01) for a in np.arange(4)*pi/4]; g.torna((-.085,0,0),[(.001,0),(.07,.01),(.075,.085),(.07,.16),(.001,.17)],9,r=(0,0,-pi/2),doku='metal',renk=BEYAZ*1.7)
D_('kusatma_teker',teker)
def manc(g):
    sasi(g)
    for s in(-1,1): g.kutu((s*.34,.90,.12),(.10,.95,.11),r=(-.26,0,0),doku='koyu',pah=.018); g.kutu((s*.34,.84,-.28),(.10,.85,.11),r=(.42,0,0),doku='koyu',pah=.018); g.kutu((s*.34,.72,-.08),(.08,.08,.55),doku='tahta',pah=.012); g.torna((s*.40,1.28,0),[(.09,0),(.09,.03),(.001,.035)],10,r=(0,0,-s*pi/2),doku='altin')
    g.silindir((-.42,1.28,0),(.42,1.28,0),.055,n=8,doku='metal',renk=BEYAZ*1.7); [g.halka((dx,1.28,0),.072,.022,10,4,rot_=(0,0,pi/2),doku='halat') for dx in(-.16,.16)]; g.kutu((0,.70,-.12),(.34,.32,.32),doku='metal',renk=BEYAZ*1.7,pah=.05); [g.torna((dx,.52,-.55),[(.001,0),(.10,.02),(.11,.12),(.06,.17),(.001,.18)],8,doku='kaya') for dx in(-.2,.12)]; bayrakD(g,.40,-.78,.5,1.15,hx(0x8a3a3a),.42,.28,-pi/2); minifare(g,(.22,.72,.62),.1)
D_('mancinik',manc)
D_('mancinik_kol',lambda g:(g.silindir((0,0,-.30),(0,0,1.12),.065,.050,n=8,doku='tahta'),[g.halka((0,0,z),.066,.018,10,4,rot_=(pi/2,0,0),doku='halat') for z in(.0,.45,.85)],g.torna((0,-.02,1.18),[(.001,0),(.13,.02),(.175,.12),(.15,.12)],12,doku='koyu'),top(g,(0,.13,1.18),.135,'kaya',n=9,m=7)))
cikis(L,'/home/claude/work/liman3d/dusman')
