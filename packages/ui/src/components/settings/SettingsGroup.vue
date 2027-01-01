<script setup lang="ts">
import { useId } from 'vue'

// Rows of settings that belong together, under a heading.
defineProps<{ title: string }>()
const id = useId()
</script>

<template>
  <section :aria-labelledby="id" class="flex flex-col gap-2">
    <h2 :id="id" class="px-4 text-sm font-medium text-muted-foreground">{{ title }}</h2>
    <div class="divide-y overflow-hidden rounded-xl border bg-card shadow-sm"><slot /></div>
  </section>
</template>
