import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { DESKTOP_BROWSERS } from '../constants/browsers.ts'
import type { Browser } from '../../shared/browser-session.ts'

const exec = promisify(execFile)

export async function getDefaultBrowser (): Promise<Browser | null> {
  if (process.platform !== 'linux') return null

  try {
    const { stdout } = await exec(
      'xdg-settings',
      ['get', 'default-web-browser'],
      { timeout: 2000 }
    )

    const desktop = stdout.trim()

    if (!Object.hasOwn(DESKTOP_BROWSERS, desktop)) return null

    return DESKTOP_BROWSERS[desktop] ?? null
  } catch {
    return null
  }
}
