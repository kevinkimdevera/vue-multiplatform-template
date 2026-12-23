# Mobile (Capacitor)

The native projects are committed in `apps/mobile/android` and `apps/mobile/ios`.
Edit them like any Android Studio / Xcode project (permissions, icons, signing).

```bash
pnpm cap:android       # build web, sync, open Android Studio (needs Android Studio + JDK 21)
pnpm cap:ios           # build web, sync, open Xcode (macOS only)
pnpm cap:sync          # build web + copy into both native projects
pnpm cap:open:android  # open without rebuilding
pnpm cap:open:ios
```

## Android setup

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

## Developing on a device or emulator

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
