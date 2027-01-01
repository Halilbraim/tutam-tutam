// Pankarttaki aslan: önden bakan baş, üç kat yele, kalın kaşlar, ağız burun. Bütün biçimler sağ yarı olarak tarif edilir, sol yarı aynalanır.
const PI = Math.PI, rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
/** İki rengi karıştırır (k: ikincinin payı) */
export const karis = (a, b, k) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
/** Noktalardan yumuşak eğri (Catmull-Rom). Üçüncü değeri 1 olan nokta sivri köşedir. */
export function egri(p) { const o = [], n = p.length; for (let i = 0; i < n - 1; i++) { const b = p[i], c = p[i + 1], a = b[2] || !i ? b : p[i - 1], d = c[2] || i === n - 2 ? c : p[i + 2]; for (let k = 0; k < 10; k++) { const t = k / 10, f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); o.push([f(0), f(1)]); } } o.push(p[n - 1]); return o; }
/** Yele katı: tutamlar yukarıdan aşağı süpürülür. n: yarıdaki tutam sayısı, r0: kök, r1: uç, sav: ucun aşağı kayması */
function yele(n, r0, r1, sav, tohum) {
  const o = [], rs = i => 0.5 + 0.5 * Math.sin(i * 12.9898 + tohum * 7.7); const M = (a, r) => { const y = Math.sin(a), uz = 1 + 0.16 * Math.max(0, y) ** 2 * (1 - 0.3 * Math.max(0, y)); return [Math.cos(a) * r, y * r * uz]; }; // aşağıda sakala doğru uzar
  for (let i = 0; i <= n; i++) {
    const a0 = -PI / 2 + PI * (i - 0.5) / n, a1 = -PI / 2 + PI * (i + 0.5) / n, u = r1 * (0.93 + 0.14 * rs(i)), s = sav * Math.cos((a0 + a1) / 2) * (0.7 + 0.6 * rs(i + 9)), at = Math.min(PI / 2, (a0 + a1) / 2 + s), k = M(a0, r0), t = M(at, u), b = M(a1, r0), g = M(a0 + (a1 - a0) * 0.10 + s * 0.15, r0 + (u - r0) * 0.62), h = M(a1 + s * 0.40, r0 + (u - r0) * 0.45);
    for (let q = 0; q < 8; q++) { const z = q / 8; o.push([0, 1].map(j => (1 - z) ** 2 * k[j] + 2 * z * (1 - z) * g[j] + z * z * t[j])); } for (let q = 0; q < 8; q++) { const z = q / 8; o.push([0, 1].map(j => (1 - z) ** 2 * t[j] + 2 * z * (1 - z) * h[j] + z * z * b[j])); }
  }
  return o.map(([x, y]) => [Math.max(0, x), y]);
}
export function aslanCiz(c, x, y, r, ac, koyu, kenar = '#f3f1ea') {
  c.save(); c.translate(x, y); c.scale(r, r); c.lineJoin = c.lineCap = 'round'; const cizgi = karis(koyu, '#120404', 0.82);
  const yol = p => { c.beginPath(); for (const [a, b] of p) c.lineTo(a, b); for (let i = p.length; i--;) c.lineTo(-p[i][0], p[i][1]); c.closePath(); }, dol = (p, f, k, w) => { yol(p); if (k) { c.strokeStyle = k; c.lineWidth = w; c.stroke(); } if (f) { c.fillStyle = f; c.fill(); } }, iki = f => { for (const s of [1, -1]) { c.save(); c.scale(s, 1); f(); c.restore(); } }, tek = (p, f, k, w) => { c.beginPath(); for (const [a, b] of p) c.lineTo(a, b); if (f) { c.closePath(); c.fillStyle = f; c.fill(); } if (k) { c.strokeStyle = k; c.lineWidth = w; c.stroke(); } };
  // yele: dıştan içe koyudan açığa
  const y1 = yele(9, 0.70, 1.10, 0.34, 1), y2 = yele(8, 0.60, 0.91, 0.32, 4), y3 = yele(7, 0.50, 0.73, 0.28, 8); dol(y1, null, kenar, 0.15); dol(y1, karis(koyu, '#1a0505', 0.55), cizgi, 0.035); dol(y2, karis(koyu, '#000000', 0.10), cizgi, 0.016); dol(y3, karis(koyu, ac, 0.42), cizgi, 0.012);
  // kulaklar yelenin içinden çıkar
  iki(() => { tek(egri([[0.30, -0.50, 1], [0.36, -0.70], [0.52, -0.74], [0.61, -0.60], [0.55, -0.42], [0.42, -0.33, 1]]), karis(ac, koyu, 0.12), cizgi, 0.028); tek(egri([[0.39, -0.50, 1], [0.42, -0.62], [0.51, -0.64], [0.545, -0.56], [0.50, -0.45], [0.44, -0.40, 1]]), karis(koyu, '#1a0505', 0.45)); });
  // yüz
  const yuz = egri([[0, -0.56], [0.20, -0.54], [0.38, -0.42], [0.455, -0.20], [0.43, 0.02], [0.36, 0.18], [0.335, 0.34], [0.25, 0.52], [0.12, 0.62], [0, 0.64]]); dol(yuz, karis(ac, '#ffffff', 0.10), cizgi, 0.03);
  c.save(); yol(yuz); c.clip(); iki(() => { tek(egri([[0.46, -0.45, 1], [0.34, -0.26], [0.33, 0.0], [0.27, 0.20], [0.30, 0.45], [0.10, 0.70, 1], [0.6, 0.7, 1], [0.6, -0.4, 1]]), karis(ac, koyu, 0.32)); }); // yanaktaki gölge
  dol(egri([[0, -0.60, 1], [0.055, -0.56, 1], [0.035, -0.40], [0.02, -0.24, 1], [0, -0.20, 1]]), karis(ac, koyu, 0.45)); iki(() => tek(egri([[0.10, -0.56, 1], [0.155, -0.46], [0.12, -0.33, 1], [0.105, -0.44], [0.10, -0.56, 1]]), karis(ac, koyu, 0.45))); c.restore();
  // burun kemiği, ağız çevresi, çene sakalı
  dol(egri([[0, -0.20, 1], [0.085, -0.17], [0.10, 0.0], [0.135, 0.13], [0, 0.17, 1]]), karis(ac, '#ffffff', 0.34)); dol(egri([[0, 0.54, 1], [0.13, 0.50, 1], [0.155, 0.62], [0.09, 0.70, 1], [0.055, 0.79], [0, 0.86, 1]]), kenar, cizgi, 0.022);
  iki(() => tek(egri([[0, 0.16, 1], [0.13, 0.13], [0.255, 0.21], [0.275, 0.34], [0.20, 0.455], [0.08, 0.455], [0, 0.375, 1]]), kenar)); iki(() => tek(egri([[0.13, 0.13], [0.255, 0.21], [0.275, 0.34], [0.20, 0.455], [0.08, 0.455], [0, 0.375, 1]]), null, cizgi, 0.024));
  tek([[0, 0.24], [0, 0.375]], null, cizgi, 0.026); dol(egri([[0, 0.43, 1], [0.075, 0.468], [0.10, 0.50], [0.06, 0.545], [0, 0.555]]), cizgi); iki(() => tek([[0.10, 0.462], [0.128, 0.545], [0.152, 0.462]], '#ffffff', cizgi, 0.012)); // köpek dişleri
  dol(egri([[0, 0.055, 1], [0.10, 0.05], [0.165, 0.09], [0.135, 0.165], [0.05, 0.245], [0, 0.262, 1]]), cizgi); iki(() => tek(egri([[0.03, 0.085, 1], [0.085, 0.078], [0.12, 0.10], [0.07, 0.112], [0.03, 0.085, 1]]), karis(cizgi, '#ffffff', 0.35)));
  iki(() => { for (const [a, b] of [[0.13, 0.27], [0.19, 0.265], [0.155, 0.335], [0.215, 0.335]]) { c.beginPath(); c.arc(a, b, 0.0115, 0, 7); c.fillStyle = cizgi; c.fill(); } for (const [a, b, d, e, f, g] of [[0.25, 0.27, 0.45, 0.22, 0.64, 0.24], [0.26, 0.32, 0.47, 0.32, 0.65, 0.37], [0.25, 0.37, 0.43, 0.42, 0.59, 0.50]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(d, e, f, g); c.strokeStyle = kenar; c.lineWidth = 0.014; c.stroke(); } });
  // gözler ve kaşlar: içe doğru alçalan sert bakış
  iki(() => {
    tek(egri([[0.075, -0.075, 1], [0.14, -0.125], [0.25, -0.165], [0.325, -0.165, 1], [0.29, -0.075], [0.19, -0.035], [0.075, -0.075, 1]]), cizgi, cizgi, 0.035); tek(egri([[0.105, -0.085, 1], [0.17, -0.125], [0.29, -0.150, 1], [0.255, -0.085], [0.185, -0.060], [0.105, -0.085, 1]]), '#fff6d8'); c.save(); c.beginPath(); for (const [a, b] of egri([[0.105, -0.085, 1], [0.17, -0.125], [0.29, -0.150, 1], [0.255, -0.085], [0.185, -0.060], [0.105, -0.085, 1]])) c.lineTo(a, b); c.clip(); c.beginPath(); c.arc(0.195, -0.105, 0.050, 0, 7); c.fillStyle = karis(koyu, '#ff9a00', 0.55); c.fill(); c.beginPath(); c.arc(0.195, -0.105, 0.026, 0, 7); c.fillStyle = '#140808'; c.fill(); c.restore(); c.beginPath(); c.arc(0.210, -0.120, 0.011, 0, 7); c.fillStyle = '#fff'; c.fill();
    tek(egri([[0.035, -0.105, 1], [0.09, -0.165], [0.22, -0.245], [0.385, -0.275, 1], [0.31, -0.205], [0.18, -0.165], [0.085, -0.085, 1]]), cizgi); tek(egri([[0.075, -0.05, 1], [0.105, 0.0], [0.13, 0.08, 1]]), null, karis(koyu, '#1a0505', 0.35), 0.018); tek(egri([[0.20, 0.0, 1], [0.27, -0.005], [0.33, -0.05, 1]]), null, karis(ac, koyu, 0.6), 0.016);
  });
  c.restore();
}
