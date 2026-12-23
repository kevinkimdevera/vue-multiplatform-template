import { createSharedApp } from '@app/ui'
import '@app/ui/styles.css'
import { webPlatform } from './platform'

createSharedApp({
  platform: webPlatform,
  historyMode: 'web',
  // The installed apps, from this server's /updates/ (scripts/release.ts).
  downloadPage: true,
}).mount('#app')
