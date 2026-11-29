import packageInfo from "../package.json";
export const appVersion = packageInfo.version;

export const formats = [
  "mp4",
  "mkv",
  "webm",
  "mp3",
  "m4a",
  "opus",
  "audio",
  "flac",
  "wav",
  "ogg",
  "mov",
  "avi",
];
export const audioFormats = [
  "mp3",
  "m4a",
  "opus",
  "audio",
  "flac",
  "wav",
  "ogg",
];
export const defaults = {
  theme: "system",
  mode: "mp4",
  quality: "720p",
  outputDir: "",
  cookiesPath: "",
  autoOpenFolder: false,
  clickSound: false,
  resultSound: true,
  compatible: false,
};
export const labels = {
  pending: "Bekliyor",
  running: "İndiriliyor",
  done: "Tamamlandı",
  failed: "Başarısız",
  cancelled: "İptal edildi",
};
export function restoreQueue(items = []) {
  return items.map((item) => ({
    ...item,
    status: item.status === "running" ? "pending" : item.status,
  }));
}
export function nextPending(items) {
  return items.find((item) => item.status === "pending");
}
export function parseClip(value) {
  if (!value.trim()) return null;
  if (!/^\d+(?::[0-5]\d){0,2}$/.test(value))
    throw new Error("Zamanı saniye veya SS:DD:SS olarak girin.");
  return value.split(":").reduce((sum, part) => sum * 60 + Number(part), 0);
}
export function clipRange(start, end, duration) {
  const from = parseClip(start) ?? 0,
    to = parseClip(end) ?? duration;
  if (to != null && to <= from)
    throw new Error("Bitiş zamanı başlangıçtan büyük olmalı.");
  if (duration && (from >= duration || to > duration))
    throw new Error("Klip aralığı video süresini aşıyor.");
  return to == null ? null : to - from;
}
export function explainError(error) {
  const raw = error?.message || String(error);
  if (/CANCELLED/.test(raw)) return "İşlem iptal edildi.";
  if (/private|sign in|login|cookies|authentication|age.restricted/i.test(raw))
    return "Oturum bilgisi gerekiyor. Ayarlardan cookies dosyasını seçin.";
  if (/unavailable|removed|not found|404/i.test(raw))
    return "Video kaldırılmış veya erişilemiyor. Linki kontrol edin.";
  if (/permission|access.denied|read.only/i.test(raw))
    return "Klasöre yazılamıyor. Başka bir hedef klasör seçin.";
  if (/requested format|resolution/i.test(raw))
    return "Seçilen kalite veya uyumlu codec bulunamadı. Kaliteyi ya da profili değiştirin.";
  if (/certificate/i.test(raw))
    return "Güvenli bağlantı doğrulanamadı. Sistem saatini ve ağ ayarlarını kontrol edin.";
  return raw;
}
