import { app, BrowserWindow, Menu, protocol } from 'electron'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { registerMediaHandlers, watchClient } from './services/ipc.ts'
import { IS_DEV, FRONTEND_URL } from './constants/frontend.ts'
import { isTrustedFrontend } from './services/frontend.ts'
import { registerFrontendProtocol } from './services/protocol.ts'

app.setName('Descargar')
app.setPath('userData', join(app.getPath('appData'), 'descargar'))

if (process.platform === 'linux') {
  app.setDesktopName('yt-downloader.desktop')
}

Menu.setApplicationMenu(null)

function createWindow () {
  const window = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 360,
    minHeight: 320,
    backgroundColor: '#101014',
    title: 'Descargar',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: join(
        fileURLToPath(new URL('.', import.meta.url)),
        'preload.cjs'
      )
    }
  })

  watchClient(window.webContents)
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  window.webContents.on('will-navigate', (event, url) => {
    if (!isTrustedFrontend(url)) {
      event.preventDefault()
    }
  })

  window.once('ready-to-show', () => {
    window.show()
  })
  
  void window.loadURL(FRONTEND_URL)
}

if (!IS_DEV) {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: 'app',
      privileges: {
        standard: true,
        secure: true,
        supportFetchAPI: true
      }
    }
  ])
}

app.whenReady().then(() => {
  if (!IS_DEV) {
    registerFrontendProtocol()
  }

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
