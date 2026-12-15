export const BROWSERS = [
  'brave',
  'chrome',
  'chromium',
  'edge',
  'firefox',
  'opera',
  'safari',
  'vivaldi',
  'whale'
] as const

export type Browser = typeof BROWSERS[number]

export type BrowserSession =
  | { mode: 'none' }
  | { mode: 'default' }
  | { mode: 'custom'; browser: Browser; profile?: string }
