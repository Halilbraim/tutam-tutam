import { ac, kare, bekle } from './tarayici.mjs';
// Kullanım: node test/el.mjs [alet no'ları] [p değerleri]
const l = (process.argv[2] || '0,1,2').split(',').map(Number), pl = (process.argv[3] || '0,0.2').split(',').map(Number), { b, p, hata } = await ac({ en: 1280, boy: 720 });
await p.evaluate(() => { OYUN.test = { kayitsiz: 1 }; OYUN.yeniBasla('orta'); document.querySelector('#hud').style.display = 'none'; document.querySelector('#yukleniyor').style.display = 'none'; });
for (const i of l) for (const q of pl) {
  await p.evaluate(([i, q]) => { const o = OYUN.oyuncu; o.x = 6; o.z = 20; o.yon = o.govde = 0.4; o.egim = i > 8 ? -0.75 : -0.6; OYUN.D.alet = i; OYUN.D.sahip = 15; const A = OYUN.alet; A.i = -1; A.kur(); if (!A.makine) { const f = A.m.oyna; A.m.oyna = (p, t, c) => f(q, t, q > 0); } }, [i, q]);
  await bekle(550); await kare(p, `e_${i}_${Math.round(q * 100)}`);
}
console.log([...new Set(hata)].slice(0, 5).join('\n') || 'hata yok'); await b.close();
