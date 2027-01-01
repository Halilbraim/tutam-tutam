// Eski sürümde oyna, tarayıcı kaydını al, yeni sürüme koy: hiçbir şey kaybolmamalı.
// Eski sürümün adresi $env:ESKI (yoksa yayındaki site). Yerelde: git worktree ile eski commit'i ayrı klasöre aç, orada `npx vite --port 5199`, sonra $env:ESKI='http://localhost:5199/'; node test/eskikayit.mjs
import assert from 'node:assert/strict';
import { ac, bekle, ADRES } from './tarayici.mjs';
import { GORUNUM } from '../src/gorunum.js';
const canli = process.env.ESKI || 'https://halilbraim.github.io/tutam-tutam/', { b, p, hata } = await ac({ en: 900, boy: 500, adres: canli }); if (!await p.evaluate('!!window.OYUN')) { console.error('eski sürüm açılmadı: ' + canli + '\n' + hata.slice(0, 2).join('\n')); await b.close(); process.exit(1); }
for (const zor of ['kolay', 'orta', 'zor']) {
  await p.goto(canli); await p.evaluate(() => { window.OYUN && (OYUN.kapali = true); localStorage.clear(); }); await p.reload(); await p.waitForFunction('window.OYUN?.hazir', { timeout: 60000 });
  const eski = await p.evaluate(zor => { const G = OYUN; G.yeniBasla ? G.yeniBasla(zor) : G.basla(); Object.assign(G.D, { para: 4321, sahip: 3, alet: 3 }); G.D.yuk = { hiz: 2, torba: 1 }; for (let i = 0; i < 30; i++) { G.saha.sifirla(); G.saha.daire(-40 + i * 2.5, 3, 0.9, i % 8); } G.D.esya = [2, 5]; if (G.D.sezon !== undefined) G.D.sezon = 2; G.yaz(); return { kayit: Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith('tutam-tutam'))), n: G.saha.kesilen, zorluk: G.D.zorluk ?? null }; }, zor);
  await p.goto(ADRES); await p.waitForFunction('window.OYUN?.hazir', { timeout: 60000 }); await p.evaluate(k => { OYUN.kapali = true; localStorage.clear(); for (const [a, v] of Object.entries(k)) localStorage.setItem(a, v); }, eski.kayit); await p.reload(); await p.waitForFunction('window.OYUN?.hazir', { timeout: 60000 }); await bekle(300);
  const yeni = await p.evaluate(() => { const D = OYUN.D; return { n: OYUN.saha.kesilen, para: D.para, alet: D.alet, sahip: D.sahip, zorluk: D.zorluk, yuk: D.yuk, esya: D.esya, kisi: D.kisi, yeni: document.body.classList.contains('yeni') }; });
  const yamuk = await p.evaluate(async () => { const { bantYon, GX, H, EN, DIK } = await import('/src/saha.js'), h = OYUN.saha.h; let k = 0; for (let i = 0; i < h.length; i++) if (!(h[i] & DIK) && h[i] !== bantYon((i % GX + 0.5) * H - EN / 2)) k++; return k; }); assert.equal(yamuk, 0, 'eski kaydın şeritleri düzelmedi');
  assert.equal(yeni.n, eski.n); assert.ok(yeni.n > 0); assert.ok(yeni.para >= 4321); assert.equal(yeni.alet, 3); assert.equal(yeni.sahip, 3); assert.equal(yeni.zorluk, eski.zorluk); assert.deepEqual(yeni.yuk, { hiz: 2, torba: 1 }); assert.deepEqual(yeni.esya, [2, 5]); assert.deepEqual(yeni.kisi, GORUNUM); assert.equal(yeni.yeni, false);
  // oynanabiliyor ve yeniden kaydediliyor
  const s = await p.evaluate(() => { const G = OYUN; G.elle = true; G.basla(); for (let i = 0; i < 120; i++) G.adim(1 / 60); G.saha.sifirla(); G.saha.daire(0, 10, 2, 0); G.yaz(); return [G.kip, G.saha.kesilen]; }); assert.equal(s[0], 'oyun'); assert.ok(s[1] > eski.n); console.log(zor, { kesilen: eski.n, para: yeni.para }, 'iyi');
}
assert.deepEqual(hata.filter(h => !/icon from the Manifest|willReadFrequently/.test(h)), []); await b.close(); console.log('eski kayıt testi geçti');
