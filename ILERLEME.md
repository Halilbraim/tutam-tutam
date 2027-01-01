# İlerleme

Halil'in 36 maddelik listesi. Başlangıçtaki sağlam hâl `f64edff`. Her madde ayrı commit, push yok.
Durum: `[x]` bitti, `[~]` sürüyor, `[ ]` bekliyor. Fotoğraflar `C:\Projeler\tutam-foto`, eşleştirme aynı klasörde `ESLESTIRME.txt`.

## A) Hatalar
- [x] 1. Yükleme çubuğu dolmadan oyun açılıyor
- [x] 2. Esc'ye basınca ayarlar bazen 2 defa açılıyor
- [x] 3. Masaüstü ve görev çubuğu simgesi (foto 180640)
- [x] 4. İngilizcede stadyumdaki yazılar değişmiyor (foto 181116)
- [x] 5. 3D modeller uzaktan bozuluyor (foto 181337)
- [x] 6. Çim çizimi bozuk (foto 181604, 184507)
- [x] 7. Koyunların ve robotların içinden geçilmesin
- [x] 8. 7-10. aletlerde 1. şahısta beden (foto 183226, 183309)
- [x] 9. Aslan pankartı (foto 181422)
- [x] 10. Hareketli tabelaların bazıları değişmiyor (foto 184950?)

## B) Kaldırılacaklar
- [x] 11. Sezonlar kalksın, eski kayıtlar bozulmasın
- [x] 12. Zorluk seçimindeki saat yazıları
- [x] 13. Kedi
- [x] 14. 1, 2, 3 ve 6. aletlerde ortadaki daire (foto 182956)
- [x] 15. Panoların üstündeki yazılı bant, alt ve üst kat (foto 184746, 185310)
- [x] 16. Fıskiyeler saha bitince ortaya çıksın
- [x] 17. Tünelin ağzı kapansın (foto 181116)

## C) Denge
- [x] 18. Altın çimler başta aşırı güçlü
- [x] 19. Traktör ve biçerdöver hızlansın
- [x] 20. Benzinli makine biraz hızlansın
- [x] 21. İtilen makinenin çim dışındaki hızı koşma hızına eşit olmasın
- [x] 22. Motorlu tırpan alanı daha kısa sürede bitirsin (tek atmasın)
- [x] 23. Bütün denge denetlensin

## D) Arayüz ve ses
- [x] 24. Takım seçme ekranı yeniden
- [x] 25. Dükkânın arkasında oyun canlı görünsün
- [x] 26. Kare sınırı 90 ve 120, başka ayarlar
- [x] 27. Ses ayarları, yeni kırpma sesleri (Halil dinlemeden oyuna girmez)

## E) Görünüş
- [x] 28. Çimin görüntüsü
- [x] 29. Stadyumun ayrıntısı
- [x] 30. En alttaki koltukların rengi (foto 181814)
- [x] 31. Bütün grafikler

## F) Karakter
- [x] 32. Model ve animasyonlar
- [x] 33. Karakter oluşturma menüsü

## G) Son
- [x] 34. İndirilen dosyaların adı
- [x] 35. Baştan sona test
- [x] 36. Geliştirme fikirleri özetin sonuna

## Kararlar ve notlar

## Son durum

36 madde bitti, sürüm 3.0.0. Yayımlanmadı, push yapılmadı; `docs/` hâlâ yayındaki sürümdür (yeni sürümü siteye koymak için `npm run build`, commit, push).

Halil'i bekleyenler:
- `dinle/kirpma.html`: yeni kırpma sesleri, oyunda değil. Dinleyip seçecek.
- Mağaza görselleri ve tanıtım videosu (`magaza/`) eski görünüşle çekilmiş, yenilenmedi.

Son denetim: tam test takımı geçti; bot kolay, orta ve zor sahayı baştan sona bitirdi (oyun içinde 3,1, 7,4 ve 16,8 saat), takılma yok.

## Geliştirme fikirleri

1. Sahanın zaman atlaması: her birkaç dakikada yüzde haritası saklanır, saha bitince bütün emek 20 saniyede kuş bakışı izlenir ve video olarak kaydedilir.
2. Formaya ad ve numara yazdırma (karakter oluşturmanın dördüncü sayfası).
3. Saha bitince kendi desenini çizme: kuş bakışı ekranda çizgi, dama, halka ya da yazı seç, traktörle sahaya işle, fotoğrafını çek.
4. Günün siparişi: herkese aynı desen, tek deneme, puanı arkadaşınla karşılaştır (Steam sıralaması).
5. Alet rafı: eskiyen aletler soyunma odasında asılı durur, üstünde o aletle kestiğin tutam sayısı ve ustalık basamağı yazar.
6. Steam bulut kaydı ve Steam Deck ayarı (yazı boyu, 40 kare sınırı, kol simgeleri).
7. Ufak işler: çizgi boyama, kale ağı onarımı, korner bayrağı dikme. Çim kesmeye ara verdirir, tamamlanma yüzdesine girer.
8. Sabah kırağısı ve sis: kesilen yer kırağıyı siler, iz belli olur.
9. Renk körlüğü seçeneği: sipariş okları ve altın tutam için ayrı renk ve biçim.
10. İki kişilik oyun: aynı sahada iki oyuncu. En büyük iş bu, en son düşünülmeli.
