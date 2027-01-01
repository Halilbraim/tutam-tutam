// Kapaklar, oyunun kendi sahnesinden. `node araclar/kapak.mjs [traktor|makas|yazi…]` -> magaza/taslak/; `node araclar/kapak.mjs steam [ad…]` -> magaza/taslak/steam/ (tırnak makaslı kapak, Steam'in istediği boylarda). Mağazada kullanılan kapaklar araclar/acilis.mjs'ten gelir. Geliştirme sunucusu açık olmalı.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ac, bekle } from '../test/tarayici.mjs';
import { hazirla } from './magaza.mjs';
const kok = new URL('../', import.meta.url).pathname.replace(/^\/([A-Z]:)/i, '$1'), sec = process.argv.slice(2), oku = y => readFileSync(kok + y).toString('base64'); mkdirSync(kok + 'magaza/taslak/steam', { recursive: true });
const steam = sec[0] === 'steam' && sec.splice(0, 1, 'steam'), LOGO = 'data:image/png;base64,' + oku('magaza/logo.png'), yazi = oku('src/yazi/tutam-genis.woff2'), K = 2; let EN = 1232, BOY = 706;
const { b, p, hata } = await ac({ en: EN * K, boy: BOY * K, adres: 'about:blank' }); await p.evaluateOnNewDocument(() => { try { localStorage.setItem('tutam-tutam:ayar', JSON.stringify({ takim: 5, gor: '0', dil: 'tr' })); } catch { /* boş sayfa */ } }); // kapakta kulüp adı geçmesin: kırmızı-beyaz
async function sahne() {
  await p.goto(process.env.ADRES || 'http://127.0.0.1:5198/', { waitUntil: 'domcontentloaded' }); await p.waitForFunction('window.OYUN?.hazir', { timeout: 40000 }); await hazirla(p);
  await p.addStyleTag({ content: '#hud, #bildirim, #basari, .uc { display: none !important; } #kp { position: fixed; inset: 0; z-index: 98; pointer-events: none; } #kp div { position: absolute; inset: 0; } #kp img { position: absolute; transform: translate(-50%, -50%); }' });
  await p.evaluate(async yazi => {
    const G = OYUN; onar(); for (const e of G.esyalar) e.g.visible = false; G.efekt.m.visible = false; const f = new FontFace('G', `url(data:font/woff2;base64,${yazi})`, { weight: '600 900' }); await f.load(); document.fonts.add(f);
    /** Yazıyı sahaya biçer: satırlar, en çok genişlik (m), satırların merkezi (z) */
    window.yazBic = (satir, en, yer) => { const S = G.saha, W = 2304, B = 1440, H = 0.05, c = document.createElement('canvas'); c.width = W; c.height = B; const x = c.getContext('2d', { willReadFrequently: true }); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; satir.forEach((t, i) => { x.font = '900 100px G'; x.font = `900 ${Math.min(21, en / (x.measureText(t).width / 100)) / H}px G`; x.fillText(t, W / 2, (yer[i] + 36) / H); }); const d = x.getImageData(0, 0, W, B).data; S.sifirla(); for (let j = 0; j < B; j++) for (let k = 0; k < W; k++) if (d[(j * W + k) * 4 + 3] > 128 && S.h[j * W + k] & 128) S._kes(k, j, 0); };
    window.kamera = (x, y, z, hx, hy, hz, fov) => { G.kip = 'foto'; G.foto.guncelle = () => {}; G.kamUzak = true; G.foto.f = fov; G.alet.el.visible = false; const k = G.kam; for (let i = 0; i < 4; i++) { G.adim(1 / 60); k.position.set(x, y, z); k.rotation.order = 'YXZ'; k.lookAt(hx, hy, hz); k.fov = fov; k.updateProjectionMatrix(); G.ciz(); } };
  }, yazi);
}
/** Kapak: sahne çekilir, ufkun üstü (tribün) öndekiler dışında bulanıklaşır, renk açılır, logo üstüne konur. on: öndekileri saklayıp gösteren işlev; ufuk: çimin başladığı yükseklik (oran) */
async function kapak(ad, hazir, { lg, lh, lx, ly, ufuk = 0, bul = 5, on, yer: hedef, renk = 'contrast(1.1) saturate(1.16)', gok = 0.42 }) {
  if (!hedef && (steam || sec.length && !sec.includes(ad))) return; await sahne(); const r = await p.evaluate(hazir); if (r) console.log(ad, JSON.stringify(r)); await bekle(100);
  const cek = async () => 'data:image/png;base64,' + Buffer.from(await p.screenshot({ type: 'png' })).toString('base64'), A = await cek(); let B = null; if (on) { await p.evaluate(`(${on})(false); OYUN.ciz()`); await bekle(100); B = await cek(); await p.evaluate(`(${on})(true)`); }
    const v = await p.evaluate(async (A, B, L, o, W, H) => {
      const yuk = async u => { const i = new Image(); i.src = u; await i.decode(); return i; }, yeni = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return [c, x]; }, a = await yuk(A);
      const [c, x] = yeni(); x.drawImage(a, 0, 0, W, H);
      if (B) { // öndekilerin maskesi: iki karenin farkı. Ufkun altı hep keskin kalır
        const b = await yuk(B), [mc, m] = yeni(), [bc, bx] = yeni(), u = Math.round(o.ufuk * H); bx.drawImage(b, 0, 0, W, H); const P = x.getImageData(0, 0, W, H), Q = bx.getImageData(0, 0, W, H).data, M = m.createImageData(W, H), F = new Uint8Array(W * H);
        for (let i = 0; i < W * H; i++) { const y = (i / W) | 0, f = Math.abs(P.data[i * 4] - Q[i * 4]) + Math.abs(P.data[i * 4 + 1] - Q[i * 4 + 1]) + Math.abs(P.data[i * 4 + 2] - Q[i * 4 + 2]); F[i] = f > 26 ? 1 : 0; M.data[i * 4 + 3] = y > u ? 255 : 0; }
        for (let y = 3; y <= u; y++) for (let q = 3; q < W - 3; q++) { let n = 0; for (let b = -3; b < 4; b++) for (let a = -3; a < 4; a++) n += F[(y + b) * W + q + a]; if (n > (W > 3000 ? 47 : 23)) M.data[(y * W + q) * 4 + 3] = 255; } // tek tük titreyen noktalar sayılmaz
        m.putImageData(M, 0, 0);
        const [kc, k] = yeni(); k.filter = 'blur(1.2px)'; k.drawImage(mc, 0, 0); k.drawImage(mc, 0, 0); k.filter = 'none'; k.globalCompositeOperation = 'source-in'; k.drawImage(c, 0, 0);
        x.filter = `blur(${o.bul}px)`; x.drawImage(bc, -12, -12, W + 24, H + 24); x.filter = 'none'; x.drawImage(kc, 0, 0);
      }
      const [d, y] = yeni(); y.filter = o.renk; y.drawImage(c, 0, 0); y.filter = 'none';
      if (o.gok) { const g = y.createLinearGradient(0, 0, 0, H * 0.6); g.addColorStop(0, `rgba(3,26,58,${o.gok})`); g.addColorStop(1, 'rgba(3,26,58,0)'); y.fillStyle = g; y.fillRect(0, 0, W, H); }
      const v = y.createRadialGradient(W / 2, H * 0.5, Math.hypot(W, H) * 0.27, W / 2, H * 0.5, Math.hypot(W, H) * 0.555); v.addColorStop(0, 'rgba(0,14,6,0)'); v.addColorStop(1, 'rgba(0,14,6,.38)'); y.fillStyle = v; y.fillRect(0, 0, W, H);
      if (o.lg) { const l = await yuk(L), w = Math.min(W * o.lg / 100, H * (o.lh || .5) * l.width / l.height), h = w * l.height / l.width; y.shadowColor = '#000c'; y.shadowBlur = 26; y.shadowOffsetY = 9; y.drawImage(l, W * o.lx / 100 - w / 2, H * o.ly / 100 - h / 2, w, h); }
      return d.toDataURL('image/png');
    }, A, B, LOGO, { lg, lh, lx, ly, ufuk, bul, renk, gok }, EN, BOY);
  const f = hedef || `magaza/taslak/kapak_${ad}.png`; writeFileSync(kok + f, Buffer.from(v.split(',')[1], 'base64')); console.log(f);
}
await kapak('traktor', () => {
  const G = OYUN; G.D.yuk.koyun = 8; bicDik(-57, -35.9, -0.8, 36, 1.6); yer(0.6, 4, 0, -0.2, 13); ilerle(60); const Y = [[4.1, 3.2, 2.5], [5.9, 5.6, 0.7], [3.4, 7.2, 1.4], [8.2, 7.4, 2.9], [10.4, 9.8, 0.3], [6.6, 10.5, 2], [12.5, 13, 2.4], [9.6, 14, 1]];
  ilerle(10); G.yardim.l.forEach((k, i) => { [k.x, k.z, k.yon] = Y[i % 8]; }); ilerle(2); kamera(-2.2, 0.98, -2.9, 2.75, 1.75, 4, 40);
}, { lg: 47, lx: 27.5, ly: 26, ufuk: 0.62, on: v => { const G = OYUN; G.alet.m.g.visible = v; for (const y of G.yardim.l) y.m.g.visible = v; } });
const makas = () => { const G = OYUN; bicDik(-57, -35.9, 57, -4, 1.6); yer(0.6, 16, 0.14, 0.1, 0); ilerle(40); G.alet.el.visible = true; G.kam.position.y = 0.55; G.kam.fov = 56; G.kam.updateProjectionMatrix(); G.ciz(); }, elGizle = v => { OYUN.alet.el.visible = v; };
await kapak('makas', makas, { lg: 56, lh: 0.5, lx: 50, ly: 29, ufuk: 0.6, on: elGizle });
await kapak('yazi', () => { yazBic(['STADIUM', 'SNIP', 'SIMULATOR'], 98, [-19, 0.5, 18.5]); kamera(0, 58, 40, 0, 0, 1.5, 54); }, { lg: 0, gok: 0, renk: 'contrast(1.5) saturate(1.45) brightness(.92)' });
// Steam boyları: [dosya, en, boy, logo genişliği %, logo yüksekliği (oran), logo x %, y %, dikey görüş açısı, ufuk]
if (steam) for (const [d, en, boy, lg, lh, lx, ly, fov, ufuk] of [['ana_1232x706', 1232, 706, 56, .5, 50, 29, 56, .6], ['baslik_920x430', 920, 430, 58, .56, 32, 34, 50, .612], ['kitaplik_baslik_920x430', 920, 430, 58, .56, 32, 34, 50, .612], ['kucuk_462x174', 462, 174, 90, .9, 50, 50, 40, .6], ['dikey_748x896', 748, 896, 88, .45, 50, 27, 66, .58], ['kitaplik_600x900', 600, 900, 90, .4, 50, 25, 70, .57], ['kitaplik_hero_3840x1240', 3840, 1240, 0, 0, 0, 0, 40, .652]].filter(k => !sec[1] || sec.slice(1).some(q => k[0].startsWith(q)))) {
  EN = en; BOY = boy; await p.setViewport({ width: en * (en > 3000 ? 1 : K), height: boy * (en > 3000 ? 1 : K), deviceScaleFactor: 1 });
  await kapak('makas', `(() => { (${makas})(); const k = OYUN.kam; k.fov = ${fov}; k.updateProjectionMatrix(); OYUN.alet.el.visible = ${en > 500}; OYUN.ciz(); })()`, { lg, lh, lx, ly, ufuk, bul: 5 * boy / 706, on: en > 500 ? elGizle : null, yer: `magaza/taslak/steam/${d}.png` });
}
console.log([...new Set(hata)].slice(0, 6).join('\n') || 'hata yok'); await b.close();
