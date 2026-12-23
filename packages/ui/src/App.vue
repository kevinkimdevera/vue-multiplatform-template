<script setup lang="ts">
import { useThemeStore } from './stores/theme'

// The page follows the system until the saved choice loads (createSharedApp).
void useThemeStore().load()
</script>

<template>
  <RouterView />
</template>
