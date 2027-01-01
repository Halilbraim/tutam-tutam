// Çevre ışığı: yağmur başlayıp biterken, gün dönerken stadyum bembeyaz olmamalı. Işığın fotoğrafında tek bozuk piksel kalmamalı.
// node test/yansima.mjs [ham]   ham: ayıklama kapalı koşar (hatanın kendisini gösterir)
import { ac, oyunaGir, bekle, kare } from './tarayici.mjs';
const ham = process.argv[2] === 'ham', { b, p, hata } = await ac({ en: 960, boy: 540 }); await oyunaGir(p); await bekle(800);
const r = await p.evaluate(async ham => {
  const G = OYUN, H = G.goruntuH, D = G.D.ist; G.test = { kayitsiz: 1 }; if (!G.stad.yansi || !H.aynaT) { G.stad.cevreIste = true; G.ciz(); }
  if (ham) for (const y of [G.stad.yansi, H.aynaT]) { y.m.material.fragmentShader = y.m.material.fragmentShader.replace('if (!iyi)', 'if (false)'); y.m.material.needsUpdate = true; }
  const oku = T => { const n = T.width, a = new Uint16Array(n * n * 4); let s = 0; for (let f = 0; f < 6; f++) { G.r.readRenderTargetPixels(T, 0, 0, n, n, a, f); for (let i = 0; i < a.length; i += 4) if ([0, 1, 2].some(k => (a[i + k] & 0x7c00) === 0x7c00)) s++; } return s; };
  const c = document.createElement('canvas'); c.width = 96; c.height = 54; const x = c.getContext('2d', { willReadFrequently: true }), bak = () => { x.drawImage(G.r.domElement, 0, 0, 96, 54); const d = x.getImageData(0, 0, 96, 54).data; let n = 0, s = 0; for (let i = 0; i < d.length; i += 4) { n += Math.min(d[i], d[i + 1], d[i + 2]) > 245; s += Math.max(d[i], d[i + 1], d[i + 2]) < 3; } return [n / 5184, s / 5184]; };
  let giren = 0, kalan = 0, beyaz = 0, kara = 0, say = 0; const t0 = performance.now();
  for (let k = 0; k < 90 && performance.now() - t0 < 30000; k++) { // yağmur gelir, gider; gün ilerler
    D.sezonSure = (k * 97) % 1500; G.canli.yagIs = k % 30 < 15; G.canli.yagT = 99; G.canli._ht = 0; G.canli.hava(1); G.oyuncu.yon = k; G.adim(1 / 60); G.stad.cevreIste = true; for (let i = 0; i < 3; i++) G.ciz();
    const [bz, kr] = bak(); beyaz = Math.max(beyaz, bz); kara = Math.max(kara, kr); giren += oku(H.aynaT.ham) + oku(G.stad.yansi.ham); kalan += oku(G.stad.yansi.temiz); say++; if (bz > 0.3 && ham) break; if (k % 10 === 9) await new Promise(q => setTimeout(q));
  } return { say, giren, kalan, beyaz: +beyaz.toFixed(3), kara: +kara.toFixed(3) };
}, ham);
console.log(JSON.stringify(r)); if (ham) await kare(p, 'yansima_ham'); await b.close();
const kotu = [r.kalan && 'ışıkta bozuk piksel kaldı', r.beyaz > 0.25 && 'ekran beyazladı', hata.some(h => h.startsWith('SAYFA')) && hata[0]].filter(Boolean); if (kotu.length && !ham) { console.log('HATA', kotu.join(', ')); process.exit(1); } if (!ham) console.log('yansıma temiz');
