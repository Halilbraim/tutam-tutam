// Kesme seslerinin dinleme sayfası ve ölçümü: sesler src/sentez.js'tedir (AILE, yeniSes). Ses değişince buradaki güç değerleri oradaki KES_GUC'a yazılır.
// `node araclar/kirpma.mjs` dinleme sayfasını yazar: dinle/kirpma.html (çift tıkla açılır, internet istemez).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { rast, esitle, KES, AILE, yeniSes } from '../src/sentez.js';

const pi2 = Math.PI * 2;

/** Kulağın duyduğu güç (A eğrisi) ve en çok yoran bandın (2,5-6 kHz) payı */
function kulak(d, sr) {
  const N = 1 << Math.ceil(Math.log2(d.length)), re = new Float64Array(N), im = new Float64Array(N); re.set(d); for (let i = 1, j = 0; i < N; i++) { let q = N >> 1; for (; j & q; q >>= 1) j ^= q; j ^= q; if (i < j) [re[i], re[j]] = [re[j], re[i]]; }
  for (let L = 2; L <= N; L <<= 1) { const w = -pi2 / L; for (let i = 0; i < N; i += L) for (let k = 0; k < L / 2; k++) { const c = Math.cos(w * k), s = Math.sin(w * k), a = i + k, b = a + L / 2, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
  let top = 0, yor = 0, ag = 0; for (let i = 1; i < N / 2; i++) { const f = i * sr / N, q = f * f, A = 148693636 * q * q / ((q + 424.36) * Math.sqrt((q + 11599.29) * (q + 544496.41)) * (q + 148693636)), e = (re[i] ** 2 + im[i] ** 2) * A * A; top += e; ag += e * f; if (f > 2500 && f < 6000) yor += e; } return { guc: top / N, yor: yor / top, orta: ag / top };
}
const ALETLER = { tirnak: ['Tırnak makası', 300], kagit: ['Kâğıt makası', 300], cim: ['Çim makası', 330], orak: ['Orak', 600], tirpan: ['Tırpan', 1150] };
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const sr = 32000, r = rast(4242), olc = {}; for (const al in ALETLER) { const ort = f => { const q = Array.from({ length: 8 }, () => kulak(esitle(f()), sr)); return ['guc', 'yor', 'orta'].map(k => q.reduce((t, x) => t + x[k], 0) / q.length); }; const e = ort(() => KES[al](sr, r)); olc[al] = { eski: [1, e[1], e[2]] }; for (const a in AILE) { const y = ort(() => yeniSes(sr, r, al, a)); olc[al][a] = [Math.sqrt(e[0] / y[0]), y[1], y[2]]; } console.log(al.padEnd(7), Object.entries(olc[al]).map(([k, [g, y, o]]) => `${k}: güç ×${g.toFixed(2)}, yoran bant %${(y * 100).toFixed(0)}, ağırlık ${o.toFixed(0)} Hz`).join(' | ')); }
  const sen = readFileSync(new URL('../src/sentez.js', import.meta.url), 'utf8').replace(/^import .*$/gm, '').replace(/^export /gm, '').replace(/^\/\*\* Bütün sesler[\s\S]*$/m, '');
  const guc = Object.fromEntries(Object.entries(olc).map(([k, v]) => [k, Object.fromEntries(Object.entries(v).map(([q, x]) => [q, +x[0].toFixed(3)]))]));
  mkdirSync(new URL('../dinle/', import.meta.url), { recursive: true }); writeFileSync(new URL('../dinle/kirpma.html', import.meta.url), sayfa(sen, guc)); console.log('dinle/kirpma.html yazıldı');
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
<p>Düğmeye basınca ses, oyundaki kesme hızında çalmaya başlar. Yeniden basınca susar. Oyunda hangisinin çalacağı Ayarlar > Ses > Kesme sesi satırından seçilir.</p>
<div class="ust"><label>Ses <input id="ses" type="range" min="0" max="1" step="0.01" value="0.7"></label><label>Hız <input id="hiz" type="range" min="0.6" max="2.4" step="0.1" value="1"><span id="hy">×1</span></label><label><input id="yor" type="checkbox"> Durmadan kesince kısılsın</label></div>
<div class="kutu"><table><thead><tr><th></th><th>Eski<small>3.0 öncesinin sesi.</small></th>AILEB</tr></thead><tbody></tbody></table></div>
<script type="module">
${kod}
const GUC = ${JSON.stringify(guc)}, ALET = ${JSON.stringify(ALETLER)}, EV = { tirnak: 0.34, kagit: 0.4, cim: 0.46, orak: 0.5, tirpan: 0.55 }, SR = 32000;
document.querySelector('thead tr').insertAdjacentHTML('beforeend', Object.values(AILE).map(a => '<th>' + a.ad + '<small>' + a.not + '</small></th>').join(''));
document.querySelector('tbody').innerHTML = Object.entries(ALET).map(([k, [ad]]) => '<tr><th>' + ad + '</th>' + ['eski', ...Object.keys(AILE)].map(a => '<td><button data-k="' + k + '" data-a="' + a + '">Dinle</button></td>').join('') + '</tr>').join('');
const $ = i => document.getElementById(i), depo = {}; let c, ana, calan = null, zam = 0, yorgun = 0, son = -1;
const hazir = (k, a) => depo[k + a] ||= (() => { const r = rast(k.length * 977 + a.length * 131 + 5); return Array.from({ length: a === 'eski' ? 5 : 12 }, () => { const d = esitle(a === 'eski' ? KES[k](SR, r) : yeniSes(SR, r, k, a)), b = c.createBuffer(1, d.length, SR); b.copyToChannel(d, 0); return b; }); })();
function vur() { const { k, a } = calan, l = hazir(k, a), hiz = +$('hiz').value; let i = Math.floor(Math.random() * l.length); if (i === son) i = (i + 1) % l.length; son = i; const s = c.createBufferSource(), g = c.createGain(); s.buffer = l[i]; s.playbackRate.value = 0.95 + Math.random() * 0.1; g.gain.value = EV[k] * GUC[k][a] * (a === 'eski' ? 1 : 0.85 + Math.random() * 0.3) * ($('yor').checked ? 1 - 0.5 * yorgun : 1); s.connect(g).connect(ana); s.start(); yorgun = Math.min(1, yorgun + (k === 'orak' ? 0.02 : k === 'tirpan' ? 0.035 : 0.01)); zam = setTimeout(vur, ALET[k][1] / hiz); }
function dur() { clearTimeout(zam); document.querySelector('.calar')?.classList.remove('calar'); for (const b of document.querySelectorAll('button')) b.textContent = 'Dinle'; calan = null; }
document.querySelector('tbody').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const ayni = b.classList.contains('calar'); dur(); if (ayni) return; if (!c) { c = new AudioContext(); const s = c.createDynamicsCompressor(); s.threshold.value = -12; s.ratio.value = 6; s.connect(c.destination); ana = c.createGain(); ana.gain.value = +$('ses').value; ana.connect(s); } c.resume(); b.classList.add('calar'); b.textContent = 'Sustur'; yorgun = 0; calan = { k: b.dataset.k, a: b.dataset.a }; vur(); });
$('ses').oninput = () => { if (ana) ana.gain.value = +$('ses').value; }; $('hiz').oninput = () => { $('hy').textContent = '×' + (+$('hiz').value).toLocaleString('tr'); };
</script></body></html>
`.replace('AILEB', '');
}
