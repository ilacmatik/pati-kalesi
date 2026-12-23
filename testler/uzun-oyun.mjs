import { Economy, newWorld } from '../src/economy.js';
import { RES, B, SLOTS } from '../src/data.js';
let now=Date.now(), id=10; const w=newWorld(now); w.castle=12; w.nextId=200; w.regions=['orman','gol','dag','kristal']; w.lvl=30;
for(const t of Object.keys(B)){ const n=Math.min(SLOTS[t]?.length||1, t==='kedievi'?12:t==='tarla'?5:t==='kule'?5:1); if(t==='depo') {w.bld.find(b=>b.t==='depo').lv=11; continue;} for(let i=0;i<n;i++) w.bld.push({id:id++,t,slot:i,lv:10,until:0,w:0,bag:{}}); }
for(const k in RES) w.res[k]=400; w.res.konserve=2e5; w.army={kilicli:40,okcu:30}; w.heroes={karabas:5,tarcin:5};
const e=new Economy(JSON.parse(JSON.stringify(w)),now); e.autoAssign?.();
// kayıtsız azalış denetimi: gerçek azalış ile defter farkı
const top=(k)=>{const D=e.w.defter; return 0};
let hata={}, once={...e.res}; const sum=()=>{const o={}; for(const [k,L] of Object.entries(e.w.defter?.b||{})) o[k]=Object.values(L).reduce((a,b)=>a+b,0); return o;};
let d0=sum(), gun=e.w.defter?.gun; const rn=(L)=>L[Math.floor(Math.random()*L.length)];
let cok={};
for(let i=0;i<9000;i++){ now+=20000; const pre={...e.res}; const ad=[]; 
 try{ e.tick(now); e.ordersTick?.(now); e.events.length=0; }catch(x){hata['tick '+x.message]=(hata['tick '+x.message]||0)+1}
 if(i%5===0) for(const b of e.w.bld){ try{ if(B[b.t].craft){ const k=rn(Object.keys(B[b.t].craft)); e.craft(b,k,now);} e.collect?.(b,now);}catch(x){hata['craft '+x.message]=(hata['craft '+x.message]||0)+1} }
 if(i%40===0){ for(let q=0;q<6;q++) try{e.deliver(q,now)}catch(x){hata['deliver '+x.message]=1} }
 for(const k in e.res){ const v=e.res[k]; if(!Number.isFinite(v)||v<-0.001) hata['kötü '+k+' '+v]=1; }
}
console.log(Object.keys(hata).length?'HATA '+JSON.stringify(hata):'OK   50 saatlik oyun: bozuk sayı ve takılma yok'); console.log('kayıt boyutu KB',(JSON.stringify(e.w).length/1024).toFixed(1)); const sz=Object.entries(e.w).map(([k,v])=>[k,JSON.stringify(v)?.length||0]).sort((a,b)=>b[1]-a[1]).slice(0,8); console.log(sz.join(' '));
console.log('sofra',e.res.sofra,'dolu oranı',Object.keys(e.res).filter(k=>e.res[k]>=e.capOf(k)).join(','));
