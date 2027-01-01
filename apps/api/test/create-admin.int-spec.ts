import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';
import { createAdmin } from './../src/users/create-admin.js';
import { verifyPassword } from './../src/users/password.js';

const password = 'correct horse battery';

describe('createAdmin (integration)', () => {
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

  it('creates a verified admin with a hashed password', async () => {
    await createAdmin(prisma, { email: 'admin@example.com', password });

    const user = await prisma.user.findUniqueOrThrow({
      where: { email: 'admin@example.com' },
    });
    expect(user.role).toBe('admin');
    expect(user.emailVerifiedAt).toBeInstanceOf(Date);
    await expect(verifyPassword(user.passwordHash!, password)).resolves.toBe(
      true,
    );
  });

  it('stores the email trimmed and in lowercase', async () => {
    await expect(
      createAdmin(prisma, { email: '  Admin@Example.COM ', password }),
    ).resolves.toBe('admin@example.com');
    await expect(prisma.user.findMany()).resolves.toMatchObject([
      { email: 'admin@example.com' },
    ]);
  });

  it('fails on an existing email and leaves the account untouched', async () => {
    const existing = await prisma.user.create({
      data: { email: 'ana@example.com', passwordHash: 'original' },
    });

    await expect(
      createAdmin(prisma, { email: 'Ana@example.com', password }),
    ).rejects.toThrow('A user with this email already exists.');
    await expect(
      prisma.user.findUniqueOrThrow({ where: { id: existing.id } }),
    ).resolves.toEqual(existing);
  });

  it('accepts a password of exactly 12 characters', async () => {
    await expect(
      createAdmin(prisma, {
        email: 'admin@example.com',
        password: 'a'.repeat(12),
      }),
    ).resolves.toBe('admin@example.com');
  });

  it.each([
    ['not-an-email', password, 'Invalid email address.'],
    [
      'admin@example.com',
      'a'.repeat(11),
      'The password must be at least 12 characters long.',
    ],
  ])('rejects %s / %s', async (email, candidate, message) => {
    await expect(
      createAdmin(prisma, { email, password: candidate }),
    ).rejects.toThrow(message);
    await expect(prisma.user.count()).resolves.toBe(0);
  });
});
