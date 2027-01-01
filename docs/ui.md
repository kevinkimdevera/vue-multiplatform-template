# UI

The UI is built from [shadcn-vue](https://www.shadcn-vue.com) components on reka-ui, styled with
Tailwind CSS 3.4.

## Use shadcn-vue first

- **Check the [catalogue](https://www.shadcn-vue.com/docs/components) before building any piece of
  UI,** and `packages/ui/src/components/ui/` for what is already here. Don't hand-roll dialogs,
  drawers, menus, selects, switches, toggles, tooltips, empty states, spinners, list items or form
  fields.
- **Add a component with the CLI, never by hand:** `pnpm ui:add <name>`. Then convert its Tailwind v4
  classes ([below](#converting-to-tailwind-34)).
- **Check `git diff` afterwards.** A component that needs one you have stops at a prompt to overwrite
  it. Say no, above all for `button`, which has sizes of its own (`icon-sm`, `icon-lg`). With
  `--overwrite` the CLI replaces yours: restore the ones you didn't mean to change.
- **Leave `components/ui/` as the CLI writes it,** apart from the conversions. ESLint and Prettier skip
  the folder, so a component stays easy to compare with a newer version.
- **When nothing fits,** compose it from shadcn-vue's parts in a feature folder
  (`components/<feature>/`), as `components/responsive-dialog/` does.
- **Icons** come from `@lucide/vue`. Some components, such as `sonner` and `number-field`, arrive
  importing `lucide-vue-next`, which isn't installed: change it.
- **`sonner` also needs its stylesheet:** import `vue-sonner/style.css` in its `Sonner.vue`.
- **If pnpm stops on a new dependency's build script,** list it in `pnpm-workspace.yaml` under
  `allowBuilds`: `false` unless the package can't work without it.

### Converting to Tailwind 3.4

The CLI may write Tailwind v4 classes. Tailwind 3.4 ignores them **silently**: no error, only a broken
layout. Search each new component for these:

| v4 (from the CLI)                                            | v3.4 (what works here)                                                                              |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `w-(--sidebar-width)`                                        | `w-[--sidebar-width]`                                                                               |
| `shadow-[0_0_0_1px_var(--sidebar-border)]`                   | `shadow-[0_0_0_1px_hsl(var(--sidebar-border))]`: the colour variables hold HSL numbers, not colours |
| `var(--color-muted-foreground)`, in classes or inline styles | `hsl(var(--muted-foreground))`: v4's `--color-*` variables don't exist here                         |
| `mt-0!` (important, as a suffix)                             | `!mt-0`                                                                                             |
| `field-sizing-content`                                       | `[field-sizing:content]`                                                                            |
| `[a]:hover:` (an element selector without `&`)               | `[&:is(a)]:hover:`                                                                                  |
| `import … from "lucide-vue-next"`                            | `@lucide/vue`                                                                                       |

Container queries (`@container/name`, `@md/name:`) work as they are, through a plugin in
`tailwind.config.ts`.

Then look at the component in the app, in Light and Dark.

## Dialogs

**Every dialog uses `components/responsive-dialog/`:** a Dialog in the middle from 768px, and below it
a Drawer from the bottom, which a thumb reaches and which leaves room for the keyboard.
`HomeView.vue` has an example.

- **`alert`** is for a confirmation: on a wide screen a click outside doesn't close it.
- **`ResponsiveDialogClose`** wraps one `Button`, as the control that closes it.
- **`scroll`,** on the content, is for a dialog longer than the screen.

## The app shell

- **The sidebar** (`components/layout/AppSidebar.vue`) collapses to icons, from its button, its edge or
  Ctrl/Cmd+B. A link's `tooltip` is its name when only the icon shows. Below 768px the sidebar is a
  drawer, which closes once a page opens.
- **Every page starts with `PageHeader`,** which has the sidebar's button. It is as tall as the
  sidebar's header (64px, 48px collapsed), so their borders form one line. Change both or neither.
- **Settings** (`views/settings/`) is one page. What takes one tap is a control
  on the page itself, as the theme is; only longer things, such as About, are links. Rows are
  `SettingsRow`s in `SettingsGroup`s, and say how things are now ("Version 1.2.0"), not what their
  page is about.

| Width      | What changes                                                                       |
| ---------- | ---------------------------------------------------------------------------------- |
| to 767px   | Phone: the sidebar is a drawer, dialogs come from the bottom, text is 12.5% larger |
| from 768px | The sidebar is beside the page. The desktop window's page can't get narrower       |

## Phones

- **The app draws under the system bars,** so `styles.css` pads `#app` and the sidebar's drawer by
  `--inset-*`. Anything else fixed to a screen edge needs the same padding, as the bottom drawer has.
  Use these variables rather than `env()`, which isn't reliable in Android's WebView.
- **Nothing inside `#app` may be `100svh` tall:** `#app` is already shorter by the bars, so the bottom
  would go under the gesture bar. Use `h-full` and `min-h-0`.
- **Size text and spacing in `rem`** (Tailwind's own classes), so they grow with the larger root size.
- **Give touch controls room:** about 44px for the ones a page depends on, as Settings' back arrow has
  (`size-11`).

### Back

Back is a phone's most used button, so it does what people expect:

1. **It closes an open dialog, drawer or menu first,** and leaves the page only once nothing is open
   (`closeTopLayer` in `lib/navigation.ts`; the router's guard uses it, and Android's `backButton`
   listener in `apps/mobile/src/main.ts`). reka-ui's layers work with it as they are. An overlay of
   your own needs a role and `data-state="open"`, and must close on Escape.
2. **It goes back a page.** On the first page, Android puts the app away instead of closing it.

**A page's own back arrow uses `goUp`,** not a link to the page above. A link adds a page to the
history, so Back would reopen the page just left.

## Theme

- **Use the colour tokens** (`bg-background`, `text-muted-foreground`, `border`, `bg-sidebar`), never
  raw colours. They are CSS variables in `packages/ui/src/styles.css`, mapped in `tailwind.config.ts`.
- **To rebrand,** change `--primary`, `--primary-foreground` and `--ring`, in both `.light` and `.dark`.
- **The theme is System, Light or Dark,** chosen in Settings and kept in the platform's
  storage (`stores/theme.ts`). Check every change in Light and Dark.
- **Bundle fonts and images** with the app. The desktop app's Content-Security-Policy only loads from
  the app itself, and an installed app may be offline.

## Text

- **Write plain, short sentences** in sentence case. Name a button after what it does: "Reset", not
  "OK".
- **Say what happened and what to do next:** "Couldn't check for updates. Check your connection and
  try again."
- **Take the app's name from `APP_NAME`** (`packages/ui/src/app.ts`).
- **Text is in English, in the components.** To support more languages, add
  [vue-i18n](https://vue-i18n.intlify.dev) before the text grows.

## Accessibility

- **An icon-only button has an `aria-label`,** and an icon beside text has `aria-hidden="true"`.
- **The open page's link** has `aria-current="page"`.
- **A message that changes on its own** (a check's result, a save) has `role="status"`.
- **Each page has one `h1`.** `PageHeader` is it, unless the page has its own heading: then pass
  `as="p"`.
- **A tooltip on a disabled control** needs a focusable wrapper, since a disabled element gets no
  pointer or focus events: a `span` with `tabindex="0"` inside `TooltipTrigger as-child`.
- **reka-ui's `Select` can't hold an empty value.** Give "not set" a value of its own and map it back.
