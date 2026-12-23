<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { AlertDialogHeader } from '@/components/ui/alert-dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DrawerHeader } from '@/components/ui/drawer'
import { cn } from '@/lib/utils'
import { useResponsiveDialogKind } from './context'

const props = defineProps<{ class?: HTMLAttributes['class'] }>()
const kind = useResponsiveDialogKind()
</script>

<template>
  <AlertDialogHeader v-if="kind === 'alert'" :class="props.class"><slot /></AlertDialogHeader>
  <DialogHeader v-else-if="kind === 'dialog'" :class="props.class"><slot /></DialogHeader>
  <!-- The drawer's content is padded already; its header reads left to right like the page. -->
  <DrawerHeader v-else :class="cn('p-0 text-left', props.class)"><slot /></DrawerHeader>
</template>
