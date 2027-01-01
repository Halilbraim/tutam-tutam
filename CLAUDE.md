# Stadium Snip Simulator geliştirme notları

Oyunun eski adı TUTAM TUTAM. Depo, site adresi, kayıt anahtarları ve paket adı `tutam-tutam` olarak kalır: değişirse eski kayıtlar kaybolur. Oyuncunun indirdiği kayıt ve fotoğraf dosyaları `stadium-snip-simulator-…` adını alır, uzantı `.tutam` kalır.

Vite + three.js, düz JavaScript. Adlar ve yorumlar Türkçe. Çıktı `docs/index.html` (tek dosya); GitHub Pages `master` dalının `/docs` klasörünü yayımlar.

**Halil'in kararları:** tek saha, tek hedef, amaç tamamlama hissi; sezon, kedi, hikâye ve tribünde seyirci yok; gerçek kulüp adı hiçbir yerde geçmez. Kapak ve logo aynen kalır. Ses değişikliği oyuna girmeden önce ona dinletilir.

## Oyun

- `src/ana.js` döngü, kurallar, kipler. Ortak durum `window.OYUN` (G), kaydedilen kısmı `G.D`. Kipler: `yukleniyor`, `baslik`, `giris` (tünel), `oyun`, `panel`, `menu`, `son`, `foto`.
- Yeni oyun: kapak → `#kurulum` (Takım → Karakter → Zorluk, `arayuz.js` `ADIMLAR`) → tünel → oyun. Tünelin ağzı açık durur, üstü koltuklu terasla kapalıdır (`stadyum.js` `TERAS`, `blender/tribun.py`); kepenk yoktur, Halil istemedi. `G.test` doluysa tünel ve kendiliğinden gelen görevler atlanır. Testlerde bu adımları `tarayici.mjs` `kurulum()` geçer.
- `src/saha.js` çim matrisi, kesim biçimleri, kayıt sıkıştırması. DOM kullanmaz, Node'da test edilir.
- Kat kat çim: her hücrede `KAT` tutam üst üste durur (kolay 3, orta 8, zor 15; eski kayıtlar 1, `D.kat`). Makas her geçişte üstten alır, çim kısalır. Bir yerin kaç vuruşta bittiği `ekonomi.js` `VURUS`'tadır (Halil'in kararı, gerçek hayata göre: makaslar 3, orak ve tırpan 2, itmeli 2, benzinli makine, traktör ve biçerdöver tek geçiş; zorda elle kesilenler bir fazla). `derin` (geçiş başına kat) bundan hesaplanır, `YAMA` (serpme kesimin ısırığı, kayıt küçük kalsın), `iz` (öbeğin son biçilme yönü + 1; siparişler tek geçişte bitsin diye buna bakar). Sahanın son %1,5'inde her geçiş dibine iner.
- Biçilen zeminin şeritleri yürünen yöne değil yere bağlıdır: `saha.js` `bantYon(x)`. Yalnız sipariş alanında (`desenYon`) oyuncunun yönü sayılır. `D.bant` 0 olan eski kayıtlar açılışta bir kez düzeltilir.
- Zorluk = tutam sıklığı. `saha.js`'in `GX, GZ, H, TOPLAM` değerleri `boyutKur()` ile değişir, dosya başında kopyalanmaz.
- `src/ekonomi.js` aletler, fiyatlar (`FIYAT`, zorluğa göre), zorluk ölçekleri (`ZORLUKLAR`), altın tutam (`ALTIN`), makinelerin uzun çimdeki hızı (`UZUN_V`) ve eni (`UZUN_G`), torba sınırı (`TORBA`, `tavan`). Çim dışındaki hızlar `oyuncu.js` `ITIS`, `GAZ`: itilen makine koşudan yavaş, araç hızlı. Saha kolayda yaklaşık 2,5, ortada 3,5, zorda 6 saat sürer (benzetim; hiç durmayan bot 2,2, 3,1 ve 6,5 saatte bitirir). Elle kesilen aletlerde yerde halka yoktur: yalnız bakılan çim parlar.
- **Denge değişince:** `node test/ekonomi.mjs` (benzetim), `node test/denge.mjs` (aletlerin gerçek temposu), sonra `node test/bastan.mjs <zorluk>` ve botlar.
- Saha bitince (`ana.js`, `tamam.js`): kenardan fıskiyeler çıkar, orta yuvarlakta kupa (`anit`) yükselir, konfeti ve havai fişek, karakter yanında sevinir, bitiş kamerası döner. Fıskiyeler bitmeden hiç görünmez. Tamamlanma yüzdesi saha, stadyum, kayıp eşya, alet ve başarımdan toplanır. `node test/bitis.mjs`
- `src/hedefler.js` sıradaki hedef kartı, `src/ipucu.js` ilk ipuçları, `src/basarim.js` 31 başarım (Steam simgeleri ve çeviri tablosu `node araclar/basarim.mjs` ile `magaza/basarim/`); `id` Steam'deki addır, yayımlandıktan sonra değişmez.
- `src/gorev.js` siparişler, köstebek, geri sayım, gol yarışı ve hız denemesi (`yaris`; deneme sırasında kesilen çim torbaya girmez, doğrudan satılır), `src/desen.js` desenlerin hesabı (DOM yok). Sipariş oraktan (`sahip` 3) önce gelmez, dokunulmazsa 12 dakikada kalkar. `src/gece.js` her gece sahayı tarayan projektör: ışığında kesilen çim 1,5 kat eder. Yeni alet ya da desen gelince `node test/desen.mjs` ve `node test/siparis.mjs [ilk] [son]` (her aletle siparişi gerçekten bitirir); yarışlar ve araç kamerası `node test/yaris.mjs`.
- Stadyumun yenilenen yerleri `ekonomi.js` `YAPILAR`, görünüşleri `stadyum.js` `yapiUygula`. `pist`, kalkan `fiskiye`nin yerine geldi (`ana.js` `kayittan` eskisini çevirir).
- `src/canli.js` gün akışı, yağmur, saksağan, kelebek, fıskiye. Gün 25 dakikadır (`stadyum.js` `gunAni`), `D.ist.sezonSure`'den hesaplanır. `src/yardimci.js` koyun ve robotlar: içlerinden geçilmez, kenara çekilirler (`node test/carpma.mjs`). Makine ve aracın kenar eşyasına çarpması `oyuncu.js` `carp`: eşya gövdenin altında kalırsa `cikis` bütün gövdeyi en kısa açık yönden çıkarır, yoksa araç kilitlenir (`node test/sikisma.mjs`). `src/yuru.js` koyunun adımları, `src/top.js` toplar ve gol, `src/satis.js` çim alım makinesi (yalnız tekneye çim atılınca çalışır).
- `src/foto.js` fotoğraf modu (`P`): oyun durur, kol gizlenir (`G.kamUzak`). Alet ustalığı `ekonomi.js` `USTA_ESIK`/`ustalik`, kesme süresi `D.usta[alet]`. `node test/buyuk.mjs`

## Karakter

- Seçenekler `src/gorunum.js` (DOM ve three yok): `GORUNUM` varsayılan, `BICIMLER`, `RENKLER`, `SAYFALAR`. `D.kisi` kayıtta durur, `gorunumTemiz()` bozuk ya da eksik değeri varsayılana çevirir; son seçilen ayrıca `ayar.kisi`'dedir. Değer adları kayda yazıldığı için değişmez, yenisi eklenir.
- Yeni seçenek: model `blender/kisi.py` (beden, giysi) ya da `blender/bas.py` (yüz, saç, şapka, gözlük), sonra `gorunum.js`, sonra sunucu açıkken `node araclar/gorunum.mjs` (küçük resim sayfası `src/gorunum.webp`), çevirisi, `node test/gorunum.mjs` ve `node test/karakter.mjs`.
- `src/kisi.js` tek iskelet: araçta oturur, makinenin arkasında ve elinde aletle yürür, koşar, çömelir, sevinir. Kollar tuttuğu aletin ellerine, bacaklar ayağın bastığı yere iki kemikli ters kinematikle uzanır. Birinci şahısta baş kameraya çizilmez ama gölgesi düşer (gölge karakterin kendisinden gelir). Dışarıdan bakarken aletin yeri `alet.js` `DUNYADA`.
- `src/vitrin.js` karakter adımının kamerası; oyun içinden de açılır (Mola > Oyun > Karakter). Sürükleyince döner.
- Birinci şahıstaki el ve kol ayrıdır: `blender/el.py`, `blender/alet.py` → `src/el.js`. Kolun kumaşı ve rengi seçilen giysiden gelir (`kisi.js` `USTLER`, `kolU`). Yakından bakmak için `node test/elyakin.mjs [aletler] [p]`, beden için `node test/kisi.mjs [aletler] [goz|dis|yuru]`.

## Görünüş

- `src/goruntu.js` görüntü hattı: sahne iç çözünürlükte (MSAA) çizilir, kareler hareket vektörüyle biriktirilip ekrana büyütülür, sonra ortam gölgesi, parlama ve renk. `ana.js` `KADEME` = `[çim düzeyi, piksel oranı sınırı, efekt 0-2, iç ölçek]`; 0 Ultra'dır. İlk açılışta `otoSec()` ölçüp seçer, sonra `uyarla()` çözünürlüğü seçilen kare sınırına göre oynatır (`hedefMs`). `G.duzCiz = true` hattı kapatır. Hatta dokununca `node test/renk.mjs`: iki yol aynı çim rengini vermeli. Katmanlar: `KAT_GOLGE` hareketli gölge, `KAT_SABIT` duran eşya, `KAT_HIZ` hareket vektörü.
- **Donma olmasın:** gölgelendirici ilk göründüğü an derlenirse oyun bir iki saniye donar. `ana.js` `isit()` yükleme çubuğu dururken hepsini topluca derletir, kapakta bir kez daha çağrılır. Zorluğa, takıma ya da ayara göre değişen değer gölgelendiriciye `define` olarak konmaz, değişken olur (`cim.js` `uYap1`): `define` değişince yeniden derlenir.
- `src/cim.js`: üç ayrıntı düzeyi AYNI yaprakları çizer, yaprağın kimliği `kim()`, kaybolacağı sıklık eşiktir; düzey sınırı bu yüzden görünmez. Yapraklar kümeler hâlinde büyür, `RUZGAR` kodunu `goruntu.js` de kullanır (ikisi aynı kalmalı). `node test/cim.mjs` bütün sahada eksik yer arar. Kır çiçekleri `src/cicek.js`.
- **Uzaktaki modeller:** ayrıntı düzeylerini `model.js` `seyrelt` (meshoptimizer) kendisi üretir, `tekLod` / `cokLod` uzaklığa göre seçer. Köşeden gelen değişkenler `centroid` olmalı, yoksa MSAA'da küçük üçgenler bembeyaz ya da benekli çıkar. Yeni hareketli nesne `golgeYap` ile hız katmanına girer. Bakmak için `node test/uzak.mjs [ad…]`.
- `src/stadyum.js`: her şey yuvarlatılmış bir yol boyunca dizilir. `s` yol parametresidir, köşelerde metre değildir: yazı ve eşit aralık için `boyu` / `boydan` kullan, yoksa köşede gerilir. Koltuğun dört hâli uzaklığa göre seçilir, sıraların rengi bloğundan gelir. Donanım (büfe, kedi yolu, yayın platformu, VAR ekranı…) `blender/donanim.py`.
- Takımlar `stadyum.js` `TAKIMLAR`: adları, maskotları ve armaları uydurmadır (`src/arma.js`, dev bayraktaki aslan `src/aslan.js`). Sırası ve renkleri değişmez, kayıtta sıra numarası durur. Bakmak için `node test/tifo.mjs`.
- `src/reklam.js` pano, duvar ve ışıklı bant çizimleri. Bez pankart ve ÇİM ALIM tabelası yoktur (Halil kaldırttı); panolar (`stadyum.js` `PANO_UST`) ve üst bant arkadaki betonu örtecek yüksekliktedir. Kenar panolarının hepsi ekrandır ve birlikte değişir (`node test/pano.mjs`). Stadyumun bütün yazıları `t()` ile çevrilir.
- `src/yansima.js` ışık ve ayna için stadyumun fotoğrafını çeker, bozuk tek pikseli ayıklar: ayıklanmazsa bütün sahne bir anda beyazlar (`node test/yansima.mjs`).
- `goruntu.js` `BIRIK`: hareketli nesnenin arkasından yeni açılan yerin geçmişi kullanılmaz (geçmişin saydamlığında 16 ve 32 işaretleri), yoksa kenarda sürüntü kalır.
- `src/efekt.js` kırpıntı, konfeti, havai fişek, egzoz: yerlerini ekran kartı zamandan hesaplar. `src/bulut.js` bulutları dönem değişince bir kez hesaplar.
- `src/kurk.js` koyunun kürkü: aynı model dışarı itilen katmanlarla yeniden çizilir, yalnız kamera 6,5 m'den yakınken. Kıl boyu modelin pürüz kanalındadır (.90 çıplak, 1.00 en uzun).
- `blender/*.py` ayrıntılı modeller (`araclar.py` malzeme ve yardımcılar, `sdf.py` yontma). Aynı düzlemde üst üste binen yüzeyler titrer: `titreme_ayir` dışa aktarırken küçük parçayı 1,3 mm öne iter, `node test/cakisma.mjs` kalanı arar. `npm run modeller` hepsini üretip `src/modeller.gen.js` içine paketler; tek grup: `blender/uret.ps1 -Grup el [-Onizle]`, sonra `node araclar/paketle.mjs`. Takım rengi alan parçalar `takimA` / `takimB` malzemesidir.
- Traktör ve biçerdöver `blender/arac.py` (robot, dron ve itilen makineler `makine.py`). Sac yüzeyler `kafes`, delikler `bol`, yüzeye oturan şerit, kapak ve cam `cikartma`. Boya `boyaA` / `boyaB` takım rengini alır. Kabin camı ayrı model `bicer_cam`. Sol tekerlek aynalanır, o yüzden lastik yazısı yalnız `TT`. Araç kamerası `oyuncu.js` `DIS`, `G.dis`, ayar `aracKam`. Bakmak için `node test/arac.mjs`, yük `node test/aracyuk.mjs [low]`, hayvanlar `node test/hayvan.mjs`.
- `src/resim.js` dükkân resimleri dosya değildir (`node test/dukkan.mjs`): model ana tuvale bir kara, bir ak zeminde çizilir, farkından arkası saydam resim çıkar. Stadyum resimleri `yapiResim` ile oyunun kendi çizimiyle (kamera tablosu `BAK`). Ayrı çizim yolu bütün malzemeleri yeniden derletir, 3 sn dondurur. Simgeler `src/simge.js`.

## Arayüz, ses, ayarlar

- Arayüz maç yayını grafiği gibidir (Halil seçti): takım renginde eğik şerit, kâğıt beyazı blokta koyu rakam, az kutu. Eğik zemini `.egik::before` çizer, rengi `--zem`; yeni öğede kutu yerine bunu kullan. Dükkân ve mola menüsü aynı perdeyi kullanır, arkada oyun canlı görünür. Büyük ekranda `--z` ile büyür (`Arayuz.boyla()`), CSS'te vh/vw değerleri `--z`'ye bölünür.
- Yazı tipleri: arayüzde Barlow ailesi, `Yayin` (metin), `Yayin Etiket` (ad, düğme), `Yayin Skor` (eğik; başlık ve iri rakam). Stadyumun içindeki yazılar Archivo'dan `Tutam Dar`, `Tutam Genis`. `src/reklam.js` marka adı değişince ya da yeni bir harf gerekince `node araclar/yazitipi.mjs` koş; `src/yazi/` elle düzenlenmez.
- Ayarların varsayılanı `arayuz.js` `AYAR_ILK`; `localStorage` `tutam-tutam:ayar`. Yeni ayar eklenince `node test/ayar.mjs` gerçekten işe yaradığını denetlemeli.
- Fare kilidi `src/girdi.js` içindedir. Tarayıcı Esc'ten sonra kilidi ~1 sn reddeder: istek yinelenir, bu sırada bakış kilitsiz fareyle de çalışır. Değişince `node test/kilit.mjs`. Testlerde kilit sahtedir (`tarayici.mjs` `sahteKilit`): gerçeği bilgisayarı kullananın faresini sol üste hapseder. `$env:GERCEK_KILIT=1` yalnız Halil'e haber verip kullanılır.
- `src/kol.js` oyun kolu ve menüde yön tuşları (`node test/kol.mjs`).
- `src/dil.js` + `src/ingilizce.js`: anahtar Türkçe metnin kendisidir, `t('Ödül {}', para)`. Yeni metin eklenince İngilizcesi de yazılır, `node test/dil.mjs` eksikleri bulur. Dil açılışta bir kez okunur, değişince sayfa yenilenir.
- Ses: `src/beste.js` (müzik: notalar ve çalgılar), `src/sentez.js` (efektler), `src/isci.js` (ikisini ayrı iş parçacığında üretir), `src/ses.js` (çalar). Ayrı kısılan dallar `DALLAR`; uzun kesimde kesme sesi kendiliğinden kısılır. Dinleme dosyası `node araclar/dinlet.mjs`. Kesme sesinin dört türü vardır (ayar `kesimTur`: Yumuşak varsayılan, Çıtır, Tok, Eski); üretimi `sentez.js` `AILE`, `kesimSesleri`, dinleme sayfası ve ölçümü `node araclar/kirpma.mjs` → `dinle/kirpma.html`.

## Kayıt

- `src/kayit.js` localStorage'da iki yuva (`tutam-tutam:a`, `:b`), sağlama toplamlı. **Eski kayıtlar bozulmamalı:** üç zorluğun ızgara boyları (`IZGARA`; zorluğu yazmayan kayıt `orta`dır), hücre kodları, `tohum` ve eşya sırası değişmez; `G.D`'ye yeni alan eklenecekse `yeniOyun()` içine varsayılanı yazılır, eski biçimi `ana.js` `kayittan` çevirir.
- 2.3 ve öncesinin kayıtlarında sezon vardır: ileri sezondakiler kendi fiyatlarıyla sürer (`sezonDeger`, `sezonMaliyet`, `KUPALAR`). Bu kod bu yüzden durur, yeni oyunda sezon hep 1'dir.
- Kaydı etkileyen bir şey değişince `node test/eskikayit.mjs`: eski sürümü ayrı klasörde açıp (`$env:ESKI`) gerçek kaydını yeni sürüme yükler.

## Paket, mağaza

- `src/yonetici.js` Halil'in hile sayfası: F8 ya da mola menüsünde "Yönetici". Yalnız `node masaustu/paketle.mjs yonetici` ile `masaustu/cikti-yonetici/` paketine girer (`__YONETICI__`, `vite.config.js`); geliştirme sunucusunda adrese `?yonetici` eklenir. **Steam'e ve oyunculara giden paket `masaustu/cikti/`dir, içinde bu kod olmamalı:** `paketle.mjs` ve `node test/yonetici.mjs` denetler. İlk hileden önce kayıt `tutam-tutam:yonetici-yedek`e yedeklenir (`D.yonetici` bağlı yedeğin anı).
- `masaustu/` Windows paketi (Electron): `npm run build`, sonra `masaustu` içinde `node paketle.mjs`, sonra `node masaustu/dene.mjs`. `STEAM_NO` 0 iken Steam kapalıdır. Oyun masaüstünü `window.MASA`'dan tanır.
- Simge `node araclar/simge.mjs`: büyük boylarda logo, küçük boylarda logonun yeşil S'i (`masaustu/simge.ico`, `public/simge*`).
- `magaza/` Steam görselleri: `node araclar/magaza.mjs tr|en`; video: `node araclar/video.mjs cek <i> 3 <dil>`, `yazi <dil>`, `ses`, sonra `blender/video.py -- <dil>`. `src/logo.webp` `araclar/logo.mjs`'ten çıkar (beyaz STADIUM, çizgili yeşil SNIP, kurdele; harflerde çim yok, Halil istemedi). Kapakların asılları `magaza/kapak_pro/` (Antigravity üretti); `node araclar/acilis.mjs` onları açılış ekranına (`src/acilis_*.webp`), `public/kapak.jpg`'ye ve `magaza/kapak/`'a koyar. Oyundan çekilen kapak taslakları `node araclar/kapak.mjs` -> `magaza/taslak/`. README kareleri `node araclar/gorsel.mjs`.
- `public/sw.js` önce ağ, sonra saklanan kopya. Aynı kaynakta başka oyunlar da var: önbellek ve localStorage adları hep `tutam-tutam` ile başlar.

## Testler

`npm run dev` açıkken `npm test` (yaklaşık 15 dakika). Sunucu yalnız `::1` dinleyip 127.0.0.1 reddedilirse `$env:ADRES='http://localhost:5198/'`.

- **`src` değiştiyse önce sunucuyu yeniden başlat:** açık sunucu değişen dosyayı `?t=` ile verir, testin içe aktardığı modül oyundakinden ayrı bir kopya olur, testler yanlış `KAT` görür. Testler koşarken de `src`'ye dokunma, sayfa yenilenir.
- Takımda olmayan uzun testler: `test/bastan.mjs <zorluk>` (baştan sona bot), `test/eskikayit.mjs`, `test/kurcala.mjs [tohum]` (rastgele kurcalayan oyuncu), `test/cevrimdisi.mjs`, `test/dosya.mjs`, `test/gercek.mjs`.
- Ekran kareleri `test/cikti/`'ye düşer: `test/gezi.mjs` baştan sona gezinti, `test/goz.mjs [ad]` aletler, `test/ui.mjs` arayüz, `test/canli.mjs [ad]` hava, gün, eski ve yeni stadyum, `test/stad.mjs`, `test/el.mjs [alet] [p]`, `test/satis.mjs`, `test/yakin.mjs [ad]`, `test/esya.mjs`. `test/tablo.mjs <ad> <sütun> <kare…>` kareleri tek resimde toplar.
- Yük (tek başına koş): `test/yuk.mjs [kademe]` çizim yükü, `test/kurkyuk.mjs` kürk, `test/profil.mjs`, `test/hiz.mjs`, `test/uyar.mjs`.
