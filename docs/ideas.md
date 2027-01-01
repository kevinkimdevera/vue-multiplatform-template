# Ideas for the template

What an app made from this template changed or added, and the template could take over. Nothing here is
in the code yet: move a point to the doc it belongs in when it's built, and take it off this page.

**S** is an hour or so, **M** a day, **L** more.

## Do first

### A script for making it yours (M)

The name and ID are in about 20 files: Capacitor, Gradle, the Java package's folder, `strings.xml`, Xcode,
Electron, the PWA's manifest, three `index.html` files, the Dockerfile and the release script. A
`pnpm rename "My App" com.example.myapp` would do them all, and make the 35 icons and splash screens from
one SVG. `@resvg/resvg-js` draws them without a browser or ImageMagick.

## A layout for phone apps

### Bottom tabs, as a choice (M)

The sidebar suits desktop apps. An app made for phones first wants tabs at the bottom, and the same layout
in a centred column of 40rem on a wide screen. Offer it as a second layout beside `AppLayout`:

- **Muted, and in the primary colour when open,** with `aria-current`. Its colour runs down under the
  gesture bar.
- **Away while the keyboard is open.** A text field has the focus and `visualViewport` is under 75% of the
  tallest it has been at this width. Both, since Back can hide the keyboard and leave the focus.
- **Tabs don't pile up in the history.** From the first tab, push; from any other, replace. Back then goes
  to the first tab, and from there out of the app.
- **`PageHeader` takes `back`,** the page above, and shows the arrow itself.

## Pieces most apps need

- **`useSubmit` (S):** a form's `pending` and `error`, sent once at a time, with the error in words.
- **`ConfirmDialog` (S):** built on `responsive-dialog`. It stays open with the message when it fails.
- **`attempt(promise)` (S):** for what shows its own result. Only a failure says something, in a toast at
  the top, clear of the keyboard.
- **`AppError` (S):** errors with a kind (`offline`, `signed-out`, `gone`, `refused`) and words for the
  person, so that each page needn't work out what a failed call means.
- **Which pages may open (M):** `meta.access` on a route, and one pure function that says where to go
  instead. With tests, and a `?redirect=` that can't leave the app.
- **A place for the server's address (S):** set for each shell in `vite.shared.ts`. The dev server passes
  `/api` on, and the service worker leaves `/api` alone.
- **A small API (L):** `apps/api` on plain `node:http`. Node runs the TypeScript as it is, so it needs no
  build step. For apps that must keep a key away from the browser.

## Working without a connection

The PWA already opens offline, but an app's data doesn't. What worked (L together, but each helps alone):

- **Open with what the device kept,** and check the session after. In a shop, a weak signal keeps a call
  hanging for minutes rather than failing: count 8 seconds without an answer as no connection.
- **An outbox for changes.** Each shows at once, is kept on the device and is sent later. The app picks the
  new row's ID, so that sending it again after a lost answer doesn't make a second one.
- **One queue for each row.** Quick taps go in order, those that wait are sent together, and an older
  answer never comes back over a newer tap.
- **Say it in one place:** a bar above the tabs, with how many changes wait.
- **Don't trust `navigator.onLine`** to mean that the server can be reached. Try again every 15 seconds
  while something waits, and when the app is opened again.
- **Load everything again on coming back.** A phone that slept missed the live changes.

## If it gets an Appwrite version

Found on Appwrite 2.0.0. Check them again on newer versions.

- **Match the SDK to the server.** Each has the version it was made for in its
  `X-Appwrite-Response-Format`: `appwrite` 27 and `node-appwrite` 29 are for 2.0.0.
- **A database ID with dots gets no live updates.** Use dashes.
- **Changing permissions with `updateRows` isn't enough.** Someone who lost a row still finds it in a
  listing. Use `updateRow` for each.
- **Signing in over the live connection breaks it** when nothing is subscribed yet. Put a short token in the
  address instead (`client.setJWT`).
- **An ended session isn't an error when rows are listed:** there are just none. Check the account beside it
  before replacing what the device has.
- **An installed app gets the session in `localStorage`** from the SDK. Move it to `secureStorage`.
- **Test access against a real server.** Unit tests with a stand-in found none of these.
