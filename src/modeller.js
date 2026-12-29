// Biçme makinelerinin, yardımcıların ve kayıp eşyaların modelleri. Hepsi ilkel biçimlerden kurulur.
import * as THREE from 'three';
import { Yap, malzeme, parlak } from './yap.js';
import { El } from './el.js';

const CELIK = '#c4ccd0', KOYU = '#3a4145', TAHTA2 = '#8a5a2e';
const grup = (...m) => { const g = new THREE.Group(); g.add(...m); return g; };

const teker = (k, r, g, x, y, z, jant = '#d9d4c4') => k.sil(r, r, g, '#22262a', x, y, z, 0, 0, Math.PI / 2, 20).sil(r * 0.58, r * 0.58, g + 0.02, jant, x, y, z, 0, 0, Math.PI / 2, 14).sil(r * 0.18, r * 0.18, g + 0.05, KOYU, x, y, z, 0, 0, Math.PI / 2, 8);

/** Gidonu ya da direksiyonu tutan iki el */
const gidon = (x, y, z) => [1, -1].map(s => new El('el_yumruk', s < 0).tut([s * x, y, z], [-s, 0, 0], [0, 0.35, 1]));
const direksiyon = r => [1, -1].map(s => new El('el_yumruk', s < 0).tut([s * r, 0, 0], [0, 1, 0], [s * 0.15, 0, 1]));

// Yerde giden makineler dünya uzayındadır: ileri = -z, y = 0 zemin. `g` yarı genişlik (geliştirmeyle büyür)
export const MAKINE = {
  itmeli(w) {
    const k = new Yap(); teker(k, 0.15, 0.05, -w - 0.05, 0.15, 0, '#d8412f'); teker(k, 0.15, 0.05, w + 0.05, 0.15, 0, '#d8412f');
    k.sil(0.02, 0.02, 2 * w, KOYU, 0, 0.26, 0, 0, 0, Math.PI / 2).sil(0.035, 0.035, 2 * w, TAHTA2, 0, 0.05, 0.17, 0, 0, Math.PI / 2).kutu(0.03, 0.05, 0.2, '#d8412f', -w, 0.09, 0.09).kutu(0.03, 0.05, 0.2, '#d8412f', w, 0.09, 0.09);
    k.boru([[-w * 0.8, 0.2, 0.05], [-0.1, 0.55, 0.55], [-0.02, 1.0, 1.0]], 0.013, '#d8412f').boru([[w * 0.8, 0.2, 0.05], [0.1, 0.55, 0.55], [0.02, 1.0, 1.0]], 0.013, '#d8412f').sil(0.017, 0.017, 0.62, KOYU, 0, 1.02, 1.02, 0, 0, Math.PI / 2);
    const e = gidon(0.22, 1.02, 1.02);
    const s = new Yap(); for (let b = 0; b < 5; b++) { const p = []; for (let i = 0; i <= 8; i++) { const a = b * 1.2566 + i / 8 * 1.3; p.push([-w + 2 * w * i / 8, 0.105 * Math.cos(a), 0.105 * Math.sin(a)]); } s.boru(p, 0.009, CELIK, 10); } for (const x of [-w * 0.7, 0, w * 0.7]) s.halka(0.075, 0.007, KOYU, x, 0, 0, 0, Math.PI / 2);
    const m = s.mesh(parlak); m.position.y = 0.14; return { eller: e, g: grup(k.mesh(parlak), m, ...e.map(q => q.g)), oyna(v, d) { m.rotation.x -= v * d * 9; } };
  },
  motorlu(w) {
    const k = new Yap(); for (const x of [-1, 1]) { teker(k, 0.11, 0.06, x * (w + 0.05), 0.11, -0.34); teker(k, 0.13, 0.06, x * (w + 0.05), 0.13, 0.32); }
    k.yumusak(2 * w, 0.16, 0.86, 0.06, '#2f7d3d', 0, 0.2, 0).sil(w * 0.62, w * 0.78, 0.07, '#276a33', 0, 0.3, -0.05).yumusak(0.3, 0.2, 0.32, 0.05, KOYU, 0, 0.42, -0.06).yumusak(0.24, 0.08, 0.26, 0.03, '#f6c945', 0, 0.55, -0.06).sil(0.035, 0.035, 0.12, CELIK, 0.2, 0.4, -0.1, 0, 0, Math.PI / 2);
    k.yumusak(w * 1.3, 0.3, 0.5, 0.08, '#4b5358', 0, 0.36, 0.62).kutu(w * 1.32, 0.03, 0.52, '#2f7d3d', 0, 0.5, 0.62);
    for (const x of [-1, 1]) k.boru([[x * w * 0.8, 0.22, 0.35], [x * w * 0.8, 0.65, 0.78], [x * 0.24, 1.02, 1.12]], 0.013, KOYU); k.sil(0.017, 0.017, 0.52, '#22262a', 0, 1.03, 1.13, 0, 0, Math.PI / 2);
    const e = gidon(0.2, 1.03, 1.13), m = grup(k.mesh(parlak), ...e.map(q => q.g)); return { eller: e, g: grup(m), oyna(v, d, t) { m.position.y = Math.sin(t * 95) * 0.002; } };
  },
  traktor(w) {
    const k = new Yap(); k.yumusak(0.62, 0.42, 0.85, 0.1, '#c8232c', 0, 0.72, -0.75).yumusak(0.5, 0.1, 0.8, 0.04, '#e9e4d6', 0, 0.95, -0.75).kutu(0.5, 0.22, 0.04, KOYU, 0, 0.7, -1.18).kure(0.07, '#fff6cf', -0.2, 0.84, -1.16).kure(0.07, '#fff6cf', 0.2, 0.84, -1.16);
    k.kutu(0.5, 0.12, 1.5, KOYU, 0, 0.42, -0.2).yumusak(0.7, 0.25, 0.7, 0.08, '#c8232c', 0, 0.62, 0.5).yumusak(0.52, 0.1, 0.45, 0.04, '#22262a', 0, 0.8, 0.28);
    for (const x of [-1, 1]) { teker(k, 0.2, 0.15, x * 0.42, 0.2, -0.85); teker(k, 0.33, 0.24, x * 0.52, 0.33, 0.5); k.yumusak(0.26, 0.06, 0.75, 0.03, '#c8232c', x * 0.52, 0.72, 0.5); }
    k.yumusak(2 * w, 0.13, 0.6, 0.05, '#e9e4d6', 0, 0.19, -0.25).sil(0.022, 0.03, 0.5, KOYU, 0, 1.0, -0.3, 0.5);
    const di = new Yap().halka(0.19, 0.018, '#22262a', 0, 0, 0).kutu(0.36, 0.03, 0.015, KOYU, 0, 0, 0).sil(0.045, 0.045, 0.03, '#c8232c', 0, 0, 0.005, Math.PI / 2); const e = direksiyon(0.19), d = grup(di.mesh(parlak), ...e.map(q => q.g)); d.position.set(0, 1.22, -0.2); d.rotation.x = -0.75;
    const m = k.mesh(parlak); const g = grup(m, d); return { eller: e, g, oyna(v, dt, t, don) { d.rotation.z += (don * 0.9 - d.rotation.z) * Math.min(1, dt * 6); m.position.y = Math.sin(t * 70) * 0.0025; } };
  },
  bicer(w) {
    const k = new Yap(), S = '#d8a21b', Y = '#2f6b45';
    // tabla (önde), konveyör ağzı, gövde, kabin
    k.kutu(2 * w, 0.07, 0.7, S, 0, 0.12, -3.1).kutu(2 * w, 0.55, 0.06, S, 0, 0.4, -2.72).kutu(0.05, 0.5, 0.95, Y, -w, 0.35, -3.15).kutu(0.05, 0.5, 0.95, Y, w, 0.35, -3.15).kutu(0.7, 0.35, 1.3, KOYU, 0, 0.75, -2.0, 0.45);
    const dis = Math.round(w * 14); for (let i = 0; i < dis; i++) k.ek(new THREE.ConeGeometry(0.03, 0.24, 5), CELIK, -w + (i + 0.5) * 2 * w / dis, 0.09, -3.55, -Math.PI / 2);
    k.sil(0.13, 0.13, 2 * w - 0.1, '#8d979b', 0, 0.32, -2.95, 0, 0, Math.PI / 2, 10);
    k.yumusak(1.7, 1.3, 2.6, 0.12, S, 0, 1.55, 1.1).yumusak(1.72, 0.25, 2.62, 0.06, Y, 0, 1.0, 1.1).kutu(1.35, 0.1, 1.2, KOYU, 0, 1.42, -0.85);
    for (const x of [-1, 1]) { teker(k, 0.72, 0.5, x * 0.95, 0.72, -0.5, S); teker(k, 0.42, 0.3, x * 0.8, 0.42, 1.9, S); k.kutu(0.07, 1.9, 0.07, Y, x * 0.68, 2.45, -1.42).kutu(0.07, 1.9, 0.07, Y, x * 0.68, 2.45, 0.35).kutu(0.05, 0.06, 1.8, Y, x * 0.68, 2.0, -0.5); }
    k.kutu(1.5, 0.12, 2.0, Y, 0, 3.75, -0.5).kutu(1.36, 0.06, 0.06, Y, 0, 1.75, -1.42).kutu(0.5, 0.35, 0.18, KOYU, 0, 1.85, -1.25, -0.3).kutu(0.12, 0.2, 0.1, '#f6c945', 0.5, 2.0, -1.2);
    const s = new Yap(); for (let b = 0; b < 6; b++) { const a = b * Math.PI / 3; s.kutu(2 * w - 0.16, 0.035, 0.05, '#c8232c', 0, 0.42 * Math.cos(a), 0.42 * Math.sin(a), a); for (const x of [-w + 0.12, 0, w - 0.12]) s.kutu(0.03, 0.42, 0.03, KOYU, x, 0.21 * Math.cos(a), 0.21 * Math.sin(a), a); for (let i = 0; i < dis; i += 2) s.kutu(0.012, 0.13, 0.012, CELIK, -w + (i + 0.5) * 2 * w / dis, 0.5 * Math.cos(a), 0.5 * Math.sin(a), a); }
    const c = s.mesh(parlak); c.position.set(0, 0.68, -3.4);
    const di = new Yap().halka(0.2, 0.02, '#22262a', 0, 0, 0).kutu(0.38, 0.03, 0.015, KOYU, 0, 0, 0); const e = direksiyon(0.2), d = grup(di.mesh(parlak), ...e.map(q => q.g)); d.position.set(0, 2.38, -1.02); d.rotation.x = -0.7;
    const m = k.mesh(parlak); return { eller: e, g: grup(m, c, d), oyna(v, dt, t, don) { c.rotation.x -= (1.2 + Math.abs(v) * 1.1) * dt; d.rotation.z += (don * 0.9 - d.rotation.z) * Math.min(1, dt * 6); m.position.y = Math.sin(t * 60) * 0.003; } };
  },
};

export function koyun() {
  const Y = '#efe9da', k = new Yap(); k.kure(0.3, Y, 0, 0.52, 0.02, [0.85, 0.85, 1.25], 10);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, z = -0.3 + i / 15 * 0.62; k.kure(0.115, i % 3 ? Y : '#e2dac6', Math.cos(a) * 0.2, 0.56 + Math.sin(a) * 0.17, z, 1, 6); }
  k.kure(0.06, Y, 0, 0.55, 0.42, 1, 6);
  const b = new Yap().kure(0.11, '#3b332c', 0, -0.03, -0.1, [0.8, 0.85, 1.35], 9).kure(0.1, Y, 0, 0.07, -0.02, 1, 7).kure(0.018, '#fff', -0.066, 0.01, -0.17, 1, 5).kure(0.018, '#fff', 0.066, 0.01, -0.17, 1, 5).kure(0.045, '#3b332c', -0.12, 0.02, -0.03, [1.5, 0.5, 0.8], 6).kure(0.045, '#3b332c', 0.12, 0.02, -0.03, [1.5, 0.5, 0.8], 6).mesh(); b.position.set(0, 0.62, -0.36);
  const ba = [[-0.13, -0.2], [0.13, -0.2], [-0.13, 0.24], [0.13, 0.24]].map(([x, z]) => { const m = new Yap().sil(0.035, 0.03, 0.34, '#3b332c', 0, -0.17, 0, 0, 0, 0, 6).mesh(); m.position.set(x, 0.35, z); return m; });
  return { g: grup(k.mesh(), b, ...ba), oyna(v, t, yiyor) { ba.forEach((m, i) => { m.rotation.x = Math.sin(t * 9 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5 * v; }); b.position.y = yiyor ? 0.36 + Math.sin(t * 11) * 0.02 : 0.62; b.rotation.x = yiyor ? 0.75 : 0; } };
}
export function robot() {
  const k = new Yap().yumusak(0.44, 0.17, 0.58, 0.07, '#f1efe6', 0, 0.16, 0).yumusak(0.34, 0.06, 0.4, 0.03, '#23282b', 0, 0.255, 0.02).kutu(0.2, 0.012, 0.05, '#7ed957', 0, 0.287, -0.1).kutu(0.4, 0.05, 0.03, '#e0641f', 0, 0.12, -0.285);
  for (const x of [-1, 1]) { teker(k, 0.12, 0.07, x * 0.22, 0.12, 0.16, '#e0641f'); teker(k, 0.05, 0.04, x * 0.13, 0.05, -0.2); }
  k.sil(0.006, 0.006, 0.3, KOYU, 0.14, 0.4, 0.2, 0, 0, 0, 5).kure(0.02, '#d8412f', 0.14, 0.55, 0.2, 1, 6);
  return { g: grup(k.mesh()), oyna() {} };
}
export function dron() {
  const k = new Yap().yumusak(0.4, 0.14, 0.4, 0.06, '#f1efe6', 0, 0, 0).kutu(0.3, 0.05, 0.3, '#d8412f', 0, 0.08, 0), p = [];
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.kutu(0.04, 0.03, 0.42, KOYU, x * 0.26, 0.02, z * 0.26, 0, x * z * Math.PI / 4).sil(0.03, 0.03, 0.08, KOYU, x * 0.4, 0.05, z * 0.4);
  k.yumusak(0.5, 0.42, 0.5, 0.08, '#b7a545', 0, -0.42, 0).kutu(0.02, 0.2, 0.02, KOYU, 0.15, -0.15, 0).kutu(0.02, 0.2, 0.02, KOYU, -0.15, -0.15, 0);
  const g = grup(k.mesh()); for (const x of [-1, 1]) for (const z of [-1, 1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x222222, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false })); m.position.set(x * 0.4, 0.1, z * 0.4); g.add(m); p.push(m); }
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
