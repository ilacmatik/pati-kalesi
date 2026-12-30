# v184: haftanın dört aile canavarı (eklemli) ve arenaları; her canavar ayrı dosyaya çıkar: cv_mamut, cv_ahtapot, cv_golem, cv_lav
from canli import *
import sys
q=np.random.default_rng(77); L=[]
def yeni(ad): g=Ag(ad); L.append(g); return g
KM=hx(0xfff3d9)
def kil(a,b,S=5.): return lambda P:sm(a,b,np.sin(P[:,0]*S+np.sin(P[:,1]*S*1.3)*1.7)*np.sin(P[:,2]*S*.8+P[:,1]*S*.6))
def tutam(g,P0,D,k,l,w): p,d=A(*P0),A(*D); d=d/np.linalg.norm(d); g.silindir(p,p+d*l,w,.004,n=5,doku='tuy',renk=k,kapak=False)
def egriB(g,P,R,doku,k,n=9,t=5): # noktalardan geçen yumuşak boru
    P=[A(*p) for p in P]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; Q=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for j in range(t): u=j/t; Q.append((.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u**3),(R[i-1]*(1-u)+R[i]*u)))
    Q.append((P[-2],R[-1])); m=len(Q); T=[Q[min(i+1,m-1)][0]-Q[max(i-1,0)][0] for i in range(m)]; T=[v/np.linalg.norm(v) for v in T]
    u=np.cross(T[0],A(0,1,0) if abs(T[0][1])<.8 else A(1,0,0)); u/=np.linalg.norm(u); FR=[]
    for i in range(m): u=u-T[i]*np.dot(u,T[i]); u/=np.linalg.norm(u); FR.append((u,np.cross(T[i],u)))
    def fn(a_,v): i=min(m-1,int(round(v*(m-1)))); t_=a_*2*pi; return tuple(Q[i][0]+(FR[i][0]*math.cos(t_)+FR[i][1]*math.sin(t_))*Q[i][1])
    g.yuzey(fn,n,m-1,doku,k,2,uv=lambda a_,b_:(abs((a_*2)%2-1),abs((b_*m/6)%2-1))); return Q
def gozK(g,x,y,z,r,ir,yan=.35,s_=(-1,1),dik=True,ak=hx(0xfff2c0)):
    for s in s_: R=(-.05,s*yan,0); c=A(s*x,y,z); top(g,c,1,renk=KOY,n=14,m=9,s=(r*1.16,r*1.12,r*.6),R=R); top(g,c+A(0,0,r*.13),1,renk=ak,n=14,m=9,s=(r,r*.96,r*.6),R=R,mat=1); top(g,c+A(-s*r*.05,-r*.05,r*.42),1,renk=ir,n=12,m=8,s=(r*.6,r*.66,r*.36),R=R,mat=1); top(g,c+A(-s*r*.06,-r*.05,r*.62),1,renk=KOY,n=10,m=6,s=(r*(.20 if dik else .42),r*(.5 if dik else .24),r*.24),R=R); top(g,c+A(-s*r*.12+r*.18,r*.24,r*.8),r*.14,renk=BEYAZ,n=6,m=4,mat=1)
def tacC(g,p,r,k=BEYAZ,parla=0,ta=hx(0x7fdcff)):
    with yerde(g,p):
        g.torna((0,0,0),[(r*.94,0),(r,.05*r/.44),(r*.96,.2*r/.44),(r*.98,.45*r/.44)],20,doku='altin',renk=k,ux=3,mat=1 if parla else 0)
        for i in range(8): a=i*pi/4; g.ek([(math.sin(a-.36)*r,r*.95,math.cos(a-.36)*r),(math.sin(a+.36)*r,r*.95,math.cos(a+.36)*r),(math.sin(a)*r*1.12,r*1.75,math.cos(a)*r*1.12)],[(math.sin(a),.1,math.cos(a))]*3,[(.1,.1),(.9,.1),(.5,.9)],[(0,1,2)],'altin',k,1 if parla else 2); parla and g.ek([(math.sin(a-.36)*r,r*.95,math.cos(a-.36)*r),(math.sin(a)*r*1.12,r*1.75,math.cos(a)*r*1.12),(math.sin(a+.36)*r,r*.95,math.cos(a+.36)*r)],[(-math.sin(a),.1,-math.cos(a))]*3,[(.1,.1),(.5,.9),(.9,.1)],[(0,1,2)],'altin',k,1); top(g,(math.sin(a)*r*1.12,r*1.80,math.cos(a)*r*1.12),r*.12,'altin',n=8,m=6); top(g,(math.sin(a)*r*1.02,r*.45,math.cos(a)*r*1.02),r*.12,'kristal',ta,7,5,mat=1)
def zeminN(g,k1,k2,k3,doku='duz',yuk=lambda x,z:0,W=(9.5,-11.5,18),n=(34,50)): # düzgün renk geçişli zemin
    V=[];C=[];U=[]
    for i in range(n[0]+1):
        for j in range(n[1]+1): x=-W[0]+2*W[0]*i/n[0]; z=W[1]+(W[2]-W[1])*j/n[1]; t=.5+.25*math.sin(x*1.1+math.sin(z*.9)*2)+.25*math.sin(x*2.7+z*2.1+math.sin(x*1.6)*1.5); kn=sm(5.8,8.2,A(max(abs(x),abs(z-.4)*.72))).item(); V.append((x,yuk(x,z),z)); C.append((k1*(1-t)+k2*t)*(1-kn)+k3*kn); U.append((abs((x*.14)%2-1),abs((z*.14)%2-1)))
    m=n[1]+1; F=[f for i in range(n[0]) for j in range(n[1]) for f in((i*m+j,i*m+j+1,(i+1)*m+j+1),(i*m+j,(i+1)*m+j+1,(i+1)*m+j))]; o=len(g.V); g.ek(V,[(0,1,0)]*len(V),U,F,doku,BEYAZ,2); g.C[o]=np.array(C)
def cevre(fn): # sahanın kenarı: sol, sağ, arka
    for i in range(12): z=-9+i*2.05; fn(-7.6-q.random()*.8,z,0); fn(7.6+q.random()*.8,z,1)
    for i in range(7): fn(-6.6+i*2.2,-9.6-q.random()*.8,2)
def bitir(ad):
    global L
    for g in L: g.ad=g.ad.replace('cv_',ad[3:]+'_')
    cikis(L,'/home/claude/work/liman3d/'+ad); L=[]
# ===================================================== Buz Mamutu
MB,MB2,MB3=hx(0x58a8e0),hx(0x2f6fb8),hx(0xc4ecff); BUZ=hx(0xbfeaff); fm=kil(.1,.85,4)
rM=lambda P,N:kar(MB,(fm(P)*.55,MB2),(sm(2.6,3.4,P[:,1])*.75,MB3),(sm(1.1,.4,P[:,1])*.5,MB2))
g=yeni('cv_g'); yont(g,[('e',(0,1.95,-.55),(1.20,1.15,1.35)),('e',(0,2.35,.35),(1.25,1.25,1.15)),('e',(0,3.0,.25),(.85,.70,.90)),('e',(0,1.5,.2),(1.05,.80,1.25))],rM,3200,.35,.085,S=.8)
for i in range(190):
    a=q.uniform(-2.2,2.2); z=q.uniform(-1.75,1.25); e=1-((z+.2)/1.9)**2; r=math.sqrt(max(.05,e)); y=2.15+math.cos(a)*1.30*r; x=math.sin(a)*1.26*r; tutam(g,(x*.96,y,z),(math.sin(a)*.55,-.55+math.cos(a)*.75,-.55),[MB,MB2,MB*1.25,MB3][i%4]*q.uniform(.85,1.1),q.uniform(.38,.62),.12)
g=yeni('cv_b') # (0,2.55,1.25)
yont(g,[('e',(0,.25,.25),(.80,.85,.72)),('e',(0,.85,.12),(.60,.45,.52)),('e',(.40,-.12,.45),(.32,.34,.36)),('e',(-.40,-.12,.45),(.32,.34,.36)),('k',(0,.10,.70),(0,-.25,1.02),.40,.34)]+[('e',(s*.95,.30,.0),(.42,.52,.12),(0,s*.45,-s*.15),{'k':.08}) for s in(-1,1)],lambda P,N:kar(MB,(fm(P)*.4,MB2),(sm(.75,1.1,P[:,1]),MB3)),2200,.14,.055,S=.7); [top(g,(s*.97,.28,.09),1,renk=hx(0xa8c8f0),n=12,m=7,s=(.28,.36,.05),R=(0,s*.45,0)) for s in(-1,1)]
for i in range(30): a=q.uniform(-1.4,1.4); tutam(g,(math.sin(a)*.42,1.10-.1*abs(a),.30+.20*math.cos(a)),(math.sin(a)*.8,-.55,.75),[MB3,MB,MB*1.3][i%3],q.uniform(.35,.55),.10)
gozK(g,.40,.40,.86,.13,hx(0x2a8af0),.42,ak=hx(0xe8faff)); [yont(g,[('k',(s*.20,.66,.94),(s*.62,.74,.66),.075,.05)],MB2,120,.04,.04) for s in(-1,1)]
for s in(-1,1): Q=egriB(g,[(s*.42,-.18,.80),(s*.72,-.62,1.15),(s*1.02,-.72,1.75),(s*1.06,-.30,2.25),(s*.88,.18,2.35)],[.17,.17,.145,.10,.02],'kristal',BUZ,10,5); [g.torna(Q[i][0]-A(0,Q[i][1]*.8,0),[(Q[i][1]*.45,0),(.002,-.22-.05*(i%3))],6,doku='kristal',renk=BUZ,mat=2) for i in range(6,17,2)]; g.halka(A(s*.50,-.28,.88),.19,.05,14,5,rot_=(.7,0,s*.6),doku='altin')
tacC(g,(0,1.22,.12),.36)
g=yeni('cv_h'); Q=egriB(g,[(0,0,0),(0,-.55,.28),(0,-1.15,.32),(0,-1.55,.62),(0,-1.42,1.02)],[.34,.27,.21,.17,.15],'tuy',MB,12,6); [g.halka(Q[i][0],Q[i][1]*1.0,.022,12,4,rot_=(.35+i*.03,0,0),doku='duz',renk=MB2) for i in range(3,24,2)]; g.torna((0,-1.40,1.04),[(.15,0),(.17,.05),(.10,.06),(.001,.0)],12,r=(1.2,0,0),doku='duz',renk=hx(0xa8c8f0))
def bacM(ad): 
    g=yeni(ad); yont(g,[('e',(0,.1,0),(.48,.62,.55)),('k',(0,-.2,0),(0,-1.05,.04),.40,.38),('e',(0,-1.18,.08),(.42,.20,.46))],lambda P,N:kar(MB,(fm(P)*.55,MB2),(sm(-.7,-1.1,P[:,1])*.6,MB2)),700,.14,.06,S=.7); [top(g,(dx,-1.24,.46),1,renk=MB3,n=8,m=5,s=(.10,.11,.08)) for dx in(-.24,0,.24)]
    for i in range(16): a=i*2*pi/16; tutam(g,(math.sin(a)*.36,-.42,math.cos(a)*.36),(math.sin(a)*.35,-1,math.cos(a)*.35),[MB2,MB][i%2],.42,.10)
bacM('cv_o'); bacM('cv_a')
g=yeni('cv_k'); egriB(g,[(0,0,0),(0,-.35,-.35),(.05,-.85,-.45)],[.13,.10,.07],'tuy',MB,8,4); [tutam(g,(.05,-.82,-.45),(math.sin(a)*.4,-1,math.cos(a)*.3-.2),MB2,.45,.07) for a in(0,1.6,3.1,4.7)]
g=yeni('cv_alan'); zeminN(g,hx(0xd8f0ff),hx(0xa8d4f4),hx(0xf4faff),'duz')
for i in range(16): # buz çatlakları
    x,z=q.uniform(-6,6),q.uniform(-7,8); a=q.random()*3.1
    for k in range(4): x2,z2=x+math.cos(a)*.8,z+math.sin(a)*.8; g.kutu(((x+x2)/2,.012,(z+z2)/2),(.86,.006,.05),r=(0,-a,0),doku='duz',renk=hx(0x6ab4e8),pah=0); x,z=x2,z2; a+=q.uniform(-.7,.7)
def buzK(g,x,z,o): 
    for i in range(5): a=i*1.3+x; d=.42*o*(i>0); h=(1.9 if i==0 else q.uniform(.8,1.3))*o; w=(.42 if i==0 else .27)*o; g.torna((x+math.sin(a)*d,-.1,z+math.cos(a)*d),[(w,0),(w*1.08,h*.55),(w*.55,h*.88),(.002,h)],6,r=(math.cos(a)*.28*(i>0),0,-math.sin(a)*.28*(i>0)),doku='kristal',renk=[BUZ,hx(0x8cd0ff)][i%2],mat=1 if i==0 else 0)
def fnB(x,z,t): buzK(g,x,z,q.uniform(.9,1.6)) if q.random()<.62 else kaya(g,(x,.4,z),q.uniform(1.0,1.6),(1,.9,1),hx(0xe4f2ff),.0,10,6,q)
cevre(fnB); [kaya(g,(x,-.05,z),r,(1.3,.45,1),hx(0xffffff),0,10,5,q) for x,z,r in((-6.4,6.8,.9),(6.5,5.2,1.1),(-6.3,-3.2,.8),(6.2,-5.4,.9),(5.4,8.6,1.0))]
with yerde(g,(0,0,-9.6)): [kaya(g,(math.cos(a)*3.0,math.sin(a)*2.7,0),1.05,(1,1,1.1),hx(0xe0f0ff),0,10,6,q) for a in np.linspace(0,pi,9)]; g.torna((0,0,.1),[(2.6,0),(.001,.01)],22,r=(pi/2,0,0),doku='duz',renk=hx(0x1a3a68)); [g.torna((dx,2.45-.12*abs(dx),.55),[(.15,0),(.002,-h)],6,doku='kristal',renk=BUZ,mat=2) for dx,h in((-1.4,.6),(-.7,.9),(0,.7),(.7,1.0),(1.4,.6))]
bitir('cv_mamut')
# ===================================================== Korsan Ahtapot
MO,MO2,PE=hx(0x9a5ae0),hx(0x6a34b4),hx(0xf0a8d8)
rO=lambda P,N:kar(MO,(sm(.55,.8,np.sin(P[:,0]*4+1)*np.sin(P[:,1]*3.6)*np.sin(P[:,2]*4.2+2)),hx(0xc490ff)),(sm(1.0,.3,P[:,1])*.6,MO2))
g=yeni('cv_g'); yont(g,[('e',(0,1.0,0),(1.05,.72,1.0)),('e',(0,1.6,0),(.80,.70,.78))],rO,1300,.35,.08,doku='duz',S=.7)
g=yeni('cv_b') # (0,1.7,0)
yont(g,[('e',(0,.55,0),(.88,.80,.85)),('e',(0,1.35,-.18),(1.02,.95,1.05)),('e',(.45,.42,.55),(.30,.34,.30)),('e',(-.45,.42,.55),(.30,.34,.30)),('e',(0,.05,.45),(.42,.30,.42))],lambda P,N:kar(MO,(sm(.6,.85,np.sin(P[:,0]*5+1)*np.sin(P[:,1]*4.6)*np.sin(P[:,2]*5+2)),hx(0xc490ff)),(sm(.2,-.2,P[:,1])*.5,MO2)),2400,.20,.06,doku='duz',S=.7)
gozK(g,.47,.48,.80,.22,hx(0xffa020),.30,dik=False); [yont(g,[('k',(s*.24,.78,.94),(s*.74,.92,.70),.10,.06)],MO2,150,.05,.045,doku='duz') for s in(-1,1)]; g.yuzey(lambda u,v:((u-.5)*.62,.02-.12*math.sin(u*pi)*v,.86-.25*(2*u-1)**2*.6),10,2,'duz',hx(0x3a1450)); [g.silindir((s*.18,.02,.86),(s*.18,-.10,.88),.045,.006,n=6,doku='duz',renk=KM) for s in(-1,1)]
LAC=hx(0x2a3560) # korsan şapkası
def spk(u,v): a=u*2*pi; r=1.02+.62*v; d=.45*abs(math.sin(a))**1.5*0+.62*v*v*(.55+.75*abs(math.cos(a*1.5+pi/2))); return math.sin(a)*r*(1.15 if v>0 else 1),1.62+d,math.cos(a)*r*.92-.12
g.yuzey(spk,42,6,'kumas',LAC); [g.silindir(A(*spk(i/42,1)),A(*spk((i+1)/42,1)),.055,n=5,doku='altin',kapak=False) for i in range(42)]; g.torna((0,1.60,-.12),[(1.04,0),(1.0,.30),(.92,.85),(.60,1.12),(.001,1.18)],26,doku='kumas',renk=LAC,keskin=False); g.torna((0,1.58,-.12),[(1.07,0),(1.04,.20)],26,doku='kumas',renk=KIR); top(g,(0,2.28,.84),1,renk=KM,n=12,m=8,s=(.22,.20,.10)); g.kutu((0,2.10,.86),(.20,.11,.12),doku='duz',renk=KM,pah=.02); [top(g,(s*.085,2.29,.93),.055,renk=KOY,n=8,m=5) for s in(-1,1)]; [ (g.silindir((s*-.30,1.96,.90),(s*.30,2.16,.88),.035,n=6,doku='duz',renk=KM),[top(g,(s*t*.31,2.06+t*.105,.89),.055,renk=KM,n=7,m=5) for t in(-1,1)]) for s in(-1,1)]
with yerde(g,(.52,2.62,-.35),0,1,-.10,-.35): tacC(g,(0,0,0),.38)
g=yeni('cv_kol') # kökü 0,0,0; +z yönünde uzanır, ucu kıvrılır
P=[(0,0,0),(0,-.10,.65),(.05,-.55,1.25),(.0,-.80,1.95),(-.10,-.62,2.60),(-.05,-.10,2.95),(.05,.22,2.70),(.06,.10,2.45)]; R=[.46,.40,.33,.27,.21,.15,.09,.03]; Q=egriB(g,P,R,'duz',MO,12,5); 
for i in range(4,len(Q)-3):
    a,b=Q[i][0],Q[i+1][0]; t=(b-a)/np.linalg.norm(b-a); up=np.cross(np.cross(t,A(0,1,0)),t); up=up/np.linalg.norm(up); s=1 if t[1]<.9 else 1; yn=-up if i<26 else up; [top(g,a+yn*Q[i][1]*.86+A(dx*Q[i][1]*.42,0,0),1,renk=PE,n=8,m=4,s=(Q[i][1]*.30,)*3) for dx in(-1,1)]
g=yeni('cv_capa'); g.silindir((0,0,0),(0,1.5,0),.10,n=8,doku='metal',renk=BEYAZ*1.3); g.silindir((-.45,1.25,0),(.45,1.25,0),.07,n=7,doku='koyu'); g.halka((0,1.66,0),.17,.05,14,5,rot_=(pi/2,0,0),doku='metal',renk=BEYAZ*1.3); [egriB(g,[(0,0,0),(s*.45,.08,0),(s*.80,.50,0)],[.11,.10,.07],'metal',BEYAZ*1.3,8,4) for s in(-1,1)]; [g.torna((s*.80,.44,0),[(.18,0),(.002,.34)],6,r=(0,0,-s*.35),doku='metal',renk=BEYAZ*1.3) for s in(-1,1)]; g.ip((0,1.7,0),(.45,.9,.1),.35,.035,9)
g=yeni('cv_alan'); zeminN(g,hx(0xf4d898),hx(0xdcb878),hx(0x8ad0d8),'duz')
for i in range(14): x,z=q.uniform(-6,6),q.uniform(-7,8); [top(g,(x+math.sin(a)*.16,.03,z+math.cos(a)*.16),1,renk=[hx(0xff8a7a),hx(0xffb05a)][i%2],n=7,m=4,s=(.07,.05,.15),R=(0,a,0)) for a in np.arange(5)*2*pi/5] if i%3==0 else top(g,(x,.03,z),1,renk=[hx(0xffe0e8),hx(0xf0c8a0)][i%2],n=8,m=4,s=(.13,.07,.11))
def fnD(x,z,t): r=q.random(); (kaya(g,(x,.3,z),q.uniform(.9,1.5),(1,.8,1),hx(0xb8b0a8),.3,10,6,q) if r<.45 else mercanK(x,z) if r<.8 else (sandikci(g,x,z,1.0,0,q.random()),fici(g,x+.9,z+.4,0,1.3)))
def mercanK(x,z): k=[hx(0xff6a7a),hx(0xffa040),hx(0xe070e0)][q.integers(3)]; [(egriB(g,[(x,0,z),(x+math.sin(a)*.35,.7,z+math.cos(a)*.35),(x+math.sin(a)*.8,1.3+.3*(j%2),z+math.cos(a)*.6)],[.17,.13,.07],'duz',k,7,3),top(g,(x+math.sin(a)*.8,1.32+.3*(j%2),z+math.cos(a)*.6),.10,renk=k*1.2,n=7,m=5)) for j,a in enumerate(np.arange(5)*1.26)]
cevre(fnD)
with yerde(g,(-1.2,0,-10.2),.12,1,0,.16): # batık gemi pruvası
    [g.yuzey(lambda u,v,s=s:(s*1.7*math.sin(min(1,v*1.15)*pi/2)*(1-u**2.2),.0+2.9*v+u*1.3*v,-.8+3.4*u),12,8,'koyu',hx(0xd8a080)) for s in(-1,1)]; g.silindir((0,1.6,-.2),(.4,6.2,-.6),.16,.11,n=9,doku='koyu'); g.silindir((-1.6,4.6,-.4),(2.1,4.9,-.4),.10,n=7,doku='koyu'); g.yuzey(lambda u,v:(-1.4+3.2*u,4.6+.1*u-2.0*v*(1-.35*math.sin(u*9)**2),-.2+.35*math.sin(v*pi)),12,6,'kumas',hx(0xe8e0d0)*.9); g.silindir((0,3.6,2.3),(0,4.6,4.0),.11,.06,n=7,doku='koyu')
bitir('cv_ahtapot')
# ===================================================== Yosunlu Golem
TS,TS2,YO,YO2=hx(0xc0b8a8),hx(0x8c8478),hx(0x88b83a),hx(0x5a8a28); MNT=hx(0xe8683a)
def tasP(g,c,b,r=(0,0,0),yos=1,k=TS): # pahlı, eğri kesilmiş iri taş, üstünde yosun
    c=A(*c); g.kutu(c,b,r=r,doku='kaya',renk=k*q.uniform(.92,1.08),pah=min(b)*.22,olcek=2.2)
    if yos: M=rot(*r); [top(g,c+M@A(q.uniform(-.38,.38)*b[0],b[1]*.47,q.uniform(-.38,.38)*b[2]),1,'yosun',[YO,YO2][j%2],8,5,s=(b[0]*q.uniform(.16,.28),b[1]*.10+.04,b[2]*q.uniform(.16,.28))) for j in range(4)]
def mantar(g,p,o,eg=0,k=MNT): 
    with yerde(g,p,0,o,0,eg): g.torna((0,0,0),[(.09,-.05),(.07,.12),(.075,.30)],8,doku='duz',renk=KM); g.torna((0,.26,0),[(.05,-.02),(.28,0),(.27,.09),(.15,.21),(.001,.25)],14,doku='duz',renk=k,keskin=False); [top(g,(math.sin(a)*.17,.42,math.cos(a)*.17),1,renk=KM,n=6,m=4,s=(.045,.025,.045)) for a in(0,1.6,3.0,4.6)]
PRL=hx(0x9aff6a)
g=yeni('cv_g'); tasP(g,(0,2.75,0),(2.3,1.15,1.25)); tasP(g,(-.52,2.55,.42),(1.05,.95,.75),(0,.08,.03),0); tasP(g,(.54,2.55,.42),(1.05,.95,.75),(0,-.08,-.03),0); tasP(g,(0,1.95,.05),(1.35,.55,.95),(0,0,0),0,TS2); tasP(g,(0,1.45,.05),(1.65,.62,1.05),(0,0,0),0); [tasP(g,(s*.95,3.22,-.05),(.75,.45,.85),(0,0,s*.15)) for s in(-1,1)]; tasP(g,(0,3.15,-.42),(1.1,.6,.6))
top(g,(0,2.58,.80),1,'kristal',PRL,10,6,mat=1,s=(.18,.24,.10)); g.halka((0,2.58,.80),.26,.05,14,5,rot_=(pi/2,0,0),doku='altin',ay=1); [g.silindir((a[0],a[1],a[2]),(b[0],b[1],b[2]),.025,.01,n=4,doku='duz',renk=PRL,mat=1) for a,b in(((.2,2.5,.80),(.72,2.25,.78)),((.72,2.25,.78),(.85,2.45,.76)),((-.2,2.65,.80),(-.66,2.85,.78)),((-.1,2.38,.80),(-.3,2.1,.72)))]
[mantar(g,p,o,e) for p,o,e in(((-1.0,3.42,.05),1.5,.25),((-.62,3.40,-.35),1.0,.1),((1.05,3.42,.12),1.1,-.3),((.78,3.42,-.30),.8,-.1),((-.72,1.72,.55),.7,.3))]
g=yeni('cv_b') # (0,3.25,.35)
tasP(g,(0,.42,.05),(.92,.86,.82),(0,0,0),0); tasP(g,(0,.16,.22),(.86,.36,.70),(.05,0,0),0,TS*.92); tasP(g,(0,.62,.38),(.90,.20,.26),(.12,0,0),0,TS2); [g.kutu((s*.21,.47,.475),(.22,.09,.06),r=(0,0,-s*.18),doku='duz',renk=PRL,pah=.01,mat=1) for s in(-1,1)]; g.kutu((0,.36,.50),(.13,.20,.14),doku='kaya',renk=TS,pah=.03); [g.kutu((-.27+i*.135,.17+.02*(i%2),.585),(.10,.10,.05),doku='duz',renk=KM*.92,pah=.015) for i in range(5)]; g.kutu((0,.235,.57),(.72,.02,.03),doku='duz',renk=KOY,pah=0); tacC(g,(0,.86,.02),.44,BEYAZ*.92,0,hx(0xb8c8d8)); top(g,(.36,.70,-.1),1,'yosun',YO,8,5,s=(.16,.12,.3))
g=yeni('cv_o') # (±1.35,3.05,0)
tasP(g,(.12,-.08,0),(.95,.85,.95),(0,0,-.1)); tasP(g,(.22,-.78,.04),(.62,.62,.62),(0,.2,-.06),0,TS2); tasP(g,(.28,-1.42,.14),(.85,.92,.85),(.10,.1,-.03)); tasP(g,(.28,-2.12,.24),(.92,.62,.92),(.12,0,0),0); [tasP(g,(.28+dx,-2.45,.52),(.23,.38,.32),(.45,0,0),0,TS2) for dx in(-.30,0,.30)]; tasP(g,(-.22,-2.22,.48),(.26,.42,.30),(.3,0,.4),0,TS2); mantar(g,(.62,-1.05,.25),.8,-.5); mantar(g,(.55,.28,.15),.75,-.3)
g=yeni('cv_a'); tasP(g,(0,-.15,0),(.70,.66,.72),(0,0,0),0,TS2); tasP(g,(0,-.68,.05),(.78,.62,.80)); tasP(g,(0,-1.10,.16),(.86,.34,1.15),(0,0,0),0)
g=yeni('cv_alan'); zeminN(g,hx(0x9ac850),hx(0x70a038),hx(0x5a8a30),'yosun')
for r0 in(2.6,5.4): # eski taş halka
    n_=int(r0*4.2)
    for i in range(n_): a=i*2*pi/n_; q.random()<.72 and g.kutu((math.sin(a)*r0,.03,math.cos(a)*r0+.4),(1.15,.10,.85),r=(q.uniform(-.03,.03),a,q.uniform(-.03,.03)),doku='tas',renk=hx(0xd8ccb8)*q.uniform(.85,1.08),pah=.04)
def fnO(x,z,t):
    r=q.random()
    if r<.42: g.silindir((x,-.2,z),(x+.2,4.6,z),.62,.44,n=11,doku='kabuk'); [g.silindir((x,.5,z),(x+math.sin(a)*1.1,-.1,z+math.cos(a)*1.1),.26,.08,n=6,doku='kabuk') for a in(.4,2.4,4.5)]; [yaprakTopu(g,(x+math.sin(a)*1.0,4.9+.5*(j%2),z+math.cos(a)*.9),1.25,hx(0x2f6a28),hx(0x8ac84a),q,30,L=.26,n=10,m=7) for j,a in enumerate((.2,2.3,4.3))]
    elif r<.72: kaya(g,(x,.4,z),q.uniform(1.0,1.6),(1,.95,1),hx(0xc0b8a8),.8,10,6,q); mantar(g,(x-.3,1.1,z+.6),1.3,.1,[MNT,hx(0x5ac8d8)][q.integers(2)])
    else: [mantar(g,(x+dx,0,z+dz),o,0,k) for dx,dz,o,k in((0,0,3.4,MNT),(.9,.5,2.2,hx(0x5ac8d8)),(-.7,.7,1.7,hx(0xe8b040)))]
cevre(fnO); [ot(g,q.uniform(-6.5,6.5),q.uniform(-7,8.5),6,.3,hx(0x8ad048),q) for _ in range(40)]; [cicek(g,q.uniform(-6.5,6.5),q.uniform(-7,8.5),0,.25,[SARI,BEYAZ,hx(0xff8ab0)][i%3]) for i in range(26)]
with yerde(g,(0,0,-9.4)): # yıkık tapınak kapısı
    [g.torna((s*2.2,0,0),[(.62,0),(.62,.3),(.48,.4),(.44,3.2),(.60,3.4),(.60,3.6)],14,doku='tas',renk=hx(0xe0d4bc),ux=4) for s in(-1,1)]; g.kutu((-.2,3.95,0),(5.6,.62,1.1),r=(0,0,-.03),doku='tas',renk=hx(0xe0d4bc),pah=.05); [top(g,(q.uniform(-2.6,2.4),4.28,q.uniform(-.4,.4)),1,'yosun',YO,8,5,s=(.4,.12,.3)) for _ in range(9)]; [g.ip((x,3.7,.5),(x+.1,3.7-l,.55),-.02,.03,5,'yosun') for x,l in((-1.4,1.2),(-.7,.7),(.4,1.0),(1.3,1.5))]
bitir('cv_golem')
# ===================================================== Lav Kertenkelesi
LK,LK2,LT,LP=hx(0x5a3a34),hx(0x352220),hx(0xff8a3a),hx(0xffb040)
def pul(P): return np.sin(P[:,0]*7+np.sin(P[:,1]*5)*1.2)*np.sin(P[:,1]*7+np.sin(P[:,2]*5)*1.2)*np.sin(P[:,2]*7+1)
def rL(kar_): return lambda P,N:kar(LK,(sm(.0,.5,pul(P)),LK2),(sm(.10,.02,np.abs(pul(P)))*.95*(1-kar_(P)),hx(0xff7a1a)*1.15),(kar_(P),LT),(kar_(P)*sm(.5,1.3,P[:,1])*sm(2.4,1.6,P[:,1])*.45,hx(0xffa84a)))
bel=lambda P:sm(.05,.30,P[:,2]-.25+.0*P[:,0])*sm(.95,.70,np.abs(P[:,0]))
g=yeni('cv_g'); yont(g,[('e',(0,1.45,.05),(1.22,1.25,1.10)),('e',(0,1.25,.35),(1.05,1.0,.95)),('e',(0,2.35,-.05),(.88,.72,.80)),('e',(.55,.75,.0),(.62,.60,.70)),('e',(-.55,.75,.0),(.62,.60,.70))],rL(bel),3000,.35,.08,doku='duz',S=.75)
for i in range(70): a=q.uniform(1.35,4.93); y=q.uniform(.6,2.9); r=math.sqrt(max(.1,1-((y-1.5)/1.55)**2)); kaya(g,(math.sin(a)*1.20*r,y,math.cos(a)*1.10*r),q.uniform(.10,.20),(1,.8,1),LK2*q.uniform(1.,1.8),0,6,4,q)
for i in range(7): t=i/6; g.torna((0,3.05-1.9*t,-.62-.62*math.sin(t*2.4)),[(.17*(1-.3*t),0),(.002,.46*(1-.4*t))],6,r=(-1.0-.5*t,0,0),doku='duz',renk=LP,mat=1)
g=yeni('cv_b') # (0,2.75,.2)
cn=lambda P:sm(-.02,-.14,P[:,1])*sm(-.2,.2,P[:,2])
yont(g,[('e',(0,.35,.10),(.88,.62,.78)),('e',(0,.22,.62),(.80,.42,.62)),('e',(0,-.10,.50),(.76,.28,.66)),('e',(.48,.72,.28),(.27,.25,.27)),('e',(-.48,.72,.28),(.27,.25,.27))],lambda P,N:kar(LK,(sm(.0,.5,pul(P*1.3)),LK2),(sm(.09,.02,np.abs(pul(P*1.3)))*.7*sm(.4,-.3,P[:,2]),hx(0xff7a1a)),(cn(P),LT)),2400,.16,.055,doku='duz',S=.7)
gozK(g,.52,.74,.46,.20,hx(0xff8a10),.45,ak=hx(0xffd040)); g.yuzey(lambda u,v:((u-.5)*1.42,.04+.13*(2*u-1)**2-.05*v,.60+.62*math.sqrt(max(0,1-(2*u-1)**2*.98))+.02),18,1,'duz',hx(0x2a0a08)); [g.silindir((s*x,.05+.12*(x/.71)**2,.60+.62*math.sqrt(1-(x/.71)**2*.98)),(s*x,-.07+.12*(x/.71)**2,.62+.62*math.sqrt(1-(x/.71)**2*.98)),.045,.005,n=6,doku='duz',renk=KM) for s in(-1,1) for x in(.18,.42)]; [top(g,(s*.13,.42,1.22),1,renk=KOY,n=7,m=4,s=(.05,.035,.03)) for s in(-1,1)]; [top(g,(s*.5+dx,.24,1.05),.05,renk=hx(0xffa040),n=6,m=4,mat=1) for s in(-1,1) for dx in(-.08,.08)]
for i in range(26): a=q.uniform(1.3,4.98); kaya(g,(math.sin(a)*.80,.35+q.uniform(-.1,.5),.10+math.cos(a)*.70),q.uniform(.07,.14),(1,.8,1),LK2*1.5,0,6,4,q)
tacC(g,(0,.98,.10),.42,hx(0xffe08a),1,hx(0xfff0a0))
g=yeni('cv_o') # (±1.0,2.1,.3)
yont(g,[('k',(0,0,0),(.32,-.55,.18),.36,.27),('k',(.32,-.55,.18),(.25,-.98,.55),.26,.21),('e',(.23,-1.06,.66),(.25,.19,.26))],rL(lambda P:P[:,0]*0),700,.10,.05,doku='duz',S=.6); [g.silindir((.23+dx,-1.10,.82),(.23+dx*1.3,-1.22,1.06),.065,.008,n=6,doku='duz',renk=KM*.9) for dx in(-.16,0,.16)]
g=yeni('cv_a'); yont(g,[('e',(0,0,0),(.50,.52,.60)),('e',(0,-.48,.30),(.42,.22,.62))],rL(lambda P:P[:,0]*0),520,.14,.055,doku='duz',S=.6); [g.silindir((dx,-.56,.80),(dx*1.2,-.64,1.06),.085,.01,n=6,doku='duz',renk=KM*.9) for dx in(-.25,0,.25)]
g=yeni('cv_k'); yont(g,[('k',(0,.1,.2),(.1,-.12,-.65),.62,.46),('k',(.1,-.12,-.65),(.55,-.18,-1.35),.46,.33),('k',(.55,-.18,-1.35),(1.15,.15,-1.75),.33,.21),('k',(1.15,.15,-1.75),(1.45,.75,-1.70),.21,.06)],rL(lambda P:P[:,0]*0),1100,.14,.06,doku='duz',S=.6); [g.torna((x,y,z),[(.12,0),(.002,.32)],6,r=(-.5,0,0),doku='duz',renk=LP,mat=1) for x,y,z in((.05,.42,-.35),(.25,.28,-.85),(.62,.14,-1.32),(1.05,.34,-1.68))]
g=yeni('cv_alan'); zeminN(g,hx(0x6a5450),hx(0x4a3836),hx(0x2a1c1c),'duz')
for i in range(20): # lav damarları
    x,z=q.uniform(-6.2,6.2),q.uniform(-7,8.5); a=q.random()*3.1
    for k in range(4): x2,z2=x+math.cos(a)*.7,z+math.sin(a)*.7; g.kutu(((x+x2)/2,.012,(z+z2)/2),(.76,.012,.10-.018*k),r=(0,-a,0),doku='duz',renk=[hx(0xff7a1a),hx(0xffb030)][k%2],pah=0,mat=1); x,z=x2,z2; a+=q.uniform(-.8,.8)
def fnL(x,z,t):
    r=q.random()
    if r<.6: kaya(g,(x,.4,z),q.uniform(1.0,1.7),(1,1.1,1),hx(0x6a5450),0,10,6,q); top(g,(x+.3,.35,z+1.0),1,renk=hx(0xff8a20),n=9,m=5,mat=1,s=(.35,.12,.25))
    else: g.torna((x,-.1,z),[(1.2,0),(.85,1.1),(.5,2.0),(.36,2.1),(.30,1.8)],12,doku='kaya',renk=hx(0x5a4440)); g.torna((x,1.85,z),[(.36,0),(.001,.02)],12,doku='duz',renk=hx(0xffb030),mat=1); [g.kutu((x+math.sin(a)*.72,1.0,z+math.cos(a)*.72),(.14,1.9,.06),r=(-.40*math.cos(a),0,.40*math.sin(a)),doku='duz',renk=hx(0xff7a1a),pah=.01,mat=1) for a in(.2,2.2)]
cevre(fnL); [ (g.torna((x,.005,z),[(r,0),(r*.9,.012),(.001,.014)],18,doku='duz',renk=hx(0xff7a18),mat=1),g.torna((x,.0,z),[(r*1.18,0),(r*1.05,.07),(r*.98,.02)],18,doku='kaya',renk=hx(0x5a4440))) for x,z,r in((-6.6,3.6,.9),(6.7,-1.4,1.0),(6.4,7.6,.8),(-6.5,-5.6,.8))]
with yerde(g,(0,0,-10.6)): g.torna((0,-.2,0),[(5.2,0),(3.6,2.2),(2.0,4.4),(1.5,4.7),(1.3,4.2)],20,doku='kaya',renk=hx(0x5a4440),ux=6); g.torna((0,4.25,0),[(1.5,0),(.001,.02)],18,doku='duz',renk=hx(0xffc040),mat=1); [egriB(g,[(dx,4.6,1.4),(dx*1.5,3.0,2.7),(dx*1.9,1.2,4.0),(dx*2.2,.0,5.0)],[.22,.26,.32,.40],'duz',hx(0xff7a1a),7,4) for dx in(-.7,.15,.9)]
bitir('cv_lav')
