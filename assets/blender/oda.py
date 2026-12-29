# oda.py X.blend out.jpg ad... : perspektif, oyun açısından bakış (kam yükseklik, uzaklık ENV)
import os,sys; s=open('/home/claude/work/liman3d/bak.py').read(); i=s.index("G=[a.split('+')"); exec(s[:i])
K=[float(v) for v in os.environ.get('KAM','0,15,17,0,0,-1,34').split(',')]
for o in list(S.objects): o.hide_render=True
for k in ad: n,*r=k.split('@'); q=bpy.data.objects[n]; q=q.copy(); S.collection.objects.link(q); q.hide_render=False; v=[float(u) for u in r[0].split(',')] if r else [0,0,0]; q.location=(v[0],-v[2],v[1]); q.rotation_euler=(0,0,v[3] if len(v)>3 else 0); 
w=S.world or bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.40,.6,1); w.node_tree.nodes['Background'].inputs[1].default_value=float(os.environ.get('AMB','.6'))
l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN')); l.data.energy=2.6; l.rotation_euler=(.7,.25,.5); S.collection.objects.link(l)
c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(c); S.camera=c; c.data.sensor_fit='VERTICAL'; c.data.angle=math.radians(K[6]); c.location=(K[0],-K[2],K[1]); d=mathutils.Vector((K[3],-K[5],K[4]))-c.location; c.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
en,bo=[int(v) for v in os.environ.get('BOY','430,760').split(',')]; S.render.resolution_x=en; S.render.resolution_y=bo; S.view_settings.view_transform='Standard'; S.render.image_settings.file_format='JPEG'; S.render.filepath=out; bpy.ops.render.render(write_still=True)
