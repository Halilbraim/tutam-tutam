import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
// Çıktı docs/ klasörüne tek HTML olarak yazılır: GitHub Pages onu yayımlar, çift tıklamayla da açılır.
// Betik gövdenin sonuna alınır; tarayıcı dosya inerken yükleme yazısını gösterebilir.
const sonaAl = { name: 'sona-al', enforce: 'post', generateBundle(_, d) { const h = d['index.html'], t = String(h.source), a = t.indexOf('<script type="module"'), b = t.lastIndexOf('</script>') + 9; if (a < 0 || a > t.indexOf('<body')) throw Error('betik beklenen yerde değil'); h.source = t.slice(0, a) + t.slice(b).replace('</body>', () => t.slice(a, b) + '\n</body>'); } };
// Yazı tipleri ve kitaplıkların lisansı oyunla birlikte dağıtılmalı
const lisans = { name: 'lisans', generateBundle() { this.emitFile({ type: 'asset', fileName: 'LISANSLAR.txt', source: readFileSync(new URL('./LISANSLAR.txt', import.meta.url)) }); } };
// Yönetici sayfası (src/yonetici.js) yalnız istenen pakete girer; geliştirme sunucusunda ?yonetici ile açılır
export default defineConfig(({ command }) => ({ base: './', define: { __YONETICI__: JSON.stringify(command === 'serve' || process.env.YONETICI === '1') }, plugins: [viteSingleFile(), sonaAl, lisans], build: { outDir: 'docs', emptyOutDir: true, target: 'es2022', assetsInlineLimit: n => !/public|simge|kapak|manifest/.test(n), chunkSizeWarningLimit: 4000 } }));
