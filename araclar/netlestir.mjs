// Kapak asıllarını büyütür: magaza/kapak_pro/_master_*.png (1344 piksel) -> _buyuk_*.webp (3840). Sonra `node araclar/acilis.mjs`.
// Önce Real-ESRGAN (github.com/xinntao/Real-ESRGAN, ncnn-vulkan sürümü) her aslı 4 kat büyütür: realesrgan-ncnn-vulkan -i <asıl> -o <klasör>/<aynı ad>.png -n realesrgan-x4plus -s 4
// Bu betik sonucu aslına yaklaştırır: renkler asıldan alınır, dokunun bir kısmı geri karışır; eldivende daha çok, çünkü program örgüyü file gibi çizer. `node araclar/netlestir.mjs <klasör> [yatay|dikey|hero]`
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ac } from '../test/tarayici.mjs';
const kok = new URL('../', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'), pro = kok + 'magaza/kapak_pro/', klasor = process.argv[2], { b, p } = await ac({ en: 800, boy: 500, adres: 'about:blank' });
// [ad, en, boy, yeni resmin payı, [aslına yaklaşan elipsler: x, y, yarıçap x, y (en = 1), açı, pay]]
const IS = [['yatay_16x9', 3840, 2160, .88, [[.80, .26, .10, .08, 0, .45], [.893, .165, .085, .078, 0, .10]]], ['dikey_2x3', 1664, 2496, .88, []], ['hero_yazisiz', 3840, 2160, .88, []]];
for (const [ad, en, boy, pay, L] of IS.filter(i => i[0].startsWith(process.argv[3] || ''))) {
  const u = f => 'data:image/png;base64,' + readFileSync(f).toString('base64');
  const d = await p.evaluate(async (A, B, en, boy, pay, L) => {
    const yukle = async s => { const i = new Image(); i.src = s; await i.decode(); return i; }, tuv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return [c, x]; };
    const a = await yukle(A), y = await yukle(B), w = a.width, h = a.height, [, xa] = tuv(w, h), [, xy] = tuv(w, h); xa.drawImage(a, 0, 0); xy.drawImage(y, 0, 0, w, h);
    const da = xa.getImageData(0, 0, w, h), dy = xy.getImageData(0, 0, w, h); for (let i = 0; i < da.data.length; i++) if (i % 4 < 3) dy.data[i] = 128 + da.data[i] - dy.data[i];
    const [cf, xf] = tuv(w, h), [cb, xb] = tuv(w, h); xf.putImageData(dy, 0, 0); xb.drawImage(cf, 0, 0); xb.filter = 'blur(3px)'; xb.drawImage(cf, 0, 0); // renk farkı, yumuşatılmış
    const al = k => { const [, x] = tuv(en, boy); x.drawImage(k, 0, 0, en, boy); return x.getImageData(0, 0, en, boy); }, eski = al(a).data, fark = al(cb).data, [c, x] = tuv(en, boy); x.drawImage(y, 0, 0, en, boy); const yeni = x.getImageData(0, 0, en, boy), v = yeni.data;
    for (let j = 0, i = 0; j < boy; j++) for (let k = 0; k < en; k++, i += 4) {
      let q = pay; for (const [ex, ey, rx, ry, aci, pe] of L) { const dx = k / en - ex, dz = (j / boy - ey) * boy / en, c = Math.cos(aci), s = Math.sin(aci), r = Math.hypot((dx * c + dz * s) / rx, (dz * c - dx * s) / ry), t = Math.max(0, Math.min(1, (1.15 - r) / .45)); q += (pe - q) * t * t * (3 - 2 * t); }
      for (let n = 0; n < 3; n++) v[i + n] = q * (v[i + n] + fark[i + n] - 128) + (1 - q) * eski[i + n];
    }
    x.putImageData(yeni, 0, 0); return c.toDataURL('image/webp', .94);
  }, u(pro + `_master_${ad}.png`), u(join(klasor, `_master_${ad}.png`)), en, boy, pay, L);
  const v = Buffer.from(d.split(',')[1], 'base64'); writeFileSync(pro + `_buyuk_${ad}.webp`, v); console.log(ad, en + 'x' + boy, (v.length / 1024).toFixed(0) + ' KB');
}
await b.close();
