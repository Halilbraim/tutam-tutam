// Yakın çekim: makineler ve hayvanlar dışarıdan, satış makinesi çalışırken, saha kenarı eşyaları. `node test/yakin.mjs [ad...]`
import { ac, kare, bekle } from './tarayici.mjs';
const istek = process.argv.slice(2), var_ = a => !istek.length || istek.some(i => a.startsWith(i)), { b, p, hata } = await ac({ en: 1280, boy: 720 });
await p.evaluate(() => {
  const G = OYUN; G.test = { kayitsiz: 1 }; G.yeniBasla('orta'); document.querySelector('#hud').style.opacity = 0; const S = G.saha; S.sifirla(); S.daire(0, 0, 16, 2);
  G.elle = true; window.cek = (kx, ky, kz, hx, hy, hz, fov = 45) => { G.alet.el.visible = false; const k = G.kam; k.fov = fov; k.updateProjectionMatrix(); k.position.set(kx, ky, kz); k.lookAt(hx, hy, hz); G.oyuncu.guncelle = () => {}; for (let i = 0; i < (G.fx ? 20 : 1); i++) G.ciz(); };
  window.ilerle = n => { for (let i = 0; i < n; i++) { const o = G.oyuncu, [x, z] = [o.x, o.z]; G.adim(1 / 60); o.x = x; o.z = z; } };
});
await p.evaluate(() => { window.sy = OYUN.stad.satisYeri(0); });
const cek = async (ad, f, ...a) => { if (!var_(ad)) return; await p.evaluate(f, ...a); await bekle(60); await kare(p, 'y_' + ad); };
// makineler: oyuncunun elindeyken dışarıdan
for (const [ad, i, uz, yuk] of [['itmeli', 9, 1.9, 0.6], ['motorlu', 10, 2.1, 0.55], ['silindirli', 11, 2.1, 0.55], ['sifir', 12, 3.2, 0.7], ['traktor', 13, 3.4, 0.7], ['kanatli', 14, 5, 0.9], ['bicer', 15, 8.2, 1.9]]) for (const [y, a] of [['on', 0.75], ['arka', 2.45]]) await cek(`${ad}_${y}`, (i, a, uz, yuk) => {
  const G = OYUN, o = G.oyuncu; G.D.sahip = 15; G.D.alet = i; o.x = 0; o.z = 0; o.yon = o.govde = 0; o.egim = -0.2; ilerle(3); G.dis = true; G.alet.guncelle(1e-3); /* dışarıdan bakılıyor: karakterin başı da çizilsin */ cek(Math.sin(a) * uz, yuk * 1.5, -Math.cos(a) * uz + (i === 15 ? -0.8 : 0), 0, yuk, i === 15 ? -0.6 : i < 12 ? 0 : -0.1, 48);
}, i, a, uz, yuk);
// makineler: sürücü gözünden
for (const [ad, i] of [['itmeli', 9], ['motorlu', 10], ['silindirli', 11], ['sifir', 12], ['traktor', 13], ['kanatli', 14], ['bicer', 15]]) await cek(`${ad}_goz`, i => { const G = OYUN; G.D.sahip = 15; G.D.alet = i; const o = G.oyuncu; delete o.guncelle; o.x = 0; o.z = 0; o.yon = o.govde = 0; o.egim = -0.38; o.vx = o.vz = 0; for (let k = 0; k < 90; k++) G.adim(1 / 60); G.kam.fov = 72; G.kam.updateProjectionMatrix(); G.ciz(); }, i);
await cek('koyun', () => { const G = OYUN; G.D.alet = 0; G.D.yuk.koyun = 4; G.D.yuk.robot = 1; G.D.yuk.kurye = 1; ilerle(4); G.yardim.l.forEach((y, i) => { y.x = -1.2 + i * 1.0; y.z = -1 - (i % 2) * 0.8; }); ilerle(40); G.yardim.l.forEach(y => y.m.uzaklik?.(2)); const y = G.yardim.l[1]; cek(y.x + 1.2, 0.95, y.z + 1.7, y.x + 0.1, 0.4, y.z, 50); });
await cek('robot', () => { const y = OYUN.yardim.l.find(y => y.Y.id === 'robot'); if (y) cek(y.x + 0.7, 0.6, y.z - 0.9, y.x, 0.12, y.z, 45); });
// satış makinesi
await cek('satis_0', () => { const y = OYUN.stad.satisYeri(0); ilerle(10); cek(y.x * 1, 1.75, y.z - 1.3 * Math.sign(y.z), y.tekne[0], 0.7, y.tekne[2], 60); });
await cek('satis_1', () => { const o = OYUN.oyuncu; o.x = sy.x; o.z = sy.z; OYUN.D.torba = 60; OYUN.D.torbaDeger = 90; OYUN.sat(); ilerle(22); cek(sy.x, 1.75, sy.z - 1.3 * Math.sign(sy.z), sy.tekne[0], 0.7, sy.tekne[2], 60); });
await cek('satis_2', () => { ilerle(60); cek(sy.x, 1.75, sy.z - 1.3 * Math.sign(sy.z), sy.tekne[0], 0.8, sy.tekne[2], 60); });
await cek('satis_3', () => { ilerle(60); cek(sy.x, 1.9, sy.z - 5.5 * Math.sign(sy.z), sy.x, 1.5, sy.z + 2 * Math.sign(sy.z), 60); });
await cek('satis_4', () => { ilerle(320); cek(sy.x, 1.9, sy.z - 5.5 * Math.sign(sy.z), sy.x, 1.5, sy.z + 2 * Math.sign(sy.z), 60); });
// saha kenarı
await cek('elarabasi', () => cek(-4.6, 1.65, 38.3, -5.6, 0.5, 39.9, 55)); await cek('kenar_1', () => cek(-20, 1.7, 36, -23, 0.8, 41, 65)); await cek('kenar_2', () => cek(16, 1.7, 36, 15, 0.6, 41, 65));
await cek('pano_1', () => cek(-2, 1.7, -30, -8, 1.2, -42, 55)); await cek('pano_2', () => cek(48, 1.7, 26, 60, 1.1, 32, 60)); await cek('kale', () => cek(48, 1.7, 5, 54, 1, 0, 60));
console.log([...new Set(hata)].slice(0, 5).join('\n') || 'hata yok'); await b.close();
