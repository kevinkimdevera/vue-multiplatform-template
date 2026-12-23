# Desktop (Electron)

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
