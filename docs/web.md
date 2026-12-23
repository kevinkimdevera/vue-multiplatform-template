# Web app (PWA)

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

## Hosting the web app

The web app uses real URLs, so its server must answer unknown paths with `index.html`, as the nginx
config here does.

`apps/web/Dockerfile` builds the web app and serves it with nginx (`apps/web/nginx.conf`) on port
8080, with the installed apps' updates from the folder mounted at `/usr/share/nginx/updates`:

```bash
docker build -f apps/web/Dockerfile -t my-app-web .
docker run -p 8080:8080 -v /srv/my-app-updates:/usr/share/nginx/updates:ro my-app-web
```

Installed apps need HTTPS, so put a TLS proxy in front.
