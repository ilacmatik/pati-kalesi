from esya import *
L=[]
def yildiz(g,p,r,mat=1):
    V=[(0,0,.35*r)]+[(math.sin(i*pi/5)*(r if i%2==0 else r*.45),math.cos(i*pi/5)*(r if i%2==0 else r*.45),0) for i in range(10)]+[(0,0,-.35*r)]; T=[(0,1+i,1+(i+1)%10) for i in range(10)]+[(11,1+(i+1)%10,1+i) for i in range(10)]; g.ek(np.array(V)+A(*p),[(0,.3,1)]*11+[(0,.3,-1)],[(.5,.5)]*12,T,'altin',BEYAZ,mat)
def N_(ad,f): g=Ag(ad); f(g); L.append(g); return g
# ---- iskeletli kedi parçaları (kürk, göz, yelek rengi oyunda boyanır) ----
for v in(0,1):
    def f(g): yont(g,BAS,lambda P,N:basRenk(P,v)[0],1300,.07,mat=KURK); yont(g,GOV,lambda P,N:govRenk(P,v),560,.06,mat=KURK); yuz(g); kulakIc(g)
    N_('kedi%d'%v,f)
def alaca(P,bas): # üç renkli: ak zemin, turuncu ve kara lekeler
    x,y,z=P.T; w=lambda c,r:sm(r*1.12,r*.82,np.linalg.norm((P-A(*c)),axis=1)+.02*np.sin(x*23)*np.sin(y*19))
    if bas: t=np.maximum(w((-.24,1.17,.06),.24),0); k=np.maximum(w((.26,1.19,-.06),.23),w((0,1.0,-.32),.17))
    else: t=w((-.24,.42,-.12),.20); k=w((.22,.52,-.12),.20)
    return kar(A_,(t,K_),(k,C_))
def f(g): yont(g,BAS,lambda P,N:alaca(P,1),1300,.07,mat=KURK); yont(g,GOV,lambda P,N:alaca(P,0),560,.06,mat=KURK); yuz(g); kulakIc(g)
N_('kedi2',f)
def f(g): yont(g,[('k',(0,.0,0),(0,-.16,.005),.105,.078),('e',(0,-.225,.035),(.085,.055,.115))],lambda P,N:kar(A_,(sm(-.165,-.20,P[:,1]),C_)),260,.05,.016,mat=KURK); [top(g,(dx,-.235,.142),.010,renk=PEM,n=5,m=3) for dx in(-.03,0,.03)]
N_('kedibacak',f)
N_('kedikol',lambda g:yont(g,[('k',(0,.02,0),(0,-.17,.0),.080,.062),('e',(0,-.235,.005),(.076,.070,.080))],lambda P,N:kar(A_,(sm(-.185,-.215,P[:,1]),C_)),220,.05,.016,mat=KURK))
KT=[(0,0,0),(0,.05,-.13),(.03,.17,-.23),(.09,.32,-.27),(.155,.44,-.245),(.20,.53,-.20)]; KR=[.060,.068,.075,.082,.080,.045]
N_('kedikuyruk',lambda g:yont(g,[('k',a,b,r,s) for a,b,r,s in zip(KT[:-1],KT[1:],KR[:-1],KR[1:])],lambda P,N:kar(A_,(sm(.40,.46,P[:,1]+P[:,0]*.3),K_)),280,.04,.016,mat=KURK))
N_('yelek',lambda g:(yelek(g,PV),kemer(g)))
N_('hasir',lambda g:hasirH(g)); N_('tac',taç); N_('kpelerin',lambda g:pelerin(g,PX,.72,y=-.02))
N_('yumak',lambda g:yumak(g,(0,0,0),1.,hx(0x4a80ea),4,k_=10))
# ---- askerlerin baş, zırh ve silahları ----
def ters(g,f,y=-.24,z=0): # iskelette eşya elin altına doğru uzanır
    with yerde(g,(0,0,z),0,1,pi): f(g)
def asker(ad,baslik,zr,ek=None,arma=True,doku='celik'):
    def f(g): baslik(g); zirh(g,zr,arma=arma,doku=doku) if zr is not None else None; ek and ek(g)
    N_('as_'+ad,f)
def kukuleta(g,k): # okçu başlığı: omuza inen kumaş
    with boyut(g,1,1,.96): kubbeB(g,.395,.315,1.05,k,'kumas'); g.halka((0,1.06,-.01),.392,.026,20,5,doku='kabuk')
    g.silindir((0,1.30,-.12),(-.10,1.42,-.34),.13,.02,n=9,doku='kumas',renk=k); [top(g,(-.33,1.18+i*.045,.02-i*.06),1,'tuy',[KIR,SARI][i%2],7,5,s=(.02,.12,.045),R=(-.5,0,.3)) for i in range(2)]
    with boyut(g,1,1,.95): g.torna((0,0,0),[(.300,.60),(.262,.665),(.20,.72),(.16,.735)],18,doku='kumas',renk=k*.9,keskin=False)
asker('kilicli',lambda g:migfer(g,sor=KIR),BEYAZ); asker('kalkanli',lambda g:migfer(g,hx(0xd8dce8)*1.0,sor=hx(0x3a6ae0)),BEYAZ)
def sadak(g,k=hx(0xc87a44)):
    with yerde(g,(-.10,.40,-.27),0,1,-.15,.25): g.torna((0,-.05,0),[(.001,0),(.07,0),(.085,.34),(.07,.34)],10,doku='kabuk',renk=BEYAZ*1.4); g.halka((0,.27,0),.083,.012,12,4,doku='altin'); [ (g.silindir((dx,.2,dz),(dx*1.2,.46,dz),.008,n=4,doku='tahta'),g.kutu((dx*1.2,.46,dz),(.045,.08,.012),r=(0,i,0),doku='tuy',renk=[KIR,BEYAZ,SARI][i%3],pah=0)) for i,(dx,dz) in enumerate(((0,0),(.035,.02),(-.035,.015),(.01,-.035)))]
asker('okcu',lambda g:kukuleta(g,hx(0x3f9a4a)),None,lambda g:(sadak(g),kemer(g))); asker('avci',lambda g:kukuleta(g,hx(0x9a6a3a)),None,lambda g:(sadak(g),kemer(g),pelerin(g,hx(0x5f8a3a),.42,y=.72)))
def gozlukU(g): [ (g.torna((s*.10,1.215,.285),[(.075,0),(.075,.05),(.06,.05)],12,r=(pi/2-.3,s*.28,0),doku='altin'),g.torna((s*.108,1.225,.325),[(.062,0),(.001,.012)],12,r=(pi/2-.3,s*.28,0),doku='duz',renk=hx(0x8fe0ff))) for s in(-1,1)]
asker('topcu',lambda g:(kubbeB(g,.385,.30,1.07,hx(0xb87a50),'kabuk'),g.halka((0,1.08,-.01),.385,.028,20,5,doku='koyu'),gozlukU(g)),None,lambda g:(kemer(g),[top(g,(s*.25,.40,.21),.055,'metal',BEYAZ*1.5,8,5) for s in(-1,1)]))
asker('kazmaci',lambda g:(baret(g,SARI),g.torna((0,1.21,.335),[(.07,0),(.075,.05),(.001,.055)],12,r=(pi/2-.25,0,0),doku='duz',renk=hx(0xfff2b0),mat=1),g.halka((0,1.215,.375),.075,.014,12,4,rot_=(pi/2-.25,0,0),doku='metal')),None,lambda g:kemer(g))
asker('mizrakli',lambda g:migfer(g,BEYAZ,'altin',sor=hx(0xb02a3a),ser=False),hx(0xffd890)*1.0,doku='altin'); asker('akinci',lambda g:migfer(g,hx(0xff6a5a),sor=BEYAZ),hx(0xffe0c0)*1.0,lambda g:pelerin(g,KIR,.62,y=.72))
asker('buyucu',lambda g:cadiH(g),None,lambda g:(kemer(g),pelerin(g,hx(0x6a3ab8),.62,y=.72),[top(g,(math.sin(a)*.21,.70,math.cos(a)*.20),.028,'kristal',hx(0x8fe0ff),6,4,1) for a in(-.8,-.3,.3,.8)]))
asker('sovalye',lambda g:migfer(g,hx(0xe8f0ff)*1.0,sor=KIR),hx(0xe8f0ff)*1.0,lambda g:pelerin(g,MAV,.62,y=.72))
asker('yildizok',lambda g:(migfer(g,hx(0x4a62e0),doku='boyali',siper=False),yildiz(g,(0,1.50,.0),.12)),hx(0x6a80f0),lambda g:(sadak(g),pelerin(g,hx(0x33459a),.62,y=.72)),doku='boyali')
def _e(ad,f): N_('el_'+ad,lambda g:ters(g,f))
_e('kilicli',lambda g:kilic(g,.52)); _e('kalkanli',lambda g:kilic(g,.36)); _e('akinci',lambda g:kilic(g,.55,.85,hx(0xffd040))); _e('buyucu',lambda g:asaB(g,-.35,.62)); _e('kazmaci',kazma); _e('mizrakli',lambda g:mizrak(g,-.35,.80)); _e('sovalye',lambda g:kilic(g,.72,1.25)); _e('kral',lambda g:kilic(g,.55,1.1,MAV))
N_('el_okcu',lambda g:yay(g,.36)); N_('el_yildizok',lambda g:yay(g,.44,doku='altin')); N_('ks_kalkanli',lambda g:kalkanY(g,.33)); N_('ks_sovalye',lambda g:kalkanS(g)); N_('topcu_mancinik',mancinikK)
N_('as_komutan',lambda g:(migfer(g,BEYAZ,'altin',sor=KIR,ser=False),zirh(g,BEYAZ,doku='altin')))
# ---- işçiler ----
_e('oduncu',balta); _e('madenci',kazma); _e('ciftci',capa);
def kovaA(g):
    with yerde(g,(0,-.20,0)): kova(g)
N_('el_sutcu',kovaA)
def olB(g):
    with yerde(g,(0,-.02,0),0,1,1.2): olta(g)
N_('el_balikci',olB); N_('is_madenci',lambda g:(baret(g,SARI),g.torna((0,1.21,.335),[(.07,0),(.075,.05),(.001,.055)],12,r=(pi/2-.25,0,0),doku='duz',renk=hx(0xfff2b0),mat=1))); N_('is_balikci',lambda g:kasketH(g,hx(0x4a72d8),hx(0x27407a),False))
# ---- ziyaretçiler ----
N_('zi_vergi',lambda g:(topuzH(g),[top(g,(math.sin(a)*.21,.695-.03*math.cos(a),math.cos(a)*.20),.026,renk=KRM,n=7,m=5) for a in np.arange(12)*pi/6],g.kutu((0,.62,.275),(.10,.07,.03),r=(0,0,.78),doku='kumas',renk=hx(0xf05a90),pah=.012),kemer(g)))
def guvercin(g,p):
    with yerde(g,p,.4): top(g,(0,0,0),1,'tuy',hx(0xe8eaf4),9,6,s=(.085,.080,.125)); top(g,(0,.09,.075),.058,'tuy',hx(0xc8d0e8),8,6); g.torna((0,.085,.125),[(.018,0),(.001,.05)],6,r=(pi/2,0,0),doku='duz',renk=TUR); [top(g,(s*.035,.105,.112),.011,renk=KOY,n=5,m=3) for s in(-1,1)]; [top(g,(s*.075,.0,-.02),1,'tuy',hx(0xaab4d0),7,5,s=(.02,.055,.10)) for s in(-1,1)]; g.kutu((0,-.01,-.15),(.07,.015,.10),doku='tuy',renk=hx(0x98a2c0),pah=0)
def omuzcanta(g,k=hx(0xe0a070)): g.kutu((.30,.40,.05),(.12,.26,.30),r=(0,0,-.10),doku='kabuk',renk=BEYAZ*1.9,pah=.03); g.kutu((.345,.47,.05),(.05,.14,.31),r=(0,0,-.10),doku='koyu',renk=BEYAZ*1.4,pah=.015); top(g,(.375,.41,.05),.025,'altin',n=6,m=4); g.halka((.03,.585,0),.30,.018,20,4,rot_=(0,0,-.85),doku='koyu')
N_('zi_posta',lambda g:(kasketH(g,hx(0x3f9a4a),hx(0x1f5a30)),omuzcanta(g),guvercin(g,(-.26,.78,.02)),kemer(g)))
N_('zi_ozan',lambda g:(g.torna((0,1.17,-.01),[(.345,0),(.35,.05),(.27,.16),(.16,.36),(.04,.52),(.001,.53)],16,doku='kumas',renk=hx(0xc88a50),keskin=False),g.halka((0,1.195,-.01),.35,.030,18,5,doku='halat'),top(g,(-.24,1.36,.12),1,'tuy',KIR,7,5,s=(.02,.15,.05),R=(-.3,0,.4)),g.halka((0,.70,0),.20,.055,16,6,doku='kumas',renk=hx(0xf0603a)),g.yuzey(lambda u,v:(.06+.14*u+.05*v,.68-.42*v,.26+.06*math.sin(v*2)),2,4,'kumas',hx(0xf0603a)),kemer(g)))
def polis(g,s): kasketH(g,hx(0x34549a),hx(0x16203a)); kemer(g,BEYAZ*.6); g.torna((.13,.56,.265),[(.045,0),(.045,.012),(.001,.016)],8,r=(pi/2-.3,.35,0),doku='altin'); [g.kutu((q_*.255,.700,0),(.10,.02,.12),r=(0,0,-q_*.4),doku='duz',renk=LAC,pah=.006) for q_ in(-1,1)]; g.kutu((.29,.33,.12),(.06,.13,.07),doku='metal',pah=.012)
N_('zi_polis',lambda g:polis(g,0)); N_('zi_polis-k',lambda g:(polis(g,1),[top(g,(s*.27,1.07,.10),1,'tuy',hx(0xf2963c),9,6,s=(.10,.13,.12)) for s in(-1,1)],top(g,(0,1.0,-.33),1,'tuy',hx(0xf2963c),10,7,s=(.12,.17,.10)),top(g,(0,.78,-.36),1,'tuy',hx(0xf2963c),9,6,s=(.08,.14,.07)),g.halka((0,.90,-.36),.07,.02,10,4,doku='duz',renk=KIR)))
def cantaA(g):
    with yerde(g,(0,-.06,0)): g.kutu((0,-.15,0),(.34,.24,.10),doku='kabuk',renk=BEYAZ*1.9,pah=.025); g.halka((0,-.03,0),.06,.013,10,4,rot_=(-pi/2,0,0),doku='koyu',ay=.5); g.kutu((0,-.11,.055),(.34,.02,.012),doku='altin',pah=0); g.kutu((0,-.11,.06),(.07,.05,.015),doku='altin',pah=.005)
N_('ze_vergi',cantaA)
def mkA(g):
    with yerde(g,(0,-.10,.04),0,1,pi/2): mektup(g)
N_('ze_posta',mkA)
def saz(g):
    with yerde(g,(0,-.10,.06),0,1,0,2.5): top(g,(0,-.10,0),1,'tahta',BEYAZ,12,8,s=(.13,.17,.075)); g.kutu((0,.25,.02),(.035,.52,.03),doku='koyu',pah=.006); g.kutu((0,.53,.01),(.06,.10,.03),doku='koyu',pah=.008); g.torna((0,-.07,.062),[(.035,0),(.001,.008)],10,r=(pi/2,0,0),doku='duz',renk=KOY); [g.ip((dx,-.18,.075),(dx*.6,.52,.04),r=.003,renk=BEYAZ) for dx in(-.012,0,.012)]; [top(g,(s*.045,.52+i*.03,.01),.012,'altin',n=5,m=3) for s in(-1,1) for i in(0,1)]
N_('ze_ozan',saz)
def dfA(g):
    with yerde(g,(0,-.12,.05),0,1,pi/2-.3): defter(g)
N_('ze_polis',dfA)
# ================= bina yanındaki kişiler: tek parça =================
O=hx; KP=PEM
TUR_=dict(kilicli=dict(f=0xb07a48,k=0x6e4325,yelek=0x4a72d0,b=lambda g:migfer(g,sor=KIR),el='kilic',zr=1),okcu=dict(f=0xa8aab2,k=0x62656e,yelek=0x3f9a4a,b=lambda g:kukuleta(g,hx(0x3f9a4a)),el='yay',ek=sadak),topcu=dict(f=0xf2963c,k=0xb9591a,yelek=0xa06a3a,b=lambda g:(kubbeB(g,.385,.30,1.07,hx(0xb87a50),'kabuk'),g.halka((0,1.08,-.01),.385,.028,20,5,doku='koyu'),gozlukU(g)),el='gulle'),
 mizrakli=dict(f=0xe6e0d8,k=0x9a948a,yelek=0xb02a3a,b=lambda g:migfer(g,BEYAZ,'altin',sor=hx(0xb02a3a),ser=False),el='mizrak',kalkan=1,zr=2),kazmaci=dict(f=0x9a7650,k=0x5a4028,yelek=0xd89a30,b=lambda g:baret(g,SARI),el='cekic'),gozcu=dict(f=0x86603a,k=0x46301c,yelek=0x5f8a3a,b=lambda g:kukuleta(g,hx(0x5f8a3a)),el='durbun'),
 hoca=dict(f=0xf6f2ec,k=0xc8bcae,cuppe=0x34407a,serit=0xe8b63a,b=kepH,el='kitap',gz=1),doktor=dict(f=0xefbc88,k=0xb97a42,cuppe=0xffffff,serit=0xe04a54,b=doktorH,el='canta',st=1),usta=dict(f=0x9ea0aa,k=0x5f6570,yelek=0xf08a34,b=lambda g:baret(g,SARI),el='cekic'),banker=dict(f=0x4a4650,k=0x26242c,c=0xffffff,yelek=0x34487a,b=silindirH,el='altin'),
 hamamci=dict(f=0xf6dcb8,k=0xd9a86c,pes=0xe04a5c,b=havluH,el='tas'),kervanci=dict(f=0xc89a68,k=0x7a5630,cuppe=0xd86a36,serit=0xf2c14e,b=sarikH,el='asa'),terzi=dict(f=0xfbe6c8,k=0xe0a860,yelek=0xf06aac,b=lambda g:bereH(g,hx(0x9a4ac8)),el='kumas'),postaci=dict(f=0xd2d2da,k=0x8e909a,yelek=0x3f9a4a,b=lambda g:kasketH(g,hx(0x3f9a4a),hx(0x1f5a30)),el='mektup',ek=omuzcanta),
 kalfa=dict(f=0xf5b06a,k=0xc46a22,yelek=0xffffff,b=asciH,el='tepsi'),cirak=dict(f=0xa8aab2,k=0x62656e,yelek=0xa8703e,b=lambda g:baret(g,hx(0xc8843c)),el='cekic'),cinici=dict(f=0xfbe6c8,k=0xe0a860,yelek=0xf088b4,b=lambda g:bereH(g,hx(0x3f9ae0)),el='firca'),vergici=dict(f=0xf6f2ec,k=0xd0c8c0,yelek=0x6a52b0,b=topuzH,el='defter',gz=1),iksirci=dict(f=0x7a7ca0,k=0x46486a,c=0xd8d8ee,cuppe=0x7440c0,serit=0xf2c14e,b=cadiH,el='sise'))
def kisi(ad,o):
    g=Ag('k_'+ad); f0,k0,c0=hx(o['f']),hx(o['k']),hx(o.get('c',0xfff6ea)); ky=hx(o['cuppe']) if 'cuppe' in o else hx(o['yelek']) if 'yelek' in o else f0
    yont(g,BAS,lambda P,N:basRenk(P,1,f0,c0,k0)[0],850,.07); yont(g,GOV,lambda P,N:govRenk(P,1,f0,c0,k0),260,.06); yuz(g,hx([0x3f9a3a,0xd89a20,0x3a86d8,0x5fa83a][len(ad)%4])); kulakIc(g)
    if 'cuppe' not in o: [yont(g,[('k',(s*.125,.27,0),(s*.13,.13,.005),.105,.080),('e',(s*.13,.055,.035),(.088,.056,.118))],lambda P,N:kar(f0,(sm(.12,.085,P[:,1]),c0)),200,.05,.018) for s in(-1,1)]
    else: [top(g,(s*.13,.045,.33),1,'tuy',c0,9,6,s=(.085,.045,.10)) for s in(-1,1)]
    yont(g,[('k',(a[0],a[1]+.27,a[2]-.24),(b[0],b[1]+.27,b[2]-.24),r,s) for a,b,r,s in zip(KT[:-1],KT[1:],KR[:-1],KR[1:])],lambda P,N:kar(f0,(sm(.66,.72,P[:,1]+P[:,0]*.3),k0)),190,.04,.02)
    for s,om,di,el in((-1,(-.245,.630,.0),(-.350,.50,.06),(-.345,.415,.15)),(1,(.245,.630,.0),(.350,.51,.10),(.345,.50,.255))):
        yont(g,[('k',om,di,.085,.075),('k',di,el,.075,.062),('e',A(*el)+A(0,.0,.02),(.074,.070,.076))],lambda P,N:(lambda t:kar(ky,(sm(.62,.66,t),SARI if ky is not f0 else c0),(sm(.72,.76,t),c0)))(((P-A(*om))@(A(*el)-A(*om)))/np.sum((A(*el)-A(*om))**2)),150,.04,.018,doku='duz' if ky is not f0 else 'tuy')
    if 'cuppe' in o: etek(g,ky,hx(o['serit'])); 
    elif 'pes' in o:
        with boyut(g,1,1,.95): g.torna((0,0,0),[(.345,.16),(.350,.17),(.335,.30),(.322,.42),(.30,.43)],20,doku='kumas',renk=hx(o['pes']),ux=4); [g.halka((0,y,0),r,.012,20,4,doku='duz',renk=KRM) for y,r in((.20,.350),(.24,.345),(.40,.327))]
    elif o.get('zr'): zirh(g,BEYAZ,doku='celik' if o['zr']==1 else 'altin'); g.torna((0,0,0),[(.345,.255),(.338,.37)],20,doku='kumas',renk=ky)
    else: yelek(g,ky); kemer(g)
    o['b'](g); o.get('gz') and gozluk(g); o.get('ek') and o['ek'](g)
    if o.get('st'): g.halka((0,.66,.05),.205,.014,18,4,rot_=(.45,0,0),doku='metal'); g.torna((0,.47,.33),[(.045,0),(.04,.02),(.001,.022)],10,r=(pi/2,0,0),doku='celik')
    if o.get('kalkan'):
        with yerde(g,(-.37,.44,.25),-.25): kalkanY(g,.28)
    H=dict(kilic=lambda:kilic(g,.60),yay=lambda:yay(g,.44),gulle=lambda:gulle(g),mizrak=lambda:mizrak(g),cekic=lambda:cekic(g),durbun=lambda:durbun(g),kitap=lambda:kitap(g),canta=lambda:canta(g),altin=lambda:para(g),tas=lambda:tasH(g),asa=lambda:asaG(g),kumas=lambda:kumasT(g),mektup=lambda:mektup(g),defter=lambda:defter(g),sise=lambda:sise(g),firca=lambda:firca(g),tepsi=lambda:tepsi(g))
    dy=dict(gulle=.10,altin=.16,tas=.04,kitap=.05,sise=.05,kumas=.09,mektup=.04,defter=.05,canta=-.02,tepsi=.05).get(o['el'],0); dz=dict(gulle=.05,altin=.03,kitap=.08,kumas=.06,tepsi=.10,durbun=.05).get(o['el'],.02); dx=dict(kitap=-.12,kumas=-.08,tepsi=-.05,gulle=-.03,defter=-.04).get(o['el'],0)
    with yerde(g,(.345+dx,.50+dy,.275+dz),0,1,dict(kitap=.5,kilic=.15,firca=.1).get(o['el'],0)): H[o['el']]()
    L.append(g)
if __name__=='__main__':
    KUC[0]=.8
    for ad,o in TUR_.items(): kisi(ad,o)
    cikis(L,'/home/claude/work/liman3d/kedi')
