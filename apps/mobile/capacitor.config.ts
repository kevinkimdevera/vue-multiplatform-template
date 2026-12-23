import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.example.vuemultiplatform',
  appName: 'Vue Multiplatform',
  webDir: 'dist',
  // For live reload use `pnpm dev:android` / `pnpm dev:ios` instead of setting server.url here.
  plugins: {
    // Live updates from your own server, checked by src/updates.ts. Manual mode, and every
    // address the plugin would otherwise call at Capgo (checks, channels, crash and usage stats)
    // is empty, which turns that call off.
    CapacitorUpdater: {
      autoUpdate: false,
      updateUrl: '',
      channelUrl: '',
      statsUrl: '',
      shakeMenu: false,
    },
  },
}

export default config
