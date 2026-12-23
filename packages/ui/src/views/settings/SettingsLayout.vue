<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { ArrowLeft } from '@lucide/vue'
import PageHeader from '@/components/layout/PageHeader.vue'
import { Button } from '@/components/ui/button'
import { APP_NAME } from '@/app'
import { goUp } from '@/lib/navigation'
import { SETTINGS_SECTIONS, SETTINGS_WIDE_QUERY } from './sections'

const route = useRoute()
const router = useRouter()
const isWide = useMediaQuery(SETTINGS_WIDE_QUERY)

/** The open section; none on the phone's list. */
const section = computed(() => SETTINGS_SECTIONS.find((item) => item.name === route.name) ?? null)
</script>

<template>
  <!-- Wide: a title, the section menu, and the section's cards beside it. On a
       phone: the list of sections (SettingsMenuView), and each section on a page of its own. -->
  <div class="flex min-h-0 flex-1 flex-col">
    <PageHeader title="Settings" as="p" />
    <div class="min-h-0 flex-1 overflow-y-auto">
      <div class="mx-auto flex w-full max-w-5xl flex-col gap-5 p-4 md:p-6">
        <header v-if="isWide || !section" class="flex flex-col gap-1">
          <h1 class="text-2xl font-bold">Settings</h1>
          <p class="text-sm text-muted-foreground">
            How {{ APP_NAME }} looks on this device, and its version.
          </p>
        </header>
        <header v-else class="-ml-2 flex items-center gap-1">
          <!-- Back to the list rather than to it again, so Back doesn't reopen this section. -->
          <Button
            variant="ghost"
            size="icon"
            class="size-11 shrink-0"
            aria-label="Back to Settings"
            @click="() => goUp(router, { name: 'settings' })"
          >
            <ArrowLeft aria-hidden="true" />
          </Button>
          <h1 class="min-w-0 truncate text-xl font-bold">{{ section.label }}</h1>
        </header>

        <div class="flex flex-col gap-5 lg:flex-row lg:items-start">
          <nav
            v-if="isWide"
            aria-label="Settings sections"
            class="sticky top-0 flex w-56 shrink-0 flex-col gap-1"
          >
            <Button
              v-for="item in SETTINGS_SECTIONS"
              :key="item.name"
              variant="ghost"
              :class="route.name === item.name ? 'bg-secondary hover:bg-secondary' : ''"
              class="justify-start gap-2.5 px-4"
              as-child
            >
              <RouterLink
                :to="{ name: item.name }"
                :aria-current="route.name === item.name ? 'page' : undefined"
              >
                <component :is="item.icon" aria-hidden="true" />
                {{ item.label }}
              </RouterLink>
            </Button>
          </nav>

          <div class="min-w-0 flex-1">
            <RouterView />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
