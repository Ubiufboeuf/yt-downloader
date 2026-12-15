import { readFile, writeFile, rename, rm, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { BROWSERS } from '../../shared/browser-session.ts'
import type { BrowserSession } from '../../shared/browser-session.ts'
import { getDefaultBrowser } from './default-browser.ts'

const FILE_NAME = 'browser-session.json'

function normalizeSession (value: unknown): BrowserSession | null {
  if (typeof value !== 'object' || value === null || !('mode' in value)) return null

  if (value.mode === 'none') return { mode: 'none' }
  if (value.mode === 'default') return { mode: 'default' }
  if (value.mode !== 'custom' || !('browser' in value)) return null

  const browser = BROWSERS.find(browser => browser === value.browser)
  if (!browser) return null

  if (!('profile' in value) || value.profile === undefined) {
    return { mode: 'custom', browser }
  }

  if (typeof value.profile !== 'string') return null

  const profile = value.profile.trim()

  if (!profile || profile.length > 100) return null

  for (const character of profile) {
    if (character === ':' || character === '/' || character === '\\') {
      return null
    }

    if (character.charCodeAt(0) < 32) {
      return null
    }
  }

  return { mode: 'custom', browser, profile }
}

export async function readBrowserSession (directory: string): Promise<BrowserSession> {
  try {
    const content = await readFile(join(directory, FILE_NAME), 'utf8')

    return normalizeSession(JSON.parse(content)) ?? { mode: 'none' }
  } catch (error) {
    if (error instanceof SyntaxError || (error as NodeJS.ErrnoException).code === 'ENOENT') {
      return { mode: 'none' }
    }

    throw error
  }
}

export async function saveBrowserSession (directory: string, value: unknown): Promise<BrowserSession> {
  const session = normalizeSession(value)

  if (!session) {
    throw new Error('Configuración de sesión no válida.')
  }

  const path = join(directory, FILE_NAME)
  const temporaryPath = `${path}.${randomUUID()}.tmp`

  try {
    await mkdir(directory, { recursive: true })
    await writeFile(temporaryPath, JSON.stringify(session, null, 2), { mode: 0o600 })
    await rename(temporaryPath, path)
  } finally {
    await rm(temporaryPath, { force: true })
  }

  return session
}

export async function resolveBrowserSession (directory: string): Promise<string | null> {
  const session = await readBrowserSession(directory)

  if (session.mode === 'none') return null

  if (session.mode === 'default') {
    const browser = await getDefaultBrowser()

    if (!browser) {
      throw new Error('No se pudo detectar el navegador predeterminado.')
    }

    return browser
  }

  return session.profile
    ? `${session.browser}:${session.profile}`
    : session.browser
}

export function getBrowserSessionArgs (browser: string | null): string[] {
  if (!browser) return []

  return ['--cookies-from-browser', browser]
}
