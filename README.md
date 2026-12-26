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
