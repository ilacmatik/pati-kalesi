import bpy,numpy as np,math
AD=['tahta','koyu','tas','siva','kiremit','boyali','kumas','halat','metal','altin','pencere','sandik','cuval','duz','guverte','govde']; SIRA=dict(tahta=3,koyu=2,guverte=4,boyali=4,govde=6)
rng=np.random.default_rng(11); pi=math.pi; A=lambda *v:np.array(v,float)
def hx(h): c=np.array([(h>>16)&255,(h>>8)&255,h&255])/255; return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
BEYAZ=A(1,1,1)
def rot(rx=0,ry=0,rz=0):
    cx,sx,cy,sy,cz,sz=math.cos(rx),math.sin(rx),math.cos(ry),math.sin(ry),math.cos(rz),math.sin(rz); return np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
class Ag:
    def __init__(s,ad): s.ad=ad; s.V=[];s.N=[];s.U=[];s.C=[];s.F=[];s.M=[];s.n=0; s.T=(np.eye(3),A(0,0,0))
    def yer(s,p=(0,0,0),r=(0,0,0),o=1): s.T=(rot(*r)*o,A(*p)); return s
    def ek(s,v,n,uv,f,doku='duz',renk=BEYAZ,mat=0):
        v=np.asarray(v,float);n=np.asarray(n,float);uv=np.asarray(uv,float); R,p=s.T; v=v@R.T+p; n=n@R.T; n/=np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-9); i=AD.index(doku); e=.03; uv=np.clip(uv,0,1)*(1-2*e)+e; u=(i%4+uv[:,0])/4; w=1-(i//4+1-uv[:,1])/4
        s.V.append(v);s.N.append(n);s.U.append(np.stack([u,w],1)); s.C.append(np.broadcast_to(np.asarray(renk,float),v.shape).copy()); s.F.append(np.asarray(f)+s.n); s.M.append(np.full(len(f),mat)); s.n+=len(v)
    # pahlı kutu: kenarları yumuşak görünür
    def kutu(s,c,b,r=(0,0,0),doku='tahta',renk=BEYAZ,pah=.02,mat=0,tam=False,olcek=1.4):
        h=A(*b)/2; ince=min(b)<.06 and pah<.013; pah=0 if ince else min(pah,h.min()*.45); R=rot(*r); V=[];N=[];U=[];id_={}; uz=int(np.argmax(b))
        sn=SIRA.get(doku,1); sq=rng.integers(sn); o0=rng.random()
        for ax in range(3):
            for sg in(1,-1):
                a1,a2=(ax+1)%3,(ax+2)%3
                for q1 in(-1,1):
                    for q2 in(-1,1):
                        v=np.zeros(3); v[ax]=sg*h[ax]; v[a1]=q1*(h[a1]-pah); v[a2]=q2*(h[a2]-pah); n=np.zeros(3); n[ax]=sg; id_[(ax,sg)+tuple(np.sign([v[0],v[1],v[2]]).astype(int))]=len(V); V.append(v);N.append(n)
                        if tam: yu={0:(2,1),1:(0,2),2:(0,1)}[ax]; U.append([.5+.5*np.sign(v[yu[0]]),.5+.5*np.sign(v[yu[1]])])
                        else:
                            k=uz if uz!=ax else a1; m=3-ax-k; uu=(v[k]+h[k])/olcek; W=max(1,2*h[k]/olcek); uu=uu/W; ofs=o0*(1-min(1,2*h[k]/olcek)); ww=(v[m]+h[m])/max(2*h[m],1e-6)
                            if doku in SIRA and 2*h[m]<.55: U.append([ofs+uu*min(1,2*h[k]/olcek),(sq+.08+.84*ww)/sn])
                            else: U.append([ofs+uu*min(1,2*h[k]/olcek),min(1,(v[m]+h[m])/olcek) if 2*h[m]<olcek else ww])
        F=[]
        g=lambda ax,sg,x,y,z:id_[(ax,sg,x,y,z)]
        def dort(a,b_,c_,d):
            nn=np.cross(V[b_]-V[a],V[c_]-V[a]); m=(V[a]+V[b_]+V[c_]+V[d])/4; F.extend([(a,b_,c_),(a,c_,d)] if nn@m>0 else [(a,c_,b_),(a,d,c_)])
        for ax in range(3):
            a1,a2=(ax+1)%3,(ax+2)%3
            for sg in(1,-1):
                q=[]
                for q1,q2 in((-1,-1),(1,-1),(1,1),(-1,1)): t=[0]*3; t[ax]=sg;t[a1]=q1;t[a2]=q2; q.append(g(ax,sg,*t))
                dort(*q)
            if ince: continue
            for s1 in(-1,1):
                for s2 in(-1,1): # ax boyunca kenar
                    def k(e,ek_): t=[0]*3; t[ax]=ek_;t[a1]=s1;t[a2]=s2; return g(a1 if e==0 else a2,s1 if e==0 else s2,*t)
                    dort(k(0,-1),k(0,1),k(1,1),k(1,-1))
        for x in(() if ince else (-1,1)):
            for y in(-1,1):
                for z in(-1,1): a,b_,c_=g(0,x,x,y,z),g(1,y,x,y,z),g(2,z,x,y,z); nn=np.cross(V[b_]-V[a],V[c_]-V[a]); F.append((a,b_,c_) if nn@A(x,y,z)>0 else (a,c_,b_))
        s.ek(np.array(V)@R.T+A(*c),np.array(N)@R.T,U,F,doku,renk,mat)
    # döndürme yüzeyi: (yarıçap,yükseklik) profili
    def torna(s,c,P,n=14,r=(0,0,0),doku='duz',renk=BEYAZ,mat=0,ux=1,uy=1,keskin=True):
        R=rot(*r); P=np.array(P,float)
        for i in range(len(P)-1) if keskin else [None]:
            Q=P[i:i+2] if keskin else P; d=np.diff(Q,axis=0); nr=np.stack([d[:,1],-d[:,0]],1); nr/=np.maximum(np.linalg.norm(nr,axis=1)[:,None],1e-9); nn=np.zeros_like(Q); nn[:-1]+=nr; nn[1:]+=nr; V=[];N=[];U=[];F=[]; L=np.concatenate([[0],np.cumsum(np.linalg.norm(d,axis=1))]); L/=max(L[-1],1e-9)
            for j in range(n+1):
                a=j/n*2*pi; ca,sa=math.sin(a),math.cos(a)
                for k,(rr,y) in enumerate(Q): V.append((ca*rr,y,sa*rr)); N.append((ca*nn[k,0],nn[k,1],sa*nn[k,0])); w=j/n*ux; U.append((abs((w)%2-1) if ux>1 else w,L[k]*uy))
            m=len(Q)
            for j in range(n):
                for k in range(m-1): a=j*m+k; F+=[(a,a+m,a+m+1),(a,a+m+1,a+1)]
            s.ek(np.array(V)@R.T+A(*c),np.array(N)@R.T,U,F,doku,renk,mat)
    def silindir(s,a,b,r1,r2=None,n=8,doku='koyu',renk=BEYAZ,mat=0,kapak=True):
        a,b=A(*a),A(*b); r2=r1 if r2 is None else r2; d=b-a; L=np.linalg.norm(d); y=d/L; x=np.cross(y,[0,0,1.] if abs(y[2])<.9 else [1.,0,0]); x/=np.linalg.norm(x); z=np.cross(x,y); R=np.stack([x,y,z],1); P=[(r1,0),(r2,L)]; P=([(0.0001,0)]+P+[(0.0001,L)]) if kapak else P; V0=s.n; T=s.T; s.T=(T[0]@R,T[0]@a+T[1]); s.torna((0,0,0),P,n,doku=doku,renk=renk,mat=mat); s.T=T
    def halka(s,c,R0,r,n=16,m=6,rot_=(0,0,0),doku='halat',renk=BEYAZ,ay=1):
        if r<.03: n=max(8,round(n*.62)); m=3
        elif r<.05: n=max(10,round(n*.75)); m=4
        R=rot(*rot_);V=[];N=[];U=[];F=[]
        for i in range(n+1):
            a=i/n*2*pi*ay
            for j in range(m+1): f=j/m*2*pi; e=A(math.cos(a),0,math.sin(a)); q=e*math.cos(f)+A(0,math.sin(f),0); V.append(e*R0+q*r);N.append(q);U.append((abs((i/n*R0*9)%2-1),j/m))
        for i in range(n):
            for j in range(m): a=i*(m+1)+j; F+=[(a,a+1,a+m+2),(a,a+m+2,a+m+1)]
        s.ek(np.array(V)@R.T+A(*c),np.array(N)@R.T,U,F,doku,renk)
    def ip(s,a,b,sark=.0,r=.014,n=8,doku='halat',renk=BEYAZ):
        a,b=A(*a),A(*b); P=[a+(b-a)*t-A(0,sark*4*t*(1-t),0) for t in np.linspace(0,1,n+1 if sark else 2)]
        for p,q in zip(P[:-1],P[1:]): s.silindir(p,q,r,n=4,doku=doku,renk=renk,kapak=False)
        return P
    def yuzey(s,fn,nu,nv,doku,renk,mat=2,uv=lambda a,b:(a,b)):
        G=np.array([[fn(i/nu,j/nv) for j in range(nv+1)] for i in range(nu+1)],float); du=np.gradient(G,axis=0);dv=np.gradient(G,axis=1); n=np.cross(du,dv); F=[]
        for i in range(nu):
            for j in range(nv): a=i*(nv+1)+j; F+=[(a,a+nv+1,a+nv+2),(a,a+nv+2,a+1)]
        s.ek(G.reshape(-1,3),n.reshape(-1,3),[uv(i/nu,j/nv) for i in range(nu+1) for j in range(nv+1)],F,doku,renk,mat)
tj=lambda c=BEYAZ,k=.10:c*(1+rng.uniform(-k,k))
CATI=hx(0x5a9cf2)
KIR,MAV,LAC,ALT,KRM=hx(0xd9303a),hx(0x2f6fd6),hx(0x27406e),hx(0xffffff),hx(0xfff3d9)
# ================= RIHTIM =================
r=Ag('rihtim')
for i in range(9): r.kutu((-5.22+i*1.305,-.07,1.93),(1.30,.66,.22),doku='tas',renk=tj(k=.06),pah=.03,olcek=1.5)
for s_ in(-1,1): r.kutu((s_*5.83,-.07,.55),(.22,.66,2.95),doku='tas',pah=.03,olcek=1.5)
r.kutu((0,.02,.5),(11.5,.42,2.7),doku='koyu',renk=BEYAZ*.6)
n=34
for i in range(n): # döşeme: her tahta ayrı, hafif oynak
    x=-5.78+(i+.5)*11.56/n; z=rng.uniform(.1,1.0); w=11.56/n-.022
    for z0,z1 in((-.92,z-.008),(z+.008,2.06)): r.kutu((x,.265+rng.uniform(-.006,.008),(z0+z1)/2),(w,.07,z1-z0),r=(0,0,rng.uniform(-.012,.012)),doku='tahta',renk=tj(k=.14),pah=.014)
for x in np.linspace(-5.7,5.7,9): r.silindir((x,-.5,2.1),(x,.42,2.1),.085,n=8); r.torna((x,.42,2.1),[(.1,0),(.1,.04),(.05,.08),(0.001,.085)],8,doku='duz',renk=KRM)
for px in(-2.6,2.6):
    for i in range(19): z=2.18+i*.375; r.kutu((px+rng.uniform(-.015,.015),.262+rng.uniform(-.006,.006),z),(1.18,.065,.345),r=(0,rng.uniform(-.015,.015),0),doku='tahta',renk=tj(k=.14),pah=.014)
    for i in range(7): r.kutu((px-.92+i*.307,.285,9.2),(.29,.07,1.25),doku='tahta',renk=tj(k=.13),pah=.014)
    for s_ in(-1,1): r.kutu((px+s_*.42,.17,5.6),(.12,.13,7.3),doku='koyu',renk=BEYAZ*.8)
    for i in range(5):
        z=2.6+i*1.6; r.kutu((px,.12,z),(1.3,.12,.12),doku='koyu',renk=BEYAZ*.8)
        for s_ in(-1,1): p=(px+s_*.62,-.55,z); r.silindir(p,(p[0],.62,z),.085,.08,n=9); r.torna((p[0],.62,z),[(.095,0),(.095,.045),(.05,.085),(.001,.09)],9,doku='duz',renk=KRM); r.halka((p[0],.45,z),.092,.02,12,4); r.halka((p[0],.41,z),.092,.02,12,4)
    for s_ in(-1,1):
        x=px+s_*.86; r.silindir((x,-.5,8.75),(x,.3,8.75),.09); r.silindir((x,-.5,9.7),(x,.34,9.7),.09); r.torna((x,.3,9.62),[(.10,0),(.06,.06),(.032,.12),(.028,1.05),(.06,1.09),(.09,1.12)],8,doku='metal'); r.torna((x,1.42,9.62),[(.075,0),(.10,.11),(.075,.20)],8,doku='duz',renk=hx(0xffd97a),mat=1); r.torna((x,1.61,9.62),[(.135,0),(.08,.07),(.02,.13),(.001,.17)],8,doku='metal')
        r.halka((x,.52,8.75),.2,.045,16,5) if s_>0 else None
# deniz feneri
fx,fz=-4.75,.38; r.torna((fx,.28,fz),[(1.12,0),(1.12,.06),(1.0,.42),(.94,.46)],20,doku='tas',ux=4); r.torna((fx,.28,fz),[(1.0,.46),(.80,.50),(.80,.56)],20,doku='tas',renk=BEYAZ*1.05)
R0=lambda y:.80-.30*(y/3.7)**.8
for i in range(5): y0,y1=i*.74,(i+1)*.74; r.torna((fx,.82,fz),[(R0(y0),y0),(R0((y0+y1)/2),(y0+y1)/2),(R0(y1),y1)],22,doku='siva',renk=(KIR if i%2 else BEYAZ*1.02),ux=3,keskin=False); r.halka((fx,.82+y1,fz),R0(y1)+.004,.016,22,4,doku='duz',renk=BEYAZ*.85)
r.torna((fx,4.50,fz),[(.50,0),(.74,.10),(.76,.13),(.76,.20),(.3,.20)],22,doku='altin')
for i in range(12): a=i/12*2*pi; r.silindir((fx+math.sin(a)*.70,4.70,fz+math.cos(a)*.70),(fx+math.sin(a)*.70,5.02,fz+math.cos(a)*.70),.016,n=5,doku='metal')
for y in(4.87,5.02): r.halka((fx,y,fz),.70,.018,24,5,doku='metal')
r.torna((fx,4.70,fz),[(.36,0),(.36,.10)],16,doku='metal'); r.torna((fx,4.80,fz),[(.33,0),(.33,.52)],16,doku='duz',renk=hx(0xffe28a),mat=1)
for i in range(8): a=i/8*2*pi; r.kutu((fx+math.sin(a)*.34,5.06,fz+math.cos(a)*.34),(.035,.54,.035),r=(0,a,0),doku='metal',pah=.008)
r.torna((fx,5.32,fz),[(.50,0),(.50,.05),(.42,.20),(.26,.40),(.10,.54),(.05,.58)],18,doku='kiremit',renk=hx(0xf04a50),ux=2,keskin=False); r.torna((fx,5.88,fz),[(.05,0),(.09,.06),(.05,.13),(.018,.16),(.014,.44),(.001,.5)],10,doku='altin'); r.kutu((fx,6.22,fz),(.34,.03,.03),doku='altin',pah=.006)
# kapı ve pencereler (kapı karaya bakar)
r.kutu((fx,.98,fz-.80),(.50,.86,.14),doku='tas',pah=.03); r.kutu((fx,.95,fz-.86),(.36,.72,.10),doku='koyu',renk=hx(0xd8a27a)*1.2,pah=.02); r.kutu((fx,.44,fz-1.02),(.7,.16,.36),doku='tas',pah=.03)
for y,a in((1.75,.5),(2.55,-.5),(3.35,.4),(2.2,pi),(3.1,pi-.4)): q=R0(y-.82); r.kutu((fx+math.sin(a)*(q-.01),y,fz+math.cos(a)*(q-.01)),(.30,.40,.10),r=(0,a,0),doku='pencere',tam=True,mat=1,pah=.015); r.kutu((fx+math.sin(a)*(q+.02),y-.23,fz+math.cos(a)*(q+.02)),(.38,.06,.14),r=(0,a,0),doku='duz',renk=KRM,pah=.015)
# antrepo
ax,az=4.35,.12; r.kutu((ax,.36,az),(2.72,.18,1.92),doku='tas',pah=.03,olcek=1.5); r.kutu((ax,1.12,az),(2.5,1.42,1.7),doku='siva',pah=.02,olcek=2.6)
for x in(-1.25,-.62,.62,1.25):
    for s_ in(-1,1): r.kutu((ax+x,1.12,az+s_*.85),(.12,1.44,.10),doku='koyu',pah=.02)
for y in(.50,1.78):
    for s_ in(-1,1): r.kutu((ax,y,az+s_*.86),(2.62,.12,.11),doku='koyu',pah=.02); r.kutu((ax+s_*1.26,y,az),(.11,.12,1.75),doku='koyu',pah=.02)
for s_ in(-1,1): # üçgen alın ve çatı
    for k in range(6): w=1.62*(1-k/6)-.05; r.kutu((ax+s_*1.2,1.90+k*.15,az),(.10,.155,max(w,.12)),doku='boyali',renk=KRM*.98,pah=.01)
    E=.66; L=1.22
    for k in range(5): d=.05+k*L/5; [r.kutu((ax-1.49+(h+.5)*2.98/4,2.80-math.sin(E)*(d+L/10)+.012*(4-k),az+s_*(math.cos(E)*(d+L/10))),(2.98/4+.02*(h%2),.055,L/5+.05),r=(s_*(E+.06),0,0),doku='kiremit',renk=CATI*rng.uniform(.92,1.1),pah=.015,olcek=.75) for h in range(4)]
    r.kutu((ax+s_*1.50,2.42,az+.52),(.07,.13,1.34),r=(E,0,0),doku='boyali',renk=KRM,pah=.015); r.kutu((ax+s_*1.50,2.42,az-.52),(.07,.13,1.34),r=(-E,0,0),doku='boyali',renk=KRM,pah=.015)
for i in range(9): r.torna((ax-1.4+i*.35,2.80,az),[(.10,-.17),(.10,.17)],8,r=(0,0,pi/2),doku='kiremit',renk=CATI*.9)
r.kutu((ax,.95,az+.89),(1.10,1.12,.06),doku='koyu',renk=BEYAZ*.8); 
for s_ in(-1,1):
    r.kutu((ax+s_*.26,.93,az+.93),(.50,1.02,.06),doku='guverte',renk=hx(0xf0c090),pah=.015); r.kutu((ax+s_*.26,.93,az+.965),(.09,1.12,.03),r=(0,0,s_*.42),doku='koyu',pah=.008); r.kutu((ax+s_*.26,.50,az+.965),(.48,.08,.03),doku='koyu',pah=.008); r.kutu((ax+s_*.26,1.36,az+.965),(.48,.08,.03),doku='koyu',pah=.008); r.kutu((ax+s_*.94,1.18,az+.88),(.42,.48,.08),doku='pencere',tam=True,mat=1,pah=.015)
    r.kutu((ax+s_*.94,.88,az+.97),(.50,.14,.18),doku='koyu',pah=.02)
    for k in range(5): r.torna((ax+s_*.94-.19+k*.095,.98,az+.98),[(.001,-.04),(.055,.0),(.04,.05),(.001,.07)],6,doku='duz',renk=[hx(0xff6b8a),hx(0xffd23c),hx(0xffffff)][k%3],keskin=False)
r.kutu((ax,.92,az-.88),(.62,1.02,.08),doku='koyu',renk=hx(0xf2c7a0),pah=.02); r.halka((ax,2.12,az+.90),.15,.03,16,5,rot_=(pi/2,0,0),doku='altin'); r.kutu((ax,2.05,az+.90),(.05,.42,.04),doku='altin',pah=.01); r.halka((ax,1.95,az+.90),.15,.028,10,5,rot_=(-pi/2,0,0),doku='altin',ay=.5)
r.kutu((ax-.75,2.95,az-.35),(.30,.62,.30),doku='tas',renk=hx(0xf0b49a),pah=.03); r.kutu((ax-.75,3.27,az-.35),(.38,.08,.38),doku='tas',pah=.02)
# vinç
cx,cz=1.15,1.30; r.torna((cx,.29,cz),[(.55,0),(.55,.10),(.46,.24),(.30,.26)],14,doku='tas',ux=2); r.silindir((cx,.4,cz),(cx,2.95,cz),.13,.10,n=8); r.silindir((cx,2.75,cz-.55),(cx,3.45,cz+2.0),.085,.065,n=8); r.silindir((cx,1.75,cz+.08),(cx,3.02,cz+.95),.05,n=6); r.silindir((cx,2.05,cz-.05),(cx,2.75,cz-.50),.05,n=6)
r.halka((cx+.22,1.35,cz),.30,.03,18,6,rot_=(0,0,pi/2),doku='koyu'); 
for i in range(4): a=i*pi/4; r.silindir((cx+.22,1.35-math.sin(a)*.28,cz-math.cos(a)*.28),(cx+.22,1.35+math.sin(a)*.28,cz+math.cos(a)*.28),.018,n=5)
r.torna((cx,3.45,cz+1.98),[(.09,-.04),(.11,0),(.09,.04)],10,r=(0,0,pi/2),doku='metal'); r.ip((cx,3.42,cz+2.05),(cx,2.02,cz+2.05),r=.016); r.ip((cx+.1,1.5,cz+.1),(cx,3.46,cz+1.9),r=.012); r.kutu((cx,1.55,cz+2.05),(.52,.46,.52),r=(0,.35,0),doku='sandik',tam=True,pah=.025)
for a in range(4): t=.35+pi/4+a*pi/2; r.ip((cx+math.sin(t)*.34,1.78,cz+2.05+math.cos(t)*.34),(cx,2.04,cz+2.05),r=.012)
# yükler
def fici(x,z,y=.30,o=1,yat=0): 
    P=[(.001,0),(.17,0),(.17,.02),(.205,.14),(.215,.26),(.205,.38),(.17,.50),(.17,.52),(.15,.50),(.001,.50)]; R_=(0,0,pi/2) if yat else (0,rng.random()*6,0); r.torna((x,y,z),[(a*o,b*o) for a,b in P],14,r=R_,doku='guverte',renk=tj(k=.08),ux=2)
    for h,q in((.07,.187),(.17,.211),(.35,.211),(.45,.187)):
        if yat: r.halka((x-h*o,y,z),q*o,.014,14,4,rot_=(0,0,pi/2),doku='metal')
        else: r.halka((x,y+h*o,z),q*o,.014,14,4,doku='metal')
def san(x,z,b,y=.30,a=0,k=BEYAZ): r.kutu((x,y+b/2,z),(b,b,b),r=(0,a,0),doku='sandik',renk=k*tj(k=.05),tam=True,pah=.022)
san(-1.15,.02,.58,a=.1);san(-.50,-.18,.50,a=-.15);san(-.86,-.08,.44,y=.88,a=.4,k=hx(0xffe0b8));san(2.35,1.35,.50,a=.2);san(2.05,-.35,.46,a=-.3)
fici(-2.35,.1);fici(-1.95,-.35);fici(-2.45,-.42);fici(2.55,.15);fici(.35,-.42,y=.52,yat=1)
for x,z,a in((.72,.05,.2),(1.02,-.22,1.2),(.84,-.10,2.)): y=.30 if a<2 else .56; r.torna((x,y,z),[(.001,0),(.17,.0),(.235,.09),(.22,.22),(.12,.31),(.05,.33),(.075,.40),(.001,.40)],10,r=(0,a,.0 if a<2 else .1),doku='cuval',renk=tj(k=.06),keskin=False)
for i in range(4): r.halka((-3.25,.33+i*.075,1.45),.24-.012*i,.042,18,5)
for i in range(3): r.halka((3.35,.33+i*.07,1.62),.19,.038,16,5)
# balık sepeti ve ağ askısı
for x,z in((-.15,1.45),(.32,1.62)):
    r.torna((x,.30,z),[(.001,0),(.17,0),(.22,.20),(.235,.22),(.20,.22),(.19,.17),(.001,.16)],12,doku='cuval',renk=hx(0xe0b070)*1.2,ux=2)
    for k in range(6): a=k*1.05; r.torna((x+math.sin(a)*.10,.51,z+math.cos(a)*.10),[(.001,-.12),(.045,-.03),(.05,.03),(.012,.11),(.045,.16)],6,r=(pi/2-.3,a,0),doku='duz',renk=[hx(0x8fd0ee),hx(0x6fb0dc),hx(0xffb27a)][k%3],keskin=False)
for x in(-3.35,-2.55): r.silindir((x,.3,.62),(x,1.42,.62),.04,n=6)
r.silindir((-3.45,1.38,.62),(-2.45,1.38,.62),.035,n=6)
for i in range(9): x=-3.32+i*.095; r.ip((x,1.38,.62),(x+.10*(1 if i%2 else -1),.62,.66),r=.008); 
for y in(.75,.95,1.15): r.ip((-3.38,y,.64),(-2.5,y,.64),sark=.04,r=.008,n=4)
# bayraklar
for x in(-3.2,3.0): r.silindir((x,.28,-.74),(x,2.85,-.74),.05,.035,n=7); r.torna((x,2.85,-.74),[(.001,-.02),(.07,.05),(.001,.13)],8,doku='altin',keskin=False)
P=r.ip((-3.2,2.78,-.74),(3.0,2.78,-.74),sark=.55,r=.012,n=12)
for i in range(11): a=P[i]+(P[i+1]-P[i])*.5; c=[KIR,hx(0xf6c33c),MAV,hx(0x57b648)][i%4]; r.yuzey(lambda u,v:(a[0]+(u-.5)*.36*(1-v),a[1]-.36*v,a[2]+.03*math.sin(u*3)*v),3,3,'kumas',c)
# ================= GEMİLER =================
def gemi(ad,L,W,H,bant,alt,direk=(),yel=KIR,kamara=None,bayrak=KIR,sekil=1.0):
    g=Ag(ad); K=[(0,.80),(.06,.90),(.16,.98),(.30,1.0),(.46,1.0),(.60,.95),(.72,.82),(.82,.63),(.90,.41),(.96,.20),(1,.03)]; z0=-L/2
    ust=lambda t:H*(1+.34*max(0,(t-.45)/.55)**2+.20*max(0,(.28-t)/.28)**2)*sekil
    en=lambda t:np.interp(t,[k[0] for k in K],[k[1] for k in K])*W/2
    PR=[(.0,-.34,.10),(.34,-.30,.45),(.66,-.16,.72),(.86,.02,.88),(.95,.30,.95),(.985,.62,.985),(1.0,1.0,1.0)] # genişlik oranı, yükseklik oranı (su altı eksi), z sıkışma
    def nok(t,k,s_): w,y,_=PR[k]; e=en(t); yy=y*ust(t) if y>0 else y*H; zz=z0+t*L*(.90+.10*max(0,y)); return A(s_*e*w,yy,zz)
    T=np.linspace(0,1,15)
    for s_ in(-1,1):
        for k0,k1,dk,rn in((0,3,'govde',alt),(3,4,'govde',bant[0]),(4,5,'govde',bant[1]),(5,6,'govde',bant[2])):
            G=np.array([[nok(t,k,s_) for k in range(k0,k1+1)] for t in T]); du=np.gradient(G,axis=0);dv=np.gradient(G,axis=1) if k1-k0>1 else np.repeat((G[:,1:]-G[:,:1]),2,1); n_=np.cross(du,dv); n_*=np.sign((n_*A(s_,0,0)).sum(-1).mean()); m=k1-k0+1; F=[]
            for i in range(len(T)-1):
                for j in range(m-1): a=i*m+j; q=[(a,a+m,a+m+1),(a,a+m+1,a+1)]; F+=q
            fa=np.cross(G.reshape(-1,3)[F[0][1]]-G.reshape(-1,3)[F[0][0]],G.reshape(-1,3)[F[0][2]]-G.reshape(-1,3)[F[0][0]]); F=F if fa@A(s_,0,0)>0 else [(a,c,b) for a,b,c in F]
            g.ek(G.reshape(-1,3),n_.reshape(-1,3),[(t,(j/(m-1))*(k1-k0)/4) for t in T for j in range(m)],F,dk,rn)
        # küpeşte: iç yüz ve üst tirizi
        ic=lambda t,y:A(s_*max(en(t)-.055,.004),y,z0+t*L*(.985))
        G=np.array([[nok(t,6,s_)+A(0,.0,0),ic(t,ust(t)),ic(t,ust(t)*.70)] for t in T]); V=G.reshape(-1,3); F=[]; N_=np.tile([[0,1,0],[-s_*.6,.6,0],[-s_,0,0]],(len(T),1))
        for i in range(len(T)-1):
            for j in range(2): a=i*3+j; f=[(a,a+3,a+4),(a,a+4,a+1)]; F+=f if s_<0 else [(p,q2,q1) for p,q1,q2 in f]
        g.ek(V,N_,[(t,j/2) for t in T for j in range(3)],F,'guverte',BEYAZ*.95)
        for t0,t1 in zip(T[:-1],T[1:]): g.silindir(nok(t0,6,s_)+A(-s_*.025,.012,0),nok(t1,6,s_)+A(-s_*.025,.012,0),.032*min(1,L/3.4),n=6,doku='altin' if ad in('kalyon','tuccar') else 'boyali',renk=BEYAZ if ad in('kalyon','tuccar') else bant[2]*1.0,kapak=False)
    # güverte ve kıç aynası
    V=[];F=[]
    for t in T: V+=[(-en(t)+.05,ust(t)*.72,z0+t*L*.985),(en(t)-.05,ust(t)*.72,z0+t*L*.985)]
    for i in range(len(T)-1): a=2*i; F+=[(a,a+2,a+3),(a,a+3,a+1)]
    V=np.array(V); g.ek(V,np.tile([[0,1,0]],(len(V),1)),[(t,s_) for t in T for s_ in(0,1)],F,'guverte')
    q=[nok(0,k,-1) for k in range(7)]+[nok(0,k,1) for k in range(6,-1,-1)]; c=np.mean(q,0); V=np.array([c]+q); F=[(0,i+1,(i+1)%14+1) for i in range(14)]; f=F[2]; nn=np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]]); F=F if nn[2]<0 else [(a,c_,b) for a,b,c_ in F]; g.ek(V,np.tile([[0,0,-1]],(len(V),1)),[(.5+v[0]/W,.5+v[1]/H*.4) for v in V],F,'govde',bant[0])
    g.kutu((0,.12*H,z0-.03),(.05,H*.9,.18),doku='koyu',pah=.01)
    gy=lambda z:ust((z-z0)/L)*.72
    for z,h,w,hy in direk:
        y0=gy(z)-.05; g.silindir((0,y0,z),(0,y0+h,z),.05*L/4,.03*L/4,n=8); g.torna((0,y0+h,z),[(.001,-.01),(.05,.03),(.001,.09)],7,doku='altin',keskin=False); ys=y0+h*.93; g.silindir((-w*.55,ys,z+.05),(w*.55,ys,z+.05),.028,.028,n=6); g.silindir((-w*.52,ys-hy,z+.08),(w*.52,ys-hy,z+.08),.025,n=6)
        for p in range(6): # şişkin yelken, şeritli
            g.yuzey(lambda u,v,p=p:((-.5+(p+u)/6)*w*(1-.05*math.sin(v*pi)),ys-.02-hy*v,z+.08+.30*w*math.sin(v*pi*.93+.12)*(1-((p+u)/3-1)**2*.62)),2,6,'kumas',yel if p%2 else KRM,uv=lambda u,v:(u,v))
        for s_ in(-1,1): e=en(min(max((z-z0)/L-.05,0),1)); g.ip((s_*e*.98,gy(z)/.72,z-.28),(0,y0+h*.9,z),r=.009); g.ip((s_*e*.98,gy(z)/.72,z+.12),(0,y0+h*.9,z),r=.009)
        g.yuzey(lambda u,v:(.02*math.sin(u*7),y0+h+.02+.17*(v)-.02*u,z-.02-.42*u+.0),6,2,'kumas',bayrak)
    if kamara: kamara(g,gy,z0,en,ust)
    return g
def k_kalyon(g,gy,z0,en,ust):
    y=gy(-1.6); g.kutu((0,y+.32,-1.72),(1.16,.66,1.05),doku='tahta',renk=hx(0xf0c49a),pah=.03); g.kutu((0,y+.68,-1.70),(1.32,.08,1.24),doku='guverte',pah=.02)
    for x in(-.40,0,.40): g.kutu((x,y+.36,-2.25),(.26,.30,.05),doku='pencere',tam=True,mat=1,pah=.01)
    for s_ in(-1,1):
        g.kutu((s_*.62,y+.86,-1.70),(.045,.05,1.2),doku='altin',pah=.01)
        for k in range(5): g.silindir((s_*.62,y+.70,-2.24+k*.27),(s_*.62,y+.86,-2.24+k*.27),.016,n=5,doku='altin')
        for k in range(3): t=.42+k*.14; z=z0+t*4.8; x=s_*(en(t)*.955); g.kutu((x,.34,z),(.05,.19,.22),doku='koyu',renk=BEYAZ*.6,pah=.01); g.torna((x+s_*.02,.34,z),[(.045,0),(.05,.10),(.03,.11),(.03,.02)],8,r=(0,0,-s_*pi/2),doku='metal')
        g.torna((s_*.45,y+.72,-2.30),[(.05,0),(.075,.09),(.05,.17),(.001,.24)],7,doku='altin',mat=0)
    g.halka((0,y+1.0,-1.35),.17,.022,14,5,rot_=(pi/2,0,0),doku='koyu'); g.silindir((0,y+.7,-1.30),(0,y+1.0,-1.33),.03,n=6)
    for i in range(4): a=i*pi/4; g.silindir((math.cos(a)*-.23,y+1.0-math.sin(a)*.23,-1.35),(math.cos(a)*.23,y+1.0+math.sin(a)*.23,-1.35),.012,n=4)
    b=ust(1); g.silindir((0,b*.93,2.0),(0,b+.42,3.05),.05,.03,n=7); g.torna((0,b*.98,2.46),[(.001,-.06),(.08,.02),(.06,.12),(.001,.18)],8,r=(1.2,0,0),doku='altin',keskin=False); g.ip((0,b+.40,3.0),(0,gy(.65)+3.2,.65),r=.009)
    g.kutu((.25,gy(-.2)+.12,-.15),(.32,.26,.32),r=(0,.2,0),doku='sandik',tam=True)
def k_balikci(g,gy,z0,en,ust):
    y=gy(-.55); g.kutu((0,y+.33,-.58),(.62,.70,.72),doku='boyali',renk=KRM,pah=.03); g.kutu((0,y+.72,-.56),(.80,.08,.92),doku='boyali',renk=KIR,pah=.025); g.kutu((0,y+.46,-.21),(.46,.28,.04),doku='pencere',tam=True,mat=1,pah=.01)
    for s_ in(-1,1): g.kutu((s_*.31,y+.46,-.55),(.04,.26,.34),doku='pencere',tam=True,mat=1,pah=.01); g.halka((s_*(en(.45)*1.0),.33,-.1+s_*.2),.12,.035,14,5,rot_=(0,0,pi/2),doku='duz',renk=KIR)
    g.silindir((0,y,.30),(0,y+1.45,.30),.035,.022,n=6); g.silindir((0,y+.5,.32),(0,y+1.25,1.15),.022,n=5); g.ip((0,y+1.42,.30),(0,y+1.23,1.12),r=.008); g.ip((0,y+1.42,.30),(0,y+.78,-.55),r=.008); g.yuzey(lambda u,v:(.02*math.sin(u*6),y+1.32+.16*v,.28-.32*u),5,2,'kumas',hx(0xf6c33c))
    g.torna((.0,y+.0,.62),[(.001,0),(.20,0),(.24,.14),(.21,.14),(.20,.09),(.001,.08)],12,doku='cuval',renk=hx(0xe0b070)*1.2)
    for k in range(7): a=k*.9; g.torna((math.sin(a)*.11,y+.15,.62+math.cos(a)*.11),[(.001,-.12),(.045,-.03),(.05,.03),(.012,.11),(.045,.16)],6,r=(pi/2-.3,a,0),doku='duz',renk=[hx(0x8fd0ee),hx(0x6fb0dc),hx(0xffb27a)][k%3],keskin=False)
    g.torna((0,y+.80,-.75),[(.06,0),(.06,.22),(.08,.24),(.08,.30),(.05,.30)],8,doku='metal')
def k_yuk(g,gy,z0,en,ust):
    y=gy(-1.4); g.kutu((0,y+.42,-1.48),(1.02,.88,1.0),doku='boyali',renk=BEYAZ,pah=.03); g.kutu((0,y+.90,-1.46),(1.20,.08,1.20),doku='boyali',renk=KIR,pah=.025); g.kutu((0,y+1.06,-1.50),(.74,.28,.72),doku='boyali',renk=BEYAZ,pah=.03); g.kutu((0,y+1.23,-1.50),(.88,.07,.86),doku='boyali',renk=KIR,pah=.02)
    for x in(-.30,0,.30): g.kutu((x,y+.55,-.97),(.24,.28,.04),doku='pencere',tam=True,mat=1,pah=.01)
    for s_ in(-1,1): g.kutu((s_*.51,y+.55,-1.45),(.04,.28,.5),doku='pencere',tam=True,mat=1,pah=.01)
    for k in range(3): g.torna((0,y+1.26,-1.58),[(.20-.01*k,.27*k),(.19-.01*k,.27*k+.27)],16,doku='siva',renk=[KIR,BEYAZ,KIR][k])
    g.halka((0,y+2.07,-1.58),.175,.028,16,5,doku='metal')
    for x,z,yy,c in((-.33,-.42,0,BEYAZ),(.30,-.45,0,hx(0xbfe08a)),(-.31,.18,0,hx(0x9fc8f5)),(.32,.17,0,BEYAZ),(-.02,-.15,.50,hx(0xffd890)),(.0,.78,0,BEYAZ)): b=.50 if yy==0 else .44; g.kutu((x,gy(z)+yy+b/2,z),(b,b,b),r=(0,rng.uniform(-.12,.12),0),doku='sandik',renk=c,tam=True,pah=.022)
    g.silindir((0,gy(1.25),1.25),(0,gy(1.25)+1.6,1.25),.045,.03,n=7); g.silindir((0,gy(1.25)+.5,1.25),(0,gy(1.25)+1.5,.35),.028,n=6); g.ip((0,gy(1.25)+1.48,.37),(0,gy(1.25)+.75,.37),r=.01); g.yuzey(lambda u,v:(.02*math.sin(u*6),gy(1.25)+1.42+.18*v,1.22-.38*u),5,2,'kumas',MAV)
def k_kucuk(g,gy,z0,en,ust): g.kutu((0,gy(-.8)+.13,-.80),(.42,.26,.40),r=(0,.1,0),doku='sandik',tam=True,pah=.02); g.halka((.0,gy(.75)+.04,.72),.12,.03,14,4); g.kutu((0,gy(-.35)+.12,-.38),(en(.36)*1.8,.05,.18),doku='koyu',pah=.012)
def k_tuccar(g,gy,z0,en,ust):
    y=gy(-1.5); g.kutu((0,y+.30,-1.62),(1.05,.62,.86),doku='tahta',renk=hx(0xe0b0d8),pah=.03); g.kutu((0,y+.64,-1.60),(1.2,.08,1.02),doku='boyali',renk=hx(0x8a3aa0),pah=.02)
    for x in(-.28,.28): g.kutu((x,y+.34,-1.17),(.28,.30,.04),doku='pencere',tam=True,mat=1,pah=.01)
    for x,z,c in((-.28,-.35,BEYAZ),(.28,-.30,hx(0xffd890)),(0,1.15,BEYAZ)): g.kutu((x,gy(z)+.21,z),(.42,.42,.42),r=(0,rng.uniform(-.2,.2),0),doku='sandik',renk=c,tam=True,pah=.02)
W1=BEYAZ
L=[r,gemi('kalyon',4.8,1.42,.86,(hx(0x9a5a30),MAV,hx(0x9a5a30)),hx(0x5a2f18),[(.62,3.6,1.75,1.55),(-.70,3.1,1.5,1.25)],MAV,k_kalyon,MAV),
 gemi('balikci',2.9,1.0,.58,(W1,MAV,KIR),hx(0xa02028),(),KIR,k_balikci),
 gemi('yuk',4.7,1.46,.80,(LAC,LAC,hx(0xf2b93a)),hx(0xb02a26),(),KIR,k_yuk),
 gemi('yelkenli',2.8,.92,.54,(hx(0x2aa198),W1,hx(0x2aa198)),hx(0x145a56),[(.12,2.55,1.2,1.3)],hx(0xf07a1e),k_kucuk,hx(0xf07a1e)),
 gemi('kirmizi',2.7,.92,.54,(KIR,W1,KIR),hx(0x6a1018),[(.05,2.4,1.15,1.2)],KIR,k_kucuk),
 gemi('tuccar',4.4,1.4,.84,(hx(0x7a3a92),hx(0xf2b93a),hx(0x7a3a92)),hx(0x3c1850),[(.5,3.5,1.8,1.6),(-.82,2.8,1.3,1.1)],hx(0x8a3aa8),k_tuccar,hx(0x8a3aa8)),
 gemi('sefer',3.0,1.0,.58,(hx(0xb87a48),W1,KIR),hx(0x5a2f18),[(.12,2.75,1.3,1.45)],KIR,k_kucuk)]
# ================= Blender: gölge pişirme ve çıkış =================
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=48; w=bpy.data.worlds.new('w'); S.world=w; w.light_settings.distance=.75
img=bpy.data.images.load('/home/claude/work/liman3d/atlas.jpg'); MT=[]
for ad in('doku','isik','kumas'):
    m=bpy.data.materials.new(ad); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; t=nt.nodes.new('ShaderNodeTexImage'); t.image=img; nt.links.new(t.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.78; m.use_backface_culling=ad!='kumas'
    if ad=='isik': nt.links.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.55
    MT.append(m)
O_=[]; top=0
for g in L:
    V=np.concatenate(g.V);N=np.concatenate(g.N);U=np.concatenate(g.U);C=np.concatenate(g.C);F=np.concatenate(g.F);M=np.concatenate(g.M); k=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1)>1e-9; F,M=F[k],M[k]
    me=bpy.data.meshes.new(g.ad); me.from_pydata(np.stack([V[:,0],-V[:,2],V[:,1]],1).tolist(),[],F.tolist()); [me.materials.append(m) for m in MT]; me.polygons.foreach_set('material_index',M.astype(np.int32)); l=me.uv_layers.new(name='uv'); l.data.foreach_set('uv',U[F].astype(np.float32).ravel()); me.shade_smooth(); me.normals_split_custom_set_from_vertices(np.stack([N[:,0],-N[:,2],N[:,1]],1).tolist())
    ca=me.color_attributes.new('renk','FLOAT_COLOR','POINT'); me.color_attributes.active_color=ca; o=bpy.data.objects.new(g.ad,me); S.collection.objects.link(o); O_.append((o,C)); top+=len(F); print(g.ad,len(F),'üçgen',len(V),'köşe')
for o,C in O_:
    for q,_ in O_: q.hide_render=q is not o; q.select_set(q is o)
    bpy.context.view_layer.objects.active=o; bpy.ops.object.bake(type='AO',target='VERTEX_COLORS'); ca=o.data.color_attributes['renk']; c=np.zeros(len(o.data.vertices)*4,np.float32); ca.data.foreach_get('color',c); c=c.reshape(-1,4); ao=np.clip(c[:,:1],0,1)**.9; c[:,:3]=np.clip(C*(.56+.46*ao)*1.12,0,1); c[:,3]=1; ca.data.foreach_set('color',c.ravel())
for q,_ in O_: q.hide_render=False; q.select_set(True)
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/work/liman3d/liman.blend')
bpy.ops.export_scene.gltf(filepath='/home/claude/work/liman3d/liman.glb',export_image_format='JPEG',export_vertex_color='ACTIVE',export_yup=True,export_animations=False); print('toplam',top)
