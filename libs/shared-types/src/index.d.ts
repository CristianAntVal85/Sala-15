// Contracts shared by the API and the client. Types only: nothing here exists at runtime,
// so always import it with `import type`.

export interface HealthResponse {
  status: 'ok';
}

export interface LocaleResponse {
  code: string;
  name: string;
}

export interface CategoryResponse {
  slug: string;
  name: string;
  description: string;
}

export interface GenreResponse {
  slug: string;
  name: string;
}

// A category or a genre as part of a film.
export interface TaxonomyRef {
  slug: string;
  name: string;
}

export interface FilmDirectorResponse {
  slug: string;
  name: string;
  role: 'director' | 'codirector';
}

export interface SubtitleResponse {
  locale: string;
  name: string;
}

// What a list or a home row needs to draw a film.
export interface FilmCardResponse {
  id: string;
  slug: string;
  title: string;
  year: number;
  durationSeconds: number | null;
  posterUrl: string | null;
  isFree: boolean;
}

export interface HomeRowResponse extends CursorPage<FilmCardResponse> {
  type: 'featured' | 'newest' | 'category' | 'genre';
  // Only in category and genre rows; the client titles the others.
  slug?: string;
  name?: string;
}

export interface HomeResponse {
  rows: HomeRowResponse[];
}

export interface DirectorDetailResponse {
  slug: string;
  name: string;
  bio: string; // empty when there is none
  photoUrl: string | null;
  country: string | null;
  website: string | null;
  films: FilmCardResponse[];
}

export interface FilmDetailResponse {
  id: string;
  slug: string;
  title: string;
  synopsis: string;
  year: number;
  durationSeconds: number | null;
  country: string | null;
  originalLanguage: string | null;
  hasDialogue: boolean;
  ageRating: string | null;
  posterUrl: string | null;
  backdropUrl: string | null;
  isFree: boolean;
  category: TaxonomyRef;
  genres: TaxonomyRef[];
  directors: FilmDirectorResponse[];
  subtitles: SubtitleResponse[];
}

// Every error of the API has this shape. The texts are technical and in English:
// the client decides what the user reads.
export interface ApiErrorResponse {
  statusCode: number;
  message: string;
  error?: string;
  // Only in validation errors: the messages of each invalid field.
  fieldErrors?: Record<string, string[]>;
}

// One batch of a list that grows while scrolling.
export interface CursorPage<T> {
  items: T[];
  // Opaque: send it back unchanged to get the next batch. Null at the end of the list.
  nextCursor: string | null;
}

export interface LoginResponse {
  accessToken: string;
}

export type UserRole = 'user' | 'admin' | 'creator';

export interface Me {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
}
