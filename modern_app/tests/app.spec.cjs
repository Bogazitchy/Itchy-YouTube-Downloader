const { test, expect } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.calls = [];
    window.cancelled = [];
    window.activeTasks = {};
    window.actions = [];
    const info = (payload) => ({
      title: "Örnek video",
      channel: "ITCHY",
      duration: "0:03",
      durationSeconds: 3,
      thumbnail: "",
      platform: "Test",
      qualities:
        payload.mode === "mp3"
          ? [{ label: "320k", estimatedSize: "1 MB" }]
          : [
              { label: "1080p", estimatedSize: "12 MB" },
              { label: "720p", estimatedSize: "6 MB" },
            ],
      selectedQuality: payload.mode === "mp3" ? "320k" : "1080p",
      subtitles: [
        { value: "manual:tr", label: "Türkçe (Hazırlanmış)" },
        { value: "auto:en", label: "English (Otomatik)" },
      ],
    });
    window.itchy = {
      loadState: async () =>
        JSON.parse(localStorage.getItem("test-state") || "{}"),
      saveState: async (state) =>
        localStorage.setItem("test-state", JSON.stringify(state)),
      notify: async () => {},
      openPath: async (path) => { window.actions.push(['folder', path]); return { ok: true }; },
      openFile: async (path) => { window.actions.push(['file', path]); return ''; },
      pick: async () => "C:\\Downloads",
      clipboard: async (text) => { if (text) window.actions.push(['copy', text]); return 'https://example.com/video'; },
      checkAppUpdates: async () => ({ current: "2.1.0", available: false }),
      openRelease: async () => {},
      cancel: async (id) => {
        window.cancelled.push(id);
        window.activeTasks[id]?.(new Error("CANCELLED"));
      },
      runWorker: async (command, payload, callback, id) => {
        window.calls.push({ command, payload, id });
        if (command === "history") return { records: [{ title: 'Video kaydı', mode: 'mp4', quality: '720p', url: 'https://example.com/archive', filepath: 'C:\\Videos\\archive.mp4', date: '24.09.2026' }, { title: 'Ses kaydı', mode: 'mp3', quality: '192k', url: 'https://example.com/audio', date: '24.09.2026' }] };
        if (command === "check_updates") return { currentVersion: "2026.9.1" };
        if (command === "playlist")
          return {
            title: "Örnek liste",
            entries: [
              {
                url: "https://example.com/a",
                title: "Birinci",
                estimatedSize: "2 MB",
              },
              {
                url: "https://example.com/b",
                title: "İkinci",
                estimatedSize: "3 MB",
              },
            ],
          };
        if (command === "analyze") {
          await new Promise((r) => setTimeout(r, 100));
          return info(payload);
        }
        if (command === "download") {
          callback?.({
            event: "progress",
            progress: 0.5,
            percent: "50%",
            speed: "2 MB/s",
            eta: 4,
          });
          if (payload.url.includes("hold"))
            await new Promise((resolve, reject) => {
              window.activeTasks[id] = reject;
            });
          else await new Promise((r) => setTimeout(r, 200));
          if (payload.url.includes("fail"))
            throw new Error("Video unavailable");
          return {
            filepath: "C:\\Downloads\\video.mp4",
            record: { title: "Video" },
          };
        }
        return {};
      },
    };
  });
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Analiz et", exact: true }),
  ).toBeVisible();
});

test("analysis invalidation, format and quality, keyboard, settings persistence", async ({
  page,
}) => {
  await page
    .getByLabel("Video linki", { exact: true })
    .fill("https://example.com/one");
  await page.getByRole("button", { name: "Analiz et", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Örnek video" }),
  ).toBeVisible();
  await page.getByLabel("Kalite", { exact: true }).click();
  await page.keyboard.press("Home");
  await page.keyboard.press("Enter");
  await expect(page.getByText("12 MB", { exact: true })).toBeVisible();
  await page.getByLabel("Format", { exact: true }).click();
  await page.getByRole("option", { name: "MP3", exact: true }).click();
  await expect(page.getByLabel("Kalite", { exact: true })).toHaveText("320k");
  await page
    .getByLabel("Video linki", { exact: true })
    .fill("https://example.com/two");
  await expect(page.getByRole("heading", { name: "Örnek video" })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("button", { name: "İndir", exact: true }).last(),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Ayarlar", exact: true }).click();
  await page.getByLabel("Tema", { exact: true }).click();
  await page.getByRole("option", { name: "Açık", exact: true }).click();
  await page
    .getByLabel("Varsayılan klasör", { exact: true })
    .fill("C:\\Videos");
  await page.reload();
  await page.getByRole("button", { name: "Ayarlar", exact: true }).click();
  await expect(
    page.getByLabel("Varsayılan klasör", { exact: true }),
  ).toHaveValue("C:\\Videos");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("queue continues after failure, skips completed, removes pending, cancels and restores", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Kuyruk", exact: true }).click();
  await page
    .getByLabel("Kuyruk linkleri")
    .fill(
      "https://example.com/fail\nhttps://example.com/ok\nhttps://example.com/ok",
    );
  await page.getByRole("button", { name: "Linkleri ekle" }).click();
  await expect(page.locator(".queue-row")).toHaveCount(2);
  await page.getByRole("button", { name: "Kuyruğu başlat" }).click();
  await expect(page.getByText("Tamamlandı", { exact: true })).toBeVisible();
  await expect(page.getByText("Başarısız", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Kuyruğu başlat" }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Başarısızları yeniden dene' }).click();
  await expect(page.getByRole('button', { name: 'Başarısızları yeniden dene' })).toBeEnabled();
  expect(await page.evaluate(() => window.calls.filter(c => c.command === 'download' && c.payload.url.endsWith('/ok')).length)).toBe(1);
  await page
    .getByLabel("Kuyruk linkleri")
    .fill("https://example.com/hold\nhttps://example.com/remove");
  await page.getByRole("button", { name: "Linkleri ekle" }).click();
  await page.getByRole("button", { name: "Kuyruğu başlat" }).click();
  await page
    .locator(".queue-row")
    .filter({ hasText: "https://example.com/remove" })
    .getByTitle("Listeden kaldır")
    .click();
  await page.getByTitle("Bu indirmeyi iptal et").click();
  await expect(
    page.locator(".status-chip").filter({ hasText: "İptal edildi" }),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      window.calls
        .filter((c) => c.command === "download")
        .map((c) => c.payload.url),
    ),
  ).toEqual([
    "https://example.com/fail",
    "https://example.com/ok",
    "https://example.com/fail",
    "https://example.com/hold",
  ]);
  await page.reload();
  await page.getByRole("button", { name: "Kuyruk", exact: true }).click();
  await expect(page.locator(".queue-row")).toHaveCount(3);
});

test("playlist selection and clip validation", async ({ page }) => {
  await page
    .getByLabel("Video linki", { exact: true })
    .fill("https://example.com/list");
  await page.getByText("Oynatma listesi", { exact: true }).click();
  await page.getByRole("button", { name: "Listeyi getir" }).click();
  await page.getByLabel("Birinci · 2 MB").uncheck();
  await page.getByRole("button", { name: "1 videoyu kuyruğa ekle" }).click();
  await page.getByRole("button", { name: "Analiz et", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Örnek video" }),
  ).toBeVisible();
  await page.getByText("Detaylı seçenekler", { exact: true }).click();
  await page.getByLabel("Klip kes", { exact: true }).check();
  await page.getByLabel("Başlangıç", { exact: true }).fill("2");
  await page.getByLabel("Bitiş", { exact: true }).fill("1");
  await expect(
    page.getByRole("button", { name: "İndir", exact: true }).last(),
  ).toBeDisabled();
  await expect(
    page.getByText("Bitiş zamanı başlangıçtan büyük olmalı."),
  ).toBeVisible();
});

test('history actions and interrupted queue recovery', async ({ page }) => {
  await page.getByRole('button', { name: 'Geçmiş', exact: true }).click();
  await page.getByLabel('Geçmişte ara').fill('Video');
  await expect(page.locator('.history-row')).toHaveCount(1);
  await page.getByTitle('Dosyayı aç').click();
  await page.getByTitle('Klasörde göster').click();
  await page.getByTitle('Linki kopyala').click();
  expect(await page.evaluate(() => window.actions.map(a => a[0]))).toEqual(['file', 'folder', 'copy']);
  await page.getByTitle('Tekrar indir').click();
  await expect(page.locator('.queue-row')).toHaveCount(1);
  await page.evaluate(() => { const data = JSON.parse(localStorage.getItem('test-state')); data.queue[0].status = 'running'; localStorage.setItem('test-state', JSON.stringify(data)); });
  await page.reload();
  await page.getByRole('button', { name: /^Kuyruk/ }).click();
  await expect(page.getByText('Bekliyor', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => window.calls.filter(c => c.command === 'download').length)).toBe(0);
});

test("responsive layouts and screenshots", async ({ page }) => {
  for (const width of [1280, 1100, 760, 390]) {
    await page.setViewportSize({ width, height: 820 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/layout-${width}.png`,
      fullPage: true,
    });
  }
});
