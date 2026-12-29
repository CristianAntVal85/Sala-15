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
