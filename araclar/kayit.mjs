// "Doğal" kesme sesleri: gerçek kayıtlardan vuruşları ayıklar, temizler, altına gerçek çim kopması koyar, sıkıştırıp src/kesim.gen.js'e yazar.
// `node araclar/kayit.mjs`. Kayıtlar CC0'dır (LISANSLAR.txt), depoda durmaz: araclar/indirilen/ boşsa Freesound'dan iner. Çözmek için Chrome gerekir.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { rast, esitle, kesimSesleri, muAc } from '../src/sentez.js';

const SR = 32000, PI2 = Math.PI * 2, D = new URL('./indirilen/', import.meta.url), r = rast(99);
const KAYIT = { 154445: '154/154445_2592491', 495858: '495/495858_10357327', 708911: '708/708911_15370659', 800082: '800/800082_2520418', 672381: '672/672381_13324371', 822427: '822/822427_14007850', 560274: '560/560274_12560866', 850585: '850/850585_18458093', 705228: '705/705228_8385093', 81721: '81/81721_280284', 251660: '251/251660_4451798' };
mkdirSync(D, { recursive: true });
await Promise.all(Object.entries(KAYIT).map(async ([no, yol]) => { const f = new URL(no + '.mp3', D); if (existsSync(f)) return; const y = await fetch(`https://cdn.freesound.org/previews/${yol}-hq.mp3`); if (!y.ok) throw Error(no + ' inmedi: ' + y.status); writeFileSync(f, Buffer.from(await y.arrayBuffer())); }));

const K = {}, b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
try {
  const p = await b.newPage(); for (const no in KAYIT) {
    const h = await p.evaluate(async (v, SR) => { const a = await new OfflineAudioContext(1, 1, SR).decodeAudioData(Uint8Array.from(atob(v), c => c.charCodeAt(0)).buffer), d = new Float32Array(a.length); for (let k = 0; k < a.numberOfChannels; k++) { const q = a.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] += q[i] / a.numberOfChannels; } const w = new Uint8Array(d.buffer); let h = ''; for (let i = 0; i < w.length; i += 32768) h += String.fromCharCode(...w.subarray(i, i + 32768)); return btoa(h); }, readFileSync(new URL(no + '.mp3', D)).toString('base64'), SR);
    K[no] = new Float32Array(Uint8Array.from(Buffer.from(h, 'base64')).buffer);
  }
} finally { await b.close(); }

const alcak = (d, f) => { const k = 1 - Math.exp(-PI2 * f / SR); let a = 0, b = 0; return d.map(v => { a += k * (v - a); b += k * (a - b); return b; }); };
const yuksek = (d, f) => { const k = 1 - Math.exp(-PI2 * f / SR); let a = 0, b = 0; return d.map(v => { a += k * (v - a); const x = v - a; b += k * (x - b); return x - b; }); };
/** Kulağın duyduğu güç (A eğrisi) */
function guc(d) {
  const N = 1 << Math.ceil(Math.log2(d.length)), re = new Float64Array(N), im = new Float64Array(N); re.set(d); for (let i = 1, j = 0; i < N; i++) { let q = N >> 1; for (; j & q; q >>= 1) j ^= q; j ^= q; if (i < j) [re[i], re[j]] = [re[j], re[i]]; }
  for (let L = 2; L <= N; L <<= 1) { const w = -PI2 / L; for (let i = 0; i < N; i += L) for (let k = 0; k < L / 2; k++) { const c = Math.cos(w * k), s = Math.sin(w * k), a = i + k, b = a + L / 2, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
  let g = 0; for (let i = 1; i < N / 2; i++) { const q = (i * SR / N) ** 2, A = 148693636 * q * q / ((q + 424.36) * Math.sqrt((q + 11599.29) * (q + 544496.41)) * (q + 148693636)); g += (re[i] ** 2 + im[i] ** 2) * A * A; } return g / N;
}
/** t saniyesi çevresindeki vuruş: tepeden `on` sn önce başlar, `sn` sürer, ucu söner */
function vurus(d, t, on, sn, ara = 0.06) {
  let p = 0, m = 0; for (let i = Math.max(0, Math.round((t - 0.02) * SR)); i < Math.min(d.length, (t + ara) * SR); i++) if (Math.abs(d[i]) > m) { m = Math.abs(d[i]); p = i; }
  const n = Math.round(sn * SR), b = p - Math.round(on * SR), o = new Float32Array(n), gir = Math.min(0.012, on * 0.6) * SR, cik = sn * 0.45 * SR; for (let i = 0; i < n; i++) o[i] = (d[b + i] || 0) * Math.min(1, i / gir) * Math.min(1, (n - i) / cik) ** 1.5; return esitle(o, 1);
}
/** Koparılan çim: iki kayıttan rastgele birer parça */
const KOPMA = yuksek(K[560274], 250), HISIR = yuksek(K[850585], 300);
function cim(sn) {
  const n = Math.round(sn * SR), o = new Float32Array(n), a = Math.round((0.66 + r() * (1.5 - sn * 0.9)) * SR), b = Math.round((0.5 + r() * (4.2 - sn)) * SR); let ma = 0, mb = 0; for (let i = 0; i < n; i++) { ma = Math.max(ma, Math.abs(KOPMA[a + i] || 0)); mb = Math.max(mb, Math.abs(HISIR[b + i])); }
  for (let i = 0; i < n; i++) o[i] = ((KOPMA[a + i] || 0) / ma * 0.6 + HISIR[b + i] / mb * 0.2) * Math.sin(Math.PI * (i / n) ** 0.7) ** 1.2; return o;
}
const hizli = (d, k) => { const o = new Float32Array(Math.floor(d.length / k)); for (let i = 0; i < o.length; i++) { const x = i * k, a = Math.floor(x); o[i] = d[a] + ((d[a + 1] || 0) - d[a]) * (x - a); } return o; };
/** v: vuruşlar [kayıt, saniyesi, hızı], on: tepeden önce, sn: vuruşun boyu, boy: sesin boyu, cim: çimin [başlangıcı, boyu], ust: tizin kesildiği yer */
const ALET = {
  tirnak: { on: 0.02, sn: 0.1, boy: 0.17, cim: [0, 0.13], ust: 7500, v: [[154445, 0.255], [154445, 0.82], [154445, 1.205], [154445, 2.01], [154445, 2.76], [154445, 3.185], [495858, 11.655], [495858, 20.15], [708911, 66.605], [708911, 44.34]] },
  kagit: { on: 0.06, sn: 0.19, boy: 0.24, cim: [0.01, 0.17], ust: 8500, v: [[672381, 2.615], [672381, 4.775], [672381, 5.16], [672381, 8.2], [672381, 10.94], [672381, 12.205], [800082, 0.735], [800082, 1.6]] },
  cim: { on: 0.046, sn: 0.16, boy: 0.28, cim: [0, 0.22], ust: 8000, v: Array.from({ length: 8 }, (_, i) => [822427, 0.047, 0.84 + i * 0.045]) },
  orak: { on: 0.1, sn: 0.36, boy: 0.42, cim: [0.02, 0.3], ust: 9000, ara: 0.16, v: [[705228, 2.565], [705228, 3.7], [81721, 2.62], [81721, 4.04], [81721, 5.42], [81721, 6.83], [81721, 8.14], [705228, 0.2]] },
  tirpan: { on: 0.2, sn: 0.72, boy: 0.8, cim: [0.05, 0.55], ust: 9500, ara: 0.3, v: [[251660, 3.15], [251660, 4.65], [251660, 7.5], [251660, 9], [251660, 10.45], [251660, 11.75], [251660, 13.5], [251660, 15.2], [251660, 16.9], [251660, 18.15]] },
};
/** µ yasası, örnek başına 8 bit. Açan: sentez.js muAc */
const mu = d => Uint8Array.from(d, v => 128 + Math.round(127 * Math.sign(v) * Math.log(1 + 255 * Math.min(1, Math.abs(v))) / Math.log(256)));

const eski = kesimSesleri(SR, 'yumusak'), cikti = {}; let top = 0;
for (const [id, a] of Object.entries(ALET)) {
  const hedef = eski[id].reduce((t, d) => t + guc(d), 0) / eski[id].length, hata = [];
  cikti[id] = a.v.map(([no, z, hiz]) => {
    let m = vurus(K[no], z, a.on, a.sn, a.ara); if (hiz) m = hizli(m, hiz); m = alcak(yuksek(m, 120), a.ust); const ot = alcak(cim(a.cim[1]), 7000), gm = Math.sqrt(guc(m)), go = Math.sqrt(guc(ot)), o = new Float32Array(Math.round(a.boy * SR)), bas = Math.round(a.cim[0] * SR);
    for (let i = 0; i < o.length; i++) o[i] = (m[i] || 0) / gm + (ot[i - bas] || 0) * 0.35 / go; const g = Math.sqrt(hedef / guc(o)), s = Math.round(0.02 * SR);
    for (let i = 0; i < o.length; i++) { const x = o[i] * g; o[i] = (Math.abs(x) > 0.6 ? Math.sign(x) * (0.6 + 0.35 * Math.tanh((Math.abs(x) - 0.6) / 0.35)) : x) * Math.min(1, (o.length - 1 - i) / s); }
    const k = Buffer.from(mu(o)).toString('base64'), y = muAc(k); let e = 0, t = 0; o.forEach((v, i) => { e += (v - y[i]) ** 2; t += v * v; }); hata.push(10 * Math.log10(t / e)); top += k.length; return k;
  });
  for (let i = 0; i < a.v.length * 4; i++) r(); // dinleme sayfasında her aletten sonra iki seçenek daha üretiliyordu: aynı çim parçaları gelsin, Halil'in beğendiği ses birebir kalsın
  console.log(id.padEnd(7), a.v.length, 'ses, sıkıştırma gürültüsü', hata.map(h => '-' + h.toFixed(0)).join(' '), 'dB');
}
writeFileSync(new URL('../src/kesim.gen.js', import.meta.url), `// araclar/kayit.mjs üretir, elle düzenlenmez. Gerçek makas, orak ve tırpan kayıtları (CC0, LISANSLAR.txt): 32 kHz, µ yasası, base64\nexport const KAYITLAR = ${JSON.stringify(cikti, null, 1)};\n`); console.log('src/kesim.gen.js', (top / 1024).toFixed(0), 'KB');
