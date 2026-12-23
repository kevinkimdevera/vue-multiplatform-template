import { inject, type App, type InjectionKey } from 'vue'

export type PlatformName = 'web' | 'ios' | 'android' | 'electron'

export interface PlatformStorage {
  get(key: string): Promise<string | null>
  set(key: string, value: string): Promise<void>
}

/**
 * Storage the operating system encrypts with a key only this app can use (Android's Keystore, iOS's
 * keychain, the desktop's keyring), for secrets such as a sign-in token. Never plain storage:
 * where the system can't encrypt, `set` fails, and the app keeps the secret in memory instead.
 */
export interface SecureStorage {
  /** The value, or null when there is none or it can no longer be read (a restored backup). */
  get(key: string): Promise<string | null>
  /** Fails where the system can't encrypt, such as Linux with no keyring. */
  set(key: string, value: string): Promise<void>
  remove(key: string): Promise<void>
}

/** What a check for updates found. */
export type UpdateStatus =
  | { state: 'up-to-date' }
  /** Downloaded: `restart()` starts it. */
  | { state: 'ready'; version: string }
  /** Android and iOS: the new web code needs a newer native app, from the download page. */
  | { state: 'needs-new-app'; version: string }
  /** Android and iOS: it started once on this device and rolled back, so it isn't tried again. */
  | { state: 'failed-to-start'; version: string }
  /** This build has nowhere to update from: a dev build, or one made without the update feed. */
  | { state: 'unavailable' }

/**
 * Checking for updates when someone asks (Settings > About). The installed apps also check on
 * their own; both take the same update, so a manual check never downloads it twice.
 */
export interface AppUpdates {
  /**
   * Checks now and downloads a newer version, calling `onDownload` before a download starts.
   * Rejects when the update server can't be reached or the download fails.
   */
  check(onDownload?: (version: string) => void): Promise<UpdateStatus>
  /** Closes the app and opens it on the downloaded version. */
  restart(): Promise<void>
}

/**
 * The contract every app shell (web / Capacitor / Electron) implements.
 * Shared UI code talks only to this interface, never to a runtime directly.
 */
export interface Platform {
  name: PlatformName
  /** The installed app's version: the package's, or on Android and iOS the native app's. */
  getAppVersion(): Promise<string>
  /**
   * Where the app's web code updates apart from the native app (Android and iOS live updates): the
   * running bundle's version, which Settings > About shows as the version.
   */
  bundleVersion?: string
  /** Absent in a browser: a deploy updates the web app. */
  updates?: AppUpdates
  /** Where people download a newer native app, when the shell knows it. */
  downloadUrl?: string
  openExternal(url: string): Promise<void>
  storage: PlatformStorage
  /** Absent in a browser, which has none: keep a web session in an httpOnly cookie. */
  secureStorage?: SecureStorage
}

export const PlatformKey: InjectionKey<Platform> = Symbol('platform')

export function platformPlugin(platform: Platform) {
  return {
    install(app: App) {
      app.provide(PlatformKey, platform)
    },
  }
}

export function usePlatform(): Platform {
  const platform = inject(PlatformKey)
  if (!platform) throw new Error('No platform provided. Did you call app.use(platformPlugin(...))?')
  return platform
}

/** Browser-backed storage; usable by any shell that has localStorage. */
export const localStorageAdapter: PlatformStorage = {
  async get(key) {
    return localStorage.getItem(key)
  },
  async set(key, value) {
    localStorage.setItem(key, value)
  },
}
