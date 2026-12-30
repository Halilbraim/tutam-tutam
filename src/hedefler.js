// Sıradaki hedefler: oyuncuya hep bir sonraki adımı gösterir. `say` [şimdi, gereken] döndürür.
import { TOPLAM } from './saha.js';
import { ALETLER, seviye, Z } from './ekonomi.js';
import { t, EN } from './dil.js';
const alet = (i, ad, odul) => ({ ad: t('{} al', EN ? ALETLER[i].ad.toLowerCase() : ad), say: D => [Math.min(D.sahip, i), i, 1], odul });
const oran = (p, odul) => ({ ad: EN ? `Cut ${p}% of the pitch` : `Sahanın %${String(p).replace('.', ',')}'${{ 0.05: 'ini', 1: 'ini', 5: 'ini', 10: 'unu', 25: 'ini', 50: 'sini', 75: 'ini', 90: 'ını', 100: 'ünü' }[p]} biç`, say: (D, S) => [S.kesilen, Math.ceil(TOPLAM * p / 100)], odul });
export const HEDEFLER = [
  { get ad() { return t('Çime bak, basılı tut ve {} tutam kes', Z.ilk); }, say: (D, S) => [S.kesilen, Z.ilk], odul: 15 },
  { ad: t('Torbanı alım makinesinin teknesine boşalt (sarı halka)'), say: D => [D.ist.sezonSatis || 0, 1], odul: 20 },
  { ad: t('Dükkândan ilk geliştirmeni al'), say: D => [Object.values(D.yuk).reduce((a, b) => a + b, 0), 1], odul: 25 },
  alet(1, 'Kâğıt makası', 60), oran(0.05, 200),
  { ad: t('Parlayan altın tutamlardan birini kes'), say: D => [D.ist.sezonAltin || 0, 1], odul: 300 },
  alet(2, 'Çim makası', 500), { ad: t('Bir koyun al'), say: D => [seviye(D, 'koyun'), 1], odul: 1000 }, alet(3, 'Orak', 2500),
  { ad: t('Çimin altında kaybolmuş bir eşya bul'), say: D => [D.esyaSezon.length, 1], odul: 4000 },
  oran(1, 5000), alet(4, 'Tırpan', 10000), alet(5, 'Motorlu tırpan', 30000), oran(5, 40000),
  { ad: t('Bir bölgeyi tamamen bitir (orta yuvarlak en küçüğü)'), say: (D, S) => [Math.max(...S.bolgeTop.map((t, b) => 1 - S.bolgeKalan[b] / t)) * 100 | 0, 100], odul: 120000 },
  alet(6, 'İtmeli biçme makinesi', 60000), oran(10, 90000), { ad: t('Bir robot biçici al'), say: D => [seviye(D, 'robot'), 1], odul: 100000 },
  alet(7, 'Benzinli biçme makinesi', 150000), oran(25, 250000), alet(8, 'Çim traktörü', 400000), oran(50, 800000),
  { ad: t('Dört bölgeyi bitir'), say: D => [D.bolum.length, 4], odul: 1000000 }, alet(9, 'Biçerdöver', 1000000), oran(75, 1500000), oran(90, 2500000), oran(100, 5000000),
];
