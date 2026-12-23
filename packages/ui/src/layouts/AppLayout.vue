<script setup lang="ts">
import AppSidebar from '@/components/layout/AppSidebar.vue'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
</script>

<template>
  <!-- Below 768px the sidebar is a drawer (a Sheet), opened from each page's header. -->
  <SidebarProvider class="h-full min-h-0 overflow-hidden">
    <AppSidebar />
    <!-- min-h-0 drops the inset's min-h-svh: #app is already shorter by the system bars. -->
    <SidebarInset class="min-h-0 min-w-0 overflow-hidden">
      <RouterView />
    </SidebarInset>
  </SidebarProvider>
</template>
