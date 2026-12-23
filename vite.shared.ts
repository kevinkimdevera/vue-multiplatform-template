import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url))

/**
 * Where the web app is hosted, without a trailing slash. The installed apps look for updates at
 * `<APP_URL>/updates/` and link to `<APP_URL>/download`. Empty (the default) turns both off.
 */
export const appUrl = (process.env.APP_URL ?? '').replace(/\/+$/, '')

/**
 * Inside a container Vite polls for changes: files synced or mounted into one don't always reach
 * its inotify watcher. On the host it watches as usual.
 */
export const devWatch = existsSync('/.dockerenv') ? { usePolling: true, interval: 300 } : undefined

/** What every shell's Vite shares: shadcn-vue's `@/` alias for the UI package, and one Tailwind setup. */
export const sharedConfig = {
  resolve: { alias: { '@': fromRoot('./packages/ui/src') } },
  css: { postcss: fromRoot('.') },
}
