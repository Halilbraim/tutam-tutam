// Yay?ndaki s?r?mde oyna, taray?c? kayd?n? al, yeni s?r?me koy. `node test/eskikayit.mjs` (yay?n yeni s?r?mle de?i?ene kadar ger?ek eski kayd? dener)
import assert from 'node:assert/strict';
import { ac, bekle } from './tarayici.mjs';
const canli = 'https://halilbraim.github.io/tutam-tutam/', { b, p } = await ac({ en: 900, boy: 500, adres: canli });
const eski = await p.evaluate(() => { OYUN.yeniBasla ? OYUN.yeniBasla('orta') : OYUN.basla(); OYUN.D.para = 4321; OYUN.D.sahip = OYUN.D.alet = 3; for (let i = 0; i < 30; i++) { OYUN.saha.sifirla(); OYUN.saha.daire(-40 + i * 2.5, 3, 0.9, i % 8); } OYUN.yaz(); return { kayit: Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith('tutam-tutam'))), n: OYUN.saha.kesilen, para: OYUN.D.para, zorluk: OYUN.D.zorluk ?? null }; });
await p.goto('http://127.0.0.1:5198/'); await p.waitForFunction('window.OYUN?.hazir'); await p.evaluate(k => { OYUN.kapali = true; localStorage.clear(); for (const [a, v] of Object.entries(k)) localStorage.setItem(a, v); }, eski.kayit);
await p.reload(); await p.waitForFunction('window.OYUN?.hazir'); await bekle(300);
const yeni = await p.evaluate(() => ({ n: OYUN.saha.kesilen, para: OYUN.D.para, alet: OYUN.D.alet, zorluk: OYUN.D.zorluk, yeni: document.body.classList.contains('yeni') }));
const yamuk = await p.evaluate(async () => { const { bantYon, GX, H, EN, DIK } = await import('/src/saha.js'), h = OYUN.saha.h; let k = 0; for (let i = 0; i < h.length; i++) if (!(h[i] & DIK) && h[i] !== bantYon((i % GX + 0.5) * H - EN / 2)) k++; return k; }); assert.equal(yamuk, 0, 'eski kaydın şeritleri düzelmedi');
console.log({ n: eski.n, para: eski.para, zorluk: eski.zorluk }, yeni); await b.close(); assert.equal(yeni.n, eski.n); assert.ok(yeni.para >= eski.para); assert.equal(yeni.alet, 3); assert.equal(yeni.yeni, false);
