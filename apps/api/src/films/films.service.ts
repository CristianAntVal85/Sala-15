import { Injectable, NotFoundException } from '@nestjs/common';
import { pickTranslation } from '../locales/resolve-locale.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { publicFilmFilter } from './film-rules.js';
import type { FilmDetailDto } from './film.dto.js';

@Injectable()
export class FilmsService {
  constructor(private readonly prisma: PrismaService) {}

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
