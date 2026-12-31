// Windows paketi: `npm run paket` (masaustu/ içinde). Oyunu derler, Electron ile masaustu/cikti/ altına koyar. Oyun açıkken o klasör kilitlidir: PAKET_YERI ile başka klasöre yapılır. Steam'e o klasörün içi yüklenir.
// `node paketle.mjs yonetici`: içinde yönetici sayfası olan paket, masaustu/cikti-yonetici/ altına. Steam'e yüklenmez.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { packager } from '@electron/packager';
const burasi = dirname(fileURLToPath(import.meta.url)), kok = dirname(burasi), oyun = join(burasi, 'oyun'), yon = process.argv[2] === 'yonetici', cikti = process.env.PAKET_YERI || join(burasi, yon ? 'cikti-yonetici' : 'cikti'), pk = JSON.parse(readFileSync(join(burasi, 'package.json'), 'utf8')), es = JSON.parse(readFileSync(join(burasi, 'node_modules/electron/package.json'), 'utf8')).version;
execFileSync(process.execPath, [join(kok, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', oyun, '--logLevel', 'warn'], { cwd: kok, stdio: 'inherit', env: { ...process.env, YONETICI: yon ? '1' : '' } });
if (readFileSync(join(oyun, 'index.html'), 'utf8').includes('yonetici-yedek') !== yon) throw Error(yon ? 'yönetici sayfası pakete girmedi' : 'yönetici sayfası oyuncunun paketine girdi');
for (const f of readdirSync(oyun)) if (f !== 'index.html') rmSync(join(oyun, f), { recursive: true }); // web'e özel dosyalar gerekmez
// Simge: PNG gömülü .ico
const png = readFileSync(join(kok, 'masaustu/simge-256.png')), bas = Buffer.alloc(22); bas.writeUInt16LE(1, 2); bas.writeUInt16LE(1, 4); bas.writeUInt16LE(1, 10); bas.writeUInt16LE(32, 12); bas.writeUInt32LE(png.length, 14); bas.writeUInt32LE(22, 18); writeFileSync(join(burasi, 'simge.ico'), Buffer.concat([bas, png]));
mkdirSync(cikti, { recursive: true }); const zip = join(burasi, 'indirilen');
const [yol] = await packager({
  dir: burasi, out: cikti, overwrite: true, platform: 'win32', arch: 'x64', name: pk.productName, executableName: 'StadiumSnipSimulator', electronVersion: es, ...(existsSync(join(zip, `electron-v${es}-win32-x64.zip`)) ? { electronZipDir: zip } : {}), icon: join(burasi, 'simge.ico'), appVersion: pk.version, appCopyright: '© 2026 Halilbraim', win32metadata: { CompanyName: 'Halilbraim', FileDescription: pk.productName, ProductName: pk.productName }, prune: true, quiet: true,
  asar: { unpack: '**/steamworks.js/dist/win64/*' }, ignore: [/^\/(indirilen|cikti|cikti-yonetici)($|\/)/, /^\/(paketle\.mjs|dene\.mjs|simge-256\.png|package-lock\.json)$/, /^\/node_modules\/(@types|undici-types|\.package-lock\.json)($|\/)/, /\.d\.ts$/, /steamworks\.js\/dist\/(linux64|osx)/, /\.lib$/],
});
for (const f of readdirSync(join(yol, 'locales'))) if (!/^(tr|en-US)\.pak$/.test(f)) rmSync(join(yol, 'locales', f)); cpSync(join(kok, 'LISANSLAR.txt'), join(yol, 'LISANSLAR.txt'));
const boy = d => readdirSync(d, { withFileTypes: true }).reduce((a, f) => a + (f.isDirectory() ? boy(join(d, f.name)) : statSync(join(d, f.name)).size), 0); console.log(yol, (boy(yol) / 1048576).toFixed(0) + ' MB');
