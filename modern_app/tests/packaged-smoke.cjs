const { _electron: electron, expect } = require("@playwright/test");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const { execFileSync } = require("node:child_process");

(async () => {
  const root = path.resolve(__dirname, "../..");
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "itchy-packaged-"));
  const media = path.join(temp, "fixture.mp4");
  execFileSync(
    path.join(root, "ffmpeg.exe"),
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-f",
      "lavfi",
      "-i",
      "testsrc2=size=640x360:rate=25",
      "-f",
      "lavfi",
      "-i",
      "sine=frequency=440",
      "-t",
      "4",
      "-c:v",
      "libx264",
      "-c:a",
      "aac",
      "-movflags",
      "+faststart",
      media,
    ],
    { windowsHide: true },
  );
  const server = http.createServer((req, res) => {
    if (req.url === "/hold.mp4") return;
    if (req.url === "/poster.png") {
      res.writeHead(200, { "Content-Type": "image/png" });
      fs.createReadStream(path.join(temp, "poster.png")).pipe(res);
      return;
    }
    if (req.url === "/demo") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(
        `<html><head><title>ITCHY test videosu</title><meta property="og:title" content="ITCHY test videosu"><meta property="og:image" content="http://127.0.0.1:${server.address().port}/poster.png"></head><body><video src="/fixture.mp4" poster="/poster.png" controls></video></body></html>`,
      );
      return;
    }
    res.writeHead(200, {
      "Content-Type": "video/mp4",
      "Content-Length": fs.statSync(media).size,
    });
    fs.createReadStream(media).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}/fixture.mp4`;
  execFileSync(
    path.join(root, "ffmpeg.exe"),
    [
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      media,
      "-frames:v",
      "1",
      path.join(temp, "poster.png"),
    ],
    { windowsHide: true },
  );
  let app;
  try {
    app = await electron.launch({
      executablePath:
        process.argv[2] ||
        path.join(
          root,
          "dist-modern/win-unpacked/Itchy YouTube Downloader.exe",
        ),
      args: [`--user-data-dir=${path.join(temp, "profile")}`],
      env: { ...process.env, LOCALAPPDATA: temp },
      timeout: 60000,
    });
    const page = await app.firstWindow();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await expect(
      page.getByRole("button", { name: "Analiz et", exact: true }),
    ).toBeVisible({ timeout: 30000 });
    const userData = await app.evaluate(({ app }) => app.getPath("userData"));
    const installedVersion = await app.evaluate(({ app }) => app.getVersion());
    expect(installedVersion).toBe(require('../package.json').version);
    console.log('APP_VERSION', installedVersion);
    console.log("USER_DATA", userData);
    if (!userData.startsWith(temp))
      throw new Error("Test profile is not isolated");
    const result = await page.evaluate(
      async ({ url, temp }) => {
        const seen = { first: [], second: [] };
        await Promise.all([
          window.itchy.runWorker(
            "history",
            {},
            (e) => seen.first.push(e.taskId),
            "history-one",
          ),
          window.itchy.runWorker(
            "stats",
            {},
            (e) => seen.second.push(e.taskId),
            "stats-two",
          ),
        ]);
        const downloaded = await window.itchy.runWorker("download", {
          url,
          mode: "mp3",
          quality: "192k",
          outdir: temp,
        });
        const cancelled = window.itchy
          .runWorker(
            "analyze",
            { url: url.replace("fixture", "hold"), mode: "mp4" },
            undefined,
            "cancel-check",
          )
          .then(
            () => false,
            (e) => e.message.includes("CANCELLED"),
          );
        await new Promise((r) => setTimeout(r, 800));
        await window.itchy.cancel("cancel-check");
        return { seen, downloaded, cancelled: await cancelled };
      },
      { url, temp },
    );
    expect(result.seen.first.length).toBeGreaterThan(0);
    expect(result.seen.second.length).toBeGreaterThan(0);
    expect(result.seen.first.every((id) => id === "history-one")).toBe(true);
    expect(result.seen.second.every((id) => id === "stats-two")).toBe(true);
    expect(result.cancelled).toBe(true);
    expect(fs.existsSync(result.downloaded.filepath)).toBe(true);
    await page.getByRole("button", { name: "Ayarlar", exact: true }).click();
    await page.getByLabel("Tema", { exact: true }).click();
    await page.getByRole("option", { name: "Koyu", exact: true }).click();
    await page
      .getByLabel("Varsayılan klasör", { exact: true })
      .fill(path.join(temp, "downloads"));
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("button", { name: "Ayarlar", exact: true }).click();
    await expect(
      page.getByLabel("Varsayılan klasör", { exact: true }),
    ).toHaveValue(path.join(temp, "downloads"));
    await page
      .getByRole("button", { name: "İndir", exact: true })
      .first()
      .click();
    await page
      .getByLabel("Video linki", { exact: true })
      .fill(url.replace("/fixture.mp4", "/demo"));
    await page.getByRole("button", { name: "Analiz et", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: /ITCHY test videosu/ }),
    ).toBeVisible({ timeout: 30000 });
    await page.screenshot({
      path: path.join(root, "docs/images/app-dark.png"),
      fullPage: true,
    });
    await page.getByLabel("Gelişmiş formatlar").check();
    await page.getByLabel("Format", { exact: true }).click();
    await page.screenshot({
      path: path.join(root, "docs/images/format-menu.png"),
      fullPage: true,
    });
    await page.keyboard.press("Escape");
    await page
      .getByRole("button", { name: "Kuyruğa ekle", exact: true })
      .click();
    await page
      .getByRole("button", { name: /Kuyruk/, exact: false })
      .first()
      .click();
    await page.screenshot({
      path: path.join(root, "docs/images/app-queue.png"),
      fullPage: true,
    });
    await page.getByRole("button", { name: "Ayarlar", exact: true }).click();
    await page.getByLabel("Tema", { exact: true }).click();
    await page.getByRole("option", { name: "Açık", exact: true }).click();
    await page.screenshot({
      path: path.join(root, "docs/images/app-light-settings.png"),
      fullPage: true,
    });
    expect(errors).toEqual([]);
    console.log(
      "PACKAGED_SMOKE_OK",
      JSON.stringify({
        isolatedEvents: true,
        actualDownload: result.downloaded.filepath,
        cancellation: result.cancelled,
        persistence: true,
        rendererErrors: errors,
      }),
    );
  } finally {
    if (app) await app.close();
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
