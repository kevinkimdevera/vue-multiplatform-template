# Vue Multiplatform Template

A pnpm monorepo where one set of **Vue 3 + TypeScript** components runs as:

| App           | Shell                      | Path           |
| ------------- | -------------------------- | -------------- |
| PWA (web)     | Vite + `vite-plugin-pwa`   | `apps/web`     |
| iOS / Android | Vite + Capacitor 8         | `apps/mobile`  |
| Desktop       | Electron + `electron-vite` | `apps/desktop` |

```
packages/
  platform/   @app/platform  – Platform interface + Vue plugin (`usePlatform()`)
  ui/         @app/ui        – views, router, Pinia stores, styles
apps/
  web/        PWA shell        → implements Platform with browser APIs
  mobile/     Capacitor shell  → implements Platform with Capacitor plugins
  desktop/    Electron shell   → implements Platform via preload + IPC
```

It comes with an app shell (sidebar, drawer on phones, settings, light and dark themes) built from
[shadcn-vue](https://www.shadcn-vue.com) on Tailwind CSS 3.4, encrypted storage, self-hosted updates
for the installed apps, a download page and CI.

## Tested platforms

Last checked 2026-10-29 on Ubuntu 26.04 (x86_64), Node 24, pnpm 11. Since the app shell and updates
were added (2026-12-23): all three apps build, the web app was clicked through at desktop and phone
widths, the built desktop app was started, and a debug APK was built but not run on a device. iOS
was only synced (`cap sync ios`).

| Target                    | Builds | Runs | Notes                                                                                                                |
| ------------------------- | :----: | :--: | -------------------------------------------------------------------------------------------------------------------- |
| PWA (web)                 |   ✅   |  ⏳  | Build and manifest checked; not yet opened or installed in a browser                                                 |
| Mobile app in browser     |   ✅   |  ✅  | `pnpm dev:mobile`; platform shows `web`                                                                              |
| Android (Capacitor)       |   ✅   |  ✅  | `pnpm dev:android` on an Android 17 emulator: native version and Preferences storage, app loaded from the dev server |
| iOS (Capacitor)           |   ❌   |  ❌  | Needs macOS + Xcode; not possible on Linux                                                                           |
| Electron on Linux (dev)   |   ✅   |  ✅  | Router, Pinia store and storage over IPC checked                                                                     |
| Electron Linux packages   |   ✅   |  ✅  | AppImage, .deb, .tar.gz (x64 + arm64); the unpacked x64 app was launched                                             |
| Electron Windows packages |   ❌   |  ⏳  | Building on Linux needs Wine (not installed)                                                                         |
| Electron macOS package    |   ⏳   |  ⏳  | Must be built on macOS                                                                                               |

✅ works · ❌ fails or not possible on this machine · ⏳ not tested yet

## How sharing works

Everything app-level lives in `@app/ui`: components (`src/components`), views, Vue Router routes
(`src/router`) and Pinia stores (`src/stores`). Each shell only supplies its
`Platform` implementation and a router history mode:

```ts
createSharedApp({ platform: webPlatform, historyMode: 'web', downloadPage: true }).mount('#app')
```

| Shell   | History | Why                                                  |
| ------- | ------- | ---------------------------------------------------- |
| web     | `web`   | Clean URLs; the PWA service worker serves index.html |
| mobile  | `hash`  | Works with the relative `base: './'` Capacitor needs |
| desktop | `hash`  | The production build loads from `file://`            |

If you host the PWA, configure your server to fall back to `index.html` for
unknown paths.

Shared UI never touches `window.desktop`, Capacitor, or the service worker
directly. Components and Pinia setup stores call `usePlatform()` to get the
current shell's implementation (see `src/stores/counter.ts`).

What `Platform` offers:

| Member                    | Web            | Android, iOS                   | Electron                    |
| ------------------------- | -------------- | ------------------------------ | --------------------------- |
| `storage`                 | `localStorage` | Preferences                    | `store.json`                |
| `secureStorage` (secrets) | absent         | Keystore, keychain             | `safeStorage` (the keyring) |
| `updates`                 | absent         | Live updates of the web code   | `electron-updater`          |
| `bundleVersion`           | absent         | The running web code's version | absent                      |

`secureStorage.set` fails where the system can't encrypt, such as Linux with no keyring: keep the
secret in memory then, never in `storage`. On the web, keep a session in an httpOnly cookie.

To add a native capability (camera, file picker, notifications…):

1. Add the method to `Platform` in `packages/platform/src/index.ts`.
2. Implement it in each app's `platform.ts` (TypeScript will flag any you miss).
3. Use it from `@app/ui` via `usePlatform()`.

Workspace packages ship TypeScript/`.vue` source (no build step); each app's
Vite compiles them.

## UI

- **Components live in `packages/ui/src/components/ui/`,** added with shadcn-vue's CLI. ESLint and
  Prettier skip the folder. Check the [catalogue](https://www.shadcn-vue.com/docs/components) before
  building a piece of UI, then run `pnpm ui:add <name>`. The CLI may write Tailwind v4 classes:
  convert them to 3.4, and check `git diff` for components it overwrote.
- **`@/` means `packages/ui/src`:** `tsconfig.base.json` and every shell's Vite (`vite.shared.ts`)
  map it.
- **One Tailwind setup** for every shell: `tailwind.config.ts` and `postcss.config.js`. The colour
  tokens are in `packages/ui/src/styles.css`.
- **Dialogs are responsive** (`components/responsive-dialog/`): a Dialog from 768px, or an
  AlertDialog for a confirmation (`alert`); below, a Drawer from the bottom. `HomeView.vue` has an
  example.
- **The theme is System, Light or Dark,** chosen in Settings → Appearance and kept in the platform's
  storage (`stores/theme.ts`).

### The app shell

- **The sidebar** (`components/layout/AppSidebar.vue`) collapses to icons, and is a drawer below
  768px. Its header and `PageHeader` have the same height, so their borders form one line.
- **Phones draw the app under their system bars,** so `styles.css` pads `#app` and the drawer by
  `--inset-*`. Nothing inside `#app` may be `100svh` tall. Text is 12.5% larger on phones.
- **Back closes an open dialog, drawer or menu first** (`lib/navigation.ts`, the router's guard, and
  Android's `backButton` listener in `apps/mobile/src/main.ts`). On the first page, Android puts the
  app away instead of closing it. A page's own back arrow uses `goUp`, so the history doesn't grow.
- **Settings** (`views/settings/`) is a menu beside the page from 1024px, and a list of pages below.
  A new section is an entry in `sections.ts` and a child route under `settings`.

## Adding pages

Pages live in `packages/ui/src/views/`, routes in `packages/ui/src/router/index.ts`.
Every app picks up a new route automatically.

1. Create `packages/ui/src/views/HelpView.vue`, starting with `<PageHeader title="Help" />` so that
   it has the sidebar button on phones.
2. Add it under the layout's `children`:
   ```ts
   { path: 'help', name: 'help', component: () => import('../views/HelpView.vue') },
   ```
3. Add it to `mainLinks` in `components/layout/AppSidebar.vue`, or link to it with
   `<RouterLink :to="{ name: 'help' }">Help</RouterLink>`.

`App.vue` only renders `<RouterView />`. The route tree decides the layout:
children of the `AppLayout` route render inside its `<RouterView />`. For a
page without the layout (login, splash), add it as a top-level route next to
the layout route, as `/download` is.

## Getting started

Requires Node 22.18+ and pnpm 11 (`corepack enable`).

```bash
pnpm install

pnpm dev:web        # PWA at http://localhost:5173
pnpm dev:desktop    # Electron with HMR
pnpm dev:mobile     # mobile shell in the browser (Capacitor plugins use web fallbacks)
```

### Mobile (Capacitor)

The native projects are committed in `apps/mobile/android` and `apps/mobile/ios`.
Edit them like any Android Studio / Xcode project (permissions, icons, signing).

```bash
pnpm cap:android       # build web, sync, open Android Studio (needs Android Studio + JDK 21)
pnpm cap:ios           # build web, sync, open Xcode (macOS only)
pnpm cap:sync          # build web + copy into both native projects
pnpm cap:open:android  # open without rebuilding
pnpm cap:open:ios
```

#### Android setup

1. Install Android Studio and run its setup wizard (installs the SDK in `~/Android/Sdk`).
2. In **Settings → Languages & Frameworks → Android SDK → SDK Platforms**, install
   **Android 16.0 (API 36)**, the version Capacitor 8 builds against, and create an emulator in
   **Device Manager**.
3. Install **JDK 21** (`sudo apt install openjdk-21-jdk-headless` on Ubuntu). Android Studio's
   bundled Java may be newer than the project's Gradle supports.
4. Add to `~/.bashrc` (SDK tools first, so an older system `adb` doesn't shadow them):
   ```bash
   export ANDROID_HOME="$HOME/Android/Sdk"
   export JAVA_HOME="/usr/lib/jvm/java-21-openjdk-amd64"
   export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
   ```

If a build fails with `Cannot query the value of this provider` or mentions a missing
`android.jar`, the API 36 platform install is incomplete: reinstall it from the SDK Manager.

The app version shown on Android/iOS comes from the native projects (`versionName` in
`android/app/build.gradle`, `MARKETING_VERSION` in Xcode), not from `package.json`.

#### Developing on a device or emulator

```bash
pnpm dev:android   # live reload on an Android emulator/device
pnpm dev:ios       # live reload on an iOS simulator/device (macOS only)
pnpm dev:mobile    # same app in a desktop browser (platform shows "web")
```

`dev:android` / `dev:ios` start Vite on your network, then run `cap run` with
live reload pointed at it, so edits reload on the device with real native
plugins. Capacitor asks which device to use; skip the prompt with
`pnpm dev:android --target <id>` (list ids with `pnpm exec cap run android --list`
in `apps/mobile`). The device must reach your computer over the network. Press
Ctrl+C to stop; that also restores the native project's config.

Run `pnpm cap:sync` after changing web code or adding a Capacitor plugin.
`cap sync` also rewrites the plugin paths in `android/capacitor.settings.gradle`
and `ios/App/CapApp-SPM/Package.swift`, so commit those changes after upgrading
dependencies. To generate app icons and splash screens for
both platforms, use [`@capacitor/assets`](https://github.com/ionic-team/capacitor-assets).

### Desktop (Electron)

```bash
pnpm dist:linux     # AppImage + .deb (x64, arm64) and .tar.gz (x64)
pnpm dist:win       # NSIS installer (x64, arm64) + portable .exe (x64)
pnpm dist:mac       # .dmg (must run on macOS)
pnpm dist:desktop   # targets for the current OS
```

Output goes to `apps/desktop/release/`. Targets live in
`apps/desktop/electron-builder.yml`; the icon is `apps/desktop/build/icon.png`
(512×512, converted per platform). Before shipping, replace the placeholder
`maintainer`, `author` and `homepage`.

- **Windows builds on Linux/macOS need [Wine](https://www.winehq.org/)**
  (`sudo apt install wine`). Without it, build on a Windows machine or a
  `windows-latest` CI runner.
- Code signing isn't configured. Unsigned Windows installers trigger a
  SmartScreen warning, and macOS builds need signing + notarization to open
  without a warning.
- Everything in the desktop app is a `devDependency`: Vite bundles the
  renderer, main and preload into `out/`, so electron-builder ships no
  `node_modules`. Only add a runtime `dependency` if the main process needs a
  package that can't be bundled (e.g. a native module).

The window shrinks to no less than 768×560 (`src/main/index.ts`): narrower, the app would switch to
its phone layout.

The renderer's Content-Security-Policy (`src/renderer/index.html`) only lets it reach itself. When
you add an API, allow its origin in `connect-src`.

The renderer runs with `contextIsolation` and `sandbox` on; it can only reach
the main process through the typed API in `src/preload` (contract in
`src/shared/api.ts`).

On some Linux distros, `pnpm dev:desktop` aborts with a `chrome-sandbox`
error. Fix it once with
`sudo chown root:root node_modules/.pnpm/electron@*/node_modules/electron/dist/chrome-sandbox && sudo chmod 4755 …/chrome-sandbox`.

### PWA

The web app manifest is `apps/web/manifest.json`. `vite-plugin-pwa` turns it
into `manifest.webmanifest` at build time and adds the `<link rel="manifest">`
tag, so don't add one to `index.html` yourself.

- **Name, colors, start URL:** edit them in `manifest.json`. Keep `theme_color`
  in sync with `<meta name="theme-color">` in `apps/web/index.html`.
- **Icons:** `apps/web/public/icons/` has 192px and 512px icons, a 512px
  maskable icon (logo inside the center 80% so Android can crop it to any
  shape) and a 180px `apple-touch-icon` for iOS. Replace the PNGs, keeping the
  names and sizes, or regenerate all of them with
  [`@vite-pwa/assets-generator`](https://vite-pwa-org.netlify.app/assets-generator/).
- **Shortcuts:** the long-press / right-click menu of the installed app.
  Shortcut URLs must match routes in `packages/ui/src/router/index.ts`.
- **Screenshots:** add entries to `screenshots` (with `form_factor: "wide"`
  for desktop) for Chrome's richer install dialog.
- **`id`:** identifies the installed app. Don't change it after release, or
  browsers treat the app as a new one.

### Hosting the web app

`apps/web/Dockerfile` builds the web app and serves it with nginx (`apps/web/nginx.conf`) on port
8080, with the installed apps' updates from the folder mounted at `/usr/share/nginx/updates`:

```bash
docker build -f apps/web/Dockerfile -t my-app-web .
docker run -p 8080:8080 -v /srv/my-app-updates:/usr/share/nginx/updates:ro my-app-web
```

Installed apps need HTTPS, so put a TLS proxy in front.

## Releases and updates

Installed apps update themselves from your own server, at `<APP_URL>/updates/`. `APP_URL` is where
the web app is hosted. Without it, builds work but never look for updates.

```bash
# 1. Raise the version in apps/desktop/package.json and apps/mobile/package.json, and for a new APK
#    versionName and versionCode in apps/mobile/android/app/build.gradle.
# 2. Build the release and copy it to the server (leave APP_UPDATES_RSYNC out to copy it yourself):
APP_URL=https://app.example.com APP_UPDATES_RSYNC=myhost:/srv/my-app-updates \
  pnpm release            # or release:desktop, release:mobile, release:android
```

- **Desktop (Linux):** `electron-updater` checks at each start and every 6 hours, and installs a new
  version when the app quits. Windows and macOS aren't in the release script.
- **Android:** the app takes new web code without a new APK, with
  [Capgo's updater](https://github.com/Cap-go/capacitor-updater) in manual mode: nothing goes to
  Capgo. A bundle starts the next time the app is opened, and one that fails to start rolls back.
  - **Native changes need a new APK:** raise `versionName`, and set `minNativeVersion` in
    `apps/mobile/package.json` to it, so older APKs don't take bundles they can't run.
  - **A published bundle is never rebuilt,** since phones check its checksum: raise the version.
- **iOS:** the updater is in the app, but nothing here builds or publishes an iOS app.
- **Settings → About** has Check for updates. **`/download`** in the web app offers the newest
  Linux installers and APK.

### Signing the APK

Android only installs an update signed with the same key as the installed app, so
`release:android` stops without a release key. `pnpm release:android --debug` builds a
debug-signed APK to test with, and publishes nothing.

1. Create the keystore once: `keytool -genkeypair -v -keystore ~/.android/my-app-release.jks -alias my-app -keyalg RSA -keysize 4096 -validity 10000`
2. **Back it up with its password.** Without them, no installed app takes an update again.
3. Write `apps/mobile/android/keystore.properties` (git-ignored):
   ```properties
   storeFile=~/.android/my-app-release.jks
   storePassword=…
   keyAlias=my-app
   keyPassword=…
   ```

## Scripts

| Command              | What it does                                               |
| -------------------- | ---------------------------------------------------------- |
| `pnpm dev:android`   | Live reload on an Android device/emulator                  |
| `pnpm dev:ios`       | Live reload on an iOS device/simulator                     |
| `pnpm build`         | Typecheck + build all three apps                           |
| `pnpm typecheck`     | `vue-tsc` across every package                             |
| `pnpm test`          | Unit tests (Vitest)                                        |
| `pnpm ui:add <name>` | Add a shadcn-vue component                                 |
| `pnpm release`       | Build a release (`release:desktop`, `:mobile`, `:android`) |
| `pnpm lint`          | ESLint (flat config, Vue + typescript-eslint)              |
| `pnpm lint:fix`      | ESLint with autofix                                        |
| `pnpm format`        | Format everything with Prettier                            |
| `pnpm format:check`  | Check formatting (for CI)                                  |

## Renaming

Search-replace `com.example.vuemultiplatform` (Capacitor + electron-builder app ID; move
`MainActivity.java` to match), `Vue Multiplatform` (display name, also `APP_NAME` in
`packages/ui/src/app.ts`), `vue-multiplatform` (package and file names), and the `@app/` package
scope. The icon is in `apps/web/public/icon.svg` and `packages/ui/src/components/AppMark.vue`.
