# ITCHY Video Downloader v2.0.1

Bu surum, uygulamada gorulebilen `Error invoking remote method 'worker:run'` hatasini hedefleyen bir hotfix surumudur.

## Duzeltilenler

- Worker hata mesajlari artik Electron tarafinda kaybolmuyor.
- Arayuzde genel `Error invoking remote method 'worker:run'` yerine gercek worker hata mesaji gosteriliyor.
- Paketli uygulamada yt-dlp guncelleme dosyalari artik kurulum klasorune degil kullanici veri klasorune yaziliyor.
- Bozuk veya yarim kalmis `vendor` yt-dlp guncellemesi varsa worker komple acilmadan dusmek yerine paketli yt-dlp'ye geri donuyor.
- yt-dlp guncellemesi atomik hale getirildi; indirme veya acma yarida kalirsa eski calisan surum korunuyor.

## Korunan Ozellikler

- 12 cikti formati: MP4, WEBM, MKV, MOV, AVI, Ses Genel, MP3, M4A, OPUS, FLAC, WAV, OGG
- yt-dlp surum kontrolu ve tek tikla guncelleme
- Windows bildirimleri ve sesli geri bildirim
- Indirme bitince dosya konumunu acma
- Kuyruk, gecmis, istatistik ve ayarlar sayfalari
- Inno Setup tabanli Windows installer

## Kurulum

Release dosyalarindan su paketi indirin:

```text
Itchy Video Downloader Setup 2.0.1.exe
```

Mevcut 2.0.0 kurulumunun ustune kurabilirsiniz.

## Dogrulama

- Python worker derleme testi
- Worker `history`, `stats`, `check_updates`, `update_ytdlp` komutlari
- Tum formatlar icin yt-dlp/FFmpeg secenek uretme testi
- React production build
- Paketli worker testi
- Windows setup uretimi
- Sessiz kurulum testi
- Kurulum sonrasi uygulama acilis testi
