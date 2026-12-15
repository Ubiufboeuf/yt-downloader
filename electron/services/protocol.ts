import { app, net, protocol } from 'electron'
import { join, resolve, relative, isAbsolute, sep } from 'node:path'
import { realpath, stat } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { isTrustedFrontend } from './frontend.ts'

function isInsideDirectory (directory: string, file: string): boolean {
  const path = relative(directory, file)

  return path !== '..' &&
    !path.startsWith(`..${sep}`) &&
    !isAbsolute(path)
}

export function registerFrontendProtocol () {
  protocol.handle('app', async request => {
    if (!isTrustedFrontend(request.url)) {
      return new Response('Forbidden', { status: 403 })
    }

    try {
      const directory = await realpath(join(app.getAppPath(), 'dist'))
      const url = new URL(request.url)
      const pathname = decodeURIComponent(url.pathname)
      const file = resolve(directory, pathname === '/' ? 'index.html' : `.${pathname}`)

      if (!isInsideDirectory(directory, file)) {
        return new Response('Forbidden', { status: 403 })
      }

      const realFile = await realpath(file)

      if (!isInsideDirectory(directory, realFile)) {
        return new Response('Forbidden', { status: 403 })
      }

      if (!(await stat(realFile)).isFile()) {
        return new Response('Not found', { status: 404 })
      }

      return await net.fetch(pathToFileURL(realFile).href)
    } catch {
      return new Response('Not found', { status: 404 })
    }
  })
}
