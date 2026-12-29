// Kayıp eşyalar: 16 modeli biçilmiş çimin üstünde yakından gösterir. `node test/esya.mjs`
import { ac, kare } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1280, boy: 720 });
await p.evaluate(() => {
  const G = OYUN; G.test = { kayitsiz: 1 }; G.yeniBasla('orta'); document.querySelector('#hud').style.opacity = 0; const S = G.saha; S.sifirla(); S.daire(0, 0, 10, 2); G.elle = true; for (let i = 0; i < 30; i++) G.adim(1 / 60);
  G.oyuncu.x = 6; G.oyuncu.z = 6; G.alet.el.visible = false; G.esyalar.forEach((e, i) => { e.g.visible = true; e.p.visible = false; e.g.rotation.y = i === 12 ? 0 : 0.5; e.g.position.set((i % 4 - 1.5) * 0.62, 0.02, (Math.floor(i / 4) - 1.5) * 0.62); });
  window.bak = (x, y, z, hx, hz, f) => { const k = G.kam; k.fov = f; k.updateProjectionMatrix(); k.position.set(x, y, z); k.lookAt(hx, 0.08, hz); for (let i = 0; i < 24; i++) G.ciz(); };
});
for (let i = 0; i < 4; i++) { await p.evaluate(i => { const z = (i - 1.5) * 0.62; bak(0, 0.75, z + 1.15, 0, z, 62); }, i); await kare(p, 'k_' + i); }
console.log([...new Set(hata)].slice(0, 5).join('\n') || 'hata yok'); await b.close();