# TUTAM TUTAM geliştirme notları

Vite + three.js, düz JavaScript. Adlar ve yorumlar Türkçe. Çıktı `docs/index.html` (tek dosya); GitHub Pages `master` dalının `/docs` klasörünü yayımlar.

- `src/ana.js` döngü, kurallar, kipler. Ortak durum `window.OYUN` (G), kaydedilen kısmı `G.D`.
- `src/saha.js` çim matrisi, kesim biçimleri, kayıt sıkıştırması. DOM kullanmaz, Node'da test edilir.
- `src/ekonomi.js` aletler, fiyatlar, sezonlar. Bir sayı değişince `node test/ekonomi.mjs` ve bot testleri.
- `src/cim.js` çim gölgelendiricileri (3 ayrıntı düzeyi), `src/stadyum.js` stadyum ve sezon renkleri, `src/modeller.js` aletler ve eşyalar.
- `src/kayit.js` localStorage'da iki yuva (`tutam-tutam:a`, `:b`), sağlama toplamlı. **Eski kayıtlar bozulmamalı:** GX, GZ, hücre kodları, `tohum` ve eşya sırası değişmez; `G.D`'ye yeni alan eklenecekse `yeniOyun()` içine varsayılanı yazılır.
- `public/sw.js` önce ağ, sonra saklanan kopya. Aynı kaynakta başka oyunlar da var: önbellek ve localStorage adları hep `tutam-tutam` ile başlar.

Testler: `npm run dev` açıkken `npm test`. Başka adreste denemek için `$env:ADRES='https://…'; node test/akis.mjs`. `node test/goz.mjs [ad]` ekran kareleri, `node araclar/gorsel.mjs` simge ve README görselleri üretir.
