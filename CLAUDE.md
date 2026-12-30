# TUTAM TUTAM geliştirme notları

Vite + three.js, düz JavaScript. Adlar ve yorumlar Türkçe. Çıktı `docs/index.html` (tek dosya); GitHub Pages `master` dalının `/docs` klasörünü yayımlar.

- `src/ana.js` döngü, kurallar, kipler. Ortak durum `window.OYUN` (G), kaydedilen kısmı `G.D`.
- `src/saha.js` çim matrisi, kesim biçimleri, kayıt sıkıştırması. DOM kullanmaz, Node'da test edilir.
- `src/ekonomi.js` aletler, fiyatlar, sezonlar. Bir sayı değişince `node test/ekonomi.mjs` ve bot testleri.
- `src/cim.js` çim gölgelendiricileri (3 ayrıntı düzeyi), `src/stadyum.js` stadyum ve sezon renkleri, `src/satis.js` çim alım makinesi (yalnız tekneye çim atılınca çalışır), `src/reklam.js` panolar, duvar ve ışıklı bant çizimleri, `src/top.js` toplar ve gol, `src/el.js` eller ve elde tutulan aletler, `src/modeller.js` biçme makineleri, yardımcılar ve eşyalar.
- `src/canli.js` gün akışı, yağmur ve kar, saksağan, kedi, kelebek, fıskiye. Gün 25 dakikadır (`stadyum.js` `gunAni`), `D.ist.sezonSure`'den hesaplanır.
- `src/kurk.js` kedinin kürkü: aynı model dışarı itilen katmanlarla yeniden çizilir (masaüstünde 12, telefonda 5), yalnız kamera 6,5 m'den yakınken. Kıl boyu modelin pürüz kanalındadır (.90 çıplak, 1.00 en uzun), `blender/canli.py` boyar.
- `src/goruntu.js` görüntü hattı: sahne iç çözünürlükte (MSAA) çizilir, kareler hareket vektörüyle biriktirilip ekrana büyütülür, sonra parlama ve renk. `ana.js` `KADEME` = `[çim düzeyi, piksel oranı sınırı, efekt 0-2, iç ölçek]`; 0 Ultra'dır. İlk açılışta `otoSec()` ölçüp seçer (`G.otoSec`), `G.duzCiz = true` hattı kapatır. **Çimin rengi ve görünüşü değişmemeli:** hatta dokununca `node test/renk.mjs`. `src/bulut.js` bulutları dönem değişince bir kez hesaplar.
- Biçilen zeminin şeritleri yürünen yöne değil yere bağlıdır: `saha.js` `bantYon(x)`. Yalnız sipariş alanında (`desenYon`) oyuncunun yönü sayılır. `D.bant` 0 olan eski kayıtlar açılışta bir kez düzeltilir.
- Araç kamerası: `oyuncu.js` `DIS` (uzaklık, yükseklik), `G.dis`, ayar `aracKam`. Sürücü `blender/surucu.py`, yalnız dışarıdan bakınca çizilir (`alet.js` `surucuGoster`).
- Koltuğun üç hâli var: `koltuk_yakin`, `koltuk`, `kUzak` (`stadyum.js`, uzaklığa göre).
- `src/desen.js` sipariş desenlerinin hesabı (DOM yok), `src/gorev.js` siparişler, köstebek, geri sayım, gol yarışı ve hız denemesi (`yaris`; deneme sırasında kesilen çim torbaya girmez, doğrudan satılır). Yarışların ve araç kamerasının testi `node test/yaris.mjs`. Yeni alet ya da desen gelince `node test/desen.mjs` ve `node test/siparis.mjs [ilk] [son]` (her aletle siparişi gerçekten bitirir).
- Stadyumun yenilenen yerleri `ekonomi.js` `YAPILAR`, görünüşleri `stadyum.js` `yapiUygula`. `D.yapi` ve `D.gorevler` sezon değişince kalır (`G.yeniSezon`).
- Başlangıç: başlık (takım, sonra zorluk) → kip `giris` (tünel) → `oyun`. `G.test` doluysa tünel ve kendiliğinden gelen görevler atlanır.
- `blender/*.py` ayrıntılı modeller (`araclar.py` malzeme ve yardımcılar, `sdf.py` yontma). `npm run modeller` hepsini üretip `src/modeller.gen.js` içine paketler; tek grup: `blender/uret.ps1 -Grup el [-Onizle]`, sonra `node araclar/paketle.mjs`. `src/model.js` okur. Takım rengi alan parçalar `takimA` / `takimB` malzemesidir.
- Yazı tipleri: `Tutam` (metin), `Tutam Dar` (sayı ve düğme), `Tutam Genis` (başlık) Archivo'dan üretilir. `src/reklam.js` marka adı değişince ya da yeni bir harf gerekince `node araclar/yazitipi.mjs` koş; `src/yazi/` elle düzenlenmez.
- Fare kilidi `src/girdi.js` içindedir. Tarayıcı Esc'ten sonra kilidi ~1 sn reddeder: istek yinelenir, bu sırada bakış kilitsiz fareyle de çalışır. Değişince `node test/kilit.mjs`.
- Dükkân resimleri dosya değildir: `src/resim.js` modeli ana tuvale bir kez çizip kopyalar. Simgeler `src/simge.js`.
- Zorluk = tutam sıklığı. `saha.js`'in `GX, GZ, H, TOPLAM` değerleri `boyutKur()` ile değişir, dosya başında kopyalanmaz. Alet ve fiyat ölçekleri `ekonomi.js` `ZORLUKLAR`.
- `src/kayit.js` localStorage'da iki yuva (`tutam-tutam:a`, `:b`), sağlama toplamlı. **Eski kayıtlar bozulmamalı:** üç zorluğun ızgara boyları (`IZGARA`; zorluğu yazmayan kayıt `orta`dır), hücre kodları, `tohum` ve eşya sırası değişmez; `G.D`'ye yeni alan eklenecekse `yeniOyun()` içine varsayılanı yazılır.
- `src/dil.js` + `src/ingilizce.js`: anahtar Türkçe metnin kendisidir, `t('Ödül {}', para)`. Yeni metin eklenince İngilizcesi de yazılır, `node test/dil.mjs` eksikleri bulur. Dil açılışta bir kez okunur, değişince sayfa yenilenir.
- Ses: `src/beste.js` (müzik: notalar ve çalgılar), `src/sentez.js` (efektler), `src/isci.js` (ikisini ayrı iş parçacığında üretir), `src/ses.js` (çalar). Dinleme dosyası: `node araclar/dinlet.mjs`. Ses değişikliği yayından önce dinletilir.
- `src/foto.js` fotoğraf modu (`kip` `foto`, P): oyun durur, kol gizlenir (`G.kamUzak`). Alet ustalığı `ekonomi.js` `USTA_ESIK`/`ustalik`, kesme süresi `D.usta[alet]`, biten sezonlar `D.gecmis`. Kare sınırı `G.ayar.sinir` açıkken otomatik kalite çalışmaz. Hepsinin testi `node test/buyuk.mjs`.
- `src/resim.js` dükkân resimleri: aletler ve eşyalar ayrı ışıkla, stadyum resimleri `yapiResim` ile oyunun kendi çizimiyle (kamera tablosu `BAK`). Ayrı çizim yolu bütün malzemeleri yeniden derletir, 3 sn dondurur.
- El ve kol: `blender/el.py` → `src/el.js` (`BOYA` örgü/lateks eldiven ve forma kolu, `aletMesh` çelik/ahşap gölgelendiricisi). Yakından bakmak için `node test/elyakin.mjs [aletler] [p]`.
- `src/basarim.js` 30 başarım; `id` Steam'deki addır, yayımlandıktan sonra değişmez. `src/ipucu.js` ilk ipuçları, `src/kol.js` oyun kolu ve menüde yön tuşları (`test/kol.mjs`).
- Arayüz büyük ekranda `--z` ile büyür (`Arayuz.boyla()`), CSS'te vh/vw değerleri `--z`'ye bölünür.
- `masaustu/` Windows paketi (Electron): `npm run build`, sonra `masaustu` içinde `node paketle.mjs`, sonra `node masaustu/dene.mjs`. `STEAM_NO` 0 iken Steam kapalıdır. Oyun masaüstünü `window.MASA`'dan tanır.
- `magaza/` Steam görselleri: `node araclar/magaza.mjs kapak`, `ekran tr|en`; video: `node araclar/video.mjs cek <i> 3 <dil>`, `yazi <dil>`, `ses`, sonra `blender/video.py -- <dil>`. `src/logo.webp` `araclar/logo.mjs`'ten çıkar.
- `public/sw.js` önce ağ, sonra saklanan kopya. Aynı kaynakta başka oyunlar da var: önbellek ve localStorage adları hep `tutam-tutam` ile başlar.

Testler: `npm run dev` açıkken `npm test`. Başka adreste denemek için `$env:ADRES='https://…'; node test/akis.mjs`. `node test/goz.mjs [ad]`, `test/stad.mjs`, `test/el.mjs [alet] [p]`, `test/satis.mjs`, `test/yakin.mjs [ad]` (makineler, koyun, satış), `test/ui.mjs` (arayüz), `test/canli.mjs [ad]` (hayvanlar, hava, gün, eski/yeni stadyum, siparişler) ekran kareleri, `test/gezi.mjs` baştan sona gezinti (dört sezon, sezon sonu, telefonda bütün paneller), `test/tablo.mjs <ad> <sütun> <kare…>` kareleri tek resimde toplar, `test/kurkyuk.mjs` kürkün kare süresi, `test/yuk.mjs [kademe]` çizim yükü (tek başına koş), `test/esya.mjs` eşyalar, `test/renk.mjs` çim rengi, `node araclar/gorsel.mjs` simge ve README görselleri üretir.
