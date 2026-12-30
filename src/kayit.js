// Kayıt: tek parça hâlinde localStorage'a yazılır (para ile saha hep aynı ana ait olur).
// İki yuva sırayla kullanılır; yazma yarıda kalırsa bir önceki sağlam kalır.
const YUVA = ['tutam-tutam:a', 'tutam-tutam:b'], AYAR = 'tutam-tutam:ayar';
const ozet = s => { let h = 2166136261; for (let i = 0; i < s.length; i += 7) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + s.length.toString(36); };
// Saha metni 65 harften oluşur; ikişer ikişer tek harfe sığar. Zor saha da böylece localStorage sınırının altında kalır.
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.', SIRA = Object.fromEntries([...ABC].map((c, i) => [c, i]));
export const sik = s => { let o = '', p = []; for (let i = 0; i < s.length; i += 2) { p.push(256 + SIRA[s[i]] * 66 + (i + 1 < s.length ? SIRA[s[i + 1]] : 65)); if (p.length === 8192) { o += String.fromCharCode(...p); p = []; } } return o + String.fromCharCode(...p); };
export const gevset = s => { if (!s || s.charCodeAt(0) < 256) return s; const o = []; for (let i = 0; i < s.length; i++) { const v = s.charCodeAt(i) - 256, b = v % 66; o.push(ABC[(v - b) / 66], b < 65 ? ABC[b] : ''); } return o.join(''); };
const paketle = (D, saha) => { const g = JSON.stringify({ D, saha: sik(saha) }); return ozet(g) + '|' + g; };
export function ac(metin) {
  const i = metin.indexOf('|'); if (i < 0) throw Error('bu bir oyun kaydı değil'); const g = metin.slice(i + 1); if (ozet(g) !== metin.slice(0, i)) throw Error('kayıt dosyası bozuk'); const k = JSON.parse(g); if (k.D?.surum !== 1 || typeof k.saha !== 'string') throw Error('kayıt bu sürüme ait değil'); k.saha = gevset(k.saha); return k;
}
export const kayit = {
  sira: 0, bozuk: false,
  oku() {
    let iyi = null; YUVA.forEach((y, i) => { let m = null; try { m = localStorage.getItem(y); } catch { this.bozuk = true; } if (!m) return; try { const k = ac(m); if (!iyi || k.D.son > iyi.D.son) { iyi = k; this.sira = 1 - i; } } catch (e) { console.info('kayıt yuvası okunamadı:', e.message); } }); return iyi;
  },
  yaz(D, saha) {
    D.son = Date.now(); const m = paketle(D, saha.yaz());
    try { try { localStorage.setItem(YUVA[this.sira], m); } catch { localStorage.removeItem(YUVA[this.sira]); localStorage.setItem(YUVA[this.sira], m); } this.sira = 1 - this.sira; this.bozuk = false; window.MASA?.kaydet(); return true; }
    catch (e) { this.bozuk = true; console.info('kayıt yazılamadı:', e.message); return false; }
  },
  sil() { YUVA.forEach(y => { try { localStorage.removeItem(y); } catch { /* erişim kapalı */ } }); window.MASA?.kaydet(); },
  disari: (D, saha) => { D.son = Date.now(); return paketle(D, saha.yaz()); },
  ayarOku() { try { return JSON.parse(localStorage.getItem(AYAR)) || {}; } catch { return {}; } },
  ayarYaz(a) { try { localStorage.setItem(AYAR, JSON.stringify(a)); } catch { /* erişim kapalı */ } },
};
