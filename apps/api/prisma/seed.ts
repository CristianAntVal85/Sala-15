// Run with `npx prisma db seed` from apps/api.
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { assertLocalDatabase } from './assert-local-database.js';
import { seedDevData } from './seed-data.js';

assertLocalDatabase(process.env.DATABASE_URL);

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

try {
  await seedDevData(prisma);
  console.log('Development data loaded.');
} finally {
  await prisma.$disconnect();
}
