import argparse
import ast
import importlib
import json
import os
import re
import shutil
import sys
import tempfile
import time
import urllib.request
import zipfile
from datetime import datetime
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")

ROOT_DIR = Path(sys.executable).parent if getattr(sys, "frozen", False) else Path(__file__).resolve().parents[1]
APP_DIR = Path(os.getenv("LOCALAPPDATA") or Path.home()) / "Itchy Video Downloader" if getattr(sys, "frozen", False) else ROOT_DIR
APP_DIR.mkdir(parents=True, exist_ok=True)
VENDOR_DIR = APP_DIR / "vendor"


def version_tuple(value):
    return tuple(int(part) for part in re.findall(r"\d+", value or "")[:4])


def vendor_version(directory):
    try:
        tree = ast.parse((directory / "yt_dlp" / "version.py").read_text(encoding="utf-8"))
        for node in tree.body:
            if isinstance(node, ast.Assign) and any(isinstance(target, ast.Name) and target.id == "__version__" for target in node.targets):
                return ast.literal_eval(node.value)
    except (OSError, SyntaxError, ValueError):
        pass
    return ""


def import_yt_dlp():
    # Keep a static import so PyInstaller includes the fallback engine.
    import yt_dlp as bundled_yt_dlp
    candidate = vendor_version(VENDOR_DIR)
    if not isinstance(candidate, str) or version_tuple(candidate) <= version_tuple(bundled_yt_dlp.version.__version__):
        return bundled_yt_dlp
    bundled_modules = {name: module for name, module in sys.modules.items() if name == "yt_dlp" or name.startswith("yt_dlp.")}
    for name in bundled_modules:
        sys.modules.pop(name, None)
    sys.path.insert(0, str(VENDOR_DIR))
    try:
        return importlib.import_module("yt_dlp")
    except Exception:
        sys.path.remove(str(VENDOR_DIR))
        for name in list(sys.modules):
            if name == "yt_dlp" or name.startswith("yt_dlp."):
                sys.modules.pop(name, None)
        sys.modules.update(bundled_modules)
        return bundled_yt_dlp


yt_dlp = import_yt_dlp()

DEFAULT_DOWNLOAD_DIR = str(Path.home() / "Downloads")
HISTORY_FILE = APP_DIR / "history.json"
STATS_FILE = APP_DIR / "stats.json"
PYPI_YTDLP_URL = "https://pypi.org/pypi/yt-dlp/json"

VIDEO_FORMATS = {"mp4", "webm", "mkv", "mov", "avi"}
AUDIO_FORMATS = {"audio", "mp3", "m4a", "opus", "flac", "wav", "ogg"}
AUDIO_CODECS = {
    "mp3": "mp3",
    "m4a": "m4a",
    "opus": "opus",
    "flac": "flac",
    "wav": "wav",
    "ogg": "vorbis",
}


def get_ffmpeg_dir():
    candidates = [ROOT_DIR]
    if getattr(sys, "frozen", False):
        candidates += [Path(sys.executable).parent, Path(sys.executable).parent / "_internal"]
    for path in candidates:
        if (path / "ffmpeg.exe").exists():
            return str(path)
    return None


FFMPEG_DIR = get_ffmpeg_dir()


def clean_url(url):
    import urllib.parse as up

    url = url.strip()
    parsed = up.urlparse(url)
    host = (parsed.netloc or "").lower()
    is_youtube = host in {"youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"}
    if not is_youtube:
        return url
    if host == "youtu.be":
        video_id = parsed.path.strip("/").split("/")[0]
        return f"https://www.youtube.com/watch?v={video_id}" if video_id else url
    if "/shorts/" in parsed.path:
        video_id = parsed.path.split("/shorts/")[-1].split("/")[0].split("?")[0]
        if video_id:
            return f"https://www.youtube.com/watch?v={video_id}"
    params = up.parse_qs(parsed.query)
    if "v" in params:
        return f"https://www.youtube.com/watch?v={params['v'][0]}"
    return url


def with_cookiefile(opts, cookiefile):
    cookiefile = (cookiefile or "").strip().strip('"')
    if cookiefile and Path(cookiefile).exists():
        opts["cookiefile"] = cookiefile
    return opts


def get_video_info(url, cookiefile=""):
    opts = {
        "quiet": True,
        "no_warnings": True,
        "skip_download": True,
        "socket_timeout": 15,
        "retries": 2,
        "noplaylist": True,
    }
    opts = with_cookiefile(opts, cookiefile)
    with yt_dlp.YoutubeDL(opts) as ydl:
        return ydl.extract_info(url, download=False)


def platform_name(info):
    for key in ("extractor_key", "extractor", "webpage_url_domain"):
        value = info.get(key)
        if value:
            return str(value).replace(":", " / ")
    return "Video"


def build_format_list(info, mode):
    if mode in {"flac", "wav"}:
        return [("Kayıpsız (kaynak kalitesi)", "best")]
    if mode == "audio":
        return [("En iyi ses  ORİJİNAL", "best")]
    if mode in AUDIO_FORMATS:
        return [("320k  EN YÜKSEK", "320"), ("256k  YÜKSEK", "256"), ("192k  ORTA", "192"), ("128k  DÜŞÜK", "128")]

    formats = info.get("formats", [])
    video_formats = {}
    for item in formats:
        height = item.get("height")
        format_id = item.get("format_id", "")
        vcodec = item.get("vcodec") or "none"
        if not height or not format_id or vcodec == "none":
            continue
        label = f"{height}p"
        if label not in video_formats or vcodec not in ("none", "unknown_video"):
            video_formats[label] = format_id

    if not video_formats:
        for item in formats:
            height = item.get("height")
            format_id = item.get("format_id", "")
            if height and format_id:
                video_formats.setdefault(f"{height}p", format_id)

    tags = {2160: "4K", 1440: "2K", 1080: "FHD", 720: "HD", 480: "SD", 360: "LOW", 240: "VLOW", 144: "MIN"}
    results = []
    for height in [2160, 1440, 1080, 720, 480, 360, 240, 144]:
        label = f"{height}p"
        if label in video_formats:
            results.append((f"{label}  {tags.get(height, label)}", video_formats[label]))
    standard = {2160, 1440, 1080, 720, 480, 360, 240, 144}
    for item in formats:
        height = item.get("height")
        format_id = item.get("format_id", "")
        vcodec = item.get("vcodec") or "none"
        if height and height not in standard and format_id and vcodec != "none":
            results.append((f"{height}p  ÖZEL", format_id))
    if results:
        return sorted(dict(results).items(), key=lambda item: int(quality_height(item[0]) or 0), reverse=True)

    for item in formats:
        format_id = item.get("format_id", "")
        ext = item.get("ext", "")
        vcodec = item.get("vcodec") or "none"
        if format_id and vcodec != "none":
            label = item.get("format_note") or item.get("resolution") or ext or format_id
            results.append((f"{label}  VIDEO", format_id))
    if results:
        return results

    if info.get("url"):
        return [("En iyi kalite", "best")]
    return results


def load_history():
    try:
        if HISTORY_FILE.exists():
            return json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
    except Exception:
        pass
    return []


def save_history(records):
    temporary = HISTORY_FILE.with_suffix('.tmp')
    temporary.write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")
    temporary.replace(HISTORY_FILE)


def load_stats_file():
    try:
        if STATS_FILE.exists():
            return json.loads(STATS_FILE.read_text(encoding="utf-8"))
    except Exception:
        pass
    return {"total_count": 0, "total_bytes": 0, "by_format": {}}


def save_stats_file(stats):
    try:
        STATS_FILE.write_text(json.dumps(stats, ensure_ascii=False, indent=2), encoding="utf-8")
    except Exception:
        pass


def emit(event, **payload):
    print(json.dumps({"event": event, **payload}, ensure_ascii=False), flush=True)


def fmt_bytes(value):
    if value < 1024:
        return f"{value}B"
    if value < 1024**2:
        return f"{value / 1024:.1f}KB"
    if value < 1024**3:
        return f"{value / 1024**2:.1f}MB"
    return f"{value / 1024**3:.2f}GB"


def seconds_to_hms(seconds):
    if not seconds:
        return "?"
    hours, rem = divmod(int(seconds), 3600)
    minutes, secs = divmod(rem, 60)
    return f"{hours}:{minutes:02d}:{secs:02d}" if hours else f"{minutes}:{secs:02d}"


def parse_time(value):
    value = (value or "").strip()
    if not value:
        return None
    if not re.fullmatch(r"\d+(?::[0-5]\d){0,2}", value):
        raise ValueError("Geçersiz zaman. Saniye veya SS:DD:SS girin.")
    total = 0
    for part in value.split(":"):
        total = total * 60 + int(part)
    return total


def estimate_bytes(label, mode, duration):
    if not duration:
        return None
    bitrate_map = {
        "320k": 320,
        "256k": 256,
        "192k": 192,
        "128k": 128,
        "4K": 25000,
        "2K": 12000,
        "1080p": 4000,
        "720p": 2000,
        "480p": 1000,
        "360p": 600,
        "240p": 350,
        "144p": 150,
    }
    bitrate = next((v for k, v in bitrate_map.items() if k in label), None)
    if bitrate is None:
        return None
    return int((bitrate * 1000 / 8) * duration)


def estimate_size(label, mode, duration):
    size = estimate_bytes(label, mode, duration)
    return fmt_bytes(size) if size else ""


def update_stats(mode, filesize=0):
    stats = load_stats_file()
    stats["total_count"] = stats.get("total_count", 0) + 1
    stats["total_bytes"] = stats.get("total_bytes", 0) + filesize
    by_format = stats.setdefault("by_format", {})
    by_format[mode] = by_format.get(mode, 0) + 1
    save_stats_file(stats)
    return stats


def add_history(title, mode, quality, url, filepath="", filesize=0):
    records = load_history()
    record = {
        "title": title,
        "mode": mode,
        "quality": quality,
        "url": url,
        "filepath": filepath,
        "filesize": filesize,
        "date": datetime.now().strftime("%d.%m.%Y %H:%M"),
    }
    records.append(record)
    save_history(records)
    return record


def choose_format(formats, preferred_label):
    if not formats:
        return "", ""
    if preferred_label:
        ceiling = quality_height(preferred_label)
        if ceiling:
            candidates = [item for item in formats if quality_height(item[0]) and int(quality_height(item[0])) <= int(ceiling)]
            if not candidates:
                raise ValueError("İstenen çözünürlük veya altında bir video bulunamadı.")
            return max(candidates, key=lambda item: int(quality_height(item[0])))
        exact = next((item for item in formats if item[0] == preferred_label), None)
        if exact:
            return exact
        prefix = preferred_label.split("  ")[0]
        matched = next((item for item in formats if item[0].startswith(prefix)), None)
        if matched:
            return matched
    return formats[0]


def quality_height(label):
    import re

    match = re.search(r"(\d+)p", label or "")
    return match.group(1) if match else ""


def latest_yt_dlp_release():
    with urllib.request.urlopen(PYPI_YTDLP_URL, timeout=12) as response:
        data = json.loads(response.read().decode("utf-8"))
    latest = data.get("info", {}).get("version", "")
    wheel = next(
        (
            item.get("url")
            for item in data.get("releases", {}).get(latest, [])
            if item.get("packagetype") == "bdist_wheel" and str(item.get("filename", "")).endswith(".whl")
        ),
        "",
    )
    return latest, wheel


def make_progress_hook(downloaded_files):
    def hook(data):
        if data.get("status") == "finished":
            filename = data.get("filename") or data.get("info_dict", {}).get("_filename")
            if filename:
                downloaded_files.append(filename)
        progress_hook(data)

    return hook


def build_ydl_opts(mode, fmt_id, outdir, clip_start=None, clip_end=None, subtitle=False, sub_lang="tr", quality_label="", cookiefile="", downloaded_files=None, compatible=False, sub_auto=False):
    outtmpl = os.path.join(outdir, "%(title).160s [%(id)s].%(ext)s")
    if clip_start is not None or clip_end is not None:
        outtmpl = os.path.join(outdir, f"%(title).160s [%(id)s] [{clip_start or 0}-{clip_end if clip_end is not None else 'end'}].%(ext)s")
    downloaded_files = downloaded_files if downloaded_files is not None else []
    base = {
        "quiet": True,
        "no_warnings": True,
        "outtmpl": outtmpl,
        "progress_hooks": [make_progress_hook(downloaded_files)],
        "socket_timeout": 15,
        "retries": 3,
        "noplaylist": True,
        "post_hooks": [lambda filename: downloaded_files.append(filename)],
        "postprocessor_hooks": [lambda data: emit("progress", progress=0.99, percent="99%", status="Dönüştürülüyor")],
    }
    if FFMPEG_DIR:
        base["ffmpeg_location"] = FFMPEG_DIR
    base = with_cookiefile(base, cookiefile)

    pp_args = {}
    if clip_start is not None or clip_end is not None:
        base["download_ranges"] = yt_dlp.utils.download_range_func(None, [(clip_start or 0, clip_end if clip_end is not None else float("inf"))])
        base["force_keyframes_at_cuts"] = True

    if subtitle:
        base["writesubtitles"] = not sub_auto
        base["writeautomaticsub"] = sub_auto
        base["subtitleslangs"] = [sub_lang]
        base["subtitlesformat"] = "best"

    if mode == "audio":
        opts = {
            **base,
            "format": "bestaudio/best",
            "postprocessors": [{"key": "FFmpegExtractAudio", "preferredcodec": "best"}],
        }
        if pp_args:
            opts["postprocessor_args"] = pp_args
        return opts

    if mode in AUDIO_CODECS:
        postprocessor = {"key": "FFmpegExtractAudio", "preferredcodec": AUDIO_CODECS[mode]}
        if mode not in {"flac", "wav"}:
            postprocessor["preferredquality"] = fmt_id
        opts = {
            **base,
            "format": "bestaudio/best",
            "postprocessors": [postprocessor],
        }
        if mode in {"opus", "ogg"}:
            opts["postprocessor_args"] = {"extractaudio+ffmpeg_o": ["-ac", "2"]}
        if pp_args:
            opts["postprocessor_args"] = pp_args
        return opts

    target_format = mode if mode in VIDEO_FORMATS else "mp4"
    height = quality_height(quality_label)
    if fmt_id == "best":
        fmt_str = "bestvideo[ext=webm]+bestaudio[ext=webm]/bestvideo*+bestaudio/best" if target_format == "webm" else "bestvideo*+bestaudio/best"
    elif height:
        if target_format == "webm":
            fmt_str = (
                f"{fmt_id}+bestaudio[ext=webm]/{fmt_id}+bestaudio/"
                f"bestvideo[height<={height}][ext=webm]+bestaudio[ext=webm]/"
                f"bestvideo[height<={height}]+bestaudio/best[height<={height}]/best"
            )
        else:
            fmt_str = (
                f"{fmt_id}+bestaudio[ext=m4a]/{fmt_id}+bestaudio/"
                f"bestvideo[height<={height}]+bestaudio/best[height<={height}]/best"
            )
    else:
        fmt_str = f"{fmt_id}+bestaudio/{fmt_id}/bestvideo*+bestaudio/best"
    if height:
        fmt_str = f"bestvideo[height<={height}]+bestaudio/best[height<={height}]"
    if compatible and target_format == "mp4":
        cap = f"[height<={height}]" if height else ""
        fmt_str = f"bestvideo[vcodec^=avc1]{cap}+bestaudio[acodec^=mp4a]/best[vcodec^=avc1][acodec^=mp4a]{cap}"
    audio_codec = "libopus" if target_format == "webm" else "aac"
    merger = ["-c:v", "copy", "-c:a", audio_codec, "-b:a", "192k"]
    codecs = {
        "webm": ["-c:v", "libvpx-vp9", "-crf", "30", "-b:v", "0", "-c:a", "libopus"],
        "mov": ["-c:v", "libx264", "-crf", "20", "-c:a", "aac"],
        "avi": ["-c:v", "mpeg4", "-q:v", "4", "-c:a", "libmp3lame"],
        "mp4": ["-c:v", "libx264", "-crf", "20", "-c:a", "aac", "-movflags", "+faststart"],
    }
    opts_pp = {"videoconvertor+ffmpeg_o": codecs.get(target_format, ["-c", "copy"])}
    return {
        **base,
        "format": fmt_str,
        "merge_output_format": "mkv",
        "postprocessors": [
            {"key": "FFmpegVideoConvertor", "preferedformat": target_format},
            {"key": "FFmpegMetadata"},
        ],
        "postprocessor_args": opts_pp,
    }


def progress_hook(data):
    status = data.get("status")
    if status == "downloading":
        total = data.get("total_bytes") or data.get("total_bytes_estimate", 0)
        downloaded = data.get("downloaded_bytes", 0)
        speed = data.get("speed", 0) or 0
        eta = data.get("eta")
        percent = (downloaded / total) if total else 0
        emit(
            "progress",
            progress=percent,
            percent=f"{percent * 100:.0f}%",
            speed=f"{speed / 1024 / 1024:.1f} MB/s" if speed else "",
            eta=eta,
        )
    elif status == "finished":
        emit("progress", progress=0.99, percent="99%", status="İşleniyor")


def command_analyze(payload):
    url = clean_url(payload.get("url", ""))
    mode = payload.get("mode", "mp4")
    emit("status", message="Video analiz ediliyor")
    info = get_video_info(url, payload.get("cookiesPath", ""))
    formats = build_format_list(info, mode)
    qualities = []
    for label, fmt_id in formats:
        source = next((f for f in info.get("formats", []) if f.get("format_id") == fmt_id), {})
        size = source.get("filesize") or source.get("filesize_approx")
        # Video-only streams also need an audio track, so label the combined size as estimated.
        if size and source.get("acodec") == "none":
            audio = [f.get("filesize") or f.get("filesize_approx") or 0 for f in info.get("formats", []) if f.get("vcodec") == "none"]
            size += max(audio, default=0)
        qualities.append({"label": label, "id": fmt_id, "estimatedSize": fmt_bytes(size) if size else estimate_size(label, mode, info.get("duration"))})
    subtitles = [{"value": f"{kind}:{lang}", "label": f"{tracks[0].get('name', lang) if tracks else lang} ({'Otomatik' if kind == 'auto' else 'Hazırlanmış'})"}
                 for kind, source in [("manual", info.get("subtitles", {})), ("auto", info.get("automatic_captions", {}))]
                 for lang, tracks in source.items() if lang != "live_chat"]
    selected = qualities[0]["label"] if qualities else ""
    emit(
        "result",
        url=url,
        id=info.get("id", ""),
        title=info.get("title", "Bilinmiyor"),
        channel=info.get("uploader", "?"),
        platform=platform_name(info),
        webpageUrl=info.get("webpage_url", url),
        duration=seconds_to_hms(info.get("duration")),
        durationSeconds=info.get("duration", 0) or 0,
        views=info.get("view_count", 0) or 0,
        thumbnail=info.get("thumbnail", ""),
        qualities=qualities,
        subtitles=subtitles,
        selectedQuality=selected,
        estimatedSize=estimate_size(selected, mode, info.get("duration", 0) or 0),
    )


def command_download(payload):
    url = clean_url(payload.get("url", ""))
    mode = payload.get("mode", "mp4")
    outdir = payload.get("outdir") or DEFAULT_DOWNLOAD_DIR
    quality_label = payload.get("quality", "")
    os.makedirs(outdir, exist_ok=True)

    emit("status", message="Video bilgisi alınıyor")
    info = get_video_info(url, payload.get("cookiesPath", ""))
    start, end = parse_time(payload.get("clipStart", "")), parse_time(payload.get("clipEnd", ""))
    if end is not None and end <= (start or 0):
        raise ValueError("Bitiş zamanı başlangıçtan büyük olmalı.")
    duration = info.get("duration")
    if duration and ((start or 0) >= duration or (end is not None and end > duration)):
        raise ValueError("Klip aralığı video süresini aşıyor.")
    formats = build_format_list(info, mode)
    selected_label, fmt_id = choose_format(formats, quality_label)
    if not fmt_id:
        raise RuntimeError("Uygun format bulunamadı.")

    downloaded_files = []
    opts = build_ydl_opts(
        mode,
        fmt_id,
        outdir,
        clip_start=parse_time(payload.get("clipStart", "")),
        clip_end=parse_time(payload.get("clipEnd", "")),
        subtitle=bool(payload.get("subtitle", False)),
        sub_lang=payload.get("subLang", "tr"),
        quality_label=selected_label,
        cookiefile=payload.get("cookiesPath", ""),
        downloaded_files=downloaded_files,
        compatible=bool(payload.get("compatible")),
        sub_auto=bool(payload.get("subAuto")),
    )
    emit("status", message=f"İndirme başladı: {mode.upper()} / {selected_label}")
    with yt_dlp.YoutubeDL(opts) as ydl:
        ydl.download([url])

    filepath = next((item for item in reversed(downloaded_files) if os.path.exists(item)), "")
    filesize = os.path.getsize(filepath) if filepath else 0
    record = add_history(info.get("title", ""), mode, selected_label, url, filepath, filesize)
    stats = update_stats(mode, filesize)
    emit("done", message="İndirme tamamlandı", record=record, stats=stats, outdir=outdir, filepath=filepath)


def command_history(_payload):
    emit("result", records=load_history())


def command_stats(_payload):
    emit("result", stats=load_stats_file())


def command_check_updates(_payload):
    current = yt_dlp.version.__version__
    latest, _wheel = latest_yt_dlp_release()
    update_available = bool(latest and version_tuple(latest) > version_tuple(current))
    emit(
        "result",
        dependency="yt-dlp",
        currentVersion=current,
        latestVersion=latest,
        updateAvailable=update_available,
        vendorDir=str(VENDOR_DIR),
    )


def command_update_ytdlp(_payload):
    current = yt_dlp.version.__version__
    latest, wheel_url = latest_yt_dlp_release()
    if not latest or not wheel_url:
        raise RuntimeError("yt-dlp güncelleme dosyası bulunamadı.")
    if version_tuple(latest) <= version_tuple(current):
        emit("result", updated=False, currentVersion=current, latestVersion=latest, message="yt-dlp zaten güncel.")
        return

    emit("status", message=f"yt-dlp indiriliyor: {latest}")
    APP_DIR.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="itchy-ytdlp-", dir=str(APP_DIR)) as temp_dir:
        temp_path = Path(temp_dir)
        wheel_path = temp_path / "yt_dlp_latest.whl"
        urllib.request.urlretrieve(wheel_url, wheel_path)
        emit("status", message="yt-dlp güncellemesi kuruluyor")
        extract_dir = temp_path / "extract"
        extract_dir.mkdir()
        with zipfile.ZipFile(wheel_path) as archive:
            archive.extractall(extract_dir)
        staging_dir = temp_path / "vendor"
        staging_dir.mkdir()
        for item in extract_dir.iterdir():
            shutil.move(str(item), str(staging_dir / item.name))

        backup_dir = APP_DIR / "vendor.previous"
        if backup_dir.exists():
            shutil.rmtree(backup_dir, ignore_errors=True)
        if VENDOR_DIR.exists():
            VENDOR_DIR.replace(backup_dir)
        staging_dir.replace(VENDOR_DIR)
        if backup_dir.exists():
            shutil.rmtree(backup_dir, ignore_errors=True)
    emit(
        "result",
        updated=True,
        currentVersion=current,
        latestVersion=latest,
        message="yt-dlp güncellendi. Yeni indirmelerde kullanılacak.",
        vendorDir=str(VENDOR_DIR),
    )


def command_playlist(payload):
    opts = with_cookiefile({"quiet": True, "extract_flat": "in_playlist", "skip_download": True, "socket_timeout": 15}, payload.get("cookiesPath"))
    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(payload.get("url", ""), download=False)
    entries = []
    for entry in info.get("entries") or []:
        if not entry:
            continue
        url = entry.get("webpage_url") or entry.get("url", "")
        if not url.startswith(("http://", "https://")):
            continue
        duration = entry.get("duration") or 0
        estimated = estimate_bytes(payload.get("quality", "720p"), payload.get("mode", "mp4"), duration)
        entries.append({"url": url, "title": entry.get("title", url), "duration": duration, "estimatedBytes": estimated, "estimatedSize": fmt_bytes(estimated) if estimated else ""})
    emit("result", title=info.get("title", "Oynatma listesi"), entries=entries)


COMMANDS = {
    "playlist": command_playlist,
    "analyze": command_analyze,
    "download": command_download,
    "history": command_history,
    "stats": command_stats,
    "check_updates": command_check_updates,
    "update_ytdlp": command_update_ytdlp,
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=COMMANDS.keys())
    parser.add_argument("--payload", default="{}")
    args = parser.parse_args()
    try:
        payload = json.loads(args.payload)
        COMMANDS[args.command](payload)
    except Exception as exc:
        emit("error", message=str(exc))
        raise SystemExit(1)


if __name__ == "__main__":
    main()
