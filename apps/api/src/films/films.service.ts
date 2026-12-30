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
import type { FilmDetailDto, FilmPageDto } from './film.dto.js';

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
      items: batch.map((film) => ({
        id: film.id,
        slug: film.slug,
        title: pickTranslation(film.translations, locale)?.title ?? film.slug,
        year: film.year,
        durationSeconds: film.durationSeconds,
        posterUrl: film.posterUrl,
        isFree: film.isFree,
      })),
      // A public film always has a publication date. It is written from a JavaScript
      // Date, so the milliseconds of the cursor lose nothing.
      nextCursor:
        films.length > limit && last
          ? encodeFilmCursor({ publishedAt: last.publishedAt!, id: last.id })
          : null,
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
