import { ac, bekle, CIKTI } from './tarayici.mjs';
// Elleri çok yakından çeker (3x piksel, el çevresi kırpılır). node test/elyakin.mjs [alet no'ları] [p] [ad]; TAM=1 bütün kare
const l = (process.argv[2] || '0,1,2,3,4,5,6,7,8').split(',').map(Number), q = +(process.argv[3] || 0), ek = process.argv[4] || 'y', { b, p, hata } = await ac({ en: 1280, boy: 720 });
await p.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2.5 });
await p.evaluate(() => { OYUN.test = { kayitsiz: 1 }; OYUN.ayar.gor = '0'; OYUN.goruntu(); OYUN.yeniBasla('orta'); for (const s of ['#hud', '#yukleniyor', '#ipucu', '#bildirim']) { const e = document.querySelector(s); if (e) e.style.display = 'none'; } });
const kirp = { 0: [620, 330, 640, 390], 1: [560, 400, 700, 320], 2: [330, 380, 620, 340], 5: [700, 380, 560, 340], 6: [720, 300, 560, 420], 8: [620, 380, 660, 340], 9: [330, 460, 620, 260], 13: [360, 230, 560, 490] };
for (const i of l) {
  await p.evaluate(([i, q]) => { const o = OYUN.oyuncu; o.x = 6; o.z = 20; o.yon = o.govde = 0.4; o.egim = i > 8 ? -0.75 : -0.6; OYUN.D.alet = i; OYUN.D.sahip = 15; const A = OYUN.alet; A.i = -1; A.kur(); if (!A.makine) { const f = A.m.oyna; A.m.oyna = (p, t, c) => f(q, t, q > 0); } }, [i, q]);
  await bekle(900); const [x, y, width, height] = process.env.TAM ? [0, 0, 1280, 720] : kirp[i] || kirp[i < 9 ? 2 : 9]; await p.screenshot({ path: `${CIKTI}${ek}_${i}.jpg`, type: 'jpeg', quality: 90, clip: { x, y, width, height } });
}
console.log([...new Set(hata)].slice(0, 5).join('\n') || 'hata yok'); await b.close();