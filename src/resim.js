// Dükkân ve göstergedeki ürün resimleri: oyunun kendi modelleri bir kez, ana tuvalin köşesine çizilip kopyalanır.
import * as THREE from 'three';
import { EL_ALETI } from './el.js';
import { MAKINE, koyun, robot, dron } from './modeller.js';
import { ALETLER } from './ekonomi.js';

const ZEMIN = '#33413a';
// Modelin karedeki duruşu (x, y, z dönüşü; önce y). Makinelerin önü -z'dedir.
const DURUS = {
  tirnak: [0.75, -0.9, 0.25], kagit: [1.25, -1.0, 0], cim: [1.05, -1.0, 0], orak: [1.2, 0.2, 0.5], tirpan: [0.5, -0.75, 0.1], misina: [0.35, -1.15, 0],
  itmeli: [0.3, 2.45, 0], motorlu: [0.35, 2.45, 0], traktor: [0.28, 2.5, 0], bicer: [0.22, 2.5, 0], koyun: [0.18, 2.3, 0], robot: [0.5, 2.5, 0], dron: [0.3, 0.5, 0],
};
const YAP = { koyun, robot, dron }, l = new Map(); let s, k, dis;

/** Ürünün resmi (data URL). İlk istekte çizilir. Çizim döngüsünün dışında çağrılmalı: ana tuvale yazar, sonraki kare üstünü örter. */
export function resim(G, ad, kat = 1) {
  const an = ad + kat, EN = 384 * kat, BOY = 240 * kat; if (l.has(an)) return l.get(an);
  if (!s) { s = new THREE.Scene(); s.background = new THREE.Color(ZEMIN); const g = new THREE.DirectionalLight(0xfff4e0, 3), h = new THREE.HemisphereLight(0xeaf3ff, 0x5d6b52, 2.1); g.position.set(-0.5, 0.9, 0.8); s.add(g, h); k = new THREE.OrthographicCamera(); dis = new THREE.Group(); s.add(dis); }
  s.environment = G.stad.cevre.texture; s.environmentIntensity = 0.7;
  const a = ALETLER.find(q => q.id === ad), m = a ? a.g ? MAKINE[ad](a.g) : EL_ALETI[ad]() : YAP[ad](); for (const e of m.eller || []) e.g.visible = false;
  if (m.eller && !a.g) { m.oyna(0, 0, false); m.g.position.set(0, 0, 0); m.g.rotation.set(0, 0, 0); }
  const [x, y, z] = DURUS[ad]; dis.rotation.set(0, 0, 0); dis.rotation.order = 'ZXY'; dis.rotation.set(x, y, z); dis.add(m.g); dis.updateMatrixWorld(true);
  const kutu = new THREE.Box3(), t = new THREE.Box3(); m.g.traverseVisible(o => { if (o.isMesh) kutu.union(t.setFromObject(o, true)); });
  const c = kutu.getCenter(new THREE.Vector3()), b = kutu.getSize(new THREE.Vector3()), o = EN / BOY, yr = Math.max(b.y, b.x / o) * 0.56; Object.assign(k, { left: -yr * o, right: yr * o, top: yr, bottom: -yr, near: 0.01, far: b.z + 2 }); k.position.set(c.x, c.y, kutu.max.z + 1); k.updateProjectionMatrix();
  const r = G.r, pr = r.getPixelRatio(), oto = r.autoClear, tuval = document.createElement('canvas'); tuval.width = EN; tuval.height = BOY; const n = Math.min(1, r.domElement.width / EN, r.domElement.height / BOY), w = Math.floor(EN * n), h = Math.floor(BOY * n);
  r.autoClear = true; r.setViewport(0, 0, w / pr, h / pr); r.setScissor(0, 0, w / pr, h / pr); r.setScissorTest(true); r.render(s, k); tuval.getContext('2d').drawImage(r.domElement, 0, r.domElement.height - h, w, h, 0, 0, EN, BOY); r.setScissorTest(false); r.setViewport(0, 0, innerWidth, innerHeight); r.autoClear = oto;
  m.g.removeFromParent(); m.g.traverse(q => { if (q.geometry && !q.geometry.userData.kalici) q.geometry.dispose(); if (q.material?.map) { q.material.map.dispose(); q.material.dispose(); } });
  const u = tuval.toDataURL('image/webp', 0.88); l.set(an, u); return u;
}
