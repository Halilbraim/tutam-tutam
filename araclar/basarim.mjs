// Steam başarım simgeleri ve çeviri tablosu: `node araclar/basarim.mjs` (npm run dev açıkken; adres ADRES ile değişir).
// magaza/basarim/<API adı>_ACHIEVED.png ve _UNACHIEVED.png (256x256, Steamworks'ün toplu yükleme adları), achievements-localization.csv (yüklerken başına "<App ID>-" eklenir), magaza/simge/ altında uygulama simgeleri.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ac, bekle } from '../test/tarayici.mjs';
const kok = new URL('../', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'), yer = kok + 'magaza/basarim/', sim = kok + 'magaza/simge/'; mkdirSync(yer, { recursive: true }); mkdirSync(sim, { recursive: true });
/** Çizgi simge yerine oyundaki modelin resmi, ya da simgenin köşesine sayı */
const MODEL = { ILK_KESIM: 0, ORAK: 3, MOTOR: 5, TRAKTOR: 8, BICERDOVER: 9, SURU: 'koyun', ROBOT: 'robot' }, SAYI = { ALTIN_YUZ: '100', MILYON: '1M', ON_MILYON: '10M', GOL_OTUZ: '30', DORT_MEVSIM: '4', ESYA_HEPSI: '16', USTA: '5', YARI: '½', SURU: '8' };
const { b, p, hata } = await ac({ en: 1280, boy: 720 }); await p.evaluate(() => { OYUN.test = { kayitsiz: 1 }; OYUN.yeniBasla('orta'); }); await bekle(800);
const L = await p.evaluate(async MODEL => {
  const [{ BASARIMLAR }, { simge }, { resim }, E, I] = await Promise.all(['basarim', 'simge', 'resim', 'ekonomi', 'ingilizce'].map(f => import(`/src/${f}.js`))), S = Object.values(I).find(v => v && typeof v === 'object');
  return BASARIMLAR.map(q => { const m = MODEL[q.id]; return { id: q.id, tr: [q.ad, q.not], en: [S[q.ad], S[q.not]], svg: simge(q.simge), resim: m === undefined ? '' : resim(OYUN, typeof m === 'number' ? E.ALETLER[m].id : m) }; });
}, MODEL);
for (const q of L) if (!q.en[0] || !q.en[1]) throw new Error('İngilizcesi yok: ' + q.id);
const yazi = readFileSync(kok + 'node_modules/@fontsource/alfa-slab-one/files/alfa-slab-one-latin-400-normal.woff2').toString('base64'), s = await b.newPage(); await s.setViewport({ width: 256, height: 256 });
for (const q of L) for (const acik of [true, false]) {
  await s.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${yazi})}*{margin:0;box-sizing:border-box}body{width:256px;height:256px;position:relative;overflow:hidden;background:radial-gradient(circle at 50% 38%,#3f9a35,#14521f 72%,#0b3414)}.r{position:absolute;inset:0;width:256px;height:256px;object-fit:cover}.r.sig{object-fit:contain}body:has(.sig){background:#4a5a51}
    svg{position:absolute;left:44px;top:44px;width:168px;height:168px;fill:none;stroke:#ffd257;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 5px 5px #0008)}b{position:absolute;right:16px;bottom:14px;padding:3px 13px 6px;border-radius:12px;background:#f5b80c;color:#14261a;font:400 42px/1.05 A}.k{position:absolute;inset:0;border:9px solid #f5b80c}${acik ? '' : 'html{filter:grayscale(1) brightness(.55) contrast(.9)}'}</style>
    ${q.resim ? `<img class="r${['ORAK', 'MOTOR'].includes(q.id) ? ' sig' : ''}" src="${q.resim}">` : q.svg}${SAYI[q.id] ? `<b>${SAYI[q.id]}</b>` : ''}<div class="k"></div>`); await s.evaluate(() => Promise.all([document.fonts.load('20px A'), ...[...document.images].map(i => i.decode())]));
  await s.screenshot({ path: `${yer}${q.id}_${acik ? '' : 'UN'}ACHIEVED.png` });
}
const h = v => `"${String(v).replace(/"/g, '""')}"`; writeFileSync(yer + 'achievements-localization.csv', ['api_name,field,english,turkish', ...L.flatMap(q => ['name', 'description'].map((a, i) => [q.id, a, h(q.en[i]), h(q.tr[i])].join(',')))].join('\n') + '\n');
// uygulama simgeleri: 184 JPG (App Icon) ve 256 PNG (Shortcut Icon)
for (const [n, tur] of [[184, 'jpeg'], [256, 'png']]) { await s.setViewport({ width: n, height: n }); await s.setContent(`<style>*{margin:0}html{background:#0f3d1b}svg{display:block;width:${n}px;height:${n}px}</style>` + readFileSync(kok + 'public/simge.svg', 'utf8')); await s.screenshot({ path: `${sim}${tur === 'png' ? 'kisayol_256.png' : 'uygulama_184.jpg'}`, type: tur, ...(tur === 'jpeg' ? { quality: 95 } : {}) }); }
await s.setViewport({ width: 1080, height: 1090 }); await s.setContent(`<style>*{margin:0}body{background:#222;display:flex;flex-wrap:wrap;gap:6px;padding:6px}img{width:128px;height:128px}</style>` + [...L.flatMap(q => ['', 'UN'].map(k => yer + q.id + '_' + k + 'ACHIEVED.png')), sim + 'uygulama_184.jpg', sim + 'kisayol_256.png'].map(f => `<img src="data:image/png;base64,${readFileSync(f).toString('base64')}">`).join('')); await s.screenshot({ path: kok + 'test/cikti/basarimlar.jpg', type: 'jpeg', quality: 88 });
await b.close(); console.log(L.length, 'başarım', hata);
