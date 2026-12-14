import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  getDownloadsPath: () => ipcRenderer.invoke('get-downloads-path')
})