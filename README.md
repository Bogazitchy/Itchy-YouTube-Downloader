<div align="center">

<img src="modern_app/src/assets/itchy-logo.png" alt="ITCHY Video Downloader" width="560">

# ITCHY Video Downloader

Modern Windows masaustu icin hazirlanmis, cok platformlu video ve ses indirme araci.

YouTube, X/Twitter, Instagram, TikTok, Vimeo ve yt-dlp tarafindan desteklenen pek cok platformdan medya analiz edin, kalite secin, kuyruga alin ve tek tikla indirin.

[![Version](https://img.shields.io/badge/version-2.0.1-00a870?style=for-the-badge)](https://github.com/Bogazitchy/Itchy-YouTube-Downloader/releases/tag/v2.0.1)
[![Windows](https://img.shields.io/badge/Windows-Setup-0078D4?style=for-the-badge&logo=windows11&logoColor=white)](https://github.com/Bogazitchy/Itchy-YouTube-Downloader/releases)
[![Electron](https://img.shields.io/badge/Electron-39-47848F?style=for-the-badge&logo=electron&logoColor=white)](modern_app)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](modern_app/src)
[![yt-dlp](https://img.shields.io/badge/yt--dlp-auto_update-00a870?style=for-the-badge)](python_core/worker.py)

[Indir](https://github.com/Bogazitchy/Itchy-YouTube-Downloader/releases/latest) · [Ozellikler](#ozellikler) · [Formatlar](#formatlar) · [Kurulum](#kurulum) · [Gelistirme](#gelistirme)

</div>

---

## Uygulama

<p align="center">
  <img src="docs/images/itchy-showcase.gif" alt="ITCHY Video Downloader tanitim GIF" width="100%">
</p>

<table>
  <tr>
    <td width="50%">
      <img src="docs/images/app-dark.png" alt="Dark tema ana indirme paneli">
    </td>
    <td width="50%">
      <img src="docs/images/app-light-settings.png" alt="Light tema ve ayarlar">
    </td>
  </tr>
  <tr>
    <td align="center"><b>Modern indirme paneli</b></td>
    <td align="center"><b>Light tema ve ayarlar</b></td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/images/app-queue.png" alt="Kuyruk ekrani">
    </td>
    <td width="50%">
      <img src="docs/images/format-menu.png" alt="Desteklenen format menusu">
    </td>
  </tr>
  <tr>
    <td align="center"><b>Kuyruk yonetimi</b></td>
    <td align="center"><b>Geniş format secimi</b></td>
  </tr>
</table>

## Ozellikler

| Alan | Ozellik |
|---|---|
| Platform | YouTube, X/Twitter, Instagram, TikTok, Vimeo ve yt-dlp destekli siteler |
| Format | MP4, WEBM, MKV, MOV, AVI, MP3, M4A, OPUS, FLAC, WAV, OGG |
| Kalite | Videoya gore dinamik cozunurluk, ses icin bitrate secimi |
| Kuyruk | Birden fazla linki siraya alip arka arkaya indirme |
| Onizleme | Baslik, kanal, sure, izlenme, tahmini boyut ve thumbnail |
| Klip | Baslangic ve bitis zamaniyla kisa bolum indirme |
| Altyazi | Desteklenen videolarda altyazi ve dil secimi |
| Bildirim | Basarili indirme ve hata durumunda Windows bildirimi |
| Ses | Buton tiklama, basari ve hata sesleri |
| Klasor | Indirme bitince dosya konumunu otomatik acma, ayarlardan kapatma |
| Guncelleme | Acilista yt-dlp surum kontrolu ve tek tikla guncelleme |
| Tema | Dark ve light mod, logo ile uyumlu glass arayuz |

## Formatlar

| Kategori | Desteklenen ciktilar | Not |
|---|---|---|
| Video | MP4, WEBM, MKV, MOV, AVI | FFmpeg ile hedef container'a donusturulur |
| Ses genel | Ses (Genel) | Platformun sundugu en iyi ses akisini alir |
| Ses donusturme | MP3, M4A, OPUS, FLAC, WAV, OGG | FFmpeg audio extractor ile uretilir |

Kalite listesi link analizinden sonra olusur. Uygulama, videonun gercek formatlarini okur ve secilen cikti tipine gore uygun kalite listesini sunar.

## Otomatik yt-dlp Kontrolu

ITCHY acildiginda arka planda yt-dlp surumunu kontrol eder.

```mermaid
flowchart LR
    APP["Uygulama acilir"] --> CHECK["yt-dlp surumu kontrol edilir"]
    CHECK -->|Guncel| READY["Kullanima hazir"]
    CHECK -->|Yeni surum var| CARD["Ufak guncelleme karti"]
    CARD --> BTN["Guncelle butonu"]
    BTN --> VENDOR["Yeni yt-dlp vendor klasorune kurulur"]
    VENDOR --> READY
```

Paketli uygulamada da guncelleme calisir. Yeni yt-dlp surumu uygulamanin `vendor` klasorune kurulur ve sonraki indirmelerde otomatik kullanilir.

## Kurulum

### Windows Setup

1. [Releases](https://github.com/Bogazitchy/Itchy-YouTube-Downloader/releases/latest) sayfasini acin.
2. `Itchy Video Downloader Setup 2.0.1.exe` dosyasini indirin.
3. Setup dosyasini calistirin.
4. Baslat Menusu veya masaustu kisayolundan ITCHY'yi acin.

> Python, yt-dlp worker ve FFmpeg kurulum paketine dahildir. Normal kullanim icin ayrica Node.js, Python veya FFmpeg kurmaniz gerekmez.

## Kullanim

1. Video veya medya linkini yapistirin.
2. **Analiz Et** butonuna basin.
3. Format listesinden cikti tipini secin.
4. Kaliteyi belirleyin.
5. Gerekirse detayli seceneklerden altyazi, klip kesme, cookies veya kayit klasorunu ayarlayin.
6. **Indir** butonuna basin.

### Cookies Gerektiren Linkler

Bazi Instagram, X/Twitter veya ozel icerikler oturum bilgisi isteyebilir. Netscape formatindaki `cookies.txt` dosyasinin yolunu **Ayarlar > Cookies dosyasi** alanina yazabilirsiniz.

> Cookies dosyaniz hesap oturumu tasiyabilir. Kimseyle paylasmayin ve repoya eklemeyin.

## Mimari

```mermaid
flowchart LR
    UI["Electron + React UI"]
    IPC["Electron IPC"]
    WORKER["Python Worker"]
    YTDLP["yt-dlp"]
    FFMPEG["FFmpeg"]
    VENDOR["vendor yt-dlp"]
    SITE["Medya platformu"]
    FILE["Indirilen dosya"]

    UI --> IPC --> WORKER
    WORKER --> YTDLP --> SITE
    WORKER --> VENDOR
    WORKER --> FFMPEG --> FILE
    WORKER --> IPC --> UI
```

```text
modern_app/
  electron/        Electron ana sureci ve IPC
  src/             React arayuzu
  package.json     Build ve paketleme komutlari

python_core/
  worker.py        Analiz, indirme, format, guncelleme ve istatistik motoru

setup.iss          Inno Setup installer scripti
dist-modern/       Uretilen Windows setup ciktilari
```

## Gelistirme

### Modern arayuzu calistirma

```powershell
cd modern_app
npm install
npm run desktop
```

### Worker kontrolu

```powershell
python -m py_compile python_core/worker.py
python python_core/worker.py check_updates --payload "{}"
python python_core/worker.py stats --payload "{}"
```

### Windows setup olusturma

```powershell
cd modern_app
npm run package
```

Olusan dosya:

```text
dist-modern/Itchy Video Downloader Setup 2.0.1.exe
```

## v2.0.1

- `Error invoking remote method 'worker:run'` hatasi icin IPC hata aktarimi duzeltildi
- Worker hatalari artik arayuzde gercek mesajiyla gorunur
- yt-dlp `vendor` guncellemeleri kullanici veri klasorune tasindi
- Bozuk veya yarim kalmis yt-dlp guncellemesinde paketli yt-dlp'ye geri donme eklendi
- yt-dlp guncelleme islemi atomik hale getirildi
- 12 cikti formati ve v2.0 ozellikleri korunur

Detaylar: [RELEASE_NOTES_v2.0.1.md](RELEASE_NOTES_v2.0.1.md)

## Yasal Kullanim

Bu proje yalnizca indirme izniniz bulunan, size ait olan veya acik lisansla sunulan icerikler icin kullanilmalidir. Platformlarin kullanim kosullarina ve yerel telif hakki mevzuatina uymak kullanicinin sorumlulugundadir.

## Lisans

MIT

---

<div align="center">

**ITCHY Video Downloader** · Bogazitchy

[Basa don](#itchy-video-downloader)

</div>
