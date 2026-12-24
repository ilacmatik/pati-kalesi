# Bina ve kale kartlarının resimlerini oyunun kendi 3B modellerinden çeker: python3 tools/resim-cek.py  →  img/m3/*.webp
import os, base64, threading, functools, http.server, sys
from playwright.sync_api import sync_playwright
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class S(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(S,directory=KOK)); threading.Thread(target=srv.serve_forever,daemon=True).start()
V=open(KOK+'/surum.txt').read().strip()[1:]; os.makedirs(KOK+'/img/m3',exist_ok=True)
HTML='''<script type="importmap">{"imports":{"three":"/lib/three.module.min.js"}}</script><script type="module">
import * as THREE from 'three'; import { buildingMesh, keepMesh, oyunEviMesh } from '/src/buildings3d.js?v=VV'; import { eserMesh } from '/src/eserMesh.js?v=VV'; import { SonIslem, ortam } from '/src/grafik.js?v=VV'; import { B, ERAS } from '/src/data.js?v=VV'; import { PAL } from '/src/world.js?v=VV';
const N=640,r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); r.setSize(N,N); r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFSoftShadowMap; r.toneMapping=THREE.ACESFilmicToneMapping; r.toneMappingExposure=.8;
const s=new THREE.Scene(); s.environment=ortam(r); s.environmentIntensity=.5; s.fog=new THREE.Fog(0xb8dca0,200,400);
{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#bfe3f5');g.addColorStop(.55,'#e6f3d2');g.addColorStop(1,'#a5cf7c');x.fillStyle=g;x.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;s.background=t;}
s.add(new THREE.HemisphereLight(0xbfd8ff,0x7d9a4a,.6)); const sun=new THREE.DirectionalLight(0xffdca8,3.3); sun.position.set(-9,15,8); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9}); sun.shadow.bias=-.0006; sun.shadow.normalBias=.02; s.add(sun);
const yer=new THREE.Mesh(new THREE.CircleGeometry(1,64),new THREE.MeshStandardMaterial({color:0x8dbb62,roughness:1})); yer.rotation.x=-Math.PI/2; yer.receiveShadow=true; s.add(yer);
const cam=new THREE.PerspectiveCamera(26,1,.1,200), son=new SonIslem(r); son.seviye=2; son.dogrulandi=9;
window.cek=(o)=>{ o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}}); s.add(o); const b=new THREE.Box3().setFromObject(o), k=b.getBoundingSphere(new THREE.Sphere()), R=k.radius; yer.scale.setScalar(R*1.18); yer.position.set(k.center.x,b.min.y+.001,k.center.z);
 const d=new THREE.Vector3(.62,.62,1).normalize(); cam.position.copy(k.center).addScaledVector(d,R/Math.sin(13*Math.PI/180)*.80); cam.lookAt(k.center); cam.updateMatrixWorld(); r.shadowMap.needsUpdate=true; son.ciz(s,cam); son.ciz(s,cam); const c=document.createElement('canvas');c.width=c.height=360;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(r.domElement,0,0,360,360); s.remove(o); return c.toDataURL('image/webp',.84); };
window.liste=[...Object.keys(B),'oyunevi','eser-ambar','eser-fener','eser-saat','eser-pinar','eser-tiyatro']; window.bina=(t)=>{const o=t.startsWith('eser-')?eserMesh(t.slice(5),8):t==='oyunevi'?oyunEviMesh():buildingMesh(t,5,9);const g=new THREE.Group();g.add(o.root||o.group||o);return cek(g)}; window.kaleler=ERAS.length; window.kale=(i)=>{const g=new THREE.Group();g.add(keepMesh(ERAS[i].from,PAL[Math.max(0,Math.min(i-2,PAL.length-1))]));return cek(g)}; window.hazir=1;
</script>'''.replace('VV',V)
with sync_playwright() as p:
  yol=next((x for x in ('/usr/bin/google-chrome','/usr/bin/chromium') if os.path.exists(x)),None); b=p.chromium.launch(executable_path=yol); pg=b.new_page(); pg.on('pageerror',lambda x:print('HATA',x)); pg.route('**/cek.html',lambda r:r.fulfill(content_type='text/html',body=HTML)); pg.goto(f'http://127.0.0.1:{srv.server_port}/cek.html'); pg.wait_for_function('window.hazir',timeout=30000)
  def yaz(ad,u): open(f'{KOK}/img/m3/{ad}.webp','wb').write(base64.b64decode(u.split(',')[1]))
  SEC=sys.argv[1:]  # yalnız adı verilenler: python3 tools/resim-cek.py oyunevi
  for t in [x for x in pg.evaluate('liste') if not SEC or x in SEC]:
    try: yaz(t,pg.evaluate(f"bina('{t}')"))
    except Exception as x: print(t,str(x)[:160])
  for i in range(0 if SEC else pg.evaluate('kaleler')):
    try: yaz(f'kale{i}',pg.evaluate(f'kale({i})'))
    except Exception as x: print('kale',i,str(x)[:160])
  b.close()
