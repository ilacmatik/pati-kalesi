# hızlı ön izleme: bak.py dosya.blend çıktı.jpg ad1 ad2 ...  (atlas dokusuyla)
import bpy,sys,math,mathutils
f,out,*ad=sys.argv[1:]; bpy.ops.wm.open_mainfile(filepath=f); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=24; S.cycles.use_denoising=True; im=bpy.data.images.load('/home/claude/pati-kalesi/img/3d/atlas.webp')
PALR=dict(k=None,e=(.12,.42,.10),v=(.04,.12,.4),x=(.5,.03,.03))
for m in bpy.data.materials:
    if not m.use_nodes: continue
    n=m.node_tree; b=n.nodes['Principled BSDF']; t=n.nodes.new('ShaderNodeTexImage'); t.image=im; v=n.nodes.new('ShaderNodeVertexColor'); v.layer_name='renk'; x=n.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; src=v.outputs[0]
    p=m.name[2] if m.name.startswith('p_') else ''
    if p=='k':
        s=n.nodes.new('ShaderNodeSeparateColor'); n.links.new(src,s.inputs[0]); L=[]
        for i,c in enumerate(((.80,.27,.05),(.93,.82,.62),(.42,.10,.02))): q=n.nodes.new('ShaderNodeVectorMath'); q.operation='SCALE'; q.inputs[0].default_value=c; n.links.new(s.outputs[i],q.inputs[3]); L.append(q.outputs[0])
        a=n.nodes.new('ShaderNodeVectorMath'); n.links.new(L[0],a.inputs[0]); n.links.new(L[1],a.inputs[1]); d=n.nodes.new('ShaderNodeVectorMath'); n.links.new(a.outputs[0],d.inputs[0]); n.links.new(L[2],d.inputs[1]); src=d.outputs[0]
    elif p in PALR: q=n.nodes.new('ShaderNodeMix'); q.data_type='RGBA'; q.blend_type='MULTIPLY'; q.inputs[0].default_value=1; q.inputs[7].default_value=(*PALR[p],1); n.links.new(src,q.inputs[6]); src=q.outputs[2]
    n.links.new(t.outputs[0],x.inputs[6]); n.links.new(src,x.inputs[7]); n.links.new(x.outputs[2],b.inputs['Base Color'])
    if m.name=='isik': n.links.new(x.outputs[2],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.8
G=[a.split('+') for a in ad]; N=len(G); W=min(N,6); R=math.ceil(N/W)
for o in list(S.objects): o.hide_render=True
for i,a in enumerate(G):
    for k in a: q=bpy.data.objects[k.split('@')[0]].copy(); S.collection.objects.link(q); q.hide_render=False; d=mathutils.Vector([float(u) for u in k.split('@')[1].split(',')]) if '@' in k else mathutils.Vector((0,0,0)); M=mathutils.Matrix.Rotation(.45 if i%2==0 else .12,4,'Z'); q.matrix_world=mathutils.Matrix.Translation((i%W*1.25,0,-(i//W)*2.05))@M@mathutils.Matrix.Translation((d.x,-d.z,d.y))
w=S.world or bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.72,.5,1); w.node_tree.nodes['Background'].inputs[1].default_value=.75
l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN')); l.data.energy=3.2; l.rotation_euler=(.85,.25,.5); S.collection.objects.link(l)
c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(c); S.camera=c; c.data.type='ORTHO'; c.data.ortho_scale=max(W*1.25,R*2.05*1.0); cx,cz=(W-1)*.625,.85-(R-1)*1.025; e=.30; c.location=(cx,-10*math.cos(e),cz+10*math.sin(e)); c.rotation_euler=(pi_:=math.pi/2-e,0,0)
S.render.resolution_x=W*300; S.render.resolution_y=int(R*2.05*240); c.data.ortho_scale=max(W*1.25,R*2.05*.8*W*300/ (W*300)); S.view_settings.view_transform='Standard'; S.render.image_settings.file_format='JPEG'; S.render.filepath=out; bpy.ops.render.render(write_still=True)
