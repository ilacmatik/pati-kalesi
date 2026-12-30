# v184: Şans Çarkı: akşam panayırı çadırı, ahşap ayaklı büyük çark, pati şeklinde dil, hazine sandığı, hediye kutuları
from canli import *
q=np.random.default_rng(84); L=[]
def yeni(ad): g=Ag(ad); L.append(g); return g
KMR=hx(0xd02a3a); KRE=hx(0xfff0d4); MOR=hx(0x6a3a9a); LAC=hx(0x23306a); GUL=hx(0xffb0c4); ALT=hx(0xffd070); R=1.62; HY=3.02 # çark yarıçapı ve merkez yüksekliği
def pati(g,x,y,z,o,k,doku='duz',dz=.02,mat=0):
    for dx,dy,rx,ry in((0,-.10,.20,.16),(-.22,.10,.07,.09),(-.08,.21,.07,.10),(.08,.21,.07,.10),(.22,.10,.07,.09)): top(g,(x+dx*o,y+dy*o,z),1,doku,k,12,7,s=(rx*o,ry*o,dz),mat=mat)
def on(a,r,z): return (math.sin(a)*r,math.cos(a)*r,z)
def halkaZ(g,c,R0,r,n=48,m=8,doku='altin',renk=BEYAZ): g.halka(c,R0,r,n,m,rot_=(pi/2,0,0),doku=doku,renk=renk)
# ---- çadır: yuvarlak ahşap sahne, çizgili kumaş arka, tavan dilimleri, flamalar
g=yeni('ck_yer')
g.torna((0,-.30,.2),[(5.6,0),(5.6,.02),(.001,.02)],48,doku='kumas',renk=hx(0x8a3a4a)*.8,ux=16)
g.torna((0,-.28,.3),[(3.5,0),(3.5,.20),(3.42,.28),(.001,.28)],48,doku='tahta',renk=hx(0xe8a868),ux=10)
for r_,h_ in((3.46,-.02),(3.52,-.24)): g.halka((0,h_,.3),r_,.045,56,6,doku='altin')
g.torna((0,.004,.3),[(3.0,0),(3.0,.008),(2.84,.008),(2.84,0)],48,doku='altin'); g.torna((0,.002,.3),[(2.84,.006),(.001,.007)],48,doku='kumas',renk=KMR*.95,ux=26); g.torna((0,.010,.3),[(2.5,0),(2.40,.002)],48,doku='kumas',renk=ALT,ux=22)
[top(g,on(a,3.52,0)[0:1]+(-.12,)+(.3+math.cos(a)*3.52,),.07,renk=hx(0xffe9a8),n=8,m=6,mat=1) for a in np.linspace(-1.5,1.5,19)]
N=20; W0=4.7 # arka duvar yarım silindir: kırmızı-krem çizgi
for i in range(N):
    a0=-2.0+4.0*i/N; a1=a0+4.0/N; k=(KMR if i%2 else KRE)*(1.0 if i%2 else .96)
    g.yuzey(lambda u,v,a0=a0,a1=a1:((lambda a,r:(math.sin(a)*r,-.3+5.6*v,.4-math.cos(a)*r))(a0+(a1-a0)*u,W0+.10*math.sin(u*pi)*(1-.3*v))),5,6,'kumas',k,2,uv=lambda a,b:(a*1.2,b*5))
    g.yuzey(lambda u,v,a0=a0,a1=a1:((lambda a,r:(math.sin(a)*r,5.3+2.4*v,.4-math.cos(a)*r))(a0+(a1-a0)*u,W0*(1-v*.93))),4,4,'kumas',k*.92,2,uv=lambda a,b:(a*1.2,b*3))
    c=(a0+a1)/2; g.yuzey(lambda u,v,a0=a0,a1=a1:((lambda a,r:(math.sin(a)*r,5.42-v*(.22+.38*math.sin(u*pi)),.4-math.cos(a)*r))(a0+(a1-a0)*u,W0-.14)),6,2,'kumas',(MOR*1.4),2)
    P=[(lambda a,r,y:(math.sin(a)*r,y,.4-math.cos(a)*r))(a0+(a1-a0)*u,W0-.16,5.20-.38*math.sin(u*pi)) for u in np.linspace(0,1,6)]; [g.silindir(b,d,.028,n=5,doku='altin',kapak=False) for b,d in zip(P[:-1],P[1:])]
P=[(math.sin(a)*(W0-.16),5.43,.4-math.cos(a)*(W0-.16)) for a in np.linspace(-2,2,31)]; [g.silindir(b,d,.05,n=6,doku='altin',kapak=False) for b,d in zip(P[:-1],P[1:])]
for s in(-1,1): # ampul ipleri ve yan direkler
    g.torna((s*2.55,0,-1.9),[(.17,0),(.17,.12),(.10,.2),(.075,.4),(.07,4.6),(.12,4.72),(.12,4.82)],14,doku='tahta',renk=hx(0xffc890),ux=3); [g.halka((s*2.55,y,-1.9),r_,.022,16,5,doku='altin') for y,r_ in((.24,.10),(2.3,.078),(4.55,.085))]; top(g,(s*2.55,4.96,-1.9),.16,'altin',n=14,m=9)
    for i in range(11): a=i*.62; g.silindir((s*2.55+math.sin(a)*.085,.45+i*.37,-1.9+math.cos(a)*.085),(s*2.55+math.sin(a+.62)*.085,.45+(i+1)*.37,-1.9+math.cos(a+.62)*.085),.02,n=4,doku='duz',renk=KMR*1.2,kapak=False)
def ip(g,a,b,sark,n,ne): # sarkan ip
    a,b=A(*a),A(*b); P=[a+(b-a)*t-A(0,sark*4*t*(1-t),0) for t in np.linspace(0,1,n+1)]; [g.silindir(u,v,.012,n=4,doku='halat',kapak=False) for u,v in zip(P[:-1],P[1:])]; [ne(p,i) for i,p in enumerate(P[1:-1])]
FR=[hx(0xffc83a),hx(0x4aa8e8),hx(0xff7a9a),hx(0x7ac850),hx(0xb07ae8)]
def flama(p,i): k=FR[i%5]; g.ek([p+A(-.11,0,0),p+A(.11,0,0),p+A(0,-.27,.02)],[(0,0,1)]*3,[(0,0),(1,0),(.5,1)],[(0,2,1)],'kumas',k*1.1,2)
def ampul(p,i): g.silindir(p,p-A(0,.06,0),.02,n=5,doku='metal'); top(g,p-A(0,.11,0),1,renk=hx(0xffe08a),n=8,m=6,mat=1,s=(.05,.065,.05))
ip(g,(-2.55,4.7,-1.9),(2.55,4.7,-1.9),-.0,1,lambda p,i:0)
for s in(-1,1): ip(g,(s*2.55,4.55,-1.9),(s*4.0,4.7,-.4),.35,8,flama); ip(g,(s*2.55,4.3,-1.9),(s*4.3,3.9,1.6),.4,9,ampul)
ip(g,(-2.55,4.66,-1.95),(2.55,4.66,-1.95),.18,22,flama)
for s in(-1,1): # köşe balyaları ve balonlar
    g.kutu((s*2.45,.24,-1.0),(.80,.48,.55),r=(0,s*.5,0),doku='halat',renk=hx(0xf0cc78),pah=.05); [g.kutu((s*2.45+dx*math.cos(.5),.24,-1.0-s*dx*math.sin(.5)),(.05,.50,.57),r=(0,s*.5,0),doku='duz',renk=KMR,pah=.01) for dx in(-.2,.2)]
    for dx,y,dz,k in((-.05,2.35,0,FR[2]),(.30,2.75,-.1,FR[0]),(-.28,2.85,-.15,FR[1])):
        x=s*(2.5+dx); top(g,(x,y,-1.1+dz),1,'boyali',k*1.1,14,10,s=(.23,.28,.23)); top(g,(x,y-.29,-1.1+dz),.03,renk=k,n=6,m=4); g.silindir((x,y-.3,-1.1+dz),(s*2.45,.5,-1.0),.007,n=3,doku='duz',renk=BEYAZ,kapak=False); top(g,(x-.08,y+.10,-.92+dz),1,renk=BEYAZ,n=6,m=4,s=(.035,.055,.02))
# ---- ayak: iki yana açılan oymalı bacak, sabit altın çerçeve, üstte taç alınlık
g=yeni('ck_ayak')
AH=hx(0xffb878)
for s in(-1,1):
    for z in(-.36,): g.silindir((s*.10,HY+.1,z),(s*1.42,.12,z),.13,.15,n=10,doku='tahta',renk=AH); g.silindir((s*.10,HY+.1,z),(s*1.42,.12,z),.05,.05,n=6,doku='tahta',renk=AH)
    g.kutu((s*1.45,.11,-.10),(.52,.22,1.15),doku='koyu',renk=hx(0xffb47a),pah=.05); g.kutu((s*1.45,.23,-.10),(.44,.05,1.05),doku='altin',pah=.02); g.silindir((s*1.42,.25,.28),(s*1.10,1.0,-.30),.06,n=8,doku='tahta',renk=AH)
    halkaZ(g,(s*1.45,.11,.49),.07,.02,14,5)
g.kutu((0,.66,-.36),(2.35,.20,.16),doku='tahta',renk=AH,pah=.04); g.kutu((0,.66,-.27),(1.5,.09,.04),doku='altin',pah=.015)
halkaZ(g,(0,HY,-.16),R+.20,.115,64,10,'boyali',KMR*1.1); halkaZ(g,(0,HY,-.07),R+.115,.040,64,6); halkaZ(g,(0,HY,-.07),R+.300,.040,64,6)
[top(g,(math.sin(a)*(R+.205),HY+math.cos(a)*(R+.205),-.055),1,'altin',n=8,m=5,s=(.058,.058,.03)) for a in np.arange(0,2*pi-.01,pi/12)] # ampul yuvaları
g.torna((0,HY,-.30),[(R+.1,0),(R+.1,.04),(.001,.05)],48,r=(pi/2,0,0),doku='koyu',renk=hx(0x9a5a3a))
Y=HY+R+.34 # alınlık
g.torna((0,Y+.18,-.20),[(.001,0),(.40,0),(.44,.05),(.40,.13),(.001,.15)],28,r=(pi/2,0,0),doku='altin'); g.torna((0,Y+.18,-.05),[(.33,0),(.31,.02),(.001,.022)],28,r=(pi/2,0,0),doku='boyali',renk=MOR*1.5); pati(g,0,Y+.15,-.02,1.05,ALT,'altin',.03)
for s in(-1,1):
    P=[(s*(.42+.62*t),Y+.10-.40*t**1.5+.10*math.sin(t*pi),-.12) for t in np.linspace(0,1,9)]; [g.silindir(a,b,.075*(1-.5*i/8),.075*(1-.5*(i+1)/8),n=8,doku='altin',kapak=False) for i,(a,b) in enumerate(zip(P[:-1],P[1:]))]; top(g,P[-1],.085,'altin',n=10,m=7); [top(g,(s*x,Y+y,-.10),1,'kristal',k,8,6,s=(.055,.055,.03)) for x,y,k in((.60,.16,hx(0xff5a7a)),(.80,.03,hx(0x5ac8ff)))]
for x,h in((-.2,.14),(0,.20),(.2,.14)): g.torna((x,Y+.52-abs(x)*.35,-.12),[(.07,0),(.05,.05),(.001,h)],10,doku='altin'); top(g,(x,Y+.54-abs(x)*.35+h,-.12),.035,'kristal',hx(0xff5a7a),8,6)
# ---- dönen çark: merkezi (0,0,0), önü +z. 8 dilim, 0. dilimin ortası tepede; saat yönünde dizilir
g=yeni('ck_cark'); S8=pi/4
DK=[hx(0x3a9ae8),hx(0xf05a86),hx(0xffb020),hx(0x6cc040),hx(0xf07a30),hx(0x9a62e0),hx(0xe03a48),hx(0x20b8a8)]
g.torna((0,0,-.10),[(R,0),(R,.10),(R-.03,.13)],64,r=(pi/2,0,0),doku='tahta',renk=AH,ux=10)
for i,k in enumerate(DK):
    a0=(i-.5)*S8; rr=[.30,.62,.95,1.26,R-.10]; big=i in(2,6)
    for j in range(4): # merkeze doğru koyulaşan, hafif bombeli dilim
        f=.80+.09*j; g.yuzey(lambda u,v,j=j:on(a0+u*S8,rr[j]+(rr[j+1]-rr[j])*v,.030+.030*math.sin(u*pi)),8,1,'duz',np.clip(k*f*1.12,0,1.2),0)
    if big: # büyük ödül diliminde ışın deseni
        for t in(.2,.4,.6,.8): a=a0+t*S8; w=.018; g.ek([on(a-w*.3,.42,.066),on(a+w*.3,.42,.066),on(a+w,1.44,.068),on(a-w,1.44,.068)],[(0,0,1)]*4,[(.5,.5)]*4,[(0,1,2),(0,2,3)],'duz',np.clip(k*1.35+.15,0,1.2),2)
    g.silindir(on(a0,.30,.055),on(a0,R-.09,.055),.026,n=8,doku='altin'); top(g,on(a0,R-.055,.10),1,'altin',n=10,m=7,s=(.052,.052,.085))
halkaZ(g,(0,0,.035),R-.055,.062,64,8); halkaZ(g,(0,0,.04),R-.135,.018,64,5); halkaZ(g,(0,0,.05),.33,.045,32,7)
g.torna((0,0,.03),[(.32,0),(.31,.06),(.22,.13),(.001,.16)],28,r=(pi/2,0,0),doku='boyali',renk=KMR*1.05); pati(g,0,-.02,.175,.92,ALT,'altin',.045); [top(g,on(a,.285,.10),.026,'altin',n=7,m=5) for a in np.arange(0,2*pi-.01,pi/8)]
# ---- dil: yukarıdan sarkan kedi patisi, ekseni (0,0,0)
g=yeni('ck_dil'); TU=hx(0xf0a050); yont(g,[('k',(0,.10,0),(0,-.20,.0),.115,.105,.8),('e',(0,-.26,.03),(.135,.115,.105)),('e',(-.075,-.345,.05),(.055,.06,.06)),('e',(0,-.365,.055),(.057,.063,.063)),('e',(.075,-.345,.05),(.055,.06,.06))],lambda P,N:kar(BEYAZ*1.02,(sm(-.17,-.12,P[:,1]),TU)),900,.03,.016)
g.torna((0,.06,0),[(.135,0),(.150,.03),(.150,.13),(.130,.17),(.001,.18)],20,doku='boyali',renk=KMR); g.torna((0,.045,0),[(.15,0),(.165,.02),(.15,.045)],20,doku='altin'); top(g,(0,.14,.13),.05,'altin',n=10,m=7); [g.silindir((x,-.40,.085),(x*1.02,-.46,.075),.012,.002,n=5,doku='duz',renk=KRE) for x in(-.075,0,.075)]; [g.silindir((s*.037,-.30,.125),(s*.037,-.36,.115),.006,n=4,doku='duz',renk=hx(0xc89a6a)) for s in(-1,1)]
# ---- sandık (kapak ayrı, ekseni arka üst kenar)
g=yeni('ck_sandik'); g.kutu((0,.24,0),(.92,.46,.62),doku='tahta',renk=hx(0xc9803c)*1.45,pah=.05); [g.kutu((x,.24,0),(.10,.50,.67),doku='altin',pah=.02) for x in(-.36,.36)]; g.kutu((0,.05,0),(.98,.09,.68),doku='altin',pah=.02); g.kutu((0,.45,0),(.97,.06,.67),doku='altin',pah=.02); top(g,(0,.33,.33),1,'altin',n=12,m=7,s=(.10,.12,.04)); g.kutu((0,.31,.37),(.025,.07,.01),doku='duz',renk=hx(0x3a2010),pah=0)
g.kutu((0,.475,0),(.82,.02,.52),doku='altin',renk=BEYAZ*1.1,pah=0); [g.torna((q.uniform(-.34,.34),.48+q.uniform(0,.05),q.uniform(-.18,.18)),[(.075,0),(.075,.02),(.001,.022)],12,r=(q.uniform(-.5,.5),0,q.uniform(-.5,.5)),doku='altin') for _ in range(26)]; [top(g,(x,.545,z),1,'kristal',k,6,4,s=(.06,.05,.06)) for x,z,k in((-.2,.1,hx(0xff4a6a)),(.18,.08,hx(0x4ac0ff)),(.02,-.05,hx(0x7ae06a)))]
g=yeni('ck_kapak'); [g.yuzey(lambda u,v:((u-.5)*.94,.27*math.sin(v*pi),.33-.33*math.cos(v*pi)),4,9,'tahta',hx(0xc9803c)*1.45,2,uv=lambda a,b:(a*2,b)) ]; [g.yuzey(lambda u,v,x=x:(x+(u-.5)*.10,.292*math.sin(v*pi),.33-.352*math.cos(v*pi)),1,9,'altin',BEYAZ,2) for x in(-.36,.36,0)]
for s in(-1,1): g.torna((s*.465,0,.33),[(.33,0),(.33,.01),(.001,.011)],24,r=(0,0,-s*pi/2),doku='koyu',renk=hx(0xffb47a)) if 0 else g.ek([(s*.47,0,.33)]+[(s*.47,.27*math.sin(t),.33-.33*math.cos(t)) for t in np.linspace(0,pi,11)],[(s,0,0)]*12,[(.5,.5)]*12,[(0,i+1,i+2) for i in range(10)],'tahta',hx(0xc9803c)*1.3,2)
# ---- hediye kutuları
g=yeni('ck_kutular')
def hediye(x,y,z,w,h,k,kr,a): 
    with yerde(g,(x,y,z),a,1): g.kutu((0,h/2,0),(w,h,w),doku='boyali',renk=k,pah=.02); g.kutu((0,h-.02,0),(w+.05,.10,w+.05),doku='boyali',renk=k*1.12,pah=.02); g.kutu((0,h/2+.01,0),(w*.18,h+.03,w+.06),doku='kumas',renk=kr,pah=.004); g.kutu((0,h/2+.01,0),(w+.06,h+.03,w*.18),doku='kumas',renk=kr,pah=.004); [g.halka((s*w*.17,h+.09,0),w*.15,w*.045,14,6,rot_=(pi/2,0,s*.5),doku='kumas',renk=kr) for s in(-1,1)]; top(g,(0,h+.05,0),w*.075,'kumas',kr,8,6)
hediye(0,0,0,.56,.42,FR[4]*1.05,ALT,.2); hediye(-.42,0,.34,.38,.30,FR[1],BEYAZ,-.4); hediye(.06,.47,.0,.36,.28,FR[2],BEYAZ,.6)
cikis(L,'/home/claude/work/liman3d/cark')
