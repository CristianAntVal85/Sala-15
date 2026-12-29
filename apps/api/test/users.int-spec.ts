import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

describe('Users table (integration)', () => {
  let moduleRef: TestingModule;
  let prisma: PrismaService;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    prisma = moduleRef.get(PrismaService, { strict: false });
  });

  afterEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await moduleRef.close();
  });

  it('creates a plain user, in Spanish and without marketing consent', async () => {
    await expect(
      prisma.user.create({ data: { email: 'ana@example.com' } }),
    ).resolves.toMatchObject({
      role: 'user',
      locale: 'es',
      marketingConsent: false,
    });
  });

  it('rejects a repeated email', async () => {
    await prisma.user.create({ data: { email: 'ana@example.com' } });

    await expect(
      prisma.user.create({ data: { email: 'ana@example.com' } }),
    ).rejects.toThrow(/Unique constraint/);
  });

  it('rejects an email that is not in lowercase', async () => {
    await expect(
      prisma.user.create({ data: { email: 'Ana@example.com' } }),
    ).rejects.toThrow(/users_email_lowercase/);
  });
});
