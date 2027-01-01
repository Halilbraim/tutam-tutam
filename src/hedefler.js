// Sıradaki hedefler: oyuncuya hep bir sonraki adımı gösterir. `say` [şimdi, gereken] döndürür, `sekme` karta tıklayınca açılan dükkân sayfasıdır (yoksa Saha).
import { TUTAM } from './saha.js';
import { ALETLER, NO, YAPILAR, seviye, Z } from './ekonomi.js';
import { t, EN } from './dil.js';
const alet = (id, odul, yeni) => { const i = NO[id], ad = ALETLER[i].ad; return { ad: t('{} al', EN ? ad.toLowerCase() : ad), say: D => [Math.min(D.sahip, i), i, 1], odul, sekme: 'alet', yeni }; };
/** Yüzdenin son okunan rakamına göre iyelik eki */
const EK = { 1: 'ini', 2: 'sini', 3: 'ünü', 4: 'ünü', 5: 'ini', 6: 'sını', 7: 'sini', 8: 'ini', 9: 'unu', 10: 'unu', 20: 'sini', 30: 'unu', 40: 'ını', 50: 'sini', 60: 'ını', 70: 'ini', 80: 'ini', 90: 'ını', 100: 'ünü' }, ek = p => { const n = Number.isInteger(p) ? p : +String(p).split('.')[1]; return EK[n] || EK[n % 10] || EK[n]; };
const oran = (p, odul, yeni) => ({ ad: EN ? `Cut ${p}% of the pitch` : `Sahanın %${String(p).replace('.', ',')}'${ek(p)} biç`, say: (D, S) => [S.kesilen, Math.ceil(TUTAM * p / 100)], odul, yeni });
const bolge = (n, ad, odul) => ({ ad, bolge: true, say: D => [D.bolum.length, n], odul }), yapi = (n, odul) => ({ ad: t('Stadyumun {} yerini yenile', n), say: D => [Math.min(D.yapi.length, YAPILAR.length), n], odul, sekme: 'stad' });
const KISA = [
  { get ad() { return t('Çime bak, basılı tut ve {} tutam kes', Z.ilk); }, say: (D, S) => [S.kesilen, Z.ilk], odul: 15 },
  { ad: t('Sarı halkaya gir, torbandaki çimi sat'), say: D => [D.ist.sezonSatis || 0, 1], odul: 20 },
  { ad: t('Dükkândan ilk geliştirmeni al'), say: D => [Object.values(D.yuk).reduce((a, b) => a + b, 0), 1], odul: 25, sekme: 'yuk' },
  alet('kagit', 60), oran(0.05, 200),
  { ad: t('Parlayan altın tutamlardan birini kes'), say: D => [D.ist.sezonAltin || 0, 1], odul: 300 },
  alet('cim', 500), { ad: t('Bir koyun al'), say: D => [seviye(D, 'koyun'), 1], odul: 1000, sekme: 'yard' }, alet('orak', 2500),
  { ad: t('Çimin altında kaybolmuş bir eşya bul'), say: D => [D.esyaSezon.length, 1], odul: 4000, sekme: 'esya' },
  oran(1, 5000), alet('tirpan', 10000), alet('misina', 30000), oran(5, 40000),
  { ad: t('Bir bölgeyi bitir, en küçüğü orta yuvarlak'), bolge: true, say: (D, S) => [Math.max(...S.bolgeTop.map((t, b) => 1 - S.bolgeKalan[b] / t)) * 100 | 0, 100, 2], odul: 120000 },
  alet('itmeli', 60000), oran(10, 90000), { ad: t('Bir robot biçici al'), say: D => [seviye(D, 'robot'), 1], odul: 100000, sekme: 'yard' },
  alet('motorlu', 150000), oran(25, 250000), alet('traktor', 400000), oran(50, 800000),
  bolge(4, t('Dört bölgeyi bitir'), 1000000), alet('bicer', 1000000), oran(75, 1500000), oran(90, 2500000), oran(100, 5000000),
];
/** Kat kat çimin uzun oyunu: aynı yol, daha sık duraklar. Kayıtta sıra numarası durur: 2.4'ten sonra araya eklenen `yeni`dir, eski kayıt onları atlayarak sayar (hedefYeri) */
const UZUN = [
  ...KISA.slice(0, 3), alet('kagit', 40), oran(0.05, 150), KISA[5], oran(0.1, 300), alet('cim', 400), oran(0.3, 700), KISA[7], oran(0.5, 1200), alet('cit', 1000, 1), alet('akulu', 1200, 1), alet('orak', 1500), oran(1, 2500), KISA[9], yapi(1, 2000),
  oran(2, 4000), alet('tirpan', 5000), oran(3, 7000), oran(4, 10000), { ad: t('Bir keçi al'), say: D => [seviye(D, 'keci'), 1], odul: 12000, sekme: 'yard', yeni: 1 }, alet('budayici', 12000, 1), alet('misina', 15000), oran(6, 15000), yapi(3, 15000), oran(8, 20000), oran(10, 25000), alet('itmeli', 30000), { ad: t('Kaz sürüsünü sahaya getir'), say: D => [seviye(D, 'kaz'), 1], odul: 30000, sekme: 'yard', yeni: 1 },
  oran(12, 30000), oran(13.5, 35000, 1), { ...KISA[14], odul: 50000 }, oran(15, 40000), oran(17, 45000, 1), { ...KISA[17], odul: 40000 }, alet('motorlu', 60000), oran(20, 60000), oran(22.5, 65000, 1), alet('silindirli', 70000, 1), oran(25, 80000), alet('sifir', 90000, 1), alet('traktor', 100000), yapi(6, 100000), oran(30, 100000), oran(35, 120000, 1), bolge(2, t('İki bölgeyi bitir'), 150000), alet('kanatli', 150000, 1), oran(40, 150000), alet('bicer', 200000),
  oran(50, 250000), bolge(4, t('Dört bölgeyi bitir'), 300000), oran(60, 300000), oran(70, 350000), oran(75, 400000), oran(80, 450000), yapi(10, 300000), bolge(6, t('Altı bölgeyi bitir'), 500000), oran(90, 600000), oran(95, 700000), oran(100, 1000000),
];
/** On aletli sürümün hedef numarasının bugünkü yeri */
export function hedefYeri(n) { let i = 0; for (; i < UZUN.length; i++) if (!UZUN[i].yeni && n-- <= 0) break; return i; }
/** 2.3 ve öncesinin ileri sezondaki kayıtları: aletler çoktan alınmış, hedefler yalnız sahayla ilgili */
const SONRAKI = [oran(1, 20000), oran(5, 60000), { ad: t('Çimin altında kaybolmuş bir eşya bul'), say: D => [D.esyaSezon.length, 1], odul: 40000, sekme: 'esya' }, oran(10, 100000), { ...KISA[14], odul: 150000 }, oran(20, 150000), oran(30, 200000), bolge(2, t('İki bölgeyi bitir'), 200000), oran(40, 250000), oran(50, 300000), bolge(4, t('Dört bölgeyi bitir'), 350000), oran(60, 350000), oran(75, 450000), bolge(6, t('Altı bölgeyi bitir'), 500000), oran(90, 600000), oran(100, 1000000)];
export const hedefler = D => D.surekli ? SONRAKI : D.kat > 1 ? UZUN : KISA;
