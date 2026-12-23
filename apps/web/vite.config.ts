import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA, type ManifestOptions } from 'vite-plugin-pwa'
import { devWatch, sharedConfig } from '../../vite.shared.ts'
import manifest from './manifest.json' with { type: 'json' }
import pkg from './package.json' with { type: 'json' }

export default defineConfig({
  ...sharedConfig,
  define: {
    // From package.json, not npm_package_version, which only a pnpm script sets (Settings > About).
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  server: { watch: devWatch },
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['icon.svg', 'icons/apple-touch-icon.png'],
      // Edit manifest.json; the plugin emits it as manifest.webmanifest and links it in index.html.
      manifest: manifest as Partial<ManifestOptions>,
      // The installed apps' update files (/updates/) are never the app's index.html.
      workbox: {
        navigateFallbackDenylist: [/^\/updates\//],
      },
    }),
  ],
})
