// Karakter adımındaki küçük resimler: her seçeneği oyunun kendi modeliyle çizip src/gorunum.webp sayfasına dizer (sıra: src/gorunum.js BICIMLER).
// Geliştirme sunucusu açıkken: node araclar/gorunum.mjs   Model, kumaş ya da seçenek değişince yeniden koş.
import { writeFileSync } from 'node:fs';
import { ac } from '../test/tarayici.mjs';
const { b, p, hata } = await ac({ en: 900, boy: 900 });
const url = await p.evaluate(async () => {
  const { Kisi, gorunumSec } = await import('/src/kisi.js'), { BICIMLER, RESIM } = await import('/src/gorunum.js'), G = OYUN; G.elle = true; G.test = { kayitsiz: 1 }; await new Promise(r => setTimeout(r, 200)); G.stad.renk(2);
  const S = G.sahne.constructor, Gr = G.alet.yaya.g.constructor, Kam = G.kam.constructor, Gun = G.stad.gunes.constructor, Hem = G.stad.hem.constructor, Renk = G.stad.gunes.color.constructor, s = new S(), g = new Gr(), k = new Kam(20, 1, 0.1, 20), K = new Kisi(g); s.add(g); s.environment = G.stad.cevre.texture; s.environmentIntensity = 0.75;
  for (const [r, guc, x, y, z] of [[0xfff2e0, 3.1, -0.7, 0.9, 1], [0xffffff, 2.6, 1, 0.8, -0.7]]) { const l = new Gun(r, guc); l.position.set(x, y, z); s.add(l); } s.add(new Hem(0xeaf3ff, 0x6d7468, 2.0));
  const BAS = { sac: 'kisa', sakal: 'yok', sacR: '#4d301d' }, BAK = { // [temel görünüş, dönüş, orta yükseklik, boy]
    beden: [{ ...BAS, ust: 'tisort', ustA: '#3f79b5', ustB: '#efebe2', pant: '#39383c' }, 0.25, 1.18, 0.92], yuz: [BAS, 0.38, 1.625, 0.40], sakal: [{ ...BAS, sac: 'kisa' }, 0.48, 1.595, 0.33], sac: [BAS, 0.62, 1.655, 0.47], sapka: [BAS, 0.62, 1.675, 0.45], gozluk: [BAS, 0.48, 1.640, 0.34],
    ust: [{ ...BAS, ustA: '#3f79b5', ustB: '#efebe2', pant: '#39383c' }, 0.42, 1.16, 0.86], alt: [{ ...BAS, ust: 'tisort', ustA: '#efebe2', ustB: '#efebe2', pant: '#27446b', serit: '#efebe2', ayak: 'spor', bot: '#efebe2' }, 0.5, 0.53, 1.02], ayak: [{ ...BAS, pant: '#27446b', serit: '#a3242c', bot: '#6b4a34' }, 0.95, 0.115, 0.44],
  }, OZEL = { kazak: { ustA: '#2f6b4a', ustB: '#efebe2' }, yelek: { ustA: '#39383c', ustB: '#e3b23c' }, gomlek: { ustA: '#a3242c', ustB: '#25262b' }, tulum: { ustA: '#efebe2', pant: '#3f79b5' }, ceket: { ustA: '#27446b', ustB: '#a3a3a6' }, spor: { bot: '#efebe2', serit: '#a3242c' } };
  const N = 160, C = N * 3, [X, Y] = RESIM, sayfa = document.createElement('canvas'); sayfa.width = N * X; sayfa.height = N * Y; const sx = sayfa.getContext('2d'); sx.imageSmoothingQuality = 'high'; const r = G.r; r.setPixelRatio(1); r.setSize(C, C, false); r.autoClear = true; r.setScissorTest(false); r.setViewport(0, 0, C, C);
  for (const [tur, [temel, yon, orta, boy]] of Object.entries(BAK)) for (const [deger, , no] of BICIMLER[tur]) {
    gorunumSec({ ...temel, [tur]: deger, ...OZEL[deger] }); const yn = { atkuyrugu: 2.1 }[deger] ?? yon; g.rotation.y = Math.PI + yn; for (let i = 0; i < 40; i++) { K.yuru(0.03, 0, 0, 0, 0); K.guncelle(0.03, 0, yn > 1 ? 0 : -yn * 0.3); } K.yz.uKirp.value = 0; K.yz.uBakis.value.set(0, 0); K.yz.uGul.value = 0.3; if (tur === 'ayak') for (const i of [0]) { K.bot[i].visible = K.kaval[i].visible = false; } g.updateMatrixWorld(true);
    const m = tur === 'ayak' ? [K.bot[1].getWorldPosition(k.position.clone())].map(v => [v.x + 0.03, v.z])[0] : [0, 0], u = boy / 2 / Math.tan(Math.PI / 18); k.position.set(m[0], orta + u * (tur === 'ayak' ? 0.22 : 0.04), m[1] + u); k.lookAt(m[0], orta, m[1]); k.updateMatrixWorld(true);
    const t = document.createElement('canvas'); t.width = t.height = C; const x = t.getContext('2d', { willReadFrequently: true }), al = z => { s.background = new Renk(z); r.render(s, k); x.drawImage(r.domElement, 0, 0); return x.getImageData(0, 0, C, C); }; if (!no) al(0); // ilk çizim derlemeyi bitirsin
    const a = al(0), c = al(0xffffff).data, q = a.data; for (let i = 0; i < q.length; i += 4) { const f = 255 - Math.max(0, Math.min(c[i] - q[i], c[i + 1] - q[i + 1], c[i + 2] - q[i + 2])); q[i + 3] = f; if (f && f < 255) for (let j = 0; j < 3; j++) q[i + j] = q[i + j] * 255 / f; } x.putImageData(a, 0, 0); sx.drawImage(t, 0, 0, C, C, no % X * N, Math.floor(no / X) * N, N, N); for (const i of [0, 1]) K.bot[i].visible = K.kaval[i].visible = true;
  }
  return sayfa.toDataURL('image/webp', 0.9);
});
const v = Buffer.from(url.split(',')[1], 'base64'); writeFileSync(new URL('../src/gorunum.webp', import.meta.url), v); console.log('src/gorunum.webp', (v.length / 1024).toFixed(0) + ' KB', [...new Set(hata)].filter(h => !/icon from|willRead/.test(h)).slice(0, 4).join('\n')); await b.close();
