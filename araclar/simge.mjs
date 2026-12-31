// Oyunun simgesi: `node araclar/simge.mjs`. Büyük boylarda logonun kendisi, küçük boylarda (görev çubuğu) logodaki çizgili yeşil S.
// -> masaustu/simge.ico (16-256), masaustu/simge-256.png, public/simge*.png|svg, magaza/simge/. Logo değişince önce araclar/logo.mjs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ac } from '../test/tarayici.mjs';
const kok = new URL('../', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'), b64 = y => readFileSync(kok + y).toString('base64'), { b, p } = await ac({ en: 400, boy: 400, adres: 'about:blank' }); mkdirSync(kok + 'magaza/simge', { recursive: true });
await p.evaluate(async (yazi, logo) => {
  const f = new FontFace('Slab', `url(data:font/woff2;base64,${yazi})`); await f.load(); document.fonts.add(f); const L = new Image(); L.src = 'data:image/png;base64,' + logo; await L.decode();
  const N = 1024, tuval = (n = N) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; };
  /** Zemin: gece mavisi, ortadan aydınlanan, biçilmiş saha gibi hafif çizgili kare */
  const zemin = (x, yuvar) => { x.save(); x.beginPath(); x.roundRect(0, 0, N, N, yuvar); x.clip(); const g = x.createRadialGradient(N / 2, N * .42, 40, N / 2, N / 2, N * .8); g.addColorStop(0, '#1c5a3c'); g.addColorStop(1, '#0a2a26'); x.fillStyle = g; x.fillRect(0, 0, N, N); x.fillStyle = '#ffffff0b'; for (let a = -N; a < N * 1.6; a += 256) { x.beginPath(); x.moveTo(a, N); x.lineTo(a + 128, N); x.lineTo(a + 128 + N * .55, 0); x.lineTo(a + N * .55, 0); x.fill(); } x.restore(); };
  /** Tam logo */
  const tam = yuvar => { const [c, x] = tuval(); zemin(x, yuvar); const en = N * .95, boy = en * L.height / L.width; x.shadowColor = '#000a'; x.shadowBlur = 30; x.shadowOffsetY = 12; x.drawImage(L, (N - en) / 2, (N - boy) / 2, en, boy); return c; };
  /** Logodaki S: koyu gövde, yeşil kalınlık, çizgili yüz, açık kenar */
  const harf = yuvar => {
    const [c, x] = tuval(); zemin(x, yuvar); const px = 1110, X = N / 2, Y = N * .865; x.textAlign = 'center'; x.lineJoin = 'round'; x.font = `${px}px Slab`; const yaz = (f, d = 0) => x[f]('S', X, Y + d);
    x.strokeStyle = '#06181c'; x.lineWidth = 120; for (const d of [0, 20, 40, 54]) yaz('strokeText', d); x.fillStyle = '#1f6420'; for (let d = 50; d > 0; d--) yaz('fillText', d);
    const [f, k] = tuval(); k.textAlign = 'center'; k.lineJoin = 'round'; k.font = x.font; k.fillText('S', X, Y); k.globalCompositeOperation = 'source-atop'; const g = k.createLinearGradient(0, N * .1, 0, Y); g.addColorStop(0, '#93e04e'); g.addColorStop(1, '#46ab31'); k.fillStyle = g; k.fillRect(0, 0, N, N); k.fillStyle = '#0a5a1a66'; for (let a = -N; a < N; a += 340) { k.beginPath(); k.moveTo(a, N); k.lineTo(a + 170, N); k.lineTo(a + 170 + N * .55, 0); k.lineTo(a + N * .55, 0); k.fill(); } k.strokeStyle = '#d3ff9d'; k.lineWidth = 34; k.strokeText('S', X, Y); x.drawImage(f, 0, 0); return c;
  };
  /** Yarı yarıya küçülterek: tek adımda küçülen resim kırçıllı olur */
  window.simge = (tur, n, yuvar, bicim = 'image/png') => { let c = (tur === 'tam' ? tam : harf)(yuvar), m = N; while (m / 2 >= n) { m /= 2; const [y, x] = tuval(m); x.drawImage(c, 0, 0, m, m); c = y; } const [o, x] = tuval(n); x.drawImage(c, 0, 0, n, n); return o.toDataURL(bicim, .95).split(',')[1]; };
}, b64('node_modules/@fontsource/alfa-slab-one/files/alfa-slab-one-latin-400-normal.woff2'), b64('magaza/logo.png'));
const uret = async (...a) => Buffer.from(await p.evaluate((...a) => simge(...a), ...a), 'base64'), yaz = (y, v) => { writeFileSync(kok + y, v); console.log(y, (v.length / 1024).toFixed(1) + ' KB'); };
const BOY = [16, 20, 24, 32, 40, 48, 64, 96, 128, 256], l = []; for (const n of BOY) l.push(await uret(n < 64 ? 'harf' : 'tam', n, 190));
const bas = Buffer.alloc(6 + 16 * l.length); bas.writeUInt16LE(1, 2); bas.writeUInt16LE(l.length, 4); let yer = bas.length; l.forEach((v, i) => { const q = 6 + i * 16; bas[q] = bas[q + 1] = BOY[i] % 256; bas.writeUInt16LE(1, q + 4); bas.writeUInt16LE(32, q + 6); bas.writeUInt32LE(v.length, q + 8); bas.writeUInt32LE(yer, q + 12); yer += v.length; });
yaz('masaustu/simge.ico', Buffer.concat([bas, ...l])); yaz('masaustu/simge-256.png', l.at(-1)); yaz('public/simge-192.png', await uret('tam', 192, 0)); yaz('public/simge-512.png', await uret('tam', 512, 0)); yaz('public/simge.svg', Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><image width="96" height="96" href="data:image/png;base64,${(await uret('harf', 96, 190)).toString('base64')}"/></svg>\n`));
yaz('magaza/simge/kisayol_256.png', l.at(-1)); yaz('magaza/simge/uygulama_184.jpg', await uret('tam', 184, 0, 'image/jpeg'));
await p.setViewport({ width: 900, height: 300 }); await p.setContent(`<body style="margin:0;background:#1f1f1f;display:flex;gap:14px;align-items:center;padding:14px">` + l.map((v, i) => `<img width="${BOY[i]}" height="${BOY[i]}" src="data:image/png;base64,${v.toString('base64')}">`).join('')); await p.screenshot({ path: kok + 'test/cikti/simge.png' }); await b.close();
