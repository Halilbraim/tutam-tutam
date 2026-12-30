import { t } from './dil.js';
// Biçme makinelerinin, yardımcıların ve kayıp eşyaların modelleri. Makineler ve hayvanlar Blender modelidir, eşyalar da öyle (blender/esya.py).
import * as THREE from 'three';
import { tuval } from './yap.js';
import { Kurk } from './kurk.js';
import { modelMesh, MAFSAL } from './model.js';
import { El } from './el.js';

const grup = (...m) => { const g = new THREE.Group(); g.add(...m); return g; };

/** Gidonu ya da direksiyonu tutan iki el */
const gidon = (x, y, z) => [1, -1].map(s => new El('el_yumruk', s < 0).tut([s * x, y, z], [-s, 0, 0], [0, 0.35, 1]));
const direksiyon = r => [1, -1].map(s => new El('el_yumruk', s < 0).tut([s * r, 0, 0], [0, 1, 0], [s * 0.15, 0, 1]));
/** Blender modeli, istenen yerde; en: bıçak genişliğine göre enine esneme */
const parca = (ad, x = 0, y = 0, z = 0, en = 1) => { const m = modelMesh(ad), p = MAFSAL[ad]?.p; m.position.set(x + (p?.[0] || 0), y + (p?.[1] || 0), z + (p?.[2] || 0)); m.scale.x = en; return m; };
/** Tekerlek: önce direksiyonla döner, sonra yuvarlanır */
const tekerler = (ad, r, x, z, olcek = 1) => [-1, 1].map(s => { const m = parca(ad, s * x, r, z); m.scale.setScalar(olcek); m.rotation.order = 'YXZ'; m.userData.r = r; return m; });
const yuvarla = (l, yol, kir = 0) => { for (const m of l) { m.rotation.x -= yol / m.userData.r; m.rotation.y += (kir - m.rotation.y) * 0.12; } };

// Yerde giden makineler dünya uzayındadır: ileri = -z, y = 0 zemin. `w` yarı genişlik (geliştirmeyle büyür). Modeller: blender/makine.py
export const MAKINE = {
  itmeli(w) {
    const k = w / 0.2, t = tekerler('itmeli_teker', 0.15, w + 0.045, 0), s = parca('itmeli_silindir', 0, 0.14, 0, k), e = gidon(0.22, 1.02, 1.02);
    return { eller: e, g: grup(parca('itmeli_tabla', 0, 0, 0, k), parca('itmeli_gidon'), s, ...t, ...e.map(q => q.g)), oyna(v, d) { yuvarla(t, v * d); s.rotation.x -= v * d * 13; } };
  },
  motorlu(w) {
    const t = [...tekerler('motorlu_teker', 0.12, w + 0.05, -0.30), ...tekerler('motorlu_teker', 0.12, w + 0.05, 0.30)], e = gidon(0.175, 1.03, 1.13), m = grup(parca('motorlu_tabla', 0, 0, 0, w / 0.26), parca('motorlu_govde'), ...e.map(q => q.g));
    return { eller: e, g: grup(m, ...t), oyna(v, d, z) { yuvarla(t, v * d); m.position.y = Math.sin(z * 95) * 0.0016; } };
  },
  traktor(w) {
    const on = tekerler('traktor_tekerA', 0.2, 0.42, -0.85), ar = tekerler('traktor_tekerB', 0.33, 0.52, 0.5), e = direksiyon(0.19), d = grup(modelMesh('direksiyon'), ...e.map(q => q.g)); d.position.set(0, 1.22, -0.2); d.rotation.x = -0.75;
    const sr = parca('surucu_traktor'), m = grup(parca('traktor'), parca('traktor_tabla', 0, 0, 0, w / 0.4), d, sr); // sürücü yalnız dışarıdan bakınca görünür (alet.js)
    sr.visible = false; return { surucu: sr, omuz: [0.205, 1.366, 0.392], eller: e, g: grup(m, ...on, ...ar), oyna(v, dt, t, don) { const k = Math.max(-0.6, Math.min(0.6, don * 0.45)); yuvarla(on, v * dt, k); yuvarla(ar, v * dt); d.rotation.z += (don * 0.9 - d.rotation.z) * Math.min(1, dt * 6); m.position.y = Math.sin(t * 70) * 0.0018; } };
  },
  bicer(w) {
    const k = w / 0.85, on = tekerler('bicer_tekerA', 0.72, 0.95, -0.5), ar = tekerler('bicer_tekerB', 0.42, 0.8, 1.9), c = parca('bicer_dolap', 0, 0.68, -3.4, k), h = parca('bicer_helezon', 0, 0.33, -2.95, k), e = direksiyon(0.2), q = modelMesh('direksiyon'), d = grup(q, ...e.map(a => a.g)); q.scale.setScalar(1.03); d.position.set(0, 2.38, -1.02); d.rotation.x = -0.7;
    const yz = tuval(1024, 128, (x, a, b) => { x.clearRect(0, 0, a, b); x.font = '900 92px "Tutam Genis", sans-serif'; x.textBaseline = 'middle'; const bas = (a - x.measureText('TUTAM 9000').width) / 2; x.fillStyle = '#7d0f16'; x.fillText('TUTAM', bas, 70); const u = x.measureText('TUTAM ').width; x.fillStyle = '#1a1d1f'; x.fillText('9000', bas + u, 70); }), ym = new THREE.MeshStandardMaterial({ map: yz, transparent: true, roughness: 0.45 }), yan = [-1, 1].map(s => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.2125), ym); p.position.set(s * 0.872, 1.80, 1.10); p.rotation.y = s * Math.PI / 2; return p; });
    const sr = parca('surucu_bicer'), m = grup(parca('bicer'), d, sr, ...yan); sr.visible = false; return { surucu: sr, omuz: [0.205, 2.588, -0.326], eller: e, g: grup(m, parca('bicer_tabla', 0, 0, 0, k), c, h, ...on, ...ar), oyna(v, dt, t, don) { yuvarla(on, v * dt); yuvarla(ar, v * dt, Math.max(-0.5, Math.min(0.5, -don * 0.5))); c.rotation.x -= (1.2 + Math.abs(v) * 1.1) * dt; h.rotation.x -= (3 + Math.abs(v) * 2.4) * dt; d.rotation.z += (don * 0.9 - d.rotation.z) * Math.min(1, dt * 6); m.position.y = Math.sin(t * 60) * 0.0022; } };
  },
};

let yun, koyunNo = 0;
export function koyun(tel) {
  yun ||= new Kurk(tel, false, { kil: [0.026, 235, 0.0030, 0.25], uz: 9, n: 20 }); const no = koyunNo++ % 24, P = (ad, x = 0, z = 0) => { const m = yun.mesh(ad, '#' + no), p = MAFSAL[ad]?.p; m.position.set(x + (p?.[0] || 0), p?.[1] || 0, z + (p?.[2] || 0)); return m; };
  const b = P('koyun_bas'), ba = [[-0.12, -0.21], [0.12, -0.21], [-0.12, 0.25], [0.12, 0.25]].map(([x, z]) => P('koyun_bacak', x, z)), g = grup(P('koyun_govde'), b, ...ba); g.traverse(m => { m.receiveShadow = true; });
  let e = 0; return { g, uzaklik(u) { for (const m of g.children) if (m.geometry.isInstancedBufferGeometry) m.geometry.instanceCount = u < yun.uz ? yun.n + 1 : 1; }, oyna(v, t, yiyor) { ba.forEach((m, i) => { m.rotation.x = Math.sin(t * 9 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5 * v; }); e += ((yiyor ? 1 : 0) - e) * 0.12; b.position.y = 0.62 - 0.25 * e + Math.sin(t * 11) * 0.014 * e; b.rotation.x = -0.75 * e + Math.sin(t * 0.9) * 0.08 * (1 - e); b.rotation.y = Math.sin(t * 0.53) * 0.3 * (1 - e) + Math.sin(t * 7) * 0.09 * e; b.rotation.z = Math.sin(t * 5.5) * 0.06 * e; } };
}
export function robot() { const g = grup(parca('robot')); g.children[0].receiveShadow = true; return { g, oyna() {} }; }
export function dron() {
  const g = grup(parca('dron')); for (const x of [-1, 1]) for (const z of [-1, 1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x222222, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })); m.position.set(x * 0.4, 0.108, z * 0.4); g.add(m); }
  return { g, oyna() {} };
}

// Uzun çimin altında kalan 16 kayıp eşya
export const ESYALAR = [
  { ad: t('Hakem düdüğü'), not: t('Son maçtan beri susuyor.') },
  { ad: t('Sol krampon'), not: t('Sağını hâlâ arayan bir forvet var.') },
  { ad: t('Patlak top'), not: t('O golü sayan olmadı.') },
  { ad: t('Kaleci eldiveni'), not: t('Tek eliyle kurtardığı söylenir.') },
  { ad: t('Kaptanlık bandı'), not: t('Üstünde küçük bir "K" var.') },
  { ad: t('Kırmızı kart'), not: t('Hakem cebinden düşürmüş. Maç 11 kişi bitmiş.') },
  { ad: t('Sarı kart'), not: t('Hafif ısırılmış.') },
  { ad: t('Soyunma odası anahtarı'), not: t('Kapı yıllardır omuzla açılıyor.') },
  { ad: t('Tuşlu telefon'), not: t('Şarjı hâlâ yarım.') },
  { ad: t('Çay bardağı'), not: t('İnce belli, dibinde şeker var.') },
  { ad: t('Antrenör defteri'), not: t('Taktik: "Topu ileri at, gerisine bakarız."') },
  { ad: t('Bilet koçanı'), not: t('Açık tribün, sıra 14. Fiyatı silinmiş.') },
  { ad: t('Atkı'), not: t('Soğuk bir şubat akşamından.') },
  { ad: t('Altın diş'), not: t('Hava topu mücadelesi hatırası.') },
  { ad: t('Kayıp nikâh yüzüğü'), not: t('Golü kutlarken fırlamış.') },
  { ad: t('Şampiyonluk kupası'), not: t('Demek buradaymış.') },
];
/** Eşyaların modelleri: blender/esya.py */
export const esyaModel = i => modelMesh('esya' + i);
