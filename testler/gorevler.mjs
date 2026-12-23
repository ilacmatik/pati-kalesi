import { Economy, newWorld } from '../src/economy.js';
import { RES, DAILY, B } from '../src/data.js';
let now=Date.now(); const ok=(c,m)=>console.log(c?'OK  ':'HATA',m);
const w=newWorld(now); w.castle=9; w.nextId=90; w.regions=['orman','gol','dag']; let id=10;
for(const [t,lv] of [['oduncu',7],['tarla',7],['pazar',6],['suthane',6],['firin',6],['kisla',7],['okcu',5],['terzi',5],['postane',5],['vergid',5],['kervansaray',5],['akademi',4],['iksir',3],['salon',3]]) w.bld.push({id:id++,t,slot:0,lv,until:0,w:2,bag:{}});
for(let i=0;i<6;i++) w.bld.push({id:id++,t:'kedievi',slot:i,lv:7,until:0,w:0});
// eski günlük kaydı
w.daily={day:'eski',list:[{id:'havuc',need:9,base:0,claimed:false}]}; w.sezon={k:'x',puan:0,al:-1}; w.weekly={week:'x',pts:70,opened:true};
const e=new Economy(JSON.parse(JSON.stringify(w)),now); for(const k in RES) e.res[k]=500;
const u0=e.unitStats('kilicli').dmg, t=e.tahsilat(); ok(t.hazir&&t.n>0,'vergi '+t.n); ok(e.tahsilEt().ok&&!e.tahsilat().hazir,'tahsil bir kez');
ok(e.uniformaDik('asker').ok,'üniforma'); ok(e.unitStats('kilicli').dmg>=u0,'asker '+u0+' > '+e.unitStats('kilicli').dmg); ok(!e.uniformaDik('isci').ok,'aynı anda tek');
let tur={}, hata=0; for(let i=0;i<200;i++){ const n=now+i*6*3600e3, K=e.konuk(n); tur[K.ad]=(tur[K.ad]||0)+1; for(const [k,v] of Object.entries(K.ver)) if(!RES[k]||!(v>0)||!e.acikMi(k)) hata++; for(const k in e.res) e.res[k]=9000; e.res.konserve=9e4; const r=e.konukAgirla(n); if(!r.ok) {hata++; console.log(K,r)} if(e.konukAgirla(n).ok) hata++; } ok(!hata,'konuk '+JSON.stringify(tur));
ok(e.postaAc().ok&&!e.postaAc().ok&&e.w.postaLog.length===1,'posta');
const T=e.dailyTasks(now); console.log(T.map(x=>x.t+' → '+JSON.stringify(x.reward)).join('\n')); ok(T.length===5,'5 görev');
for(const q of e.w.daily.list) q.base=-1e9; let son; for(let i=0;i<5;i++) son=e.claimDaily(i,now); ok(son.hepsi,'günün ödülü '+JSON.stringify(son.hepsi));
e.sezon.puan=99999; let n=0; while(e.sezonAl(e.sezon.al+1).ok) n++; ok(n===60,'sezon '+n);
for(const b of e.w.bld){ const a=e.tavsiye(b), k=e.etkinlikIpucu(b); if(a.some(x=>!x.t||/undefined|NaN/.test(x.t+x.a))) console.log('HATA',b.t,a);} ok(1,'tavsiye'); ok(e.eventTiers().length===7&&[0,1,2,3,4,5,6].every(i=>e.eventReward(i)),'etkinlik 7 basamak');
ok(Object.values(e.res).every(Number.isFinite),'NaN yok');
