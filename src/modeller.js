import { t } from './dil.js';
// Biçme makinelerinin, yardımcıların ve kayıp eşyaların modelleri. Makineler ve hayvanlar Blender modelidir, eşyalar da öyle (blender/esya.py).
import * as THREE from 'three';
import { Kurk } from './kurk.js';
import { modelMesh, tekLod, MAFSAL } from './model.js';
import { El } from './el.js';
import { Bacak, YURU } from './yuru.js';
import { Kisi } from './kisi.js';

const grup = (...m) => { const g = new THREE.Group(); g.add(...m); return g; };

/** Gidonu ya da direksiyonu tutan iki el */
const gidon = (x, y, z) => [1, -1].map(s => new El('el_yumruk', s < 0).tut([s * x, y, z], [-s, 0, 0], [0, 0.35, 1]));
const direksiyon = r => [1, -1].map(s => new El('el_yumruk', s < 0).tut([s * r, 0, 0], [0, 1, 0], [s * 0.15, 0, 1]));
/** Blender modeli, istenen yerde; en: bıçak genişliğine göre enine esneme */
const parca = (ad, x = 0, y = 0, z = 0, en = 1) => { const m = modelMesh(ad), p = MAFSAL[ad]?.p; m.position.set(x + (p?.[0] || 0), y + (p?.[1] || 0), z + (p?.[2] || 0)); m.scale.x = en; return m; };
/** Tekerlek: önce direksiyonla döner, sonra yuvarlanır */
const tekerler = (ad, r, x, z) => [-1, 1].map(s => { const m = parca(ad, s * x, r, z, s); /* soldaki aynalanır: jantın yüzü dışa, dişler öne bakar */ m.rotation.order = 'YXZ'; m.userData.r = r; return m; });
const yuvarla = (l, yol, kir = 0) => { for (const m of l) { m.rotation.x -= yol / m.userData.r; m.rotation.y += (kir - m.rotation.y) * 0.12; } };

/** Kabin camı: dik bakınca saydam, eğik bakınca ve ışık vurunca parlak */
const camMal = new THREE.MeshStandardMaterial({ color: 0x9fb4b8, roughness: 0.05, metalness: 0, transparent: true, depthWrite: false });
camMal.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float cE = pow(1. - abs(dot(normal, normalize(vViewPosition))), 3.); vec3 cP = reflectedLight.directSpecular + reflectedLight.indirectSpecular; diffuseColor.a = clamp(.07 + .30 * cE + dot(cP, vec3(.4)), 0., .85); outgoingLight = reflectedLight.indirectDiffuse * .25 + cP / max(diffuseColor.a, .2);\n#include <opaque_fragment>`); };

// Yerde giden makineler dünya uzayındadır: ileri = -z, y = 0 zemin. `w` yarı genişlik (geliştirmeyle büyür). Modeller: blender/makine.py, araçlar blender/arac.py
export const MAKINE = {
  itmeli(w) {
    const k = w / 0.2, t = tekerler('itmeli_teker', 0.15, w + 0.045, 0), s = parca('itmeli_silindir', 0, 0.14, 0, k), e = gidon(0.22, 1.02, 1.02);
    const g = grup(parca('itmeli_tabla', 0, 0, 0, k), parca('itmeli_gidon'), s, ...t, ...e.map(q => q.g)); return { eller: e, g, kisi: new Kisi(g, e, MAKINE.tel), dur: [1.47, 13], oyna(v, d) { yuvarla(t, v * d); s.rotation.x -= v * d * 13; } };
  },
  motorlu(w) {
    const t = [...tekerler('motorlu_teker', 0.12, w + 0.05, -0.30), ...tekerler('motorlu_teker', 0.12, w + 0.05, 0.30)], e = gidon(0.175, 1.03, 1.13), m = grup(parca('motorlu_tabla', 0, 0, 0, w / 0.26), parca('motorlu_govde'), ...e.map(q => q.g));
    return { eller: e, g: grup(m, ...t), kisi: new Kisi(m, e, MAKINE.tel), dur: [1.57, 12], oyna(v, d, z) { yuvarla(t, v * d); m.position.y = Math.sin(z * 95) * 0.0016; } };
  },
  silindirli(w) { // önde çim kutusu, arkada şeritleri basan çelik merdane
    const k = w / 0.36, s = parca('itmeli_silindir', 0, 0.125, 0, w / 0.2 * 0.96), me = parca('silindirli_merdane', 0, 0.13, 0.34, k), e = gidon(0.175, 1.03, 1.13), m = grup(parca('silindirli_tabla', 0, 0, 0, k), parca('silindirli_govde'), ...e.map(q => q.g));
    return { eller: e, g: grup(m, s, me), kisi: new Kisi(m, e, MAKINE.tel), dur: [1.57, 12], oyna(v, d, z) { me.rotation.x -= v * d / 0.13; s.rotation.x -= v * d * 15; m.position.y = Math.sin(z * 92) * 0.0015; } };
  },
  sifir(w) { // iki sürüş kolu arka tekerlekleri ayrı ayrı sürer, öndeki serbest tekerler gidilen yöne döner
    const ar = tekerler('sifir_teker', 0.27, 0.52, 0.46), ca = [-1, 1].map(s => parca('sifir_catal', s * 0.405, 0.285, -0.88)), kl = [-1, 1].map(s => { const q = modelMesh('sifir_kol'), el = new El('el_yumruk', s < 0).tut([s * -0.170, 0.345, -0.115], [-s, 0, 0], [0, 0.35, 1]), g = grup(q, el.g); q.scale.x = s; g.position.set(s * 0.370, 0.722, -0.055); return [g, el, s]; }), e = [kl[1][1], kl[0][1]];
    const m = grup(parca('sifir'), parca('sifir_tabla', 0, 0, 0, w / 0.4), ...kl.map(q => q[0])), sr = new Kisi(m, e, MAKINE.tel); sr.otur({ kalca: [0.853, 0.115], egim: -2, diz: [0.205, 0.945, -0.270], bilek: [0.205, 0.590, -0.515] });
    return { kisi: sr, eller: e, g: grup(m, ...ar, ...ca), oyna(v, d, t, don) {
      ar.forEach((q, i) => { q.rotation.x -= (v + (i ? 1 : -1) * don * 0.52) * d / 0.27; }); for (const [g, , s] of kl) g.rotation.x += (Math.max(-0.30, Math.min(0.22, -(v + s * don * 0.9) * 0.085)) - g.rotation.x) * Math.min(1, d * 9);
      if (Math.hypot(v, don * 0.88) > 0.12) { const y = Math.atan2(don * 0.88, v); for (const q of ca) { const f = Math.atan2(Math.sin(y - q.rotation.y), Math.cos(y - q.rotation.y)); q.rotation.y += f * Math.min(1, d * 7); } } m.position.y = Math.sin(t * 78) * 0.0016; } };
  },
  traktor(w) {
    const on = tekerler('traktor_tekerA', 0.22, 0.44, -0.85), ar = tekerler('traktor_tekerB', 0.345, 0.52, 0.5), e = direksiyon(0.19), d = grup(modelMesh('direksiyon'), ...e.map(q => q.g)); d.position.set(0, 1.22, -0.2); d.rotation.x = -0.75;
    const m = grup(parca('traktor'), parca('traktor_tabla', 0, 0, 0, w / 0.4), d), sr = new Kisi(m, e, MAKINE.tel); sr.otur({ kalca: [0.960, 0.360], egim: -2, diz: [0.225, 1.02, -0.035], bilek: [0.300, 0.555, -0.100] });
    return { kisi: sr, eller: e, g: grup(m, ...on, ...ar), oyna(v, dt, t, don) { const k = Math.max(-0.6, Math.min(0.6, don * 0.45)); yuvarla(on, v * dt, k); yuvarla(ar, v * dt); d.rotation.z += (don * 0.9 - d.rotation.z) * Math.min(1, dt * 6); m.position.y = Math.sin(t * 70) * 0.0018; } };
  },
  kanatli(w) { // kalk: biçmeden giderken yan tablalar kanat gibi kalkar
    const k = w / 0.95, on = tekerler('traktor_tekerB', 0.345, 0.52, -0.35), ar = tekerler('traktor_tekerA', 0.22, 0.44, 0.95), e = direksiyon(0.19), d = grup(modelMesh('direksiyon'), ...e.map(q => q.g)), kn = [-1, 1].map(s => { const q = modelMesh('kanatli_kanat'), g = grup(q); q.scale.x = s * k; g.position.set(s * 0.356 * k, 0.235, 0); return g; }); d.position.set(0, 1.30, -0.585); d.rotation.x = -0.75;
    const m = grup(parca('kanatli'), d), sr = new Kisi(m, e, MAKINE.tel); sr.otur({ kalca: [1.046, -0.025], egim: -2, diz: [0.205, 1.115, -0.420], bilek: [0.205, 0.672, -0.490] }); let ac = 0;
    return { kisi: sr, eller: e, g: grup(m, parca('kanatli_tabla', 0, 0, 0, k), ...kn, ...on, ...ar), oyna(v, dt, t, don, kalk) { yuvarla(on, v * dt); yuvarla(ar, v * dt, Math.max(-0.55, Math.min(0.55, -don * 0.5))); ac += ((kalk ? 1.2 : 0) - ac) * Math.min(1, dt * 3.2); kn.forEach((q, i) => { q.rotation.z = (i ? 1 : -1) * ac + Math.sin(t * 9 + i * 2) * 0.006 * Math.min(1, Math.abs(v)); }); d.rotation.z += (don * 0.9 - d.rotation.z) * Math.min(1, dt * 6); m.position.y = Math.sin(t * 66) * 0.0018; } };
  },
  bicer(w) {
    const k = w / 0.85, on = tekerler('bicer_tekerA', 0.74, 0.84, -0.5), ar = tekerler('bicer_tekerB', 0.46, 0.7, 1.9), c = parca('bicer_dolap', 0, 0.68, -3.4, k), h = parca('bicer_helezon', 0, 0.33, -2.95, k), e = direksiyon(0.2), q = modelMesh('direksiyon'), d = grup(q, ...e.map(a => a.g)); q.scale.setScalar(1.03); d.position.set(0, 2.38, -1.02); d.rotation.x = -0.7;
    const cam = parca('bicer_cam'); cam.material = camMal; cam.renderOrder = 3;
    const m = grup(parca('bicer'), d, cam), sr = new Kisi(m, e, MAKINE.tel); sr.otur({ kalca: [2.180, -0.270], egim: 5, diz: [0.205, 2.19, -0.690], bilek: [0.205, 1.625, -0.860], ayak: 0.1 }); return { kisi: sr, eller: e, g: grup(m, parca('bicer_tabla', 0, 0, 0, k), c, h, ...on, ...ar), oyna(v, dt, t, don) { yuvarla(on, v * dt); yuvarla(ar, v * dt, Math.max(-0.5, Math.min(0.5, -don * 0.5))); c.rotation.x -= (1.2 + Math.abs(v) * 1.1) * dt; h.rotation.x -= (3 + Math.abs(v) * 2.4) * dt; d.rotation.z += (don * 0.9 - d.rotation.z) * Math.min(1, dt * 6); m.position.y = Math.sin(t * 60) * 0.0022; } };
  },
};

// Otlayanların ölçüleri (ileri, yukarı): blender/koyun.py ve keci.py ile aynı. by: boynun gövdedeki yeri, ba: başın ondan uzaklığı, ot/dik: otlarken ve yürürken boynun ve başın açısı, kil: kürk (kurk.js uKil)
const HAYVAN = {
  koyun: { on: [[0.215, 0.440], [0.238, 0.205], [0.232, 0]], ar: [[-0.215, 0.450], [-0.290, 0.225], [-0.262, 0]], x: 0.098, by: [0.24, 0.60], ba: [0.22, 0.20], ot: [-1.32, -0.78], dik: [-0.30, 0.12], adim: 0.40, kil: [0.021, 170, 0.0055, 0.12], uz: 9, n: 18 },
  keci: { on: [[0.190, 0.490], [0.212, 0.235], [0.206, 0]], ar: [[-0.215, 0.510], [-0.290, 0.265], [-0.262, 0]], x: 0.080, by: [0.20, 0.66], ba: [0.185, 0.235], ot: [-1.78, -0.95], dik: [-0.10, 0.02], adim: 0.44, kil: [0.0125, 260, 0.0012, 0.55], uz: 7, n: 12 },
};
const postlar = {}, sira = {};
function otlayan(ad, tel) {
  const H = HAYVAN[ad], post = postlar[ad] ||= new Kurk(tel, false, { kil: H.kil, uz: H.uz, n: H.n, dag: 0.35 }), no = (sira[ad] = (sira[ad] ?? -1) + 1) % 24, P = q => { const m = post.mesh(q, '#' + no), p = MAFSAL[q]?.p; if (p) m.position.set(...p); m.receiveShadow = true; return m; };
  const gv = P(ad + '_govde'), bo = P(ad + '_boyun'), b = P(ad + '_bas'), ba = [], g = grup(gv, bo, b); for (const [on, k, ek, fz] of [[true, 0, H.on, YURU.on], [false, 1, H.ar, YURU.ar]]) [-1, 1].forEach((s, i) => { const q = ad + (on ? '_on_' : '_ar_'), ag = [P(q + 'ust'), P(q + 'alt')]; g.add(...ag); ba.push(new Bacak(ag, s * H.x, ek, on ? 1 : -1, fz[i], on ? 0.35 : 0.12)); });
  let e = 0, p = Math.random(), son = null, yv = 0; const kurklu = [gv, bo, b], bacakM = ba.flatMap(q => q.ag);
  /** hiz: yürüme hızı (m/sn), t: saat, yiyor: başı yerde mi */
  return { g, uzaklik(u) { const n = u < post.uz ? post.n + 1 : 1; for (const m of kurklu) m.geometry.instanceCount = n; for (const m of bacakM) m.geometry.instanceCount = u < 2.5 ? n : 1; post.duzey(kurklu, u); post.duzey(bacakM, u); }, oyna(hiz, t, yiyor) {
    const d = Math.min(0.1, Math.max(0, t - (son ?? t))); son = t; yv += (Math.min(1, Math.abs(hiz) / 0.22) - yv) * Math.min(1, d * 7); e += ((yiyor ? 1 : 0) - e) * Math.min(1, d * 4.5); const adim = H.adim + 0.22 * Math.abs(hiz); p = (p + hiz * d / adim + 1) % 1;
    const w = p * Math.PI * 4, dy = Math.sin(w) * 0.007 * yv - 0.012 * e; for (const q of ba) q.adim(p, 0.64, adim * 0.64, 0.075, yv, dy);
    gv.position.y = dy; gv.rotation.x = -0.035 * e; gv.rotation.z = Math.sin(p * Math.PI * 2) * 0.022 * yv; gv.scale.x = 1 + Math.sin(t * 2.1) * 0.006; // soluk alır
    const cig = Math.sin(t * 8.5), a = (H.ot[0] + Math.sin(t * 1.3) * 0.05) * e + (H.dik[0] + Math.sin(t * 0.7) * 0.05 + Math.sin(w + 0.6) * 0.035 * yv) * (1 - e), by = Math.sin(t * 0.43) * 0.22 * (1 - e) * (1 - 0.6 * yv) + Math.sin(t * 0.9) * 0.16 * e, c = Math.cos(a), s = Math.sin(a), f = H.ba[0] * c - H.ba[1] * s, y = H.ba[0] * s + H.ba[1] * c;
    bo.position.set(0, H.by[1] + dy - 0.03 * e, -H.by[0]); bo.rotation.set(a, by, 0, 'YXZ'); b.position.set(-Math.sin(by) * f, bo.position.y + y, -H.by[0] - Math.cos(by) * f);
    b.rotation.set(H.ot[1] * e + (yiyor ? cig * 0.05 * e : 0) + (H.dik[1] + Math.sin(t * 0.9) * 0.06 - Math.sin(w + 0.6) * 0.03 * yv) * (1 - e), by + Math.sin(t * 0.53) * 0.30 * (1 - e), Math.sin(t * 0.37) * 0.07 * (1 - e) + cig * 0.035 * e, 'YXZ');
  } };
}
export const koyun = tel => otlayan('koyun', tel), keci = tel => otlayan('keci', tel);

// Kaz: but, incik ve yere düz basan perdeli ayak. Ölçüler blender/keci.py ile aynı
const KAZ = [[-0.005, 0.215], [-0.030, 0.110], [-0.008, 0.014], [0.060, 0.006]], KAZ_BOYUN = [0.195, 0.385], KAZ_BAS = [0.045, 0.28];
export function kaz() {
  const P = ad => { const m = tekLod(parca(ad), 3); m.receiveShadow = true; return m; }, gv = P('kaz_govde'), bo = P('kaz_boyun'), b = P('kaz_bas'), g = grup(gv, bo, b), ba = [-1, 1].map((s, i) => { const ag = [P('kaz_but'), P('kaz_incik'), P('kaz_ayak')]; g.add(...ag); return new Bacak(ag, s * 0.052, KAZ, -1, i * 0.5); });
  let e = 0, p = Math.random(), son = null, yv = 0; const fz = Math.random() * 9;
  return { g, oyna(hiz, t, yiyor) {
    const d = Math.min(0.1, Math.max(0, t - (son ?? t))); son = t; yv += (Math.min(1, Math.abs(hiz) / 0.2) - yv) * Math.min(1, d * 7); e += ((yiyor ? 1 : 0) - e) * Math.min(1, d * 5); const adim = 0.19 + 0.15 * Math.abs(hiz); p = (p + hiz * d / adim + 1) % 1;
    const w = p * Math.PI * 2, sal = Math.sin(w) * 0.085 * yv, dy = Math.abs(Math.cos(w)) * 0.006 * yv - 0.010 * e; for (const q of ba) q.adim(p, 0.60, adim * 0.60, 0.045, yv, dy);
    gv.position.set(sal * 0.10, dy + 0.03 * e, 0); gv.rotation.set(-0.16 * e, 0, sal); // paytak paytak: gövde basan ayağın üstüne yatar, otlarken öne eğilir
    const u = t + fz, gag = Math.sin(u * 9), a = (-2.28 + Math.sin(u * 1.7) * 0.10) * e + (-0.04 + Math.sin(u * 0.6) * 0.07 - Math.sin(w * 2) * 0.05 * yv) * (1 - e), by = Math.sin(u * 0.47) * 0.45 * (1 - e) * (1 - 0.6 * yv) + Math.sin(u * 1.1) * 0.30 * e, c = Math.cos(a), s = Math.sin(a), f = KAZ_BAS[0] * c - KAZ_BAS[1] * s, y = KAZ_BAS[0] * s + KAZ_BAS[1] * c;
    bo.position.set(sal * 0.16, KAZ_BOYUN[1] + dy - 0.015 * e, -KAZ_BOYUN[0]); bo.rotation.set(a, by, 0, 'YXZ'); b.position.set(bo.position.x - Math.sin(by) * f, bo.position.y + y, -KAZ_BOYUN[0] - Math.cos(by) * f);
    b.rotation.set((-1.15 + gag * 0.08) * e + (Math.sin(u * 0.8) * 0.08 + Math.sin(w * 2) * 0.04 * yv) * (1 - e), by + Math.sin(u * 0.61) * 0.40 * (1 - e), Math.sin(u * 0.41) * 0.10 * (1 - e), 'YXZ');
  } };
}
export function robot() { const g = grup(tekLod(parca('robot'), 6)); g.children[0].receiveShadow = true; return { g, oyna() {} }; }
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
