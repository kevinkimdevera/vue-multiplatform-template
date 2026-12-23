import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { appUrl, sharedConfig } from '../../vite.shared.ts'
import pkg from './package.json' with { type: 'json' }

export default defineConfig({
  ...sharedConfig,
  plugins: [vue()],
  define: {
    // Where live updates and the download page are; empty turns them off.
    __APP_URL__: JSON.stringify(appUrl),
    // Live updates compare it with the update server's latest.json (src/updates.ts).
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  // Capacitor serves files from the app bundle, so use relative asset paths.
  base: './',
  server: {
    // The native projects contain copies of the built app; don't watch or reload on them.
    watch: { ignored: ['**/android/**', '**/ios/**'] },
  },
  optimizeDeps: {
    entries: ['index.html'],
  },
})
