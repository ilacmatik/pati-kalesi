import os,sys; s=open('/home/claude/work/liman3d/ejbak.py').read(); T='/home/claude/pati-kalesi/img/y/'
from PIL import Image
def cek(blend,renk,ads,dos,yon,kes=None,bo=200):
    sys.argv=['x','/tmp/q.jpg',renk]; os.environ['GIZ']=''; k=s.replace('/home/claude/work/liman3d/ejder.blend',blend); G={}; exec(k[:k.index("c=bpy.data.objects.new('c'")],G); bpy,S,math,mathutils=G['bpy'],G['S'],G['math'],G['mathutils']
    S.render.film_transparent=True; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Standard'; S.render.resolution_x=S.render.resolution_y=420; S.cycles.samples=40
    c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(c); S.camera=c; c.data.angle=math.radians(22); P=[]
    for o in S.objects:
        if o.type=='MESH':
            o.hide_render=o.name not in ads
            if o.name in(kes or ads): P+=[o.matrix_world@mathutils.Vector(b) for b in o.bound_box]
    lo=mathutils.Vector([min(p[i] for p in P) for i in range(3)]); hi=mathutils.Vector([max(p[i] for p in P) for i in range(3)]); m=(lo+hi)/2; R=(hi-lo).length/2; d=mathutils.Vector(yon).normalized(); c.location=m+d*R/math.sin(math.radians(11)); c.rotation_euler=(m-c.location).to_track_quat('-Z','Y').to_euler(); S.render.filepath='/tmp/ik.png'; bpy.ops.render.render(write_still=True)
    im=Image.open('/tmp/ik.png'); im=im.crop(im.getbbox()); k=max(im.size); o=Image.new('RGBA',(k,k)); o.paste(im,((k-im.width)//2,(k-im.height)//2)); o.resize((bo,bo),Image.LANCZOS).save(T+dos+'.webp',quality=90)
E_='/home/claude/work/liman3d/ejder.blend'; BAS=['ej_bas','ej_yuz','ej_goz','ej_kas','ej_boynuz','ej_cene','ej_dil']
for r,y in(('ates','A'),('buz','B'),('simsek','S')): cek(E_,r,BAS,'ej-'+r,(.62,-1,.16)); cek(E_,r,['ej_yum'+y],'ej-yum-'+r,(.2,-1,.25),bo=160)
K='/home/claude/work/liman3d/kupa.blend'; cek(K,'ates',['lig_kupa'],'lig-kupa',(.25,-1,.28),bo=220); cek(K,'ates',['lig_tac'],'lig-tac',(.2,-1,.35),bo=180)
