# v190: yuvarlak müze galerisi: yün kaplı duvar, altın kaideler, içi aydınlık vitrinler, tavanda ışık halkası, parlak ahşap zemin
from canli import *
q=np.random.default_rng(77); L=[]
def yeni(ad): g=Ag(ad); L.append(g); return g
N=17; DA=2*pi/N; R=7.9; HT=5.3 # 17 bölme: 1 kapı (açı 0, +z), 16 vitrin; iki vitrinin arası (açı pi) tam karşı
YUN,YUN2,ALT1,ALT2,KOYU,AHS=hx(0xb49a86),hx(0x9c8470),hx(0xfff0c0),hx(0xf0c078),hx(0x2a1a12),hx(0xc07a44)
ENDER=[1]*6+[2]*5+[3]*3+[4]*2; ARKA={1:hx(0x2c5a4a),2:hx(0x284a86),3:hx(0x86243a),4:hx(0x4a2480)}
def aci(i): return pi-(1 if i%2 else -1)*DA*((7-(i>>1))+.5) # i: eserin sırası; çiftler sağda, en değerliler tam karşıda
P=lambda a,r,y=0:(math.sin(a)*r,y,math.cos(a)*r)
# ışık: tavandaki halka ile vitrinlerin sızdırdığı aydınlık köşe rengine işlenir
VA=[aci(i) for i in range(16)]
def isikla(g,i0,taban=.30,hal=1.0,vit=.75):
    V=np.concatenate(g.V); C=np.concatenate(g.C); X=V[i0:]; r=np.hypot(X[:,0],X[:,2]); a=np.arctan2(X[:,0],X[:,2]); y=X[:,1]
    l=taban+hal*np.exp(-((HT-y)/1.0)**2*1.0)*sm(5.0,7.0,r)
    for v in VA: d=np.angle(np.exp(1j*(a-v)))*7.5; l=l+vit*np.exp(-(d/.85)**2)*np.exp(-((y-1.55)/1.25)**2)*sm(3.0,6.6,r)
    C[i0:]=np.clip(C[i0:]*np.clip(l,0,1.25)[:,None]*A(1.06,1.0,.90),0,1); g.C=[C]; g.V=[V]
def yuz_(g,fn,nu,nv,doku,renk,mat=0,uv=None,ic=(0,2.6,0)): # yüzü salonun içine bakan yüzey
    e=1e-3; p=A(*fn(.5,.5)); n=np.cross(A(*fn(.5+e,.5))-p,A(*fn(.5,.5+e))-p); f=fn if n@(A(*ic)-p)>0 else (lambda u,v:fn(1-u,v)); g.yuzey(f,nu,nv,doku,renk,mat,**({'uv':uv} if uv else {}))
def basla(g): return sum(len(v) for v in g.V)
g=yeni('mz_salon'); i0=basla(g)
def yay(a0,a1,r0,y0,r1,y1,doku,renk,nu=5,nv=8,dal=0,ters=False,mat=0): # içe bakan kavisli duvar parçası
    f=lambda u,v:(lambda a,r,y:(math.sin(a)*r,y,math.cos(a)*r))(a1+(a0-a1)*u if ters else a0+(a1-a0)*u,r0+(r1-r0)*v-dal*math.sin(u*pi)*(1+.3*math.sin(v*17)),y0+(y1-y0)*v)
    yuz_(g,f,nu,nv,doku,renk,mat)
for k in range(N): # duvar panoları (bölme araları): k. pano kapıdan başlayarak (k+.5)*DA açısında
    a=(k+.5)*DA; w=DA*.27
    yay(a-w,a+w,R-.18,1.30,R-.34,HT,'tuy',tj(YUN,.05),5,9,.05)
    yuz_(g,lambda u,v:(lambda b,r:(math.sin(b)*r,1.32*v,math.cos(b)*r))(a+(2*u-1)*DA*(.40-.13*v),R-.52+.30*v),4,5,'altin',ALT1,0) # eğik altın levha
    if k not in(0,N-1) and k!=N//2: # çerçeveli çizim
        with yerde(g,P(a,R-.36,2.45),a+pi):
            g.kutu((0,0,0),(.92,1.12,.05),doku='duz',renk=hx(0xb8a48e),pah=.012); g.kutu((0,0,.028),(.70,.90,.02),doku='duz',renk=hx(0xfff4dc),pah=0,mat=1); z=.045; c=[hx(0xd8662a),hx(0x3a6fa8),hx(0x8a4a9a),hx(0x3f8a5a)][k%4]
            m=k%5
            if m==0: [top(g,(x*1.25,y*1.25,z),1,renk=c,n=9,m=5,s=(rx*1.25,ry*1.25,.008)) for x,y,rx,ry in((0,-.07,.13,.10),(-.14,.07,.045,.06),(-.05,.14,.045,.065),(.05,.14,.045,.065),(.14,.07,.045,.06))]
            elif m==1: top(g,(.03,0,z),1,renk=c,n=12,m=6,s=(.20,.12,.008)); g.ek([(-.14,0,z+.006),(-.30,.12,z+.006),(-.30,-.12,z+.006)],[(0,0,1)]*3,[(.5,.5)]*3,[(0,1,2)],'duz',c,2); top(g,(.13,.03,z+.008),.018,renk=KOYU,n=6,m=4)
            elif m==2: top(g,(0,-.03,z),1,renk=c,n=14,m=6,s=(.20,.17,.008)); [g.ek([(s*.06,.10,z+.006),(s*.19,.04,z+.006),(s*.17,.27,z+.006)],[(0,0,1)]*3,[(.5,.5)]*3,[(0,1,2)],'duz',c,2) for s in(-1,1)]; [top(g,(s*.075,0,z+.010),.022,renk=KOYU,n=6,m=4) for s in(-1,1)]; top(g,(0,-.07,z+.010),.016,renk=hx(0xff9aa8),n=6,m=4)
            elif m==3: top(g,(0,-.02,z),1,renk=c,n=14,m=6,s=(.19,.19,.008)); [g.halka((0,-.02,z+.006),r,.010,14,3,rot_=(pi/2,0,0),doku='duz',renk=c*1.6) for r in(.07,.12)]; g.ip((.15,-.12,z),(.27,-.30,z),.03,.010,5,'duz',c)
            else: g.kutu((0,-.10,z),(.30,.24,.01),doku='duz',renk=c,pah=0); [g.kutu((x,.07,z),(.08,.10,.01),doku='duz',renk=c,pah=0) for x in(-.11,0,.11)]; g.kutu((0,-.15,z+.008),(.10,.14,.008),doku='duz',renk=KOYU,pah=0)
for i in range(16): # vitrinler
    a=aci(i); w=DA*.23; e=ENDER[i]; bu=ALT1 if i%3 else ALT2
    with yerde(g,P(a,R,0),a+pi): # yerel: +z salona bakar
        # altın kaide: üstte çıkık, dibe doğru daralan yontma gövde
        W,D=1.42,1.05; T=[(-W/2,1.26,D),(W/2,1.26,D),(W/2,1.26,-.1),(-W/2,1.26,-.1)]; B=[(-W/2+.18,0,D-.34),(W/2-.18,0,D-.34),(W/2-.18,0,-.1),(-W/2+.18,0,-.1)]
        def yz(p0,p1,p2,p3,n,c): g.yuzey(lambda u,v:tuple((A(*p0)*(1-u)+A(*p1)*u)*(1-v)+(A(*p3)*(1-u)+A(*p2)*u)*v),3,5,'altin',c,0)
        yz(B[0],B[1],T[1],T[0],0,bu); yz(B[1],B[2],T[2],T[1],0,bu*.6); yz(B[3],B[0],T[0],T[3],0,bu*.6)
        g.kutu((0,1.29,D/2-.03),(W+.04,.07,D+.06),doku='altin',renk=ALT1,pah=.015); g.kutu((0,1.335,D/2-.08),(W-.16,.03,D-.12),doku='kumas',renk=ARKA[e]*1.5,pah=0)
        # eğik künye levhası
        g.kutu((0,1.20,D+.10),(.78,.30,.05),r=(-.75,0,0),doku='duz',renk=hx(0xf0e4d2),pah=.012)
        # niş: koyu renkli arka, aydınlık tavan
        g.kutu((0,2.35,.06),(W-.06,2.1,.04),doku='kumas',renk=ARKA[e],pah=0,olcek=2)
        [g.kutu((s*(W/2-.02),2.35,.34),(.05,2.1,.60),doku='tuy',renk=YUN2,pah=.0) for s in(-1,1)]
        # yün kaplı çıkıntı ve altındaki ışık
        g.kutu((0,3.40,.52),(W-.10,.05,.92),doku='duz',renk=hx(0xfff6e0),pah=0,mat=1)
        yv=lambda u,v:(-W/2-.03+(W+.06)*u,3.42+(HT-3.42)*v,1.05-.32*v+.03*math.sin(u*pi)); g.yuzey(yv,4,8,'tuy',tj(YUN,.05),0)
        [g.yuzey(lambda u,v,s=s:(s*(W/2+.03),3.42+(HT-3.42)*v,(1.05-.32*v)*(1-u if s<0 else u)*1.0),3,8,'tuy',YUN2,2) for s in(-1,1)]
        [g.kutu((t*.69,2.36,1.0),(.022,2.06,.022),doku='duz',renk=hx(0x40362e),pah=0) for t in(-1,1)] # cam çıtası
        g.kutu((0,3.415,1.0),(W+.05,.06,.08),doku='altin',renk=ALT2,pah=.01)
# kapı bölmesi
with yerde(g,P(0,R-.25,0),pi):
    g.kutu((0,1.75,0),(1.9,3.5,.10),doku='koyu',renk=hx(0xffb47a),pah=.02,olcek=1.6); [g.kutu((s*.98,1.8,.05),(.16,3.6,.20),doku='altin',pah=.02) for s in(-1,1)]; g.kutu((0,3.62,.05),(2.2,.18,.24),doku='altin',pah=.03); g.kutu((0,1.75,.06),(.03,3.4,.02),doku='duz',renk=KOYU,pah=0); [g.kutu((s*.46,y,.07),(.64,1.2,.03),doku='koyu',renk=hx(0xe09a62),pah=.015) for s in(-1,1) for y in(.95,2.55)]; [top(g,(s*.12,1.7,.13),.055,'altin',n=8,m=6) for s in(-1,1)]
    g.yuzey(lambda u,v:(-1.1+2.2*u,3.7+(HT-3.7)*v,.12),4,6,'tuy',YUN,0)
# tam karşıda büyük altın pati madalyonu
with yerde(g,P(pi,R-.42,2.75),0):
    g.torna((0,0,0),[(.66,0),(.63,.07),(.55,.07),(.53,.03),(.001,.03)],30,r=(pi/2,0,0),doku='altin'); [top(g,(x*2.1,y*2.1,.05),1,'altin',hx(0xfff0b8),9,6,s=(rx*2.1,ry*2.1,.05)) for x,y,rx,ry in((0,-.05,.10,.08),(-.11,.05,.035,.045),(-.04,.105,.035,.05),(.04,.105,.035,.05),(.11,.05,.035,.045))]
# süpürgelik gölgesi ile tavan: kubbe ve halka
isikla(g,i0)
i1=basla(g); RT=6.75
g.yuzey(lambda u,v:(lambda a,r:(math.sin(a)*r,HT+.10+1.25*(1-(r/RT)**2),math.cos(a)*r))(-u*2*pi,RT*(1-v*.985)),40,9,'tuy',YUN,0,uv=lambda u,v:(abs((u*10)%2-1),v))
V=np.concatenate(g.V); C=np.concatenate(g.C); r=np.hypot(V[i1:,0],V[i1:,2]); C[i1:]*=(.26+.95*np.exp(-((RT-r)/.75)**2))[:,None]*A(1.06,.98,.86); g.V=[V]; g.C=[np.clip(C,0,1)]
yuz_(g,lambda u,v:(lambda a,r:(math.sin(a)*r,HT+.10+.10*v,math.cos(a)*r))(-u*2*pi,RT+.55*v),40,2,'duz',hx(0xffd48a),1) # ışık halkası
yuz_(g,lambda u,v:(lambda a,r:(math.sin(a)*r,HT-.02+.0*v,math.cos(a)*r))(-u*2*pi,RT+.28+1.0*v),40,1,'tuy',YUN*.8,0)
g.torna((0,HT-.05,0),[(RT+.30,.14),(RT+.30,0)],40,doku='altin',renk=ALT1)
# zemin: ışınsal ahşap dilimler, ortada göbek
g=yeni('mz_zemin'); M=N*2; Z=hx(0xc07434)
for k in range(M):
    a0,a1=k*2*pi/M,(k+1)*2*pi/M; c=tj(Z,.10); d=.002
    for r0,r1 in((1.32,4.3),(4.33,7.75)):
        cc=c*(1 if r0<2 else q.uniform(.86,1.10)); yuz_(g,lambda u,v:(lambda a,r:(math.sin(a)*r,0,math.cos(a)*r))(a0+d*4/r0+(a1-a0-d*8/r0)*v,r1+(r0-r1)*u),4,2,'govde',cc,0,uv=lambda u,v,h=q.integers(6):(u,(h+.1+.8*v)/6))
g.torna((0,.004,0),[(1.27,0),(1.12,0)],40,doku='altin',renk=ALT2); g.torna((0,.004,0),[(1.10,0),(.001,0)],34,doku='koyu',renk=hx(0xd89a68))
[g.torna((x*2.6,.008,-y*2.6),[(1,0),(.001,0)],16,doku='altin',renk=ALT1) if 0 else g.ek([(x*2.6+math.cos(t)*rx*2.6,.010,-y*2.6-math.sin(t)*ry*2.6) for t in np.linspace(0,2*pi,17)[:-1]]+[(x*2.6,.010,-y*2.6)],[(0,1,0)]*17,[(.5+.4*math.cos(t),.5+.4*math.sin(t)) for t in np.linspace(0,2*pi,17)[:-1]]+[(.5,.5)],[(16,j,(j+1)%16) for j in range(16)],'altin',ALT1) for x,y,rx,ry in((0,-.05,.11,.09),(-.12,.05,.038,.05),(-.043,.115,.038,.053),(.043,.115,.038,.053),(.12,.05,.038,.05))]
# zemindeki yansıma: duvarın bulanık, ters kopyası (saydam zeminin altından görünür)
g=yeni('mz_yansi'); nu,nv=N*8,12
def yr(u,v): a=u*2*pi; r=R-.75; return (math.sin(a)*r,-.02-5.2*v,math.cos(a)*r)
i0=basla(g); yuz_(g,yr,nu,nv,'duz',BEYAZ,1,uv=lambda u,v:(.5,.5)); X=np.concatenate(g.V); C=np.concatenate(g.C); a=np.arctan2(X[:,0],X[:,2]); y=-X[:,1]; l=np.zeros((len(X),3))
for v in VA: d=np.angle(np.exp(1j*(a-v)))*7.2; l+=np.exp(-(d/.55)**2)[:,None]*(np.exp(-((y-2.3)/.95)**2)[:,None]*A(1,.93,.78)*1.1)
l+=(np.exp(-((y-.7)/.75)**2)*.62)[:,None]*A(1,.62,.20); l+=(np.exp(-((y-5.2)/.5)**2)*.6)[:,None]*A(1,.72,.35); g.C=[np.clip(l,0,1)]
g=yeni('mz_yildiz'); PP=[(math.sin(i*pi/5)*(.12 if i%2==0 else .052),math.cos(i*pi/5)*(.12 if i%2==0 else .052)) for i in range(10)]; g.ek([(0,0,.035)]+[(x,y,0) for x,y in PP],[(0,0,1)]*11,[(.5,.5)]*11,[(0,1+(i+1)%10,1+i) for i in range(10)],'altin',BEYAZ,2)
if __name__=='__main__': cikis(L,'/home/claude/work/liman3d/muze')
