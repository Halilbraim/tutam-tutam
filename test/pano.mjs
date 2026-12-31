// Saha kenarı panoları: hepsi zamanla değişmeli. node test/pano.mjs -> test/cikti/pano_*.jpg
import { ac, kare, bekle } from './tarayici.mjs';
import assert from 'node:assert/strict';
const { b, p, hata } = await ac({ en: 1200, boy: 420 });
try {
  await p.evaluate(() => { const G = OYUN; G.test = { kayitsiz: 1 }; G.elle = true; G.yeniBasla('orta'); document.querySelector('#hud').style.opacity = 0; document.querySelector('#kapak')?.remove(); G.alet.el.visible = false;
    window.bak = (yon, z, x = 0, s = 0) => { G.oyuncu.guncelle = () => { G.kam.position.set(x, 1.6, z); G.kam.rotation.set(-0.02, yon, 0); G.kam.fov = 40; G.kam.updateProjectionMatrix(); }; for (let i = 0; i < Math.max(24, s * 60); i++) G.adim(1 / 60); for (let i = 0; i < 20; i++) G.ciz(); }; });
  // panoların bulunduğu şeridi iki ayrı anda oku: her dilimin rengi değişmiş olmalı
  for (const [ad, yon, z, x] of [['kuzey', 0, -20, 0], ['guney', Math.PI, 20, 0], ['dogu', -Math.PI / 2, 0, 38], ['bati', Math.PI / 2, 0, -38], ['kose', -Math.PI / 4, -18, 40]]) {
    const oku = () => p.evaluate(() => { const G = OYUN; G.ciz(); const d = G.r.domElement, c = document.createElement('canvas'); c.width = 24; c.height = d.height; const x = c.getContext('2d'); x.drawImage(d, 0, 0, 24, d.height); return [...x.getImageData(0, 0, 24, d.height).data]; });
    await p.evaluate((...a) => bak(...a), yon, z, x); const a = await oku(); await kare(p, `pano_${ad}_1`); await p.evaluate((...a) => bak(...a), yon, z, x, 9.5); const c = await oku(); await kare(p, `pano_${ad}_2`);
    const boy = a.length / 96; let en = 0; for (let k = 0; k < 24; k++) { let m = 0; for (let y = 0; y < boy; y++) { const i = (y * 24 + k) * 4; m = Math.max(m, Math.abs(a[i] - c[i]) + Math.abs(a[i + 1] - c[i + 1]) + Math.abs(a[i + 2] - c[i + 2])); } if (m > 40) en++; } console.log(ad, en + '/24 dilim değişti'); assert.ok(en >= 21, ad + ' panoları takılı kaldı');
  }
  assert.deepEqual(hata.filter(h => !/icon from the Manifest/.test(h)), []); console.log('pano testi geçti');
} catch (e) { console.error(e.message, hata.slice(0, 4).join('\n')); process.exitCode = 1; } finally { await b.close(); }
