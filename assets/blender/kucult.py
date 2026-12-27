# glb küçültme: konum int16, normal int8, doku uint16, renk uint8 (KHR_mesh_quantization; yükleyici tanır)
import json,struct,sys,numpy as np
def oku(p):
    d=open(p,'rb').read(); n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n]); return j,d[20+n+8:]
TIP={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; EN={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def dizi(j,b,i): a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); n=EN[a['type']]; return np.frombuffer(b,TIP[a['componentType']],a['count']*n,o).reshape(-1,n)
for p in sys.argv[1:]:
    j,b=oku(p); BV=[];AC=[];out=bytearray()
    def yaz(x,tip,norm,hedef,mm=False):
        while len(out)%4: out.append(0)
        BV.append({'buffer':0,'byteOffset':len(out),'byteLength':x.nbytes,'target':hedef}); 
        if hedef==34962: BV[-1]['byteStride']=x.shape[1]*x.itemsize
        out.extend(x.tobytes()); a={'bufferView':len(BV)-1,'componentType':{'int8':5120,'uint8':5121,'int16':5122,'uint16':5123,'uint32':5125}[x.dtype.name],'count':len(x),'type':tip}
        if norm: a['normalized']=True
        if mm: a['min']=[int(v) for v in x.min(0)[:3]]; a['max']=[int(v) for v in x.max(0)[:3]]
        AC.append(a); return len(AC)-1
    dolgu=lambda x,n:np.concatenate([x,np.zeros((len(x),n-x.shape[1]),x.dtype)],1)
    for nd in j['nodes']:
        m=j['meshes'][nd['mesh']]; P=[dizi(j,b,q['attributes']['POSITION']) for q in m['primitives']]; lo=np.min([x.min(0) for x in P],0); hi=np.max([x.max(0) for x in P],0); c=(lo+hi)/2; s=float((hi-lo).max()/2)
        nd['translation']=[float(v) for v in c]; nd['scale']=[s]*3
        for q,x in zip(m['primitives'],P):
            A=q['attributes']; N=dizi(j,b,A['NORMAL']); U=dizi(j,b,A['TEXCOORD_0']); C=dizi(j,b,A['COLOR_0']); I=dizi(j,b,q['indices']).ravel(); C=C[:,:3].astype(float)/({'uint16':65535,'uint8':255}.get(C.dtype.name,1))
            q['attributes']={'POSITION':yaz(dolgu(np.round((x-c)/s*32767).astype(np.int16),4),'VEC3',True,34962,True),'NORMAL':yaz(dolgu(np.round(N*127).astype(np.int8),4),'VEC3',True,34962),'TEXCOORD_0':yaz(np.round(np.clip(U,0,1)*65535).astype(np.uint16),'VEC2',True,34962),
              # renk karekök saklanır (koyularda basamak olmasın), oyunda karesi alınır
              'COLOR_0':yaz(dolgu(np.round(np.sqrt(np.clip(C,0,1))*255).astype(np.uint8),4),'VEC3',True,34962)}
            q['indices']=yaz(I.astype(np.uint16 if len(x)<65536 else np.uint32).reshape(-1,1),'SCALAR',False,34963)
    while len(out)%4: out.append(0)
    j.update(bufferViews=BV,accessors=AC,buffers=[{'byteLength':len(out)}],extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization']); t=json.dumps(j,separators=(',',':')).encode(); t+=b' '*(-len(t)%4)
    q=p.replace('.glb','-k.glb'); open(q,'wb').write(struct.pack('<III',0x46546C67,2,28+len(t)+len(out))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(out),0x004E4942)+bytes(out)); print(q,len(out)//1024,'KB')
