// Aletler, geliştirmeler, fiyatlar. Ekran kodu yok; test/ekonomi.mjs bütün oyunu bununla benzetir.

import { t, YER, EN } from './dil.js';

// Zorluk. alan: bir tutamın kapladığı yer (orta = 1); kes: el aletlerinin çapı; mg, mv: makinelerin eni ve hızı; yard: yardımcıların hızı.
// Tutamın fiyatı ve torba alanla ölçeklenir, yani aynı yer biçilince aynı para kazanılır; fark o yeri biçmenin ne kadar sürdüğündedir.
export const ZORLUKLAR = {
  kolay: { id: 'kolay', ad: t('Kolay'), not: t('Kalın tutamlar, geniş aletler. Bir akşamda biter.'), alan: 2.56, kes: 1.24, mg: 1.25, mv: 1.15, yard: 1.5, ilk: 20 },
  orta: { id: 'orta', ad: t('Orta'), not: t('Oyunun asıl hâli. Birkaç akşam sürer.'), alan: 1, kes: 1, mg: 1, mv: 1, yard: 1, ilk: 60 },
  zor: { id: 'zor', ad: t('Zor'), not: t('İncecik tutamlar, dar aletler. Sabır ister.'), alan: 0.25, kes: 0.7, mg: 0.76, mv: 0.82, yard: 0.44, ilk: 150 },
};
export let Z = ZORLUKLAR.orta; // seçili zorluk
export const zorlukSec = ad => { Z = ZORLUKLAR[ad] || ZORLUKLAR.orta; };

const nok = s => (EN ? s : s.replace('.', ',')); // ondalık ayırıcı
export const ond = (v, n = 2) => nok(v.toFixed(n));
// tur: 'nokta' nişan alınan yere, 'yay' öndeki yaya, 'misina' basılı tutunca sürekli, 'makine' yürüdükçe, 'arac' sürerek
export const ALETLER = [
  { id: 'tirnak', ad: t('Tırnak makası'), not: t('Her büyük iş küçük başlar.'), fiyat: 0, tur: 'nokta', r: 0.052, sure: 0.3, goz: 1.12 },
  { id: 'kagit', ad: t('Kâğıt makası'), not: t('İlkokuldan kalma, hâlâ keskin.'), fiyat: 260, tur: 'nokta', r: 0.088, sure: 0.3, goz: 1.18 },
  { id: 'cim', ad: t('Çim makası'), not: t('Sonunda işe uygun bir alet.'), fiyat: 2400, tur: 'nokta', r: 0.145, sure: 0.33, goz: 1.3 },
  { id: 'orak', ad: t('Orak'), not: t('Bilek işi. Önündeki yayı biçer.'), fiyat: 14000, tur: 'yay', r0: 0.85, r1: 1.1, aci: 0.41, sure: 0.6, goz: 1.42 },
  { id: 'tirpan', ad: t('Tırpan'), not: t('Dedenin samanlıktan çıkardığı.'), fiyat: 55000, tur: 'yay', r0: 1.25, r1: 1.7, aci: 0.5, sure: 1.15, goz: 1.7 },
  { id: 'misina', ad: t('Motorlu tırpan'), not: t('Basılı tut, sağa sola gezdir.'), fiyat: 180000, tur: 'misina', r: 0.24, hiz: 270, goz: 1.7 },
  { id: 'itmeli', ad: t('İtmeli biçme makinesi'), not: t('Motoru sensin. Yürümen yeter.'), fiyat: 480000, tur: 'makine', g: 0.2, v: 1.9, on: 1.25, goz: 1.7 },
  { id: 'motorlu', ad: t('Benzinli biçme makinesi'), not: t('Arkasında gerçek saha çizgileri bırakır.'), fiyat: 1100000, tur: 'makine', g: 0.26, v: 2.1, on: 1.35, goz: 1.7 },
  { id: 'traktor', ad: t('Çim traktörü'), not: t('Oturarak çalışma dönemi.'), fiyat: 2600000, tur: 'arac', g: 0.4, v: 2.3, on: 0.35, goz: 1.95 },
  { id: 'bicer', ad: t('Biçerdöver'), not: t('Tarladan stadyuma transfer.'), fiyat: 6500000, tur: 'arac', g: 0.85, v: 2.5, on: 3.2, goz: 3.1 },
];

/** Aletin seçili zorluktaki ölçüleri */
export function aletBilgi(i) {
  const a = ALETLER[i], k = Z.kes; if (Z.id === 'orta') return a; const c = Z._a || (Z._a = []); if (c[i]) return c[i];
  return c[i] = a.tur === 'nokta' ? { ...a, r: a.r * k } : a.tur === 'yay' ? { ...a, aci: a.aci * k, r1: a.r0 + (a.r1 - a.r0) * k } : a.tur === 'misina' ? { ...a, r: a.r * k, hiz: a.hiz * k * k / Z.alan } : { ...a, g: a.g * Z.mg, v: a.v * Z.mv };
}

export const YUKSELTMELER = [
  { id: 'hiz', ad: t('El çabukluğu'), not: t('Bütün aletler daha hızlı çalışır'), enCok: 12, ilk: 18, kat: 2.75, deger: l => 1 + 0.05 * l, yaz: v => t('×{} hız', ond(v)) },
  { id: 'genislik', ad: t('Bileme'), not: t('Her kesim daha geniş alan alır'), enCok: 10, ilk: 40, kat: 3.45, deger: l => 1 + 0.035 * l, yaz: v => t('×{} genişlik', ond(v)) },
  { id: 'torba', ad: t('Çim torbası'), not: t('Satmadan önce daha çok çim taşırsın'), enCok: 18, ilk: 25, kat: 2.12, deger: l => Math.round(70 * 1.8 ** l / 10) * 10, yaz: v => t('{} tutam', sayi(v / Z.alan)) },
  { id: 'fiyat', ad: t('Pazarlık'), not: t('Her tutam daha pahalıya gider'), enCok: 20, ilk: 60, kat: 2.05, deger: l => 1.16 ** l, yaz: v => t('×{} fiyat', ond(v)) },
  { id: 'ayak', ad: t('Krampon'), not: t('Daha hızlı yürür ve koşarsın'), enCok: 8, ilk: 50, kat: 3.3, deger: l => 1 + 0.07 * l, yaz: v => t('×{} yürüyüş', ond(v)) },
  { id: 'altin', ad: t('Sarraf gözü'), not: t('Altın tutamlar daha değerli'), enCok: 8, ilk: 300, kat: 3.4, deger: l => 25 + 15 * l, yaz: v => t('{} kat değer', v) },
  { id: 'ritim', ad: t('Ritim'), not: t('Durmadan kestikçe artan bonusun üst sınırı'), enCok: 8, ilk: 220, kat: 3.6, deger: l => 1.2 + 0.1 * l, yaz: v => t('en çok ×{}', ond(v, 1)) },
  { id: 'nokta', ad: t('Yeni alım makinesi'), not: t('Sahanın öteki kenarlarına da çim alımı kurulur'), enCok: 3, ilk: 9000, kat: 9, deger: l => 1 + l, yaz: v => t('{} makine', v) },
  { id: 'kurye', ad: t('Satış dronu'), not: t('Torba dolunca kendisi gelip satar'), enCok: 5, ilk: 160000, kat: 3.6, deger: l => l ? 16 - 3 * l : 0, yaz: v => v ? t('{} saniyede gelir', v) : t('yok') },
];

export const YARDIMCILAR = [
  { id: 'koyun', ad: t('Koyun'), not: t('Acele etmez ama hiç durmaz'), enCok: 8, ilk: 3200, kat: 2.25, deger: l => l, yaz: v => t('{} koyun', v), hiz: 11, r: 0.16 },
  { id: 'robot', ad: t('Robot biçici'), not: t('Düz çizgi sever'), enCok: 8, ilk: 240000, kat: 2.05, deger: l => l, yaz: v => t('{} robot', v), hiz: 45, r: 0.2 },
  { id: 'ekip', ad: t('Ekip eğitimi'), not: t('Koyunlar ve robotlar hızlanır'), enCok: 8, ilk: 12000, kat: 3.1, deger: l => 1 + 0.2 * l, yaz: v => t('×{} hız', ond(v, 1)) },
];
export const YARDIMCI_PAY = 0.6; // yardımcının kestiği çim aracıya gider, %60'ı sana kalır

// Sezon bitince (saha %100) kazanılan kupalarla alınır, bir daha sıfırlanmaz.
export const KUPALAR = [
  { id: 'miras', ad: t('Miras'), not: t('Sezona parayla başlarsın'), enCok: 5, deger: l => l ? 100 * 8 ** l : 0, yaz: v => `${para(v)}` },
  { id: 'marka', ad: t('Marka değeri'), not: t('Her satış daha kârlı'), enCok: 8, deger: l => 1 + 0.4 * l, yaz: v => t('×{} fiyat', ond(v, 1)) },
  { id: 'usta', ad: t('Usta eli'), not: t('Bütün aletler hızlanır'), enCok: 5, deger: l => 1 + 0.12 * l, yaz: v => t('×{} hız', ond(v)) },
  { id: 'derin', ad: t('Derin cep'), not: t('Torba baştan büyük'), enCok: 5, deger: l => 2 ** l, yaz: v => t('×{} torba', v) },
  { id: 'suru', ad: t('Sadık sürü'), not: t('Koyunlar yeni sezonda da seninle'), enCok: 4, deger: l => l, yaz: v => t('{} koyun', v) },
];
export const KUPA_ODUL = 4;

// Stadyum eski ve bakımsız başlar; bunlar bir kez alınır, sezon değişince de kalır. Her biri satışları %3 artırır.
export const YAPILAR = [
  { id: 'kulube', ad: t('Yedek kulübeleri'), not: t('Pası kazınır, camı silinir, boyası yenilenir'), fiyat: 900 },
  { id: 'bayrak', ad: t('Çatı bayrakları'), not: t('Boş duran 44 direğe takımının bayrağı çekilir'), fiyat: 3500 },
  { id: 'duvar', ad: t('Duvar ve panolar'), not: t('Solmuş duvar boyanır, reklam panoları ışıklanır'), fiyat: 9000 },
  { id: 'alt', ad: t('Alt kat koltukları'), not: t('Kırık koltuklar değişir, hepsi takım rengini alır'), fiyat: 25000 },
  { id: 'fiskiye', ad: t('Fıskiyeler'), not: t('Saha kenarından düzenli aralıklarla sular'), fiyat: 40000 },
  { id: 'isik', ad: t('Işıklar'), not: t('Akşam olunca bütün projektörler sırayla yanar'), fiyat: 90000 },
  { id: 'ust', ad: t('Üst kat koltukları'), not: t('Koltuklardan yazılan yazı yeniden okunur'), fiyat: 150000 },
  { id: 'led', ad: t('Işıklı şerit'), not: t('İki katın arasında dönen yazı'), fiyat: 300000 },
  { id: 'skor', ad: t('Skor tabelaları'), not: t('Dört satırlık sönük tabela gider, renkli ekran gelir'), fiyat: 500000 },
  { id: 'cati', ad: t('Çatı'), not: t('Paslı saclar ve sararmış paneller değişir'), fiyat: 900000 },
];
export const YAPI_PAY = 0.03;

export const SEZONLAR = [
  { ad: t('Yaz'), saat: 'gunduz' }, { ad: t('Sonbahar'), saat: 'aksam' }, { ad: t('Gece maçı'), saat: 'gece' }, { ad: t('Kış'), saat: 'kis' },
];
export const sezonBilgi = n => SEZONLAR[(n - 1) % SEZONLAR.length];
export const sezonDeger = n => 1 + 0.35 * (n - 1);   // çim sezon sezon değerlenir
export const sezonMaliyet = n => 1.6 ** (n - 1);      // aletler de pahalanır

export function yeniOyun() {
  return {
    surum: 1, para: 0, torba: 0, torbaDeger: 0, alet: 0, sahip: 0, yuk: {}, kupa: 0, kupaYuk: {}, sezon: 1,
    zorluk: Z.id, tohum: (Math.random() * 2 ** 31) | 0, bolum: [], esya: [], esyaSezon: [], hedef: 0, ipucu: 0, yapi: [], gorev: null, gorevler: { n: 0, puan: 0 }, usta: {}, gecmis: [], bant: 1,
    ist: { kesilen: 0, kazanc: 0, sure: 0, satis: 0, altin: 0, sezonSure: 0 }, yer: null, son: 0, bitti: false,
  };
}

const bul = id => YUKSELTMELER.find(y => y.id === id) || YARDIMCILAR.find(y => y.id === id);
export const seviye = (D, id) => D.yuk[id] || 0;
export const deger = (D, id) => bul(id).deger(seviye(D, id));
export const kupaDeger = (D, id) => KUPALAR.find(k => k.id === id).deger(D.kupaYuk[id] || 0);
export const yuvarla = v => { if (v < 100) return Math.round(v); const b = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / b) * b; };
export function maliyet(D, id) {
  const y = bul(id), l = seviye(D, id);
  return l >= y.enCok ? Infinity : yuvarla(y.ilk * y.kat ** l * sezonMaliyet(D.sezon));
}
export const aletFiyat = (D, i) => yuvarla(ALETLER[i].fiyat * sezonMaliyet(D.sezon));
export const kupaMaliyet = (D, id) => { const k = KUPALAR.find(a => a.id === id), l = D.kupaYuk[id] || 0; return l >= k.enCok ? Infinity : 1 + l; };

export const torbaBoy = D => Math.round(deger(D, 'torba') * kupaDeger(D, 'derin') * [1, 1, 1, 1, 1, 1, 1.5, 2, 3, 5][D.alet] / Z.alan);
export const carpan = D => Z.alan * deger(D, 'fiyat') * kupaDeger(D, 'marka') * sezonDeger(D.sezon) * (1 + 0.02 * D.esya.length) * (1 + 0.1 * D.bolum.length) * (1 + YAPI_PAY * (D.yapi?.length || 0));
/** Ustalık: bir aletle kesmeye ayrılan süre (sn) arttıkça yalnız o alet hızlanır. Sezon değişince de kalır. */
export const USTA_ESIK = [60, 300, 900, 2100, 4200], USTA_PAY = 0.03;
export const ustalik = (D, i) => { const s = D.usta?.[i] || 0; return USTA_ESIK.filter(e => s >= e).length; };
export const kesHizi = D => deger(D, 'hiz') * kupaDeger(D, 'usta') * (1 + USTA_PAY * ustalik(D, D.alet));

// Türkçe sayı yazımı
const tam = new Intl.NumberFormat(YER, { maximumFractionDigits: 0 });
export function sayi(v) {
  if (v < 1e6) return tam.format(Math.floor(v));
  const [b, ek] = v < 1e9 ? [1e6, EN ? 'M' : ' Mn'] : v < 1e12 ? [1e9, EN ? 'B' : ' Mr'] : [1e12, EN ? 'T' : ' Tn'];
  const x = v / b; return nok(x.toFixed(x < 10 ? 2 : x < 100 ? 1 : 0)) + ek;
}
export const tamSayi = v => tam.format(Math.floor(v));
export const para = v => '₺' + sayi(v);
export function yuzde(o) {
  const p = o * 100, h = o >= 1 ? 0 : p < 0.1 ? 4 : p < 10 ? 3 : 2, k = 10 ** h;
  const y = nok((Math.floor(p * k + 1e-9) / k).toFixed(h)); return EN ? y + '%' : '%' + y;
}
