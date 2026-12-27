# ortak parçalar: kaya, yaprak kümesi, fıçı, sandık, balık, çiçek, saz, palmiye, kedi
from ag import *
KRM=hx(0xfff3d9); KIR=hx(0xd9303a); MAV=hx(0x2f6fd6); CATI=hx(0x5a9cf2); SARI=hx(0xf6c33c); YES=hx(0x57b648); TUR=hx(0xf07a1e); LAC=hx(0x27406e)
def kure(n,m): return [(math.sin(j/m*pi)*math.cos(i/n*2*pi),math.cos(j/m*pi),math.sin(j/m*pi)*math.sin(i/n*2*pi)) for i in range(n+1) for j in range(m+1)]
def yuzler(n,m):
    F=[]
    for i in range(n):
        for j in range(m): a=i*(m+1)+j; F+=[(a,a+m+2,a+1),(a,a+m+1,a+m+2)]
    return F
def kaya(g,c,r,s=(1,.75,1),renk=BEYAZ,yos=0,n=11,m=6,q=None):
    q=q or rng; P=q.normal(size=(15,3)); P/=np.linalg.norm(P,axis=1)[:,None]; D=q.uniform(.72,.98,15); v=np.array(kure(n,m)); k=(v@P.T); R=np.min(np.where(k>.05,D/np.maximum(k,.05),9),axis=1); R=np.minimum(R,1.12); v=v*R[:,None]*r*A(*s); f=np.array(yuzler(n,m)); T=v[f]; nn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); L=np.linalg.norm(nn,axis=1); ok=L>1e-6; T,nn=T[ok],nn[ok]/L[ok][:,None]; c0=T.mean(1); flip=(nn*c0).sum(1)<0; T[flip]=T[flip][:,::-1]; nn[flip]*=-1
    V=T.reshape(-1,3); N_=np.repeat(nn,3,0)*.72+V/np.linalg.norm(V,axis=1)[:,None]*.28; ax=np.argmax(np.abs(np.repeat(nn,3,0)),1); uv=np.where((ax==1)[:,None],V[:,[0,2]],np.where((ax==0)[:,None],V[:,[2,1]],V[:,[0,1]]))/(2.4*r)+.5
    ust=np.clip((np.repeat(nn,3,0)[:,1]-.45)*2.2,0,1)[:,None]*yos; C=renk*(1-ust)+ust*hx(0x8fc04a)*1.1; o=len(g.V); g.ek(V+A(*c),N_,uv,np.arange(len(V)).reshape(-1,3),'kaya',BEYAZ); g.C[o]=C*(.92+.16*q.random())
KUC=[1.]
def top(g,c,r,doku='duz',renk=BEYAZ,n=12,m=8,mat=0,s=(1,1,1),R=(0,0,0),boz=None):
    n=max(5,round(n*KUC[0])); m=max(3,round(m*KUC[0]))
    v=np.array(kure(n,m)); s=A(*s); k=boz(v) if boz else 1; p=v*s*r*(k[:,None] if boz else 1); nn=v/s; M=rot(*R); g.ek(p@M.T+A(*c),nn@M.T,[(abs((i/n*3)%2-1),j/m) for i in range(n+1) for j in range(m+1)],[(a,c_,b) for a,b,c_ in [(x,z,y) for x,y,z in yuzler(n,m)]],doku,renk,mat)
# yaprak topu: dokulu iç gövde + dışa taşan yaprakçıklar
def yaprakTopu(g,c,r,k0,k1,q,yap=26,s=(1,.86,1),merkez=None,n=9,m=6,L=.17):
    f=q.random(4)*6; boz=lambda v:1+.09*np.sin(v[:,0]*5+f[0])*np.sin(v[:,1]*5+f[1])+.07*np.sin(v[:,2]*7+f[2]); v=np.array(kure(n,m)); p=v*A(*s)*r*boz(v)[:,None]; o=len(g.V); g.ek(p+A(*c),v,[(abs((i*.5)%2-1),abs((j/3)%2-1)) for i in range(n+1) for j in range(m+1)],yuzler(n,m),'yaprak',BEYAZ,2); t=np.clip(v[:,1]*.5+.5,0,1)[:,None]**1.2; g.C[o]=k0*(1-t)+k1*t
    V=[];N_=[];C=[];F=[];U=[]
    for i in range(yap):
        d=q.normal(size=3); d[1]=abs(d[1])*.9-.25 if i%4 else d[1]; d/=np.linalg.norm(d); a=d*A(*s)*r*.97+A(*c); t1=np.cross(d,q.normal(size=3)); t1/=np.linalg.norm(t1); y=d*.62+t1*.78; y/=np.linalg.norm(y); x=np.cross(y,d); x/=np.linalg.norm(x); l=L*q.uniform(.8,1.35)*(.7+r*.4); w=l*.30; b=len(V); V+=[a-y*.03,a+y*l*.5+x*w,a+y*l,a+y*l*.5-x*w]; nn=d*.9+A(0,.25,0); N_+=[nn]*4; tt=np.clip(d[1]*.5+.55,0,1); cc=(k0*(1-tt)+k1*tt)*q.uniform(.95,1.3); C+=[cc]*4; F+=[(b,b+1,b+2),(b,b+2,b+3)]; U+=[(.42,.40),(.5,.44),(.55,.55),(.44,.5)]
    o=len(g.V); g.ek(V,N_,U,F,'yosun',BEYAZ,2); g.C[o]=np.array(C)
def agacG(ad,sd,k0,k1,boy=1.,meyve=None,cicek=None):
    q=np.random.default_rng(sd); g=Ag(ad); e=q.uniform(-.12,.12,2); P=[A(0,-.05,0),A(e[0]*.5,.5,e[1]*.5),A(e[0],1.1*boy,e[1]),A(e[0]*.6,1.75*boy,e[1]*.6)]; Rr=[.27,.17,.145,.10]
    for i in range(3): g.silindir(P[i],P[i+1],Rr[i],Rr[i+1],n=8,doku='kabuk',mat=2,kapak=False)
    for i in range(5): a=i*1.26+q.random()*.5; g.silindir((math.cos(a)*.34,-.03,math.sin(a)*.34),(math.cos(a)*.08,.34,math.sin(a)*.08),.05,.09,n=5,doku='kabuk',mat=2,kapak=False)
    for a in(.4,2.6,4.5): g.silindir(P[2]-A(0,.15,0),P[2]+A(math.cos(a)*.55,.55*boy,math.sin(a)*.55),.075,.04,n=5,doku='kabuk',mat=2,kapak=False)
    B=[(0,2.05*boy,0,.92),(.62,1.75*boy,.22,.66),(-.58,1.82*boy,.30,.68),(.05,1.70*boy,-.62,.66),(.12,1.72*boy,.66,.60),(.10,2.72*boy,.02,.62)]
    for i,(x,y,z,r) in enumerate(B): t=.0 if i<5 else .35; yaprakTopu(g,(x+q.uniform(-.1,.1),y+q.uniform(-.08,.08),z+q.uniform(-.1,.1)),r*q.uniform(.94,1.08),k0*(1-t)+k1*t,k1*(1+t*.25),q,30 if i in(0,5) else 20)
    for i in range(13 if meyve is not None or cicek is not None else 0):
        x,y,z,r=B[i%6]; d=q.normal(size=3); d[1]=abs(d[1])*.6; d/=np.linalg.norm(d); p=A(x,y,z)+d*A(1,.86,1)*r*1.04
        if meyve is not None: top(g,p,.095,renk=meyve,n=6,m=4,mat=2)
        else:
            for k in range(3): top(g,p+q.normal(size=3)*.09,.08,renk=cicek*q.uniform(.95,1.05),n=5,m=3,mat=2)
    return g
def caliG(ad,sd,k0,k1,cic):
    q=np.random.default_rng(sd); g=Ag(ad)
    for i,(x,z,r) in enumerate(((0,0,.42),(.36,.08,.30),(-.34,.10,.31),(.04,.30,.27),(.02,-.24,.28))): yaprakTopu(g,(x,r*.72,z),r*q.uniform(.92,1.1),k0,k1,q,14 if i else 22,n=8,m=5,L=.15)
    for i in range(9): a=q.random()*6.3; d=q.uniform(.1,.5); top(g,(math.cos(a)*d,.60-d*.55+q.random()*.05,math.sin(a)*d),.055,renk=cic,n=5,m=3,mat=2)
    return g
def cicek(g,x,z,y=0,b=.3,k=SARI): g.silindir((x,y,z),(x+.02,y+b,z),.012,n=4,doku='yosun',renk=hx(0x5fae3c),kapak=False); [g.kutu((x+.02+math.cos(a)*.05,y+b,z+math.sin(a)*.05),(.075,.02,.045),r=(0,-a,0),doku='duz',renk=k,pah=0) for a in np.arange(5)*1.256]; top(g,(x+.02,y+b+.012,z),.028,renk=SARI if k is not SARI else TUR,n=5,m=3)
def ot(g,x,z,n=7,b=.34,k=hx(0x7cc23e),q=None,y=0):
    q=q or rng; V=[];F=[];N_=[]
    for i in range(n): a=q.random()*6.3; e=q.uniform(.1,.55); d=A(math.cos(a),0,math.sin(a)); p=d*q.uniform(0,.09); s=A(-d[2],0,d[0])*.022; h=b*q.uniform(.6,1.2); o=len(V); V+=[p-s,p+s,p+d*h*e*.45+A(0,h*.6,0)+s*.7,p+d*h*e*.45+A(0,h*.6,0)-s*.7,p+d*h*e+A(0,h,0)]; F+=[(o,o+1,o+2),(o,o+2,o+3),(o+3,o+2,o+4)]; N_+=[A(0,1,0)+d*.4]*5
    o=len(g.V); g.ek(np.array(V)+A(x,y,z),N_,[(.5,v[1]/b*.8) for v in V],F,'palm',k,2); g.C[o]=k*np.clip(.55+.75*np.array([v[1]/b for v in V]),0,1.35)[:,None]
def sazlik(g,x,z,q,n=6,b=1.):
    ot(g,x,z,9,.95*b,hx(0x79b13c),q)
    for i in range(n//2): a=q.random()*6.3; e=q.uniform(.05,.2); p=A(x+math.cos(a)*e,0,z+math.sin(a)*e); t=p+A(math.cos(a)*.12,b*q.uniform(.95,1.3),math.sin(a)*.12); g.ip(p,t,r=.014,doku='yosun',renk=hx(0x6fa53a)); g.silindir(t-A(0,.10,0),t+A(0,.16,0),.048,n=6,doku='kabuk',renk=hx(0xd08a50)); g.ip(t+A(0,.16,0),t+A(0,.27,0),r=.008,doku='halat')
def nilufer(g,x,z,r,q,cic=None):
    a0=q.random()*6.3; V=[(x,.055,z)]; n=14; U=[(.5,.5)]
    for i in range(n+1): a=a0+.28+i/n*(2*pi-.56); V.append((x+math.cos(a)*r,.05+.03*(i%2),z+math.sin(a)*r)); U.append((.5+.46*math.cos(a),.5+.46*math.sin(a)))
    g.ek(V,[(0,1,0)]*len(V),U,[(0,i+2,i+1) for i in range(n)],'nilufer',hx(0x8fce52)*q.uniform(.85,1.12),2)
    if cic is not None:
        for kat,(m,e,h) in enumerate(((7,.18,.12),(5,.11,.18))):
            for i in range(m): a=i/m*2*pi+kat*.4; p=A(math.cos(a),0,math.sin(a)); s=A(-p[2],0,p[0])*.05; c=A(x,.08,z); g.ek([c,c+p*e*.6+s+A(0,h*.45,0),c+p*e+A(0,h,0),c+p*e*.6-s+A(0,h*.45,0)],[(0,1,0)]*4,[(.5,.5)]*4,[(0,1,2),(0,2,3)],'duz',cic*(1 if kat else .92),2)
        top(g,(x,.13,z),.05,renk=SARI,n=6,m=4)
def palmiye(g,x,z,y,h,q,eg=.5):
    a0=q.random()*6.3; d=A(math.cos(a0),0,math.sin(a0))*eg; P=[A(x,y-.1,z)+d*(t**1.8)+A(0,h*t,0) for t in np.linspace(0,1,9)]
    for i in range(8): r=.17-.075*i/8; g.silindir(P[i],P[i+1],r*.86,r*1.08,n=8,doku='kabuk',renk=hx(0xf0cfa0)*(1.12 if i%2 else .95),mat=2,kapak=False)
    T=P[-1]
    for i in range(3): a=i*2.1; top(g,T+A(math.cos(a)*.13,-.12,math.sin(a)*.13),.10,'kabuk',hx(0xb07848),7,5,2)
    for i in range(10):
        a=i/10*2*pi+q.uniform(-.15,.15); u=A(math.cos(a),0,math.sin(a)); s=A(-u[2],0,u[0]); L=1.18*q.uniform(.88,1.1)*(1 if i%2 else .84); kal=.42 if i%2 else .75; V=[];N_=[];U=[];F=[]; m=7
        orta=lambda t:T+u*L*t+A(0,kal*.75*t-1.25*t*t*(.62 if i%2 else .55),0)
        for k in range(m):
            t0,t1=k/m,(k+1)/m; w=.30*math.sin(min(1,(t0+.12)*1.0)*pi*.86+.22); p0,p1=orta(t0),orta(t1)
            for sg in(-1,1): o=len(V); uc=(p0+p1)/2+s*sg*w+u*.17-A(0,.09+w*.30,0); V+=[p0,p1,uc]; N_+=[A(0,1,0)+s*sg*.35]*3; U+=[(t0,.5),(t1,.5),((t0+t1)/2,.95 if sg>0 else .05)]; F.append((o,o+1,o+2))
        o=len(g.V); g.ek(V,N_,U,F,'palm',BEYAZ,2); g.C[o]=np.repeat([hx(0x5fb53a)*(.85+.45*(1-k/m))*q.uniform(.92,1.08) for k in range(m) for _ in(0,1)],3,0)
def fici(g,x,z,y=0,o=1,renk=BEYAZ,ic=None):
    P=[(.001,0),(.17,0),(.17,.02),(.205,.14),(.215,.26),(.205,.38),(.17,.50),(.17,.52),(.15,.50),(.15,.46),(.001,.46)]; g.torna((x,y,z),[(a*o,b*o) for a,b in P],12,r=(0,rng.random()*6,0),doku='guverte',renk=renk*tj(k=.06),ux=2)
    for h,q in((.09,.19),(.42,.19)): g.halka((x,y+h*o,z),q*o,.014,14,4,doku='metal')
    if ic is not None: g.torna((x,y+.48*o,z),[(.15*o,0),(.001,.03)],10,doku='duz',renk=ic)
def balik(g,p,r=(0,0,0),k=hx(0x8fd0ee),o=1):
    T0=g.T; M=rot(*r); g.T=(T0[0]@M*o,T0[0]@A(*p)+T0[1]); top(g,(0,0,0),.1,renk=k,n=8,m=5,s=(.55,.8,1.5)); g.ek([(0,0,-.13),(0,.10,-.25),(0,.0,-.20),(0,-.10,-.25)],[(1,0,0)]*4,[(.5,.5)]*4,[(0,1,2),(0,2,3)],'duz',k*.85,2); g.ek([(0,.07,.04),(0,.13,-.04),(0,.05,-.09)],[(1,0,0)]*3,[(.5,.5)]*3,[(0,1,2)],'duz',k*.8,2)
    for s in(-1,1): top(g,(s*.045,.02,.095),.022,renk=BEYAZ,n=5,m=3); top(g,(s*.057,.022,.10),.012,renk=BEYAZ*.03,n=5,m=3)
    g.T=T0
def sandikci(g,x,z,b,y=0,a=0,k=BEYAZ): g.kutu((x,y+b/2,z),(b,b,b),r=(0,a,0),doku='sandik',renk=k*tj(k=.05),tam=True,pah=.02)
def pencere(g,p,a=0,w=.3,h=.36,k=KRM,cicekli=False):
    d=A(math.sin(a),0,math.cos(a)); s=A(d[2],0,-d[0]); p=A(*p); g.kutu(p,(w,h,.07),r=(0,a,0),doku='pencere',tam=True,mat=1,pah=.01); g.kutu(p+d*.025+A(0,h/2+.03,0),(w+.12,.06,.09),r=(0,a,0),doku='boyali',renk=k,pah=.012); g.kutu(p+d*.045+A(0,-h/2-.03,0),(w+.12,.06,.13),r=(0,a,0),doku='boyali',renk=k,pah=.012)
    if cicekli:
        g.kutu(p+d*.11+A(0,-h/2-.02,0),(w+.06,.11,.13),r=(0,a,0),doku='koyu',pah=.015)
        for i in range(4): top(g,p+d*.11+s*((i-1.5)*.09)+A(0,-h/2+.07,0),.052,renk=[hx(0xff6b8a),SARI,BEYAZ,hx(0xff9a4a)][i%4],n=6,m=4)
def kapiK(g,p,a=0,w=.46,h=.78,k=hx(0xe09a62),cer='boyali',ck=KRM):
    d=A(math.sin(a),0,math.cos(a)); s=A(d[2],0,-d[0]); p=A(*p); g.kutu(p+A(0,h/2,0),(w+.14,h+.08,.08),r=(0,a,0),doku=cer,renk=ck,pah=.02); g.kutu(p+d*.03+A(0,h/2-.01,0),(w,h-.02,.08),r=(0,a,0),doku='koyu',renk=k*1.1,pah=.015); top(g,p+d*.085+s*w*.3+A(0,h*.48,0),.032,'altin',n=6,m=4)
    for y in(.22,.78): g.kutu(p+d*.075+A(0,h*y,0),(w*.9,.045,.02),r=(0,a,0),doku='metal',pah=0)
def halkaCan(g,p,a=0,R=.14):
    g.halka(p,R,.042,16,6,rot_=(pi/2,0,a),doku='duz',renk=KIR)
def kedicik(g,p,a,k,ust=hx(0x3b6fd0),o=1): # sandaldaki balıkçı kedi
    T0=g.T; M=rot(0,a,0); g.T=(T0[0]@M*o,T0[0]@A(*p)+T0[1]); top(g,(0,.17,0),.17,'kumas',ust,10,7,s=(1,1.1,.92)); top(g,(0,.46,.02),.19,'tuy',k,12,8,s=(1.05,.95,.98)); top(g,(0,.40,.17),.085,'tuy',BEYAZ,8,6,s=(1.35,.8,.7)); top(g,(0,.435,.235),.024,renk=hx(0xff8fa0),n=6,m=4)
    for s in(-1,1): top(g,(s*.078,.49,.165),.04,renk=BEYAZ,n=7,m=5); top(g,(s*.080,.488,.187),.028,renk=BEYAZ*.02,n=6,m=4); top(g,(s*.072,.50,.212),.008,renk=BEYAZ,n=4,m=3); g.silindir((s*.12,.56,0),(s*.175,.70,-.01),.062,.008,n=5,doku='tuy',renk=k); g.silindir((s*.15,.26,.02),(s*.13,.16,.21),.05,.055,n=6,doku='kumas',renk=ust); top(g,(s*.12,.155,.23),.055,'tuy',k,7,5)
    g.torna((0,.575,-.01),[(.27,-.03),(.29,-.015),(.17,.02),(.155,.10),(.10,.145),(.001,.15)],14,doku='saman',ux=2,keskin=False); g.halka((0,.60,-.01),.165,.018,14,4,doku='duz',renk=KIR); g.T=T0

def yuzUV(T,nn,S,q): # her üçgene baktığı eksene göre doku yeri: uzama olmaz
    ax=np.argmax(np.abs(nn),1); uv=np.zeros((len(T),3,2))
    for i,(t,a) in enumerate(zip(T,ax)): p=t[:,[0,2]] if a==1 else (t[:,[2,1]] if a==0 else t[:,[0,1]]); p=p/S; p=p-p.min(0); b=np.maximum(p.max(0),1e-6); uv[i]=p/np.maximum(b,1)+q.random(2)*np.maximum(0,1-b)
    return uv.reshape(-1,2)
def yuzey3(g,V,F,renkF,doku,S,q,duzluk=.6,yumusak=None):
    # V köşe, F üçgen; renkF(merkez,normal)->(renk,doku adı); düz yüzlü çizim
    V=np.array(V);F=np.array(F);T=V[F];nn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);L=np.linalg.norm(nn,axis=1);ok=L>1e-7;F,T,nn=F[ok],T[ok],nn[ok]/L[ok][:,None]
    fl=nn[:,1]<0; T[fl]=T[fl][:,::-1]; F[fl]=F[fl][:,::-1]; nn[fl]*=-1
    vn=np.zeros_like(V); [np.add.at(vn,F[:,k],nn) for k in range(3)]; vn/=np.maximum(np.linalg.norm(vn,axis=1)[:,None],1e-9)
    D={}; 
    for i in range(len(F)): r,dk=renkF(T[i].mean(0),nn[i]); D.setdefault(dk,[]).append((i,r))
    for dk,I in D.items(): ii=[i for i,_ in I]; t=T[ii]; o=len(g.V); g.ek(t.reshape(-1,3),(np.repeat(nn[ii],3,0)*duzluk+vn[F[ii]].reshape(-1,3)*(1-duzluk)),yuzUV(t,nn[ii],S,q),np.arange(len(ii)*3).reshape(-1,3),dk,BEYAZ,0); g.C[o]=np.repeat(np.array([r for _,r in I]),3,0)
