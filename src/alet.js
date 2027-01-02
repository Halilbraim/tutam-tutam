// Eldeki alet: modeli, hareketi ve ne zaman nereyi kestiği.
import * as THREE from 'three';
import { aletBilgi, deger, kesHizi, Z } from './ekonomi.js';
import { yonKod, KAT, YAMA, YAKIN, YAKIN_YAY } from './saha.js';
import { MAKINE } from './modeller.js';
import { EL_ALETI, OMUZ } from './el.js';
import { GOZ, Kisi } from './kisi.js';
import { ortak } from './cim.js';

const _bas = new THREE.Vector3();

/** Oyuncu tribün çatısının gölgesinde mi (0-1): cim.js golge() ile aynı hesap */
function catiGolge(x, z) { const g = ortak.uGunes.value, k = 23 / g.y, qx = Math.abs(x + g.x * k) - 74 + 26, qz = Math.abs(z + g.z * k) - 52 + 26, d = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - 26, t = Math.max(0, Math.min(1, (d + 1.5) / 3)); return t * t * (3 - 2 * t); }

/** Dışarıdan görünen karakterin elindeki alet: göze göre [y, z, aşağı eğimi (rad), x, gövdenin dönüşü]. Kendi gözünden bakarken alet ayrıca, kameraya göre çizilir. */
const DUNYADA = { tirnak: [-0.30, 0.02, -0.55], kagit: [-0.30, 0.02, -0.55], cim: [-0.22, 0.06, -0.62], cit: [-0.22, 0.08, -0.62], akulu: [-0.30, 0.04, -0.50], budayici: [-0.26, 0.14, -0.40, -0.10, -0.30], orak: [-0.24, 0.02, -0.55], tirpan: [-0.12, 0.30, -0.56, -0.26, -0.5], misina: [-0.30, 0.48, -0.43, -0.20, -0.45] }, sar = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Egzozun ağzı (yana, yukarı, öne; m), dumanın boyu ve saniyedeki nefes sayısı */
const EGZOZ = { motorlu: [0.22, 0.36, 0.05, 0.10, 5], silindirli: [0.16, 0.48, 0.10, 0.10, 5], sifir: [0.26, 0.50, -1.10, 0.11, 7], kanatli: [0.25, 1.62, -0.72, 0.15, 8], traktor: [0.40, 1.06, 0.42, 0.13, 7], bicer: [-0.5, 3.32, -2.2, 0.24, 9] };

export class Alet {
  constructor(G) {
    this.G = G; this.el = new THREE.Scene(); this.kam = new THREE.PerspectiveCamera(58, 1, 0.01, 10); this.i = -1; this.t = 0; this.p = 0; this.bek = 0; this.butce = 0; this.dir = 1;
    this.gun = new THREE.DirectionalLight(0xffffff, 2.4); this.hem = new THREE.HemisphereLight(0xe6f0ff, 0x6b7d4a, 1.9); this.el.add(this.gun, this.hem); this.kok = new THREE.Group(); this.el.add(this.kok); this.eski = null;
    { const g = new THREE.Group(), dk = new THREE.Group(); g.add(dk); g.visible = false; G.sahne.add(g); this.yaya = { g, dk, k: new Kisi(g, [], !!G.tel), yon: 0, don: 0 }; } // yürüyen karakter: gözünden bakınca bedeni, dışarıdan bakınca elinde aletiyle
  }
  kur() {
    const { G } = this, i = G.D.alet, a = aletBilgi(i), g = deger(G.D, 'genislik'); if (this.i === i && this.gen === g && this.zor === Z) return;
    const yeni = this.i !== i; this.i = i; this.zor = Z; this.gen = g; this.a = a; this.eski = null;
    if (this.m) { this.m.g.removeFromParent(); this.m.g.traverse(o => { if (o.geometry && !o.geometry.userData.kalici) o.geometry.dispose(); }); }
    this.makine = a.tur === 'makine' || a.tur === 'arac';
    MAKINE.tel = !!G.tel; this.m = this.makine ? MAKINE[a.id](a.g * g) : EL_ALETI[a.id]();
    if (!this.makine) this.m.g.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = o.receiveShadow = true; }); (this.makine ? G.sahne : this.kok).add(this.m.g);
    this.dm?.g.removeFromParent(); this.dm = null; if (!this.makine && !G.tel) { this.dm = EL_ALETI[a.id](); for (const e of this.dm.eller) e.kes(0.070); this.yaya.dk.add(this.dm.g); } this.yaya.k.eller = this.dm?.eller || [];
    if (yeni) { this.p = 0; this.cek = 0; this.bek = 0.25; G.oyuncu.govde = G.oyuncu.yon; }
  }
  /** Eldeki aletin kendi üstüne düşen gölgesi */
  golge(v, n = 2048) { const g = this.gun; if (g.castShadow === v && (!v || g.shadow.mapSize.x === n)) return; g.castShadow = v; if (v) { g.shadow.map?.dispose(); g.shadow.map = null; g.shadow.mapSize.setScalar(n); Object.assign(g.shadow.camera, { left: -0.95, right: 0.95, top: 0.95, bottom: -0.95, near: 0.1, far: 6 }); g.shadow.normalBias = 0.0035; g.shadow.bias = -0.0006; g.shadow.radius = 2.2; g.shadow.intensity = 0.85; } }
  /** Dünya ışığını eldeki alete uydurur */
  isik(st) { this.gun.position.copy(st.gunes.position).normalize().multiplyScalar(3); this.gun.position.z = Math.abs(this.gun.position.z); this.gun.color.copy(st.gunes.color); this.gunG = st.gunes.intensity; this.hem.intensity = st.hem.intensity; this.el.environment = st.cevre.texture; this.el.environmentIntensity = 0.6; }

  /** Makineyi kullanan karakter: araçta oturur, itilen makinenin arkasında yürür. Kendi gözünden bakarken başı çizilmez. */
  kisiGoster(d = 0) {
    if (this.G.vitrin?.acik) return this.G.vitrin.guncelle(d); const { G, m } = this, k = m?.kisi, o = G.oyuncu, gorunur = G.basladi && ['oyun', 'panel', 'menu', 'son', 'foto'].includes(G.kip), dis = !!(G.dis || G.kamUzak), c = Math.cos(o.govde), s = Math.sin(o.govde), f = o.yon - o.govde, sevinir = G.kip === 'son' && !G.kapali, icinde = G.kip === 'foto' && (k || this.yaya.k).bas.getWorldPosition(_bas).distanceTo(G.kam.position) < 0.7; /* fotoğraf kamerası karakterin başından başlar: uzaklaşana kadar kendi yüzünün içini görmesin */ this.yaya.g.visible = gorunur && (!k || sevinir) && !icinde; if (k) { k.g.visible = !sevinir; for (const e of k.eller) e.g.visible = !sevinir; }
    if (sevinir) return this.sevin(d); if (!k) { if (gorunur) this.yayaGoster(d, dis); return; } k.birinci(!dis || icinde);
    if (m.dur) k.yuru(d, o.vx * c - o.vz * s, o.vx * s + o.vz * c, ...m.dur, o.adim / (2 * Math.PI) % 1); k.guncelle(d, o.don || 0, dis ? null : sar(f));
  }
  /** Elinde aletle yürüyen karakter. Alçak aletlerde eğilir ve çömelir; kameranın yeri göz olacak biçimde yerleşir. */
  yayaGoster(d, dis) {
    const { G, yaya: Y } = this, o = G.oyuncu, K = Y.k, a = this.a, egim = o.egim, ilk = !Y.var; Y.var = true; let f = sar(o.yon - Y.yon); if (ilk || Math.hypot(o.x - Y.g.position.x, o.z - Y.g.position.z) > 4) { Y.yon = o.yon; f = 0; }
    Y.don = o.hiz > 0.25 ? 0 : Math.abs(f) > 0.75 ? 1 : Math.abs(f) < 0.10 ? 0 : Y.don; if (o.hiz > 0.25 || Y.don || o.oturan) Y.yon = sar(Y.yon + f * Math.min(1, d * (o.hiz > 0.25 ? 9 : 5))); f = sar(o.yon - Y.yon); // dururken önce baş döner, sonra ayaklar
    const E = o.goz, u = GOZ[1] + GOZ[2] * Math.max(0, -Math.sin(egim)) * (dis ? 0 : 1), sn = Math.sin(Y.yon), cs = Math.cos(Y.yon); Y.g.position.set(o.x + Math.sin(o.yon) * u, 0, o.z + Math.cos(o.yon) * u); Y.g.rotation.y = Y.yon; K.oturmus = !!o.oturan;
    if (o.oturan) { const y = E - GOZ[0] - 0.53, z = -0.05; K.otur({ kalca: [y, z], egim: -5, diz: [0.125, y + 0.05, z - 0.42], bilek: [0.125, Math.max(0.1, y - 0.37), z - 0.43] }); }
    else { const e = Math.max(2, Math.min(44, (1.62 - E) * 112)), r = e * Math.PI / 180; K.yuru(d, o.vx * cs - o.vz * sn, o.vx * sn + o.vz * cs, Math.sin(r) * 0.53 + 0.01, e, o.adim / (2 * Math.PI) % 1, E - GOZ[0] - 0.53 * Math.cos(r), Math.sin(r) * 0.26, Y.don); }
    const D = DUNYADA[a.id], dm = this.dm; if (dm && D) { Y.dk.visible = !o.oturan; Y.dk.position.set(D[3] || 0, Math.min(E, 1.62) + D[0], D[1] - GOZ[1]); K.burk = dis && !o.oturan && D[4] || 0; Y.dk.rotation.set(D[2], f * 0.6, 0, 'YXZ'); dm.oyna(this.p, this.t, this.calis, this.dir); Y.dk.updateMatrixWorld(true); } K.eller = o.oturan || !dm ? [] : dm.eller;
    K.basE = Math.max(-0.5, Math.min(0.5, egim * 0.5 + 0.2)); K.sev = Math.max(0, K.sev - d * 3); K.guncelle(d, 0, dis ? null : f); K.birinci(!dis, Y.dk); if (G.tel && !dis) K.kolGoster(false); else if (G.tel) K.kolGoster(true); // telefonda ekran dar: kollar yalnız aletle çizilir
  }
  /** Saha bitince karakter kupanın yanında sevinir, yüzü kameraya döner */
  sevin(d) { const { G, yaya: Y } = this, K = Y.k, k = G.kam.position; Y.g.position.set(1.75, 0, 1.15); const h = Math.atan2(Y.g.position.x - k.x, Y.g.position.z - k.z); if (!Y.sev) { Y.sev = true; Y.yon = h; } Y.yon = sar(Y.yon + sar(h - Y.yon) * Math.min(1, d * 1.5)); Y.g.rotation.y = Y.yon; Y.dk.visible = false; Y.var = false; K.eller = []; K.oturmus = false; K.basE = K.burk = 0; K.sev += ((Math.sin(K.t * 0.5) > -0.55 ? 1 : 0.12) - K.sev) * Math.min(1, d * 3); K.yuru(d, 0, 0, 0, 0); K.guncelle(d, 0, null); K.birinci(false, Y.dk); }
  /** Karakterin gözü: [yerden yükseklik, oyuncunun yerinden öne uzaklık]. Göz boynun çevresinde döner: arkaya ya da aşağı bakınca beden doğru yerinde görünür. */
  goz(yon, egim) { const k = this.m?.kisi, o = this.G.oyuncu; if (!k || k.goz[0] < 1.61 && !k.goz[1]) return null; const mo = this.a.tur === 'arac' ? 0 : this.a.on, [gx, gz] = o.govdeIleri, z = mo - k.goz[1], u = GOZ[1] + GOZ[2] * Math.max(0, -Math.sin(egim)); return [o.x + gx * z - Math.sin(yon) * u, k.goz[0], o.z + gz * z - Math.cos(yon) * u]; }

  /** Kayan nişan (saha.js yanas): kaydığı öbek yarılanana (misinada bitene) ya da bakış kıpırdayana kadar orada durur, işaret titremez */
  nisanla(x, z, R, menzil, ic, yeter, aci) {
    const S = this.G.saha, k = this.kay; if (k?.kaydi && k.S === S && k.R === R && k.i === this.i && Math.abs(sar(k.aci - aci)) < 0.12 && Math.hypot(k.gx - x, k.gz - z) < Math.min(0.03, R * 0.4) && S.izSay(k.x, k.z, R, ic).n > (yeter ? k.n / 2 : 0)) return k;
    return this.kay = Object.assign(S.yanas(x, z, R, menzil, ic, yeter), { S, R, i: this.i, aci, gx: x, gz: z });
  }

  guncelle(d) {
    { const o = this.G.oyuncu, h = 1 - ortak.uGolgeK.value * 1.35 * catiGolge(o.x, o.z); this.isk = (this.isk ?? h) + (h - (this.isk ?? h)) * Math.min(1, d * 5); this.gun.intensity = (this.gunG || 0) * this.isk; }
    this.kur(); const { G, a, m } = this, o = G.oyuncu, D = G.D, g = this.gen, h = kesHizi(D), S = G.saha, yer = G.gorev.torbasiz ? 1e9 : Math.max(0, G.torbaBoy() - D.torba), bas = G.girdi.kes && G.kip === 'oyun' && !o.oturan; this.t += d; this.cek = o.oturan ? Math.max(0, this.cek - d * 3) : Math.min(1, (this.cek || 0) + d * 3.5);
    const [fx, fz] = o.ileri, aci = Math.atan2(fz, fx), N = ortak.uN.value, N2 = ortak.uN2.value; let calis = false; this.bek -= d;
    if (a.tur === 'nokta') {
      // Bakılan yer kesilir ve parlar, yerde halka yoktur. Orada çim bitmişse nişan en yakın uzun çime kayar.
      const r = a.r * g, L = a.boy * g, n = this.nisanla(o.nisan.x, o.nisan.z, a.boy ? Math.hypot(r, L) : r, r + YAKIN, a.boy ? (x, z) => Math.abs(x * fx + z * fz) < L && Math.abs(x * fz - z * fx) < r : (x, z) => x * x + z * z < r * r, 0.7, aci);
      N.set(n.x, n.z, o.oturan ? 0 : r, o.oturan ? 0 : a.boy ? 3 : 1); if (a.boy) N2.set(0, a.boy * g, aci, 0);
      if (bas && this.bek <= 0) { if (yer < 1) { G.torbaDolu(); this.bek = 0.3; } else { S.sifirla(a.derin); G.kesildi(a.boy ? S.serit(n.x, n.z, n.x, n.z, aci, r, a.boy * g, yonKod(fx, fz), yer) : S.daire(n.x, n.z, r, yonKod(fx, fz), yer), n.x, n.z, true); this.bek = a.sure / h; this.p = 0.0001; G.ses.kes(a.id, G.ritimOran()); } }
      if (this.p > 0) { this.p += d * h / a.sure * 1.05; if (this.p >= 1) this.p = 0; }
    } else if (a.tur === 'yay') {
      // yayın ortası bakılan yere gelir: merkezi oyuncunun önüne ya da arkasına kayar, biçilen alan değişmez
      const pay = a.cift ? 1 : 0.62, r1 = a.r0 + (a.r1 - a.r0) * g, ac = a.aci * g, or = (a.r0 + r1) / 2, u = Math.max(0.55, Math.hypot(o.nisan.x - o.x, o.nisan.z - o.z)), bx = o.x + fx * u, bz = o.z + fz * u;
      // kayma vuruş başlarken belli olur, savururken değişmez: biçtikçe yay kaçmasın
      if (!(this.p > 0)) { const n = this.nisanla(bx, bz, Math.hypot(r1 * Math.sin(Math.min(ac, 1.57)), r1 - a.r0 * Math.cos(Math.min(ac, 1.57))), YAKIN_YAY, (x, z) => { const q = x * fx + z * fz + or, v = z * fx - x * fz, m = Math.hypot(q, v); return m >= a.r0 && m <= r1 && Math.abs(Math.atan2(v, q)) <= ac; }, 0.7, aci); this.yx = n.x - bx; this.yz = n.z - bz; }
      const mx = bx - fx * or + (this.yx || 0), mz = bz - fz * or + (this.yz || 0); N.set(mx, mz, 0, 2); N2.set(a.r0, r1, aci, ac);
      if (bas && this.p === 0 && this.bek <= 0) { if (yer < 1) { G.torbaDolu(); this.bek = 0.3; } else { this.p = 0.0001; this.kesti = 0; if (a.cift) this.dir = -this.dir; else { this.dir = 1; G.ses.kes(a.id, G.ritimOran()); } } } calis = bas && !!a.cift;
      if (this.p > 0) {
        const e = Math.min(1, this.p / pay); this.p += d * h / a.sure; const s = Math.min(1, this.p / pay), f = x => x * x * (3 - 2 * x);
        if (e < 1) { // bıçak sağdan sola giderken geçtiği dilimi biçer; budayıcı dönerken soldan sağa da
          const ters = this.dir < 0, b1 = ac - 2 * ac * f(e), b0 = s >= 1 ? -ac : ac - 2 * ac * f(s), a1 = ters ? -b0 : b1, a0 = ters ? -b1 : b0, c = aci + (a0 + a1) / 2, uz = KAT > 1; S.sifirla(uz ? a.derin : undefined); S.yay(mx, mz, aci, a0, a1 + (uz ? 0 : 0.02), a.r0, r1, yonKod(fx, fz), yer);
          if (S.s.n) G.kesildi(S.s, mx + Math.cos(c) * (a.r0 + r1) / 2, mz + Math.sin(c) * (a.r0 + r1) / 2, true);
        }
        if (this.p >= 1) this.p = 0;
      }
    } else if (a.tur === 'misina') {
      // misina çimi seyrelterek biçer: dairede tek tutam kalmayana kadar yerinden ayrılmaz, yoksa gücü dağılır ve aynı yer iki kat uzun sürer
      const r = a.r * g, n_ = this.nisanla(o.nisan.x, o.nisan.z, r, r + YAKIN, (x, z) => x * x + z * z < r * r, 0, 0); N.set(n_.x, n_.z, r, 1); calis = bas;
      this.butce = Math.min(this.butce + a.hiz * h * (KAT > 1 ? g * g : g) * d, a.hiz * 0.25);
      if (bas) { if (yer < 1) G.torbaDolu(); else if (this.butce >= Math.min(yer, YAMA * YAMA)) { const n = Math.min(yer, Math.floor(this.butce)), y = yonKod(fx, fz); if (KAT > 1) { S.sifirla(1); S.serp(n_.x, n_.z, r, y, Math.floor(n)); } else { S.sifirla(); S.daire(n_.x, n_.z, r, y, n); } this.butce -= S.s.n; if (S.s.n) G.kesildi(S.s, n_.x, n_.z, true); } }
    } else {
      N.set(0, 0, 0, 0); const [gx, gz] = o.govdeIleri, x = o.x + gx * a.on, z = o.z + gz * a.on, w = a.g * g; calis = o.hiz > 0.15;
      if (!this.eski || Math.hypot(x - this.eski[0], z - this.eski[1]) > 3) this.eski = [x, z, gx, gz];
      if (calis && G.kip === 'oyun') { if (KAT > 1) { S.sifirla(a.derin); if (a.id === 'silindirli') S.damaKur(); S.gecis(this.eski, x, z, gx, gz, w, yonKod(gx, gz), yer); } else { S.sifirla(); if (a.id === 'silindirli') S.damaKur(); S.serit(this.eski[0], this.eski[1], x, z, Math.atan2(gz, gx), w, 0.12, yonKod(gx, gz), yer); } if (S.s.n) G.kesildi(S.s, x, z, false, w); if (yer < 1 && !S.acik(x + gx * 0.4, z + gz * 0.4)) G.torbaDolu(); }
      this.eski = [x, z, gx, gz];
      const mo = a.tur === 'arac' ? 0 : a.on; m.g.position.set(o.x + gx * mo, 0, o.z + gz * mo); m.g.rotation.y = o.govde; m.oyna((o.vx * gx + o.vz * gz), d, this.t, o.don, o.bosta); const q = EGZOZ[a.id]; if (q && G.kip === 'oyun' && (this.eg = (this.eg || 0) - d * (0.55 + Math.min(1, o.hiz / 3))) <= 0) { this.eg = 1 / q[4]; const px = m.g.position.x - gz * q[0] + gx * q[2], pz = m.g.position.z + gx * q[0] + gz * q[2]; G.efekt.duman(px, q[1], pz, o.vx * 0.35 - gz * q[0] * 0.8, 0.7 + Math.random() * 0.4, o.vz * 0.35 + gx * q[0] * 0.8, q[3]); }
    }
    if (!this.makine) { m.oyna(this.p, this.t, calis, this.dir); const s = Math.min(1, o.hiz / 3.3), c = 1 - this.cek, k = o.k.rotation, sn = v => Math.max(-0.09, Math.min(0.09, v)), y = Math.min(1, d * 10);
      // Dönerken alet geride kalır, dururken nefesle oynar
      let dy = k.y - (this.ky ?? k.y); if (dy > Math.PI) dy -= 2 * Math.PI; else if (dy < -Math.PI) dy += 2 * Math.PI; const dx = k.x - (this.kx ?? k.x); this.ky = k.y; this.kx = k.x; const dd = Math.max(d, 0.004);
      this.sy = (this.sy || 0) + (sn(-dy / dd * 0.022) - (this.sy || 0)) * y; this.sx = (this.sx || 0) + (sn(-dx / dd * 0.022) - (this.sx || 0)) * y; const nf = Math.sin(this.t * 1.7) * 0.0022 * (1 - s);
      this.kok.position.set(Math.sin(o.adim) * 0.009 * s, Math.abs(Math.cos(o.adim)) * 0.010 * s - c * c * (o.oturan ? 0.6 : 0.35) + nf, 0); this.kok.visible = !(o.oturan && this.cek <= 0); this.kok.rotation.set(this.sx - c * c * 0.5 + nf * 1.5, this.sy, this.sy * 0.7 + Math.sin(o.adim) * 0.012 * s); }
    this.kisiGoster(d); if (!this.makine) for (const e of m.eller) e.uy(OMUZ, this.kok);
    this.calis = calis; G.ses.motor(a.id, calis && !(yer < 1 && !this.makine), o.hiz, this.makine);
  }
}
