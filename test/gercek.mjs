// Oyunu gerçek bir laptoptaki gibi ölçer: 1920x1080 ekran, %125 ölçek, istenen ekran kartı.
// node test/gercek.mjs <kart: intel|nvidia|secim> <kademe[@basamak],...> [sn] [adres]
// secim: tarayıcının kendi seçtiği kart. İki kartlı laptoplarda Chrome tümleşik kartı seçer, hız orada ölçülmeli.
import puppeteer from 'puppeteer-core';
const [kart = 'secim', kad = '0,1,2', sn = '5', adres = 'http://127.0.0.1:5198/'] = process.argv.slice(2);
const ek = { nvidia: ['--force_high_performance_gpu'], intel: ['--force_low_power_gpu'], secim: [] }[kart];
const b = await puppeteer.launch({ protocolTimeout: 120000, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', '--use-angle=d3d11', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--disable-frame-rate-limit', '--disable-gpu-vsync', ...ek] });
const p = await b.newPage(); await p.setViewport({ width: 1536, height: 776, deviceScaleFactor: 1.25 }); const hata = []; p.on('pageerror', e => hata.push(e.message));
await p.goto(adres, { waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.OYUN?.hazir', { timeout: 60000 });
console.log(kart, await p.evaluate(() => { const g = OYUN.r.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return JSON.stringify({ kart: g.getParameter(x.UNMASKED_RENDERER_WEBGL), otoSecim: OYUN.kademe, olcum: OYUN.olcum }); }));
for (const k of kad.split(',')) { const s = await p.evaluate(async (k, sn) => { let bs; const G = OYUN; G.test = { kayitsiz: 1 }; [k, bs] = k.split('@'); G.ayar.gor = k; G.goruntu(); G.bas = +(bs || 0); G.goruntu(); if (G.kip === 'baslik') { G.yeniBasla('orta'); G.D.sahip = 15; G.D.alet = 6; } G.oyuncu.x = -10; G.oyuncu.z = 5; G.elle = false;
  const gl = G.r.getContext(), px = new Uint8Array(4), f = []; let o = 0; await new Promise(r => { const bas = performance.now(); const d = () => { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const n = performance.now(); if (o && n - bas > 900) f.push(n - o); o = n; G.oyuncu.yon += 0.006; G.oyuncu.egim = -.22; G.girdi.tus = { KeyW: 1 }; n - bas < sn * 1000 ? requestAnimationFrame(d) : r(); }; requestAnimationFrame(d); });
  const l = f.sort((a, c) => a - c), q = z => l[Math.floor(z * (l.length - 1))]; return `kademe ${k}  tampon ${G.r.domElement.width}x${G.r.domElement.height}  ic ${G.goruntuH.w}x${G.goruntuH.h}  orta ${q(.5).toFixed(1)} ms (${Math.round(1000 / q(.5))} fps)  %95 ${q(.95).toFixed(1)}  %99 ${q(.99).toFixed(1)}  en kötü ${q(1).toFixed(0)}`; }, k, +sn); console.log(s); }
if (hata.length) console.log('HATA', hata[0]); await b.close();
