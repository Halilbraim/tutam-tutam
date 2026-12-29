// Derlenmiş oyun internetsiz de açılıyor ve ilerlemeyi koruyor mu? ADRES verilmezse docs/ klasörünü kendisi sunar.
// Yayındaki sürüm için: `$env:ADRES='https://…'; node test/cevrimdisi.mjs`
import { preview } from 'vite';
import { ac, bekle } from './tarayici.mjs';
const s = process.env.ADRES ? null : await preview({ logLevel: 'silent', build: { outDir: 'docs' }, preview: { port: 5199, strictPort: true, host: '127.0.0.1' } });
const { b, p, hata } = await ac({ en: 1000, boy: 600, ...(s && { adres: 'http://127.0.0.1:5199/' }) });
if (s) await p.evaluate("navigator.serviceWorker.register('./sw.js').then(() => 1)"); // oyun bunu yalnız https'te kendisi yapar
await p.evaluate('navigator.serviceWorker.ready.then(() => 1)'); await p.click('[data-is=zorluk][data-no=orta]'); await bekle(600); await p.mouse.move(500, 400); await p.mouse.down(); await bekle(1500); await p.mouse.up();
const n = await p.evaluate('OYUN.yaz(); OYUN.saha.kesilen'); await p.reload(); await p.waitForFunction('window.OYUN?.hazir'); await bekle(1500);
await p.setOfflineMode(true); const w = b.targets().filter(t => t.type() === 'service_worker'); for (const t of w) { const c = await t.createCDPSession(); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 }); }
await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.OYUN?.hazir', { timeout: 30000 }); const m = await p.evaluate('OYUN.saha.kesilen');
console.log({ isci: w.length, n, internetsiz: m, hata: hata.slice(0, 3) }); await b.close(); process.exit(w.length && n > 0 && n === m ? 0 : 1);
