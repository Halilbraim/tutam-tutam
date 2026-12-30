// Oyunun logosu: üst satır uzamış çim, alt satır biçilmiş; son harfin yarısına daha sıra gelmemiş. `node araclar/logo.mjs` -> src/logo.webp, magaza/logo.png
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ac } from '../test/tarayici.mjs';
const kok = new URL('../', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'); mkdirSync(kok + 'magaza', { recursive: true });
const { b, p } = await ac({ en: 800, boy: 500, adres: 'about:blank' }), yazi = readFileSync(kok + 'src/yazi/tutam-genis.woff2').toString('base64');
const u = await p.evaluate(async yazi => {
  const f = new FontFace('G', `url(data:font/woff2;base64,${yazi})`, { weight: '600 900' }); await f.load(); document.fonts.add(f);
  let t = 7; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
  const W = 2000, Hh = 1000, px = 440, satir = [455, 880], yeni = () => { const c = document.createElement('canvas'); c.width = W; c.height = Hh; const x = c.getContext('2d', { willReadFrequently: true }); x.font = `900 ${px}px G`; x.textAlign = 'center'; x.letterSpacing = '-8px'; return [c, x]; };
  const [c, x] = yeni(), [, m] = yeni(); m.fillStyle = '#fff'; for (const y of satir) m.fillText('TUTAM', W / 2, y); const M = m.getImageData(0, 0, W, Hh).data, ic = (a, b) => a >= 0 && b >= 0 && a < W && b < Hh && M[((b | 0) * W + (a | 0)) * 4 + 3] > 128;
  const en = m.measureText('TUTAM').width, sol = W / 2 - en / 2, kesik = sol + en * 0.875; // alt satırda biçilmiş kısmın sonu
  x.lineJoin = 'round'; x.strokeStyle = '#0e1a0c'; x.lineWidth = 46; for (const y of satir) x.strokeText('TUTAM', W / 2, y); x.fillStyle = '#20340f'; for (const y of satir) x.fillText('TUTAM', W / 2, y);
  const sap = (a, b, boy, eg, k, renk) => { x.strokeStyle = renk; x.lineWidth = k; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + eg * 0.25, b - boy * 0.6, a + eg, b - boy); x.stroke(); };
  x.lineCap = 'round'; const n = []; for (let i = 0; i < 150000; i++) { const a = sol + r() * en, s = r() < 0.5 ? 0 : 1, b = satir[s] - r() * px * 0.75; if (ic(a, b)) n.push([a, b, s]); } n.sort((p, q) => p[1] - q[1]);
  for (const [a, b, s] of n) {
    const uzun = s === 0 || a > kesik + Math.sin(b * 0.05) * 9, q = r();
    if (uzun) { if (q > 0.62) continue; const ust = !ic(a, b - 34), boy = 24 + r() * 34 + (ust ? r() * 34 : 0), z = r(), h = 62 + z * 22 - (r() < 0.12 ? 16 : 0); sap(a, b, boy, (r() - 0.42) * 30, 3 + r() * 2.6, `hsl(${h} ${58 + r() * 18}% ${19 + z * 27 + (ust ? 11 : 0)}%)`); }
    else { const serit = Math.floor((a - sol + (880 - b) * 0.32) / 88) % 2, z = r(); if (!ic(a, b - 9)) continue; sap(a, b, 7 + r() * 6, (r() - 0.5) * 5, 3.4, `hsl(${98 + z * 14} ${50 + z * 12}% ${(serit ? 44 : 33) + z * 9}%)`); }
  }
  // biçilen yerin sınırında uçuşan kırpıntılar
  for (let i = 0; i < 46; i++) { const a = kesik - 40 + (r() - 0.5) * 260, b = 560 + r() * 330, g = r() * 6.3, k = 8 + r() * 12; x.strokeStyle = `hsl(${66 + r() * 30} 66% ${42 + r() * 16}%)`; x.lineWidth = 4; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(g) * k, b + Math.sin(g) * k); x.stroke(); }
  // kenar boşluğunu kırp
  const D = x.getImageData(0, 0, W, Hh).data; let x0 = W, x1 = 0, y0 = Hh, y1 = 0; for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) if (D[(j * W + i) * 4 + 3] > 8) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
  const kes = (en, tur, q) => { const o = document.createElement('canvas'); o.width = en; o.height = Math.round(en * (y1 - y0) / (x1 - x0)); const k = o.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(c, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, o.width, o.height); return o.toDataURL(tur, q); }; return [kes(1000, 'image/webp', 0.82), kes(x1 - x0 + 1, 'image/png')];
}, yazi);
const yaz = (y, d) => { const v = Buffer.from(d.split(',')[1], 'base64'); writeFileSync(kok + y, v); console.log(y, (v.length / 1024).toFixed(0) + ' KB'); }; yaz('src/logo.webp', u[0]); yaz('magaza/logo.png', u[1]); await b.close();
