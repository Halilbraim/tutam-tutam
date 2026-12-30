// Müziği ve sesleri WAV olarak yazar, düzeylerini ölçer: `node araclar/dinlet.mjs <klasör> [parça ...]`
import { mkdirSync, writeFileSync } from 'node:fs';
import { cal, PARCALAR, ezgi, akorlar } from '../src/beste.js';
export function wav(yol, L, R, sr) {
  const n = L.length, b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  const s = v => Math.max(-32768, Math.min(32767, Math.round(v * 32767))); for (let i = 0; i < n; i++) { b.writeInt16LE(s(L[i]), 44 + i * 4); b.writeInt16LE(s(R[i]), 46 + i * 4); } writeFileSync(yol, b);
}
const db = v => (20 * Math.log10(v || 1e-9)).toFixed(1);
if (process.argv[1]?.endsWith('dinlet.mjs')) {
  const [, , klasor = 'dinle', ...l] = process.argv; mkdirSync(klasor, { recursive: true });
  for (const ad of l.length ? l : Object.keys(PARCALAR)) {
    // ezgi denetimi: ölçü başındaki nota akorda ya da akorun dokuzlu/altılısında olmalı
    const p = PARCALAR[ad], ters = []; for (const q of ['A', 'B']) { const ak = akorlar(p[q][0], p.olcu); for (const e of ezgi(p[q][1], p.olcu)) { if (e.u < 1) continue; const a = ak.filter(k => k.b <= e.b + 1e-6).pop().a, i = (e.m - a.kok + 120) % 12; if (![...a.ses.map(x => x % 12), 2, 9].includes(i)) ters.push(`${q}${Math.floor(e.b / p.olcu) + 1}:${a.ad}+${i}`); } }
    const t0 = performance.now(), { L, R, sr } = cal(ad), t = performance.now() - t0; wav(`${klasor}/${ad}.wav`, L, R, sr);
    let tepe = 0, k = 0, bozuk = 0; for (let i = 0; i < L.length; i++) { const v = Math.max(Math.abs(L[i]), Math.abs(R[i])); tepe = Math.max(tepe, v); k += L[i] ** 2 + R[i] ** 2; if (!Number.isFinite(L[i] + R[i])) bozuk++; }
    const bant = []; { const N = 4096, F = [60, 120, 250, 500, 1000, 2000, 4000, 8000, 16000], T = new Float64Array(F.length); for (let s = sr * 12; s < sr * 60; s += sr * 3) for (let f = 0, k0 = 1; f < F.length; f++) { const k1 = Math.min(N / 2, Math.floor(F[f] * N / sr)); let c = 0; const ad = Math.max(1, Math.floor((k1 - k0) / 12)); for (let q = k0; q <= k1; q += ad) { let a = 0, b = 0; for (let i = 0; i < N; i++) { const h = 0.5 - 0.5 * Math.cos(6.2832 * i / N), w = 6.283185 * q * i / N; a += L[s + i] * h * Math.cos(w); b += L[s + i] * h * Math.sin(w); } c += (a * a + b * b) * ad; } T[f] += c; k0 = k1 + 1; } const en = Math.max(...T); for (let f = 0; f < F.length; f++) bant.push(`${F[f]}:${(10 * Math.log10(T[f] / en + 1e-9)).toFixed(0)}`); }
    console.log(`${ad.padEnd(9)} ${p.ad.padEnd(12)} ${(L.length / sr).toFixed(0)} sn  üretim ${(t / 1000).toFixed(1)} sn  tepe ${db(tepe)}  rms ${db(Math.sqrt(k / (2 * L.length)))} dB  bozuk ${bozuk}  akor dışı ${ters.join(' ') || 'yok'}\n          bant ${bant.join('  ')}`);
  }
}
