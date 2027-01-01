// Eldeki alet: modeli, hareketi ve ne zaman nereyi kestiği.
import * as THREE from 'three';
import { aletBilgi, deger, kesHizi, Z } from './ekonomi.js';
import { yonKod, KAT, YAMA } from './saha.js';
import { MAKINE } from './modeller.js';
import { EL_ALETI, OMUZ } from './el.js';
import { GOZ } from './kisi.js';
import { ortak } from './cim.js';

/** Oyuncu tribün çatısının gölgesinde mi (0-1): cim.js golge() ile aynı hesap */
function catiGolge(x, z) { const g = ortak.uGunes.value, k = 23 / g.y, qx = Math.abs(x + g.x * k) - 74 + 26, qz = Math.abs(z + g.z * k) - 52 + 26, d = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - 26, t = Math.max(0, Math.min(1, (d + 1.5) / 3)); return t * t * (3 - 2 * t); }

/** Egzozun ağzı (yana, yukarı, öne; m), dumanın boyu ve saniyedeki nefes sayısı */
const EGZOZ = { motorlu: [0.22, 0.36, 0.05, 0.10, 5], traktor: [0.40, 1.06, 0.42, 0.13, 7], bicer: [-0.5, 3.32, -2.2, 0.24, 9] };

export class Alet {
  constructor(G) {
    this.G = G; this.el = new THREE.Scene(); this.kam = new THREE.PerspectiveCamera(58, 1, 0.01, 10); this.i = -1; this.t = 0; this.p = 0; this.bek = 0; this.butce = 0; this.dir = 1;
    this.gun = new THREE.DirectionalLight(0xffffff, 2.4); this.hem = new THREE.HemisphereLight(0xe6f0ff, 0x6b7d4a, 1.9); this.el.add(this.gun, this.hem); this.kok = new THREE.Group(); this.el.add(this.kok); this.eski = null;
  }
  kur() {
    const { G } = this, i = G.D.alet, a = aletBilgi(i), g = deger(G.D, 'genislik'); if (this.i === i && this.gen === g && this.zor === Z) return;
    const yeni = this.i !== i; this.i = i; this.zor = Z; this.gen = g; this.a = a; this.eski = null;
    if (this.m) { this.m.g.removeFromParent(); this.m.g.traverse(o => { if (o.geometry && !o.geometry.userData.kalici) o.geometry.dispose(); }); }
    this.surucuVar = false; this.makine = a.tur === 'makine' || a.tur === 'arac';
    MAKINE.tel = !!G.tel; this.m = this.makine ? MAKINE[a.id](a.g * g) : EL_ALETI[a.id]();
    if (!this.makine) this.m.g.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = o.receiveShadow = true; }); (this.makine ? G.sahne : this.kok).add(this.m.g);
    if (yeni) { this.p = 0; this.cek = 0; this.bek = 0.25; G.oyuncu.govde = G.oyuncu.yon; }
  }
  /** Eldeki aletin kendi üstüne düşen gölgesi */
  golge(v, n = 2048) { const g = this.gun; if (g.castShadow === v && (!v || g.shadow.mapSize.x === n)) return; g.castShadow = v; if (v) { g.shadow.map?.dispose(); g.shadow.map = null; g.shadow.mapSize.setScalar(n); Object.assign(g.shadow.camera, { left: -0.95, right: 0.95, top: 0.95, bottom: -0.95, near: 0.1, far: 6 }); g.shadow.normalBias = 0.0035; g.shadow.bias = -0.0006; g.shadow.radius = 2.2; g.shadow.intensity = 0.85; } }
  /** Dünya ışığını eldeki alete uydurur */
  isik(st) { this.gun.position.copy(st.gunes.position).normalize().multiplyScalar(3); this.gun.position.z = Math.abs(this.gun.position.z); this.gun.color.copy(st.gunes.color); this.gunG = st.gunes.intensity; this.hem.intensity = st.hem.intensity; this.el.environment = st.cevre.texture; this.el.environmentIntensity = 0.6; }

  /** Makineyi kullanan karakter: araçta oturur, itilen makinenin arkasında yürür. Kendi gözünden bakarken başı çizilmez. */
  kisiGoster(d = 0) {
    const { G, m } = this, k = m?.kisi; this.surucuVar = !!k; if (!k) return; const o = G.oyuncu, dis = !!(G.dis || G.kamUzak), c = Math.cos(o.govde), s = Math.sin(o.govde), f = o.yon - o.govde; k.birinci(!dis);
    if (m.dur) k.yuru(d, o.vx * c - o.vz * s, o.vx * s + o.vz * c, ...m.dur); k.guncelle(d, o.don || 0, dis ? null : Math.atan2(Math.sin(f), Math.cos(f)));
  }
  /** Karakterin gözü: [yerden yükseklik, oyuncunun yerinden öne uzaklık]. Göz boynun çevresinde döner: arkaya ya da aşağı bakınca beden doğru yerinde görünür. */
  goz(yon, egim) { const k = this.m?.kisi, o = this.G.oyuncu; if (!k || k.goz[0] < 1.61 && !k.goz[1]) return null; const mo = this.a.tur === 'arac' ? 0 : this.a.on, [gx, gz] = o.govdeIleri, z = mo - k.goz[1], u = GOZ[1] + GOZ[2] * Math.max(0, -Math.sin(egim)); return [o.x + gx * z - Math.sin(yon) * u, k.goz[0], o.z + gz * z - Math.cos(yon) * u]; }

  guncelle(d) {
    { const o = this.G.oyuncu, h = 1 - ortak.uGolgeK.value * 1.35 * catiGolge(o.x, o.z); this.isk = (this.isk ?? h) + (h - (this.isk ?? h)) * Math.min(1, d * 5); this.gun.intensity = (this.gunG || 0) * this.isk; }
    this.kur(); const { G, a, m } = this, o = G.oyuncu, D = G.D, g = this.gen, h = kesHizi(D), S = G.saha, yer = G.gorev.torbasiz ? 1e9 : Math.max(0, G.torbaBoy() - D.torba), bas = G.girdi.kes && G.kip === 'oyun' && !o.oturan; this.t += d; this.cek = o.oturan ? Math.max(0, this.cek - d * 3) : Math.min(1, (this.cek || 0) + d * 3.5);
    const [fx, fz] = o.ileri, aci = Math.atan2(fz, fx), N = ortak.uN.value, N2 = ortak.uN2.value; let calis = false; this.bek -= d;
    if (a.tur === 'nokta') {
      const r = a.r * g, n = o.nisan;
      // nişan alınan yer zaten biçilmişse alet hemen yanındaki çime kayar
      if (!S.dikVar(n.x, n.z, r)) { const y = S.enYakin(n.x, n.z, 1); if (y && y.d < r + 0.17) n.set(y.x, n.y, y.z); }
      N.set(n.x, n.z, o.oturan ? 0 : r, o.oturan ? 0 : 1);
      if (bas && this.bek <= 0) { if (yer < 1) { G.torbaDolu(); this.bek = 0.3; } else { S.sifirla(a.derin); G.kesildi(S.daire(o.nisan.x, o.nisan.z, r, yonKod(fx, fz), yer), o.nisan.x, o.nisan.z, true); this.bek = a.sure / h; this.p = 0.0001; G.ses.kes(a.id, G.ritimOran()); } }
      if (this.p > 0) { this.p += d * h / a.sure * 1.05; if (this.p >= 1) this.p = 0; }
    } else if (a.tur === 'yay') {
      // yayın ortası bakılan yere gelir: merkezi oyuncunun önüne ya da arkasına kayar, biçilen alan değişmez
      const r1 = a.r0 + (a.r1 - a.r0) * g, ac = a.aci * g, kay = Math.max(0.55, Math.hypot(o.nisan.x - o.x, o.nisan.z - o.z)) - (a.r0 + r1) / 2, mx = o.x + fx * kay, mz = o.z + fz * kay; N.set(mx, mz, 0, 2); N2.set(a.r0, r1, aci, ac);
      if (bas && this.p === 0 && this.bek <= 0) { if (yer < 1) { G.torbaDolu(); this.bek = 0.3; } else { this.p = 0.0001; this.kesti = 0; G.ses.kes(a.id, G.ritimOran()); } }
      if (this.p > 0) {
        const e = Math.min(1, this.p / 0.62); this.p += d * h / a.sure; const s = Math.min(1, this.p / 0.62), f = x => x * x * (3 - 2 * x);
        if (e < 1) { // bıçak sağdan sola giderken geçtiği dilimi biçer
          const a1 = ac - 2 * ac * f(e), a0 = ac - 2 * ac * f(s), c = aci + (a0 + a1) / 2, uz = KAT > 1; S.sifirla(uz ? 1 : undefined); S.yay(mx, mz, aci, s >= 1 ? -ac : a0, a1 + (uz ? 0 : 0.02), a.r0, r1, yonKod(fx, fz), yer);
          if (S.s.n) G.kesildi(S.s, mx + Math.cos(c) * (a.r0 + r1) / 2, mz + Math.sin(c) * (a.r0 + r1) / 2, true);
        }
        if (this.p >= 1) this.p = 0;
      }
    } else if (a.tur === 'misina') {
      const r = a.r * g; N.set(o.nisan.x, o.nisan.z, r, 1); calis = bas;
      this.butce = Math.min(this.butce + a.hiz * h * (KAT > 1 ? g * g : g) * d, a.hiz * 0.25);
      if (bas) { if (yer < 1) G.torbaDolu(); else if (this.butce >= Math.min(yer, YAMA * YAMA)) { const n = Math.min(yer, Math.floor(this.butce)), y = yonKod(fx, fz); if (KAT > 1) { S.sifirla(1); S.serp(o.nisan.x, o.nisan.z, r, y, Math.floor(n)); } else { S.sifirla(); S.daire(o.nisan.x, o.nisan.z, r, y, n); } this.butce -= S.s.n; if (S.s.n) G.kesildi(S.s, o.nisan.x, o.nisan.z, true); } }
    } else {
      N.set(0, 0, 0, 0); const [gx, gz] = o.govdeIleri, x = o.x + gx * a.on, z = o.z + gz * a.on, w = a.g * g; calis = o.hiz > 0.15;
      if (!this.eski || Math.hypot(x - this.eski[0], z - this.eski[1]) > 3) this.eski = [x, z, gx, gz];
      if (calis && G.kip === 'oyun') { if (KAT > 1) { S.sifirla(a.derin); S.gecis(this.eski, x, z, gx, gz, w, yonKod(gx, gz), yer); } else { S.sifirla(); S.serit(this.eski[0], this.eski[1], x, z, Math.atan2(gz, gx), w, 0.12, yonKod(gx, gz), yer); } if (S.s.n) G.kesildi(S.s, x, z, false, w); if (yer < 1 && !S.acik(x + gx * 0.4, z + gz * 0.4)) G.torbaDolu(); }
      this.eski = [x, z, gx, gz];
      const mo = a.tur === 'arac' ? 0 : a.on; m.g.position.set(o.x + gx * mo, 0, o.z + gz * mo); m.g.rotation.y = o.govde; m.oyna((o.vx * gx + o.vz * gz), d, this.t, o.don); const q = EGZOZ[a.id]; if (q && G.kip === 'oyun' && (this.eg = (this.eg || 0) - d * (0.55 + Math.min(1, o.hiz / 3))) <= 0) { this.eg = 1 / q[4]; const px = m.g.position.x - gz * q[0] + gx * q[2], pz = m.g.position.z + gx * q[0] + gz * q[2]; G.efekt.duman(px, q[1], pz, o.vx * 0.35 - gz * q[0] * 0.8, 0.7 + Math.random() * 0.4, o.vz * 0.35 + gx * q[0] * 0.8, q[3]); }
    }
    if (!this.makine) { m.oyna(this.p, this.t, calis); const s = Math.min(1, o.hiz / 3.3), c = 1 - this.cek, k = o.k.rotation, sn = v => Math.max(-0.09, Math.min(0.09, v)), y = Math.min(1, d * 10);
      // Dönerken alet geride kalır, dururken nefesle oynar
      let dy = k.y - (this.ky ?? k.y); if (dy > Math.PI) dy -= 2 * Math.PI; else if (dy < -Math.PI) dy += 2 * Math.PI; const dx = k.x - (this.kx ?? k.x); this.ky = k.y; this.kx = k.x; const dd = Math.max(d, 0.004);
      this.sy = (this.sy || 0) + (sn(-dy / dd * 0.022) - (this.sy || 0)) * y; this.sx = (this.sx || 0) + (sn(-dx / dd * 0.022) - (this.sx || 0)) * y; const nf = Math.sin(this.t * 1.7) * 0.0022 * (1 - s);
      this.kok.position.set(Math.sin(o.adim) * 0.009 * s, Math.abs(Math.cos(o.adim)) * 0.010 * s - c * c * (o.oturan ? 0.6 : 0.35) + nf, 0); this.kok.visible = !(o.oturan && this.cek <= 0); this.kok.rotation.set(this.sx - c * c * 0.5 + nf * 1.5, this.sy, this.sy * 0.7 + Math.sin(o.adim) * 0.012 * s); }
    this.kisiGoster(d); if (!this.makine) for (const e of m.eller) e.uy(OMUZ, this.kok);
    this.calis = calis; G.ses.motor(a.id, calis && !(yer < 1 && a.tur === 'misina'), o.hiz, this.makine);
  }
}
