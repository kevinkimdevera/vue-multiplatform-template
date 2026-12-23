export type ThemeChoice = 'system' | 'light' | 'dark'

export const THEME_CHOICES: readonly ThemeChoice[] = ['system', 'light', 'dark']

let current: ThemeChoice = 'system'

/** Sets `dark` on <html> for the choice; shadcn-vue's tokens follow it. */
export function applyTheme(choice: ThemeChoice): void {
  current = choice
  const dark =
    choice === 'dark' ||
    (choice === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
}

/** Follows the system until a saved choice is applied, and keeps following it on 'system'. */
export function followSystemTheme(): void {
  applyTheme(current)
  window
    .matchMedia('(prefers-color-scheme: dark)')
    .addEventListener('change', () => applyTheme(current))
}
