# ITCHY Video Downloader v2.1.0

Kuyruk ve indirme güvenilirliğine odaklanan, mevcut yeşil kimliği koruyarak arayüzü sadeleştiren sürüm.

## İndirme ve Kuyruk

- İşlem kimlikleriyle ayrılmış worker olayları; aynı anda yapılan çağrılar birbirinin ilerlemesini almaz.
- Başarısız öğeden sonra devam eden, tamamlanan öğeleri atlayan kalıcı kuyruk.
- Çalışan işi alt süreçleriyle iptal etme; bekleyen öğeyi listeden kaldırma; başarısızları yeniden deneme.
- Çoklu link yapıştırma, yinelenen/geçersiz link sayıları ve analiz ekranından kuyruğa ekleme.
- Oynatma listesini görüntüleme ve seçili videoları kuyruğa alma.
- Değişen URL ile eski analiz sonucunun geçersizleştirilmesi.

## Arayüz

- Dar menü, antrasit zemin, azaltılmış görsel efektler, birleşik önizleme/özet.
- Dar pencerelerde alt satıra geçen önizleme; Koyu/Açık/Sistem teması.
- Klavye odağı, açılır menülerde yön tuşları ve Escape.
- Görünür hedef klasör ve Windows dosya/klasör seçicileri.
- Geçmişte arama, filtre, dosyayı aç, klasörde göster, kopyala ve tekrar indir.
- Sayaçların geçmişe taşınması; kapalı başlayan işlem günlüğü.
- Kalıcı tercihler; varsayılan kapalı düğme sesi ve otomatik klasör açma.

## Motor

- Gerçek çıktı yolu ve dosya boyutunun geçmişe yazılması; video kimlikli dosya adları.
- Çözünürlük üst sınırı; H.264/AAC uyumlu MP4 ve en iyi kaynak profilleri.
- Gerçek altyazı dilleri; hazırlanmış/otomatik ayrımı.
- Klip zamanı doğrulaması ve klipler için ayrı dosya adları.
- Kayıpsız formatlarda etkisiz bitrate seçiminin kaldırılması.
- WEBM/MOV/AVI dönüşüm ayarları ve mono kaynaklarda yüksek bitrateli OPUS/OGG düzeltmesi.
- Sertifika doğrulamasının açılması.
- yt-dlp kontrolünden ayrı ITCHY sürüm kontrolü ve release bağlantısı.

## Kontroller

- 12 çıktı seçeneğinde tam video ve klip: toplam 24 gerçek FFmpeg üretimi; uzantı, çıktı yolu, boyut ve süre kontrolü.
- Arayüz testleri: format/kalite, eski analiz, kuyruk hatası sonrası devam, iptal, silme, kalıcılık, oynatma listesi ve klip doğrulaması.
- 1280, 1100, 760 ve 390 piksel genişlikte taşma kontrolü.
- Paketli Electron uygulamasında gerçek indirme, olay ayrımı, iptal, tercih kalıcılığı ve renderer hata kontrolü.
- Inno Setup kurulumu çıkış kodu 0 ile tamamlandı; kurulan EXE'de aynı kontroller geçti.
- Gerçek bir YouTube bağlantısında başlık, küçük görsel, çözünürlükler ve altyazı dilleri analiz edildi.

Sosyal platform erişimi güncel yt-dlp desteğine ve oturum gereksinimlerine bağlıdır. Duraklat/devam ettir bu sürümde yoktur; iptal edilen iş yeniden başlatılabilir. Bekleyen kuyruk açılışta yüklenir, indirme kullanıcı tarafından başlatılır.

Kurulum: **Itchy.Video.Downloader.Setup.2.1.0.exe** · Windows 10/11 x64.

SHA-256:
```text
e87b10a82e25c72c3767b85288ef006d7c2767f83ca5b863723217c8b373bc9b
```
