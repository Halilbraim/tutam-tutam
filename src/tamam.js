// Tamamlanma: saha, stadyum, kayıp eşyalar, aletler ve başarımlar tek yüzdede. Saha sayfası ve bitiş ekranı gösterir.
import { YAPILAR, ALETLER } from './ekonomi.js';
import { ESYALAR } from './modeller.js';
import { BASARIMLAR } from './basarim.js';
import { t } from './dil.js';

/** { oran, l: [{ ad, var, top, oran }] }; çimin payı yarısıdır */
export function tamamlanma(G) {
  const D = G.D, l = [[t('Çim'), G.saha.oran, 1, 0.5], [t('Stadyum'), D.yapi.length, YAPILAR.length, 0.15], [t('Kayıp eşyalar'), D.esya.length, ESYALAR.length, 0.15], [t('Aletler'), D.sahip + 1, ALETLER.length, 0.1], [t('Başarımlar'), G.basarim.var.size, BASARIMLAR.length, 0.1]].map(([ad, v, top, pay]) => ({ ad, var: v, top, pay, oran: Math.min(1, v / top) }));
  return { l, oran: l.every(q => q.oran >= 1) ? 1 : Math.min(0.999, l.reduce((a, q) => a + q.oran * q.pay, 0)) };
}
