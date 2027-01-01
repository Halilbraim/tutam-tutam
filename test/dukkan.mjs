// Dükkân resimleri: aletin resmine onu kullanan karakter girmez, hiçbiri boş değildir. node test/dukkan.mjs -> test/cikti/dukkan_*.jpg
import assert from 'node:assert/strict';
import { ac, kare, bekle } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1500, boy: 900 });
try {
  const r = await p.evaluate(async () => {
    const G = OYUN, { resim, yapiResim } = await import('/src/resim.js'), { ALETLER, YAPILAR } = await import('/src/ekonomi.js'), { modelGeo } = await import('/src/model.js'), { LISTE } = await import('/src/modeller.gen.js'); G.test = { kayitsiz: 1 }; G.elle = true; G.yeniBasla('orta'); document.querySelector('#kapak')?.remove();
    const beden = new Set(LISTE.map(l => l[0]).filter(a => /^(kisi|bas)_/.test(a)).map(a => modelGeo(a).attributes.position)), eski = G.r.render.bind(G.r), c = {}; let say = 0; G.r.render = (s, k) => { s.traverseVisible(o => { if (o.isMesh && (beden.has(o.geometry.attributes.position) || o.geometry.userData.beden)) say++; }); return eski(s, k); };
    const d = document.createElement('div'); d.id = 'bakdur'; d.style.cssText = 'position:fixed;inset:0;z-index:99;background:#161c19;display:grid;grid-template-columns:repeat(5,1fr);gap:8px;padding:8px;align-content:start';
    const ekle = async (ad, u) => { const i = new Image(); i.src = u; await i.decode(); i.style.width = '100%'; d.append(i); const t = document.createElement('canvas'); t.width = 48; t.height = 30; const x = t.getContext('2d'); x.drawImage(i, 0, 0, 48, 30); const q = x.getImageData(0, 0, 48, 30).data; let n = 0; for (let k = 3; k < q.length; k += 4) n += q[k] > 128; c[ad] = { dolu: n / 1440, beden: say }; say = 0; };
    for (const a of ALETLER) { const u = resim(G, a.id); await ekle(a.id, u); } G.r.render = eski; for (const y of YAPILAR) { G.stad.yapiKur(YAPILAR.map(q => q.id)); await ekle(y.id, yapiResim(G, y.id)); } document.body.append(d); return c;
  });
  await bekle(200); await kare(p, 'dukkan_resim'); console.log(Object.entries(r).map(([a, q]) => `${a} %${(q.dolu * 100).toFixed(0)}`).join(', '));
  for (const [ad, q] of Object.entries(r)) { assert.ok(q.dolu > 0.05, ad + ' resmi boş'); assert.equal(q.beden, 0, ad + ' resminde karakterin bedeni var'); }
  assert.deepEqual(hata.filter(h => !/icon from the Manifest/.test(h)), []); console.log('dükkân resmi testi geçti');
} catch (e) { console.error(e.message, hata.slice(0, 4).join('\n')); process.exitCode = 1; } finally { await b.close(); }
