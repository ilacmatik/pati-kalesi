# mahalle binalarının ortak kurucuları: ev, kule, tente, tezgâh, baca, bayrak, kubbe
from parca import *
def tek(g): g.M=[np.full(len(m),2) for m in g.M]; return g
from contextlib import contextmanager
@contextmanager
def yerde(g,p=(0,0,0),a=0,o=1,rx=0,rz=0):
    T0=g.T; M=rot(rx,a,rz)*o; g.T=(T0[0]@M,T0[0]@A(*p)+T0[1])
    try: yield
    finally: g.T=T0
def catiP(g,L_,z0,y0,z1,y1,ky=1,doku='kiremit',renk=CATI,x=0,z=0,n=4,m=4,olc=.72):
    # eğimli kiremit yüzeyi: (z0,y0) saçak -> (z1,y1) mahya, x boyunca L_
    l=math.hypot(z1-z0,y1-y0); e=math.atan2(y1-y0,z0-z1)
    for k in range(n):
        t=(k+.5)/n
        for h in range(m): g.kutu((x-L_/2+(h+.5)*L_/m,y0+(y1-y0)*t+.03,z+ky*(z0+(z1-z0)*t+.02)),(L_/m+.012,.055,l/n+.06),r=(ky*(e+.05),0,0),doku=doku,renk=tj(renk,.06),pah=.014,olcek=olc)
def ev(g,w,d,h,duvar='siva',dr=BEYAZ,cati='kiremit',cr=CATI,ah='koyu',ar=BEYAZ,taban='tas',c=(0,0),y0=.18,ry=None,tas=.20,kulak=True,sac=KRM,mah=None,n=4,m=4,caprazlar=True,olc=1.2,ust=True):
    x,z=c; ry=ry or d*.5; 
    if taban: g.kutu((x,y0/2,z),(w+.28,y0,d+.28),doku=taban,pah=.04,olcek=1.5)
    g.kutu((x,y0+h/2,z),(w,h,d),doku=duvar,renk=dr,pah=.02,olcek=olc)
    if ah:
        for sx in(-1,1):
            for sz in(-1,1): g.kutu((x+sx*w/2,y0+h/2,z+sz*d/2),(.13,h+.02,.13),doku=ah,renk=ar,pah=.018)
        for sz in(-1,1): g.kutu((x,y0+h-.05,z+sz*(d/2+.005)),(w+.06,.11,.11),doku=ah,renk=ar,pah=.015)
        for sx in(-1,1): g.kutu((x+sx*(w/2+.005),y0+h-.05,z),(.11,.11,d+.06),doku=ah,renk=ar,pah=.015); caprazlar and g.kutu((x+sx*(w/2+.005),y0+h*.5,z),(.07,.08,d),doku=ah,renk=ar,pah=.012)
    if not ust: return
    Y=y0+h; zs=d/2+tas; e=ry/(d/2); ys=Y-tas*e
    for sx in(-1,1):
        k=5
        for i in range(k): ww=d*(1-(i+.5)/k); g.kutu((x+sx*(w/2-.03),Y+(i+.5)*ry/k,z),(.07,ry/k+.01,max(ww,.12)),doku=duvar,renk=dr,pah=.006)
        for sz in(-1,1): l=math.hypot(zs,Y+ry-ys); g.kutu((x+sx*(w/2+tas-.02),(ys+Y+ry)/2+.02,z+sz*zs/2),(.07,.12,l+.04),r=(sz*math.atan2(Y+ry-ys,zs),0,0),doku='boyali',renk=sac,pah=.012)
        if ah: g.kutu((x+sx*(w/2+.02),Y+ry*.42,z),(.06,ry*.8,.08),doku=ah,renk=ar,pah=.01)
    for sz in(-1,1): catiP(g,w+2*tas,zs,ys,0,Y+ry,sz,cati,cr,x,z,n,m)
    g.silindir((x-w/2-tas-.04,Y+ry+.05,z),(x+w/2+tas+.04,Y+ry+.05,z),.072,n=7,doku='boyali' if mah is None else cati,renk=sac if mah is None else mah)
    if kulak:
        for s in(-1,1): kx=x+s*w*.30; g.silindir((kx,Y+ry-.02,z),(kx+s*.07,Y+ry+.36,z),.16,.012,n=4,doku=cati,renk=cr); g.silindir((kx,Y+ry,z+.07),(kx+s*.06,Y+ry+.28,z+.05),.09,.01,n=4,doku='duz',renk=hx(0xffb8b8))
    return Y+ry
def baca(g,x,z,y,h=.6,b=.28,k='tugla',duman=True): g.kutu((x,y+h/2,z),(b,h,b),doku=k,pah=.02,olcek=.8); g.kutu((x,y+h+.03,z),(b+.09,.07,b+.09),doku='tas',pah=.015); g.torna((x,y+h+.05,z),[(b*.28,0),(b*.24,.13),(b*.2,.13)],8,doku='siva',renk=hx(0xd88a60))
def tente(g,x,y,z,w,d=.6,k=KIR,k2=KRM,a=0,n=6,dus=.24,direk=0):
    with yerde(g,(x,y,z),a):
        for i in range(n):
            x0=-w/2+i*w/n; kk=k if i%2==0 else k2; g.yuzey(lambda u,v:(x0+u*w/n,-dus*v**1.15+.02*math.sin(v*pi),d*v),2,3,'kumas',kk); g.yuzey(lambda u,v:(x0+u*w/n,-dus-.0-(.05+.07*math.sin(u*pi))*v,d+.005),4,1,'kumas',kk)
        g.silindir((-w/2-.03,.01,0),(w/2+.03,.01,0),.022,n=5,doku='tahta'); g.silindir((-w/2-.03,-dus,d),(w/2+.03,-dus,d),.02,n=5,doku='tahta')
        if direk:
            for s in(-1,1): g.silindir((s*(w/2-.04),-dus,d),(s*(w/2-.04),-dus-direk,d),.03,n=6,doku='boyali',renk=KRM)
def kuleY(g,x,z,r,h,duvar='tas',dr=BEYAZ,cati=CATI,ch=1.0,n=16,y0=0,bant=None,alem=True,ux=4,r2=None):
    r2=r2 or r*.92; g.torna((x,y0,z),[(r*1.12,0),(r*1.12,.10),(r,.16)],n,doku='tas',ux=ux); g.torna((x,y0,z),[(r,.14),((r+r2)/2,h/2),(r2,h)],n,doku=duvar,renk=dr,ux=ux,keskin=False)
    g.torna((x,y0+h,z),[(r2,-.04),(r2*1.22,.05),(r2*1.22,.13)],n,doku='boyali',renk=KRM); g.torna((x,y0+h+.10,z),[(r2*1.34,0),(r2*1.10,ch*.13),(r2*.68,ch*.42),(r2*.30,ch*.74),(.04,ch)],n,doku='kiremit',renk=cati,ux=3,keskin=False)
    if bant is not None: g.halka((x,y0+h*.62,z),(r+r2)/2+.01,.035,n,4,doku='boyali',renk=bant)
    if alem: g.torna((x,y0+h+.08+ch,z),[(.05,0),(.08,.05),(.045,.11),(.014,.13),(.010,.30),(.001,.34)],8,doku='altin')
def kubbe(g,c,r,k=CATI,n=20,o=1.,dilim=8,doku='kiremit',alem=True):
    g.torna(c,[(r*math.cos(a),r*o*math.sin(a)) for a in np.linspace(0,pi/2-.02,8)],n,doku=doku,renk=k,ux=4,keskin=False); g.halka(c,r+.01,.045,n,5,doku='altin')
    for i in range(dilim):
        a=i/dilim*2*pi+.2; P=[A(*c)+A(math.sin(a)*(r+.01)*math.cos(e),(r+.01)*o*math.sin(e),math.cos(a)*(r+.01)*math.cos(e)) for e in np.linspace(.03,1.45,5)]; [g.silindir(u,v,.02,n=4,doku='altin',kapak=False) for u,v in zip(P[:-1],P[1:])]
    if alem: x,y,z=c; g.torna((x,y+r*o-.02,z),[(.09,0),(.12,.08),(.06,.16),(.02,.19),(.015,.38),(.001,.42)],9,doku='altin')
def bayrakD(g,x,z,y,h,k=KIR,w=.42,yy=.28,a=0): g.silindir((x,y,z),(x,y+h,z),.028,.02,n=6,doku='boyali',renk=KRM); top(g,(x,y+h+.03,z),.05,'altin',n=7,m=5); g.yuzey(lambda u,v:(x+math.cos(a)*(.02+w*u),y+h-.03-yy*v-.03*u,z-math.sin(a)*(.02+w*u)+.05*math.sin(u*6)*u),6,3,'kumas',k)
def kemerK(g,p,w=.6,h=.8,a=0,k=hx(0xe09a62),cer='tas',ck=BEYAZ): # kemerli kapı, yüzü +z
    with yerde(g,p,a):
        r=w/2; g.kutu((0,(h-r)/2,0),(w,h-r,.10),doku='koyu',renk=k*1.15,pah=.012); g.torna((0,h-r,-.05),[(r,0),(r,.10),(.001,.10)],16,r=(pi/2,0,0),doku='koyu',renk=k*1.15); g.halka((0,h-r,.03),r+.05,.055,12,5,rot_=(-pi/2,0,0),doku=cer,renk=ck,ay=.5)
        for s in(-1,1): g.kutu((s*(r+.05),(h-r)/2,.03),(.11,h-r,.13),doku=cer,renk=ck,pah=.015)
        g.kutu((0,(h)/2,.058),(.025,h*.92,.012),doku='metal',pah=0); [g.kutu((0,y,.06),(w*.86,.04,.015),doku='metal',pah=0) for y in(h*.2,h*.6)]; [top(g,(s*.07,h*.42,.08),.028,'altin',n=6,m=4) for s in(-1,1)]; g.kutu((0,.03,.18),(w+.3,.08,.26),doku='tas',pah=.02)
def tomruk(g,a,b,r=.13): g.silindir(a,b,r,r*.96,n=9,doku='kabuk',kapak=False); a,b=A(*a),A(*b); d=(b-a)/np.linalg.norm(b-a); [g.silindir(p-u*.005,p+u*.012,r*.93,n=9,doku='halat',renk=hx(0xffe6bc)*1.1) for p,u in((a,-d),(b,d))]
def tabela(g,p,a=0,w=.7,h=.34,cizim=None):
    with yerde(g,p,a): g.kutu((0,0,0),(w,h,.05),doku='tahta',pah=.02); g.kutu((0,h/2,.0),(w+.06,.05,.08),doku='koyu',pah=.01); cizim and cizim(g)
