# v184: Kral Tekir'in seviyeyle güzelleşen 11 kılıcı. Tutma yeri ortası (0,0,0), ağız +y; tahta kılıç kral modelinin içindedir
from canli import *
L=[]; ALT=hx(0xffc83a)
def yeni(i): g=Ag('kl_%d'%i); L.append(g); return g
def agiz(g,K,kal,doku,renk,mat=0,k2=None): # K: [(y, sol, sağ)] iki yanı keskin, ortası sırtlı
    for s in(-1,1):
        V=[];F=[];U=[]
        for y,a,b in K: V+=[(-a,y,0),((b-a)/2,y,s*kal*min(1,(a+b)/.05)),(b,y,0)]; U+=[(.1,y%1),(.5,y%1),(.9,y%1)]
        for i in range(len(K)-1):
            for j in(0,1):
                q=[i*3+j,i*3+j+1,i*3+j+4,i*3+j+3]; f=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]; f=f if s>0 else [t[::-1] for t in f]; o=[V[t] for t in q]; n=np.cross(A(*o[1])-A(*o[0]),A(*o[3])-A(*o[0])); n=n if np.linalg.norm(n)>1e-9 else A(0,0,1); n=n/np.linalg.norm(n); n=n*(1 if n[2]*s>0 else -1); c=renk if j==0 or k2 is None else k2; g.ek(o,[n]*4,[U[t] for t in q],[tuple(q.index(x) for x in t) for t in f],doku,c,mat)
D=lambda P:[(y,w,w) for y,w in P]
def oluk(g,y0,y1,w,kal,renk,mat=1): # ağzın ortasında parlayan damar
    for s in(-1,1): z=s*kal; o=[(-w,y0,z),(w,y0,z),(w*.35,y1,z*.7),(-w*.35,y1,z*.7)]; g.ek(o,[(0,0,s)]*4,[(.5,.5)]*4,[(0,1,2),(0,2,3)] if s>0 else [(0,2,1),(0,3,2)],'duz',renk,mat)
def kabza(g,r=.021,y0=-.12,y1=.075,sargi=hx(0x7a3a22),tel=ALT): 
    g.silindir((0,y0,0),(0,y1,0),r,r*.95,n=10,doku='kabuk',renk=sargi*1.6); [g.halka((0,y0+.018+i*(y1-y0-.03)/6,0),r*1.04,.0045,12,4,doku='altin' if tel is ALT else 'metal',renk=BEYAZ if tel is ALT else tel) for i in range(7)]
def topuz(g,y=-.145,r=.032,doku='altin',renk=BEYAZ,tas=None): top(g,(0,y,0),r,doku,renk,12,8); tas is not None and [top(g,(0,y,s*r*.75),1,'kristal',tas,8,5,mat=1,s=(r*.55,r*.55,r*.45)) for s in(-1,1)]
def koruma(g,P,r,doku='altin',renk=BEYAZ,uc=True): # simetrik kollu siperlik: P x>=0 noktaları
    for s in(-1,1): Q=[(s*x,y,0) for x,y in P]; [g.silindir(a,b,r*(1-.45*i/len(P)),r*(1-.45*(i+1)/len(P)),n=9,doku=doku,renk=renk,kapak=False) for i,(a,b) in enumerate(zip(Q[:-1],Q[1:]))]; [top(g,p,r*(1-.45*(i+1)/len(P)),doku,renk,9,6) for i,p in enumerate(Q[1:])]; uc and top(g,Q[-1],r*1.15,doku,renk,9,6)
def pati(g,y,z,o,k,doku='duz',mat=0): 
    for s in(-1,1): [top(g,(dx*o,y+dy*o,s*z),1,doku,k,8,5,mat=mat,s=(rx*o,ry*o,.008)) for dx,dy,rx,ry in((0,-.10,.20,.16),(-.22,.10,.07,.09),(-.08,.21,.07,.10),(.08,.21,.07,.10),(.22,.10,.07,.09))]
def tas(g,x,y,z,r,k): [top(g,(x,y,s*z),1,'kristal',k,8,6,mat=1,s=(r,r*1.15,r*.7)) for s in(-1,1)]; [g.torna((x,y,s*(z-.004)),[(r*1.28,0),(r*1.28,.006),(r*.9,.009)],12,r=(s*pi/2,0,0),doku='altin') for s in(-1,1)]
CEL=hx(0xe8eef8)*1.2
# 1 demir
g=yeni(1); agiz(g,D([(.09,.036),(.42,.033),(.50,.022),(.555,.002)]),.011,'metal',hx(0xb8c0cc)*1.7); kabza(g,tel=hx(0x8a909a)); koruma(g,[(0,.085),(.10,.085)],.019,'metal',hx(0x9aa2ae)*1.5); topuz(g,doku='metal',renk=hx(0x9aa2ae)*1.5)
# 2 çelik: oluklu, mavi sargı
g=yeni(2); agiz(g,D([(.09,.040),(.44,.037),(.54,.024),(.61,.002)]),.012,'celik',CEL); oluk(g,.10,.44,.008,.0135,hx(0x9ab4d8),0); kabza(g,sargi=hx(0x2f5fa8),tel=hx(0xd0d8e4)); koruma(g,[(0,.085),(.07,.088),(.125,.112)],.020,'celik'); topuz(g,doku='celik',r=.034)
# 3 gümüş pati
g=yeni(3); agiz(g,D([(.09,.034),(.16,.043),(.44,.040),(.56,.027),(.645,.002)]),.013,'celik',hx(0xf6faff)*1.25); oluk(g,.18,.50,.009,.0145,hx(0x8ab8ff),1); kabza(g,sargi=hx(0x3a4a8a),tel=hx(0xe8eef8)); koruma(g,[(0,.085),(.06,.080),(.11,.092),(.145,.130)],.022,'celik'); g.torna((0,.088,-.026),[(.001,0),(.046,.002),(.046,.05),(.001,.052)],18,r=(pi/2,0,0),doku='celik'); pati(g,.088,.029,.17,hx(0x5a8af0),'duz',1); topuz(g,doku='celik',r=.036,tas=hx(0x6aa8ff))
# 4 altın kral
g=yeni(4); agiz(g,D([(.09,.040),(.15,.050),(.46,.045),(.58,.030),(.675,.002)]),.014,'altin',hx(0xfff0b8)*1.15); oluk(g,.13,.55,.011,.0155,hx(0xfff6d8),1); kabza(g,sargi=hx(0xa82838)); koruma(g,[(0,.085),(.06,.078),(.12,.085),(.165,.125),(.150,.160)],.024); tas(g,0,.090,.026,.026,hx(0xff3a4a)); topuz(g,r=.038,tas=hx(0xff3a4a)); [g.silindir((s*.018,.012+.09,0),(s*.05,.165,0),.013,.003,n=6,doku='altin') for s in(-1,1)]
# 5 zümrüt: yaprak ağızlı
g=yeni(5); ZM=hx(0x2ad87a); agiz(g,D([(.09,.032),(.18,.052),(.30,.040),(.46,.052),(.60,.030),(.70,.002)]),.016,'kristal',ZM*1.35,0,hx(0x8affb8)*1.2); oluk(g,.12,.60,.010,.0175,hx(0xd0ffe0),1); kabza(g,sargi=hx(0x1f6a42)); koruma(g,[(0,.085),(.07,.070),(.13,.090),(.175,.150)],.022); [[top(g,(s*x,y,0),1,'boyali',hx(0x4ad06a),9,5,s=(.040,.016,.010),R=(0,0,s*a)) for x,y,a in((.09,.112,.9),(.14,.140,1.0),(.165,.095,-.3))] for s in(-1,1)]; tas(g,0,.088,.026,.028,ZM*1.2); topuz(g,r=.038,tas=ZM)
# 6 yakut alev: dalgalı ağız
g=yeni(6); RB=hx(0xff3a20); K=[(.09,.038,.038)]+[(.09+.56*t,.046*(1-.35*t)+.012*math.sin(t*17),.046*(1-.35*t)-.012*math.sin(t*17)) for t in np.linspace(.08,1,16)]+[(.735,.002,.002)]; agiz(g,K,.016,'kristal',RB*1.4,0,hx(0xff8a3a)*1.4); oluk(g,.11,.64,.013,.0175,hx(0xffe070),1); kabza(g,sargi=hx(0x4a1418)); koruma(g,[(0,.085),(.07,.086),(.13,.110),(.165,.165),(.145,.205)],.024); [top(g,(s*x,y,0),1,'duz',c,7,6,mat=1,s=(w,w*2.0,w*.6),R=(0,0,-s*.5)) for s in(-1,1) for x,y,w,c in((.060,.130,.016,hx(0xff7a1a)),(.100,.150,.013,hx(0xffc030)))]; tas(g,0,.090,.028,.030,hx(0xff2a1a)); topuz(g,r=.040,tas=hx(0xffa020))
# 7 buz kristali
g=yeni(7); BZ=hx(0x7ad8ff); agiz(g,D([(.09,.030),(.14,.055),(.36,.048),(.40,.060),(.60,.040),(.755,.002)]),.019,'kristal',BZ*1.3,0,hx(0xe8fbff)*1.25); oluk(g,.12,.66,.011,.0205,hx(0xffffff),1); [agiz_ for agiz_ in ()]; [g.torna((s*.045,y,0),[(.017,0),(.019,h*.55),(.001,h)],6,r=(0,0,-s*.75),doku='kristal',renk=BZ*1.35) for s in(-1,1) for y,h in((.16,.10),(.30,.085),(.43,.075))]; kabza(g,sargi=hx(0x2a5a9a),tel=hx(0xd8f0ff)); koruma(g,[(0,.085),(.08,.082),(.14,.105)],.024,'celik'); [g.torna((s*.14,.10,0),[(.022,0),(.024,.05),(.001,.115)],6,r=(0,0,-s*1.0),doku='kristal',renk=BZ*1.35) for s in(-1,1)]; tas(g,0,.088,.028,.030,hx(0x5ac8ff)); topuz(g,doku='celik',r=.040,tas=hx(0x8ae8ff)); g.torna((0,-.175,0),[(.018,0),(.020,-.03),(.001,-.075)],6,doku='kristal',renk=BZ*1.3)
# 8 ejder dişi: tek yanı dişli, siperlik kanat
g=yeni(8); YK=hx(0x2f9a5a); K=[(.09,.040,.040)]; 
for i in range(6): y=.13+i*.085; w=.052-.004*i; K+=[(y,w,w*.95),(y+.055,w*1.42,w*.95),(y+.060,w*.82,w*.95)]
K+=[(.68,.030,.034),(.795,-.018,.022)]; agiz(g,K,.017,'celik',hx(0xd8ffe4)*1.15,0,hx(0x8ae0a8)*1.2); oluk(g,.11,.68,.013,.0185,hx(0x6aff9a),1); kabza(g,sargi=hx(0x1f4a30))
for s in(-1,1):
    B=[(.02,.085),(.10,.105),(.185,.175),(.235,.245)]; [g.silindir((s*a[0],a[1],0),(s*b[0],b[1],0),.021*(1-.2*i),.021*(.8-.2*i),n=8,doku='altin',kapak=False) for i,(a,b) in enumerate(zip(B[:-1],B[1:]))]; W=[(.03,.080),(.10,.105),(.185,.175),(.235,.245),(.215,.150),(.175,.115),(.150,.060),(.110,.070),(.075,.030)]
    [g.ek([(s*W[0][0],W[0][1],z*.004),(s*a[0],a[1],z*.004),(s*b[0],b[1],z*.004)],[(0,0,z)]*3,[(.5,.5)]*3,[(0,1,2)] if (s*z<0) else [(0,2,1)],'boyali',YK*1.3) for z in(-1,1) for a,b in zip(W[1:-1],W[2:])]
top(g,(0,.095,.012),1,'metal',YK*1.8,14,9,s=(.050,.052,.036)); [top(g,(s*.022,.108,.040),1,'duz',hx(0xffd020),8,6,mat=1,s=(.010,.012,.008)) for s in(-1,1)]; [g.torna((s*.028,.130,.0),[(.012,0),(.001,.055)],6,r=(-.2,0,-s*.5),doku='altin') for s in(-1,1)]; topuz(g,r=.040,tas=hx(0x4aff8a)); g.torna((0,-.17,0),[(.020,0),(.001,-.06)],7,doku='altin')
# 9 yıldız
g=yeni(9); MOR=hx(0x4a4ae8); agiz(g,D([(.09,.034),(.17,.056),(.24,.044),(.50,.050),(.66,.034),(.835,.002)]),.018,'kristal',MOR*1.5,0,hx(0xa8a0ff)*1.3); oluk(g,.11,.76,.012,.0195,hx(0xffffff),1)
def yil(g,x,y,z,r,k,n=5,ic=.45,mat=1):
    for s in(-1,1): V=[(x+math.sin(i*pi/n)*(r if i%2==0 else r*ic),y+math.cos(i*pi/n)*(r if i%2==0 else r*ic),s*z) for i in range(2*n)]; g.ek(V+[(x,y,s*(z+r*.35))],[(0,0,s)]*(2*n+1),[(.5,.5)]*(2*n+1),[((2*n),(i+1)%(2*n),i) if s>0 else ((2*n),i,(i+1)%(2*n)) for i in range(2*n)],'duz',k,mat)
[yil(g,x,y,.018,r,hx(0xffe890)) for x,y,r in((.018,.24,.014),(-.020,.35,.012),(.016,.47,.014),(-.010,.58,.010),(.006,.67,.009))]; kabza(g,sargi=hx(0x2a2a7a)); [g.halka((s*.105,.115,0),.058,.013,20,7,rot_=(pi/2,0,0),doku='altin') for s in(-1,1)]; koruma(g,[(0,.085),(.055,.090)],.022,uc=False); yil(g,0,.095,.022,.056,hx(0xffd84a),5,.48); [yil(g,s*.105,.115,.004,.034,hx(0xc8d0ff)) for s in(-1,1)]; topuz(g,r=.040,tas=hx(0xa8a0ff)); yil(g,0,-.205,.004,.034,hx(0xffd84a))
# 10 anka: tüylü alev ağız
g=yeni(10); AN=hx(0xff5a14); agiz(g,D([(.09,.040),(.18,.060),(.34,.048),(.56,.050),(.72,.030),(.875,.002)]),.018,'altin',hx(0xffb040)*1.35,0,hx(0xffe08a)*1.3); oluk(g,.11,.80,.016,.0195,hx(0xffffd0),1)
for s in(-1,1):
    for i in range(6): y=.18+i*.095; l=.115-.010*i; [g.ek([(s*.030,y,z*.003),(s*(.030+l*.62),y+l*.62,z*.012),(s*(.030+l*.42),y+l*1.35,z*.003),(s*.026,y+l*.62,z*.012)],[(0,0,z)]*4,[(.5,.5)]*4,[(0,1,2),(0,2,3)] if s*z>0 else [(0,2,1),(0,3,2)],'duz',[AN,hx(0xff9020),hx(0xffd040)][i%3],1) for z in(-1,1)]
    for i in range(5): a=.15+i*.32; r=.21-.012*i; c=A(s*math.cos(a)*.03,.09+math.sin(a)*.02,0); d=A(s*math.cos(a),math.sin(a),0); n=A(-s*math.sin(a),math.cos(a),0); [g.ek([c,c+d*r*.55-n*.024+A(0,0,z*.010),c+d*r,c+d*r*.55+n*.024+A(0,0,z*.010)],[(0,0,z)]*4,[(.5,.5)]*4,[(0,1,2),(0,2,3)] if s*z>0 else [(0,2,1),(0,3,2)],'boyali',[hx(0xff3a14),hx(0xff7a1a),hx(0xffb828)][i%3]*1.25) for z in(-1,1)]
kabza(g,sargi=hx(0x8a1a10)); top(g,(0,.095,0),1,'altin',BEYAZ,14,9,s=(.050,.052,.034)); tas(g,0,.095,.030,.032,hx(0xff3a10)); topuz(g,r=.042,tas=hx(0xffb020)); [g.torna((s*.012,-.17,0),[(.014,0),(.001,-.085)],6,r=(0,0,s*.25),doku='duz',renk=AN,mat=1) for s in(-1,0,1)]
# 11 efsane: güneş taçlı, ikiz ağızlı
g=yeni(11); [agiz(g,[(.12,-.006*0+.052,-.012),(.30,.066,-.016),(.56,.058,-.014),(.74,.036,-.004)] if s<0 else [(.12,-.012,.052),(.30,-.016,.066),(.56,-.014,.058),(.74,-.004,.036)],.016,'altin',hx(0xffd860)*1.2,0,hx(0xfff2c0)*1.25) for s in(-1,1)]; agiz(g,D([(.09,.018),(.40,.016),(.70,.026),(.80,.030),(.955,.002)]),.020,'kristal',hx(0xffffff)*1.3,1,hx(0xc8f0ff)*1.3)
[top(g,(x,y,0),1,'kristal',k,8,6,mat=1,s=(.013,.017,.022)) for x,y,k in((-.040,.22,hx(0xff3a5a)),(.040,.22,hx(0xff3a5a)),(-.042,.34,hx(0x3ad88a)),(.042,.34,hx(0x3ad88a)),(-.038,.46,hx(0x4a90ff)),(.038,.46,hx(0x4a90ff)),(-.032,.58,hx(0xc86aff)),(.032,.58,hx(0xc86aff)))]
for i in range(16): a=i*pi/8; d=A(math.sin(a),math.cos(a),0); r=.115 if i%2==0 else .085; c=A(0,.10,0); g.silindir(c+d*.045,c+d*r,.013,.001,n=6,doku='altin')
g.torna((0,.10,-.026),[(.001,0),(.060,.003),(.064,.010),(.064,.042),(.060,.049),(.001,.052)],24,r=(pi/2,0,0),doku='altin'); pati(g,.10,.028,.21,hx(0xffffff),'duz',1); koruma(g,[(.05,.10),(.12,.088),(.19,.110),(.225,.170),(.205,.215)],.024); [tas(g,s*.135,.092,.020,.016,hx(0x4ac8ff)) for s in(-1,1)]; kabza(g,r=.023,sargi=hx(0x5a1a8a)); topuz(g,r=.046,tas=hx(0xc86aff)); [g.torna((s*.016,-.185,0),[(.012,0),(.001,-.045)],5,r=(0,0,s*.35),doku='altin') for s in(-1,0,1)]
cikis(L,'/home/claude/work/liman3d/kilic')
