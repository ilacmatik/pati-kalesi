# v180: yılbaşı süsü: süslü çam, hediyeler, kardan kedi, fenerli kaide
from parca import *
from esya import pati
q=np.random.default_rng(31); g=Ag('ycam'); KARB=hx(0xf6fbff); Y0,Y1=hx(0x1c5a34),hx(0x4fa552)
ALTIN=hx(0xffc83a); RENK=[hx(0xe0323a),hx(0xffc93c),hx(0x3f86ea),hx(0xf08a2a),hx(0xb45ae0)]
# kaide: yuvarlak taş, kar örtüsü
g.torna((0,0,0),[(2.30,0),(2.28,.12),(2.16,.17)],26,doku="siva",renk=hx(0xd8ccb4),ux=8); g.torna((0,.165,0),[(2.16,0),(1.7,.045),(.001,.06)],26,doku='duz',renk=KARB)
g.torna((0,.18,0),[(.62,0),(.72,.52),(.78,.55),(.78,.66),(.66,.66)],12,doku='tahta',ux=4); g.halka((0,.42,0),.705,.035,18,5,doku='altin'); g.torna((0,.78,0),[(.68,0),(.001,.05)],12,doku='duz',renk=KARB); g.silindir((0,.7,0),(0,1.4,0),.20,.17,n=9,doku='kabuk')
# dal katları: sarkan dişli etek, uçları karlı
KAT=[(1.86,1.02,1.62),(1.58,1.72,1.45),(1.28,2.40,1.30),(.98,3.02,1.15),(.68,3.60,1.00)]
def kat(R,y0,H,n,sd):
    N=n*6; m=6; V=[];C=[];U=[]; f=q.uniform(0,6)
    for i in range(N+1):
        a=(i%N)/N*2*pi; dis=.5+.5*math.cos(n*a+f)
        for j in range(m+1):
            t=j/m; r=R*(t**.92)*(1-.20*(1-dis)*t**2); y=y0+H*(1-t)**1.12-.16*dis*t**3+.05*math.sin(t*9+sd); V.append((math.sin(a)*r,y,math.cos(a)*r))
            k=Y0+(Y1-Y0)*(.25+.75*dis*t); kr=np.clip((t-.62)*3.4,0,1)*np.clip(dis*1.5-.35,0,1); C.append(k*(1-kr)+KARB*kr); U.append((i/N,t))
    V=np.array(V); G=V.reshape(N+1,m+1,3); du=np.roll(G,-1,0)-np.roll(G,1,0); du[0]=G[1]-G[N-1]; du[N]=du[0]; dv=np.gradient(G,axis=1); nn=np.cross(dv,du); nn/=np.maximum(np.linalg.norm(nn,axis=2,keepdims=True),1e-6)
    if nn[3,3]@G[3,3]<0: nn=-nn
    F=[]
    for i in range(N):
        for j in range(m): a=i*(m+1)+j; F+=[(a,a+1,a+m+2),(a,a+m+2,a+m+1)]
    g.ek(V,nn.reshape(-1,3),U,F,'duz',np.array(C),2)
    g.torna((0,y0+.10,0),[(R*.60,0),(.10,.12)],16,doku='duz',renk=Y0*.55,mat=2)
yer=lambda R,y0,H,t,a: (math.sin(a)*R*t**.92*.97,y0+H*(1-t)**1.12,math.cos(a)*R*t**.92*.97)
for i,(R,y,H) in enumerate(KAT): kat(R,y,H,11-i,i)
# süs topları, ışıklar, kurdele
for i,(R,y,H) in enumerate(KAT):
    n=9-i
    for j in range(n):
        a=j/n*2*pi+i*.6; p=yer(R,y,H,.80,a); c=RENK[(j+i*2)%5]; r=.125-.012*i; top(g,(p[0]*1.05,p[1]-.02,p[2]*1.05),r,'altin' if (j+i)%5==1 else 'duz',BEYAZ if (j+i)%5==1 else c,10,7); g.torna((p[0]*1.05,p[1]+r-.03,p[2]*1.05),[(.04,0),(.04,.04),(.001,.045)],6,doku='altin')
    for j in range(n+5): a=j/(n+5)*2*pi+i; p=yer(R,y,H,.50+.10*math.sin(j*2.),a); top(g,(p[0]*1.04,p[1]+.02,p[2]*1.04),.055,'duz',[hx(0xfff0a0),hx(0xffb0a0),hx(0xa8e8ff)][j%3],6,4,mat=1)
# yıldız
for a in range(5):
    t=a/5*2*pi; u=A(math.sin(t),math.cos(t),0); o=A(0,4.86,0); b=o+u*.44; l,r=[o+A(math.sin(t+s*pi/5),math.cos(t+s*pi/5),0)*.19 for s in(-1,1)]
    for f in(-1,1):
        m=o+A(0,0,f*.11)
        for x,y_ in((l,b),(b,r)): nn=np.cross(y_-x,m-x)*f; nn=nn*(1 if nn[2]*f>0 else -1); nn/=np.linalg.norm(nn); g.ek([x,y_,m],[nn]*3,[(0,0),(1,0),(.5,1)],[(0,1,2)] if np.cross(y_-x,m-x)@nn>0 else [(0,2,1)],'duz',hx(0xffd23c),1)
g.silindir((0,4.4,0),(0,4.75,0),.05,.05,n=6,doku='altin')
# hediyeler
def hed(x,z,w,h,a,c,s,d=None):
    d=d or w; T=g.T; g.yer((x,.19,z),(0,a,0)); g.kutu((0,h/2,0),(w,h,d),doku='duz',renk=c,pah=.03); g.kutu((0,h+.02,0),(w+.06,.10,d+.06),doku='duz',renk=c*.88,pah=.025); g.kutu((0,h/2+.02,0),(w*.18,h+.10,d+.075),doku='duz',renk=s,pah=.01); g.kutu((0,h/2+.02,0),(w+.075,h+.10,d*.18),doku='duz',renk=s,pah=.01)
    for t in(-1,1): g.halka((t*w*.17,h+.13,0),w*.14,.035,12,5,rot_=(pi/2,0,t*.5),doku='duz',renk=s)
    top(g,(0,h+.11,0),.055,renk=s,n=7,m=5); g.T=T
hed(1.18,.98,.58,.46,.3,hx(0xd8323c),hx(0xffd24a)); hed(1.62,.30,.42,.34,-.4,hx(0x2f7fdf),BEYAZ); hed(.62,1.55,.44,.30,.1,hx(0x3a9a4a),hx(0xffe9a8)); hed(1.20,1.03,.0001+.34,.26,.8,hx(0x9a4fd0),hx(0xffd24a)) if 0 else None
hed(-1.25,-1.0,.6,.5,.5,hx(0xe8a02a),hx(0xd8323c)); hed(-.55,-1.62,.4,.32,.1,hx(0x2f9fc0),BEYAZ); hed(.95,-1.38,.5,.4,-.5,hx(0xd84a8a),BEYAZ)
# kardan kedi
T=g.T; g.yer((-1.32,.20,1.10),(0,-.45,0)); top(g,(0,.34,0),.40,renk=KARB,n=14,m=9,s=(1,.9,1)); top(g,(0,.90,0),.30,renk=KARB,n=14,m=9)
for s in(-1,1): g.torna((s*.17,1.08,0),[(.105,0),(.06,.12),(.001,.21)],8,r=(0,0,-s*.28),doku='duz',renk=KARB); g.torna((s*.168,1.095,.045),[(.06,0),(.001,.14)],6,r=(.12,0,-s*.28),doku='duz',renk=hx(0xffa8bc)); top(g,(s*.105,.95,.265),.038,renk=hx(0x20242c),n=7,m=5); [g.silindir((s*.10,.86+k*.035,.27),(s*.34,.88+k*.07,.24),.008,n=4,doku='koyu') for k in(-1,1)]; g.silindir((s*.33,.45,0),(s*.62,.72,.10),.025,.015,n=5,doku='kabuk')
g.torna((0,.875,.27),[(.045,0),(.001,.20)],7,r=(pi/2,0,0),doku='duz',renk=hx(0xf08020)); g.halka((0,.665,0),.235,.062,16,6,doku='kumas',renk=KIR); g.kutu((.13,.50,.27),(.12,.30,.05),r=(-.1,0,.12),doku='kumas',renk=KIR,pah=.015)
for y in(.30,.46): top(g,(0,y,.385 if y<.4 else .36),.035,renk=hx(0x20242c),n=6,m=4)
g.torna((0,1.14,0),[(.24,0),(.24,.04),(.16,.04),(.15,.24),(.001,.25)],14,doku='duz',renk=hx(0x24356a)); g.torna((0,1.18,0),[(.163,0),(.158,.06)],14,doku='altin'); g.T=T
# fenerli direkler ve ışık ipi
D=[(math.sin(a)*2.02,math.cos(a)*2.02) for a in(.12,1.72,3.30,4.60)]
for x,z in D: g.torna((x,.16,z),[(.09,0),(.05,.08),(.035,1.25),(.08,1.28)],8,doku='metal'); g.torna((x,1.44,z),[(.08,0),(.11,.12),(.08,.26)],6,doku='duz',renk=hx(0xffe08a),mat=1); g.torna((x,1.69,z),[(.14,0),(.05,.10),(.001,.18)],8,doku='altin')
for i in range(4):
    a,b=D[i],D[(i+1)%4]; P=g.ip((a[0],1.42,a[1]),(b[0],1.42,b[1]),sark=.30,r=.012,n=10,doku='koyu'); [top(g,(p[0],p[1]-.05,p[2]),.045,renk=RENK[k%5]*1.1,n=6,m=4,mat=1) for k,p in enumerate(P[1:-1])]
cikis([g],'/home/claude/work/liman3d/yilbasi')
