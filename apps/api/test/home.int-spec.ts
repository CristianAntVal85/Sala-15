import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import type { HomeResponse, HomeRowResponse } from '@sala15/shared-types';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { configureApp } from './../src/app.setup.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

const day = (n: number) => new Date(Date.UTC(2026, 0, n));

describe('Home (integration)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let featuredTagId: string;

  const createFilm = (
    slug: string,
    {
      publishedAt = day(1),
      status = 'published' as 'draft' | 'published',
      category = 'opera-prima',
      genre = 'drama',
      // undefined: not featured; null: featured without a position.
      featured = undefined as number | null | undefined,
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
        translations: { create: { locale: 'es', title: slug, synopsis: '' } },
        genres: { create: { genre: { connect: { slug: genre } } } },
        ...(featured !== undefined && {
          tags: { create: { tagId: featuredTagId, position: featured } },
        }),
      },
    });

  const home = async () => {
    const { body } = await request(app.getHttpServer())
      .get('/api/v1/home')
      .expect(200)
      .expect('Vary', /Accept-Language/);
    return (body as HomeResponse).rows;
  };

  const slugs = (row?: HomeRowResponse) => row?.items.map(({ slug }) => slug);

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService, { strict: false });
  });

  beforeEach(async () => {
    const tag = await prisma.tag.create({
      data: { type: 'collection', slug: 'destacados' },
    });
    featuredTagId = tag.id;
  });

  afterEach(async () => {
    await prisma.film.deleteMany();
    await prisma.tag.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  it('has no rows without public films', async () => {
    await createFilm('draft', { status: 'draft', featured: 1 });

    await expect(home()).resolves.toEqual([]);
  });

  it('returns featured, newest, categories and genres, without empty rows', async () => {
    await createFilm('a', { category: 'opera-prima', genre: 'terror' });
    await createFilm('b', {
      category: 'cortometrajes',
      genre: 'accion',
      featured: 1,
      publishedAt: day(2),
    });

    const rows = await home();

    expect(
      rows.map((row) => [row.type, row.slug, row.name, slugs(row)]),
    ).toEqual([
      ['featured', undefined, undefined, ['b']],
      ['newest', undefined, undefined, ['b', 'a']],
      // Categories in their own order, genres by name.
      ['category', 'cortometrajes', 'Cortometrajes', ['b']],
      ['category', 'opera-prima', 'Opera Prima', ['a']],
      ['genre', 'accion', 'Acción', ['b']],
      ['genre', 'terror', 'Terror', ['a']],
    ]);
  });

  it('sorts the featured films by position, then by date', async () => {
    await createFilm('second', { featured: 2, publishedAt: day(5) });
    await createFilm('first', { featured: 1, publishedAt: day(1) });
    await createFilm('old', { featured: null, publishedAt: day(2) });
    await createFilm('recent', { featured: null, publishedAt: day(3) });

    const [featured] = await home();

    expect(slugs(featured)).toEqual(['first', 'second', 'recent', 'old']);
    expect(featured.nextCursor).toBeNull();
  });

  it('gives 10 films per row and a cursor the film list continues', async () => {
    for (let n = 1; n <= 11; n++) {
      await createFilm(`film-${n}`, { publishedAt: day(n), featured: n });
    }

    const rows = await home();
    const genre = rows.find((row) => row.type === 'genre')!;

    expect(genre.items).toHaveLength(10);
    // The featured row is the only one that brings everything at once.
    expect(rows[0].items).toHaveLength(11);

    const { body } = await request(app.getHttpServer())
      .get('/api/v1/films')
      .query({ genre: 'drama', cursor: genre.nextCursor })
      .expect(200);

    expect(slugs(body as HomeRowResponse)).toEqual(['film-1']);
  });
});
