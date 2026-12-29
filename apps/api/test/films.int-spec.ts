import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

describe('Films tables (integration)', () => {
  let moduleRef: TestingModule;
  let prisma: PrismaService;

  const createFilm = (slug: string, title: string) =>
    prisma.film.create({
      data: {
        slug,
        year: 2026,
        category: { connect: { slug: 'opera-prima' } },
        owner: {
          connectOrCreate: {
            where: { email: 'owner@example.com' },
            create: { email: 'owner@example.com' },
          },
        },
        translations: { create: { locale: 'es', title, synopsis: '' } },
      },
    });

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    prisma = moduleRef.get(PrismaService, { strict: false });
  });

  afterEach(async () => {
    await prisma.film.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await moduleRef.close();
  });

  it('creates a draft without duration, poster or backdrop', async () => {
    await expect(createFilm('la-espera', 'La espera')).resolves.toMatchObject({
      status: 'draft',
      isFree: false,
      durationSeconds: null,
      posterUrl: null,
      backdropUrl: null,
      processingError: null,
      publishedAt: null,
    });
  });

  it('does not delete a category or an owner that has films', async () => {
    await createFilm('la-espera', 'La espera');

    await expect(
      prisma.category.delete({ where: { slug: 'opera-prima' } }),
    ).rejects.toThrow(/Foreign key constraint/);
    await expect(
      prisma.user.delete({ where: { email: 'owner@example.com' } }),
    ).rejects.toThrow(/Foreign key constraint/);
  });

  it('deletes the translations together with the film', async () => {
    const { id } = await createFilm('la-espera', 'La espera');

    await prisma.film.delete({ where: { id } });

    await expect(prisma.filmTranslation.count()).resolves.toBe(0);
  });

  it('finds a title written without accents or with a typo', async () => {
    await createFilm('la-cancion', 'La canción');
    await createFilm('otro-corto', 'Otro corto');

    for (const query of ['la cancion', 'LA CANCION', 'la cancoin']) {
      await expect(
        prisma.$queryRaw`
          SELECT title FROM film_translations
          WHERE immutable_unaccent(title) % immutable_unaccent(${query})`,
      ).resolves.toEqual([{ title: 'La canción' }]);
    }
  });

  it('can use the title index for that search', async () => {
    const plan = await prisma.$transaction(async (tx) => {
      // With so few rows PostgreSQL prefers reading the whole table.
      await tx.$executeRaw`SET LOCAL enable_seqscan = off`;
      return tx.$queryRaw`
        EXPLAIN SELECT title FROM film_translations
        WHERE immutable_unaccent(title) % immutable_unaccent('cancion')`;
    });

    expect(JSON.stringify(plan)).toContain('film_translations_title_trgm_idx');
  });
});
