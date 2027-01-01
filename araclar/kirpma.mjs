// Yeni kırpma sesleri: OYUNDA DEĞİL. Halil dinleyip seçince src/sentez.js'e taşınır.
// `node araclar/kirpma.mjs` dinleme sayfasını yazar: dinle/kirpma.html (çift tıkla açılır, internet istemez).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { rast, bos, esitle, cinla, saplar, hava, KES } from '../src/sentez.js';

/* KIRPMA */
const pi2 = Math.PI * 2;
/** Tek kutuplu süzgeçler: tizi yumuşatır, dipteki uğultuyu alır */
const alcak = (d, sr, f) => { const k = 1 - Math.exp(-pi2 * f / sr); let a = 0, b = 0; for (let i = 0; i < d.length; i++) { a += k * (d[i] - a); b += k * (a - b); d[i] = b; } return d; };
const yuksek = (d, sr, f) => { const k = 1 - Math.exp(-pi2 * f / sr); let a = 0; for (let i = 0; i < d.length; i++) { a += k * (d[i] - a); d[i] -= a; } return d; };
/** Bıçakların birbirine değmesi: çınlamadan, kısa ve gövdeli. `tok` büyüdükçe kalınlaşır */
const klik = (d, sr, r, t0, f, g, tok) => { const k = 0.92 + r() * 0.16; cinla(d, sr, t0, [[f * k, 0.5, 260], [f * 1.83 * k, 0.3 * (0.6 + r() * 0.8), 340], [f * 2.71 * k, 0.16 * (0.5 + r()), 420]], g); cinla(d, sr, t0, [[f * 0.31, 0.7 * tok, 150], [f * 0.19, 0.5 * tok, 110]], g); };
/** Kesilen sapların yere düşüşü: sesin ucunda kalan hafif hışırtı */
const dusus = (d, sr, r, t0, sn, g) => { hava(d, sr, r, t0, sn, 1500, 700, g, 0.5); saplar(d, sr, r, t0, sn, Math.round(14 + r() * 14), 700, 2600, g * 0.35, t => (1 - t) ** 1.4); };
/** Üç aile. t0: bıçağın sürtünmesi, sap: kopan saplar, f: kliğin perdesi, ust: tizin kesildiği yer */
const AILE = {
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
const yeniSes = (sr, r, alet, aile) => (alet === 'orak' || alet === 'tirpan' ? sav(sr, r, alet === 'tirpan', AILE[aile]) : kirp(sr, r, alet, AILE[aile]));
/* KIRPMA SON */

/** Kulağın duyduğu güç (A eğrisi) ve en çok yoran bandın (2,5-6 kHz) payı */
function kulak(d, sr) {
  const N = 1 << Math.ceil(Math.log2(d.length)), re = new Float64Array(N), im = new Float64Array(N); re.set(d); for (let i = 1, j = 0; i < N; i++) { let q = N >> 1; for (; j & q; q >>= 1) j ^= q; j ^= q; if (i < j) [re[i], re[j]] = [re[j], re[i]]; }
  for (let L = 2; L <= N; L <<= 1) { const w = -pi2 / L; for (let i = 0; i < N; i += L) for (let k = 0; k < L / 2; k++) { const c = Math.cos(w * k), s = Math.sin(w * k), a = i + k, b = a + L / 2, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
  let top = 0, yor = 0, ag = 0; for (let i = 1; i < N / 2; i++) { const f = i * sr / N, q = f * f, A = 148693636 * q * q / ((q + 424.36) * Math.sqrt((q + 11599.29) * (q + 544496.41)) * (q + 148693636)), e = (re[i] ** 2 + im[i] ** 2) * A * A; top += e; ag += e * f; if (f > 2500 && f < 6000) yor += e; } return { guc: top / N, yor: yor / top, orta: ag / top };
}
const ALETLER = { tirnak: ['Tırnak makası', 300], kagit: ['Kâğıt makası', 300], cim: ['Çim makası', 330], orak: ['Orak', 600], tirpan: ['Tırpan', 1150] };
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const sr = 32000, r = rast(4242), olc = {}; for (const al in ALETLER) { const ort = f => { const q = Array.from({ length: 8 }, () => kulak(esitle(f()), sr)); return ['guc', 'yor', 'orta'].map(k => q.reduce((t, x) => t + x[k], 0) / q.length); }; const e = ort(() => KES[al](sr, r)); olc[al] = { eski: [1, e[1], e[2]] }; for (const a in AILE) { const y = ort(() => yeniSes(sr, r, al, a)); olc[al][a] = [Math.sqrt(e[0] / y[0]), y[1], y[2]]; } console.log(al.padEnd(7), Object.entries(olc[al]).map(([k, [g, y, o]]) => `${k}: güç ×${g.toFixed(2)}, yoran bant %${(y * 100).toFixed(0)}, ağırlık ${o.toFixed(0)} Hz`).join(' | ')); }
  const sen = readFileSync(new URL('../src/sentez.js', import.meta.url), 'utf8').replace(/^export /gm, '').replace(/^\/\*\* Bütün sesler[\s\S]*$/m, ''), ben = readFileSync(new URL(import.meta.url), 'utf8').match(/\/\* KIRPMA \*\/([\s\S]*?)\/\* KIRPMA SON \*\//)[1];
  const guc = Object.fromEntries(Object.entries(olc).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([q, x]) => [q, +x[0].toFixed(3)]))]));
  mkdirSync(new URL('../dinle/', import.meta.url), { recursive: true }); writeFileSync(new URL('../dinle/kirpma.html', import.meta.url), sayfa(sen + ben, guc)); console.log('dinle/kirpma.html yazıldı');
}
function sayfa(kod, guc) {
  return `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Kırpma sesleri</title>
<style>
:root { --zemin: #16201a; --yazi: #f4f1e8; --soluk: #b9c4b8; --sari: #f8b70a; }
body { margin: 0; padding: 28px max(20px, calc(50vw - 520px)) 60px; background: var(--zemin); color: var(--yazi); font: 17px/1.5 'Segoe UI', system-ui, sans-serif; } h1 { margin: 0 0 6px; font-size: 32px; line-height: 1.15; } p { max-width: 65ch; margin: 0 0 10px; color: var(--soluk); }
.ust { display: flex; flex-wrap: wrap; gap: 10px 28px; align-items: center; margin: 20px 0 8px; } label { display: inline-flex; gap: 10px; align-items: center; } input[type=range] { width: 170px; accent-color: var(--sari); } input[type=checkbox] { width: 20px; height: 20px; accent-color: var(--sari); }
table { width: 100%; border-collapse: collapse; margin-top: 12px; } th, td { padding: 10px 8px; text-align: left; border-top: 1px solid #ffffff26; } thead th { border: 0; vertical-align: bottom; font-size: 18px; } thead small { display: block; font-weight: 400; font-size: 14.5px; line-height: 1.35; color: var(--soluk); } tbody th { font-weight: 600; white-space: nowrap; }
button { width: 100%; min-height: 48px; border: 0; border-radius: 4px; background: #ffffff1c; color: var(--yazi); font: inherit; font-weight: 600; cursor: pointer; } button:hover { background: #ffffff30; } button.calar { background: var(--sari); color: #1b1606; } button:focus-visible { outline: 3px solid var(--yazi); outline-offset: 2px; }
.kutu { overflow-x: auto; }
</style></head><body>
<h1>Kırpma sesleri</h1>
<p>Düğmeye basınca ses, oyundaki kesme hızında çalmaya başlar. Yeniden basınca susar. Bu sesler oyunda yok; beğendiğini yazarsan oyuna koyarım, örneğin “hepsi Yumuşak” ya da “tırnak Çıtır, orak Tok”.</p>
<div class="ust"><label>Ses <input id="ses" type="range" min="0" max="1" step="0.01" value="0.7"></label><label>Hız <input id="hiz" type="range" min="0.6" max="2.4" step="0.1" value="1"><span id="hy">×1</span></label><label><input id="yor" type="checkbox"> Durmadan kesince kısılsın</label></div>
<div class="kutu"><table><thead><tr><th></th><th>Şimdiki<small>Oyunda şu an çalan.</small></th>AILEB</tr></thead><tbody></tbody></table></div>
<script type="module">
${kod}
const GUC = ${JSON.stringify(guc)}, ALET = ${JSON.stringify(ALETLER)}, EV = { tirnak: 0.34, kagit: 0.4, cim: 0.46, orak: 0.5, tirpan: 0.55 }, SR = 32000;
document.querySelector('thead tr').insertAdjacentHTML('beforeend', Object.values(AILE).map(a => '<th>' + a.ad + '<small>' + a.not + '</small></th>').join(''));
document.querySelector('tbody').innerHTML = Object.entries(ALET).map(([k, [ad]]) => '<tr><th>' + ad + '</th>' + ['eski', ...Object.keys(AILE)].map(a => '<td><button data-k="' + k + '" data-a="' + a + '">Dinle</button></td>').join('') + '</tr>').join('');
const $ = i => document.getElementById(i), depo = {}; let c, ana, calan = null, zam = 0, yorgun = 0, son = -1;
const hazir = (k, a) => depo[k + a] ||= (() => { const r = rast(k.length * 977 + a.length * 131 + 5); return Array.from({ length: a === 'eski' ? 5 : 12 }, () => { const d = a === 'eski' ? esitle(KES[k](SR, r)) : yeniSes(SR, r, k, a), b = c.createBuffer(1, d.length, SR); b.copyToChannel(d, 0); return b; }); })();
function vur() { const { k, a } = calan, l = hazir(k, a), hiz = +$('hiz').value; let i = Math.floor(Math.random() * l.length); if (i === son) i = (i + 1) % l.length; son = i; const s = c.createBufferSource(), g = c.createGain(); s.buffer = l[i]; s.playbackRate.value = 0.95 + Math.random() * 0.1; g.gain.value = EV[k] * GUC[k][a] * (a === 'eski' ? 1 : 0.85 + Math.random() * 0.3) * ($('yor').checked ? 1 - 0.5 * yorgun : 1); s.connect(g).connect(ana); s.start(); yorgun = Math.min(1, yorgun + (k === 'orak' ? 0.02 : k === 'tirpan' ? 0.035 : 0.01)); zam = setTimeout(vur, ALET[k][1] / hiz); }
function dur() { clearTimeout(zam); document.querySelector('.calar')?.classList.remove('calar'); for (const b of document.querySelectorAll('button')) b.textContent = 'Dinle'; calan = null; }
document.querySelector('tbody').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const ayni = b.classList.contains('calar'); dur(); if (ayni) return; if (!c) { c = new AudioContext(); const s = c.createDynamicsCompressor(); s.threshold.value = -12; s.ratio.value = 6; s.connect(c.destination); ana = c.createGain(); ana.gain.value = +$('ses').value; ana.connect(s); } c.resume(); b.classList.add('calar'); b.textContent = 'Sustur'; yorgun = 0; calan = { k: b.dataset.k, a: b.dataset.a }; vur(); });
$('ses').oninput = () => { if (ana) ana.gain.value = +$('ses').value; }; $('hiz').oninput = () => { $('hy').textContent = '×' + (+$('hiz').value).toLocaleString('tr'); };
</script></body></html>
`.replace('AILEB', '');
}
