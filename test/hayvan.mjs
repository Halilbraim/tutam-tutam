// Hayvanlar çok yakından: koyun bacakları, kuşlar. node test/hayvan.mjs
import { ac, kare, bekle } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1280, boy: 720 });
await p.evaluate(() => { const G = OYUN; G.test = { kayitsiz: 1 }; G.yeniBasla('orta'); document.querySelector('#yukleniyor').style.display = 'none'; document.querySelector('#hud').style.opacity = 0; G.elle = true; const S = G.saha; S.sifirla(); S.daire(0, 0, 20, 2); Object.assign(G.D.yuk, { koyun: 2, keci: 2, kaz: 2 }); for (let i = 0; i < 400; i++) G.adim(1 / 60);
  window.cek = (kx, ky, kz, hx, hy, hz, fov) => { G.alet.el.visible = false; const k = G.kam; k.fov = fov; k.updateProjectionMatrix(); k.position.set(kx, ky, kz); k.lookAt(hx, hy, hz); for (let i = 0; i < 16; i++) G.ciz(); };
  window.ilerle = n => { for (let i = 0; i < n; i++) { const o = G.oyuncu, [x, z] = [o.x, o.z]; G.adim(1 / 60); o.x = x; o.z = z; } }; });
const cek = async (ad, f) => { await p.evaluate(f); await bekle(200); await kare(p, 'h_' + ad); };
await cek('koyun', () => { const y = OYUN.yardim.l[0]; y.x = 6; y.z = 0; ilerle(20); y.m.uzaklik?.(1); cek(y.x + 1.3, 0.5, y.z + 0.9, y.x, 0.32, y.z, 40); });
await cek('koyunbas', () => { const y = OYUN.yardim.l[0]; cek(y.x + 0.6, 0.75, y.z - 1.7, y.x, 0.5, y.z - 0.3, 40); });
const tur = (ad, n = 0) => `const y = OYUN.yardim.l.filter(q => q.Y.id === '${ad}')[${n}];`, yz = s => new Function(s);
await cek('keci', yz(tur('keci') + 'y.x = -6; y.z = 0; y.inat = 99; ilerle(20); y.m.uzaklik(1); cek(y.x + 1.5, 0.7, y.z + 0.7, y.x, 0.45, y.z, 42);'));
await cek('kecibas', yz(tur('keci') + 'y.x = 0; y.z = 0; y.yon = 0; y.inat = -1; y.gez = { x: y.x, z: y.z - 9, t: 9, bak: 9, zip: 0 }; ilerle(50); y.m.uzaklik(1); cek(y.x + 0.75, 0.95, y.z - 1.5, y.x, 0.72, y.z - 0.2, 42);'));
await cek('kecizip', yz(tur('keci') + 'y.gez = { x: y.x, z: y.z - 9, t: 9, bak: 9, zip: 0.4 }; y.inat = -1; ilerle(38); cek(y.x + 2.4, 0.6, y.z - 0.2, y.x, 0.5, y.z, 40);'));
await cek('kaz', yz("const l = OYUN.yardim.l.filter(q => q.Y.id === 'kaz'); l.forEach((y, i) => { y.x = 4 + (i % 3) * 0.7; y.z = -6 + Math.floor(i / 3) * 0.8; y.yon = 0.4 * i; }); ilerle(40); const y = l[0]; cek(y.x + 1.6, 0.6, y.z + 1.9, y.x + 0.6, 0.25, y.z, 42);"));
await cek('kazyakin', yz("const l = OYUN.yardim.l.filter(q => q.Y.id === 'kaz'); ilerle(200); const y = l[1]; cek(y.x + 0.9, 0.4, y.z - 0.5, y.x, 0.28, y.z, 42);"));
await cek('kus', () => { const c = OYUN.canli; c.suru.forEach((q, i) => { q.x = -1 + i * 3; q.z = -1 - i; q.t = 999; }); c.kus.forEach((k, i) => { k.hal = 'yer'; k.x = -1.5 + (i % 5) * 0.8; k.z = -0.5 - (i % 3) * 0.7; k.yon = i; }); ilerle(5); const k = c.kus[1]; cek(k.x + 0.45, 0.35, k.z + 0.45, k.x, 0.16, k.z, 36); });
console.log([...new Set(hata)].slice(0, 5).join('\n') || 'hata yok'); await b.close();
