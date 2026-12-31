// Dev bez pankartlar. node test/tifo.mjs [takım no'ları, ör. 0,1,2] -> test/cikti/tifo_<takım>_<resim>.jpg
import { ac, kare, bekle } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 1200, boy: 600 }), k = [];
for (const t of (process.argv[2] || '0,1,2').split(',').map(Number)) for (const no of [0, 1]) {
  await p.evaluate((t, no) => { const G = OYUN; G.test = { kayitsiz: 1 }; G.elle = true; if (!G.basladi) G.yeniBasla('orta'); if (G.stad.takim !== t) { G.D.takim = t; G.stad.renk(t); } document.querySelector('#kapak')?.remove(); G.alet.el.visible = false; document.querySelector('#hud').style.opacity = 0; const s = G.stad; s.tifoAc(no); s.tifo.no = no; s.tifo.k = 0.9; s.tifo.hedef = 1; s.tifo.sonra = -1; G.oyuncu.guncelle = () => { G.kam.position.set(0, 2.2, 6); G.kam.rotation.set(0.10, Math.PI, 0); }; for (let i = 0; i < 20; i++) { G.adim(1 / 60); G.ciz(); } }, t, no); await bekle(60); await kare(p, `tifo_${t}_${no}`); k.push(`tifo_${t}_${no}`);
}
if (k.length) console.log(k.join(' ')); console.log([...new Set(hata)].slice(0, 5).join('\n') || 'hata yok'); await b.close();
