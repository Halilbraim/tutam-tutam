// Oyun kolu ve menülerde yön tuşuyla gezinme. Kol "standart" dizilişle okunur (Xbox, PlayStation, Switch Pro, Steam Deck).
const YON = { 12: [0, -1], 13: [0, 1], 14: [-1, 0], 15: [1, 0] };
const egri = (x, y) => { const u = Math.hypot(x, y); if (u < 0.17) return [0, 0]; const k = Math.min(1, (u - 0.17) / 0.8) ** 1.6 / u; return [x * k, y * k]; };
export class Kol {
  constructor(G) { this.G = G; this.b = []; this.x = this.y = 0; this.kes = this.kos = false; this.tekrar = 0; this.anahtar = null; addEventListener('gamepadconnected', () => G.ui.tusYaz()); addEventListener('pointerdown', () => this.cihaz(false), true); addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && Math.abs(e.movementX) + Math.abs(e.movementY) > 6) this.cihaz(false); }, true); }
  cihaz(kol) { if (this.var === kol) return; this.var = kol; document.body.classList.toggle('kol', kol); this.G.ui.tusYaz(); }
  titre(guc = 0.4, ms = 60) { if (!this.var || this.G.ayar.titre === false) return; try { this.gp?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: guc * 0.5, weakMagnitude: guc })?.catch?.(() => {}); } catch { /* titreşim yok */ } }
  guncelle(d) {
    const { G } = this; let gp = null; try { for (const g of navigator.getGamepads?.() || []) if (g?.connected && (!gp || g.mapping === 'standard')) gp = g; } catch { /* izin yok */ } this.gp = gp; if (!gp) { this.x = this.y = 0; this.kes = this.kos = false; return; }
    const bas = gp.buttons.map(q => q.pressed || q.value > 0.35), yeni = i => bas[i] && !this.b[i], a = gp.axes, [sx, sy] = egri(a[0] || 0, a[1] || 0), [bx, by] = egri(a[2] || 0, a[3] || 0); if (bas.some((q, i) => q && !this.b[i]) || sx || sy || bx || by) this.cihaz(true);
    const oyun = G.kip === 'oyun' || G.kip === 'foto'; if (!this.b.length) { this.b = bas; return; }
    if (oyun) {
      this.x = sx; this.y = -sy; const h = 2.7 * d * (G.ayar.kolDuyar ?? 1); G.girdi.bx += bx * h; G.girdi.by += by * h * 0.7 * (G.ayar.ters ? -1 : 1); this.kes = bas[7]; this.kos = bas[6] || bas[10] || (this.kos && Math.hypot(sx, sy) > 0.5);
      if (yeni(7)) G.girdi.kesBas(); if (yeni(0) || yeni(2)) G.eylem('etki'); if (yeni(3) || yeni(12)) G.eylem('dukkan'); if (yeni(4)) G.eylem('alet'); if (yeni(5)) G.eylem('aletIleri'); if (yeni(11)) G.eylem('kamera'); if (yeni(9) || yeni(8)) G.eylem('menu'); if (yeni(1) && G.kip === 'foto') G.eylem('geri');
    } else {
      this.x = this.y = 0; this.kes = this.kos = false; if (G.kip === 'giris') { if (bas.some((q, i) => q && !this.b[i])) G.girisBitir(); } else {
        let yon = null; for (const i in YON) if (bas[i]) yon = YON[i]; if (!yon && Math.max(Math.abs(sx), Math.abs(sy)) > 0.4) yon = Math.abs(sx) > Math.abs(sy) ? [Math.sign(sx), 0] : [0, Math.sign(sy)];
        if (yon) { if (!this.yon) { this.git(...yon, true); this.tekrar = 0.38; } else if ((this.tekrar -= d) <= 0) { this.git(...yon, true); this.tekrar = 0.11; } } this.yon = yon;
        if (bx && G.vitrin?.acik) G.vitrin.don(bx * 2.6 * d); if (by) { const e = this.kaydir(); if (e) e.scrollTop += by * 900 * d; } if (yeni(0)) { const o = this.odak(); if (o) this.bas(o); } if (yeni(1)) G.eylem('geri'); if (yeni(9)) G.eylem(G.kip === 'baslik' ? 'menu' : 'geri'); if (yeni(3) && G.kip === 'panel') G.don(); if (yeni(4) || yeni(5)) this.sekme(yeni(5) ? 1 : -1);
        if (this.var && !this.odak()) this.ilk();
      }
    }
    this.b = bas;
  }
  // ---- Menüde odak
  ekran() { return document.getElementById({ baslik: document.body.dataset.adim ? 'kurulum' : 'baslik', panel: 'panel', menu: this.G.vitrin?.acik ? 'kurulum' : 'menu', son: 'son' }[this.G.kip]); }
  kaydir() { return document.querySelector(this.G.vitrin?.acik ? '#kisi-ic' : this.G.kip === 'panel' ? '#icerik' : '#ayar-ic'); }
  liste() { const e = this.ekran(); return e ? [...e.querySelectorAll('button:not([disabled]):not([tabindex="-1"]), input:not([hidden]), [tabindex="0"]')].filter(q => q.offsetParent && q.getClientRects().length) : []; }
  odak() { const o = document.activeElement, e = this.ekran(); return o && e?.contains(o) && o.offsetParent ? o : null; }
  sec(e) { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const v = e.dataset; this.anahtar = [v.is, v.no, v.ayar, e.id]; }
  /** Sayfa yeniden çizilince eski düğmeyi, o yoksa ilk uygun düğmeyi seçer */
  ilk() { const l = this.liste(), a = this.anahtar, e = (a && l.find(q => q.dataset.is === a[0] && q.dataset.no === a[1] && q.dataset.ayar === a[2] && q.id === a[3])) || l.find(q => q.closest('#icerik') || (q.closest('#kur-ic') && q.classList.contains('secili'))) || l.find(q => q.classList.contains('ana')) || l[0]; if (e) this.sec(e); }
  /** Yeniden çizimden önce odaktaki düğmeyi aklında tutar; odak varsa true */
  tut() { const e = this.odak(); if (!e) return false; const v = e.dataset; this.anahtar = [v.is, v.no, v.ayar, e.id]; return true; }
  bas(e) { if (e.dataset.ayar) this.G.ui.ayarla(e.dataset.ayar, 1); else e.click(); this.titre(0.25, 35); }
  git(dx, dy, kol) {
    const o = this.odak(); if (!o) return this.ilk(); if (dx && o.dataset.ayar) return this.G.ui.ayarla(o.dataset.ayar, dx); if (dx && o.type === 'range') { if (kol) { o.value = +o.value + dx * +o.step; o.dispatchEvent(new Event('input', { bubbles: true })); } return; }
    const r = o.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let iyi = null; for (const e of this.liste()) { if (e === o) continue; const q = e.getBoundingClientRect(), ax = q.left + q.width / 2 - x, ay = q.top + q.height / 2 - y, ileri = dx ? (dx > 0 ? q.left - r.right : r.left - q.right) : dy > 0 ? q.top - r.bottom : r.top - q.bottom; if (ileri < -6) continue; const yan = dx ? Math.max(0, Math.max(q.top - r.bottom, r.top - q.bottom)) : Math.max(0, Math.max(q.left - r.right, r.left - q.right)), u = Math.max(0, ileri) + yan * 3 + (Math.abs(dx ? ay : ax)) * 0.15; if (!iyi || u < iyi.u) iyi = { e, u }; }
    if (iyi) { this.sec(iyi.e); this.G.ses.tik(0.1); } else if (dy) { const k = this.kaydir(); if (k) k.scrollTop += dy * 160; }
  }
  sekme(y) { const l = [...(this.ekran()?.querySelectorAll('[data-is=sekme], [data-is=ayarSekme], [data-is=kisiSekme]') || [])], i = l.findIndex(e => e.classList.contains('secili')); if (l.length) { this.anahtar = null; l[(i + y + l.length) % l.length].click(); this.ilk(); } }
}