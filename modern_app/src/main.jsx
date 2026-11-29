import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Download,
  ListPlus,
  History,
  Settings,
  Moon,
  Sun,
  Monitor,
} from "lucide-react";
import { DownloadPage, QueuePage, HistoryPage, SettingsPage } from "./pages";
import {
  defaults,
  appVersion,
  restoreQueue,
  nextPending,
  clipRange,
  explainError,
} from "./model";
import logo from "./assets/itchy-logo.png";
import "./styles.css";
const api = window.itchy;
const nav = [
  ["download", "İndir", Download],
  ["queue", "Kuyruk", ListPlus],
  ["history", "Geçmiş", History],
  ["settings", "Ayarlar", Settings],
];
function App() {
  const [prefs, setPrefs] = useState(defaults),
    [loaded, setLoaded] = useState(false);
  const [page, setPage] = useState("download"),
    [url, setUrl] = useState(""),
    [video, setVideo] = useState(null);
  const [queue, setQueue] = useState([]),
    queueRef = useRef([]);
  const [history, setHistory] = useState([]),
    [busy, setBusy] = useState(false),
    busyRef = useRef(false);
  const [running, setRunning] = useState(false),
    stopRef = useRef(false),
    taskRef = useRef(null),
    analysisRef = useRef(0),
    currentUrl = useRef("");
  const [status, setStatus] = useState("Hazır"),
    [error, setError] = useState(""),
    [progress, setProgress] = useState({});
  const [log, setLog] = useState([]),
    [dependency, setDependency] = useState(null),
    [appUpdate, setAppUpdate] = useState(null);
  const [clip, setClip] = useState(false),
    [start, setStart] = useState(""),
    [end, setEnd] = useState("");
  const [subtitle, setSubtitle] = useState(false),
    [language, setLanguage] = useState("");
  const [playlist, setPlaylist] = useState(null),
    [lastFile, setLastFile] = useState("");
  const pref = (key, value) => setPrefs((p) => ({ ...p, [key]: value }));
  const addLog = (message) =>
    setLog((lines) =>
      [`${new Date().toLocaleTimeString("tr-TR")}  ${message}`, ...lines].slice(
        0,
        100,
      ),
    );
  const mutateQueue = (fn) => {
    const next = fn(queueRef.current);
    queueRef.current = next;
    setQueue(next);
    return next;
  };
  const report = (e) => {
    const message = explainError(e);
    setError(message);
    setStatus(message);
    addLog(e.message || message);
  };
  const sound = (type) => {
    if (type === "click" ? !prefs.clickSound : !prefs.resultSound) return;
    try {
      const context = new AudioContext(),
        osc = context.createOscillator(),
        gain = context.createGain();
      osc.frequency.value =
        type === "error" ? 180 : type === "click" ? 500 : 740;
      gain.gain.value = 0.035;
      osc.connect(gain);
      gain.connect(context.destination);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.15);
      osc.stop(context.currentTime + 0.16);
      osc.onended = () => context.close();
    } catch {}
  };
  const notify = (title, body, type) => {
    sound(type);
    api.notify({ title, body, silent: true }).catch(() => {});
  };
  const refreshHistory = async () => {
    const result = await api.runWorker("history", {});
    setHistory(result.records || []);
  };
  const checkUpdates = async () => {
    await Promise.allSettled([
      api
        .runWorker("check_updates", {})
        .then(setDependency)
        .catch((e) => addLog(explainError(e))),
      api
        .checkAppUpdates()
        .then(setAppUpdate)
        .catch((e) => addLog(explainError(e))),
    ]);
  };
  useEffect(() => {
    api
      .loadState()
      .then((saved) => {
        setPrefs({ ...defaults, ...saved.preferences });
        mutateQueue(() => restoreQueue(saved.queue || []));
        setLoaded(true);
      })
      .catch(report);
    refreshHistory().catch(report);
    checkUpdates();
  }, []);
  useEffect(() => {
    if (loaded) api.saveState({ preferences: prefs, queue }).catch(report);
  }, [prefs, queue, loaded]);
  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)");
    const update = () => {
      document.documentElement.dataset.theme =
        prefs.theme === "system"
          ? system.matches
            ? "dark"
            : "light"
          : prefs.theme;
    };
    update();
    system.addEventListener("change", update);
    return () => system.removeEventListener("change", update);
  }, [prefs.theme]);
  useEffect(() => {
    const click = (e) => {
      if (e.target.closest("button:not(:disabled)")) sound("click");
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [prefs.clickSound]);
  function changeUrl(value) {
    currentUrl.current = value;
    setUrl(value);
    analysisRef.current++;
    setVideo(null);
    setPlaylist(null);
    setError("");
  }
  async function analyze(mode = prefs.mode, quality = prefs.quality) {
    if (!url.trim() || busyRef.current) return;
    const revision = ++analysisRef.current,
      inputUrl = url.trim();
    busyRef.current = true;
    setBusy(true);
    setVideo(null);
    setError("");
    setStatus("Link analiz ediliyor");
    const id = crypto.randomUUID();
    taskRef.current = id;
    try {
      const result = await api.runWorker(
        "analyze",
        { url: inputUrl, mode, cookiesPath: prefs.cookiesPath },
        undefined,
        id,
      );
      if (
        revision !== analysisRef.current ||
        currentUrl.current.trim() !== inputUrl
      )
        return;
      setVideo({ ...result, inputUrl, mode });
      const cap = /^(\d+)p/.exec(quality || "");
      const match = cap
        ? result.qualities
            ?.filter(
              (q) =>
                /^(\d+)p/.test(q.label) &&
                Number(/^(\d+)p/.exec(q.label)[1]) <= Number(cap[1]),
            )
            .sort((a, b) => parseInt(b.label) - parseInt(a.label))[0]
        : result.qualities?.find((q) => quality && q.label.startsWith(quality));
      pref(
        "quality",
        match?.label ||
          (cap && result.qualities?.some((q) => /^\d+p/.test(q.label))
            ? quality
            : result.selectedQuality) ||
          "",
      );
      setLanguage(result.subtitles?.[0]?.value || "");
      setStatus("Video hazır");
    } catch (e) {
      if (revision === analysisRef.current) report(e);
    } finally {
      taskRef.current = null;
      busyRef.current = false;
      setBusy(false);
    }
  }
  function changeMode(mode) {
    pref("mode", mode);
    pref("quality", "");
    setVideo(null);
    if (url.trim()) analyze(mode, "");
  }
  function applyProfile(mode, quality, compatible) {
    setPrefs((p) => ({ ...p, mode, quality, compatible }));
    setVideo(null);
    if (url.trim()) analyze(mode, quality);
  }
  function snapshot(link = url) {
    if (clip) clipRange(start, end, video?.durationSeconds);
    const [kind, lang] = language.split(":");
    return {
      url: link.trim(),
      mode: prefs.mode,
      quality: prefs.quality,
      outdir: prefs.outputDir,
      cookiesPath: prefs.cookiesPath,
      compatible: prefs.compatible,
      clipStart: clip ? start : "",
      clipEnd: clip ? end : "",
      subtitle: subtitle && !!lang,
      subLang: lang || "",
      subAuto: kind === "auto",
    };
  }
  function addLinks(text, custom) {
    try {
      const links = text.split(/\s+/).filter(Boolean),
        seen = new Set(queueRef.current.map((i) => i.url));
      let duplicate = 0,
        invalid = 0;
      const added = [];
      for (const link of links) {
        try {
          const parsed = new URL(link);
          if (!["http:", "https:"].includes(parsed.protocol)) throw Error();
        } catch {
          invalid++;
          continue;
        }
        if (seen.has(link)) {
          duplicate++;
          continue;
        }
        seen.add(link);
        added.push({
          ...snapshot(link),
          ...custom,
          url: link,
          id: crypto.randomUUID(),
          status: "pending",
        });
      }
      mutateQueue((items) => [...items, ...added]);
      setStatus(
        `${added.length} eklendi · ${duplicate} yinelenen · ${invalid} geçersiz`,
      );
    } catch (e) {
      report(e);
    }
  }
  async function download(item) {
    const id = crypto.randomUUID();
    taskRef.current = id;
    setProgress({});
    setError("");
    setStatus("İndirme başlatılıyor");
    try {
      const result = await api.runWorker(
        "download",
        item,
        (event) => {
          if (event.event === "progress") {
            setProgress(event);
            setStatus(event.status || "İndiriliyor");
          }
          if (event.event === "status") {
            setStatus(event.message);
            addLog(event.message);
          }
        },
        id,
      );
      setProgress({ progress: 1, percent: "100%" });
      setStatus("İndirme tamamlandı");
      setLastFile(result.filepath || "");
      notify(
        "Video başarıyla indirildi",
        result.record?.title || item.url,
        "success",
      );
      if (prefs.autoOpenFolder && result.filepath)
        await api.openPath(result.filepath);
      await refreshHistory();
      return result;
    } finally {
      taskRef.current = null;
    }
  }
  async function startDownload() {
    if (
      busyRef.current ||
      !video ||
      video.inputUrl !== url.trim() ||
      video.mode !== prefs.mode
    )
      return;
    let item;
    try {
      item = snapshot();
    } catch (e) {
      report(e);
      return;
    }
    busyRef.current = true;
    setBusy(true);
    try {
      await download(item);
    } catch (e) {
      report(e);
      if (!/CANCELLED/.test(e.message))
        notify("İndirme başarısız", explainError(e), "error");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  async function runQueue() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setRunning(true);
    stopRef.current = false;
    try {
      while (!stopRef.current) {
        const item = nextPending(queueRef.current);
        if (!item) break;
        mutateQueue((items) =>
          items.map((i) =>
            i.id === item.id ? { ...i, status: "running", error: "" } : i,
          ),
        );
        try {
          await download(item);
          mutateQueue((items) =>
            items.map((i) => (i.id === item.id ? { ...i, status: "done" } : i)),
          );
        } catch (e) {
          const cancelled = /CANCELLED/.test(e.message);
          mutateQueue((items) =>
            items.map((i) =>
              i.id === item.id
                ? {
                    ...i,
                    status: cancelled ? "cancelled" : "failed",
                    error: explainError(e),
                  }
                : i,
            ),
          );
          report(e);
          if (!cancelled) notify("İndirme başarısız", explainError(e), "error");
        }
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
      setRunning(false);
    }
  }
  async function cancel(stopQueue = false) {
    if (stopQueue) stopRef.current = true;
    if (taskRef.current) {
      setStatus("İptal ediliyor");
      await api.cancel(taskRef.current);
    }
  }
  async function loadPlaylist() {
    if (busyRef.current || !url.trim()) return;
    busyRef.current = true;
    setBusy(true);
    setError("");
    taskRef.current = crypto.randomUUID();
    try {
      const result = await api.runWorker(
        "playlist",
        {
          url,
          cookiesPath: prefs.cookiesPath,
          quality: prefs.quality,
          mode: prefs.mode,
        },
        undefined,
        taskRef.current,
      );
      setPlaylist(result);
      setStatus(`${result.entries.length} video bulundu`);
    } catch (e) {
      report(e);
    } finally {
      taskRef.current = null;
      busyRef.current = false;
      setBusy(false);
    }
  }
  async function updateEngine() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setStatus("yt-dlp güncelleniyor");
    try {
      await api.runWorker(
        "update_ytdlp",
        {},
        (e) => e.message && addLog(e.message),
      );
      await checkUpdates();
      setStatus("yt-dlp güncel");
    } catch (e) {
      report(e);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  const ThemeIcon =
    prefs.theme === "system" ? Monitor : prefs.theme === "dark" ? Moon : Sun;
  const shared = { api, prefs, pref, busy, report, log };
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand-mark">
          <img className="brand-logo" src={logo} alt="ITCHY Downloader" />
        </div>
        <nav>
          {nav.map(([id, label, Icon]) => (
            <button
              key={id}
              className={`nav-item ${page === id ? "active" : ""}`}
              onClick={() => setPage(id)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {id === "queue" && (
                <small>
                  {queue.filter((i) => i.status === "pending").length || ""}
                </small>
              )}
            </button>
          ))}
        </nav>
        <button
          className="theme-toggle"
          title="Tema değiştir"
          onClick={() =>
            pref(
              "theme",
              ["dark", "light", "system"][
                (["dark", "light", "system"].indexOf(prefs.theme) + 1) % 3
              ],
            )
          }
        >
          <ThemeIcon size={18} />
          {{ dark: "Koyu", light: "Açık", system: "Sistem" }[prefs.theme]}
        </button>
        <span className="muted version">v{appVersion}</span>
      </aside>
      <section className="workspace">
        <header className="topbar">
          <h1>{nav.find((n) => n[0] === page)?.[1]}</h1>
          <span className="status-pill" role="status">
            {status}
          </span>
        </header>
        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button className="soft-action" onClick={() => setPage("settings")}>
              Ayarlar
            </button>
            <button className="soft-action" onClick={() => setError("")}>
              Kapat
            </button>
          </div>
        )}
        {dependency?.updateAvailable && (
          <div className="update-card">
            <span>yt-dlp {dependency.latestVersion} hazır</span>
            <button
              className="soft-action"
              disabled={busy}
              onClick={updateEngine}
            >
              Güncelle
            </button>
          </div>
        )}
        {appUpdate?.available && (
          <div className="update-card">
            <span>ITCHY {appUpdate.latest} hazır</span>
            <button className="soft-action" onClick={() => api.openRelease()}>
              İndirme sayfası
            </button>
          </div>
        )}
        {!loaded ? (
          <p>Ayarlar yükleniyor…</p>
        ) : page === "download" ? (
          <DownloadPage
            {...shared}
            {...{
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
            }}
          />
        ) : page === "queue" ? (
          <QueuePage
            {...shared}
            {...{ queue, mutateQueue, runQueue, running, cancel, addLinks }}
          />
        ) : page === "history" ? (
          <HistoryPage
            {...shared}
            history={history}
            requeue={(item) => {
              mutateQueue((items) => [
                ...items,
                {
                  url: item.url,
                  mode: item.mode,
                  quality: item.quality,
                  outdir: prefs.outputDir,
                  cookiesPath: prefs.cookiesPath,
                  id: crypto.randomUUID(),
                  status: "pending",
                },
              ]);
              setPage("queue");
            }}
          />
        ) : (
          <SettingsPage
            {...shared}
            {...{ dependency, appUpdate, checkUpdates }}
          />
        )}
      </section>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
