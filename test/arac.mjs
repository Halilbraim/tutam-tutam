// Araçlar: sürücü gözünden ve çok yakından. node test/arac.mjs
import { ac, kare, bekle } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1280, boy: 720 });
await p.evaluate(() => { const G = OYUN; G.test = { kayitsiz: 1 }; G.yeniBasla('orta'); document.querySelector('#hud').style.opacity = 0; const S = G.saha; S.sifirla(); S.daire(0, 0, 16, 2); G.elle = true;
  window.sec = (i, ic) => { const o = G.oyuncu; delete o.guncelle; G.ayar.aracKam = ic ? 'ic' : 'dis'; G.D.sahip = 15; G.D.alet = i; o.x = 0; o.z = 4; o.yon = o.govde = 0; o.vx = o.vz = 0; for (let k = 0; k < 60; k++) G.adim(1 / 60); };
  window.cek = (kx, ky, kz, hx, hy, hz, f = 40) => { const o = G.oyuncu, k = G.kam; k.fov = f; k.updateProjectionMatrix(); k.position.set(o.x + kx, ky, o.z + kz); k.lookAt(o.x + hx, hy, o.z + hz); G.oyuncu.guncelle = () => {}; for (let i = 0; i < 20; i++) G.ciz(); }; });
await p.evaluate(k => { window.KAM = k; }, JSON.parse(process.argv[2] || '[0,1]'));
for (const [ad, i] of [['sifir', 12], ['traktor', 13], ['kanatli', 14], ['bicer', 15]]) for (const [n, e, y] of [['ic', -0.30, 0], ['ic2', -0.25, 1.1]]) { await p.evaluate((i, e, y) => { sec(i, true); const o = OYUN.oyuncu; o.egim = e; o.yon = y; o.vx = o.vz = 0; for (let k = 0; k < 20; k++) OYUN.adim(1 / 60); for (let k = 0; k < 16; k++) OYUN.ciz(); }, i, e, y); await bekle(60); await kare(p, `a_${ad}_${n}`); }
const Y = [[12, 'sburun', 1.5, 1.4, -2.4, 0, 0.6, -0.3], [12, 'skic', -1.6, 1.5, 2.2, 0, 0.7, 0.3], [14, 'kburun', 2.2, 1.7, -3.4, 0, 0.7, -0.5], [14, 'kkic', -2.2, 2.0, 2.8, 0, 0.9, 0], [13, 'burun', 1.5, 1.3, -2.6, 0, 0.7, -0.6], [13, 'koltuk', 1.5, 1.9, 1.0, 0, 0.9, 0], [15, 'kabin', 2.6, 3.0, -4.4, 0, 2.5, -0.6], [15, 'kabinsol', -3.8, 2.6, -2.2, 0, 2.2, 0], [15, 'agiz', 2.4, 1.6, -5.8, 0, 0.6, -3.2], [15, 'kic', -2.6, 2.6, 5.6, 0, 1.8, 2.2]];
let son = 0; for (const [i, n, ...a] of Y) { if (son !== i) await p.evaluate(i => sec(i, false), i); son = i; await p.evaluate(a => cek(...a), a); await bekle(60); await kare(p, `a_${n}`); }
console.log([...new Set(hata)].slice(0, 5).join('\n') || 'hata yok'); await b.close();
