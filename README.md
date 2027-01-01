# Sala 15

Streaming platform for short films. Learning and portfolio project.

**Status:** early development. See [`docs/plan.md`](docs/plan.md) for the implementation plan and [`docs/documentacion-plataforma-cortometrajes.md`](docs/documentacion-plataforma-cortometrajes.md) for the platform documentation.

## Requirements

- Node.js 24 (see `.nvmrc`)
- Docker, for the local database and the integration tests

## Commands

Run from the repository root; each one covers every workspace that defines it.

| Command                    | What it does                  |
| -------------------------- | ----------------------------- |
| `npm run lint`             | Lints the API and the client  |
| `npm test`                 | Runs the unit tests once      |
| `npm run test:integration` | Runs the integration tests    |
| `npm run build`            | Builds the API and the client |
| `npm run format:check`     | Checks formatting             |

## Development data

To fill the local database with fictitious films and directors (development only, safe to run again):

```bash
docker compose -f infra/docker-compose.yml up -d --wait
cd apps/api
npx prisma migrate dev
npx prisma db seed
```

It needs `DATABASE_URL` in `apps/api/.env`, and refuses to run unless the database is on `localhost`. The seeded films have no video.

## Authentication

The API needs `JWT_SECRET` in `apps/api/.env`, with at least 32 characters. Generate one with `openssl rand -hex 32`. Use a different one on each machine and never commit it.

Every route asks for an access token in the `Authorization: Bearer <token>` header, except the ones marked with `@Public()`. `@Roles()` also limits a route to some roles.

| Route                       | What it does                                                                |
| --------------------------- | --------------------------------------------------------------------------- |
| `POST /api/v1/auth/login`   | Returns an access token (15 minutes) and sets the refresh token in a cookie |
| `POST /api/v1/auth/refresh` | Uses the cookie to return a new access token and replaces the cookie        |
| `POST /api/v1/auth/logout`  | Ends the session in the database and deletes the cookie                     |

The cookie is `HttpOnly`, so JavaScript cannot read it. A session ends after 30 days without use.

Login allows 5 attempts per minute from each IP address and answers 429 after that. Failed and blocked attempts are logged with the address, without the email or the password.

## End-to-end tests

Playwright drives a browser against the real client, API and database. It needs Docker, starts a throwaway PostgreSQL with its own admin and uses ports 3100 and 4300, so your development setup is not touched.

```bash
npm exec -w e2e -- playwright install chromium   # once
npm run build -w api
npm run test:e2e
```

CI runs them on every merge to `main`; if they fail, nothing is published or deployed.

## Admin accounts

Each person who manages the platform gets their own account. With the database running and its migrations applied:

```bash
cd apps/api
npm run build
node dist/users/create-admin.cli.js
```

The command asks for an email and a password of at least 12 characters, and fails if the email already exists. On the server, run it inside the running container:

```bash
cd ~/sala15
docker compose exec api node dist/users/create-admin.cli.js
```

## Docker images

Build the API image from the repository root:

```bash
docker build -f apps/api/Dockerfile -t sala15-api .
```

To run it against the local database (`docker compose -f infra/docker-compose.yml up -d`):

```bash
docker run --rm -p 127.0.0.1:3000:3000 --network sala15_default \
  -e DATABASE_URL=postgresql://sala15:sala15@postgres:5432/sala15 \
  -e JWT_SECRET=$(openssl rand -hex 32) sala15-api
```

Build the web image, which is Caddy with the client build and the rules in [`infra/Caddyfile`](infra/Caddyfile) ([ADR-0003](docs/adr/0003-contenedor-web-con-su-propio-caddy.md)):

```bash
docker build -f apps/client/Dockerfile -t sala15-web .
```

It listens on port 8080 and forwards `/api` to `api:3000` (override it with `API_UPSTREAM`).

## Production stack

[`infra/docker-compose.prod.yml`](infra/docker-compose.prod.yml) runs `web`, `api` and `postgres` without publishing any port. It needs:

| Variable            | Value                                                            |
| ------------------- | ---------------------------------------------------------------- |
| `POSTGRES_PASSWORD` | Required. Letters and digits only, because it goes inside a URL  |
| `JWT_SECRET`        | Required. At least 32 random characters; signs the access tokens |
| `API_IMAGE`         | Optional. Defaults to the local `sala15-api`                     |
| `WEB_IMAGE`         | Optional. Defaults to the local `sala15-web`                     |

To try it locally, build both images and put a test Caddy in front of it, in the place of the shared one:

```bash
docker network create proxy
export POSTGRES_PASSWORD=localtest
export JWT_SECRET=$(openssl rand -hex 32)
docker compose -f infra/docker-compose.prod.yml up -d --wait
docker run -d --rm --name sala15-edge --network proxy -p 127.0.0.1:8081:80 \
  caddy:2-alpine caddy reverse-proxy --from :80 --to sala15-web:8080
curl http://127.0.0.1:8081/api/v1/health
```

To remove everything, including the test database:

```bash
docker rm -f sala15-edge
docker compose -f infra/docker-compose.prod.yml down -v
docker network rm proxy
```

## Deployment

Every push to `main` deploys by itself. The `CI` workflow runs the checks, publishes the images tagged with the first 12 characters of the commit, and runs [`infra/deploy.sh`](infra/deploy.sh) on the server over SSH. The script:

1. Downloads the production compose file from `main` and pulls the images of that tag.
2. Applies pending migrations. If one fails, the running version is left untouched.
3. Starts the new version. If it does not become healthy, the previous one is restored.

The workflow then checks `/api/v1/health` on the public site.

### Go back to a previous version

The clean way is to revert the change in a pull request: merging it deploys again.

If the site is broken and cannot wait, run the script on the server with an earlier tag:

```bash
~/sala15/deploy.sh <tag>
```

- The tag is the first 12 characters of a commit of `main` that was deployed automatically.
- The next merge to `main` deploys on top, so revert the faulty change too.
- Migrations are not undone: going back does not restore the database.

### Server setup

Done once, by hand:

- `infra/deploy.sh` is copied to `~/sala15/deploy.sh` with permissions 700. It is not updated by deployments: copy it again when it changes.
- A dedicated SSH key, limited in `authorized_keys` to that script: `restrict,command="/home/<user>/sala15/deploy.sh" ssh-ed25519 ...`.
- Repository secrets `DEPLOY_SSH_KEY`, `DEPLOY_HOST`, `DEPLOY_USER` and `DEPLOY_KNOWN_HOSTS`.
- In both GHCR packages, the repository has the `Write` role under _Manage Actions access_.

## Publish the images by hand

Only needed if the workflow cannot do it.

The images are public in GitHub Container Registry, so the server downloads them without credentials. Never put a secret inside an image: they are passed as environment variables when it starts.

Publishing needs a GitHub token with the `write:packages` scope:

```bash
gh auth refresh -h github.com -s write:packages
gh auth token | docker login ghcr.io -u CristianAntVal85 --password-stdin
```

Each image is tagged with the commit it was built from, so publish with a clean working tree:

```bash
TAG=$(git rev-parse --short=12 HEAD)
docker build -f apps/api/Dockerfile -t ghcr.io/cristianantval85/sala15-api:$TAG .
docker build -f apps/client/Dockerfile -t ghcr.io/cristianantval85/sala15-web:$TAG .
docker push ghcr.io/cristianantval85/sala15-api:$TAG
docker push ghcr.io/cristianantval85/sala15-web:$TAG
```
