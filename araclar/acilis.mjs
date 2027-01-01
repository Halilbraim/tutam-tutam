// Kapak resimlerini yerlerine koyar: `node araclar/acilis.mjs`. Asıllar magaza/kapak_pro/ içindedir (Antigravity ile üretildi; _buyuk_ olanları araclar/netlestir.mjs büyütür).
// -> src/acilis_*.webp (açılış ve yükleme ekranı), public/kapak.jpg (paylaşım), magaza/kapak/ (Steam boyları). Logo ayrı: araclar/logo.mjs
import { copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { ac } from '../test/tarayici.mjs';
const kok = new URL('../', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'), pro = kok + 'magaza/kapak_pro/', { b, p } = await ac({ en: 800, boy: 500, adres: 'about:blank' });
/** Kaynağı en × boy'a kırparak sığdırır */
const cevir = async (k, y, en, boy, tur, q) => { const d = await p.evaluate(async (u, en, boy, tur, q) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'), o = Math.max(en / i.width, boy / i.height); c.width = en; c.height = boy; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, (en - i.width * o) / 2, (boy - i.height * o) / 2, i.width * o, i.height * o); return c.toDataURL(tur, q); }, `data:image/${k.split('.').pop()};base64,` + readFileSync(pro + k).toString('base64'), en, boy, tur, q); const v = Buffer.from(d.split(',')[1], 'base64'); writeFileSync(kok + y, v); console.log(y, (v.length / 1024).toFixed(0) + ' KB'); };
await cevir('_buyuk_yatay_16x9.webp', 'src/acilis_yatay.webp', 2560, 1440, 'image/webp', 0.93);
await cevir('_buyuk_dikey_2x3.webp', 'src/acilis_dikey.webp', 1248, 1872, 'image/webp', 0.92);
await cevir('_buyuk_hero_yazisiz.webp', 'src/acilis_genis.webp', 2560, 1440, 'image/webp', 0.93);
await cevir('_buyuk_yatay_16x9.webp', 'public/kapak.jpg', 1280, 720, 'image/jpeg', 0.86);
for (const f of readdirSync(pro).filter(f => /^[^_].*\.png$/.test(f))) { copyFileSync(pro + f, kok + 'magaza/kapak/' + f); console.log('magaza/kapak/' + f); } await b.close();
