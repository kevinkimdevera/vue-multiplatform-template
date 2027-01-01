# Architecture

One Vue app, three thin shells. Everything people see is in `@app/ui`. A shell only starts it and
says how its platform does things.

## The shells

```ts
createSharedApp({ platform: webPlatform, historyMode: 'web', downloadPage: true }).mount('#app')
```

| Shell   | History | Why                                                  |
| ------- | ------- | ---------------------------------------------------- |
| web     | `web`   | Clean URLs; the PWA service worker serves index.html |
| mobile  | `hash`  | Works with the relative `base: './'` Capacitor needs |
| desktop | `hash`  | The production build loads from `file://`            |

Workspace packages ship TypeScript and `.vue` source, with no build step: each app's Vite compiles
them. What every shell's Vite shares (the `@/` alias, the Tailwind setup) is in `vite.shared.ts`.

## Where code goes

| What                                              | Where                                                                 |
| ------------------------------------------------- | --------------------------------------------------------------------- |
| A page                                            | `packages/ui/src/views/`, with its route in `router/index.ts`         |
| A shadcn-vue component                            | `packages/ui/src/components/ui/`, written by the CLI ([ui.md](ui.md)) |
| A component of your own                           | `packages/ui/src/components/<feature>/`                               |
| State shared between pages, or kept on the device | A Pinia store in `packages/ui/src/stores/`                            |
| Logic with no UI, and its tests                   | `packages/ui/src/lib/`                                                |
| What an app can ask of its platform               | `packages/platform/src/index.ts`                                      |
| How one platform does it                          | That app's `platform.ts`                                              |

## The Platform contract

**Shared UI never touches `window.desktop`, Capacitor or the service worker.** Components and Pinia
setup stores call `usePlatform()`, which gives them the current shell's implementation. This is what
lets one page run everywhere.

| Member                    | Web            | Android, iOS                   | Electron                    |
| ------------------------- | -------------- | ------------------------------ | --------------------------- |
| `storage`                 | `localStorage` | Preferences                    | `store.json`                |
| `secureStorage` (secrets) | absent         | Keystore, keychain             | `safeStorage` (the keyring) |
| `updates`                 | absent         | Live updates of the web code   | `electron-updater`          |
| `bundleVersion`           | absent         | The running web code's version | absent                      |

**Ask what the platform can do, not which one it is.** A member some shells lack is optional: the UI
checks for it (`v-if="platform.updates"`), so a shell that gains it later needs no UI change. Keep
`platform.name` for text that names the platform.

### Adding a native capability

1. Add the method to `Platform` in `packages/platform/src/index.ts`, with a comment on what it does
   where it isn't available.
2. Implement it in each app's `platform.ts`. TypeScript flags any app missing a required member, but
   not an optional one.
3. In Electron it takes three more files: the contract in `src/shared/api.ts`, the bridge in
   `src/preload/index.ts`, and the handler in `src/main/index.ts`. The handler checks what it is
   given, since it runs with full access to the computer.
4. Use it from `@app/ui` through `usePlatform()`.
5. A new Capacitor plugin also needs a new APK: see [releases.md](releases.md).

## Keeping data

- **Settings and small state** go in `platform.storage`, through a Pinia store. `stores/counter.ts` is
  the smallest example; `stores/theme.ts` checks what it reads back before using it.
- **Secrets, such as a sign-in token, go in `platform.secureStorage` only.** `set` fails where the
  system can't encrypt, such as Linux with no keyring. Keep the secret in memory then, never in
  `storage`.
- **On the web there is no `secureStorage`.** Keep a session in an httpOnly cookie.
- **The desktop app writes its files one change at a time, and whole** (`serially` and `replaceFile`
  in `src/main/index.ts`). Two writes at once would lose one of them, and a crash mid-write would
  leave broken JSON. Use both for any new file.

## Adding a page

1. Create `packages/ui/src/views/HelpView.vue`, starting with `<PageHeader title="Help" />` so that
   it has the sidebar button on phones. `HomeView.vue` shows the layout that scrolls.
2. Add it to the `children` of the `AppLayout` route in `packages/ui/src/router/index.ts`:
   ```ts
   { path: 'help', name: 'help', component: () => import('../views/HelpView.vue') },
   ```
3. Add it to `mainLinks` in `components/layout/AppSidebar.vue`, or link to it with
   `<RouterLink :to="{ name: 'help' }">Help</RouterLink>`.

- **Every app gets the page.** One that only the web app has goes behind an option, as `/download` is
  (`downloadPage`), and links to it check `router.hasRoute()`.
- **Link by route name,** so that a path can change in one place.
- **A page without the layout** (sign-in, splash) is a top-level route beside the layout's.
- **A page nested in another** is named after it (`settings-about` under `settings`): the sidebar uses
  that to keep the parent's link marked.
- **A setting** is a `SettingsRow` in `views/settings/SettingsMenuView.vue`. One that needs a page of
  its own also gets a child route under `settings` and a title in `SettingsLayout.vue`.
