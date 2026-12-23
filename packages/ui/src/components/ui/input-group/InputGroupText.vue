<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()
</script>

<template>
  <span
    :class="
      cn(
        'flex items-center gap-2 text-sm text-muted-foreground [&_svg:not([class*=\'size-\'])]:size-4 [&_svg]:pointer-events-none',
        props.class
      )
    "
  >
    <slot />
  </span>
</template>
