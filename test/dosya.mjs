import { ac, bekle } from './tarayici.mjs';
// Derlenmiş dosya çift tıklamayla (file://) da açılıyor ve kaydediyor mu? Ayrıca kare hızı.
const { b, p, hata } = await ac({ en: 1920, boy: 1080, adres: new URL('../docs/index.html', import.meta.url).href });
await p.click('[data-is=zorluk][data-no=orta]'); await bekle(4000); await p.mouse.move(900, 600); await p.mouse.down(); await bekle(1500); await p.mouse.up();
const n = await p.evaluate('OYUN.yaz(); OYUN.saha.kesilen'); await p.reload(); await p.waitForFunction('window.OYUN?.hazir'); const m = await p.evaluate('OYUN.saha.kesilen');
await p.click('#basla'); await bekle(1500); const fps = await p.evaluate(`new Promise(r => { let k = 0, t = performance.now(); const f = () => { k++; performance.now() - t > 4000 ? r(k / 4) : requestAnimationFrame(f); }; f(); })`);
const gl = await p.evaluate("(() => { const g = OYUN.r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e && g.getParameter(e.UNMASKED_RENDERER_WEBGL); })()");
console.log({ n, m, fps, gl, kademe: await p.evaluate('OYUN.kademe'), hata }); await b.close(); process.exitCode = n > 0 && n === m ? 0 : 1;
