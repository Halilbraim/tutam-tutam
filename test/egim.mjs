// Orak ve tırpan makas gibi bakılan yeri biçer: başını eğip kaldırınca yay yakına ve uzağa gider, biçilen alan değişmez.
import assert from 'node:assert/strict';
import { ac, kare, bekle } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1280, boy: 720 });
try {
  for (const zor of ['zor', 'orta', 'kolay']) {
    await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.OYUN?.hazir', { timeout: 40000 }); // zorluk yalnız başlıkta seçilir
    const r = await p.evaluate(async zor => {
      const G = OYUN; G.test = { kayitsiz: 1 }; G.yeniBasla(zor); G.elle = true; G.ses.c?.suspend(); G.torbaBoy = () => 1e9; if (G.D.zorluk !== zor) throw Error('zorluk değişmedi: ' + G.D.zorluk); const { H, GX, EN, BOY } = await import('/src/saha.js'), l = [];
      window.kur = (alet, u) => { const S = G.saha, D = G.D, o = G.oyuncu; S.kur(5); G.gorev.birak(); D.sahip = D.alet = alet; D.torba = 0; o.goz = 0; Object.assign(o, { x: 4, z: 6, yon: 0.4, govde: 0.4, vx: 0, vz: 0 }); G.girdi.tus = {}; G.girdi.fareD = false; for (let i = 0; i < 90; i++) G.adim(1 / 60); o.egim = -Math.atan2(o.goz - 0.08, u); G.adim(1 / 60); };
      for (const alet of [3, 4]) for (const u of [0.7, 1.3, 2.1]) {
        kur(alet, u); const S = G.saha, o = G.oyuncu, once = S.h.slice(), k0 = S.kesilen; G.girdi.fareD = true; G.adim(1 / 60); G.girdi.fareD = false; for (let i = 0; i < 90; i++) G.adim(1 / 60);
        const [fx, fz] = o.ileri; let n = 0, on = 0, yan = 0; for (let i = 0; i < once.length; i++) if (once[i] !== S.h[i]) { const dx = (i % GX + 0.5) * H - EN / 2 - o.x, dz = (Math.floor(i / GX) + 0.5) * H - BOY / 2 - o.z, a = Math.abs(dx * fz - dz * fx); if (a < 0.12) { on += dx * fx + dz * fz; n++; } yan = Math.max(yan, a); }
        l.push({ alet, u, orta: on / n, yan, kes: S.kesilen - k0 });
      } return l;
    }, zor);
    for (const q of r) { console.log(zor, JSON.stringify(q, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v)); assert.ok(Math.abs(q.orta - q.u) < 0.12, `yay bakılan yerde değil: ${zor} ${JSON.stringify(q)}`); }
    for (const a of [3, 4]) { const k = r.filter(q => q.alet === a).map(q => q.kes); assert.ok(Math.min(...k) > 0 && Math.max(...k) / Math.min(...k) < 1.2, `biçilen alan eğimle değişti: ${zor} ${k}`); }
  }
  for (const alet of [3, 4]) for (const u of [0.7, 1.4, 2.3]) { await p.evaluate((a, u) => { kur(a, u); OYUN.elle = false; }, alet, u); await bekle(350); await kare(p, `egim_${alet}_${u}`); await p.evaluate('OYUN.elle = true'); }
  assert.deepEqual(hata.filter(h => !/icon from the Manifest/.test(h)), []); console.log('eğim testi geçti');
} finally { await b.close(); }
