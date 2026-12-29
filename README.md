# TUTAM TUTAM

Tarayıcıda çalışan birinci şahıs çim biçme oyunu. Koca stadyumda 3.317.760 tutam çim, elinde bir tırnak makası var. Kes, sat, geliştir, bütün sahayı bitir.

![Traktörle biçilen saha](belge/traktor.jpg)

**Hemen oyna:** https://halilbraim.github.io/tutam-tutam/ (bilgisayar, telefon ve tablet)

**İnternetsiz oynamak için:** projeyi indir, `OYUNU_BASLAT.bat` dosyasına çift tıkla (ya da `docs/index.html` dosyasını tarayıcıda aç). Kurulum gerekmez, oyun tek bir HTML dosyasıdır.

| | |
|---|---|
| ![Başlık ekranı](belge/baslik.jpg) | ![Tırnak makası](belge/tirnak.jpg) |
| ![Koyunlar ve robotlar](belge/surusu.jpg) | ![Gece maçında biçerdöver](belge/gece.jpg) |

## Nasıl oynanır

Çime bak ve basılı tut. Torba dolunca sarı halkaya girip sat, dükkândan yenisini al.

- **10 alet.** Tırnak makasından kâğıt makasına, orağa, tırpana, traktöre ve biçerdövere.
- **Geliştirmeler ve yardımcılar.** El çabukluğu, torba, bıçak genişliği, koyun sürüsü, robotlar, torbayı satışa taşıyan dron.
- **Sahanın bölgeleri.** Orta yuvarlak, ceza sahaları ve çeyrekler ayrı ayrı biter, her biri ödül ve satış bonusu verir.
- **Bulunacaklar.** Altın tutamlar ve çimin altında kaybolmuş 16 eşya.
- **Sezonlar.** Saha bitince kupa kazanırsın, çim yeniden uzar: yaz, sonbahar, gece maçı, kış.
- **İlerleme silinmez.** Oyun kendiliğinden tarayıcıya kaydedilir, sayfayı kapatıp açınca kaldığın yerden sürer. Başka cihaza geçmek için menüden kaydı indirip orada yükle.

## Kontroller

| Bilgisayar | Telefon | İş |
|---|---|---|
| W A S D | Ekranın sol yarısı | Yürü, sür |
| Fare | Ekranın sağ yarısı | Etrafına bak |
| Sol tık ya da Boşluk (basılı tut) | KES düğmesi | Kes (makineler yürüyünce kendisi biçer) |
| Shift | Çubuğu sonuna kadar it | Koş |
| E | Dükkân düğmesi | Dükkân |
| Q | Dükkân, Aletler | Önceki alete geç |
| Esc | ☰ | Menü, ses, görüntü, kayıt |

Telefonda "Ana ekrana ekle" dersen uygulama gibi tam ekran açılır.

## Arkasındaki matematik

Hazır model, doku ya da ses dosyası yoktur; hepsi kodla üretilir.

- **Saha bir matristir.** 1440 × 2304 hücre, her hücre 5 cm ve 1 bayt: dik mi, altın mı, hangi yönde biçildi. Ekrandaki yüzde, bu matristeki dik hücrelerin sayımıdır; hiçbir tutam göz kararı sayılmaz.
- **İki kaba katman.** Hücreler 3 × 3 ve 9 × 9 öbeklerde toplanır. Uzaktaki çim kaba katmandan çizilir, en yakın çim de önce öbeklerde aranır.
- **Biçme izleri.** Gerçek sahadaki açık ve koyu şeritler yatan çimin ışığı yansıtmasıdır. Burada da renk, biçme yönü ile bakış yönünün iç çarpımından çıkar: `parlaklık ~ b · g`. Karşı tarafa geçince şeritler yer değiştirir.
- **Tırpanın alanı.** Halka dilimi `A = α·(r₂² − r₁²)`; bıçak genişliği yarıçapı büyüttükçe kazanç doğrusal değil karesel artar.
- **Ekonomi.** Aletin hızı da fiyatı da üstel büyür. `test/ekonomi.mjs` bütün sezonu saniye saniye benzetip aletlerin ne zaman alındığını ölçer.

## Geliştirme

```powershell
npm install
npm run dev        # http://127.0.0.1:5198
npm run build      # docs/index.html
npm test           # saha, ekonomi, akış, telefon ve bot testleri (sunucu açık olmalı, Chrome gerekir)
```

Kullanılanlar: [three.js](https://threejs.org) (MIT), Barlow yazı tipi (SIL OFL 1.1).
