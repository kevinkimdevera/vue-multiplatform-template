import {
  createRouter,
  createWebHashHistory,
  createWebHistory,
  type RouteRecordRaw,
} from 'vue-router'
import AppLayout from '../layouts/AppLayout.vue'
import { closeTopLayer, isHistoryMove } from '../lib/navigation'
import HomeView from '../views/HomeView.vue'

export type HistoryMode = 'web' | 'hash'

/**
 * The installed apps' download page, at /download in the web app only (SharedAppOptions'
 * `downloadPage`): the installed apps have nothing to download it for.
 */
const downloadRoute: RouteRecordRaw = {
  path: '/download',
  name: 'download',
  component: () => import('../views/DownloadView.vue'),
}

export const routes: RouteRecordRaw[] = [
  {
    // Pages nested here render inside AppLayout's <RouterView />.
    path: '/',
    component: AppLayout,
    children: [
      { path: '', name: 'home', component: HomeView },
      {
        // One page with every setting, and a page of its own for each longer thing it links to. Their
        // titles are in SettingsLayout.
        path: 'settings',
        component: () => import('../views/settings/SettingsLayout.vue'),
        children: [
          {
            path: '',
            name: 'settings',
            component: () => import('../views/settings/SettingsMenuView.vue'),
          },
          {
            path: 'about',
            name: 'settings-about',
            component: () => import('../views/settings/SettingsAboutView.vue'),
          },
        ],
      },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export function createAppRouter(mode: HistoryMode, { downloadPage = false } = {}) {
  const router = createRouter({
    history: mode === 'hash' ? createWebHashHistory() : createWebHistory(import.meta.env.BASE_URL),
    // Before the catch-all redirect, which would otherwise take /download.
    routes: downloadPage ? [downloadRoute, ...routes] : routes,
  })

  // Back closes an open dialog, drawer or menu, and stays on the page; vue-router then puts the
  // history back where it was. Android's back button does the same in apps/mobile.
  router.beforeEach((to) => !(isHistoryMove(to) && closeTopLayer()))

  return router
}
