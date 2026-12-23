<script setup lang="ts">
import { computed, useId } from 'vue'
import ThemePreview from '@/components/settings/ThemePreview.vue'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { APP_NAME } from '@/app'
import { THEME_CHOICES, type ThemeChoice } from '@/lib/theme'
import { useThemeStore } from '@/stores/theme'

const theme = useThemeStore()
const idPrefix = useId()

const LABELS: Record<ThemeChoice, string> = { system: 'System', light: 'Light', dark: 'Dark' }

const choice = computed({
  get: () => theme.choice,
  set: (value: ThemeChoice) => theme.choose(value),
})
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle class="text-base">Theme</CardTitle>
      <CardDescription>
        How {{ APP_NAME }} looks on this device. System follows your device's light or dark mode.
      </CardDescription>
    </CardHeader>
    <CardContent>
      <RadioGroup v-model="choice" aria-label="Theme" class="grid grid-cols-3 gap-2 sm:gap-3">
        <Label
          v-for="option in THEME_CHOICES"
          :key="option"
          :for="`${idPrefix}-${option}`"
          :class="choice === option ? 'border-primary bg-primary/5' : 'hover:bg-accent/50'"
          class="flex cursor-pointer flex-col gap-2 rounded-lg border p-2 font-normal transition-colors sm:gap-3 sm:p-3"
        >
          <ThemePreview :theme="option" />
          <span class="flex items-center gap-2">
            <RadioGroupItem :id="`${idPrefix}-${option}`" :value="option" />
            <span class="text-sm font-medium">{{ LABELS[option] }}</span>
          </span>
        </Label>
      </RadioGroup>
    </CardContent>
  </Card>
</template>
