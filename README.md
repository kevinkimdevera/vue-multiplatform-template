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

## Getting started

Requires Node 22.18+ and pnpm 11 (`corepack enable`).

```bash
pnpm install

pnpm dev:web        # PWA at http://localhost:5173
pnpm dev:desktop    # Electron with HMR
pnpm dev:mobile     # mobile shell in the browser (Capacitor plugins use web fallbacks)
pnpm dev:android    # live reload on an Android device or emulator (docs/mobile.md has the set-up)
```

## Making it yours

1. **Rename it.** Search and replace:
   - `com.example.vuemultiplatform`, the app ID in Capacitor and electron-builder. Move
     `MainActivity.java` to match.
   - `Vue Multiplatform`, the display name, also `APP_NAME` in `packages/ui/src/app.ts`.
   - `vue-multiplatform`, in package and file names.
   - `@app/`, the package scope.
2. **Replace the icons:** `apps/web/public/icon.svg`, `packages/ui/src/components/AppMark.vue`, the
   [PWA's](docs/web.md), the [phone apps'](docs/mobile.md) and the [desktop app's](docs/desktop.md).
3. **Set your colours** in `packages/ui/src/styles.css` ([docs/ui.md](docs/ui.md#theme)).
4. **Set the placeholders** `maintainer`, `author` and `homepage` in `apps/desktop`.
5. **Replace the example page,** `views/HomeView.vue`, and its store, `stores/counter.ts`
   ([adding a page](docs/architecture.md#adding-a-page)).
6. **Before the first release,** set `APP_URL` and create the signing key
   ([docs/releases.md](docs/releases.md)).

## Docs

| Doc                                          | Covers                                                                     |
| -------------------------------------------- | -------------------------------------------------------------------------- |
| [docs/architecture.md](docs/architecture.md) | How the apps share code, the `Platform` contract, storage, adding pages    |
| [docs/ui.md](docs/ui.md)                     | shadcn-vue, Tailwind 3.4, dialogs, the app shell, phones, theme, UI text   |
| [docs/code-style.md](docs/code-style.md)     | TypeScript, Vue, comments, tests                                           |
| [docs/workflow.md](docs/workflow.md)         | Checks, branches, commits, pull requests, CI, dependencies, security fixes |
| [docs/web.md](docs/web.md)                   | The PWA's manifest and icons, and hosting it                               |
| [docs/mobile.md](docs/mobile.md)             | Android and iOS set-up and development                                     |
| [docs/desktop.md](docs/desktop.md)           | Electron packages and security                                             |
| [docs/releases.md](docs/releases.md)         | Releasing, self-hosted updates, signing the APK                            |

[AGENTS.md](AGENTS.md) has the short version of the rules, for coding agents. `CLAUDE.md` loads it.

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

## Tested platforms

Last checked 2026-12-23 on Linux (x86_64), Node 24, pnpm 11, except where a date says otherwise.

| Target                    | Builds | Runs | Notes                                                                                                                      |
| ------------------------- | :----: | :--: | -------------------------------------------------------------------------------------------------------------------------- |
| PWA (web)                 |   ✅   |  ✅  | Clicked through at desktop and phone widths in Chromium; not yet installed as an app. The Docker image isn't tested        |
| Mobile app in browser     |   ✅   |  ✅  | `pnpm dev:mobile`, 2026-10-29                                                                                              |
| Android (Capacitor)       |   ✅   |  ⏳  | Debug APK built. Last run on an emulator (Android 17) on 2026-10-29, before the app shell and updates; no signed APK yet   |
| iOS (Capacitor)           |   ❌   |  ❌  | Needs macOS + Xcode; only `cap sync ios` was run                                                                           |
| Electron on Linux         |   ✅   |  ✅  | The packaged x64 app's pages, storage and encrypted storage                                                                |
| Electron Linux packages   |   ✅   |  ⏳  | AppImage, .deb and .tar.gz for x64; arm64 last built 2026-10-29. None installed                                            |
| Electron Windows packages |   ❌   |  ⏳  | Building on Linux needs Wine (not installed)                                                                               |
| Electron macOS package    |   ⏳   |  ⏳  | An unsigned app folder was built on Linux; the .dmg needs macOS                                                            |
| Updates                   |   ⏳   |  ⏳  | The phone bundle and its manifest were built; the desktop feed and a real update from one version to the next are untested |

✅ works · ❌ fails or not possible on this machine · ⏳ not tested yet
