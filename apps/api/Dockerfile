# Build from the repository root, where the lockfile lives:
#   docker build -f apps/api/Dockerfile -t sala15-api .

# Manifests only, so dependency layers are reused while they do not change.
FROM node:24-alpine AS manifests
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/
COPY libs/shared-types/package.json libs/shared-types/

FROM manifests AS build
# The postinstall script runs `prisma generate`, which needs the schema.
COPY apps/api/prisma apps/api/prisma
COPY apps/api/prisma.config.ts apps/api/
RUN npm ci --workspace api
COPY libs libs
COPY apps/api apps/api
RUN npm run build --workspace api

# One-off container that applies pending migrations before a new version starts.
# It keeps the Prisma CLI out of the image that serves requests, and installs only
# that CLI, at the version of the API, to stay small.
FROM node:24-alpine AS migrate
WORKDIR /app
COPY apps/api/package.json /tmp/api.json
RUN npm install --no-audit --no-fund \
  "prisma@$(node -p "require('/tmp/api.json').devDependencies.prisma")" dotenv \
  && npm cache clean --force
COPY apps/api/prisma prisma
COPY apps/api/prisma.config.ts ./
USER node
CMD ["npx", "--no-install", "prisma", "migrate", "deploy"]

FROM manifests AS dependencies
# No scripts: the Prisma CLI is a dev dependency and the client is already compiled.
# Omitting optional packages also drops the CLI and TypeScript, optional peers of @prisma/client.
RUN npm ci --workspace api --omit=dev --omit=optional --ignore-scripts && npm cache clean --force

FROM node:24-alpine
# Links the published package to its repository in GitHub.
LABEL org.opencontainers.image.source=https://github.com/CristianAntVal85/Sala-15
ENV NODE_ENV=production
WORKDIR /app
COPY --from=dependencies /app ./
COPY --from=build /app/apps/api/dist apps/api/dist
WORKDIR /app/apps/api
# Unprivileged user that ships with the official Node image.
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
