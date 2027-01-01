// Desen siparişleri: yer seçimi, yön hesabı, puan. Tarayıcı gerekmez.
import assert from 'node:assert/strict';
import { Saha, KAT, boyutKur, yonKod, H, EN, BOY } from '../src/saha.js';
import * as E from '../src/ekonomi.js';
import { DESENLER, istenen, oklar, olc, desenKur, yonFark, gecisHizi } from '../src/desen.js';
let t = 7; const rs = () => (t = (t * 16807) % 2147483647) / 2147483647;
assert.deepEqual([yonFark(0, 7), yonFark(1, 5), yonFark(3, 3), yonFark(6, 1)], [1, 4, 0, 3]);
for (const [Z, kat] of [['kolay', 1], ['orta', 1], ['zor', 1], ['kolay', 3], ['orta', 8], ['zor', 15]]) {
  boyutKur(Z, kat); E.zorlukSec(Z, kat); const S = new Saha(); S.kur(5); let say = 0, enUzun = 0;
  for (let alet = 0; alet < E.ALETLER.length; alet++) for (const tur of Object.keys(DESENLER)) for (const [x, z, yon] of [[-5, -34, 3], [0, 0, 1], [48, 30, 0.4]]) {
    const D = { ...E.yeniOyun(), alet, sahip: alet }, g = desenKur(D, S, { x, z, yon }, tur, rs); assert.ok(g, `${Z} ${alet} ${tur} yer bulunamadı`); say++;
    assert.ok(Math.abs(g.x) + g.e / 2 <= EN / 2 && Math.abs(g.z) + g.e / 2 <= BOY / 2, 'desen sahadan taşıyor'); const a = E.ALETLER[alet]; if (['makine', 'arac'].includes(a.tur)) assert.notEqual(g.tur, 'dama', 'makineye damalı verildi');
    const sn = g.e * g.e / gecisHizi(D); enUzun = Math.max(enUzun, sn); assert.ok(sn < 400, `${Z} ${a.ad} ${g.tur}: ${sn | 0} sn çok uzun`);
    const l = oklar(g); assert.ok(l.length >= g.n && l.length < 260, 'ok sayısı ' + l.length); for (const [k, m, d, aci] of l) { assert.equal(istenen(g, k, m), d); assert.ok(yonFark(yonKod(Math.cos(aci), Math.sin(aci)), d) <= 1, `ok yönü tutmuyor ${g.tur}`); }
    assert.equal(new Set(l.map(q => q[2])).size >= 2, true, 'desende tek yön var');
  }
  // istenen yönde kesilince tam puan, tek yönde kesilince düşük puan
  for (const tur of Object.keys(DESENLER)) for (const dogru of [true, false]) {
    S.kur(5); const D = { ...E.yeniOyun(), alet: tur === 'serit' ? 10 : 2 }, g = desenKur(D, S, { x: 0, z: 0, yon: 0 }, tur, rs); assert.equal(g.tur, tur); assert.equal(olc(g, S).kes, 0);
    for (let x = g.x - g.e / 2 + 1e-4; x < g.x + g.e / 2; x += H * 0.6) for (let z = g.z - g.e / 2 + 1e-4; z < g.z + g.e / 2; z += H * 0.6) { const d = istenen(g, x, z); S.desenYon = (a, b) => istenen(g, a, b); if (d >= 0) { if (KAT > 1) S.sifirla(1); S.daire(x, z, H * 0.75, dogru ? d : 0); } } S.desenYon = null;
    const t0 = performance.now(), o = olc(g, S); assert.ok(performance.now() - t0 < 25, 'ölçüm yavaş'); assert.ok(o.kes > o.top * 0.985, `${tur} tam kesilmedi ${o.kes}/${o.top}`); if (dogru) assert.ok(o.iyi / o.top > 0.9, `${tur} doğru kesildi, puan ${o.iyi / o.top}`); else assert.ok(o.iyi / o.top < 0.75, `${tur} yanlış kesildi, puan ${o.iyi / o.top}`);
  }
  if (KAT > 1) { // izler kayda girip aynı döner; yeni siparişte eski izler sayılmaz
    S.kur(5); const g = desenKur({ ...E.yeniOyun(), alet: 10 }, S, { x: 0, z: 0, yon: 0 }, 'serit', rs); S.sifirla(1); S.daire(g.x, g.z, g.e, 3); assert.ok(olc(g, S).kes > 0); S.izler(g, 0); assert.equal(olc(g, S).kes, 0); S.sifirla(1); S.daire(g.x, g.z, g.e / 3, 3); const o = olc(g, S), iz = S.izler(g).join(''); S.izler(g, 0); S.izler(g, [...iz].map(Number)); assert.deepEqual(olc(g, S), o); assert.ok(o.kes > 0 && o.kes < o.top);
  }
  // biçilmiş sahada yer yok
  S.sifirla();
  S.kur(5); for (let z = -BOY / 2; z < BOY / 2; z += 1) S.serit(-EN / 2, z, EN / 2, z, 0, 1.2, 1, 0); assert.equal(desenKur({ ...E.yeniOyun() }, S, { x: 0, z: 0, yon: 0 }, null, rs), null); console.log(Z, KAT, say, 'desen, en uzunu', Math.round(enUzun), 'sn');
}
console.log('desen testi geçti');
