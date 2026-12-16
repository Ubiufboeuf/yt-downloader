import { contextBridge, ipcRenderer } from 'electron'
import { IPC } from '../shared/ipc.ts'
import type { ElectronAPI, DownloadProgress } from '../shared/ipc.ts'

const api: ElectronAPI = {
  getDownloadsPath: () => ipcRenderer.invoke(IPC.downloadsPath),
  analyze: url => ipcRenderer.invoke(IPC.analyze, url),
  download: request => ipcRenderer.invoke(IPC.download, request),
  cancelDownload: jobId => ipcRenderer.invoke(IPC.cancel, jobId),
  onDownloadProgress: callback => {
    function listener (_event: Electron.IpcRendererEvent, progress: DownloadProgress) {
      callback(progress)
    }
    ipcRenderer.on(IPC.progress, listener)
    return () => ipcRenderer.removeListener(IPC.progress, listener)
  },
  getBrowserSession: () => ipcRenderer.invoke(IPC.getBrowserSession),
  saveBrowserSession: session => ipcRenderer.invoke(IPC.saveBrowserSession, session),
  getDefaultBrowser: () => ipcRenderer.invoke(IPC.getDefaultBrowser),
  openDownloads: () => ipcRenderer.invoke(IPC.openDownloads)
}

contextBridge.exposeInMainWorld('api', api)
