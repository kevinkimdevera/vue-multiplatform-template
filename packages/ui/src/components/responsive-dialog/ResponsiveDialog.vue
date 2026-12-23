<script setup lang="ts">
import { computed, provide } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { AlertDialog } from '@/components/ui/alert-dialog'
import { Dialog } from '@/components/ui/dialog'
import { Drawer } from '@/components/ui/drawer'
import {
  RESPONSIVE_DIALOG_KIND,
  RESPONSIVE_DIALOG_QUERY,
  type ResponsiveDialogKind,
} from './context'

// `alert`: a confirmation, which on a wide screen is an AlertDialog (no closing by a click outside).
const props = defineProps<{ alert?: boolean }>()
const open = defineModel<boolean>('open', { required: true })

const wide = useMediaQuery(RESPONSIVE_DIALOG_QUERY)
const kind = computed<ResponsiveDialogKind>(() =>
  wide.value ? (props.alert ? 'alert' : 'dialog') : 'drawer',
)
provide(RESPONSIVE_DIALOG_KIND, kind)
</script>

<template>
  <AlertDialog v-if="kind === 'alert'" v-model:open="open"><slot /></AlertDialog>
  <Dialog v-else-if="kind === 'dialog'" v-model:open="open"><slot /></Dialog>
  <!-- The page behind stays as it is: scaling it needs a wrapper the app doesn't have. -->
  <Drawer v-else v-model:open="open" :should-scale-background="false"><slot /></Drawer>
</template>
