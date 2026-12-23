# Build from the repo root: docker build -f apps/web/Dockerfile -t my-app-web .
# Run it with the installed apps' updates (scripts/release.ts):
#   docker run -p 8080:8080 -v /srv/my-app-updates:/usr/share/nginx/updates:ro my-app-web
FROM node:24-slim AS build
WORKDIR /repo
RUN corepack enable
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY packages/platform/package.json packages/platform/
COPY packages/ui/package.json packages/ui/
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile --filter @app/web... --filter vue-multiplatform-template
COPY tsconfig.base.json tailwind.config.ts postcss.config.js vite.shared.ts ./
COPY packages packages
COPY apps/web apps/web
RUN pnpm --filter @app/web build

FROM nginx:1.27-alpine
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
