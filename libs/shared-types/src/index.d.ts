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
