// Efekt seslerinin hammaddesi: her ses burada tek tek üretilir, ses.js çalar. Tarayıcıya bağlı değildir (araclar/dinlet.mjs de kullanır).
// Çim sesi tek parça hışırtı değil, art arda kopan yüzlerce ince saptır; metal sesi ise birbirine katı olmayan titreşimlerin toplamıdır.
import { KAYITLAR } from './kesim.gen.js';
const PI2 = Math.PI * 2;
export const rast = t => () => { t = (t + 0x6d2b79f5) | 0; let q = Math.imul(t ^ (t >>> 15), 1 | t); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };
export const bos = (sr, sn) => new Float32Array(Math.ceil(sr * sn));
export const esitle = (d, tepe = 0.9) => { let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); if (m) for (let i = 0; i < d.length; i++) d[i] *= tepe / m; return d; };
/** Sönen titreşimler: [[frekans, genlik, sönme hızı], …] */
export const cinla = (d, sr, t0, l, g = 1) => { const a = Math.round(t0 * sr); for (const [f, k, s] of l) for (let i = Math.max(0, a), n = Math.min(d.length, a + Math.round(sr * 7 / s)); i < n; i++) { const t = (i - a) / sr; d[i] += Math.sin(PI2 * f * t) * k * g * Math.exp(-t * s) * Math.min(1, t * 4000); } };
/** Tek bir sapın kopuşu: çok kısa, dar bantlı bir tık */
const tane = (d, r, i0, w, sonme, g, dongu) => { let a = 0, b = 0; const n = Math.round(6 / sonme), k = 2 * Math.cos(w) * (1 - sonme), q = -((1 - sonme) ** 2); for (let i = 0; i < n; i++) { const x = i < 6 ? (r() * 2 - 1) * g : 0, y = x + k * a + q * b; b = a; a = y; const j = i0 + i; if (dongu) d[(j + d.length) % d.length] += y; else if (j < d.length) d[j] += y; } };
/** Kopan saplar: `zarf` 0-1 arasındaki andaki yoğunluk */
export const saplar = (d, sr, r, t0, sn, adet, f0, f1, g, zarf = t => Math.sin(Math.PI * t) ** 0.7) => { for (let k = 0; k < adet; k++) { let t, n = 0; do t = r(); while (r() > zarf(t) && ++n < 30); const f = f0 * (f1 / f0) ** r(); tane(d, r, Math.round((t0 + t * sn) * sr), PI2 * f / sr, 0.02 + r() * 0.05, g * (0.25 + r() ** 2)); } };
/** Yumuşak, yönü değişen hava sesi */
export const hava = (d, sr, r, t0, sn, f0, f1, g, us = 1) => { const a = Math.round(t0 * sr), n = Math.round(sn * sr); let l = 0, b = 0; for (let i = 0; i < n && a + i < d.length; i++) { const t = i / n, f = f0 * (f1 / f0) ** t, w = Math.min(0.9, PI2 * f / sr); const x = r() * 2 - 1; b += w * (x - l - b * 0.9); l += w * b; d[a + i] += b * g * Math.sin(Math.PI * t ** us) ** 1.6; } };

const MAKAS = [[3150, 0.5, 55], [4720, 0.4, 70], [6890, 0.3, 90], [9240, 0.16, 130]];
export const KES = {
  tirnak(sr, r) { const d = bos(sr, 0.16), k = 0.94 + r() * 0.12; cinla(d, sr, 0, [[2350 * k, 0.5, 150], [3980 * k, 0.4, 190], [6420 * k, 0.3, 240]], 0.5); cinla(d, sr, 0.026, [[1480 * k, 0.5, 210], [3100 * k, 0.5, 120], [5270 * k, 0.42, 150], [8300 * k, 0.2, 220]]); saplar(d, sr, r, 0.018, 0.07, 26, 2600, 7000, 0.6); return d; },
  kagit(sr, r) { const d = bos(sr, 0.26), k = 0.95 + r() * 0.1; hava(d, sr, r, 0, 0.12, 3600, 7400, 0.5, 0.8); saplar(d, sr, r, 0.01, 0.13, 70, 1900, 6800, 0.42); cinla(d, sr, 0.115, MAKAS.map(([f, g, s]) => [f * k, g, s]), 0.5); return d; },
  cim(sr, r) { const d = bos(sr, 0.34), k = 0.68 + r() * 0.07; hava(d, sr, r, 0, 0.15, 2300, 5200, 0.5, 0.8); saplar(d, sr, r, 0.01, 0.17, 130, 1300, 5600, 0.42); cinla(d, sr, 0.15, MAKAS.map(([f, g, s]) => [f * k, g, s * 0.8]), 0.55); cinla(d, sr, 0.15, [[310, 0.5, 60]], 0.6); return d; },
  orak(sr, r) { const d = bos(sr, 0.42); hava(d, sr, r, 0, 0.26, 700, 2600, 0.9); saplar(d, sr, r, 0.05, 0.27, 260, 1100, 5400, 0.42, t => Math.sin(Math.PI * t ** 0.8)); cinla(d, sr, 0.04, [[2140, 0.12, 14], [3370, 0.08, 18]], 0.5); return d; },
  tirpan(sr, r) { const d = bos(sr, 0.78); hava(d, sr, r, 0, 0.6, 320, 1900, 1.1); hava(d, sr, r, 0.16, 0.5, 1700, 700, 0.5); saplar(d, sr, r, 0.12, 0.5, 620, 900, 5000, 0.4, t => Math.sin(Math.PI * t ** 0.85)); cinla(d, sr, 0.1, [[1630, 0.1, 9], [2710, 0.06, 12]], 0.5); return d; },
};
/** Tek kutuplu süzgeçler: tizi yumuşatır, dipteki uğultuyu alır */
const alcak = (d, sr, f) => { const k = 1 - Math.exp(-PI2 * f / sr); let a = 0, b = 0; for (let i = 0; i < d.length; i++) { a += k * (d[i] - a); b += k * (a - b); d[i] = b; } return d; };
const yuksek = (d, sr, f) => { const k = 1 - Math.exp(-PI2 * f / sr); let a = 0; for (let i = 0; i < d.length; i++) { a += k * (d[i] - a); d[i] -= a; } return d; };
/** Bıçakların birbirine değmesi: çınlamadan, kısa ve gövdeli. `tok` büyüdükçe kalınlaşır */
const klik = (d, sr, r, t0, f, g, tok) => { const k = 0.92 + r() * 0.16; cinla(d, sr, t0, [[f * k, 0.5, 260], [f * 1.83 * k, 0.3 * (0.6 + r() * 0.8), 340], [f * 2.71 * k, 0.16 * (0.5 + r()), 420]], g); cinla(d, sr, t0, [[f * 0.31, 0.7 * tok, 150], [f * 0.19, 0.5 * tok, 110]], g); };
/** Kesilen sapların yere düşüşü: sesin ucunda kalan hafif hışırtı */
const dusus = (d, sr, r, t0, sn, g) => { hava(d, sr, r, t0, sn, 1500, 700, g, 0.5); saplar(d, sr, r, t0, sn, Math.round(14 + r() * 14), 700, 2600, g * 0.35, t => (1 - t) ** 1.4); };
/** Üç aile (ayar: Kesme sesi; Halil dinleyip beğendi). surt: bıçağın sürtünmesi, sap: kopan saplar, f: kliğin perdesi, ust: tizin kesildiği yer */
export const AILE = {
  yumusak: { ad: 'Yumuşak', not: 'Metal neredeyse yok, çimin hışırtısı önde.', sap: 1, f0: 700, f1: 3000, klik: 0.28, tok: 0.5, ust: 6400, surt: 0.5, dus: 0.4 },
  citir: { ad: 'Çıtır', not: 'Taze sap çıtırtısı, ucunda küçük bir klik.', sap: 1.5, f0: 1100, f1: 4600, klik: 0.45, tok: 0.35, ust: 9500, surt: 0.28, dus: 0.25 },
  tok: { ad: 'Tok', not: 'Kalın ve kısa: iyi bilenmiş ağır makas.', sap: 0.8, f0: 480, f1: 2200, klik: 0.6, tok: 1.15, ust: 5200, surt: 0.35, dus: 0.3 },
};
/** Alet: toplam süre, sürtünmenin boyu, sap sayısı, kliğin anı ve perdesi */
const MAKAS_Y = { tirnak: [0.17, 0.05, 22, 0.045, 1500], kagit: [0.27, 0.12, 48, 0.115, 1150], cim: [0.36, 0.16, 84, 0.155, 820] };
function kirp(sr, r, ad, a) {
  const [sure, boy, adet, an, f] = MAKAS_Y[ad], d = bos(sr, sure), kay = (r() - 0.5) * 0.014, n = Math.round(adet * a.sap * (0.7 + r() * 0.6));
  hava(d, sr, r, 0, boy * 1.15, a.f0 * 1.6, a.f1 * 0.9, a.surt, 0.8); saplar(d, sr, r, 0.004, boy + kay, n, a.f0, a.f1, 0.5, t => 0.25 + 0.75 * t); // saplar bıçaklar kapanırken sıklaşır
  klik(d, sr, r, an + kay, f, a.klik, a.tok); dusus(d, sr, r, an + 0.02, sure - an - 0.03, a.dus); return yuksek(alcak(d, sr, a.ust), sr, 90);
}
/** Orak ve tırpan: savrulan ağız, yatan çimin üstünden geçen uzun biçme, sonda düşen demet */
function sav(sr, r, buyuk, a) {
  const sn = buyuk ? 0.62 : 0.3, d = bos(sr, buyuk ? 0.95 : 0.52), k = 0.9 + r() * 0.2, n = Math.round((buyuk ? 420 : 170) * a.sap * (0.8 + r() * 0.4));
  hava(d, sr, r, 0, sn, (buyuk ? 260 : 480) * k, (buyuk ? 1100 : 1700) * k, 1.1 * (0.6 + a.tok * 0.5)); saplar(d, sr, r, sn * 0.14, sn * 0.8, n, a.f0 * 0.8, a.f1, 0.42, t => Math.sin(Math.PI * t ** (0.7 + r() * 0.02)) ** 1.3);
  if (a.tok > 1) cinla(d, sr, sn * 0.2, [[150, 0.5, 26], [96, 0.4, 20]], 0.35); dusus(d, sr, r, sn * 0.72, buyuk ? 0.36 : 0.24, a.dus * 1.6); return yuksek(alcak(d, sr, a.ust * 0.95), sr, 70);
}
export const yeniSes = (sr, r, alet, aile) => (alet === 'orak' || alet === 'tirpan' ? sav(sr, r, alet === 'tirpan', AILE[aile]) : kirp(sr, r, alet, AILE[aile]));
/** Her alet ve ailede kulağa gelen güç eskisiyle aynı kalsın (`node araclar/kirpma.mjs` ölçer) */
const KES_GUC = { tirnak: { yumusak: 1.11, citir: 1.04, tok: 1.42 }, kagit: { yumusak: 1.34, citir: 1.15, tok: 1.64 }, cim: { yumusak: 1.39, citir: 1.03, tok: 1.47 }, orak: { yumusak: 1.28, citir: 1.05, tok: 1.58 }, tirpan: { yumusak: 1.14, citir: 1.03, tok: 1.34 } };
/** Gerçek kayıtlar örnek başına 8 bittir, µ yasasıyla sıkışık: kısık sesler ince adımlarla durur (sıkıştıran: araclar/kayit.mjs) */
export const muAc = m => Float32Array.from(atob(m), c => { const v = (c.charCodeAt(0) - 128) / 127; return Math.sign(v) * (256 ** Math.abs(v) - 1) / 255; });
/** 32 kHz'lik kaydı istenen hıza çevirir */
const ornekle = (d, sr) => { if (sr === 32000) return d; const k = 32000 / sr, o = new Float32Array(Math.floor(d.length / k)); for (let i = 0; i < o.length; i++) { const x = i * k, a = Math.floor(x); o[i] = d[a] + ((d[a + 1] || 0) - d[a]) * (x - a); } return o; };
/** Kesme seslerinin hepsi: ad -> değişik hâlleri. tur: 'dogal' (gerçek kayıt), AILE'nin adı ya da 'eski' */
export function kesimSesleri(sr = 32000, tur = 'dogal') {
  const r = rast(4711), o = {}; if (tur === 'dogal') { for (const k in KAYITLAR) o[k] = KAYITLAR[k].map(m => { const g = 0.88 + r() * 0.24; return ornekle(muAc(m), sr).map(v => v * g); }); return o; } for (const k in KES) o[k] = Array.from({ length: AILE[tur] ? 12 : 5 }, () => { if (!AILE[tur]) return esitle(KES[k](sr, r)); const d = esitle(yeniSes(sr, r, k, tur)), g = KES_GUC[k][tur] * (0.88 + r() * 0.24); for (let i = 0; i < d.length; i++) d[i] *= g; return d; }); return o;
}
/** Patlamalı motor, dönen bir saniyelik döngü: `s` saniyedeki ateşleme */
function motor(sr, r, s, bas, orta, ust, gurultu, oyna) {
  const d = bos(sr, 1), N = d.length; for (let k = 0; k < s; k++) { const a = Math.round((k + (r() - 0.5) * 0.05) / s * N), g = 1 + (r() - 0.5) * oyna, n = Math.round(sr * Math.min(0.12, 3.2 / s)); let l = 0; for (let i = 0; i < n; i++) { const t = i / sr, x = r() * 2 - 1; l += (x - l) * 0.28; const v = Math.sin(PI2 * bas * t) * Math.exp(-t * bas * 0.55) + 0.55 * Math.sin(PI2 * orta * t) * Math.exp(-t * orta * 0.2) + 0.25 * Math.sin(PI2 * ust * t) * Math.exp(-t * ust * 0.12) + l * gurultu * Math.exp(-t * s * 2.2); d[(a + i + N) % N] += v * g * Math.min(1, i / 12); } }
  // bıçağın ve pervanenin hava sesi: döngü başı ile sonu kesişsin diye iki kez yazılıp geçiş yapılır
  const h = bos(sr, 1.25); let b = 0, l = 0; for (let i = 0; i < h.length; i++) { const x = r() * 2 - 1; b += 0.32 * (x - l - b); l += 0.32 * b; h[i] = b * 0.16 * gurultu * (1 + 0.5 * Math.sin(PI2 * Math.round(s / 2) * i / N)); } const G = h.length - N; for (let i = 0; i < N; i++) d[i] += i < G ? h[i] * (i / G) + h[N + i] * (1 - i / G) : h[i]; return d;
}
const MOTOR = {
  misina: (sr, r) => motor(sr, r, 112, 240, 610, 1900, 0.9, 0.25), motorlu: (sr, r) => motor(sr, r, 26, 92, 235, 980, 0.8, 0.3), traktor: (sr, r) => motor(sr, r, 22, 66, 158, 520, 0.6, 0.35), bicer: (sr, r) => motor(sr, r, 34, 52, 128, 1240, 0.9, 0.4),
  itmeli(sr, r) { const d = bos(sr, 1); for (let k = 0; k < 15; k++) { const a = Math.round(k / 15 * d.length), g = 0.8 + r() * 0.4; for (let j = 0; j < 16; j++) tane(d, r, a + Math.round(r() * sr * 0.03), PI2 * (1500 + r() * 3800) / sr, 0.03 + r() * 0.04, g * 0.3, true); for (const [f, q, s] of [[1720, 0.16, 130], [2910, 0.12, 160]]) for (let i = 0; i < sr * 0.05; i++) d[(a + i) % d.length] += Math.sin(PI2 * f * i / sr) * q * g * Math.exp(-i / sr * s); } return d; },
};
/** Kuş: perdesi kıvrılan kısa ıslıklar */
function kus(sr, r) { const tur = r(), n = tur < 0.4 ? 3 + Math.floor(r() * 4) : 1 + Math.floor(r() * 3), f0 = 2700 + r() * 1900, d = bos(sr, 1.3); let t0 = 0.02; for (let k = 0; k < n; k++) { const u = tur < 0.4 ? 0.055 + r() * 0.03 : 0.13 + r() * 0.14, f = f0 * (1 + (r() - 0.5) * 0.25), e = tur < 0.4 ? -0.28 : (r() - 0.4) * 0.5, tt = tur > 0.75 ? 26 : 0; let p = 0; for (let i = 0; i < u * sr; i++) { const t = i / (u * sr); p += PI2 * f * (1 + e * t + (tt ? 0.035 * Math.sin(PI2 * tt * i / sr) : 0.05 * Math.sin(Math.PI * t))) / sr; const j = Math.round(t0 * sr) + i; if (j < d.length) d[j] += (Math.sin(p) + 0.12 * Math.sin(2 * p)) * Math.sin(Math.PI * t) ** 1.3; } t0 += u + 0.03 + r() * 0.07; } return d; }
/** Cırcır böcekleri: dört böcek, her biri kendi hızında; 4 saniyelik döngü */
function circir(sr, r) { const d = bos(sr, 4), N = d.length; for (const [f, h, g] of [[4150, 7, 1], [4480, 6, 0.55], [3890, 8, 0.4], [4720, 5, 0.35]]) for (let k = 0; k < h; k++) { const a = Math.floor(k / h * N + r() * 900); for (let v = 0; v < 4; v++) for (let i = 0; i < sr * 0.026; i++) { const t = i / sr; d[(a + Math.round(v * 0.038 * sr) + i) % N] += Math.sin(PI2 * f * t) * Math.sin(Math.PI * t / 0.026) * g * (0.6 + 0.13 * v); } } return d; }
/** Rüzgâr: 6 saniyelik, uçları birbirine geçen döngü */
function ruzgar(sr, r) { const G = Math.round(sr * 1.5), N = sr * 6, h = new Float32Array(N + G), d = new Float32Array(N); let a = 0, b = 0; for (let i = 0; i < N + G; i++) { a += (r() * 2 - 1 - a) * 0.055; b += (a - b) * 0.09; h[i] = b * (0.65 + 0.35 * Math.sin(PI2 * i / N * 2) * Math.sin(PI2 * i / N * 3 + 1)); } for (let i = 0; i < N; i++) d[i] = i < G ? h[i] * Math.sqrt(i / G) + h[N + i] * Math.sqrt(1 - i / G) : h[i]; return d; }
const TEK = {
  adimCim(sr, r) { const d = bos(sr, 0.22); hava(d, sr, r, 0, 0.14, 420, 260, 1.5, 0.6); saplar(d, sr, r, 0.01, 0.12, 40, 900, 3600, 0.22); return d; },
  adimBeton(sr, r) { const d = bos(sr, 0.16); hava(d, sr, r, 0, 0.05, 900, 300, 1.4, 0.4); cinla(d, sr, 0, [[128 + r() * 20, 0.7, 60], [270, 0.3, 90]], 0.8); saplar(d, sr, r, 0.015, 0.07, 12, 1800, 4800, 0.2); return d; },
  para(sr, r) { const d = bos(sr, 0.5), k = 0.97 + r() * 0.06; for (const [t, g] of [[0, 1], [0.055 + r() * 0.02, 0.7]]) cinla(d, sr, t, [[3420 * k, 0.5, 13], [5180 * k, 0.42, 17], [7730 * k, 0.3, 24], [9980 * k, 0.14, 34]], g); return d; },
  kasa(sr, r) { const d = bos(sr, 0.9); cinla(d, sr, 0, [[210, 0.6, 45], [1240, 0.2, 70]]); hava(d, sr, r, 0.02, 0.14, 900, 2300, 0.7); for (const f of [2093, 4180, 6290]) cinla(d, sr, 0.12, [[f, 0.42 * 2093 / f, 7]]); return d; },
  tik(sr) { const d = bos(sr, 0.06); cinla(d, sr, 0, [[1850, 0.6, 130], [3260, 0.3, 190], [620, 0.4, 150]]); return d; },
  vur(sr, r) { const d = bos(sr, 0.3); let f = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; f += PI2 * (75 + 120 * Math.exp(-t * 45)) / sr; d[i] = Math.sin(f) * Math.exp(-t * 20) * 0.9; } hava(d, sr, r, 0, 0.035, 2600, 800, 1.2, 0.4); return d; },
  duduk(sr, r) { const d = bos(sr, 0.8); let p = 0, q = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, z = Math.min(1, t * 60) * Math.min(1, (0.8 - t) * 28), b = Math.sin(PI2 * 41 * t); p += PI2 * (2790 + 60 * b) / sr; q += PI2 * (3010 + 40 * b) / sr; d[i] = (Math.sin(p) + 0.6 * Math.sin(q)) * (0.72 + 0.28 * b) * z + (r() * 2 - 1) * 0.12 * z; } return d; },
};
/** Bütün sesler: ad -> aynı sesin birkaç değişik hâli */
export function sesler(sr = 32000, tur = 'dogal') {
  const o = kesimSesleri(sr, tur), r = rast(20270), cok = (ad, f, n, t) => { o[ad] = Array.from({ length: n }, () => esitle(f(sr, r), t)); };
  for (const k in MOTOR) cok('motor-' + k, MOTOR[k], 1); o.bicme = kesimSesleri(sr, 'yumusak').orak; cok('kus', kus, 10); cok('circir', circir, 1); cok('ruzgar', ruzgar, 1);
  for (const k in TEK) cok(k, TEK[k], { adimCim: 5, adimBeton: 4, para: 4 }[k] || 1); return o;
}
