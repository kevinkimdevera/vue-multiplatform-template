<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { AlertDialogContent } from '@/components/ui/alert-dialog'
import { DialogContent, DialogScrollContent } from '@/components/ui/dialog'
import { DrawerContent } from '@/components/ui/drawer'
import { cn } from '@/lib/utils'
import { useResponsiveDialogKind } from './context'

// `class` styles the dialog, `drawerClass` the drawer. `scroll`: a long dialog that scrolls with
// the page (DialogScrollContent). The drawer scrolls its own content, under the gesture bar's inset.
const props = defineProps<{
  class?: HTMLAttributes['class']
  drawerClass?: HTMLAttributes['class']
  scroll?: boolean
}>()
const kind = useResponsiveDialogKind()
</script>

<template>
  <AlertDialogContent v-if="kind === 'alert'" :class="props.class"><slot /></AlertDialogContent>
  <DialogScrollContent v-else-if="kind === 'dialog' && scroll" :class="props.class">
    <slot />
  </DialogScrollContent>
  <DialogContent v-else-if="kind === 'dialog'" :class="props.class"><slot /></DialogContent>
  <DrawerContent v-else :class="cn('max-h-[92dvh] pb-[var(--inset-bottom)]', drawerClass)">
    <div class="grid min-h-0 gap-4 overflow-y-auto px-4 pt-2"><slot /></div>
  </DrawerContent>
</template>
