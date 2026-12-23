<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ExternalLink, Plus, RotateCcw } from '@lucide/vue'
import { usePlatform } from '@app/platform'
import PageHeader from '@/components/layout/PageHeader.vue'
import {
  ResponsiveDialog,
  ResponsiveDialogClose,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from '@/components/responsive-dialog'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useCounterStore } from '@/stores/counter'

// An example page: the platform's API, a store kept in its storage, and a responsive dialog.
const platform = usePlatform()
const counter = useCounterStore()
const version = ref('…')
const confirming = ref(false)

onMounted(async () => {
  version.value = await platform.getAppVersion()
  await counter.load()
})

async function reset() {
  await counter.reset()
  confirming.value = false
}
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <PageHeader title="Home" />
    <div class="min-h-0 flex-1 overflow-y-auto">
      <div class="mx-auto grid w-full max-w-3xl gap-4 p-4 sm:grid-cols-2 md:p-6">
        <Card class="flex flex-col">
          <CardHeader>
            <CardTitle class="text-base">Platform</CardTitle>
            <CardDescription>What this shell says through usePlatform().</CardDescription>
          </CardHeader>
          <CardContent class="flex-1 text-sm">
            <p>Platform: {{ platform.name }}</p>
            <p>Version: {{ version }}</p>
          </CardContent>
          <CardFooter>
            <Button variant="outline" @click="() => platform.openExternal('https://vuejs.org')">
              <ExternalLink aria-hidden="true" />
              Open vuejs.org
            </Button>
          </CardFooter>
        </Card>

        <Card class="flex flex-col">
          <CardHeader>
            <CardTitle class="text-base">Counter</CardTitle>
            <CardDescription>A Pinia store kept in the platform's storage.</CardDescription>
          </CardHeader>
          <CardContent class="flex-1 text-3xl font-semibold tabular-nums">
            {{ counter.count }}
          </CardContent>
          <CardFooter class="gap-2">
            <Button :disabled="!counter.loaded" @click="() => counter.increment()">
              <Plus aria-hidden="true" />
              Add one
            </Button>
            <Button
              variant="outline"
              :disabled="counter.count === 0"
              @click="() => (confirming = true)"
            >
              <RotateCcw aria-hidden="true" />
              Reset
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>

    <!-- A dialog in the middle of a wide screen, a drawer from the bottom on a phone. -->
    <ResponsiveDialog v-model:open="confirming" alert>
      <ResponsiveDialogContent>
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>Reset the counter?</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>It goes back to zero.</ResponsiveDialogDescription>
        </ResponsiveDialogHeader>
        <ResponsiveDialogFooter>
          <ResponsiveDialogClose><Button variant="outline">Cancel</Button></ResponsiveDialogClose>
          <Button @click="() => reset()">Reset</Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  </div>
</template>
