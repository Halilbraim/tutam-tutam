// Koyunun ve robotun içinden geçilmez: yaya, itilen makine, traktör ve biçerdöver üstlerine yürür. Hayvan duvara sıkışsa da oyuncu takılı kalmaz.
import assert from 'node:assert/strict';
import { ac, kare } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 960, boy: 540 });
try {
  const r = await p.evaluate(() => {
    const G = OYUN; G.test = { kayitsiz: 1 }; G.yeniBasla('orta'); G.elle = true; G.ses.c?.suspend(); G.torbaBoy = () => 1e12; const l = [], o = G.oyuncu, D = G.D, Y = G.yardim, GV = { koyun: [[0.47, 0.20], [0.12, 0.24], [-0.22, 0.24]], robot: [[0, 0.33]] };
    const ic = y => { let en = 0; for (const [q, r] of GV[y.Y.id]) en = Math.max(en, r + 0.3 - Math.hypot(y.x - Math.sin(y.yon) * q - o.x, y.z - Math.cos(y.yon) * q - o.z)); const a = o._kut; if (G.alet.makine && a) { const [fx, fz] = o.govdeIleri; for (const [q, r] of GV[y.Y.id]) for (const [k, s, w] of a) { const dx = y.x - Math.sin(y.yon) * q - o.x, dz = y.z - Math.cos(y.yon) * q - o.z, f = Math.abs(dx * fx + dz * fz - (k + s) / 2) - (s - k) / 2, e = Math.abs(dx * fz - dz * fx) - w; if (f < r && e < r) en = Math.max(en, Math.hypot(Math.max(f, 0), Math.max(e, 0)) ? r - Math.hypot(Math.max(f, 0), Math.max(e, 0)) : r + Math.min(-f, -e)); } } return en; };
    for (const alet of [0, 9, 12, 13, 14, 15]) for (const tur of ['koyun', 'robot']) for (const aci of [0, 1.57]) for (const kenar of [0, 1]) {
      Object.assign(D.yuk, { koyun: tur === 'koyun' ? 1 : 0, robot: tur === 'robot' ? 1 : 0 }); D.sahip = Math.max(D.sahip, alet); D.alet = alet; Y.esitle(); const y = Y.l[0], z = kenar ? -36.8 : 10; G.girdi.tus = {}; Object.assign(o, { x: 5, z: z + 7, yon: 0, govde: 0, vx: 0, vz: 0, hiz: 0 }); Object.assign(y, { x: 5.05, z, yon: aci, h: null, kac: 0, bek: 5 });
      for (let i = 0; i < 5; i++) G.adim(1 / 60); Object.assign(y, { x: 5.05, z, yon: aci }); let en = 0, yol = o.z; G.girdi.tus = { KeyW: true, ShiftLeft: true }; for (let i = 0; i < 60 * 9; i++) { G.adim(1 / 60); en = Math.max(en, ic(y)); } l.push({ alet, tur, aci, kenar, icine: +en.toFixed(3), yol: +(yol - o.z).toFixed(1) });
    } return l;
  });
  for (const q of r) { console.log(JSON.stringify(q)); assert.ok(q.icine < 0.12, 'hayvanın içine girildi: ' + JSON.stringify(q)); if (!q.kenar) assert.ok(q.yol > 1.5, 'oyuncu takıldı: ' + JSON.stringify(q)); }
  assert.deepEqual(hata, []); console.log('çarpma testi geçti');
} finally { await b.close(); }
