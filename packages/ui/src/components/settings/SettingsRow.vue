<script setup lang="ts">
import type { Component } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { ChevronRight } from '@lucide/vue'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item'

// A setting: a link to its page with `to`, or something to use here, in the slot at the end.
defineProps<{ icon: Component; title: string; text?: string; to?: RouteLocationRaw }>()
</script>

<template>
  <Item
    size="sm"
    :as-child="!!to"
    class="min-h-[3.75rem] flex-nowrap gap-3.5 rounded-none border-0 border-border px-4 py-2.5 focus-visible:bg-accent/50 focus-visible:ring-0"
  >
    <component :is="to ? RouterLink : 'div'" :to="to" :class="!to && 'contents'">
      <ItemMedia class="size-9 rounded-lg bg-primary/10 text-primary" aria-hidden="true">
        <component :is="icon" class="size-[1.125rem]" />
      </ItemMedia>
      <ItemContent class="min-w-0 gap-0">
        <ItemTitle class="text-base">{{ title }}</ItemTitle>
        <ItemDescription v-if="text" class="line-clamp-2">{{ text }}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <slot />
        <ChevronRight v-if="to" class="size-4 text-muted-foreground" aria-hidden="true" />
      </ItemActions>
    </component>
  </Item>
</template>
