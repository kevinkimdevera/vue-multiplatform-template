import type { UpdateStatus } from '@app/platform'

/** API exposed by the preload script on `window.desktop`. */
export interface DesktopApi {
  getVersion(): Promise<string>
  openExternal(url: string): Promise<void>
  storeGet(key: string): Promise<string | null>
  storeSet(key: string, value: string): Promise<void>
  /** Secrets, encrypted by the system's keyring (main process: safeStorage). */
  secureGet(key: string): Promise<string | null>
  /** Fails when the system has no keyring to encrypt with. */
  secureSet(key: string, value: string): Promise<void>
  secureRemove(key: string): Promise<void>
  /** Checks for a new version and downloads it, calling `onDownload` as the download starts. */
  checkForUpdates(onDownload?: (version: string) => void): Promise<UpdateStatus>
  /** Quits, installs the downloaded version and opens it. */
  restartToUpdate(): Promise<void>
}
