import { t } from './dil.js';
// Saha kenarı panoları: uydurma markalar, her birinin kendi yazı tipi, amblemi ve zemini. Hepsi tuvale kodla çizilir.
// DOM'a yalnız çizerken dokunur; araclar/yazitipi.mjs marka listesini Node'da okur.
export const DAR = '"Tutam Dar", sans-serif', GENIS = '"Tutam Genis", sans-serif';
const PI = Math.PI, W = 1000, H = 106; // pano çizim birimi (8,3 m × 0,88 m)

// ---- amblem çizen küçük yardımcılar. (0, 0) merkezli, yaklaşık ±40 birim
const yol = (c, d, renk) => { c.fillStyle = renk; c.fill(new Path2D(d)); };
const cizgi = (c, d, renk, k = 5) => { c.strokeStyle = renk; c.lineWidth = k; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
const daire = (c, x, y, r, renk) => { c.fillStyle = renk; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const halka = (c, x, y, r, renk, k) => { c.strokeStyle = renk; c.lineWidth = k; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };
const top = (c, r, a, b) => { daire(c, 0, 0, r, a); c.save(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip(); c.fillStyle = b; for (let i = 0; i < 6; i++) { const k = i * 2 * PI / 5 - PI / 2, u = i === 5 ? 0 : r * 0.98; c.beginPath(); for (let j = 0; j < 5; j++) { const q = j * 2 * PI / 5 - PI / 2 + (i === 5 ? 0 : PI / 5 * 0); c.lineTo(Math.cos(k) * u + Math.cos(q) * r * 0.36, Math.sin(k) * u + Math.sin(q) * r * 0.36); } c.fill(); } c.strokeStyle = b; c.lineWidth = r * 0.07; for (let j = 0; j < 5; j++) { const q = j * 2 * PI / 5 - PI / 2; c.beginPath(); c.moveTo(Math.cos(q) * r * 0.3, Math.sin(q) * r * 0.3); c.lineTo(Math.cos(q) * r, Math.sin(q) * r); c.stroke(); } c.restore(); };
const AMB = {
  makas: (c, a) => { halka(c, -24, 21, 12, a, 7); halka(c, 24, 21, 12, a, 7); yol(c, 'M-18 12 L22 -40 L28 -32 L-8 18 Z', a); yol(c, 'M18 12 L-22 -40 L-28 -32 L8 18 Z', a); },
  yaprak: (c, a, b) => { yol(c, 'M0 38 C-6 10 -44 14 -42 -24 C-14 -28 2 -8 0 20 C2 -14 16 -38 44 -38 C46 -4 24 12 6 14 L4 38 Z', a); cizgi(c, 'M-30 -14 C-14 -8 -4 4 1 20 M34 -28 C18 -16 8 -4 3 14', b, 3); },
  bardak: (c, a, b) => { yol(c, 'M-22 -34 C-18 -14 -13 -8 -13 0 C-13 10 -21 14 -20 28 L20 28 C21 14 13 10 13 0 C13 -8 18 -14 22 -34 Z', a); yol(c, 'M-18 -22 C-15 -12 -10 -6 -10 0 C-10 11 -17 15 -16 25 L16 25 C17 15 10 11 10 0 C10 -6 15 -12 18 -22 Z', b); yol(c, 'M-34 31 L34 31 L28 38 L-28 38 Z', a); cizgi(c, 'M-6 -42 C-10 -47 -2 -50 -6 -56 M8 -42 C4 -47 12 -50 8 -56', a, 3); },
  berber: (c, a, b, k) => { c.save(); c.beginPath(); c.roundRect(-15, -30, 30, 60, 4); c.fillStyle = a; c.fill(); c.clip(); for (let i = -3; i < 4; i++) { c.fillStyle = i % 2 ? b : k; c.beginPath(); c.moveTo(-15, i * 20); c.lineTo(15, i * 20 - 18); c.lineTo(15, i * 20 - 8); c.lineTo(-15, i * 20 + 10); c.fill(); } c.restore(); c.fillStyle = a; c.beginPath(); c.roundRect(-20, -40, 40, 11, 5); c.fill(); c.beginPath(); c.roundRect(-20, 29, 40, 11, 5); c.fill(); },
  koyun: (c, a, b) => { for (const [x, y, r] of [[-22, -4, 16], [-8, -16, 17], [10, -15, 17], [22, -2, 16], [10, 9, 17], [-10, 10, 17], [0, 0, 20]]) daire(c, x, y, r, a); for (const x of [-15, 12]) { c.fillStyle = b; c.fillRect(x - 3, 20, 7, 19); } c.save(); c.translate(37, -12); c.rotate(0.35); c.fillStyle = b; c.beginPath(); c.ellipse(0, 0, 11, 16, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(-12, -6, 9, 4, 0.5, 0, 7); c.fill(); daire(c, 4, -4, 2.4, a); c.restore(); },
  findik: (c, a, b) => { for (const [x, y, r] of [[-20, 10, 0.4], [18, 14, -0.5], [0, -16, 0]]) { c.save(); c.translate(x, y); c.rotate(r); yol(c, 'M0 26 C-18 18 -22 0 -16 -10 L16 -10 C22 0 18 18 0 26 Z', a); yol(c, 'M-20 -8 C-18 -22 18 -22 20 -8 C10 -3 -10 -3 -20 -8 Z', b); c.restore(); } },
  ekran: (c, a, b) => { c.strokeStyle = a; c.lineWidth = 6; c.beginPath(); c.roundRect(-40, -30, 80, 50, 6); c.stroke(); cizgi(c, 'M-16 36 L16 36 M0 20 L0 36', a, 6); yol(c, 'M-10 -18 L18 -5 L-10 9 Z', b); },
  basak: (c, a) => { cizgi(c, 'M0 42 C0 10 0 -10 0 -30', a, 5); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { c.save(); c.translate(s * 3, 14 - i * 15); c.rotate(s * 0.65); c.fillStyle = a; c.beginPath(); c.ellipse(0, -11, 6.5, 13, 0, 0, 7); c.fill(); c.restore(); } c.fillStyle = a; c.beginPath(); c.ellipse(0, -39, 6, 11, 0, 0, 7); c.fill(); },
  kalkan: (c, a, b) => { yol(c, 'M0 -42 C14 -32 26 -30 36 -30 C38 6 26 30 0 42 C-26 30 -38 6 -36 -30 C-26 -30 -14 -32 0 -42 Z', a); c.save(); c.scale(0.5, 0.5); top(c, 38, b, a); c.restore(); },
  fincan: (c, a, b) => { yol(c, 'M-30 -14 L22 -14 C22 14 14 30 -4 30 C-22 30 -30 14 -30 -14 Z', a); cizgi(c, 'M22 -8 C42 -10 40 16 16 14', a, 6); c.fillStyle = a; c.beginPath(); c.ellipse(-4, 37, 36, 4.5, 0, 0, 7); c.fill(); cizgi(c, 'M-16 -24 C-22 -32 -10 -36 -16 -46 M2 -24 C-4 -32 8 -36 2 -46', b, 4); },
  firca: (c, a, b) => { c.save(); c.rotate(0.7); c.fillStyle = a; c.beginPath(); c.roundRect(-6, 4, 12, 40, 6); c.fill(); c.fillRect(-20, -8, 40, 14); yol(c, 'M-20 -10 L20 -10 C22 -28 14 -34 10 -46 C4 -36 -2 -40 -8 -32 C-14 -36 -20 -26 -20 -10 Z', b); c.restore(); },
  krampon: (c, a, b) => { yol(c, 'M-42 -20 C-34 -14 -24 -16 -18 -26 L-2 -22 C6 -6 24 -2 38 4 C46 8 46 18 42 20 L-40 20 C-46 8 -44 -8 -42 -20 Z', a); cizgi(c, 'M-6 -10 L2 -17 M4 -4 L12 -12 M15 0 L22 -7', b, 4); for (const x of [-34, -20, 6, 20, 34]) { c.fillStyle = a; c.fillRect(x - 4, 22, 8, 10); } },
  taksi: (c, a) => { yol(c, 'M-44 18 L-44 2 C-42 -6 -32 -6 -28 -8 L-16 -26 L16 -26 L28 -8 C38 -6 44 -4 44 4 L44 18 Z', a); c.save(); c.globalCompositeOperation = 'destination-out'; yol(c, 'M-20 -8 L-12 -20 L-3 -20 L-3 -8 Z M3 -8 L3 -20 L12 -20 L20 -8 Z', '#000'); daire(c, -24, 20, 13, '#000'); daire(c, 24, 20, 13, '#000'); c.restore(); daire(c, -24, 21, 9, a); daire(c, 24, 21, 9, a); c.fillStyle = a; c.fillRect(-9, -36, 18, 8); },
  ok: (c, a, b) => { yol(c, 'M-46 26 C-20 -10 6 -22 26 -22 L22 -40 L50 -12 L16 10 L20 -8 C0 -8 -22 4 -46 26 Z', a); c.save(); c.translate(-20, -20); c.scale(0.42, 0.42); top(c, 34, b, a); c.restore(); },
  simit: (c, a, b) => { halka(c, 0, 0, 27, a, 20); for (let i = 0; i < 26; i++) { const k = i * 2.4, r = 20 + (i * 7 % 15); c.save(); c.translate(Math.cos(k) * r, Math.sin(k) * r); c.rotate(k * 3); c.fillStyle = b; c.beginPath(); c.ellipse(0, 0, 3.6, 1.8, 0, 0, 7); c.fill(); c.restore(); } },
  dondurma: (c, a, b, k) => { yol(c, 'M-20 4 L20 4 L0 46 Z', a); cizgi(c, 'M-12 6 L6 32 M12 6 L-6 32', k, 2.5); daire(c, -13, -8, 16, b); daire(c, 13, -8, 16, '#fff'); daire(c, 0, -26, 17, k); },
  ampul: (c, a, b) => { yol(c, 'M-12 24 C-12 8 -28 2 -28 -18 C-28 -36 -14 -46 0 -46 C14 -46 28 -36 28 -18 C28 2 12 8 12 24 Z', a); c.fillStyle = b; c.fillRect(-11, 27, 22, 5); c.fillRect(-9, 35, 18, 5); cizgi(c, 'M-8 20 L-8 -6 L0 -14 L8 -6 L8 20', b, 3.5); },
  balik: (c, a, b) => { yol(c, 'M-44 -20 C-36 -8 -36 8 -44 20 C-32 18 -26 10 -22 6 C-6 26 28 24 44 0 C28 -24 -6 -26 -22 -6 C-26 -10 -32 -18 -44 -20 Z', a); daire(c, 26, -5, 4, b); cizgi(c, 'M10 -14 C2 -6 2 6 10 14', b, 3.5); },
  fis: (c, a) => { yol(c, 'M-20 -14 L20 -14 L20 6 C20 20 8 24 6 26 L6 44 L-6 44 L-6 26 C-8 24 -20 20 -20 6 Z', a); c.fillStyle = a; c.fillRect(-13, -38, 7, 22); c.fillRect(6, -38, 7, 22); },
  salatalik: (c, a, b, k) => { yol(c, 'M-22 -28 L22 -28 C28 -20 28 -14 26 -8 L26 34 C26 42 -26 42 -26 34 L-26 -8 C-28 -14 -28 -20 -22 -28 Z', '#ffffff66'); for (const [x, r] of [[-14, -0.12], [0, 0.05], [14, 0.14]]) { c.save(); c.translate(x, 8); c.rotate(r); c.fillStyle = a; c.beginPath(); c.roundRect(-7, -26, 14, 54, 7); c.fill(); for (let i = -2; i < 3; i++) daire(c, i % 2 * 3, i * 10, 1.6, k); c.restore(); } c.fillStyle = b; c.beginPath(); c.roundRect(-27, -42, 54, 14, 4); c.fill(); },
  saat: (c, a, b) => { halka(c, 0, 2, 32, a, 8); cizgi(c, 'M0 -18 L0 2 L15 10', b, 6); c.fillStyle = a; c.fillRect(-7, -46, 14, 10); for (let i = 0; i < 12; i++) daire(c, Math.sin(i * PI / 6) * 24, 2 + Math.cos(i * PI / 6) * 24, 1.8, a); },
  terazi: (c, a) => { cizgi(c, 'M0 -38 L0 34 M-20 38 L20 38 M-34 -26 L34 -26 M-34 -26 L-46 4 L-22 4 Z M34 -26 L22 4 L46 4 Z', a, 4); yol(c, 'M-48 4 L-20 4 C-22 18 -46 18 -48 4 Z M20 4 L48 4 C46 18 22 18 20 4 Z', a); daire(c, 0, -40, 5, a); },
  cim: (c, a, b) => { halka(c, 0, 0, 36, b, 7); for (let i = -2; i < 3; i++) { c.save(); c.translate(i * 5, 24); c.rotate(i * 0.27); yol(c, `M-5 0 C-5 -24 ${i * 3} -40 ${i * 5} -${50 - Math.abs(i) * 5} C6 -30 6 -20 5 0 Z`, a); c.restore(); } },
  top: (c, a, b) => top(c, 38, a, b),
  lamba: (c, a, b) => { for (let i = 0; i < 6; i++) daire(c, -26 + (i % 3) * 26, -20 + (i / 3 | 0) * 24, 10, i % 2 ? a : b); cizgi(c, 'M0 18 L0 44 M-16 44 L16 44', a, 6); },
  cadir: (c, a, b) => { yol(c, 'M-44 10 C-34 -30 -14 -34 0 -42 C14 -34 34 -30 44 10 Z', a); for (const x of [-22, 22]) yol(c, `M${x - 11} 10 C${x * 0.7 - 5} -22 ${x * 0.3} -34 0 -42 C${x * 0.5} -30 ${x + 6} -20 ${x + 11} 10 Z`, b); c.fillStyle = a; c.fillRect(-40, 12, 6, 30); c.fillRect(34, 12, 6, 30); },
};
// ---- zeminler
const Z = {
  duz: () => {},
  gecis: (c, a, b) => { const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); },
  egik: (c, a, b) => { c.fillStyle = b; c.beginPath(); c.moveTo(W * 0.70, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(W * 0.64, H); c.fill(); c.globalAlpha = 0.45; c.beginPath(); c.moveTo(W * 0.665, 0); c.lineTo(W * 0.685, 0); c.lineTo(W * 0.625, H); c.lineTo(W * 0.605, H); c.fill(); c.globalAlpha = 1; },
  kose: (c, a, b) => { c.fillStyle = b; c.beginPath(); c.moveTo(0, 0); c.lineTo(190, 0); c.lineTo(130, H); c.lineTo(0, H); c.fill(); },
  serit: (c, a, b) => { c.fillStyle = b; c.fillRect(0, 0, W, 9); c.fillRect(0, H - 9, W, 9); },
  dama: (c, a, b) => { c.fillStyle = b; for (let i = 0; i < W / 13; i++) for (const y of [0, 13, H - 26, H - 13]) if ((i + (y / 13 | 0) + (y > 50 ? 1 : 0)) % 2) c.fillRect(i * 13, y, 13, 13); },
  nokta: (c, a, b) => { c.fillStyle = b; for (let i = 0; i < 60; i++) for (let j = 0; j < 7; j++) { const r = 7.5 * Math.max(0, i / 60 - 0.35); if (r > 0.4) { c.beginPath(); c.arc(i * 17 + (j % 2) * 8.5, j * 17, r, 0, 7); c.fill(); } } },
  ag: (c, a, b) => { c.strokeStyle = b; c.lineWidth = 2; for (let i = -H; i < W + H; i += 22) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + H, H); c.moveTo(i + H, 0); c.lineTo(i, H); c.stroke(); } },
  dalga: (c, a, b) => { c.fillStyle = b; for (const [o, k] of [[0.35, 34], [0.6, 18]]) { c.globalAlpha = o; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 10) c.lineTo(x, H - k + Math.sin(x * 0.016 + k) * 13); c.lineTo(W, H); c.fill(); } c.globalAlpha = 1; },
  bicme: (c, a, b) => { c.fillStyle = b; for (let i = 0; i < 12; i += 2) { c.beginPath(); c.moveTo(i * 84, 0); c.lineTo(i * 84 + 84, 0); c.lineTo(i * 84 + 54, H); c.lineTo(i * 84 - 30, H); c.fill(); } },
  cerceve: (c, a, b) => { c.strokeStyle = b; c.lineWidth = 2.5; c.strokeRect(9, 9, W - 18, H - 18); c.lineWidth = 1; c.strokeRect(14, 14, W - 28, H - 28); },
  isin: (c, a, b) => { c.fillStyle = b; for (let i = 0; i < 20; i += 2) { const k = i / 20 * 2 * PI; c.beginPath(); c.moveTo(130, H / 2); c.lineTo(130 + Math.cos(k) * 1200, H / 2 + Math.sin(k) * 1200); c.lineTo(130 + Math.cos(k + PI / 10) * 1200, H / 2 + Math.sin(k + PI / 10) * 1200); c.fill(); } },
};
/** ad, f: yazı tipi, k: ağırlık, alt: slogan, a: zemin, b: desen, y: yazı, v: vurgu, z: zemin deseni, s: amblem, ek: harf aralığı, d: düzen (o: ortada) */
export const MARKALAR = [
  { ad: 'MAKAS A.Ş.', f: 'Alfa Slab One', alt: '1987’den beri keskin', a: '#b5161f', b: '#8d0f17', y: '#fff', v: '#ffd34d', z: 'egik', s: 'makas' },
  { ad: 'Çaycı Nuri', f: 'Lobster', alt: 'TAM DEMLİ · HER DEVRE', a: '#f2b01e', b: '#e39a0b', y: '#5a1a0a', v: '#b3281a', z: 'nokta', s: 'bardak' },
  { ad: 'OFSAYT BERBER', f: 'Racing Sans One', alt: 'Çizgiyi biz çekeriz', a: '#0d1d4d', b: '#1b3a8c', y: '#fff', v: '#ff4b4b', z: 'egik', s: 'berber' },
  { ad: 'tutam gübre', f: 'Righteous', alt: 'KÖKTEN ÇÖZÜM', a: '#0f4a2a', b: '#17633a', y: '#f5e98a', v: '#9ad14b', z: 'dalga', s: 'yaprak' },
  { ad: '90+4 KURUYEMİŞ', f: 'Russo One', alt: 'SON DAKİKA LEZZETİ', a: '#431149', b: '#5c1c63', y: '#fff', v: '#f7b733', z: 'bicme', s: 'findik' },
  { ad: 'Koyun Yün', f: 'DM Serif Display', alt: 'SOĞUK TRİBÜNLERİN SICAK MARKASI', a: '#f2ecdc', b: '#b9a878', y: '#20352a', v: '#8a6d2f', z: 'cerceve', s: 'koyun' },
  { ad: 'VAR ODASI TV', f: 'Saira Extra Condensed', k: 800, alt: 'BİR DE BU AÇIDAN BAKALIM', a: '#0a0e12', b: '#13202a', y: '#fff', v: '#4fe58b', z: 'ag', s: 'ekran', ek: 4 },
  { ad: 'KORNER FIRIN', f: 'Alfa Slab One', alt: 'Taş fırın, sıcak ekmek', a: '#d8601f', b: '#bf4c10', y: '#fff6df', v: '#ffd98a', z: 'isin', s: 'basak' },
  { ad: 'PENALTI SİGORTA', f: GENIS, k: 800, alt: 'Köşeyi biz kapatırız', a: '#f4f6f8', b: '#dfe6ee', y: '#0c3b7c', v: '#e02b35', z: 'egik', s: 'kalkan' },
  { ad: 'Santra Kahve', f: 'Kaushan Script', alt: 'MAÇ BURADA BAŞLAR', a: '#33190d', b: '#4a2715', y: '#f4dcb4', v: '#d98b3a', z: 'dalga', s: 'fincan' },
  { ad: 'TAÇ ÇİZGİSİ BOYA', f: DAR, k: 900, alt: 'Bir kat yeter', a: '#ffffff', b: '#e9edf0', y: '#d21f26', v: '#1565c0', z: 'bicme', s: 'firca' },
  { ad: 'YEDEK KULÜBESİ', f: 'Russo One', alt: 'MOBİLYA · OTURMAKTAN YORULMAZSIN', a: '#5b3a1e', b: '#6f4a29', y: '#fbe9cf', v: '#f2a93b', z: 'bicme', s: 'cadir' },
  { ad: 'KRAMPON KUNDURA', f: 'Racing Sans One', alt: 'Tam 90 dakika garantili', a: '#111315', b: '#e8420f', y: '#fff', v: '#ff6a2b', z: 'egik', s: 'krampon' },
  { ad: 'SOLAK TAKSİ', f: 'Saira Extra Condensed', k: 800, alt: 'KANATTAN GİDER', a: '#ffc914', b: '#141414', y: '#141414', v: '#141414', z: 'dama', s: 'taksi', ek: 6 },
  { ad: 'FRİKİK KARGO', f: 'Racing Sans One', alt: 'Barajı aşar, adrese düşer', a: '#0b6b6f', b: '#0e8a8c', y: '#fff', v: '#ffe14d', z: 'egik', s: 'ok' },
  { ad: 'Tribün Simit', f: 'Lobster', alt: 'SUSAMI BOL, SIRASI YOK', a: '#7e1319', b: '#961c22', y: '#ffe2a8', v: '#e79b34', z: 'nokta', s: 'simit' },
  { ad: 'Devre Arası Dondurma', f: 'Righteous', alt: '15 DAKİKADA ERİR', a: '#ffd9e4', b: '#ffc2d4', y: '#b01e5b', v: '#58c9b9', z: 'nokta', s: 'dondurma' },
  { ad: 'PROJEKTÖR ELEKTRİK', f: GENIS, k: 900, alt: 'Gecenizi gündüz eder', a: '#0c0c10', b: '#1d1d26', y: '#ffe36b', v: '#ffe36b', z: 'isin', s: 'ampul' },
  { ad: 'FİLE BALIKÇILIK', f: 'Alfa Slab One', alt: 'Ağlara takılan taze', a: '#0a3f6b', b: '#115787', y: '#e9f6ff', v: '#7fd2ff', z: 'ag', s: 'balik' },
  { ad: 'UZATMA KABLO', f: 'Russo One', alt: 'MAÇ BİTMEDEN BİTMEZ', a: '#ef7d12', b: '#d96a05', y: '#1c120a', v: '#fff', z: 'serit', s: 'fis' },
  { ad: 'Gol Kralı Turşu', f: 'Lobster', alt: 'KÜTÜR KÜTÜR 32 GOL', a: '#24662c', b: '#2f7d38', y: '#fff', v: '#e5323b', z: 'dalga', s: 'salatalik' },
  { ad: 'HAKEM SAAT', f: GENIS, k: 700, alt: 'Süre doldu', a: '#e9e6df', b: '#c8b98f', y: '#17181a', v: '#a1812f', z: 'cerceve', s: 'saat', ek: 10 },
  { ad: 'Çim & Çim Hukuk', f: 'DM Serif Display', alt: 'DAVALAR UZAR, ÇİM KISALIR', a: '#1c2b22', b: '#a88f4c', y: '#f0e6c8', v: '#c9ab58', z: 'cerceve', s: 'terazi' },
  { ad: 'SARI HALKA', f: GENIS, k: 900, alt: 'Torban dolunca buradayız', a: '#133d24', b: '#184a2c', y: '#ffcf33', v: '#8fd14f', z: 'bicme', s: 'cim' },
];
const yaz = m => `${m.f === 'DM Serif Display' ? 'italic ' : ''}${m.k || 400} `, aile = m => m.f.startsWith('"') ? m.f : `"${m.f}", sans-serif`;
export const reklamYazilari = () => MARKALAR.map(m => [`${yaz(m)}20px ${aile(m)}`, t(m.ad)]);

/** Tek pano: amblem, marka, slogan. (0, 0)-(W, H) alanına çizer */
function pano(c, m) {
  m = { ...m, ad: t(m.ad), alt: t(m.alt) };
  c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); c.fillStyle = m.a; c.fillRect(0, 0, W, H); Z[m.z](c, m.a, m.b);
  const yan = m.z === 'dama' ? 0.62 : 0.86; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.letterSpacing = (m.ek || 0) + 'px';
  let b = 74 * yan; c.font = `${yaz(m)}${b}px ${aile(m)}`; const q = c.measureText(m.ad), boyH = q.actualBoundingBoxAscent, altH = q.actualBoundingBoxDescent; let en = q.width, k = Math.min(1.08, 520 / en); if (boyH * k > 56 * (yan / 0.86)) k = 56 * (yan / 0.86) / boyH;
  c.letterSpacing = '1.5px'; c.font = `700 23px ${DAR}`; const sl = c.measureText(m.alt).width, amb = 118, ara = 34, tek = en * k + sl + ara + amb < 850; if (!tek && altH * k > 7) k *= 0.88; /* kuyruklu harfler slogana değmesin */ const top_ = amb + en * k + (tek ? ara + sl : 0), x0 = Math.max(26, (W - top_) / 2);
  c.save(); c.translate(x0 + 45, H / 2); c.scale(0.92 * yan / 0.86, 0.92 * yan / 0.86); AMB[m.s](c, m.v, m.y, m.a); c.restore();
  const yb = tek ? H / 2 + (boyH * k - Math.min(altH * k, 6)) / 2 : H / 2 + boyH * k / 2 - (altH * k > 7 ? 17 : 13); c.save(); c.translate(x0 + amb, yb); c.scale(k, k); c.font = `${yaz(m)}${b}px ${aile(m)}`; c.letterSpacing = (m.ek || 0) + 'px'; c.fillStyle = m.y; c.fillText(m.ad, 0, 0); c.restore();
  c.letterSpacing = '1.5px'; c.font = `700 23px ${DAR}`; c.fillStyle = m.v; if (tek) { const x = x0 + amb + en * k + ara / 2; c.globalAlpha = 0.5; c.fillRect(x - 1, H / 2 - 24, 2.5, 48); c.globalAlpha = 1; const ky = m.z === 'egik' && x > W * 0.6 ? m.y : m.v; c.fillStyle = ky; c.fillText(m.alt, x + ara / 2, H / 2 + 8); } else c.fillText(m.alt, x0 + amb + 3, H - 15);
  c.restore();
}
export const SUTUN = 2, SATIR = MARKALAR.length / SUTUN;
/** Bütün panolar tek dokuda: 2 sütun, 12 satır */
export function panoAtlas(kucuk) {
  const e = kucuk ? 2048 : 4096, sh = Math.round(e / SUTUN / W * H / 4) * 4, c = document.createElement('canvas'); c.width = e; c.height = sh * SATIR; const k = c.getContext('2d');
  MARKALAR.forEach((m, i) => { k.save(); k.translate((i % SUTUN) * e / SUTUN, Math.floor(i / SUTUN) * sh); k.scale(e / SUTUN / W, sh / H); pano(k, m); k.restore(); }); return c;
}

/** Tribün önü duvarı: 36 m'lik kaplama; bölümler birbirinden farklıdır */
export function duvarCiz(c, w, h, a, b, koyu) {
  const n = 8, e = w / n, alt = h * 0.87; c.fillStyle = b; c.fillRect(0, 0, w, h); const bol = (i, f) => { c.save(); c.beginPath(); c.rect(i * e, 0, e, alt); c.clip(); c.translate(i * e, 0); f(); c.restore(); };
  const yazi = (t, x, y, px, renk, f = GENIS, k = 900, en = e * 0.86, hiza = 'center') => { c.font = `${k} ${px}px ${f}`; c.textAlign = hiza; c.textBaseline = 'middle'; const g = c.measureText(t).width, s = Math.min(1, en / g); c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = renk; c.fillText(t, 0, 0); c.restore(); };
  const egik = (adim, kalin, renk) => { c.fillStyle = renk; for (let x = -h; x < e + h; x += adim) { c.beginPath(); c.moveTo(x, alt); c.lineTo(x + h * 0.7, 0); c.lineTo(x + h * 0.7 + kalin, 0); c.lineTo(x + kalin, alt); c.fill(); } }, m = alt / 2;
  bol(0, () => { egik(e / 6, e / 12, koyu); yazi('STADIUM', e / 2, m - h * 0.19, h * 0.27, a); yazi('SNIP', e / 2, m + h * 0.14, h * 0.4, a); });
  bol(1, () => { c.fillStyle = a; c.fillRect(0, 0, e, alt); c.fillStyle = b; for (let i = 0; i < 5; i++) c.fillRect(0, alt * (0.12 + i * 0.17), e, alt * 0.075); });
  bol(2, () => { yazi('HER TUTAM', e / 2, m - h * 0.16, h * 0.27, '#fff'); yazi('SAYILIR', e / 2, m + h * 0.16, h * 0.31, a); });
  bol(3, () => { c.fillStyle = koyu; c.fillRect(0, 0, e, alt); for (let i = 0; i < 90; i++) { const x = i / 90 * e, s = h * (0.24 + 0.36 * Math.abs(Math.sin(i * 12.9898) * 0.6 + Math.sin(i * 4.1) * 0.4)); c.fillStyle = i % 3 ? a : b; c.beginPath(); c.moveTo(x, alt); c.quadraticCurveTo(x + 3, alt - s * 0.6, x + Math.sin(i * 7) * 16, alt - s); c.quadraticCurveTo(x + 10, alt - s * 0.5, x + e / 70, alt); c.fill(); } });
  bol(4, () => { egik(e / 3, e / 6, a); });
  bol(5, () => { c.fillStyle = a; c.fillRect(0, 0, e, alt); c.save(); c.translate(e * 0.2, m); c.scale(h / 120, h / 120); top(c, 38, '#fff', koyu); c.restore(); yazi('BURASI BİZİM', e * 0.36, m - h * 0.12, h * 0.25, koyu, DAR, 900, e * 0.6, 'left'); yazi('ÇİMİNE KADAR', e * 0.36, m + h * 0.15, h * 0.2, b, DAR, 800, e * 0.6, 'left'); });
  bol(6, () => { for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { c.fillStyle = j % 2 ? a : koyu; c.fillRect(i * e / 9, j * alt / 4, e / 9, alt / 4); } });
  bol(7, () => { c.fillStyle = koyu; c.fillRect(0, 0, e, alt); c.fillStyle = a; c.fillRect(0, alt * 0.1, e, alt * 0.05); c.fillRect(0, alt * 0.85, e, alt * 0.05); yazi('KES · SAT · GELİŞTİR', e / 2, m, h * 0.3, '#fff', DAR, 800); });
  c.fillStyle = '#1f2427'; c.fillRect(0, alt, w, h - alt); c.fillStyle = a; c.fillRect(0, alt - h * 0.022, w, h * 0.022); c.strokeStyle = '#0005'; c.lineWidth = Math.max(2, h / 90); for (let i = 0; i < n * 2; i++) c.strokeRect(i * e / 2, 0, e / 2, h); c.fillStyle = '#ffffff40'; for (let i = 0; i < n * 2; i++) for (const y of [0.06, 0.8]) for (const x of [0.03, 0.97]) { c.beginPath(); c.arc((i + x) * e / 2, y * h, h / 85, 0, 7); c.fill(); }
}
/** Katlar arasındaki ışıklı bant */
export function ledCiz(c, w, h, a, b) {
  c.fillStyle = '#05070a'; c.fillRect(0, 0, w, h); const e = w / 6, Y = ['STADIUM SNIP SIMULATOR', 'HER TUTAM SAYILIR', 'KES · SAT · GELİŞTİR', 'BU ÇİM BİTECEK', 'MAKASINA KUVVET', 'STADYUM SENİNLE GÜZEL'].map(y => t(y));
  Y.forEach((t, i) => { const x = i * e, d = i % 3; if (d === 0) { const g = c.createLinearGradient(x, 0, x + e, 0); g.addColorStop(0, b); g.addColorStop(0.5, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x, 0, e, h); } else if (d === 1) { c.fillStyle = b; c.fillRect(x, 0, e, h * 0.1); c.fillRect(x, h * 0.9, e, h * 0.1); for (let k = 0; k < 9; k++) { c.fillStyle = k % 2 ? a : b; c.beginPath(); c.moveTo(x + k * 15, 0); c.lineTo(x + k * 15 + 15, 0); c.lineTo(x + k * 15 - 15, h); c.lineTo(x + k * 15 - 30, h); c.fill(); } } else { c.fillStyle = a; c.fillRect(x, 0, e, h); }
    c.font = `900 ${h * 0.62}px ${GENIS}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const g = c.measureText(t).width, s = Math.min(1, e * 0.74 / g); c.save(); c.translate(x + e * 0.53, h * 0.53); c.scale(s, 1); c.fillStyle = d === 2 ? '#14060a' : '#fff'; c.fillText(t, 0, 0); c.restore(); });
  c.fillStyle = '#0005'; for (let i = 0; i < w; i += 4) c.fillRect(i, 0, 1, h); for (let i = 0; i < h; i += 4) c.fillRect(0, i, w, 1);
}
