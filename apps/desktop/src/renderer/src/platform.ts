import type { Platform } from '@app/platform'

export const electronPlatform: Platform = {
  name: 'electron',
  getAppVersion: () => window.desktop.getVersion(),
  updates: {
    check: (onDownload) => window.desktop.checkForUpdates(onDownload),
    restart: () => window.desktop.restartToUpdate(),
  },
  openExternal: (url) => window.desktop.openExternal(url),
  storage: {
    get: (key) => window.desktop.storeGet(key),
    set: (key, value) => window.desktop.storeSet(key, value),
  },
  secureStorage: {
    get: (key) => window.desktop.secureGet(key),
    set: (key, value) => window.desktop.secureSet(key, value),
    remove: (key) => window.desktop.secureRemove(key),
  },
}
