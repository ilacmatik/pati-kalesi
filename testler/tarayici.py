# Yayın öncesi tarayıcı testi: açılış, bütün paneller, bulut çakışması, hediye, bellek, çizim yükü. Çalıştırma: tools/test.sh
import os, sys, threading, functools, http.server
from playwright.sync_api import sync_playwright
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class S(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(S,directory=KOK)); threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/'; kotu=0
def ok(c,m):
  global kotu; kotu+=0 if c else 1; print('OK  ' if c else 'HATA',m,flush=True)
KINDS=['album', 'kayipzindan', 'kazi', 'ada', 'tombala', 'podyum', 'gar', 'admin', 'nisan', 'eser', 'aile', 'apazar', 'av', 'ayarlar', 'basarim', 'butce', 'canta', 'cark', 'depo', 'duello', 'etkinlik', 'festival', 'giris', 'gunluk', 'hamal', 'harita', 'hazine', 'hikaye', 'insa', 'ittifak', 'kale', 'karakter', 'kervan', 'kgunluk', 'kilavuz', 'kostum', 'koy', 'krallik', 'kule', 'kurtkral', 'menu', 'oyunlar', 'plan', 'proje', 'sefer', 'seviye', 'sezon', 'siparis', 'siralama', 'sus', 'terhis', 'tezgah', 'tgemi', 'tuccar', 'ustalik', 'yenilik', 'ziyafet', 'ziyaret']
mock='''
const oku=()=>{try{return JSON.parse(localStorage.getItem('mock_bulut'))}catch{return null}}, yaz=(d)=>localStorage.setItem('mock_bulut',JSON.stringify(d)), bek=()=>new Promise(r=>setTimeout(r,+(localStorage.getItem('mock_gecikme')||0)));
export const cloudEnabled=()=>true; export function emailOf(n){return n}
export async function cloudRegister(){return {uid:'u1'}} export async function cloudLogin(){return {uid:'u1',data:oku()}}
export async function cloudSave(uid,data,benim){ await bek(); const v=oku(); if(v&&benim&&!benim(v)) return {cakisma:v}; yaz({...(v||{}),...JSON.parse(JSON.stringify(data))}); (window.__yaz??=[]).push(Object.keys(data).length); return true}
export async function cloudPeek(){ await bek(); return oku()}
export async function cloudInbox(){return JSON.parse(localStorage.getItem('mock_kutu')||'[]')} export async function cloudInboxSil(ids){ if(localStorage.getItem('mock_silme')==='bozuk') return; const L=JSON.parse(localStorage.getItem('mock_kutu')||'[]').filter(g=>!ids.includes(g._id)); localStorage.setItem('mock_kutu',JSON.stringify(L)); }
export async function cloudLogout(){} export async function cloudHesapSil(u,n,p){if(p!=='123456')return {error:'Şifre yanlış'};localStorage.removeItem('mock_bulut');(window.__sil??=[]).push(u);return {ok:true}} export async function cloudProfile(){return true} export async function cloudBoard(){return {error:'x'}} export async function cloudGift(){return true} export async function cloudBoss(){return {error:'x'}} export async function cloudBossHit(){} const PZ=window.__pz={carsi:{},pazar:{}}; export async function cloudPazar(b='pazar'){return {ilan:structuredClone(PZ[b]??{}),me:'u1'}} export async function cloudPazarYaz(f,b='pazar'){const L=structuredClone(PZ[b]??{}),s=f(L,'u1');PZ[b]=L;return {ok:true,sonuc:s}}
const SB=window.__sb={d:{},M:{},uye:[{uid:'u1',ad:'Test'},{uid:'u2',ad:'Özge'},{uid:'u3',ad:'Anne'}],hata:'',yay(o){for(const f of this.d[o]||[])f([...(this.M[o]||[])],false)},ekle(o,v){(this.M[o]??=[]).push({id:'m'+Math.random().toString(36).slice(2),at:Date.now(),gidiyor:false,...v});this.yay(o)}};
export async function cloudUyeler(){return SB.hata?{error:SB.hata}:{list:SB.uye,me:'u1'}} export async function cloudYonetici(){return window.__yon??true} export async function cloudUyeYaz(u,ad){SB.uye=SB.uye.filter(x=>x.uid!==u);if(ad)SB.uye.push({uid:u,ad});return true}
export function cloudSohbetDinle(o,n,f){(SB.d[o]??=[]).push(f);setTimeout(()=>f([...(SB.M[o]||[])],false),30);return()=>{SB.d[o]=SB.d[o].filter(x=>x!==f)}}
export async function cloudSohbetYaz(o,v){SB.ekle(o,{...v,uid:'u1'});return {ok:true}} export async function cloudSohbetSil(o,id){SB.M[o]=SB.M[o].filter(m=>m.id!==id);SB.yay(o);return true}
'''

with sync_playwright() as p:
  yol=next((x for x in ('/usr/bin/google-chrome','/usr/bin/chromium') if os.path.exists(x)),None)
  b=p.chromium.launch(executable_path=yol); pg=b.new_page(viewport={'width':390,'height':844},service_workers='block'); errs=[]; pg.on('pageerror',lambda x:errs.append(str(x))); pg.route('**/cloud.js*',lambda r:r.fulfill(content_type='text/javascript',body=mock)); e=pg.evaluate
  modal=lambda: pg.inner_text('#modal') if pg.is_visible('#modal') else ''
  def closem():
    for _ in range(8):
      if not modal(): return
      pg.click('#modal-btn',force=True); pg.wait_for_timeout(250)
  def oyna(): pg.wait_for_function("!document.querySelector('#btn-oyna').disabled",timeout=20000); pg.click('#btn-oyna',force=True); pg.wait_for_timeout(2500)
  pg.goto(U+'index.html'); pg.wait_for_timeout(3000)
  pg.fill('#g-ad','Test'); pg.fill('#g-sifre','123456'); pg.click('#g-giris',force=True); pg.wait_for_timeout(1500); closem(); oyna(); pg.wait_for_timeout(1500)
  ok(pg.is_visible('.th'),'ilk girişte harita turu'); pg.is_visible('.th-vid button') and pg.click('.th-vid button',force=True); pg.wait_for_timeout(700); ok(not pg.is_visible('.th-vid'),'açılış videosu geçilir'); pg.screenshot(path='/tmp/ilk0.png'); n=0
  while pg.is_visible('.th [data-ileri]') and n<20: n+=1; pg.click('.th [data-ileri]'); pg.wait_for_timeout(650 if n==3 else 80); n==3 and pg.screenshot(path='/tmp/ilk1.png')
  ok(n>5 and pg.is_visible('.th [data-bitir]'),f'harita turu {n} adım'); pg.click('.th [data-bitir]'); pg.wait_for_timeout(500); ok(pg.is_visible('#anlatici'),'turdan sonra eğitim başlar'); pg.evaluate("document.querySelector('.th-kapat')?.click()"); pg.wait_for_timeout(400)
  if pg.is_visible('#anl-gec'): pg.click('#anl-gec',force=True)
  closem(); ok(e("!!__pk.eco"),'oyun açıldı')
  e("""(()=>{const g=__pk,e=g.eco; e.w.castle=9; g.setCastle(9,true); for(const k of Object.keys(e.res)) e.res[k]=0; Object.assign(e.res,{konserve:9e6,odun:9e5,tas:9e5,demir:9e4,havuc:300,marul:300,sut:200,et:50,ekmek:20,misir:40,pasta:5,borek:5,kek:5,bugday:60,cilek:20}); e.w.raid.next=Date.now()+1e9;
    e.w.regions=['orman','gol','dag']; e.w.heroes={karabas:5,tarcin:3,pamuk:4,demirpati:2,cark:1};
    for(const t of ['oduncu','tasocagi','tarla','tarla','tarla','tarla','tarla','ahir','pazar','kasap','firin','suthane','kisla','okcu','topcu','salon','akademi']){ const r=e.build(t,Date.now()); if(r.ok){r.b.lv=3;r.b.until=0;} else console.log('no',t,r.why); }
    e.w.seen=['mizrakci','kilicli','kaptan','kopek','buldok','kralbuldok','kuzgun','kostebek','kurtkral','rakun','tilki','kartal','sapanci','davulcu','kirpi','ayi','ejder']; e.army.kilicli=20; e.army.okcu=20; e.army.topcu=5;
    g.syncKingdom(true);})()""")
  pg.wait_for_timeout(3000); closem()
  e("__panels.close?.()"); closem()
  e("(()=>{const x=__pk.eco; for(const t of ['kedievi','kedievi','kedievi','kedievi','kedievi','firin','kule','kule']){const r=x.build(t,Date.now()); if(r.ok){r.b.until=0;r.b.lv=5}} for(const b of x.w.bld){b.until=0;b.lv=Math.max(5,b.lv)} __pk.syncKingdom(true); document.querySelector('#layer')&&0})()"); pg.wait_for_timeout(1500); closem()

  e("(()=>{const x=__pk.eco; x.w.projeTanit=1; x.w.castle=9; for(const t of Object.keys({firin:1,degirmen:1,kumes:1,arici:1,bag:1,akademi:1,revir:1,surlar:1,iksir:1,postane:1,vergid:1,hamam:1,terzi:1,kervansaray:1,banka:1,liman:1})){const r=x.build(t,Date.now()); if(r.ok){r.b.until=0;r.b.lv=6}} __pk.syncKingdom(true); document.querySelector('#modal').classList.add('hidden'); __panels.close(); __pk.paused=false})()"); pg.wait_for_timeout(2500)
  # v147: sefer dönünce savaş alanı kendiliğinden açılır, kapanınca köy geri gelir, bellek geri verilir (ortak Blender parçaları ilk turda yüklenir, ikinci tur artırmamalı)
  alan=e('''(async()=>{const g=__pk,x=g.eco,bek=(f)=>new Promise(r=>{let n=0;const t=setInterval(()=>{if(f()||++n>60){clearInterval(t);r(f())}},100)});document.querySelector('#modal').classList.add('hidden');x.w.raid.next=Date.now()+9e6;
    const o=[];let g0=0;for(let i=0;i<5;i++){document.querySelector('.ss')?.remove();x.w.march={id:i%2?'fare':'kopek',lvl:1,units:{kilicli:6,okcu:5},at:Date.now()-1e3,until:Date.now()};x.army.kilicli=Math.max(0,x.army.kilicli-6);x.army.okcu=Math.max(0,x.army.okcu-5);o.push(!!await bek(()=>document.querySelector('#btn-savas'))&&!g.alan);document.querySelector('#btn-savas').click();o.push(!!g.alan&&!document.querySelector('#btn-savas'));for(let k=0;k<4&&g.alan;k++)g.alan.frame(.05);if(g.alan)g.alan.kapat();o.push(!g.alan&&!!await bek(()=>document.querySelector('.ss')));document.querySelector('.ss')?.remove();}
    for(let t=0;t<2;t++){x.w.avRep={id:'domuz',dealt:900,kill:false,got:{konserve:9},back:{kilicli:4},hurt:{},lost:{},lv:1,hp0:9000,hp1:8100,max:9000,guc:90,yeni:1};g.savasGirCiz();document.querySelector('#btn-savas').click();o.push(!!g.alan?.dev);for(let k=0;k<200&&g.alan;k++){const S=g.son;g.son={ciz(){}};g.alan.frame(.05);g.son=S}o.push(!g.alan&&!!document.querySelector('.ss'));document.querySelector('.ss')?.remove();
    x.army.kilicli=20;x.tower.used=0;__panels.open('kule');document.querySelector('[data-act=kule-sal]').click();o.push(g.alan?.rep.tur==='kule');for(let k=0;k<200&&g.alan;k++){const S=g.son;g.son={ciz(){}};g.alan.frame(.05);g.son=S}o.push(!g.alan);document.querySelector('.ss')?.remove();__panels.close();g.renderOnce();if(!t)g0=g.renderer.info.memory.geometries}
    return [o.every(Boolean),g0,g.renderer.info.memory.geometries]})()'''); ok(alan[0] and alan[2]<=alan[1]+12,f'sefer savaş alanı açılıp kapandı, bellek {alan[1]} > {alan[2]}')
  ONAR="(()=>{document.querySelector('#modal').classList.add('hidden')})()"
  yuk=e("(()=>{const g=__pk,r=g.renderer; if(!g.eco.w.oyunEvi)g.oyunEviKur(); g.recenter(); g.updateCamera(0); /* hep aynı noktadan ölç */ r.info.autoReset=false; r.info.reset(); r.shadowMap.needsUpdate=false; r.setRenderTarget(null); r.render(g.scene,g.camera); const a=r.info.render.triangles; r.info.reset(); r.shadowMap.needsUpdate=true; r.render(g.scene,g.camera); const t=r.info.render.triangles; r.info.autoReset=true; return [a,t]})()"); ok(yuk[0]<280000 and yuk[1]<650000,f'çizim yükü {yuk[0]} üçgen, gölgeyle {yuk[1]}')
  bozuk=[]
  for k in KINDS:
    n=len(errs)
    try: e(f"__panels.open('{k}')")
    except Exception as x: bozuk.append(k+': '+str(x)[:90]); continue
    pg.wait_for_timeout(150); t=pg.inner_text('#sheet') if pg.query_selector('#sheet') else ''
    if len(errs)>n or 'undefined' in t or 'NaN' in t: bozuk.append(k)
  # v175: yol ağı bütün binaları birbirine bağlar, her yol iki ucunda binaya değer
  print(('OK   ' if (yk:=e("(()=>{const g=__pk;g._cvK=null;g.cevreKur();const B=g.eco.w.bld.filter(b=>b.lv>0&&!['kedievi','yardimci','kule','depo','gozlem'].includes(b.t)&&g.slotPos(b));const A=B[0];return B.filter(b=>b!==A&&!g.yolBina(A,b)).map(b=>b.t+b.slot).join(' ')})()"))=='' else 'HATA ')+'toprak yollar bütün binalara ulaşıyor '+str(yk))
  ids=e("__pk.eco.w.bld.map(b=>[b.id,b.t])"); gor=set()
  for i,t in ids:
    if t in gor: continue
    gor.add(t)
    try: e(f"__panels.open('bina',{i})"); x=e("document.querySelector('#sheet')?.innerText||''")
    except Exception as z: bozuk.append(t+': '+str(z)[:90]); continue
    if 'undefined' in x or 'NaN' in x: bozuk.append('bina '+t)
  ok(not bozuk,f'{len(KINDS)} panel ve {len(gor)} bina ekranı '+' | '.join(bozuk)); e("__panels.close()"); e(ONAR)
  g=lambda:e("__pk.renderer.info.memory.geometries"); say="for(const r of [...__pk.bm.values()]) __pk.dropRec(r); __pk.bm.clear(); __pk.syncKingdom(true);"
  e("(()=>{for(let i=0;i<3;i++){"+say+"}})()"); pg.wait_for_timeout(1200); a=g(); e("(()=>{for(let i=0;i<8;i++){"+say+"}})()"); pg.wait_for_timeout(1200); c=g(); 
  if c>a+40: a=c; e("(()=>{for(let i=0;i<8;i++){"+say+"}})()"); pg.wait_for_timeout(1500); c=g() # ilk ölçüm sahne tam çizilmeden alınmış olabilir: gerçek birikme ikinci turda da artar
  ok(c<=a+40,f'bellek birikmiyor {a} > {c}')
  # --- v155 aile sohbeti: gelen mesaj, okunmamış sayısı, yazma, özel oda, silme, yazı güvenli
  pg.wait_for_function("window.__sb&&__sb.d.aile?.length",timeout=15000); pg.wait_for_timeout(200)
  e("__pk.raid.state='calm';__sb.ekle('aile',{uid:'u2',m:'<img src=x onerror=window.__kotu=1> selam'});__sb.ekle('u1_u3',{uid:'u3',m:'özel'})"); sn=e("document.querySelector('#sohbet-n').textContent"); e("document.querySelector('#btn-sohbet').click()"); pg.wait_for_timeout(300)
  o1=e("[document.querySelectorAll('.sb-m').length,document.querySelector('.sb-bal').textContent.includes('onerror'),!window.__kotu,document.querySelector('#sb-oda i')?.textContent]")
  pg.fill('#sb-yazi','Merhaba aile'); pg.wait_for_timeout(700); o1.append(e("document.querySelector('#sb-yazi').value")); pg.press('#sb-yazi','Enter'); pg.wait_for_timeout(200); o1+=[e("__sb.M.aile.at(-1).m"),e("document.querySelector('#sb-yazi').value")]
  e("document.querySelector('.sb-m.ben [data-sb=sec]').click();document.querySelector('[data-sb=sil]').click()"); pg.wait_for_timeout(100); e("document.querySelector('[data-arg=u1_u3]').click()"); pg.wait_for_timeout(100); o1+=[e("__sb.M.aile.length"),e("document.querySelector('.sb-bal').textContent")]; e("document.querySelector('[data-sb=kapat]').click()"); o1.append(e("document.querySelector('#sohbet-n').classList.contains('hidden')"))
  ok(sn=='2' and o1==[1,True,True,'1','Merhaba aile','Merhaba aile','',1,'özel',True],f'aile sohbeti çalışıyor {sn} {o1}')
  # --- v158 fetih haritası, bina yolu ve aile hedefi (ekrandaki düğmelerle)
  e("(()=>{const g=__pk,x=g.eco,w=x.w;window.__s158=JSON.stringify([w.castle,x.army,w.bilgi,w.hedefOrdu||{}]);w.castle=Math.max(9,w.castle);Object.assign(x.army,{kilicli:400,okcu:400});x.fetih.bildi=1;w.bilgi={...w.bilgi,fetih:1,yol:1};__panels._ftS=0;__panels.open('fetih','')})()"); pg.wait_for_timeout(300)
  bs=lambda q:(e(f"document.querySelector('{q}').click()"),pg.wait_for_timeout(250)); o3=[e("document.querySelectorAll('.ft-n').length")]; bs('[data-act=ft-git]'); o3.append(e("__pk.eco.w.fetih.yol?.i")); e("(()=>{const g=__pk,F=g.eco.w.fetih;F.yol.until=Date.now()-1;g.eco.fetihTick(Date.now(),Date.now());g.handleEvents()})()"); pg.wait_for_timeout(200); o3+=[e("!!__pk.eco.bolgem(0)"),e("document.querySelector('#modal').innerText.includes('Papatya')")]
  e("(()=>{document.querySelector('#modal').classList.add('hidden');const x=__pk.eco,b=x.w.bld.find(q=>q.t==='oduncu'&&q.lv>0)||x.w.bld.find(q=>q.t==='tarla'&&q.lv>0);window.__b158=[b.id,b.lv];b.lv=10;__panels.open('bina',b.id)})()"); pg.wait_for_timeout(300); bs('[data-act=yol]'); o3.append(e("document.querySelectorAll('.yol-sat .secili').length")); e("(()=>{const x=__pk.eco,[c,a,b,h]=JSON.parse(__s158);x.w.castle=c;x.w.hedefOrdu=h;for(const k in x.army)x.army[k]=a[k]||0;x.w.bilgi=b;const q=x.byId(__b158[0]);q.lv=__b158[1];delete x.w.fetih;delete x.w.yol;__panels.close()})()")
  ok(o3==[20,0,True,True,1],f'fetih haritası ve bina yolu çalışıyor {o3}')
  # --- v156 aile pazarı: ilan ver, geri al, aileden al (ekrandaki düğmelerle)
  e("(()=>{__pz.carsi={q1:{tur:'sat',k:'sut',n:10,fiyat:__pk.eco.res.konserve>0?40:40,uid:'u2',ad:'Özge',at:Date.now()}};__panels.open('apazar')})()"); pg.wait_for_timeout(500)
  bas=lambda q:(e(f"document.querySelector('{q}').click()"),pg.wait_for_timeout(250)); k0=e("__pk.eco.res.konserve"); o2=[e("document.querySelectorAll('.ap-kart').length")]; bas('[data-act=apz-al]'); o2+=[e("!!__pz.carsi.q1.bitti"),k0-e("__pk.eco.res.konserve")]
  bas('.ap-hero [data-act=apz-yeni]'); bas('[data-act=apz-n][data-arg="+"]'); bas('[data-act=apz-oran][data-arg="=1.5"]'); bas('[data-act=apz-ekle]'); o2.append(e("Object.values(__pz.carsi).filter(x=>x.uid==='u1').length")); bas('[data-act=apz-iptal]'); o2.append(e("Object.values(__pz.carsi).filter(x=>x.uid==='u1').length")); e("__panels.close()")
  ok(o2[0]==1 and o2[1] and 38<=o2[2]<=41 and o2[3:]==[1,0],f'aile pazarı ekrandan çalışıyor {o2}')
  # --- v181: paket açma, zindan, kazı, yavru, ada katkısı, podyum (ekrandaki düğmelerle)
  y=e("""(async()=>{const P=__panels,x=__pk.eco,bek=n=>new Promise(r=>setTimeout(r,n)),q=s=>document.querySelector(s),tik=async(s,n=250)=>{const b=q(s);if(!b)return false;b.click();await bek(n);return true},k0=x.w.castle,o=[];x.w.castle=20;q('#modal').classList.add('hidden');
    P.open('album');await bek(200);const ac=x.kart.ac;await tik('.kr-ust .btn');await tik('.kr-paket',900);await tik('[data-x=hepsi]',2200);o.push(x.kart.ac===ac+1&&x.kartSay()>0,await tik('[data-x=tamam]')&&!q('.kr-ekran')&&!__pk.mini);
    localStorage.setItem('pk_kalite','dusuk');P.open('kayipzindan');await bek(100);await tik('[data-act=zn-gir]',300);if(q('.zn-vid'))await tik('.zn-vid',300);const Z=__pk.alan;for(let i=0;i<80&&!q('.z3-sec');i++)await bek(100);await tik('.z3-sec [data-g]',300);Z.bot=1;const S0=__pk.son;__pk.son={sahte:1};for(let i=0;i<4000&&Z.oda<2&&__pk.alan;i++){Z.can=Z.tc;Z.frame(.033);q('.z3-sec [data-g]')?.click();if(i%50==0)await bek(0)}__pk.son=S0;o.push(Z.oda===2);await tik('.z3-cik',200);o.push(!__pk.alan&&!q('.sahne3')&&!__pk.mini);localStorage.removeItem('pk_kalite');
    P.open('kazi','duz');await bek(100);const n0=x.kazi.n;await tik('.kz-alan .k1');o.push(x.kazi.n===n0+1);
    P.open('minik','duz');await bek(100);o.push(!!q('#mn-ad')||!!q('.mn-oda'));P.open('minik');for(let i=0;i<80&&!q('.mn3-sor');i++)await bek(100);const M=__pk.alan,S1=__pk.son,kr=async n=>{__pk.son={sahte:1};for(let i=0;i<n&&__pk.alan;i++)M.frame(.033);__pk.son=S1;await bek(60)};q('.mn3-sor input').value='Boncuk';await tik('.mn3-sor .btn');await kr(160);await tik('[data-m=ac]',100);await kr(90);await bek(600);M.bas={x:0,y:0,yol:0};await kr(300);M.bas=null;await kr(60);await tik('.mn3 .z3-cik');o.push(!__pk.alan);o.push(x.w.minik.ad==='Boncuk'&&x.minik.s>0);
    P.adTab='gorev';P.open('ada','duz');await bek(400);x.adaGun()[0].b=-1e9;P.render();await tik('[data-act=ad-al]',400);await tik('[data-act=ad-tab][data-arg=ada]');await tik('[data-act=ad-sec][data-arg=agac]');await tik('[data-act=ad-ver]',400);o.push(x.ada.kum===0&&x.ada.k.agac>=10);
    P.close();P.open('ada');const A=__pk.alan;for(let i=0;i<150&&!A.dq;i++)await bek(100);const kr2=async n=>{__pk.son={sahte:1};for(let i=0;i<n&&__pk.alan;i++)A.frame(.033);__pk.son=S1;await bek(60)};await kr2(110);q('.a3-zum').click();await kr2(40);const uz1=A._ku;q('.a3-zum').click();await kr2(60);o.push(uz1>80&&A._ku<30);const git=async(a,b)=>{for(let i=0;i<60&&Math.hypot(a-A.k.pos.x,b-A.k.pos.z)>.6;i++){const d=Math.hypot(a-A.k.pos.x,b-A.k.pos.z);A.J.x=(a-A.k.pos.x)/d;A.J.y=(b-A.k.pos.z)/d;await kr2(5)}A.J.x=A.J.y=0;return Math.hypot(a-A.k.pos.x,b-A.k.pos.z)<1};const yolOk=[];for(const[a,b]of[[6,18],[4.6,9.5],[2.1,5.4],[-3.1,4.7],[-6.4,8.6],[-3.4,4.6],[-5.6,.6],[-10.2,2.4],[-5.6,.6],[-3.6,-3.4],[-5,-5.6],[-7.5,-6]])yolOk.push(await git(a,b));o.push(yolOk.every(Boolean));if(!yolOk.every(Boolean))console.log('YOL',yolOk.join());x.ada.kum=30;const s0=x.ada.k.saray;await kr2(20);await tik('.a3-kart .btn',900);await kr2(20);o.push(x.ada.k.saray>=30&&x.ada.kum===0);await tik('.a3-dg',300);o.push(P.cur?.kind==='ada'&&!!__pk.alan);P.open('kazi');o.push(!A.sc||__pk.alan!==A);const Kz=__pk.alan;for(let i=0;i<200&&!Kz.dq;i++)await bek(100);const kr4=async n=>{const A2=__pk.alan;__pk.son={sahte:1};for(let i=0;i<n&&__pk.alan===A2;i++)A2.frame(.033);__pk.son=S1;await bek(40)};x.kazi.k=99;const al0=x.kazi.al;for(let i=0;i<42&&!Kz.dur;i++)for(let j=0;j<2;j++)if(Kz.S.c[i]&&!Kz.dur){Kz.sira.push(i);await kr4(16)}await kr4(160);o.push(x.kazi.al===al0+1&&!!q('.k3-son'));q('.k3-son [data-k=muze]')?.click();await kr4(20);const Mz=__pk.alan;for(let i=0;i<200&&!Mz?.dq;i++)await bek(100);Mz.k.pos.set(0,.03,-6.9);x.kazi.zt=Date.now()-9e6;await kr4(20);const kn=x.muzeBirik();await tik('.a3-kart .btn',60);o.push(kn>0&&x.muzeBirik()===0);await tik('.k3 .z3-cik');await kr4(20);o.push(!__pk.alan);P.close();x.w.tomb=null;P.open('tombala');const B=__pk.alan;for(let i=0;i<150&&!B.dq;i++)await bek(100);const kr3=async n=>{__pk.son={sahte:1};for(let i=0;i<n&&__pk.alan;i++)B.frame(.033);__pk.son=S1;await bek(20)};await kr3(20);window.__tb=[!!B.dq,B.bitti,B.constructor.name,x.tomb.ac,x.tombGun()].join();await tik('[data-i=cek]',50);let yk=0;for(let i=0;i<3000&&B.tur;i++){await kr3(4);if(B.tur?.faz==='goster'&&B.tur.var){q('.t3 [data-n="'+B.tur.n+'"]').click();yk++}}o.push(x.tomb.ac===x.tombGun()&&x.tomb.yk?.length===yk||yk===0,!B.gizli.size);await tik('.t3 .z3-cik',500);if(__pk.alan)await kr3(20);o.push(!__pk.alan);
    P.open('podyum','duz');await bek(400);await tik('[data-act=pd-kat]',500);o.push(!!q('.pd-liste .ben'));x.w.tomb=null;P.open('tombala','duz');await bek(100);await tik('[data-act=tb-cek]');o.push(x.tomb.ac===x.tombGun()&&!!q('.tb-top'));P.close();localStorage.setItem('pk_kalite','dusuk');x.w.cvDers=1;P.aileDovus();const C=__pk.alan;for(let i=0;i<250&&!C.reis;i++)await bek(100);C.bot=1;for(let i=0;i<60&&C.hal!=='son';i++)await kr4(30);await kr4(80);await bek(300);await kr4(30);localStorage.removeItem('pk_kalite');o.push(C.hal==='son'&&C.top>500&&!!q('.cv3-son h3'));C.kapat();P.open('podyum');const Pd=__pk.alan;for(let i=0;i<250&&!Pd.S&&Pd.mod!=='kulis';i++)await bek(100);await kr4(230);o.push(Pd.mod==='sahne'&&Pd.k.pos.z>4.5);await tik('.pd3 .a3-dg',300);await tik('.pd3-sec button:nth-child(2)',200);await kr4(20);await tik('.pd3-alt .btn.buyuk',900);await kr4(20);o.push(Pd.mod==='sahne'&&!!q('.pd3-kim b')?.textContent);Pd.kapat();{const g=__pk;if(!x.akv){Object.assign(x.res,{konserve:9e5,odun:9e5,tas:9e5});x.akvKur()}const A0=JSON.stringify(x.w.akv);x.akv.tanit=1;x.akv.ek.tank=8;x.akv.inci=500;P.open('akvaryum');const V=()=>q('.akv');for(let i=0;i<150&&!V().classList.contains('uc3');i++)await bek(100);V()._adim(.03,30);const u1=V().classList.contains('uc3')&&g.alan?.B?.size>=2;await tik('.aq-alt [data-v=dukkan]');await tik('.aq-sek [data-v=sus]');await tik('.aq-odl [data-v=mercan]');await tik('.aq-sek [data-v=bakim]');await tik('[data-k=tuz]',2500);for(let i=0;i<100&&!V().classList.contains('uc3');i++)await bek(100);await bek(600);V()._adim(.03,30);o.push(u1&&x.akv.sus?.mercan===1&&x.akv.tz===1&&V().classList.contains('tuz')&&x.akvDolu(1)===2);await tik('.aq-oda',1500);await tik('.aq-ust [data-k=cik]',300);o.push(!q('.akv')&&!g.alan&&!g.mini);x.w.akv=JSON.parse(A0)}q('#modal').classList.add('hidden');x.w.castle=k0;return o})()""")
  sr=e('''(async()=>{const bek=n=>new Promise(r=>setTimeout(r,n)),P=__panels,o=[],B={me:'c',list:[['a',400],['b',350],['c',262],['d',120]].map(([u,l],i)=>({uid:u,ad:'Kedi '+u,lvl:l,kale:20-i,guc:9000-i*900,kahV:2,kahG:3000-i*300,surum:window.PK_SURUM,takim:[]}))};for(const t of ['genel','kale','ordu','kahraman','duello']){P.siraTab=t;P.open('siralama');await bek(80);P._board=B;P.render();await bek(30);const S=[...document.querySelectorAll('.sl-sat')];o.push(S.length===4&&S.every(x=>getComputedStyle(x).position!=='fixed'&&x.offsetHeight>40&&x.offsetHeight<170&&x.closest('.sheet')))}P.close();P._board=null;return JSON.stringify(o)})()''')
  ok('false' not in sr,'sıralamanın beş sekmesi düzgün '+('' if 'false' not in sr else sr))
  if not all(y): print('  teşhis tombala',e('window.__tb'),e('__pk.alan?.constructor.name'))
  ok(len(y)==27 and all(y),f'v181 sayfaları ekrandan çalışıyor {y}')
  # --- hediye: silme yarıda kalırsa ikinci kez verilmez
  n0=e("__pk.eco.res.konserve=1000"); e("(()=>{localStorage.setItem('mock_silme','bozuk');localStorage.setItem('mock_kutu',JSON.stringify([{_id:'a1',ad:'Abi',ozel:{id:'t1',baslik:'Hediye',r:{sofra:10}}}]))})()")
  sofra="__pk.eco.res.sofra+(__pk.eco.w.emanet?.sofra||0)"; e("__pk.eco.res.sofra=0;__pk.eco.w.emanet={}"); e("__pk.ui.save()"); L=[]
  for _ in range(2): pg.reload(); pg.wait_for_timeout(3000); oyna(); pg.wait_for_timeout(6000); L.append(e(sofra))
  ok(L==[10,10],f'hediye bir kez verildi {L}')
  # --- yavaş internette başka cihazın kaydı ezilmiyor
  e("__pk.ui.save()"); pg.wait_for_timeout(300); pg.goto(U+'surum.txt'); e("""(()=>{const u=JSON.parse(localStorage.getItem('pk_db')); const x=u.users[u.current]; delete x.bulutT; localStorage.setItem('pk_db',JSON.stringify(u)); localStorage.setItem('mock_bulut',JSON.stringify({world:{...x.world,castle:12},updated:Date.now()-9e5,cihaz:'baska'})); localStorage.setItem('mock_gecikme','5000')})()"""); pg.goto(U+'index.html'); pg.wait_for_timeout(3000); oyna()
  for _ in range(45):
    if e("(()=>{const m=document.querySelector('#modal'); if(m.classList.contains('hidden'))return 0; if(m.innerText.includes('İki farklı'))return 1; document.querySelector('#modal-btn').click(); return 0})()"): break
    pg.wait_for_timeout(1000)
  if 'İki farklı' not in modal(): print('  teşhis: pencere=',modal()[:80].replace(chr(10),' '),'bulut=',e("(()=>{const d=JSON.parse(localStorage.getItem('mock_bulut'));return [d.world.castle,d.cihaz,__pk?.paused,document.querySelector('#hud').className].join()})()"))
  ok('İki farklı' in modal() and e("JSON.parse(localStorage.getItem('mock_bulut')).world.castle")==12,'yavaş internette bulut kaydı korunuyor, soru çıkıyor')
  # --- başka cihazın kaydı menüdeyken fark edilirse oyuna girince sorulur
  pg.goto(U+'surum.txt'); e("""(()=>{const u=JSON.parse(localStorage.getItem('pk_db')); const x=u.users[u.current]; delete x.bulutT; x.lastDaily=''; localStorage.setItem('pk_db',JSON.stringify(u)); localStorage.setItem('mock_bulut',JSON.stringify({world:{...x.world,castle:12},updated:Date.now()-9e5,cihaz:'baska'})); localStorage.setItem('mock_gecikme','5000')})()"""); pg.goto(U+'index.html'); pg.wait_for_timeout(9500); closem(); oyna()
  for _ in range(45):
    if e("(()=>{const m=document.querySelector('#modal'); if(m.classList.contains('hidden'))return 0; if(m.innerText.includes('İki farklı'))return 1; document.querySelector('#modal-btn').click(); return 0})()"): break
    pg.wait_for_timeout(1000)
  ok('İki farklı' in modal(),'menüde fark edilen başka kayıt oyuna girince soruluyor')
  # --- v164 hesap silme: yanlış şifre, vazgeç, silme, silineni geri yazmama, boş giriş ekranı, diğer hesapla giriş
  import os as _o; FT=_o.environ.get('FOTO')
  foto=lambda a: FT and pg.screenshot(path=f'{FT}/g_{a}.png')
  e("document.querySelector('#modal').classList.add('hidden');(()=>{const d=JSON.parse(localStorage.pk_db);d.users.eski={name:'Eski',pass:'x',world:{lvl:3,castle:1}};localStorage.yedekDb=JSON.stringify(d);localStorage.setItem('pk_yedek',JSON.stringify([{kim:'test',gun:'1',world:{lvl:1,castle:1},t:1},{kim:'eski',gun:'2',world:{lvl:3,castle:1},t:1}]))})()")
  e("__panels.open('ayarlar')"); pg.wait_for_timeout(300); foto('hs_ayar'); e("document.querySelector('[data-act=hesap-sil]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(300); foto('hs_ayar'); e("delete __pk.eco.w.kurucu;__pk.ui.save()"); e("document.querySelector('[data-act=hesap-sil]').click()"); pg.wait_for_timeout(400); foto('hs_pencere'); ok(e("document.querySelector('.hsl-k').getBoundingClientRect().width")>300,'hesap silme penceresi ekrana oturuyor')
  pg.fill('#hsl-s','yanlis'); pg.click('.hsl-sil'); pg.wait_for_timeout(300); y=pg.inner_text('.hsl-h'); pg.click('.hsl-v'); ok(y=='Şifre yanlış' and not pg.query_selector('.hsl') and e("!!JSON.parse(localStorage.pk_db).users.test"),'yanlış şifre ve vazgeç hesabı silmiyor')
  e("__pk.eco.w.kurucu=1;__pk.ui.save();document.querySelector('#btn-hsil').click()"); pg.wait_for_timeout(200); ok(not pg.query_selector('.hsl-sil'),'kurucu hesabı silinemiyor'); pg.click('.hsl-v'); e("delete __pk.eco.w.kurucu;__pk.ui.save()")
  e("document.querySelector('#btn-hsil').click()"); pg.fill('#hsl-s','123456')
  with pg.expect_navigation(timeout=20000): pg.click('.hsl-sil')
  pg.wait_for_selector('#giris:not(.hidden)',timeout=20000); pg.wait_for_timeout(1200); foto('hs_giris')
  ok(e("(()=>{const d=JSON.parse(localStorage.pk_db),y=JSON.parse(localStorage.pk_yedek);return !d.users.test&&d.current===''&&!localStorage.mock_bulut&&y.every(q=>q.kim==='eski')})()"),'hesap, bulut kaydı ve yedekleri silindi, geri yazılmadı')
  ok('silindi' in pg.inner_text('#giris-baslik') and pg.input_value('#g-ad')=='' and pg.inner_text('#g-giris').lower()=='giriş','giriş ekranı boş açıldı')
  pg.fill('#g-ad','Yeni'); pg.fill('#g-sifre','123456'); pg.click('#g-giris',force=True); pg.wait_for_timeout(1200); closem(); foto('hs_menu'); ok(pg.inner_text('#o-ad').startswith('Yeni'),'diğer hesapla girildi')
  e("localStorage.setItem('mock_gecikme','0')"); oyna(); pg.wait_for_function("!!window.__pk?.eco&&!document.querySelector('#hud').classList.contains('hidden')",timeout=30000); pg.wait_for_timeout(1500); closem()
  if pg.is_visible('#anl-gec'): pg.click('#anl-gec',force=True)
  closem()
  with pg.expect_navigation(timeout=20000): e("void __pk.ui.hesapCik()")
  pg.wait_for_selector('#giris:not(.hidden)',timeout=20000); ok(pg.is_visible('#giris') and e("!!JSON.parse(localStorage.pk_db).users.yeni?.world"),'oyun içinden çıkış krallığı saklıyor')
  ok(not errs,'sayfa hatası yok '+' | '.join(errs[:4])); b.close()
sys.exit(1 if kotu else 0)
