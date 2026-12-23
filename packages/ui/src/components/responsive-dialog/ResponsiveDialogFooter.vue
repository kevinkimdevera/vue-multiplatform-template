<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { AlertDialogFooter } from '@/components/ui/alert-dialog'
import { DialogFooter } from '@/components/ui/dialog'
import { DrawerFooter } from '@/components/ui/drawer'
import { useResponsiveDialogKind } from './context'

// In the drawer the buttons stay in reach at the bottom while the rest scrolls, full width and
// stacked, the main one on top.
const props = defineProps<{ class?: HTMLAttributes['class'] }>()
const kind = useResponsiveDialogKind()
</script>

<template>
  <AlertDialogFooter v-if="kind === 'alert'" :class="props.class"><slot /></AlertDialogFooter>
  <DialogFooter v-else-if="kind === 'dialog'" :class="props.class"><slot /></DialogFooter>
  <DrawerFooter
    v-else
    class="sticky bottom-0 z-10 -mx-4 flex-col-reverse border-t bg-background px-4 py-3"
  >
    <slot />
  </DrawerFooter>
</template>
