<script setup lang="ts">
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { ChevronRight } from '@lucide/vue'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item'
import { SETTINGS_SECTIONS, SETTINGS_WIDE_QUERY } from './sections'

const router = useRouter()
const isWide = useMediaQuery(SETTINGS_WIDE_QUERY)

// On a wide screen the sections are a menu beside the page, so Settings opens on the first.
watch(
  isWide,
  (wide) => {
    if (wide) void router.replace({ name: SETTINGS_SECTIONS[0].name })
  },
  { immediate: true },
)
</script>

<template>
  <!-- A phone's Settings: the sections, each a page of its own. -->
  <nav
    v-if="!isWide"
    aria-label="Settings"
    class="overflow-hidden rounded-xl border bg-card shadow-sm"
  >
    <ul class="divide-y">
      <li v-for="section in SETTINGS_SECTIONS" :key="section.name">
        <Item
          as-child
          size="sm"
          class="min-h-[3.75rem] flex-nowrap gap-3.5 rounded-none px-3.5 py-2.5 focus-visible:bg-accent/50 focus-visible:ring-0"
        >
          <RouterLink :to="{ name: section.name }">
            <ItemMedia class="size-9 rounded-lg bg-primary/10 text-primary" aria-hidden="true">
              <component :is="section.icon" class="size-[18px]" />
            </ItemMedia>
            <ItemContent class="min-w-0 gap-0">
              <ItemTitle class="text-base">{{ section.label }}</ItemTitle>
              <ItemDescription class="line-clamp-1">{{ section.description }}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <ChevronRight class="size-4 text-muted-foreground" aria-hidden="true" />
            </ItemActions>
          </RouterLink>
        </Item>
      </li>
    </ul>
  </nav>
</template>
