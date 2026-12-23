# Guide for coding agents

A pnpm monorepo: one Vue 3 and TypeScript app that runs as a PWA, on Android and iOS (Capacitor) and
on the desktop (Electron). This file has the rules. [docs/README.md](docs/README.md) says how each
part works, and why.

## Layout

| Path                 | What it is                                                             |
| -------------------- | ---------------------------------------------------------------------- |
| `packages/ui/`       | `@app/ui`: everything people see, and the stores and logic behind it   |
| `packages/platform/` | `@app/platform`: what an app can ask of its platform (`usePlatform()`) |
| `apps/web/`          | The PWA, and how it is hosted                                          |
| `apps/mobile/`       | Android and iOS                                                        |
| `apps/desktop/`      | Electron                                                               |
| `scripts/release.ts` | Builds a release and the update files that installed apps read         |

## Read before changing

| If you're changing…                    | Read                                         |
| -------------------------------------- | -------------------------------------------- |
| A page, a store, storage or `Platform` | [docs/architecture.md](docs/architecture.md) |
| Anything people see                    | [docs/ui.md](docs/ui.md)                     |
| Any code                               | [docs/code-style.md](docs/code-style.md)     |
| Dependencies, CI, or a security alert  | [docs/workflow.md](docs/workflow.md)         |
| The PWA's manifest or hosting          | [docs/web.md](docs/web.md)                   |
| Android or iOS                         | [docs/mobile.md](docs/mobile.md)             |
| Electron                               | [docs/desktop.md](docs/desktop.md)           |
| Versions, updates, signing             | [docs/releases.md](docs/releases.md)         |

## Rules

1. **Shared UI talks only to `usePlatform()`,** never to `window.desktop` or Capacitor.
2. **Build UI from shadcn-vue.** Check its [catalogue](https://www.shadcn-vue.com/docs/components)
   first, add with `pnpm ui:add <name>`, never by hand, and convert Tailwind v4 classes to 3.4. When a
   catalogue component would replace something hand-built, suggest it and let the user choose.
3. **Dialogs use `components/responsive-dialog/`.** Colours use the tokens. Check Light and Dark, wide
   and at phone width.
4. **Back closes what is open first,** and a page's back arrow uses `goUp`.
5. **Secrets go in `secureStorage`,** never in `storage`. Never commit a key, an `.env` or a keystore,
   and never print their values.
6. **Never rebuild a published version.** Raise it instead, and raise `minNativeVersion` when the web
   code needs a newer native app.
7. **Tests never call real services.**
8. **Keep the docs current,** in the same change as the code.

## Checks before you call a change done

`pnpm build`, `pnpm test`, `pnpm lint` and `pnpm format:check`, then look at what you changed in the
app. [docs/workflow.md](docs/workflow.md#checks-before-a-change-is-done) has what else to run. When a
check can't run, say so and say why.

## Git

- **Don't commit, push or open a pull request unless asked.** Never commit to `main` directly.
- **Commit messages** follow Conventional Commits. **Pull requests** have Summary and Testing sections.
