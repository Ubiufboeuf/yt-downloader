export interface ElectronAPI {
  getDownloadsPath: () => Promise<string>
}

declare global {
  interface Window {
    api: ElectronAPI
  }
}