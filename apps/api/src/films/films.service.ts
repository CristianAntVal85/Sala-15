import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { ApiErrorResponse } from '@sala15/shared-types';
import { pickTranslation } from '../locales/resolve-locale.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { decodeFilmCursor, encodeFilmCursor } from './film-cursor.js';
import type { FilmListQueryDto } from './film-list-query.dto.js';
import { publicFilmFilter } from './film-rules.js';
import type {
  FilmCardDto,
  FilmDetailDto,
  FilmPageDto,
  HomeDto,
  HomeRowDto,
} from './film.dto.js';

const HOME_ROW_SIZE = 10;
// Featured films are picked by hand, so the row has no cursor, only a ceiling.
const MAX_FEATURED = 50;

@Injectable()
export class FilmsService {
  constructor(private readonly prisma: PrismaService) {}

  async findPublicPage(
    { category, genre, q, cursor, limit }: FilmListQueryDto,
    locale: string,
  ): Promise<FilmPageDto> {
    const films = await this.prisma.film.findMany({
      where: {
        ...publicFilmFilter(new Date()),
        ...(category && { category: { slug: category } }),
        ...(genre && { genres: { some: { genre: { slug: genre } } } }),
        ...(q && { id: { in: await this.idsByTitle(q) } }),
        ...(cursor && this.after(cursor)),
      },
      orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
      // One extra film tells whether there is a next batch.
      take: limit + 1,
      include: { translations: true },
    });

    const batch = films.slice(0, limit);
    const last = batch.at(-1);

    return {
      items: batch.map((film) => this.toCard(film, locale)),
      // A public film always has a publication date. It is written from a JavaScript
      // Date, so the milliseconds of the cursor lose nothing.
      nextCursor:
        films.length > limit && last
          ? encodeFilmCursor({ publishedAt: last.publishedAt!, id: last.id })
          : null,
    };
  }

  // The first batch of every row; the film list gives the next ones.
  async findHome(locale: string): Promise<HomeDto> {
    const [featured, newest, categories, genres] = await Promise.all([
      this.findFeatured(locale),
      this.findPublicPage({ limit: HOME_ROW_SIZE }, locale),
      this.prisma.category.findMany({
        include: { translations: true },
        orderBy: { sortOrder: 'asc' },
      }),
      this.prisma.genre.findMany({ include: { translations: true } }),
    ]);

    const named = ({
      slug,
      translations,
    }: {
      slug: string;
      translations: { locale: string; name: string }[];
    }) => ({
      slug,
      name: pickTranslation(translations, locale)?.name ?? slug,
    });

    const filtered = (
      type: 'category' | 'genre',
      refs: { slug: string; name: string }[],
    ): Promise<HomeRowDto[]> =>
      Promise.all(
        refs.map(async (ref) => {
          const { items, nextCursor } = await this.findPublicPage(
            { [type]: ref.slug, limit: HOME_ROW_SIZE },
            locale,
          );

          return { type, ...ref, items, nextCursor };
        }),
      );

    const rows: HomeRowDto[] = [
      { type: 'featured', items: featured, nextCursor: null },
      { type: 'newest', items: newest.items, nextCursor: newest.nextCursor },
      ...(await filtered('category', categories.map(named))),
      ...(await filtered(
        'genre',
        genres.map(named).sort((a, b) => a.name.localeCompare(b.name, locale)),
      )),
    ];

    return { rows: rows.filter(({ items }) => items.length > 0) };
  }

  private async findFeatured(locale: string): Promise<FilmCardDto[]> {
    const featured = await this.prisma.filmTag.findMany({
      where: {
        tag: { type: 'collection', slug: 'destacados' },
        film: publicFilmFilter(new Date()),
      },
      orderBy: [
        { position: { sort: 'asc', nulls: 'last' } },
        { film: { publishedAt: 'desc' } },
        { filmId: 'desc' },
      ],
      take: MAX_FEATURED,
      include: { film: { include: { translations: true } } },
    });

    return featured.map(({ film }) => this.toCard(film, locale));
  }

  // Public: the director page draws the same cards.
  toCard(
    film: Omit<FilmCardDto, 'title'> & {
      translations: { locale: string; title: string }[];
    },
    locale: string,
  ): FilmCardDto {
    return {
      id: film.id,
      slug: film.slug,
      title: pickTranslation(film.translations, locale)?.title ?? film.slug,
      year: film.year,
      durationSeconds: film.durationSeconds,
      posterUrl: film.posterUrl,
      isFree: film.isFree,
    };
  }

  // Prisma cannot express a trigram search, so this only finds the ids and the list
  // query does the rest. Both conditions use the index on immutable_unaccent(title).
  private async idsByTitle(text: string): Promise<string[]> {
    // In ILIKE, "%" and "_" are wildcards unless escaped.
    const pattern = `%${text.replace(/[\\%_]/g, '\\$&')}%`;

    const rows = await this.prisma.$queryRaw<{ film_id: string }[]>`
      SELECT DISTINCT film_id FROM film_translations
      WHERE immutable_unaccent(title) ILIKE immutable_unaccent(${pattern}) -- part of it
         OR immutable_unaccent(title) % immutable_unaccent(${text}) -- a typo`;

    return rows.map((row) => row.film_id);
  }

  // The films that come after the cursor in the order of the list.
  private after(cursor: string) {
    const position = decodeFilmCursor(cursor);

    if (!position) {
      const body: ApiErrorResponse = {
        statusCode: 400,
        error: 'Bad Request',
        message: 'Validation failed',
        fieldErrors: { cursor: ['cursor is not valid'] },
      };
      throw new BadRequestException(body);
    }

    const { publishedAt, id } = position;

    return {
      OR: [
        { publishedAt: { lt: publishedAt } },
        { publishedAt, id: { lt: id } },
      ],
    };
  }

  async findPublicBySlug(slug: string, locale: string): Promise<FilmDetailDto> {
    // A hidden film is not found, exactly like one that does not exist.
    const film = await this.prisma.film.findFirst({
      where: { slug, ...publicFilmFilter(new Date()) },
      include: {
        translations: true,
        category: { include: { translations: true } },
        genres: { include: { genre: { include: { translations: true } } } },
        directors: { include: { director: true } },
        subtitles: { include: { language: true } },
      },
    });

    if (!film) {
      throw new NotFoundException('Film not found');
    }

    const translation = pickTranslation(film.translations, locale);
    const named = ({
      slug,
      translations,
    }: {
      slug: string;
      translations: { locale: string; name: string }[];
    }) => ({
      slug,
      name: pickTranslation(translations, locale)?.name ?? slug,
    });

    return {
      id: film.id,
      slug: film.slug,
      // The Spanish translation is mandatory; the fallbacks only satisfy the types.
      title: translation?.title ?? film.slug,
      synopsis: translation?.synopsis ?? '',
      year: film.year,
      durationSeconds: film.durationSeconds,
      country: film.country,
      originalLanguage: film.originalLanguage,
      hasDialogue: film.hasDialogue,
      ageRating: film.ageRating,
      posterUrl: film.posterUrl,
      backdropUrl: film.backdropUrl,
      isFree: film.isFree,
      category: named(film.category),
      genres: film.genres
        .map(({ genre }) => named(genre))
        .sort((a, b) => a.name.localeCompare(b.name, locale)),
      directors: film.directors
        .map(({ role, director: { slug, name } }) => ({ slug, name, role }))
        // "director" sorts after "codirector", hence b before a.
        .sort(
          (a, b) =>
            b.role.localeCompare(a.role) ||
            a.name.localeCompare(b.name, locale),
        ),
      subtitles: film.subtitles
        .map(({ locale: code, language }) => ({
          locale: code,
          name: language.name,
        }))
        .sort((a, b) => a.name.localeCompare(b.name, locale)),
    };
  }
}
