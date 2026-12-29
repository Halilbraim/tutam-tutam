// Zorluklarda aynı yerden kare ve hız
import { ac, kare, bekle } from './tarayici.mjs';
const { b, p, hata } = await ac(); await kare(p, 'z_baslik');
for (const z of ['orta', 'kolay', 'zor']) {
  await p.evaluate(z => { OYUN.test = { kayitsiz: 1 }; OYUN.kip = 'baslik'; OYUN.basladi = false; const t = performance.now(); OYUN.yeniBasla(z); window.sure = performance.now() - t; const o = OYUN.oyuncu; o.x = 0; o.z = 31; o.yon = 0; o.egim = -.55; const S = OYUN.saha; S.sifirla(); S.daire(.3, 29.6, .6, 2); S.serit(-9, 24, 9, 24, 0, 1, .1, 0); S.serit(9, 22, -9, 22, 3.14159, 1, .1, 4); }, z);
  await bekle(900); await kare(p, 'z_' + z);
  const r = await p.evaluate(async () => { let n = 0; const t = performance.now(); while (performance.now() - t < 1500) { await new Promise(r => requestAnimationFrame(r)); n++; } return { kur: Math.round(sure), fps: Math.round(n / 1.5), ucgen: OYUN.r.info.render.triangles, lod: OYUN.cim.lod.map(l => l.n + '/' + l.max).join(' ') }; });
  console.log(z, JSON.stringify(r));
}
console.log([...new Set(hata)].slice(0, 4).join('\n') || 'hata yok'); await b.close();
