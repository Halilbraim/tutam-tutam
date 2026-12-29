// Biçme makinelerinin, yardımcıların ve kayıp eşyaların modelleri. Makineler ve hayvanlar Blender modelidir, eşyalar ilkel biçimlerden kurulur.
import * as THREE from 'three';
import { Yap, malzeme, parlak, tuval } from './yap.js';
import { modelMesh, MAFSAL } from './model.js';
import { El } from './el.js';

const CELIK = '#c4ccd0';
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
    const m = grup(parca('traktor'), parca('traktor_tabla', 0, 0, 0, w / 0.4), d);
    return { eller: e, g: grup(m, ...on, ...ar), oyna(v, dt, t, don) { const k = Math.max(-0.6, Math.min(0.6, don * 0.45)); yuvarla(on, v * dt, k); yuvarla(ar, v * dt); d.rotation.z += (don * 0.9 - d.rotation.z) * Math.min(1, dt * 6); m.position.y = Math.sin(t * 70) * 0.0018; } };
  },
  bicer(w) {
    const k = w / 0.85, on = tekerler('bicer_tekerA', 0.72, 0.95, -0.5), ar = tekerler('bicer_tekerB', 0.42, 0.8, 1.9), c = parca('bicer_dolap', 0, 0.68, -3.4, k), h = parca('bicer_helezon', 0, 0.33, -2.95, k), e = direksiyon(0.2), q = modelMesh('direksiyon'), d = grup(q, ...e.map(a => a.g)); q.scale.setScalar(1.03); d.position.set(0, 2.38, -1.02); d.rotation.x = -0.7;
    const yz = tuval(1024, 128, (x, a, b) => { x.clearRect(0, 0, a, b); x.font = '900 92px "Tutam Genis", sans-serif'; x.textBaseline = 'middle'; x.fillStyle = '#7d0f16'; x.fillText('TUTAM', 10, 70); const u = x.measureText('TUTAM ').width; x.fillStyle = '#1a1d1f'; x.fillText('9000', 10 + u, 70); }), ym = new THREE.MeshStandardMaterial({ map: yz, transparent: true, roughness: 0.45 }), yan = [-1, 1].map(s => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.2125), ym); p.position.set(s * 0.872, 1.62, 1.18); p.rotation.y = s * Math.PI / 2; return p; });
    const m = grup(parca('bicer'), d, ...yan); return { eller: e, g: grup(m, parca('bicer_tabla', 0, 0, 0, k), c, h, ...on, ...ar), oyna(v, dt, t, don) { yuvarla(on, v * dt); yuvarla(ar, v * dt, Math.max(-0.5, Math.min(0.5, -don * 0.5))); c.rotation.x -= (1.2 + Math.abs(v) * 1.1) * dt; h.rotation.x -= (3 + Math.abs(v) * 2.4) * dt; d.rotation.z += (don * 0.9 - d.rotation.z) * Math.min(1, dt * 6); m.position.y = Math.sin(t * 60) * 0.0022; } };
  },
};

export function koyun() {
  const b = parca('koyun_bas'), ba = [[-0.12, -0.21], [0.12, -0.21], [-0.12, 0.25], [0.12, 0.25]].map(([x, z]) => parca('koyun_bacak', x, 0, z)), g = grup(parca('koyun_govde'), b, ...ba); g.traverse(m => { m.receiveShadow = true; });
  let e = 0; return { g, oyna(v, t, yiyor) { ba.forEach((m, i) => { m.rotation.x = Math.sin(t * 9 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5 * v; }); e += ((yiyor ? 1 : 0) - e) * 0.12; b.position.y = 0.62 - 0.25 * e + Math.sin(t * 11) * 0.014 * e; b.rotation.x = -0.75 * e + Math.sin(t * 0.9) * 0.08 * (1 - e); b.rotation.y = Math.sin(t * 0.53) * 0.3 * (1 - e) + Math.sin(t * 7) * 0.09 * e; b.rotation.z = Math.sin(t * 5.5) * 0.06 * e; } };
}
export function robot() { const g = grup(parca('robot')); g.children[0].receiveShadow = true; return { g, oyna() {} }; }
export function dron() {
  const g = grup(parca('dron')); for (const x of [-1, 1]) for (const z of [-1, 1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x222222, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })); m.position.set(x * 0.4, 0.108, z * 0.4); g.add(m); }
  return { g, oyna() {} };
}

// Uzun çimin altında kalan 16 kayıp eşya
export const ESYALAR = [
  { ad: 'Hakem düdüğü', not: 'Son maçtan beri susuyor.', yap: k => k.sil(0.045, 0.045, 0.035, '#d8412f', 0, 0.045, 0, Math.PI / 2).kutu(0.075, 0.025, 0.033, '#d8412f', 0.05, 0.075, 0).halka(0.02, 0.005, CELIK, -0.05, 0.075, 0) },
  { ad: 'Sol krampon', not: 'Sağını hâlâ arayan bir forvet var.', yap: k => { k.yumusak(0.1, 0.08, 0.26, 0.035, '#1b1b1d', 0, 0.07, 0).yumusak(0.085, 0.07, 0.1, 0.03, '#1b1b1d', 0, 0.12, 0.07).kutu(0.103, 0.015, 0.05, '#e8a916', 0, 0.08, 0.01); for (const [x, z] of [[-0.03, -0.09], [0.03, -0.09], [-0.03, 0.09], [0.03, 0.09]]) k.sil(0.01, 0.007, 0.03, '#e8e8e8', x, 0.015, z); } },
  { ad: 'Patlak top', not: 'O golü sayan olmadı.', yap: k => k.kure(0.13, '#f1efe6', 0, 0.075, 0, [1, 0.62, 1], 12).kure(0.05, '#1b1b1d', 0.05, 0.13, 0.03, [1, 0.35, 1], 6).kure(0.05, '#1b1b1d', -0.1, 0.09, -0.03, [0.4, 0.8, 1], 6) },
  { ad: 'Kaleci eldiveni', not: 'Tek eliyle kurtardığı söylenir.', yap: k => { k.yumusak(0.12, 0.04, 0.13, 0.02, '#3fa34d', 0, 0.03, 0); for (let i = 0; i < 4; i++) k.kapsul(0.016, 0.06, '#f1efe6', -0.045 + i * 0.03, 0.03, -0.1, Math.PI / 2); k.kapsul(0.017, 0.04, '#f1efe6', 0.075, 0.03, -0.01, Math.PI / 2, 0, -0.7).kutu(0.1, 0.045, 0.05, '#1b1b1d', 0, 0.03, 0.085); } },
  { ad: 'Kaptanlık bandı', not: 'Üstünde küçük bir "K" var.', yap: k => k.ek(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 20, 1, true), '#f6c945', 0, 0.035, 0).ek(new THREE.CylinderGeometry(0.066, 0.066, 0.06, 20, 1, true).scale(-1, 1, 1), '#b7842c', 0, 0.035, 0).kutu(0.03, 0.04, 0.006, '#1b1b1d', 0, 0.035, 0.07) },
  { ad: 'Kırmızı kart', not: 'Hakem cebinden düşürmüş. Maç 11 kişi bitmiş.', yap: k => k.kutu(0.08, 0.006, 0.12, '#d1202f', 0, 0.03, 0, 0.2) },
  { ad: 'Sarı kart', not: 'Hafif ısırılmış.', yap: k => k.kutu(0.08, 0.006, 0.12, '#f2c313', 0, 0.03, 0, -0.15, 0.5) },
  { ad: 'Soyunma odası anahtarı', not: 'Kapı yıllardır omuzla açılıyor.', yap: k => k.halka(0.03, 0.008, '#c9a227', 0, 0.02, 0.05, Math.PI / 2).sil(0.007, 0.007, 0.1, '#c9a227', 0, 0.02, -0.03, Math.PI / 2).kutu(0.03, 0.008, 0.012, '#c9a227', 0.015, 0.02, -0.07).kutu(0.022, 0.008, 0.012, '#c9a227', 0.012, 0.02, -0.05) },
  { ad: 'Tuşlu telefon', not: 'Şarjı hâlâ yarım.', yap: k => { k.yumusak(0.065, 0.03, 0.14, 0.012, '#2b3f63', 0, 0.025, 0).kutu(0.045, 0.004, 0.045, '#9fc08a', 0, 0.041, -0.035); for (let i = 0; i < 9; i++) k.kutu(0.011, 0.005, 0.009, '#e8e8e8', -0.016 + (i % 3) * 0.016, 0.041, 0.01 + ((i / 3) | 0) * 0.015); } },
  { ad: 'Çay bardağı', not: 'İnce belli, dibinde şeker var.', yap: k => k.ek(new THREE.LatheGeometry([[0.022, 0], [0.026, 0.01], [0.019, 0.045], [0.029, 0.085], [0.027, 0.085], [0.016, 0.045], [0, 0.012]].map(p => new THREE.Vector2(...p)), 16), '#b5441e', 0, 0.012, 0).sil(0.05, 0.035, 0.01, '#f1efe6', 0, 0.006, 0).halka(0.043, 0.003, '#d1202f', 0, 0.012, 0, Math.PI / 2) },
  { ad: 'Antrenör defteri', not: 'Taktik: "Topu ileri at, gerisine bakarız."', yap: k => k.kutu(0.15, 0.025, 0.2, '#14532d', 0, 0.02, 0, 0, 0.3).kutu(0.14, 0.022, 0.19, '#f1efe6', 0.006, 0.021, 0, 0, 0.3).kutu(0.012, 0.03, 0.2, '#f6c945', -0.05, 0.022, -0.01, 0, 0.3) },
  { ad: 'Bilet koçanı', not: 'Açık tribün, sıra 14. Fiyatı silinmiş.', yap: k => k.kutu(0.13, 0.004, 0.06, '#efe2b8', 0, 0.025, 0, 0.12, 0.4).kutu(0.035, 0.005, 0.058, '#c8232c', 0.042, 0.025, 0.018, 0.12, 0.4) },
  { ad: 'Atkı', not: 'Soğuk bir şubat akşamından.', yap: k => { for (let i = 0; i < 9; i++) k.yumusak(0.055, 0.03, 0.1, 0.012, i % 2 ? '#e8a916' : '#a3151f', -0.2 + i * 0.05, 0.025, Math.sin(i * 0.9) * 0.04, 0, Math.cos(i * 0.9) * -0.5); } },
  { ad: 'Altın diş', not: 'Hava topu mücadelesi hatırası.', yap: k => k.yumusak(0.05, 0.04, 0.045, 0.014, '#f0b81e', 0, 0.045, 0).kapsul(0.01, 0.02, '#f0b81e', -0.012, 0.018, 0).kapsul(0.01, 0.02, '#f0b81e', 0.012, 0.018, 0) },
  { ad: 'Kayıp nikâh yüzüğü', not: 'Golü kutlarken fırlamış.', yap: k => k.halka(0.035, 0.008, '#f0c53e', 0, 0.045, 0, 0.25).kure(0.015, '#d9f1ff', 0, 0.09, 0.01, 1, 5) },
  { ad: 'Şampiyonluk kupası', not: 'Demek buradaymış.', yap: k => k.ek(new THREE.LatheGeometry([[0.07, 0], [0.07, 0.03], [0.02, 0.05], [0.018, 0.1], [0.05, 0.14], [0.085, 0.2], [0.09, 0.28], [0.082, 0.28], [0.045, 0.16], [0, 0.14]].map(p => new THREE.Vector2(...p)), 20), '#f0b81e', 0, 0, 0).halka(0.045, 0.009, '#f0b81e', -0.1, 0.21, 0).halka(0.045, 0.009, '#f0b81e', 0.1, 0.21, 0).sil(0.075, 0.08, 0.03, '#3b2412', 0, 0.01, 0) },
];
export const esyaModel = i => { const k = new Yap(); ESYALAR[i].yap(k); const m = k.mesh(i > 12 ? parlak : malzeme); return m; };
