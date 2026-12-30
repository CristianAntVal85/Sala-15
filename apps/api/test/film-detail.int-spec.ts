import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

const PAST = new Date('2026-01-01T00:00:00.000Z');
const FUTURE = new Date('2999-01-01T00:00:00.000Z');

describe('Film detail (integration)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const owner = {
    connectOrCreate: {
      where: { email: 'owner@example.com' },
      create: { email: 'owner@example.com' },
    },
  };

  const createFilm = (
    slug: string,
    status: 'draft' | 'published',
    publishedAt: Date | null,
  ) =>
    prisma.film.create({
      data: {
        slug,
        status,
        publishedAt,
        year: 2026,
        category: { connect: { slug: 'opera-prima' } },
        owner,
        translations: {
          create: { locale: 'es', title: 'La espera', synopsis: 'Sinopsis' },
        },
      },
    });

  const getFilm = (slug: string, language = 'es') =>
    request(app.getHttpServer())
      .get(`/api/v1/films/${slug}`)
      .set('Accept-Language', language);

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService, { strict: false });
    await prisma.locale.update({
      where: { code: 'en' },
      data: { active: true },
    });
  });

  afterEach(async () => {
    await prisma.film.deleteMany();
    await prisma.director.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.locale.update({
      where: { code: 'en' },
      data: { active: false },
    });
    await app.close();
  });

  it('returns the whole record of a public film', async () => {
    const { id } = await prisma.film.create({
      data: {
        slug: 'la-espera',
        status: 'published',
        publishedAt: PAST,
        year: 2026,
        durationSeconds: 720,
        country: 'ES',
        originalLanguage: 'es',
        ageRating: '+12',
        posterUrl: '/posters/la-espera.jpg',
        category: { connect: { slug: 'opera-prima' } },
        owner,
        translations: {
          create: [
            { locale: 'es', title: 'La espera', synopsis: 'Sinopsis' },
            { locale: 'en', title: 'The Wait', synopsis: 'Synopsis' },
          ],
        },
        genres: {
          create: [
            { genre: { connect: { slug: 'drama' } } },
            { genre: { connect: { slug: 'comedia' } } },
          ],
        },
        directors: {
          create: [
            {
              role: 'codirector',
              director: { create: { slug: 'ana', name: 'Ana' } },
            },
            { director: { create: { slug: 'zoe', name: 'Zoe' } } },
          ],
        },
        subtitles: { create: { locale: 'en', fileUrl: '/subtitles/en.vtt' } },
      },
    });

    await getFilm('la-espera', 'en')
      .expect(200)
      .expect('Vary', /Accept-Language/)
      .expect({
        id,
        slug: 'la-espera',
        title: 'The Wait',
        synopsis: 'Synopsis',
        year: 2026,
        durationSeconds: 720,
        country: 'ES',
        originalLanguage: 'es',
        hasDialogue: true,
        ageRating: '+12',
        posterUrl: '/posters/la-espera.jpg',
        backdropUrl: null,
        isFree: false,
        category: { slug: 'opera-prima', name: 'Opera Prima' },
        genres: [
          // Genres have no English texts yet: Spanish fallback.
          { slug: 'comedia', name: 'Comedia' },
          { slug: 'drama', name: 'Drama' },
        ],
        // Directors before codirectors, whatever their names.
        directors: [
          { slug: 'zoe', name: 'Zoe', role: 'director' },
          { slug: 'ana', name: 'Ana', role: 'codirector' },
        ],
        subtitles: [{ locale: 'en', name: 'English' }],
      });
  });

  it('falls back to Spanish when a translation is missing', async () => {
    await createFilm('la-espera', 'published', PAST);

    const { body } = await getFilm('la-espera', 'en').expect(200);

    expect(body).toMatchObject({ title: 'La espera', synopsis: 'Sinopsis' });
  });

  it.each([
    ['a draft', 'draft', null],
    ['scheduled for later', 'published', FUTURE],
  ] as const)('answers 404 for %s', async (_, status, publishedAt) => {
    await createFilm('la-espera', status, publishedAt);

    await getFilm('la-espera').expect(404);
  });

  it('answers 404 for an unknown slug', () => {
    return getFilm('no-existe').expect(404, {
      statusCode: 404,
      error: 'Not Found',
      message: 'Film not found',
    });
  });
});
