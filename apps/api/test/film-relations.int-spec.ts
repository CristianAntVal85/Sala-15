import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

describe('Film relations (integration)', () => {
  let moduleRef: TestingModule;
  let prisma: PrismaService;

  const createFilm = () =>
    prisma.film.create({
      data: {
        slug: 'la-espera',
        year: 2026,
        category: { connect: { slug: 'opera-prima' } },
        owner: { create: { email: 'owner@example.com' } },
        directors: {
          create: {
            director: { create: { name: 'Ane', slug: 'ane' } },
          },
        },
        genres: { create: { genre: { connect: { slug: 'drama' } } } },
        subtitles: { create: { locale: 'es', fileUrl: 'es.vtt' } },
      },
      include: { directors: true, genres: true, subtitles: true },
    });

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    prisma = moduleRef.get(PrismaService, { strict: false });
  });

  afterEach(async () => {
    await prisma.film.deleteMany();
    await prisma.director.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await moduleRef.close();
  });

  it('links a film with its directors, genres and subtitles', async () => {
    await expect(createFilm()).resolves.toMatchObject({
      directors: [{ role: 'director' }],
      genres: [expect.anything()],
      subtitles: [{ locale: 'es', fileUrl: 'es.vtt' }],
    });
  });

  it('does not delete a director or a genre that has films', async () => {
    await createFilm();

    await expect(
      prisma.director.delete({ where: { slug: 'ane' } }),
    ).rejects.toThrow(/Foreign key constraint/);
    await expect(
      prisma.genre.delete({ where: { slug: 'drama' } }),
    ).rejects.toThrow(/Foreign key constraint/);
  });

  it('removes the links together with the film, keeping director and genre', async () => {
    const { id } = await createFilm();

    await prisma.film.delete({ where: { id } });

    await expect(prisma.filmDirector.count()).resolves.toBe(0);
    await expect(prisma.filmGenre.count()).resolves.toBe(0);
    await expect(prisma.filmSubtitle.count()).resolves.toBe(0);
    await expect(prisma.director.count()).resolves.toBe(1);
    await expect(
      prisma.genre.count({ where: { slug: 'drama' } }),
    ).resolves.toBe(1);
  });
});
