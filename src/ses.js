// Kesme sesleri gerçek kayıttır (kesim.gen.js), öteki sesler ve müzik oyunun içinde üretilir. Hammadde: sentez.js (efekt), beste.js (müzik), ikisi de isci.js'te çalışır.
import Isci from './isci.js?worker&inline';

const SIRA = { baslik: ['baslik'], gunduz: ['gunes', 'ikindi', 'baslik'], gece: ['gece', 'safak'] };
const MOTOR = { akulu: [0.11, 0, 1.75, 'misina'], budayici: [0.17, 0.50, 0.92, 'misina'], silindirli: [0.30, 0.66, 0.90, 'motorlu'], sifir: [0.33, 0.80, 1.14, 'traktor'], kanatli: [0.38, 0.64, 0.88, 'traktor'], misina: [0.16, 0.62, 1.12], motorlu: [0.30, 0.74, 1.05], traktor: [0.36, 0.72, 1], bicer: [0.40, 0.72, 1], itmeli: [0.20, 0, 0.7] }; // [ses, boşta hız, çalışırken hız, sesini ödünç aldığı motor]
/** Ayrı ayrı kısılabilen dallar. Ses adı burada yoksa `efekt` dalından çalar. */
export const DALLAR = ['kesim', 'motor', 'adim', 'ortam', 'bildirim'];
const DAL = { tirnak: 'kesim', kagit: 'kesim', cim: 'kesim', orak: 'kesim', tirpan: 'kesim', bicme: 'kesim', adimCim: 'adim', adimBeton: 'adim', kus: 'ortam', tik: 'bildirim' };
export class Ses {
  constructor() { this.c = null; this.duzey = { ses: 0.7, muzik: 0.6, efekt: 1 }; for (const k of DALLAR) this.duzey[k] = 1; this.yorgun = 0; this.d = {}; this.m = {}; this.yer = 'baslik'; this.no = 0; }
  ac() {
    if (this.c) { if (this.c.state === 'suspended' && !this.sus) this.c.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A(), kaz = (g, h) => { const k = c.createGain(); k.gain.value = g; k.connect(h); return k; };
    const k = this.sik = c.createDynamicsCompressor(); k.attack.value = 0.004; k.release.value = 0.18; this.cikis = kaz(1, c.destination); k.connect(this.cikis); this.son = kaz(this.duzey.ses, k); this.mk = kaz(this.duzey.muzik, this.son); this.ana = kaz(this.duzey.efekt, this.son); this.dal = { efekt: this.ana }; for (const q of DALLAR) this.dal[q] = kaz(this.duzey[q] ?? 1, this.son); this.cikisYap();
    const n = c.sampleRate * 2; this.gur = c.createBuffer(1, n, c.sampleRate); const d = this.gur.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // tribün uğultusu: saha biçildikçe yükselir
    this.ug = c.createGain(); this.ug.gain.value = 0; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 0.5; const s = this._gur(f, true); f.connect(this.ug).connect(this.dal.ortam); s.playbackRate.value = 0.8;
    try { this.isci = new Isci(); this.isci.onmessage = ({ data: m }) => this._geldi(m); this.isci.onerror = () => { this.isci = null; }; this.isci.postMessage({ is: 'efekt', sr: 32000, tur: this.tur = this.duzey.tur || 'dogal' }); } catch { this.isci = null; }
  }
  _geldi(m) {
    const c = this.c, b = (l, sr) => { const q = c.createBuffer(l.length, l[0].length, sr); l.forEach((d, i) => q.copyToChannel(d, i)); return q; };
    if (m.is === 'kesim' && m.tur !== this.tur) return; if (m.is === 'efekt' || m.is === 'kesim') { for (const k in m.s) { if (m.is === 'efekt' && DAL[k] === 'kesim' && k !== 'bicme' && m.tur !== this.tur) continue; this.d[k] = m.s[k].map(d => b([d], m.sr)); } if (m.is === 'kesim') { this.ornek('kesim', this.sonKes); return; } this.ortam(); this.muzikBak(); } else { this.m = { [m.ad]: b([m.L, m.R], m.sr) }; this.uretiliyor = null; if (this.istenen === m.ad) this._muzikCal(m.ad); }
  }
  /** Gece modu: yüksek sesler bastırılır, kısık sesler öne çıkar. Tek kanal: iki kulağa da aynı ses gider */
  cikisYap() { const g = this.duzey.gece, c = this.cikis; if (!c) return; this.sik.threshold.value = g ? -34 : -12; this.sik.ratio.value = g ? 12 : 6; this.sik.knee.value = g ? 18 : 30; c.gain.value = g ? 0.9 : 1; c.channelCountMode = this.duzey.mono ? 'explicit' : 'max'; c.channelCount = this.duzey.mono ? 1 : 2; }
  /** v: { ses, muzik, efekt, kesim, motor, adim, ortam, bildirim } 0-1; { gece, mono, surekli, kis } açık/kapalı; tur: kesme sesinin ailesi */
  ayarla(v) { Object.assign(this.duzey, v); if (!this.c) return; const t = this.c.currentTime, d = this.duzey; this.son.gain.setTargetAtTime(d.ses, t, 0.05); this.mk.gain.setTargetAtTime(d.muzik, t, 0.05); for (const k in this.dal) this.dal[k].gain.setTargetAtTime(d[k] ?? 1, t, 0.05); this.cikisYap(); if (this.isci && d.tur && d.tur !== this.tur) { this.tur = d.tur; const w = new Isci(); w.onmessage = ({ data }) => { w.terminate(); this._geldi(data); }; w.onerror = () => w.terminate(); w.postMessage({ is: 'kesim', sr: 32000, tur: d.tur }); } /* kesme sesi değişti: yenisi üretilir, gelince bir örneği çalar. Ayrı işçi: öbürü müzik üretiyorsa on saniye beklenirdi */ if (!d.muzik || !d.ses) this.muzikDur(0.3); else if (!this.calan) this.muzikBak(); }
  sustur(s) { this.sus = s; if (!this.c) return; if (s) this.c.suspend(); else this.c.resume(); }

  // ---- Müzik: parça bitince bir süre yalnız saha duyulur, sonra sıradaki gelir
  sahne(yer) { if (this.yer === yer) return; this.yer = yer; this.no = 0; this.muzikDur(2.2); clearTimeout(this.zaman); this.zaman = setTimeout(() => this.muzikBak(), 2600); }
  muzikBak() { if (!this.c || !this.isci || this.calan || !this.duzey.muzik || !this.duzey.ses) return; const l = SIRA[this.yer] || SIRA.gunduz, ad = this.istenen = l[this.no % l.length]; if (this.m[ad]) return this._muzikCal(ad); if (this.uretiliyor === ad) return; this.uretiliyor = ad; this.isci.postMessage({ is: 'muzik', ad, sr: matchMedia('(pointer: coarse)').matches ? 24000 : 32000 }); }
  _muzikCal(ad) { if (this.calan) return; const c = this.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.m[ad]; g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.linearRampToValueAtTime(1, c.currentTime + 0.8); s.connect(g).connect(this.mk); s.start(); const q = this.calan = { s, g, ad }; s.onended = () => { if (this.calan !== q) return; this.calan = null; this.no++; clearTimeout(this.zaman); this.zaman = setTimeout(() => this.muzikBak(), this.yer === 'baslik' ? 6000 : this.duzey.surekli ? 1500 : 25000 + Math.random() * 30000); }; }
  muzikDur(sn) { this.istenen = null; const q = this.calan; if (!q) return; this.calan = null; const t = this.c.currentTime; q.g.gain.cancelScheduledValues(t); q.g.gain.setTargetAtTime(0, t, sn / 4); q.s.stop(t + sn * 1.2); }

  // ---- Ortam: rüzgâr hep, gündüz kuşlar, gece cırcır böcekleri
  ortam() { if (!this.c || !this.d.ruzgar || this.rz) return; const kur = ad => { const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = this.d[ad][0]; s.loop = true; g.gain.value = 0; s.connect(g).connect(this.dal.ortam); s.start(); return g; }; this.rz = kur('ruzgar'); this.cr = kur('circir'); this.kusT = 2; }
  /** gece: 0 gündüz, 1 gece. Kuşlar akşama doğru seyrekleşir, cırcırlar karanlıkla başlar */
  ortamGuncelle(d, gece) { if (!this.rz) return; const t = this.c.currentTime; if (Math.abs((this._o ?? -1) - gece) > 0.04) { this._o = gece; this.rz.gain.setTargetAtTime(0.09, t, 1); this.cr.gain.setTargetAtTime(0.035 * Math.max(0, (gece - 0.35) / 0.65), t, 1.5); } if ((this.kusT -= d) <= 0) { this.kusT = (1.6 + 5 * gece) * (0.4 + Math.random() * 1.8); if (gece < 0.6) this.cal('kus', 0.02 + Math.random() * 0.045, 0.92 + Math.random() * 0.2, 0, Math.random() * 1.8 - 0.9); } }

  // ---- Efektler
  /** Hazır seslerden birini rastgele bir hâliyle çalar */
  cal(ad, guc = 0.5, hiz = 1, gec = 0, yan = 0) { const l = this.d[ad]; if (!l || this.sus) return false; const hedef = this.dal[DAL[ad]] || this.ana; const c = this.c, s = c.createBufferSource(), g = c.createGain(); let i = Math.floor(Math.random() * l.length); if (l.length > 1 && i === l._son) i = (i + 1) % l.length; l._son = i; s.buffer = l[i]; s.playbackRate.value = hiz; g.gain.value = guc; s.connect(g); if (yan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = yan; g.connect(p).connect(hedef); } else g.connect(hedef); s.start(c.currentTime + gec); return true; }
  _gur(hedef, dongu, t = 0, sure) { const s = this.c.createBufferSource(); s.buffer = this.gur; s.loop = !!dongu; s.connect(hedef); s.start(t || this.c.currentTime, Math.random()); if (sure) s.stop(t + sure); return s; }
  hisir(f0, f1, sure, guc, q = 0.8, gec = 0, tip = 'bandpass') { const c = this.c; if (!c) return; const t = c.currentTime + gec, f = c.createBiquadFilter(), g = c.createGain(); f.type = tip; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + sure); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(guc, t + sure * 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); f.connect(g).connect(this.ana); this._gur(f, false, t, sure); }
  ton(fr, sure, guc, tip = 'sine', gec = 0, kay = 1, dal = 'efekt') { const c = this.c; if (!c) return; const t = c.currentTime + gec, o = c.createOscillator(), g = c.createGain(); o.type = tip; o.frequency.setValueAtTime(fr, t); if (kay !== 1) o.frequency.exponentialRampToValueAtTime(fr * kay, t + sure); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(guc, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(g).connect(this.dal[dal]); o.start(t); o.stop(t + sure + 0.02); }
  /** Çan: müzikteki vibrafonla aynı aileden, bildirimler onunla konuşur */
  can(fr, guc = 0.09, gec = 0, uz = 0.9) { this.ton(fr, uz, guc, 'sine', gec, 1, 'bildirim'); this.ton(fr * 3.99, uz * 0.25, guc * 0.22, 'sine', gec, 1, 'bildirim'); }
  /** Kulak yorulmasın: durmadan kesilirse kesme sesi yarım dakikada yarıya iner, birkaç saniye susunca geri gelir */
  kisik(pay) { if (!this.c) return 1; const t = this.c.currentTime, ara = t - (this._kt ?? t); this._kt = t; this.yorgun = ara > 1.6 ? Math.max(0, this.yorgun - ara / 8) : Math.min(1, this.yorgun + pay); return this.duzey.kis === false ? 1 : 1 - 0.5 * this.yorgun; }
  /** `seri` 0-1: ritim yükseldikçe kesme sesi hafifçe incelir */
  kes(id, seri = 0) { const cit = id === 'cit'; if (cit) id = 'cim'; /* çit makası: çim makasının sesi, biraz kalın */ this.sonKes = id; this.cal(id, ({ tirnak: 0.34, kagit: 0.4, cim: 0.46, orak: 0.5, tirpan: 0.55 }[id] || 0.4) * this.kisik(id === 'orak' ? 0.02 : id === 'tirpan' ? 0.035 : 0.01), (0.95 + Math.random() * 0.1) * (1 + 0.1 * seri) * (cit ? 0.84 : 1)); }
  /** Çim biçilirken hışırtı (makineler): kısa aralıklarla üst üste çalar, orağın gerçek kaydı burada vuruş vuruş duyulurdu */
  bic(n) { if (this.c && this.c.currentTime - (this._b || 0) > 0.07) { this._b = this.c.currentTime; this.cal('bicme', Math.min(0.15, 0.04 + n * 0.001) * this.kisik(0.0025), 1.1 + Math.random() * 0.5); } }
  adim(cim, guc = 1) { this.cal(cim ? 'adimCim' : 'adimBeton', (cim ? 0.12 : 0.1) * guc, 0.9 + Math.random() * 0.2); }
  altin() { this.cal('para', 0.2, 1.12); this.can(2093, 0.05, 0.04); this.can(2637, 0.045, 0.12); }
  sat(k = 1) { const n = Math.min(8, 2 + Math.floor(Math.log10(k + 1) * 1.3)); this.cal('kasa', 0.34); for (let i = 0; i < n; i++) this.cal('para', 0.13 + 0.05 * Math.random(), 0.85 + i * 0.045, 0.1 + i * 0.055, (i % 2 ? 1 : -1) * 0.25); this.hisir(700, 1900, 0.3, 0.09); }
  al() { this.cal('tik', 0.3); this.can(523, 0.09); this.can(784, 0.09, 0.08); }
  yeniAlet() { [523, 659, 784, 1047].forEach((f, i) => this.can(f, 0.1, i * 0.1, 1.3)); [262, 392].forEach(f => this.ton(f, 1.6, 0.05, 'triangle', 0.3, 1, 'bildirim')); }
  basarim() { [659, 880, 1109, 1319].forEach((f, i) => this.can(f, 0.09, i * 0.08, 1.5)); }
  olmaz() { this.ton(233, 0.1, 0.09, 'triangle', 0, 0.9, 'bildirim'); this.ton(185, 0.16, 0.09, 'triangle', 0.09, 0.9, 'bildirim'); }
  tik(g = 0.22) { this.cal('tik', g, 0.96 + Math.random() * 0.08); }
  buldun() { [784, 988, 1175, 1568].forEach((f, i) => this.can(f, 0.085, i * 0.1, 1.1)); }
  fisek() { this.hisir(300, 90, 0.7, 0.3, 0.5, 0, 'lowpass'); this.hisir(5000, 2500, 0.6, 0.05, 0.6, 0.12); }
  vur() { this.cal('vur', 0.55, 0.95 + Math.random() * 0.1); }
  duduk(n = 1) { for (let i = 0; i < n; i++) this.cal('duduk', 0.1, i === n - 1 ? 1 : 2.2, i * 0.42); }
  sevinc(guc = 1) { this.hisir(480, 900, 2.6, 0.32 * guc, 0.45); this.hisir(900, 1500, 1.9, 0.14 * guc, 0.6, 0.15); }
  tribun(o) { if (this.c) this.ug.gain.setTargetAtTime(0.006 + 0.06 * o, this.c.currentTime, 0.6); }
  motor(id, calis, hiz) {
    if (!this.c) return; const T = MOTOR[id];
    if (this.mId !== id) { this.motorKapat(); this.mId = id; } if (!T) return; if (!this.mt) { const l = this.d['motor-' + (T[3] || id)]; if (!l) return; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = l[0]; s.loop = true; g.gain.value = 0; s.connect(g).connect(this.dal.motor); s.start(); this.mt = { s, g }; }
    const t = this.c.currentTime, it = id === 'itmeli'; this.mt.g.gain.setTargetAtTime(T[0] * (calis ? 1 : T[1] ? 0.42 : 0), t, 0.09); this.mt.s.playbackRate.setTargetAtTime(it ? Math.max(0.3, T[2] * hiz / 1.9) : calis || !T[1] ? T[2] + hiz * 0.045 : T[1], t, 0.16);
  }
  /** Ayarlarda kaydırırken o daldan bir örnek */
  ornek(dal, alet) { if (dal === 'kesim') this.cal(['tirnak', 'kagit', 'cim', 'orak', 'tirpan'].includes(alet) ? alet : 'cim', 0.45); else if (dal === 'adim') this.adim(true, 1.6); else if (dal === 'ortam') this.cal('kus', 0.09); else if (dal === 'efekt') this.cal('para', 0.2); else if (dal === 'motor') { const l = this.d['motor-motorlu']; if (!l || this._om > this.c.currentTime) return; const c = this.c, s = c.createBufferSource(), g = c.createGain(), t = c.currentTime; this._om = t + 0.5; s.buffer = l[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.3, t + 0.06); g.gain.setTargetAtTime(0, t + 0.4, 0.08); s.connect(g).connect(this.dal.motor); s.start(); s.stop(t + 0.8); } else this.tik(); }
  motorKapat() { if (this.mt) { const t = this.c.currentTime; this.mt.g.gain.setTargetAtTime(0, t, 0.08); this.mt.s.stop(t + 0.5); this.mt = null; } this.mId = null; }
}
