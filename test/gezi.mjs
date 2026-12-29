// Baştan sona gezinti: dört sezon, oturma, gol, sezon sonu, telefonda bütün paneller. `node test/gezi.mjs` -> test/cikti/g_*.jpg
import { ac, bekle, kare } from './tarayici.mjs';
const kur = p => p.evaluate(() => { const G = OYUN; G.test = { kayitsiz: 1 }; if (G.kip === 'baslik') G.yeniBasla('orta'); G.elle = true; document.querySelector('#yukleniyor').style.display = 'none'; window.ilerle = (n, d = 1 / 60) => { for (let i = 0; i < n; i++) G.adim(d); G.ciz(); }; ilerle(5); });
const bir = async () => {
  const { b, p, hata } = await ac({ en: 1280, boy: 720 }); await kur(p); const cek = async (ad, f, ...a) => { const s = await p.evaluate(f, ...a); if (s) console.log(ad, s); await bekle(80); await kare(p, 'g_' + ad); };
  await cek('otur', () => { const G = OYUN, o = G.oyuncu, k = G.oturak[0]; o.x = k.x; o.z = k.z + (k.z < 0 ? 1.5 : -1.5); o.yon = k.z < 0 ? 0 : Math.PI; ilerle(3); const e = G.etkiBul(); e?.yap(); ilerle(90); return e?.ad; });
  await cek('kalk', () => { const G = OYUN; G.etkiYap(); ilerle(40); return G.oyuncu.oturan ? 'KALKMADI' : 'kalktı'; });
  await cek('gol', () => { const G = OYUN; G.gol({}, { x: 52, z: 0 }); const o = G.oyuncu; o.x = 40; o.z = 0; o.yon = -Math.PI / 2; o.egim = 0; ilerle(20); });
  await cek('kedi_sev', () => { const G = OYUN, o = G.oyuncu, k = G.canli.kedi; G.saha.sifirla(); G.saha.daire(0, 0, 9, 1); G.D.alet = 0; o.x = 0; o.z = 1.3; o.yon = 0; o.egim = -0.7; Object.assign(k, { x: 0.1, z: 0, hal: 'otur', t: 99, v: 0, yon: Math.PI }); ilerle(50); const e = G.etkiBul(); e?.yap(); ilerle(70); return e?.ad; });
  for (const s of [1, 2, 3, 4]) await cek('sezon' + s, () => { const G = OYUN; G.D.bitti = true; G.kip = 'son'; G.yeniSezon(); const o = G.oyuncu; G.D.sahip = 9; G.D.alet = 8; o.x = -10; o.z = 20; o.yon = -0.6; o.egim = -0.1; G.saha.sifirla(); G.saha.daire(-14, 12, 7, 1); ilerle(60); return G.stad.ad; });
  await cek('son', () => { const G = OYUN; G.D.bitti = false; G.saha.sifirla(); G.saha.daire(0, 0, 200, 0); G.D.alet = 4; ilerle(420); return `${G.kip} ${G.saha.kalan} ${JSON.stringify(G.D.bolum)}`; });
  console.log([...new Set(hata)].filter(h => !/icon from/.test(h)).slice(0, 5).join('\n') || 'hata yok'); await b.close();
};
const iki = async (ad, en, boy) => {
  const { b, p, hata } = await ac({ en, boy, tel: true }); await kur(p); await p.evaluate(() => { const G = OYUN; G.D.para = 3e5; G.D.sahip = 4; G.D.alet = 4; G.D.kupa = 5; G.D.sezon = 2; G.D.yapi = ['kulube']; G.D.gorev = null; ilerle(4); });
  for (const s of ['alet', 'yuk', 'yard', 'stad', 'saha', 'esya', 'kupa']) { const t = await p.evaluate(s => { const G = OYUN; if (G.kip === 'panel') G.don(); G.panelAc(s); ilerle(3); const q = document.querySelector('#icerik'), l = []; for (const e of q.querySelectorAll('*')) if (e.children.length === 0 && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible') l.push(e.textContent.slice(0, 30)); return l.concat(q.scrollWidth > q.clientWidth + 1 ? ['YANA TAŞIYOR'] : []); }, s); if (t.length) console.log(ad, s, t.join(' | ')); await bekle(120); await kare(p, `g_${ad}_${s}`); }
  await p.evaluate(() => { const G = OYUN; G.don(); G.menuAc(); ilerle(2); }); await bekle(120); await kare(p, `g_${ad}_menu`); await p.evaluate(() => { const G = OYUN; G.don(); G.kip = 'son'; document.body.dataset.kip = 'son'; G.ui.son(); ilerle(2); }); await bekle(120); await kare(p, `g_${ad}_son`);
  console.log(ad, [...new Set(hata)].filter(h => !/icon from/.test(h)).slice(0, 5).join('\n') || 'hata yok'); await b.close();
};
await Promise.all([bir(), iki('yatay', 844, 390), iki('dikey', 390, 844)]);
