import { t } from './dil.js';
// Desen siparişlerinin hesabı. Her hücrede biçilme yönü (0-7) zaten kayıtlıdır; desen o yönlerin nasıl dizileceğini söyler.
// Ekran kodu yoktur, test/desen.mjs tarayıcısız dener.
import { GX, GZ, K1X, K1Z, K2X, K2Z, H, EN, BOY, KAT, yonKod } from './saha.js';
import { aletBilgi, deger, kesHizi, guc, Z, noktaAlan } from './ekonomi.js';

export const DESENLER = {
  dama: { ad: t('Damalı desen'), el: true }, serit: { ad: t('Düz şeritler') }, capraz: { ad: t('Çapraz şeritler') }, halka: { ad: t('İç içe halkalar') },
};
const K = Math.SQRT1_2;

/** g: { tur, x, z, e: kenar (m), n: bölme sayısı, a: ana yön }. Verilen noktada istenen yön; desenin dışında -1 */
export function istenen(g, x, z) {
  const u = x - g.x, v = z - g.z, y = g.e / 2, w = g.e / g.n;
  if (g.tur === 'halka') { const r = Math.hypot(u, v); if (r >= y) return -1; const s = Math.floor(r / (y / g.n)) % 2 ? -1 : 1; return r < 1e-6 ? g.a : yonKod(-v * s, u * s); }
  if (Math.abs(u) >= y || Math.abs(v) >= y) return -1; const i = Math.floor((u + y) / w), j = Math.floor((v + y) / w);
  if (g.tur === 'dama') return (i + j) % 2 ? g.a : (g.a + 4) & 7;
  if (g.tur === 'serit') return ((g.a & 3) === 0 ? j : i) % 2 ? g.a : (g.a + 4) & 7;
  const k = Math.floor((((g.a & 3) === 1 ? u - v : u + v) * K + g.e) / w); return k % 2 ? g.a : (g.a + 4) & 7;
}
/** İki yön arasındaki fark (45 derecelik adım, 0-4) */
export const yonFark = (a, b) => { const f = (a - b) & 7; return f > 4 ? 8 - f : f; };
/** Yerdeki yön okları: [x, z, yön] */
export function oklar(g) {
  const o = [], w = g.e / g.n, y = g.e / 2;
  if (g.tur === 'halka') { const q = y / g.n; for (let i = 0; i < g.n; i++) { const r = (i + 0.5) * q, n = Math.max(3, Math.round(2 * Math.PI * r / (1.7 * q))); for (let k = 0; k < n; k++) { const a = (k + 0.5 * (i % 2)) / n * 2 * Math.PI, x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r, s = i % 2 ? -1 : 1; o.push([x, z, istenen(g, x, z), Math.atan2(Math.cos(a) * s, -Math.sin(a) * s)]); } } return o; }
  if (g.tur === 'capraz') { const t = (g.a & 3) === 1 ? 1 : -1, m = Math.ceil(g.e * 1.5 / w); for (let k = 0; k < g.n * 3; k++) { const c = (k + 0.5) * w - g.e; for (let i = -m; i <= m; i++) { const l = i * w * 1.15, u = (c + l) * K, v = (l - c) * K * t; if (Math.abs(u) < y - w * 0.28 && Math.abs(v) < y - w * 0.28) { const d = istenen(g, g.x + u, g.z + v); o.push([g.x + u, g.z + v, d, d * Math.PI / 4]); } } } return o; }
  for (let i = 0; i < g.n; i++) for (let j = 0; j < g.n; j++) { const x = g.x - y + (i + 0.5) * w, z = g.z - y + (j + 0.5) * w, d = istenen(g, x, z); o.push([x, z, d, d * Math.PI / 4]); } return o;
}
/** Desendeki tutamlar: toplam, kesilen, yönü tutan. Bir adım sapma ve karo kenarındaki taşma hoş görülür; büyük desende seyrek örnek alınır.
 *  Kat kat çimde makasın bir kez geçmesi yeter: 3 × 3 hücrelik öbeklerin izine bakılır. */
export function olc(g, S) {
  const kk = KAT > 1, H1 = kk ? H * 3 : H, X = kk ? K1X : GX, y = g.e / 2, k0 = Math.max(0, Math.floor((g.x - y + EN / 2) / H1)), k1 = Math.min(X - 1, Math.floor((g.x + y + EN / 2) / H1)), j0 = Math.max(0, Math.floor((g.z - y + BOY / 2) / H1)), j1 = Math.min((kk ? K1Z : GZ) - 1, Math.floor((g.z + y + BOY / 2) / H1)); const a = Math.max(1, Math.ceil(Math.sqrt((k1 - k0 + 1) * (j1 - j0 + 1) / 30000))), p = g.e / g.n / (g.tur === 'halka' ? 2 : 1) * 0.14; let top = 0, kes = 0, iyi = 0;
  const tut = (v, x, z) => { const d = istenen(g, x, z); return d >= 0 && yonFark(v, d) <= 1; };
  for (let j = j0; j <= j1; j += a) for (let k = k0; k <= k1; k += a) { const x = (k + 0.5) * H1 - EN / 2, z = (j + 0.5) * H1 - BOY / 2, d = istenen(g, x, z); if (d < 0) continue; top++; const v = kk ? S.iz[j * X + k] - 1 : S.h[j * X + k]; if (v < 0 || v & 128) continue; kes++; if (yonFark(v & 7, d) <= 1 || tut(v & 7, x + p, z) || tut(v & 7, x - p, z) || tut(v & 7, x, z + p) || tut(v & 7, x, z - p)) iyi++; }
  const c = a * a * (kk ? 9 : 1); return { top: top * c, kes: kes * c, iyi: iyi * c };
}
/** Eldeki aletle saniyede kesilen tutam, kabaca */
export const tutamHizi = D => alanHizi(D) * KAT / (H * H);
/** Eldeki aletle saniyede dibine kadar biçilen alan (m²), kabaca */
export function alanHizi(D) {
  const a = aletBilgi(D.alet), g = deger(D, 'genislik'), h = kesHizi(D); if (KAT > 1) return guc(D) * { nokta: 0.42, yay: a.cift ? 0.5 : 0.45, misina: 0.7 }[a.tur] * H * H / KAT || guc(D) * 0.6 * H * H / KAT;
  if (a.tur === 'nokta') return noktaAlan(a, g) * h / a.sure * 0.42; if (a.tur === 'yay') return a.aci * g * ((a.r0 + (a.r1 - a.r0) * g) ** 2 - a.r0 ** 2) * h / a.sure * 0.4;
  if (a.tur === 'misina') return Math.min(a.hiz * h * g * 0.0025 * Z.alan, 3) * 0.8; return 2 * a.g * g * a.v * h * 0.42;
}
/** Bıçağın saniyede bir kez üstünden geçtiği alan (m²): sipariş bununla biter */
export const gecisHizi = D => KAT > 1 ? alanHizi(D) * KAT / (aletBilgi(D.alet).derin || 1) : alanHizi(D);
/** Oyuncunun yakınında hiç biçilmemiş bir yere, eldeki alete uygun büyüklükte desen yerleştirir. Yer yoksa null */
export function desenKur(D, S, o, tur, rs = Math.random) {
  const a = aletBilgi(D.alet), g = deger(D, 'genislik'), makine = a.tur === 'makine' || a.tur === 'arac', el = Object.keys(DESENLER).filter(t => makine ? !DESENLER[t].el : t !== 'serit'); if (!el.includes(tur)) tur = el[Math.floor(rs() * el.length)];
  // iz = kat kat çimde yönün tutulduğu öbeğin kenarı: çapraz şerit üç, dama karesi iki öbekten dar olursa doğru kesen de tutturamaz
  const iz = KAT > 1 ? H * 3 : 0, enAz = Math.max(a.boy ? a.boy * g * 2.2 : a.tur === 'nokta' ? a.r * g * 4.5 : a.tur === 'yay' ? 1.15 : a.tur === 'misina' ? a.r * g * 3 : a.g * g * 2.15, tur === 'capraz' ? iz * 2.9 : tur === 'dama' ? iz * 2 : 0); let n = tur === 'dama' ? 3 : tur === 'halka' ? 2 : 4, e = Math.max(0.9, Math.min(17, Math.sqrt(gecisHizi(D) * 80))); const kat = tur === 'halka' ? 2 : 1;
  while (n > 2 && e / n / kat < enAz) n--; e = Math.min(24, Math.max(e, n * kat * enAz)); if (tur === 'dama' && e / 4 > Math.max(enAz * 1.3, iz * 4)) n = 4; if (tur === 'halka' && e / 6 > enAz * 1.2) n = 3;
  const O = H * 9, dolu = (x, z) => { const i0 = Math.floor((x - e / 2 + EN / 2) / O), i1 = Math.floor((x + e / 2 + EN / 2) / O), j0 = Math.floor((z - e / 2 + BOY / 2) / O), j1 = Math.floor((z + e / 2 + BOY / 2) / O); if (i0 < 0 || j0 < 0 || i1 >= K2X || j1 >= K2Z) return false; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (S.n2[j * K2X + i] < 81) return false; return true; };
  for (let i = 0; i < 240; i++) {
    const u = e / 2 + 1.2 + (i < 60 ? 4 : i < 140 ? 14 : 60) * rs(), b = o.yon + (rs() - 0.5) * (i < 60 ? 2.2 : 6.3), x = o.x - Math.sin(b) * u, z = o.z - Math.cos(b) * u; if (Math.abs(x) > 56 - e / 2 || Math.abs(z) > 35 - e / 2 || !dolu(x, z)) continue;
    // ana yön, açık koyu farkının en belirgin olduğu doğrultudadır (cim.js kisaRenk)
    const dx = x - o.x, dz = z - o.z, duz = dz > 0 ? 2 : 6; return { tur, x: +x.toFixed(3), z: +z.toFixed(3), e: +e.toFixed(3), n, a: tur === 'capraz' ? (dx + dz > 0 ? 1 : 5) : duz };
  } return null;
}
