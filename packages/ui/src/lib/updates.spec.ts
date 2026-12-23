import { describe, expect, it } from 'vitest'
import {
  compareVersions,
  formatSize,
  parseAndroidRelease,
  parseDesktopFeed,
  parseUpdateManifest,
  bundleUpdate,
  type UpdateManifest,
} from './updates'

const checksum = 'a'.repeat(64)
const manifest = (fields: Partial<UpdateManifest> = {}): UpdateManifest => ({
  version: '0.2.0',
  url: 'https://app.example.com/updates/mobile/0.2.0.zip',
  checksum,
  minNativeVersion: '1.0',
  ...fields,
})

describe('compareVersions', () => {
  it('compares each part as a number', () => {
    expect(compareVersions('1.10.0', '1.9.0')).toBe(1)
    expect(compareVersions('0.1.0', '0.2.0')).toBe(-1)
  })

  it('treats missing parts as zero', () => {
    expect(compareVersions('1.0', '1.0.0')).toBe(0)
    expect(compareVersions('1', '1.0.1')).toBe(-1)
  })

  it('ignores a pre-release tag', () => {
    expect(compareVersions('1.2.0-beta.1', '1.2.0')).toBe(0)
  })
})

describe('parseUpdateManifest', () => {
  it('reads a complete manifest', () => {
    expect(parseUpdateManifest(manifest())).toEqual(manifest())
  })

  it('refuses a missing field, plain HTTP or a malformed checksum', () => {
    expect(parseUpdateManifest({ ...manifest(), version: '' })).toBeNull()
    expect(
      parseUpdateManifest(manifest({ url: 'http://app.example.com/updates/mobile/0.2.0.zip' })),
    ).toBeNull()
    expect(parseUpdateManifest(manifest({ checksum: 'abc' }))).toBeNull()
    expect(parseUpdateManifest('not json')).toBeNull()
    expect(parseUpdateManifest(null)).toBeNull()
  })
})

describe('bundleUpdate', () => {
  it('downloads a newer bundle the native app can run', () => {
    expect(bundleUpdate(manifest(), '0.1.0', '1.0')).toBe('download')
  })

  it('skips the bundle that is already running, or an older one', () => {
    expect(bundleUpdate(manifest(), '0.2.0', '1.0')).toBe('none')
    expect(bundleUpdate(manifest(), '0.3.0', '1.0')).toBe('none')
  })

  it('waits for a new APK when the bundle needs a newer native app', () => {
    expect(bundleUpdate(manifest({ minNativeVersion: '1.1' }), '0.1.0', '1.0')).toBe(
      'needs-new-app',
    )
  })

  it('says nothing of a new APK when the bundle is not newer', () => {
    expect(bundleUpdate(manifest({ minNativeVersion: '1.1' }), '0.2.0', '1.0')).toBe('none')
  })
})

describe('parseDesktopFeed', () => {
  const feed = `version: 0.2.0
files:
  - url: my-app-0.2.0-linux-x86_64.AppImage
    sha512: abc==
    size: 126429198
    blockMapSize: 133154
  - url: my-app-0.2.0-linux-amd64.deb
    sha512: def==
    size: 101855528
path: my-app-0.2.0-linux-x86_64.AppImage
releaseDate: '2026-11-06T11:45:39.431Z'
`

  it('reads the version and each file with its size', () => {
    expect(parseDesktopFeed(feed, '/updates/desktop/')).toEqual({
      version: '0.2.0',
      files: [
        {
          name: 'my-app-0.2.0-linux-x86_64.AppImage',
          url: '/updates/desktop/my-app-0.2.0-linux-x86_64.AppImage',
          size: 126429198,
        },
        {
          name: 'my-app-0.2.0-linux-amd64.deb',
          url: '/updates/desktop/my-app-0.2.0-linux-amd64.deb',
          size: 101855528,
        },
      ],
    })
  })

  it('refuses a feed with no version or files, such as a 404 page', () => {
    expect(parseDesktopFeed('<html>Not found</html>', '/updates/desktop')).toBeNull()
    expect(parseDesktopFeed('version: 0.2.0\nfiles: []\n', '/updates/desktop')).toBeNull()
  })
})

describe('parseAndroidRelease', () => {
  it('reads the APK', () => {
    expect(
      parseAndroidRelease({
        version: '1.1',
        url: 'https://app.example.com/updates/android/my-app-1.1.apk',
        size: 5_133_167,
      }),
    ).toEqual({
      version: '1.1',
      files: [
        {
          name: 'my-app-1.1.apk',
          url: 'https://app.example.com/updates/android/my-app-1.1.apk',
          size: 5_133_167,
        },
      ],
    })
  })

  it('refuses plain HTTP or a missing field', () => {
    expect(parseAndroidRelease({ version: '1.1', url: 'http://x/my-app.apk', size: 1 })).toBeNull()
    expect(parseAndroidRelease({ version: '1.1', size: 1 })).toBeNull()
  })
})

describe('formatSize', () => {
  it('rounds large files to whole megabytes and small ones to one decimal', () => {
    expect(formatSize(101_855_528)).toBe('102 MB')
    expect(formatSize(5_133_167)).toBe('5.1 MB')
  })
})
