import { Info, Palette } from '@lucide/vue'

// One entry per Settings page, in the menu's order. The routes are in router/index.ts. The
// description is the line under each in the phone's list (SettingsMenuView).
export const SETTINGS_SECTIONS = [
  {
    name: 'settings-appearance',
    label: 'Appearance',
    description: 'Light or dark theme',
    icon: Palette,
  },
  {
    name: 'settings-about',
    label: 'About',
    description: 'Version and updates',
    icon: Info,
  },
] as const

/**
 * From this width the sections are a menu beside the page, and Settings opens on the first. Below it,
 * Settings is a list of the sections, each a page of its own.
 */
export const SETTINGS_WIDE_QUERY = '(min-width: 1024px)'
