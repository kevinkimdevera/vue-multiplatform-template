# Releases and updates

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

## Signing the APK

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
