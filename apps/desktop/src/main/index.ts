import { app, BrowserWindow, ipcMain, safeStorage, shell } from 'electron'
import { autoUpdater } from 'electron-updater'
import { existsSync } from 'node:fs'
import { readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { UpdateStatus } from '@app/platform'

const storePath = () => join(app.getPath('userData'), 'store.json')
// Secrets, each encrypted by safeStorage; only the ciphertext reaches the disk.
const secureStorePath = () => join(app.getPath('userData'), 'secure.json')

async function readJson(path: string): Promise<Record<string, string>> {
  try {
    return JSON.parse(await readFile(path, 'utf8'))
  } catch {
    return {}
  }
}

const readStore = () => readJson(storePath())

let changes: Promise<unknown> = Promise.resolve()

/**
 * Runs each change to the store files one after another, in the order they came. Each reads a whole
 * file, changes it and writes it back; two at once would lose one of them (a token kept after
 * sign-out, or a new one dropped).
 */
function serially<T>(change: () => Promise<T>): Promise<T> {
  const result = changes.then(change)
  changes = result.catch(() => {})
  return result
}

/** Writes the whole file or nothing: a crash mid-write leaves the old file, not broken JSON. */
async function replaceFile(path: string, data: string, mode?: number) {
  const temp = `${path}.tmp`
  await writeFile(temp, data, { mode })
  await rename(temp, path)
}

/**
 * Whether the system can encrypt for the app: the keychain on macOS, DPAPI on Windows, the keyring
 * (GNOME Keyring, KWallet) on Linux. Without a keyring, Linux falls back to `basic_text`, a fixed
 * key anyone can know: no protection, so the app keeps its secrets in memory there instead.
 */
function canEncrypt(): boolean {
  if (!safeStorage.isEncryptionAvailable()) return false
  return process.platform !== 'linux' || safeStorage.getSelectedStorageBackend() !== 'basic_text'
}

const isString = (value: unknown): value is string => typeof value === 'string'

function isSafeExternalUrl(url: string) {
  try {
    return ['http:', 'https:'].includes(new URL(url).protocol)
  } catch {
    return false
  }
}

/**
 * The smallest page the window shrinks to. Below 768px wide the app turns into its phone layout
 * (the sidebar a drawer, dialogs bottom sheets, larger text), which is made for touch. 560px tall
 * still fits a 1366×768 laptop under its panel.
 */
const MIN_WIDTH = 768
const MIN_HEIGHT = 560

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 720,
    minWidth: MIN_WIDTH,
    minHeight: MIN_HEIGHT,
    // The sizes are the page's, not the window's with its frame: Windows' frame alone would put
    // the page under 768px.
    useContentSize: true,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      sandbox: true,
    },
  })

  win.once('ready-to-show', () => win.show())

  // Open target=_blank links in the system browser instead of a new Electron window.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isSafeExternalUrl(url)) void shell.openExternal(url)
    return { action: 'deny' }
  })

  if (process.env.ELECTRON_RENDERER_URL) {
    void win.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    void win.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

ipcMain.handle('app:version', () => app.getVersion())
ipcMain.handle('shell:openExternal', async (_event, url: string) => {
  if (isSafeExternalUrl(url)) await shell.openExternal(url)
})
ipcMain.handle('store:get', async (_event, key: string) => (await readStore())[key] ?? null)
ipcMain.handle('secure:get', async (_event, key: unknown) => {
  if (!isString(key) || !canEncrypt()) return null
  const sealed = (await readJson(secureStorePath()))[key]
  if (!sealed) return null
  try {
    return safeStorage.decryptString(Buffer.from(sealed, 'base64'))
  } catch {
    // Encrypted under another keyring or user: unreadable, as if there were none.
    return null
  }
})
ipcMain.handle('secure:set', (_event, key: unknown, value: unknown) =>
  serially(async () => {
    if (!isString(key) || !isString(value)) throw new Error('Secure storage takes strings')
    if (!canEncrypt()) throw new Error('No keyring to encrypt with')
    const store = await readJson(secureStorePath())
    store[key] = safeStorage.encryptString(value).toString('base64')
    // Readable by this user only, though it is ciphertext.
    await replaceFile(secureStorePath(), JSON.stringify(store), 0o600)
  }),
)
ipcMain.handle('secure:remove', (_event, key: unknown) =>
  serially(async () => {
    if (!isString(key)) return
    const store = await readJson(secureStorePath())
    if (!(key in store)) return
    delete store[key]
    await replaceFile(secureStorePath(), JSON.stringify(store), 0o600)
  }),
)
ipcMain.handle('store:set', (_event, key: string, value: string) =>
  serially(async () => {
    const store = await readStore()
    store[key] = value
    await replaceFile(storePath(), JSON.stringify(store, null, 2))
  }),
)

/** At most one check every 6 hours while the app stays open; it also checks at each start. */
const UPDATE_CHECK_EVERY_MS = 6 * 60 * 60 * 1000

/**
 * Whether this build can update: packaged, with the feed's address that scripts/release.ts puts
 * into it (`app-update.yml`). Builds from plain `dist:linux` have none.
 */
const canUpdate = () => app.isPackaged && existsSync(join(process.resourcesPath, 'app-update.yml'))

/** The version downloaded and waiting for a restart, by either kind of check. */
let downloadedVersion: string | null = null
autoUpdater.on('update-downloaded', (info) => {
  downloadedVersion = info.version
})

/**
 * New versions from your own server (`<APP_URL>/updates/desktop/`, set when the release is built:
 * scripts/release.ts). electron-updater downloads one in the background, says so in a system
 * notification, and installs it when the app quits.
 */
function keepUpdated() {
  if (!canUpdate()) return
  const check = () =>
    autoUpdater.checkForUpdatesAndNotify().catch((error: unknown) => {
      // Offline, or the server is down: the app keeps running as it is.
      console.warn('Update check failed', error)
    })
  void check()
  setInterval(() => void check(), UPDATE_CHECK_EVERY_MS)
}

// Settings > About's "Check for updates". electron-updater shares one check and one download
// between callers, so this and the background check never download a version twice.
ipcMain.handle('updates:check', async (event): Promise<UpdateStatus> => {
  if (!canUpdate()) return { state: 'unavailable' }
  if (downloadedVersion) return { state: 'ready', version: downloadedVersion }
  const result = await autoUpdater.checkForUpdates()
  if (!result?.isUpdateAvailable) return { state: 'up-to-date' }
  const { version } = result.updateInfo
  event.sender.send('updates:downloading', version)
  await result.downloadPromise
  return { state: 'ready', version: downloadedVersion ?? version }
})
ipcMain.handle('updates:restart', () => {
  // Not silent, so the .deb can ask for the password; then the app opens again.
  if (downloadedVersion) autoUpdater.quitAndInstall(false, true)
})

app.whenReady().then(() => {
  createWindow()
  keepUpdated()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
