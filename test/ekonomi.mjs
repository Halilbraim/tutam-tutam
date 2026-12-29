// Bütün bir sezonu saniye saniye benzetir: alet ne zaman alınıyor, saha ne zaman bitiyor?
import * as E from '../src/ekonomi.js';
import { TOPLAM, boyutKur } from '../src/saha.js';

const SINIR = { kolay: [30, 60], orta: [55, 110], zor: [110, 220] };
export function benzet(D = E.yeniOyun(), yaz = false, verim = [0.5, 0.72]) {
  let kesilen = 0, t = 0, sonAlim = 0, enUzunAra = 0, alimlar = 0;
  const olay = [];
  D.para += E.kupaDeger(D, 'miras');
  while (kesilen < TOPLAM && t < 3600 * 12) {
    const a = E.aletBilgi(D.alet), sik = 400 / E.Z.alan, g = E.deger(D, 'genislik'), h = E.kesHizi(D), makine = a.tur === 'makine' || a.tur === 'arac';
    let hc; // hücre / sn
    if (a.tur === 'nokta') hc = Math.PI * (a.r * g) ** 2 * sik / a.sure * h;
    else if (a.tur === 'yay') hc = a.aci * g * ((a.r0 + (a.r1 - a.r0) * g) ** 2 - a.r0 ** 2) * sik / a.sure * h;
    else if (a.tur === 'misina') hc = a.hiz * h * g;
    else hc = 2 * a.g * g * a.v * h * sik;
    hc *= makine ? verim[1] : verim[0];
    // sonlara doğru parçalar dağılır, verim düşer
    hc *= 1 - 0.55 * Math.max(0, kesilen / TOPLAM - 0.85) / 0.15;
    const boy = E.torbaBoy(D), dolma = boy / hc;
    const uzak = Math.min(46, 4 + Math.sqrt(kesilen * E.Z.alan * 0.0025)) / Math.sqrt(E.deger(D, 'nokta'));
    const v = makine ? a.v * h * 1.0 : 4.6 * E.deger(D, 'ayak');
    const kurye = E.deger(D, 'kurye');
    const yol = kurye ? Math.min(kurye, 2 * uzak / v) : 2 * uzak / v;
    const oran = dolma / (dolma + yol);
    const yard = (E.seviye(D, 'koyun') * E.YARDIMCILAR[0].hiz + E.seviye(D, 'robot') * E.YARDIMCILAR[1].hiz) * E.deger(D, 'ekip') * 0.8 * E.Z.yard / E.Z.alan;
    const birim = E.carpan(D) * (1 + (E.deger(D, 'ritim') - 1) * 0.6) * (1 + 0.0022 * (E.deger(D, 'altin') - 1));
    kesilen += hc * oran + yard; D.para += (hc * oran + yard * E.YARDIMCI_PAY) * birim; t++;
    const gelir = (hc * oran + yard * E.YARDIMCI_PAY) * birim;
    // Alışveriş: sıradaki alet 4 dakikadan yakınsa biriktir, değilse en ucuz işe yarar geliştirme
    for (let n = 0; n < 4; n++) {
      const s = D.sahip + 1, af = s < E.ALETLER.length ? E.aletFiyat(D, s) : Infinity;
      if (D.para >= af) { D.para -= af; D.sahip = D.alet = s; olay.push([t, E.ALETLER[s].ad, kesilen / TOPLAM]); enUzunAra = Math.max(enUzunAra, t - sonAlim); sonAlim = t; alimlar++; continue; }
      const ids = [...E.YUKSELTMELER, ...E.YARDIMCILAR].map(y => y.id).filter(i => i !== 'ekip' || E.seviye(D, 'koyun') > 1);
      const id = ids.sort((x, y) => E.maliyet(D, x) - E.maliyet(D, y))[0], m = E.maliyet(D, id);
      if (D.para >= m && (m < af * 0.22 || m < gelir * 12)) { D.para -= m; D.yuk[id] = E.seviye(D, id) + 1; enUzunAra = Math.max(enUzunAra, t - sonAlim); sonAlim = t; alimlar++; continue; }
      break;
    }
    if (kesilen / TOPLAM < 0.95) { /* sayaç yalnız asıl oyun içinde anlamlı */ }
  }
  if (yaz) {
    for (const [s, ad, o] of olay) console.log(`${(s / 60).toFixed(1).padStart(6)} dk  ${ad.padEnd(26)} saha ${E.yuzde(o)}`);
    console.log(`bitiş ${(t / 60).toFixed(0)} dk, ${alimlar} alım, iki alım arası en uzun ${(enUzunAra / 60).toFixed(1)} dk, geliştirmeler`, JSON.stringify(D.yuk));
  }
  return { t, olay, D };
}

if (process.argv[1].endsWith('ekonomi.mjs')) for (const z of ['kolay', 'orta', 'zor']) {
  boyutKur(z); E.zorlukSec(z); console.log(`=== ${z}: ${TOPLAM} tutam\n--- 1. sezon`); const a = benzet(undefined, true);
  console.log('--- 2. sezon (4 kupa)'); const D = E.yeniOyun(); D.sezon = 2; D.kupaYuk = { miras: 1, marka: 1, usta: 1, suru: 1 }; D.yuk.koyun = 1; D.esya = Array(12).fill(0);
  const b = benzet(D, true);
  const dk = a.t / 60;
  const [en, cok] = SINIR[z]; if (dk < en || dk > cok) { console.error(`${z}: 1. sezon kusursuz oyunla ${en}–${cok} dk olmalı`); process.exit(1); }
  if (a.olay.length !== E.ALETLER.length - 1) { console.error('bütün aletler alınamadı'); process.exit(1); }
}
