import { app, BrowserWindow, Menu, ipcMain } from 'electron'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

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

  void window.loadURL('http://127.0.0.1:4321')
}

app.whenReady().then(() => {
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

ipcMain.handle('get-downloads-path', () => {
  return app.getPath('downloads')
})