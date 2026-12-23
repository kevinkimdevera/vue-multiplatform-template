import { App } from '@capacitor/app'
import { Preferences } from '@capacitor/preferences'
import { CapacitorUpdater } from '@capgo/capacitor-updater'
import type { AppUpdates, UpdateStatus } from '@app/platform'
import { bundleUpdate, parseUpdateManifest } from '@app/ui'

/** At most one check an hour: the app is opened and resumed far more often than it updates. */
const CHECK_EVERY_MS = 60 * 60 * 1000

/** Versions that failed to start on this phone, so they aren't downloaded and tried again. */
const FAILED_KEY = 'update-failed'

/** When a check last read the manifest: a failed one doesn't hold back the next. */
let lastCheck = 0

/** The check under way: the background's and the button's share it, and its download. */
let inFlight: Promise<UpdateStatus> | null = null
let downloadingVersion: string | null = null
let onDownloadStart: ((version: string) => void) | undefined

/** The downloaded bundle `restart()` switches to. */
let readyBundleId: string | null = null

/**
 * Live updates of the app's web code from your own server (`<APP_URL>/updates/mobile/`), with
 * Capgo's updater in manual mode: nothing goes to Capgo (capacitor.config.ts). A newer bundle is
 * downloaded in the background and starts the next time the app is closed and opened; a bundle
 * that fails to start rolls back to the one before. Native changes still need a new APK.
 */
export function keepUpdated(updatesUrl: string) {
  // This bundle started: without it the plugin rolls back to the previous one after 10 seconds.
  void CapacitorUpdater.notifyAppReady().catch(() => {})
  void rememberFailedStart().then(() => checkInBackground(updatesUrl))
  void App.addListener('resume', () => void checkInBackground(updatesUrl))
}

/** Settings > About's "Check for updates": the same check, at any time, and a restart into it. */
export function mobileUpdates(updatesUrl: string): AppUpdates {
  return {
    check(onDownload) {
      if (onDownload) {
        onDownloadStart = onDownload
        if (downloadingVersion) onDownload(downloadingVersion)
      }
      return check(updatesUrl)
    },
    async restart() {
      // Starts the bundle now instead of at the next launch; it rolls back the same way if broken.
      if (readyBundleId) await CapacitorUpdater.set({ id: readyBundleId })
      else await CapacitorUpdater.reload()
    },
  }
}

async function checkInBackground(updatesUrl: string) {
  if (Date.now() - lastCheck < CHECK_EVERY_MS) return
  try {
    await check(updatesUrl)
  } catch (error) {
    // Offline, or the update server is down: the app keeps the bundle it has.
    console.warn('Update check failed', error)
  }
}

function check(updatesUrl: string): Promise<UpdateStatus> {
  inFlight ??= runCheck(updatesUrl).finally(() => {
    inFlight = null
    downloadingVersion = null
    onDownloadStart = undefined
  })
  return inFlight
}

async function runCheck(updatesUrl: string): Promise<UpdateStatus> {
  const response = await fetch(`${updatesUrl}/mobile/latest.json`, { cache: 'no-store' })
  if (!response.ok) throw new Error(`The update server answered ${response.status}`)
  const manifest = parseUpdateManifest(await response.json())
  if (!manifest) throw new Error('The update server sent no manifest')
  lastCheck = Date.now()

  const { native } = await CapacitorUpdater.current()
  const action = bundleUpdate(manifest, __APP_VERSION__, native)
  if (action === 'none') return { state: 'up-to-date' }
  if (action === 'needs-new-app') return { state: 'needs-new-app', version: manifest.version }
  if ((await failedVersions()).includes(manifest.version)) {
    return { state: 'failed-to-start', version: manifest.version }
  }

  // A finished download is `pending` until it has started once, then `success`: queue it again
  // rather than fetch it twice. Anything else for this version (a download that failed, or one a
  // killed app left `downloading`) is left behind: the plugin restarts an orphaned download itself.
  const { bundles } = await CapacitorUpdater.list()
  let bundle = bundles.find(
    (item) =>
      item.version === manifest.version && (item.status === 'pending' || item.status === 'success'),
  )
  if (!bundle) {
    downloadingVersion = manifest.version
    onDownloadStart?.(manifest.version)
    bundle = await CapacitorUpdater.download({
      url: manifest.url,
      version: manifest.version,
      checksum: manifest.checksum,
    })
  }
  await CapacitorUpdater.next({ id: bundle.id })
  readyBundleId = bundle.id
  return { state: 'ready', version: manifest.version }
}

/**
 * The plugin records a bundle that rolled back, once: kept here, so the next check doesn't
 * download it and break the next launch again. A newer release replaces it.
 */
async function rememberFailedStart() {
  try {
    const failed = await CapacitorUpdater.getFailedUpdate()
    const version = failed?.bundle.version
    if (!version) return
    const versions = await failedVersions()
    if (versions.includes(version)) return
    await Preferences.set({
      key: FAILED_KEY,
      value: JSON.stringify([...versions, version].slice(-10)),
    })
  } catch (error) {
    console.warn('Could not read the last failed update', error)
  }
}

async function failedVersions(): Promise<string[]> {
  try {
    const value = JSON.parse((await Preferences.get({ key: FAILED_KEY })).value ?? '[]')
    return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}
