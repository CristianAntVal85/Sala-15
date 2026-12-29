import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

describe('Tables for future extras (integration)', () => {
  let moduleRef: TestingModule;
  let prisma: PrismaService;

  const invitation = (email: string, tokenHash: string) => ({
    email,
    tokenHash,
    expiresAt: new Date('2027-01-01T00:00:00Z'),
    inviter: {
      connectOrCreate: {
        where: { email: 'admin@example.com' },
        create: { email: 'admin@example.com' },
      },
    },
  });

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    prisma = moduleRef.get(PrismaService, { strict: false });
  });

  afterEach(async () => {
    await prisma.creatorInvitation.deleteMany();
    await prisma.film.deleteMany();
    await prisma.tag.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await moduleRef.close();
  });

  it('allows the same tag slug only across different types', async () => {
    await prisma.tag.create({ data: { type: 'collection', slug: 'noche' } });
    await prisma.tag.create({ data: { type: 'mood', slug: 'noche' } });

    await expect(
      prisma.tag.create({ data: { type: 'mood', slug: 'noche' } }),
    ).rejects.toThrow(/Unique constraint/);
  });

  it('removes everything that hangs from a film, but keeps the tag', async () => {
    const { id } = await prisma.film.create({
      data: {
        slug: 'la-espera',
        year: 2026,
        category: { connect: { slug: 'opera-prima' } },
        owner: { create: { email: 'owner@example.com' } },
        tags: {
          create: {
            position: 1,
            tag: { create: { type: 'collection', slug: 'destacados' } },
          },
        },
        credits: {
          create: { personName: 'Ane', role: 'guion', sortOrder: 1 },
        },
        extras: {
          create: {
            type: 'making_of',
            translations: { create: { locale: 'es', title: 'Rodaje' } },
          },
        },
        premiere: {
          create: {
            translations: { create: { locale: 'es', presentation: 'Hola' } },
          },
        },
      },
    });

    await prisma.film.delete({ where: { id } });

    await expect(
      Promise.all([
        prisma.filmTag.count(),
        prisma.credit.count(),
        prisma.filmExtra.count(),
        prisma.filmExtraTranslation.count(),
        prisma.premiere.count(),
        prisma.premiereTranslation.count(),
      ]),
    ).resolves.toEqual([0, 0, 0, 0, 0, 0]);
    await expect(prisma.tag.count()).resolves.toBe(1);
  });

  it('rejects an invitation email that is not in lowercase', async () => {
    await expect(
      prisma.creatorInvitation.create({
        data: invitation('Ana@example.com', 'hash-1'),
      }),
    ).rejects.toThrow(/creator_invitations_email_lowercase/);
  });

  it('rejects a repeated invitation token', async () => {
    await prisma.creatorInvitation.create({
      data: invitation('ana@example.com', 'hash-1'),
    });

    await expect(
      prisma.creatorInvitation.create({
        data: invitation('jon@example.com', 'hash-1'),
      }),
    ).rejects.toThrow(/Unique constraint/);
  });
});
