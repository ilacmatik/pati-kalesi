from kedi import *
L=[]
def D_(ad,f): g=Ag(ad); f(g); L.append(g)
def gozY(g,p,r,s,yan=.6,kas=0): top(g,p,1,renk=BEYAZ,n=9,m=6,s=(r,r*1.05,r*.6),R=(0,s*yan,0)); d=A(math.sin(s*yan),0,math.cos(yan)); top(g,A(*p)+d*r*.35,1,renk=KOY,n=8,m=5,s=(r*.62,r*.72,r*.4),R=(0,s*yan,0)); top(g,A(*p)+d*r*.7+A(-.2*r,.3*r,0),r*.18,renk=BEYAZ,n=5,m=4,mat=1)
# yaban domuzu (av)
d0,d1,d2=hx(0x8a6248),hx(0x5a3c28),hx(0xe0a090)
def dz(g):
    yont(g,[('e',(0,.62,-.10),(.42,.40,.60)),('e',(0,.68,.46),(.31,.30,.32)),('k',(0,.60,.62),(0,.56,.92),.20,.135)]+[('k',(s*.17,.90,.44),(s*.30,1.08,.44),.095,.02,.5,{'k':.03}) for s in(-1,1)],lambda P,N:kar(d0,(sm(.80,.92,P[:,1])*sm(.5,.3,P[:,2]),d1),(sm(.84,.92,P[:,2]),d2),(sm(.35,.24,P[:,1]),d1)),1700,.07,.03); [top(g,(s*.055,.57,1.045),.028,renk=hx(0x5a2a20),n=7,m=4) for s in(-1,1)]
    for s in(-1,1):
        gozY(g,(s*.17,.77,.735),.055,s,.5); g.kutu((s*.17,.845,.755),(.15,.035,.05),r=(0,s*.5,s*.45),doku='duz',renk=KOY,pah=.012); P=[A(s*.13,.52,.86),A(s*.22,.56,.95),A(s*.24,.72,.98)]; g.silindir(P[0],P[1],.042,.034,n=7,doku='duz',renk=KRM); g.silindir(P[1],P[2],.034,.004,n=7,doku='duz',renk=KRM)
    [g.silindir(A(0,.98-abs(i-3)*.02,.46-i*.10),A(0,1.20-abs(i-3)*.03,.36-i*.10),.055,.006,n=5,doku='tuy',renk=d1) for i in range(10)]; g.silindir((0,.74,-.66),(.05,.62,-.80),.03,.02,n=5,doku='tuy',renk=d1); top(g,(.05,.60,-.81),.045,'tuy',d1,7,5)
D_('domuz',dz)
for ad,q_ in(('domuz_bacak1',1),('domuz_bacak0',-1)): D_(ad,lambda g:[ (yont(g,[('k',(x,.10,z),(x,-.24,z),.115,.075)],d1,110,.04,.03),g.torna((x,-.34,z),[(.08,0),(.075,.09)],9,doku='duz',renk=KOY*1.5)) for x,z in((.24,.30*q_),(-.24,-.32*q_))])
# deve (kilim rengi oyunda verilir)
c0,c1,c2=hx(0xe0b070),hx(0xf4d6a0),hx(0xa8743c)
def dv(g):
    yont(g,[('e',(0,1.14,0),(.33,.32,.62)),('e',(0,1.46,-.04),(.22,.26,.28)),('k',(0,1.18,.52),(0,1.42,.84),.17,.125),('k',(0,1.42,.84),(0,1.84,.94),.125,.110),('e',(0,1.95,1.00),(.135,.135,.18)),('k',(0,1.92,1.08),(0,1.87,1.24),.105,.080)]+[('k',(s*.09,2.03,.92),(s*.17,2.15,.88),.05,.015,.6,{'k':.02}) for s in(-1,1)],lambda P,N:kar(c0,(sm(1.02,.88,P[:,1])*sm(.6,.4,np.abs(P[:,2])),c1),(sm(1.56,1.68,P[:,1])*sm(.35,.2,P[:,2]),c2),(sm(1.16,1.22,P[:,2]),c1)),1900,.09,.035)
    [top(g,(s*.035,1.895,1.315),.013,renk=KOY,n=5,m=3) for s in(-1,1)]; [gozY(g,(s*.115,2.00,1.09),.040,s,.8) for s in(-1,1)]; [g.kutu((s*.12,2.045,1.09),(.09,.018,.05),r=(0,s*.8,0),doku='duz',renk=KOY,pah=.006) for s in(-1,1)]; [g.silindir(A(0,2.08,.94-i*.03),A(0,2.16,.90-i*.05),.035,.008,n=5,doku='tuy',renk=c2) for i in range(3)]; g.kutu((0,1.845,1.30),(.09,.010,.03),doku='duz',renk=KOY,pah=0)
    g.silindir((0,1.12,-.60),(0,.82,-.74),.030,.020,n=6,doku='tuy',renk=c0); top(g,(0,.78,-.75),1,'tuy',c2,7,5,s=(.05,.09,.05))
    for s in(-1,1):
        g.yuzey(lambda u,v:(s*(.03+.41*math.sin(min(1,v*1.75)*pi/2)),1.72-.85*v+.12*math.sin(v*3)*0-.0*u,-.36+.64*u),3,7,'kumas',PX); g.yuzey(lambda u,v:(s*.425,.88-.07*v,-.36+.64*u),6,1,'duz',SARI); [g.torna((s*.43,.76,-.32+i*.112),[(.022,0),(.012,.06),(.02,.07)],6,doku='duz',renk=SARI) for i in range(6)]
        g.torna((s*.50,.86,-.04),[(.001,0),(.17,0),(.235,.09),(.22,.28),(.13,.38),(.06,.40),(.09,.46),(.001,.45)],10,doku='cuval',keskin=False); [g.yuzey(lambda u,v:(s*(.425+.004),1.36-.42*v,-.30+.52*u*0+zz+.05*u),1,1,'duz',SARI) for zz in()]
    g.kutu((0,1.90,-.06),(.50,.30,.42),doku='sandik',tam=True,pah=.03); g.kutu((0,2.07,-.06),(.54,.06,.46),doku='altin',pah=.015); g.halka((0,1.50,.86),.135,.030,14,5,rot_=(.35,0,0),doku='kumas',renk=KIR); [top(g,(math.sin(a)*.14,1.44,.88+math.cos(a)*.13),.024,'altin',n=6,m=4) for a in(-.9,-.45,0,.45,.9)]; g.torna((0,1.33,1.0),[(.06,0),(.055,.05),(.03,.09),(.001,.10)],9,doku='altin'); [g.silindir((s*.10,1.93,1.16),(s*.13,1.86,.95),.010,n=4,doku='kumas',renk=KIR) for s in(-1,1)]
D_('deve',dv); D_('deve_bacak',lambda g:yont(g,[('k',(0,.08,0),(0,-.40,0),.115,.060),('e',(0,-.46,.005),(.072,.075,.072)),('k',(0,-.46,0),(0,-.80,0),.056,.050),('e',(0,-.875,.035),(.095,.050,.125))],lambda P,N:kar(c0,(sm(-.76,-.82,P[:,1]),c2)),260,.04,.022))
# mermiler, para, taşınan yükler
def ok(g): g.silindir((0,0,-.25),(0,0,.24),.013,n=5,doku='tahta'); g.torna((0,0,.23),[(.034,0),(.001,.12)],4,r=(pi/2,0,0),doku='celik'); [g.kutu((0,0,-.20),(.085,.006,.11),r=(0,0,a),doku='tuy',renk=KIR if a else BEYAZ,pah=0) for a in(0,2.09,4.19)]
D_('ok',ok)
def kil(g): # balık kılçığı
    g.silindir((-.20,0,0),(.17,0,0),.018,.024,n=4,doku='duz',renk=KRM); top(g,(.225,.0,0),1,'duz',KRM,10,7,s=(.095,.078,.050)); [top(g,(.245,.022,s*.040),.018,renk=KOY,n=4,m=3) for s in(-1,1)]; [g.silindir((-.13+i*.065,0,0),(-.165+i*.065,(.105-abs(i-2.2)*.015)*s,0),.014,.007,n=3,doku='duz',renk=KRM,kapak=False) for i in range(5) for s in(-1,1)]; g.ek([(-.19,0,0),(-.31,.095,0),(-.27,0,0),(-.31,-.095,0)],[(0,0,1)]*4,[(.5,.5)]*4,[(0,1,2),(0,2,3)],'duz',KRM*.95,2)
D_('kilcik',kil)
def sikke(g): r=.17; [g.torna((0,0,0),[(r*.76,sg*.018),(r*.80,sg*.032),(r*.97,sg*.034),(r,sg*.024)][::(1 if sg<0 else -1)],22,doku='altin') for sg in(-1,1)]; g.torna((0,0,0),[(r,-.024),(r,.024)],22,doku='altin',renk=hx(0xf0c060)); g.torna((0,.016,0),[(r*.78,0),(.001,.001)],20,doku='altin',renk=hx(0xf4c868)); g.torna((0,-.017,0),[(.001,0),(r*.78,0)],20,doku='altin',renk=hx(0xf4c868)); [pati(g,(0,sg*.022,0),1.35,R=(sg*-pi/2,0,0)) for sg in(-1,1)]
D_('sikke',sikke)
D_('yuk_oduncu',lambda g:(tomruk(g,(-.27,0,0),(.27,0,0),.085),tomruk(g,(-.22,.10,.09),(.26,.10,.09),.06))); D_('yuk_tasocagi',lambda g:kaya(g,(0,0,0),.15,(1.2,.95,1),hx(0xe8e0d4),0,9,6)); D_('yuk_demir',lambda g:(kaya(g,(0,0,0),.15,(1.2,.95,1),hx(0x9ab0d0),0,9,6),[top(g,p,.045,'metal',hx(0xffb070)*1.6,6,4) for p in((.08,.08,.06),(-.06,.09,.05),(.02,.03,.13))])); D_('yuk_kmaden',lambda g:[g.torna(p,[(r*.8,-r*1.2),(r,0),(.001,r*1.5)],6,r=(0,0,a),doku='kristal',renk=k,mat=1) for p,r,a,k in(((0,.04,0),.085,0,hx(0x6fdcff)),((.11,0,.02),.06,-.5,hx(0xa8f0ff)),((-.09,0,.03),.05,.45,hx(0xc0a8ff)))]); D_('yuk_balik',lambda g:balik(g,(0,0,0),(0,pi/2,0),hx(0x6fb8e8),1.35)); D_('zipbalik',lambda g:balik(g,(0,0,0),(0,0,0),hx(0x8fd0ee),1.9))
def cuv(g): g.torna((0,-.19,0),[(.001,0),(.17,0),(.235,.09),(.22,.24),(.13,.33),(.06,.345),(.09,.41),(.001,.40)],11,doku='cuval',keskin=False); g.halka((0,.155,0),.066,.018,9,4,doku='halat')
D_('cuval',cuv)
def ef(g): g.halka((0,0,0),.05,.010,9,3,rot_=(pi/2,0,0),doku='metal'); g.torna((0,-.10,0),[(.09,0),(.02,.07)],6,doku='metal',renk=BEYAZ*1.6); g.torna((0,-.27,0),[(.06,0),(.078,.17)],6,doku='duz',renk=hx(0xffd868),mat=1); g.torna((0,-.29,0),[(.08,0),(.08,.03),(.001,.03)],6,doku='metal',renk=BEYAZ*1.6); [g.silindir((math.sin(a)*.064,-.27,math.cos(a)*.064),(math.sin(a)*.082,-.10,math.cos(a)*.082),.009,n=4,doku='metal') for a in np.arange(6)*pi/3+pi/6]
D_('elfener',ef)
def ari(g): top(g,(0,0,-.03),1,'tuy',hx(0xffc82a),9,6,s=(.062,.060,.085)); [g.halka((0,0,z),r,.012,10,3,rot_=(pi/2,0,0),doku='duz',renk=KOY) for z,r in((-.055,.054),(-.015,.060))]; top(g,(0,.008,.065),.046,'tuy',hx(0xffd860),8,5); [top(g,(s*.022,.016,.100),.014,renk=KOY,n=5,m=3) for s in(-1,1)]; [g.ek([(0,.05,-.02),(s*.10,.12,-.0),(s*.13,.10,-.07),(s*.05,.06,-.07)],[(0,1,0)]*4,[(.5,.5)]*4,[(0,1,2),(0,2,3)],'duz',hx(0xe8f8ff),2) for s in(-1,1)]; g.silindir((0,0,-.11),(0,0,-.145),.010,.001,n=4,doku='duz',renk=KOY)
D_('ari',ari)
D_('iphalka',lambda g:(g.halka((0,.70,0),.32,.045,18,5,doku='halat'),g.ip((0,.70,.32),(0,.25,.75),r=.025)))
# altın kedi heykeli
def hey(g,kaide=1):
    if kaide: g.kutu((0,.10,0),(.88,.20,.88),doku='tas',renk=hx(0xfff4e0),pah=.03); g.kutu((0,.38,0),(.70,.40,.70),doku='siva',renk=KRM,pah=.03); g.kutu((0,.60,0),(.82,.08,.82),doku='altin',pah=.02)
    with yerde(g,(0,.64 if kaide else 0,0),0,.80): yont(g,BAS,BEYAZ,700,.07,doku='altin'); yont(g,GOV+[('k',(s*.125,.27,0),(s*.13,.05,.03),.105,.095) for s in(-1,1)]+[('k',(.24,.62,0),(.34,.92,.10),.085,.07),('k',(-.24,.62,0),(-.33,.42,.12),.085,.07)],BEYAZ,650,.05,doku='altin'); [top(g,(s*.142,.99,.300),1,'altin',hx(0xb07a30),9,6,s=(.075,.09,.045)) for s in(-1,1)]; top(g,(0,.915,.350),.03,'altin',hx(0xb07a30),7,5); taç(g); pelerin(g,BEYAZ,.62,y=.72) if False else None
D_('heykel',hey)
# bahçe süsleri (oyuncunun koyduğu)
Y0,Y1=hx(0x3f8a2e),hx(0x9ad452); q=np.random.default_rng(9); TS=hx(0xfff4e0)
def s_cic(g):
    g.torna((0,0,0),[(.80,0),(.82,.20),(.76,.26),(.72,.22)],18,doku='tahta',ux=5); g.torna((0,.20,0),[(.73,0),(.001,.03)],16,doku='toprak'); yaprakTopu(g,(0,.26,0),.55,Y0,Y1,q,30,s=(1,.35,1),n=10,m=5,L=.14)
    for i in range(14): a=i*2.4; r=.12+.12*math.sqrt(i)*1.1; cicek(g,math.cos(a)*r,math.sin(a)*r,.26,.26,[KIR,SARI,BEYAZ,hx(0xb77cff),hx(0xff8fc0)][i%5])
D_('sus_cicek',s_cic)
def s_bank(g): [g.kutu((0,.45,dz),(1.35,.05,.12),doku='tahta',renk=tj(k=.06),pah=.012) for dz in(-.14,0,.14)]; [g.kutu((0,.62+i*.14,-.22-i*.03),(1.35,.11,.045),r=(-.18,0,0),doku='tahta',renk=tj(k=.06),pah=.012) for i in(0,1,)]; [ (g.kutu((s*.54,.22,0),(.07,.44,.40),doku='metal',renk=BEYAZ*1.5,pah=.012),g.kutu((s*.54,.64,-.25),(.055,.48,.05),r=(-.18,0,0),doku='metal',renk=BEYAZ*1.5,pah=.01)) for s in(-1,1)]
D_('sus_bank',s_bank)
def s_fen(g): g.torna((0,0,0),[(.28,0),(.25,.10),(.12,.18),(.07,.22),(.055,.9),(.08,.95),(.05,1.0),(.045,1.55),(.13,1.60)],10,doku='metal',renk=BEYAZ*1.5); g.torna((0,1.60,0),[(.12,0),(.20,.32),(.001,.33)],6,doku='duz',renk=hx(0xffe28a),mat=1); [g.silindir((math.sin(a)*.125,1.6,math.cos(a)*.125),(math.sin(a)*.205,1.92,math.cos(a)*.205),.016,n=4,doku='metal') for a in np.arange(6)*pi/3]; g.torna((0,1.92,0),[(.28,0),(.11,.17),(.03,.22),(.02,.30)],6,doku='metal',renk=BEYAZ*1.5)
D_('sus_fener',s_fen)
def cesmeK(g,b): 
    with yerde(g,(0,0,0),0,b): g.torna((0,0,0),[(1.46,0),(1.44,.10),(1.34,.14)],24,doku='tas',renk=TS,ux=8); g.torna((0,.12,0),[(1.18,0),(1.16,.34),(1.24,.40),(1.24,.48),(1.05,.48),(1.05,.36)],24,doku='siva',renk=TS,ux=6); g.torna((0,.50,0),[(1.06,0),(.001,.01)],24,doku='duz',renk=hx(0x56c8f2)); g.torna((0,.40,0),[(.30,0),(.14,.18),(.12,.48),(.18,.60),(.60,.78),(.64,.86),(.54,.86)],16,doku='siva',renk=TS,keskin=False); g.torna((0,1.22,0),[(.55,0),(.001,.015)],16,doku='duz',renk=hx(0x6fd8f8)); top(g,(0,1.38,0),.15,'altin',n=10,m=7); [[g.silindir(u,v,.04,.035,n=5,doku='duz',renk=hx(0xc8f1ff),kapak=False) for u,v in zip(P[:-1],P[1:])] for P in[[A(math.sin(a)*(.60+.34*t),1.23-.72*t*t,math.cos(a)*(.60+.34*t)) for t in np.linspace(0,1,4)] for a in np.arange(6)*pi/3]]
D_('sus_cesme',lambda g:cesmeK(g,.72))
def ordek(g,x,z,a,k,o=1): 
    with yerde(g,(x,.20,z),a,o): top(g,(0,.05,0),1,'tuy',k,9,6,s=(.10,.08,.15)); top(g,(0,.18,.10),.065,'tuy',k,8,6); g.torna((0,.17,.155),[(.03,0),(.02,.06),(.001,.07)],6,r=(pi/2,0,0),doku='duz',renk=TUR); [top(g,(s*.035,.20,.145),.013,renk=KOY,n=5,m=3) for s in(-1,1)]; g.silindir((0,.08,-.12),(0,.14,-.19),.045,.008,n=5,doku='tuy',renk=k)
def s_hav(g):
    [kaya(g,(math.cos(a)*1.06,.08,math.sin(a)*1.06),.21,(1.15,.75,1),hx(0xf0e8d8),.25,8,5,q) for a in np.arange(17)*2*pi/17]; g.torna((0,.14,0),[(1.02,0),(.001,.01)],24,doku='duz',renk=hx(0x46b8e8)); [g.halka((x,.152,z),r,.010,16,3,doku='duz',renk=hx(0xc8f0ff)) for x,z,r in((.3,.2,.26),(-.35,-.1,.24))]; ordek(g,.30,.20,.6,hx(0xffd23a)); ordek(g,-.35,-.10,-.9,BEYAZ,1.1); [nilufer(g,x,z,.17,q,c) or None for x,z,c in((.55,-.45,hx(0xff9ac0)),(-.55,.5,None),(.05,.66,hx(0xffffff)))]; 
    for i in range(len(g.V)): pass
    [ot(g,x,z,8,.45,hx(0x79b13c),q) for x,z in((.95,-.55),(-.98,.48))]
D_('sus_havuz',s_hav)
D_('sus_bayrak',lambda g:(g.torna((0,0,0),[(.28,0),(.25,.12),(.10,.18)],12,doku='tas',renk=TS),g.silindir((0,.1,0),(0,3.0,0),.055,.04,n=8,doku='boyali',renk=KRM),top(g,(0,3.06,0),.09,'altin',n=9,m=6),g.yuzey(lambda u,v:(.03+1.05*u,2.92-.68*v-.06*u,.09*math.sin(u*6)*u),9,4,'kumas',KIR),[pati(g,(.52,2.57,.09*math.sin(3.1)*.5+s*.03),3.2,R=(0,0 if s>0 else pi,0)) for s in(-1,1)]))
D_('sus_heykel',lambda g:(hey(g),))
def s_kupa(g): g.kutu((0,.15,0),(1.15,.30,1.15),doku='siva',renk=hx(0x8a4ac8),pah=.04); g.kutu((0,.31,0),(1.05,.05,1.05),doku='altin',pah=.012); g.kutu((0,.56,0),(.86,.46,.86),doku='siva',renk=KRM,pah=.03); pati(g,(0,.56,.45),2.6); g.torna((0,.80,0),[(.30,0),(.28,.07),(.10,.16),(.09,.30),(.18,.40),(.38,.58),(.46,.88),(.48,1.0),(.42,1.0),(.36,.70)],18,doku='altin',keskin=False); [g.halka((s*.44,1.55,0),.19,.045,14,5,rot_=(pi/2,0,0),doku='altin') for s in(-1,1)]; yildiz(g,(0,1.52,.47),.13); [top(g,(math.sin(a)*.44,1.72,math.cos(a)*.44),.035,'kristal',[KIR,MAV][i%2],6,4) for i,a in enumerate(np.arange(8)*pi/4+.4)]
D_('sus_sampiyon',s_kupa)
def hazine(g): [ (g.kutu((0,.05,0),(1.8,.06,.30),r=(0,a,0),doku='duz',renk=KIR,pah=.02)) for a in(pi/4,-pi/4)]; g.silindir((1.2,0,-.6),(1.2,1.3,-.6),.05,n=7,doku='kabuk'); g.kutu((1.2,1.1,-.55),(.70,.46,.05),doku='tahta',pah=.02); [g.kutu((1.2,1.1,-.515),(.30,.06,.02),r=(0,0,a),doku='duz',renk=KIR,pah=.005) for a in(.78,-.78)]; g.silindir((-.95,0,.35),(-.75,.95,.15),.03,n=6,doku='tahta'); g.kutu((-.96,.08,.36),(.22,.26,.04),r=(.2,0,.2),doku='celik',pah=.02); [top(g,(math.cos(a)*r,.02,math.sin(a)*r),.13,'toprak',n=7,m=4,s=(1,.6,1)) for a,r in((2.2,.9),(2.6,.75),(4.4,.95))]
D_('hazine',hazine)
# savaş alanı: düşman kampı ve taş salon
def cadir(g,x,z,o,k,k2):
    with yerde(g,(x,0,z),0,o):
        n=10; R=lambda v:1.28*(1-v)**.85+.05
        for i in range(n): a0,a1=i/n*2*pi,(i+1)/n*2*pi; g.yuzey(lambda u,v:((math.sin(a0+(a1-a0)*u))*R(v)*(1-.05*math.sin(u*pi)),1.95*v,(math.cos(a0+(a1-a0)*u))*R(v)*(1-.05*math.sin(u*pi))),2,6,'kumas',k if i%2 else k2)
        g.halka((0,.05,0),1.30,.05,20,4,doku='halat'); g.yuzey(lambda u,v:((-.34+.68*u)*(1-v*.85),.95*v,1.02+.22*(1-v)-.42*v),3,3,'duz',KOY*1.2); [g.silindir((math.sin(a)*1.2,.35,math.cos(a)*1.2),(math.sin(a)*1.75,.02,math.cos(a)*1.75),.014,n=4,doku='halat') for a in np.arange(6)*pi/3+.5]; bayrakD(g,0,0,1.85,.85,KIR,.5,.32)
def kampG(ad,k,k2):
    def f(g):
        [cadir(g,x,z,s,k,k2) for x,z,s in((-4.6,-13.5,1.2),(0,-15.6,1.6),(4.8,-13.2,1.15))]
        for i in range(-7,8):
            if abs(i)>1: x,z=i*.95,-10.6-abs(i%2)*.15; g.silindir((x,0,z),(x,1.05,z+.12),.13,.12,n=7,doku='kabuk'); g.silindir((x,1.05,z+.12),(x,1.40,z+.16),.12,.005,n=7,doku='halat',renk=hx(0xffe0b0))
        [g.silindir((s*1.6,.62,-10.62),(s*6.8,.62,-10.62),.05,n=5,doku='halat') for s in(-1,1)]; [kaya(g,(2.4+math.cos(a)*.55,.06,-11.8+math.sin(a)*.55),.17,(1,.8,1),BEYAZ,0,7,5,q) for a in np.arange(8)*pi/4]; [g.silindir((2.4+math.cos(a)*.4,.05,-11.8+math.sin(a)*.4),(2.4-math.cos(a)*.1,.35,-11.8-math.sin(a)*.1),.07,n=6,doku='kabuk') for a in(0,2.1,4.2)]; [top(g,(2.4+dx,.45+dy,-11.8+dz),r,renk=c,n=8,m=6,mat=1,s=(1,1.7,1)) for dx,dy,dz,r,c in((0,0,0,.28,hx(0xff7a20)),(.1,.12,.08,.16,hx(0xffd040)),(-.1,.2,-.05,.13,hx(0xffb030)))]
        [bayrakD(g,x,11.5,0,2.6,MAV,.95,.62) for x in(-4.4,4.4)]; [sandikci(g,x,z,.5,0,a) for x,z,a in((-2.2,-12.2,.2),(-2.8,-12.6,.6),(6.6,-12,.3))]; [fici(g,x,z,0,1.2) for x,z in((3.6,-12.6),(-6.6,-12.2))]
    D_(ad,f)
kampG('kamp0',hx(0x9a86c8),hx(0xd8d0ec)); kampG('kamp1',hx(0xb0623a),hx(0xf0d0a8))
def aren(g):
    MO=hx(0xa89cd0); g.torna((0,-.3,0),[(15.5,0),(15.5,.3)],40,doku='tas',renk=MO)
    for r0,r1,n in((0,2.2,6),(2.2,4.4,12),(4.4,6.6,18),(6.6,8.8,24),(8.8,11,30),(11,12.3,34),(12.6,15.5,40)):
        for i in range(n): a0,a1=(i+.02)/n*2*pi,(i+.98)/n*2*pi; f=q.uniform(.86,1.05); P=[(math.sin(a)*r,0.0,math.cos(a)*r) for a,r in((a0,r0+.04),((a0+a1)/2,r0+.04),(a1,r0+.04),(a1,r1-.04),((a0+a1)/2,r1-.04),(a0,r1-.04))]; g.ek([(x,.012,z) for x,_,z in P],[(0,1,0)]*6,[(x/3%1*.0+.5+.45*math.sin(x*1.3),.5+.45*math.sin(z*1.3)) for x,_,z in P],[(0,4,1),(0,5,4),(1,3,2),(1,4,3)] if True else [],'siva',MO*.95*f,2)
    g.halka((0,.03,0),12.45,.13,60,6,doku='altin'); pati(g,(0,.05,0),22,R=(-pi/2,0,0))
    for i in range(14):
        a=i/14*6.283+.2; x,z=math.cos(a)*13.6,math.sin(a)*13.6
        if x+z>9: continue
        with yerde(g,(x,0,z),math.atan2(-x,-z)): g.kutu((0,.2,0),(1.7,.4,1.7),doku='tas',renk=MO,pah=.06); g.torna((0,.4,0),[(.80,0),(.80,.12),(.66,.22),(.60,2.4),(.58,4.6),(.72,4.8),(.80,4.95)],14,doku='siva',renk=MO*1.15,ux=4,keskin=False); [g.halka((0,y,0),.66,.05,16,5,doku='altin') for y in(.75,4.7)]; g.kutu((0,5.45,0),(1.8,.36,1.8),doku='tas',renk=MO,pah=.06); g.silindir((0,2.4,.62),(0,2.85,.95),.05,.07,n=7,doku='metal',renk=BEYAZ*1.6); [top(g,(dx,3.05+dy,.95),r,renk=k,n=8,m=6,mat=1,s=(1,1.7,1)) for dx,dy,r,k in((0,0,.20,hx(0xff7a20)),(.05,.10,.11,hx(0xffd040)))]; g.yuzey(lambda u,v:(-.36+.72*u,4.45-(1.5+.25*(1-abs(u*2-1)))*v,.66+.03*math.sin(v*5)),4,5,'kumas',[KIR,MAV][i%2]); top(g,(0,3.85,.72),.17,'altin',n=9,m=5,s=(1.1,.95,.25))
D_('arena',aren)
# kralın kostüm şapkaları (eski ölçülerle aynı yerde durur)
def sp_kask(g): kubbeB(g,.352,.272,1.16,BEYAZ,'celik',22,8,z=0); g.halka((0,1.165,0),.352,.030,24,5,doku='altin'); [g.silindir(A(0,1.16+.275*math.sin(a),math.cos(a)*.352),A(0,1.16+.275*math.sin(b),math.cos(b)*.352),.022,n=5,doku='altin') for a,b in zip(np.linspace(.05,pi-.05,9)[:-1],np.linspace(.05,pi-.05,9)[1:])]; g.torna((0,1.25,.315),[(.05,0),(.045,.02),(.001,.024)],10,r=(pi/2-.35,0,0),doku='altin'); tuylu(g,KIR,1.42)
def sp_kor(g): k=hx(0x2a2a36); g.torna((0,1.19,0),[(.40,0),(.37,.10),(.28,.24),(.001,.28)],20,doku='kumas',renk=k); g.yuzey(lambda u,v:(-.50+1.0*u,1.19+(.10+.26*math.sin(u*pi)**1.4)*v,.36-.34*(2*u-1)**2+.05*v),14,2,'kumas',k); g.yuzey(lambda u,v:(-.51+1.02*u,1.19+(.10+.26*math.sin(u*pi)**1.4)*(.88+.16*v),.367-.34*(2*u-1)**2+.055),14,1,'altin',BEYAZ); g.yuzey(lambda u,v:(-.46+.92*u,1.19+(.08+.18*math.sin(u*pi)**1.4)*v,-.36+.30*(2*u-1)**2-.03*v),12,2,'kumas',k); pati(g,(0,1.36,.425),1.7,k=BEYAZ,doku='duz'); [top(g,(.16+.06*i,1.44+.03*math.sin(i),.12-.09*i),1,'tuy',KIR*(.85+.3*(i%2)),7,5,s=(.05,.13,.07),R=(-.6,0,-.3)) for i in range(4)]
def sp_has(g): g.torna((0,1.20,0),[(.30,.03),(.46,.01),(.56,-.03),(.565,-.005),(.46,.04),(.315,.06),(.29,.21),(.22,.27),(.001,.285)],26,doku='saman',ux=6,keskin=False); g.torna((0,1.245,0),[(.322,0),(.306,.075)],24,doku='kumas',renk=hx(0x5aa04a)); [top(g,(.20+dx,1.29,.255+dz),.045,renk=c,n=7,m=5) for dx,dz,c in((0,0,SARI),(.06,-.04,BEYAZ),(-.05,.02,KIR))]
def sp_sar(g): top(g,(0,1.36,0),1,'kumas',hx(0x8a4ac8),14,8,s=(.27,.20,.27)); [g.halka((0,1.21+i*.065,0),.305-.025*i,.080,20,6,rot_=(.10*(-1)**i,0,.12*(-1)**i),doku='kumas',renk=hx(0xfff6e4)*(1-.04*i)) for i in range(3)]; g.torna((0,1.33,.345),[(.075,0),(.07,.03),(.001,.05)],10,r=(pi/2,0,0),doku='kristal',renk=hx(0x3fe0a0)); g.halka((0,1.33,.35),.078,.016,14,4,rot_=(pi/2,0,0),doku='altin'); top(g,(0,1.50,.28),1,'tuy',BEYAZ,8,6,s=(.055,.15,.035),R=(-.2,0,0))
D_('sp_kask',sp_kask); D_('sp_korsan',sp_kor); D_('sp_hasir',sp_has); D_('sp_sarik',sp_sar)
cikis(L,'/home/claude/work/liman3d/cesit')
