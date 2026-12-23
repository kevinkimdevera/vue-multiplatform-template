/**
 * The mobile shell's live updates (apps/mobile/src/updates.ts): the manifest your server
 * publishes at `<APP_URL>/updates/mobile/latest.json`, written by `scripts/release.ts`.
 */
export type UpdateManifest = {
  /** The web bundle's version: apps/mobile/package.json's `version` when it was released. */
  version: string
  /** Where the bundle's zip is. */
  url: string
  /** The zip's SHA-256, in hex; the plugin checks the download against it. */
  checksum: string
  /** The oldest native app (Android's versionName) that has every plugin this bundle uses. */
  minNativeVersion: string
}

/**
 * Compares dotted versions part by part as numbers, so 1.10 is after 1.9 and 1.0 equals 1.0.0.
 * Anything after a `-` (a pre-release tag) is ignored.
 */
export function compareVersions(a: string, b: string): number {
  const parts = (version: string) =>
    version
      .split('-')[0]!
      .split('.')
      .map((part) => Number.parseInt(part, 10) || 0)
  const left = parts(a)
  const right = parts(b)
  for (let index = 0; index < Math.max(left.length, right.length); index++) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0)
    if (difference !== 0) return Math.sign(difference)
  }
  return 0
}

/** The manifest, or null when it isn't one: a half-written or foreign file is never installed. */
export function parseUpdateManifest(value: unknown): UpdateManifest | null {
  if (typeof value !== 'object' || value === null) return null
  const { version, url, checksum, minNativeVersion } = value as Record<string, unknown>
  const fields = [version, url, checksum, minNativeVersion]
  if (!fields.every((field) => typeof field === 'string' && field.length > 0)) return null
  if (!/^https:\/\//.test(url as string) || !/^[0-9a-f]{64}$/.test(checksum as string)) return null
  return { version, url, checksum, minNativeVersion } as UpdateManifest
}

/**
 * What to do with the manifest's bundle: nothing when it isn't newer than the one running,
 * download it when the installed native app has the plugins it needs, and otherwise wait for a
 * new APK.
 */
export function bundleUpdate(
  manifest: UpdateManifest,
  running: string,
  native: string,
): 'none' | 'download' | 'needs-new-app' {
  if (compareVersions(manifest.version, running) <= 0) return 'none'
  return compareVersions(native, manifest.minNativeVersion) >= 0 ? 'download' : 'needs-new-app'
}

/** One file a release offers for download. */
export type ReleaseFile = { name: string; url: string; size: number }

/** What the download page offers for one platform: its newest version and files. */
export type Release = { version: string; files: ReleaseFile[] }

/**
 * Reads electron-builder's update feed (`latest-linux.yml`): its version, and each file's name and
 * size. Only those keys are read, which keeps a YAML parser out of the app. Files are resolved
 * against `base`, the feed's folder.
 */
export function parseDesktopFeed(text: string, base: string): Release | null {
  const version = /^version:\s*['"]?([^'"\s]+)/m.exec(text)?.[1]
  if (!version) return null
  const files: ReleaseFile[] = []
  for (const match of text.matchAll(
    /^\s*-\s*url:\s*['"]?([^'"\s]+)['"]?\s*$([\s\S]*?)(?=^\s*-\s*url:|^\S)/gm,
  )) {
    const name = match[1]!
    const size = Number(/^\s*size:\s*(\d+)/m.exec(match[2] ?? '')?.[1] ?? 0)
    files.push({ name, url: `${base.replace(/\/+$/, '')}/${encodeURIComponent(name)}`, size })
  }
  return files.length > 0 ? { version, files } : null
}

/** Reads the Android release's `latest.json` (scripts/release.ts): its APK, as one file. */
export function parseAndroidRelease(value: unknown): Release | null {
  if (typeof value !== 'object' || value === null) return null
  const { version, url, size } = value as Record<string, unknown>
  if (typeof version !== 'string' || typeof url !== 'string' || typeof size !== 'number')
    return null
  if (!/^https:\/\//.test(url)) return null
  return { version, files: [{ name: url.split('/').pop()!, url, size }] }
}

/** A file size as people read it: 98 MB, 5.1 MB. */
export function formatSize(bytes: number): string {
  const mb = bytes / 1_000_000
  return `${mb >= 10 ? Math.round(mb) : mb.toFixed(1)} MB`
}
