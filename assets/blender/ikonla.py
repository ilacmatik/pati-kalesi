# ikonla.py X.blend hedef_klasor onek ad=dosya[,ad2..]@kam... : saydam zeminli 320 px simge
import os,sys; s=open('/home/claude/work/liman3d/bak.py').read(); i=s.index("G=[a.split('+')"); sys.argv=[sys.argv[0],sys.argv[1],'/tmp/x.jpg']+sys.argv[2:]; exec(s[:i])
hed=sys.argv[3]; S.render.film_transparent=True; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.resolution_x=S.render.resolution_y=360; S.view_settings.view_transform='Standard'
w=S.world or bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.80,.9,1); w.node_tree.nodes['Background'].inputs[1].default_value=.75
l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN')); l.data.energy=3.2; l.rotation_euler=(.7,.25,.5); S.collection.objects.link(l)
c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(c); S.camera=c; c.data.angle=math.radians(24)
from PIL import Image
for it in sys.argv[4:]:
    ads,dos=it.split('='); 
    for o in S.objects:
        if o.type=='MESH': o.hide_render=True
    P=[]
    for a in ads.split(','):
        n,*r=a.split('@'); o=bpy.data.objects[n]; o.hide_render=False; v=[float(u) for u in r[0].split('/')] if r else [0,0,0]; o.location=(v[0],-v[2],v[1]); bpy.context.view_layer.update(); P+=[o.matrix_world@mathutils.Vector(b) for b in o.bound_box]
    lo=mathutils.Vector([min(p[k] for p in P) for k in range(3)]); hi=mathutils.Vector([max(p[k] for p in P) for k in range(3)]); m=(lo+hi)/2; R=(hi-lo).length/2; d=mathutils.Vector((.35,-1,.38)).normalized(); c.location=m+d*R/math.sin(math.radians(12))*1.0; c.rotation_euler=(m-c.location).to_track_quat('-Z','Y').to_euler(); c.data.clip_end=500
    S.render.filepath='/tmp/ik.png'; bpy.ops.render.render(write_still=True); im=Image.open('/tmp/ik.png'); im=im.rotate(float(os.environ.get('DON','0')),Image.BICUBIC,expand=True); b=im.getbbox(); im=im.crop(b); k=max(im.size); o=Image.new('RGBA',(k,k)); o.paste(im,((k-im.width)//2,(k-im.height)//2)); o.resize((160,160),Image.LANCZOS).save(f'{hed}/{dos}.webp',quality=88)
