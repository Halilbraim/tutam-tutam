// Eldeki alet: modeli, hareketi ve ne zaman nereyi kestiği.
import * as THREE from 'three';
import { ALETLER, deger, kesHizi } from './ekonomi.js';
import { yonKod } from './saha.js';
import { EL_ALETI, MAKINE } from './modeller.js';
import { ortak } from './cim.js';

export class Alet {
  constructor(G) {
    this.G = G; this.el = new THREE.Scene(); this.kam = new THREE.PerspectiveCamera(58, 1, 0.01, 10); this.i = -1; this.t = 0; this.p = 0; this.bek = 0; this.butce = 0; this.dir = 1;
    this.gun = new THREE.DirectionalLight(0xffffff, 2.4); this.hem = new THREE.HemisphereLight(0xe6f0ff, 0x6b7d4a, 1.9); this.el.add(this.gun, this.hem); this.kok = new THREE.Group(); this.el.add(this.kok); this.eski = null;
  }
  kur() {
    const { G } = this, i = G.D.alet, a = ALETLER[i], g = deger(G.D, 'genislik'); if (this.i === i && this.gen === g) return;
    const yeni = this.i !== i; this.i = i; this.gen = g; this.a = a; this.eski = null;
    if (this.m) { this.m.g.removeFromParent(); this.m.g.traverse(o => o.geometry?.dispose()); }
    this.makine = a.tur === 'makine' || a.tur === 'arac';
    this.m = this.makine ? MAKINE[a.id](a.g * g) : EL_ALETI[a.id]();
    (this.makine ? G.sahne : this.kok).add(this.m.g);
    if (yeni) { this.p = 0; this.cek = 0; this.bek = 0.25; G.oyuncu.govde = G.oyuncu.yon; }
  }
  /** Dünya ışığını eldeki alete uydurur */
  isik(st) { this.gun.position.copy(st.gunes.position); this.gun.color.copy(st.gunes.color); this.gun.intensity = st.gunes.intensity; this.hem.intensity = st.hem.intensity; }

  guncelle(d) {
    this.kur(); const { G, a, m } = this, o = G.oyuncu, D = G.D, g = this.gen, h = kesHizi(D), S = G.saha, yer = Math.max(0, G.torbaBoy() - D.torba), bas = G.girdi.kes && G.kip === 'oyun'; this.t += d; this.cek = Math.min(1, (this.cek || 0) + d * 3.5);
    const [fx, fz] = o.ileri, aci = Math.atan2(fz, fx), N = ortak.uN.value, N2 = ortak.uN2.value; let calis = false; this.bek -= d;
    if (a.tur === 'nokta') {
      const r = a.r * g, n = o.nisan;
      // nişan alınan yer zaten biçilmişse alet hemen yanındaki çime kayar
      if (!S.dikVar(n.x, n.z, r)) { const y = S.enYakin(n.x, n.z, 1); if (y && y.d < r + 0.17) n.set(y.x, n.y, y.z); }
      N.set(n.x, n.z, r, 1);
      if (bas && this.bek <= 0) { if (yer < 1) { G.torbaDolu(); this.bek = 0.3; } else { S.sifirla(); G.kesildi(S.daire(o.nisan.x, o.nisan.z, r, yonKod(fx, fz), yer), o.nisan.x, o.nisan.z, true); this.bek = a.sure / h; this.p = 0.0001; G.ses.kes(a.id); } }
      if (this.p > 0) { this.p += d * h / a.sure * 1.05; if (this.p >= 1) this.p = 0; }
    } else if (a.tur === 'yay') {
      const r1 = a.r0 + (a.r1 - a.r0) * g, ac = a.aci * g; N.set(o.x, o.z, 0, 2); N2.set(a.r0, r1, aci, ac);
      if (bas && this.p === 0 && this.bek <= 0) { if (yer < 1) { G.torbaDolu(); this.bek = 0.3; } else { this.p = 0.0001; this.kesti = 0; G.ses.kes(a.id); } }
      if (this.p > 0) {
        const e = Math.min(1, this.p / 0.62); this.p += d * h / a.sure; const s = Math.min(1, this.p / 0.62), f = x => x * x * (3 - 2 * x);
        if (e < 1) { // bıçak sağdan sola giderken geçtiği dilimi biçer
          const a1 = ac - 2 * ac * f(e), a0 = ac - 2 * ac * f(s), c = aci + (a0 + a1) / 2; S.sifirla(); S.yay(o.x, o.z, aci, s >= 1 ? -ac : a0, a1 + 0.02, a.r0, r1, yonKod(Math.sin(c), -Math.cos(c)), yer);
          if (S.s.n) G.kesildi(S.s, o.x + Math.cos(c) * (a.r0 + r1) / 2, o.z + Math.sin(c) * (a.r0 + r1) / 2, true);
        }
        if (this.p >= 1) this.p = 0;
      }
    } else if (a.tur === 'misina') {
      const r = a.r * g; N.set(o.nisan.x, o.nisan.z, r, 1); calis = bas;
      this.butce = Math.min(this.butce + a.hiz * h * g * d, a.hiz * 0.25);
      if (bas) { if (yer < 1) G.torbaDolu(); else if (this.butce >= 1) { S.sifirla(); S.daire(o.nisan.x, o.nisan.z, r, yonKod(fx, fz), Math.min(yer, Math.floor(this.butce))); this.butce -= S.s.n; if (S.s.n) G.kesildi(S.s, o.nisan.x, o.nisan.z, true); } }
    } else {
      N.set(0, 0, 0, 0); const [gx, gz] = o.govdeIleri, x = o.x + gx * a.on, z = o.z + gz * a.on, w = a.g * g; calis = o.hiz > 0.15;
      if (!this.eski || Math.hypot(x - this.eski[0], z - this.eski[1]) > 3) this.eski = [x, z];
      if (calis && G.kip === 'oyun') { S.sifirla(); S.serit(this.eski[0], this.eski[1], x, z, Math.atan2(gz, gx), w, 0.12, yonKod(gx, gz), yer); if (S.s.n) G.kesildi(S.s, x, z, false, w); if (yer < 1 && !S.acik(x + gx * 0.4, z + gz * 0.4)) G.torbaDolu(); }
      this.eski = [x, z];
      const mo = a.tur === 'arac' ? 0 : a.on; m.g.position.set(o.x + gx * mo, 0, o.z + gz * mo); m.g.rotation.y = o.govde; m.oyna((o.vx * gx + o.vz * gz), d, this.t, o.don);
    }
    if (!this.makine) { m.oyna(this.p, this.t, calis); const s = Math.min(1, o.hiz / 3.3), c = 1 - this.cek; this.kok.position.set(Math.sin(o.adim) * 0.008 * s, Math.abs(Math.cos(o.adim)) * 0.009 * s - c * c * 0.35, 0); }
    this.calis = calis; G.ses.motor(a.id, calis && !(yer < 1 && a.tur === 'misina'), o.hiz, this.makine);
  }
}
