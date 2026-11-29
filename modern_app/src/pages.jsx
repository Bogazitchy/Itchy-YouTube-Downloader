import React, { useEffect, useState } from "react";
import {
  Download,
  ListPlus,
  Play,
  Square,
  Trash2,
  RefreshCw,
  Copy,
  FolderOpen,
  ClipboardPaste,
  FileAudio,
  FileVideo,
} from "lucide-react";
import { SoftSelect, PathField, Toggle, LogPanel, Thumbnail } from "./components";
import { formats, audioFormats, labels, clipRange, appVersion } from "./model";
const formatLabel = (value) =>
  value === "audio" ? "Orijinal ses" : value.toUpperCase();
export function DownloadPage(p) {
  const {
    api,
    prefs,
    pref,
    busy,
    url,
    video,
    changeUrl,
    analyze,
    changeMode,
    applyProfile,
    clip,
    setClip,
    start,
    setStart,
    end,
    setEnd,
    subtitle,
    setSubtitle,
    language,
    setLanguage,
    playlist,
    loadPlaylist,
    startDownload,
    addLinks,
    cancel,
    progress,
    lastFile,
    log,
  } = p;
  const [advancedFormats, setAdvancedFormats] = useState(false),
    [selected, setSelected] = useState([]);
  useEffect(
    () => setSelected(playlist?.entries.map((e) => e.url) || []),
    [playlist],
  );
  const qualities = video?.qualities?.map((q) => ({
    value: q.label,
    label: q.label,
  })) || [{ value: prefs.quality, label: prefs.quality || "Önce analiz edin" }];
  if (prefs.quality && !qualities.some((q) => q.value === prefs.quality))
    qualities.unshift({
      value: prefs.quality,
      label: `${prefs.quality} (mevcut değil)`,
    });
  let clipDuration = "",
    clipError = "";
  if (clip) {
    try {
      const seconds = clipRange(start, end, video?.durationSeconds);
      clipDuration = seconds == null ? "" : `${seconds} saniye`;
    } catch (e) {
      clipError = e.message;
    }
  }
  const size = video?.qualities?.find(
    (q) => q.label === prefs.quality,
  )?.estimatedSize;
  const chosen =
    playlist?.entries.filter((e) => selected.includes(e.url)) || [];
  const totalSize =
    chosen.length && chosen.every((e) => e.estimatedBytes)
      ? `${(chosen.reduce((sum, e) => sum + e.estimatedBytes, 0) / 1024 / 1024).toFixed(1)} MB`
      : "Bilinmiyor";
  return (
    <div className="main-grid">
      <section className="left-column">
        <section className="input-card">
          <label>Video linki</label>
          <div className="url-row">
            <input
              aria-label="Video linki"
              value={url}
              onChange={(e) => changeUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && analyze()}
              placeholder="https://…"
            />
            <button
              className="icon-button"
              title="Yapıştır"
              onClick={async () => changeUrl(await api.clipboard())}
            >
              <ClipboardPaste size={18} />
            </button>
            <button
              className="soft-action"
              disabled={busy || !url.trim()}
              onClick={() => analyze()}
            >
              Analiz et
            </button>
          </div>
        </section>
        <div className="profile-grid">
          {[
            ["MP3 Ses", "mp3", "320k", false],
            ["MP4 720p", "mp4", "720p", false],
            ["Uyumlu MP4", "mp4", "1080p", true],
            ["Kaynağın en iyisi", "mkv", "", false],
          ].map(([label, mode, quality, compatible]) => (
            <button
              key={label}
              disabled={busy}
              className="profile-card"
              onClick={() => applyProfile(mode, quality, compatible)}
            >
              {audioFormats.includes(mode) ? (
                <FileAudio size={18} />
              ) : (
                <FileVideo size={18} />
              )}
              <span>{label}</span>
            </button>
          ))}
        </div>
        <div className="control-grid">
          <div>
            <label>Format</label>
            <SoftSelect
              label="Format"
              disabled={busy}
              value={prefs.mode}
              options={formats
                .filter(
                  (f) =>
                    advancedFormats ||
                    !["mov", "avi", "flac", "wav", "ogg", "audio"].includes(
                      f,
                    ) ||
                    f === prefs.mode,
                )
                .map((value) => ({ value, label: formatLabel(value) }))}
              onChange={changeMode}
            />
          </div>
          <div>
            <label>Kalite</label>
            <SoftSelect
              label="Kalite"
              disabled={busy || !video}
              value={prefs.quality}
              options={qualities}
              onChange={(v) => pref("quality", v)}
            />
          </div>
        </div>
        <Toggle
          label="Gelişmiş formatlar"
          checked={advancedFormats}
          onChange={setAdvancedFormats}
        />
        <PathField
          label="Hedef klasör"
          value={prefs.outputDir}
          onChange={(v) => pref("outputDir", v)}
        />
        <details className="advanced">
          <summary>Detaylı seçenekler</summary>
          <div className="options-stack">
            <Toggle
              label="Uyumlu MP4 (H.264 / AAC)"
              checked={prefs.compatible}
              onChange={(v) => pref("compatible", v)}
            />
            <Toggle label="Klip kes" checked={clip} onChange={setClip} />
            {clip && (
              <>
                <div className="control-grid">
                  <input
                    aria-label="Başlangıç"
                    placeholder="Başlangıç 00:00"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                  />
                  <input
                    aria-label="Bitiş"
                    placeholder="Bitiş 00:30"
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                  />
                </div>
                <span className={clipError ? "error-text" : "muted"}>
                  {clipError || clipDuration}
                </span>
              </>
            )}
            <Toggle
              label="Altyazı indir"
              checked={subtitle}
              onChange={setSubtitle}
            />
            {subtitle &&
              (video?.subtitles?.length ? (
                <SoftSelect
                  label="Altyazı dili"
                  value={language}
                  options={video.subtitles}
                  onChange={setLanguage}
                />
              ) : (
                <p className="muted">Bu video için altyazı bulunamadı.</p>
              ))}
          </div>
        </details>
        <div className="actions">
          <button
            className="primary-download"
            disabled={busy || !video || !!clipError}
            onClick={startDownload}
          >
            <Download size={20} />
            İndir
          </button>
          <button
            className="soft-action"
            disabled={!video || !!clipError}
            onClick={() => addLinks(url)}
          >
            <ListPlus size={18} />
            Kuyruğa ekle
          </button>
          {busy && (
            <button className="soft-action" onClick={() => cancel(true)}>
              <Square size={16} />
              İptal
            </button>
          )}
        </div>
        <div className="progress-area">
          <div className="progress-track">
            <div
              style={{
                width: `${Math.min(100, (progress.progress || 0) * 100)}%`,
              }}
            />
          </div>
          <div className="progress-meta">
            <span>{progress.percent || "0%"}</span>
            <span>{progress.speed || ""}</span>
            <span>
              {progress.eta != null ? `${progress.eta} sn kaldı` : ""}
            </span>
          </div>
        </div>
        {lastFile && (
          <button
            className="soft-action"
            onClick={() => api.openPath(lastFile)}
          >
            <FolderOpen size={18} />
            Klasörde göster
          </button>
        )}
        <details className="advanced">
          <summary>Oynatma listesi</summary>
          <div className="options-stack">
            <button
              className="soft-action"
              disabled={busy || !url.trim()}
              onClick={loadPlaylist}
            >
              Listeyi getir
            </button>
            {playlist && (
              <>
                <strong>{playlist.title}</strong>
                <Toggle
                  label="Tümünü seç"
                  checked={
                    !!playlist.entries.length &&
                    selected.length === playlist.entries.length
                  }
                  onChange={(v) =>
                    setSelected(v ? playlist.entries.map((e) => e.url) : [])
                  }
                />
                <div className="playlist-list">
                  {playlist.entries.map((entry, i) => (
                    <Toggle
                      key={`${entry.url}-${i}`}
                      label={`${entry.title} · ${entry.estimatedSize || "Boyut bilinmiyor"}`}
                      checked={selected.includes(entry.url)}
                      onChange={(v) =>
                        setSelected((items) =>
                          v
                            ? [...items, entry.url]
                            : items.filter((x) => x !== entry.url),
                        )
                      }
                    />
                  ))}
                </div>
                <span className="muted">
                  Seçilen: {selected.length} · Tahmini toplam: {totalSize}
                </span>
                <button
                  className="soft-action"
                  disabled={!selected.length}
                  onClick={() => addLinks(selected.join("\n"))}
                >
                  <ListPlus size={18} />
                  {selected.length} videoyu kuyruğa ekle
                </button>
              </>
            )}
          </div>
        </details>
        <LogPanel log={log} />
      </section>
      <section className="right-column">
        <article className="glass-card preview-card summary-card">
          <Thumbnail video={video}/>
          <h2>{video?.title || "Video önizlemesi"}</h2>
          {video && (
            <p>
              {video.channel} · {video.duration} · {video.platform}
            </p>
          )}
          <dl>
            <dt>Format</dt>
            <dd>{formatLabel(prefs.mode)}</dd>
            <dt>Kalite</dt>
            <dd>{prefs.quality || "En iyi"}</dd>
            <dt>Tahmini boyut</dt>
            <dd>{size || "Bilinmiyor"}</dd>
            <dt>Hedef</dt>
            <dd>{prefs.outputDir || "Downloads"}</dd>
          </dl>
        </article>
      </section>
    </div>
  );
}
export function QueuePage({
  queue,
  mutateQueue,
  runQueue,
  running,
  cancel,
  addLinks,
  busy,
}) {
  const [text, setText] = useState("");
  return (
    <section className="page-panel">
      <div className="actions">
        <button
          className="soft-action"
          disabled={busy || !queue.some((i) => i.status === "pending")}
          onClick={runQueue}
        >
          <Play size={18} />
          Kuyruğu başlat
        </button>
        <button
          className="soft-action"
          disabled={busy || !queue.some((i) => i.status === "failed")}
          onClick={() => {
            mutateQueue((items) =>
              items.map((i) =>
                i.status === "failed"
                  ? { ...i, status: "pending", error: "" }
                  : i,
              ),
            );
            runQueue();
          }}
        >
          <RefreshCw size={18} />
          Başarısızları yeniden dene
        </button>
        {running && (
          <button className="soft-action" onClick={() => cancel(true)}>
            <Square size={18} />
            Kuyruğu durdur
          </button>
        )}
      </div>
      <textarea
        aria-label="Kuyruk linkleri"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Her satıra bir video linki"
      />
      <button
        className="soft-action"
        onClick={() => {
          addLinks(text);
          setText("");
        }}
      >
        <ListPlus size={18} />
        Linkleri ekle
      </button>
      <div className="queue-list">
        {!queue.length && <p className="empty-state">Kuyruk boş.</p>}
        {queue.map((item) => (
          <div key={item.id} className="queue-row glass-card">
            <div>
              <strong title={item.url}>{item.url}</strong>
              <span>
                {formatLabel(item.mode)} · {item.quality} ·{" "}
                {item.outdir || "Downloads"}
              </span>
              {item.error && <p className="error-text">{item.error}</p>}
            </div>
            <span className="status-chip">{labels[item.status]}</span>
            <div className="actions">
              {item.status === "running" ? (
                <button
                  className="icon-button"
                  title="Bu indirmeyi iptal et"
                  onClick={() => cancel()}
                >
                  <Square size={16} />
                </button>
              ) : (
                <>
                  <button
                    className="icon-button"
                    title="Listeden kaldır"
                    onClick={() =>
                      mutateQueue((items) =>
                        items.filter((i) => i.id !== item.id),
                      )
                    }
                  >
                    <Trash2 size={16} />
                  </button>
                  {["failed", "cancelled"].includes(item.status) && (
                    <button
                      className="icon-button"
                      title="Yeniden dene"
                      onClick={() => {
                        mutateQueue((items) =>
                          items.map((i) =>
                            i.id === item.id
                              ? { ...i, status: "pending", error: "" }
                              : i,
                          ),
                        );
                        if (!busy) runQueue();
                      }}
                    >
                      <RefreshCw size={16} />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
export function HistoryPage({ history, api, report, requeue }) {
  const [search, setSearch] = useState(""),
    [filter, setFilter] = useState("all");
  return (
    <section className="page-panel">
      <div className="history-stats">
        <span>
          <strong>{history.length}</strong> indirme
        </span>
        <span>
          <strong>
            {history.filter((i) => !audioFormats.includes(i.mode)).length}
          </strong>{" "}
          video
        </span>
        <span>
          <strong>
            {history.filter((i) => audioFormats.includes(i.mode)).length}
          </strong>{" "}
          ses
        </span>
      </div>
      <div className="control-grid">
        <input
          aria-label="Geçmişte ara"
          placeholder="Geçmişte ara"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <SoftSelect
          label="Geçmiş filtresi"
          value={filter}
          options={[
            { value: "all", label: "Tümü" },
            { value: "video", label: "Video" },
            { value: "audio", label: "Ses" },
          ]}
          onChange={setFilter}
        />
      </div>
      {history
        .slice()
        .reverse()
        .filter(
          (i) =>
            i.title
              .toLocaleLowerCase("tr")
              .includes(search.toLocaleLowerCase("tr")) &&
            (filter === "all" ||
              audioFormats.includes(i.mode) === (filter === "audio")),
        )
        .map((item, i) => (
          <div className="glass-card history-row" key={i}>
            <div>
              <strong>{item.title}</strong>
              <span>
                {formatLabel(item.mode)} · {item.quality} · {item.date}
              </span>
            </div>
            <div className="actions">
              <button
                className="icon-button"
                title="Dosyayı aç"
                disabled={!item.filepath}
                onClick={async () => {
                  const message = await api.openFile(item.filepath);
                  if (message) report(new Error(message));
                }}
              >
                <Play size={16} />
              </button>
              <button
                className="icon-button"
                title="Klasörde göster"
                disabled={!item.filepath}
                onClick={() => api.openPath(item.filepath)}
              >
                <FolderOpen size={16} />
              </button>
              <button
                className="icon-button"
                title="Linki kopyala"
                onClick={() => api.clipboard(item.url)}
              >
                <Copy size={16} />
              </button>
              <button
                className="icon-button"
                title="Tekrar indir"
                onClick={() => requeue(item)}
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>
        ))}
      {!history.length && <p className="empty-state">Henüz indirme yok.</p>}
    </section>
  );
}
export function SettingsPage({
  prefs,
  pref,
  api,
  busy,
  dependency,
  appUpdate,
  checkUpdates,
  log,
}) {
  return (
    <section className="page-panel settings-grid">
      <div>
        <label>Tema</label>
        <SoftSelect
          label="Tema"
          value={prefs.theme}
          options={[
            { value: "dark", label: "Koyu" },
            { value: "light", label: "Açık" },
            { value: "system", label: "Sistem" },
          ]}
          onChange={(v) => pref("theme", v)}
        />
      </div>
      <PathField
        label="Varsayılan klasör"
        value={prefs.outputDir}
        onChange={(v) => pref("outputDir", v)}
      />
      <PathField
        label="Cookies dosyası"
        kind="file"
        value={prefs.cookiesPath}
        onChange={(v) => pref("cookiesPath", v)}
      />
      <div className="options-stack">
        <Toggle
          label="İndirme bitince klasörü aç"
          checked={prefs.autoOpenFolder}
          onChange={(v) => pref("autoOpenFolder", v)}
        />
        <Toggle
          label="Düğme sesleri"
          checked={prefs.clickSound}
          onChange={(v) => pref("clickSound", v)}
        />
        <Toggle
          label="Başarı ve hata sesleri"
          checked={prefs.resultSound}
          onChange={(v) => pref("resultSound", v)}
        />
      </div>
      <div className="options-stack">
        <strong>Güncellemeler</strong>
        <span className="muted">
          ITCHY {appUpdate?.current || appVersion} · yt-dlp{" "}
          {dependency?.currentVersion || "Kontrol ediliyor"}
        </span>
        <button className="soft-action" disabled={busy} onClick={checkUpdates}>
          <RefreshCw size={16} />
          Güncellemeleri kontrol et
        </button>
        <button className="soft-action" onClick={() => api.openRelease()}>
          Sürüm sayfası
        </button>
      </div>
      <LogPanel log={log} />
    </section>
  );
}
