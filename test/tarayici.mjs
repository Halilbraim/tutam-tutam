// Ortak test yardımcıları: Chrome'u ekran kartıyla açar, oyunu yükler, kare alır.
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'node:fs';
export const ADRES = process.env.ADRES || 'http://127.0.0.1:5198/';
export const CIKTI = new URL('./cikti/', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'); mkdirSync(CIKTI, { recursive: true });
export async function ac({ en = 1600, boy = 900, tel = false, adres = ADRES, ek = [] } = {}) {
  const b = await puppeteer.launch({ protocolTimeout: 120000, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--force_high_performance_gpu', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', ...ek] });
  const s = await sayfa(b, { en, boy, tel, adres }); return { b, ...s };
}
export async function sayfa(b, { en = 1600, boy = 900, tel = false, adres = ADRES } = {}) {
  const p = await b.newPage(), hata = []; await p.setViewport({ width: en, height: boy, deviceScaleFactor: tel ? 2 : 1, isMobile: tel, hasTouch: tel });
  p.on('pageerror', e => hata.push('SAYFA: ' + e.message)); p.on('console', m => { if (['error', 'warn'].includes(m.type())) hata.push(m.type() + ': ' + m.text().slice(0, 1800)); });
  await p.evaluateOnNewDocument(() => Object.defineProperty(navigator, 'language', { get: () => 'tr-TR' })); await p.goto(adres, { waitUntil: 'domcontentloaded' }); if (adres === 'about:blank') return { p, hata }; try { await p.waitForFunction('window.OYUN?.hazir', { timeout: 40000 }); } catch (e) { hata.push('AÇILMADI: ' + e.message); }
  return { p, hata };
}
/** Başlıktan oyuna: takım, zorluk, tünel yürüyüşünü atla */
export async function oyunaGir(p, tel = false) {
  const bas = s => tel ? p.tap(s) : p.click(s); await bas('[data-is=takim][data-no="0"]'); await bas('[data-is=zorluk][data-no=orta]'); await p.waitForFunction("OYUN.kip === 'giris'", { timeout: 8000, polling: 50 }); await bekle(600);
  const v = p.viewport(); if (tel) await p.touchscreen.tap(v.width / 2, v.height / 2); else await p.mouse.click(v.width / 2, v.height / 2); await p.waitForFunction("OYUN.kip === 'oyun'", { timeout: 8000, polling: 50 });
}
export const bekle = ms => new Promise(r => setTimeout(r, ms));
export const kare = (p, ad, tur = 'jpeg') => p.screenshot({ path: `${CIKTI}${ad}.${tur === 'png' ? 'png' : 'jpg'}`, type: tur, ...(tur === 'jpeg' ? { quality: 86 } : {}) });
