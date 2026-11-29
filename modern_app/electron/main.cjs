const {
  app,
  BrowserWindow,
  Notification,
  ipcMain,
  shell,
  dialog,
  clipboard,
} = require("electron");
const path = require("node:path");
const { spawn } = require("node:child_process");
const readline = require("node:readline");
const fs = require("node:fs");

const isDev = !app.isPackaged;
let mainWindow = null;
const jobs = new Map();
function stopJob(job) {
  job.cancelled = true;
  return new Promise((resolve) => {
    const killer = spawn(
      "taskkill",
      ["/pid", String(job.child.pid), "/T", "/F"],
      { windowsHide: true },
    );
    killer.once("close", resolve);
    killer.once("error", resolve);
  });
}
app.on("before-quit", () => {
  for (const job of jobs.values()) stopJob(job);
});

function log(message) {
  try {
    const line = `[${new Date().toISOString()}] ${message}\n`;
    fs.appendFileSync(
      path.join(app.getPath("userData"), "itchy-modern.log"),
      line,
      "utf8",
    );
  } catch {
    // Logging must never keep the app from opening.
  }
}

function rootPath() {
  return isDev
    ? path.resolve(__dirname, "..", "..")
    : path.resolve(process.resourcesPath);
}

function pythonExecutable() {
  if (process.platform === "win32") return "python";
  return "python3";
}

function bundledWorkerExe() {
  return path.join(rootPath(), "itchy-worker.exe");
}

function createWindow() {
  log(`createWindow start packaged=${app.isPackaged}`);
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 760,
    minHeight: 720,
    title: "ITCHY Video Downloader",
    icon: path.join(rootPath(), "logo.ico"),
    backgroundColor: "#08111d",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.on("closed", () => {
    log("window closed");
    mainWindow = null;
  });
  mainWindow.webContents.on(
    "did-fail-load",
    (_event, errorCode, errorDescription, validatedURL) => {
      log(`did-fail-load ${errorCode} ${errorDescription} ${validatedURL}`);
    },
  );
  mainWindow.webContents.on("render-process-gone", (_event, details) => {
    log(`render-process-gone ${JSON.stringify(details)}`);
  });
  mainWindow.webContents.on("console-message", (details) => {
    log(`renderer console ${details.level}: ${details.message}`);
  });
  mainWindow.webContents.on("did-finish-load", async () => {
    try {
      const text = await mainWindow.webContents.executeJavaScript(
        "document.body.innerText.slice(0, 500)",
      );
      log(
        `did-finish-load body="${String(text).replace(/\s+/g, " ").slice(0, 300)}"`,
      );
    } catch (error) {
      log(`did-finish-load inspect failed: ${error.message}`);
    }
  });

  if (isDev) {
    mainWindow.loadURL("http://127.0.0.1:5173");
  } else {
    const indexPath = path.join(__dirname, "..", "dist", "index.html");
    log(`loadFile ${indexPath}`);
    mainWindow.loadFile(indexPath);
  }
}

app.whenReady().then(() => {
  log("app ready");
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

ipcMain.handle("worker:run", async (event, command, payload, taskId) => {
  if (!taskId || jobs.has(taskId)) throw new Error("Invalid task ID");
  if (
    ["download", "update_ytdlp"].includes(command) &&
    [...jobs.values()].some((j) =>
      ["download", "update_ytdlp"].includes(j.command),
    )
  )
    throw new Error("Another download or update is running.");
  return new Promise((resolve, reject) => {
    const workerExe = bundledWorkerExe();
    const hasBundledWorker = fs.existsSync(workerExe);
    const worker = path.join(rootPath(), "python_core", "worker.py");
    const executable = hasBundledWorker ? workerExe : pythonExecutable();
    const args = hasBundledWorker
      ? [command, "--payload", JSON.stringify(payload || {})]
      : [worker, command, "--payload", JSON.stringify(payload || {})];
    const child = spawn(executable, args, {
      cwd: rootPath(),
      windowsHide: true,
    });

    const job = { child, command, sender: event.sender.id, cancelled: false };
    jobs.set(taskId, job);
    const send = (message) => {
      if (!event.sender.isDestroyed())
        event.sender.send("worker:event", { ...message, taskId });
    };
    let lastResult = null;
    let stderr = "";
    let workerError = "";

    const rl = readline.createInterface({ input: child.stdout });
    rl.on("line", (line) => {
      if (!line.trim()) return;
      try {
        const message = JSON.parse(line);
        if (message.event === "result" || message.event === "done") {
          lastResult = message;
        }
        if (message.event === "error") {
          workerError = message.message || JSON.stringify(message);
        }
        send(message);
      } catch {
        send({ event: "log", message: line });
      }
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", (error) => {
      jobs.delete(taskId);
      reject(error);
    });
    child.on("close", (code) => {
      jobs.delete(taskId);
      if (job.cancelled) {
        reject(new Error("CANCELLED"));
        return;
      }
      if (code === 0) {
        resolve(lastResult || { event: "result" });
      } else {
        const detail =
          workerError || stderr.trim() || `Worker exited with code ${code}`;
        log(
          `worker failed command=${command} code=${code} detail=${detail.slice(0, 1000)}`,
        );
        reject(new Error(detail));
      }
    });
  });
});

ipcMain.handle("worker:cancel", async (event, id) => {
  const job = jobs.get(id);
  if (!job || job.sender !== event.sender.id) return false;
  await stopJob(job);
  return true;
});
ipcMain.handle("state:load", () => {
  try {
    return JSON.parse(
      fs.readFileSync(
        path.join(app.getPath("userData"), "preferences.json"),
        "utf8",
      ),
    );
  } catch {
    return {};
  }
});
ipcMain.handle("state:save", (_event, state) => {
  const target = path.join(app.getPath("userData"), "preferences.json");
  fs.writeFileSync(target + ".tmp", JSON.stringify(state), "utf8");
  fs.renameSync(target + ".tmp", target);
});
ipcMain.handle("system:pick", async (_event, kind) => {
  const result = await dialog.showOpenDialog(
    mainWindow,
    kind === "folder"
      ? { properties: ["openDirectory", "createDirectory"] }
      : {
          properties: ["openFile"],
          filters: [{ name: "Cookies", extensions: ["txt"] }],
        },
  );
  return result.canceled ? "" : result.filePaths[0];
});
ipcMain.handle("system:clipboard", (_event, text) => {
  if (typeof text === "string") clipboard.writeText(text);
  else return clipboard.readText();
});
ipcMain.handle("system:openFile", (_event, target) => shell.openPath(target));
ipcMain.handle("app:updates", async () => {
  const response = await fetch(
    "https://api.github.com/repos/Bogazitchy/Itchy-YouTube-Downloader/releases/latest",
    { signal: AbortSignal.timeout(12000) },
  );
  if (!response.ok) throw new Error("Release check failed");
  const release = await response.json();
  const latest = String(release.tag_name || "").replace(/^v/, "");
  const parts = latest.split(".").map(Number),
    current = app.getVersion().split(".").map(Number);
  let newer = false;
  for (let i = 0; i < 3; i++) {
    if (parts[i] !== current[i]) {
      newer = parts[i] > current[i];
      break;
    }
  }
  return { current: app.getVersion(), latest, available: newer };
});
ipcMain.handle("app:release", () =>
  shell.openExternal(
    "https://github.com/Bogazitchy/Itchy-YouTube-Downloader/releases/latest",
  ),
);

ipcMain.handle("system:openPath", async (_event, targetPath) => {
  if (!targetPath) return { ok: false, error: "Path is empty" };
  try {
    if (fs.existsSync(targetPath) && fs.statSync(targetPath).isFile()) {
      shell.showItemInFolder(targetPath);
      return { ok: true };
    }
  } catch {
    // Fall back to opening the path below.
  }
  const result = await shell.openPath(targetPath);
  return { ok: result === "", error: result };
});

ipcMain.handle("system:notify", async (_event, payload = {}) => {
  if (!Notification.isSupported())
    return { ok: false, error: "Notifications are not supported" };
  const notification = new Notification({
    title: payload.title || "ITCHY Video Downloader",
    body: payload.body || "",
    silent: Boolean(payload.silent),
    icon: path.join(rootPath(), "logo.ico"),
  });
  notification.show();
  return { ok: true };
});
