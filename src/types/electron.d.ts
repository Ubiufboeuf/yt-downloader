import type { ElectronAPI } from '../../shared/ipc.ts'

export type { ElectronAPI }

declare global {
  interface Window {
    api?: ElectronAPI
  }
}
