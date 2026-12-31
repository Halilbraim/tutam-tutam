// Oyunu gerçek kurallarla ilk tutamdan son sezonun bitişine kadar oynar (bot.mjs'nin oyuncusu; ek olarak görevler açık, stadyum yenilenir). Uzun sürer, hepsi.mjs'de yoktur.
// `node test/bastan.mjs [zorluk] [sezon sayısı] [gerçek dakika sınırı]`  → test/cikti/bastan_<zorluk>.json ve kareler
import { readFileSync, writeFileSync } from 'node:fs';
import { ac, kare, CIKTI } from './tarayici.mjs';
const zor = process.argv[2] || 'kolay', sezon = +process.argv[3] || 1, sinir = (+process.argv[4] || 20) * 60e3, { b, p, hata } = await ac({ en: 1280, boy: 720 });
const kaynak = readFileSync(new URL('./bot.mjs', import.meta.url), 'utf8'), bas = kaynak.indexOf('await p.evaluate(`') + 18, alet0 = 0, oran0 = 0, tohum = 0; // eslint-disable-line no-unused-vars
const bot = eval('`' + kaynak.slice(bas, kaynak.indexOf('`);\nlet son')) + '`').replace('G.test = { kayitsiz: 1 }', 'G.test = { kayitsiz: 1, gorev: 1 }').replace('G.basla();', `G.yeniBasla('${zor}', ${sezon});`);
if (!bot.includes(`yeniBasla('${zor}'`) || !bot.includes('gorev: 1')) throw Error('bot.mjs değişmiş');
await p.evaluate('AudioParam.prototype.setTargetAtTime = function () { return this; }'); /* ses durdurulmuşken komutlar birikir, saatler geçtikçe yavaşlatırdı */ await p.evaluate(bot);
await p.evaluate(() => {
  const G = OYUN, L = window.L = { bildir: {}, sira: [], yapi: [], oran: [], sorun: [], bos: 0, dolu: 0, yuru: 0, kesT: 0, aletT: {}, esya: [] }; const eski = G.ui.bildir.bind(G.ui);
  G.ui.bildir = (a, c, ...r) => { const k = String(a).replace(/[\d.,]+/g, '#'); L.bildir[k] = (L.bildir[k] || 0) + 1; if (L.bildir[k] <= 2) L.sira.push([+(G.sure / 60).toFixed(1), a, c]); L.sonB = G.sure; return eski(a, c, ...r); };
  const S0 = m => { if (L.sorun.length < 40) L.sorun.push(`${(G.sure / 60).toFixed(1)} dk s${G.D.sezon} %${(G.saha.oran * 100).toFixed(2)}: ${m}`); };
  window.denetle = () => {
    const D = G.D, S = G.saha; if (!(D.para >= 0) || !isFinite(D.para)) S0('para ' + D.para); if (D.torba > G.torbaBoy() + 1 || D.torba < 0) S0(`torba ${D.torba}/${G.torbaBoy()}`); if (!(D.torbaDeger >= 0)) S0('torbaDeger ' + D.torbaDeger);
    const top = S.bolgeKalan.reduce((a, c) => a + c, 0); if (top !== S.kalan) S0(`bölge toplamı ${top} kalan ${S.kalan}`); if (Math.abs(S.oran - (1 - S.kalan / (S.kalan + S.kesilen))) > 1e-6) S0('oran tutmuyor'); for (const y of G.yardim.l) if (!(y.x === y.x) || Math.abs(y.x) > 60 || Math.abs(y.z) > 39) S0(`yardımcı dışarıda ${y.Y.id} ${y.x} ${y.z}`);
    const o = G.oyuncu; if (Math.abs(o.x) > 66 || Math.abs(o.z) > 46) S0(`oyuncu dışarıda ${o.x} ${o.z}`); if (D.para > (L.enPara || 0)) L.enPara = D.para;
  };
  window.ilerlet = ms => { const t = performance.now(); let n = 0; while (performance.now() - t < ms && !G.D.bitti) {
    const D = G.D, k0 = D.ist.kesilen, to = D.torba; botAdim(1 / 30); if (G.gorev.yuvaBul()) G.gorev.duzelt(G.gorev.yuvaBul()); G.adim(1 / 30); L.aletT[D.alet] = (L.aletT[D.alet] || 0) + 1 / 30; if (D.torba >= G.torbaBoy()) L.dolu += 1 / 30; if (D.torba === to && D.ist.kesilen === k0) L.bos += 1 / 30;
    if (++n % 60 === 0) { denetle(); const y = E.YAPILAR.find(a => !D.yapi.includes(a.id)), af = D.sahip < 9 ? E.aletFiyat(D, D.sahip + 1) : Infinity; if (y && y.fiyat < Math.max(D.para * 0.5, 0) && y.fiyat < af * 0.35 && G.yapiAl(y.id)) L.yapi.push([+(G.sure / 60).toFixed(1), y.ad]); const q = Math.floor(G.saha.oran * 20); if (q !== L.q) { L.q = q; L.oran.push([D.sezon, q * 5, +(G.sure / 60).toFixed(1), D.alet, Math.round(D.para)]); } } }
    return { s: G.sure, o: G.saha.oran, bitti: G.D.bitti, sezon: G.D.sezon, alet: G.D.alet, para: G.D.para, hedef: G.D.hedef, esya: G.D.esya.length, bolge: G.D.bolum.length }; };
});
const t0 = Date.now(); let r, durak = 0, son = -1, kareN = -1; const yaz = async () => { sonY = Date.now(); writeFileSync(`${CIKTI}bastan_${zor}.json`, JSON.stringify({ r, gercek: Math.round((Date.now() - t0) / 1000), hata: hata.filter(h => !/icon from the Manifest/.test(h)).slice(0, 20), gunluk: await p.evaluate('OYUN.gunluk'), enUzun: await p.evaluate('OYUN.enUzun / 60'), donuk: await p.evaluate('[OYUN.donuk || 0, (OYUN.iz || []).slice(0, 12)]'), yuk: await p.evaluate('OYUN.D.yuk'), usta: await p.evaluate('OYUN.D.usta'), ist: await p.evaluate('OYUN.D.ist'), gorevler: await p.evaluate('OYUN.D.gorevler'), sezonlar, L: await p.evaluate('L') }, null, 1)); };
let sonY = Date.now(); const sezonlar = [], cek = async ad => { await p.evaluate('OYUN.ciz()'); await kare(p, `bastan_${zor}_${ad}`); };
for (;;) {
  r = await p.evaluate('ilerlet(2500)'); const k = Math.floor(r.o * 10); if (k !== kareN) { kareN = k; await cek(`s${r.sezon}_${k * 10}`); await yaz(); } else if (Date.now() - sonY > 40000) await yaz();
  if (r.o === son) { if (++durak > 10) { console.log('TAKILDI', JSON.stringify(r)); await cek('takildi'); break; } } else durak = 0; son = r.o;
  if (r.bitti) {
    sezonlar.push([r.sezon, +(r.s / 3600).toFixed(2)]); await p.evaluate('for (let i = 0; i < 400; i++) OYUN.adim(1 / 30)'); await cek(`s${r.sezon}_son`); if (r.sezon >= sezon) break;
    await p.evaluate(() => { document.querySelector('[data-is=sezonAc]').click(); for (const k of ['marka', 'usta', 'derin', 'suru', 'miras']) for (let i = 0; i < 2; i++) document.querySelector(`[data-is=kupa][data-no=${k}]`)?.click(); document.querySelector('#panel [data-is=sezon]').click(); OYUN.ser = null; }); kareN = -1;
  }
  if (Date.now() - t0 > sinir) { console.log('süre doldu', JSON.stringify(r)); break; }
}
await yaz(); console.log(zor, 'bitti', JSON.stringify(r), `gerçek ${Math.round((Date.now() - t0) / 1000)} sn`, 'sezon sonları (saat)', JSON.stringify(sezonlar), 'sorun', (await p.evaluate('L.sorun.length')), 'hata', hata.filter(h => !/icon from the Manifest/.test(h)).length); await b.close();
