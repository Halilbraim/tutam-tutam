// blender/cikti/*.bin -> src/modeller.gen.js (gzip + base64, tek dosyalık oyun için)
// Kayıpsız ön sıkıştırma: her alan ayrı bir akışa yazılır, her değer yerine bir öncekinden farkı tutulur; gzip böylece yarı boyuta iner.
// Akış sırası src/model.js içindeki modelAc ile aynı olmalı: yer (üst bayt, alt bayt), normal, renk, malzeme, dizin (alt, orta, üst bayt).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const dizin = join(kok, 'blender', 'cikti');
const liste = [], S = Array.from({ length: 8 }, () => []);
let of = 0;
for (const f of readdirSync(dizin).filter(f => f.endsWith('.bin')).sort()) {
  const b = readFileSync(join(dizin, f));
  const nv = b.readUInt32LE(0), ni = b.readUInt32LE(4), ek = b.readFloatLE(8), genis = nv > 65535; let o = 12; of += b.length;
  liste.push([f.slice(0, -4), nv, ni, ek]);
  const ust = Buffer.alloc(nv * 3), alt = Buffer.alloc(nv * 3); for (let c = 0, j = 0; c < 3; c++) for (let i = 0, e = 0; i < nv; i++, j++) { const x = b.readInt16LE(o + (i * 3 + c) * 2), d = ((x - e) << 16) >> 16, z = (d << 1) ^ (d >> 31); e = x; ust[j] = z >> 8; alt[j] = z; } S[0].push(ust); S[1].push(alt); o += nv * 6;
  for (const [s, k] of [[2, 3], [3, 4], [4, 4]]) { const y = Buffer.alloc(nv * k); for (let c = 0, j = 0; c < k; c++) for (let i = 0, e = 0; i < nv; i++, j++) { const x = b[o + i * k + c]; y[j] = x - e; e = x; } S[s].push(y); o += nv * k; }
  const D = [0, 1, 2].map(() => Buffer.alloc(ni)); for (let i = 0, en = 0; i < ni; i++) { const x = genis ? b.readUInt32LE(o + i * 4) : b.readUInt16LE(o + i * 2), d = en - x, z = (d << 1) ^ (d >> 31); D[0][i] = z; D[1][i] = z >> 8; D[2][i] = z >> 16; if (x >= en) en = x + 1; } D.forEach((y, i) => S[5 + i].push(y));
}
const mafsal = JSON.stringify(Object.assign({}, ...readdirSync(dizin).filter(f => /^mafsal_.*\.json$/.test(f)).map(f => JSON.parse(readFileSync(join(dizin, f), 'utf8')))));
const gz = gzipSync(Buffer.concat(S.flat()), { level: 9 });
writeFileSync(join(kok, 'src', 'modeller.gen.js'), `// otomatik üretildi: npm run modeller\nexport const LISTE=${JSON.stringify(liste)};\nexport const MAFSAL=${mafsal};\nexport const VERI="${gz.toString('base64')}";\n`);
console.log(`${liste.length} model, ham ${(of / 1e6).toFixed(2)} MB, gzip ${(gz.length / 1e6).toFixed(2)} MB`);
