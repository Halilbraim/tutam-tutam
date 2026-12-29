// Klavye, fare ve dokunmatik. Oyun yalnız bu nesnenin alanlarını okur.
export class Girdi {
  constructor(alan, G) {
    this.G = G; this.alan = alan; this.x = 0; this.y = 0; this.bx = 0; this.by = 0; this.kes = false; this.kos = false; this.tus = {}; this.dokun = false; this.duyar = 1;
    this.kilit = false; this.cubuk = null; this.bakan = null; this.kesP = null;
    addEventListener('keydown', e => {
      if (e.target.closest?.('input,textarea')) return;
      if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; }
      this.tus[e.code] = 1; if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code) && G.kip === 'oyun') e.preventDefault(); G.tusBas(e.code);
    });
    addEventListener('keyup', e => { this.tus[e.code] = 0; });
    addEventListener('blur', () => this.birak());
    document.addEventListener('pointerlockchange', () => { const k = document.pointerLockElement === alan; if (this.kilit && !k && !this.bilerek) G.kilitDustu(); this.kilit = k; this.bilerek = false; });
    alan.addEventListener('contextmenu', e => e.preventDefault());
    alan.addEventListener('pointerdown', e => this.bas(e)); addEventListener('pointermove', e => this.oyna(e)); addEventListener('pointerup', e => this.kalk(e)); addEventListener('pointercancel', e => this.kalk(e));
    const kb = document.getElementById('kes'); // KES düğmesi: basılıyken aynı parmak bakışı da çevirir
    kb.addEventListener('pointerdown', e => { e.preventDefault(); this.kesP = { id: e.pointerId, x: e.clientX, y: e.clientY }; this.kesD = true; kb.classList.add('basili'); });
    kb.addEventListener('contextmenu', e => e.preventDefault());
    this.cEl = document.getElementById('cubuk');
  }
  birak() { this.tus = {}; this.fareD = this.kesD = false; this.cubuk = this.bakan = this.kesP = null; this.cEl?.classList.remove('acik'); document.getElementById('kes')?.classList.remove('basili'); }
  kilitle() { if (this.dokun || this.kilit) return; try { const s = this.alan.requestPointerLock({ unadjustedMovement: true }); s?.catch?.(() => { try { this.alan.requestPointerLock()?.catch?.(() => {}); } catch { /* fare sürükleyerek de oynanır */ } }); } catch { /* aynı */ } }
  coz() { if (this.kilit) { this.bilerek = true; document.exitPointerLock(); } this.birak(); }
  dokunAc() { if (!this.dokun) { this.dokun = true; document.body.classList.add('dokun'); } }
  bas(e) {
    if (this.G.kip !== 'oyun') return;
    if (e.pointerType === 'touch') {
      this.dokunAc(); e.preventDefault();
      if (e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.3 && !this.cubuk) { this.cubuk = { id: e.pointerId, x: e.clientX, y: e.clientY }; this.cEl.style.left = e.clientX + 'px'; this.cEl.style.top = e.clientY + 'px'; this.cEl.classList.add('acik'); this.cEl.firstElementChild.style.transform = ''; this.x = this.y = 0; }
      else if (!this.bakan) this.bakan = { id: e.pointerId, x: e.clientX, y: e.clientY };
      return;
    }
    if (!this.kilit) { this.kilitle(); this.bakan = { id: e.pointerId, x: e.clientX, y: e.clientY }; }
    if (e.button === 0) this.fareD = true;
  }
  oyna(e) {
    if (this.G.kip !== 'oyun') return;
    if (this.kilit && e.pointerType === 'mouse') { this.bx += e.movementX * 0.0021 * this.duyar; this.by += e.movementY * 0.0021 * this.duyar; return; }
    const c = this.cubuk;
    if (c && e.pointerId === c.id) { const dx = e.clientX - c.x, dy = e.clientY - c.y, u = Math.hypot(dx, dy) || 1, k = Math.min(u, 52); this.jx = dx / u * k / 52; this.jy = -dy / u * k / 52; this.cEl.firstElementChild.style.transform = `translate(${dx / u * k}px, ${dy / u * k}px)`; return; }
    for (const p of [this.bakan, this.kesP]) if (p && e.pointerId === p.id) { const s = e.pointerType === 'touch' ? 0.0052 : 0.0042; this.bx += (e.clientX - p.x) * s * this.duyar; this.by += (e.clientY - p.y) * s * this.duyar; p.x = e.clientX; p.y = e.clientY; }
  }
  kalk(e) {
    if (this.cubuk?.id === e.pointerId) { this.cubuk = null; this.jx = this.jy = 0; this.cEl.classList.remove('acik'); }
    if (this.bakan?.id === e.pointerId) this.bakan = null;
    if (this.kesP?.id === e.pointerId) { this.kesP = null; this.kesD = false; document.getElementById('kes').classList.remove('basili'); }
    if (e.pointerType !== 'touch' && e.button === 0) this.fareD = false;
  }
  oku() {
    const t = this.tus, j = this.cubuk;
    this.x = (t.KeyD || t.ArrowRight ? 1 : 0) - (t.KeyA || t.ArrowLeft ? 1 : 0) + (j ? this.jx || 0 : 0); this.y = (t.KeyW || t.ArrowUp ? 1 : 0) - (t.KeyS || t.ArrowDown ? 1 : 0) + (j ? this.jy || 0 : 0);
    const u = Math.hypot(this.x, this.y); if (u > 1) { this.x /= u; this.y /= u; }
    this.kos = !!(t.ShiftLeft || t.ShiftRight) || (j && Math.hypot(this.jx || 0, this.jy || 0) > 0.96);
    this.kes = !!(this.fareD || this.kesD || t.Space);
  }
}
