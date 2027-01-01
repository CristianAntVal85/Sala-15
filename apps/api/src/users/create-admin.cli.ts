// Creates an admin account. Run it in a terminal, after `npm run build`:
//   node dist/users/create-admin.cli.js
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import { askCredentials } from './ask-credentials.js';
import { createAdmin } from './create-admin.js';

try {
  if (!process.stdin.isTTY) {
    throw new Error('Run this command in an interactive terminal.');
  }
  const credentials = await askCredentials(process.stdin, process.stdout);
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });
  try {
    console.log(`Admin created: ${await createAdmin(prisma, credentials)}`);
  } finally {
    await prisma.$disconnect();
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
