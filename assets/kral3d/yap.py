# 1. adım: gövdeyi hafiflet, UV aç; pelerin, taç, kılıç, göz, bıyık kur; hepsini npz olarak yaz
import bpy,numpy as np,math
from yont import *
def yukle(v,f,ad='g'):
    m=bpy.data.meshes.new(ad); m.from_pydata(np.asarray(v,float).tolist(),[],np.asarray(f).tolist()); o=bpy.data.objects.new(ad,m); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o
    for q in bpy.data.objects: q.select_set(q is o)
    return o
bpy.ops.wm.read_factory_settings(use_empty=True); d=np.load('govde.npz'); o=yukle(d['v'],d['f'])
m=o.modifiers.new('d','DECIMATE'); m.ratio=11000/len(d['f']); m.use_symmetry=True; m.symmetry_axis='X'; bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.quads_convert_to_tris(); bpy.ops.uv.smart_project(angle_limit=1.0,island_margin=.004,area_weight=0); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.object.mode_set(mode='OBJECT')
me=o.data; V=np.array([q.co[:] for q in me.vertices],np.float32); F=np.array([p.vertices[:] for p in me.polygons]); U=np.array([q.uv[:] for q in me.uv_layers.active.data],np.float32).reshape(-1,3,2); print('gövde',V.shape,F.shape)
np.savez('g1.npz',V=V,F=F,U=U)
