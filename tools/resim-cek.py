# Bina ve kale kartlarının resimlerini oyunun kendi 3B modellerinden çeker: python3 tools/resim-cek.py  →  img/m3/*.webp
import os, base64, threading, functools, http.server, sys
from playwright.sync_api import sync_playwright
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class S(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(S,directory=KOK)); threading.Thread(target=srv.serve_forever,daemon=True).start()
V=open(KOK+'/surum.txt').read().strip()[1:]; os.makedirs(KOK+'/img/m3',exist_ok=True)
HTML='''<script type="importmap">{"imports":{"three":"/lib/three.module.min.js"}}</script><script type="module">
import * as THREE from 'three'; import { buildingMesh, keepMesh, oyunEviMesh } from '/src/buildings3d.js?v=VV'; import { buildSoldier } from '/src/army.js?v=VV'; import { GORUNUM } from '/src/komutan.js?v=VV'; import { P, S, C, B as KUTU, merge, vcMat, mesh, buildKing, buildDog } from '/src/models.js?v=VV'; import { eserMesh } from '/src/eserMesh.js?v=VV'; import { SonIslem, ortam } from '/src/grafik.js?v=VV'; import { B, ERAS } from '/src/data.js?v=VV'; import { PAL } from '/src/world.js?v=VV';
const N=640,r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); r.setSize(N,N); r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFSoftShadowMap; r.toneMapping=THREE.ACESFilmicToneMapping; r.toneMappingExposure=.8;
const s=new THREE.Scene(); s.environment=ortam(r); s.environmentIntensity=.5; s.fog=new THREE.Fog(0xb8dca0,200,400);
{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#bfe3f5');g.addColorStop(.55,'#e6f3d2');g.addColorStop(1,'#a5cf7c');x.fillStyle=g;x.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;s.background=t;}
s.add(new THREE.HemisphereLight(0xbfd8ff,0x7d9a4a,.6)); const sun=new THREE.DirectionalLight(0xffdca8,3.3); sun.position.set(-9,15,8); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9}); sun.shadow.bias=-.0006; sun.shadow.normalBias=.02; s.add(sun);
const yer=new THREE.Mesh(new THREE.CircleGeometry(1,64),new THREE.MeshStandardMaterial({color:0x8dbb62,roughness:1})); yer.rotation.x=-Math.PI/2; yer.receiveShadow=true; s.add(yer);
const cam=new THREE.PerspectiveCamera(26,1,.1,200), son=new SonIslem(r); son.seviye=2; son.dogrulandi=9;
window.cek=(o)=>{ o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}}); s.add(o); const b=new THREE.Box3().setFromObject(o), k=b.getBoundingSphere(new THREE.Sphere()), R=k.radius; yer.scale.setScalar(R*1.18); yer.position.set(k.center.x,b.min.y+.001,k.center.z);
 const d=new THREE.Vector3(.62,.62,1).normalize(); cam.position.copy(k.center).addScaledVector(d,R/Math.sin(13*Math.PI/180)*.80); cam.lookAt(k.center); cam.updateMatrixWorld(); r.shadowMap.needsUpdate=true; son.ciz(s,cam); son.ciz(s,cam); const c=document.createElement('canvas');c.width=c.height=360;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(r.domElement,0,0,360,360); s.remove(o); return c.toDataURL('image/webp',.84); };
// v153: simge (saydam) ve asker portresi: python3 tools/resim-cek.py r-cam r-mucevher u-akinci u-buyucu
const ESYA={
 cini:()=>{const p=[P(new THREE.CylinderGeometry(.92,.7,.16,32),0xffffff,[0,0,0],[Math.PI/2-.25,0,0]),P(new THREE.CylinderGeometry(.74,.74,.05,32),0x1f6fc8,[0,.02,.09],[Math.PI/2-.25,0,0]),P(new THREE.CylinderGeometry(.6,.6,.06,32),0xffffff,[0,.02,.11],[Math.PI/2-.25,0,0])];for(let i=0;i<8;i++){const a=i/8*Math.PI*2;p.push(P(S(.13,10,8),i%2?0x2fb0a8:0x1f6fc8,[Math.cos(a)*.4,.02+Math.sin(a)*.39,.16+Math.sin(a)*-.1],[0,0,a],[1.25,.62,.25]))}p.push(P(S(.17,12,8),0xd8402e,[0,.02,.17],[0,0,0],[1,1,.3]));return p},
 cam:()=>{const p=[],r=[0x4fc3e8,0xe85a8a,0x6fd06a];[[-.62,0,-.1],[0,.1,.06],[.62,-.02,-.06]].forEach(([x,y,z],i)=>p.push(P(KUTU(.62,.95,.09),r[i],[x*.72,y,z],[0,.25,-.12+i*.12]),P(KUTU(.08,.6,.03),0xffffff,[x*.72-.14,y+.05,z+.06],[0,.25,-.3+i*.12])));p.push(P(S(.3,20,14),0x9fe8ff,[-.32,-.52,.42]),P(C(.09,.13,.3,12),0x9fe8ff,[-.32,-.2,.42]),P(S(.07,8,6),0xffffff,[-.42,-.42,.68]),P(C(.12,.27,.5,16),0xb06ae0,[.42,-.45,.42]),P(C(.16,.1,.12,14),0xd9a8ff,[.42,-.15,.42]));return p},
 mucevher:()=>{const p=[P(new THREE.CylinderGeometry(.34,.62,.24,8),0x8fe6ff,[0,.42,0]),P(new THREE.CylinderGeometry(.62,.02,.74,8),0x3fb6ea,[0,-.07,0]),P(new THREE.OctahedronGeometry(.27),0xe8406a,[-.66,-.3,.35]),P(new THREE.OctahedronGeometry(.24),0x4fce7a,[.66,-.34,.35]),P(new THREE.TorusGeometry(.3,.065,10,26),0xf5c542,[.08,-.62,.42],[.55,0,0]),P(new THREE.OctahedronGeometry(.13),0xffffff,[.08,-.3,.7])];return p}};
window.simge=(k)=>{const rr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});rr.setSize(256,256);rr.toneMapping=THREE.ACESFilmicToneMapping;rr.toneMappingExposure=1.15;const q=new THREE.Scene();q.environment=ortam(rr);q.environmentIntensity=.7;q.add(new THREE.HemisphereLight(0xffffff,0xb0a0d0,1.4));const l=new THREE.DirectionalLight(0xfff0d0,3);l.position.set(-3,5,6);q.add(l);
 const g=merge(ESYA[k]()),m=new THREE.Mesh(g.index?g.toNonIndexed():g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.05,flatShading:k==='mucevher'}));if(k==='mucevher')m.geometry.computeVertexNormals();const kn=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);p.xyz+=n*.035;gl_Position=projectionMatrix*p;}',fragmentShader:'void main(){gl_FragColor=vec4(.13,.17,.32,1.);}'}));
 const G=new THREE.Group();G.add(m,kn);q.add(G);const b=new THREE.Box3().setFromObject(m),c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3()),R=Math.max(z.x,z.y)*.6;const cc=new THREE.OrthographicCamera(-R,R,R,-R,.1,50);cc.position.set(c.x+1,c.y+1.6,c.z+6);cc.lookAt(c);rr.render(q,cc);return rr.domElement.toDataURL('image/png')};
window.asker=(k,tur)=>{const o=tur==='h'?buildKing({...GORUNUM[k],crown:k==='sema'}):tur==='d'?buildDog(k):buildSoldier(k); if(!o.arms)o.arms=[{rotation:{}}]; const root=o.root;root.rotation.y=.35;o.arms[0].rotation.x=-1.25;const f=yer.material.color.getHex();yer.material.color.set(0xa9cf86);root.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});s.add(root);root.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(root),c=b.getCenter(new THREE.Vector3()),R=b.getSize(new THREE.Vector3()).y*.62;yer.scale.setScalar(R*1.15);yer.position.set(c.x,b.min.y+.002,c.z);const bg=s.background;s.background=new THREE.Color(0xcfe3b4);cam.position.set(c.x+R*.5,c.y+R*1.1,c.z+R/Math.sin(13*Math.PI/180));cam.lookAt(c);cam.updateMatrixWorld();r.shadowMap.needsUpdate=true;son.ciz(s,cam);son.ciz(s,cam);const u=r.domElement.toDataURL('image/png');s.remove(root);s.background=bg;yer.material.color.setHex(f);return u};
window.liste=[...Object.keys(B),'oyunevi','eser-ambar','eser-fener','eser-saat','eser-pinar','eser-tiyatro']; window.bina=(t)=>{const o=t.startsWith('eser-')?eserMesh(t.slice(5),8):t==='oyunevi'?oyunEviMesh():buildingMesh(t,5,9);const g=new THREE.Group();g.add(o.root||o.group||o);return cek(g)}; window.kaleler=ERAS.length; window.kale=(i)=>{const g=new THREE.Group();g.add(keepMesh(ERAS[i].from,PAL[Math.max(0,Math.min(i-2,PAL.length-1))]));return cek(g)}; window.hazir=1;
</script>'''.replace('VV',V)
with sync_playwright() as p:
  yol=next((x for x in ('/usr/bin/google-chrome','/usr/bin/chromium') if os.path.exists(x)),None); b=p.chromium.launch(executable_path=yol); pg=b.new_page(); pg.on('pageerror',lambda x:print('HATA',x)); pg.route('**/cek.html',lambda r:r.fulfill(content_type='text/html',body=HTML)); pg.goto(f'http://127.0.0.1:{srv.server_port}/cek.html'); pg.wait_for_function('window.hazir',timeout=30000)
  def yaz(ad,u): open(f'{KOK}/img/m3/{ad}.webp','wb').write(base64.b64decode(u.split(',')[1]))
  import io
  from PIL import Image
  def al(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1])))
  for x in [x for x in sys.argv[1:] if x[:2] in ('r-','u-','h-','d-')]:
    if x[0]=='r': al(pg.evaluate(f"simge('{x[2:]}')")).save(f'{KOK}/img/{x}.png')
    else: al(pg.evaluate(f"asker('{x[2:]}','{x[0]}')")).convert('RGB').resize((512,512),Image.LANCZOS).save(f'{KOK}/img/{x}.jpg',quality=88)
  SEC=sys.argv[1:]  # yalnız adı verilenler: python3 tools/resim-cek.py oyunevi
  for t in [x for x in pg.evaluate('liste') if not SEC or x in SEC]:
    try: yaz(t,pg.evaluate(f"bina('{t}')"))
    except Exception as x: print(t,str(x)[:160])
  for i in range(0 if SEC else pg.evaluate('kaleler')):
    try: yaz(f'kale{i}',pg.evaluate(f'kale({i})'))
    except Exception as x: print('kale',i,str(x)[:160])
  b.close()
