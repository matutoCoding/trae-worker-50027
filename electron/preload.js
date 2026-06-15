const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  saveTemplate: (data) => ipcRenderer.invoke('save-template', data),
  loadTemplate: () => ipcRenderer.invoke('load-template'),
  importManuscript: () => ipcRenderer.invoke('import-manuscript')
})
