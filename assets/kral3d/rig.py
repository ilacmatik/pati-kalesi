import bpy,numpy as np,math
from mathutils import Matrix,Quaternion,Vector
from yont import *
bpy.ops.wm.read_factory_settings(use_empty=True); C=bpy.context.scene; C.render.fps=24
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); B3=lambda v:Vector((v[0],-v[2],v[1]))
# ---------- iskelet ----------
KM={'kok':((0,0,0),(0,.1,0),None),'kalca':((0,.24,0),(0,.44,0),'kok'),'gogus':((0,.44,0),(0,.78,0),'kalca'),'bas':((0,.80,-.01),(0,1.30,-.01),'gogus'),
 'pel1':((0,.68,-.27),(0,.38,-.36),'gogus'),'pel2':((0,.38,-.36),(0,.07,-.46),'pel1')}
for i in range(4): KM[f'kuy{i+1}']=(tuple(KE[i*4]),tuple(KE[i*4+4]),'kalca' if i==0 else f'kuy{i}')
for s,h in((1,'S'),(-1,'D')):
    m=lambda p:(p[0]*s,p[1],p[2]); K0,K1,K2=KOL; uc=np.array(K2)+(np.array(K2)-np.array(K1))*.7
    KM['kol'+h]=(m(K0),m(K1),'gogus'); KM['on'+h]=(m(K1),m(K2),'kol'+h); KM['el'+h]=(m(K2),m(uc),'on'+h); KM['bacak'+h]=(m((.165,.26,0)),m((.172,.09,0)),'kalca'); KM['ayak'+h]=(m((.172,.09,0)),m((.178,.05,.15)),'bacak'+h); KM['kulak'+h]=(m((.203,1.23,-.02)),m((.262,1.38,-.035)),'bas')
ar=bpy.data.armatures.new('iskelet'); ao=bpy.data.objects.new('Kral',ar); C.collection.objects.link(ao); bpy.context.view_layer.objects.active=ao; bpy.ops.object.mode_set(mode='EDIT')
for k,(a,b,u) in KM.items(): e=ar.edit_bones.new(k); e.head=B3(a); e.tail=B3(b); e.parent=ar.edit_bones[u] if u else None
bpy.ops.object.mode_set(mode='OBJECT'); AD=list(KM)
# ---------- ağırlık ----------
def govdeW(V):
    x,y,z=V.T; W={k:np.zeros(len(V)) for k in AD}; ax=np.abs(x); p=V.copy(); p[:,0]=ax; p=p.astype(np.float32)
    D=np.array([L(p-A(*q)) for q in KE]); ki=D.argmin(0); kuy=ss(.15,.09,D.min(0)-0)*(z<-.25); t=(ki/4.); kal=1-kuy
    for i in range(4): W[f'kuy{i+1}']=kuy*np.clip(1-np.abs(t-(i+.5)),0,1)
    W['kuy1']+=kuy*np.clip(.5-t,0,1); W['kuy4']+=kuy*np.clip(t-3.5,0,1)
    b=ss(.765,.835,y)*kal; ku=b*ss(1.25,1.36,y)*ss(.13,.2,ax); W['bas']+=b-ku
    for s,h in((1,'S'),(-1,'D')): W['kulak'+h]+=ku*(x*s>0)
    kal=kal*(1-ss(.765,.835,y)); dg=np.minimum(np.minimum(el(p,(0,.425,.035),(.315,.335,.285)),el(p,(0,.68,-.005),(.225,.2,.19))),kap(p,(.165,.25,0),(.172,.09,0),.135,.115)); uc_=tuple(np.array(KOL[2])+np.array([.02,-.05,.03])); dk=np.minimum(np.minimum(kap(p,KOL[0],KOL[1],.098,.086),kap(p,KOL[1],KOL[2],.086,.080)),kap(p,KOL[2],uc_,.085,.085)); kolw=ss(-.012,.050,dg-dk)*ss(.20,.275,ax)
    a0,a1,a2=[np.array(q) for q in KOL]; e1=(a2-a0)/np.linalg.norm(a2-a0); u=(p-a0)@e1; l1=(a1-a0)@e1; l2=(a2-a0)@e1; on=ss(l1-.05,l1+.05,u); elw=ss(l2-.05,l2+.02,u)
    for s,h in((1,'S'),(-1,'D')): q=kal*kolw*(x*s>0); W['kol'+h]+=q*(1-on); W['on'+h]+=q*on*(1-elw); W['el'+h]+=q*on*elw
    kal=kal*(1-kolw); bw=kal*ss(.31,.15,y)
    for s,h in((1,'S'),(-1,'D')): q=bw*ss(-.035,.035,x*s); f=ss(.13,.06,y); W['bacak'+h]+=q*(1-f); W['ayak'+h]+=q*f
    kal=kal-bw; g=ss(.36,.54,y); W['gogus']+=kal*g; W['kalca']+=kal*(1-g); return W
def parcaW(V,w):
    W={k:np.zeros(len(V)) for k in AD}
    if w!='pel': W[w][:]=1; return W
    y=V[:,1]; g=ss(.46,.68,y); W['gogus']=g; a=(1-g)*ss(.12,.42,y); W['pel1']=a; W['pel2']=1-g-a; return W
# ---------- ağ ----------
MT={}
def mat(ad,rough,metal=0,renk=None,cift=False):
    t=bpy.data.materials.new(ad); t.use_nodes=True; b=t.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; t.use_backface_culling=not cift
    if renk: b.inputs['Base Color'].default_value=(*renk,1)
    else: q=t.node_tree.nodes.new('ShaderNodeTexImage'); q.image=IMG; t.node_tree.links.new(q.outputs[0],b.inputs['Base Color'])
    MT[ad]=len(MT); return t
from PIL import Image as PI
PI.open('govde.png').resize((1024,1024),PI.LANCZOS).save('doku.jpg',quality=90); IMG=bpy.data.images.load('/home/claude/work/kral3d/doku.jpg')
ms=[mat('kurk',.78),mat('kumas',.85,cift=True),mat('goz',.10),mat('altin',.32,.35,(1.0,.50,.09)),mat('tac',.32,.35,(1.0,.50,.09))]; MAT={'ahsap':'kurk','ciftyuz':'kumas'}
d=np.load('g1.npz'); h=.004; V=d['V'].astype(np.float32); n=np.stack([alan(V+A(*(h if i==j else 0 for j in range(3))))-alan(V-A(*(h if i==j else 0 for j in range(3)))) for i in range(3)],-1); n/=np.maximum(L(n)[:,None],1e-6)
Fg,Ug=d['F'],d['U']; fn=np.cross(V[Fg[:,1]]-V[Fg[:,0]],V[Fg[:,2]]-V[Fg[:,0]]); ter=(fn*n[Fg[:,0]]).sum()<0; print('ters',ter)
if ter: Fg=Fg[:,::-1]; Ug=Ug[:,::-1]
VV=[V.astype(float)];FF=[Fg];UU=[Ug*.78];NN=[n];MM=[np.full(len(d['F']),MT['kurk'])];WW=[govdeW(V.astype(float))]; o=len(V)
for ad,v,f,u,m,w in np.load('parca.npy',allow_pickle=True):
    if ad=='kilic': v=v[f].reshape(-1,3); u=u[f].reshape(-1,2); f=np.arange(len(v)).reshape(-1,3)
    if ad=='pelerin': pass
    fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); q=np.zeros_like(v)
    for i in range(3): np.add.at(q,f[:,i],fn)
    if ad in('yaka','tac','bros','goz'):  # dikişte aynı noktalar aynı normali paylaşsın
        _,ix=np.unique(np.round(v,5),axis=0,return_inverse=True); ix=ix.ravel(); s_=np.zeros((ix.max()+1,3)); np.add.at(s_,ix,q); q=s_[ix]
        c=v.mean(0); 
        if ad in('bros','goz') and ((q*(v-c)).sum()<0): f=f[:,::-1]; q=-q
    q/=np.maximum(np.linalg.norm(q,axis=1)[:,None],1e-9); VV.append(v);FF.append(f+o);UU.append(u[f]);NN.append(q);MM.append(np.full(len(f),MT['tac' if ad=='tac' else MAT.get(m,m)]));WW.append(parcaW(v,w)); o+=len(v)
V=np.concatenate(VV);F=np.concatenate(FF);U=np.concatenate(UU);NR=np.concatenate(NN);M=np.concatenate(MM); W={k:np.concatenate([w[k] for w in WW]) for k in AD}
B=np.stack([V[:,0],-V[:,2],V[:,1]],1); me=bpy.data.meshes.new('kral'); me.from_pydata(B.tolist(),[],F.tolist()); [me.materials.append(t) for t in ms]; me.polygons.foreach_set('material_index',M.astype(np.int32)); l=me.uv_layers.new(name='uv'); l.data.foreach_set('uv',U.astype(np.float32).ravel()); me.shade_smooth(); me.normals_split_custom_set_from_vertices(np.stack([NR[:,0],-NR[:,2],NR[:,1]],1).tolist())
ob=bpy.data.objects.new('kral',me); C.collection.objects.link(ob); ob.parent=ao; md=ob.modifiers.new('a','ARMATURE'); md.object=ao
for k in AD:
    g=ob.vertex_groups.new(name=k); w=W[k]
    for i in np.nonzero(w>.004)[0]: g.add([int(i)],float(w[i]),'REPLACE')
print('üçgen',len(F),'köşe',len(V),'ağırlıksız',int((sum(W.values())<.5).sum()))
# ---------- hareketler: dönüşler modelin kendi eksenlerinde (x sağ, y yukarı, z ön), derece ----------
ao.animation_data_create(); pb=ao.pose.bones
for b in pb: b.rotation_mode='QUATERNION'
def dondur(k,rx=0,ry=0,rz=0):
    q=Quaternion((1,0,0),math.radians(rx))@Quaternion((0,0,1),math.radians(ry))@Quaternion((0,-1,0),math.radians(rz)); r=ar.bones[k].matrix_local.to_quaternion(); pb[k].rotation_quaternion=r.inverted()@q@r
def tasi(y=0,z=0): r=ar.bones['kok'].matrix_local.to_3x3(); pb['kok'].location=r.inverted()@Vector((0,-z,y))
S=lambda t,f=1,p=0:math.sin((t*f+p)*2*math.pi)
def kuyruk(t,g,f=1): [dondur(f'kuy{i+1}',0,g*S(t,f,-i*.12)*(1 if i else .6),0) for i in range(4)]
def dur(t):
    dondur('gogus',1.2*S(t)); dondur('bas',-1.0*S(t,1,.1),5*S(t,.5*2),1.5*S(t)); dondur('kolD',2*S(t),0,13+1.5*S(t)); dondur('kolS',2*S(t),0,-13-1.5*S(t)); dondur('onD',-12); kuyruk(t,13); dondur('pel1',1.5*S(t,1,.2)); dondur('pel2',2*S(t,1,.1)); k=max(0,1-abs(t-.62)/.05)*14; dondur('kulakS',0,0,-k); tasi(.004*S(t))
def yuru(t):
    a=S(t); [ (dondur('bacak'+h,38*a*s),dondur('ayak'+h,-14*a*s+max(0,-a*s)*0)) for s,h in((1,'S'),(-1,'D'))]; dondur('kolS',34*a*-1,0,-14); dondur('kolD',30*a,0,13); dondur('onS',-14); dondur('onD',-22); dondur('kalca',0,6*a,3.5*a); dondur('gogus',4,-9*a,-2*a); dondur('bas',-3+2*S(t,2),4*a,-2.5*a); tasi(.026*abs(a)); kuyruk(t,16); dondur('pel1',9+4*S(t,2)); dondur('pel2',9+6*S(t,2,-.15)); [dondur('kulak'+h,3*S(t,2)) for h in 'SD']
def ara(t,K):
    for (a,x),(b,y) in zip(K[:-1],K[1:]):
        if t<=b: u=(t-a)/(b-a); u=u*u*(3-2*u); return x+(y-x)*u
    return K[-1][1]
def vur(t):
    a=ara(t,[(0,0),(.32,1),(.5,-.9),(.62,-1),(1,0)]); r=ara(t,[(0,0),(.32,-125),(.5,-20),(.62,-5),(1,0)]); dondur('kolD',r,0,ara(t,[(0,6),(.32,22),(.55,-14),(1,6)])); dondur('onD',ara(t,[(0,-12),(.32,-55),(.5,-8),(1,-12)])); dondur('kolS',18*a,0,-10-10*abs(a)); dondur('gogus',ara(t,[(0,0),(.32,-9),(.5,15),(1,0)]),-20*a); dondur('kalca',0,-8*a); dondur('bas',ara(t,[(0,0),(.32,5),(.5,-12),(1,0)]),14*a); dondur('bacakS',-14*max(0,-a)); dondur('bacakD',12*max(0,-a)); kuyruk(t,10); dondur('pel1',10*max(0,-a)); dondur('pel2',14*max(0,-a)); tasi(.0,.05*max(0,-a))
def sevin(t):
    z=abs(S(t,1)); tasi(.16*z); dondur('kolD',-12,0,-74-9*S(t,2)); dondur('kolS',-12,0,74+9*S(t,2)); dondur('onD',0,0,-10); dondur('onS',0,0,10); dondur('elD',0,0,86); dondur('bas',-9+4*z,0,5*S(t,1)); dondur('gogus',-4); [dondur('bacak'+h,-16*z,0,s*-10*z) for s,h in((1,'S'),(-1,'D'))]; kuyruk(t,22,2); dondur('pel1',12*z); dondur('pel2',16*z)
def bayil(t):
    dondur('kok',-84); tasi(.27,.45); dondur('kolD',-20,0,-40); dondur('kolS',-20,0,40); dondur('bacakS',-18,0,8); dondur('bacakD',-12,0,-8); dondur('bas',8+3*S(t),14,0); dondur('kuy1',50); dondur('pel1',-20); dondur('pel2',-10); dondur('gogus',2*S(t))
for ad,fn,n in(('bayil',bayil,48),('dur',dur,60),('yuru',yuru,20),('vur',vur,18),('sevin',sevin,24)):
    ac=bpy.data.actions.new(ad); ao.animation_data.action=ac
    for f in range(0,n+1,2 if n<=24 else 4):
        for b in pb: b.rotation_quaternion=(1,0,0,0); b.location=(0,0,0)
        fn(f/n)
        for b in pb: b.keyframe_insert('rotation_quaternion',frame=f)
        pb['kok'].keyframe_insert('location',frame=f)
    ac.use_fake_user=True
    t=ao.animation_data.nla_tracks.new(); t.name=ad; st=t.strips.new(ad,0,ac); ao.animation_data.action=None
for b in pb: b.rotation_quaternion=(1,0,0,0); b.location=(0,0,0)
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/work/kral3d/kral.blend')
bpy.ops.export_scene.gltf(filepath='/home/claude/work/kral3d/kral.glb',export_animation_mode='NLA_TRACKS',export_image_format='JPEG',export_yup=True,export_skins=True,export_optimize_animation_size=True)
