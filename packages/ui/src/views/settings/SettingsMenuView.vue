<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Info, Monitor, Moon, Palette, Sun } from '@lucide/vue'
import { usePlatform } from '@app/platform'
import { APP_NAME } from '@/app'
import SettingsGroup from '@/components/settings/SettingsGroup.vue'
import SettingsRow from '@/components/settings/SettingsRow.vue'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { ThemeChoice } from '@/lib/theme'
import { useThemeStore } from '@/stores/theme'

const theme = useThemeStore()
const platform = usePlatform()

const THEMES = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
] as const

const version = ref('')
onMounted(async () => {
  version.value = platform.bundleVersion ?? (await platform.getAppVersion().catch(() => ''))
})
</script>

<template>
  <!-- What takes one tap is here. Only longer things are links to a page of their own. -->
  <SettingsGroup title="This device">
    <SettingsRow :icon="Palette" title="Theme">
      <!-- A second tap would take the choice away: keep it. -->
      <ToggleGroup
        :model-value="theme.choice"
        type="single"
        aria-label="Theme"
        class="gap-0.5 rounded-lg bg-muted p-1"
        @update:model-value="(value) => value && theme.choose(value as ThemeChoice)"
      >
        <ToggleGroupItem
          v-for="option in THEMES"
          :key="option.value"
          :value="option.value"
          :aria-label="option.label"
          :title="option.label"
          class="h-10 w-11 rounded-md p-0 text-muted-foreground data-[state=on]:bg-card data-[state=on]:text-primary data-[state=on]:shadow-sm"
        >
          <component :is="option.icon" class="size-[1.125rem]" aria-hidden="true" />
        </ToggleGroupItem>
      </ToggleGroup>
    </SettingsRow>
    <SettingsRow
      :icon="Info"
      :title="`About ${APP_NAME}`"
      :text="version && `Version ${version}`"
      :to="{ name: 'settings-about' }"
    />
  </SettingsGroup>
</template>
