import type { RouteLocationNormalized, RouteLocationRaw, Router } from 'vue-router'

/** What vue-router keeps in each history entry: the page before it and its own. */
export type HistoryEntry = { back?: string | null; current?: string } | null | undefined

const currentEntry = (): HistoryEntry =>
  typeof window === 'undefined' ? null : (window.history.state as HistoryEntry)

/**
 * Whether this navigation is Back or Forward (the browser's, or a phone's back button): the
 * history has already moved to `to` when the guards run, where a push or a replace moves it after.
 */
export function isHistoryMove(
  to: Pick<RouteLocationNormalized, 'fullPath'>,
  entry: HistoryEntry = currentEntry(),
): boolean {
  return entry?.current === to.fullPath
}

/** Whether the page before this one in the history is `path`. */
export function cameFrom(path: string, entry: HistoryEntry = currentEntry()): boolean {
  return entry?.back === path
}

/**
 * Goes up to `target`, as a page's back arrow does: back, when the page before is `target`, so the
 * history doesn't grow with each tap; otherwise in this page's place, so Back doesn't return here.
 */
export async function goUp(router: Router, target: RouteLocationRaw): Promise<void> {
  const { fullPath } = router.resolve(target)
  if (cameFrom(fullPath)) router.back()
  else await router.replace(fullPath)
}

// What a person closes before leaving a page: dialogs, drawers, sheets and menus. reka-ui marks
// the open ones; a collapsible or a tooltip has no such role.
const OPEN_LAYERS = ['dialog', 'alertdialog', 'menu', 'listbox']
  .map((role) => `[role="${role}"][data-state="open"]`)
  .join(',')

/**
 * Closes the dialog, drawer or menu on top, as Escape does, and says whether one was open: Back
 * closes it first, and leaves the page only once nothing is open.
 */
export function closeTopLayer(): boolean {
  if (typeof document === 'undefined' || !document.querySelector(OPEN_LAYERS)) return false
  // reka-ui listens for Escape on the window, and closes only the layer on top.
  ;(document.activeElement ?? document.body).dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      code: 'Escape',
      bubbles: true,
      cancelable: true,
    }),
  )
  return true
}
