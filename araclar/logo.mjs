// Oyunun logosu: beyaz, çizgili yeşil, kurdelede altın. `node araclar/logo.mjs` -> src/logo.webp, magaza/logo.png, magaza/kapak/kitaplik_logo_1280.png. Başka bir ad denemek için: `node araclar/logo.mjs SATIR SATIR … dosya` -> magaza/dosya.png
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ac } from '../test/tarayici.mjs';
const kok = new URL('../', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'); mkdirSync(kok + 'magaza/kapak', { recursive: true });
const arg = process.argv.slice(2), dosya = arg.pop(), AD = dosya ? arg : ['STADIUM', 'SNIP', 'SIMULATOR'], { b, p } = await ac({ en: 800, boy: 500, adres: 'about:blank' });
const yazi = ['node_modules/@fontsource/alfa-slab-one/files/alfa-slab-one-latin-400-normal.woff2', 'src/yazi/tutam-genis.woff2'].map(y => readFileSync(kok + y).toString('base64'));
const u = await p.evaluate(async (yazi, AD) => {
  for (const [i, ad] of ['Slab', 'G'].entries()) { const f = new FontFace(ad, `url(data:font/woff2;base64,${yazi[i]})`, i ? { weight: '600 900' } : {}); await f.load(); document.fonts.add(f); }
  const W = 2200, H = 1500, KOYU = '#0b2530', c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.textAlign = 'center'; x.lineJoin = 'round';
  const kurdele = AD.length > 2 ? AD.at(-1) : null, ust = kurdele ? AD.slice(0, -1) : AD, S = []; let y = 90;
  // satırlar: punto genişliğe göre, ikinci satır daha iri
  ust.forEach((a, i) => { x.font = '100px Slab'; x.letterSpacing = '4px'; const px = Math.min(i ? 520 : 400, (i ? 1500 : 1880) / x.measureText(a).width * 100); y += px * 0.74 + (i ? 74 : 0); S.push({ a, px, y, i }); });
  const yaz = (s, f, dy = 0) => { x.font = `${s.px}px Slab`; x.letterSpacing = `${s.px * 0.02}px`; x[f](s.a, W / 2, s.y + dy); };
  x.strokeStyle = x.fillStyle = KOYU; for (const d of [0, 14, 28, 40]) for (const s of S) { x.lineWidth = 84; yaz(s, 'strokeText', d); } // ortak koyu gövde
  for (const s of S) { x.font = `${s.px}px Slab`; const g = x.measureText(s.a).width; x.fillRect(W / 2 - g / 2 + 30, s.y - s.px * 0.66, g - 60, s.px * 0.6); } if (kurdele) x.fillRect(W / 2 - 560, S.at(-1).y - 60, 1120, 120); // harf aralarında delik kalmasın
  const alt = S.at(-1), ky = alt.y + 62, kh = 210, kg = 1240;
  if (kurdele) {
    const uc = (s, d, renk) => { const a = W / 2 + s * (kg / 2 - 70), b = W / 2 + s * (kg / 2 + 170); x.beginPath(); x.moveTo(a, ky + 58); x.lineTo(b, ky + 58); x.lineTo(b - s * 66, ky + 58 + kh / 2); x.lineTo(b, ky + 58 + kh); x.lineTo(a, ky + 58 + kh); x.closePath(); if (d) { x.lineWidth = d; x.strokeStyle = renk; x.stroke(); } else { x.fillStyle = renk; x.fill(); } };
    const govde = k => { x.beginPath(); x.rect(W / 2 - kg / 2 - k, ky - k, kg + 2 * k, kh + 2 * k); };
    for (const s of [-1, 1]) uc(s, 40, KOYU); govde(20); x.fillStyle = KOYU; x.fill(); for (const s of [-1, 1]) { uc(s, 0, '#0c4a34'); uc(s, 7, '#d9b65a'); }
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(W / 2 + s * kg / 2, ky + kh); x.lineTo(W / 2 + s * (kg / 2 - 70), ky + kh); x.lineTo(W / 2 + s * (kg / 2 - 70), ky + kh + 58); x.closePath(); x.fillStyle = '#052a1e'; x.fill(); }
    const g = x.createLinearGradient(0, ky, 0, ky + kh); g.addColorStop(0, '#17714d'); g.addColorStop(1, '#0d5238'); govde(0); x.fillStyle = g; x.fill(); x.fillStyle = '#e3c26a'; for (const q of [14, kh - 20]) x.fillRect(W / 2 - kg / 2, ky + q, kg, 6);
    x.font = '900 100px G'; x.letterSpacing = '3px'; const px = Math.min(160, (kg - 130) / x.measureText(kurdele).width * 100); x.font = `900 ${px}px G`; const ty = ky + kh / 2 + px * 0.35, q = x.createLinearGradient(0, ty - px * 0.7, 0, ty); q.addColorStop(0, '#fff3b8'); q.addColorStop(0.5, '#ffd45e'); q.addColorStop(1, '#e79f2a'); x.lineWidth = 16; x.strokeStyle = '#06281d'; x.strokeText(kurdele, W / 2, ty + 5); x.fillStyle = q; x.fillText(kurdele, W / 2, ty);
  }
  for (const s of S) {
    const yesil = s.i > 0, tepe = s.y - s.px * 0.74;
    x.fillStyle = yesil ? '#1f6420' : '#9c8866'; for (let d = 22; d > 0; d--) yaz(s, 'fillText', d); // kalınlık
    // yüz ayrı tuvalde boyanır, renkler harfin dışına taşmaz
    const f = document.createElement('canvas'); f.width = W; f.height = H; const k = f.getContext('2d'); k.textAlign = 'center'; k.lineJoin = 'round'; k.font = `${s.px}px Slab`; k.letterSpacing = `${s.px * 0.02}px`; k.fillText(s.a, W / 2, s.y); k.globalCompositeOperation = 'source-atop';
    const g = k.createLinearGradient(0, tepe, 0, s.y); (yesil ? [[0, '#7fd243'], [1, '#3f9d2c']] : [[0, '#ffffff'], [0.52, '#ffffff'], [0.53, '#ece6da'], [1, '#d9cfbd']]).forEach(q => g.addColorStop(...q)); k.fillStyle = g; k.fillRect(0, 0, W, H);
    if (yesil) { k.fillStyle = '#0a5a1a55'; for (let a = -H; a < W; a += 176) { k.beginPath(); k.moveTo(a, H); k.lineTo(a + 88, H); k.lineTo(a + 88 + H * 0.55, 0); k.lineTo(a + H * 0.55, 0); k.fill(); } }
    k.strokeStyle = yesil ? '#b4f07a' : '#ffffff'; k.lineWidth = 14; k.strokeText(s.a, W / 2, s.y); x.drawImage(f, 0, 0);
  }
  // kenar boşluğunu kırp
  const D = x.getImageData(0, 0, W, H).data; let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (D[(j * W + i) * 4 + 3] > 8) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
  const kes = (en, tur, q) => { const o = document.createElement('canvas'); o.width = en; o.height = Math.round(en * (y1 - y0) / (x1 - x0)); const k = o.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(c, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, o.width, o.height); return o.toDataURL(tur, q); }; return [kes(1000, 'image/webp', 0.88), kes(x1 - x0 + 1, 'image/png'), kes(1280, 'image/png')];
}, yazi, AD);
const yaz = (y, d) => { const v = Buffer.from(d.split(',')[1], 'base64'); writeFileSync(kok + y, v); console.log(y, (v.length / 1024).toFixed(0) + ' KB'); }; if (dosya) yaz(`magaza/${dosya}.png`, u[1]); else { yaz('src/logo.webp', u[0]); yaz('magaza/logo.png', u[1]); yaz('magaza/kapak/kitaplik_logo_1280.png', u[2]); } await b.close();
