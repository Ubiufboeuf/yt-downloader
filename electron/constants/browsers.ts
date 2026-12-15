import type { Browser } from '../../shared/browser-session.ts'

export const DESKTOP_BROWSERS: Record<string, Browser | undefined> = {
  'brave-browser.desktop': 'brave',
  'brave-browser-beta.desktop': 'brave',
  'com.brave.Browser.desktop': 'brave',
  'google-chrome.desktop': 'chrome',
  'google-chrome-stable.desktop': 'chrome',
  'chromium.desktop': 'chromium',
  'org.chromium.Chromium.desktop': 'chromium',
  'firefox.desktop': 'firefox',
  'firefox-esr.desktop': 'firefox',
  'org.mozilla.firefox.desktop': 'firefox',
  'microsoft-edge.desktop': 'edge',
  'microsoft-edge-stable.desktop': 'edge',
  'vivaldi.desktop': 'vivaldi',
  'vivaldi-stable.desktop': 'vivaldi',
  'opera.desktop': 'opera',
  'naver-whale.desktop': 'whale'
}
