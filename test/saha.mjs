// Saha haritası: sayımlar, kesim biçimleri, kayıt. Tarayıcı gerekmez.
import assert from 'node:assert/strict';
import { Saha, TOPLAM, TUTAM, KAT, GX, GZ, DIK, EN, BOY, H, boyutKur } from '../src/saha.js';
import { sik, gevset } from '../src/kayit.js';
const HEPSI = [['kolay', 1296000, 0.062, 1], ['orta', 3317760, 0.052, 1], ['zor', 13271040, 0.037, 1], ['kolay', 1296000, 0.062, 3], ['orta', 3317760, 0.052, 8], ['zor', 13271040, 0.037, 15]], no = process.argv[2]; // `node test/saha.mjs [0-5]` tek düzeni dener
for (const [Z, ADET, KES, kat] of no ? [HEPSI[+no]] : HEPSI) {
boyutKur(Z, kat); const SIK = KAT / H / H;

const denetle = s => {
  let n = 0, m = 0; const b = Array(8).fill(0);
  for (let i = 0; i < TOPLAM; i++) if (s.h[i] & DIK) { const r = KAT - (s.h[i] & 63); assert.ok(r > 0); m += r; n++; b[s.bolge[i]] += r; }
  assert.equal(m, s.kalan); assert.deepEqual(b, s.bolgeKalan); const t = d => d.reduce((a, c) => a + c, 0);
  assert.equal(t(s.n1), n); assert.equal(t(s.n2), n); assert.equal(t(s.m1), m); assert.equal(t(s.m2), m);
};

const s = new Saha(); s.kur(42);
assert.equal(s.kalan, TUTAM); assert.equal(TOPLAM, ADET); assert.equal(TUTAM, ADET * kat);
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
// kat kat çim: her geçiş her yerden tek kat alır; dönerek gidince de atlama ya da çift kesme olmaz
if (KAT > 1) {
  const y = new Saha(), gez = (n, f) => { let e = f(0); for (let i = 1; i <= n; i++) { const q = f(i / n); y.sifirla(1); y.gecis(e, ...q, 0.6, 0); e = q; } };
  y.kur(3); gez(400, t => [-20 + 10 * t, 0, 1, 0]); let n = 0, x = 0; for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const a = (i + 0.5) * H - EN / 2, b = (j + 0.5) * H - BOY / 2; if (a > -19.9 && a < -10.1 && Math.abs(b) < 0.55) { n++; if (y.h[j * GX + i] !== (128 | (y.h[j * GX + i] & 64) | 1)) x++; } } assert.ok(n > 1000); assert.equal(x, 0, 'düz geçişte tek kat alınmadı');
  y.kur(3); gez(900, t => { const a = t * 3, f = a + Math.PI / 2; return [6 * Math.cos(a), 6 * Math.sin(a), Math.cos(f), Math.sin(f)]; }); n = x = 0; for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) { const a = (i + 0.5) * H - EN / 2, b = (j + 0.5) * H - BOY / 2, u = Math.hypot(a, b), w = Math.atan2(b, a); if (Math.abs(u - 6) < 0.5 && w > 0.1 && w < 2.9) { n++; if ((y.h[j * GX + i] & 63) !== 1) x++; } } assert.ok(x < n * 0.01, `dönüşte ${x} / ${n} hücre yanlış`);
  y.sifirla(1); y.gecis([0, 20, 1, 0], -0.4, 20, 1, 0, 0.6, 0); assert.equal(y.s.n, 0, 'geri giderken kesmemeli');
  y.sifirla(2); y.daire(20, 20, 0.5, 0); const bir = y.s.n; y.sifirla(2); y.daire(20, 20, 0.5, 0); assert.equal(y.s.n, Math.min(2, KAT - 2) / 2 * bir);
  y.sifirla(1); { const n = y.serp(30, 10, 0.3, 0, 25).n; assert.ok(n > 16 && n <= 25); } for (let i = 0; i < 4000; i++) { y.sifirla(1); y.serp(30, 10, 0.3, 0, 25); } assert.ok(!y.dikVar(30, 10, 0.28), 'serpme dibine inmedi'); y.sifirla(1); assert.equal(y.serp(30, 10, 0.27, 0, 25).n, 0); denetle(y);
  const v = y.yaz(), t = new Saha(); t.kur(3, v); assert.deepEqual(t.h, y.h); assert.deepEqual(t.k1, y.k1); assert.deepEqual(t.m1, y.m1); assert.equal(t.kalan, y.kalan);
}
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
for (let i = 0; i < 60000; i++) { k.sifirla(KAT > 1 ? 1 + (i & 1) : undefined); k.daire((r() - 0.5) * EN, (r() - 0.5) * BOY, 0.1 + r() * 0.2, (r() * 8) | 0); }
let z0 = performance.now(); const kv = k.yaz(); const ms = performance.now() - z0;
console.log(`en kötü kayıt ${(sik(kv).length / 1024).toFixed(0)} bin harf, yazma ${ms.toFixed(0)} ms, saha %${(k.oran * 100).toFixed(0)}`);
assert.equal(gevset(sik(kv)), kv); assert.ok(sik(kv).length < 2.2e6, 'kayıt localStorage için büyük');

// daha kötüsü: robotların bütün sahayı seyrelttiği hâl
if (KAT > 1) { const w = new Saha(); w.kur(8); for (let i = 0; i < TOPLAM / 300; i++) { w.sifirla(1); w.serp((r() - 0.5) * EN, (r() - 0.5) * BOY, 0.5, 0, 900); } z0 = performance.now(); const wv = w.yaz(), u = sik(wv).length; console.log(`seyrelmiş kayıt ${(u / 1024).toFixed(0)} bin harf, ${(performance.now() - z0).toFixed(0)} ms, saha %${(w.oran * 100).toFixed(0)}`); assert.ok(u < 2.2e6, 'seyrelmiş kayıt büyük'); const q = new Saha(); q.kur(8, wv); assert.deepEqual(q.h, w.h); }
// son kırıntılar
for (let b = 0; b < 8; b++) { k.sifirla(); k.bolgeTemizle(b); assert.equal(k.bolgeKalan[b], 0); }
assert.equal(k.kalan, 0); assert.equal(k.oran, 1); assert.equal(k.enYakin(0, 0), null); denetle(k);
// en yakın çim
const e = new Saha(); e.kur(5); e.sifirla(); e.daire(0, 0, 10, 0); const y = e.enYakin(0, 0); assert.ok(Math.abs(y.d - 10) < 0.6, 'en yakın ' + y.d);
// dağınık sahada tek tek sayarak bulunanla aynı
{ const kaba = (s, x, z) => { let u = 1e9; for (let j = 0; j < GZ; j++) for (let i = 0; i < GX; i++) if (s.h[j * GX + i] & DIK) u = Math.min(u, Math.hypot((i + .5) * H - EN / 2 - x, (j + .5) * H - BOY / 2 - z)); return u; };
  const f = new Saha(); f.kur(3); for (let i = 0; i < 26000; i++) { f.sifirla(); f.daire((r() - 0.5) * EN, (r() - 0.5) * BOY, 0.45, 0); }
  for (let i = 0; i < (Z === 'zor' ? 8 : 25); i++) { const x = (r() - 0.5) * EN, z = (r() - 0.5) * BOY; assert.ok(Math.abs(kaba(f, x, z) - f.enYakin(x, z).d) < 1e-6, 'en yakın tutam yanlış'); } }
console.log('saha testi geçti', Z, GX, GZ, KAT);
}
