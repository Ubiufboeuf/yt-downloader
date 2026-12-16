import { app, ipcMain, shell } from 'electron'
import { mkdir } from 'node:fs/promises'
import type { IpcMainInvokeEvent, WebContents } from 'electron'
import { randomUUID } from 'node:crypto'
import { IPC } from '../../shared/ipc.ts'
import type { DownloadRequest } from '../../shared/ipc.ts'
import { canDownload } from '../../src/services/download.ts'
import { analyzeMedia } from './analyze.ts'
import { downloadMedia } from './download.ts'
import type { AnalysisSession, DownloadJob } from '../types/session.ts'
import { isTrustedFrontend } from './frontend.ts'
import { readBrowserSession, saveBrowserSession, resolveBrowserSession } from './browser-session.ts'
import { getDefaultBrowser } from './default-browser.ts'

const sessions = new Map<number, AnalysisSession>()
const analyses = new Map<number, AbortController>()
const jobs = new Map<number, DownloadJob>()
const clients = new Set<number>()

function verifySender (event: IpcMainInvokeEvent) {
  const frame = event.senderFrame

  if (!clients.has(event.sender.id)) {
    throw new Error('Cliente IPC no autorizado.')
  }

  if (!frame || frame.parent !== null) {
    throw new Error('Frame IPC no autorizado.')
  }

  if (!isTrustedFrontend(frame.url)) {
    throw new Error('Origen IPC no autorizado.')
  }
}
export function watchClient (contents: WebContents) {
  const id = contents.id
  clients.add(id)
  contents.once('destroyed', () => {
    analyses.get(id)?.abort()
    jobs.get(id)?.controller.abort()
    analyses.delete(id)
    sessions.delete(id)
    jobs.delete(id)
    clients.delete(id)
  })
}

export function registerMediaHandlers () {
  ipcMain.handle(IPC.downloadsPath, event => {
    verifySender(event)
    return app.getPath('downloads')
  })

  ipcMain.handle(IPC.analyze, async (event, input: string) => {
    verifySender(event)
    const id = event.sender.id
    analyses.get(id)?.abort()
    sessions.delete(id)
    const controller = new AbortController()
    analyses.set(id, controller)
    try {
      const browser = await resolveBrowserSession(app.getPath('userData'))
      const result = await analyzeMedia(input, controller.signal, browser)

      if (controller.signal.aborted || !clients.has(id)) {
        throw new Error('Análisis cancelado.')
      }

      const session = {
        id: randomUUID(),
        browser,
        ...result
      }

      sessions.set(id, session)

      return {
        id: session.id,
        url: session.url,
        media: session.media,
        downloadContext: {
          browser: session.browser,
          directory: app.getPath('downloads'),
          homeDirectory: app.getPath('home')
        }
      }
    } finally {
      if (analyses.get(id) === controller) analyses.delete(id)
    }
  })

  ipcMain.handle(IPC.download, async (event, request: DownloadRequest) => {
    verifySender(event)
    const sender = event.sender
    const id = sender.id
    const session = sessions.get(id)
    if (!request || !session || request.analysisId !== session.id) throw new Error('Vuelve a analizar el enlace.')
    if (typeof request.jobId !== 'string' || !canDownload(session.media, request.options)) throw new Error('Configuración no válida.')
    if (jobs.has(id)) throw new Error('Ya hay una descarga activa.')
    const controller = new AbortController()
    jobs.set(id, { id: request.jobId, controller })
    try {
      const browser = await resolveBrowserSession(app.getPath('userData'))

      if (browser !== session.browser) {
        throw new Error('La configuración de sesión ha cambiado. Vuelve a analizar el enlace.')
      }

      return await downloadMedia(session.url, session.media, request.options, app.getPath('downloads'), controller.signal, browser, (percent, message) => {
        if (!sender.isDestroyed()) {
          sender.send(IPC.progress, {
            jobId: request.jobId,
            percent,
            message
          })
        }
      })
    } finally {
      jobs.delete(id)
    }
  })

  ipcMain.handle(IPC.cancel, (event, jobId: string) => {
    verifySender(event)
    const job = jobs.get(event.sender.id)
    if (job?.id === jobId) job.controller.abort()
  })

  ipcMain.handle(IPC.getBrowserSession, event => {
    verifySender(event)

    return readBrowserSession(app.getPath('userData'))
  })

  ipcMain.handle(IPC.saveBrowserSession, (event, session: unknown) => {
    verifySender(event)

    return saveBrowserSession(app.getPath('userData'), session)
  })

  ipcMain.handle(IPC.getDefaultBrowser, event => {
    verifySender(event)

    return getDefaultBrowser()
  })

  ipcMain.handle(IPC.openDownloads, async event => {
    verifySender(event)

    const directory = app.getPath('downloads')

    await mkdir(directory, { recursive: true })

    const error = await shell.openPath(directory)

    if (error) throw new Error(error)
  })
}
