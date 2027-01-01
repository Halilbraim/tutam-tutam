// Fotoğraf modu: oyun durur, kamera sahada serbestçe uçar. Kare, göstergeler olmadan PNG olarak kaydedilir.
import { ortak } from './cim.js';
import { t } from './dil.js';
const sik = (v, a, b) => Math.max(a, Math.min(b, v));
export class Foto {
  constructor(G) {
    this.G = G; this.e = document.getElementById('foto'); this.f = 60; this.vx = this.vy = this.vz = 0;
    addEventListener('wheel', e => { if (G.kip === 'foto') this.f = sik(this.f + Math.sign(e.deltaY) * 3, 18, 95); }, { passive: true });
    addEventListener('mousedown', e => { if (G.kip === 'foto' && !e.button && !document.body.classList.contains('dokun') && !e.target.closest?.('button')) this.tik = true; }); // iki kare arasına sığan kısa tıklama kaçmasın
  }
  ac() {
    const { G } = this, k = G.kam; if (!G.basladi || G.kapali || !['oyun', 'menu', 'son'].includes(G.kip)) return; this.nereden = G.kip === 'son' ? 'son' : 'oyun';
    this.x = k.position.x; this.y = k.position.y; this.z = k.position.z; this.yon = k.rotation.y; this.egim = k.rotation.x; this.f = Math.round(k.fov); this.vx = this.vy = this.vz = 0; this.bas = true; this.tik = false; G.kipYap('foto'); G.kamUzak = true; G.girdi.don(); G.ses.tik();
  }
  kapat() { const { G } = this; if (G.kip !== 'foto') return; G.kipYap(this.nereden); if (this.nereden === 'oyun') G.girdi.don(); else G.girdi.coz(); G.ses.tik(); }
  guncelle(d) {
    const { G } = this, g = G.girdi; g.oku(); this.yon -= g.bx * this.f / 72; this.egim = sik(this.egim - g.by * this.f / 72, -1.5, 1.5); g.bx = g.by = 0;
    const v = g.kos ? 15 : 5, c = Math.cos(this.egim), fx = -Math.sin(this.yon) * c, fy = Math.sin(this.egim), fz = -Math.cos(this.yon) * c, sx = Math.cos(this.yon), sz = -Math.sin(this.yon), k = 1 - Math.exp(-d * 5);
    this.vx += ((fx * g.y + sx * g.x) * v - this.vx) * k; this.vy += (fy * g.y * v - this.vy) * k; this.vz += ((fz * g.y + sz * g.x) * v - this.vz) * k;
    this.x = sik(this.x + this.vx * d, -61, 61); this.y = sik(this.y + this.vy * d, 0.35, 34); this.z = sik(this.z + this.vz * d, -39.5, 39.5); G.kam.position.set(this.x, this.y, this.z); G.kam.rotation.set(this.egim, this.yon, 0); ortak.uN.value.set(0, 0, 0, 0);
    if (this.tik || g.kes !== this.bas && (g.kes || G.ayar.kesAc)) this.cek(); this.tik = false; this.bas = g.kes;
  }
  cek() {
    const { G } = this, simdi = performance.now(); if (simdi - (this.son || 0) < 700) return; this.son = simdi; G.ciz(); // tuval yalnız çizildiği anda okunabilir
    G.r.domElement.toBlob(b => { if (!b) return; if (window.MASA?.foto) b.arrayBuffer().then(m => window.MASA.foto(new Uint8Array(m))); else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `stadium-snip-simulator-${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); } this.adet = (this.adet || 0) + 1; }, 'image/png');
    G.basarim.yap('foto'); G.ses.cal('kagit', 0.35, 1.5); this.e.classList.remove('cekti'); void this.e.offsetWidth; this.e.classList.add('cekti'); this.e.querySelector('output').textContent = t(window.MASA ? 'Resimler klasörüne kaydedildi' : 'İndirilenlere kaydedildi');
  }
}
