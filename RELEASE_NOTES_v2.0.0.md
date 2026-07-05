# ITCHY Video Downloader v2.0.0

Bu surum ITCHY'yi YouTube odakli bir arac olmaktan cikarip cok platformlu, genis format destekli modern bir medya indirme uygulamasina tasir.

## One Cikanlar

- Modern Electron + React masaustu arayuzu
- Calisan Inno Setup tabanli Windows installer
- yt-dlp guncelleme kontrolu ve tek tikla guncelleme
- 12 cikti formati
- Windows bildirimi, sesli geri bildirim ve indirme bitince konum acma
- Kuyruk, gecmis, istatistik ve ayarlar sayfalari

## Desteklenen Formatlar

### Video

- MP4
- WEBM
- MKV
- MOV
- AVI

### Ses

- Ses Genel
- MP3
- M4A
- OPUS
- FLAC
- WAV
- OGG

## Kurulum

Release dosyalarindan su paketi indirin:

```text
Itchy Video Downloader Setup 2.0.0.exe
```

Setup; Electron uygulamasini, Python worker'i, yt-dlp is akisini ve FFmpeg dosyalarini birlikte kurar.

## Dogrulama

Bu paket icin asagidaki kontroller yapildi:

- Python worker derleme testi
- Tum formatlar icin yt-dlp/FFmpeg secenek uretme testi
- yt-dlp guncelleme kontrolu
- Paketli worker icinde yt-dlp guncelleme testi
- React production build
- Windows setup uretimi
- Sessiz kurulum testi
- Kurulum sonrasi uygulama acilis testi

## Notlar

- Platform destegi yt-dlp extractor'lerine baglidir.
- Bazi platformlar cookies, oturum, bolge veya yas dogrulamasi isteyebilir.
- yt-dlp guncellemesi uygulama icindeki `vendor` klasorune kurulur ve sonraki indirmelerde otomatik kullanilir.
