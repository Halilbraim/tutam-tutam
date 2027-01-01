// Bütün bir oyunu benzetir: alet ne zaman alınıyor, saha ne zaman bitiyor?
import * as E from '../src/ekonomi.js';
import { TUTAM, boyutKur } from '../src/saha.js';
import { hedefler } from '../src/hedefler.js';

// Sahanın süresi (saat). Eski kayıtların temposu dakikayla
const SINIR = { kolay: [4, 5.5], orta: [5.5, 7.5], zor: [8.5, 13] }, ESKI = { kolay: [30, 60], orta: [55, 110], zor: [110, 220] };
/** Gerçek oyuncu ıskalar, döner, bakınır: elindeki gücün bu kadarını kullanır (ölçen: node test/bot.mjs, bastan.mjs) */
const VERIM = { nokta: 0.42, yay: 0.45, misina: 0.65, makine: 0.55, arac: 0.55 }, VERIM1 = { nokta: 0.5, yay: 0.5, misina: 0.5, makine: 0.72, arac: 0.72 };
export function benzet(D = E.yeniOyun(), yaz = false, verim = E.Z.kat > 1 ? VERIM : VERIM1) {
  let kesilen = 0, t = 0, sonAlim = 0, enUzunAra = 0, alimlar = 0, yk = 0, araYer = 0, sonOlay = 0, bos = 0, bosYer = 0; const oldu = () => { if (t - sonOlay > bos) { bos = t - sonOlay; bosYer = kesilen / TUTAM; } sonOlay = t; }, olay = [], kat = E.Z.kat, adim = kat > 1 ? 4 : 1;
  while (kesilen < TUTAM && t < 3600 * 400) {
    const a = E.aletBilgi(D.alet), h = E.kesHizi(D), makine = a.tur === 'makine' || a.tur === 'arac';
    const hc = E.guc(D) * verim[a.tur] * (1 - 0.55 * Math.max(0, kesilen / TUTAM - 0.85) / 0.15); // sonlara doğru parçalar dağılır, verim düşer
    D.usta[D.alet] = (D.usta[D.alet] || 0) + adim * (makine ? 0.9 : 0.6);
    const dolma = E.torbaBoy(D) / hc, uzak = Math.min(46, 4 + Math.sqrt(kesilen * E.Z.alan * 0.0025)) / Math.sqrt(E.deger(D, 'nokta')), v = a.tur === 'arac' ? 5 * (0.5 + 0.5 * h) : makine ? 3.3 * E.deger(D, 'ayak') : 4.6 * E.deger(D, 'ayak'), kurye = E.deger(D, 'kurye');
    const yol = kurye ? Math.min(kurye, 2 * uzak / v) : 2 * uzak / v, oran = dolma / (dolma + yol);
    const yard = E.YARDIMCILAR.reduce((n, y) => n + (y.hiz ? E.seviye(D, y.id) * (y.adet || 1) * y.hiz : 0), 0) * E.deger(D, 'ekip') * 0.8 * E.Z.yard / (kat > 1 ? 1 : E.Z.alan);
    const birim = E.carpan(D) * (1 + (E.deger(D, 'ritim') - 1) * 0.6) * (1 + 0.0022 * (E.deger(D, 'altin') - 1));
    kesilen += (hc * oran + yard) * adim; yk += yard * adim; const gelir = (hc * oran + yard * E.YARDIMCI_PAY) * birim; D.para += gelir * adim; t += adim;
    // Hedef ödülleri. Bölgeler kabaca sahayla birlikte biter, satış ve altın hemen olur.
    if (kat > 1) {
      while (D.bolum.length < 8 && kesilen / TUTAM > [0.13, 0.27, 0.41, 0.55, 0.7, 0.82, 0.92, 0.99][D.bolum.length]) D.bolum.push(D.bolum.length); const biten = D.bolum.length;
      D.ist.sezonSatis = D.ist.sezonAltin = 1; if (kesilen > TUTAM * 0.008) D.esyaSezon = [1]; const S = { kesilen, oran: kesilen / TUTAM, bolgeTop: Array(8).fill(1), bolgeKalan: Array.from({ length: 8 }, (_, i) => i < biten ? 0 : 1) };
      for (let h; (h = hedefler(D)[D.hedef]);) { const [x, y] = h.say(D, S); if (x < y) break; D.para += h.odul * E.sezonDeger(D.sezon) * E.sezonMaliyet(D.sezon); D.hedef++; oldu(); }
      for (const y of E.YAPILAR) if (!D.yapi.includes(y.id) && D.para > y.fiyat && y.fiyat < gelir * 900) { D.para -= y.fiyat; D.yapi.push(y.id); oldu(); }
    }
    // Alışveriş: sıradaki alete az kaldıysa biriktir, değilse en ucuz geliştirme
    for (let n = 0; n < 4; n++) {
      const s = D.sahip + 1, af = s < E.ALETLER.length ? E.aletFiyat(D, s) : Infinity, al = () => { if (t - sonAlim > enUzunAra) { enUzunAra = t - sonAlim; araYer = kesilen / TUTAM; } sonAlim = t; alimlar++; oldu(); };
      if (D.para >= af) { D.para -= af; D.sahip = D.alet = s; olay.push([t, E.ALETLER[s].ad, kesilen / TUTAM]); al(); continue; }
      const id = [...E.YUKSELTMELER, ...E.YARDIMCILAR].map(y => y.id).filter(i => i !== 'ekip' || E.seviye(D, 'koyun') > 1).sort((x, y) => E.maliyet(D, x) - E.maliyet(D, y))[0], m = E.maliyet(D, id);
      if (D.para >= m && (m < af * 0.22 || m < gelir * 12)) { D.para -= m; D.yuk[id] = E.seviye(D, id) + 1; al(); continue; }
      break;
    }
  }
  if (yaz) {
    const s = v => v < 3600 ? `${(v / 60).toFixed(1).padStart(6)} dk` : `${(v / 3600).toFixed(1).padStart(6)} sa`;
    for (const [z, ad, o] of olay) console.log(`${s(z)}  ${ad.padEnd(26)} saha ${E.yuzde(o)}`);
    console.log(`bitiş ${s(t)}, ${alimlar} alım, iki alım arası en uzun ${(enUzunAra / 60).toFixed(1)} dk (saha ${E.yuzde(araYer)}), hiçbir şey olmadan en uzun ${(bos / 60).toFixed(1)} dk (saha ${E.yuzde(bosYer)}), yardımcıların payı %${(yk / TUTAM * 100).toFixed(0)}, kalan para ${E.para(D.para)}, son güç ${E.sayi(E.guc(D))}/sn, hedef ${D.hedef}, yapı ${D.yapi.length}, geliştirmeler`, JSON.stringify(D.yuk));
  }
  return { t, olay, D, bos };
}

if (process.argv[1].endsWith('ekonomi.mjs')) for (const z of ['kolay', 'orta', 'zor']) {
  boyutKur(z, E.ZORLUKLAR[z].kat); E.zorlukSec(z); console.log(`=== ${z}: ${E.tamSayi(TUTAM)} tutam`); const a = benzet(E.yeniOyun(), true), top = a.t / 3600;
  {
    const [en, cok] = SINIR[z]; if (top < en || top > cok) { console.error(`${z}: saha ${en}–${cok} saat sürmeli, ${top.toFixed(1)}`); process.exitCode = 1; }
    const bd = a.olay.at(-1)?.[2]; if (!(bd > 0.4 && bd < 0.65)) { console.error(`biçerdöver sahanın %${(bd * 100).toFixed(0)}'inde geldi, oyuna yayılmalı`); process.exitCode = 1; }
    if (a.bos > (z === 'zor' ? 2000 : 1200)) { console.error(`oyuncu ${(a.bos / 60).toFixed(0)} dk ne ödül ne alışveriş görüyor`); process.exitCode = 1; }
    if (a.D.yapi.length !== E.YAPILAR.length) { console.error('saha bitmeden stadyumun hepsi yenilenemiyor'); process.exitCode = 1; } // çim bitince para da biter
    if (a.olay.length !== E.ALETLER.length - 1) { console.error('bütün aletler alınamadı'); process.exitCode = 1; }
  }
  boyutKur(z); E.zorlukSec(z, 1); const e = benzet().t / 60, [en, cok] = ESKI[z]; console.log(`eski kayıt temposu ${e.toFixed(0)} dk`); if (e < en || e > cok) { console.error(`${z}: eski tempo ${en}–${cok} dk olmalı`); process.exitCode = 1; }
}
