// Yazı tiplerini oyunun kullandığı harflere indirger: node_modules/@fontsource* -> src/yazi/*.woff2 + src/yazi/yazi.css
// Arayüz Barlow ailesidir: Yayin (metin), Yayin Etiket (düğme, ad, küçük sayı), Yayin Skor (eğik dar: iri sayı ve başlık). Stadyumun içindeki yazılar Archivo'dur (Tutam Dar, Tutam Genis); reklam panolarının her biri kendi yazı tipini kullanır.
import subsetFont from 'subset-font';
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MARKALAR } from '../src/reklam.js';
import { INGILIZCE } from '../src/ingilizce.js';
const kok = fileURLToPath(new URL('../', import.meta.url)), cik = kok + 'src/yazi/'; rmSync(cik, { recursive: true, force: true }); mkdirSync(cik, { recursive: true });
const EK = 'ğĞİşŞ₺', TEMEL = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + 'çÇıöÖüÜâÂîÎûÛéÉ·×—–‘’“”…→°%₺'; let css = '/* otomatik üretildi: node araclar/yazitipi.mjs */\n', toplam = 0;
const aralik = m => [...new Set(m)].map(c => 'U+' + c.codePointAt(0).toString(16)).join(', ');
async function ekle(aile, dosyalar, metin, eksen, agirlik = '400', tur = 'normal') {
  for (const [i, f] of dosyalar.entries()) {
    const harf = [...new Set(metin)].filter(c => EK.includes(c) === (i === 1)).join(''); if (!harf) continue;
    const b = await subsetFont(readFileSync(kok + 'node_modules/' + f), harf, { targetFormat: 'woff2', ...(eksen ? { variationAxes: eksen } : {}) }), ad = `${aile.toLowerCase().replace(/ /g, '-')}${/^Yayin/.test(aile) ? '-' + agirlik : ''}${i ? '-ek' : ''}.woff2`; toplam += b.length; writeFileSync(cik + ad, b);
    css += `@font-face { font-family: "${aile}"; src: url(./${ad}) format("woff2"); font-weight: ${agirlik}; font-style: ${tur}; font-display: block; unicode-range: ${aralik(harf)}; }\n`;
  }
}
const A = ['latin', 'latin-ext'].map(k => `@fontsource-variable/archivo/files/archivo-${k}-standard-normal.woff2`);
const barlow = (ad, tur) => ['latin', 'latin-ext'].map(k => `@fontsource/${ad}/files/${ad}-${k}-${tur}.woff2`);
for (const w of [500, 600, 700]) await ekle('Yayin', barlow('barlow', w + '-normal'), TEMEL + EK, null, String(w));
for (const w of [600, 700]) await ekle('Yayin Etiket', barlow('barlow-semi-condensed', w + '-normal'), TEMEL + EK, null, String(w));
await ekle('Yayin Skor', barlow('barlow-condensed', '800-italic'), TEMEL + EK, null, '800');
await ekle('Tutam Dar', A, TEMEL + EK, { wdth: 78, wght: { min: 500, max: 900 } }, '500 900');
await ekle('Tutam Genis', A, TEMEL + EK, { wdth: 122, wght: { min: 600, max: 900 } }, '600 900');
// pano yazı tipleri: yalnız o panolarda geçen harfler
const P = { Lobster: 'lobster', Righteous: 'righteous', 'DM Serif Display': 'dm-serif-display', 'Russo One': 'russo-one', 'Alfa Slab One': 'alfa-slab-one', 'Racing Sans One': 'racing-sans-one', 'Kaushan Script': 'kaushan-script', 'Saira Extra Condensed': 'saira-extra-condensed' };
for (const [aile, ad] of Object.entries(P)) { const l = MARKALAR.filter(m => m.f === aile); if (!l.length) continue; const agir = ad.startsWith('saira') ? 800 : 400, italik = ad.startsWith('dm') ? 'italic' : 'normal'; await ekle(aile, ['latin', 'latin-ext'].map(k => `@fontsource/${ad}/files/${ad}-${k}-${agir}-${italik}.woff2`), l.map(m => m.ad + INGILIZCE[m.ad]).join('') + ' ', null, String(agir), italik); }
writeFileSync(cik + 'yazi.css', css); console.log(`yazı tipleri ${(toplam / 1024).toFixed(0)} KB`);
