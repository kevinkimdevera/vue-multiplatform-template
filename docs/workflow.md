# Workflow

## Checks before a change is done

| What you changed                        | Run                                                                                          |
| --------------------------------------- | -------------------------------------------------------------------------------------------- |
| Anything                                | `pnpm build` (typechecks too), `pnpm test`, `pnpm lint`, `pnpm format:check`                 |
| The UI                                  | Look at it with `pnpm dev:web`, wide and at phone width, in Light and Dark                   |
| `apps/desktop`, or `Platform`           | Try it in `pnpm dev:desktop`                                                                 |
| `apps/mobile`, or `Platform`            | Try it in `pnpm dev:android`. The browser (`pnpm dev:mobile`) has none of the native plugins |
| Packages that build or package the apps | `pnpm dist:linux`, `pnpm cap:sync` and `pnpm release:android --debug` with an `APP_URL`      |

**When a check can't run, say so** and say why.

## Git and pull requests

- **Branch from `main`** (`feat/…`, `fix/…`, `docs/…`). Don't commit to `main` directly.
- **Commit messages follow [Conventional Commits](https://www.conventionalcommits.org).**
  - Give a scope when the change is in one area: `feat(ui)`, `fix(mobile)`, `docs(desktop)`,
    `chore(deps)`.
  - The subject is imperative and says what changes for the user, as in
    `fix(mobile): close open dialogs on Back`.
  - The body says why.
- **A pull request has Summary and Testing sections.** Testing lists what you ran and what you
  couldn't.
- **Merge only when CI passes.**
- **Update the docs in the same change** as the code they describe.

## CI

`.github/workflows/ci.yml` runs the build, tests, lint and formatting on every pull request and on
`main`.

- **It is one job,** because each job pays for its own install.
- **Every check runs even when an earlier one fails,** so one run shows all the failures.
- **A new push to a pull request cancels its older run.**
- **It doesn't** open the apps, package the desktop app, build an APK or build the Docker image.

## Secrets

- **Never commit** keys, tokens, `.env` files or a keystore. Git ignores `.env*`, `keystore.properties`,
  `*.jks` and `*.keystore`.
- **Nothing in an app is secret.** Everything Vite puts in a bundle can be read by whoever has the app,
  `VITE_` variables included. Keep a key on a server and have the app call that.

## Dependencies

- **`pnpm-lock.yaml` is committed,** and CI installs exactly what it says.
- **Plugins that update the app or keep secrets have an exact version** (`electron-updater`,
  `@capgo/capacitor-updater`, `@aparajita/capacitor-secure-storage`), so they change only on purpose.
- **Build scripts of dependencies don't run** unless `pnpm-workspace.yaml` lists the package under
  `allowBuilds`.
- **After updating Capacitor or one of its plugins,** run `pnpm cap:sync` and commit what it changes in
  `android/` and `ios/`. Raise the native version too ([releases.md](releases.md)).

### Fixing a security alert

1. **See what is affected:** `pnpm audit`, then `pnpm why -r <package>` for who asks for it.
2. **Update the package that asks for it,** if a newer version uses a patched release.
3. **Otherwise add an override** in `pnpm-workspace.yaml`, limited to the vulnerable versions:
   `'tar@<8.0.2': ^8.0.2`. Remove it once `pnpm why` shows that every parent has moved on.
4. **Keep the change small.** `pnpm update --depth Infinity` also moves many packages that have no
   alert: check the lockfile's diff.
5. **Run the packaging checks above.** An override can jump a major version that the parent never
   tried, and CI doesn't package the apps.
