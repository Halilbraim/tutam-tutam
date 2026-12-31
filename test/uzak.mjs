// Uzaktaki modeller: top, kuş, koyun, robot, kale, kulübe, saha kenarı değişik uzaklıklarda, her kare 5 kat büyütülmüş. `node test/uzak.mjs [ad...]` -> test/cikti/z_*.png
import { ac, bekle, CIKTI } from './tarayici.mjs';
import { writeFileSync } from 'node:fs';
const istek = process.argv.slice(2), { b, p, hata } = await ac({ en: 1600, boy: 900 }), q = await b.newPage(); await p.bringToFront();
// kareleri kırpar, büyütür, üçerli dizer
const diz = (l, w, h, k) => q.evaluate(async (l, w, h, k) => { const c = document.createElement('canvas'), W = w * k, H = h * k; c.width = Math.min(3, l.length) * W; c.height = Math.ceil(l.length / 3) * H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; for (const [i, s] of l.entries()) { const r = new Image(); r.src = 'data:image/png;base64,' + s; await r.decode(); x.drawImage(r, 800 - w / 2, 450 - h / 2, w, h, (i % 3) * W, Math.floor(i / 3) * H, W, H); } return c.toDataURL('image/png').split(',')[1]; }, l, w, h, k);
await p.evaluate(() => {
  const G = OYUN; G.test = { kayitsiz: 1 }; G.yeniBasla('orta'); G.elle = true; document.querySelector('#yukleniyor').style.display = 'none'; document.querySelector('#hud').style.display = 'none'; const S = G.saha; S.sifirla(); S.daire(0, 0, 40, 2); S.daire(-45, 0, 30, 2); S.daire(45, 0, 30, 2); G.D.yuk.koyun = 2; G.D.yuk.robot = 2; G.stad.yapiKur(['kulube', 'bayrak', 'duvar', 'alt', 'isik', 'ust', 'led', 'skor', 'cati']); G.basladi = true;
  for (let i = 0; i < 30; i++) G.adim(1 / 60); G.oyuncu.x = 50; G.oyuncu.z = 30;
  window.bak = (x, y, z, u, yk = 1.7, yon = 0.35) => { const k = G.kam; G.alet.el.visible = false; k.fov = 70; k.updateProjectionMatrix(); k.position.set(x + Math.sin(yon) * u, yk, z + Math.cos(yon) * u); k.lookAt(x, y, z); for (let i = 0; i < 20; i++) G.ciz(); };
  window.tz_top = u => { const t = G.top; t.l.slice(0, 3).forEach((q, i) => { q.x = -20 + i * 0.45; q.z = 0; q.y = 0.11; q.uyan = true; }); t.ciz(true); bak(-19.6, 0.15, 0, u); };
  window.tz_kus = u => { const c = G.canli; c.kus.slice(0, 5).forEach((k, i) => { Object.assign(k, { hal: 'yer', x: -20 + i * 0.55, z: 0, y: 0, yon: i * 1.2, t: 9, is: 'bak', hy: undefined }); }); c.kuslar(0); bak(-19, 0.15, 0, u); };
  window.tz_kusuc = u => { const c = G.canli; c.kus.slice(0, 5).forEach((k, i) => { Object.assign(k, { hal: 'uc', t: 1.2 + i * 0.1, T: 6, a: [-26 + i, -3], h: [-8 + i, 6], tepe: 3, kay: 0, yas: i }); }); for (let i = 0; i < 30; i++) { c.kuslar(1 / 60); const q = c.kus[2]; window.bak1 ||= 1; const k = G.kam; k.fov = 70; k.updateProjectionMatrix(); k.position.set(q.x + 0.35 * u, 1.7, q.z + 0.94 * u); k.lookAt(q.x, q.y + 0.2, q.z); G.ciz(); } };
  window.yard = (tur, u) => { const l = G.yardim.l.filter(y => y.Y.id === tur); l.forEach((y, i) => { y.x = -20 + i * 1.4; y.z = 0; y.yon = 1 + i; y.m.g.position.set(y.x, 0, y.z); y.m.g.rotation.y = y.yon; y.m.oyna(0, i, false); }); bak(-19.3, 0.35, 0, u); };
});
const L = { top: [6, 13, 16, 25, 40], kus: [6, 9, 20, 36], kusuc: [10, 20, 36], koyun: [5, 12, 25, 45], robot: [5, 12, 25, 45] };
const S = { kulube: [-18.5, 1, -40.7], kale: [-52.5, 1.2, 0], esya: [26, 0.6, 38.9], makine: [0, 1.4, -39.2], koltuk: [20, 5, -50], canta: [-27, 0.4, 39.5], pano: [30, 0.6, -41.6], cati: [30, 22, -58] };
for (const [ad, l] of [...Object.entries(L), ...Object.keys(S).map(k => [k, [8, 16, 24, 38, 60]])]) {
  if (istek.length && !istek.includes(ad)) continue; const par = [];
  for (const u of l) {
    await p.evaluate((ad, u, s) => { if (s) bak(...s, u, 1.7, s[2] < 0 ? 0.2 : Math.PI - 0.2); else if (ad === 'koyun' || ad === 'robot') yard(ad, u); else window['tz_' + ad](u); }, ad, u, S[ad] || null); await bekle(60);
    par.push(Buffer.from(await p.screenshot({ type: 'png' })).toString('base64'));
  }
  writeFileSync(`${CIKTI}z_${ad}.png`, Buffer.from(await (S[ad] ? diz(par, 220, 150, 2.5) : diz(par, 110, 100, 5)), 'base64'));
}
console.log([...new Set(hata)].slice(0, 5).join('\n') || 'hata yok'); await b.close();
