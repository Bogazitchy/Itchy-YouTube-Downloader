<div align="center">

<img src="modern_app/src/assets/itchy-logo.png" alt="ITCHY Video Downloader" width="560">

# ITCHY Video Downloader

**Modern, hizli ve cok platformlu masaustu video indirme araci.**

YouTube, X/Twitter, Instagram, Vimeo, TikTok ve yt-dlp tarafindan desteklenen
diger platformlardaki medyalari analiz edin; istediginiz format ve kaliteyle indirin.

[![Version](https://img.shields.io/badge/version-2.0-00a870?style=for-the-badge)](https://github.com/Bogazitchy/Itchy-YouTube-Downloader/releases)
[![Platform](https://img.shields.io/badge/platform-Windows-0078D4?style=for-the-badge&logo=windows11&logoColor=white)](#kurulum)
[![Electron](https://img.shields.io/badge/Electron-39-47848F?style=for-the-badge&logo=electron&logoColor=white)](modern_app)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](modern_app/src)
[![Python](https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python&logoColor=white)](python_core)
[![License](https://img.shields.io/badge/license-MIT-111827?style=for-the-badge)](#lisans)

[Kurulum](#kurulum) · [Neler Sunuyor?](#neler-sunuyor) · [Kullanim](#kullanim) · [Gelistirme](#gelistirme)

</div>

---

## Uygulamaya Bakis

<p align="center">
  <img src="docs/images/app-dark.png" alt="ITCHY ana indirme ekrani" width="100%">
</p>

<table>
  <tr>
    <td width="50%">
      <img src="docs/images/app-queue.png" alt="ITCHY kuyruk ekrani">
    </td>
    <td width="50%">
      <img src="docs/images/app-light-settings.png" alt="ITCHY light tema ve ayarlar ekrani">
    </td>
  </tr>
  <tr>
    <td align="center"><b>Kuyruk yonetimi</b></td>
    <td align="center"><b>Light tema ve ayarlar</b></td>
  </tr>
</table>

## Neler Sunuyor?

| | Ozellik | Aciklama |
|---|---|---|
| 🎬 | **Coklu platform** | YouTube, X/Twitter, Instagram, Vimeo, TikTok ve yt-dlp destekli diger siteler |
| 🎚️ | **Format ve kalite** | MP3, MP4, M4A; platformun sundugu cozunurluk ve ses kaliteleri |
| ⚡ | **Hazir profiller** | MP3 Muzik, MP4 720p, MP4 1080p ve Sadece Ses |
| 📋 | **Kuyruk sistemi** | Birden fazla linki siraya ekleyip arka arkaya indirme |
| ✂️ | **Klip kesme** | Baslangic ve bitis zamaniyla videonun belirli bolumunu alma |
| 💬 | **Altyazi** | Desteklenen videolarda altyazi ve dil secimi |
| 🖼️ | **Akilli onizleme** | Baslik, kanal, sure, izlenme, tahmini boyut ve yedekli thumbnail |
| 📊 | **Gecmis ve istatistik** | Tamamlanan indirmeleri ve format dagilimini takip etme |
| 🍪 | **Cookies destegi** | Giris isteyen Instagram/X linkleri icin opsiyonel `cookies.txt` |
| 🌓 | **Modern tema** | Logo ile uyumlu glass arayuz, dark ve light gorunum |

## Desteklenen Platformlar

<div align="center">

![YouTube](https://img.shields.io/badge/YouTube-supported-FF0000?style=flat-square&logo=youtube&logoColor=white)
![X](https://img.shields.io/badge/X%20%2F%20Twitter-supported-000000?style=flat-square&logo=x&logoColor=white)
![Instagram](https://img.shields.io/badge/Instagram-supported-E4405F?style=flat-square&logo=instagram&logoColor=white)
![Vimeo](https://img.shields.io/badge/Vimeo-supported-1AB7EA?style=flat-square&logo=vimeo&logoColor=white)
![TikTok](https://img.shields.io/badge/TikTok-supported-000000?style=flat-square&logo=tiktok&logoColor=white)
![yt-dlp](https://img.shields.io/badge/yt--dlp-supported%20sites-00a870?style=flat-square)

</div>

> Platform destegi yt-dlp extractor'lerine baglidir. Bazi siteler bolge, hesap,
> yas veya oturum dogrulamasi isteyebilir.

## Kurulum

### Windows Setup

1. [Releases](https://github.com/Bogazitchy/Itchy-YouTube-Downloader/releases) sayfasini acin.
2. `Itchy Video Downloader Setup 2.0.0.exe` dosyasini indirin.
3. Setup dosyasini calistirip kurulum adimlarini tamamlayin.
4. Masaustu veya Baslat Menusu kisayolundan uygulamayi acin.

> Python worker ve FFmpeg kurulum paketine dahildir. Normal kullanim icin
> ayrica Python, Node.js veya FFmpeg kurmaniz gerekmez.

### Kaynak Koddan

Gereksinimler:

- Node.js 20+
- Python 3.9+
- FFmpeg (`ffmpeg.exe`, `ffprobe.exe`, `ffplay.exe`)

```powershell
git clone https://github.com/Bogazitchy/Itchy-YouTube-Downloader.git
cd "Itchy-YouTube-Downloader"
pip install -r requirements.txt
cd modern_app
npm install
npm run desktop
```

## Kullanim

1. Desteklenen bir platformdaki video linkini yapistirin.
2. **Analiz Et** butonuna basin.
3. `MP3`, `MP4` veya `M4A` formatini secin.
4. Kalite secin veya hazir profillerden birini kullanin.
5. Gerekirse detayli seceneklerden klip, altyazi, cookies ve kayit klasorunu ayarlayin.
6. **Indir** butonuna basin.

### Cookies Gerektiren Linkler

Bazi Instagram veya X/Twitter icerikleri oturum bilgisi olmadan indirilemez.
Tarayicinizdan Netscape formatinda disari aktarilan `cookies.txt` dosyasinin
yolunu **Ayarlar > Cookies dosyasi** alanina yazabilirsiniz.

> Cookies dosyaniz hesap oturumu tasiyabilir. Dosyayi kimseyle paylasmayin ve
> Git reposuna eklemeyin.

## Formatlar

| Cikti | Secenekler |
|---|---|
| **MP3** | 128, 192, 256, 320 kbps |
| **M4A** | 128, 192, 256 kbps |
| **MP4** | Platformun sundugu 144p - 2160p ve ozel cozunurlukler |

Kalite listesi, analiz edilen platformun ve videonun gercek formatlarindan
dinamik olarak olusturulur.

## Mimari

```mermaid
flowchart LR
    UI["Electron + React UI"]
    IPC["Electron IPC"]
    WORKER["Python Worker"]
    YTDLP["yt-dlp"]
    FFMPEG["FFmpeg"]
    SITE["Video Platformu"]
    FILE["Indirilen Dosya"]

    UI --> IPC --> WORKER
    WORKER --> YTDLP --> SITE
    WORKER --> FFMPEG --> FILE
    WORKER --> IPC --> UI
```

```text
modern_app/
├── electron/               Electron ana sureci ve IPC
├── src/                    React arayuzu
│   └── assets/             Logo ve UI varliklari
└── package.json            Build ve NSIS ayarlari

python_core/
└── worker.py               Analiz, indirme, gecmis ve istatistik motoru

itchy.py                    Korunan CustomTkinter surumu
```

## Gelistirme

### Modern Arayuzu Calistirma

```powershell
cd modern_app
npm install
npm run desktop
```

### Windows Installer Olusturma

```powershell
cd modern_app
npm run package
```

Olusan paket:

```text
dist-modern/Itchy Video Downloader Setup 2.0.0.exe
```

### Python Worker Kontrolu

```powershell
python -m py_compile python_core/worker.py
python python_core/worker.py stats --payload "{}"
```

## v2.0

- Electron + React tabanli modern masaustu arayuzu
- Logo ile uyumlu yesil glass tema
- Dark/light gorunum
- Coklu platform analiz ve indirme
- Genel platform format secimi
- Custom ve ust katmanda acilan dropdown sistemi
- Calisan Kuyruk, Gecmis, Istatistik ve Ayarlar sayfalari
- Yedekli thumbnail yukleme
- Cookies dosyasi destegi
- Kullanici bazli Windows installer

Detayli degisiklik listesi: [UPDATE_NOTES_v2.0.md](UPDATE_NOTES_v2.0.md)

## Yasal Kullanim

Bu proje yalnizca indirme izniniz bulunan, size ait olan veya acik lisansla
sunulan icerikler icin kullanilmalidir. Platformlarin kullanim kosullarina ve
yerel telif hakki mevzuatina uymak kullanicinin sorumlulugundadir.

## Lisans

Bu proje MIT Lisansi ile sunulur.

---

<div align="center">

**ITCHY Video Downloader** · created by **M.Mert**

[⬆ Basa don](#itchy-video-downloader)

</div>
