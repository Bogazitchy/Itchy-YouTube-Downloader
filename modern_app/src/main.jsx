import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Download,
  FileAudio,
  FileVideo,
  Folder,
  History,
  ListPlus,
  Moon,
  Music2,
  Play,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import './styles.css';
import itchyLogo from './assets/itchy-logo.png';

const api = window.itchy;

const formatOptions = [
  { value: 'mp4', label: 'MP4 (Video)', type: 'video' },
  { value: 'webm', label: 'WEBM (Video)', type: 'video' },
  { value: 'mkv', label: 'MKV (Video)', type: 'video' },
  { value: 'mov', label: 'MOV (Video)', type: 'video' },
  { value: 'avi', label: 'AVI (Video)', type: 'video' },
  { value: 'audio', label: 'Ses (Genel)', type: 'audio' },
  { value: 'mp3', label: 'MP3 (Ses)', type: 'audio' },
  { value: 'm4a', label: 'M4A (Ses)', type: 'audio' },
  { value: 'opus', label: 'OPUS (Ses)', type: 'audio' },
  { value: 'flac', label: 'FLAC (Ses)', type: 'audio' },
  { value: 'wav', label: 'WAV (Ses)', type: 'audio' },
  { value: 'ogg', label: 'OGG (Ses)', type: 'audio' },
];

const formatLabels = Object.fromEntries(formatOptions.map((item) => [item.value, item.label]));

const profiles = [
  { id: 'music', label: 'MP3 Muzik', mode: 'mp3', quality: '320k', icon: Music2 },
  { id: 'balanced', label: 'MP4 720p', mode: 'mp4', quality: '720p', icon: FileVideo },
  { id: 'fullhd', label: 'MP4 1080p', mode: 'mp4', quality: '1080p', icon: Sparkles },
  { id: 'audio', label: 'Sadece Ses', mode: 'audio', quality: 'best', icon: FileAudio },
];

const navItems = [
  { id: 'download', label: 'Indir', icon: Download },
  { id: 'queue', label: 'Kuyruk', icon: ListPlus },
  { id: 'history', label: 'Gecmis', icon: History },
  { id: 'stats', label: 'Istatistik', icon: BarChart3 },
  { id: 'settings', label: 'Ayarlar', icon: Settings },
];

const subtitleLanguages = ['tr', 'en', 'de', 'fr', 'es', 'ja', 'ko', 'ar'].map((lang) => ({
  value: lang,
  label: lang.toUpperCase(),
}));

function formatViews(value) {
  if (!value) return '-';
  return new Intl.NumberFormat('tr-TR').format(value);
}

function thumbnailCandidates(video) {
  if (!video) return [];
  const source = `${video.platform || ''} ${video.webpageUrl || ''} ${video.url || ''}`.toLowerCase();
  const isYouTube = source.includes('youtube') || source.includes('youtu.be');
  return [
    video.thumbnail,
    isYouTube && video.id ? `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg` : '',
    isYouTube && video.id ? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg` : '',
  ].filter(Boolean);
}

function SoftSelect({ value, options, onChange, placeholder }) {
  const [open, setOpen] = useState(false);
  const [menuBox, setMenuBox] = useState(null);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const selected = options.find((item) => item.value === value) || options[0];

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (!rootRef.current?.contains(event.target) && !menuRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      setMenuBox({ left: rect.left, top: rect.bottom + 8, width: rect.width });
    };
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  function toggleMenu() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) setMenuBox({ left: rect.left, top: rect.bottom + 8, width: rect.width });
    setOpen((current) => !current);
  }

  const menu = open && menuBox && createPortal(
    <div
      className="soft-select-menu"
      ref={menuRef}
      style={{ left: menuBox.left, top: menuBox.top, width: menuBox.width }}
    >
      {options.map((item) => (
        <button
          type="button"
          key={item.value}
          className={item.value === value ? 'soft-select-option selected' : 'soft-select-option'}
          onClick={() => {
            onChange(item.value);
            setOpen(false);
          }}
        >
          {item.label}
        </button>
      ))}
    </div>,
    document.body,
  );

  return (
    <div className="soft-select" ref={rootRef}>
      <button type="button" className="soft-select-trigger" ref={triggerRef} onClick={toggleMenu}>
        <span>{selected?.label || placeholder}</span>
        <ChevronDown size={17} className={open ? 'rotated' : ''} />
      </button>
      {menu}
    </div>
  );
}

function App() {
  const [theme, setTheme] = useState('dark');
  const [activePage, setActivePage] = useState('download');
  const [url, setUrl] = useState('');
  const [mode, setMode] = useState('mp4');
  const [quality, setQuality] = useState('');
  const [qualities, setQualities] = useState([]);
  const [video, setVideo] = useState(null);
  const [status, setStatus] = useState('Sistem hazir');
  const [progress, setProgress] = useState({ value: 0, percent: '' });
  const [log, setLog] = useState([]);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [isBusy, setIsBusy] = useState(false);
  const [clipEnabled, setClipEnabled] = useState(false);
  const [clipStart, setClipStart] = useState('');
  const [clipEnd, setClipEnd] = useState('');
  const [subtitle, setSubtitle] = useState(false);
  const [subLang, setSubLang] = useState('tr');
  const [outputDir, setOutputDir] = useState('');
  const [cookiesPath, setCookiesPath] = useState('');
  const [autoOpenFolder, setAutoOpenFolder] = useState(() => localStorage.getItem('itchy:autoOpenFolder') !== 'false');
  const [queueUrl, setQueueUrl] = useState('');
  const [queueItems, setQueueItems] = useState([]);
  const [queueRunning, setQueueRunning] = useState(false);
  const [thumbnailIndex, setThumbnailIndex] = useState(0);
  const [updateInfo, setUpdateInfo] = useState(null);
  const [isUpdatingDependency, setIsUpdatingDependency] = useState(false);
  const audioContextRef = useRef(null);

  const addLog = (message) => {
    setLog((items) => [`${new Date().toLocaleTimeString('tr-TR')}  ${message}`, ...items].slice(0, 80));
  };

  const playSound = (type = 'click') => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const context = audioContextRef.current || new AudioContext();
      audioContextRef.current = context;
      if (context.state === 'suspended') context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const tones = {
        click: [520, 0.025, 0.018],
        success: [740, 0.12, 0.035],
        error: [180, 0.18, 0.05],
      };
      const [frequency, duration, volume] = tones[type] || tones.click;
      oscillator.frequency.value = frequency;
      oscillator.type = type === 'error' ? 'sawtooth' : 'sine';
      gain.gain.setValueAtTime(volume, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + duration);
    } catch {
      // Sound feedback is optional.
    }
  };

  const notify = (title, body, type = 'info') => {
    api?.notify?.({ title, body, silent: true }).catch(() => {});
    playSound(type);
  };

  const openDownloadLocation = async (targetPath) => {
    if (!autoOpenFolder || !targetPath) return;
    const result = await api?.openPath?.(targetPath);
    if (result && !result.ok) addLog(`Konum acilamadi: ${result.error || targetPath}`);
  };

  const selectedQuality = useMemo(() => {
    if (quality) return quality;
    return qualities[0]?.label || '';
  }, [quality, qualities]);

  const qualityOptions = useMemo(() => {
    const list = qualities.length ? qualities : [{ label: quality || '-- URL GIRIN --' }];
    return list.map((item) => ({ value: item.label, label: item.label }));
  }, [qualities, quality]);

  const thumbnails = useMemo(() => thumbnailCandidates(video), [video]);
  const thumbnailSrc = thumbnails[thumbnailIndex] || '';

  async function refreshSideData() {
    try {
      const [historyResult, statsResult] = await Promise.all([
        api.runWorker('history', {}),
        api.runWorker('stats', {}),
      ]);
      setHistory(historyResult.records || []);
      setStats(statsResult.stats || null);
    } catch (error) {
      addLog(`Veri okunamadi: ${error.message}`);
    }
  }

  useEffect(() => {
    refreshSideData();
    checkDependencyUpdates();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('itchy:autoOpenFolder', String(autoOpenFolder));
  }, [autoOpenFolder]);

  useEffect(() => {
    const onPointerUp = (event) => {
      const button = event.target.closest?.('button');
      if (button && !button.disabled) playSound('click');
    };
    document.addEventListener('pointerup', onPointerUp);
    return () => document.removeEventListener('pointerup', onPointerUp);
  }, []);

  async function analyze(nextMode = mode, preferredQuality = '') {
    if (!url.trim()) {
      addLog('URL bos olamaz.');
      return;
    }
    setIsBusy(true);
      setStatus('Link analiz ediliyor');
    setProgress({ value: 0, percent: '' });
    try {
      const result = await api.runWorker('analyze', { url, mode: nextMode, cookiesPath });
      setVideo(result);
      setThumbnailIndex(0);
      setQualities(result.qualities || []);
      const preferred = (result.qualities || []).find((item) => item.label.startsWith(preferredQuality));
      setQuality(preferred?.label || result.selectedQuality || result.qualities?.[0]?.label || '');
      setStatus(`${result.platform || 'Video'} hazir`);
      addLog(`Analiz tamamlandi: ${result.title}`);
    } catch (error) {
      setStatus('Analiz basarisiz');
      addLog(`Hata: ${error.message}`);
    } finally {
      setIsBusy(false);
    }
  }

  async function checkDependencyUpdates() {
    try {
      const result = await api.runWorker('check_updates', {});
      setUpdateInfo(result);
      if (result.updateAvailable) {
        addLog(`yt-dlp guncellemesi var: ${result.currentVersion} -> ${result.latestVersion}`);
      }
    } catch (error) {
      addLog(`Guncelleme kontrolu yapilamadi: ${error.message}`);
    }
  }

  async function updateYtDlp() {
    setIsUpdatingDependency(true);
    setStatus('yt-dlp guncelleniyor');
    try {
      const result = await api.runWorker('update_ytdlp', {}, (event) => {
        if (event.event === 'status') {
          setStatus(event.message);
          addLog(event.message);
        }
      });
      setUpdateInfo({
        ...result,
        updateAvailable: false,
        currentVersion: result.latestVersion || result.currentVersion,
      });
      setStatus('yt-dlp guncellendi');
      addLog(result.message || 'yt-dlp guncellendi.');
      notify('yt-dlp guncellendi', result.latestVersion || '', 'success');
    } catch (error) {
      setStatus('yt-dlp guncellenemedi');
      addLog(`yt-dlp guncelleme hatasi: ${error.message}`);
      notify('yt-dlp guncellenemedi', error.message, 'error');
    } finally {
      setIsUpdatingDependency(false);
    }
  }

  async function downloadFrom(link, nextMode = mode, nextQuality = selectedQuality) {
    await api.runWorker(
      'download',
      {
        url: link,
        mode: nextMode,
        quality: nextQuality,
        outdir: outputDir,
        clipStart: clipEnabled ? clipStart : '',
        clipEnd: clipEnabled ? clipEnd : '',
        subtitle,
        subLang,
        cookiesPath,
      },
      (event) => {
        if (event.event === 'status') {
          setStatus(event.message);
          addLog(event.message);
        }
        if (event.event === 'progress') {
          setProgress({ value: event.progress || 0, percent: event.percent || '' });
          if (event.status) setStatus(event.status);
        }
        if (event.event === 'done') {
          setStatus('Indirme tamamlandi');
          const title = event.record?.title || video?.title || 'Video';
          addLog(`Indirme tamamlandi: ${title}`);
          notify('Video basariyla indirildi', title, 'success');
          openDownloadLocation(event.filepath || event.outdir);
        }
      },
    );
  }

  async function startDownload() {
    if (!video || !url.trim()) {
      addLog('Once videoyu analiz et.');
      return;
    }
    setIsBusy(true);
    setProgress({ value: 0, percent: '' });
    setStatus('Indirme baslatiliyor');
    try {
      await downloadFrom(url);
      await refreshSideData();
    } catch (error) {
      setStatus('Indirme basarisiz');
      addLog(`Hata: ${error.message}`);
      notify('Indirme basarisiz', error.message, 'error');
    } finally {
      setIsBusy(false);
    }
  }

  function applyProfile(profile) {
    setMode(profile.mode);
    if (video) {
      analyze(profile.mode, profile.quality);
    } else {
      setQuality(profile.quality);
    }
  }

  function changeMode(nextMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    setQuality('');
    setQualities([]);
    if (url.trim()) {
      analyze(nextMode);
    }
  }

  const modeLabel = (value) => formatLabels[value] || String(value || '').toUpperCase();

  function addQueueItem() {
    const link = queueUrl.trim();
    if (!link) return;
    setQueueItems((items) => [
      ...items,
      { id: `${Date.now()}-${items.length}`, url: link, mode, quality: selectedQuality || quality || 'best', status: 'Bekliyor' },
    ]);
    setQueueUrl('');
  }

  async function runQueue() {
    if (queueItems.length === 0 || queueRunning) return;
    setQueueRunning(true);
    setIsBusy(true);
    try {
      for (const item of queueItems) {
        setQueueItems((items) => items.map((entry) => (entry.id === item.id ? { ...entry, status: 'Indiriliyor' } : entry)));
        setStatus('Kuyruk indiriliyor');
        await downloadFrom(item.url, item.mode, item.quality);
        setQueueItems((items) => items.map((entry) => (entry.id === item.id ? { ...entry, status: 'Tamamlandi' } : entry)));
      }
      await refreshSideData();
    } catch (error) {
      setStatus('Kuyruk durdu');
      addLog(`Kuyruk hatasi: ${error.message}`);
      notify('Kuyruk indirmesi basarisiz', error.message, 'error');
    } finally {
      setQueueRunning(false);
      setIsBusy(false);
    }
  }

  const downloadPage = (
    <div className="main-grid">
      <section className="left-column">
        <div className="glass-card input-card">
            <label>Video linki</label>
          <div className="url-row">
            <Search size={20} />
            <input
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && analyze()}
              placeholder="YouTube, X/Twitter, Instagram, Vimeo veya desteklenen bir video linki"
            />
            <button disabled={isBusy} onClick={() => analyze()}>{isBusy ? 'Bekle' : 'Analiz Et'}</button>
          </div>
        </div>

        <div className="profile-grid">
          {profiles.map((profile) => {
            const Icon = profile.icon;
            return (
              <button key={profile.id} className="profile-card" onClick={() => applyProfile(profile)}>
                <Icon size={20} />
                <span>{profile.label}</span>
              </button>
            );
          })}
        </div>

        {updateInfo?.updateAvailable && (
          <div className="glass-card update-card">
            <div>
              <strong>yt-dlp guncellemesi var</strong>
              <span>{updateInfo.currentVersion} {'->'} {updateInfo.latestVersion}</span>
            </div>
            <button className="soft-action" disabled={isUpdatingDependency} onClick={updateYtDlp}>
              <RefreshCw size={17} />
              {isUpdatingDependency ? 'Guncelleniyor' : 'Guncelle'}
            </button>
          </div>
        )}

        <div className="control-grid">
          <div className="glass-card">
            <label>Format</label>
            <SoftSelect value={mode} options={formatOptions} onChange={changeMode} placeholder="Format sec" />
          </div>

          <div className="glass-card">
            <label>Kalite</label>
            <SoftSelect value={selectedQuality} options={qualityOptions} onChange={setQuality} placeholder="Kalite sec" />
          </div>
        </div>

        <details className="glass-card advanced">
          <summary>Detayli secenekler</summary>
          <div className="advanced-grid">
            <label className="check-row">
              <input type="checkbox" checked={clipEnabled} onChange={(e) => setClipEnabled(e.target.checked)} />
              Klip kesme
            </label>
            <input value={clipStart} onChange={(e) => setClipStart(e.target.value)} placeholder="Baslangic 00:00:00" />
            <input value={clipEnd} onChange={(e) => setClipEnd(e.target.value)} placeholder="Bitis 00:00:00" />
            <label className="check-row">
              <input type="checkbox" checked={subtitle} onChange={(e) => setSubtitle(e.target.checked)} />
              Altyazi indir
            </label>
            <label className="check-row">
              <input type="checkbox" checked={autoOpenFolder} onChange={(e) => setAutoOpenFolder(e.target.checked)} />
              Bitince klasoru ac
            </label>
            <SoftSelect value={subLang} options={subtitleLanguages} onChange={setSubLang} placeholder="Dil" />
                <div className="folder-row">
                  <Folder size={18} />
                  <input value={outputDir} onChange={(e) => setOutputDir(e.target.value)} placeholder="Varsayilan Downloads klasoru" />
                </div>
                <div className="folder-row">
                  <FileVideo size={18} />
                  <input value={cookiesPath} onChange={(e) => setCookiesPath(e.target.value)} placeholder="Opsiyonel cookies.txt yolu" />
                </div>
              </div>
            </details>

        <div className="download-card">
          <button className="primary-download" disabled={isBusy || !video} onClick={startDownload}>
            <Download size={22} />
            Indir
          </button>
          <div className="progress-track">
            <div style={{ width: `${Math.round((progress.value || 0) * 100)}%` }} />
          </div>
          <span>{progress.percent || 'Hazir'}</span>
        </div>
      </section>

      <section className="right-column">
        <div className="glass-card preview-card">
          <div className="thumbnail">
            {thumbnailSrc ? (
              <img
                src={thumbnailSrc}
                alt=""
                onError={() => setThumbnailIndex((index) => (index + 1 < thumbnails.length ? index + 1 : index))}
              />
            ) : (
              <Play size={46} />
            )}
          </div>
          <h2>{video?.title || 'Video linki girip analiz edin'}</h2>
          <p>
            {video
              ? `${video.platform || 'Video'} - ${video.channel} - ${video.duration} - ${formatViews(video.views)} izlenme`
              : 'Desteklenen platformlardaki video bilgileri burada gorunecek.'}
          </p>
        </div>

        <div className="glass-card summary-card">
          <h3>Indirme ozeti</h3>
          <dl>
            <dt>Format</dt><dd>{modeLabel(mode)}</dd>
            <dt>Kalite</dt><dd>{selectedQuality || '-'}</dd>
            <dt>Tahmini boyut</dt><dd>{video?.estimatedSize || '-'}</dd>
            <dt>Kayit</dt><dd>{outputDir || 'Downloads'}</dd>
          </dl>
        </div>

        <RecentDownloads history={history} />
        <LogPanel log={log} />
      </section>
    </div>
  );

  const queuePage = (
    <section className="page-panel">
      <div className="page-head">
        <div>
          <h2>Kuyruk</h2>
          <p>Birden fazla linki siraya alip ayni ayarlarla indirebilirsin.</p>
        </div>
        <button className="soft-action" disabled={queueRunning || queueItems.length === 0} onClick={runQueue}>
          <Download size={18} />
          Kuyrugu Baslat
        </button>
      </div>
      <div className="glass-card input-card">
        <label>Kuyruga link ekle</label>
        <div className="url-row">
          <Plus size={20} />
          <input
            value={queueUrl}
            onChange={(event) => setQueueUrl(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && addQueueItem()}
            placeholder="Video linki yapistir"
          />
          <button onClick={addQueueItem}>Ekle</button>
        </div>
      </div>
      <div className="queue-list">
        {queueItems.length === 0 && <div className="empty-state">Kuyrukta link yok.</div>}
        {queueItems.map((item) => (
          <div className="glass-card queue-row" key={item.id}>
            <div>
              <strong>{item.url}</strong>
              <span>{modeLabel(item.mode)} - {item.quality}</span>
            </div>
            <span className="status-chip">{item.status}</span>
            <button className="icon-button" onClick={() => setQueueItems((items) => items.filter((entry) => entry.id !== item.id))}>
              <Trash2 size={17} />
            </button>
          </div>
        ))}
      </div>
    </section>
  );

  const historyPage = (
    <section className="page-panel">
      <div className="page-head">
        <div>
          <h2>Gecmis</h2>
          <p>Tamamlanan indirmeler burada listelenir.</p>
        </div>
        <button className="soft-action" onClick={refreshSideData}>
          <RefreshCw size={18} />
          Yenile
        </button>
      </div>
      <div className="history-list">
        {history.length === 0 && <div className="empty-state">Henuz indirme yok.</div>}
        {history.slice().reverse().map((item, index) => (
          <div className="glass-card history-row" key={`${item.date}-${index}`}>
            <CheckCircle2 size={18} />
            <div>
              <strong>{item.title}</strong>
              <span>{modeLabel(item.mode)} - {item.quality} - {item.date}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  const statsPage = (
    <section className="page-panel">
      <div className="page-head">
        <div>
          <h2>Istatistik</h2>
          <p>Genel indirme ozeti.</p>
        </div>
        <button className="soft-action" onClick={refreshSideData}>
          <RefreshCw size={18} />
          Yenile
        </button>
      </div>
      <div className="stats-grid">
        <StatCard label="Toplam indirme" value={stats?.total_count ?? history.length} />
        <StatCard label="Video" value={['mp4', 'webm', 'mkv', 'mov', 'avi'].reduce((sum, item) => sum + (stats?.by_format?.[item] ?? 0), 0)} />
        <StatCard label="Ses" value={['audio', 'mp3', 'm4a', 'opus', 'flac', 'wav', 'ogg'].reduce((sum, item) => sum + (stats?.by_format?.[item] ?? 0), 0)} />
        <StatCard label="MP4" value={stats?.by_format?.mp4 ?? 0} />
      </div>
      <LogPanel log={log} />
    </section>
  );

  const settingsPage = (
    <section className="page-panel">
      <div className="page-head">
        <div>
          <h2>Ayarlar</h2>
          <p>Kayit klasoru, tema ve varsayilan indirme ayarlari.</p>
        </div>
      </div>
      <div className="settings-grid">
        <div className="glass-card">
          <label>Tema</label>
          <button className="theme-card-button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
            {theme === 'dark' ? 'Dark mod' : 'Light mod'}
          </button>
        </div>
        <div className="glass-card">
          <label>Varsayilan klasor</label>
          <div className="folder-row">
            <Folder size={18} />
            <input value={outputDir} onChange={(e) => setOutputDir(e.target.value)} placeholder="Varsayilan Downloads klasoru" />
          </div>
        </div>
        <div className="glass-card">
          <label>Cookies dosyasi</label>
          <div className="folder-row">
            <FileVideo size={18} />
            <input value={cookiesPath} onChange={(e) => setCookiesPath(e.target.value)} placeholder="Instagram/X icin opsiyonel cookies.txt yolu" />
          </div>
        </div>
        <div className="glass-card">
          <label>Indirme sonrasi</label>
          <label className="check-row setting-check">
            <input type="checkbox" checked={autoOpenFolder} onChange={(e) => setAutoOpenFolder(e.target.checked)} />
            Indirme tamamlandiginda klasoru otomatik ac
          </label>
        </div>
        <div className="glass-card">
          <label>Varsayilan format</label>
          <SoftSelect value={mode} options={formatOptions} onChange={changeMode} placeholder="Format sec" />
        </div>
      </div>
    </section>
  );

  const pages = {
    download: downloadPage,
    queue: queuePage,
    history: historyPage,
    stats: statsPage,
    settings: settingsPage,
  };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand-mark">
          <img className="brand-logo" src={itchyLogo} alt="Itchy Downloader" />
        </div>
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={activePage === item.id ? 'nav-item active' : 'nav-item'}
                onClick={() => setActivePage(item.id)}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title="Tema degistir">
          {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
          {theme === 'dark' ? 'Dark' : 'Light'}
        </button>
      </aside>

      <section className="workspace">
        <header className="topbar compact">
          <div className="status-pill">
            <Activity size={16} />
            {status}
          </div>
        </header>
        {pages[activePage]}
      </section>
    </main>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="glass-card stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function RecentDownloads({ history }) {
  return (
    <div className="glass-card recent-card">
      <h3>Son indirilenler</h3>
      {history.length === 0 && <p className="muted">Henuz indirme yok.</p>}
      {history.slice(-4).reverse().map((item, index) => (
        <div className="recent-row" key={`${item.date}-${index}`}>
          <CheckCircle2 size={16} />
          <div>
            <strong>{item.title}</strong>
            <span>{formatLabels[item.mode] || item.mode?.toUpperCase()} - {item.quality} - {item.date}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function LogPanel({ log }) {
  return (
    <div className="glass-card log-card">
      <h3>Islem gunlugu</h3>
      {log.length === 0 && <p className="muted">Log kaydi yok.</p>}
      {log.map((item, index) => (
        <p key={index}>{item}</p>
      ))}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
