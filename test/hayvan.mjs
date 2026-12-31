// Hayvanlar çok yakından: kedi yüzü, koyun bacakları, kuşlar. node test/hayvan.mjs
import { ac, kare, bekle } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1280, boy: 720 });
await p.evaluate(() => { const G = OYUN; G.test = { kayitsiz: 1 }; G.yeniBasla('orta'); document.querySelector('#yukleniyor').style.display = 'none'; document.querySelector('#hud').style.opacity = 0; G.elle = true; const S = G.saha; S.sifirla(); S.daire(0, 0, 20, 2); G.D.yuk.koyun = 2; for (let i = 0; i < 400; i++) G.adim(1 / 60);
  window.cek = (kx, ky, kz, hx, hy, hz, fov) => { G.alet.el.visible = false; const k = G.kam; k.fov = fov; k.updateProjectionMatrix(); k.position.set(kx, ky, kz); k.lookAt(hx, hy, hz); for (let i = 0; i < 16; i++) G.ciz(); };
  window.ilerle = n => { for (let i = 0; i < n; i++) { const o = G.oyuncu, [x, z] = [o.x, o.z]; G.adim(1 / 60); o.x = x; o.z = z; } }; });
const cek = async (ad, f) => { await p.evaluate(f); await bekle(200); await kare(p, 'h_' + ad); };
await cek('kedi', () => { const k = OYUN.canli.kedi, o = OYUN.oyuncu; Object.assign(k, { x: 2, z: 2, hal: 'otur', t: 99, yon: 2.6, v: 0 }); o.x = 3.2; o.z = 4.2; ilerle(60); cek(2.42, 0.56, 2.72, 2.05, 0.46, 2.10, 30); });
await cek('kediyan', () => cek(2.85, 0.50, 2.0, 2.05, 0.42, 2.08, 32));
await cek('koyun', () => { const y = OYUN.yardim.l[0]; y.x = 6; y.z = 0; ilerle(20); y.m.uzaklik?.(1); cek(y.x + 1.3, 0.5, y.z + 0.9, y.x, 0.32, y.z, 40); });
await cek('koyunbas', () => { const y = OYUN.yardim.l[0]; cek(y.x + 0.6, 0.75, y.z - 1.7, y.x, 0.5, y.z - 0.3, 40); });
await cek('kus', () => { const c = OYUN.canli; c.suru.forEach((q, i) => { q.x = -1 + i * 3; q.z = -1 - i; q.t = 999; }); c.kus.forEach((k, i) => { k.hal = 'yer'; k.x = -1.5 + (i % 5) * 0.8; k.z = -0.5 - (i % 3) * 0.7; k.yon = i; }); ilerle(5); const k = c.kus[1]; cek(k.x + 0.45, 0.35, k.z + 0.45, k.x, 0.16, k.z, 36); });
console.log([...new Set(hata)].slice(0, 5).join('\n') || 'hata yok'); await b.close();
