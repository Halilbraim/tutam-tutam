// İlk oyunun kısa ipuçları: yapılınca kaybolur, bir daha gelmez. Uzun anlatım ve durduran pencere yok.
import { t } from './dil.js';
const ADIM = [
  { bak: () => true, bitti: G => G.saha.kesilen >= 12, yaz: G => G.girdi.dokun ? [t('KES'), t('Çime bak, basılı tut')] : [G.girdi.tusAdi('kes'), t('Çime bak, basılı tut')] },
  { bak: () => true, bitti: (G, i) => Math.hypot(G.oyuncu.x - i.x, G.oyuncu.z - i.z) > 2 || G.saha.kesilen > 200, yaz: G => G.girdi.dokun ? [null, t('Ekranın solunu sürükle, uzun çime yürü')] : [G.girdi.tusAdi('yuru'), t('Uzun çime yürü')] },
  { bak: G => G.D.torba >= Math.min(G.torbaBoy(), 60), bitti: G => G.D.ist.satis > 0, yaz: () => [null, t('Sarı halkaya gir, çimin kendiliğinden satılır')] },
  { bak: G => G.D.ist.satis > 0 && G.alinabilir().toplam > 0, bitti: G => G.dukkanAcildi || Object.keys(G.D.yuk).length || G.D.sahip, yaz: G => G.girdi.dokun ? [t('Dükkân'), t('Kazandığınla geliştir')] : [G.girdi.tusAdi('dukkan'), t('Dükkânı aç, kazandığınla geliştir')] },
  { bak: G => G.D.ist.satis > 1, bitti: (G, i) => i.sn > 7 || G.girdi.kos, yaz: G => G.girdi.dokun ? [null, t('Çubuğu sonuna kadar it, koş')] : [G.girdi.tusAdi('kos'), t('Koş')] },
  { bak: G => G.D.sahip > 0, bitti: (G, i) => i.sn > 9, yaz: () => [null, t('Durmadan kestikçe ritim yükselir, her tutam daha çok kazandırır')] },
  { bak: G => G.alet.a?.tur === 'arac', bitti: (G, i) => i.sn > 14 || (i.sn > 2 && Math.abs(Math.atan2(Math.sin(G.oyuncu.govde - (i.g ??= G.oyuncu.govde)), Math.cos(G.oyuncu.govde - i.g))) > 0.9), yaz: G => G.girdi.dokun ? [null, t('Çubukla sür, ekranı kaydırıp çevrene bak')] : [G.girdi.tusAdi('yuru'), t('Aracı sür, fareyle çevrene serbestçe bak')] },
  { bak: G => G.alet.a?.tur === 'arac', bitti: (G, i) => { i.k ??= G.ayar.aracKam; return i.sn > 14 || i.k !== G.ayar.aracKam; }, yaz: G => G.girdi.dokun ? [null, t('Göz düğmesi kamerayı değiştirir')] : [G.girdi.tusAdi('kamera'), t('Kamerayı değiştir')] },
];
export class Ipucu {
  constructor(G) { this.G = G; this.e = document.getElementById('ipucu'); }
  guncelle(d) {
    const { G } = this, D = G.D; if (G.kip !== 'oyun' || G.test || G.ayar.ipucu === false) { this.goster(null); return; } if (D.ipucu >= ADIM.length) return this.goster(null);
    if (D.ipucu < 3 && G.saha.oran > 0.001) D.ipucu = ADIM.length; const a = ADIM[D.ipucu]; if (!a || !a.bak(G)) return this.goster(null); const i = this.i?.no === D.ipucu ? this.i : (this.i = { no: D.ipucu, sn: 0, x: G.oyuncu.x, z: G.oyuncu.z }); i.sn += d; if (a.bitti(G, i)) { D.ipucu++; if (i.sn > 0.3) G.ses.tik(0.14); return this.goster(null); } this.goster(a.yaz(G));
  }
  goster(m) { const k = m ? m.join('|') : ''; if (this.k === k) return; this.k = k; this.e.hidden = !m; if (m) this.e.innerHTML = `${m[0] ? `<kbd>${m[0]}</kbd>` : ''}<span>${m[1]}</span>`; }
}