// Karakter: kendi gözünden aşağı ve arkaya bakınca, bir de dışarıdan. node test/kisi.mjs [alet no, ör. 6,7,8,9] [goz|dis|yuru] [görünüş json] -> test/cikti/kisi_*.jpg
import { ac, kare, bekle } from './tarayici.mjs';
const { b, p, hata } = await ac({ en: 960, boy: 600 }), alet = (process.argv[2] || '9,10,11,12,13,14,15').split(',').map(Number), tur = process.argv[3] || '', gor = process.argv[4] ? JSON.parse(process.argv[4]) : null, AD = ['tirnak', 'kagit', 'cim', 'cit', 'akulu', 'orak', 'tirpan', 'budayici', 'misina', 'itmeli', 'motorlu', 'silindirli', 'sifir', 'traktor', 'kanatli', 'bicer'], kareler = [];
await p.evaluate(() => {
  const G = OYUN; G.test = { kayitsiz: 1 }; G.yeniBasla('orta'); document.querySelector('#hud').style.opacity = 0; const S = G.saha; S.sifirla(); S.daire(0, 0, 16, 2); G.elle = true; const o = G.oyuncu, eski = o.guncelle;
  window.sec = (i, ic, vz = 0) => { o.guncelle = eski; G.ayar.aracKam = ic ? 'ic' : 'dis'; G.D.sahip = 15; G.D.alet = i; o.x = 0; o.z = 4; o.yon = o.govde = 0; o.vx = o.vz = 0; for (let k = 0; k < 60; k++) G.adim(1 / 60); };
  window.goz = (yon, egim) => { o.guncelle = eski; o.yon = yon; o.egim = egim; o.vx = o.vz = 0; const g = o.govde; for (let k = 0; k < 24; k++) { o.govde = G.alet.a.tur === 'arac' ? g : o.govde; G.adim(1 / 60); } for (let k = 0; k < 14; k++) G.ciz(); };
  window.dis = (kx, ky, kz, hx, hy, hz, v = 0, n = 40, f = 40) => { const k = G.kam; o.x = 0; o.z = 4; o.guncelle = d => { o.vx = 0; o.vz = -v; o.hiz = v; o.z -= v * d; G.kamUzak = true; }; for (let i = 0; i < n; i++) { G.adim(1 / 60); G.kamUzak = true; G.alet.kisiGoster(0); if (i > n - 14) { k.fov = f; k.updateProjectionMatrix(); k.position.set(o.x + kx, ky, o.z + kz); k.lookAt(o.x + hx, hy, o.z + hz); G.ciz(); } } };
});
if (gor) await p.evaluate(g => { window.GOR = g; }, gor);
const cek = async ad => { await bekle(40); await kare(p, `kisi_${ad}`); kareler.push(`kisi_${ad}`); };
for (const i of alet) {
  await p.evaluate(i => { sec(i, true); if (window.GOR) OYUN.alet.m.kisi?.giydir({ ...OYUN.alet.m.kisi.gor, ...GOR }); }, i); const arac = i > 11, y = i === 15 ? 1.25 : i === 14 ? 0.2 : i === 13 ? 0.02 : 0;
  if (!tur || tur === 'goz') for (const [n, yon, egim] of [['on', 0, -0.55], ['asagi', 0, -1.4], ['yan', 0.9, -1.0], ...(arac ? [['arka', 2.6, -0.8]] : [])]) { await p.evaluate((a, e) => goz(a, e), yon, egim); await cek(`${AD[i]}_${n}`); }
  if (!tur || tur === 'dis') for (const [n, ...a] of arac ? [['disyan', 2.6, 1.5 + y, -0.6, 0, 1.15 + y, 0.1], ['dison', 1.2, 1.7 + y, -3.0, 0, 1.15 + y, 0]] : [['disyan', 2.9, 1.2, -0.2, 0, 0.9, -0.1, 1.9, 53], ['dison', 1.1, 1.5, -2.9, 0, 0.95, 0, 0]]) { await p.evaluate((...a) => dis(...a), ...a); await cek(`${AD[i]}_${n}`); }
  if (tur === 'yuru') for (let k = 0; k < 8; k++) { await p.evaluate((k, v) => dis(2.9, 1.0, 0, 0, 0.8, 0, v, 60 + k * 5), k, +process.argv[5] || 1.9); await cek(`${AD[i]}_yuru${k}`); }
}
console.log(kareler.join(' ')); console.log([...new Set(hata)].slice(0, 6).join('\n') || 'hata yok'); await b.close();
