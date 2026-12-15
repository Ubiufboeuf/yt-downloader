import { FRONTEND_URL } from '../constants/frontend.ts'

export function isTrustedFrontend (url: string): boolean {
  try {
    const current = new URL(url)
    const expected = new URL(FRONTEND_URL)

    return current.protocol === expected.protocol &&
      current.host === expected.host
  } catch {
    return false
  }
}
