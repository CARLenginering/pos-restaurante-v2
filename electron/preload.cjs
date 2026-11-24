const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  printRaw: (printerName, bytes) =>
    ipcRenderer.invoke('print-raw', { printerName, bytes }),
  getPrinters: () => ipcRenderer.invoke('get-printers'),
  openDrawer: (printerName) => ipcRenderer.invoke('open-cash-drawer', { printerName }),
})