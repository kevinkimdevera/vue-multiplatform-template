<script setup lang="ts">
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'

// `as` is for pages whose own heading is the h1, as Settings' is.
withDefaults(defineProps<{ title: string; as?: string }>(), { as: 'h1' })
</script>

<template>
  <!-- As tall as the sidebar's header (h-16, h-12 collapsed) so the two bottom borders meet in one line. -->
  <header
    class="flex h-16 shrink-0 items-center gap-2 border-b px-4 transition-[height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12"
  >
    <SidebarTrigger class="-ml-1" />
    <Separator orientation="vertical" class="mr-1 h-4" />
    <component :is="as" class="min-w-0 flex-1 truncate text-sm font-medium">
      {{ title }}
    </component>
    <slot />
  </header>
</template>
