/**
 * Builds a release of the installed shells, and the files the web app's server offers them at
 * <APP_URL>/updates/ (apps/web/nginx.conf):
 *
 * - desktop/: the Linux installers, and latest-linux*.yml that installed apps read (electron-updater);
 * - mobile/:  the web bundle as <version>.zip, and latest.json that installed apps read (Capgo's
 *             updater, src/updates.ts in apps/mobile);
 * - android/: the APK, and latest.json that the web app's download page reads (/download).
 *
 * Usage, from the repo root:
 *   APP_URL=https://app.example.com node scripts/release.ts <desktop|mobile|android|all>
 *   … android --debug   # a debug-signed APK to test with: written beside Gradle's output, and
 *                       # nothing goes to updates/android or the server
 *
 * Raise the version first: apps/desktop/package.json for desktop, apps/mobile/package.json for the
 * mobile bundle, versionName and versionCode in apps/mobile/android/app/build.gradle for the APK.
 * Files go to ./updates (git-ignored). With APP_UPDATES_RSYNC=host:path they are
 * also copied to the server, the manifests last, so no app reads one before its files are there.
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { crc32, deflateRawSync } from 'node:zlib'

const target = process.argv[2]
const debug = process.argv.slice(3).includes('--debug')
if (!['desktop', 'mobile', 'android', 'all'].includes(target ?? '')) {
  console.error('Usage: APP_URL=https://… node scripts/release.ts <desktop|mobile|android|all>')
  process.exit(1)
}

const appUrl = process.env.APP_URL?.replace(/\/+$/, '')
if (!appUrl?.startsWith('https://')) {
  // Installed apps need HTTPS: Android refuses plain HTTP, and updates must not be tampered with.
  console.error('Set APP_URL to the HTTPS address the web app is hosted at.')
  process.exit(1)
}
const updatesUrl = `${appUrl}/updates`
const out = 'updates'
/** The APK's file name before its version, as electron-builder.yml's artifactName has it. */
const APK_NAME = 'vue-multiplatform'

const run = (command: string, args: string[], cwd = '.') =>
  execFileSync(command, args, {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, APP_URL: appUrl },
  })
const versionOf = (dir: string) =>
  JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as {
    version: string
    minNativeVersion?: string
  }

function releaseDesktop() {
  const dir = 'apps/desktop'
  const { version } = versionOf(dir)
  rmSync(join(dir, 'release'), { recursive: true, force: true })
  run('pnpm', ['--filter', '@app/desktop', 'build'])
  // The feed's address goes into the build (resources/app-update.yml), so it is set here rather
  // than in electron-builder.yml: it depends on where you host.
  run(
    'pnpm',
    [
      'exec',
      'electron-builder',
      '--linux',
      '--publish',
      'never',
      '-c.publish.provider=generic',
      `-c.publish.url=${updatesUrl}/desktop`,
    ],
    dir,
  )
  const dest = join(out, 'desktop')
  mkdirSync(dest, { recursive: true })
  for (const file of readdirSync(join(dir, 'release'))) {
    if (/\.(AppImage|deb|tar\.gz|blockmap|yml)$/.test(file) && file !== 'builder-debug.yml') {
      cpSync(join(dir, 'release', file), join(dest, file))
    }
  }
  console.log(`Desktop ${version}: ${dest}/`)
}

async function releaseMobile() {
  const dir = 'apps/mobile'
  const { version, minNativeVersion } = versionOf(dir)
  if (!minNativeVersion) throw new Error('Set "minNativeVersion" in apps/mobile/package.json.')
  const dest = join(out, 'mobile')
  const zip = `${version}.zip`
  const zipPath = join(dest, zip)
  // A published zip is never rebuilt: phones that read its checksum would refuse the new one, and
  // then skip that version. A zip isn't reproducible either, since it stores each file's time.
  const built = existsSync(zipPath)
  if (!built && (await isPublished(`${updatesUrl}/mobile/${zip}`))) {
    throw new Error(
      `Bundle ${version} is already published, and this machine doesn't have its zip. ` +
        'Raise the version in apps/mobile/package.json.',
    )
  }

  run('pnpm', ['exec', 'vite', 'build'], dir)
  // The same bundle goes into the next APK built from the native project.
  run('pnpm', ['exec', 'cap', 'sync', 'android'], dir)

  mkdirSync(dest, { recursive: true })
  if (built) {
    console.log(
      `Bundle ${version} was released before: phones keep that zip. ` +
        'To ship new web code to them, raise the version in apps/mobile/package.json.',
    )
  } else {
    zipFolder(join(dir, 'dist'), zipPath)
  }
  const checksum = createHash('sha256').update(readFileSync(zipPath)).digest('hex')
  const manifest = { version, url: `${updatesUrl}/mobile/${zip}`, checksum, minNativeVersion }
  writeFileSync(join(dest, 'latest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(`Mobile bundle ${version} (needs native ${minNativeVersion}): ${dest}/`)
}

/**
 * Zips a folder with index.html at the zip's root, as the updater expects: as `zip -r -X`
 * would, written here so that a machine without zip can release.
 * Each entry keeps its file's time and mode and no other attributes; folders come before their
 * files, and sizes sit in each entry's header, so any unzip reads it front to back.
 */
function zipFolder(folder: string, path: string) {
  const entries: Buffer[] = []
  const directory: Buffer[] = []
  let offset = 0
  const add = (name: string, data: Buffer, mode: number, time: Date) => {
    const deflated = data.length > 0 ? deflateRawSync(data, { level: 9 }) : data
    const stored = deflated.length >= data.length
    const body = stored ? data : deflated
    const fileName = Buffer.from(name, 'utf8')
    // Both headers share these fields: version needed (2.0), UTF-8 names, method, time, sizes.
    const shared = Buffer.alloc(26)
    shared.writeUInt16LE(20, 0)
    shared.writeUInt16LE(0x0800, 2)
    shared.writeUInt16LE(stored ? 0 : 8, 4)
    shared.writeUInt16LE(
      (time.getHours() << 11) | (time.getMinutes() << 5) | (time.getSeconds() >> 1),
      6,
    )
    shared.writeUInt16LE(
      ((time.getFullYear() - 1980) << 9) | ((time.getMonth() + 1) << 5) | time.getDate(),
      8,
    )
    shared.writeUInt32LE(crc32(data), 10)
    shared.writeUInt32LE(body.length, 14)
    shared.writeUInt32LE(data.length, 18)
    shared.writeUInt16LE(fileName.length, 22)
    const local = Buffer.alloc(4)
    local.writeUInt32LE(0x04034b50, 0)
    entries.push(local, shared, fileName, body)
    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE((3 << 8) | 20, 4) // made on Unix, so the mode below counts
    shared.copy(central, 6)
    central.writeUInt32LE(((mode << 16) | (name.endsWith('/') ? 0x10 : 0)) >>> 0, 38)
    central.writeUInt32LE(offset, 42)
    directory.push(central, fileName)
    offset += 30 + fileName.length + body.length
  }
  const walk = (relative: string) => {
    for (const name of readdirSync(join(folder, relative)).sort()) {
      const path = join(relative, name)
      const stats = statSync(join(folder, path))
      if (stats.isDirectory()) {
        add(`${path}/`, Buffer.alloc(0), stats.mode, stats.mtime)
        walk(path)
      } else {
        add(path, readFileSync(join(folder, path)), stats.mode, stats.mtime)
      }
    }
  }
  walk('')
  const count = directory.length / 2
  const size = directory.reduce((total, part) => total + part.length, 0)
  if (count > 0xffff || offset + size > 0xffffffff) throw new Error('The bundle is too big to zip.')
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(count, 8)
  end.writeUInt16LE(count, 10)
  end.writeUInt32LE(size, 12)
  end.writeUInt32LE(offset, 16)
  writeFileSync(path, Buffer.concat([...entries, ...directory, end]))
}

/** Whether the update server already has this file. */
async function isPublished(url: string): Promise<boolean> {
  const response = await fetch(url, { method: 'HEAD' })
  if (response.status === 404) return false
  if (response.ok) return true
  throw new Error(
    `Couldn't tell whether ${url} is published: the server answered ${response.status}.`,
  )
}

/** Stops unless there is a release key to sign the APK with: checked before anything is built. */
function checkSigning() {
  const properties = 'apps/mobile/android/keystore.properties'
  if (!existsSync(properties)) {
    throw new Error(
      'No android/keystore.properties, so no release key to sign the APK with (docs/releases.md, "Signing ' +
        'the APK"). For an APK to test with, run this with --debug: it is never published.',
    )
  }
  checkKeystore(properties)
}

/** The keys build.gradle signs with; each must be set for a release-signed APK. */
const SIGNING_KEYS = ['storeFile', 'storePassword', 'keyAlias', 'keyPassword'] as const

/**
 * Stops unless android/keystore.properties has every key and its keystore exists, naming what's
 * missing. Gradle would otherwise build an unsigned APK, which no phone installs.
 */
function checkKeystore(path: string) {
  const values = new Map<string, string>()
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const match = /^\s*([^#!=:\s]+)\s*[=:]\s*(.*?)\s*$/.exec(line)
    if (match) values.set(match[1]!, match[2]!)
  }
  const missing = SIGNING_KEYS.filter((key) => !values.get(key))
  if (missing.length > 0) {
    throw new Error(
      `android/keystore.properties has no ${missing.join(', ')} (docs/releases.md, "Signing the APK").`,
    )
  }
  const store = values.get('storeFile')!.replace(/^~(?=$|\/)/, homedir())
  if (!existsSync(store)) throw new Error(`The keystore ${store} isn't there.`)
}

/**
 * The APK, with the bundle releaseMobile just synced into the native project, signed with the
 * release keystore (android/keystore.properties). Android only installs an update signed with the
 * same key as the installed app, so every APK people get must come from that keystore: without
 * it, this stops. `--debug` builds one signed with this machine's debug key, to test with, and
 * keeps it out of updates/ and off the server.
 */
function releaseAndroid() {
  const dir = 'apps/mobile/android'
  const gradle = readFileSync(join(dir, 'app', 'build.gradle'), 'utf8')
  const version = /versionName\s+"([^"]+)"/.exec(gradle)?.[1]
  if (!version) throw new Error('No versionName in apps/mobile/android/app/build.gradle.')

  if (debug) {
    run('./gradlew', ['assembleDebug', '--console=plain', '-q'], dir)
    const apk = join(dir, 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk')
    console.log(`Debug APK ${version}, to test with only: ${apk}`)
    return
  }

  run('./gradlew', ['assembleRelease', '--console=plain', '-q'], dir)

  const dest = join(out, 'android')
  mkdirSync(dest, { recursive: true })
  const apk = `${APK_NAME}-${version}.apk`
  const built = join(dir, 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk')
  cpSync(built, join(dest, apk))
  const { size } = statSync(join(dest, apk))
  const release = { version, url: `${updatesUrl}/android/${apk}`, size }
  writeFileSync(join(dest, 'latest.json'), `${JSON.stringify(release, null, 2)}\n`)
  console.log(`Android ${version}: ${dest}/`)
}

try {
  if ((target === 'android' || target === 'all') && !debug) checkSigning()
  if (target === 'desktop' || target === 'all') releaseDesktop()
  // The APK carries the bundle, so building one releases the bundle too.
  if (target === 'mobile' || target === 'android' || target === 'all') await releaseMobile()
  if (target === 'android' || target === 'all') releaseAndroid()
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
}

const remote = process.env.APP_UPDATES_RSYNC
if (remote && debug) {
  console.log('With --debug nothing is copied to the server.')
} else if (remote) {
  // Older zips and installers stay: an app may be halfway through downloading one.
  const manifests = [
    '--include=*/',
    '--include=latest*.yml',
    '--include=latest.json',
    '--exclude=*',
  ]
  run('rsync', ['-rt', '--exclude=latest*.yml', '--exclude=latest.json', `${out}/`, `${remote}/`])
  run('rsync', ['-rt', ...manifests, `${out}/`, `${remote}/`])
  console.log(`Copied to ${remote}`)
} else if (existsSync(out)) {
  console.log(
    `Copy ${out}/ to the folder the server offers at /updates/, or set APP_UPDATES_RSYNC.`,
  )
}
