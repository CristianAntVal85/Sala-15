import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

describe('Directors tables (integration)', () => {
  let moduleRef: TestingModule;
  let prisma: PrismaService;

  const director = { name: 'Ane Etxeberria', slug: 'ane-etxeberria' };

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    prisma = moduleRef.get(PrismaService, { strict: false });
  });

  afterEach(async () => {
    await prisma.director.deleteMany();
  });

  afterAll(async () => {
    await moduleRef.close();
  });

  it('creates a director without account, with a biography per locale', async () => {
    await expect(
      prisma.director.create({
        data: {
          ...director,
          translations: { create: { locale: 'es', bio: 'Cineasta.' } },
        },
        include: { translations: true },
      }),
    ).resolves.toMatchObject({
      userId: null,
      translations: [{ locale: 'es', bio: 'Cineasta.' }],
    });
  });

  it('rejects a repeated slug', async () => {
    await prisma.director.create({ data: director });

    await expect(prisma.director.create({ data: director })).rejects.toThrow(
      /Unique constraint/,
    );
  });

  it('deletes the biographies together with the director', async () => {
    const { id } = await prisma.director.create({
      data: {
        ...director,
        translations: { create: { locale: 'es', bio: 'Cineasta.' } },
      },
    });

    await prisma.director.delete({ where: { id } });

    await expect(prisma.directorTranslation.count()).resolves.toBe(0);
  });
});
