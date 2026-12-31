import { ac, kare, bekle } from './tarayici.mjs';
// Çimin görünüşü aynı kameralardan: göz hizası, 3. şahıs araç, yüksekten fotoğraf. `node test/cim.mjs [ad…] [kademe=0] [zorluk=orta] [ek=…]` -> test/cikti/cim_<ad>.jpg
const S = process.argv.slice(2), al = (k, v) => { const i = S.findIndex(a => a.startsWith(k + '=')); return i < 0 ? v : S.splice(i, 1)[0].slice(k.length + 1); }, kademe = +al('kademe', 0), zorluk = al('zorluk', 'orta'), ek = al('ek', '');
const BAK = { // [x, y, z, hedef x, y, z, fov]
  goz: [0, 1.65, 30, 3, 0.7, 18], yere: [0, 1.65, 30, 0.6, 0, 28.4], sinir: [-9, 1.65, 6, 2, 0.1, -2], kesik: [0, 1.65, 6, 0.5, 0.5, -10], kesikyere: [0, 1.65, 3, 0.6, 0, 1.6], arac: [-22, 6.2, 20, -14, 0.6, 14], aracuzak: [-26, 9.5, 24, -12, 0, 10], tepe: [-20, 14, 26, -10, 0, 6], foto: [-46, 34, 30, -14, 0, 0], yakinfoto: [-30, 1.2, 25, 10, 1.5, -12, 25], yarim: [16, 1.65, 16, 24, 0.2, 10],
};
const { b, p, hata } = await ac({ en: 1600, boy: 900 });
await p.evaluate(([kademe, zorluk]) => {
  const G = OYUN; G.test = { kayitsiz: 1 }; G.yeniBasla(zorluk); G.elle = true; G.ayar.gor = String(kademe); G.goruntu(); document.querySelector('#hud').style.display = 'none'; const S = G.saha;
  S.sifirla(); S.daire(0, 0, 12, 2); for (const [a, c] of [[-20, 6], [-16, 2], [-12, 6]]) S.serit(a, 34, a, 16, 1.57, 1, 0.2, c); S.sifirla(3); S.daire(24, 10, 5, 2); S.sifirla(); S.serit(20, 14, 28, 5, -0.84, 0.5, 0.2, 7);
  for (let i = 0; i < 20; i++) G.adim(1 / 60); G.alet.el.visible = false; G.oyuncu.x = 50; G.oyuncu.z = 33; G.kamUzak = true;
  window.bak = ([x, y, z, a, b, c, f = 70]) => { const k = G.kam; k.fov = f; k.updateProjectionMatrix(); k.position.set(x, y, z); k.lookAt(a, b, c); k.updateMatrixWorld(); for (let i = 0; i < 24; i++) G.ciz(); const gl = G.r.getContext(), px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t = performance.now(); for (let i = 0; i < 30; i++) G.ciz(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return ((performance.now() - t) / 30).toFixed(2) + ' ms, karolar ' + G.cim.lod.map(l => l.n + '/' + l.max).join(' '); };
}, [kademe, zorluk]);
await bekle(300); for (const ad of S.length ? S : Object.keys(BAK)) { console.log(ad, await p.evaluate(a => bak(a), BAK[ad])); await kare(p, 'cim_' + ad + ek); }
console.log([...new Set(hata)].slice(0, 5).join('\n') || 'hata yok'); await b.close();
