// Klavye, fare ve dokunmatik. Oyun yalnız bu nesnenin alanlarını okur.
import { t } from './dil.js';
/** Yeniden atanabilen işler: [ad, varsayılan tuş, yedek tuş] */
export const ISLER = { ileri: ['İleri', 'KeyW', 'ArrowUp'], geri: ['Geri', 'KeyS', 'ArrowDown'], sol: ['Sola', 'KeyA', 'ArrowLeft'], sag: ['Sağa', 'KeyD', 'ArrowRight'], kos: ['Koş', 'ShiftLeft', 'ShiftRight'], kes: ['Kes (ek tuş)', ''], dukkan: ['Dükkân', 'KeyE', 'Tab'], etki: ['Otur, şut çek, sev', 'KeyF'], alet: ['Önceki alet', 'KeyQ'], aletIleri: ['Sonraki alet', 'KeyR'], kamera: ['Araç kamerası', 'KeyV'], foto: ['Fotoğraf modu', 'KeyP'] };
const KOL = { yuru: 'L', kos: 'LT', kes: 'RT', dukkan: 'Y', etki: 'A', alet: 'LB', aletIleri: 'RB', kamera: 'R3', menu: '≡', fotoCik: 'B' }, DUZEN = new Map(); try { navigator.keyboard?.getLayoutMap?.().then(m => { for (const [k, v] of m) DUZEN.set(k, v.toLocaleUpperCase()); }).catch(() => {}); } catch { /* desteklenmiyor */ }
const tusYazisi = k => ({ ShiftLeft: 'Shift', ShiftRight: t('Sağ Shift'), ControlLeft: 'Ctrl', ControlRight: t('Sağ Ctrl'), AltLeft: 'Alt', AltRight: 'AltGr', Space: t('Boşluk'), ArrowUp: t('Yukarı ok'), ArrowDown: t('Aşağı ok'), ArrowLeft: t('Sol ok'), ArrowRight: t('Sağ ok'), '': '—' })[k] ?? DUZEN.get(k) ?? k.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
/** Fareyle bakılan kipler */
const BAKAR = k => k === 'oyun' || k === 'foto';
export class Girdi {
  constructor(alan, G) {
    this.G = G; this.alan = alan; this.x = 0; this.y = 0; this.bx = 0; this.by = 0; this.kes = false; this.kos = false; this.tus = {}; this.dokun = false; this.duyar = 1;
    this.kilit = false; this.cubuk = null; this.bakan = null; this.kesP = null;
    addEventListener('keydown', e => {
      if (e.code === 'Escape' && !e.repeat) this.escT = performance.now();
      G.kol?.cihaz(false);
      if (this.bekleyen) { e.preventDefault(); e.stopPropagation(); const b = this.bekleyen; this.bekleyen = null; b(e.code); return; } if (e.code === 'Tab' && ['oyun', 'panel'].includes(G.kip)) e.preventDefault(); if (e.code.startsWith('Arrow') && ['baslik', 'panel', 'menu', 'son'].includes(G.kip) && !G.kapali && !(document.activeElement?.type === 'range' && /Left|Right/.test(e.code))) { e.preventDefault(); G.kol.git(...{ ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code]); return; } // dükkân tuşu: odağı düğmelere kaydırmasın
      if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; }
      this.tus[e.code] = 1; if (BAKAR(G.kip)) { const is = this.isi(e.code); if (is === 'kes') this.kesBas(); else if (is === 'kos' && G.ayar.kosAc) this.kosT = !this.kosT; } if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code) && BAKAR(G.kip)) e.preventDefault();
      if (e.code === 'Escape' && e.timeStamp - this.dustu < 450) return; // bu Esc'i tarayıcı kilidi açmaya kullandı, menü zaten açıldı
      G.tusBas(e.code); if (e.code !== 'Escape' && BAKAR(G.kip)) this.kilitle();
    });
    addEventListener('keyup', e => { this.tus[e.code] = 0; if (e.code === 'Escape' && this.escT) { this.escT = 0; if (this.istek) this.kilitle(); } });
    addEventListener('blur', () => { this.birak(); this.escT = 0; });
    // Kilit yalnız burada izlenir. Menü açılırken biz çözdüysek (birakti) bir şey yapılmaz, oyuncu Esc'e bastıysa menü açılır.
    this.escT = 0; this.dustu = -1e9; this.istek = 0; this.sonIstek = 0; this.birakti = false;
    document.addEventListener('pointerlockchange', () => {
      const k = document.pointerLockElement === alan, vardi = this.kilit; this.kilit = k;
      if (k) { this.istek = 0; if (!BAKAR(G.kip) && G.kip !== 'giris') this.coz(); return; }
      if (vardi && !this.birakti && G.kip === 'oyun') { this.dustu = performance.now(); G.menuAc(); } else if (vardi && !this.birakti && G.kip === 'foto') { this.dustu = performance.now(); G.foto.kapat(); } this.birakti = false;
    });
    // Tam ekranda Esc'i de oyun alır: menü tam ekrandan çıkmadan açılır, dönüşte fare hemen kilitlenir
    document.addEventListener('fullscreenchange', () => { try { if (document.fullscreenElement) navigator.keyboard?.lock?.(['Escape'])?.catch?.(() => {}); else navigator.keyboard?.unlock?.(); } catch { /* desteklenmiyor */ } });
    alan.addEventListener('contextmenu', e => e.preventDefault());
    alan.addEventListener('pointerdown', e => this.bas(e)); addEventListener('pointermove', e => this.oyna(e)); addEventListener('pointerup', e => this.kalk(e)); addEventListener('pointercancel', e => this.kalk(e));
    const kb = document.getElementById('kes'); // KES düğmesi: basılıyken aynı parmak bakışı da çevirir
    kb.addEventListener('pointerdown', e => { e.preventDefault(); this.kesP = { id: e.pointerId, x: e.clientX, y: e.clientY }; this.kesD = true; this.kesBas(); kb.classList.add('basili'); });
    kb.addEventListener('contextmenu', e => e.preventDefault());
    this.cEl = document.getElementById('cubuk');
  }
  // ---- Tuş atamaları
  tuslar(is) { const a = this.G.ayar.tus || {}, ilk = a[is] ?? ISLER[is][1], dolu = Object.values(a); return [ilk, ...(a[is] === undefined || ISLER[is][2]?.startsWith('Arrow') ? [ISLER[is][2]].filter(k => k && !dolu.includes(k)) : [])].filter(Boolean); }
  isi(kod) { for (const i in ISLER) if (this.tuslar(i).includes(kod)) return i; return null; }
  basili(is) { return this.tuslar(is).some(k => this.tus[k]); }
  /** Atar; tuş başka bir işteyse iki iş tuşlarını değiştirir */
  ata(is, kod) { const { ayar } = this.G, a = ayar.tus = { ...ayar.tus }, eski = a[is] ?? ISLER[is][1], cakisan = this.isi(kod); if (cakisan && cakisan !== is && (a[cakisan] ?? ISLER[cakisan][1]) === kod) a[cakisan] = is === 'kes' || cakisan === 'kes' ? '' : eski; a[is] = kod; /* yedek tuşsa öteki işin ana tuşuna dokunulmaz */ this.G.ayarYaz(); }
  tusAdi(is) { if (this.G.kol?.var) return KOL[is] || ''; if (is === 'yuru') return ['ileri', 'sol', 'geri', 'sag'].map(k => tusYazisi(this.tuslar(k)[0])).join(' '); if (is === 'kes') return t('Sol tık'); if (is === 'menu') return 'Esc'; if (is === 'fotoCik') return ['Esc', tusYazisi(this.tuslar('foto')[0] || '')].filter(Boolean).join(' / '); return tusYazisi(this.tuslar(is)[0] || ''); }
  atanan(is) { return tusYazisi((this.G.ayar.tus || {})[is] ?? ISLER[is][1]); }
  /** "Basılı tutmadan kes" açıkken her basış kesmeyi açar ya da kapatır */
  kesBas() { if (this.G.ayar.kesAc) this.kesT = !this.kesT; }

  birak() { this.tus = {}; this.kesT = this.kosT = false; this.fareD = this.kesD = false; this.cubuk = this.bakan = this.kesP = null; this.cEl?.classList.remove('acik'); document.getElementById('kes')?.classList.remove('basili'); }
  /** Oyuna dönüş: tarayıcı Esc'ten sonra kilidi kısa süre reddeder, o yüzden istek bir süre yinelenir. Bu arada fare kilitsiz de bakışı çevirir. */
  don() { this.birak(); if (this.dokun) return; this.istek = performance.now() + 2500; this.kilitle(); }
  /** Esc hâlâ basılıyken kilit istenmez: basılı tuşun yinelenmesi yeni kilidi hemen açar, menü ikinci kez gelirdi */
  kilitle() { if (this.dokun || this.kilit || document.pointerLockElement || (this.escT && performance.now() - this.escT < 3000)) return; this.sonIstek = performance.now(); try { const s = this.alan.requestPointerLock({ unadjustedMovement: true }); s?.catch?.(() => { try { this.alan.requestPointerLock()?.catch?.(() => {}); } catch { /* fare sürükleyerek de oynanır */ } }); } catch { /* aynı */ } }
  coz() { this.istek = 0; if (document.pointerLockElement) { this.birakti = true; document.exitPointerLock(); } this.birak(); }
  dokunAc() { if (!this.dokun) { this.dokun = true; document.body.classList.add('dokun'); } }
  bas(e) {
    if (!BAKAR(this.G.kip)) return;
    if (e.pointerType === 'touch') {
      this.dokunAc(); e.preventDefault();
      if (e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.3 && !this.cubuk) { this.cubuk = { id: e.pointerId, x: e.clientX, y: e.clientY }; this.cEl.style.left = e.clientX + 'px'; this.cEl.style.top = e.clientY + 'px'; this.cEl.classList.add('acik'); this.cEl.firstElementChild.style.transform = ''; this.jx = this.jy = 0; }
      else if (!this.bakan) this.bakan = { id: e.pointerId, x: e.clientX, y: e.clientY };
      return;
    }
    if (this.dokun && !this.G.tel) { this.dokun = false; document.body.classList.remove('dokun'); } // dokunmatik ekranlı bilgisayarda fareye geri dönüldü
    if (!this.kilit) this.kilitle();
    if (e.button === 0) { this.fareD = true; this.kesBas(); }
  }
  oyna(e) {
    if (!BAKAR(this.G.kip)) return;
    if (e.pointerType === 'mouse' && e.button > -1) this.fareD = !!(e.buttons & 1); // bir tuş basılıyken ötekine basılır ya da bırakılırsa yalnız pointermove gelir
    if (e.pointerType === 'mouse' && !this.dokun) { this.bx += e.movementX * 0.0021 * this.duyar; this.by += e.movementY * 0.0021 * this.duyar * (this.G.ayar.ters ? -1 : 1); return; }
    const c = this.cubuk;
    if (c && e.pointerId === c.id) { const dx = e.clientX - c.x, dy = e.clientY - c.y, u = Math.hypot(dx, dy) || 1, k = Math.min(u, 52); this.jx = dx / u * k / 52; this.jy = -dy / u * k / 52; this.cEl.firstElementChild.style.transform = `translate(${dx / u * k}px, ${dy / u * k}px)`; return; }
    for (const p of [this.bakan, this.kesP]) if (p && e.pointerId === p.id) { const s = e.pointerType === 'touch' ? 0.0052 : 0.0042; this.bx += (e.clientX - p.x) * s * this.duyar; this.by += (e.clientY - p.y) * s * this.duyar; p.x = e.clientX; p.y = e.clientY; }
  }
  kalk(e) {
    if (this.cubuk?.id === e.pointerId) { this.cubuk = null; this.jx = this.jy = 0; this.cEl.classList.remove('acik'); }
    if (this.bakan?.id === e.pointerId) this.bakan = null;
    if (this.kesP?.id === e.pointerId) { this.kesP = null; this.kesD = false; document.getElementById('kes').classList.remove('basili'); }
    if (e.pointerType !== 'touch') this.fareD = false;
  }
  oku() {
    if (this.istek && !this.kilit) { const t = performance.now(); if (t > this.istek) this.istek = 0; else if (t - this.sonIstek > 220) this.kilitle(); }
    const b = k => (this.basili(k) ? 1 : 0), j = this.cubuk, q = this.G.kol;
    this.x = b('sag') - b('sol') + (j ? this.jx || 0 : 0) + (q?.x || 0); this.y = b('ileri') - b('geri') + (j ? this.jy || 0 : 0) + (q?.y || 0);
    const u = Math.hypot(this.x, this.y); if (u > 1) { this.x /= u; this.y /= u; }
    if (!u) this.kosT = false; this.kos = (this.G.ayar.kosAc ? !!this.kosT : !!b('kos')) || !!q?.kos || (j && Math.hypot(this.jx || 0, this.jy || 0) > 0.96);
    this.kes = this.G.ayar.kesAc ? !!this.kesT : !!(this.fareD || this.kesD || q?.kes || b('kes'));
  }
}
