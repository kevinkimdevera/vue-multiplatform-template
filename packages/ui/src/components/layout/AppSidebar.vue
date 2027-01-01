<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Download, House, Settings, X } from '@lucide/vue'
import { APP_NAME } from '@/app'
import AppMark from '@/components/AppMark.vue'
import { Button } from '@/components/ui/button'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'

const route = useRoute()
const router = useRouter()
const { isMobile, setOpenMobile } = useSidebar()

/** The app's pages; they stay as icons when the sidebar is collapsed. */
const mainLinks = [{ name: 'home', title: 'Home', icon: House }]

const footerLinks = computed(() => [
  // Only the web app has the download page (router/index.ts): the installed apps don't link to it.
  ...(router.hasRoute('download')
    ? [{ name: 'download', title: 'Download the app', icon: Download }]
    : []),
  { name: 'settings', title: 'Settings', icon: Settings },
])

/** The link of the open page, or of the page it is nested in (Settings' own pages). */
const isOpen = (name: string) =>
  route.name === name || String(route.name ?? '').startsWith(`${name}-`)

// Below 768px the sidebar is a drawer: close it once a page opens.
watch(
  () => route.fullPath,
  () => {
    if (isMobile.value) setOpenMobile(false)
  },
)
</script>

<template>
  <Sidebar collapsible="icon">
    <!-- As tall as PageHeader (h-16, h-12 collapsed) so the two bottom borders meet in one line. -->
    <SidebarHeader
      class="h-16 justify-center border-b py-0 transition-[height] ease-linear group-data-[collapsible=icon]:h-12"
    >
      <div class="flex items-center gap-1">
        <SidebarMenu class="min-w-0 flex-1">
          <SidebarMenuItem>
            <SidebarMenuButton as="div" size="lg" class="pointer-events-none">
              <!-- Wrapped: the button shrinks the icons that are its direct children to 16px. -->
              <span class="flex size-8 shrink-0 items-center justify-center">
                <AppMark :size="32" />
              </span>
              <span class="min-w-0 flex-1 truncate text-sm font-semibold">{{ APP_NAME }}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <!-- On a phone the drawer fills the screen, leaving nothing beside it to tap: it closes here. -->
        <Button
          v-if="isMobile"
          variant="ghost"
          size="icon"
          class="size-10 shrink-0"
          aria-label="Close menu"
          @click="() => setOpenMobile(false)"
        >
          <X aria-hidden="true" />
        </Button>
      </div>
    </SidebarHeader>

    <SidebarContent role="navigation" aria-label="Pages">
      <SidebarGroup>
        <SidebarMenu>
          <SidebarMenuItem v-for="link in mainLinks" :key="link.name">
            <SidebarMenuButton as-child :tooltip="link.title" :is-active="isOpen(link.name)">
              <RouterLink
                :to="{ name: link.name }"
                :aria-current="isOpen(link.name) ? 'page' : undefined"
              >
                <component :is="link.icon" aria-hidden="true" />
                <span>{{ link.title }}</span>
              </RouterLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>

    <SidebarFooter class="border-t">
      <SidebarMenu>
        <SidebarMenuItem v-for="link in footerLinks" :key="link.name">
          <SidebarMenuButton as-child :tooltip="link.title" :is-active="isOpen(link.name)">
            <RouterLink
              :to="{ name: link.name }"
              :aria-current="isOpen(link.name) ? 'page' : undefined"
            >
              <component :is="link.icon" aria-hidden="true" />
              <span>{{ link.title }}</span>
            </RouterLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
</template>
