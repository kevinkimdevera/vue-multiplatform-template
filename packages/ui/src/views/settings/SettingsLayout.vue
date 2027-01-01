<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from '@lucide/vue'
import PageHeader from '@/components/layout/PageHeader.vue'
import { Button } from '@/components/ui/button'
import { goUp } from '@/lib/navigation'

// Settings' own pages, by their route. The page that links to them is SettingsMenuView.
const TITLES: Record<string, string> = {
  'settings-about': 'About',
}

const route = useRoute()
const router = useRouter()
const title = computed(() => TITLES[String(route.name)])
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <PageHeader title="Settings" as="p" />
    <div class="min-h-0 flex-1 overflow-y-auto">
      <div class="mx-auto flex w-full max-w-2xl flex-col gap-5 p-4 md:p-6">
        <header v-if="title" class="-ml-2 flex items-center gap-1">
          <!-- Back to Settings rather than to it again, so Back doesn't reopen this page. -->
          <Button
            variant="ghost"
            size="icon"
            class="size-11 shrink-0"
            aria-label="Back to Settings"
            @click="() => goUp(router, { name: 'settings' })"
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
          <h1 class="min-w-0 truncate text-xl font-bold">{{ title }}</h1>
        </header>
        <h1 v-else class="text-2xl font-bold">Settings</h1>
        <RouterView />
      </div>
    </div>
  </div>
</template>
