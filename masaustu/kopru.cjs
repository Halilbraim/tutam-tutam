// Oyunla pencere arasındaki köprü (window.MASA). Kayıt tarayıcı deposunda durur; aynısı Steam Bulut'un eşitleyebileceği kayit.json dosyasına da yazılır.
const { contextBridge, ipcRenderer } = require('electron');
const YER = ['tutam-tutam:a', 'tutam-tutam:b', 'tutam-tutam:basarim'], AN = 'tutam-tutam:dosya-ani';
// Dosya daha yeniyse (başka bilgisayarda oynanmış, bulut indirmiş) oyundan önce depoya alınır
try { const d = ipcRenderer.sendSync('kayit-oku'); if (d && d.an > +(localStorage.getItem(AN) || 0)) { for (const y of YER) { if (typeof d.k?.[y] === 'string') localStorage.setItem(y, d.k[y]); else localStorage.removeItem(y); } localStorage.setItem(AN, d.an); } } catch (e) { console.log('kayıt dosyası okunamadı:', e.message); }
let bitiyor = false; addEventListener('pagehide', () => { bitiyor = true; }, true); // oyunun kendi kapanış kaydından önce çalışır
contextBridge.exposeInMainWorld('MASA', {
  kaydet() { const an = Date.now(), k = {}; for (const y of YER) k[y] = localStorage.getItem(y); localStorage.setItem(AN, an); if (bitiyor) ipcRenderer.sendSync('kayit-yaz', { an, k }); else ipcRenderer.send('kayit-yaz', { an, k }); },
  basarim: id => ipcRenderer.send('basarim', String(id)), tamEkran: () => ipcRenderer.send('tam'), cik: () => ipcRenderer.send('cik'), foto: m => ipcRenderer.send('foto', m),
});
