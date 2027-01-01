# ejbak.py out.jpg renk kamlar... : ejder önizleme; renk ates/buz/simsek; kam x,y,z,hx,hy,hz,aci
import os,sys; import bpy,math,mathutils,numpy as np; from PIL import Image
bpy.ops.wm.open_mainfile(filepath='/home/claude/work/liman3d/ejder.blend'); S=bpy.context.scene
_k=open('/home/claude/work/liman3d/bak.py').read(); exec(_k[_k.index("im=bpy.data.images") if "im=bpy" in _k else 0:_k.index("G=[a.split('+')")].replace('sys.argv','[]'))
def hx(h): c=np.array([(h>>16)&255,(h>>8)&255,h&255])/255; return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
PAL=dict(ates=(0xc8281c,0xffcf7a,0x5c0f18),buz=(0x3f8fdc,0xeaf7ff,0x1c3f86),simsek=(0x465486,0xffe27a,0x1b2144))[sys.argv[2]]; M=np.array([hx(v) for v in PAL])
GIZ=os.environ.get('GIZ','ej_yumA,ej_yumB,ej_yumS,ej_kabuk').split(',')
for o in S.objects:
    if o.type!='MESH': continue
    o.hide_render=o.name in GIZ
    if o.name in('ej_govde','ej_kanat','ej_bas','ej_cene','ej_kas'):
        for a in o.data.color_attributes:
            n=len(a.data); b=np.zeros(n*4,'f'); a.data.foreach_get('color',b); b=b.reshape(-1,4); b[:,:3]=b[:,:3]@M; a.data.foreach_set('color',b.ravel())
if os.environ.get('YUM'):
    for i,n in enumerate(('ej_yumA','ej_yumB','ej_yumS','ej_kabuk')): bpy.data.objects[n].location=((i-1.5)*1.1,0,0)
S.render.engine='CYCLES'; S.cycles.samples=24; w=S.world or bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.62,.8,1); w.node_tree.nodes['Background'].inputs[1].default_value=.8
l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN')); l.data.energy=2.8; l.rotation_euler=(.7,.25,.5); S.collection.objects.link(l)
c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(c); S.camera=c; S.render.resolution_x,S.render.resolution_y=640,560; S.view_settings.view_transform='Standard'; S.render.filepath='/tmp/ej.png'
I=[]
for k in sys.argv[3:]:
    K=[float(v) for v in k.split(',')]; c.data.angle=math.radians(K[6]); c.location=(K[0],-K[2],K[1]); d=mathutils.Vector((K[3],-K[5],K[4]))-c.location; c.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); bpy.ops.render.render(write_still=True); I.append(Image.open('/tmp/ej.png').convert('RGB'))
n=2; h=-(-len(I)//n); o=Image.new('RGB',(640*n,560*h)); [o.paste(im,(640*(i%n),560*(i//n))) for i,im in enumerate(I)]; o.save(sys.argv[1],quality=88)
