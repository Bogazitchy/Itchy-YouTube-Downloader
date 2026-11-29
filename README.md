<div align="center">

<img src="modern_app/src/assets/itchy-logo.png" alt="ITCHY Downloader" width="480">

# ITCHY Video Downloader

**Linkten dosyaya. Windows için video ve ses indirme uygulaması.**

[![Sürüm](https://img.shields.io/badge/sürüm-2.1.1-087b55?style=for-the-badge)](https://github.com/Bogazitchy/Itchy-YouTube-Downloader/releases/tag/v2.1.1)
[![Windows](https://img.shields.io/badge/Windows-10%20%2F%2011-0078D4?style=for-the-badge)](https://github.com/Bogazitchy/Itchy-YouTube-Downloader/releases/latest)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react)](modern_app/src)
[![Electron](https://img.shields.io/badge/Electron-45-47848F?style=for-the-badge&logo=electron)](modern_app/electron)

[**Windows için indir**](https://github.com/Bogazitchy/Itchy-YouTube-Downloader/releases/latest) · [Yenilikler](RELEASE_NOTES_v2.1.1.md) · [Hata bildir](https://github.com/Bogazitchy/Itchy-YouTube-Downloader/issues)

</div>

---

## Uygulamaya Bakış

<img src="docs/images/itchy-showcase.gif" alt="ITCHY 2.1.1: indirme, kuyruk ve ayarlar ekranları" width="100%">

| İndir ve önizle | Açık tema ve ayarlar |
|:---:|:---:|
| ![Koyu tema](docs/images/app-dark.png) | ![Açık tema](docs/images/app-light-settings.png) |
| **Yönetilebilir kuyruk** | **Format seçimi** |
| ![Kuyruk](docs/images/app-queue.png) | ![Formatlar](docs/images/format-menu.png) |

Görseller paketli v2.1.1 uygulamasından alınmıştır; önizlemede yerel test videosu kullanılır.

## v2.1.1 Bakım Güncellemesi

- Electron 45.5.0 ve yt-dlp 2026.11.23; uyumlu React, test ve paketleme bağımlılıkları güncellendi.
- Eski bir kullanıcı yt-dlp kopyası artık yeni kurulumdaki motoru geriye düşürmez. Daha yeni bir kullanıcı sürümü varsa kullanılır; yüklenemiyorsa paketli motora dönülür.
- Sürüm etiketi doğrudan paket sürümünden okunur; ana ekran ve ayarlar aynı sürümü gösterir.
- Türkçe kalite/güncelleme metinleri düzeltildi. Kalan süre bilinmiyorsa yanıltıcı sıfır gösterilmez.

Tasarım, kuyruk, geçmiş ve indirme tercihleri korunur. [Ayrıntılı sürüm notları](RELEASE_NOTES_v2.1.1.md).

## v2.1.0 ile Gelenler

| Alan | Yeni davranış |
|---|---|
| Kuyruk | Başarısız öğeden sonra devam eder; tamamlananları tekrar indirmez. Başarısız ve iptal edilen öğeler yeniden denenebilir. |
| İptal | İndirme, analiz ve dönüşüm işlemini durdurur. Çalışan öğeyi iptal etmek ve bekleyen öğeyi listeden kaldırmak ayrı işlemlerdir. |
| Kalıcılık | Tema, format, kalite, klasör, cookies yolu ve kuyruk saklanır. Uygulama açıldığında yarım kalan işler beklemeye alınır; devam için Kuyruğu başlat seçilir. |
| Çoklu link | Birden fazla satır yapıştırılır; yinelenen ve geçersiz link sayıları gösterilir. |
| Geçmiş | Arama, video/ses filtresi, dosyayı açma, klasörde gösterme, link kopyalama ve tekrar indirme. Sayaçlar aynı sayfadadır. |
| Oynatma listesi | Listeyi getir, videoları seç ve kuyruğa ekle. Kaynak süre sağlıyorsa yaklaşık boyutlar gösterilir. |
| Altyazı | Videonun mevcut dilleri listelenir; hazırlanmış ve otomatik altyazılar ayrı seçilir. |
| Klip | Başlangıç/bitiş doğrulaması, bölüm süresi ve tam videodan ayrı dosya adı. |
| İlerleme | Yüzde, kaynak sağladığında hız/kalan süre ve dönüştürme aşaması. |
| Güncellemeler | Açılışta yt-dlp ve ITCHY sürümü kontrol edilir. Motor uygulamada güncellenir; ITCHY güncellemesi release sayfasından indirilir. |

## Daha Sade Bir Masaüstü

Antrasit zemin ve yeşil vurgu korunur. Daraltılmış menü, tek önizleme/özet kartı ve kapalı başlayan işlem ayrıntıları ana ekranı sadeleştirir. Hedef klasör indirmeden önce görünür; klasör ve cookies dosyası Windows seçme penceresiyle seçilebilir.

**Koyu / Açık / Sistem** temaları, klavye odağı, yön tuşlarıyla kullanılan açılır menüler ve Escape desteği bulunur. Dar pencerelerde önizleme alt satıra geçer.

Düğme sesleri ve indirme sonrası otomatik klasör açma varsayılan kapalıdır. Başarı/hata sesleri ayarlardan kapatılabilir; indirme sonucu Windows bildirimiyle iletilir.

## Formatlar ve Kalite

| Tür | Çıktılar | Ayrıntı |
|---|---|---|
| Video | MP4, MKV, WEBM | Videoda bulunan çözünürlükler; seçilen çözünürlük üst sınır olarak uygulanır. |
| Diğer video | MOV, AVI | Gelişmiş formatlar altında, FFmpeg dönüşümüyle. |
| Ses | MP3, M4A, OPUS, OGG | Bitrate seçimi. OPUS/OGG dönüşümünde yüksek bitrate uyumluluğu için stereo çıkış. |
| Kayıpsız çıktı | FLAC, WAV | Etkisiz bitrate menüsü yoktur. Kayıplı bir kaynağı kayıpsıza dönüştürmek kaybolmuş ayrıntıyı geri getirmez. |
| Orijinal ses | Kaynağın uygun ses biçimi | Ses akışı alınır; yalnızca birleşik video varsa ses ayrıştırılır. |

Hızlı profiller: **MP3 Ses**, **MP4 720p**, **Uyumlu MP4 (H.264/AAC)** ve **Kaynağın en iyisi (MKV)**. Uyumlu profil için gerekli codec kaynakta bulunmazsa açık hata gösterilir; farklı profil seçilebilir. Dönüşüm süresi, kaynak codec ve bilgisayar gücüne bağlıdır.

Tahmini boyut, mevcut format boyutu veya süre/bitrate üzerinden hesaplanır. Dönüşüm, klip ve değişken bitrate nedeniyle son dosya boyutu farklı olabilir. Kaynağın sağlamadığı bilgi **Bilinmiyor** olarak gösterilir.

## Desteklenen Kaynaklar

YouTube, X/Twitter, Instagram, TikTok, Vimeo ve [yt-dlp'nin desteklediği diğer kaynaklar](https://github.com/yt-dlp/yt-dlp/blob/master/supportedsites.md). Doğrudan medya bağlantıları da desteklenir.

Destek, sitenin erişim koşullarına ve güncel yt-dlp çıkarıcısına bağlıdır. Özel içerik veya oturum isteyen siteler için kendi cookies dosyanız gerekebilir. DRM korumalı içerik desteklenmez. Yalnızca indirme hakkınız olan içerikleri indirin.

## Kurulum

1. [Son sürümü](https://github.com/Bogazitchy/Itchy-YouTube-Downloader/releases/latest) açın.
2. `Itchy.Video.Downloader.Setup.2.1.1.exe` dosyasını indirin ve çalıştırın.
3. Kurulumdan sonra ITCHY Video Downloader'ı açın.

Windows 10/11 x64 içindir. Python veya Node.js kurmanız, terminal ya da tarayıcı açmanız gerekmez. Electron arayüzü, Python motoru ve FFmpeg kurulum paketindedir. Çevrimiçi analiz/indirme ve güncelleme kontrolü için internet gerekir. Kurulum kullanıcı hesabına yapılır; yönetici izni istemez.

## Veriler ve Gizlilik

- Tercihler ve kuyruk Electron kullanıcı veri klasöründeki `preferences.json` dosyasına yazılır.
- Paketli motorun geçmişi, sayaçları ve yt-dlp güncellemeleri `%LOCALAPPDATA%\Itchy Video Downloader` altında tutulur.
- Cookies dosyasının içeriği tercihlere kopyalanmaz; yalnızca yolu saklanır.
- Dosya adına video kimliği eklenir. Geçmiş, dönüşüm sonrası gerçek çıktı yolunu saklar. Eski kayıtlarda yol bulunmadığı için dosya açma düğmeleri pasiftir.
- HTTPS sertifika doğrulaması açıktır. Açılışta sürüm kontrolü için PyPI ve GitHub'a bağlanılır.

## Geliştirme ve Test

```powershell
pip install -r requirements.txt
cd modern_app
npm ci
npm run desktop
```

Paketleme için Windows, Python/PyInstaller, Node.js ve Inno Setup 6 gerekir. `ffmpeg.exe`, `ffprobe.exe` ve `ffplay.exe` proje kökünde bulunmalıdır; büyük ikililer Git'e eklenmez.

```powershell
# Proje kökünden motor testleri; yerel HTTP videosu ve gerçek FFmpeg kullanır
python -m unittest discover -s python_core -p test_worker.py -v

cd modern_app
npm test
npm run package
node tests/packaged-smoke.cjs
```

Arayüz testleri Microsoft Edge ile çalışır. Paketli uygulama testi geçici profil kullanır. `npm run package` çıktısı `dist-modern/Itchy Video Downloader Setup 2.1.1.exe` dosyasıdır. Paketleme sırasında kullanılan Python ortamında güncel `requirements.txt` ve PyInstaller kurulu olmalıdır.

| Katman | Konum |
|---|---|
| Uygulama akışı ve görev yönetimi | `modern_app/src/main.jsx` |
| Sayfalar / ortak kontroller | `modern_app/src/pages.jsx`, `components.jsx` |
| Model ve doğrulama | `modern_app/src/model.js` |
| IPC, Windows işlemleri, süreç yönetimi | `modern_app/electron/` |
| Analiz, indirme, FFmpeg, motor güncelleme | `python_core/worker.py` |
| Kurulum | `setup.iss` |

Testler yerel örnek medya ve kontrollü arayüz senaryolarını kapsar; tüm sosyal platformların her oturum/erişim durumu için garanti değildir. Ayrıntılar [sürüm notlarında](RELEASE_NOTES_v2.1.1.md).
