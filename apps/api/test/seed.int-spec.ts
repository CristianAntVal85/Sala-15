import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';
import { seedDevData } from './../prisma/seed-data.js';

describe('Development seed (integration)', () => {
  let moduleRef: TestingModule;
  let prisma: PrismaService;

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    prisma = moduleRef.get(PrismaService, { strict: false });

    // Twice: running the seed again must not fail nor duplicate anything.
    await seedDevData(prisma);
    await seedDevData(prisma);
  });

  afterAll(async () => {
    await prisma.film.deleteMany();
    await prisma.director.deleteMany();
    await prisma.tag.deleteMany();
    await prisma.user.deleteMany();
    await moduleRef.close();
  });

  it('loads 8 published films and 3 directors', async () => {
    await expect(
      prisma.film.count({
        where: { status: 'published', publishedAt: { lte: new Date() } },
      }),
    ).resolves.toBe(8);
    await expect(prisma.director.count()).resolves.toBe(3);
  });

  it('gives every film a poster, a Spanish text, a director and 1 to 3 genres', async () => {
    const films = await prisma.film.findMany({
      include: { translations: true, directors: true, genres: true },
    });

    for (const film of films) {
      expect(film.posterUrl).toMatch(/^data:image\/svg\+xml,/);
      expect(film.translations.map((t) => t.locale)).toContain('es');
      expect(film.directors.length).toBeGreaterThan(0);
      expect(film.genres.length).toBeGreaterThanOrEqual(1);
      expect(film.genres.length).toBeLessThanOrEqual(3);
    }
  });

  it('has some English texts and an ordered "destacados" collection', async () => {
    await expect(
      prisma.filmTranslation.count({ where: { locale: 'en' } }),
    ).resolves.toBeGreaterThan(0);

    const featured = await prisma.filmTag.findMany({
      where: { tag: { type: 'collection', slug: 'destacados' } },
      orderBy: { position: 'asc' },
    });
    expect(featured.map(({ position }) => position)).toEqual([1, 2, 3]);
  });
});
