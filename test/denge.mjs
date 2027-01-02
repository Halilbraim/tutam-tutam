// Aletlerin gerçek oyundaki temposu: motorlu tırpanın bir yeri bitirme süresi, makinelerin çimdeki ve çim dışındaki hızı, altın tutamın baştaki payı. node test/denge.mjs
import assert from 'node:assert/strict';
import { ac } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 640, boy: 360 });
try {
  const r = await p.evaluate(async () => {
    const G = OYUN, E = await import('/src/ekonomi.js'), { KAT, YAKIN } = await import('/src/saha.js'); G.test = { kayitsiz: 1 }; G.elle = true; G.yeniBasla('orta'); const o = G.oyuncu, D = G.D, S = G.saha, g = G.girdi, d = 1 / 60, c = { KAT, yv: {}, bos: {} };
    const koy = (i, x, z, yon) => { D.sahip = D.alet = i; D.torba = 0; G.adim(d); Object.assign(o, { x, z, yon, govde: yon, vx: 0, vz: 0, egim: -0.75 }); g.tus = {}; g.fareD = false; for (let k = 0; k < 20; k++) G.adim(d); };
    koy(2, 0, 34.5, Math.PI); g.tus = { KeyW: 1, ShiftLeft: 1 }; for (let i = 0; i < 90; i++) G.adim(d); c.kosu = o.hiz;
    // motorlu tırpan: kıpırdamadan basılı tut, dairenin içi kaç saniyede biter
    koy(8, 8, 12, 0); for (let k = 0; k < 60; k++) G.adim(d); const rr = E.aletBilgi(8).r * 0.85; g.fareD = true; c.misina = 99; for (let i = 0; i < 900; i++) { D.torba = 0; G.adim(d); if (!S.dikVar(o.nisan.x, o.nisan.z, rr)) { c.misina = i / 60; break; } } g.fareD = false;
    // kayan nişan misinanın gücünü dağıtmamalı: çimsiz yere bakınca yakındakine kayar, baktığı daireyi bitirmeden ayrılmaz (c.misina)
    { const { ortak } = await import('/src/cim.js'), N = ortak.uN.value; for (let k = 0; k < 400; k++) { G.adim(d); if (Math.hypot(N.x - o.nisan.x, N.y - o.nisan.z) > 0.02) break; g.fareD = true; D.torba = 0; } g.fareD = false; c.misinaKayma = Math.hypot(N.x - o.nisan.x, N.y - o.nisan.z); }
    // el aletleri: kıpırdamadan bakılan yer kaç vuruşta dibine iner. Uzun çime bakınca işaret tam bakılan yerdedir; orası bitince yakındaki uzun çime kayar
    c.vurus = {}; c.kayma = {}; const { ortak } = await import('/src/cim.js'), N = ortak.uN.value; for (const i of [0, 1, 2, 3, 5, 6]) { koy(i, -20 + i * 6, 25, 0); for (let k = 0; k < 90; k++) G.adim(d); const a = E.aletBilgi(i), once = G.ses.kes; let n = 0; if (a.tur === 'nokta' && Math.hypot(N.x - o.nisan.x, N.y - o.nisan.z) > 1e-3) c.kaydi = a.id; G.ses.kes = () => n++; g.fareD = true; const dik = () => a.tur === 'nokta' ? S.dikVar(o.nisan.x, o.nisan.z, a.r * (a.boy ? 0.6 : 0.9)) : S.dikVar(o.nisan.x, o.nisan.z, 0.06); for (let k = 0; k < 900 && dik(); k++) { D.torba = 0; G.adim(d); } g.fareD = false; for (let k = 0; k < 90; k++) G.adim(d); G.ses.kes = once; c.vurus[a.id] = n; if (a.tur === 'nokta') c.kayma[a.id] = [Math.hypot(N.x - o.nisan.x, N.y - o.nisan.z), a.r + YAKIN + 1e-3, S.dikVar(N.x, N.y, a.boy || a.r)]; }
    // makineler: düz bir geçişten sonra arkada kaç kat kalıyor
    c.kalan = {}; for (const i of [9, 10, 11, 12, 13, 14, 15]) { koy(i, 30, 32 - (i - 9) * 9.5, Math.PI / 2); g.tus = { KeyW: 1 }; for (let k = 0; k < 600; k++) { D.torba = 0; G.adim(d); } const { GX, H, EN, BOY } = await import('/src/saha.js'); let m = 0; for (let x = 19; x < 22; x += 0.1) m = Math.max(m, ...[Math.floor((x + EN / 2) / H) + Math.floor((o.z + BOY / 2) / H) * GX].map(q => S.h[q] & 128 || S.h[q] >= 8 ? KAT - (S.h[q] & 63) : 0)); c.kalan[E.ALETLER[i].id] = m; }
    // makineler: el değmemiş çimde ve biçilmiş yerde, gaza basarak ve basmadan
    for (const i of [9, 10, 11, 12, 13, 14, 15]) {
      koy(i, -40, -31 + (i - 9) * 9.5, -Math.PI / 2); g.tus = { KeyW: 1 }; for (let k = 0; k < 240; k++) { D.torba = 0; G.adim(d); } c.yv[E.ALETLER[i].id] = o.hiz;
      S.sifirla(); S.daire(30, 0, 12, 1); koy(i, 24, 0, -Math.PI / 2); const t = [0, 0]; for (const k of [0, 1]) { o.x = 22; o.z = 0; g.tus = k ? { KeyW: 1, ShiftLeft: 1 } : { KeyW: 1 }; for (let n = 0; n < 100; n++) G.adim(d); t[k] = o.hiz; } c.bos[E.ALETLER[i].id] = t;
    }
    g.tus = {}; c.altin = [0, 8, 16, 32].map(l => E.deger({ ...D, yuk: { altin: l } }, 'altin')); return c;
  });
  console.log(JSON.stringify(r, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v));
  assert.ok(r.misina > 1.2 && r.misina < 2, 'motorlu tırpan bir yeri ' + r.misina + ' sn’de bitiriyor'); assert.ok(r.misinaKayma > 0.02 && r.misinaKayma < 0.52, 'motorlu tırpan yakındaki çime kaymıyor'); const { itmeli, motorlu, traktor, bicer, silindirli, sifir, kanatli } = r.yv;
  assert.ok(itmeli > 1.1 && motorlu > itmeli * 1.15 && silindirli > motorlu && sifir > 1.8 && kanatli > 1.5 && traktor > 1.6 && bicer > 1.45, 'makineler uzun çimde yavaş');
  for (const ad of ['itmeli', 'motorlu', 'silindirli']) assert.ok(Math.max(...r.bos[ad]) < r.kosu * 0.72, ad + ' koşar gibi itiliyor'); for (const ad of ['sifir', 'traktor', 'kanatli', 'bicer']) assert.ok(r.bos[ad][1] > 4, ad + ' boşta yavaş');
  assert.equal(r.kaydi, undefined, 'uzun çime bakarken işaret kayıyor'); for (const [ad, [u, en, dik]] of Object.entries(r.kayma)) assert.ok(u > 0.01 && u <= en && dik, ad + ' biten yerden yakındaki çime kaymıyor: ' + u); for (const [ad, n] of Object.entries(r.vurus)) assert.ok(n >= 2 && n <= (['orak', 'tirpan'].includes(ad) ? 2 : 3), ad + ' bir yeri ' + n + ' vuruşta bitiriyor'); for (const ad of ['motorlu', 'silindirli', 'sifir', 'traktor', 'kanatli', 'bicer']) assert.equal(r.kalan[ad], 0, ad + ' tek geçişte biçmiyor');
  assert.ok(r.altin[0] <= 5 && r.altin[3] > 100); assert.deepEqual(hata.filter(h => !/icon from the Manifest/.test(h)), []); console.log('denge testi geçti');
} catch (e) { console.error(e.message, hata.slice(0, 4).join('\n')); process.exitCode = 1; } finally { await b.close(); }
