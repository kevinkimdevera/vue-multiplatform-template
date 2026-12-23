<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Download, Monitor, Smartphone } from '@lucide/vue'
import { APP_NAME } from '@/app'
import AppMark from '@/components/AppMark.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  formatSize,
  parseAndroidRelease,
  parseDesktopFeed,
  type Release,
  type ReleaseFile,
} from '@/lib/updates'

/**
 * The installed apps, from the web app's own update server (`/updates/`, scripts/release.ts):
 * always the newest release, as the installed apps see it. The web app only (`downloadPage`).
 */

// undefined while loading, null when nothing is published there.
const linux = ref<Release | null>()
const linuxArm = ref<Release | null>()
const android = ref<Release | null>()

async function fetchOrNull<T>(path: string, read: (response: Response) => Promise<T>) {
  try {
    const response = await fetch(path, { cache: 'no-store' })
    return response.ok ? await read(response) : null
  } catch {
    return null
  }
}

onMounted(async () => {
  const feed = (name: string) =>
    fetchOrNull(`/updates/desktop/${name}`, async (response) =>
      parseDesktopFeed(await response.text(), '/updates/desktop'),
    )
  ;[linux.value, linuxArm.value, android.value] = await Promise.all([
    feed('latest-linux.yml'),
    feed('latest-linux-arm64.yml'),
    fetchOrNull('/updates/android/latest.json', async (response) =>
      parseAndroidRelease(await response.json()),
    ),
  ])
})

const loading = computed(
  () => linux.value === undefined || linuxArm.value === undefined || android.value === undefined,
)

// On an Android phone, its card comes first: that is the one the person came for.
const onAndroid = /Android/i.test(navigator.userAgent)

/** The .deb for x64 first: most Linux PCs, and the one whose sandbox works on Ubuntu. */
const linuxFiles = computed(() => {
  const files = [...(linux.value?.files ?? []), ...(linuxArm.value?.files ?? [])]
  const rank = (file: ReleaseFile) =>
    (file.name.endsWith('.deb') ? 0 : 2) + (/arm64|aarch64/.test(file.name) ? 1 : 0)
  return files.sort((a, b) => rank(a) - rank(b))
})

/** The .deb's own name, for the install command. */
const debName = computed(
  () => linuxFiles.value.find((file) => file.name.endsWith('.deb'))?.name ?? '<file>.deb',
)

/** What each kind of file is called; any other is called by its extension. */
const KINDS: [extension: string, label: string][] = [
  ['.deb', '.deb'],
  ['.AppImage', 'AppImage'],
  ['.tar.gz', 'tar.gz'],
  ['.apk', 'APK'],
]

function labelOf(file: ReleaseFile) {
  const kind =
    KINDS.find(([extension]) => file.name.endsWith(extension))?.[1] ??
    file.name.slice(file.name.lastIndexOf('.') + 1)
  const arch = /arm64|aarch64/.test(file.name) ? 'ARM64' : kind === 'APK' ? '' : 'x64'
  return [kind, arch].filter(Boolean).join(' · ')
}
</script>

<template>
  <main class="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-6 p-4 py-10 sm:py-16">
    <header class="flex flex-col items-center gap-2 text-center">
      <AppMark :size="48" />
      <h1 class="pt-2 text-2xl font-semibold tracking-tight">Get {{ APP_NAME }}</h1>
      <p class="text-muted-foreground">
        On your computer and your phone. The installed apps keep themselves up to date.
      </p>
    </header>

    <div class="grid gap-4 sm:grid-cols-2">
      <Card class="flex flex-col">
        <CardHeader>
          <div class="flex items-center justify-between gap-2">
            <CardTitle class="flex items-center gap-2 text-lg">
              <Monitor class="size-5" aria-hidden="true" />
              Linux
            </CardTitle>
            <Badge v-if="linux" variant="secondary">Version {{ linux.version }}</Badge>
          </div>
          <CardDescription>
            Updates itself: a new version installs when you quit the app.
          </CardDescription>
        </CardHeader>
        <CardContent class="grid flex-1 content-start gap-2">
          <template v-if="loading">
            <Skeleton class="h-9 w-full" />
            <Skeleton class="h-9 w-full" />
          </template>
          <p v-else-if="linuxFiles.length === 0" class="text-sm text-muted-foreground">
            Not available yet.
          </p>
          <template v-else>
            <Button
              v-for="(file, index) in linuxFiles"
              :key="file.name"
              as-child
              :variant="index === 0 ? 'default' : 'outline'"
              class="w-full justify-between"
            >
              <a :href="file.url" download>
                <span class="flex items-center gap-2">
                  <Download aria-hidden="true" />
                  {{ labelOf(file) }}
                </span>
                <span class="text-xs opacity-70">{{ formatSize(file.size) }}</span>
              </a>
            </Button>
          </template>
        </CardContent>
        <CardFooter class="flex-col items-start gap-1 text-xs text-muted-foreground">
          <p>
            <strong class="font-medium text-foreground">Ubuntu and Debian:</strong> open the .deb,
            or run
            <code class="whitespace-nowrap rounded bg-muted px-1"
              >sudo apt install ./{{ debName }}</code
            >.
          </p>
          <p>
            <strong class="font-medium text-foreground">Other distributions:</strong> the AppImage
            needs the <code class="whitespace-nowrap rounded bg-muted px-1">libfuse2</code> package.
          </p>
        </CardFooter>
      </Card>

      <Card class="flex flex-col" :class="{ 'order-first': onAndroid }">
        <CardHeader>
          <div class="flex items-center justify-between gap-2">
            <CardTitle class="flex items-center gap-2 text-lg">
              <Smartphone class="size-5" aria-hidden="true" />
              Android
            </CardTitle>
            <Badge v-if="android" variant="secondary">Version {{ android.version }}</Badge>
          </div>
          <CardDescription>
            Keeps itself up to date: new versions arrive the next time you open it.
          </CardDescription>
        </CardHeader>
        <CardContent class="grid flex-1 content-start gap-2">
          <Skeleton v-if="loading" class="h-9 w-full" />
          <p v-else-if="!android" class="text-sm text-muted-foreground">Not available yet.</p>
          <template v-else>
            <Button
              v-for="file in android.files"
              :key="file.name"
              as-child
              class="w-full justify-between"
            >
              <a :href="file.url" download>
                <span class="flex items-center gap-2">
                  <Download aria-hidden="true" />
                  {{ labelOf(file) }}
                </span>
                <span class="text-xs opacity-70">{{ formatSize(file.size) }}</span>
              </a>
            </Button>
          </template>
        </CardContent>
        <CardFooter class="flex-col items-start gap-1 text-xs text-muted-foreground">
          <p>
            Open this page on your phone, download the APK and open it. When Android asks, allow
            installs from your browser.
          </p>
        </CardFooter>
      </Card>
    </div>

    <p class="text-center text-sm text-muted-foreground">
      Or use {{ APP_NAME }} in your browser:
      <RouterLink to="/" class="font-medium text-primary underline-offset-4 hover:underline">
        open it here
      </RouterLink>
    </p>
  </main>
</template>
