# v194: Savaş Ejderi: tek parça deri (kemikler oyunda, src/ejder3d.js). Renk köşelerde ağırlık taşır: R ana pul, G açık karın, B koyu sırt
from canli import *
L=[]
def yeni(ad): g=Ag(ad); L.append(g); return g
ANA,KARN,KOYU=A(1,0,0),A(0,1,0),A(0,0,1)
ALTN,ALTK=hx(0xf2b838),hx(0xa8640e); KEM=hx(0xf0dcae); KEMK=hx(0x8a5a34)
# ---------- gövde, boyun, kuyruk, bacaklar
BOY=[(0,1.30,.62),(0,1.62,.98),(0,1.98,1.20),(0,2.34,1.30)]; KUY=[(0,1.10,-.55),(0,1.00,-1.05),(0,.90,-1.60),(0,.86,-2.15),(0,.92,-2.70),(0,1.08,-3.20)]; KR=[.40,.285,.20,.14,.085,.03]
Q=[('e',(0,1.24,.42),(.47,.52,.56)),('e',(0,1.16,-.02),(.42,.44,.56)),('e',(0,1.12,-.42),(.43,.44,.46)),('e',(0,1.08,.56),(.34,.40,.42))]
for a,b,r1,r2 in((0,1,.40,.285),(1,2,.285,.225),(2,3,.225,.215)): Q.append(('k',BOY[a],BOY[b],r1,r2))
for i in range(5): Q.append(('k',KUY[i],KUY[i+1],KR[i],KR[i+1],{'k':.10}))
for s in(-1,1):
    Q+=[('e',(s*.40,1.12,.62),(.20,.34,.27)),('k',(s*.43,1.00,.62),(s*.47,.56,.50),.175,.115),('k',(s*.47,.56,.50),(s*.47,.17,.66),.110,.095),('e',(s*.47,.095,.74),(.145,.095,.20),{'k':.05})] # ön
    Q+=[('e',(s*.39,1.00,-.40),(.25,.38,.36)),('k',(s*.44,.86,-.34),(s*.50,.52,-.20),.215,.135),('k',(s*.50,.52,-.20),(s*.49,.20,-.48),.115,.085),('e',(s*.49,.095,-.38),(.145,.095,.21),{'k':.05})] # arka
    for dx in(-.085,0,.085): Q+=[('k',(s*.47+dx,.075,.84),(s*.47+dx*1.25,.055,.97),.058,.046,{'k':.03}),('k',(s*.49+dx,.075,-.26),(s*.49+dx*1.25,.055,-.12),.058,.046,{'k':.03})]
def eks(P): # en yakın omurga noktası ve yönü: karnın ve sırtın nerede olduğunu verir
    S=[A(*KUY[i]) for i in range(5,-1,-1)]+[A(0,1.15,0),A(0,1.24,.40)]+[A(*b) for b in BOY]; bd=np.full(len(P),9e9); y=np.zeros((len(P),3)); t_=np.zeros((len(P),3))
    for a,b in zip(S[:-1],S[1:]):
        e=b-a; t=np.clip(((P-a)@e)/(e@e),0,1); q=a+t[:,None]*e; d=np.linalg.norm(P-q,axis=1); m=d<bd; bd[m]=d[m]; y[m]=(P-q)[m]; t_[m]=e/np.linalg.norm(e)
    return y,t_
def govR(P,N):
    d,t=eks(P); up=np.cross(np.cross(t,A(0,1,0)),t); up/=np.maximum(np.linalg.norm(up,axis=1)[:,None],1e-6); k=(d*up).sum(1); u=np.linalg.norm(d,axis=1); al=k/np.maximum(u,1e-6); dar=np.abs(P[:,0]); ayak=sm(.20,.30,dar)*sm(1.00,.78,P[:,1])
    kar_=sm(-.60,-.80,al)*(1-ayak); sirt=sm(.62,.92,al)*(1-ayak); return kar(ANA,(sirt*.85,KOYU),(kar_,KARN),(ayak*sm(.30,.10,P[:,1])*.7,KOYU))
def isin(c,n,kal,r0=.05,r1=1.1,tav=None): # c'den n yönünde gövde yüzeyine kadar git, kal kadar dışında dur
    c=A(*c); n=A(*n)/np.linalg.norm(n); R_=np.linspace(r0,r1,90); d=alan(c+R_[:,None]*n,Q,.115); i=np.argmax(d>kal) if (d>kal).any() else 89; i=i if tav is None else min(i,int(np.searchsorted(R_,tav))); return c+n*R_[i]
g=yeni('ej_govde'); yont(g,Q,govR,11500,.115,.030,doku='duz')
# karın plakaları: boyundan kuyruğa kabarık yaylar
def plaka(c,t,r,g_,w=.95):
    t=A(*t)/np.linalg.norm(t); x=A(1,0,0); dn=-np.cross(x,t) if True else 0; dn=dn if dn@A(0,-1,.35)>0 else -dn
    P=[]
    for i in range(9): a=(i/8-.5)*2*w; P.append((math.sin(a),math.cos(a)))
    V=[];N=[];F=[]
    for (s_,c_) in P:
        n=x*s_+dn*c_; y_=.25+.75*c_; V+=[isin(A(*c)-t*g_*.5,n,-.012,tav=r*(1.5 if A(*c)[1]>1.45 else 1.10)),isin(A(*c)+t*g_*.15,n,.030*y_,tav=r*(1.5 if A(*c)[1]>1.45 else 1.10)),isin(A(*c)+t*g_*.58,n,.006*y_,tav=r*(1.5 if A(*c)[1]>1.45 else 1.10))]; N+=[n,n+t*.3,n+t]
    for i in range(8): a=i*3; F+=[(a,a+1,a+3),(a+1,a+4,a+3),(a+1,a+2,a+4),(a+2,a+5,a+4)]
    V=np.array(V);N=np.array(N); tn=np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]]); F=[(a,c_,b) for a,b,c_ in F] if tn@N[0]<0 else F; g.ek(V,N,[(.5,.5)]*len(V),F,'duz',KARN*1.06,2)
S_=[A(*b) for b in reversed(BOY)]+[A(0,1.24,.30),A(0,1.14,-.10),A(0,1.12,-.45)]+[A(*k) for k in KUY[1:5]]; RR=[.205,.225,.285,.40,.52,.44,.43,.285,.20,.14,.085]
for i in range(len(S_)-1):
    a,b=S_[i],S_[i+1]; n=max(2,int(np.linalg.norm(b-a)/.145))
    for j in range(n): t=j/n; plaka(a+(b-a)*t,(b-a),(RR[i]*(1-t)+RR[i+1]*t)*(.97 if i<3 else .965),.17,.62 if i<3 else .46 if i<6 else .62)
for s in(-1,1): # pençeler
    for dx in(-.085,0,.085):
        for X,z in((.47,.985),(.49,-.105)): g.torna((s*X+dx*1.27,.060,z),[(.036,0),(.024,.055),(.001,.125)],7,r=(pi/2+.28,0,0),doku='duz',renk=KARN*.95)
# sırt dikenleri
for i,(y,z,h_,w,e) in enumerate([(2.50,1.12,.17,.06,-.15),(2.26,.94,.21,.07,-.45),(1.98,.74,.24,.08,-.6),(1.80,.46,.27,.09,-.55),(1.69,.16,.27,.09,-.5),(1.58,-.14,.26,.09,-.5),(1.53,-.44,.25,.085,-.55),(1.38,-.76,.23,.08,-.6),(1.23,-1.10,.20,.07,-.55),(1.08,-1.44,.17,.06,-.5),(1.02,-1.80,.14,.05,-.45),(.99,-2.14,.12,.045,-.35)]):
    yont(g,[('k',(0,y-.07,z),(0,y+h_*.55,z-h_*.45),w,w*.55,.55),('k',(0,y+h_*.55,z-h_*.45),(0,y+h_,z-h_*1.05),w*.55,.006,.6)],lambda P,N,y=y,h_=h_:kar(KOYU,(sm(y+h_*.1,y+h_,P[:,1])*.75,KARN)),110,.03,.020,doku='duz')
# kuyruk ucu: alev biçimli yelpaze
for (dx,dy,dz,w) in((0,.52,-.42,.10),(.20,.34,-.40,.075),(-.20,.34,-.40,.075),(0,.10,-.62,.09)): yont(g,[('k',(0,1.06,-3.14),(dx*.6,1.06+dy*.55,-3.14+dz*.6),.055,w,.75),('k',(dx*.6,1.06+dy*.55,-3.14+dz*.6),(dx,1.06+dy,-3.14+dz),w,.008,.75)],lambda P,N:kar(ANA,(sm(-3.2,-3.6,P[:,2]),KARN)),170,.04,.022,doku='duz')
# ---------- kanat: kol, parmaklar ve zar (açık duruş)
SH,EL,WR=A(.30,1.52,.50),A(1.12,1.86,.28),A(1.98,2.02,.78); T1,T2,T3,T4,GB=A(3.62,1.96,.30),A(3.34,1.80,-.82),A(2.52,1.66,-1.48),A(1.36,1.52,-1.42),A(.30,1.30,-.62)
g=yeni('ej_kanat'); ay=lambda v,s:A(v[0]*s,v[1],v[2])
def zar(g,s,U,Pa,Pb,cuk,n=7,m=5): # iki parmak arasında gerili zar: kenarı içe oyuk, ortası çökük
    V=[];C=[];F=[]
    for i in range(n+1):
        u=i/n
        for j in range(m+1):
            v=j/m; e=Pa*(1-v)+Pb*v; kes=1-cuk*math.sin(v*pi)*u**1.3; p=U*(1-u*kes)+e*(u*kes); p=p-A(0,.16*math.sin(v*pi)*math.sin(u*pi*.85),0); V.append(ay(p,s)); C.append(ANA*(.50-.25*u)+KARN*(.30+.50*u)+KOYU*(.12*(1-u)))
    for i in range(n):
        for j in range(m): a=i*(m+1)+j; F+=[(a,a+m+1,a+m+2),(a,a+m+2,a+1)]
    V=np.array(V); N=np.zeros_like(V)
    for f in F: q=np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]]); N[list(f)]+=q
    sg=np.sign(N[:,1].sum()); N*=sg; F=F if sg>0 else [(a,c_,b) for a,b,c_ in F]; o=len(g.V); g.ek(V,N,[(.5,.5)]*len(V),F,'duz',BEYAZ,2); g.C[o]=np.array(C)
for s in(-1,1):
    for U,a,b,c in((WR,T1,T2,.20),(WR,T2,T3,.20),(WR,T3,T4,.16)): zar(g,s,U if U is not WR or b is not T4 else WR,a,b,c)
    zar(g,s,EL,T4,GB,.14); # kol içi
    V=np.array([ay(v,s) for v in(WR,EL,T4,SH,GB)]); g.ek(V,[(0,1,0)]*5,[(.5,.5)]*5,[(0,1,2),(1,3,4)] if np.cross(V[1]-V[0],V[2]-V[0])[1]>0 else [(0,2,1),(1,4,3)],'duz',ANA*.45+KARN*.35,2)
    yont(g,[('k',ay(SH,s),ay(EL,s),.135,.085),('k',ay(EL,s),ay(WR,s),.090,.065),('e',ay(SH-A(.05,.03,0),s),(.20,.17,.22)),('e',ay(EL,s),(.105,.10,.105)),('e',ay(WR,s),(.085,.08,.085))],lambda P,N:kar(ANA,(sm(.2,.9,N[:,1])*.35,KOYU)),900,.07,.026,doku='duz')
    for t,r in((T1,.058),(T2,.050),(T3,.046),(T4,.044)): m_=WR*.45+t*.55+A(0,.07,0); yont(g,[('k',ay(WR,s),ay(m_,s),r,r*.70),('k',ay(m_,s),ay(t,s),r*.70,.010)],lambda P,N:kar(ANA,(.35+0*P[:,0],KOYU)),230,.03,.022,doku='duz')
    yont(g,[('k',ay(WR,s),ay(WR+A(.03,.10,.16),s),.050,.040),('k',ay(WR+A(.03,.10,.16),s),ay(WR+A(.02,.06,.33),s),.040,.005)],KOYU*.3+KARN*.9,100,.02,.018,doku='duz')
# ---------- baş (kafa kemiğine bağlı): merkez (0,2.34,1.30)
g=yeni('ej_bas'); HY,HZ=2.46,1.44
def basR(P,N):
    x,y,z=P[:,0],P[:,1]-HY,P[:,2]-HZ; ax=np.abs(x); return kar(ANA,(sm(.10,.24,y)*sm(.16,.05,ax)*.8,KOYU),(sm(-.085,-.125,y)*sm(.02,.2,z)*.9,KARN),(sm(-.10,-.20,y)*sm(.12,.0,z),KARN),(sm(.10,.045,np.abs(y+.075))*sm(.1,.25,z)*.0,KARN))
yont(g,[('e',(0,HY,HZ-.05),(.300,.265,.32)),('e',(0,HY+.09,HZ-.10),(.255,.215,.27)),('k',(0,HY-.02,HZ+.16),(0,HY-.075,HZ+.56),.215,.150,.95),('e',(0,HY-.045,HZ+.60),(.165,.105,.13)),('e',(.10,HY+.035,HZ+.62),(.060,.050,.065),{'k':.04}),('e',(-.10,HY+.035,HZ+.62),(.060,.050,.065),{'k':.04}),('k',(0,HY-.16,HZ-.16),(0,HY-.24,HZ-.20),.20,.21)]+[('k',(s*.10,HY+.215,HZ+.20),(s*.255,HY+.175,HZ+.02),.060,.055,{'k':.05}) for s in(-1,1)]+[('e',(s*.205,HY-.065,HZ+.06),(.12,.115,.19),{'k':.06}) for s in(-1,1)]+[('k',(0,HY+.06,HZ+.20),(0,HY+.03,HZ+.50),.060,.045,{'k':.05}),('e',(0,HY-.345,HZ+.46),(.40,.215,.42),{'neg':1})],basR,3600,.075,.020,doku='duz')
B=g; KS=yeni('ej_kas'); G_=yeni('ej_goz'); Y=yeni('ej_yuz')
for s in(-1,1): # burun delikleri, gözler, üst dişler
    top(Y,(s*.098,HY+.045,HZ+.685),1,renk=KOY,n=7,m=5,s=(.024,.020,.018))
    R=(-.06,s*.72,0); c=A(s*.212,HY+.085,HZ+.155); a_=rot(*R); o=lambda v:c+a_@A(*v)
    top(G_,o((0,0,-.012)),1,renk=KOY,n=16,m=10,s=(.108,.112,.060),R=R); top(G_,o((0,0,.002)),1,renk=hx(0xfff4dc),n=16,m=10,s=(.094,.098,.058),R=R,mat=2)
    top(G_,o((-s*.008,-.004,.022)),1,renk=hx(0xe8860e),n=16,m=9,s=(.070,.078,.046),R=R,mat=2); top(G_,o((-s*.008,-.018,.030)),1,renk=hx(0xffc23a),n=13,m=8,s=(.052,.050,.042),R=R,mat=2); top(G_,o((-s*.008,-.002,.046)),1,renk=KOY,n=11,m=8,s=(.024,.062,.030),R=R,mat=2); top(G_,o((-.024,.034,.060)),.017,renk=BEYAZ,n=7,m=5,mat=1); top(G_,o((.020,-.034,.058)),.008,renk=BEYAZ,n=6,m=4,mat=1)
    g=B
    yont(KS,[('k',(s*.118,HY+.190,HZ+.285),(s*.290,HY+.205,HZ+.075),.030,.030),('k',(s*.290,HY+.205,HZ+.075),(s*.350,HY+.26,HZ-.06),.030,.006)],lambda P,N:kar(ANA,(.45+0*P[:,0],KOYU)),170,.03,.018,doku='duz') # kaş
    for z_,l in((.60,.070),(.50,.045),(.40,.045),(.30,.038)): Y.torna((s*(.118+.10*(.60-z_)),HY-.115,HZ+z_),[(.020,0),(.001,-l)],6,doku='duz',renk=KEM)
    # yanak yüzgeci
    for i,(dy,dz,l) in enumerate(((.05,-.34,.34),(-.06,-.32,.30),(-.16,-.24,.22))): yont(g,[('k',(s*.24,HY-.02+dy*.4,HZ-.06),(s*(.28+l*.55),HY+dy*1.5,HZ-.06+dz),.050,.006,.7)],lambda P,N:kar(ANA,(sm(.30,.50,np.abs(P[:,0])),KARN)),90,.02,.018,doku='duz')
# ---------- boynuzlar
g=yeni('ej_boynuz')
for s in(-1,1):
    K=[A(s*.135,HY+.20,HZ-.12),A(s*.215,HY+.40,HZ-.36),A(s*.285,HY+.48,HZ-.66),A(s*.300,HY+.64,HZ-.94)]; R=[.078,.062,.043,.006]; yont(g,[('k',K[i],K[i+1],R[i],R[i+1]) for i in range(3)],lambda P,N:kar(KEMK,(sm(HZ-.15,HZ-.85,P[:,2]),KEM)),620,.03,.018,doku='duz')
    for t in np.linspace(.12,2.3,9): i=int(t); u=t-i; p=K[i]*(1-u)+K[i+1]*u; d=K[i+1]-K[i]; d/=np.linalg.norm(d); g.halka(p,(R[i]*(1-u)+R[i+1]*u)*.99,.010,10,3,rot_=(math.atan2(d[2],d[1]),0,-math.atan2(d[0],math.hypot(d[1],d[2]))),doku='duz',renk=KEMK*.9)
    K2=[A(s*.235,HY+.10,HZ-.18),A(s*.345,HY+.14,HZ-.36),A(s*.385,HY+.22,HZ-.52)]; yont(g,[('k',K2[0],K2[1],.046,.032),('k',K2[1],K2[2],.032,.005)],lambda P,N:kar(KEMK,(sm(HZ-.2,HZ-.5,P[:,2]),KEM)),150,.02,.018,doku='duz')
# ---------- alt çene (çene kemiği): menteşe (0,2.36,1.50)
g=yeni('ej_cene'); yont(g,[('k',(0,HY-.165,HZ+.02),(0,HY-.190,HZ+.50),.195,.118,.95),('e',(0,HY-.185,HZ+.55),(.138,.072,.105)),('k',(0,HY-.235,HZ+.52),(0,HY-.285,HZ+.60),.045,.012,{'k':.04}),('e',(0,HY-.02,HZ+.30),(.40,.135,.52),{'neg':1})],lambda P,N:kar(KARN,(sm(HY-.205,HY-.165,P[:,1]),ANA)),760,.05,.018,doku='duz')
D=yeni('ej_dil'); D.ek([(-.105,HY-.150,HZ+.12),(.105,HY-.150,HZ+.12),(.085,HY-.158,HZ+.50),(-.085,HY-.158,HZ+.50)],[(0,1,0)]*4,[(.5,.5)]*4,[(0,2,1),(0,3,2)],'duz',hx(0x7a1c22),2); yont(D,[('k',(0,HY-.125,HZ+.16),(0,HY-.118,HZ+.46),.058,.045,1.0)],hx(0xe86a72),150,.02,.018,doku='duz',boz=lambda p:np.abs(p[...,1]-(HY-.122))*.9-.012)
for s in(-1,1):
    for z_,l in((.52,.075),(.43,.045),(.34,.045)): D.torna((s*(.098+.12*(.52-z_)),HY-.165,HZ+z_),[(.020,0),(.001,l)],6,doku='duz',renk=KEM)
# ---------- zırh: göğüs (pati arması), omuz, alın tacı
pati=lambda g,c,r,R=(0,0,0),k=ALTN:[top(g,A(*c)+rot(*R)@A(*v)*r,1,renk=k,n=10,m=6,s=(a*r,b*r,.30*r),R=R) for v,a,b in(((0,-.22,0),.50,.42),((-.52,.26,0),.19,.25),((-.19,.55,0),.20,.27),((.19,.55,0),.20,.27),((.52,.26,0),.19,.25))]
def boru(g,K,r,k,m=6): # kesintisiz yuvarlak kenar
    K=np.array(K); T=np.gradient(K,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; V=[];N=[];F=[]
    for p,t in zip(K,T):
        x=np.cross(t,A(.03,1,.02)); x=np.cross(t,A(1,0,0)) if np.linalg.norm(x)<.25 else x; x/=np.linalg.norm(x); y=np.cross(t,x)
        for j in range(m+1): a=j/m*2*pi; n=x*math.cos(a)+y*math.sin(a); V.append(p+n*r); N.append(n)
    for i in range(len(K)-1):
        for j in range(m): a=i*(m+1)+j; F+=[(a,a+1,a+m+2),(a,a+m+2,a+m+1)]
    V=np.array(V); F=F if np.cross(V[F[0][1]]-V[F[0][0]],V[F[0][2]]-V[F[0][0]])@N[0]>0 else [(a,c_,b) for a,b,c_ in F]; g.ek(V,N,[(.5,.5)]*len(V),F,'duz',k)
g=yeni('ej_zirh')
def kabuk(g,fn,nu,nv,k,doku='duz'): g.yuzey(fn,nu,nv,doku,k,0)
def gog(u,v,kal=.045): # gövdeye oturan, aşağı doğru V biçiminde daralan göğüs zırhı
    a=(u-.5)*2; g_=1.22*(1-.50*v**1.4); al=a*g_; alt=.60-.26*abs(a)**1.5; y=1.50-v*alt-.05*abs(a); return tuple(isin((0,y,.40),(math.sin(al),.10-.25*v,math.cos(al)),kal,.2,.95))
g.yuzey(lambda u,v:gog(1-u,v),18,8,'duz',ALTN*.93,0); K1=[gog(u,0) for u in np.linspace(0,1,19)]; K2=[gog(u,1) for u in np.linspace(0,1,19)]
for K in(K1,K2): boru(g,K,.030,ALTN)
for u in(0,1): boru(g,[gog(u,v) for v in np.linspace(0,1,9)],.030,ALTN)
M0=A(*gog(.5,.42)); eg=.02; q0,q1=A(*gog(.5,.22)),A(*gog(.5,.62)); e0=math.atan2(q0[2]-q1[2],q0[1]-q1[1]); RM=(e0,0,0); nM=rot(*RM)@A(0,0,1); M0=(q0+q1)/2+nM*max(0,(M0-(q0+q1)/2)@nM); top(g,M0+nM*.005,1,renk=hx(0x9a1426),n=24,m=8,s=(.185,.185,.050),R=RM); g.halka(M0+nM*.018,.188,.026,24,5,rot_=(pi/2+e0,0,0),doku='duz',renk=ALTN); pati(g,M0+nM*.050,.145,RM)
for s in(-1,1):
    for i,(y,z,r) in enumerate(((1.36,.60,.235),(1.20,.62,.215),(1.05,.63,.190))): yont(g,[('e',(s*(.50+.02*i),y,z),(r*.62,r*.62,r*1.15)),('e',(s*.28,y-.05,z),(.30,.30,.42),{'neg':1})],lambda P,N:kar(ALTN*.92,(sm(.1,-.5,N[:,1]),ALTK)),330,.03,.022,doku='duz')
g=yeni('ej_tac') # alın zırhı ve küçük taç
yont(g,[('e',(0,HY+.155,HZ+.08),(.215,.135,.24)),('k',(0,HY+.13,HZ+.20),(0,HY+.045,HZ+.50),.085,.045),('e',(0,HY+.02,HZ+.02),(.245,.200,.27),{'neg':1})],lambda P,N:kar(ALTN*.95,(sm(.2,-.4,N[:,1]),ALTK)),700,.05,.018,doku='duz')
top(g,(0,HY+.195,HZ+.275),1,renk=hx(0xd81a2a),n=10,m=7,s=(.040,.052,.028),R=(-.75,0,0),mat=1); g.halka((0,HY+.195,HZ+.272),.046,.011,12,4,rot_=(pi/2-.75,0,0),doku='duz',renk=ALTN)
for i,(a,h_) in enumerate(((-.9,.15),(-.45,.19),(0,.25),(.45,.19),(.9,.15))): p=A(math.sin(a)*.175,HY+.255-.02*abs(a),HZ+.02+math.cos(a)*.10); yont(g,[('k',p,p+A(math.sin(a)*.05,h_,-.03),.036,.006)],ALTN,70,.02,.016,doku='duz'); top(g,p+A(math.sin(a)*.05,h_,-.03),.020,renk=hx(0xfff0b0),n=6,m=5,mat=1)
# ---------- yumurta ve kabuk parçaları
def yum(ad,k1,k2,k3,parla,bol=0):
    g=yeni(ad); r=lambda v:math.sin(v*pi)**.86*(.46-.10*(1-v) if False else .44*(1-.18*(1-v)))
    top(g,(0,.60,0),1,renk=k1*.45,n=26,m=18,s=(.40,.57,.40))
    for i in range(13):
        v=.07+i*.072; y=.60-math.cos(v*pi)*.58; R_=.415*math.sin(v*pi)**.9*(1.06 if y<.6 else .97); n=max(5,int(R_*34)); w=2*pi*R_/n
        for j in range(n):
            a=(j+.5*(i%2))/n*2*pi; e=A(math.sin(a),0,math.cos(a)); ny=-math.cos(v*pi)*.75; n_=A(e[0],ny,e[2]); n_/=np.linalg.norm(n_); t=A(e[2],0,-e[0]); u=np.cross(t,n_); u=u if u[1]>0 else -u; c=A(0,y,0)+e*R_; W=w*.60; H=.115
            V=[c-t*W*.95+n_*.006,c+t*W*.95+n_*.006,c+t*W*.80+u*H*.55+n_*.034,c+u*H*1.12+n_*.020,c-t*W*.80+u*H*.55+n_*.034,c+u*H*.40+n_*.052]; C_k=k1*(1-i/16)+k2*(i/16); C_k=C_k*rng.uniform(.88,1.12); F=[(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5)]
            o=len(g.V); g.ek(np.array(V),[n_-t*.3,n_+t*.3,n_+t*.5+u*.2,n_+u*.7,n_-t*.5+u*.2,n_],[(.5,.5)]*6,F,'duz',C_k,0); g.C[o][3]=k3; g.C[o][5]=C_k*1.15
yum('ej_yumA',hx(0xc8281a),hx(0xf08a1e),hx(0xffd24a),1); yum('ej_yumB',hx(0x3a8ad8),hx(0xa8e2ff),hx(0xf4fdff),1); yum('ej_yumS',hx(0x333d70),hx(0x6474b8),hx(0xffe24a),1)
g=yeni('ej_kabuk') # yuvada kalan kırık alt yarı
V=[];N=[];F=[];n=22
for i in range(n+1):
    a=i/n*2*pi; e=A(math.sin(a),0,math.cos(a)); h_=.42+(.15 if i%2 else 0)+.05*math.sin(i*2.3)
    for (r,y) in((.02,.02),(.24,.07),(.38,.24),(.425,h_),(.395,h_-.01),(.34,.24),(.02,.06)): V.append(e*r+A(0,y,0)); N.append(e*(1 if r>.3 else .5)+A(0,-.6 if y<.2 else 0,0))
m=7
for i in range(n):
    for j in range(m-1): a=i*m+j; F+=[(a,a+m,a+m+1),(a,a+m+1,a+1)]
g.ek(V,N,[(.5,.5)]*len(V),F,'duz',hx(0xe8c89a),2)
cikis(L,'/home/claude/work/liman3d/ejder')
