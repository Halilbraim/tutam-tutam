import { ac, kare, bekle } from './tarayici.mjs';
// Satış anı ve başlık ekranı
const { b, p, hata } = await ac({ en: 1280, boy: 720 }); await bekle(1800); await kare(p, 'm_baslik');
await p.evaluate(() => { OYUN.test = { kayitsiz: 1 }; OYUN.yeniBasla('orta'); const o = OYUN.oyuncu; o.x = 1.5; o.z = -34.9; o.yon = o.govde = 0.36; o.egim = -0.02; OYUN.D.torba = 55; OYUN.D.torbaDeger = 180; }); await bekle(500); await kare(p, 'm_0');
await p.evaluate(() => { OYUN.sat(); }); await bekle(500); await kare(p, 'm_1'); await bekle(900); await kare(p, 'm_2');
console.log([...new Set(hata)].slice(0, 5).join('\n') || 'hata yok'); await b.close();
