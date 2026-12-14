import { app, BrowserWindow, Menu } from 'electron'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { registerMediaHandlers, watchClient } from './services/ipc.ts'

Menu.setApplicationMenu(null)

function createWindow () {
  const window = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 360,
    minHeight: 640,
    backgroundColor: '#101014',
    title: 'Descargar | yt-kit',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: join(
        fileURLToPath(new URL('.', import.meta.url)),
        'preload.cjs'
      ),
    }
  })

  watchClient(window.webContents)
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', (event, url) => {
    if (new URL(url).origin !== 'http://127.0.0.1:4321') event.preventDefault()
  })

  void window.loadURL('http://127.0.0.1:4321')
}

app.whenReady().then(() => {
  registerMediaHandlers()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
