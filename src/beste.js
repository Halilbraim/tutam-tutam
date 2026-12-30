// Müzik: oyunun özgün parçaları nota olarak burada durur, çalgılar da burada üretilir (dosya yok, örnek ses yok).
// Tarayıcıya bağlı hiçbir şey kullanmaz: oyunda işçide (muzik.js), dinleme dosyası üretirken Node'da çalışır (araclar/dinlet.mjs).

const PI2 = Math.PI * 2, NOTA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "F#5", "Bb4" -> MIDI numarası */
export const midi = s => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); if (!m) throw Error('nota okunamadı: ' + s); return 12 * (+m[3] + 1) + NOTA[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
const frek = m => 440 * 2 ** ((m - 69) / 12);
const TUR = { '': [0, 4, 7], m: [0, 3, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 7: [0, 4, 10, 7], m7: [0, 3, 10, 7], maj7: [0, 4, 11, 7], m9: [0, 3, 10, 14], m7b5: [0, 3, 6, 10] };
/** "Bm7b5" -> { kok, ses: [aralıklar] } */
export const akor = s => { const m = /^([A-G][#b]?)(.*)$/.exec(s), t = m && TUR[m[2]]; if (!t) throw Error('akor okunamadı: ' + s); return { kok: midi(m[1] + '2') % 12, ses: t, ad: s }; };
const satirlar = s => s.trim().split('|').map(q => q.trim()).filter(Boolean);
/** "E5:1.5 r:.5 | ..." -> [{ m, b (vuruş), u (uzunluk) }] */
export const ezgi = (s, olcu) => { const l = []; satirlar(s).forEach((o, i) => { let b = 0; for (const q of o.split(/\s+/)) { const [n, u] = q.split(':'); if (n !== 'r') l.push({ m: midi(n), b: i * olcu + b, u: +u }); b += +u; } if (Math.abs(b - olcu) > 1e-6) throw Error(`ölçü ${i + 1} ${b} vuruş: ${o}`); }); return l; };
/** "Am9 | Bm7b5 E7" -> [{ a, b, u }] */
export const akorlar = (s, olcu) => satirlar(s).flatMap((o, i) => { const l = o.split(/\s+/); return l.map((a, j) => ({ a: akor(a), b: i * olcu + j * olcu / l.length, u: olcu / l.length })); });

// ---- Parçalar. Hepsi bu oyun için yazıldı. Yürüyüş: 70'lerin gitarlı, telli, fırça bagetli küçük orkestrası.
export const PARCALAR = {
  baslik: {
    ad: 'Boş Tribün', hiz: 84, olcu: 4, ezgi: 'gitar', cevap: 'vibrafon', ritim: 'rumba', tel: 0.8, tohum: 11,
    A: ['Am9 | Fmaj7 | Dm7 | E7 | Am9 | Cmaj7 | Bm7b5 E7 | Am', 'E5:1.5 C5:.5 B4:.5 C5:.5 A4:1 | A4:.5 B4:.5 C5:1 F5:1.5 E5:.5 | D5:1.5 A4:.5 D5:.5 E5:.5 F5:1 | E5:2 D5:.5 B4:.5 G#4:1 | C5:1.5 E5:.5 A5:1.5 G5:.5 | G5:1 E5:1 D5:.5 E5:.5 C5:1 | D5:1 F5:.5 D5:.5 B4:1 G#4:1 | A4:3 r:1'],
    B: ['Dm7 | G7 | Cmaj7 | Fmaj7 | Bm7b5 | E7 | Am | E7', 'r:.5 F5:.5 E5:.5 F5:.5 A5:1.5 F5:.5 | G5:1.5 F5:.5 D5:1 B4:1 | r:.5 E5:.5 D5:.5 E5:.5 G5:1.5 E5:.5 | F5:1.5 E5:.5 C5:1 A4:1 | r:.5 D5:.5 C5:.5 D5:.5 F5:1.5 D5:.5 | E5:1 G#5:1 B5:1 G#5:1 | A5:3 G5:.5 E5:.5 | F5:.5 E5:.5 D#5:.5 E5:.5 B4:2'],
    duzen: 'gAaBAs',
  },
  yaz: {
    ad: 'Yaz Günü', hiz: 112, olcu: 4, ezgi: 'vibrafon', cevap: 'gitar', ritim: 'bossa', tel: 0.45, tohum: 23,
    A: ['Cmaj7 | Am7 | Dm7 | G7 | Em7 | A7 | Dm7 G7 | C6', 'G4:.5 C5:.5 E5:1.5 D5:.5 C5:1 | E5:1.5 C5:.5 A4:2 | A4:.5 D5:.5 F5:1.5 E5:.5 D5:1 | F5:1.5 D5:.5 B4:2 | B4:.5 E5:.5 G5:1.5 F#5:.5 E5:1 | G5:1 E5:.5 C#5:.5 A4:1 C#5:1 | F5:1 D5:1 E5:.5 D5:.5 B4:1 | C5:3 r:1'],
    B: ['Fmaj7 | Fm6 | Em7 | Am7 | Dm7 | G7 | Cmaj7 | G7', 'A5:1.5 G5:.5 A5:.5 C6:.5 A5:1 | G#5:1.5 G5:.5 F5:1 D5:1 | G5:1.5 F#5:.5 G5:.5 B5:.5 G5:1 | E5:2 r:.5 C5:.5 D5:.5 E5:.5 | F5:1.5 E5:.5 F5:.5 A5:.5 F5:1 | D5:2 r:.5 B4:.5 C5:.5 D5:.5 | E5:1 G5:1 E5:1 C5:1 | D5:2 r:2'],
    duzen: 'gAaBABas',
  },
  sonbahar: {
    ad: 'Sarı Yaprak', hiz: 96, olcu: 3, ezgi: 'gitar', cevap: 'piyano', ritim: 'vals', tel: 0.9, tohum: 37,
    A: ['Dm | Bbmaj7 | Gm7 | A7 | Dm | F | Em7b5 | Dm', 'A4:1 D5:1 F5:1 | E5:.5 F5:.5 D5:2 | Bb4:1 D5:1 G5:1 | F5:.5 G5:.5 E5:2 | A5:1.5 G5:.5 F5:1 | C5:1 F5:1 A5:1 | G5:1 E5:1 Bb4:1 | D5:3'],
    B: ['Gm7 | C7 | Fmaj7 | Bbmaj7 | Em7b5 | A7 | Dm | A7', 'Bb5:1.5 A5:.5 G5:1 | E5:1 G5:1 Bb5:1 | A5:1.5 G5:.5 F5:1 | D5:1 F5:1 A5:1 | G5:1.5 F5:.5 E5:1 | C#5:1 E5:1 G5:1 | F5:1 E5:1 D5:1 | E5:1 C#5:1 A4:1'],
    duzen: 'gAaBABas',
  },
  gece: {
    ad: 'Projektör', hiz: 70, olcu: 4, ezgi: 'piyano', cevap: 'vibrafon', ritim: 'firca', tel: 0.6, tohum: 41,
    A: ['Em7 | Cmaj7 | Am7 | B7 | Em7 | Gmaj7 | F#m7b5 B7 | Em', 'r:1 B4:.5 E5:.5 G5:1.5 F#5:.5 | E5:2.5 D5:.5 C5:.5 B4:.5 | C5:1 E5:.5 A5:1.5 G5:.5 E5:.5 | F#5:2 D#5:1 B4:1 | r:1 B4:.5 E5:.5 B5:1.5 A5:.5 | G5:2.5 F#5:.5 E5:.5 D5:.5 | C5:1 A4:1 B4:.5 D#5:.5 F#5:1 | E5:3 r:1'],
    B: ['Am7 | D7 | Gmaj7 | Cmaj7 | F#m7b5 | B7 | Em7 | B7', 'C5:.5 E5:.5 A5:1 G5:.5 A5:.5 E5:1 | F#5:2 A4:.5 C5:.5 D5:1 | B4:.5 D5:.5 G5:1 F#5:.5 G5:.5 D5:1 | E5:2 G4:.5 B4:.5 C5:1 | A4:.5 C5:.5 F#5:1 E5:.5 F#5:.5 C5:1 | D#5:1 F#5:1 A5:1.5 G5:.5 | G5:1.5 F#5:.5 E5:2 | D#5:1 B4:2 r:1'],
    duzen: 'gABas',
  },
  kis: {
    ad: 'İlk Kar', hiz: 80, olcu: 4, ezgi: 'vibrafon', cevap: 'piyano', ritim: 'yok', tel: 1, tohum: 53,
    A: ['G | Em7 | Cmaj7 | D7 | Bm7 | Em7 | Am7 D7 | G6', 'D5:1 B4:.5 D5:.5 G5:1.5 F#5:.5 | E5:2 G5:1 E5:1 | C5:1 E5:.5 G5:.5 B5:1.5 A5:.5 | A5:1 F#5:1 D5:2 | F#5:1 D5:.5 F#5:.5 B5:1.5 A5:.5 | G5:1.5 F#5:.5 E5:2 | C5:.5 E5:.5 A5:1 F#5:1 D5:1 | G5:3 r:1'],
    B: ['Cmaj7 | Cm6 | Bm7 | E7 | Am7 | D7 | G | D7', 'E5:1.5 G5:.5 B5:1 G5:1 | D#5:1.5 G5:.5 A5:1 G5:1 | D5:1.5 F#5:.5 B5:1 A5:1 | G#5:2 E5:1 D5:1 | C5:1 E5:1 A5:1 G5:1 | F#5:2 E5:1 D5:1 | B4:1 D5:1 G5:2 | F#5:1 A4:1 D5:2'],
    duzen: 'gAaBAs',
  },
};
/** Bölüm düzeni: g giriş (yalnız eşlik), A ezgi, a ezgi ikinci çalgıyla birlikte, B köprü, s son */
const BOLUM = { g: 4, A: 8, a: 8, B: 8, s: 2 };
export const sure = p => ([...p.duzen].reduce((t, c) => t + BOLUM[c], 0) * p.olcu * 60) / p.hiz + 4;

// ---- Üretim
const rast = t => { let a = t * 7919 + 1; return () => { a = (a + 0x6d2b79f5) | 0; let q = Math.imul(a ^ (a >>> 15), 1 | a); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; };

export class Masa {
  constructor(sr, sn, tohum) { this.sr = sr; this.n = Math.ceil(sr * sn); this.L = new Float32Array(this.n); this.R = new Float32Array(this.n); this.yL = new Float32Array(this.n); this.yR = new Float32Array(this.n); this.r = rast(tohum); this.dalga = this._dalga(); }
  /** Yaylıların dalgası: bir periyot, üst sesleri hızla sönen */
  _dalga() { const N = 2048, d = new Float32Array(N + 1); for (let h = 1; h <= 14; h++) { const g = h ** -1.35 * Math.exp(-h * 0.09); for (let i = 0; i <= N; i++) d[i] += Math.sin(PI2 * h * i / N) * g; } return d; }
  ekle(t0, n, pan, yan, f) { const a = Math.max(0, Math.round(t0 * this.sr)), b = Math.min(this.n, a + n), gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4); for (let i = a; i < b; i++) { const v = f(i - a); this.L[i] += v * gl; this.R[i] += v * gr; if (yan) { this.yL[i] += v * gl * yan; this.yR[i] += v * gr * yan; } } }

  /** Naylon telli gitar: Karplus-Strong tel, tırnak yeri süzgeci ve gövde tınlaması */
  gitar(t, m, u, g, pan = -0.15, yan = 0.22, parlak = 0.5) {
    // Kesirli gecikme geçirgen süzgeçle: doğrusal ara değer ince telleri bir saniyede susturuyordu
    const { sr, r } = this, f = frek(m), dam = (0.5 - 0.18 * parlak) * Math.max(0.09, Math.min(1, 1 - (m - 50) * 0.027)), top = sr / f - dam, N = Math.floor(top - 0.5), kes = top - N, ap = (1 - kes) / (1 + kes), d = new Float32Array(N), son = Math.exp(-6.9 / (f * (4.2 - (m - 40) * 0.03))), n = Math.round(sr * Math.min(3.2, u + 0.5));
    const H = Math.min(28, Math.floor(N / 2) - 1), egim = 1.55 - 0.7 * parlak; for (let h = 1; h <= H; h++) { const g = Math.abs(Math.sin(Math.PI * h * 0.17)) * h ** -egim * (0.85 + 0.3 * r()), f0 = r() * PI2; for (let i = 0; i < N; i++) d[i] += Math.sin(PI2 * h * i / N + f0) * g; } let en = 0; for (let i = 0; i < N; i++) en += d[i] ** 2; en = Math.sqrt(en / N);
    let j = 0, once = 0, ax = 0, ay = 0, b1 = 0, b2 = 0, c1 = 0, c2 = 0, ti = 0; const w1 = PI2 * 105 / sr, w2 = PI2 * 212 / sr, sus = Math.round(sr * u), G = g * 0.2 / (en || 1);
    this.ekle(t, n, pan, yan, i => { const x = d[j], q = ((x * (1 - dam)) + once * dam) * son * (i > sus ? 0.985 : 1); once = x; ay = ap * (q - ay) + ax; ax = q; d[j] = ay; j = j + 1 === N ? 0 : j + 1; ti += (r() * 2 - 1 - ti) * 0.3; b1 += w1 * (x * 0.5 - b1 * 0.13 - b2); b2 += w1 * b1; c1 += w2 * (x * 0.42 - c1 * 0.16 - c2); c2 += w2 * c1; return (x + b1 * 0.32 + c1 * 0.26 + ti * en * 1.1 * Math.exp(-i / sr * 160)) * G * Math.min(1, i / 40); });
  }
  /** Elektrikli piyano: iki işleçli FM, vuruşta çan gibi, sonra yumuşak */
  piyano(t, m, u, g, pan = 0.12, yan = 0.2) {
    const { sr } = this, f = frek(m), w = PI2 * f / sr, hz = 1.25 + (m - 48) * 0.035, n = Math.round(sr * (u + 0.35)), sus = u * sr, tr = this.trF ||= this.r() * 6;
    this.ekle(t, n, pan, yan, i => { const s = i / sr, z = Math.exp(-s * hz) * Math.min(1, i / 60) * (i > sus ? Math.exp(-(i - sus) / sr * 16) : 1), ind = (0.35 + 1.5 * g) * Math.exp(-s * 3.2), can = 0.22 * g * Math.exp(-s * 24) * Math.sin(w * 14.02 * i); return (Math.sin(w * i + ind * Math.sin(w * i) + can) + 0.18 * Math.sin(w * 2 * i) * Math.exp(-s * 4)) * z * g * 0.34 * (1 + 0.16 * Math.sin(PI2 * 4.6 * (s + t) + tr)); });
  }
  /** Vibrafon: 1, 4 ve 10. kısmiler, hafif dalgalanma */
  vibrafon(t, m, u, g, pan = 0.25, yan = 0.38) { const { sr } = this, w = PI2 * frek(m) / sr, n = Math.round(sr * Math.min(3.5, u + 1.5)), sus = u * sr; this.ekle(t, n, pan, yan, i => { const s = i / sr, z = Math.min(1, i / 50) * (i > sus ? Math.exp(-(i - sus) / sr * 3.2) : 1); return (Math.sin(w * i) * Math.exp(-s * 1.1) + 0.2 * Math.sin(w * 3.99 * i) * Math.exp(-s * 7) + 0.07 * Math.sin(w * 9.9 * i) * Math.exp(-s * 26)) * z * g * 0.36 * (1 + 0.13 * Math.sin(PI2 * 5.1 * s)); }); }
  /** Kontrbas: parmakla çekilen dört kısmi, başta küçük bir kayma */
  bas(t, m, u, g) { const { sr } = this, w = PI2 * frek(m) / sr, n = Math.round(sr * (u + 0.12)), sus = u * sr; let f = 0; this.ekle(t, n, 0, 0.05, i => { const s = i / sr; f += w * (1 + 0.012 * Math.exp(-s * 40)); const z = Math.min(1, i / 90) * (i > sus ? Math.exp(-(i - sus) / sr * 45) : 1); return (Math.sin(f) * Math.exp(-s * 1.5) + 0.5 * Math.sin(2 * f) * Math.exp(-s * 2.6) + 0.24 * Math.sin(3 * f) * Math.exp(-s * 4.5) + 0.12 * Math.sin(4 * f) * Math.exp(-s * 8)) * z * g * 0.42; }); }
  /** Yaylı grubu: üç kişi, her biri biraz başka perdede ve başka titreşimle */
  yayli(t, m, u, g, pan) { const { sr, r, dalga: d } = this, N = d.length - 1, f = frek(m), n = Math.round(sr * (u + 0.7)), at = 0.42 * sr, sus = u * sr; for (let k = 0; k < 3; k++) { const q = f * 2 ** ((k - 1) * 0.0052), v = 4.7 + r() * 0.9, f0 = r() * 6; let p = r(), s1 = 0; this.ekle(t + r() * 0.03, n, pan + (k - 1) * 0.35, 0.42, i => { const s = i / sr; p += q * (1 + 0.0028 * Math.min(1, s) * Math.sin(PI2 * v * s + f0)) / sr; p -= Math.floor(p); const x = p * N, a = x | 0, y = d[a] + (d[a + 1] - d[a]) * (x - a), z = Math.min(1, i / at) ** 1.4 * (i > sus ? Math.max(0, 1 - (i - sus) / (0.7 * sr)) ** 1.6 : 1); s1 += (y - s1) * 0.32; return s1 * z * g * 0.055; }); } }
  /** Fırça baget, marakas, çember vuruşu, yumuşak ayak davulu */
  firca(t, u, g) { const { sr, r } = this, n = Math.round(sr * u); let a = 0, b = 0; this.ekle(t, n, 0.2, 0.1, i => { const x = r() * 2 - 1; a += (x - a) * 0.5; b += (a - b) * 0.09; return (a - b) * Math.sin(Math.PI * i / n) ** 1.5 * g * 0.16; }); }
  tik(t, g) { const { sr, r } = this; let a = 0; this.ekle(t, Math.round(sr * 0.09), 0.2, 0.14, i => { const x = r() * 2 - 1; a += (x - a) * 0.35; return (x - a) * Math.exp(-i / sr * 60) * g * 0.24 + a * Math.exp(-i / sr * 38) * g * 0.2; }); }
  marakas(t, g) { const { sr, r } = this; let a = 0; this.ekle(t, Math.round(sr * 0.07), -0.4, 0.08, i => { const x = r() * 2 - 1, s = i / sr; a += (x - a) * 0.55; return (x - a) * Math.min(1, s * 90) * Math.exp(-s * 55) * g * 0.2; }); }
  cember(t, g) { const { sr } = this; this.ekle(t, Math.round(sr * 0.06), 0.35, 0.3, i => { const s = i / sr; return (Math.sin(PI2 * 1720 * s) * Math.exp(-s * 95) + 0.6 * Math.sin(PI2 * 2630 * s) * Math.exp(-s * 130)) * g * 0.17; }); }
  ayak(t, g) { const { sr } = this; let f = 0; this.ekle(t, Math.round(sr * 0.22), 0, 0.03, i => { const s = i / sr; f += PI2 * (46 + 58 * Math.exp(-s * 42)) / sr; return Math.sin(f) * Math.exp(-s * 15) * Math.min(1, i / 30) * g * 0.4; }); }

  /** Küçük salon yankısı: sekiz tarak, dört geçirgen süzgeç; iki kulak ayrı */
  yanki(miktar, boy = 0.8) {
    const o = this.sr / 44100, iş = (giris, cikis, kay) => { const T = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map(q => new Float32Array(Math.round((q + kay) * o))), A = [556, 441, 341, 225].map(q => new Float32Array(Math.round((q + kay) * o))), ti = new Int32Array(8), ai = new Int32Array(4), sz = new Float32Array(8);
      for (let i = 0; i < this.n; i++) { const x = giris[i] * 0.06; let y = 0; for (let k = 0; k < 8; k++) { const b = T[k], j = ti[k], v = b[j]; sz[k] = v * 0.62 + sz[k] * 0.38; b[j] = x + sz[k] * boy; ti[k] = j + 1 === b.length ? 0 : j + 1; y += v; } for (let k = 0; k < 4; k++) { const b = A[k], j = ai[k], v = b[j]; b[j] = y + v * 0.5; ai[k] = j + 1 === b.length ? 0 : j + 1; y = v - y; } cikis[i] += y * miktar; } };
    iş(this.yL, this.L, 0); iş(this.yR, this.R, 23);
  }
  /** Çok alçak sesleri süzer, düzeyi eşitler, tepeleri yumuşakça bastırır */
  bitir(hedef = 0.11) {
    const { n, sr } = this, a = Math.exp(-PI2 * 32 / sr); for (const K of [this.L, this.R]) { let x1 = 0, y1 = 0; for (let i = 0; i < n; i++) { const x = K[i], y = x - x1 + a * y1; x1 = x; y1 = y; K[i] = y; } }
    let t = 0; for (let i = 0; i < n; i++) t += this.L[i] ** 2 + this.R[i] ** 2; const g = hedef / Math.sqrt(t / (2 * n) || 1), son = Math.round(sr * 2.6); for (const K of [this.L, this.R]) for (let i = 0; i < n; i++) K[i] = Math.tanh(K[i] * g * 1.15) / 1.15 * (i > n - son ? ((n - i) / son) ** 1.5 : 1); return this;
  }
}

/** Akoru bir önceki akora en yakın yerde, [en alt, en üst] arasında dizer */
function diz(a, once, alt, ust, adet = 3) {
  const ses = (a.ses.length > adet ? a.ses.slice(1) : a.ses).slice(0, adet).map(i => (a.kok + i) % 12), l = [];
  for (const p of ses) { let iyi = null; for (let m = alt; m <= ust; m++) if (m % 12 === p && !l.includes(m)) { const u = once ? Math.min(...once.map(o => Math.abs(o - m))) + Math.abs(m - (alt + ust) / 2) * 0.12 : Math.abs(m - (alt + ust) / 2); if (!iyi || u < iyi.u) iyi = { m, u }; } if (iyi) l.push(iyi.m); } return l.sort((x, y) => x - y);
}

/** Bir parçayı baştan sona çalar: { L, R, sr } */
export function cal(ad, sr = 32000) {
  const p = PARCALAR[ad], M = new Masa(sr, sure(p), p.tohum), r = M.r, vs = 60 / p.hiz, O = p.olcu, ins = () => (r() - 0.5) * 0.014, guc = (g, d = 0.1) => g * (1 + (r() - 0.5) * 2 * d);
  const K = {}; for (const q of ['A', 'B']) K[q] = { ak: akorlar(p[q][0], O), ez: ezgi(p[q][1], O) };
  let b0 = 0, on = null, yon = null; const bol = [...p.duzen];
  bol.forEach((h, no) => {
    const olcuN = BOLUM[h], q = h === 'B' ? K.B : K.A, ilk = h === 'g', son = h === 's', dolu = h === 'a' || h === 'B' || (h === 'A' && no > 2);
    const ak = son ? [{ a: q.ak[q.ak.length - 1].a, b: 0, u: O * 2 }] : q.ak.filter(k => k.b < olcuN * O);
    // Eşlik
    ak.forEach(({ a, b, u }, ai) => {
      const t = b0 + b, v = on = diz(a, on, 52, 69), kb = 36 + (a.kok + 8) % 12 - 8 + 4, kok = kb < 33 ? kb + 12 : kb, bes = kok + (a.ses.includes(6) ? 6 : 7), T = x => (t + x) * vs + ins();
      if (son) { v.forEach((m, i) => M.gitar(T(i * 0.12), m, u * vs, 0.34, -0.25)); M.bas(T(0), kok, u * vs * 0.8, 0.8); M.vibrafon(T(1), v[2] + 12, 2, 0.4); }
      else {
        const parca = u < O; // ölçüde iki akor varsa kısa kalıp
        if (p.ritim === 'rumba') { const s = [0, 1, 2, 1, 2, 1, 2, 1]; for (let i = 0; i < u * 2; i++) M.gitar(T(i / 2), v[s[i % 8]] + (i % 4 === 2 ? 0 : 0), vs * 1.2, guc(i % 4 ? 0.22 : 0.3), -0.35, 0.18, 0.35); M.bas(T(0), kok, vs * 1.4, guc(0.85, 0.05)); if (!parca) { M.bas(T(1.5), bes, vs * 0.45, guc(0.6)); M.bas(T(2), kok, vs * 1.3, guc(0.75)); M.bas(T(3.5), bes, vs * 0.45, guc(0.5)); } else M.bas(T(1), bes, vs * 0.9, guc(0.6)); }
        else if (p.ritim === 'bossa') { for (const x of parca ? [0, 1.5] : [0, 1, 2.5, 3.5]) v.forEach((m, i) => M.gitar(T(x) + i * 0.008, m, vs * (x % 1 ? 0.5 : 0.8), guc(0.2), -0.35, 0.14, 0.35)); M.bas(T(0), kok, vs * 1.35, guc(0.82, 0.05)); M.bas(T(1.5), parca ? kok : bes, vs * 0.45, guc(0.55)); if (!parca) { M.bas(T(2), bes, vs * 1.35, guc(0.72)); M.bas(T(3.5), kok, vs * 0.45, guc(0.5)); } }
        else if (p.ritim === 'vals') { M.bas(T(0), ai % 2 ? bes : kok, vs * 1.6, guc(0.85, 0.05)); for (const x of [1, 2]) v.forEach((m, i) => M.gitar(T(x) + i * 0.012, m, vs * 0.8, guc(0.18), -0.35, 0.18, 0.3)); M.gitar(T(0), v[0], vs * 2, guc(0.2), -0.35, 0.18, 0.3); }
        else if (p.ritim === 'firca') { v.forEach((m, i) => M.piyano(T(0) + i * 0.02, m, vs * u * 0.9, guc(0.27), -0.2, 0.24)); if (!parca) v.slice(1).forEach(m => M.piyano(T(2.5), m, vs * 1.1, guc(0.17), -0.2, 0.24)); M.bas(T(0), kok, vs * (parca ? 1.7 : 1.8), guc(0.85, 0.05)); if (!parca) { M.bas(T(2), bes, vs * 1.3, guc(0.7)); M.bas(T(3.5), kok + (r() < 0.5 ? 12 : 0), vs * 0.4, guc(0.42)); } }
        else { const s = [0, 2, 1, 2, 0, 2, 1, 2]; for (let i = 0; i < u * 2; i++) M.piyano(T(i / 2), v[s[i % 8]] + 12 * (i % 4 === 3), vs * 1.6, guc(i % 4 ? 0.15 : 0.22), -0.25, 0.3); M.bas(T(0), kok, vs * u * 0.9, guc(0.6, 0.05)); }
      }
      if (p.tel && (dolu || son || (ilk && ai > 1))) { yon = diz(a, yon, 60, 76); yon.forEach((m, i) => M.yayli(t * vs, m, u * vs * 0.98, p.tel * (dolu ? 1 : 0.6), (i - 1) * 0.5)); }
    });
    // Ezgi: ikinci gelişinde ikinci çalgı üstüne biner, uzun notaların boşluğunu akor sesleriyle doldurur
    if (!ilk && !son) q.ez.forEach(({ m, b, u }, i) => {
      const t = (b0 + b) * vs + ins(), g = guc(b % O === 0 ? 0.74 : b % 1 ? 0.56 : 0.64, 0.07), uz = u * vs * 0.97; M[p.ezgi](t, m, uz, g * (p.ezgi === 'piyano' ? 0.95 : 0.85));
      if (h === 'a') M[p.cevap](t + 0.012, m - (i % 2 && u < 1 ? 0 : 12), uz, g * 0.42);
      if (u >= 2 && h !== 'A') { const a = q.ak.filter(k => k.b <= b + 1).pop().a, v = diz(a, [m], m - 9, m + 5); v.slice(0, 3).forEach((x, j) => M[p.cevap](t + vs * (1 + j * 0.5), x, vs * 0.6, 0.26)); }
    });
    // Vurmalılar: girişte yok
    if (!ilk && !son) for (let o = 0; o < olcuN; o++) {
      const T = x => (b0 + o * O + x) * vs + ins() * 0.6;
      if (p.ritim === 'rumba') { for (let i = 0; i < 8; i++) M.marakas(T(i / 2), guc(i % 2 ? 0.2 : 0.32)); if (dolu) { M.cember(T(1), 0.36); M.cember(T(2.5), 0.3); } M.ayak(T(0), 0.42); M.ayak(T(2), 0.3); }
      else if (p.ritim === 'bossa') { for (let i = 0; i < 8; i++) M.marakas(T(i / 2), guc(i % 2 ? 0.26 : 0.36)); for (const x of o % 2 ? [1, 2.5] : [0, 1.5, 3]) M.cember(T(x), 0.42); M.ayak(T(0), 0.45); M.ayak(T(1.5), 0.24); M.ayak(T(2), 0.38); M.ayak(T(3.5), 0.22); }
      else if (p.ritim === 'vals') { M.ayak(T(0), 0.34); M.firca(T(1), vs * 0.8, 0.5); M.tik(T(2), dolu ? 0.3 : 0.2); }
      else if (p.ritim === 'firca') { M.firca(T(0), vs * 1.9, 0.62); M.firca(T(2), vs * 1.9, 0.62); M.tik(T(1), 0.34); M.tik(T(3), 0.36); M.tik(T(3.66), 0.16); M.ayak(T(0), 0.36); if (o % 2) M.ayak(T(2.5), 0.22); }
    }
    b0 += olcuN * O;
  });
  M.yanki(0.95); M.bitir(); return { L: M.L, R: M.R, sr };
}
