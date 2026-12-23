<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { AlertDialogTitle } from '@/components/ui/alert-dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DrawerTitle } from '@/components/ui/drawer'
import { useResponsiveDialogKind } from './context'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
const kind = useResponsiveDialogKind()
</script>

<template>
  <AlertDialogTitle v-if="kind === 'alert'" :class="props.class"><slot /></AlertDialogTitle>
  <DialogTitle v-else-if="kind === 'dialog'" :class="props.class"><slot /></DialogTitle>
  <DrawerTitle v-else :class="props.class"><slot /></DrawerTitle>
</template>
