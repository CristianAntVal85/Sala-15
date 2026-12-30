import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

const day = (n: number) => new Date(Date.UTC(2026, 0, n));
const FUTURE = new Date('2999-01-01T00:00:00.000Z');

describe('Director detail (integration)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const createDirector = () =>
    prisma.director.create({
      data: {
        slug: 'ana',
        name: 'Ana',
        country: 'ES',
        website: 'https://example.com',
        translations: { create: { locale: 'es', bio: 'Biografía' } },
      },
    });

  const createFilm = (
    slug: string,
    {
      publishedAt = day(1),
      status = 'published' as 'draft' | 'published',
      role = 'director' as 'director' | 'codirector',
    } = {},
  ) =>
    prisma.film.create({
      data: {
        slug,
        status,
        publishedAt,
        year: 2026,
        category: { connect: { slug: 'opera-prima' } },
        owner: {
          connectOrCreate: {
            where: { email: 'owner@example.com' },
            create: { email: 'owner@example.com' },
          },
        },
        translations: { create: { locale: 'es', title: slug, synopsis: '' } },
        directors: {
          create: { role, director: { connect: { slug: 'ana' } } },
        },
      },
    });

  const getDirector = (slug: string, language = 'es') =>
    request(app.getHttpServer())
      .get(`/api/v1/directors/${slug}`)
      .set('Accept-Language', language);

  const notFound = {
    statusCode: 404,
    error: 'Not Found',
    message: 'Director not found',
  };

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService, { strict: false });
  });

  afterEach(async () => {
    await prisma.film.deleteMany();
    await prisma.director.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns the director with their public films, newest first', async () => {
    await createDirector();
    const { id } = await createFilm('old', { publishedAt: day(1) });
    await createFilm('new', { publishedAt: day(2), role: 'codirector' });
    await createFilm('draft', { status: 'draft' });
    await createFilm('scheduled', { publishedAt: FUTURE });

    const { body } = await getDirector('ana')
      .expect(200)
      .expect('Vary', /Accept-Language/);

    expect(body).toMatchObject({
      slug: 'ana',
      name: 'Ana',
      bio: 'Biografía',
      photoUrl: null,
      country: 'ES',
      website: 'https://example.com',
    });
    const { films } = body as { films: { slug: string }[] };
    expect(films.map(({ slug }) => slug)).toEqual(['new', 'old']);
    expect(films[1]).toEqual({
      id,
      slug: 'old',
      title: 'old',
      year: 2026,
      durationSeconds: null,
      posterUrl: null,
      isFree: false,
    });
  });

  it('falls back to the Spanish biography, or to an empty one', async () => {
    const { id } = await createDirector();
    await createFilm('old');

    await expect(getDirector('ana', 'en')).resolves.toMatchObject({
      body: { bio: 'Biografía' },
    });

    await prisma.directorTranslation.deleteMany({ where: { directorId: id } });

    await expect(getDirector('ana')).resolves.toMatchObject({
      body: { bio: '' },
    });
  });

  it('answers 404 for a director without public films', async () => {
    await createDirector();
    await createFilm('draft', { status: 'draft' });
    await createFilm('scheduled', { publishedAt: FUTURE });

    await getDirector('ana').expect(404, notFound);
  });

  it('answers 404 for an unknown slug', () => {
    return getDirector('no-existe').expect(404, notFound);
  });
});
