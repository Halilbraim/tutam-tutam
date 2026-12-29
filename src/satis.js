// Çim alım makinesi: yürüyen bant, volan, pres pistonu, ibre, ikaz lambası, çıkan balya ve kiosk ekranı.
import * as THREE from 'three';
import { tuval } from './yap.js';
import { modelMesh, modelGeo, modelMal, MAFSAL } from './model.js';
import { para, sayi } from './ekonomi.js';

const BANT = [[-2.95, 0.42], [-1.22, 2.42]], PALET = 13, RULO = 8; // blender/satis.py ile aynı
const _o = new THREE.Object3D();

export class SatisMakineleri {
  constructor(ust, yerler) {
    const yazi = tuval(1024, 240, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffd75a'); g.addColorStop(1, '#eeb02a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.strokeStyle = '#17301f'; c.lineWidth = 7; c.strokeRect(16, 16, w - 32, h - 32);
      c.fillStyle = '#17301f'; c.font = '700 178px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ÇİM ALIM', w / 2, h / 2 + 12);
      for (const s of [-1, 1]) { c.save(); c.translate(w / 2 + s * 410, h / 2 + 4); c.fillStyle = '#2f7d3d'; for (let i = -2; i < 3; i++) { c.save(); c.rotate(i * 0.3); c.beginPath(); c.moveTo(-13, 62); c.quadraticCurveTo(-10, -20, i * 7, -72 + Math.abs(i) * 12); c.quadraticCurveTo(12, -10, 13, 62); c.fill(); c.restore(); } c.restore(); }
    });
    this.ek = document.createElement('canvas'); this.ek.width = 512; this.ek.height = 320; this.ekT = new THREE.CanvasTexture(this.ek); this.ekT.colorSpace = THREE.SRGBColorSpace; this.ekT.anisotropy = 8;
    const yaziM = new THREE.MeshBasicMaterial({ map: yazi }), ekM = new THREE.MeshBasicMaterial({ map: this.ekT }), yg = new THREE.PlaneGeometry(2.9, 0.68), eg = new THREE.PlaneGeometry(0.62, 0.385);
    const parca = (ad, g) => { const m = modelMesh(ad), p = MAFSAL[ad]?.p; if (p) m.position.set(...p); m.receiveShadow = true; g.add(m); return m; };
    this.l = yerler.map(([x, z, y], i) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = y; const s = { g, i, guc: 0, t: i, balyaT: 9, u: {} };
      const govde = parca('satis', g); govde.castShadow = i === 0; s.volan = parca('satis_volan', g); s.piston = parca('satis_piston', g); s.ibre = parca('satis_ibre', g); s.lamba = [[1.32, 3.7, -0.5], [1.46, 1.88, 0.46]].map(p => { const m = parca('satis_lamba', g); m.position.set(...p); return m; });
      s.palet = new THREE.InstancedMesh(modelGeo('satis_palet'), modelMal, PALET); s.rulo = new THREE.InstancedMesh(modelGeo('satis_rulo'), modelMal, RULO); for (const m of [s.palet, s.rulo]) { m.frustumCulled = false; m.receiveShadow = true; g.add(m); }
      s.balya = parca('satis_balya', g); [[3.2, 0.22, 0.25, 0.12], [3.28, 0.22, -0.4, -0.08], [3.22, 0.66, -0.05, 0.25]].forEach(([a, b, c, d]) => { const m = parca('satis_balya', g); m.position.set(a, b, c); m.rotation.y = d; });
      for (const [p, d] of [[-0.294, 0], [-0.586, Math.PI]]) { const m = new THREE.Mesh(yg, yaziM); m.position.set(0, 3.24, p); m.rotation.y = d; g.add(m); }
      const e = new THREE.Mesh(eg, ekM); e.position.set(1.2, 1.548, 0.7135); e.rotation.x = -14 * Math.PI / 180; g.add(e);
      const h = s.halka = new THREE.Mesh(new THREE.RingGeometry(2.28, 2.46, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf6c945, transparent: true, opacity: 0.85, depthWrite: false })); h.position.set(0, 0.06, 1.6); h.renderOrder = 2; g.add(h);
      g.visible = i === 0; ust.add(g); return s;
    });
    this.ekran(0, 0, 0);
  }
  /** Satış anında: volan hızlanır, pres iner, yeni balya çıkar */
  sat(i, p) { const s = this.l[i]; if (s) { s.guc = 1; s.balyaT = 0; this.son = { p, t: 3 }; this.ekran(0, 0, 0, true); } }
  ekran(deger, torba, boy, zorla) {
    const kazanc = this.son?.t > 0 ? this.son.p : 0, an = `${Math.floor(deger)}|${torba}|${kazanc}`; if (!zorla && an === this._an) return; this._an = an;
    const c = this.ek.getContext('2d'); c.fillStyle = kazanc ? '#f6c945' : '#07150d'; c.fillRect(0, 0, 512, 320); c.textAlign = 'center'; c.textBaseline = 'middle';
    if (kazanc) { c.fillStyle = '#17301f'; c.font = '600 60px "Barlow Condensed", sans-serif'; c.fillText('SATILDI', 256, 70); c.font = '700 170px "Barlow Condensed", sans-serif'; c.fillText('+' + para(kazanc), 256, 180, 480); }
    else {
      c.fillStyle = '#6fe08a'; c.font = '600 40px "Barlow Condensed", sans-serif'; c.fillText(torba ? 'TORBANIN DEĞERİ' : 'ÇİM ALINIR', 256, 62); c.fillStyle = '#f6c945'; c.font = '700 112px "Barlow Condensed", sans-serif'; c.fillText(torba ? para(deger) : 'HOŞ GELDİN', 256, 158, 480);
      c.fillStyle = '#1d3a28'; c.fillRect(50, 246, 412, 26); c.fillStyle = '#6fe08a'; c.fillRect(50, 246, 412 * Math.min(1, boy ? torba / boy : 0), 26); c.fillStyle = '#8fb59a'; c.font = '600 28px "Barlow Condensed", sans-serif'; c.fillText(`${sayi(torba)} tutam`, 256, 296);
    }
    this.ekT.needsUpdate = true;
  }
  guncelle(d, say, kamera) {
    if (this.son?.t > 0) this.son.t -= d;
    for (const s of this.l) {
      s.g.visible = s.i < say; if (!s.g.visible) continue; const u = Math.hypot(kamera.x - s.g.position.x, kamera.z - s.g.position.z);
      s.guc = Math.max(0, s.guc - d / 3.4); const guc = 0.16 + 0.84 * Math.min(1, s.guc * 2.2); s.t += d * guc; s.halka.material.opacity = 0.55 + 0.3 * Math.sin(s.t * 8 + performance.now() * 0.003); if (u > 45) continue;
      s.volan.rotation.z = -s.t * 9; s.piston.position.x = -0.07 - 0.09 * (1 - Math.cos(s.t * 5.2)) * (s.guc > 0 ? 1 : 0.4);
      s.ibre.rotation.z = 2.1 - 3.3 * Math.min(1, s.guc * 1.4) - 0.5 + Math.sin(s.t * 23) * 0.04; s.lamba.forEach((m, k) => { m.rotation.y = s.t * 11 + k; });
      const [[x0, y0], [x1, y1]] = BANT, L = Math.hypot(x1 - x0, y1 - y0), e = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(e) * 0.093, ny = Math.cos(e) * 0.093;
      for (let i = 0; i < PALET; i++) { const t = (i / PALET + s.t * 0.42) % 1; _o.position.set(x0 + (x1 - x0) * t + nx, y0 + (y1 - y0) * t + ny, -0.04); _o.rotation.set(0, 0, e); _o.updateMatrix(); s.palet.setMatrixAt(i, _o.matrix); }
      s.palet.instanceMatrix.needsUpdate = true; s.balyaT += d; const b = Math.min(1, s.balyaT / 2.2), k = b * b * (3 - 2 * b);
      for (let i = 0; i < RULO; i++) { _o.position.set(0.82 + i * 0.215, 0.62, -0.16); _o.rotation.set(0, 0, -k * 38 - i); _o.updateMatrix(); s.rulo.setMatrixAt(i, _o.matrix); } s.rulo.instanceMatrix.needsUpdate = true;
      s.balya.position.set(0.52 + k * 1.28, 0.875, -0.16); s.balya.rotation.y = 0.03;
    }
  }
}
