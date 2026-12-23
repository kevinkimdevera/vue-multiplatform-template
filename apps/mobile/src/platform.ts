import { App as CapApp } from '@capacitor/app'
import { Browser } from '@capacitor/browser'
import { Capacitor } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'
import { SecureStorage } from '@aparajita/capacitor-secure-storage'
import type { Platform, SecureStorage as PlatformSecureStorage } from '@app/platform'
import { mobileUpdates } from './updates'

const nativeName = Capacitor.getPlatform()

/**
 * Installed apps built with an APP_URL: live reload already has the newest code, and a browser has
 * no bundle to replace.
 */
export const canUpdate =
  Capacitor.isNativePlatform() && !import.meta.env.DEV && __APP_URL__.startsWith('https://')

/**
 * The Android Keystore (an AES key that never leaves the device) and iOS's keychain. A backup
 * restored to another phone brings the data without the key: it reads as nothing.
 */
const keystore: PlatformSecureStorage = {
  async get(key) {
    try {
      return await SecureStorage.getItem(key)
    } catch {
      return null
    }
  },
  async set(key, value) {
    await SecureStorage.setItem(key, value)
  },
  async remove(key) {
    await SecureStorage.removeItem(key)
  },
}

export const capacitorPlatform: Platform = {
  // Falls back to 'web' when the mobile shell is opened in a desktop browser during dev.
  name: nativeName === 'ios' || nativeName === 'android' ? nativeName : 'web',
  // The web code's version: live updates replace it without a new native app (src/updates.ts).
  bundleVersion: Capacitor.isNativePlatform() ? __APP_VERSION__ : undefined,
  updates: canUpdate ? mobileUpdates(`${__APP_URL__}/updates`) : undefined,
  downloadUrl: canUpdate ? `${__APP_URL__}/download` : undefined,
  async getAppVersion() {
    if (!Capacitor.isNativePlatform()) return 'dev'
    return (await CapApp.getInfo()).version
  },
  async openExternal(url) {
    await Browser.open({ url })
  },
  storage: {
    async get(key) {
      return (await Preferences.get({ key })).value
    },
    async set(key, value) {
      await Preferences.set({ key, value })
    },
  },
  // On a phone only: a desktop browser (`pnpm dev:mobile`) has no keystore.
  secureStorage: Capacitor.isNativePlatform() ? keystore : undefined,
}
