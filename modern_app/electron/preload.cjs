const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("itchy", {
  runWorker(
    command,
    payload,
    onEvent,
    taskId = globalThis.crypto.randomUUID(),
  ) {
    const listener = (_event, message) => {
      if (message.taskId === taskId && typeof onEvent === "function")
        onEvent(message);
    };
    ipcRenderer.on("worker:event", listener);
    return ipcRenderer
      .invoke("worker:run", command, payload, taskId)
      .catch((error) => {
        const raw = String(error?.message || error || "");
        const message = raw.replace(
          /^Error invoking remote method 'worker:run': Error:\s*/i,
          "",
        );
        throw new Error(message || "Worker islemi basarisiz oldu.");
      })
      .finally(() => {
        ipcRenderer.removeListener("worker:event", listener);
      });
  },
  cancel: (id) => ipcRenderer.invoke("worker:cancel", id),
  loadState: () => ipcRenderer.invoke("state:load"),
  saveState: (state) => ipcRenderer.invoke("state:save", state),
  pick: (kind) => ipcRenderer.invoke("system:pick", kind),
  clipboard: (text) => ipcRenderer.invoke("system:clipboard", text),
  openFile: (target) => ipcRenderer.invoke("system:openFile", target),
  checkAppUpdates: () => ipcRenderer.invoke("app:updates"),
  openRelease: () => ipcRenderer.invoke("app:release"),
  openPath(targetPath) {
    return ipcRenderer.invoke("system:openPath", targetPath);
  },
  notify(payload) {
    return ipcRenderer.invoke("system:notify", payload);
  },
});
