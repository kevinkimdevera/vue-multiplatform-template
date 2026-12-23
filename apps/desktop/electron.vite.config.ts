import { defineConfig } from 'electron-vite'
import vue from '@vitejs/plugin-vue'
import { sharedConfig } from '../../vite.shared.ts'

export default defineConfig({
  main: {},
  preload: {},
  renderer: {
    ...sharedConfig,
    plugins: [vue()],
  },
})
