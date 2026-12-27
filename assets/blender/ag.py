import bpy,numpy as np,math
AD=['tahta','koyu','tas','siva','kiremit','boyali','kumas','halat','metal','altin','pencere','sandik','cuval','duz','guverte','govde','yaprak','kabuk','kaya','kum','palm','nilufer','yosun','tuy','saman','cini','tugla','parke','toprak','orgu','celik','kristal']; SIRA=dict(tahta=3,koyu=2,guverte=4,boyali=4,govde=6)
rng=np.random.default_rng(11); pi=math.pi; A=lambda *v:np.array(v,float)
def hx(h): c=np.array([(h>>16)&255,(h>>8)&255,h&255])/255; return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
BEYAZ=A(1,1,1)
# çağa göre oyunda boyanan parçalar: PAL_* renk yerine verilir (w duvar, W koyu dokulu duvar, t kuşak, r çatı, f bayrak, d kapı, b demir)
# k: kürk (köşe rengi ağırlık tutar: kürk, açık karın, koyu çizgi); e göz, v yelek, x ikinci kumaş
PAL_AD='wWtrfdbkevx'; PW,PWW,PT,PR,PF,PD,PB_,_k,PE,PV,PX=[A(-(i+1),1,0) for i in range(11)]; KURK=10
def rot(rx=0,ry=0,rz=0):
    cx,sx,cy,sy,cz,sz=math.cos(rx),math.sin(rx),math.cos(ry),math.sin(ry),math.cos(rz),math.sin(rz); return np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
class Ag:
    def __init__(s,ad): s.ad=ad; s.V=[];s.N=[];s.U=[];s.C=[];s.F=[];s.M=[];s.n=0; s.T=(np.eye(3),A(0,0,0))
    def yer(s,p=(0,0,0),r=(0,0,0),o=1): s.T=(rot(*r)*o,A(*p)); return s
    def ek(s,v,n,uv,f,doku='duz',renk=BEYAZ,mat=0):
        v=np.asarray(v,float);n=np.asarray(n,float);uv=np.asarray(uv,float); R,p=s.T; v=v@R.T+p; n=n@R.T; n/=np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-9); i=AD.index(doku); e=.03; uv=np.clip(uv,0,1)*(1-2*e)+e; u=(i%4+uv[:,0])/4; w=1-(i//4+1-uv[:,1])/8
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
# ================= Blender: gölge pişirme ve çıkış =================
def cikis(L,dosya):
  bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=48; w=bpy.data.worlds.new('w'); S.world=w; w.light_settings.distance=.75
  MT=[]
  for ad in('doku','isik','kumas')+(tuple('p_'+c+str(i) for i,c in enumerate(PAL_AD)) if any((np.concatenate(g.C)[:,0]<0).any() or (np.concatenate(g.M)>2).any() for g in L) else ()):
      m=bpy.data.materials.new(ad); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.78; m.use_backface_culling=ad!='kumas'
      pass
      MT.append(m)
  O_=[]; top=0
  for g in L:
      V=np.concatenate(g.V);N=np.concatenate(g.N);U=np.concatenate(g.U);C=np.concatenate(g.C);F=np.concatenate(g.F);M=np.concatenate(g.M); k=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1)>1e-9; F,M=F[k],M[k]
      pq=C[:,0]<0
      if pq.any(): ix=np.zeros(len(C),int); ix[pq]=np.round(-C[pq,0]/C[pq,1]).astype(int); C[pq]=C[pq,1:2]; fi=ix[F[:,0]]; M=np.where(fi>0,2+fi,M)
      me=bpy.data.meshes.new(g.ad); me.from_pydata(np.stack([V[:,0],-V[:,2],V[:,1]],1).tolist(),[],F.tolist()); [me.materials.append(m) for m in MT]; me.polygons.foreach_set('material_index',M.astype(np.int32)); l=me.uv_layers.new(name='uv'); l.data.foreach_set('uv',U[F].astype(np.float32).ravel()); me.shade_smooth(); me.normals_split_custom_set_from_vertices(np.stack([N[:,0],-N[:,2],N[:,1]],1).tolist())
      ca=me.color_attributes.new('renk','FLOAT_COLOR','POINT'); me.color_attributes.active_color=ca; o=bpy.data.objects.new(g.ad,me); S.collection.objects.link(o); O_.append((o,C)); top+=len(F); print(g.ad,len(F),'üçgen',len(V),'köşe')
  for o,C in O_:
      for q,_ in O_: q.hide_render=q is not o; q.select_set(q is o)
      bpy.context.view_layer.objects.active=o; bpy.ops.object.bake(type='AO',target='VERTEX_COLORS'); ca=o.data.color_attributes['renk']; c=np.zeros(len(o.data.vertices)*4,np.float32); ca.data.foreach_get('color',c); c=c.reshape(-1,4); ao=np.clip(c[:,:1],0,1)**.9; c[:,:3]=np.clip(C*(.56+.46*ao)*1.12,0,1); c[:,3]=1; ca.data.foreach_set('color',c.ravel())
  for q,_ in O_: q.hide_render=False; q.select_set(True)
  bpy.ops.wm.save_as_mainfile(filepath=dosya+'.blend')
  bpy.ops.export_scene.gltf(filepath=dosya+'.glb',export_image_format='NONE',export_vertex_color='ACTIVE',export_yup=True,export_animations=False); print('toplam',top)
