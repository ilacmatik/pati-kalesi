// v178: Blender'da yapılan liman ve gemiler (img/3d/liman.glb). Kod modeli yerinde durur; bu model inince onun üstüne giydirilir, inmezse eski görünüm kalır.
import * as THREE from 'three';
const ADRES = 'img/3d/liman.glb?k=1'; let soz = null, L = null, hata = 0;
const yukle = () => soz ??= import('../lib/gltf.min.js').then(async (G) => { const g = await new G.GLTFLoader().loadAsync(ADRES); L = {}; for (const o of [...g.scene.children]) { o.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; if (m.material.map) m.material.map.anisotropy = 4; } }); L[o.name] = o; } }).catch((e) => { soz = null; if (++hata === 1) window.pkHata?.(e, 'liman3d'); });
// m: kodla yapılmış model; ad: Blender dosyasındaki karşılığı. Hafif ayarda eski model görünür.
export function giydir3(m, ad, hafif) {
  if (!m) return; const v = !hafif && !!ad; if (v && !L) { if (hata < 3) yukle(); return; } const u = m.userData; if (u.y3 === v || (!u.y3 && !v)) return; u.y3 = v;
  if (!u.y3g) { if (!L[ad]) return; u.y3a = []; m.traverse((o) => { if (o.isMesh) u.y3a.push(o); }); u.y3g = L[ad].clone(); m.add(u.y3g); }
  u.y3g.visible = v; for (const o of u.y3a) o.layers.set(v ? 31 : 0); // eski gövde çizilmez ama yerinde kalır
}
