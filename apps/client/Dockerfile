# The `web` image: Caddy with the client build and the project rules (ADR-0003).
# Build from the repository root, where the lockfile lives:
#   docker build -f apps/client/Dockerfile -t sala15-web .

# Manifests only, so dependency layers are reused while they do not change.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/client/package.json apps/client/
COPY libs/shared-types/package.json libs/shared-types/
RUN npm ci --workspace client
COPY libs libs
COPY apps/client apps/client
RUN npm run build --workspace client

FROM caddy:2-alpine
# Links the published package to its repository in GitHub.
LABEL org.opencontainers.image.source=https://github.com/CristianAntVal85/Sala-15
# The port is above 1024, so the binary needs no capability to bind it. Removing
# it lets the container start even with every capability dropped.
RUN setcap -r /usr/bin/caddy
COPY infra/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/apps/client/dist/client/browser /srv
USER 1000
EXPOSE 8080
