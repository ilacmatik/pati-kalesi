# canlılar: yumuşak birleşen kütlelerden (SDF) tek parça yontulmuş gövde; kürk rengi köşelerde yumuşak geçer
from yapi import *
from skimage import measure
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def Dd(p,q_):
    t=q_[0]
    if t=='e': # merkez, yarıçaplar, dönüş
        c,r=A(*q_[1]),A(*q_[2]); d=p-c
        if len(q_)>3: d=d@rot(*q_[3])
        k0=np.linalg.norm(d/r,axis=-1); k1=np.linalg.norm(d/(r*r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
    a,b,r1,r2=A(*q_[1]),A(*q_[2]),q_[3],q_[4]; y=q_[5] if len(q_)>5 else 1; d=p-a; e=b-a # yuvarlak koni; y: z yönünde yassılık
    if y!=1: d=d/A(1,1,y); e=e/A(1,1,y)
    t=np.clip((d@e)/(e@e),0,1); return (np.linalg.norm(d-t[...,None]*e,axis=-1)-(r1+(r2-r1)*t))*min(1,y)
def alan(p,Q,k):
    f=None
    for q_ in Q:
        kk=k
        if isinstance(q_[-1],dict): kk=q_[-1].get('k',k); neg=q_[-1].get('neg'); q_=q_[:-1]
        else: neg=False
        d=Dd(p,q_)
        if f is None: f=d; continue
        if neg: h=np.clip(.5-.5*(-d-f)/kk*-1,0,1) if False else np.clip(.5+.5*(f+d)/kk*-1,0,1); f=np.maximum(f,-d); continue
        h=np.clip(.5+.5*(d-f)/kk,0,1); f=d*(1-h)+f*h-kk*h*(1-h)
    return f
def yont(g,Q,renk,hedef=1500,k=.06,h=.022,doku='tuy',mat=0,S=.34,boz=None):
    lo=np.min([np.minimum(A(*(q_[1])),A(*(q_[2])) if q_[0]=='k' else A(*q_[1]))-(max(q_[2]) if q_[0]=='e' else max(q_[3],q_[4])) for q_ in Q],0)-.05; hi=np.max([np.maximum(A(*(q_[1])),A(*(q_[2])) if q_[0]=='k' else A(*q_[1]))+(max(q_[2]) if q_[0]=='e' else max(q_[3],q_[4])) for q_ in Q],0)+.05
    X=[np.arange(l,u+h,h) for l,u in zip(lo,hi)]; G=np.stack(np.meshgrid(*X,indexing='ij'),-1); F=lambda p:alan(p,Q,k)+(boz(p) if boz else 0); f=F(G); V,T,_,_=measure.marching_cubes(f,0,spacing=(h,)*3); V=V+A(X[0][0],X[1][0],X[2][0])
    me=bpy.data.meshes.new('t'); me.from_pydata(V.tolist(),[],T.tolist()); o=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(o); m=o.modifiers.new('d','DECIMATE'); m.ratio=min(1,hedef/len(T)); m.use_symmetry=True; m.symmetry_axis='X'; dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg).to_mesh(); e.calc_loop_triangles(); V=np.array([v.co[:] for v in e.vertices]); T=np.array([t.vertices[:] for t in e.loop_triangles]); bpy.data.objects.remove(o)
    ee=.012; N=np.stack([F(V+A(ee,0,0))-F(V-A(ee,0,0)),F(V+A(0,ee,0))-F(V-A(0,ee,0)),F(V+A(0,0,ee))-F(V-A(0,0,ee))],1); N/=np.maximum(np.linalg.norm(N,axis=1)[:,None],1e-9); tn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); ters=(tn*N[T].sum(1)).sum(1)<0; T[ters]=T[ters][:,::-1]
    mir=lambda x:np.abs((x%2)-1); U=np.stack([mir((V[:,0]*(1 if True else 0)+.55*V[:,2])/S),mir((V[:,1]*.8+.75*V[:,2])/S)],1); i=len(g.V); g.ek(V,N,U,T,doku,BEYAZ,mat); g.C[i]=np.asarray(renk(V,N) if callable(renk) else np.broadcast_to(renk,V.shape).copy(),float); return V,N
def kar(*W): # (ağırlık, renk) katmanları sırayla üst üste
    c=np.broadcast_to(A(*W[0]),(1,3)).astype(float)
    for w,r in W[1:]: c=c*(1-w[:,None])+w[:,None]*A(*r)
    return c
A_,C_,K_=A(1,0,0),A(0,1,0),A(0,0,1) # kürk, karın, koyu
# ---- kedi başı ----
BAS=[('e',(0,.985,0),(.365,.315,.325)),('e',(.15,.905,.14),(.18,.15,.17)),('e',(-.15,.905,.14),(.18,.15,.17)),('e',(0,.875,.255),(.115,.085,.10)),('e',(0,1.08,-.05),(.30,.24,.27))]+[('k',(s*.200,1.13,-.01),(s*.300,1.385,-.03),.150,.020,.52,{'k':.035}) for s in(-1,1)]
def basRenk(P,cizgi=1,A0=A_,C0=C_,K0=K_):
    x,y,z=P.T; ax=np.abs(x); agiz=sm(.215,.13,np.sqrt((x/1.25)**2+((y-.862)/.92)**2+((z-.27)/1.0)**2)); alin=sm(.055,.0,ax-(1.14-y)*.12)*sm(.93,1.0,y)*sm(1.16,1.06,y)*sm(.15,.24,z)*.0
    kul=sm(1.17,1.22,y)*sm(-.03,.02,z+.0)*sm(.10,.05,np.abs(ax-(.215+(y-1.17)*.42))*1.5+np.maximum(0,y-1.26)*.5)
    c=kar(A0,(agiz,C0))
    if cizgi: a=sm(.032,.014,np.abs(ax-.0))*sm(1.14,1.18,y)*sm(-.22,-.14,z); b=sm(.030,.012,np.abs(ax-.105))*sm(1.12,1.17,y)*sm(-.18,-.10,z)*sm(.26,.2,z); y1=sum(sm(.024,.010,np.abs(y-.93-d-(ax-.25)*.35)) for d in(-.055,.045))*sm(.25,.30,ax)*sm(.24,.12,z); c=kar(A0,(agiz,C0),(np.clip(a+b,0,1),K0),(np.clip(y1,0,1)*.9,K0)) if True else c
    return c,kul
PEM=hx(0xff9aa8); KOY=hx(0x1a1012)
def yuz(g,eye=PE,o=1,dy=0,kas=None): # göz, burun, ağız, bıyık
    for s in(-1,1):
        R_=(-.10,s*.34,0); c=A(s*.142,.992+dy,.272)
        top(g,c,1,renk=KOY,n=14,m=9,s=(.083,.098,.052),R=R_); top(g,c+A(s*.002,-.002,.012),1,renk=eye*.72,n=14,m=9,s=(.073,.087,.050),R=R_); top(g,c+A(s*.002,-.020,.017),1,renk=eye*1.25,n=12,m=7,s=(.062,.062,.047),R=R_); top(g,c+A(s*.002,-.002,.031),1,renk=KOY,n=10,m=7,s=(.036,.067,.036),R=R_); top(g,c+A(-.022,.036,.060),.020,renk=BEYAZ,n=7,m=5,s=(1,1.1,.5),mat=1); top(g,c+A(.022,-.036,.056),.010,renk=BEYAZ,n=6,m=4,s=(1,1,.5),mat=1)
        P=[c+A(s*(.078*math.cos(t)),.098*math.sin(t)+.004,.036-.022*max(0,math.cos(t))) for t in np.linspace(.15,2.6,6)]; [g.silindir(u,v,.009,n=4,doku='duz',renk=KOY,kapak=False) for u,v in zip(P[:-1],P[1:])]
        [g.ek([(s*.15,.885+q_*.6+dy,.318),(s*.15,.891+q_*.6+dy,.318),(s*.40,.885+q_*2.0+dy,.245)],[(0,0,1)]*3,[(.5,.5)]*3,[(0,1,2)],'duz',BEYAZ,2) for q_ in(-.035,.0,.035)]
        P=[A(0,.892+dy,.352),A(s*.018,.862+dy,.352),A(s*.052,.858+dy,.335),A(s*.072,.878+dy,.318)]; [g.silindir(u,v,.0065,n=4,doku='duz',renk=hx(0x5a2a24),kapak=False) for u,v in zip(P[:-1],P[1:])]
        if kas is not None: g.kutu((s*.145,1.105+dy,.285),(.10,.022,.03),r=(0,s*.3,s*kas),doku='duz',renk=KOY,pah=.008)
    top(g,(0,.915+dy,.350),1,renk=PEM,n=9,m=6,s=(.034,.024,.020))
def kulakIc(g,k=PEM): # pembe kulak içi
    for s in(-1,1): g.ek([(s*.150,1.215,.068),(s*.300,1.195,.056),(s*.297,1.365,.000),(s*.225,1.27,.064)],[(0,.1,1)]*4,[(.5,.5)]*4,[(0,1,3),(1,2,3)] if s>0 else [(0,3,1),(1,3,2)],'duz',k,2)
GOV=[('e',(0,.66,.12),(.12,.10,.115)),('e',(0,.45,0),(.275,.285,.255)),('e',(0,.62,.0),(.20,.19,.18)),('e',(0,.36,.03),(.285,.20,.265))]
def govRenk(P,cizgi=1,A0=A_,C0=C_,K0=K_):
    x,y,z=P.T; kn=sm(.21,.15,np.abs(x)*(1+(y-.45)*.5))*sm(.05,.14,z)*sm(.80,.72,y); c=kar(A0,(kn,C0))
    if cizgi: b=sum(sm(.034,.016,np.abs(y-h+.03*np.sin(np.abs(x)*9))) for h in(.33,.46,.59))*sm(.17,.07,z); c=kar(A0,(kn,C0),(np.clip(b,0,1),K0))
    return c
