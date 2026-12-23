# Code style

Prettier formats and ESLint checks: `pnpm format` and `pnpm lint:fix`. VS Code does the first on save,
with the recommended extensions. This page is what they don't catch.

## TypeScript

- **Strict, and ES modules,** with no semicolons, single quotes, two spaces and lines up to 100
  characters.
- **Treat data from outside as `unknown`** (a server's answer, a stored value, a message to Electron's
  main process) and check it before use. `parseUpdateManifest` in `lib/updates.ts` returns null for
  anything that isn't a manifest.
- **Give states a name.** A union such as `UpdateStatus` (`{ state: 'ready'; version: string }`) can't
  hold a mix that makes no sense, where several booleans can.
- **Mark a promise you don't wait for** with `void`, and handle its failure.
- **Scripts are TypeScript that Node runs as it is** (`node scripts/release.ts`), so use only syntax
  that can be stripped: no enums or parameter properties. Call programs with `execFileSync` and a list
  of arguments, not a shell string.

## Vue

- **`<script setup lang="ts">`,** with the script before the template.
- **Declare props, emits and models with types:** `defineProps<{ title: string }>()`,
  `defineModel<boolean>('open')`.
- **Write handlers as inline functions:** `@click="() => reset()"`, so the event isn't passed as an
  argument by accident.
- **Stores are setup stores** (`defineStore('name', () => …)`), which can call `usePlatform()`.
- **Load pages lazily** in the router (`() => import(…)`), except the first one.
- **Import with `@/` in components.** In `lib/` and `stores/`, use relative paths: Vitest has no `@/`
  alias set up.

## Comments

- **Say why, not what,** in short plain sentences. The code already says what it does.
- **A function others use gets a `/** … */`** when its name doesn't tell the whole story: what it
  returns when there is nothing, when it fails.
- **Explain a number or an odd line** where it stands: why 768px, why two writes wait for each other.

## Tests

- **Unit tests are beside the code,** as `<name>.spec.ts`, and run with `pnpm test` (Vitest).
- **Put logic that can go wrong in `lib/`,** as functions that take what they need as arguments. They
  can then be tested without a browser or a device: `cameFrom(path, entry)` takes the history entry.
- **Name a test as a sentence about the behaviour:** "is not a push or a replace".
- **Tests never call real services.**
- **Look at UI changes in the app,** wide and at phone width, in Light and Dark. No test does that.
