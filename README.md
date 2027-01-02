# Stadium Snip Simulator

Tarayıcıda çalışan birinci şahıs çim biçme oyunu. Koca stadyumda milyonlarca tutam çim, elinde bir tırnak makası var. Takımını seç, karakterini oluştur, tünelden sahaya çık; kes, sat, geliştir, bütün sahayı bitir.

![Traktörle biçilen saha](belge/traktor.jpg)

Türkçe ve İngilizce. Playable in English: the language follows your browser and can be changed in the menu.

**İnternetsiz oynamak için:** projeyi indir, `OYUNU_BASLAT.bat` dosyasına çift tıkla (ya da `docs/index.html` dosyasını tarayıcıda aç). Kurulum gerekmez, oyun tek bir HTML dosyasıdır.

| | |
|---|---|
| ![Başlık ekranı](belge/baslik.jpg) | ![Tırnak makası](belge/tirnak.jpg) |
| ![Çim alım makinesi](belge/satis.jpg) | ![Stadyum](belge/stadyum.jpg) |
| ![Yenilenmeden önceki stadyum](belge/eski.jpg) | ![Kulübün desen siparişi](belge/siparis.jpg) |
| ![Koyunlar ve robotlar](belge/surusu.jpg) | ![Gece maçında biçerdöver](belge/gece.jpg) |
| ![Karakter oluşturma](belge/karakter.jpg) | ![Tırpan](belge/tirpan.jpg) |

## Nasıl oynanır

Çime bak ve basılı tut. Torba dolunca sarı halkaya gir, çimi makinenin teknesine boşalt, dükkândan yenisini al.

- **Kendi karakterin.** Oyuna başlarken bedenini, yüzünü, saçını ve giysini seç. Aşağı bakınca, araç kamerasında ve gölgende onu görürsün; istediğin an menüden değişir.
- **Üç zorluk.** Kolay 3.888.000, Orta 26.542.080, Zor 199.065.600 tutam. Saha aynı büyüklükte, tutamlar sıklaşır.
- **16 alet.** Tırnak makasından akülü çim makasına, orağa, motorlu budayıcıya, dama deseni bırakan silindirli makineye, sıfır dönüşlü ve kanatlı biçiciye, biçerdövere.
- **Geliştirmeler ve yardımcılar.** El çabukluğu, torba, bıçak genişliği, koyunlar, kafasına göre gezen keçiler, kaz sürüsü, robotlar, torbayı satışa taşıyan dron.
- **Sahanın bölgeleri.** Orta yuvarlak, ceza sahaları ve çeyrekler ayrı ayrı biter, her biri ödül ve satış bonusu verir.
- **Eskimiş bir stadyum.** Koltuklar solmuş, projektörlerin çoğu yanmıyor. Kazandığın parayla on yeri yenile, her biri satışlarını kalıcı artırır.
- **Kulübün siparişleri.** Damalı, çapraz, şeritli ya da halkalı desen istenir. Okların yönüne dönerek kes, yönlerin ne kadarı tuttuysa o kadar ödül al. Arada köstebek çıkar, bazen de maça beş dakika kalır.
- **Süreli yarışlar.** Gol yarışında penaltı noktasına dizilen toplarla süre bitmeden istenen golü at. Hız denemesinde istenen tutamı süresinde kes; deneme boyunca torban dolmaz. Süre senin ilk şutunla ya da ilk kesişinle başlar, yetişemezsen ceza yok.
- **Yaşayan saha.** Biçtiğin yere saksağan konar, yaklaşınca kalkar. Kelebekler uzun çimi sever, yağmur yağar, akşam olunca ışıklar sırayla yanar.
- **Bilgisayarına göre görüntü.** İlk açılışta kısa bir ölçümle kalite kendiliğinden seçilir. Menüden Ultra, Yüksek, Orta ya da Düşük yapabilirsin. Ekran kartı yetişemezse çözünürlük oyun sırasında kendiliğinden biraz iner, rahatlayınca geri çıkar.
- **Araç kamerası.** Traktör ve biçerdöveri dışarıdan görerek sürersin, `V` ile sürücü gözüne geçersin.
- **Mola.** Kenardaki topu sür ya da şut çek, gol atarsan küçük bir harçlık gelir. Yedek kulübesine ve taburelere oturabilirsin.
- **Bulunacaklar.** Altın tutamlar ve çimin altında kaybolmuş 16 eşya.
- **31 başarım.** Kayıt silinse de kalır.
- **Alet ustalığı.** Bir aletle ne kadar çok kesersen o kadar hızlanır, beş basamak.
- **Fotoğraf modu.** `P` ile oyun durur, kamera sahanın üstünde serbestçe uçar, kare PNG olarak kaydedilir.
- **Takım renginde arayüz.** Seçtiğin renkler menülere, formana ve stadyuma işler.
- **Müzik.** Gündüzün, akşamın ve gecenin kendi parçaları var. Müzik, kesme, motor, adım, ortam ve bildirim sesleri ayrı ayrı ayarlanır; uzun uzun kesince kesme sesi kendiliğinden kısılır.
- **Ayarlar.** Kare sınırı, çözünürlük ölçeği, çim sıklığı, görüş açısı, fare hızı, gösterge boyu, tuş değiştirme ve oyun kolu desteği.
- **Tek saha, tek hedef.** Son tutama kadar her dönüm noktası kutlanır; saha bitince fıskiyeler çıkar, orta yuvarlakta kupa yükselir. Çim, stadyum, kayıp eşyalar, aletler ve başarımlar tek bir tamamlanma yüzdesinde toplanır.
- **Gece ışığı.** Karanlıkta bir projektör sahayı tarar, altında kestiğin çim bir buçuk kat eder.
- **İlerleme silinmez.** Oyun kendiliğinden tarayıcıya kaydedilir, sayfayı kapatıp açınca kaldığın yerden sürer. Başka cihaza geçmek için menüden kaydı indirip orada yükle.

## Kontroller

| Bilgisayar | Oyun kolu | Telefon | İş |
|---|---|---|---|
| W A S D | Sol çubuk | Ekranın sol yarısı | Yürü, sür |
| Fare | Sağ çubuk | Ekranın sağ yarısı | Etrafına bak |
| Sol tık (basılı tut) | RT | KES düğmesi | Kes (makineler yürüyünce kendisi biçer) |
| Shift | LT | Çubuğu sonuna kadar it | Koş |
| E | Y | Dükkân düğmesi | Dükkân |
| F | A | Ekranda çıkan düğme | Otur, kalk, şut çek, köstebek yuvasını düzelt |
| Q | LB, RB | Dükkân, Aletler | Alet değiştir |
| V | Sağ çubuğa bas | Göz düğmesi | Araç kamerasını değiştir |
| Esc | Menü düğmesi | ☰ | Menü, ayarlar, kayıt |

Klavye tuşları menüden değiştirilebilir.

Telefonda "Ana ekrana ekle" dersen uygulama gibi tam ekran açılır.

## Arkasındaki matematik

Oyuncunun karakteri açık lisanslı (CC0) [MakeHuman](https://www.makehumancommunity.org) modellerinden türetildi, makas, orak ve tırpan sesleri [Freesound](https://freesound.org)'daki gerçek kayıtlardan (CC0) kesildi. Bunların ve kapak resminin dışında hazır model, doku ya da ses dosyası yoktur; hepsi kodla üretilir. Stadyum parçaları, traktör, biçerdöver, koyunlar, aletler ve eller `blender/` klasöründeki Python betiklerinden çıkar.

- **Saha bir matristir.** Orta zorlukta 1440 × 2304 hücre, her hücre 5 cm ve 1 bayt (Kolay 8 cm, Zor 2,5 cm): dik mi, altın mı, hangi yönde biçildi. Ekrandaki yüzde, bu matristeki dik hücrelerin sayımıdır; hiçbir tutam göz kararı sayılmaz.
- **İki kaba katman.** Hücreler 3 × 3 ve 9 × 9 öbeklerde toplanır. Uzaktaki çim kaba katmandan çizilir, en yakın çim de önce öbeklerde aranır.
- **Biçme izleri.** Gerçek sahadaki açık ve koyu şeritler yatan çimin ışığı yansıtmasıdır. Burada da renk, biçme yönü ile ışık ve bakış yönünün iç çarpımından çıkar: `parlaklık ~ b · g`. Şeritler sahanın çizgilerine paraleldir; sen çapraz yürüsen de düz çıkar.
- **Desen puanı da bir sayımdır.** Her hücre hangi yönde biçildiğini 3 bitle (0-7) zaten tutar. Sipariş bir `istenen(x, z)` fonksiyonudur; puan, `|yön - istenen| ≤ 1` olan hücrelerin oranıdır.
- **Tırpanın alanı.** Halka dilimi `A = α·(r₂² − r₁²)`; bıçak genişliği yarıçapı büyüttükçe kazanç doğrusal değil karesel artar.
- **Akıllı ölçekleme.** DLSS'in fikri, yapay zekâ olmadan: sahne düşük çözünürlükte, her karede piksel altı kadar kaydırılarak çizilir; önceki kareler `yeni = (1-a)·eski + a·şimdi` ile üst üste birikir ve büyük, temiz bir görüntü çıkar. Kamera dönünce eski piksel, hareket kadar geri taşınarak bulunur.
- **Bulutlar üç boyutludur.** Gökyüzü boyunca ışın yürütülür, her adımda yoğunluk toplanır; ışık `e^(-yoğunluk)` ile söner (Beer yasası).
- **Eldiven gerçek bir elden çıkar.** MakeHuman'ın eli, parmak eklemleri aletin sapına oturacak şekilde poza sokulur; sonra bir uzaklık fonksiyonuna (`f(p) < 0` içeride) çevrilip yumuşatılır ve kalınlaştırılır. Dikişler elin açık duruşuna göre hesaplanır, poz ne olursa olsun aynı yerden geçer. Bilek her karede kolu omza çeviren dönüşle bükülür.
- **Müzik ve kesme dışındaki sesler hesaplanır.** Notalar kodda durur, çalgıların dalgası oyun açılırken üretilir. Makinelerin biçtiği çimin sesi art arda kopan yüzlerce ince sap, metalin sesi birbirine katı olmayan titreşimlerin toplamıdır.
- **Ekonomi.** Aletin hızı da fiyatı da üstel büyür. `test/ekonomi.mjs` bütün oyunu saniye saniye benzetip aletlerin ne zaman alındığını ölçer.

## Geliştirme

```powershell
npm install
npm run dev        # http://127.0.0.1:5198
npm run build      # docs/index.html
npm run modeller   # blender/*.py -> src/modeller.gen.js (Blender 5.3 gerekir, yalnız model değişince)
npm run yazi       # yazı tiplerini oyunun kullandığı harflere indirger (pano yazısı değişince)
npm test           # saha, ekonomi, akış, telefon ve bot testleri (sunucu açık olmalı, Chrome gerekir)
```

Kullanılanlar: [three.js](https://threejs.org) (MIT), Archivo ve panolarda Alfa Slab One, DM Serif Display, Kaushan Script, Lobster, Racing Sans One, Righteous, Russo One, Saira Extra Condensed yazı tipleri (hepsi SIL OFL 1.1). Panolardaki markalar uydurmadır. Açılış ve kapak resimleri Google Antigravity ile üretildi.

## Lisans

Copyright (C) 2026 Halilbraim. Oyunun kodu [GPL-3.0](LICENSE) lisansıyla açık kaynaktır: kullanabilir, değiştirebilir ve dağıtabilirsin; değiştirdiğin sürümü dağıtırsan kodunu aynı lisansla açman gerekir. Üçüncü taraf parçaların lisansları [LISANSLAR.txt](LISANSLAR.txt) içindedir.
