<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { Download, ExternalLink, RefreshCw, RotateCw } from '@lucide/vue'
import { usePlatform, type UpdateStatus } from '@app/platform'
import { APP_NAME } from '@/app'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

/**
 * Which version is running: what someone needs to say when they report a problem, and how they can
 * tell an update arrived.
 */
const platform = usePlatform()
const router = useRouter()

const appVersion = ref('')
onMounted(async () => {
  appVersion.value = await platform.getAppVersion().catch(() => '')
})

const shell = {
  web: 'Web',
  electron: 'Desktop',
  android: 'Android',
  ios: 'iOS',
} as const

/** On Android and iOS the version is the web code's; the native app has its own beside it. */
const rows = computed(() => {
  const list: { label: string; value: string }[] = [
    { label: 'Version', value: platform.bundleVersion ?? appVersion.value },
  ]
  if (platform.bundleVersion) {
    list.push({ label: `${shell[platform.name]} app`, value: appVersion.value })
  }
  list.push({ label: 'App', value: shell[platform.name] })
  return list
})

// Only the web app has the download page (router/index.ts).
const hasDownloadPage = router.hasRoute('download')

/** The installed apps' manual check; the web app has none, since a deploy updates it. */
type UpdateView =
  | UpdateStatus
  | { state: 'idle' }
  | { state: 'checking' }
  | { state: 'downloading'; version: string }
  | { state: 'failed' }

const update = ref<UpdateView>({ state: 'idle' })
const busy = computed(() => ['checking', 'downloading'].includes(update.value.state))
const restarting = ref(false)

async function checkForUpdates() {
  if (!platform.updates || busy.value) return
  update.value = { state: 'checking' }
  try {
    update.value = await platform.updates.check((version) => {
      update.value = { state: 'downloading', version }
    })
  } catch (error) {
    console.warn('Update check failed', error)
    update.value = { state: 'failed' }
  }
}

async function restart() {
  restarting.value = true
  try {
    await platform.updates?.restart()
  } finally {
    restarting.value = false
  }
}

const updateMessage = computed(() => {
  const view = update.value
  switch (view.state) {
    case 'checking':
      return 'Checking for updates…'
    case 'downloading':
      return `Downloading version ${view.version}…`
    case 'up-to-date':
      return 'You have the latest version.'
    case 'ready':
      return `Version ${view.version} is ready. Restart ${APP_NAME} to start it.`
    case 'needs-new-app':
      return `Version ${view.version} needs a newer ${shell[platform.name]} app. Download it to update.`
    case 'failed-to-start':
      return `Version ${view.version} didn’t start on this device, so ${APP_NAME} kept this one. A newer version will fix it.`
    case 'unavailable':
      return `This build of ${APP_NAME} can’t update itself.`
    case 'failed':
      return 'Couldn’t check for updates. Check your connection and try again.'
    default:
      return `${APP_NAME} also checks on its own and updates when you next open it.`
  }
})

/** The download page is the web app's (APP_URL). */
function openDownloadPage() {
  if (platform.downloadUrl) void platform.openExternal(platform.downloadUrl)
}
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle class="text-base">About</CardTitle>
      <CardDescription>The version of {{ APP_NAME }} on this device.</CardDescription>
    </CardHeader>
    <CardContent class="p-0">
      <dl class="divide-y border-t">
        <div
          v-for="row in rows"
          :key="row.label"
          class="flex min-h-12 items-center justify-between gap-4 px-6 py-2.5"
        >
          <dt class="text-sm">{{ row.label }}</dt>
          <dd class="truncate text-sm text-muted-foreground">{{ row.value || '…' }}</dd>
        </div>
      </dl>
      <div v-if="platform.updates" class="flex flex-wrap items-center gap-3 border-t px-6 py-4">
        <p class="min-w-0 flex-1 basis-48 text-sm text-muted-foreground" role="status">
          {{ updateMessage }}
        </p>
        <Button v-if="update.state === 'ready'" :disabled="restarting" @click="() => restart()">
          <RotateCw aria-hidden="true" />
          Restart to update
        </Button>
        <Button
          v-else-if="update.state === 'needs-new-app'"
          variant="outline"
          @click="() => openDownloadPage()"
        >
          <ExternalLink aria-hidden="true" />
          Download the app
        </Button>
        <Button
          v-else-if="update.state !== 'unavailable'"
          variant="outline"
          :disabled="busy"
          @click="() => checkForUpdates()"
        >
          <Spinner v-if="busy" aria-hidden="true" />
          <RefreshCw v-else aria-hidden="true" />
          Check for updates
        </Button>
      </div>
      <div v-if="hasDownloadPage" class="border-t px-6 py-4">
        <Button as-child variant="outline">
          <RouterLink :to="{ name: 'download' }">
            <Download aria-hidden="true" />
            Get the app for Linux and Android
          </RouterLink>
        </Button>
      </div>
    </CardContent>
  </Card>
</template>
