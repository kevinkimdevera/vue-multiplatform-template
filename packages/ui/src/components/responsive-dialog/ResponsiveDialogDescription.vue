<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { AlertDialogDescription } from '@/components/ui/alert-dialog'
import { DialogDescription } from '@/components/ui/dialog'
import { DrawerDescription } from '@/components/ui/drawer'
import { useResponsiveDialogKind } from './context'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
const kind = useResponsiveDialogKind()
</script>

<template>
  <AlertDialogDescription v-if="kind === 'alert'" :class="props.class">
    <slot />
  </AlertDialogDescription>
  <DialogDescription v-else-if="kind === 'dialog'" :class="props.class">
    <slot />
  </DialogDescription>
  <DrawerDescription v-else :class="props.class"><slot /></DrawerDescription>
</template>
