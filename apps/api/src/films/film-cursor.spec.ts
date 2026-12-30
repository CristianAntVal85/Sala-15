import { decodeFilmCursor, encodeFilmCursor } from './film-cursor.js';

const position = {
  publishedAt: new Date('2026-03-01T10:20:30.456Z'),
  id: '3f2b8c1e-9a4d-4f6b-8c2a-1d5e7f9a0b3c',
};

const encode = (value: string) => Buffer.from(value).toString('base64url');

describe('film cursor', () => {
  it('gives back the position it was made from', () => {
    expect(decodeFilmCursor(encodeFilmCursor(position))).toEqual(position);
  });

  it('is safe to put in a URL', () => {
    expect(encodeFilmCursor(position)).toMatch(/^[\w-]+$/);
  });

  it.each([
    ['nonsense', 'nonsense'],
    ['an empty text', ''],
    ['no separator', encode('2026-03-01T10:20:30.456Z')],
    ['a bad date', encode(`yesterday|${position.id}`)],
    ['a bad id', encode('2026-03-01T10:20:30.456Z|42')],
  ])('rejects %s', (_, cursor) => {
    expect(decodeFilmCursor(cursor)).toBeNull();
  });
});
