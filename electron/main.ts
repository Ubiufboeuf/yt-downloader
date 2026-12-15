import { app, BrowserWindow, Menu } from 'electron'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { registerMediaHandlers, watchClient } from './services/ipc.ts'
import { FRONTEND_URL } from './constants/frontend.ts'
import { isTrustedFrontend } from './services/frontend.ts'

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
    if (!isTrustedFrontend(url)) {
      event.preventDefault()
    }
  })

  void window.loadURL(FRONTEND_URL)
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
