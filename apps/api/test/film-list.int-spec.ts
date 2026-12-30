import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import type { CursorPage, FilmCardResponse } from '@sala15/shared-types';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

const day = (n: number) => new Date(Date.UTC(2026, 0, n));
const FUTURE = new Date('2999-01-01T00:00:00.000Z');

describe('Film list (integration)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  const createFilm = (
    slug: string,
    {
      publishedAt = day(1),
      status = 'published' as 'draft' | 'published',
      category = 'opera-prima',
      genre = 'drama',
      title = slug,
    } = {},
  ) =>
    prisma.film.create({
      data: {
        slug,
        status,
        publishedAt,
        year: 2026,
        category: { connect: { slug: category } },
        owner: {
          connectOrCreate: {
            where: { email: 'owner@example.com' },
            create: { email: 'owner@example.com' },
          },
        },
        translations: { create: { locale: 'es', title, synopsis: '' } },
        genres: { create: { genre: { connect: { slug: genre } } } },
      },
    });

  const list = (query: Record<string, string | number> = {}) =>
    request(app.getHttpServer()).get('/api/v1/films').query(query);

  const page = async (query: Record<string, string | number> = {}) => {
    const { body } = await list(query).expect(200);
    return body as CursorPage<FilmCardResponse>;
  };

  const slugs = async (query: Record<string, string | number> = {}) =>
    (await page(query)).items.map(({ slug }) => slug);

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
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns the cards of the public films, newest first', async () => {
    const { id } = await createFilm('old', { publishedAt: day(1) });
    await createFilm('new', { publishedAt: day(2) });
    await createFilm('draft', { status: 'draft' });
    await createFilm('scheduled', { publishedAt: FUTURE });

    const { items, nextCursor } = await page();

    expect(items.map(({ slug }) => slug)).toEqual(['new', 'old']);
    expect(items[1]).toEqual({
      id,
      slug: 'old',
      title: 'old',
      year: 2026,
      durationSeconds: null,
      posterUrl: null,
      isFree: false,
    });
    expect(nextCursor).toBeNull();
  });

  it('filters by category and genre, alone or together', async () => {
    await createFilm('a', { category: 'opera-prima', genre: 'drama' });
    await createFilm('b', { category: 'opera-prima', genre: 'terror' });
    await createFilm('c', { category: 'cortometrajes', genre: 'terror' });

    expect((await slugs({ category: 'opera-prima' })).sort()).toEqual([
      'a',
      'b',
    ]);
    expect((await slugs({ genre: 'terror' })).sort()).toEqual(['b', 'c']);
    expect(await slugs({ category: 'opera-prima', genre: 'terror' })).toEqual([
      'b',
    ]);
    expect(await slugs({ genre: 'no-existe' })).toEqual([]);
  });

  it('walks the whole list without repeating, even with equal dates', async () => {
    await createFilm('newest', { publishedAt: day(3) });
    for (const slug of ['tie-1', 'tie-2', 'tie-3']) {
      await createFilm(slug, { publishedAt: day(2) });
    }
    await createFilm('oldest', { publishedAt: day(1) });

    const seen: string[] = [];
    let cursor: string | null = null;
    do {
      const batch: CursorPage<FilmCardResponse> = await page({
        limit: 2,
        ...(cursor && { cursor }),
      });
      seen.push(...batch.items.map(({ slug }) => slug));
      cursor = batch.nextCursor;
    } while (cursor);

    expect(seen).toHaveLength(5);
    expect(new Set(seen).size).toBe(5);
    expect(seen[0]).toBe('newest');
    expect(seen[4]).toBe('oldest');
  });

  it('does not repeat a film when another is published meanwhile', async () => {
    await createFilm('a', { publishedAt: day(2) });
    await createFilm('b', { publishedAt: day(1) });
    const { nextCursor } = await page({ limit: 1 });

    await createFilm('just-published', { publishedAt: day(3) });

    expect(await slugs({ limit: 1, cursor: nextCursor! })).toEqual(['b']);
  });

  it('has no next cursor when the last batch is full', async () => {
    await createFilm('a');
    await createFilm('b');

    await expect(page({ limit: 2 })).resolves.toMatchObject({
      nextCursor: null,
    });
  });

  it('answers 400 to a cursor it did not make', () => {
    return list({ cursor: 'nonsense' }).expect(400, {
      statusCode: 400,
      error: 'Bad Request',
      message: 'Validation failed',
      fieldErrors: { cursor: ['cursor is not valid'] },
    });
  });

  it('answers 400 to a limit over the maximum', () => {
    return list({ limit: 51 }).expect(400);
  });

  describe('search by title', () => {
    beforeEach(async () => {
      await createFilm('cancion', { title: 'La canción', publishedAt: day(1) });
      await createFilm('canto', {
        title: 'El canto del mar',
        publishedAt: day(2),
        genre: 'terror',
      });
      const { id } = await createFilm('canicas', {
        title: 'Canicas',
        publishedAt: day(3),
      });
      await prisma.filmTranslation.create({
        data: { filmId: id, locale: 'en', title: 'Marbles', synopsis: '' },
      });
      await createFilm('draft', { title: 'Canción nueva', status: 'draft' });
    });

    it.each([
      ['part of a word', 'can', ['canicas', 'canto', 'cancion']],
      ['no accents and capitals', 'LA CANCION', ['cancion']],
      ['a typo', 'la cancoin', ['cancion']],
      ['a title in another language', 'marbles', ['canicas']],
      ['nothing alike', 'zzz', []],
      ['a wildcard, as plain text', '%', []],
      ['another wildcard', '_', []],
    ])('finds by %s', async (_, q, expected) => {
      expect(await slugs({ q })).toEqual(expected);
    });

    it('ignores a blank search', async () => {
      expect(await slugs({ q: '   ' })).toHaveLength(3);
    });

    it('combines with the filters and the cursor', async () => {
      expect(await slugs({ q: 'can', genre: 'terror' })).toEqual(['canto']);

      const { nextCursor } = await page({ q: 'can', limit: 2 });

      expect(await slugs({ q: 'can', cursor: nextCursor! })).toEqual([
        'cancion',
      ]);
    });

    it('answers 400 to a text that is too long', () => {
      return list({ q: 'a'.repeat(101) }).expect(400);
    });
  });
});
