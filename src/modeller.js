// Aletlerin, yardımcıların ve kayıp eşyaların modelleri. Hepsi ilkel biçimlerden kurulur.
import * as THREE from 'three';
import { Yap, malzeme, parlak } from './yap.js';

const CELIK = '#c4ccd0', KOYU = '#3a4145', TAHTA = '#a8713c', TAHTA2 = '#8a5a2e', ELDIVEN = '#d9a441', ELDIVEN2 = '#b7842c', KOL = '#2d5f8a';
const grup = (...m) => { const g = new THREE.Group(); g.add(...m); return g; };

/** Bilekten dirseğe manşet ve kol: (x, y, z) noktasından d yönüne */
function kol(k, x, y, z, d) {
  const u = Math.hypot(...d), n = d.map(v => v / u), p = t => [x + n[0] * t, y + n[1] * t, z + n[2] * t];
  return k.arasi(p(0), p(0.055), 0.033, 0.037, ELDIVEN2).arasi(p(0.045), p(0.5), 0.034, 0.05, KOL).kure(0.034, ELDIVEN, x, y, z, 1, 8);
}
/** Sapı kavrayan eldivenli yumruk. Sap yerel y ekseninde; `e` kolun +z'den -y'ye eğimi (rad). */
function el(k, ayna = 1, e = 0) {
  k.yumusak(0.07, 0.092, 0.05, 0.022, ELDIVEN, 0.012 * ayna, 0, 0.03);
  for (let i = 0; i < 4; i++) k.kapsul(0.0128, 0.04, i % 2 ? ELDIVEN : '#cf9a3a', -0.01 * ayna, 0.035 - i * 0.0235, -0.022, 0, 0, Math.PI / 2).kapsul(0.0128, 0.028, i % 2 ? ELDIVEN : '#cf9a3a', -0.034 * ayna, 0.035 - i * 0.0235, 0.0, Math.PI / 2);
  k.kapsul(0.0145, 0.036, ELDIVEN2, 0.028 * ayna, 0.054, -0.006, 0.9, 0, 0.5 * ayna);
  return kol(k, 0.014 * ayna, -0.022 * Math.sin(e), 0.034 + 0.024 * Math.cos(e), [0.16 * ayna, -Math.sin(e), Math.cos(e)]);
}

// Elde tutulan aletler kamera uzayındadır: -z ileri. `oyna(p, t)`: p kesme anı 0-1, t zaman
export const EL_ALETI = {
  tirnak() {
    const alt = new Yap(), ust = new Yap(), yap = [[-0.006, 0], [0.006, 0], [0.0078, 0.045], [0.0078, 0.068], [-0.0078, 0.068], [-0.0078, 0.045]];
    alt.levha(yap, 0.0016, CELIK, 0, -0.003, 0.002, -Math.PI / 2 - 0.05).kutu(0.0156, 0.0058, 0.0016, '#eef3f5', 0, -0.0035, -0.0655).sil(0.0022, 0.0022, 0.017, '#8d979b', 0, 0.003, -0.05).sil(0.006, 0.006, 0.006, '#9aa4a8', 0, 0, 0.001, 0, 0, Math.PI / 2, 10);
    ust.levha(yap, 0.0016, '#d3dadd', 0, 0.003, 0.002, -Math.PI / 2 + 0.07).kutu(0.0156, 0.0058, 0.0016, '#eef3f5', 0, 0.0052, -0.0655);
    const kl = new Yap().levha([[-0.0045, -0.006], [0.0045, -0.006], [0.0062, 0.03], [0.0062, 0.056], [-0.0062, 0.056], [-0.0062, 0.03]], 0.002, '#e6ecee', 0, 0, 0, Math.PI / 2); for (let i = 0; i < 4; i++) kl.kutu(0.009, 0.0012, 0.0016, '#9aa4a8', 0, 0.0014, 0.036 + i * 0.005);
    const a = alt.mesh(parlak), b = ust.mesh(parlak), c = kl.mesh(parlak); c.position.set(0, 0.0125, -0.05);
    const alet = grup(a, b, c); alet.scale.setScalar(2.4);
    const h = new Yap().yumusak(0.075, 0.07, 0.095, 0.028, ELDIVEN, 0.05, -0.028, 0.085).kapsul(0.0145, 0.06, ELDIVEN, 0.014, -0.026, 0.012, Math.PI / 2, 0, 0.42).kapsul(0.0145, 0.045, '#cf9a3a', 0.03, -0.046, 0.034, Math.PI / 2 + 0.2, 0, 0.5).kapsul(0.014, 0.036, ELDIVEN, 0.042, -0.062, 0.05, Math.PI / 2 + 0.3, 0, 0.5);
    kol(h, 0.058, -0.034, 0.13, [0.32, -0.42, 0.85]);
    const bas = new Yap().kapsul(0.0165, 0.036, ELDIVEN2, 0, 0, 0, Math.PI / 2 - 0.12, 0, 0.25).arasi([0.003, -0.002, 0.018], [0.044, -0.05, 0.06], 0.0165, 0.0195, ELDIVEN).kure(0.0195, ELDIVEN, 0.044, -0.05, 0.06).arasi([0.044, -0.05, 0.06], [0.05, -0.112, 0.078], 0.0195, 0.026, ELDIVEN).mesh(malzeme); bas.position.set(0.004, 0.086, 0.012);
    const g = grup(alet, h.mesh(malzeme), bas), oyna = p => { const q = Math.sin(p * Math.PI); c.rotation.x = -0.34 + 0.27 * q; b.rotation.x = -0.05 * q; bas.position.y = 0.086 - 0.036 * q; g.position.set(0.15 - 0.07 * q, -0.115 - 0.03 * q, -0.4 - 0.12 * q); };
    g.rotation.set(-0.3, 0.32, 0.05); oyna(0); return { g, oyna };
  },
  kagit() {
    const yari = (r, a) => new Yap().levha([[-0.009, 0], [0.008, 0], [0.002, 0.15], [0, 0.155], [-0.006, 0.1]], 0.0028, CELIK, 0, a * 0.0016, -0.01, -Math.PI / 2).halka(0.028, 0.0085, r, 0.024, 0, 0.098, Math.PI / 2).kapsul(0.0078, 0.05, r, 0.006, 0, 0.036, Math.PI / 2, 0, -0.16).mesh(parlak);
    const a = yari('#d8412f', 1), b = yari('#d8412f', -1); b.scale.x = -1; b.material = parlak.clone(); b.material.side = THREE.BackSide;
    const pim = new Yap().sil(0.007, 0.007, 0.01, '#8d979b', 0, 0, 0).mesh(parlak);
    const h = new Yap().yumusak(0.08, 0.05, 0.085, 0.024, ELDIVEN, 0.008, -0.03, 0.125).kapsul(0.0145, 0.05, ELDIVEN2, -0.026, 0.004, 0.092, 1.2).kapsul(0.0145, 0.05, ELDIVEN, 0.024, 0.0, 0.088, 1.2).kapsul(0.0145, 0.05, '#cf9a3a', 0.046, -0.01, 0.096, 1.4);
    kol(h, 0.014, -0.035, 0.165, [0.28, -0.4, 0.85]);
    const m = grup(a, b, pim, h.mesh(malzeme)), g = grup(m); g.position.set(0.15, -0.13, -0.42); g.rotation.set(0.32, 0.3, 0.12);
    return { g, oyna(p) { const q = Math.sin(p * Math.PI), ac = 0.3 * (1 - q); a.rotation.y = ac; b.rotation.y = -ac; g.position.set(0.13 - 0.05 * q, -0.1 - 0.05 * q, -0.46 - 0.13 * q); } };
  },
  cim() {
    const yari = s => { const k = new Yap(); k.levha([[-0.018, 0], [0.016, 0], [0.008, 0.27], [0.002, 0.29], [-0.012, 0.2]], 0.005, CELIK, 0, s * 0.003, -0.02, -Math.PI / 2); k.sil(0.008, 0.008, 0.1, KOYU, 0.012, 0.0, 0.03, Math.PI / 2, 0, -0.25).sil(0.017, 0.02, 0.24, TAHTA, 0.048, 0, 0.185, Math.PI / 2, 0, -0.17).sil(0.02, 0.02, 0.02, KOYU, 0.025, 0, 0.068, Math.PI / 2, 0, -0.17); k.yer(0.052, 0, 0.21, Math.PI / 2 - 0.1, 0, -0.17); el(k, -1, -0.9); return k.mesh(parlak); };
    const a = yari(1), b = grup(yari(-1)); b.scale.x = -1; b.children[0].material = parlak.clone(); b.children[0].material.side = THREE.BackSide;
    const g = grup(a, b, new Yap().sil(0.012, 0.012, 0.018, '#8d979b', 0, 0, 0).mesh(parlak)); g.position.set(0.02, -0.15, -0.66); g.rotation.set(0.3, 0.06, 0);
    return { g, oyna(p) { const q = Math.sin(p * Math.PI), ac = 0.3 * (1 - q) + 0.02; a.rotation.y = ac; b.rotation.y = -ac; g.position.set(0.02, -0.15 - 0.05 * q, -0.66 - 0.13 * q); } };
  },
  orak() {
    const k = new Yap(), n = []; for (let i = 0; i <= 12; i++) { const a = -0.5 + i / 12 * 3.1; n.push([0.17 * Math.cos(a) - 0.12, 0.2 * Math.sin(a) + 0.18]); } for (let i = 12; i >= 0; i--) { const a = -0.5 + i / 12 * 3.1, r = 1 - 0.19 * Math.sin(i / 12 * Math.PI) - 0.02; n.push([0.17 * r * Math.cos(a) - 0.12, 0.2 * r * Math.sin(a) + 0.18]); }
    k.levha(n, 0.004, CELIK, 0, 0.02, 0).sil(0.007, 0.009, 0.09, KOYU, 0.025, 0.05, 0).sil(0.018, 0.021, 0.17, TAHTA, 0.025, -0.06, 0); k.yer(0.025, -0.065, 0); el(k, 1, 1.75);
    const m = k.mesh(parlak), g = grup(m); g.position.set(0.3, -0.26, -0.55); m.rotation.set(-1.15, 0, 0.15);
    return { g, oyna(p) { const q = p > 0 && p < 1 ? p : 0, s = q < 0.65 ? q / 0.65 : 1 - (q - 0.65) / 0.35, e = s * s * (3 - 2 * s), i = Math.sin(Math.min(1, s) * Math.PI); g.position.set(0.3 - 0.72 * e, -0.26 - 0.12 * i, -0.55 - 0.18 * i); g.rotation.set(0, 0.95 * e, 0.35 * i); } };
  },
  tirpan() {
    const k = new Yap(); k.boru([[0.46, -0.05, -0.12], [0.37, -0.17, -0.5], [0.24, -0.38, -1.0], [0.12, -0.54, -1.42]], 0.016, TAHTA);
    const n = []; for (let i = 0; i <= 14; i++) { const t = i / 14; n.push([-0.82 * t, 0.2 * Math.sin(t * 2.3)]); } for (let i = 14; i >= 0; i--) { const t = i / 14; n.push([-0.82 * t, 0.2 * Math.sin(t * 2.3) - 0.1 * (1 - t) ** 0.6]); }
    k.levha(n, 0.006, '#d5dde0', 0.13, -0.55, -1.42, -Math.PI / 2 + 0.22, 0, 0).arasi([0.13, -0.53, -1.36], [0.1, -0.555, -1.45], 0.024, 0.02, KOYU);
    k.arasi([0.37, -0.17, -0.5], [0.33, -0.08, -0.52], 0.012, 0.014, TAHTA2).arasi([0.25, -0.36, -0.96], [0.2, -0.27, -0.97], 0.012, 0.014, TAHTA2);
    k.yer(0.4, -0.13, -0.38, 1.15, 0, -0.1); el(k, 1, -0.6); k.yer(0.285, -0.31, -0.83, 1.15, 0, -0.1); el(k, -1, -0.75);
    const g = grup(k.mesh(parlak));
    return { g, oyna(p) { const q = p > 0 && p < 1 ? p : 0, s = q < 0.62 ? q / 0.62 : 1 - (q - 0.62) / 0.38, e = s * s * (3 - 2 * s), i = Math.sin(s * Math.PI); g.position.set(0, 0.02 - 0.05 * i, 0); g.rotation.set(0.02 * i, -0.38 + 0.95 * e, 0.06 * i); } };
  },
  misina() {
    const k = new Yap(); k.boru([[0.16, 0.12, 0.35], [0.12, -0.02, 0], [0.03, -0.36, -0.72], [0, -0.5, -1.05]], 0.013, KOYU);
    k.yumusak(0.17, 0.17, 0.22, 0.04, '#e0641f', 0.13, 0.14, 0.6).kutu(0.12, 0.06, 0.12, '#f1efe6', 0.13, 0.03, 0.6).sil(0.05, 0.05, 0.05, KOYU, 0.13, 0.24, 0.6);
    k.arasi([0.075, -0.17, -0.34], [0.07, -0.05, -0.36], 0.011, 0.011, KOYU).ek(new THREE.CylinderGeometry(0.13, 0.16, 0.05, 18, 1, false, -Math.PI / 2, Math.PI), '#e0641f', 0, -0.5, -1.05).sil(0.04, 0.045, 0.07, KOYU, 0, -0.53, -1.07);
    k.yer(0.135, 0.03, 0.1, 1.1, 0, 0.1); el(k, 1, -0.7); k.yer(0.07, -0.05, -0.36, 0.1, 0.35, 0.1); el(k, -1, 0.7);
    const m = k.mesh(parlak), d = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf6f2c0, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })); d.position.set(0, -0.56, -1.07);
    const g = grup(m, d); g.position.set(0.17, -0.17, -0.5);
    return { g, oyna(p, t, calis) { d.visible = calis; const s = calis ? 0.0035 : 0.001; g.position.set(0.17 + Math.sin(t * 90) * s, -0.17 + Math.cos(t * 77) * s, -0.5); } };
  },
};

const teker = (k, r, g, x, y, z, jant = '#d9d4c4') => k.sil(r, r, g, '#22262a', x, y, z, 0, 0, Math.PI / 2, 20).sil(r * 0.58, r * 0.58, g + 0.02, jant, x, y, z, 0, 0, Math.PI / 2, 14).sil(r * 0.18, r * 0.18, g + 0.05, KOYU, x, y, z, 0, 0, Math.PI / 2, 8);

// Yerde giden makineler dünya uzayındadır: ileri = -z, y = 0 zemin. `g` yarı genişlik (geliştirmeyle büyür)
export const MAKINE = {
  itmeli(w) {
    const k = new Yap(); teker(k, 0.15, 0.05, -w - 0.05, 0.15, 0, '#d8412f'); teker(k, 0.15, 0.05, w + 0.05, 0.15, 0, '#d8412f');
    k.sil(0.02, 0.02, 2 * w, KOYU, 0, 0.26, 0, 0, 0, Math.PI / 2).sil(0.035, 0.035, 2 * w, TAHTA2, 0, 0.05, 0.17, 0, 0, Math.PI / 2).kutu(0.03, 0.05, 0.2, '#d8412f', -w, 0.09, 0.09).kutu(0.03, 0.05, 0.2, '#d8412f', w, 0.09, 0.09);
    k.boru([[-w * 0.8, 0.2, 0.05], [-0.1, 0.55, 0.55], [-0.02, 1.0, 1.0]], 0.013, '#d8412f').boru([[w * 0.8, 0.2, 0.05], [0.1, 0.55, 0.55], [0.02, 1.0, 1.0]], 0.013, '#d8412f').sil(0.017, 0.017, 0.62, KOYU, 0, 1.02, 1.02, 0, 0, Math.PI / 2);
    k.yer(-0.22, 1.02, 1.02, 0, 0, Math.PI / 2); el(k, -1); k.yer(0.22, 1.02, 1.02, 0, 0, -Math.PI / 2); el(k, -1);
    const s = new Yap(); for (let b = 0; b < 5; b++) { const p = []; for (let i = 0; i <= 8; i++) { const a = b * 1.2566 + i / 8 * 1.3; p.push([-w + 2 * w * i / 8, 0.105 * Math.cos(a), 0.105 * Math.sin(a)]); } s.boru(p, 0.009, CELIK, 10); } for (const x of [-w * 0.7, 0, w * 0.7]) s.halka(0.075, 0.007, KOYU, x, 0, 0, 0, Math.PI / 2);
    const m = s.mesh(parlak); m.position.y = 0.14; return { g: grup(k.mesh(parlak), m), oyna(v, d) { m.rotation.x -= v * d * 9; } };
  },
  motorlu(w) {
    const k = new Yap(); for (const x of [-1, 1]) { teker(k, 0.11, 0.06, x * (w + 0.05), 0.11, -0.34); teker(k, 0.13, 0.06, x * (w + 0.05), 0.13, 0.32); }
    k.yumusak(2 * w, 0.16, 0.86, 0.06, '#2f7d3d', 0, 0.2, 0).sil(w * 0.62, w * 0.78, 0.07, '#276a33', 0, 0.3, -0.05).yumusak(0.3, 0.2, 0.32, 0.05, KOYU, 0, 0.42, -0.06).yumusak(0.24, 0.08, 0.26, 0.03, '#f6c945', 0, 0.55, -0.06).sil(0.035, 0.035, 0.12, CELIK, 0.2, 0.4, -0.1, 0, 0, Math.PI / 2);
    k.yumusak(w * 1.3, 0.3, 0.5, 0.08, '#4b5358', 0, 0.36, 0.62).kutu(w * 1.32, 0.03, 0.52, '#2f7d3d', 0, 0.5, 0.62);
    for (const x of [-1, 1]) k.boru([[x * w * 0.8, 0.22, 0.35], [x * w * 0.8, 0.65, 0.78], [x * 0.24, 1.02, 1.12]], 0.013, KOYU); k.sil(0.017, 0.017, 0.52, '#22262a', 0, 1.03, 1.13, 0, 0, Math.PI / 2);
    k.yer(-0.2, 1.03, 1.13, 0, 0, Math.PI / 2); el(k, -1); k.yer(0.2, 1.03, 1.13, 0, 0, -Math.PI / 2); el(k, -1);
    const m = k.mesh(parlak); return { g: grup(m), oyna(v, d, t) { m.position.y = Math.sin(t * 95) * 0.002; } };
  },
  traktor(w) {
    const k = new Yap(); k.yumusak(0.62, 0.42, 0.85, 0.1, '#c8232c', 0, 0.72, -0.75).yumusak(0.5, 0.1, 0.8, 0.04, '#e9e4d6', 0, 0.95, -0.75).kutu(0.5, 0.22, 0.04, KOYU, 0, 0.7, -1.18).kure(0.07, '#fff6cf', -0.2, 0.84, -1.16).kure(0.07, '#fff6cf', 0.2, 0.84, -1.16);
    k.kutu(0.5, 0.12, 1.5, KOYU, 0, 0.42, -0.2).yumusak(0.7, 0.25, 0.7, 0.08, '#c8232c', 0, 0.62, 0.5).yumusak(0.52, 0.1, 0.45, 0.04, '#22262a', 0, 0.8, 0.28);
    for (const x of [-1, 1]) { teker(k, 0.2, 0.15, x * 0.42, 0.2, -0.85); teker(k, 0.33, 0.24, x * 0.52, 0.33, 0.5); k.yumusak(0.26, 0.06, 0.75, 0.03, '#c8232c', x * 0.52, 0.72, 0.5); }
    k.yumusak(2 * w, 0.13, 0.6, 0.05, '#e9e4d6', 0, 0.19, -0.25).sil(0.022, 0.03, 0.5, KOYU, 0, 1.0, -0.3, 0.5);
    const di = new Yap().halka(0.19, 0.018, '#22262a', 0, 0, 0).kutu(0.36, 0.03, 0.015, KOYU, 0, 0, 0).sil(0.045, 0.045, 0.03, '#c8232c', 0, 0, 0.005, Math.PI / 2); di.yer(-0.185, 0, 0); el(di, 1, 1.35); di.yer(0.185, 0, 0); el(di, -1, 1.35); const d = di.mesh(parlak); d.position.set(0, 1.22, -0.2); d.rotation.x = -0.75;
    const m = k.mesh(parlak); const g = grup(m, d); return { g, oyna(v, dt, t, don) { d.rotation.z += (don * 0.9 - d.rotation.z) * Math.min(1, dt * 6); m.position.y = Math.sin(t * 70) * 0.0025; } };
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
    const di = new Yap().halka(0.2, 0.02, '#22262a', 0, 0, 0).kutu(0.38, 0.03, 0.015, KOYU, 0, 0, 0); di.yer(-0.195, 0, 0); el(di, 1, 1.35); di.yer(0.195, 0, 0); el(di, -1, 1.35); const d = di.mesh(parlak); d.position.set(0, 2.38, -1.02); d.rotation.x = -0.7;
    const m = k.mesh(parlak); return { g: grup(m, c, d), oyna(v, dt, t, don) { c.rotation.x -= (1.2 + Math.abs(v) * 1.1) * dt; d.rotation.z += (don * 0.9 - d.rotation.z) * Math.min(1, dt * 6); m.position.y = Math.sin(t * 60) * 0.003; } };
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
