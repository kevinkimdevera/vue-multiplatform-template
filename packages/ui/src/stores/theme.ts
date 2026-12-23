import { ref } from 'vue'
import { defineStore } from 'pinia'
import { usePlatform } from '@app/platform'
import { applyTheme, THEME_CHOICES, type ThemeChoice } from '../lib/theme'

const THEME_KEY = 'theme'

/** Light, dark, or the system's: chosen in Settings → Appearance and kept on this device. */
export const useThemeStore = defineStore('theme', () => {
  const platform = usePlatform()
  const choice = ref<ThemeChoice>('system')

  /** Applies the choice saved on this device, if there is one. */
  async function load(): Promise<void> {
    const saved = await platform.storage.get(THEME_KEY).catch(() => null)
    if (THEME_CHOICES.includes(saved as ThemeChoice)) choose(saved as ThemeChoice, false)
  }

  function choose(next: ThemeChoice, save = true): void {
    choice.value = next
    applyTheme(next)
    if (save) void platform.storage.set(THEME_KEY, next).catch(() => {})
  }

  return { choice, load, choose }
})
