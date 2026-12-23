<script setup lang="ts">
import type { ThemeChoice } from '@/lib/theme'

defineProps<{ theme: ThemeChoice }>()
</script>

<template>
  <!-- A small picture of the app: sidebar and content. -->
  <div class="relative aspect-[16/10] overflow-hidden rounded-md border" aria-hidden="true">
    <!-- System shows light and dark, split on the diagonal. -->
    <div
      v-for="part in theme === 'system' ? (['light', 'dark'] as const) : [theme]"
      :key="part"
      :class="[
        part,
        theme === 'system' && part === 'dark' ? '[clip-path:polygon(100%_0,100%_100%,0_100%)]' : '',
      ]"
      class="absolute inset-0 flex bg-background"
    >
      <div class="flex w-1/3 flex-col gap-1.5 border-r bg-sidebar p-2">
        <div class="h-2.5 rounded-sm bg-primary" />
        <div class="mt-1 h-1.5 w-4/5 rounded-full bg-muted-foreground/30" />
        <div class="h-1.5 w-3/5 rounded-full bg-muted-foreground/30" />
        <div class="h-1.5 w-2/3 rounded-full bg-muted-foreground/30" />
      </div>
      <div class="flex flex-1 flex-col gap-1.5 p-2">
        <div class="ml-auto h-2.5 w-1/2 rounded-sm bg-secondary ring-1 ring-border" />
        <div class="h-1.5 w-full rounded-full bg-foreground/20" />
        <div class="h-1.5 w-4/5 rounded-full bg-foreground/20" />
        <div class="mt-auto flex h-4 items-center justify-end rounded-sm border bg-card px-0.5">
          <div class="size-2.5 rounded-sm bg-primary" />
        </div>
      </div>
    </div>
  </div>
</template>
