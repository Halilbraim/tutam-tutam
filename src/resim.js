// Dükkân ve göstergedeki ürün resimleri: oyunun kendi modelleri bir kez, ana tuvalin köşesine çizilip kopyalanır.
import * as THREE from 'three';
import { EL_ALETI } from './el.js';
import { MAKINE, koyun, keci, kaz, robot, dron, esyaModel } from './modeller.js';
import { ortak } from './cim.js';
import { ALETLER } from './ekonomi.js';

const KARA = new THREE.Color(0), AK = new THREE.Color(0xffffff);
// Modelin karedeki duruşu (x, y, z dönüşü; önce y). Makinelerin önü -z'dedir.
const DURUS = {
  tirnak: [0.75, -0.9, 0.25], kagit: [1.25, -1.0, 0], cim: [1.05, -1.0, 0], cit: [1.05, -1.0, 0], akulu: [0.45, 2.2, 0], budayici: [0.35, -1.15, 0], orak: [1.2, 0.2, 0.5], tirpan: [0.5, -0.75, 0.1], misina: [0.35, -1.15, 0],
  itmeli: [0.3, 2.45, 0], motorlu: [0.35, 2.45, 0], silindirli: [0.35, 2.45, 0], sifir: [0.28, 2.5, 0], kanatli: [0.24, 2.5, 0], traktor: [0.28, 2.5, 0], bicer: [0.22, 2.5, 0], koyun: [0.18, 2.3, 0], keci: [0.14, 2.3, 0], kaz: [0.16, 2.25, 0], robot: [0.5, 2.5, 0], dron: [0.3, 0.5, 0],
};
// Kayıp eşyaların duruşu; yazılmayanlar hafif yandan
const ESYA_DURUS = { 5: [1.15, 0.35, 0], 6: [1.15, -0.35, 0], 11: [1.15, 0.3, 0], 10: [1.0, 0.4, 0], 4: [0.75, 0.5, 0], 15: [0.12, 0.4, 0], 9: [0.25, 0.4, 0] };
const YAP = { koyun, keci, kaz: () => { const g = new THREE.Group(); for (const [x, z, y] of [[0, 0, 0], [0.42, 0.30, 0.5], [-0.36, 0.42, -0.35]]) { const k = kaz(); k.oyna(0, 2 + x * 9, false); k.g.position.set(x, 0, z); k.g.rotation.y = y; g.add(k.g); } return { g }; }, robot, dron }, l = new Map(), esya = n => { const g = new THREE.Group(); g.add(esyaModel(n)); return { g }; }; let s, k, dis;

/** Resimdeki bıçak genişliği: modelin esnemediği hâl */
const EN_ = { silindirli: 0.36, sifir: 0.4, kanatli: 0.95 };
/** Ürünün resmi (data URL). İlk istekte çizilir. Çizim döngüsünün dışında çağrılmalı: ana tuvale yazar, sonraki kare üstünü örter. */
export function resim(G, ad, kat = 1) {
  const an = ad + kat, EN = kat > 1 ? 960 : 384, BOY = kat > 1 ? 480 : 240, en = /^esya(\d+)$/.exec(ad); if (l.has(an)) return l.get(an);
  if (!s) { s = new THREE.Scene(); const g = new THREE.DirectionalLight(0xfff4e0, 3), h = new THREE.HemisphereLight(0xeaf3ff, 0x5d6b52, 2.1), arka = new THREE.DirectionalLight(0xffffff, 2.4); g.position.set(-0.5, 0.9, 0.8); arka.position.set(0.9, 0.7, -0.6); s.add(g, h, arka); k = new THREE.OrthographicCamera(); dis = new THREE.Group(); s.add(dis); }
  s.environment = G.stad.cevre.texture; s.environmentIntensity = 0.7;
  const a = ALETLER.find(q => q.id === ad), m = a ? a.g ? MAKINE[ad](EN_[ad] || a.g) : EL_ALETI[ad]() : en ? esya(+en[1]) : YAP[ad](); for (const e of m.eller || []) e.g.visible = false; if (m.kisi) m.kisi.g.visible = false; /* makineyi kullanan karakter resme girmez */
  if (ad === 'koyun' || ad === 'keci') m.oyna(0, 0, false); // bacaklar yerine otursun
  if (m.eller && !a.g) { m.oyna(0, 0, false); m.g.position.set(0, 0, 0); m.g.rotation.set(0, 0, 0); }
  const [x, y, z] = en ? ESYA_DURUS[en[1]] || [0.6, 0.6, 0] : DURUS[ad]; dis.rotation.set(0, 0, 0); dis.rotation.order = 'ZXY'; dis.rotation.set(x, y, z); dis.add(m.g); dis.updateMatrixWorld(true);
  const kutu = new THREE.Box3(), t = new THREE.Box3(); m.g.traverseVisible(o => { if (o.isMesh) kutu.union(t.setFromObject(o, true)); });
  const c = kutu.getCenter(new THREE.Vector3()), b = kutu.getSize(new THREE.Vector3()), o = EN / BOY, yr = Math.max(b.y, b.x / o) * 0.56; Object.assign(k, { left: -yr * o, right: yr * o, top: yr, bottom: -yr, near: 0.01, far: b.z + 2 }); k.position.set(c.x, c.y, kutu.max.z + 1); k.updateProjectionMatrix();
  const u = kopyala(G, EN, BOY, z => { s.background = z; G.r.render(s, k); });
  m.g.removeFromParent(); m.g.traverse(q => { if (q.geometry && !q.geometry.userData.kalici) q.geometry.dispose(); if (q.material?.map) { q.material.map.dispose(); q.material.dispose(); } });
  l.set(an, u); return u;
}
/** Ana tuvalin köşesine çizer, arkası saydam kopyasını verir. Ana tuvalin saydamlığı yok: aynı kare bir kara, bir ak zeminde çizilir, ikisinin farkı saydamlığı verir. */
function kopyala(G, EN, BOY, ciz) {
  const r = G.r, pr = r.getPixelRatio(), oto = r.autoClear, tuval = document.createElement('canvas'); tuval.width = EN; tuval.height = BOY; const n = Math.min(1, r.domElement.width / EN, r.domElement.height / BOY), w = Math.floor(EN * n), h = Math.floor(BOY * n);
  r.autoClear = true; r.setViewport(0, 0, w / pr, h / pr); r.setScissor(0, 0, w / pr, h / pr); r.setScissorTest(true); ciz(KARA); const x = tuval.getContext('2d', { willReadFrequently: true }), al = () => { x.drawImage(r.domElement, 0, r.domElement.height - h, w, h, 0, 0, EN, BOY); return x.getImageData(0, 0, EN, BOY); }, kr = al(); ciz(AK); const p = kr.data, q = al().data;
  for (let i = 0; i < p.length; i += 4) { const a = 255 - Math.max(0, Math.min(q[i] - p[i], q[i + 1] - p[i + 1], q[i + 2] - p[i + 2])); p[i + 3] = a; if (a && a < 255) for (let j = 0; j < 3; j++) p[i + j] = p[i + j] * 255 / a; } x.putImageData(kr, 0, 0); r.setScissorTest(false); r.setViewport(0, 0, innerWidth, innerHeight); r.autoClear = oto; return tuval.toDataURL('image/webp', 0.88);
}

// Stadyum sayfası: her yerin o anki hâlinden bir fotoğraf. [kameranın yeri, baktığı yer, görüş açısı]
const BAK = {
  kulube: [[-9.5, 2.4, -32.5], [-19, 1.2, -41], 42], bayrak: [[20, 8, 6], [44, 24, -48], 32], duvar: [[24, 1.8, -33], [6, 1.3, -43], 34], alt: [[-24, 4.5, 28], [-32, 5.4, 52], 46], pist: [[-34, 1.9, -36.4], [-22, 0, -39.4], 46],
  isik: [[0, 5, 8], [-45, 23, -31], 22], ust: [[2, 11, 4], [0, 16, 56], 34], led: [[14, 9, 30], [2, 11, 54], 22], skor: [[26, 8, 0], [66, 17.5, 0], 34], cati: [[-14, 5, -22], [12, 24, -52], 50],
};
const yl = new Map();
export function yapiResim(G, id) {
  const an = [id, JSON.stringify(G.stad.yapi), G.D.sezon, G.stad.takim].join(); if (yl.has(an)) return yl.get(an); if (yl.size > 60) yl.clear();
  // Oyunun kendi çizimi kullanılır: ayrı bir çizim yolu bütün malzemeleri yeniden derletip ekranı 3 saniye dondurur
  const { kam } = G, [p, h, f] = BAK[id], yer = kam.position.clone(), don = kam.rotation.clone(), fov = kam.fov, uz = G.kamUzak, n = ortak.uN.value.clone(); kam.position.set(...p); kam.lookAt(...h); kam.fov = f; kam.updateProjectionMatrix(); ortak.uN.value.set(0, 0, 0, 0); G.kamUzak = true; G.ciz();
  const d = G.r.domElement, w = Math.min(d.width, d.height * 1.6), y = w / 1.6, c = document.createElement('canvas'); c.width = 416; c.height = 260; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(d, (d.width - w) / 2, (d.height - y) / 2, w, y, 0, 0, 416, 260);
  kam.position.copy(yer); kam.rotation.copy(don); kam.fov = fov; kam.updateProjectionMatrix(); kam.updateMatrixWorld(); G.kamUzak = uz; ortak.uN.value.copy(n); const u = c.toDataURL('image/webp', 0.86); yl.set(an, u); return u;
}
