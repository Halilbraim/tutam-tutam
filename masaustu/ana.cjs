// Stadium Snip Simulator masaüstü penceresi. Oyun, web sürümüyle aynı tek HTML dosyasıdır; burada pencere, kayıt dosyası ve Steam bağlantısı var.
const { app, BrowserWindow, ipcMain, protocol, net, shell, powerSaveBlocker } = require('electron');
const { join, normalize, sep } = require('node:path'), { pathToFileURL } = require('node:url'), fs = require('node:fs');

/** Steam uygulama numarası Steamworks'te alınınca buraya yazılır. 0 iken oyun Steam'siz de aynen çalışır. */
const STEAM_NO = 0;
const DENEME = !app.isPackaged, VERI = process.env.TUTAM_VERI; if (VERI) app.setPath('userData', VERI);
else try { // oyunun eski adıyla tutulan kayıt bir kez yeni klasöre kopyalanır
  const y = app.getPath('userData'), e = join(app.getPath('appData'), 'TUTAM TUTAM'); if (!fs.existsSync(join(y, 'kayit.json')) && fs.existsSync(join(e, 'kayit.json'))) { fs.mkdirSync(y, { recursive: true }); for (const d of ['kayit.json', 'pencere.json']) if (fs.existsSync(join(e, d))) fs.copyFileSync(join(e, d), join(y, d)); }
} catch (e) { console.log('eski kayıt taşınamadı:', e.message); }
if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }

const anahtar = app.commandLine; anahtar.appendSwitch('force_high_performance_gpu'); anahtar.appendSwitch('autoplay-policy', 'no-user-gesture-required');
// ---- Steam: açık değilse ya da oyun Steam'den alınmadıysa sessizce geçilir
let steam = null;
if (STEAM_NO || process.env.SteamAppId) try {
  const sw = require('steamworks.js'); if (STEAM_NO && !DENEME && sw.restartAppIfNecessary(STEAM_NO)) { app.quit(); process.exit(0); }
  steam = sw.init(STEAM_NO || Number(process.env.SteamAppId)); sw.electronEnableSteamOverlay(true); // oyun zaten her kare çiziyor
  const dil = steam.apps.currentGameLanguage(); if (dil) anahtar.appendSwitch('lang', dil === 'turkish' ? 'tr' : 'en-US');
} catch (e) { steam = null; console.log('Steam yok:', e.message); }

protocol.registerSchemesAsPrivileged([{ scheme: 'tutam', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
const OYUN = join(__dirname, 'oyun'), veri = ad => join(app.getPath('userData'), ad), oku = (ad, yok) => { try { return JSON.parse(fs.readFileSync(veri(ad), 'utf8')); } catch { return yok; } };
/** Yarım yazılmış dosya kalmasın: önce geçici dosya, sonra ad değiştirme */
const yaz = (ad, v) => { try { fs.mkdirSync(app.getPath('userData'), { recursive: true }); const g = veri(ad + '.gecici'); fs.writeFileSync(g, JSON.stringify(v)); fs.renameSync(g, veri(ad)); return true; } catch (e) { console.log('yazılamadı:', ad, e.message); return false; } };

let pencere = null, uyku = null;
function ac() {
  const p = oku('pencere.json', {}); pencere = new BrowserWindow({
    width: p.en || 1280, height: p.boy || 720, minWidth: 800, minHeight: 500, fullscreen: VERI ? false : p.tam !== false, show: false, backgroundColor: '#111614', title: 'Stadium Snip Simulator', icon: join(__dirname, 'simge.ico'), autoHideMenuBar: true,
    webPreferences: { preload: join(__dirname, 'kopru.cjs'), devTools: DENEME, spellcheck: false, backgroundThrottling: true },
  }); pencere.removeMenu();
  const w = pencere.webContents, tam = () => pencere.setFullScreen(!pencere.isFullScreen()); w.on('before-input-event', (e, t) => { if (t.type !== 'keyDown') return; if (t.key === 'F11' || (t.key === 'Enter' && t.alt)) { e.preventDefault(); if (!t.isAutoRepeat) tam(); } else if (t.control && /^([-+=0rwRW]|F5)$/.test(t.key)) e.preventDefault(); });
  w.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://')) shell.openExternal(url); return { action: 'deny' }; }); w.on('will-navigate', (e, u) => { if (!u.startsWith('tutam://oyun/')) e.preventDefault(); });
  w.session.setPermissionRequestHandler((_, izin, cevap) => cevap(['pointerLock', 'fullscreen', 'keyboardLock'].includes(izin)));
  let cokme = 0; w.on('render-process-gone', (_, n) => { console.log('sayfa düştü:', n.reason); if (n.reason !== 'clean-exit' && cokme++ < 2) w.reload(); });
  const sakla = () => { const k = pencere.getNormalBounds(); yaz('pencere.json', { en: k.width, boy: k.height, tam: pencere.isFullScreen() }); }; pencere.on('close', sakla); pencere.on('closed', () => { pencere = null; });
  pencere.on('focus', () => { uyku ??= powerSaveBlocker.start('prevent-display-sleep'); }); pencere.on('blur', () => { if (uyku !== null) powerSaveBlocker.stop(uyku); uyku = null; }); // kolla oynarken ekran kararmasın
  pencere.once('ready-to-show', () => pencere.show()); pencere.loadURL('tutam://oyun/index.html');
}

ipcMain.on('kayit-oku', e => { e.returnValue = oku('kayit.json', null); });
ipcMain.on('kayit-yaz', (e, v) => { yaz('kayit.json', v); e.returnValue = true; });
ipcMain.on('tam', () => pencere?.setFullScreen(!pencere.isFullScreen())); ipcMain.on('cik', () => app.quit());
/** Fotoğraf modu: Resimler/Stadium Snip Simulator klasörüne yazar */
ipcMain.on('foto', (_, m) => { try { const b = Buffer.from(m); if (b.length > 6e7 || b.readUInt32BE(0) !== 0x89504e47) return; const k = join(process.env.TUTAM_RESIM || app.getPath('pictures'), 'Stadium Snip Simulator'); fs.mkdirSync(k, { recursive: true }); fs.writeFileSync(join(k, `stadium-snip-simulator-${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')}.png`), b); } catch (e) { console.log('foto:', e.message); } });
ipcMain.on('basarim', (_, id) => { try { if (steam && /^[A-Z_]{2,40}$/.test(id) && !steam.achievement.isActivated(id)) steam.achievement.activate(id); } catch (e) { console.log('başarım:', e.message); } });

app.on('second-instance', () => { if (pencere) { if (pencere.isMinimized()) pencere.restore(); pencere.focus(); } });
app.on('window-all-closed', () => app.quit());
app.whenReady().then(() => {
  protocol.handle('tutam', r => { const u = new URL(r.url), y = normalize(join(OYUN, decodeURIComponent(u.pathname))); return u.host === 'oyun' && y.startsWith(OYUN + sep) && fs.existsSync(y) ? net.fetch(pathToFileURL(y).href) : new Response('yok', { status: 404 }); });
  ac();
});
