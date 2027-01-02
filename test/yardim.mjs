// Yardımcılar işini yapıyor mu: her hayvan söylenen hızın çoğuna ulaşır, keçi arada gezer ama işi bırakmaz, kazlar bir arada durur ve dağınık tutamları toplar. `node test/yardim.mjs`
import assert from 'node:assert/strict';
import { ac } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 640, boy: 360 });
try {
  const r = await p.evaluate(async () => {
    const E = await import('/src/ekonomi.js'), G = OYUN, S = G.saha, l = []; G.test = { kayitsiz: 1 }; G.yeniBasla('orta'); G.elle = true; G.ses.c?.suspend(); G.oyuncu.x = 50; G.oyuncu.z = 33; const Y = G.yardim, d = 1 / 30;
    for (const hal of ['dik', 'daginik']) for (const tur of ['koyun', 'keci', 'kaz', 'robot', 'robot', 'robot']) {
      S.kur(5, null); if (hal === 'daginik') for (let x = -40; x <= 40; x += 1.5) for (let z = -24; z <= 24; z += 1.5) if ((Math.abs(Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1) < 0.86) { S.sifirla(); S.daire(x, z, 1.2, 2); } // geriye tek tük öbek kalır
      G.D.yuk = { [tur]: tur === 'keci' ? 6 : 2 }; Y.l.forEach(y => y.m.g.removeFromParent()); Y.l.length = 0; Y.esitle(); Y.kaz = null; Y.l.forEach((y, i) => { y.x = (i % 3) * 1.2; y.z = Math.floor(i / 3) * 1.2; }); const K = Y.l.length, n0 = S.kesilen, guc = Y.guc(Y.l[0].Y) * K; let ara = 0, say = 0, yol = 0, gez = 0; const sn = tur === 'keci' ? 240 : 75, once = Y.l.map(y => [y.x, y.z]);
      for (let i = 0; i < sn / d; i++) { Y.guncelle(d); if (i % 30 === 0) { const cx = Y.l.reduce((a, y) => a + y.x, 0) / K, cz = Y.l.reduce((a, y) => a + y.z, 0) / K; if (i * d > 10) { ara = Math.max(ara, ...Y.l.map(y => Math.hypot(y.x - cx, y.z - cz))); } say++; if (Y.l.some(y => y.gez)) gez++; Y.l.forEach((y, k) => { yol += Math.hypot(y.x - once[k][0], y.z - once[k][1]); once[k] = [y.x, y.z]; }); } }
      l.push({ hal, tur, sayi: K, verim: +((S.kesilen - n0) / sn / guc).toFixed(2), sapma: +ara.toFixed(1), yol: +(yol / K).toFixed(1), gezme: +(gez / say).toFixed(2) });
    } return l;
  });
  for (const hal of ['dik', 'daginik']) { const u = r.filter(q => q.hal === hal && q.tur === 'robot'), v = u.map(q => q.verim); r.splice(r.indexOf(u[1]), 2); u[0].verim = +(v.reduce((a, b) => a + b) / 3).toFixed(2); u[0].turlar = v; } // robot nereye döneceğini rastgele seçer, tek turu çok oynar (0,42-0,71): üç turun ortalamasına bakılır
  for (const q of r) console.log(JSON.stringify(q));
  for (const q of r) assert.ok(q.verim > (q.hal === 'dik' ? 0.7 : 0.45), 'yardımcı çalışmıyor: ' + JSON.stringify(q)); for (const q of r.filter(q => q.tur === 'kaz')) assert.ok(q.sapma < 7, 'sürü dağıldı: ' + JSON.stringify(q)); assert.ok(r.some(q => q.tur === 'keci' && q.gezme > 0.03), 'keçi hiç gezmedi');
  assert.deepEqual(hata, []); console.log('yardımcı testi geçti');
} finally { await b.close(); }
