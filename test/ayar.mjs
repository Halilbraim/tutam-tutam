// Ayarlar gerçekten işe yarıyor mu: görüntü, kare sınırı, ses dalları, varsayılana dönüş
import assert from 'node:assert/strict';
import { ac, kare, bekle, oyunaGir } from './tarayici.mjs';
const { b, p, hata } = await ac(); await oyunaGir(p); await bekle(1500);
await p.evaluate(() => { OYUN.ayar.gor = '1'; OYUN.goruntu(); OYUN.menuAc(); OYUN.ui.is('ayarSekme', 'goruntu', {}); }); await bekle(400); await kare(p, 'ayar_goruntu');
const s = await p.evaluate(async () => {
  const G = OYUN, o = {}, bek = ms => new Promise(r => setTimeout(r, ms)), ay = (k, n) => { for (let i = 0; i < Math.abs(n); i++) G.ui.ayarla(k, Math.sign(n)); }, golge = () => [G.goruntuH.gA.width, G.goruntuH.gB.width, G.stad.gunes.shadow.mapSize.x];
  o.sinirlar = G.ui.secmeli().sinir[1].map(q => q[0]); const ic = () => document.querySelector('#ayar-ic'); ic().scrollTop = 400; G.ui.ayarla('kesk', 1); o.kaydirma = ic().scrollTop; G.ui.ayarla('kesk', -1);
  ay('parlak', 1); o.parlak = G.r.toneMappingExposure; ay('parlak', -1); const c0 = G.cim.n; ay('cimS', 1); o.cim = [c0, G.cim.n]; ay('cimS', -1); o.cimGeri = G.cim.n === c0;
  const g0 = golge(); ay('golge', 1); await bek(300); o.golgeAz = golge(); ay('golge', -1); await bek(300); o.golgeGeri = golge().join() === g0.join();
  ay('canli', -2); ay('parlama', 1); await bek(300); const S = G.goruntuH.mSon.uniforms; o.son = [S.uDoy.value, S.uTas.value]; ay('canli', 2); ay('parlama', 1);
  G.ayar.gor = '5'; G.goruntu(); G.ui.menu(); o.yok = [...document.querySelectorAll('.satir2.yok')].map(e => e.dataset.ayar); G.ui.ayarla('ao', 1); o.dokunulmaz = G.ayar.ao === undefined;
  Object.assign(G.ayar, { sinir: 90, nisanR: 'mavi', kare: 'ayrinti', fov: 88 }); document.querySelector('[data-is=ayarSifirla]').click(); o.sifir = [G.ayar.sinir, G.ayar.nisanR, G.ayar.kare, G.ayar.fov, G.ayar.gor];
  G.ayar.gor = '1'; G.goruntu(); G.don(); return o;
});
console.log(s); assert.deepEqual(s.sinirlar, [0, 30, 60, 90, 120, 144, 165, 240]); assert.ok(s.kaydirma > 100, 'ayar değişince sayfa başa sardı'); assert.ok(Math.abs(s.parlak - 1.1) < 1e-6); assert.ok(s.cim[1] < s.cim[0] && s.cimGeri); assert.deepEqual(s.golgeAz, [2048, 512, 2048]); assert.ok(s.golgeGeri);
assert.deepEqual(s.son, [0.8, 0]); assert.deepEqual(s.yok, ['ao', 'parlama', 'canli', 'kesk']); assert.ok(s.dokunulmaz); assert.deepEqual(s.sifir, [null, null, null, 72, 'oto']);
// Kare sınırı seçilen hızı tutar; ekranın hızını aşamaz
const k = await p.evaluate(async () => { const G = OYUN, o = []; G.elle = false; for (const s of [0, 120, 90, 60]) { G.ayar.sinir = s; let n = 0; const c = G.ciz; G.ciz = (...a) => { n++; return c.apply(G, a); }; const t = performance.now(); await new Promise(r => setTimeout(r, 1500)); G.ciz = c; o.push([s, n / (performance.now() - t) * 1000]); } G.ayar.sinir = 0; return o; });
console.log(k.map(([s, h]) => `${s || 'sınırsız'}: ${h.toFixed(0)}`).join(', ')); for (const [n, h] of k.slice(1)) { assert.ok(h < n * 1.06, `${n} sınırı tutmuyor`); if (k[0][1] > n * 1.15) assert.ok(h > n * 0.9, `${n} sınırı fazla yavaşlatıyor`); }
// Basılı tutmadan koş: bir basış başlatır, durunca biter
const kos = await p.evaluate(async () => { const G = OYUN, bek = ms => new Promise(r => setTimeout(r, ms)), tus = (t, c) => dispatchEvent(new KeyboardEvent(t, { code: c, bubbles: true })); G.ayar.kosAc = true; G.oyuncu.x = G.oyuncu.z = 0; tus('keydown', 'KeyW'); await bek(150); tus('keydown', 'ShiftLeft'); tus('keyup', 'ShiftLeft'); await bek(400); const a = !!G.girdi.kos; tus('keyup', 'KeyW'); await bek(200); const c = !!G.girdi.kos; G.ayar.kosAc = false; return [a, c]; });
assert.deepEqual(kos, [true, false], 'basılı tutmadan koşma'); assert.deepEqual(hata, []); console.log('tamam'); await b.close();
