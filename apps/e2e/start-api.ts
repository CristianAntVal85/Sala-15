// Starts the built API against a database of its own, with one admin account.
// Playwright runs it and stops it; it needs Docker and `npm run build -w api`.
// Not type-checked: it imports the build, which does not exist yet during lint.
import { execFileSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { PrismaPg } from '@prisma/adapter-pg';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { PrismaClient } from '../api/dist/generated/prisma/client.js';
import { createAdmin } from '../api/dist/users/create-admin.js';
import { ADMIN } from './account.ts';

const apiDir = fileURLToPath(new URL('../api', import.meta.url));

const container = await new PostgreSqlContainer('postgres:18-alpine').start();
// Set explicitly: they win over whatever a local .env says.
const env = {
  ...process.env,
  NODE_ENV: 'test',
  // Prisma's config loads apps/api/.env on its own: point it at nothing.
  DOTENV_CONFIG_PATH: '/dev/null',
  DATABASE_URL: container.getConnectionUri(),
  JWT_SECRET: randomBytes(32).toString('hex'),
  PORT: process.env['API_PORT'],
};

execFileSync('npx', ['prisma', 'migrate', 'deploy'], {
  cwd: apiDir,
  env,
  stdio: 'inherit',
});

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
});
await createAdmin(prisma, ADMIN);
await prisma.$disconnect();

// Away from apps/api, so the developer's .env is never read.
const api = spawn('node', [`${apiDir}/dist/main.js`], {
  cwd: tmpdir(),
  env,
  stdio: 'inherit',
});

// Runs once: killing the API fires its 'exit' too, and both end up here.
let stopping = false;
const stop = async (code: number) => {
  if (stopping) return;
  stopping = true;
  api.kill();
  await container.stop();
  process.exit(code);
};
process.once('SIGTERM', () => stop(0));
process.once('SIGINT', () => stop(0));
// On its own, the API only ends because something failed.
api.once('exit', (code) => stop(code ?? 1));
