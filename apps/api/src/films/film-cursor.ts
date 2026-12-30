// The place of a film in a list sorted by publication date, newest first.
export interface FilmPosition {
  publishedAt: Date;
  id: string; // breaks ties between films published at the same moment
}

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

// Opaque for the client, so its content can change without breaking anyone.
export function encodeFilmCursor({ publishedAt, id }: FilmPosition): string {
  return Buffer.from(`${publishedAt.toISOString()}|${id}`).toString(
    'base64url',
  );
}

// Null when the text is not a cursor: it comes from the URL, so it can be anything.
export function decodeFilmCursor(cursor: string): FilmPosition | null {
  const [date, id = ''] = Buffer.from(cursor, 'base64url')
    .toString()
    .split('|');
  const publishedAt = new Date(date);

  if (Number.isNaN(publishedAt.getTime()) || !UUID.test(id)) {
    return null;
  }

  return { publishedAt, id };
}
