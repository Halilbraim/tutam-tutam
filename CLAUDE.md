# TUTAM TUTAM geliştirme notları

Vite + three.js, düz JavaScript. Adlar ve yorumlar Türkçe. Çıktı `docs/index.html` (tek dosya); GitHub Pages `master` dalının `/docs` klasörünü yayımlar.

- `src/ana.js` döngü, kurallar, kipler. Ortak durum `window.OYUN` (G), kaydedilen kısmı `G.D`.
- `src/saha.js` çim matrisi, kesim biçimleri, kayıt sıkıştırması. DOM kullanmaz, Node'da test edilir.
- `src/ekonomi.js` aletler, fiyatlar, sezonlar. Bir sayı değişince `node test/ekonomi.mjs` ve bot testleri.
- `src/cim.js` çim gölgelendiricileri (3 ayrıntı düzeyi), `src/stadyum.js` stadyum ve sezon renkleri, `src/satis.js` çim alım makinesi (yalnız tekneye çim atılınca çalışır), `src/reklam.js` panolar, duvar ve ışıklı bant çizimleri, `src/top.js` toplar ve gol, `src/el.js` eller ve elde tutulan aletler, `src/modeller.js` biçme makineleri, yardımcılar ve eşyalar.
- `blender/*.py` ayrıntılı modeller (`araclar.py` malzeme ve yardımcılar, `sdf.py` yontma). `npm run modeller` hepsini üretip `src/modeller.gen.js` içine paketler; tek grup: `blender/uret.ps1 -Grup el [-Onizle]`, sonra `node araclar/paketle.mjs`. `src/model.js` okur. Takım rengi alan parçalar `takimA` / `takimB` malzemesidir.
- Yazı tipleri: `Tutam` (metin), `Tutam Dar` (sayı ve düğme), `Tutam Genis` (başlık) Archivo'dan üretilir. `src/reklam.js` marka adı değişince ya da yeni bir harf gerekince `node araclar/yazitipi.mjs` koş; `src/yazi/` elle düzenlenmez.
- Fare kilidi `src/girdi.js` içindedir. Tarayıcı Esc'ten sonra kilidi ~1 sn reddeder: istek yinelenir, bu sırada bakış kilitsiz fareyle de çalışır. Değişince `node test/kilit.mjs`.
- Dükkân resimleri dosya değildir: `src/resim.js` modeli ana tuvale bir kez çizip kopyalar. Simgeler `src/simge.js`.
- Zorluk = tutam sıklığı. `saha.js`'in `GX, GZ, H, TOPLAM` değerleri `boyutKur()` ile değişir, dosya başında kopyalanmaz. Alet ve fiyat ölçekleri `ekonomi.js` `ZORLUKLAR`.
- `src/kayit.js` localStorage'da iki yuva (`tutam-tutam:a`, `:b`), sağlama toplamlı. **Eski kayıtlar bozulmamalı:** üç zorluğun ızgara boyları (`IZGARA`; zorluğu yazmayan kayıt `orta`dır), hücre kodları, `tohum` ve eşya sırası değişmez; `G.D`'ye yeni alan eklenecekse `yeniOyun()` içine varsayılanı yazılır.
- `public/sw.js` önce ağ, sonra saklanan kopya. Aynı kaynakta başka oyunlar da var: önbellek ve localStorage adları hep `tutam-tutam` ile başlar.

Testler: `npm run dev` açıkken `npm test`. Başka adreste denemek için `$env:ADRES='https://…'; node test/akis.mjs`. `node test/goz.mjs [ad]`, `test/stad.mjs`, `test/el.mjs [alet] [p]`, `test/satis.mjs`, `test/yakin.mjs [ad]` (makineler, koyun, satış), `test/ui.mjs` (arayüz) ekran kareleri, `test/yuk.mjs` çizim yükü, `node araclar/gorsel.mjs` simge ve README görselleri üretir.
