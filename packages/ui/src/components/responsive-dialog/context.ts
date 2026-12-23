import { inject, type InjectionKey, type Ref } from 'vue'

// shadcn-vue's responsive dialog (docs/components/drawer): a Dialog, or an AlertDialog for a
// confirmation, from the sidebar's breakpoint up; below it a Drawer from the bottom, which a thumb
// reaches and which leaves room for the keyboard.

/** From this width a dialog in the middle of the screen; narrower, a drawer from the bottom. */
export const RESPONSIVE_DIALOG_QUERY = '(min-width: 768px)'

export type ResponsiveDialogKind = 'dialog' | 'alert' | 'drawer'

export const RESPONSIVE_DIALOG_KIND: InjectionKey<Ref<ResponsiveDialogKind>> =
  Symbol('responsive-dialog-kind')

/** Which one the enclosing ResponsiveDialog is now. */
export function useResponsiveDialogKind(): Ref<ResponsiveDialogKind> {
  const kind = inject(RESPONSIVE_DIALOG_KIND)
  if (!kind) throw new Error('Use the ResponsiveDialog parts inside a ResponsiveDialog.')
  return kind
}
