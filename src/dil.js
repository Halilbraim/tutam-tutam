// Dil. Anahtar, Türkçe metnin kendisidir: t('Ödül {}', para) . İngilizcesi ingilizce.js'te; orada yoksa Türkçesi görünür (test/dil.mjs eksikleri yakalar).
import { INGILIZCE } from './ingilizce.js';
const sec = () => { try { const a = JSON.parse(localStorage.getItem('tutam-tutam:ayar') || '{}').dil; if (a === 'tr' || a === 'en') return a; } catch { /* erişim kapalı */ } const n = globalThis.document ? navigator.language || 'tr' : 'tr'; return /^(tr|az)/i.test(n) ? 'tr' : 'en'; };
export const DIL = sec(), EN = DIL === 'en', YER = EN ? 'en-US' : 'tr-TR';
export const eksik = new Set();
export function t(s, ...v) { let m = s; if (EN) { m = INGILIZCE[s]; if (m === undefined) { eksik.add(s); m = s; } } if (!v.length) return m; let i = 0; return m.replace(/\{(\d?)\}/g, (_, n) => v[n === '' ? i++ : +n]); }
export const kucuk = s => s.toLocaleLowerCase(YER), buyuk = s => s.toLocaleUpperCase(YER);
/** İngilizcede çoğul: cog(3, 'sheep', 'sheep') */
export const cog = (n, tek, cok) => (n === 1 ? tek : cok);
if (globalThis.document) document.documentElement.lang = DIL;