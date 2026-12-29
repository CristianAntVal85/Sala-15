import type { FilmStatus } from '../generated/prisma/enums.js';

export const MIN_GENRES = 1;
export const MAX_GENRES = 3;

interface Publication {
  status: FilmStatus;
  publishedAt: Date | null;
}

// A film is public once published and its date has arrived: a later date schedules it.
// publicFilmFilter is this same rule for queries: change both together.
export function isPublic(
  { status, publishedAt }: Publication,
  now: Date,
): boolean {
  return status === 'published' && publishedAt !== null && publishedAt <= now;
}

export function publicFilmFilter(now: Date) {
  return {
    status: 'published' as const,
    // A null date never matches "lte".
    publishedAt: { lte: now },
  };
}

export function hasValidGenres(genreIds: readonly string[]): boolean {
  const { size } = new Set(genreIds);

  return size === genreIds.length && size >= MIN_GENRES && size <= MAX_GENRES;
}
