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

## Docker images

Build the API image from the repository root:

```bash
docker build -f apps/api/Dockerfile -t sala15-api .
```

To run it against the local database (`docker compose -f infra/docker-compose.yml up -d`):

```bash
docker run --rm -p 127.0.0.1:3000:3000 --network sala15_default \
  -e DATABASE_URL=postgresql://sala15:sala15@postgres:5432/sala15 sala15-api
```

Build the web image, which is Caddy with the client build and the rules in [`infra/Caddyfile`](infra/Caddyfile) ([ADR-0003](docs/adr/0003-contenedor-web-con-su-propio-caddy.md)):

```bash
docker build -f apps/client/Dockerfile -t sala15-web .
```

It listens on port 8080 and forwards `/api` to `api:3000` (override it with `API_UPSTREAM`).

## Production stack

[`infra/docker-compose.prod.yml`](infra/docker-compose.prod.yml) runs `web`, `api` and `postgres` without publishing any port. It needs:

| Variable            | Value                                                           |
| ------------------- | --------------------------------------------------------------- |
| `POSTGRES_PASSWORD` | Required. Letters and digits only, because it goes inside a URL |
| `API_IMAGE`         | Optional. Defaults to the local `sala15-api`                    |
| `WEB_IMAGE`         | Optional. Defaults to the local `sala15-web`                    |

To try it locally, build both images and put a test Caddy in front of it, in the place of the shared one:

```bash
docker network create proxy
export POSTGRES_PASSWORD=localtest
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

## Publish the images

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
