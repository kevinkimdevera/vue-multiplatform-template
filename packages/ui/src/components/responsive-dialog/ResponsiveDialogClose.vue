<script setup lang="ts">
import { AlertDialogCancel, DialogClose } from 'reka-ui'
import { DrawerClose } from 'vaul-vue'
import { useResponsiveDialogKind } from './context'

// Wraps its one child (a Button) as the control that closes the dialog or drawer.
const kind = useResponsiveDialogKind()
</script>

<template>
  <AlertDialogCancel v-if="kind === 'alert'" as-child><slot /></AlertDialogCancel>
  <DialogClose v-else-if="kind === 'dialog'" as-child><slot /></DialogClose>
  <DrawerClose v-else as-child><slot /></DrawerClose>
</template>
