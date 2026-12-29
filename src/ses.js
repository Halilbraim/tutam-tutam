// Bütün sesler tarayıcıda üretilir; ses dosyası yoktur.
export class Ses {
  constructor() { this.c = null; this.duzey = 0.7; this.seri = 0; this.m = null; }
  ac() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A();
    this.ana = c.createGain(); this.ana.gain.value = this.duzey; const k = c.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; this.ana.connect(k).connect(c.destination);
    const n = c.sampleRate * 2; this.gur = c.createBuffer(1, n, c.sampleRate); const d = this.gur.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // tribün uğultusu: seyirci arttıkça yükselir
    this.ug = c.createGain(); this.ug.gain.value = 0; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 0.5; const s = this._gur(f, true); f.connect(this.ug).connect(this.ana); s.playbackRate.value = 0.8;
    // rüzgâr
    const r = c.createBiquadFilter(); r.type = 'lowpass'; r.frequency.value = 340; const rg = c.createGain(); rg.gain.value = 0.035; this._gur(r, true); r.connect(rg).connect(this.ana);
  }
  ayarla(v) { this.duzey = v; if (this.c) this.ana.gain.setTargetAtTime(v, this.c.currentTime, 0.05); }
  sustur(s) { if (!this.c) return; if (s) this.c.suspend(); else this.c.resume(); }
  _gur(hedef, dongu, t = 0, sure) { const s = this.c.createBufferSource(); s.buffer = this.gur; s.loop = !!dongu; s.connect(hedef); s.start(t || this.c.currentTime, Math.random()); if (sure) s.stop(t + sure); return s; }
  hisir(f0, f1, sure, guc, q = 0.8, gec = 0, tip = 'bandpass') { const c = this.c; if (!c) return; const t = c.currentTime + gec, f = c.createBiquadFilter(), g = c.createGain(); f.type = tip; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + sure); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(guc, t + sure * 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); f.connect(g).connect(this.ana); this._gur(f, false, t, sure); }
  ton(fr, sure, guc, tip = 'sine', gec = 0, kay = 1) { const c = this.c; if (!c) return; const t = c.currentTime + gec, o = c.createOscillator(), g = c.createGain(); o.type = tip; o.frequency.setValueAtTime(fr, t); if (kay !== 1) o.frequency.exponentialRampToValueAtTime(fr * kay, t + sure); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(guc, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(g).connect(this.ana); o.start(t); o.stop(t + sure + 0.02); }
  kes(id) {
    const r = 0.94 + Math.random() * 0.12;
    if (id === 'tirnak') { this.ton(2900 * r, 0.03, 0.05, 'square'); this.ton(5200 * r, 0.05, 0.04, 'triangle', 0.012); this.hisir(5200, 3000, 0.05, 0.16, 1.2, 0.01); }
    else if (id === 'kagit' || id === 'cim') { const k = id === 'cim' ? 0.72 : 1; this.hisir(3300 * k * r, 6800 * k, 0.11, 0.2, 1.4); this.ton(3600 * k * r, 0.05, 0.035, 'triangle', 0.1); this.hisir(2200, 1200, 0.07, 0.12, 0.8, 0.09); }
    else if (id === 'orak') { this.hisir(900 * r, 3400, 0.2, 0.22); this.hisir(2600, 1300, 0.16, 0.14, 0.7, 0.08); }
    else { this.hisir(420 * r, 2500, 0.42, 0.26); this.hisir(2300, 1000, 0.36, 0.17, 0.6, 0.12); }
  }
  /** Çim biçilirken hışırtı (makineler) */
  bic(n) { if (this.c && this.c.currentTime - (this._b || 0) > 0.06) { this._b = this.c.currentTime; this.hisir(1500 + Math.random() * 1200, 900, 0.1, Math.min(0.09, 0.02 + n * 0.0006), 0.7); } }
  altin() { [1568, 2093, 2637].forEach((f, i) => this.ton(f, 0.28, 0.07, 'sine', i * 0.05)); }
  sat(k = 1) { const n = Math.min(9, 3 + Math.floor(Math.log10(k + 1) * 1.6)); for (let i = 0; i < n; i++) this.ton(880 * 2 ** ([0, 4, 7, 12, 16, 19, 24, 28, 31][i] / 12), 0.12, 0.07, 'triangle', i * 0.045); this.hisir(700, 1900, 0.3, 0.12); }
  al() { this.ton(523, 0.1, 0.09, 'triangle'); this.ton(784, 0.16, 0.09, 'triangle', 0.08); }
  yeniAlet() { [523, 659, 784, 1047].forEach((f, i) => this.ton(f, 0.32, 0.1, 'triangle', i * 0.09)); this.hisir(1200, 5000, 0.5, 0.07, 0.6, 0.25); }
  olmaz() { this.ton(196, 0.14, 0.09, 'square', 0, 0.8); }
  tik() { this.ton(1200, 0.03, 0.035, 'triangle'); }
  buldun() { [784, 988, 1175, 1568].forEach((f, i) => this.ton(f, 0.4, 0.08, 'sine', i * 0.1)); }
  fisek() { this.hisir(300, 90, 0.7, 0.3, 0.5, 0, 'lowpass'); this.hisir(5000, 2500, 0.6, 0.05, 0.6, 0.12); }
  vur() { this.hisir(240, 90, 0.12, 0.4, 0.7, 0, 'lowpass'); this.ton(120, 0.09, 0.16, 'sine', 0, 0.6); }
  duduk(n = 1) { for (let i = 0; i < n; i++) { const g = i * 0.42, u = i === n - 1 ? 0.75 : 0.26; this.ton(2850, u, 0.05, 'square', g); this.ton(2980, u, 0.05, 'square', g); } }
  sevinc(guc = 1) { this.hisir(480, 900, 2.6, 0.32 * guc, 0.45); this.hisir(900, 1500, 1.9, 0.14 * guc, 0.6, 0.15); }
  tribun(o) { if (this.c) this.ug.gain.setTargetAtTime(0.006 + 0.06 * o, this.c.currentTime, 0.6); }
  motor(id, calis, hiz) {
    if (!this.c) return; const TUR = { misina: [118, 'sawtooth', 0.05, 1500], motorlu: [64, 'sawtooth', 0.075, 800], traktor: [47, 'sawtooth', 0.09, 640], bicer: [36, 'sawtooth', 0.11, 520], itmeli: [0, 'square', 0.05, 0] }[id];
    if (this.mId !== id) { this.motorKapat(); if (TUR) { const c = this.c, g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = TUR[3] || 2600; g.gain.value = 0; const o = [];
      if (TUR[0]) for (const k of [1, 1.503, 0.5]) { const q = c.createOscillator(); q.type = TUR[1]; q.frequency.value = TUR[0] * k; q.connect(f); q.start(); o.push([q, k]); } else { f.type = 'bandpass'; f.Q.value = 1.6; const lg = c.createGain(); lg.gain.value = 0.5; const l = c.createOscillator(); l.type = 'square'; l.frequency.value = 14; l.connect(lg); const ga = c.createGain(); ga.gain.value = 0.5; lg.connect(ga.gain); const s = this._gur(f, true); f.connect(ga); ga.connect(g); l.start(); o.push([l, 0], [s, 0]); }
      if (TUR[0]) f.connect(g); g.connect(this.ana); this.mt = { g, o, T: TUR, f }; } this.mId = id; }
    const m = this.mt; if (!m) return; const t = this.c.currentTime, bos = TUR[0] ? (id === 'misina' ? 0.25 : 0.4) : 0; m.g.gain.setTargetAtTime(m.T[2] * (calis ? 1 : bos), t, 0.08);
    for (const [q, k] of m.o) if (k) q.frequency.setTargetAtTime(m.T[0] * k * (calis ? (id === 'misina' ? 1.7 : 1.15 + hiz * 0.06) : 0.8), t, 0.12); else if (q.frequency) q.frequency.setTargetAtTime(6 + hiz * 7, t, 0.1);
  }
  motorKapat() { if (this.mt) { const m = this.mt; m.g.gain.setTargetAtTime(0, this.c.currentTime, 0.05); for (const [q] of m.o) q.stop(this.c.currentTime + 0.4); this.mt = null; } this.mId = null; }
}
