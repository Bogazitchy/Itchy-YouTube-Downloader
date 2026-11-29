# ITCHY Video Downloader v2.1.1

29 Kasım 2026 bakım sürümü. Mevcut tasarım ve indirme akışı korunmuştur.

## Güncellemeler

- Electron 39'dan 45.5.0'a yükseltildi.
- Paketli indirme motoru yt-dlp 2026.11.23'e güncellendi; varsayılan motor bağımlılıkları pakete dahil edildi.
- React ve mevcut sürüm aralıklarındaki geliştirme/paketleme bağımlılıkları yenilendi.
- Yeni kurulumdaki motordan eski kullanıcı güncellemelerinin yüklenmesi önlendi. Daha yeni kullanıcı motoru çalışmıyorsa paketli motor geri yüklenir.
- Ana ekran ve ayarlardaki sürüm etiketleri paket sürümünden okunur.
- Türkçe kalite/güncelleme metinleri ve bilinmeyen kalan sürenin gösterimi düzeltildi.
- Electron'un güncel konsol olay API'sine geçildi.

## Doğrulama

- 12 çıktı türünde tam indirme ve klip: 24 gerçek FFmpeg üretimi.
- Motor testleri: kalite sınırı, klip doğrulaması, altyazı/kayıpsız ses seçenekleri, eski/bozuk/yeni kullanıcı motoru ve bilinmeyen kalan süre.
- 5 arayüz testi: kuyruk, iptal, kalıcılık, geçmiş, oynatma listesi, format/kalite ve dar ekranlar.
- Electron 45.5.0 ile paketli EXE'de gerçek indirme, iptal, olay ayrımı ve tercih kalıcılığı kontrol edildi; renderer hatası oluşmadı.
- Gerçek bir YouTube bağlantısında başlık, küçük görsel, çözünürlükler ve altyazı dilleri alındı.
- Setup kurulumu çıkış kodu 0 ile tamamlandı. Kurulan uygulama 2.1.1 olarak açıldı; indirme, iptal ve kalıcılık kontrolleri tekrar geçti.
- Çalışma zamanı npm bağımlılık taraması: 0 bulgu. Geliştirme bağımlılıklarında electron-builder/minimatch zincirinden gelen 6 orta seviye bildirim kalmaktadır; zorunlu eski sürüme dönüş uygulanmadı.

Kurulum dosyası release'in **Assets** bölümündedir: `Itchy.Video.Downloader.Setup.2.1.1.exe`.

SHA-256: `3e5c84d7626f9d921f0c31976d11c46653c8c2b07b5cfc00d491b768285f67a0`

Platform erişimi, güncel yt-dlp desteğine ve ilgili sitenin oturum gereksinimlerine bağlıdır.
