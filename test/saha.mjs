// Saha haritası: sayımlar, kesim biçimleri, kayıt. Tarayıcı gerekmez.
import assert from 'node:assert/strict';
import { Saha, TOPLAM, GX, GZ, DIK, EN, BOY, H, boyutKur } from '../src/saha.js';
import { sik, gevset } from '../src/kayit.js';
for (const [Z, ADET, KES] of [['kolay', 1296000, 0.062], ['orta', 3317760, 0.052], ['zor', 13271040, 0.037]]) {
boyutKur(Z); const SIK = 1 / H / H;

const denetle = s => {
  let n = 0; const b = Array(8).fill(0);
  for (let i = 0; i < TOPLAM; i++) if (s.h[i] & DIK) { n++; b[s.bolge[i]]++; }
  assert.equal(n, s.kalan); assert.deepEqual(b, s.bolgeKalan);
  assert.equal(s.n1.reduce((a, c) => a + c, 0), n); assert.equal(s.n2.reduce((a, c) => a + c, 0), n);
};

const s = new Saha(); s.kur(42);
assert.equal(s.kalan, TOPLAM); assert.equal(TOPLAM, ADET);
denetle(s);

// küçük makas nereye basılırsa basılsın en az bir tutam keser
for (let i = 0; i < 400; i++) { s.sifirla(); assert.ok(s.daire(-50 + i * 0.211, -30 + i * 0.1007, KES, i & 7).n >= 1); }
// torba sınırı aşılmaz
s.sifirla(); assert.equal(s.daire(5, 5, 1, 0, 17).n, 17);
// yay alanı: a·(r1² − r0²)
s.sifirla(); s.yay(20, -10, 0.7, -0.5, 0.5, 1, 2, 1); assert.ok(Math.abs(s.s.n / SIK - 0.5 * 3) < 0.05, 'yay alanı');
// şerit boşluk bırakmaz
s.sifirla(); for (let i = 0; i < 60; i++) s.serit(-40 + i * 0.1, 20, -40 + (i + 1) * 0.1, 20, 0, 0.5, 0.1, 0);
for (let x = -40.05 + 3 * H; x < -33.95 - 3 * H; x += 0.05) for (let z = 19.5 + 3 * H; z < 20.5 - 3 * H; z += 0.05) assert.ok(s.acik(x, z), 'şeritte boşluk');
// saha dışı hata vermez
s.sifirla(); s.daire(-EN, BOY, 3, 0); assert.equal(s.s.n, 0);
denetle(s);

// kayıt: aynı saha geri gelir, bozuk kayıt yakalanır
const v = s.yaz(), t = new Saha(); assert.equal(gevset(sik(v)), v); assert.equal(gevset(sik(v + 'A')), v + 'A'); t.kur(42, v);
assert.equal(t.kalan, s.kalan); assert.deepEqual(t.h, s.h); assert.deepEqual(t.k1, s.k1); assert.equal(t.yaz(), v);
assert.throws(() => t.kur(42, v.slice(0, -3)));
// yalnız değişen satırlar yeniden yazılır, sonuç yine doğru
s.sifirla(); s.daire(0, 0, 4, 3); t.kur(42, s.yaz()); assert.deepEqual(t.h, s.h);

// en kötü durum: elle karmakarışık biçilmiş saha
const k = new Saha(); k.kur(1); let q = 9; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 60000; i++) { k.sifirla(); k.daire((r() - 0.5) * EN, (r() - 0.5) * BOY, 0.1 + r() * 0.2, (r() * 8) | 0); }
let z0 = performance.now(); const kv = k.yaz(); const ms = performance.now() - z0;
console.log(`en kötü kayıt ${(sik(kv).length / 1024).toFixed(0)} bin harf, yazma ${ms.toFixed(0)} ms, saha %${(k.oran * 100).toFixed(0)}`);
assert.equal(gevset(sik(kv)), kv); assert.ok(sik(kv).length < 1.3e6, 'kayıt localStorage için büyük');

// son kırıntılar
for (let b = 0; b < 8; b++) { k.sifirla(); k.bolgeTemizle(b); assert.equal(k.bolgeKalan[b], 0); }
assert.equal(k.kalan, 0); assert.equal(k.oran, 1); assert.equal(k.enYakin(0, 0), null); denetle(k);
// en yakın çim
const e = new Saha(); e.kur(5); e.sifirla(); e.daire(0, 0, 10, 0); const y = e.enYakin(0, 0); assert.ok(Math.abs(y.d - 10) < 0.6, 'en yakın ' + y.d);
// dağınık sahada tek tek sayarak bulunanla aynı
{ const kaba = (s, x, z) => { let u = 1e9; for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) if (s.h[j * GX + i] & DIK) u = Math.min(u, Math.hypot((i + .5) * H - EN / 2 - x, (j + .5) * H - BOY / 2 - z)); return u; };
  const f = new Saha(); f.kur(3); for (let i = 0; i < 26000; i++) { f.sifirla(); f.daire((r() - 0.5) * EN, (r() - 0.5) * BOY, 0.45, 0); }
  for (let i = 0; i < (Z === 'zor' ? 8 : 25); i++) { const x = (r() - 0.5) * EN, z = (r() - 0.5) * BOY; assert.ok(Math.abs(kaba(f, x, z) - f.enYakin(x, z).d) < 1e-6, 'en yakın tutam yanlış'); } }
console.log('saha testi geçti', Z, GX, GZ);
}
