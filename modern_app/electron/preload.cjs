const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('itchy', {
  runWorker(command, payload, onEvent) {
    const listener = (_event, message) => {
      if (typeof onEvent === 'function') onEvent(message);
    };
    ipcRenderer.on('worker:event', listener);
    return ipcRenderer.invoke('worker:run', command, payload)
      .catch((error) => {
        const raw = String(error?.message || error || '');
        const message = raw.replace(/^Error invoking remote method 'worker:run': Error:\s*/i, '');
        throw new Error(message || 'Worker islemi basarisiz oldu.');
      })
      .finally(() => {
        ipcRenderer.removeListener('worker:event', listener);
      });
  },
  openPath(targetPath) {
    return ipcRenderer.invoke('system:openPath', targetPath);
  },
  notify(payload) {
    return ipcRenderer.invoke('system:notify', payload);
  },
});
