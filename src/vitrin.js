// Karakter vitrini: kurulumun "Karakter" adımında ve mola menüsünden açılınca karakter sahanın kenarında durur, kamera önüne geçer. Sürükleyince döner.
import * as THREE from 'three';
import { ortak } from './cim.js';

/** Durduğu yer (x, z), kameranın ona göre yönü (y dönüşü) ve görüş açısı */
const YER = [-34, 38.3, Math.PI / 2], FOV = 30, TAN = Math.tan(FOV * Math.PI / 360);
/** Kadraja giren parça: [ortasının yüksekliği, boyu, eni] (m): bütün beden, baş */
const KADRAJ = [[0.94, 2.06, 1.15], [1.60, 0.56, 0.56]];
const _y = new THREE.Vector3(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _q = new THREE.Quaternion(), sar = a => Math.atan2(Math.sin(a), Math.cos(a));

export class Vitrin {
  constructor(G) {
    this.G = G; this.acik = false; this.yer = YER; this.yon = 0; this.hiz = 0; this.yakin = this.y = 0; this.bos = [0, 0, 1, 1]; this.eski = null;
    addEventListener('pointerdown', e => { if (!this.acik || e.target.closest('button, #kisi-panel')) return; this.tut = { id: e.pointerId, x: e.clientX }; });
    addEventListener('pointermove', e => { const t = this.tut; if (!t || t.id !== e.pointerId) return; const dx = (e.clientX - t.x) * 0.0085; t.x = e.clientX; this.yon = sar(this.yon + dx); this.hiz = dx * 40; });
    for (const o of ['pointerup', 'pointercancel']) addEventListener(o, () => { this.tut = null; }); addEventListener('resize', () => this.olc());
  }
  ac(yakin = 0) {
    this.yakin = yakin; if (this.acik) return this.olc(); const { G } = this, k = G.kam; this.acik = true; this.ilk = true; this.y = yakin; this.yon = 0.42; this.hiz = 0; this.nis = ortak.uN.value.clone(); this.eski = G.basladi ? { p: k.position.clone(), q: k.quaternion.clone(), uz: G.kamUzak } : null; G.kamUzak = true; this.olc();
  }
  kapat() {
    if (!this.acik) return; const { G, eski } = this; this.acik = false; this.tut = null; G.kamUzak = !!eski?.uz; G.alet.yaya.var = false; G.alet.yaya.g.visible = false; if (eski) { G.kam.position.copy(eski.p); G.kam.quaternion.copy(eski.q); ortak.uN.value.copy(this.nis); G.goruntuH?.kes(); }
  }
  /** Ekranda panelin boş bıraktığı yer (0-1) */
  olc() { const p = document.getElementById('kisi-panel')?.getBoundingClientRect(), W = innerWidth, H = innerHeight; if (!p || !p.width) return; const ust = (document.getElementById('adimlar')?.getBoundingClientRect().bottom || 0) / H, f = document.querySelector('#kurulum footer').getBoundingClientRect(); this.bos = W > H ? [p.right / W, 0.03, 1, 0.97] : [0, ust, 1, p.top / H]; this.alt = W > H ? 1 - Math.max(0, H - f.bottom) / H : 1; }
  don(a) { this.yon = sar(this.yon + a); this.hiz = a * 30; }
  /** Karakter yerinde durur, başını kameraya çevirir */
  guncelle(d) {
    const { G } = this, Y = G.alet.yaya, K = Y.k, m = G.alet.m?.kisi; if (m) { m.g.visible = false; for (const e of m.eller) e.g.visible = false; }
    if (!this.tut) { this.yon = sar(this.yon + this.hiz * d); this.hiz *= Math.exp(-d * 5); } Y.g.visible = true; Y.dk.visible = false; Y.g.position.set(this.yer[0], 0, this.yer[1]); Y.g.rotation.y = Y.yon = this.yer[2] + Math.PI + this.yon; K.eller = []; K.oturmus = false; K.basE = K.burk = 0; K.sev = Math.max(0, K.sev - d * 1.4); K.gul = 0.42;
    const f = -this.yon; K.yuru(d, 0, 0, 0, 0); K.guncelle(d, 0, Math.abs(f) < 1.25 ? f : 0); K.birinci(false, Y.dk); if (G.tel) for (const i of [0, 1]) for (const q of [K.ust[i], K.on[i], K.acik?.[i].g]) if (q) q.visible = true;
  }
  /** Kamera: seçilen parça panelin yanındaki boşluğun ortasında durur */
  kamera(d) {
    const { G, bos: [x0, y0, x1, y1], yer: [X, Z, YON] } = this, k = G.kam, s = this.ilk ? 1 : 1 - Math.exp(-d * 6); this.y += (this.yakin - this.y) * (this.ilk ? 1 : 1 - Math.exp(-d * 5)); const [cy, H, W] = KADRAJ[0].map((a, i) => a + (KADRAJ[1][i] - a) * this.y), D = Math.max(H / (2 * TAN * (y1 - y0) * 0.94), W / (2 * TAN * k.aspect * (x1 - x0) * 0.94)), nx = x0 + x1 - 1, ny = 1 - y0 - y1;
    _y.set(X + Math.sin(YON) * D, cy + 0.10 * (1 - this.y) * D / 5, Z + Math.cos(YON) * D); _e.set(-Math.atan(ny * TAN) - Math.atan((_y.y - cy) / D), YON + Math.atan(nx * TAN * k.aspect), 0); _q.setFromEuler(_e); k.position.lerp(_y, s); k.quaternion.slerp(_q, s); if (this.ilk) { this.ilk = false; G.goruntuH?.kes(); }
  }
  get fov() { return FOV; }
}
