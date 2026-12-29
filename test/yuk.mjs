import { ac, bekle } from './tarayici.mjs';
// Çizim yükü: masaüstü ve telefon. ADRES=... ile başka sürüm de ölçülür.
for (const tel of [false, true]) {
  const { b, p, hata } = await ac(tel ? { en: 844, boy: 390, tel: true } : {}); const yuk = await p.evaluate(() => Math.round(performance.now()));
  const s = await p.evaluate(async k => { const G = OYUN; G.test = { kayitsiz: 1 }; if (k) { G.ayar.gor = k; G.goruntu(); } (G.yeniBasla ? () => G.yeniBasla('orta') : G.basla)(); const o = G.oyuncu, l = []; const gl = G.r.getContext(), px = new Uint8Array(4);
    for (const [x, z, y] of [[0, 30, 0], [-20, 20, 0.6], [40, -20, -0.9], [0, 0, 1.6]]) { o.x = x; o.z = z; o.yon = o.govde = y; o.egim = -0.1; G.adim(0.016); G.ciz(); G.r.info.autoReset = false; G.r.info.reset(); const t = performance.now(); for (let i = 0; i < 40; i++) { G.ciz(); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const s = (performance.now() - t) / 40, i = G.r.info.render; l.push([Math.round(i.triangles / 40 / 1000) + 'k', Math.round(i.calls / 40), +s.toFixed(2) + 'ms']); G.r.info.autoReset = true; } return l; }, process.argv[2] || '');
  console.log(tel ? 'telefon' : 'masaustu', 'acilis', yuk, 'ms', JSON.stringify(s), 'seçilen', await p.evaluate(() => [OYUN.kademe, OYUN.olcum].join(' ')), hata.length ? hata[0] : ''); await b.close();
}
